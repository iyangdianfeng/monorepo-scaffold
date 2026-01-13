---
change_id: add-gen-openapi-tool
status: completed
complexity: complex
current_phase: 5
total_phases: 5
created_at: 2026-01-06T16:00:00+08:00
updated_at: 2026-01-09T16:00:00+08:00
---

## 任务概述

开发 `tools/gen-openapi` 工具，根据 OpenAPI 定义生成 TypeScript Client，支持：
- Zod Schema 生成（含 x-zod-* 扩展）
- Mock 数据生成
- 单文件 Client 输出
- CLI 接口

## 执行计划

| Phase | 阶段名称 | 状态 | 会话 | 完成时间 |
| ----- | -------- | --------- | --------- | -------- |
| 1     | 基础设施 & CLI 骨架 | ✅ 完成 | Session 1 | 2026-01-08 |
| 2     | OpenAPI 解析器 & Zod 生成器 | ✅ 完成 | Session 2 | 2026-01-08 |
| 3     | Mock & Client 生成器 | ✅ 完成 | Session 3 | 2026-01-09 |
| 4     | 集成 & 优化 | ✅ 完成 | Session 4 | 2026-01-09 |
| 5     | 文档 & 发布 | ✅ 完成 | Session 4 | 2026-01-09 |

## 会话历史

### Session 1 - Phase 1: Infrastructure & CLI Skeleton (2026-01-08)

**完成任务**:
- ✅ 创建 `deno.json` 配置文件
- ✅ 安装所有依赖 (commander, zod, prettier, @apidevtools/swagger-parser, @anatine/zod-mock, @faker-js/faker)
- ✅ 实现 CLI 入口 (`src/cli.ts`)
- ✅ 实现日志工具 (`src/logger.ts`)
- ✅ 测试 CLI 基本功能（参数解析、路径验证、帮助信息）

**交付物**:
- `tools/gen-openapi/deno.json`
- `tools/gen-openapi/src/cli.ts`
- `tools/gen-openapi/src/logger.ts`

**技术要点**:
- 使用 Deno 作为运行时
- 使用 npm 依赖通过 `npm:` 前缀引入
- CLI 使用 commander 库，需要在 `parseAsync()` 时添加 node 和脚本名前缀
- 实现了路径验证和 OpenAPI 文件存在性检查

### Session 2 - Phase 2: OpenAPI Parser & Zod Generator (2026-01-08)

**完成任务**:
- ✅ 实现 OpenAPI Parser (`src/parser.ts`)
  - ✅ 使用 `@apidevtools/swagger-parser` 解析和验证 OpenAPI 文件
  - ✅ 自动解析 `$ref` 引用
  - ✅ 提取 schemas 和 operations
  - ✅ 提取 x-zod-* 扩展字段
- ✅ 实现 Zod Generator (`src/generators/zod.ts`)
  - ✅ 支持所有基础类型（string, number, integer, boolean, array, object）
  - ✅ 支持 x-zod-* 扩展（min, max, email, uuid, url, regex 等）
  - ✅ 生成 Zod Schema 定义和 TypeScript 类型
  - ✅ 处理 optional 和 nullable 字段
- ✅ 创建测试示例 (`examples/user.openapi.yaml`)
- ✅ 创建测试脚本验证生成器功能

**交付物**:
- `tools/gen-openapi/src/parser.ts`
- `tools/gen-openapi/src/generators/zod.ts`
- `tools/gen-openapi/examples/user.openapi.yaml`
- `tools/gen-openapi/src/test.ts`

**技术要点**:
- 使用 `@apidevtools/swagger-parser` 的 `dereference` 方法自动解析所有引用
- 定义完整的 OpenAPI v3 类型系统
- Zod 生成器支持递归处理嵌套对象和数组
- 支持通过 x-zod-* 扩展自定义验证规则
- 测试验证：成功解析示例 OpenAPI 文件并生成正确的 Zod Schema

### Session 3 - Phase 3: Mock & Client Generators (2026-01-09)

**完成任务**:
- ✅ 实现 Mock Generator (`src/generators/mock.ts`)
  - ✅ 基于 Zod Schema 使用 `@anatine/zod-mock` 生成动态 Mock 数据
  - ✅ 集成 `@faker-js/faker` 提供真实感数据
  - ✅ 为每个 operation 生成 mock 函数
  - ✅ 通过 schema 结构匹配自动关联正确的 schema
- ✅ 实现 Client Generator (`src/generators/client.ts`)
  - ✅ 基于 `ky.js` 生成类型安全的 API 客户端
  - ✅ 支持可选的 middleware 机制（base 和 module 级别）
  - ✅ **在生成时检查 middleware 文件存在性，避免运行时 try-catch**
  - ✅ 为每个 operation 生成类型化的方法
  - ✅ 集成 Zod 进行请求/响应验证
  - ✅ 正确处理 path/query 参数和 request body
- ✅ 实现主生成器编排 (`src/main.ts`)
  - ✅ 整合解析、生成、格式化、写入流程
  - ✅ 集成 Prettier 代码格式化
  - ✅ 输出详细的日志信息
