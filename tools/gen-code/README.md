# @tools/gen-code

> Configuration-driven code generator built with Deno, Plop.js, and Handlebars.

## Overview

`@tools/gen-code` is a CLI tool that generates complete, ready-to-use frontend applications and feature packages from YAML or JSON configuration files. It eliminates the need for manual file copying, find-and-replace operations, and ensures consistency across all generated code.

### Supported Types

- **`web`** - Complete web application with React, Vite, TanStack Router
- **`feature-package`** - Feature package with components, i18n, API modules, and Storybook

## Features

- ✅ **YAML & JSON Configuration**: Flexible configuration formats with IDE autocomplete support
- ✅ **JSON Schema Validation**: Built-in JSON Schema for editor IntelliSense and validation
- ✅ **Type-Safe Validation**: Zod schema validation with clear error messages
- ✅ **Multiple App Types**: Extensible template system for different application types
- ✅ **Batch Generation**: Generate multiple apps from a single configuration file
- ✅ **Customizable Templates**: Handlebars templates with custom helpers
- ✅ **Zero Dependencies After Generation**: Generated apps are standalone
- ✅ **Built with Deno**: Fast, secure, modern runtime

## Quick Start

### Prerequisites

- Deno 2.1.4 or later installed

### Installation

This tool is part of the monorepo workspace and doesn't need separate installation.

### Usage

#### Option 1: YAML Configuration (Recommended for readability)

1. **Create a configuration file** (`my-app.config.yaml`):

```yaml
version: "1.0"
apps:
  - name: "dashboard"
    type: "web"
    outputDir: "apps/dashboard"
    config:
      package:
        name: "@apps/dashboard"
        version: "0.1.0"
        description: "My dashboard application"
      html:
        title: "Dashboard"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
```

#### Option 2: JSON Configuration (Recommended for IDE support)

1. **Create a configuration file** (`my-app.config.json`):

```json
{
  "$schema": "./tools/gen-code/schema/config.schema.json",
  "version": "1.0",
  "apps": [
    {
      "name": "dashboard",
      "type": "web",
      "outputDir": "apps/dashboard",
      "config": {
        "package": {
          "name": "@apps/dashboard",
          "version": "0.1.0",
          "description": "My dashboard application"
        },
        "html": {
          "title": "Dashboard"
        },
        "env": {
          "development": {
            "VITE_API_URL": "http://localhost:3001/api/"
          },
          "production": {
            "VITE_API_URL": "/api/"
          }
        }
      }
    }
  ]
}
```

**Note**: The `$schema` field enables IDE autocomplete and validation in VS Code and other editors.

#### Running the Generator

2. **Run the generator**:

```bash
# For YAML
deno run --allow-read --allow-write tools/gen-code/src/index.ts --config my-app.config.yaml

# For JSON
deno run --allow-read --allow-write tools/gen-code/src/index.ts --config my-app.config.json
```

Or use the Deno task:

```bash
cd tools/gen-code
deno task dev --config ../../my-app.config.yaml  # or .json
```

3. **Install dependencies and run**:

```bash
cd apps/dashboard
pnpm install
pnpm dev
```

## Configuration Reference

### Root Configuration

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `version` | `string` | ✅ | Configuration version (e.g., "1.0") |
| `packages` | `AppConfig[]` | ✅ | Array of packages to generate (apps or feature packages) |
| `apps` | `AppConfig[]` | ❌ | Deprecated: use `packages` instead |

### Package/App Configuration

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | `string` | ✅ | Package/App name (lowercase-with-hyphens) |
| `type` | `"web"` \| `"feature-package"` | ✅ | Package type |
| `outputDir` | `string` | ✅ | Output directory path (e.g., "apps/my-app" or "packages/feature-auth") |
| `config` | `WebAppSettings` \| `FeaturePackageSettings` | ✅ | Type-specific settings |

---

## Type: `web` - Web Application

### App Settings

#### Package Configuration

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | `string` | ✅ | - | Package name (format: @scope/name) |
| `version` | `string` | ❌ | "0.0.0" | Package version |
| `description` | `string` | ❌ | - | Package description |
| `private` | `boolean` | ❌ | true | Whether package is private |

#### HTML Configuration

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `title` | `string` | ✅ | - | HTML page title |
| `favicon` | `string` | ❌ | "/vite.svg" | Favicon path |
| `lang` | `string` | ❌ | "en" | HTML lang attribute |

#### Environment Configuration

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `development` | `Record<string, string>` | ✅ | Development environment variables |
| `production` | `Record<string, string>` | ✅ | Production environment variables |

