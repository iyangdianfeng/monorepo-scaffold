# Design: Vite Plugin Router

## Context

TanStack Router 提供了虚拟文件路由（Virtual File Routes）功能，允许通过配置文件定义路由结构。当前项目需要手动维护 `routes.ts` 配置文件，随着路由数量增加，维护成本上升。

本设计方案旨在创建一个 Vite 插件，自动扫描文件系统并生成路由配置，采用 SvelteKit 风格的文件约定，提升开发体验。

**约束条件**：
- 必须与 TanStack Router 的虚拟路由 API 完全兼容
- 必须在 `@tanstack/router-plugin` 之前执行
- 使用 monorepo 中的 `tools/` 目录作为插件位置
- 参考 `.reference/enterprise-scaffold-react/routes.ts` 的复杂度要求

**关键利益相关者**：
- 前端开发者（使用插件自动生成路由）
- 项目维护者（减少手动路由配置维护）

## Goals / Non-Goals

### Goals
- ✅ 自动扫描 `src/routes` 目录并生成 `routes.ts` 配置
- ✅ 支持 SvelteKit 风格的文件约定（`+page.tsx`, `+layout.tsx`, `+index.tsx`）
- ✅ 支持嵌套路由和布局
- ✅ 支持动态参数（`[id]`, `[[optional]]`, `[...rest]`）
- ✅ 使用 Prettier 自动格式化生成的代码
- ✅ 开发模式下监听文件变化，自动重新生成
- ✅ 提供清晰的错误提示和日志

### Non-Goals
- ❌ 不支持路由元信息（meta）配置（第一版）
- ❌ 不支持路由懒加载配置（由 TanStack Router 自行处理）
- ❌ 不修改 TanStack Router 的核心功能
- ❌ 不提供可视化路由管理界面

## Decisions

### 1. 技术栈选择

**决定**：使用 TypeScript + Node.js 开发 Vite 插件

**理由**：
- Vite 插件本身就是 Node.js 环境
- TypeScript 提供类型安全，减少错误
- 与项目现有技术栈一致

**替代方案**：
- 使用 Deno（如 `tools/gen-openapi`）：不适合 Vite 插件开发，兼容性问题
- 使用纯 JavaScript：缺少类型检查，维护困难

### 2. 文件约定设计

**决定**：采用 SvelteKit 风格的 `+` 前缀约定

| 文件名 | 作用 | 对应 API |
|--------|------|----------|
| `root.tsx` | 根路由 | `rootRoute()` |
| `+page.tsx` | 页面组件 | `route()` |
| `+layout.tsx` | 布局组件 | `layout()` |
| `+index.tsx` | 索引页面 | `index()` |
| `[param]/` | 动态参数 | `:param` |
| `[[optional]]/` | 可选参数 | `:optional?` |
| `[...rest]/` | Rest 参数 | `*` |

**理由**：
- `+` 前缀清晰标识特殊路由文件，避免与普通组件混淆
- 与 SvelteKit 一致，降低学习成本
- 文件夹结构直观反映路由层级

**替代方案**：
- Next.js 风格（`page.tsx`, `layout.tsx`）：缺少前缀容易混淆
- Remix 风格：学习曲线较高

### 3. 路由生成策略

**决定**：全量重新生成 `routes.ts` 文件

**理由**：
- 实现简单，逻辑清晰
- 避免增量更新可能的一致性问题
- Vite 的 HMR 会处理后续的模块更新

**替代方案**：
- 增量更新：实现复杂，可能出现状态不一致
- 虚拟模块：不利于调试和理解生成的路由结构

### 4. 插件执行顺序

**决定**：使用 `enforce: 'pre'` 确保在 TanStack Router 插件之前执行

**理由**：
- TanStack Router 插件需要读取 `routes.ts` 文件
- 必须先生成文件，再由 TanStack Router 处理

