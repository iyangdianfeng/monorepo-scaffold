# Proposal: Add OpenAPI Client Generator Tool

## Why

目前项目中的 API 客户端代码维护存在以下痛点：
1. **手动维护成本高**：随着 API 变更，需要手动更新类型定义和请求代码。
2. **缺乏运行时验证**：TypeScript 只能提供编译时类型检查，无法保证运行时后端返回数据的正确性。
3. **Mock 数据难以维护**：Mock 数据通常是静态的，难以模拟复杂的业务场景和边缘情况。
4. **客户端实现不统一**：不同的模块可能使用不同的 HTTP 客户端配置和拦截器逻辑。

为了解决这些问题，我们需要一个工具 `gen-openapi`，能够根据 OpenAPI 定义自动生成标准化的客户端代码、Zod 验证 Schema 和动态 Mock 数据。

## What Changes

开发 `tools/gen-openapi` 命令行工具，支持以下功能：

### 1. 命令行接口
提供简单的 CLI 命令，指定根路径和模块名称即可生成代码：
```bash
gen-openapi <root-path> <module-name>
# 例如: gen-openapi ./packages/feature-common/src/api/http user
```

### 2. 标准化文件输出
工具将根据约定的文件模式在指定目录下生成（或更新）以下文件：

- `_base.middleware.ts` (可选): 用户自定义的通用拦截器（不会被覆盖）
- `_base.openapi.yaml`: 基础 OpenAPI 定义（辅助文件，生成时忽略）
- `_env.ts` (可选): 导出公共环境变量
- `{module}.client.ts`: **核心生成文件**，基于 `ky.js` 封装的强类型客户端
- `{module}.middleware.ts` (可选): 用户自定义的模块级拦截器（不会被覆盖）
- `{module}.mock.ts`: **核心生成文件**，基于 Zod Schema 动态生成 Mock 数据
- `{module}.openapi.ssd.md`: 用户维护的接口文档（生成时忽略）
- `{module}.openapi.yaml`: 核心 OpenAPI 定义文件
- `{module}.zod.ts`: **核心生成文件**，包含所有 Schema 的 Zod 定义（用于验证和 Mock）

### 3. 基于 ky.js 的客户端
生成出的客户端将基于 `ky.js` 进行封装，提供：
- 类型安全的请求方法
- 统一的错误处理
- 支持中间件（拦截器）机制

### 4. 动态 Mock 数据
生成的 `{module}.mock.ts` 将利用 `{module}.zod.ts` 中的 Schema，使用 `@anatine/zod-mock` 和 `@faker-js/faker` 动态生成符合定义的 Mock 数据，而非死数据。

## Benefits

1. **自动化**：一键生成所有相关代码，减少重复劳动。
2. **一致性**：强制统一的文件结构和代码风格。
3. **安全性**：通过 Zod 提供运行时数据验证，确保前后Tv契约一致。
4. **开发体验**：自动生成的高质量 Mock 数据加速前端独立开发。

## Scope

### In Scope
- 开发 `gen-openapi` CLI 工具
- 实现 OpenAPI 解析逻辑（使用 `@openapi/parser`）
- 实现 Zod Schema 生成器（使用 `zod`）
- 实现基于 `ky.js` 的 Client 代码生成器
- 实现基于 Zod 的 Mock 数据生成器（使用 `@anatine/zod-mock`）
- 支持 `x-zod-*` 扩展字段以定制 Schema

### Out of Scope
- OpenAPI 定义文件的编辑器或 GUI
- 服务端代码生成
- 对 ky.js 以外的 HTTP 客户端支持

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| 生成代码覆盖用户自定义逻辑 | High | 明确分离生成文件（client, zod, mock）和用户文件（middleware, yaml, ssd.md），生成器只覆盖前者 |
| OpenAPI 定义不规范导致生成失败 | Medium | 提供详细的错误日志，支持 `x-zod-` 扩展来修正生成行为 |

## Success Metrics

1. 成功根据示例 `user.openapi.yaml` 生成完整且无类型错误的代码。
2. 生成的 Client 能够正确发起请求并处理响应。
3. 生成的 Mock 数据通过 Zod Schema 验证。