- ✅ 集成到 CLI (`src/cli.ts`)
- ✅ 添加 ky 依赖到 `deno.json`
- ✅ 修复 client generator 缺少 zod 导入的 bug
- ✅ 完整测试生成流程
- ✅ 使用 `deno check` 验证生成代码

**交付物**:
- `tools/gen-openapi/src/generators/mock.ts`
- `tools/gen-openapi/src/generators/client.ts`
- `tools/gen-openapi/src/main.ts`
- `tools/gen-openapi/examples/user.zod.ts` (生成)
- `tools/gen-openapi/examples/user.mock.ts` (生成)
- `tools/gen-openapi/examples/user.client.ts` (生成)

**技术要点**:
- Mock Generator 通过结构匹配算法将响应 schema 关联到已知的 schema 名称
- Client Generator 生成完整的类型化 API 方法，包括参数和返回值类型
- **改进**：Client Generator 在生成时检查 middleware 文件是否存在，只在存在时才生成静态导入，避免了运行时的动态 import 和 try-catch
- 使用 Prettier 格式化生成的代码，需要 `--allow-sys` 权限
- 所有生成的代码通过 Deno 类型检查

### Session 4 - Phase 4 & 5: Integration, Polish, Documentation & Release (2026-01-09)

**完成任务**:
- ✅ 完善文件写入逻辑，添加用户文件检查功能
- ✅ 添加 `checkUserFiles()` 辅助函数验证用户维护的文件
- ✅ 创建全面的单元测试 (`src/main_test.ts`)
  - 测试完整生成流程
  - 测试生成的 Zod Schema
  - 测试生成的 Mock 函数
  - 测试生成的 Client (不同模式)
  - 测试 Mock 模式返回有效数据
- ✅ 创建详细的 README 文档
- ✅ 创建 `gen-openapi.sh` 便捷脚本
- ✅ 更新 `tasks.md` 标记所有任务完成

**交付物**:
- `tools/gen-openapi/README.md` - 完整的使用文档
- `tools/gen-openapi/src/main_test.ts` - 单元测试（5 个测试用例）
- `gen-openapi.sh` - 根目录便捷脚本
- `openspec/changes/add-gen-openapi-tool/handoff/step-4.json` - 会话交接数据

**测试结果**:
- 单元测试: 5 passed, 0 failed
- 类型检查: 所有生成文件通过 `deno check`
- 集成测试: 完整流程验证通过

**技术要点**:
- 添加了用户文件存在性检查，提供有用的警告信息
- 完整的测试覆盖核心功能
- README 包含所有使用场景和示例
- 便捷脚本简化了工具的使用

## 项目总结

### 完成状态
✅ **所有任务已完成**

### 总体统计
- **总会话数**: 4
- **总任务数**: 23
- **创建文件**: 13 个
- **修改文件**: 5 个

### 交付物清单

**核心代码**:
- `tools/gen-openapi/src/cli.ts` - CLI 入口
- `tools/gen-openapi/src/logger.ts` - 日志工具
- `tools/gen-openapi/src/parser.ts` - OpenAPI 解析器
- `tools/gen-openapi/src/main.ts` - 主生成器编排
- `tools/gen-openapi/src/generators/zod.ts` - Zod Schema 生成器
- `tools/gen-openapi/src/generators/mock.ts` - Mock 数据生成器
- `tools/gen-openapi/src/generators/client.ts` - API Client 生成器

**测试与文档**:
- `tools/gen-openapi/src/main_test.ts` - 单元测试
- `tools/gen-openapi/README.md` - 完整文档

**示例**:
- `tools/gen-openapi/examples/user.openapi.yaml` - 示例 OpenAPI 定义
- `tools/gen-openapi/examples/user.zod.ts` - 生成的 Zod Schema
- `tools/gen-openapi/examples/user.mock.ts` - 生成的 Mock 数据
- `tools/gen-openapi/examples/user.client.ts` - 生成的 API Client

**工具**:
- `gen-openapi.sh` - 便捷启动脚本
- `tools/gen-openapi/deno.json` - Deno 配置

### 功能特性

✅ **核心功能**:
- OpenAPI 3.0 文件解析和验证
- 自动解析 `$ref` 引用
- 生成 Zod Schema 和 TypeScript 类型
- 支持 `x-zod-*` 扩展字段
- 生成基于 `ky.js` 的类型安全 API Client
- 生成动态 Mock 数据（使用 faker）
- Prettier 自动格式化生成代码

✅ **高级特性**:
- 三种客户端模式: strict, normal, mock
- 可选的 base 和 module 级别 middleware
- 文件写入保护（不覆盖用户文件）
- 详细的日志输出
- 全面的单元测试

### 使用方式

```bash
# 使用便捷脚本
./gen-openapi.sh <root-path> <module-name>

# 示例
./gen-openapi.sh packages/feature-common/src/api/http user
```

### 成功指标

✅ 所有成功指标已达成：
1. ✅ 成功根据示例 `user.openapi.yaml` 生成完整且无类型错误的代码
2. ✅ 生成的 Client 能够正确发起请求并处理响应
3. ✅ 生成的 Mock 数据通过 Zod Schema 验证

🎉 **提案已全部完成！**
