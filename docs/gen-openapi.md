# gen-openapi 工具文档

## 目录

- [概述](#概述)
- [OpenAPI 规范说明](#openapi-规范说明)
- [工具功能](#工具功能)
- [安装与配置](#安装与配置)
- [使用指南](#使用指南)
- [文件结构约定](#文件结构约定)
- [OpenAPI 扩展](#openapi-扩展)
- [生成的代码使用](#生成的代码使用)
- [中间件支持](#中间件支持)
- [最佳实践](#最佳实践)
- [常见问题](#常见问题)

## 概述

`gen-openapi` 是一个强大的代码生成工具,可以从 OpenAPI 规范自动生成类型安全的 TypeScript API 客户端代码。该工具基于 Deno 运行,支持生成 Zod 校验、Mock 数据和完整的 HTTP 客户端。

### 主要特性

- 🎯 **类型安全**: 从 OpenAPI 定义生成 Zod schemas 和 TypeScript 类型
- 🔄 **自动生成客户端**: 基于 `ky.js` 创建即用型 API 客户端
- 🎭 **动态 Mock**: 使用 `@anatine/zod-mock` 和 `@faker-js/faker` 生成真实的模拟数据
- ✅ **运行时验证**: 使用 Zod 进行可选的请求/响应验证
- 🎨 **代码格式化**: 使用 Prettier 自动格式化生成的代码
- 🛡️ **安全更新**: 永不覆盖用户维护的文件(中间件、OpenAPI 规范)

## OpenAPI 规范说明

### 什么是 OpenAPI?

OpenAPI 规范(OAS)是一种标准化的 API 描述格式,用于描述 RESTful API 的结构、端点、参数、响应等信息。它使用 YAML 或 JSON 格式编写,是 API 设计和文档的行业标准。

### OpenAPI 规范结构

一个标准的 OpenAPI 文档包含以下主要部分:

```yaml
openapi: 3.0.3  # OpenAPI 版本
info:           # API 基本信息
  title: API 标题
  version: 1.0.0
  description: API 描述

servers:        # API 服务器地址
  - url: https://api.example.com/v1

paths:          # API 端点定义
  /endpoint:
    get:
      operationId: uniqueOperationName
      summary: 操作摘要
      parameters: []
      responses: {}

components:     # 可复用的组件
  schemas:      # 数据模型定义
    Model:
      type: object
      properties: {}
```

### OpenAPI 核心概念

#### 1. Paths (路径)

定义 API 的所有端点和 HTTP 方法:

```yaml
paths:
  /users/{id}:
    get:
      operationId: getUser
      summary: 获取用户信息
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
```

#### 2. Schemas (模式)

定义数据结构和类型:

```yaml
components:
  schemas:
    User:
      type: object
      required:
        - id
        - email
        - name
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        name:
          type: string
        age:
          type: integer
          minimum: 0
          maximum: 150
```

#### 3. Parameters (参数)

定义请求参数(路径、查询、头部、Cookie):

```yaml
parameters:
  - name: page
    in: query
    schema:
      type: integer
      default: 1
      minimum: 1
  - name: id
    in: path
    required: true
    schema:
      type: string
```

#### 4. Request Body (请求体)

定义请求正文:

```yaml
requestBody:
  required: true
  content:
    application/json:
      schema:
        $ref: '#/components/schemas/CreateUserRequest'
```

#### 5. Responses (响应)

定义可能的响应:

```yaml
responses:
  '200':
    description: 成功
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/User'
  '404':
    description: 未找到
```

### OpenAPI 数据类型

| OpenAPI 类型 | 格式 | TypeScript 类型 | Zod 类型 |
|------------|------|----------------|----------|
| `string` | - | `string` | `z.string()` |
| `string` | `email` | `string` | `z.string().email()` |
| `string` | `uuid` | `string` | `z.string().uuid()` |
| `string` | `date-time` | `string` | `z.string().datetime()` |
| `integer` | - | `number` | `z.number().int()` |
| `number` | - | `number` | `z.number()` |
| `boolean` | - | `boolean` | `z.boolean()` |
| `array` | - | `Array<T>` | `z.array(T)` |
| `object` | - | `object` | `z.object({})` |

## 工具功能

### 代码生成流程

```
OpenAPI YAML
     ↓
  解析验证
     ↓
  ┌────┴────┬────────┬────────┐
  ↓         ↓        ↓        ↓
Zod      Client    Mock     Types
Schema   Code      Data
```

### 生成的文件

#### 1. `{module}.zod.ts` - Zod 模式

将 OpenAPI schemas 转换为 Zod 定义:

```typescript
import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  age: z.number().int().min(0).max(150).optional(),
  createdAt: z.string().datetime().optional(),
});

export type User = z.infer<typeof UserSchema>;
```

#### 2. `{module}.client.ts` - API 客户端

基于 ky.js 的类型安全客户端:

```typescript
import ky from "ky";
import type * as Schemas from "./user.zod";

export interface ClientConfig {
  baseUrl: string;
  mode?: "strict" | "normal" | "mock";
}

export function createClient(config: ClientConfig) {
  const client = ky.create({
    prefixUrl: config.baseUrl,
    // 自动应用中间件
  });

  return {
    async getUser(params: { id: string }): Promise<Schemas.User> {
      return client.get(`users/${params.id}`).json();
    },
    // ... 其他方法
  };
}
```

#### 3. `{module}.mock.ts` - Mock 数据

动态生成测试数据:

```typescript
import { generateMock } from "@anatine/zod-mock";
import * as Schemas from "./user.zod";

export const mocks = {
  getUser: (overrides?: Partial<Schemas.User>) => ({
    ...generateMock(Schemas.UserSchema),
    ...overrides,
  }),
};
```

## 安装与配置

### 前置要求

- Deno 1.40+ (推荐使用最新版本)

### 安装 Deno

```bash
# macOS / Linux
curl -fsSL https://deno.land/install.sh | sh

# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex

# 使用 Homebrew (macOS)
brew install deno
```

### 验证安装

```bash
deno --version
```

## 使用指南

### 基本用法

```bash
# 基本命令格式
deno run --allow-read --allow-write --allow-env --allow-sys \
  tools/gen-openapi/src/cli.ts <root-path> <module-name>

# 示例:生成 user 模块的客户端
deno run --allow-read --allow-write --allow-env --allow-sys \
  tools/gen-openapi/src/cli.ts packages/feature-common/src/api/http user
```

### 权限说明

- `--allow-read`: 读取 OpenAPI 文件和配置
- `--allow-write`: 写入生成的文件
- `--allow-env`: 访问环境变量(用于配置)
- `--allow-sys`: 访问系统信息(用于路径解析)

### 启用详细日志

```bash
deno run --allow-read --allow-write --allow-env --allow-sys \
  tools/gen-openapi/src/cli.ts <root-path> <module-name> --verbose
```

### 完整工作流程

1. **准备 OpenAPI 规范**

   创建 `{module}.openapi.yaml` 文件:

   ```yaml
   openapi: 3.0.3
   info:
     title: User API
     version: 1.0.0
   
   paths:
     /users:
       get:
         operationId: listUsers
         # ...
   
   components:
     schemas:
       User:
         type: object
         # ...
   ```

2. **运行生成器**

   ```bash
   deno run --allow-read --allow-write --allow-env --allow-sys \
     tools/gen-openapi/src/cli.ts ./src/api/http user
   ```

3. **查看生成的文件**

   ```
   src/api/http/
   ├── user.openapi.yaml    # 你的 OpenAPI 规范
   ├── user.zod.ts          # ✓ 生成的 Zod schemas
   ├── user.mock.ts         # ✓ 生成的 Mock 数据
   └── user.client.ts       # ✓ 生成的 API 客户端
   ```

4. **在代码中使用**

   ```typescript
   import { createClient } from "./api/http/user.client";
   
   const client = createClient({
     baseUrl: "https://api.example.com/v1",
     mode: "strict"
   });
   
   const users = await client.listUsers({ page: 1 });
   ```

## 文件结构约定

### 目录结构

```
<root-path>/
├── _base.middleware.ts        # [可选] 全局中间件
├── _env.ts                    # [可选] 环境配置
├── {module}.openapi.yaml      # [必需] OpenAPI 规范
├── {module}.openapi.ssd.md    # [可选] 补充文档
├── {module}.middleware.ts     # [可选] 模块中间件
├── {module}.zod.ts            # [生成] Zod schemas
├── {module}.mock.ts           # [生成] Mock 数据
└── {module}.client.ts         # [生成] API 客户端
```

### 文件分类

#### 用户维护文件(永不覆盖)

- `_base.middleware.ts`: 应用于所有 API 调用的基础中间件
- `_env.ts`: 环境配置(如 API baseUrl)
- `{module}.middleware.ts`: 特定模块的中间件
- `{module}.openapi.yaml`: OpenAPI 规范定义(**必需**)
- `{module}.openapi.ssd.md`: 补充说明文档

#### 生成文件(总是覆盖)

- `{module}.zod.ts`: Zod schemas 和 TypeScript 类型
- `{module}.mock.ts`: Mock 数据生成器
- `{module}.client.ts`: API 客户端实现

> ⚠️ **重要**: 请勿手动编辑生成的文件,它们会在下次运行时被覆盖

## OpenAPI 扩展

`gen-openapi` 支持自定义的 `x-zod-*` 扩展来精细控制 Zod schema 生成:

### 支持的扩展

#### 1. `x-zod-format`

指定字符串的验证格式:

```yaml
properties:
  id:
    type: string
    x-zod-format: uuid        # z.string().uuid()
  email:
    type: string
    x-zod-format: email       # z.string().email()
  website:
    type: string
    x-zod-format: url         # z.string().url()
  createdAt:
    type: string
    x-zod-format: datetime    # z.string().datetime()
```

#### 2. `x-zod-min` / `x-zod-max`

设置最小/最大值或长度:

```yaml
properties:
  age:
    type: integer
    x-zod-min: 0
    x-zod-max: 150
  # 生成: z.number().int().min(0).max(150)

  name:
    type: string
    x-zod-min: 1
    x-zod-max: 100
  # 生成: z.string().min(1).max(100)

  tags:
    type: array
    x-zod-min: 1
    x-zod-max: 10
    items:
      type: string
  # 生成: z.array(z.string()).min(1).max(10)
```

#### 3. `x-zod-regex`

应用正则表达式验证:

```yaml
properties:
  phoneNumber:
    type: string
    x-zod-regex: "^\\+?[1-9]\\d{1,14}$"
  # 生成: z.string().regex(/^\+?[1-9]\d{1,14}$/)

  username:
    type: string
    x-zod-regex: "^[a-zA-Z0-9_-]{3,16}$"
  # 生成: z.string().regex(/^[a-zA-Z0-9_-]{3,16}$/)
```

### 扩展使用示例

```yaml
components:
  schemas:
    User:
      type: object
      required:
        - id
        - email
        - username
      properties:
        id:
          type: string
          x-zod-format: uuid
        email:
          type: string
          x-zod-format: email
        username:
          type: string
          x-zod-min: 3
          x-zod-max: 20
          x-zod-regex: "^[a-zA-Z0-9_]+$"
        age:
          type: integer
          x-zod-min: 13
          x-zod-max: 120
        bio:
          type: string
          x-zod-max: 500
        website:
          type: string
          x-zod-format: url
```

生成的 Zod Schema:

```typescript
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  username: z.string().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/),
  age: z.number().int().min(13).max(120).optional(),
  bio: z.string().max(500).optional(),
  website: z.string().url().optional(),
});
```

## 生成的代码使用

### 客户端模式

生成的客户端支持三种运行模式:

#### 1. Strict 模式(严格模式)

使用 Zod schemas 验证请求和响应:

```typescript
const client = createClient({
  baseUrl: "https://api.example.com/v1",
  mode: "strict", // 默认模式
});

// 如果响应不匹配 schema,会抛出错误
const user = await client.getUser({ id: "123" });
```

**优点**:
- 运行时类型安全
- 及早发现 API 变更
- 数据结构验证

**缺点**:
- 略微降低性能
- 需要额外的验证开销

#### 2. Normal 模式(正常模式)

不进行运行时验证,直接调用 API:

```typescript
const client = createClient({
  baseUrl: "https://api.example.com/v1",
  mode: "normal",
});

// 更快,但没有运行时验证
const user = await client.getUser({ id: "123" });
```

**优点**:
- 性能最优
- 编译时仍有类型检查

**缺点**:
- 无运行时验证
- 可能收到不符合预期的数据

#### 3. Mock 模式(模拟模式)

返回 mock 数据,不发起真实请求:

```typescript
const client = createClient({
  baseUrl: "https://api.example.com/v1",
  mode: "mock",
});

// 返回模拟数据,不调用真实 API
const user = await client.getUser({ id: "123" });
// 返回: { id: "uuid...", email: "test@example.com", ... }
```

**用途**:
- 开发阶段测试
- 离线开发
- 单元测试
- UI 开发

### API 客户端使用示例

```typescript
import { createClient } from "./api/http/user.client";

// 创建客户端实例
const userClient = createClient({
  baseUrl: process.env.API_BASE_URL || "https://api.example.com/v1",
  mode: "strict",
});

// 使用示例

// 获取用户列表
const users = await userClient.listUsers({
  page: 1,
  pageSize: 20,
});

// 创建用户
const newUser = await userClient.createUser({
  name: "张三",
  email: "zhangsan@example.com",
  age: 25,
});

// 获取单个用户
const user = await userClient.getUser({
  id: newUser.id,
});

// 类型安全 - TypeScript 会检查参数
// ✗ 错误示例
await userClient.getUser({ userId: "123" }); // 类型错误:应该是 'id'
await userClient.createUser({ name: 123 }); // 类型错误:应该是 string
```

### Mock 数据使用

```typescript
import { mocks } from "./api/http/user.mock";

// 生成默认 mock 数据
const mockUser = mocks.getUser();
console.log(mockUser);
// {
//   id: "550e8400-e29b-41d4-a716-446655440000",
//   email: "john.doe@example.com",
//   name: "John Doe",
//   age: 30,
//   createdAt: "2024-01-10T10:30:00Z"
// }

// 自定义部分字段
const customMockUser = mocks.getUser({
  name: "自定义名称",
  age: 99,
});

// 生成列表
const mockUsers = Array.from({ length: 10 }, () => mocks.getUser());
```

### 在测试中使用

```typescript
import { describe, it, expect } from "vitest";
import { createClient } from "./api/http/user.client";
import { mocks } from "./api/http/user.mock";

describe("User Component", () => {
  it("should display user information", async () => {
    // 使用 mock 模式
    const client = createClient({
      baseUrl: "https://api.example.com/v1",
      mode: "mock",
    });

    const user = await client.getUser({ id: "123" });
    
    expect(user).toHaveProperty("id");
    expect(user).toHaveProperty("email");
    expect(user).toHaveProperty("name");
  });

  it("should create user with mock data", () => {
    const mockUser = mocks.createUser({
      name: "测试用户",
      email: "test@example.com",
    });

    expect(mockUser.name).toBe("测试用户");
    expect(mockUser.email).toBe("test@example.com");
  });
});
```

## 中间件支持

中间件允许你在请求前后添加自定义逻辑,如身份验证、日志记录、错误处理等。

### 基础中间件 (`_base.middleware.ts`)

应用于所有生成的客户端:

```typescript
import type { BeforeRequestHook, AfterResponseHook } from "ky";

// 请求前钩子
export const beforeRequest: BeforeRequestHook = async (request) => {
  // 添加认证 token
  const token = localStorage.getItem("access_token");
  if (token) {
    request.headers.set("Authorization", `Bearer ${token}`);
  }

  // 添加请求 ID
  request.headers.set("X-Request-ID", crypto.randomUUID());

  // 日志记录
  console.log(`[API Request] ${request.method} ${request.url}`);
};

// 响应后钩子
export const afterResponse: AfterResponseHook = async (
  request,
  options,
  response
) => {
  // 处理 401 未授权
  if (response.status === 401) {
    // 尝试刷新 token
    const newToken = await refreshToken();
    if (newToken) {
      // 重试请求
      request.headers.set("Authorization", `Bearer ${newToken}`);
      return ky(request);
    } else {
      // 跳转到登录页
      window.location.href = "/login";
    }
  }

  // 全局错误处理
  if (!response.ok) {
    const error = await response.json();
    console.error(`[API Error] ${response.status}:`, error);
  }

  return response;
};
```

### 模块中间件 (`{module}.middleware.ts`)

仅应用于特定模块:

```typescript
import type { BeforeRequestHook, AfterResponseHook } from "ky";

// 用户模块专用中间件
export const beforeRequest: BeforeRequestHook = async (request) => {
  // 添加模块特定的头部
  request.headers.set("X-Module", "user");
  
  // 用户模块的特殊处理
  if (request.url.includes("/users/me")) {
    // 确保有 token
    const token = localStorage.getItem("access_token");
    if (!token) {
      throw new Error("Authentication required for /users/me");
    }
  }
};

export const afterResponse: AfterResponseHook = async (
  request,
  options,
  response
) => {
  // 用户数据缓存
  if (request.method === "GET" && response.ok) {
    const data = await response.clone().json();
    cacheUserData(data);
  }

  return response;
};
```

### 中间件执行顺序

```
请求 → beforeRequest (base) → beforeRequest (module) → API
                                                         ↓
响应 ← afterResponse (base) ← afterResponse (module) ← API
```

### 高级中间件示例

#### 1. 请求重试

```typescript
import type { BeforeRetryHook } from "ky";

export const beforeRetry: BeforeRetryHook = async ({
  request,
  options,
  error,
  retryCount,
}) => {
  console.log(`Retrying request (attempt ${retryCount})...`);
  
  // 指数退避
  const delay = Math.min(1000 * 2 ** retryCount, 10000);
  await new Promise(resolve => setTimeout(resolve, delay));
};
```

#### 2. 请求/响应转换

```typescript
export const beforeRequest: BeforeRequestHook = async (request) => {
  // 转换日期格式
  if (request.method === "POST" || request.method === "PUT") {
    const body = await request.json();
    const transformedBody = transformDates(body);
    return new Request(request, {
      body: JSON.stringify(transformedBody),
    });
  }
};

export const afterResponse: AfterResponseHook = async (
  request,
  options,
  response
) => {
  // 解析响应中的日期字符串
  if (response.ok) {
    const data = await response.json();
    const parsedData = parseDates(data);
    return new Response(JSON.stringify(parsedData), response);
  }
  return response;
};
```

#### 3. 性能监控

```typescript
const timings = new Map<string, number>();

export const beforeRequest: BeforeRequestHook = async (request) => {
  const requestId = request.headers.get("X-Request-ID") || crypto.randomUUID();
  timings.set(requestId, Date.now());
  request.headers.set("X-Request-ID", requestId);
};

export const afterResponse: AfterResponseHook = async (
  request,
  options,
  response
) => {
  const requestId = request.headers.get("X-Request-ID");
  if (requestId && timings.has(requestId)) {
    const duration = Date.now() - timings.get(requestId)!;
    console.log(`[Performance] ${request.method} ${request.url}: ${duration}ms`);
    timings.delete(requestId);
  }
  return response;
};
```

## 最佳实践

### 1. OpenAPI 规范编写

#### ✅ 推荐做法

```yaml
# 使用有意义的 operationId
paths:
  /users:
    get:
      operationId: listUsers  # ✓ 清晰明确
      
# 复用 schema 定义
components:
  schemas:
    User:
      type: object
      # ...
    
paths:
  /users:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'  # ✓ 复用

# 使用 required 标记必需字段
schemas:
  User:
    type: object
    required:
      - id
      - email
    properties:
      id:
        type: string
      email:
        type: string
```

#### ❌ 避免做法

```yaml
# 避免内联 schema
paths:
  /users:
    get:
      responses:
        '200':
          content:
            application/json:
              schema:  # ✗ 应该使用 $ref
                type: object
                properties:
                  id:
                    type: string

# 避免模糊的 operationId
paths:
  /users:
    get:
      operationId: get1  # ✗ 不清晰
```

### 2. 目录组织

```
src/api/http/
├── _base.middleware.ts      # 全局中间件
├── _env.ts                  # 环境配置
├── user/                    # 按模块组织
│   ├── user.openapi.yaml
│   ├── user.middleware.ts
│   ├── user.zod.ts
│   ├── user.mock.ts
│   └── user.client.ts
└── product/
    ├── product.openapi.yaml
    ├── product.zod.ts
    ├── product.mock.ts
    └── product.client.ts
```

### 3. 版本管理

- 将 OpenAPI 文件纳入版本控制
- 生成的文件也应提交到 Git(方便代码审查)
- 在 CI/CD 中验证生成的代码是最新的

```bash
# package.json
{
  "scripts": {
    "generate:api": "deno run --allow-read --allow-write --allow-env --allow-sys tools/gen-openapi/src/cli.ts src/api/http user",
    "check:api": "npm run generate:api && git diff --exit-code src/api/http"
  }
}
```

### 4. 类型导入

```typescript
// ✓ 推荐:导入类型时使用 type
import type { User } from "./api/http/user.zod";
import { createClient } from "./api/http/user.client";

// ✓ 推荐:命名空间导入
import type * as UserTypes from "./api/http/user.zod";
const user: UserTypes.User = await client.getUser({ id: "123" });
```

### 5. 环境配置

创建 `_env.ts` 管理环境变量:

```typescript
// _env.ts
export const config = {
  baseUrl: process.env.VITE_API_BASE_URL || "https://api.example.com/v1",
  timeout: 30000,
  retry: {
    limit: 3,
    methods: ["get"],
    statusCodes: [408, 429, 500, 502, 503, 504],
  },
};

// 在客户端中使用
import { config } from "./_env";
import { createClient } from "./user.client";

const client = createClient({
  baseUrl: config.baseUrl,
  mode: "strict",
});
```

### 6. 错误处理

```typescript
import { createClient } from "./api/http/user.client";
import type { User } from "./api/http/user.zod";

async function fetchUser(id: string): Promise<User | null> {
  try {
    const client = createClient({
      baseUrl: "https://api.example.com/v1",
      mode: "strict",
    });
    
    return await client.getUser({ id });
  } catch (error) {
    if (error instanceof HTTPError) {
      if (error.response.status === 404) {
        console.warn(`User ${id} not found`);
        return null;
      }
      if (error.response.status >= 500) {
        console.error("Server error:", error);
        // 显示错误提示
      }
    }
    throw error;
  }
}
```

## 常见问题

### Q1: 如何更新已生成的代码?

**A**: 直接重新运行生成命令即可,生成的文件会被覆盖:

```bash
deno run --allow-read --allow-write --allow-env --allow-sys \
  tools/gen-openapi/src/cli.ts src/api/http user
```

### Q2: 生成的代码有类型错误怎么办?

**A**: 可能的原因:
1. OpenAPI 规范有错误 → 检查 YAML 语法
2. Zod 转换逻辑问题 → 检查 `x-zod-*` 扩展
3. 依赖版本不匹配 → 确保 `zod`, `ky` 版本正确

### Q3: 如何添加自定义请求头?

**A**: 在 `_base.middleware.ts` 中添加:

```typescript
export const beforeRequest: BeforeRequestHook = async (request) => {
  request.headers.set("X-Custom-Header", "value");
};
```

### Q4: Mock 模式下如何自定义返回数据?

**A**: 修改 `{module}.mock.ts` 文件(注意:此文件会被覆盖,建议在外部封装):

```typescript
// custom-mocks.ts
import { mocks as generatedMocks } from "./user.mock";

export const customMocks = {
  getUser: (id: string) => generatedMocks.getUser({
    id,
    name: "Fixed Name",
  }),
};
```

### Q5: 支持哪些 OpenAPI 版本?

**A**: 目前支持 OpenAPI 3.0.x 版本。不支持 Swagger 2.0(需手动升级到 OpenAPI 3.0)。

### Q6: 如何处理文件上传?

**A**: OpenAPI 定义文件上传:

```yaml
paths:
  /upload:
    post:
      requestBody:
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                file:
                  type: string
                  format: binary
```

生成的客户端会支持 `FormData`:

```typescript
const formData = new FormData();
formData.append("file", fileBlob);
await client.uploadFile(formData);
```

### Q7: 如何禁用某个端点的生成?

**A**: 目前工具会生成 OpenAPI 中定义的所有端点。如果不想生成某个端点,从 OpenAPI 规范中移除即可。

### Q8: 生成的代码能在浏览器中直接运行吗?

**A**: 可以,生成的代码是标准的 TypeScript/JavaScript,依赖 `ky` (支持浏览器和 Node.js)。确保:
- 使用打包工具(如 Vite, Webpack)
- 安装运行时依赖:`ky`, `zod`, `@anatine/zod-mock`, `@faker-js/faker`

### Q9: 如何在 React/Vue 中使用?

**A**: 
```typescript
// React 示例
import { createClient } from "@/api/http/user.client";
import { useQuery } from "@tanstack/react-query";

const client = createClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
});

function UserProfile({ userId }: { userId: string }) {
  const { data: user } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => client.getUser({ id: userId }),
  });

  return <div>{user?.name}</div>;
}
```

### Q10: 性能优化建议?

**A**:
1. **生产环境使用 `normal` 模式**:减少验证开销
2. **启用 HTTP 缓存**:在中间件中实现缓存逻辑
3. **使用 HTTP/2**:利用多路复用
4. **按需导入**:只导入需要的类型和函数

```typescript
// ✓ 按需导入
import type { User } from "./user.zod";
import { createClient } from "./user.client";

// ✗ 避免全部导入
import * as Everything from "./user.client";
```

## 参考资源

- [OpenAPI 规范官方文档](https://swagger.io/specification/)
- [Zod 文档](https://zod.dev/)
- [ky HTTP 客户端](https://github.com/sindresorhus/ky)
- [Deno 官方网站](https://deno.land/)

## 更新日志

### v0.1.0 (2026-01-09)

- ✨ 初始版本发布
- 支持 OpenAPI 3.0.x
- 生成 Zod schemas, API client, Mock data
- 支持 `x-zod-*` 扩展
- 支持中间件系统

---

**维护者**: Enterprise Frontend Team  
**最后更新**: 2026-01-10