**流程**：
```
vite-plugin-router (enforce: 'pre')
  ↓ 生成 routes.ts
@tanstack/router-plugin
  ↓ 读取 routes.ts，生成 routeTree.gen.ts
应用启动
```

### 5. 动态参数转换规则

**决定**：支持多种动态参数语法

| 文件夹名 | 路由路径 | 示例 |
|----------|----------|------|
| `[id]` | `:id` | `/user/:id` |
| `[[slug]]` | `:slug?` | `/blog/:slug?` |
| `[...path]` | `*` | `/docs/*` |
| `{-$docId}` | `{docId}` | `/docs/{docId}` (TanStack 原生语法) |

**理由**：
- 覆盖常见的动态路由场景
- 兼容 TanStack Router 的原生语法

### 6. 错误处理策略

**决定**：插件启动时严格校验，运行时提供友好提示

**校验规则**：
- ✅ 必须存在 `root.tsx`
- ⚠️ 同一目录不能同时存在 `+page.tsx` 和 `+index.tsx`
- ⚠️ 动态参数命名必须符合规范（不能有不匹配的括号）

**日志级别**：
- `info`: 扫描到的路由数量
- `warn`: 潜在的配置问题
- `error`: 阻塞性错误（缺少 root.tsx）

### 7. 代码格式化策略

**决定**：使用 Prettier 自动格式化生成的 `routes.ts` 文件

**理由**：
- 保持代码风格一致性，与项目现有代码统一
- 自动处理缩进、换行、引号等格式问题
- 提升生成代码的可读性

**实现方式**：
- 使用 Prettier JavaScript API（`prettier.format()`）
- 优先读取项目根目录的 Prettier 配置文件（`.prettierrc`, `prettier.config.js` 等）
- 如果没有配置文件，使用合理的默认配置（与项目 TypeScript 风格一致）

**配置选项**：
```typescript
prettier: {
  enabled: true,          // 默认启用
  configPath: undefined   // 自动检测项目配置
}
```

**替代方案**：
- 不格式化：生成的代码可能格式不一致，需要手动运行 prettier
- 使用字符串模板手动格式化：维护成本高，容易出错

**默认 Prettier 配置**：
```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "es5",
  "parser": "typescript"
}
```

## Architecture

### 插件结构

```
tools/vite-plugin-router/
├── src/
│   ├── index.ts              # 插件入口，导出 Vite 插件
│   ├── scanner.ts            # 文件系统扫描器
│   ├── route-tree.ts         # 路由树数据结构
│   ├── code-generator.ts     # 代码生成器
│   ├── formatter.ts          # Prettier 格式化器
│   ├── file-matcher.ts       # 文件匹配规则
│   └── types.ts              # 类型定义
├── package.json
├── tsconfig.json
└── README.md
```

### 数据流

```
文件系统
  ↓ scanner.ts 扫描
RouteNode[] (路由树)
  ↓ route-tree.ts 构建层级
RouteTree (嵌套结构)
  ↓ code-generator.ts 生成代码
生成的代码字符串
  ↓ formatter.ts 格式化
格式化后的代码
  ↓ 写入 routes.ts
routes.ts (生成的配置文件)
  ↓ TanStack Router 插件读取
routeTree.gen.ts (最终路由树)
```

### 核心数据结构

```typescript
interface RouteNode {
  type: 'root' | 'page' | 'layout' | 'index';
  path: string;              // 路由路径，如 '/admin/user/:id'
  filePath: string;          // 文件路径，如 'admin/user/[id]/+page.tsx'
  children: RouteNode[];     // 子路由
}

interface PluginOptions {
  routesDir?: string;        // 默认 'src/routes'
  outputFile?: string;       // 默认 'routes.ts'
  root?: string;             // 项目根目录
  prettier?: {               // Prettier 配置
    enabled?: boolean;       // 是否启用格式化，默认 true
    configPath?: string;     // 自定义配置文件路径
  };
}
```

### 关键算法

