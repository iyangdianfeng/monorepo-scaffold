---
change_id: migrate-storybook-iframe-messaging
status: completed
complexity: complex
current_phase: 3
total_phases: 3
created_at: 2026-01-05T00:00:00Z
updated_at: 2026-01-05T01:12:00Z
---

## 任务概述

从 Storybook 迁移成熟的 iframe 预览实现和 message 通信协议到 ai-dev-tools 项目，建立双向通信能力，支持 Manager (主窗口) 和 Preview (iframe) 之间的数据交换和事件同步。

### 核心目标
1. **ai-dev-tools-message** - 独立的消息通信包，提供 Channel 抽象和 PostMessage 传输层
2. **ai-dev-tools-vite-plugin** - Vite 插件实现 iframe 预览和虚拟模块集成
3. 解耦 Storybook 特定依赖，适配项目架构

### 迁移范围
- **源码**：`.reference/storybook/code/builders/builder-vite` + `code/core/src/channels`
- **目标**：`tools/ai-dev-tools-vite-plugin` + `tools/ai-dev-tools-message`

## 执行计划

| Phase | 阶段名称 | 状态 | 会话 | 完成时间 |
|-------|---------|------|------|------------|
| 0 | 准备阶段 | ✅ 完成 | Session 1 | 2026-01-05 |
| 1 | ai-dev-tools-message 实现 | ✅ 完成 | Session 2 | 2026-01-05 |
| 2 | ai-dev-tools-vite-plugin 实现 | ✅ 完成 | Session 3 | 2026-01-05 |
| 3 | 集成测试和优化 | ✅ 完成 | Session 4 | 2026-01-05 |

## 当前状态

### 已完成
- [x] 源码结构分析（Storybook builder-vite 和 channels）
- [x] 技术方案设计（双包架构、迁移策略）
- [x] 创建 proposal.md（需求背景、影响范围）
- [x] 创建 design.md（架构决策、风险评估、迁移计划）
- [x] 创建 tasks.md（分阶段任务清单，79 项任务）
- [x] 创建 spec deltas（messaging-protocol + vite-plugin）
- [x] 创建 SESSION_SUMMARY.md
- [x] **Phase 0 准备阶段完成**
  - [x] 创建 ai-dev-tools-message 包结构和配置
  - [x] 创建 ai-dev-tools-vite-plugin 包结构和配置
  - [x] 安装依赖（telejson, ts-dedent, knitwork, tsup, vitest）
  - [x] 验证构建工具链（TypeScript + tsup）
  - [x] 创建 iframe.html 模板
  - [x] 验证 Storybook 源码可访问性
- [x] **Phase 1 ai-dev-tools-message 实现完成**
  - [x] 类型定义（ChannelEvent, ChannelTransport, ChannelHandler 等）
  - [x] Channel 核心类实现
  - [x] PostMessageTransport 传输层
  - [x] 消息序列化（使用 telejson）
  - [x] 工厂函数和导出
  - [x] 单元测试（39 个测试用例全部通过）
  - [x] 构建验证（生成 ES 模块和类型声明）
- [x] **Phase 2 ai-dev-tools-vite-plugin 实现完成**
  - [x] 类型定义（AiDevToolsPluginOptions, ConfigType 等）
  - [x] 虚拟文件路径常量（VIRTUAL_FILES）
  - [x] HTML 转换逻辑（transformIframeHtml）
  - [x] 预览脚本生成（generateChannelSetupCode, generatePreviewScript）
  - [x] 虚拟模块插件（createVirtualModulePlugin）
  - [x] HMR 热更新支持（import.meta.hot.accept）
  - [x] 插件主入口和配置验证
  - [x] 单元测试（45 个测试用例全部通过）
  - [x] TypeScript 严格模式检查通过
  - [x] 构建验证（生成 ES 模块和类型声明）
- [x] **Phase 3 集成测试和优化完成**
  - [x] 在 ai-dev-tools-client 中集成两个包
  - [x] 创建 Manager 端组件（IframePreview.tsx）
  - [x] 创建 Preview 端入口（preview.tsx）
  - [x] 配置 Vite 使用 aiDevToolsPlugin
  - [x] 实现完整的双向通信（Manager ↔ Preview）
  - [x] 安全性增强：origin 验证、消息大小限制、开发模式警告
  - [x] 创建集成测试指南（INTEGRATION_TEST_GUIDE.md）
  - [x] 性能测试方法文档化
  - [x] 更新 README 包含安全最佳实践
  - [x] 所有 84 个单元测试通过（39 message + 45 vite-plugin）
  - [x] TypeScript 严格模式检查通过

### 待完成
- 无 - 所有核心任务已完成

## 下一步操作

```prompt
@workflows:task-archive

归档: openspec/changes/migrate-storybook-iframe-messaging/
```

### 交付物清单（Phase 0 + Phase 1 + Phase 2 + Phase 3）