#### Path Aliases (Optional)

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `alias` | `Record<string, string>` | `{ "~/": "./src/" }` | Custom path aliases |

#### Router Configuration (Optional)

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `routesDir` | `string` | "./src/routes" | Routes directory |
| `outputFile` | `string` | "./routes.ts" | Generated routes file |

#### Index Route Configuration (Optional)

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Index route title |
| `description` | `string` | Index route description |

---

## Type: `feature-package` - Feature Package

### Feature Package Settings

#### Package Configuration

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `name` | `string` | ✅ | - | Package name (format: @feature/xxx) |
| `version` | `string` | ❌ | "0.0.1" | Package version |
| `description` | `string` | ✅ | - | Package description |
| `private` | `boolean` | ❌ | true | Whether package is private |

#### i18n Configuration

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `namespace` | `string` | ✅ | i18n namespace (format: @feature/xxx) |

#### API Configuration (Optional)

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `includeHttp` | `boolean` | ❌ | true | Include HTTP API module |
| `includeWebSocket` | `boolean` | ❌ | false | Include WebSocket API module |

### Generated Structure

```
packages/feature-auth/
├── package.json
├── tsconfig.json
├── .storybook/
│   ├── main.ts
│   └── preview.ts
└── src/
    ├── index.ts
    ├── components/
    │   ├── README.md         # Component specification
    │   └── example/
    │       ├── example.tsx
    │       ├── example.stories.tsx
    │       └── index.ts
    ├── i18n/
    │   ├── index.ts
    │   └── locales/
    │       ├── zh-CN.json
    │       ├── zh-TW.json
    │       ├── en.json
    │       └── ja.json
    └── api/
        ├── http/             # If includeHttp = true
        │   ├── _env.ts
        │   └── README.md     # gen-openapi usage guide
        └── websocket/        # If includeWebSocket = true
            └── rationale.md
```

---

## Examples

### Generate a Web Application

```yaml
version: "1.0"
packages:
  - name: "dashboard"
    type: "web"
    outputDir: "apps/dashboard"
    config:
      package:
        name: "@apps/dashboard"
        version: "0.1.0"
        description: "Dashboard application"
      html:
        title: "Dashboard"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
```

### Generate a Feature Package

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
        description: "User authentication feature package"
        private: true
      i18n:
        namespace: "@feature/auth"
      api:
        includeHttp: true
        includeWebSocket: false
```

### Generate Multiple Packages

```yaml
version: "1.0"
packages:
  # Web application
  - name: "admin"
    type: "web"
    outputDir: "apps/admin"
    config:
      package:
        name: "@apps/admin"
      html:
        title: "Admin Panel"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
  
  # Feature packages
  - name: "feature-auth"
    type: "feature-package"
    outputDir: "packages/feature-auth"
    config:
      package:
        name: "@feature/auth"
        description: "Authentication module"
      i18n:
        namespace: "@feature/auth"
      api:
        includeHttp: true
  
  - name: "feature-payment"
    type: "feature-package"
    outputDir: "packages/feature-payment"
    config:
      package:
        name: "@feature/payment"
        description: "Payment processing module"
      i18n:
        namespace: "@feature/payment"
      api:
        includeHttp: true
        includeWebSocket: true
```

---

## Legacy Examples (Deprecated `apps` field)

### Single App Generation

```yaml
version: "1.0"
apps:
  - name: "admin"
    type: "web"
    outputDir: "apps/admin"
    config:
      package:
        name: "@apps/admin"
        version: "0.1.0"
      html:
        title: "Admin Panel"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
```

### Multiple Apps Generation

```yaml
version: "1.0"
apps:
  - name: "admin"
    type: "web"
    outputDir: "apps/admin"
    config:
      package:
        name: "@apps/admin"
      html:
        title: "Admin Panel"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"

  - name: "dashboard"
    type: "web"
    outputDir: "apps/dashboard"
    config:
      package:
        name: "@apps/dashboard"
      html:
        title: "Dashboard"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
```

### Custom Aliases and Routes

```yaml
version: "1.0"
apps:
  - name: "my-app"
    type: "web"
    outputDir: "apps/my-app"
    config:
      package:
        name: "@apps/my-app"
      html:
        title: "My App"
      env:
        development:
          VITE_API_URL: "http://localhost:3001/api/"
        production:
          VITE_API_URL: "/api/"
      alias:
        "~/": "./src/"
        "@components/": "./src/components/"
        "@utils/": "./src/utils/"
        "@hooks/": "./src/hooks/"
      router:
        routesDir: "./src/routes"
        outputFile: "./routes.ts"
      indexRoute:
        title: "Welcome"
        description: "Welcome to My App"
