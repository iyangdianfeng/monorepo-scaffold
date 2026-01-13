# Change Proposal: create-gen-app-generator

## Why

目前在 `apps/` 目录下创建新应用需要手动复制样板文件、手动查找替换应用特定的值（名称、端口、API URL 等），容易遗漏文件或配置错误，设置过程耗时且应用结构不一致。为了解决这些问题，需要一个配置驱动的代码生成器工具 `@tools/gen-app`，从 YAML 配置文件自动生成前端应用，支持多种应用模板，确保应用结构一致性，将设置时间从数小时减少到数秒。

## What Changes

开发 `@tools/gen-app` CLI 工具，支持以下功能：

- **核心生成器包** (`@tools/gen-app`)
  - TypeScript CLI 工具
  - YAML 配置文件解析和验证
  - Plop.js 集成和 Handlebars 模板
  - Zod schema 配置验证
  - 错误处理和用户友好的日志

- **Admin 应用模板**
  - 基于当前 `apps/admin` 结构的模板文件
  - 所有可定制方面的 Handlebars 变量（包名、HTML meta、环境变量、路径别名、路由配置）
  - 支持所有现有依赖和开发工具

- **模板系统架构**
  - 可扩展的模板目录结构
  - 支持多种模板类型
  - 模板继承和组合功能
  - 基于配置的条件文件生成

- **配置 Schema**
  - 基于 YAML 的配置格式
  - 单配置文件支持多应用
  - 清晰错误消息的完整验证
  - 可选字段的默认值

## Impact

- **新增规范**: `gen-app-core` - 应用生成器核心功能规范
- **受影响代码**: 
  - 新增 `tools/gen-app/` 整个包
  - 新增 34 个文件（19 核心文件 + 15 模板文件）
- **受影响工作流**: 
  - 新应用创建流程从手动复制变为配置驱动
  - 开发者可以通过 `pnpm gen-app --config <file>` 快速生成新应用
- **依赖变更**: 
  - 新增 `plop`, `zod`, `yaml`, `commander`, `chalk`, `ora`, `fs-extra`

## Scope

### In Scope
1. **Core Generator Package** (`@tools/gen-app`)
   - CLI tool with TypeScript support
   - YAML configuration file parser and validator
   - Plop.js integration with Handlebars templates
   - Zod schema validation for configurations
   - Error handling and user-friendly logging

2. **Admin Application Template**
   - Template files based on current `apps/admin` structure
   - Handlebars variables for all customizable aspects:
     - Package metadata (name, version, description)
     - HTML metadata (title, favicon, lang)
     - Environment variables (development & production)
     - Path aliases and routing configuration
     - Custom index route content
   - Support for all existing dependencies and dev tools

3. **Template System Architecture**
   - Extensible template directory structure
   - Support for multiple template types
   - Template inheritance and composition capabilities
   - Conditional file generation based on config

4. **Configuration Schema**
   - YAML-based configuration format
   - Multi-app support in single config file
   - Comprehensive validation with clear error messages
   - Default values for optional fields

### Out of Scope (Future Enhancements)
- Interactive CLI mode (config file only for v1)
- Automatic dependency installation after generation
- Git initialization for generated apps
- Template hot-reloading during development
- Web UI for configuration
- Template marketplace/registry

## User Workflow

```bash
# 1. Create configuration file
cat > gen-app.config.yaml << EOF
version: "1.0"
apps:
  - name: "dashboard"
    type: "admin"
    outputDir: "apps/dashboard"
    config:
      package:
        name: "@apps/dashboard"
        version: "0.1.0"
        description: "Dashboard application"
      html:
        title: "Enterprise Dashboard"
        favicon: "/dashboard-icon.svg"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
      router:
        routesDir: "./src/routes"
        outputFile: "./routes.ts"
      indexRoute:
        title: "Dashboard Home"
        description: "Welcome to your dashboard"
EOF

# 2. Run generator
pnpm gen-app --config gen-app.config.yaml

# 3. Review output
cd apps/dashboard
pnpm install
pnpm dev
```

