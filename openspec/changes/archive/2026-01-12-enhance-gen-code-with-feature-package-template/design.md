# Design Document: enhance-gen-code-with-feature-package-template

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     gen-code CLI Tool                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    │
│  │  web-app     │    │feature-package│   │   future     │    │
│  │  generator   │    │  generator    │    │  generators  │    │
│  └──────────────┘    └──────────────┘    └──────────────┘    │
│         │                    │                    │            │
│         └────────────────────┴────────────────────┘            │
│                              │                                 │
│                    ┌─────────▼─────────┐                       │
│                    │  Plop.js Engine   │                       │
│                    │  + Handlebars     │                       │
│                    └─────────┬─────────┘                       │
│                              │                                 │
│         ┌────────────────────┴────────────────────┐            │
│         │                                         │            │
│    ┌────▼────┐                              ┌─────▼─────┐     │
│    │Templates│                              │  Config   │     │
│    │  - web  │                              │  Schema   │     │
│    │  - feat │                              │  (Zod)    │     │
│    └─────────┘                              └───────────┘     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
              ┌───────────────────────────────┐
              │   Generated Output            │
              ├───────────────────────────────┤
              │  apps/my-app/                 │
              │  packages/feature-auth/       │
              └───────────────────────────────┘
```

## Component Design

### 1. Configuration Schema

#### 扩展配置类型

```typescript
// src/config/schema.ts

// 新增 FeaturePackageConfig
const FeaturePackageConfigSchema = z.object({
  package: z.object({
    name: z.string().regex(/^@feature\/[a-z-]+$/, 
      'Package name must be in format @feature/xxx'),
    version: z.string().default('0.0.1'),
    description: z.string(),
    private: z.boolean().default(true),
  }),
  i18n: z.object({
    namespace: z.string(), // e.g., '@feature/auth'
  }),
  api: z.object({
    includeHttp: z.boolean().default(true),
    includeWebSocket: z.boolean().default(false),
  }).optional(),
});

// 扩展 AppConfig union
const AppConfigSchema = z.discriminatedUnion('type', [
  WebAppConfigSchema,
  FeaturePackageConfigSchema, // 新增
]);
```

#### 配置示例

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

---

### 2. Template Structure

#### feature-package 模板目录结构

```
tools/gen-code/src/templates/feature-package/
├── package.json.hbs           # 模板化
├── tsconfig.json              # 静态文件
├── .storybook/
│   ├── main.ts.hbs           # 模板化（package name）
│   └── preview.ts            # 静态文件
└── src/
    ├── index.ts.hbs          # 模板化（package 注释）
    ├── components/
    │   ├── README.md         # 组件规范文档（静态）
    │   └── example/          # 示例组件
    │       ├── example.tsx.hbs
    │       ├── example.stories.tsx.hbs
    │       └── index.ts
    ├── i18n/
    │   ├── index.ts.hbs      # 模板化（namespace）
    │   └── locales/
    │       ├── zh-CN.json    # {}
    │       ├── zh-TW.json    # {}
    │       ├── en.json       # {}
    │       └── ja.json       # {}
    └── api/
        ├── http/
        │   ├── _env.ts       # 静态文件
        │   └── README.md     # gen-openapi 使用说明（静态）
        └── websocket/
            └── rationale.md  # AsyncAPI 说明（静态）
```

#### 关键模板变量

| 文件 | 变量 | 说明 |
|------|------|------|
| `package.json.hbs` | `{{config.package.name}}` | 包名 |
| | `{{config.package.version}}` | 版本号 |
| | `{{config.package.description}}` | 描述 |
| `src/index.ts.hbs` | `{{config.package.name}}` | 包注释 |
| `src/i18n/index.ts.hbs` | `{{config.i18n.namespace}}` | i18n 命名空间 |
| `.storybook/main.ts.hbs` | `{{config.package.name}}` | Storybook 标题 |

---

### 3. Generator Implementation

#### feature-package.ts

```typescript
// tools/gen-code/src/generators/feature-package.ts

import type { PlopTypes } from '@turbo/gen';
import type { FeaturePackageConfig } from '../config/types';

