# Change Proposal: enhance-gen-code-with-feature-package-template

## Why

当前项目的代码生成工具存在命名局限性和功能缺失，限制了开发效率和项目扩展性。随着项目规模增长，开发者需要快速创建标准化的 feature packages，但缺乏自动化工具支持，导致手动复制配置容易出错且效率低下。

## What Changes

1. **工具重命名**：`gen-app` → `gen-code`，更准确地反映工具能力
2. **新增 feature-package 生成器**：支持自动生成包含 components、i18n、API 模块的完整 feature package
3. **Storybook 集成**：为 feature packages 添加独立的 Storybook 配置
4. **组件规范文档**：明确组件组织和命名规范
5. **更新 API 中间件格式**：适配 gen-openapi 工具的 ky-based 架构

## Problem Statement

当前项目存在以下问题：

1. **工具命名不准确**：`gen-app` 工具名称仅反映了生成应用的能力，但未来会扩展到生成各种代码（packages、components 等），名称需要更通用。

2. **缺少 feature-package 生成能力**：开发者创建新的 feature package（如 `@feature/auth`、`@feature/payment`）时需要手动复制 `feature-common` 并修改配置，容易遗漏文件或配置错误。

3. **feature-common 缺少 Storybook 支持**：`packages/feature-common` 没有独立的 Storybook 配置，无法独立预览组件。随着项目规模扩大（预计 100+ 组件），需要包级别的 Storybook 服务。

4. **API 中间件格式过时**：当前 `_base.middleware.ts` 使用 `openapi-fetch` 格式，需要更新为 `ky` hooks 格式以配合 `gen-openapi` 工具。

5. **缺少组件规范文档**：`src/components/` 目录缺少明确的组织规范，容易导致组件结构不一致。

## Proposed Solution

### 1. 重命名 gen-app → gen-code

将整个项目中的 `gen-app` 重命名为 `gen-code`，包括：
- 目录名：`tools/gen-app` → `tools/gen-code`
- 包名：`@tools/gen-app` → `@tools/gen-code`
- CLI 命令：`gen-app` → `gen-code`
- OpenSpec 规范：`gen-app-core` → `gen-code-core`
- 所有文档、配置、示例中的引用

### 2. 添加 feature-package 生成器模板

基于 `packages/feature-common` 创建新的 `feature-package` 模板类型，支持通过配置文件生成完整的 feature package：

```yaml
version: "1.0"
packages:
  - name: "feature-auth"
    type: "feature-package"
    outputDir: "packages/feature-auth"
    config:
      package:
        name: "@feature/auth"
        version: "0.0.1"
        description: "用户认证功能包"
        private: true
      i18n:
        namespace: "@feature/auth"
      api:
        includeHttp: true
        includeWebSocket: false
```

生成的包结构：
```
packages/feature-auth/
├── package.json               # 模板化
├── tsconfig.json
├── .storybook/               # Storybook 配置
│   ├── main.ts
│   └── preview.ts
├── src/
│   ├── index.ts              # 模板化
│   ├── components/
│   │   └── README.md         # 组件规范文档
│   ├── i18n/
│   │   ├── index.ts          # 模板化（namespace）
│   │   └── locales/
│   │       ├── zh-CN.json
│   │       ├── zh-TW.json
│   │       ├── en.json
│   │       └── ja.json
│   └── api/
│       ├── http/
│       │   ├── _env.ts
│       │   └── README.md     # gen-openapi 使用说明
│       └── websocket/
│           └── rationale.md
```

### 3. 为 feature-common 添加 Storybook

在 `packages/feature-common` 中配置独立的 Storybook 服务：
- 添加 `.storybook/main.ts` 和 `preview.ts`
- 更新 `package.json` 添加 Storybook 脚本
- 创建示例 story（如果有组件）
- **仅做预览，不添加额外插件**

验证完成后将配置迁移到 feature-package 模板。

### 4. 更新 API 中间件格式

移除 `_base.middleware.ts` 的生成，改为在 `api/http/README.md` 中说明：
- 参考 `tools/gen-openapi/README.md` 中的 middleware 规范
- 使用 ky hooks 格式（`BeforeRequestHook`、`AfterResponseHook`）
- 中间件文件由 `gen-openapi` 工具的自动引入机制管理

### 5. 添加组件规范文档

在模板的 `src/components/README.md` 中定义：
- 目录结构要求（组件必须包一层目录）
- 命名规范
- 导出规范（必须有 `index.ts`）
- Stories 规范

## Impact Analysis

### 新增规范
- `gen-code-core` - 代码生成器核心功能规范（重命名自 `gen-app-core`）
- `feature-package-template` - Feature package 模板规范
- `storybook-package-level` - 包级别 Storybook 配置规范

### 修改文件
- 重命名：`tools/gen-app/` → `tools/gen-code/`
- 新增：`tools/gen-code/src/templates/feature-package/`
- 新增：`tools/gen-code/src/generators/feature-package.ts`
- 修改：`tools/gen-code/src/config/schema.ts`（添加 feature-package 类型）
- 新增：`packages/feature-common/.storybook/`
- 修改：`packages/feature-common/package.json`
- 修改：OpenSpec 规范和归档文件中的引用

### 用户价值
- ✅ 开发者可以通过 `pnpm gen-code --config <file>` 快速生成 feature package
- ✅ 统一的包结构和组件组织规范
- ✅ 独立的 Storybook 服务支持包级别组件预览
- ✅ 与 `gen-openapi` 工具集成，使用现代化的 API 客户端

## Dependencies

- 依赖 `gen-openapi` 工具已实现 ky-based client 生成
- 依赖 Storybook 7.x 支持

## Open Questions

无

## Success Criteria

1. ✅ 所有 `gen-app` 引用成功重命名为 `gen-code`
2. ✅ `pnpm gen-code --config feature.yaml` 可以生成完整的 feature package
3. ✅ 生成的 package 通过 TypeScript 类型检查
4. ✅ `packages/feature-common` 可以独立运行 Storybook 服务
5. ✅ 生成的 package 包含正确的 Storybook 配置
6. ✅ 所有模板文件中的变量正确替换
