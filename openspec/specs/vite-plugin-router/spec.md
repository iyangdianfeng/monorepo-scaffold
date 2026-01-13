# vite-plugin-router Specification

## Purpose
TBD - created by archiving change add-vite-plugin-router. Update Purpose after archive.
## Requirements
### Requirement: File System Route Scanning

The plugin SHALL scan the `src/routes` directory and identify route files based on SvelteKit-style naming conventions.

#### Scenario: Scan basic route structure

- **WHEN** the plugin starts and scans a directory containing `root.tsx`, `+index.tsx`, and `auth/+page.tsx`
- **THEN** it SHALL identify three route files: one root route, one index route, and one page route at `/auth`

#### Scenario: Scan nested layout structure

- **WHEN** scanning a directory with `admin/+layout.tsx` containing `admin/dashboard/+page.tsx` and `admin/user/+page.tsx`
- **THEN** it SHALL recognize the layout as a parent and include both pages as children routes

#### Scenario: Identify dynamic parameters

- **WHEN** scanning a directory `user/[id]/+page.tsx`
- **THEN** it SHALL recognize `[id]` as a dynamic parameter and convert it to `:id` in the route path

#### Scenario: Handle empty routes directory

- **WHEN** the `src/routes` directory exists but contains no valid route files
- **THEN** it SHALL emit a warning and generate an empty routes configuration

### Requirement: Route Configuration Generation

The plugin SHALL generate a `routes.ts` file compatible with TanStack Router's Virtual File Routes API and format it using Prettier.

#### Scenario: Generate root route with children

- **WHEN** generating routes from `root.tsx` and `auth/+page.tsx`
- **THEN** the output SHALL contain `rootRoute("root.tsx", [route("/auth", "auth/+page.tsx")])`

#### Scenario: Generate nested layout structure

- **WHEN** generating routes with a layout containing multiple pages
- **THEN** it SHALL produce `layout("admin/+layout.tsx", [route("/admin", [route("/dashboard", ...)])])`

#### Scenario: Generate index route

- **WHEN** a `+index.tsx` file exists in the routes directory
- **THEN** it SHALL generate `index("+index.tsx")` in the routes array

#### Scenario: Generate dynamic parameter routes

- **WHEN** processing `user/[id]/+page.tsx`
- **THEN** the generated route SHALL be `route("/user/:id", "user/[id]/+page.tsx")`

#### Scenario: Include import statement and comments

- **WHEN** generating the `routes.ts` file
- **THEN** it SHALL include the import statement `import { rootRoute, route, layout, index } from "@tanstack/virtual-file-routes"` and a comment explaining that the file is auto-generated

#### Scenario: Format generated code with Prettier

- **WHEN** the `routes.ts` file is generated
- **THEN** it SHALL be formatted using Prettier with the project's Prettier configuration or default settings

### Requirement: Dynamic Parameter Support

The plugin SHALL support multiple dynamic parameter syntaxes in folder names.

#### Scenario: Convert standard dynamic parameter

- **WHEN** processing a folder named `[id]`
- **THEN** it SHALL convert to `:id` in the route path

#### Scenario: Convert optional parameter

- **WHEN** processing a folder named `[[slug]]`
- **THEN** it SHALL convert to `:slug?` in the route path

#### Scenario: Convert rest parameter

- **WHEN** processing a folder named `[...path]`
- **THEN** it SHALL convert to `*` in the route path

#### Scenario: Preserve TanStack native syntax

- **WHEN** processing a folder named `{-$docId}`
- **THEN** it SHALL convert to `{docId}` in the route path following TanStack Router's native parameter syntax

### Requirement: Vite Plugin Integration

The plugin SHALL integrate with Vite's build lifecycle and execute before the TanStack Router plugin.

#### Scenario: Execute during build start

- **WHEN** Vite starts the development server or build process
- **THEN** the plugin SHALL scan routes and generate `routes.ts` in the `buildStart` hook

#### Scenario: Enforce execution order

- **WHEN** the plugin is registered in `vite.config.ts`
- **THEN** it SHALL use `enforce: 'pre'` to ensure it runs before `@tanstack/router-plugin`

#### Scenario: Access project configuration

- **WHEN** the plugin's `configResolved` hook is called
- **THEN** it SHALL store the resolved Vite configuration for use in other hooks

### Requirement: Hot Module Replacement Support

The plugin SHALL watch for file system changes and regenerate routes automatically during development.

#### Scenario: Detect new route file