export function createFeaturePackageGenerator(plop: PlopTypes.NodePlopAPI) {
  return {
    description: 'Generate a new feature package with components, i18n, and API',
    
    prompts: [], // No prompts, config comes from YAML
    
    actions: (data: FeaturePackageConfig) => {
      const actions: PlopTypes.ActionType[] = [];
      
      // Core files
      actions.push(
        { type: 'add', path: '{{outputDir}}/package.json', templateFile: 'templates/feature-package/package.json.hbs' },
        { type: 'add', path: '{{outputDir}}/tsconfig.json', templateFile: 'templates/feature-package/tsconfig.json' },
        { type: 'add', path: '{{outputDir}}/src/index.ts', templateFile: 'templates/feature-package/src/index.ts.hbs' },
      );
      
      // i18n module
      actions.push(
        { type: 'add', path: '{{outputDir}}/src/i18n/index.ts', templateFile: 'templates/feature-package/src/i18n/index.ts.hbs' },
        { type: 'add', path: '{{outputDir}}/src/i18n/locales/zh-CN.json', template: '{}' },
        { type: 'add', path: '{{outputDir}}/src/i18n/locales/zh-TW.json', template: '{}' },
        { type: 'add', path: '{{outputDir}}/src/i18n/locales/en.json', template: '{}' },
        { type: 'add', path: '{{outputDir}}/src/i18n/locales/ja.json', template: '{}' },
      );
      
      // API module (conditional)
      if (data.config.api?.includeHttp) {
        actions.push(
          { type: 'add', path: '{{outputDir}}/src/api/http/_env.ts', templateFile: 'templates/feature-package/src/api/http/_env.ts' },
          { type: 'add', path: '{{outputDir}}/src/api/http/README.md', templateFile: 'templates/feature-package/src/api/http/README.md' },
        );
      }
      
      if (data.config.api?.includeWebSocket) {
        actions.push(
          { type: 'add', path: '{{outputDir}}/src/api/websocket/rationale.md', templateFile: 'templates/feature-package/src/api/websocket/rationale.md' },
        );
      }
      
      // Components module
      actions.push(
        { type: 'add', path: '{{outputDir}}/src/components/README.md', templateFile: 'templates/feature-package/src/components/README.md' },
        { type: 'add', path: '{{outputDir}}/src/components/example/example.tsx', templateFile: 'templates/feature-package/src/components/example/example.tsx.hbs' },
        { type: 'add', path: '{{outputDir}}/src/components/example/example.stories.tsx', templateFile: 'templates/feature-package/src/components/example/example.stories.tsx.hbs' },
        { type: 'add', path: '{{outputDir}}/src/components/example/index.ts', template: 'export { Example } from "./example";' },
      );
      
      // Storybook
      actions.push(
        { type: 'add', path: '{{outputDir}}/.storybook/main.ts', templateFile: 'templates/feature-package/.storybook/main.ts.hbs' },
        { type: 'add', path: '{{outputDir}}/.storybook/preview.ts', templateFile: 'templates/feature-package/.storybook/preview.ts' },
      );
      
      return actions;
    },
  };
}
```

---

### 4. Storybook Configuration

#### Storybook 包级别配置

**目标**：每个 feature package 拥有独立的 Storybook 实例，仅预览本包组件。

#### .storybook/main.ts

```typescript
import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx'],
  addons: [
    '@storybook/addon-essentials', // 仅基础插件
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  docs: {
    autodocs: true,
  },
};

export default config;
```

#### package.json scripts

```json
{
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "devDependencies": {
    "@storybook/react-vite": "^8.0.0",
    "@storybook/addon-essentials": "^8.0.0"
  }
}
```

---

### 5. Component Specification

#### src/components/README.md

```markdown
# 组件规范

## 目录结构要求

⚠️ **所有组件必须包一层目录，不允许组件文件直接放在第一层！**

### ✅ 正确示例

```
src/components/
├── button/
│   ├── button.tsx
│   ├── button.stories.tsx
│   ├── button.test.tsx
│   └── index.ts
└── dialog/
    ├── dialog.tsx
    ├── dialog.stories.tsx
    └── index.ts
```

### ❌ 错误示例

```
src/components/
├── button.tsx          # ❌ 不允许
└── dialog.tsx          # ❌ 不允许
```

