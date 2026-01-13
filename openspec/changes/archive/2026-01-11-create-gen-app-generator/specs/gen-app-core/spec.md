# Specification: gen-app-core

## Overview

The `@tools/gen-app` package provides a CLI tool for generating frontend applications from YAML configuration files using Plop.js and Handlebars templates.

---

## ADDED Requirements

### Requirement: Configuration File Support

The tool **MUST** support YAML configuration files that define one or more applications to generate.

#### Scenario: Load valid YAML configuration

**Given** a valid YAML configuration file at `./config.yaml`  
**When** the user runs `gen-app --config ./config.yaml`  
**Then** the configuration is successfully loaded and parsed  
**And** the configuration passes schema validation

#### Scenario: Handle missing configuration file

**Given** no file exists at the specified path  
**When** the user runs `gen-app --config ./missing.yaml`  
**Then** the tool displays error "Configuration file not found: ./missing.yaml"  
**And** the tool exits with error code 1

#### Scenario: Handle invalid YAML syntax

**Given** a configuration file with syntax errors  
**When** the user attempts to load the configuration  
**Then** the tool displays error "Invalid YAML syntax" with line number  
**And** the tool exits with error code 1

---

### Requirement: Configuration Schema Validation

The tool **MUST** validate all configuration files against a Zod schema before generation.

#### Scenario: Validate required fields

**Given** a configuration missing required field `config.package.name`  
**When** the configuration is validated  
**Then** validation fails with error "config.package.name: Package name is required"

#### Scenario: Validate field formats

**Given** a configuration with package name "InvalidName" (invalid format)  
**When** the configuration is validated  
**Then** validation fails with error "Package name must be in format @scope/name"

#### Scenario: Apply default values

**Given** a configuration without `config.package.version` field  
**When** the configuration is validated  
**Then** the field is set to default value "0.0.0"

---

### Requirement: Admin Application Template

The tool **MUST** support generating admin applications with all necessary files and configurations.

#### Scenario: Generate complete admin application

**Given** a valid configuration with type "admin"  
**When** the generator executes  
**Then** all required files are created in the output directory:
- package.json
- index.html
- vite.config.ts
- tsconfig.json, tsconfig.app.json, tsconfig.node.json
- eslint.config.js
- .env, .env.production
- .gitignore
- routes.ts
- src/main.tsx, src/App.tsx, src/index.css, src/env.ts
- src/routes/root.tsx, src/routes/+index.tsx

#### Scenario: Interpolate template variables

**Given** configuration with `config.html.title = "My Admin App"`  
**When** index.html is generated  
**Then** the file contains `<title>My Admin App</title>`

#### Scenario: Generate environment variable files

**Given** configuration with development env `VITE_API_URL=/api/`  
**When** .env file is generated  
**Then** the file contains `VITE_API_URL="/api/"`

---

### Requirement: Generator Registry

The tool **MUST** maintain a registry of available generators mapped to application types.

#### Scenario: Retrieve registered generator

**Given** the registry contains an "admin" generator  
**When** the user requests generator for type "admin"  
**Then** the admin generator factory is returned

#### Scenario: Handle unknown generator type

**Given** the registry does not contain a "unknown" generator  
**When** the user requests generator for type "unknown"  
**Then** an error is thrown "Unknown app type: unknown. Available types: admin"

---

### Requirement: Output Directory Management

The tool **MUST** validate and manage output directories for generated applications.

#### Scenario: Prevent overwriting existing directories

**Given** a directory already exists at the output path  
**When** the generator attempts to create files  
**Then** the tool displays error "Output directory already exists"  
**And** generation is aborted  
**And** no files are modified

#### Scenario: Create output directory structure

**Given** the output directory does not exist  
**When** the generator creates files  
**Then** the output directory is created  
**And** all parent directories are created if needed  
**And** all subdirectories (src/, src/routes/) are created

---

### Requirement: CLI Interface

The tool **MUST** provide a command-line interface with configurable options.

#### Scenario: Display help information

