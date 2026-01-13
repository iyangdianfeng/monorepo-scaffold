# 设计文档：Storybook iframe 和 message 迁移

## Context

### 背景
- ai-dev-tools 需要在客户端（SolidJS）中嵌入 iframe 预览开发环境
- 需要实现 manager (主窗口) 和 preview (iframe) 之间的双向通信
- Storybook 已有成熟的生产级实现，经过大量项目验证

### 源码结构分析

#### Storybook builder-vite 核心组件
```
.reference/storybook/code/builders/builder-vite/
├── input/iframe.html                    # iframe 入口 HTML 模板
├── src/
│   ├── transform-iframe-html.ts         # HTML 注入配置数据
│   ├── codegen-modern-iframe-script.ts  # 生成 iframe 启动脚本
│   ├── codegen-set-addon-channel.ts     # 初始化 channel
│   ├── vite-server.ts                   # Vite 开发服务器配置
│   ├── virtual-file-names.ts            # 虚拟文件路径常量
│   └── plugins/
│       ├── code-generator-plugin.ts     # 虚拟文件生成插件
│       └── ...其他插件
```

#### Storybook channels 核心组件
```
.reference/storybook/code/core/src/channels/
├── index.ts                # 导出 createBrowserChannel 工厂函数
├── main.ts                 # Channel 核心类
├── types.ts                # 类型定义
└── postmessage/
    └── index.ts            # PostMessageTransport 实现
```

### 技术决策约束
- 必须兼容 Vite 7.x (rolldown-vite)
- TypeScript 严格模式
- 支持 HMR 热更新
- 安全的跨窗口通信

## Goals / Non-Goals

### Goals
1. **功能完整性**：迁移 iframe 预览和消息通信的核心能力
2. **代码解耦**：移除所有 Storybook 特定依赖和概念
3. **类型安全**：保持 TypeScript 类型完整性
4. **可维护性**：代码结构清晰，易于后续扩展
5. **性能**：HMR 快速响应，通信延迟最小化

### Non-Goals
1. ❌ 迁移 Storybook 的 addon 系统（仅需通信层）
2. ❌ 支持 WebSocket 传输（初期仅 postMessage，WebSocket 可选）
3. ❌ 兼容 Storybook 现有配置格式
4. ❌ 支持多 iframe 场景（初期单 iframe）

## Decisions

### 决策 1：分两个包实现
**选择**：`ai-dev-tools-message` + `ai-dev-tools-vite-plugin`

**理由**：
- **关注点分离**：消息协议是通用能力，不应与 Vite 耦合
- **可复用性**：message 包可被 client、server 等多个模块使用
- **测试独立**：消息协议可独立测试，不依赖 Vite 环境

**替代方案**：
- ❌ 单包实现：职责不清晰，难以复用
- ❌ 三包实现（拆分 transport 层）：过度设计，增加维护成本

### 决策 2：保留 Channel 抽象层
**选择**：保留 `Channel` 类和 `ChannelTransport` 接口

**理由**：
- 提供统一的事件 API（on/emit/once）
- 支持多传输层（PostMessage + 可选 WebSocket）
- 与 Storybook 设计一致，降低迁移复杂度

**简化点**：
- 移除 `UniversalStore` 集成（Storybook 特定）
- 移除多 iframe 支持（简化 getFrames 逻辑）

### 决策 3：消息序列化方案
**选择**：初期保留 telejson，标记为待优化

**理由**：
- telejson 支持 RegExp、Date、Error 等特殊类型
- Storybook 大量使用，迁移风险低
- 可后续评估替换为标准 JSON（如无需特殊类型）

**风险**：telejson 依赖额外维护成本

### 决策 4：虚拟文件策略
**选择**：使用 Vite 虚拟模块（`virtual:` 前缀）

**迁移要点**：
```typescript
// Storybook
virtual:/@storybook/builder-vite/vite-app.js

// 迁移后
virtual:/@ai-dev-tools/preview-app.js
```

