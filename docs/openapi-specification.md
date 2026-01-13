# OpenAPI 规范文档

## 概述

本项目使用 OpenAPI 规范来定义 API 接口，并通过 `gen-openapi` 工具自动生成类型安全的 TypeScript 客户端代码。这种方法确保了前后端接口的一致性，并提供了编译时和运行时的类型安全保障。

## 什么是 OpenAPI？

OpenAPI 规范（以前称为 Swagger）是一种用于描述 RESTful API 的标准格式。它使用 YAML 或 JSON 格式来描述 API 的端点、请求参数、响应格式等。

### 核心优势

1. **接口文档即代码** - API 规范就是活文档，永远与代码同步
2. **类型安全** - 自动生成 TypeScript 类型，避免手动维护类型定义
3. **开发效率** - 前端可以独立开发，使用 Mock 数据进行测试
4. **减少错误** - 编译时和运行时双重验证，及早发现接口问题
5. **团队协作** - 统一的 API 规范，前后端开发者都能理解

## 文件结构规范

在项目中，API 相关文件遵循以下命名约定：

```
src/api/http/
├── _base.middleware.ts      # 全局中间件（可选，用户维护）
├── _env.ts                  # 环境配置（可选，用户维护）
├── user.openapi.yaml        # User API 规范（用户维护）
├── user.middleware.ts       # User 模块中间件（可选，用户维护）
├── user.openapi.ssd.md      # User API 补充文档（可选，用户维护）
├── user.zod.ts              # Zod 模式（自动生成，不要手动修改）
├── user.mock.ts             # Mock 数据生成器（自动生成，不要手动修改）
└── user.client.ts           # API 客户端（自动生成，不要手动修改）
```

### 文件说明

#### 用户维护的文件（永不覆盖）

- **`{module}.openapi.yaml`** - 必需的 OpenAPI 规范文件
- **`_base.middleware.ts`** - 可选的全局请求/响应中间件
- **`_env.ts`** - 可选的环境变量配置
- **`{module}.middleware.ts`** - 可选的模块特定中间件
- **`{module}.openapi.ssd.md`** - 可选的补充文档

#### 自动生成的文件（每次运行工具时覆盖）

- **`{module}.zod.ts`** - Zod 模式定义和 TypeScript 类型
- **`{module}.mock.ts`** - Mock 数据生成函数
- **`{module}.client.ts`** - API 客户端实现

## OpenAPI 规范编写指南

### 基本结构

一个完整的 OpenAPI 规范文件包含以下部分：

```yaml
openapi: 3.0.3
info:
  title: API 名称
  version: 1.0.0
  description: API 描述

servers:
  - url: https://api.example.com/v1

paths:
  # API 端点定义
  /users:
    get:
      # 操作定义
    post:
      # 操作定义

components:
  schemas:
    # 数据模型定义
```

### 详细示例

以下是一个用户管理 API 的完整示例：

```yaml
openapi: 3.0.3
info:
  title: User API
  version: 1.0.0
  description: 用户管理 API

servers:
  - url: https://api.example.com/v1

paths:
  /users:
    get:
      operationId: listUsers
      summary: 获取用户列表
      description: 分页获取所有用户
      parameters:
        - name: page
          in: query
          description: 页码
          schema:
            type: integer
            default: 1
            x-zod-min: 1
        - name: pageSize
          in: query
          description: 每页数量
          schema:
            type: integer
            default: 10
            x-zod-min: 1
            x-zod-max: 100
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserListResponse'

    post:
      operationId: createUser
      summary: 创建用户
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateUserRequest'
      responses:
        '201':
          description: 创建成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'

  /users/{id}:
    get:
      operationId: getUser
      summary: 获取用户详情
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
            x-zod-format: uuid
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: 用户不存在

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
          description: 用户 ID
          x-zod-format: uuid
        email:
          type: string
          description: 邮箱地址
          format: email
          x-zod-email: true
        name:
          type: string
          description: 用户名
          x-zod-min: 1
          x-zod-max: 100
        age:
          type: integer
          description: 年龄
          x-zod-min: 0
          x-zod-max: 150
        createdAt:
          type: string
          description: 创建时间
          format: date-time

    CreateUserRequest:
      type: object
      required:
        - email
        - name
      properties:
        email:
          type: string
          format: email
          x-zod-email: true
        name:
          type: string
          x-zod-min: 1
          x-zod-max: 100
        age:
          type: integer
          x-zod-min: 0
          x-zod-max: 150

    UserListResponse:
      type: object
      required:
        - data
        - pagination
      properties:
        data:
          type: array
          items:
            $ref: '#/components/schemas/User'
        pagination:
          type: object
          required:
            - page
            - pageSize
            - total
          properties:
            page:
              type: integer
            pageSize:
              type: integer
            total:
              type: integer
```

### x-zod-* 扩展字段

本项目支持自定义的 `x-zod-*` 扩展字段，用于生成更精确的 Zod 模式：

#### 字符串类型