**Given** the tool is installed  
**When** the user runs `gen-app --help`  
**Then** usage information is displayed  
**And** all available options are listed  
**And** example usage is shown

#### Scenario: Display version number

**Given** the tool is installed  
**When** the user runs `gen-app --version`  
**Then** the current version number is displayed

#### Scenario: Require configuration file

**Given** the tool is installed  
**When** the user runs `gen-app` without `--config` option  
**Then** an error is displayed "Configuration file is required"  
**And** usage help is shown

#### Scenario: Enable verbose logging

**Given** the tool is installed  
**When** the user runs `gen-app --config ./config.yaml --verbose`  
**Then** debug-level logs are displayed during execution  
**And** all generation steps are logged

---

### Requirement: Error Handling and User Feedback

The tool **MUST** provide clear, actionable error messages and progress feedback.

#### Scenario: Display progress during generation

**Given** a configuration with 3 applications  
**When** generation starts  
**Then** a spinner is shown during each app generation  
**And** success messages are displayed for each completed app  
**And** a summary is shown at the end

#### Scenario: Handle validation errors with details

**Given** a configuration with multiple validation errors  
**When** validation fails  
**Then** all validation errors are listed  
**And** each error shows the field path and error message  
**And** the error message is formatted for readability

#### Scenario: Recover from partial failures

**Given** a configuration with 3 applications  
**And** the second application fails during generation  
**When** generation executes  
**Then** the first application is generated successfully  
**And** the second application error is logged  
**And** the third application is skipped  
**And** the tool exits with error code 1

---

### Requirement: Multiple App Generation

The tool **MUST** support generating multiple applications from a single configuration file.

#### Scenario: Generate multiple apps sequentially

**Given** a configuration defining 3 applications  
**When** the generator executes  
**Then** all 3 applications are generated  
**And** each app is generated in its specified output directory  
**And** each app has its own unique configuration

#### Scenario: Validate all apps before generation

**Given** a configuration with 3 apps, where the 2nd has invalid config  
**When** validation runs  
**Then** validation fails before any generation starts  
**And** the error identifies the 2nd app's configuration issue  
**And** no files are created for any app

---

### Requirement: Template Customization

The tool **MUST** support customization of generated applications through template variables.

#### Scenario: Customize package metadata

**Given** config with custom package name, version, and description  
**When** package.json is generated  
**Then** all custom values are present in the file  
**And** the file is valid JSON  
**And** the file matches the package.json schema

#### Scenario: Customize HTML metadata

**Given** config with custom title, favicon, and lang  
**When** index.html is generated  
**Then** all custom values are present in the HTML  
**And** the file is valid HTML5  
**And** all meta tags are correctly formatted

#### Scenario: Customize path aliases

**Given** config with custom alias `@components/: ./src/components/`  
**When** vite.config.ts and tsconfig.app.json are generated  
**Then** both files contain the custom alias  
**And** the alias paths are correctly formatted

#### Scenario: Customize router configuration

**Given** config with custom routesDir and outputFile  
**When** routes.ts is generated  
**Then** the file references the custom paths  
**And** the file is valid TypeScript

#### Scenario: Customize index route content

**Given** config with custom indexRoute title and description  
**When** src/routes/+index.tsx is generated  
**Then** the component displays the custom content  
**And** the file is valid TypeScript/React

---

### Requirement: Handlebars Helper Functions

The tool **MUST** provide custom Handlebars helpers for template transformations.

#### Scenario: Convert to camelCase

**Given** a template using `{{camelCase "my-app-name"}}`  
**When** the template is rendered  
**Then** the output is "myAppName"

#### Scenario: Convert to PascalCase

**Given** a template using `{{pascalCase "my-app-name"}}`  
**When** the template is rendered  
**Then** the output is "MyAppName"

#### Scenario: Convert to kebab-case

**Given** a template using `{{kebabCase "MyAppName"}}`  
**When** the template is rendered  
**Then** the output is "my-app-name"

#### Scenario: JSON stringify objects