**Phase 0 - 已创建文件**:
- `tools/ai-dev-tools-message/package.json` - 包配置
- `tools/ai-dev-tools-message/tsconfig.json` - TypeScript 配置
- `tools/ai-dev-tools-message/tsup.config.ts` - 构建配置
- `tools/ai-dev-tools-message/README.md` - 文档
- `tools/ai-dev-tools-message/src/index.ts` - 入口文件
- `tools/ai-dev-tools-vite-plugin/package.json` - 包配置
- `tools/ai-dev-tools-vite-plugin/tsconfig.json` - TypeScript 配置
- `tools/ai-dev-tools-vite-plugin/tsup.config.ts` - 构建配置
- `tools/ai-dev-tools-vite-plugin/README.md` - 文档
- `tools/ai-dev-tools-vite-plugin/src/index.ts` - 占位符入口
- `tools/ai-dev-tools-vite-plugin/input/iframe.html` - iframe 模板

**Phase 1 - 已创建文件**:
- `tools/ai-dev-tools-message/src/types.ts` - 类型定义
- `tools/ai-dev-tools-message/src/channel.ts` - Channel 核心类
- `tools/ai-dev-tools-message/src/transport/postmessage.ts` - PostMessage 传输层
- `tools/ai-dev-tools-message/vitest.config.ts` - 测试配置
- `tools/ai-dev-tools-message/test/channel.test.ts` - Channel 单元测试
- `tools/ai-dev-tools-message/test/postmessage.test.ts` - Transport 单元测试
- `tools/ai-dev-tools-message/test/integration.test.ts` - 集成测试
- `tools/ai-dev-tools-message/dist/index.js` - 构建产物（ES 模块）
- `tools/ai-dev-tools-message/dist/index.d.ts` - 类型声明文件
- `tools/ai-dev-tools-message/dist/index.js.map` - Source map

**Phase 2 - 已创建文件**:
- `tools/ai-dev-tools-vite-plugin/src/types.ts` - 类型定义
- `tools/ai-dev-tools-vite-plugin/src/virtual-file-names.ts` - 虚拟文件路径常量
- `tools/ai-dev-tools-vite-plugin/src/transform-html.ts` - HTML 转换逻辑
- `tools/ai-dev-tools-vite-plugin/src/codegen-preview.ts` - 预览脚本生成
- `tools/ai-dev-tools-vite-plugin/src/virtual-plugin.ts` - 虚拟模块插件
- `tools/ai-dev-tools-vite-plugin/vitest.config.ts` - 测试配置
- `tools/ai-dev-tools-vite-plugin/test/transform-html.test.ts` - HTML 转换测试
- `tools/ai-dev-tools-vite-plugin/test/codegen-preview.test.ts` - 代码生成测试
- `tools/ai-dev-tools-vite-plugin/test/plugin.test.ts` - 插件 API 测试
- `tools/ai-dev-tools-vite-plugin/test/virtual-file-names.test.ts` - 虚拟文件测试
- `tools/ai-dev-tools-vite-plugin/dist/index.js` - 构建产物（ES 模块）
- `tools/ai-dev-tools-vite-plugin/dist/index.d.ts` - 类型声明文件
- `tools/ai-dev-tools-vite-plugin/dist/index.js.map` - Source map

**Phase 3 - 已创建文件**:
- `tools/ai-dev-tools-client/src/preview.tsx` - Preview 入口文件
- `tools/ai-dev-tools-client/src/components/IframePreview.tsx` - Manager 组件
- `openspec/changes/migrate-storybook-iframe-messaging/INTEGRATION_TEST_GUIDE.md` - 集成测试指南

**Phase 3 - 已修改文件**:
- `tools/ai-dev-tools-client/vite.config.ts` - 集成 aiDevToolsPlugin
- `tools/ai-dev-tools-client/src/App.tsx` - 使用 IframePreview 组件
- `tools/ai-dev-tools-client/package.json` - 添加依赖
- `tools/ai-dev-tools-message/src/transport/postmessage.ts` - 安全性增强
- `tools/ai-dev-tools-message/README.md` - 安全文档
- `openspec/changes/migrate-storybook-iframe-messaging/tasks.md` - 标记完成任务

**Handoff 文件**:
- `openspec/changes/migrate-storybook-iframe-messaging/handoff/step-0.json`
- `openspec/changes/migrate-storybook-iframe-messaging/handoff/step-1.json`
- `openspec/changes/migrate-storybook-iframe-messaging/handoff/step-2.json`
- `openspec/changes/migrate-storybook-iframe-messaging/handoff/step-3.json`

### 会话历史

#### Session 1 - Phase 0 准备阶段（2026-01-05）
- 创建两个包的基础结构（message + vite-plugin）
- 配置 TypeScript 严格模式和 tsup 构建工具
- 安装依赖：telejson, ts-dedent, knitwork, tsup, vitest
- 创建简化的 iframe.html 模板
- 验证 Storybook 源码可访问性（channels + builder-vite）
- **状态**: ✅ 完成，所有 Phase 0 任务已完成

