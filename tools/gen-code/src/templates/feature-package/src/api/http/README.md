# HTTP API 使用说明

本包使用 `@tools/gen-openapi` 工具生成类型安全的 API 客户端。

## 生成 API 客户端

### 1. 编写 OpenAPI 规范

在 `src/api/http/` 目录下创建 OpenAPI YAML 文件：

```yaml
# src/api/http/auth.openapi.yaml
openapi: 3.0.0
info:
  title: Auth API
  version: 1.0.0
paths:
  /login:
    post:
      operationId: login
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                type: object
                properties:
                  token:
                    type: string
```

### 2. 生成客户端代码

```bash
deno run --allow-read --allow-write --allow-env --allow-sys \
  ../../tools/gen-openapi/src/cli.ts src/api/http auth
```

这会生成：
- `auth.zod.ts` - Zod schemas 和 TypeScript 类型
- `auth.mock.ts` - Mock 数据生成器
- `auth.client.ts` - API 客户端

### 3. 使用客户端

```typescript
import { createClient } from './api/http/auth.client';

const authClient = createClient({
  baseUrl: import.meta.env.VITE_API_URL,
  mode: 'strict', // 启用运行时验证
});

const { token } = await authClient.login({
  email: 'user@example.com',
  password: 'password',
});
```

## Middleware 配置

参考 `tools/gen-openapi/README.md` 中的 Middleware 说明：

- 创建 `_base.middleware.ts` 配置全局中间件（认证、错误处理）
- 创建 `{module}.middleware.ts` 配置模块特定中间件

### 示例：_base.middleware.ts

```typescript
import type { BeforeRequestHook, AfterResponseHook } from 'ky';

export const beforeRequest: BeforeRequestHook = async (request) => {
  const token = localStorage.getItem('token');
  if (token) {
    request.headers.set('Authorization', `Bearer ${token}`);
  }
};

export const afterResponse: AfterResponseHook = async (request, options, response) => {
  if (response.status === 401) {
    // 处理 token 过期
    localStorage.removeItem('token');
    window.location.href = '/auth';
  }
  return response;
};
```

详细文档：`../../tools/gen-openapi/README.md`