**路径转换算法**（`file-matcher.ts`）：
```typescript
// 文件夹路径 -> 路由路径
// 'admin/user/[id]' -> '/admin/user/:id'
// 'docs/[[slug]]' -> '/docs/:slug?'
// 'files/[...path]' -> '/files/*'
```

**路由树构建算法**（`route-tree.ts`）：
```typescript
// 扁平化的文件列表 -> 嵌套的路由树
// [
//   { path: '/admin', type: 'layout' },
//   { path: '/admin/dashboard', type: 'page' }
// ]
// ↓
// layout('/admin', [
//   route('/dashboard', ...)
// ])
```

## Risks / Trade-offs

### 风险 1: 文件约定学习成本

**风险**：开发者需要学习新的文件命名约定

**缓解措施**：
- 提供详细的 README 文档
- 在生成的 `routes.ts` 中添加注释说明
- 参考 SvelteKit 官方文档（成熟的约定）

### 风险 2: 与 TanStack Router 插件冲突

**风险**：两个插件可能在执行顺序上产生冲突

**缓解措施**：
- 使用 `enforce: 'pre'` 明确执行顺序
- 在 `apps/admin` 中充分测试插件集成
- 监控 TanStack Router 版本更新

### 风险 3: 复杂路由场景覆盖不全

**风险**：第一版可能无法覆盖所有路由场景（如嵌套动态参数）

**缓解措施**：
- 参考 `.reference/enterprise-scaffold-react/routes.ts` 作为复杂度基准
- 分阶段实现，先支持 80% 的常见场景
- 提供手动覆盖机制（保留手动编辑 `routes.ts` 的能力）

### Trade-off 1: 全量生成 vs 增量更新

**选择**：全量生成

**优点**：
- 实现简单，逻辑清晰
- 状态一致性有保障

**缺点**：
- 大型项目可能有性能问题（100+ 路由）

**评估**：当前项目规模下（预计 <50 路由），性能影响可忽略

### Trade-off 2: 生成文件 vs 虚拟模块

**选择**：生成实际的 `routes.ts` 文件

**优点**：
- 可视化，便于调试
- 可手动编辑（紧急情况）
- 与 TanStack Router 插件集成简单

**缺点**：
- 增加 Git 追踪的文件
- 需要 `.gitignore` 配置

**评估**：可视化和可调试性更重要，生成文件是更好的选择

## Migration Plan

### Phase 1: 基础实现（apps/admin 验证）

1. 创建插件包结构
2. 实现文件扫描和基础路由生成
3. 在 `apps/admin` 中集成测试
4. 验证基础路由场景（静态路由、嵌套路由）

**验收标准**：
- ✅ `apps/admin` 可正常启动
- ✅ 生成的 `routes.ts` 结构正确
- ✅ 热更新功能正常

### Phase 2: 复杂场景支持

1. 实现动态参数支持
2. 测试嵌套布局和多级路由
3. 参考 `.reference` 的复杂示例验证

**验收标准**：
- ✅ 支持 `[id]`, `[[optional]]`, `[...rest]` 参数
- ✅ 通过 reference 示例的所有路由场景

### Phase 3: 文档和优化

1. 编写完整的 README 文档
2. 性能优化（如需要）
3. 添加单元测试

**回滚计划**：
- 如果插件出现问题，可直接恢复手动编写的 `routes.ts`
- 插件配置可选，不影响现有项目

## Open Questions

1. **是否需要支持路由元信息（meta）配置？**
   - 第一版不支持，可在后续版本通过 `+meta.ts` 文件实现

2. **是否需要支持路由中间件（middleware）？**
   - 不在插件范围内，由 TanStack Router 自身的 loader/beforeLoad 处理

3. **是否需要支持自定义路由排序？**
   - 第一版按文件夹字母顺序，后续可通过配置文件自定义

4. **是否需要提供 CLI 工具独立运行？**
   - 第一版只作为 Vite 插件，后续可扩展为独立 CLI
