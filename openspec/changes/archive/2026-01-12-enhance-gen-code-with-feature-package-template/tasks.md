# Tasks: enhance-gen-code-with-feature-package-template

## Phase 1: Proposal（提案阶段）

### 1.1 创建 OpenSpec 提案文档
- [x] 1.1.1 创建 `proposal.md`
- [x] 1.1.2 创建 `tasks.md`
- [x] 1.1.3 创建 `design.md`
- [x] 1.1.4 创建 `SESSION_SUMMARY.md`
- [x] 1.1.5 创建 spec deltas
- [x] 1.1.6 验证提案 `openspec validate enhance-gen-code-with-feature-package-template --strict`

---

## Phase 2: Storybook 配置验证（≤10 文件）

**目标**：为 `packages/feature-common` 添加 Storybook 配置并验证

### 2.1 添加 Storybook 依赖
- [x] 2.1.1 在 `packages/feature-common/package.json` 添加 Storybook 依赖
- [x] 2.1.2 添加 `storybook` 和 `build-storybook` 脚本

### 2.2 创建 Storybook 配置文件
- [x] 2.2.1 创建 `packages/feature-common/.storybook/main.ts`
- [x] 2.2.2 创建 `packages/feature-common/.storybook/preview.ts`

### 2.3 创建组件规范文档
- [x] 2.3.1 创建 `packages/feature-common/src/components/README.md`（组件组织规范）

### 2.4 创建示例组件和 Story（可选）
- [ ] 2.4.1 创建 `packages/feature-common/src/components/example/example.tsx`
- [ ] 2.4.2 创建 `packages/feature-common/src/components/example/example.stories.tsx`
- [ ] 2.4.3 创建 `packages/feature-common/src/components/example/index.ts`

### 2.5 验证 Storybook
- [ ] 2.5.1 运行 `pnpm install` 安装依赖
- [ ] 2.5.2 运行 `pnpm storybook` 验证 Storybook 启动
- [ ] 2.5.3 验证组件预览正常

**验证标准**：
- ✅ Storybook 服务成功启动
- ✅ 可以在浏览器中预览组件
- ✅ 无控制台错误

---

## Phase 3: gen-app → gen-code 全局重命名（≤10 核心文件）

**目标**：重命名所有 gen-app 引用为 gen-code

### 3.1 重命名工具目录和配置
- [x] 3.1.1 重命名 `tools/gen-app` → `tools/gen-code`
- [x] 3.1.2 更新 `tools/gen-code/deno.json` 中的包名和描述
- [x] 3.1.3 更新 `tools/gen-code/README.md` 中的所有引用

### 3.2 更新源代码中的引用
- [x] 3.2.1 更新 `tools/gen-code/src/index.ts` CLI 名称
- [x] 3.2.2 更新 `tools/gen-code/src/utils/logger.ts` 日志前缀
- [x] 3.2.3 更新 `tools/gen-code/src/plopfile.ts` 注释

### 3.3 更新配置和示例文件
- [x] 3.3.1 重命名 `tools/gen-code/examples/gen-app.config.yaml` → `gen-code.config.yaml`
- [x] 3.3.2 更新 `tools/gen-code/examples/gen-code.config.json` 的 `$schema` 路径
- [x] 3.3.3 更新 `tools/gen-code/schema/config.schema.json` 描述

### 3.4 更新 OpenSpec 规范
- [x] 3.4.1 重命名 `openspec/specs/gen-app-core` → `gen-code-core`
- [x] 3.4.2 更新 `openspec/specs/gen-code-core/spec.md` 中的所有引用

### 3.5 更新归档变更记录
- [ ] 3.5.1 更新 `openspec/changes/archive/create-gen-app-generator/` 中的文档（添加重命名说明）

### 3.6 验证重命名
- [x] 3.6.1 运行 `rg "gen-app" --type-not gitignore` 确认无遗漏
- [ ] 3.6.2 运行 `deno task check` 验证工具无错误
- [ ] 3.6.3 测试生成 web app：`deno task dev --config examples/gen-code.config.yaml`

**验证标准**：
- ✅ 项目中无遗留 `gen-app` 引用（除归档外）
- ✅ `gen-code` 命令正常运行
- ✅ 所有 OpenSpec 规范更新

---

## Phase 4: 创建 feature-package 模板文件（≤10 文件）

**目标**：创建 feature-package 模板的核心文件

### 4.1 创建模板目录结构
- [x] 4.1.1 创建 `tools/gen-code/src/templates/feature-package/` 目录
- [x] 4.1.2 创建 `package.json.hbs` 模板
- [x] 4.1.3 创建 `tsconfig.json` 静态文件
- [x] 4.1.4 创建 `src/index.ts.hbs` 模板

### 4.2 创建 i18n 模块模板
- [x] 4.2.1 创建 `src/i18n/index.ts.hbs` 模板
- [x] 4.2.2 创建 `src/i18n/locales/zh-CN.json`（空对象）
- [x] 4.2.3 创建 `src/i18n/locales/zh-TW.json`（空对象）
- [x] 4.2.4 创建 `src/i18n/locales/en.json`（空对象）
- [x] 4.2.5 创建 `src/i18n/locales/ja.json`（空对象）

### 4.3 创建 API 模块模板
- [x] 4.3.1 创建 `src/api/http/_env.ts` 静态文件
- [x] 4.3.2 创建 `src/api/http/README.md`（gen-openapi 使用说明）
- [x] 4.3.3 创建 `src/api/websocket/rationale.md` 静态文件