## Technical Design

### Architecture

```
tools/gen-app/
├── package.json                  # Dependencies: plop, zod, yaml, commander, chalk, ora
├── tsconfig.json                 # TypeScript configuration
├── src/
│   ├── index.ts                  # CLI entry point (commander setup)
│   ├── plopfile.ts              # Plop configuration and generators
│   ├── config/
│   │   ├── schema.ts            # Zod schemas for validation
│   │   ├── loader.ts            # YAML config file loader
│   │   └── types.ts             # TypeScript type definitions
│   ├── generators/
│   │   ├── index.ts             # Generator registry
│   │   ├── admin-app.ts         # Admin template generator
│   │   └── base.ts              # Base generator utilities
│   ├── templates/
│   │   └── admin/               # Admin app template files
│   │       ├── package.json.hbs
│   │       ├── index.html.hbs
│   │       ├── vite.config.ts.hbs
│   │       ├── .env.hbs
│   │       ├── .env.production.hbs
│   │       ├── tsconfig.json
│   │       ├── tsconfig.app.json.hbs
│   │       ├── tsconfig.node.json
│   │       ├── eslint.config.js
│   │       ├── routes.ts.hbs
│   │       ├── .gitignore
│   │       └── src/
│   │           ├── main.tsx
│   │           ├── App.tsx
│   │           ├── index.css
│   │           ├── env.ts.hbs
│   │           └── routes/
│   │               ├── root.tsx
│   │               └── +index.tsx.hbs
│   └── utils/
│       ├── logger.ts            # Colored console logging (chalk + ora)
│       └── helpers.ts           # Custom Handlebars helpers
└── examples/
    └── gen-app.config.yaml      # Example configuration
```

### Configuration Schema (Zod)

```typescript
const AppConfigSchema = z.object({
  name: z.string(),
  type: z.enum(['admin', 'mobile', 'dashboard']),
  outputDir: z.string(),
  config: z.object({
    package: z.object({
      name: z.string(),
      version: z.string().default('0.0.0'),
      description: z.string().optional(),
      private: z.boolean().default(true),
    }),
    html: z.object({
      title: z.string(),
      favicon: z.string().default('/vite.svg'),
      lang: z.string().default('en'),
    }),
    env: z.object({
      development: z.record(z.string()),
      production: z.record(z.string()),
    }),
    alias: z.record(z.string()).default({ '~/': './src/' }),
    router: z.object({
      routesDir: z.string().default('./src/routes'),
      outputFile: z.string().default('./routes.ts'),
    }).optional(),
    indexRoute: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
    }).optional(),
  }),
});

const ConfigSchema = z.object({
  version: z.string(),
  apps: z.array(AppConfigSchema),
});
```

### Template Variables Example

**package.json.hbs:**
```handlebars
{
  "name": "{{config.package.name}}",
  "version": "{{config.package.version}}",
  {{#if config.package.description}}
  "description": "{{config.package.description}}",
  {{/if}}
  "private": {{config.package.private}},
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "check": "tsc -b --noEmit && eslint .",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.1.17",
    "@tanstack/react-router": "^1.139.0",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "tailwindcss": "^4.1.17"
  },
  "devDependencies": {
    "@tools/vite-plugin-router": "workspace:*",
    "@eslint/js": "^9.39.1",
    "@tanstack/router-plugin": "^1.139.0",
    "@tanstack/virtual-file-routes": "^1.139.0",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "babel-plugin-react-compiler": "^1.0.0",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.46.4",
    "vite": "npm:rolldown-vite@7.2.5",
    "vite-plugin-babel": "^1.3.2"
  }
}
```

## Dependencies