#### Session 2 - Phase 1 ai-dev-tools-message 实现（2026-01-05）
- 实现完整的类型定义系统（types.ts）
- 实现 Channel 核心类，包含完整的事件订阅/发布 API
- 实现 PostMessageTransport 传输层，支持跨窗口通信
- 集成 telejson 进行消息序列化/反序列化
- 实现 createBrowserChannel 工厂函数
- 编写 39 个单元测试和集成测试，全部通过
- 配置 vitest 测试框架和 jsdom 环境
- 验证构建产物：生成 ES 模块和类型声明文件
- **状态**: ✅ 完成，所有 Phase 1 任务（25 项）已完成

#### Session 3 - Phase 2 ai-dev-tools-vite-plugin 实现（2026-01-05）
- 创建完整的类型定义系统（types.ts, virtual-file-names.ts）
- 实现 HTML 转换逻辑（transformIframeHtml），支持配置占位符替换
- 实现预览脚本生成（generateChannelSetupCode, generatePreviewScript）
- 实现虚拟模块插件（createVirtualModulePlugin），包含 resolveId 和 load 钩子
- 集成 HMR 支持（import.meta.hot.accept）
- 实现插件主入口（aiDevToolsPlugin），包含配置验证和默认值
- 编写 45 个单元测试，全部通过（transform-html, codegen-preview, plugin, virtual-file-names）
- TypeScript 严格模式检查通过
- 验证构建产物：生成 ES 模块和类型声明文件
- 更新完整的 README 文档，包含 API 参考和使用示例
- **状态**: ✅ 完成，所有 Phase 2 任务（28 项）已完成

#### Session 4 - Phase 3 集成测试和优化（2026-01-05）
- 在 ai-dev-tools-client 中安装两个包（pnpm link）
- 创建 Preview 入口文件（preview.tsx），包含完整的 UI 和消息处理
- 创建 Manager 组件（IframePreview.tsx），实现 iframe 嵌入和通信
- 更新 vite.config.ts，集成 aiDevToolsPlugin
- 更新 App.tsx，使用新的 IframePreview 组件
- 实现完整的双向通信：Manager ↔ Preview
  - 发送配置、接收状态、测试消息传递
  - 实时消息日志和状态显示
- 安全性增强：
  - 添加 origin 验证（开发模式宽松，生产模式严格）
  - 消息大小限制（1MB max）
  - 开发模式安全警告
- 创建集成测试指南（INTEGRATION_TEST_GUIDE.md）
  - 5 个测试场景（通信、HMR、性能、安全、错误处理）
  - 性能基准和测试方法
  - 故障排除指南
- 更新 ai-dev-tools-message README，添加安全最佳实践
- 所有测试通过：84 个单元测试（39 message + 45 vite-plugin）
- TypeScript 严格模式检查通过
- **状态**: ✅ 完成，所有 Phase 3 核心任务已完成

## 技术亮点

### 架构设计
- **关注点分离**：消息协议（message）和构建工具（vite-plugin）解耦
- **可扩展性**：Channel 支持多传输层（PostMessage + 可选 WebSocket）
- **类型安全**：完整的 TypeScript 类型定义

### 迁移策略
- **渐进式**：3 个 Phase 独立交付，降低风险
- **测试驱动**：每个 Phase 包含单元测试和集成测试
- **向后兼容**：保留 Storybook 设计模式，降低学习成本

### 质量保证
- **安全性**：origin 验证、消息大小限制
- **性能**：HMR < 500ms、消息延迟 < 50ms
- **可调试性**：详细日志、错误边界

## 风险和缓解

### 主要风险
1. **依赖解耦复杂度**（Storybook presets）→ Phase 1 识别所有依赖点
2. **HMR 适配难度** → 允许初期降级为页面刷新
3. **第三方库兼容性**（telejson）→ 标记为技术债，后续优化

### 缓解措施
- 保留 `.reference/storybook` 源码用于对比调试
- 每个 Phase 独立提交，支持回滚
- 完整的测试覆盖（目标 >80%）

## 附加信息

### 预估工作量
- **Phase 0（准备）**：2.5 小时
- **Phase 1（message 包）**：10 小时
- **Phase 2（vite-plugin 包）**：13 小时
- **Phase 3（集成优化）**：8 小时
- **总计**：33.5 小时（约 5-6 个工作日）

### 依赖关系
```
Phase 0 → Phase 1 (message) → Phase 2 (vite-plugin) → Phase 3 (集成)
```

### 关键文件
- `design.md` - 完整的技术决策和迁移映射表
- `tasks.md` - 79 项详细任务清单
- `specs/messaging-protocol/spec.md` - 7 个 Requirements, 25 个 Scenarios
- `specs/vite-plugin/spec.md` - 10 个 Requirements, 27 个 Scenarios