```

## CLI Options

| Option | Alias | Required | Description |
|--------|-------|----------|-------------|
| `--config <path>` | `-c` | ✅ | Path to YAML configuration file |
| `--verbose` | `-v` | ❌ | Enable verbose logging |
| `--version` | | ❌ | Display version number |
| `--help` | `-h` | ❌ | Display help information |

## Error Handling

The tool provides detailed error messages for common issues:

- **Configuration file not found**: Clear message with file path
- **Invalid YAML syntax**: Line number and syntax error details
- **Schema validation failed**: Field path and validation error message
- **Output directory exists**: Warning about existing directory
- **Unknown app type**: List of available app types

## Generated Application Structure

```
apps/my-app/
├── package.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── eslint.config.js
├── .env
├── .env.production
├── .gitignore
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── env.ts
    └── routes/
        ├── root.tsx
        └── +index.tsx
```

## Development

### Project Structure

```
tools/gen-code/
├── deno.json                 # Deno configuration
├── README.md                 # This file
├── examples/
│   └── gen-code.config.yaml  # Example configuration
└── src/
    ├── index.ts             # CLI entry point
    ├── plopfile.ts          # Plop configuration
    ├── config/
    │   ├── types.ts         # TypeScript types
    │   ├── schema.ts        # Zod schemas
    │   └── loader.ts        # YAML loader
    ├── generators/
    │   ├── index.ts         # Generator registry
    │   ├── base.ts          # Base utilities
    │   ├── web-app.ts       # Web app generator
    │   └── feature-package.ts # Feature package generator
    ├── templates/
    │   ├── web/             # Web app templates
    │   └── feature-package/ # Feature package templates
    └── utils/
        ├── logger.ts        # Logging utilities
        └── helpers.ts       # Handlebars helpers
```

### Available Tasks

```bash
# Run in development mode
deno task dev --config path/to/config.yaml

# Type check
deno task check

# Format code
deno task fmt

# Lint code
deno task lint

# Compile to binary
deno task compile
```

### Adding New Templates

To add support for a new application type:

1. Create template directory: `src/templates/{type}/`
2. Add template files (`.hbs` for Handlebars, or static files)
3. Create generator: `src/generators/{type}-app.ts`
4. Register in `src/generators/index.ts`
5. Update configuration schema in `src/config/schema.ts`
6. Regenerate JSON Schema: `deno run --allow-read --allow-write scripts/generate-schema.ts`

## JSON Schema Support

The tool includes a JSON Schema file (`schema/config.schema.json`) that provides IDE autocomplete and validation for configuration files.

### VS Code Setup

To enable autocomplete in VS Code:

1. **For JSON files**: Add `"$schema"` field to your config:
   ```json
   {
     "$schema": "./tools/gen-code/schema/config.schema.json",
     "version": "1.0",
     ...
   }
   ```

2. **For YAML files**: Install the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml) and add to `.vscode/settings.json`:
   ```json
   {
     "yaml.schemas": {
       "./tools/gen-code/schema/config.schema.json": [
         "**/gen-code.config.yaml",
         "**/gen-code.config.yml"
       ]
     }
   }
   ```

### Schema Features

- **Autocomplete**: Suggestions for all configuration fields
- **Validation**: Real-time error checking
- **Documentation**: Inline descriptions for each field
- **Type Safety**: Ensures correct value types

### Regenerating Schema

After updating `src/config/schema.ts`:

```bash
cd tools/gen-code
deno run --allow-read --allow-write scripts/generate-schema.ts
```

This automatically generates an updated `schema/config.schema.json` from your Zod schema.

## Troubleshooting

### "Output directory already exists"

The tool will not overwrite existing directories for safety. Either:
- Remove the existing directory
- Rename it
- Change the `outputDir` in your configuration

### "Configuration file not found"

Ensure the path to your configuration file is correct and the file exists.

### "Unknown app type"

Check that the `type` field in your configuration matches an available generator type. Currently supported: `web`, `feature-package`.

### Type errors in generated app

After generation, run:

```bash
cd apps/my-app
pnpm install
pnpm check
```

The tool generates valid TypeScript code, but dependencies need to be installed first.

## License

MIT

## Contributing

When contributing new templates or generators:

1. Follow existing code style
2. Add JSDoc comments for public functions
3. Update this README with new configuration options
4. Test with various configuration scenarios
