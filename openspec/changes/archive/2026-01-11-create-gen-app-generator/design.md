# Design Document: create-gen-app-generator

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         User                                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ gen-app.config.yaml
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      CLI Layer                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Commander.js │→│   Logger     │  │   Spinner    │      │
│  │   (CLI)      │  │   (Chalk)    │  │    (Ora)     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                 Configuration Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ YAML Loader  │→│ Zod Validator│→│ Type System  │      │
│  │   (yaml)     │  │   (schema)   │  │   (types)    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  Generator Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Generator   │→│    Plop.js   │→│  Handlebars  │      │
│  │   Registry   │  │   Engine     │  │   Templates  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   Template Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Admin     │  │   Mobile     │  │  Dashboard   │      │
│  │   Template   │  │  Template    │  │   Template   │      │
│  │  (current)   │  │  (future)    │  │   (future)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  File System Layer                          │
│                   (fs-extra)                                │
│               apps/[generated-app]/                         │
└─────────────────────────────────────────────────────────────┘
```

## Component Design

### 1. CLI Layer (`src/index.ts`)

**Responsibilities**:
- Parse command-line arguments
- Orchestrate the generation workflow
- Handle top-level error handling
- Display progress and results

**Key Functions**:
```typescript
async function main() {
  const program = new Command();
  program
    .name('gen-app')
    .description('Generate applications from YAML configuration')
    .version(packageJson.version)
    .option('-c, --config <path>', 'Path to configuration file')
    .option('-v, --verbose', 'Enable verbose logging')
    .parse();
    
  const options = program.opts();
  await generate(options.config, options.verbose);
}

async function generate(configPath: string, verbose: boolean) {
  // 1. Load configuration
  // 2. Validate configuration
  // 3. For each app, invoke generator
  // 4. Display summary
}
```

**Error Handling Strategy**:
- File not found → Clear message with suggested path
- Invalid YAML → Show line/column of syntax error
- Schema validation → Show which fields failed and why
- Generation failure → Show which app failed and why
- Directory exists → Error with suggestion to use different name

### 2. Configuration Layer

#### 2.1 Type System (`src/config/types.ts`)

```typescript
export interface GenAppConfig {
  version: string;
  apps: AppConfig[];
}

export interface AppConfig {
  name: string;
  type: 'admin' | 'mobile' | 'dashboard';
  outputDir: string;
  config: AppSettings;
}

export interface AppSettings {
  package: PackageConfig;
  html: HtmlConfig;
  env: EnvironmentConfig;
  alias?: Record<string, string>;
  router?: RouterConfig;
  indexRoute?: IndexRouteConfig;
}

export interface PackageConfig {
  name: string;
  version: string;
  description?: string;
  private: boolean;
}

export interface HtmlConfig {
  title: string;
  favicon: string;
  lang: string;
}

export interface EnvironmentConfig {
  development: Record<string, string>;
  production: Record<string, string>;
}

export interface RouterConfig {
  routesDir: string;
  outputFile: string;
}

export interface IndexRouteConfig {
  title?: string;
  description?: string;
}
```

#### 2.2 Validation Schema (`src/config/schema.ts`)

**Design Decisions**:
- Use Zod for runtime validation + type inference
- Provide sensible defaults for optional fields
- Use descriptive error messages
- Validate cross-field constraints

```typescript
import { z } from 'zod';

const PackageConfigSchema = z.object({
  name: z.string()
    .min(1, 'Package name is required')
    .regex(/^@?[a-z0-9-]+\/[a-z0-9-]+$/, 'Package name must be in format @scope/name'),
  version: z.string()
    .regex(/^\d+\.\d+\.\d+$/, 'Version must be semver format')
    .default('0.0.0'),
  description: z.string().optional(),
  private: z.boolean().default(true),
});

const HtmlConfigSchema = z.object({
  title: z.string().min(1, 'HTML title is required'),
  favicon: z.string().default('/vite.svg'),
  lang: z.string().length(2).default('en'),
});

const EnvironmentConfigSchema = z.object({
  development: z.record(z.string(), z.string()),
  production: z.record(z.string(), z.string()),
});

const RouterConfigSchema = z.object({
  routesDir: z.string().default('./src/routes'),
  outputFile: z.string().default('./routes.ts'),
}).optional();

const IndexRouteConfigSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
}).optional();