**Given** a template using `{{json config.env.development}}`  
**When** the template is rendered  
**Then** the output is a formatted JSON string with 2-space indentation

---

### Requirement: Generated Application Validity

Generated applications **MUST** be immediately usable without manual modifications.

#### Scenario: Generated app passes type checking

**Given** a successfully generated admin application  
**When** `pnpm typecheck` is run in the app directory  
**Then** the command exits with code 0  
**And** no TypeScript errors are reported

#### Scenario: Generated app passes linting

**Given** a successfully generated admin application  
**When** `pnpm lint` is run in the app directory  
**Then** the command exits with code 0  
**And** no ESLint errors are reported

#### Scenario: Generated app builds successfully

**Given** a successfully generated admin application  
**And** dependencies are installed with `pnpm install`  
**When** `pnpm build` is run  
**Then** the build completes successfully  
**And** a dist/ directory is created  
**And** all assets are bundled correctly

#### Scenario: Generated app runs in development mode

**Given** a successfully generated admin application  
**And** dependencies are installed with `pnpm install`  
**When** `pnpm dev` is run  
**Then** the development server starts  
**And** the app is accessible at the configured port  
**And** no runtime errors occur

---

## Configuration Schema Reference

### Root Configuration

```yaml
version: string         # Required. Format: "X.Y"
apps: AppConfig[]      # Required. Minimum 1 app
```

### App Configuration

```yaml
name: string           # Required. Format: lowercase-with-hyphens
type: string           # Required. One of: "admin", "mobile", "dashboard"
outputDir: string      # Required. Format: apps/app-name
config: AppSettings    # Required. Application-specific settings
```

### App Settings

```yaml
package:
  name: string         # Required. Format: @scope/name
  version: string      # Optional. Default: "0.0.0". Format: X.Y.Z
  description: string  # Optional
  private: boolean     # Optional. Default: true

html:
  title: string        # Required
  favicon: string      # Optional. Default: "/vite.svg"
  lang: string         # Optional. Default: "en"

env:
  development:         # Required
    KEY: string        # Key-value pairs
  production:          # Required
    KEY: string        # Key-value pairs

alias:                 # Optional. Default: {"~/": "./src/"}
  ALIAS: string        # Key-value pairs

router:                # Optional
  routesDir: string    # Optional. Default: "./src/routes"
  outputFile: string   # Optional. Default: "./routes.ts"

indexRoute:            # Optional
  title: string        # Optional
  description: string  # Optional
```

---

## Dependencies

### Runtime Dependencies
- `plop@^4.0.1` - Code generation framework
- `zod@^3.22.4` - Schema validation
- `yaml@^2.3.4` - YAML parsing
- `commander@^12.0.0` - CLI framework
- `chalk@^5.3.0` - Terminal colors
- `ora@^8.0.1` - Terminal spinners
- `fs-extra@^11.2.0` - Enhanced file system operations

### Development Dependencies
- `typescript@~5.9.3` - TypeScript compiler
- `@types/node@catalog:typescript` - Node.js types
- `@types/fs-extra@^11.0.4` - fs-extra types
- `tsup@^8.3.5` - TypeScript bundler

---

## File Structure

```
@tools/gen-app/
├── package.json
├── tsconfig.json
├── README.md
├── src/
│   ├── index.ts                 # CLI entry point
│   ├── plopfile.ts             # Plop configuration
│   ├── config/
│   │   ├── schema.ts           # Zod schemas
│   │   ├── loader.ts           # YAML loader
│   │   └── types.ts            # TypeScript types
│   ├── generators/
│   │   ├── index.ts            # Generator registry
│   │   ├── admin-app.ts        # Admin generator
│   │   └── base.ts             # Base utilities
│   ├── templates/
│   │   └── admin/              # Admin template
│   │       ├── package.json.hbs
│   │       ├── index.html.hbs
│   │       └── ...
│   └── utils/
│       ├── logger.ts           # Logging utilities
│       └── helpers.ts          # Handlebars helpers
└── examples/
    └── gen-app.config.yaml     # Example config
```