| 扩展字段 | 说明 | 示例 |
|---------|------|------|
| `x-zod-format` | 字符串格式验证 | `email`, `uuid`, `url`, `datetime` |
| `x-zod-min` | 最小长度 | `x-zod-min: 1` |
| `x-zod-max` | 最大长度 | `x-zod-max: 100` |
| `x-zod-regex` | 正则表达式 | `x-zod-regex: "^[a-z]+$"` |
| `x-zod-email` | 邮箱验证 | `x-zod-email: true` |

#### 数字类型

| 扩展字段 | 说明 | 示例 |
|---------|------|------|
| `x-zod-min` | 最小值 | `x-zod-min: 0` |
| `x-zod-max` | 最大值 | `x-zod-max: 150` |

#### 示例

```yaml
email:
  type: string
  format: email
  x-zod-email: true        # 生成 z.string().email()

name:
  type: string
  x-zod-min: 1             # 生成 z.string().min(1)
  x-zod-max: 100           # 生成 z.string().max(100)

age:
  type: integer
  x-zod-min: 0             # 生成 z.number().min(0)
  x-zod-max: 150           # 生成 z.number().max(150)

id:
  type: string
  x-zod-format: uuid       # 生成 z.string().uuid()

code:
  type: string
  x-zod-regex: "^[A-Z]{3}$"  # 生成 z.string().regex(/^[A-Z]{3}$/)
```

## 编写规范的最佳实践

### 1. 使用有意义的 operationId

`operationId` 会被用作生成的客户端方法名，应该清晰、简洁：

```yaml
# 好的示例
operationId: listUsers
operationId: createUser
operationId: getUserById

# 不好的示例
operationId: list
operationId: doSomething
```

### 2. 提供详细的描述

为 API、参数、字段添加描述，帮助团队理解：

```yaml
paths:
  /users:
    get:
      summary: 获取用户列表
      description: 分页获取所有用户，支持按创建时间排序
      parameters:
        - name: page
          description: 页码，从 1 开始
          # ...
```

### 3. 明确必需字段

使用 `required` 数组明确哪些字段是必需的：

```yaml
User:
  type: object
  required:
    - id
    - email
    - name
  properties:
    # ...
```

### 4. 复用 Schema 定义

使用 `$ref` 引用可以避免重复定义：

```yaml
# 定义
components:
  schemas:
    User:
      type: object
      properties:
        # ...

# 使用
responses:
  '200':
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/User'
```

### 5. 规范的 HTTP 状态码

使用正确的 HTTP 状态码：

```yaml
responses:
  '200':
    description: 成功
  '201':
    description: 创建成功
  '400':
    description: 请求参数错误
  '401':
    description: 未授权
  '404':
    description: 资源不存在
  '500':
    description: 服务器内部错误
```

### 6. 一致的命名风格

- **路径**: 使用小写 + 短横线，如 `/user-profiles`
- **Schema 名称**: 使用大驼峰命名，如 `UserProfile`
- **属性名**: 使用小驼峰命名，如 `firstName`

### 7. 版本管理

在 URL 中包含版本号：

```yaml
servers:
  - url: https://api.example.com/v1
    description: 生产环境
  - url: https://api-staging.example.com/v1
    description: 测试环境
```

## 生成代码的使用

### 安装依赖

确保项目已安装以下依赖：

```bash
pnpm add ky zod @anatine/zod-mock @faker-js/faker
```

### 生成客户端代码

使用 `gen-openapi` 工具生成代码：

```bash
cd tools/gen-openapi

# 生成指定模块的客户端
deno run --allow-read --allow-write --allow-env --allow-sys \
  src/cli.ts <root-path> <module-name>

# 示例：生成 user 模块
deno run --allow-read --allow-write --allow-env --allow-sys \
  src/cli.ts ../../src/api/http user
```

### 客户端使用示例

#### 1. 创建客户端实例

```typescript
import { createClient } from './user.client.ts';

// 严格模式：启用运行时验证
const client = createClient({
  baseUrl: 'https://api.example.com/v1',
  mode: 'strict',
});
```

#### 2. 调用 API

```typescript
// 获取用户列表
const userList = await client.listUsers({ 
  page: 1, 
  pageSize: 10 
});

// 创建用户
const newUser = await client.createUser({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30,
});

// 获取单个用户
const user = await client.getUser({ id: '123e4567-e89b-12d3-a456-426614174000' });
```

#### 3. 错误处理

```typescript
try {
  const user = await client.getUser({ id: 'invalid-id' });
} catch (error) {
  if (error instanceof HTTPError) {
    if (error.response.status === 404) {
      console.log('用户不存在');
    }
  }
}
```

### 客户端模式

生成的客户端支持三种运行模式：

#### 1. strict 模式（推荐用于开发）

启用完整的请求和响应验证：

```typescript
const client = createClient({ 
  mode: 'strict',
  baseUrl: 'https://api.example.com/v1'
});

// 会验证请求参数和响应数据
// 如果不符合 schema，会抛出错误
const user = await client.getUser({ id: '123' });
```

#### 2. normal 模式（推荐用于生产）

直接发送请求，不进行运行时验证（更快）：

```typescript
const client = createClient({ 
  mode: 'normal',
  baseUrl: 'https://api.example.com/v1'
});

// 直接调用 API，不验证
const user = await client.getUser({ id: '123' });
```

