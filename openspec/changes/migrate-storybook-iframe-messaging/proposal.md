# Change: 从 Storybook 迁移 iframe 和 message 通信机制

## Why

ai-dev-tools 项目需要实现 iframe 预览能力和 message 通信协议，而 Storybook 已经有成熟的实现。Storybook 的 builder-vite 提供了完整的 iframe 实现和基于 postMessage 的双向通信机制，这些能力可以直接迁移到我们的项目中，避免重复造轮子并确保可靠性。

## What Changes

本次变更将从 Storybook 迁移两个核心功能模块：

1. **iframe 实现** (来自 `builder-vite`)
   - iframe HTML 模板和配置注入机制
   - Vite 插件集成（虚拟文件处理、HMR 支持）
   - 预览脚本生成和加载机制
   - 错误处理和开发体验优化

2. **message 通信协议** (来自 `channels`)
   - PostMessage 传输层（双向通信）
   - Channel 抽象层（事件订阅/发布）
   - 类型定义和事件序列化（telejson）
   - WebSocket 传输支持（开发模式）

3. **代码适配和整合**
   - 移除 Storybook 特定依赖
   - 简化为项目所需的核心功能
   - 统一代码风格和类型定义
   - 建立模块间依赖关系

## Impact

### 新增模块
- **tools/ai-dev-tools-vite-plugin** - Vite 插件实现 iframe 预览
- **tools/ai-dev-tools-message** - 消息通信协议实现

### 技术栈
- TypeScript 5.9+
- Vite 7.x (rolldown-vite)
- 序列化库：telejson (待评估是否保留或替换)

### 依赖关系
```
ai-dev-tools-vite-plugin (依赖) → ai-dev-tools-message
ai-dev-tools-client (使用) → ai-dev-tools-message
```

### 风险点
1. Storybook 特定 API 的解耦复杂度
2. 第三方依赖（telejson、ts-dedent 等）的兼容性
3. HMR 机制需要适配项目实际需求
4. 安全性：postMessage 的 origin 验证