## 命名规范

- 文件名：`kebab-case`（例如：`user-avatar.tsx`）
- 组件名：`PascalCase`（例如：`UserAvatar`）
- 目录名：`kebab-case`（例如：`user-avatar/`）

## 导出规范

每个组件目录必须包含 `index.ts` 统一导出：

```typescript
// src/components/button/index.ts
export { Button } from './button';
export type { ButtonProps } from './button';
```

## Stories 规范

每个组件应提供至少一个 Storybook story：

```typescript
// src/components/button/button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button';

const meta: Meta<typeof Button> = {
  component: Button,
  title: 'Components/Button',
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    children: 'Click me',
  },
};
```

## 测试规范（可选）

测试文件放在组件目录下，命名为 `{component}.test.tsx`。
```

---

### 6. API Documentation

#### src/api/http/README.md

```markdown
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
```

---

## Renaming Strategy

### gen-app → gen-code 全局替换

| 类别 | 原路径 | 新路径 |
|------|--------|--------|
| 目录 | `tools/gen-app` | `tools/gen-code` |
| 规范 | `openspec/specs/gen-app-core` | `openspec/specs/gen-code-core` |
| 示例 | `examples/gen-app.config.yaml` | `examples/gen-code.config.yaml` |
| CLI | `gen-app --config` | `gen-code --config` |

### 查找替换命令

```bash
# 1. 查找所有 gen-app 引用
rg "gen-app" --files-with-matches

# 2. 全局替换（除归档目录）
find . -type f \
  -not -path "*/node_modules/*" \
  -not -path "*/.git/*" \
  -not -path "*/archive/*" \
  -exec sed -i '' 's/gen-app/gen-code/g' {} +

# 3. 重命名目录
mv tools/gen-app tools/gen-code
mv openspec/specs/gen-app-core openspec/specs/gen-code-core
```

---

## Trade-offs and Decisions

### 1. **为什么不在模板中生成 _base.middleware.ts？**

**决策**：不生成，改为文档引用。

**理由**：
- ✅ 避免与 `gen-openapi` 工具冲突（gen-openapi 有自己的 middleware 管理）
- ✅ 减少模板维护负担（middleware 逻辑随 gen-openapi 更新）
- ✅ 用户按需创建，更灵活

### 2. **为什么 Storybook 只包含基础插件？**

**决策**：仅使用 `@storybook/addon-essentials`。

**理由**：
- ✅ 保持轻量（100+ 组件时性能重要）
- ✅ 专注预览功能，不增加复杂度
- ✅ 用户可按需添加插件

### 3. **为什么示例组件放在模板中？**

**决策**：包含 `example/` 示例组件。

**理由**：
- ✅ 提供最佳实践参考
- ✅ 确保 Storybook 首次启动有内容
- ✅ 用户可以直接删除或替换

### 4. **为什么使用 discriminatedUnion 区分 type？**

**决策**：使用 Zod 的 `discriminatedUnion` 按 `type` 字段区分配置。

**理由**：
- ✅ 类型安全（TypeScript 自动推断）
- ✅ 清晰的错误信息
- ✅ 易于扩展新类型

---

## Testing Strategy

### Phase 2: Storybook 验证
1. 在 `packages/feature-common` 添加 Storybook
2. 手动测试启动和预览
3. 验证配置正确后迁移到模板

### Phase 8: 集成测试
1. 使用示例配置生成测试包
2. 运行 `pnpm check` 验证类型
3. 运行 `pnpm storybook` 验证预览
4. 删除测试包

### 验证标准
- ✅ 所有生成文件语法正确
- ✅ TypeScript 类型检查通过
- ✅ Storybook 成功启动
- ✅ 无运行时错误

---

## Migration Path

由于这是增量变更（添加新功能），现有 web-app 生成器不受影响，用户可以：

1. 继续使用 `gen-code` 生成 web app（原 `gen-app` 功能）
2. 使用新的 `type: "feature-package"` 生成 feature package
3. 现有代码无需迁移

重命名 gen-app → gen-code 是向后不兼容的变更，但影响范围仅限于：
- CLI 命令名
- 配置文件引用
- 文档

所有生成的代码（apps/、packages/）不受影响。
