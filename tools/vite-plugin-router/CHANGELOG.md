# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2026-01-11

### Added

#### Core Features
- **File-System Based Routing**: Automatic route generation from file system structure
- **SvelteKit-Style Conventions**: Support for `+page.tsx`, `+layout.tsx`, `+index.tsx`, and `root.tsx`
- **Dynamic Parameters**: Full support for required `[id]`, optional `[[slug]]`, and rest `[...path]` parameters
- **Route Groups**: Organize routes with `(group)` syntax without affecting URLs
- **Virtual Intermediate Nodes**: Automatic creation of pathless route nodes for nested routing
- **Hot Module Replacement**: Automatic route regeneration during development using chokidar
- **Prettier Integration**: Auto-format generated code with project's Prettier config

#### Route Parameter Conversion
- `[id]` → `$id` (required parameter)
- `[[slug]]` → `{-$slug}` (optional parameter)
- `[...path]` → `*` (rest parameter)

#### Route Groups Support
- SvelteKit-style `(group)` directories mapped to TanStack Router pathless layouts
- Automatic pathless ID generation: `(app)` → `_app`, `(admin-panel)` → `_admin_panel`
- Route group validation (unique names, valid identifiers)

#### Developer Experience
- Comprehensive error handling with friendly error messages
- File permission error detection (EACCES, EPERM, ENOENT)
- Route conflict detection and warnings
- Debug mode for detailed logging
- Configurable routes directory and output file
- Enforce 'pre' to ensure plugin runs before @tanstack/router-plugin

#### Code Quality
- Full TypeScript support with comprehensive type definitions
- JSDoc comments for all public APIs
- Unit tests with Vitest (20/20 tests passing)
- End-to-end testing with Playwright

### Technical Details

#### Plugin Architecture
- `scanner.ts`: Recursive file system scanning with route group detection
- `file-matcher.ts`: Pattern matching and path conversion with route group support
- `route-tree.ts`: Hierarchical tree construction with virtual nodes
- `code-generator.ts`: TanStack Router code generation with pathless layouts
- `formatter.ts`: Prettier integration with config resolution
- `index.ts`: Vite plugin lifecycle integration

#### Validation & Error Handling
- Root route existence validation
- Parameter name validation (must be valid JavaScript identifiers)
- Bracket syntax validation (mismatched brackets detection)
- Route conflict detection (+page.tsx and +index.tsx in same directory)
- Duplicate route path detection
- Route group naming validation and duplicate detection

#### Generated Code Format
- Uses TanStack Router's virtual file routes API
- Supports `rootRoute()`, `route()`, `layout()`, and `index()` functions
- Proper indentation and formatting
- Auto-generated file header with timestamp
- Pathless layouts for route groups: `layout(pathlessId, filePath, children)`

### Testing

- **Unit Tests**: 20 test cases covering all core functionality
  - File matcher tests (7 tests)
  - Route tree builder tests (7 tests)
  - Code generator tests (6 tests)
- **End-to-End Tests**: Verified with Playwright
  - Basic routes: `/`, `/about`, `/test`
  - Nested routes: `/admin/dashboard`, `/admin/profile`
  - Virtual routes: `/admin/system/permission`, `/admin/system/menu`
  - Dynamic parameters: `/admin/user/$id`, `/docs/$docId`
  - Route groups: `/dashboard` (app group), `/pricing` (marketing group)

### Known Limitations

- Breaking out of layouts (`+page@segment.tsx`) not yet supported
- Requires TanStack Router v1.x with virtual file routes support

### Configuration

Default configuration:
- Routes directory: `src/routes`
- Output file: `routes.ts`
- Prettier: enabled
- Debug: disabled

[0.0.1]: https://github.com/your-org/vite-plugin-router/releases/tag/v0.0.1