**理由**：
- Vite 标准做法，兼容性好
- 支持 HMR 热更新
- 无需物理文件，减少构建产物

### 决策 5：配置注入方式
**选择**：保留 HTML 模板占位符替换

```html
<script>
  window.CONFIG_TYPE = '[CONFIG_TYPE HERE]';
  window.FEATURES = '[FEATURES HERE]';
</script>
```

**理由**：
- 简单直接，易于调试
- 配置在页面加载前可用
- 与 Vite 的 `transformIndexHtml` 钩子配合良好

**替代方案**：
- ❌ 动态注入 script 标签：时序问题，配置可能延迟
- ❌ 使用 import.meta.env：无法传递复杂对象

## Architecture

### 模块职责划分

#### ai-dev-tools-message
```typescript
// 核心导出
export class Channel { ... }
export class PostMessageTransport { ... }
export function createBrowserChannel(options) { ... }
export type { ChannelEvent, ChannelTransport, Listener }
```

**职责**：
- 定义消息传输接口
- 实现 PostMessage 传输层
- 提供事件订阅/发布 API
- 处理消息序列化/反序列化

#### ai-dev-tools-vite-plugin
```typescript
// 核心导出
export function aiDevToolsPlugin(options) { ... }
export { transformIframeHtml }
export { generatePreviewScript }
```

**职责**：
- 注册 Vite 虚拟模块
- 转换 iframe HTML 模板
- 生成预览启动脚本
- 集成 HMR 支持

### 数据流

```
┌─────────────────────────────────────────────────────────────┐
│ Manager (主窗口)                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ SolidJS Component                                      │ │
│  │  - 渲染 <iframe>                                        │ │
│  │  - 创建 Channel (page: 'manager')                      │ │
│  └─────────────────┬──────────────────────────────────────┘ │
│                    │ channel.emit('PREVIEW_READY')          │
│                    │ channel.on('COMPONENT_RENDERED', ...)  │
└────────────────────┼──────────────────────────────────────┘
                     │ postMessage
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Preview (iframe)                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Vite App (virtual module)                              │ │
│  │  - 创建 Channel (page: 'preview')                      │ │
│  │  - 加载用户组件                                         │ │
│  │  - 监听 manager 事件                                    │ │
│  └─────────────────┬──────────────────────────────────────┘ │
│                    │ channel.emit('COMPONENT_RENDERED')     │
│                    │ channel.on('PREVIEW_READY', ...)       │
└────────────────────┼──────────────────────────────────────┘
                     │ postMessage
                     ▼
                (通信循环)
```

### 关键代码迁移映射

| Storybook 源文件 | 迁移目标 | 修改要点 |
|-----------------|---------|---------|
| `channels/main.ts` | `ai-dev-tools-message/src/channel.ts` | 移除 UniversalStore |
| `channels/postmessage/index.ts` | `ai-dev-tools-message/src/transport.ts` | 简化 getFrames 逻辑 |
| `transform-iframe-html.ts` | `ai-dev-tools-vite-plugin/src/transform-html.ts` | 移除 Storybook presets |
| `codegen-modern-iframe-script.ts` | `ai-dev-tools-vite-plugin/src/codegen-preview.ts` | 移除 story 相关代码 |
| `plugins/code-generator-plugin.ts` | `ai-dev-tools-vite-plugin/src/virtual-plugin.ts` | 更新虚拟文件路径 |

## Risks / Trade-offs

### 风险 1：Storybook API 解耦复杂度
**影响**：中等

**表现**：
- `presets.apply()` 等 Storybook API 需要替换为直接配置
- `normalizeStories` 等工具函数需重新实现或移除

**缓解**：
- Phase 1 先识别所有依赖点
- 准备测试用例验证迁移后行为一致性

### 风险 2：第三方依赖兼容性
**影响**：低-中等

**依赖清单**：
- `telejson` - 消息序列化
- `ts-dedent` - 代码模板格式化
- `knitwork` - 代码生成工具

**缓解**：
- 初期保留依赖，标记为技术债
- 后续迭代评估替换或内部实现