- **WHEN** a new `+page.tsx` file is added to the routes directory during development
- **THEN** the plugin SHALL regenerate `routes.ts` to include the new route

#### Scenario: Detect deleted route file

- **WHEN** a route file is deleted from the routes directory
- **THEN** the plugin SHALL regenerate `routes.ts` to remove the corresponding route

#### Scenario: Detect modified route structure

- **WHEN** a folder is renamed (e.g., `user` to `users`)
- **THEN** the plugin SHALL regenerate `routes.ts` with the updated route paths

#### Scenario: Avoid unnecessary regeneration

- **WHEN** a non-route file (e.g., `component.tsx` without `+` prefix) is modified
- **THEN** the plugin SHALL NOT trigger route regeneration

### Requirement: Error Handling and Validation

The plugin SHALL validate route structure and provide clear error messages for common issues.

#### Scenario: Missing root route

- **WHEN** the routes directory does not contain a `root.tsx` file
- **THEN** the plugin SHALL throw an error with message "root.tsx is required in the routes directory"

#### Scenario: Conflicting route files

- **WHEN** a directory contains both `+page.tsx` and `+index.tsx`
- **THEN** the plugin SHALL emit a warning indicating a potential conflict

#### Scenario: Invalid parameter syntax

- **WHEN** a folder name contains unmatched brackets (e.g., `[id`)
- **THEN** the plugin SHALL emit an error specifying the invalid folder name

#### Scenario: Log successful generation

- **WHEN** routes are successfully generated
- **THEN** the plugin SHALL log an info message with the count of routes found (e.g., "Generated routes.ts with 15 routes")

### Requirement: Plugin Configuration

The plugin SHALL accept configuration options to customize behavior.

#### Scenario: Custom routes directory

- **WHEN** the plugin is configured with `routesDir: 'src/pages'`
- **THEN** it SHALL scan `src/pages` instead of the default `src/routes`

#### Scenario: Custom output file

- **WHEN** the plugin is configured with `outputFile: 'router-config.ts'`
- **THEN** it SHALL generate `router-config.ts` instead of `routes.ts`

#### Scenario: Default configuration values

- **WHEN** no configuration is provided
- **THEN** the plugin SHALL use `routesDir: 'src/routes'`, `outputFile: 'routes.ts'`, and enable Prettier formatting as defaults

#### Scenario: Disable Prettier formatting

- **WHEN** the plugin is configured with `prettier: { enabled: false }`
- **THEN** it SHALL NOT format the generated `routes.ts` file

#### Scenario: Custom Prettier config path

- **WHEN** the plugin is configured with `prettier: { configPath: '.prettierrc.custom.json' }`
- **THEN** it SHALL use the specified Prettier configuration file for formatting

### Requirement: File Naming Conventions

The plugin SHALL recognize specific file naming patterns as route files.

#### Scenario: Recognize page file

- **WHEN** a file is named `+page.tsx`
- **THEN** it SHALL be identified as a page route

#### Scenario: Recognize layout file

- **WHEN** a file is named `+layout.tsx`
- **THEN** it SHALL be identified as a layout route

#### Scenario: Recognize index file

- **WHEN** a file is named `+index.tsx`
- **THEN** it SHALL be identified as an index route

#### Scenario: Recognize root file

- **WHEN** a file is named `root.tsx`
- **THEN** it SHALL be identified as the root route

#### Scenario: Ignore non-route files

- **WHEN** a file is named `component.tsx` or `utils.ts` (without `+` prefix or `root` name)
- **THEN** it SHALL NOT be processed as a route file

### Requirement: Code Formatting with Prettier

The plugin SHALL use Prettier to format the generated `routes.ts` file to maintain code style consistency.

#### Scenario: Auto-detect project Prettier config

- **WHEN** the project has a `.prettierrc`, `prettier.config.js`, or `prettier` field in `package.json`
- **THEN** the plugin SHALL use that configuration for formatting

#### Scenario: Use default Prettier config

- **WHEN** no Prettier configuration is found in the project
- **THEN** the plugin SHALL use default Prettier settings (semi: true, singleQuote: false, tabWidth: 2, trailingComma: "es5", parser: "typescript")

#### Scenario: Handle Prettier formatting errors

- **WHEN** Prettier formatting fails (e.g., syntax error in generated code)
- **THEN** the plugin SHALL log a warning and write the unformatted code to `routes.ts`

#### Scenario: Formatting preserves code correctness

- **WHEN** code is formatted with Prettier
- **THEN** it SHALL NOT alter the semantic meaning or functionality of the generated routes

