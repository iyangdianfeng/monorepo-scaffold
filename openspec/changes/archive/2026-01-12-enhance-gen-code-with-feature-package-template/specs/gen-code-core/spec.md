# Specification Delta: gen-code-core

## Purpose

Rename `gen-app-core` to `gen-code-core` to reflect the tool's expanded capability to generate various code artifacts (apps, packages, components) beyond just applications.

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Multiple Artifact Type Support

The tool **MUST** support generating different types of code artifacts through a plugin-based generator system.

#### Scenario: Generate web application

**Given** a configuration with `type: "web"`  
**When** the generator executes  
**Then** a complete web application is generated  
**And** all required files are created in the output directory

#### Scenario: Generate feature package

**Given** a configuration with `type: "feature-package"`  
**When** the generator executes  
**Then** a complete feature package is generated  
**And** all required files are created in the output directory

#### Scenario: Handle unknown artifact type

**Given** a configuration with `type: "unknown"`  
**When** validation runs  
**Then** the tool displays error "Unknown type: unknown. Available types: web, feature-package"  
**And** the tool exits with error code 1

---

## ADDED Requirements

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

## Notes

- All existing `gen-app-core` requirements are inherited unless explicitly modified
- The tool name changes from `gen-app` to `gen-code` across all interfaces
- Backward compatibility is not maintained for CLI command name
- Generated artifacts (apps/, packages/) are not affected by the rename