### New Package Dependencies
```json
{
  "dependencies": {
    "plop": "^4.0.1",
    "zod": "^3.22.4",
    "yaml": "^2.3.4",
    "commander": "^12.0.0",
    "chalk": "^5.3.0",
    "ora": "^8.0.1",
    "fs-extra": "^11.2.0"
  },
  "devDependencies": {
    "@types/node": "catalog:typescript",
    "@types/fs-extra": "^11.0.4",
    "typescript": "catalog:typescript",
    "tsup": "^8.3.5"
  }
}
```

## Success Criteria

1. **Functional Requirements**
   - ✅ Tool generates a complete, working application from YAML config
   - ✅ Generated app runs without errors (`pnpm dev` succeeds)
   - ✅ All configuration values are correctly interpolated
   - ✅ Tool handles invalid configurations with clear error messages
   - ✅ Tool can generate multiple apps from a single config file

2. **Quality Requirements**
   - ✅ Configuration validation catches all common errors
   - ✅ Generated code matches the structure of `apps/admin`
   - ✅ Generated apps pass TypeScript type checking
   - ✅ Generated apps pass ESLint checks
   - ✅ Tool has comprehensive error handling

3. **Documentation Requirements**
   - ✅ README with installation and usage instructions
   - ✅ Example configuration file with comments
   - ✅ Configuration schema documentation
   - ✅ Template development guide (for future templates)

## Risk Assessment

### Low Risk
- **Technology Choice**: Plop.js is mature and well-documented
- **Template Complexity**: Current admin app is simple with few files
- **Dependencies**: All dependencies are stable and widely used

### Medium Risk
- **Configuration Complexity**: Need to balance flexibility with simplicity
  - *Mitigation*: Start with essential fields, add more in future versions
- **Template Maintenance**: Templates need to stay in sync with manual updates
  - *Mitigation*: Document template update process; consider CI checks

### Assumptions
- YAML configuration format is acceptable (user confirmed)
- Config file path will be explicitly provided (no auto-discovery needed)
- Generated apps will be manually added to workspace (no automatic workspace updates)
- Users understand YAML syntax and structure

## Future Enhancements

1. **Phase 2 - Enhanced Features**
   - Interactive CLI mode with prompts
   - Automatic dependency installation (`pnpm install`)
   - Git initialization for new apps
   - Dry-run mode (`--dry-run` flag)

2. **Phase 3 - Additional Templates**
   - Mobile application template
   - Landing page template
   - Dashboard template
   - E-commerce template

3. **Phase 4 - Advanced Capabilities**
   - Template inheritance and composition
   - Custom template development toolkit
   - Template validation and testing tools
   - Web-based configuration UI
   - Template marketplace

## Open Questions

1. **File Overwrites**: How should the tool handle existing directories?
   - **Proposed**: Error and exit if directory exists (safe default)
   - **Alternative**: Add `--force` flag for overwrite (dangerous)

2. **Default Values**: Should all config fields be required or have sensible defaults?
   - **Proposed**: Required fields: name, type, outputDir, package.name, html.title
   - **Optional with defaults**: All other fields

3. **Workspace Integration**: Should the tool automatically update `pnpm-workspace.yaml`?
   - **Proposed**: No, manual update required (safer, more explicit)
   - **Alternative**: Automatic update with confirmation prompt

4. **Template Versioning**: How should templates evolve over time?
   - **Proposed**: Version templates with config file version field
   - **Alternative**: Single template version, always use latest

## Timeline Estimate

- **Setup & Configuration** (2-3 hours)
  - Package setup, dependencies, TypeScript config
  - Basic CLI structure with Commander.js

- **Core Functionality** (4-5 hours)
  - YAML loader and Zod validation
  - Plop.js integration
  - Template rendering engine

- **Template Development** (3-4 hours)
  - Convert admin app files to Handlebars templates
  - Add template variables
  - Test template rendering

- **Testing & Documentation** (2-3 hours)
  - Test with various configurations
  - Write README and examples
  - Error handling refinement

**Total Estimate**: 11-15 hours (Standard complexity, 2-3 apply sessions)
