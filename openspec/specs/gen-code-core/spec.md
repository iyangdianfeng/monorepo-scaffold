# gen-code-core Specification

## Purpose
TBD - created by archiving change create-gen-code-generator. Update Purpose after archive.
## Requirements
### Requirement: Configuration File Support

The tool **MUST** support YAML and JSON configuration files that define one or more code artifacts to generate.

#### Scenario: Load valid YAML configuration

**Given** a valid YAML configuration file at `./config.yaml`  
**When** the user runs `gen-code --config ./config.yaml`  
**Then** the configuration is successfully loaded and parsed  
**And** the configuration passes schema validation

#### Scenario: Load valid JSON configuration

**Given** a valid JSON configuration file at `./config.json`  
**When** the user runs `gen-code --config ./config.json`  
**Then** the configuration is successfully loaded and parsed  
**And** the configuration passes schema validation

#### Scenario: Handle missing configuration file

**Given** no file exists at the specified path  
**When** the user runs `gen-code --config ./missing.yaml`  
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

The tool **MUST** provide a command-line interface with `gen-code` command name.

#### Scenario: Display help information

**Given** the tool is installed  
**When** the user runs `gen-code --help`  
**Then** usage information is displayed  
**And** all available options are listed  
**And** example usage is shown

#### Scenario: Display version number

**Given** the tool is installed  
**When** the user runs `gen-code --version`  
**Then** the current version number is displayed

#### Scenario: Require configuration file

**Given** the tool is installed  
**When** the user runs `gen-code` without `--config` option  
**Then** an error is displayed "Configuration file is required"  
**And** usage help is shown

#### Scenario: Enable verbose logging

**Given** the tool is installed  
**When** the user runs `gen-code --config ./config.yaml --verbose`  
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

### Requirement: Feature Package Generation

The tool **MUST** support generating feature packages with components, i18n, and API modules.

#### Scenario: Generate complete feature package

**Given** a valid configuration with `type: "feature-package"`  
**And** config includes package metadata, i18n namespace, and API options  
**When** the generator executes  
**Then** all required files are created:
- package.json
- tsconfig.json
- src/index.ts
- src/components/README.md
- src/i18n/index.ts and locale files
- src/api/http/_env.ts and README.md (if includeHttp = true)
- src/api/websocket/rationale.md (if includeWebSocket = true)
- .storybook/main.ts and preview.ts

#### Scenario: Interpolate package metadata

**Given** configuration with `config.package.name = "@feature/auth"`  
**And** `config.package.description = "Authentication module"`  
**When** package.json is generated  
**Then** the file contains correct name and description  
**And** the file is valid JSON

#### Scenario: Interpolate i18n namespace

**Given** configuration with `config.i18n.namespace = "@feature/auth"`  
**When** src/i18n/index.ts is generated  
**Then** the NAMESPACE constant is set to "@feature/auth"  
**And** the file is valid TypeScript

#### Scenario: Conditionally include HTTP API module

**Given** configuration with `config.api.includeHttp = true`  
**When** the generator executes  
**Then** src/api/http/ directory is created  
**And** _env.ts and README.md files are generated

**Given** configuration with `config.api.includeHttp = false`  
**When** the generator executes  
**Then** src/api/http/ directory is NOT created

#### Scenario: Conditionally include WebSocket API module

**Given** configuration with `config.api.includeWebSocket = true`  
**When** the generator executes  
**Then** src/api/websocket/rationale.md is created

**Given** configuration with `config.api.includeWebSocket = false`  
**When** the generator executes  
**Then** src/api/websocket/ directory is NOT created

---

### Requirement: Storybook Configuration

The tool **MUST** generate Storybook configuration for feature packages to enable independent component preview.

#### Scenario: Generate Storybook configuration

**Given** a valid feature package configuration  
**When** the generator executes  
**Then** .storybook/main.ts is created  
**And** .storybook/preview.ts is created  
**And** package.json includes storybook scripts

#### Scenario: Storybook uses minimal addons

**Given** a generated feature package  
**When** .storybook/main.ts is inspected  
**Then** only @storybook/addon-essentials is included  
**And** no other addons are configured

#### Scenario: Generated Storybook runs successfully

**Given** a generated feature package  
**And** dependencies are installed with `pnpm install`  
**When** `pnpm storybook` is run  
**Then** Storybook server starts on port 6006  
**And** component stories are displayed  
**And** no runtime errors occur

---

### Requirement: Component Organization Specification

The tool **MUST** generate component specification documentation that enforces consistent component organization.

#### Scenario: Generate component README

**Given** a feature package is generated  
**When** src/components/README.md is inspected  
**Then** the file contains directory structure requirements  
**And** the file specifies components must be nested in directories  
**And** the file includes naming conventions  
**And** the file includes export conventions

#### Scenario: Component structure validation

**Given** the component specification states "components must be nested"  
**Then** examples show `button/button.tsx` structure  
**And** examples explicitly mark `button.tsx` as incorrect  
**And** examples include `index.ts` export files

---

