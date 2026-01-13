# Change: Add Vite Plugin Router with SvelteKit-style File Conventions

## Why

当前项目使用 TanStack Router 的虚拟路由配置，需要手动在 `routes.ts` 中编写路由配置。当路由数量增多时，手动维护变得繁琐且容易出错。需要一个自动化插件来扫描文件系统并生成路由配置，采用类似 SvelteKit 的文件约定（使用 `+page.tsx`、`+layout.tsx` 等），提升开发体验和可维护性。

## What Changes

- **新增 Vite 插件**: 在 `tools/vite-plugin-router` 创建一个 Vite 插件，用于自动生成路由配置
- **文件系统扫描**: 插件扫描 `src/routes` 目录，识别 SvelteKit 风格的文件约定
- **路由配置生成**: 自动生成 `routes.ts` 文件，与 TanStack Router 的虚拟路由 API 兼容
- **代码格式化**: 使用 Prettier 自动格式化生成的 `routes.ts` 文件，确保代码风格一致
- **热更新支持**: 监听文件变化，自动重新生成路由配置
- **测试验证**: 使用 `apps/admin` 项目验证基础功能

### 文件约定规则

- `+page.tsx` - 页面组件（对应路由路径）
- `+layout.tsx` - 布局组件（嵌套路由）
- `+index.tsx` - 索引页面（根路径）
- `root.tsx` - 根路由组件
- `[param]` - 动态参数（文件夹命名）
- `[[optional]]` - 可选参数（文件夹命名）
- `[...rest]` - Rest 参数（文件夹命名）

### 生成示例

文件系统结构：
```
src/routes/
├── root.tsx
├── +index.tsx
├── auth/
│   └── +page.tsx
└── admin/
    ├── +layout.tsx
    ├── dashboard/
    │   └── +page.tsx
    └── user/
        └── [id]/
            └── +page.tsx
```

生成的 `routes.ts`：
```typescript
import { rootRoute, route, layout, index } from "@tanstack/virtual-file-routes";

export const routes = rootRoute("root.tsx", [
  index("+index.tsx"),
  route("/auth", "auth/+page.tsx"),
  layout("admin/+layout.tsx", [
    route("/admin", [
      route("/dashboard", "admin/dashboard/+page.tsx"),
      route("/user/:id", "admin/user/[id]/+page.tsx"),
    ]),
  ]),
]);
```

## Impact

- **影响的规范**: 新增 `vite-plugin-router` 能力规范
- **影响的代码**: 
  - 新增 `tools/vite-plugin-router/` 插件代码
  - 修改 `apps/admin/vite.config.ts` 添加插件配置
  - 自动生成 `apps/admin/routes.ts`（由插件生成）
- **影响的依赖**: 
  - 插件将依赖 `@tanstack/virtual-file-routes` 的类型定义
  - 新增 `prettier` 依赖用于代码格式化
- **插件执行顺序**: 必须在 `@tanstack/router-plugin` 之前执行

## Migration

- 第一阶段在 `apps/admin` 中测试验证基础功能
- 验证通过后可推广到其他应用
- 现有手动编写的 `routes.ts` 可作为参考示例