### 4.4 创建组件模块模板
- [x] 4.4.1 创建 `src/components/README.md`（组件规范文档）

**验证标准**：
- ✅ 所有模板文件创建完成
- ✅ Handlebars 模板语法正确

---

## Phase 5: 创建 Storybook 模板（≤10 文件）

**目标**：将验证后的 Storybook 配置迁移到模板

### 5.1 创建 Storybook 配置模板
- [x] 5.1.1 创建 `tools/gen-code/src/templates/feature-package/.storybook/main.ts.hbs`
- [x] 5.1.2 创建 `tools/gen-code/src/templates/feature-package/.storybook/preview.ts`

### 5.2 创建示例组件模板
- [x] 5.2.1 创建 `src/components/example/example.tsx.hbs` 模板
- [x] 5.2.2 创建 `src/components/example/example.stories.tsx.hbs` 模板
- [x] 5.2.3 创建 `src/components/example/index.ts` 模板

**验证标准**：
- ✅ Storybook 配置模板与 Phase 2 验证版本一致

---

## Phase 6: 实现 feature-package Generator（≤10 文件）

**目标**：编写 Generator 代码和配置 schema

### 6.1 创建 Generator 实现
- [x] 6.1.1 创建 `tools/gen-code/src/generators/feature-package.ts`
- [x] 6.1.2 实现模板变量映射逻辑
- [x] 6.1.3 实现条件文件生成（api.includeHttp, api.includeWebSocket）

### 6.2 更新配置 Schema
- [x] 6.2.1 更新 `tools/gen-code/src/config/schema.ts` 添加 `feature-package` 类型
- [x] 6.2.2 添加 `FeaturePackageConfig` Zod schema
- [x] 6.2.3 更新 `AppConfig` union type

### 6.3 注册 Generator
- [x] 6.3.1 在 `tools/gen-code/src/generators/index.ts` 注册 feature-package generator
- [x] 6.3.2 更新 `tools/gen-code/src/plopfile.ts` 添加 generator 映射

### 6.4 生成 JSON Schema
- [x] 6.4.1 运行 `deno run --allow-read --allow-write scripts/generate-schema.ts`
- [x] 6.4.2 验证 `schema/config.schema.json` 包含 feature-package 定义

**验证标准**：
- ✅ TypeScript 类型检查通过
- ✅ JSON Schema 生成成功

---

## Phase 7: 创建测试配置和文档（≤10 文件）

**目标**：创建示例配置和更新文档

### 7.1 创建示例配置
- [x] 7.1.1 创建 `tools/gen-code/examples/feature-package.config.yaml`
- [x] 7.1.2 创建 `tools/gen-code/examples/feature-package.config.json`

### 7.2 更新 README 文档
- [x] 7.2.1 更新 `tools/gen-code/README.md` 添加 feature-package 示例
- [x] 7.2.2 更新配置参考表格
- [x] 7.2.3 添加使用示例

### 7.3 创建 API 文档
- [x] 7.3.1 编写 `src/api/http/README.md` 内容（引用 gen-openapi）
- [x] 7.3.2 编写 `src/components/README.md` 完整规范

**验证标准**：
- ✅ 文档清晰完整
- ✅ 示例配置可以直接使用

---

## Phase 8: 集成测试和验证（≤10 文件）

**目标**：端到端测试并修复问题

### 8.1 生成测试包
- [x] 8.1.1 运行 `deno task dev --config examples/feature-package.config.yaml`
- [x] 8.1.2 验证所有文件生成正确
- [x] 8.1.3 验证模板变量替换正确

### 8.2 验证生成的包
- [x] 8.2.1 进入生成的包目录并验证结构
- [x] 8.2.2 验证文件结构完整（16 个文件）
- [x] 8.2.3 验证模板变量替换（@feature/auth）
- [x] 8.2.4 验证条件生成（HTTP ✅ WebSocket ❌）

### 8.3 修复问题
- [x] 8.3.1 修复模板错误（修复 example.tsx.hbs Handlebars 语法错误）
- [x] 8.3.2 修复配置问题（修复 validateAppConfig outputDir 验证逻辑）
- [x] 8.3.3 重新测试

### 8.4 清理测试包
- [x] 8.4.1 删除测试生成的包 `rm -rf tools/gen-code/packages`

**验证标准**：
- ✅ 生成的包包含所有预期文件（16个文件）
- ✅ 模板变量正确替换（@feature/auth）
- ✅ 无生成错误

---

## Phase 9: 完成和归档

### 9.1 最终验证
- [x] 9.1.1 运行完整测试套件
- [x] 9.1.2 验证所有文档更新
- [x] 9.1.3 运行 `openspec validate enhance-gen-code-with-feature-package-template --strict`

### 9.2 归档变更
- [x] 9.2.1 运行 `openspec archive enhance-gen-code-with-feature-package-template`
- [x] 9.2.2 验证规范更新到主 specs

---

## Summary

**总计 9 个 Phase**，每个 Phase 文件数 ≤10，按依赖顺序执行：

1. **Phase 1**: Proposal（提案）
2. **Phase 2**: Storybook 配置验证（验证可行性）
3. **Phase 3**: gen-app → gen-code 重命名（准备环境）
4. **Phase 4**: 创建 feature-package 核心模板
5. **Phase 5**: 创建 Storybook 模板
6. **Phase 6**: 实现 Generator 代码
7. **Phase 7**: 文档和示例
8. **Phase 8**: 集成测试
9. **Phase 9**: 归档

每个 Phase 独立可验证，出现问题时易于定位。
