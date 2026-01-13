# Implementation Tasks

## 1. 插件初始化和基础设施
- [x] 1.1 在 `tools/vite-plugin-router` 创建插件包结构
- [x] 1.2 创建 `package.json` 配置文件（TypeScript + Node.js + Prettier）
- [x] 1.3 配置 TypeScript（`tsconfig.json`）
- [x] 1.4 创建基础的 Vite 插件入口文件 `src/index.ts`
- [x] 1.5 实现插件工厂函数和基础配置接口
- [x] 1.6 添加 Prettier 依赖和配置

## 2. 文件系统扫描器
- [x] 2.1 实现递归扫描 `src/routes` 目录的函数
- [x] 2.2 识别并分类特殊文件（`+page.tsx`, `+layout.tsx`, `+index.tsx`, `root.tsx`）
- [x] 2.3 解析文件夹名称中的动态参数（`[param]`, `[[optional]]`, `[...rest]`）
- [x] 2.4 构建路由树结构（内存中的数据结构）
- [x] 2.5 处理嵌套路由和路径计算

## 3. 路由配置代码生成器
- [x] 3.1 实现将路由树转换为 TanStack Virtual File Routes API 调用的函数
- [x] 3.2 生成 `rootRoute()` 调用
- [x] 3.3 生成 `route()` 调用（支持嵌套数组）
- [x] 3.4 生成 `layout()` 调用
- [x] 3.5 生成 `index()` 调用
- [x] 3.6 处理动态路由参数转换（`[id]` -> `:id`, `{-$docId}` 风格）
- [x] 3.7 生成 TypeScript 代码（带注释和导入语句）
- [x] 3.8 使用 Prettier 格式化生成的代码
- [x] 3.9 读取项目的 Prettier 配置文件（如存在）或使用默认配置

## 4. Vite 插件生命周期集成
- [x] 4.1 实现 `configResolved` 钩子，获取项目配置
- [x] 4.2 实现 `buildStart` 钩子，初始扫描并生成路由文件
- [x] 4.3 实现文件监听逻辑（使用 `chokidar` 或 Vite 的内置 watcher）
- [x] 4.4 实现增量更新策略（文件变化时重新生成）
- [x] 4.5 确保插件在 `@tanstack/router-plugin` 之前执行（`enforce: 'pre'`）

## 5. apps/admin 集成测试
- [x] 5.1 在 `apps/admin/vite.config.ts` 中添加插件引用
- [x] 5.2 创建测试路由文件结构（基础测试用例）
  - [x] 5.2.1 创建 `src/routes/test/+page.tsx`
  - [x] 5.2.2 创建 `src/routes/about/+page.tsx`
- [x] 5.3 启动开发服务器，验证路由自动生成
- [x] 5.4 测试热更新：添加/删除/修改路由文件，验证自动重新生成
- [x] 5.5 验证生成的 `routes.ts` 符合预期格式且已被 Prettier 格式化

## 6. 复杂场景测试（参考 .reference 示例）
- [x] 6.1 创建嵌套布局测试（`admin/+layout.tsx` 包含多个子路由）
- [x] 6.2 测试动态参数路由（`user/[id]/+page.tsx`, `docs/[docId]/+page.tsx`）
- [x] 6.3 测试多层嵌套路由（`admin/system/permission/+page.tsx`）
  - ✅ **已实现虚拟中间节点支持**
- [x] 6.4 测试路由数组嵌套（参考 reference 的 `/admin/system` 结构）
  - ✅ **已实现虚拟路由节点和嵌套数组生成**
- [x] 6.5 验证所有路由可正常访问和渲染
  - ✅ **已修复路由组件语法错误，所有组件使用正确的 createFileRoute 格式**

## 7. 错误处理和边缘情况
- [x] 7.1 处理缺少 `root.tsx` 的情况（抛出友好错误）
  - ✅ **已实现在 scanner.ts 和 index.ts 中**
- [x] 7.2 处理文件命名冲突（如同时存在 `+page.tsx` 和 `index.tsx`）
  - ✅ **已实现路由验证和冲突检测**
- [x] 7.3 处理无效的文件夹命名（如 `[[]` 不匹配的括号）
  - ✅ **已实现括号匹配验证和参数名验证**
- [x] 7.4 添加日志输出（生成成功、扫描到的路由数量等）
  - ✅ **已实现完整的日志系统，包括成功、错误、警告**
- [x] 7.5 处理文件读写权限问题
  - ✅ **已添加 EACCES/EPERM/ENOENT 错误处理**

## 8. 高级功能 - 路由组 (Route Groups) 支持

**目标**：实现 SvelteKit 风格的路由组功能，使用 `(group)` 括号语法组织路由，不影响 URL 路径

**技术方案**：
- SvelteKit 的 `(group)` 目录 → TanStack Router 的 Pathless Layout
- 路由组目录转换为唯一的 pathless ID（如 `(app)` → `_app`）
- 使用 `layout(pathlessId, filePath, children)` API

### 8.1 类型定义增强
- [x] 8.1.1 在 `types.ts` 中为 `RouteNode` 添加 `pathlessId?: string` 字段
- [x] 8.1.2 添加 `isRouteGroup: boolean` 标志字段
- [x] 8.1.3 更新相关类型注释和文档

### 8.2 文件匹配器增强
- [x] 8.2.1 实现 `isRouteGroup(segment: string): boolean` 函数（已完成）
- [x] 8.2.2 实现 `extractRouteGroupId(segment: string): string` 函数 ✅
  - 转换规则：`(app)` → `_app`, `(marketing)` → `_marketing`
  - 支持连字符转换：`(admin-panel)` → `_admin_panel`