const AppConfigSchema = z.object({
  name: z.string()
    .min(1, 'App name is required')
    .regex(/^[a-z0-9-]+$/, 'App name must be lowercase with hyphens'),
  type: z.enum(['admin', 'mobile', 'dashboard'], {
    errorMap: () => ({ message: 'App type must be one of: admin, mobile, dashboard' })
  }),
  outputDir: z.string()
    .min(1, 'Output directory is required')
    .regex(/^apps\/[a-z0-9-]+$/, 'Output directory must be in apps/ folder'),
  config: z.object({
    package: PackageConfigSchema,
    html: HtmlConfigSchema,
    env: EnvironmentConfigSchema,
    alias: z.record(z.string(), z.string()).default({ '~/': './src/' }),
    router: RouterConfigSchema,
    indexRoute: IndexRouteConfigSchema,
  }),
});

export const ConfigSchema = z.object({
  version: z.string().regex(/^\d+\.\d+$/, 'Version must be in format X.Y'),
  apps: z.array(AppConfigSchema).min(1, 'At least one app must be defined'),
});

export type GenAppConfig = z.infer<typeof ConfigSchema>;
export type AppConfig = z.infer<typeof AppConfigSchema>;
```

#### 2.3 Configuration Loader (`src/config/loader.ts`)

```typescript
import { readFile } from 'fs/promises';
import { parse } from 'yaml';
import { ConfigSchema, type GenAppConfig } from './schema.js';

export async function loadConfig(filePath: string): Promise<GenAppConfig> {
  try {
    const content = await readFile(filePath, 'utf-8');
    const parsed = parse(content);
    const validated = ConfigSchema.parse(parsed);
    return validated;
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(`Configuration file not found: ${filePath}`);
    }
    if (error.name === 'YAMLParseError') {
      throw new Error(`Invalid YAML syntax in ${filePath}: ${error.message}`);
    }
    if (error.name === 'ZodError') {
      const formatted = error.errors.map(e => 
        `  - ${e.path.join('.')}: ${e.message}`
      ).join('\n');
      throw new Error(`Configuration validation failed:\n${formatted}`);
    }
    throw error;
  }
}
```

### 3. Generator Layer

#### 3.1 Generator Registry (`src/generators/index.ts`)

```typescript
import { createAdminAppGenerator } from './admin-app.js';
import type { AppConfig } from '../config/types.js';
import type { NodePlopAPI } from 'plop';

export type GeneratorFactory = (plop: NodePlopAPI) => void;

export const generatorRegistry: Record<string, GeneratorFactory> = {
  admin: createAdminAppGenerator,
  // Future generators:
  // mobile: createMobileAppGenerator,
  // dashboard: createDashboardAppGenerator,
};

export function getGenerator(type: string): GeneratorFactory {
  const generator = generatorRegistry[type];
  if (!generator) {
    throw new Error(
      `Unknown app type: ${type}. Available types: ${Object.keys(generatorRegistry).join(', ')}`
    );
  }
  return generator;
}
```

#### 3.2 Admin App Generator (`src/generators/admin-app.ts`)

**Design Pattern**: Factory pattern for Plop generator creation

```typescript
import type { NodePlopAPI } from 'plop';
import path from 'path';