#### 3. mock 模式（推荐用于测试）

返回 Mock 数据，不发送真实请求：

```typescript
const client = createClient({ 
  mode: 'mock',
});

// 返回随机生成的 mock 数据
// 非常适合前端独立开发和测试
const user = await client.getUser({ id: '123' });
```

### 使用 Mock 数据

```typescript
import { mocks } from './user.mock.ts';

// 生成单个用户
const mockUser = mocks.createUser();

// 生成用户列表
const mockUserList = mocks.listUsers();

// 自定义 mock 数据
const customMockUser = mocks.createUser({
  name: '自定义名称',
  email: 'custom@example.com',
});
```

### 中间件配置

#### 全局中间件

创建 `_base.middleware.ts` 来处理全局的请求/响应：

```typescript
import type { BeforeRequestHook, AfterResponseHook } from 'ky';

// 请求前处理
export const beforeRequest: BeforeRequestHook = async (request) => {
  // 添加认证 token
  const token = localStorage.getItem('auth_token');
  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
  
  // 添加请求 ID
  request.headers.set('X-Request-ID', crypto.randomUUID());
};

// 响应后处理
export const afterResponse: AfterResponseHook = async (request, options, response) => {
  // 处理 401 错误
  if (response.status === 401) {
    // 刷新 token 或跳转到登录页
    await refreshAuthToken();
  }
  
  // 统一错误处理
  if (!response.ok) {
    const error = await response.json();
    console.error('API Error:', error);
  }
  
  return response;
};
```

#### 模块特定中间件

创建 `{module}.middleware.ts` 来处理模块特定的逻辑：

```typescript
import type { BeforeRequestHook } from 'ky';

export const beforeRequest: BeforeRequestHook = async (request) => {
  // 添加模块特定的 header
  request.headers.set('X-Module', 'user');
  
  // 添加特定的追踪信息
  request.headers.set('X-User-Module-Version', '1.0.0');
};
```

## 常见问题

### Q: 如何处理嵌套的数据结构？

A: 使用 `$ref` 引用其他 schema：

```yaml
components:
  schemas:
    User:
      type: object
      properties:
        profile:
          $ref: '#/components/schemas/UserProfile'
    
    UserProfile:
      type: object
      properties:
        avatar:
          type: string
        bio:
          type: string
```

### Q: 如何处理联合类型（Union Types）？

A: 使用 `oneOf`：

```yaml
response:
  oneOf:
    - $ref: '#/components/schemas/SuccessResponse'
    - $ref: '#/components/schemas/ErrorResponse'
```

### Q: 如何定义数组响应？

A: 使用 `type: array` 和 `items`：

```yaml
responses:
  '200':
    content:
      application/json:
        schema:
          type: array
          items:
            $ref: '#/components/schemas/User'
```

### Q: 生成的代码可以手动修改吗？

A: 不建议。生成的文件（`.zod.ts`, `.mock.ts`, `.client.ts`）每次运行工具时都会被覆盖。如果需要自定义逻辑，应该：
- 使用中间件文件（`_base.middleware.ts`, `{module}.middleware.ts`）
- 在其他文件中包装生成的客户端

### Q: 如何处理文件上传？

A: OpenAPI 支持 `multipart/form-data`：

```yaml
requestBody:
  content:
    multipart/form-data:
      schema:
        type: object
        properties:
          file:
            type: string
            format: binary
          description:
            type: string
```

### Q: 如何添加认证？

A: 在 OpenAPI 规范中定义安全方案，并在中间件中实现：

```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

security:
  - bearerAuth: []
```

然后在 `_base.middleware.ts` 中添加 token：

```typescript
export const beforeRequest: BeforeRequestHook = async (request) => {
  const token = getAuthToken();
  request.headers.set('Authorization', `Bearer ${token}`);
};
```

## 工作流程建议

1. **设计 API** - 编写 `{module}.openapi.yaml` 文件
2. **生成代码** - 运行 `gen-openapi` 工具
3. **配置中间件** - 根据需要创建中间件文件
4. **开发调试** - 使用 `mock` 模式进行前端开发
5. **集成测试** - 使用 `strict` 模式验证接口
6. **上线部署** - 使用 `normal` 模式优化性能

## 参考资源

- [OpenAPI 规范官方文档](https://spec.openapis.org/oas/v3.0.3)
- [Zod 文档](https://zod.dev/)
- [ky 文档](https://github.com/sindresorhus/ky)
- [项目 gen-openapi 工具文档](../tools/gen-openapi/README.md)

## 总结

通过使用 OpenAPI 规范和 `gen-openapi` 工具，我们可以：

1. ✅ 实现前后端接口的统一定义
2. ✅ 自动生成类型安全的客户端代码
3. ✅ 提供编译时和运行时的双重验证
4. ✅ 支持 Mock 数据进行独立开发
5. ✅ 减少手动维护类型定义的工作量
6. ✅ 提高代码质量和开发效率

这种方法特别适合大型项目和团队协作，确保 API 的一致性和可维护性。