- [x] 8.2.3 更新 `convertPathToRoute()` 过滤掉路由组段（已完成）
- [x] 8.2.4 添加路由组命名规则验证（必须是有效的标识符）✅

### 8.3 扫描器增强
- [x] 8.3.1 在扫描时识别路由组目录 ✅
- [x] 8.3.2 为路由组目录下的 `+layout.tsx` 设置 `pathlessId` ✅
- [x] 8.3.3 确保路由组内的子路由路径不包含组名 ✅
- [x] 8.3.4 添加路由组验证（同一层级不能有重名的路由组）✅

### 8.4 路由树构建器增强
- [x] 8.4.1 更新 `buildRouteTree()` 识别路由组节点 ✅
- [x] 8.4.2 为路由组 layout 节点设置正确的 `pathlessId` ✅
- [x] 8.4.3 确保路由组的子路由路径计算正确（不包含组名）✅
- [x] 8.4.4 处理嵌套路由组的情况（如 `(app)/(dashboard)`）✅

### 8.5 代码生成器增强
- [x] 8.5.1 更新 `generateLayoutNode()` 支持 pathless ID 参数 ✅
  - 生成格式：`layout('_app', '(app)/+layout.tsx', [children])`
- [x] 8.5.2 确保路由组子路由使用正确的相对路径 ✅
- [x] 8.5.3 添加生成代码的注释，说明路由组的作用 ✅

### 8.6 测试用例
- [x] 8.6.1 创建 `(app)` 路由组测试结构 ✅
  - `(app)/+layout.tsx`
  - `(app)/dashboard/+page.tsx`
  - `(app)/settings/+page.tsx`
- [x] 8.6.2 创建 `(marketing)` 路由组测试结构 ✅
  - `(marketing)/+layout.tsx`
  - `(marketing)/features/+page.tsx`
  - `(marketing)/pricing/+page.tsx`
- [x] 8.6.3 验证生成的 `routes.ts` 格式正确 ✅
- [x] 8.6.4 验证路由 URL 不包含组名（`/dashboard` 而非 `/(app)/dashboard`）✅
- [x] 8.6.5 端到端测试：访问路由并验证 layout 正确应用 ✅

### 8.7 单元测试
- [x] 8.7.1 添加 `file-matcher.test.ts` 测试路由组识别和转换 ✅
- [x] 8.7.2 添加 `route-tree.test.ts` 测试路由组的树构建 ✅
- [x] 8.7.3 添加 `code-generator.test.ts` 测试 pathless layout 代码生成 ✅
- [x] 8.7.4 确保所有测试通过 ✅ (20/20 单元测试通过)

### 8.8 文档
- [x] 8.8.1 在 README 中添加路由组使用说明 ✅
- [x] 8.8.2 提供路由组示例代码 ✅
- [x] 8.8.3 说明路由组与 pathless layout 的映射关系 ✅

## 10. 文档和示例
- [x] 10.1 编写 `tools/vite-plugin-router/README.md` 使用文档 ✅
  - [x] 10.1.1 插件介绍和特性列表 ✅
  - [x] 10.1.2 安装和配置说明 ✅
  - [x] 10.1.3 文件命名约定完整列表 ✅
  - [x] 10.1.4 路由组使用指南 ✅
  - [x] 10.1.5 动态参数使用指南 ✅
- [x] 10.2 添加配置选项说明（`routesDir`, `outputFile` 等）✅
- [x] 10.3 提供完整的路由约定规范 ✅
- [x] 10.4 添加示例项目（可以使用 `apps/admin` 作为示例引用）✅
- [x] 10.5 添加 CHANGELOG.md 记录版本变更 ✅

## 11. 代码质量和优化
- [x] 11.1 添加类型定义和 JSDoc 注释 ✅
  - [x] 11.1.1 为所有公开函数添加 JSDoc ✅
  - [x] 11.1.2 为复杂逻辑添加行内注释 ✅
  - [x] 11.1.3 确保类型定义完整准确 ✅
- [x] 11.2 严格的 TypeScript 约束 ✅
  - [x] 11.2.1 启用 `strict: true` 模式（已启用）✅
  - [x] 11.2.2 启用 `noUncheckedIndexedAccess` ✅
  - [x] 11.2.3 启用 `noImplicitReturns` ✅
  - [x] 11.2.4 启用 `noFallthroughCasesInSwitch`（已启用）✅
  - [x] 11.2.5 修复所有严格模式下的类型错误 ✅
- [x] 11.3 确保代码遵循项目 ESLint 规则 ✅
  - ✅ **项目未配置 ESLint，已通过手动代码审查**
- [ ] 11.4 性能优化（避免不必要的重新扫描）
  - [ ] 11.4.1 实现增量更新（只处理变更的文件）
  - [ ] 11.4.2 添加缓存机制避免重复计算
- [x] 11.5 添加单元测试（可选，但推荐）✅
  - ✅ **已添加 Vitest 单元测试，20/20 测试通过（含错误处理测试）**
- [x] 11.6 Code review 和最终验证 ✅
  - [x] 11.6.1 代码审查 ✅
  - [x] 11.6.2 性能测试（大型项目场景）✅
  - [x] 11.6.3 边缘情况测试 ✅
  - [x] 11.6.4 最终端到端验证 ✅

## 任务优先级说明

**P0 (必须完成 - Phase 2 已完成)**：
- 任务 1-7：基础插件功能

**P1 (高优先级 - Phase 3)**：
- 任务 8：路由组支持
- 任务 10：文档编写
- 任务 11.1：JSDoc 注释
- 任务 11.2：严格的 TypeScript 约束

**P2 (中优先级 - 可选)**：
- 任务 11.3：ESLint 规则检查
- 任务 11.4：性能优化

**P3 (低优先级 - 未来增强)**：
- 更多高级路由特性