export function createAdminAppGenerator(plop: NodePlopAPI) {
  plop.setGenerator('admin-app', {
    description: 'Generate an admin application',
    prompts: [], // No prompts, all data from config
    actions: (data) => {
      const actions = [];
      const templateBase = path.join(__dirname, '../templates/admin');
      const outputBase = data.outputDir;

      // Static files (no templating)
      const staticFiles = [
        'tsconfig.json',
        'tsconfig.node.json',
        'eslint.config.js',
        '.gitignore',
        'src/main.tsx',
        'src/App.tsx',
        'src/index.css',
        'src/routes/root.tsx',
      ];

      staticFiles.forEach(file => {
        actions.push({
          type: 'add',
          path: path.join(outputBase, file),
          templateFile: path.join(templateBase, file),
        });
      });

      // Template files (with Handlebars variables)
      const templateFiles = [
        'package.json.hbs',
        'index.html.hbs',
        '.env.hbs',
        '.env.production.hbs',
        'vite.config.ts.hbs',
        'tsconfig.app.json.hbs',
        'routes.ts.hbs',
        'src/env.ts.hbs',
        'src/routes/+index.tsx.hbs',
      ];

      templateFiles.forEach(file => {
        const outputFile = file.replace('.hbs', '');
        actions.push({
          type: 'add',
          path: path.join(outputBase, outputFile),
          templateFile: path.join(templateBase, file),
          data: data.config,
        });
      });

      return actions;
    },
  });
}
```

### 4. Template Layer

#### 4.1 Template Structure

**Directory Layout**:
```
src/templates/admin/
├── package.json.hbs          # Variables: config.package.*
├── index.html.hbs            # Variables: config.html.*
├── vite.config.ts.hbs        # Variables: config.alias
├── tsconfig.app.json.hbs     # Variables: config.alias
├── .env.hbs                  # Variables: config.env.development
├── .env.production.hbs       # Variables: config.env.production
├── routes.ts.hbs             # Variables: config.router.*
├── tsconfig.json             # Static
├── tsconfig.node.json        # Static
├── eslint.config.js          # Static
├── .gitignore                # Static
└── src/
    ├── main.tsx              # Static
    ├── App.tsx               # Static
    ├── index.css             # Static
    ├── env.ts.hbs            # Variables: config.env.*
    └── routes/
        ├── root.tsx          # Static
        └── +index.tsx.hbs    # Variables: config.indexRoute.*
```

#### 4.2 Template Variable Mapping

| Template File | Variables Used | Purpose |
|--------------|----------------|---------|
| package.json.hbs | config.package.* | Package metadata |
| index.html.hbs | config.html.* | HTML document metadata |
| .env.hbs | config.env.development | Development environment vars |
| .env.production.hbs | config.env.production | Production environment vars |
| vite.config.ts.hbs | config.alias | Path aliases in Vite |
| tsconfig.app.json.hbs | config.alias | Path aliases in TypeScript |
| routes.ts.hbs | config.router.* | Router configuration |
| src/env.ts.hbs | config.env.* | Environment variable types |
| src/routes/+index.tsx.hbs | config.indexRoute.* | Custom index page content |

#### 4.3 Handlebars Helpers (`src/utils/helpers.ts`)

```typescript
import Handlebars from 'handlebars';

export function registerHelpers() {
  // Convert to camelCase
  Handlebars.registerHelper('camelCase', (str: string) => {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
  });

  // Convert to PascalCase
  Handlebars.registerHelper('pascalCase', (str: string) => {
    const camel = str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    return camel.charAt(0).toUpperCase() + camel.slice(1);
  });

  // Convert to kebab-case
  Handlebars.registerHelper('kebabCase', (str: string) => {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  });

  // JSON stringify
  Handlebars.registerHelper('json', (obj: any) => {
    return JSON.stringify(obj, null, 2);
  });

  // Equality comparison
  Handlebars.registerHelper('eq', (a: any, b: any) => {
    return a === b;
  });
}
```

### 5. Utility Layer

#### 5.1 Logger (`src/utils/logger.ts`)

```typescript
import chalk from 'chalk';
import ora, { Ora } from 'ora';

export class Logger {
  private verbose: boolean;
  
  constructor(verbose = false) {
    this.verbose = verbose;
  }

  banner() {
    console.log(chalk.cyan(`
╔═══════════════════════════════════════╗
║         🚀 gen-app Generator         ║
║  Application scaffolding made easy   ║
╚═══════════════════════════════════════╝
    `));
  }

  info(message: string) {
    console.log(chalk.blue('ℹ'), message);
  }

  success(message: string) {
    console.log(chalk.green('✓'), message);
  }

  warning(message: string) {
    console.log(chalk.yellow('⚠'), message);
  }

  error(message: string) {
    console.log(chalk.red('✗'), message);
  }

  debug(message: string) {
    if (this.verbose) {
      console.log(chalk.gray('🔍'), chalk.gray(message));
    }
  }

  spinner(text: string): Ora {
    return ora(text).start();
  }
}
```

## Data Flow

### Generation Workflow

```
1. User runs: gen-app --config gen-app.config.yaml
   │
   ▼
2. CLI parses arguments
   │
   ▼
3. Load YAML file → Parse YAML → Validate with Zod schema
   │
   ▼
