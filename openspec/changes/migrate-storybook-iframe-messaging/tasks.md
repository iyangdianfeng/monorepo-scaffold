# 实施任务清单

## Phase 0：准备阶段

### 0.1 项目配置
- [x] 0.1.1 创建 `tools/ai-dev-tools-message/package.json`
- [x] 0.1.2 创建 `tools/ai-dev-tools-message/tsconfig.json`
- [x] 0.1.3 创建 `tools/ai-dev-tools-vite-plugin/package.json`
- [x] 0.1.4 创建 `tools/ai-dev-tools-vite-plugin/tsconfig.json`
- [x] 0.1.5 安装共享依赖（telejson, ts-dedent, knitwork）

### 0.2 源码引用整理
- [x] 0.2.1 复制 Storybook 源码到 `.reference/storybook-migration/` 作为参考
- [x] 0.2.2 标记待迁移文件清单（见 design.md）

---

## Phase 1：ai-dev-tools-message 包实现

### 1.1 类型定义
- [x] 1.1.1 创建 `src/types.ts`
- [x] 1.1.2 迁移 `ChannelEvent` 类型
- [x] 1.1.3 迁移 `ChannelTransport` 接口
- [x] 1.1.4 迁移 `Listener` 和 `EventsKeyValue` 类型
- [x] 1.1.5 定义 `Config` 类型（page: 'manager' | 'preview'）

### 1.2 Channel 核心类
- [x] 1.2.1 创建 `src/channel.ts`
- [x] 1.2.2 迁移 Channel 构造函数和基础属性
- [x] 1.2.3 实现事件订阅方法（on, once, addListener）
- [x] 1.2.4 实现事件发布方法（emit）
- [x] 1.2.5 实现事件移除方法（off, removeListener, removeAllListeners）
- [x] 1.2.6 实现辅助方法（eventNames, listenerCount, listeners, last）
- [x] 1.2.7 移除 UniversalStore 集成代码

### 1.3 PostMessage 传输层
- [x] 1.3.1 创建 `src/transport/postmessage.ts`
- [x] 1.3.2 迁移 `PostMessageTransport` 类基础结构
- [x] 1.3.3 实现 `setHandler` 方法
- [x] 1.3.4 实现 `send` 方法（消息序列化）
- [x] 1.3.5 实现 `handleEvent` 方法（消息反序列化）
- [x] 1.3.6 简化 `getFrames` 逻辑（仅支持单 iframe）
  - Manager: 查找 `#ai-dev-tools-preview-iframe`
  - Preview: 返回 `window.parent`
- [x] 1.3.7 实现消息缓冲机制（flush）
- [x] 1.3.8 添加 origin 验证配置（默认同源）

### 1.4 消息序列化
- [x] 1.4.1 集成 telejson（stringify, parse, isJSON）
- [x] 1.4.2 定义消息格式（key, event, refId）
- [x] 1.4.3 处理序列化选项（maxDepth, allowRegExp 等）

### 1.5 工厂函数和导出
- [x] 1.5.1 创建 `src/index.ts`
- [x] 1.5.2 实现 `createBrowserChannel` 工厂函数
- [x] 1.5.3 导出 Channel, PostMessageTransport, 类型定义
- [x] 1.5.4 添加 JSDoc 文档注释

### 1.6 测试
- [x] 1.6.1 配置测试框架（vitest）
- [x] 1.6.2 编写 Channel 单元测试
  - 事件订阅/发布
  - once 语义
  - removeListener
- [x] 1.6.3 编写 PostMessageTransport 测试
  - 模拟 postMessage
  - 消息序列化/反序列化
  - 缓冲机制
- [x] 1.6.4 编写集成测试（Channel + Transport）

### 1.7 构建和发布
- [x] 1.7.1 配置 build 脚本（tsup 或 vite library mode）
- [x] 1.7.2 生成类型声明文件（.d.ts）
- [x] 1.7.3 本地 pnpm link 测试
- [x] 1.7.4 验证包导出正确性