### 风险 3：HMR 机制适配
**影响**：中等

**挑战**：
- Storybook 使用 `import.meta.hot.accept()` 接收模块更新
- 需要确保用户组件更新能正确触发 iframe 刷新

**缓解**：
- Phase 2 实现基础 HMR，无需完全复刻 Storybook
- 允许初期降级为页面刷新

### 风险 4：安全性 - postMessage origin 验证
**影响**：高（安全）

**问题**：
- Storybook 使用 `postMessage(data, '*')` 允许任意 origin
- 生产环境需要严格 origin 验证

**缓解**：
- 添加配置项 `allowedOrigins`（默认 `[window.location.origin]`）
- 开发模式可放宽，生产模式强制验证

## Migration Plan

### Phase 0：准备阶段
- [x] 分析源码结构
- [x] 确定技术方案
- [ ] 创建项目骨架（package.json、tsconfig.json）

### Phase 1：ai-dev-tools-message 实现
**目标**：独立的消息通信包

**步骤**：
1. 搭建包结构
2. 迁移 `Channel` 类（移除 UniversalStore）
3. 迁移 `PostMessageTransport`（简化 iframe 查找逻辑）
4. 迁移类型定义
5. 编写单元测试（模拟 postMessage）
6. 发布内部版本

**验收**：
```typescript
// 测试用例
const channel = new Channel({
  transports: [new PostMessageTransport({ page: 'manager' })]
});
channel.on('test-event', (data) => console.log(data));
channel.emit('test-event', { foo: 'bar' });
```

### Phase 2：ai-dev-tools-vite-plugin 实现
**目标**：Vite 插件支持 iframe 预览

**步骤**：
1. 搭建包结构，依赖 ai-dev-tools-message
2. 迁移 iframe.html 模板
3. 实现 `transformIframeHtml`（移除 presets）
4. 实现虚拟模块插件
5. 生成预览脚本（移除 story 逻辑）
6. 集成 HMR（基础版）
7. 编写集成测试（启动 Vite 服务器）

**验收**：
```typescript
// vite.config.ts
import { aiDevToolsPlugin } from 'ai-dev-tools-vite-plugin';

export default {
  plugins: [aiDevToolsPlugin({
    previewEntry: './src/preview.ts'
  })]
}
```

### Phase 3：集成测试和文档
1. 在 ai-dev-tools-client 中测试完整流程
2. 编写使用文档
3. 性能测试（HMR 响应时间）
4. 安全审计（origin 验证）

### Rollback Plan
- 每个 Phase 独立提交，可回滚到上一阶段
- 保留 Storybook 源码引用，便于对比调试
- 初期在 feature branch 开发，合并前完整测试

## Open Questions

### Q1: 是否需要支持 WebSocket 传输？
**状态**：待定

**分析**：
- Storybook 在开发模式使用 WebSocket 作为备用传输
- 优势：服务器可主动推送事件（如配置更新）
- 劣势：增加实现复杂度

**建议**：Phase 1-2 仅实现 PostMessage，Phase 3 评估需求

### Q2: 如何处理用户组件的错误边界？
**状态**：待定

**问题**：iframe 内用户代码报错需要通知 manager

**选项**：
1. 在 iframe 添加全局 `window.onerror` 监听
2. 使用框架错误边界（SolidJS ErrorBoundary）

**建议**：Phase 2 实现基础错误捕获

### Q3: 是否需要支持多个 iframe？
**状态**：Non-Goal（初期）

**理由**：
- Storybook 支持多 iframe（不同 story 独立隔离）
- 当前项目需求未明确

**建议**：架构上预留扩展性，实现上聚焦单 iframe

## 参考资料

### Storybook 源码
- [builder-vite](/.reference/storybook/code/builders/builder-vite)
- [channels](/.reference/storybook/code/core/src/channels)

### 相关技术文档
- [Vite 插件 API](https://vitejs.dev/guide/api-plugin.html)
- [postMessage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [Vite HMR API](https://vitejs.dev/guide/api-hmr.html)