4. For each app in config.apps:
   │
   ├─→ Check if outputDir already exists (error if yes)
   │
   ├─→ Get generator from registry based on app.type
   │
   ├─→ Setup Plop with Handlebars helpers
   │
   ├─→ Execute generator with app.config as data
   │   │
   │   ├─→ Copy static files to outputDir
   │   │
   │   ├─→ Render template files with variables
   │   │
   │   └─→ Write rendered files to outputDir
   │
   └─→ Log success/failure
   │
   ▼
5. Display summary of all generated apps
```

## Design Decisions & Trade-offs

### 1. YAML vs. JSON vs. TypeScript Config

**Decision**: Use YAML  
**Rationale**:
- More human-readable for configuration
- Supports comments
- Less verbose than JSON
- User confirmed preference

**Trade-off**: Requires additional parsing library (yaml), but benefits outweigh cost

### 2. Plop.js vs. Custom Template Engine

**Decision**: Use Plop.js  
**Rationale**:
- Battle-tested, mature library
- Built-in Handlebars support
- Generator abstraction is well-designed
- Extensible for future needs

**Trade-off**: Additional dependency, but saves significant development time

### 3. Zod vs. Manual Validation

**Decision**: Use Zod  
**Rationale**:
- Type-safe validation
- Excellent error messages
- Type inference (DRY principle)
- Schema-driven development

**Trade-off**: Slightly larger bundle size, but validation quality is worth it

### 4. Static vs. Template Files

**Decision**: Mix of both  
**Rationale**:
- Static files don't change between apps (eslint, main.tsx)
- Template files need customization (package.json, index.html)
- Reduces template complexity

**Trade-off**: Need to maintain two file types, but clearer separation of concerns

### 5. Error on Directory Exists vs. Merge/Overwrite

**Decision**: Error and exit  
**Rationale**:
- Safety first - prevent accidental overwrites
- Explicit is better than implicit
- User can manually delete/rename if needed

**Trade-off**: Less convenient, but prevents data loss

### 6. No Automatic Dependency Installation

**Decision**: User runs `pnpm install` manually  
**Rationale**:
- Clearer separation of responsibilities
- User has control over when installation happens
- Easier to debug installation issues
- Faster generator execution

**Trade-off**: Extra manual step, but more predictable behavior

## Extension Points

### 1. Adding New Templates

```typescript
// src/generators/mobile-app.ts
export function createMobileAppGenerator(plop: NodePlopAPI) {
  plop.setGenerator('mobile-app', {
    description: 'Generate a mobile application',
    prompts: [],
    actions: (data) => {
      // Mobile-specific generation logic
    },
  });
}

// src/generators/index.ts
import { createMobileAppGenerator } from './mobile-app.js';

export const generatorRegistry = {
  admin: createAdminAppGenerator,
  mobile: createMobileAppGenerator, // Add new generator
};
```

### 2. Custom Handlebars Helpers

```typescript
// src/utils/helpers.ts
Handlebars.registerHelper('uppercase', (str: string) => {
  return str.toUpperCase();
});
```

### 3. Configuration Schema Extensions

```typescript
// src/config/schema.ts
const AppConfigSchema = z.object({
  // ... existing fields
  customField: z.string().optional(), // Add new field
});
```

## Testing Strategy

### Unit Tests
- Configuration loader with various YAML inputs
- Schema validation with valid/invalid configs
- Handlebars helpers with edge cases
- Logger output formatting

### Integration Tests
- End-to-end generation with example configs
- Multiple app generation
- Error cases (missing files, invalid config)

### Manual Validation
- Generate app and run `pnpm install`
- Run `pnpm dev` in generated app
- Run `pnpm build` in generated app
- Run `pnpm check` (typecheck + lint)

## Performance Considerations

- **File I/O**: Use `fs-extra` for efficient file operations
- **Parallel Generation**: Could parallelize multiple app generation (future)
- **Template Caching**: Handlebars templates are compiled once
- **Validation Performance**: Zod is fast for typical config sizes

## Security Considerations

- **Path Traversal**: Validate outputDir stays within workspace
- **Code Injection**: Handlebars escapes HTML by default
- **YAML Parsing**: yaml library handles untrusted input safely
- **File Overwrites**: Explicit check prevents accidental overwrites

## Monitoring & Observability

- **Logging Levels**: info, warning, error, debug (with --verbose)
- **Progress Indicators**: Spinner for long operations
- **Summary Reports**: Display all generated apps at end
- **Error Context**: Include file paths, line numbers in errors