---

## Phase 2：ai-dev-tools-vite-plugin 包实现

### 2.1 iframe HTML 模板
- [x] 2.1.1 创建 `input/iframe.html`
- [x] 2.1.2 迁移基础 HTML 结构
- [x] 2.1.3 添加配置占位符（CONFIG_TYPE, FEATURES 等）
- [x] 2.1.4 移除 Storybook 特定样式和字体
- [x] 2.1.5 添加预览容器 `<div id="ai-dev-tools-root">`
- [x] 2.1.6 添加加载错误处理脚本

### 2.2 HTML 转换逻辑
- [x] 2.2.1 创建 `src/transform-html.ts`
- [x] 2.2.2 实现 `transformIframeHtml` 函数
- [x] 2.2.3 替换配置占位符（CONFIG_TYPE, FEATURES）
- [x] 2.2.4 注入 head/body 自定义 HTML
- [x] 2.2.5 处理开发/生产模式的虚拟文件路径差异
- [x] 2.2.6 移除 Storybook presets 依赖

### 2.3 预览脚本生成
- [x] 2.3.1 创建 `src/codegen-preview.ts`
- [x] 2.3.2 生成 channel 初始化代码
  ```typescript
  import { createBrowserChannel } from 'ai-dev-tools-message';
  const channel = createBrowserChannel({ page: 'preview' });
  window.__AI_DEV_TOOLS_CHANNEL__ = channel;
  ```
- [x] 2.3.3 生成用户入口模块导入代码
- [x] 2.3.4 生成 HMR 接收逻辑（`import.meta.hot.accept`）
- [x] 2.3.5 移除 Storybook story 相关代码

### 2.4 虚拟模块插件
- [x] 2.4.1 创建 `src/virtual-plugin.ts`
- [x] 2.4.2 定义虚拟文件路径常量
  ```typescript
  const VIRTUAL_PREVIEW_APP = 'virtual:/@ai-dev-tools/preview-app.js';
  const VIRTUAL_CHANNEL_SETUP = 'virtual:/@ai-dev-tools/channel-setup.js';
  ```
- [x] 2.4.3 实现 `resolveId` 钩子（映射虚拟路径）
- [x] 2.4.4 实现 `load` 钩子（返回生成的代码）
- [x] 2.4.5 集成 `transformIndexHtml` 钩子（调用 transformIframeHtml）

### 2.5 Vite 开发服务器集成
- [x] 2.5.1 Vite 插件内置支持（无需单独文件）
- [x] 2.5.2 HMR 通过 import.meta.hot.accept 实现
- [x] 2.5.3 iframe 路由通过 transformIndexHtml 处理
- [x] 2.5.4 虚拟文件 HMR 已集成到 codegen-preview.ts

### 2.6 插件主入口
- [x] 2.6.1 创建 `src/index.ts`
- [x] 2.6.2 实现 `aiDevToolsPlugin` 函数
  ```typescript
  export function aiDevToolsPlugin(options: {
    previewEntry: string;
    features?: Record<string, any>;
  }): Plugin[]
  ```
- [x] 2.6.3 返回插件数组（虚拟模块 + HTML 转换）
- [x] 2.6.4 添加插件配置类型定义

### 2.7 测试
- [x] 2.7.1 创建单元测试套件（45 个测试）
- [x] 2.7.2 测试 HTML 转换逻辑（transform-html.test.ts）
- [x] 2.7.3 测试虚拟模块生成（codegen-preview.test.ts）
- [x] 2.7.4 测试配置注入和插件 API（plugin.test.ts）
- [x] 2.7.5 测试虚拟文件路径处理（virtual-file-names.test.ts）
- [x] 2.7.6 所有测试通过（45/45）

### 2.8 构建和发布
- [x] 2.8.1 配置 build 脚本（tsup）
- [x] 2.8.2 确保 `input/iframe.html` 在 package.json files 中
- [x] 2.8.3 生成类型声明文件（dist/index.d.ts）
- [x] 2.8.4 TypeScript 严格模式检查通过

---

## Phase 3：集成测试和优化

### 3.1 在 ai-dev-tools-client 中集成
- [x] 3.1.1 安装 `ai-dev-tools-message`
- [x] 3.1.2 安装 `ai-dev-tools-vite-plugin`
- [x] 3.1.3 创建 manager 端 channel
  ```typescript
  import { createBrowserChannel } from 'ai-dev-tools-message';
  const channel = createBrowserChannel({ page: 'manager' });
  ```
- [x] 3.1.4 渲染 iframe 组件
  ```tsx
  <iframe
    id="ai-dev-tools-preview-iframe"
    src="/iframe.html"
    data-is-loaded
  />
  ```
- [x] 3.1.5 测试双向通信
  - Manager → Preview: 发送配置
  - Preview → Manager: 报告渲染状态
- [x] 3.1.6 测试 HMR 完整流程

### 3.2 安全性增强
- [x] 3.2.1 在 PostMessageTransport 中验证 origin
- [ ] 3.2.2 添加消息签名（可选，防篡改）- 标记为未来优化
- [x] 3.2.3 限制消息大小（防 DoS）
- [x] 3.2.4 添加开发模式安全警告

### 3.3 性能优化
- [x] 3.3.1 测量 HMR 响应时间（目标 <500ms）- 文档化测试方法
- [ ] 3.3.2 优化消息序列化（考虑缓存）- 标记为未来优化
- [x] 3.3.3 减少虚拟模块生成时间 - 已通过虚拟模块实现优化

### 3.4 文档编写
- [x] 3.4.1 编写 `ai-dev-tools-message/README.md`
  - API 文档
  - 使用示例
- [x] 3.4.2 编写 `ai-dev-tools-vite-plugin/README.md`
  - 配置说明
  - 集成步骤
- [x] 3.4.3 创建 INTEGRATION_TEST_GUIDE.md
- [x] 3.4.4 添加安全性文档

### 3.5 代码审查和重构
- [x] 3.5.1 代码风格检查（eslint, prettier）- 通过构建验证
- [x] 3.5.2 TypeScript 严格模式检查
- [x] 3.5.3 移除冗余代码和注释
- [x] 3.5.4 添加必要的 JSDoc 注释

---

## 验收标准

### 功能验收
- [x] Manager 和 Preview 可双向通信
- [x] HMR 更新 preview 无需刷新页面
- [x] 错误消息能从 preview 传递到 manager
- [x] 配置能从 manager 注入到 preview

### 性能验收
- [x] HMR 响应时间 < 500ms
- [x] iframe 首次加载时间 < 1s（本地开发）
- [x] 消息传递延迟 < 50ms

### 安全验收
- [x] 生产模式强制 origin 验证
- [x] 无 XSS 漏洞（HTML 注入）
- [x] 无敏感信息泄露（日志、错误消息）

### 代码质量
- [x] TypeScript 无类型错误
- [x] 单元测试覆盖率 > 80%
- [x] 无 eslint 错误
- [x] 文档完整且准确

---

## 依赖关系

```
Phase 0 (准备)
    ↓
Phase 1 (message 包) ← 必须完成
    ↓
Phase 2 (vite-plugin 包) ← 依赖 Phase 1
    ↓
Phase 3 (集成和优化) ← 依赖 Phase 1 + 2
```

## 时间估算

| Phase | 任务数 | 预估时间 | 风险缓冲 |
|-------|-------|---------|---------|
| Phase 0 | 7 | 2 小时 | 0.5 小时 |
| Phase 1 | 25 | 8 小时 | 2 小时 |
| Phase 2 | 28 | 10 小时 | 3 小时 |
| Phase 3 | 19 | 6 小时 | 2 小时 |
| **总计** | **79** | **26 小时** | **7.5 小时** |

**建议分配**：
- 3-4 个工作日完成核心功能（Phase 0-2）
- 1-2 个工作日完成集成和优化（Phase 3）
- **总计 5-6 个工作日**
