# Tasks: Add OpenAPI Client Generator

## Phase 1: Infrastructure & CLI Skeleton

- [x] Initialize `tools/gen-openapi` package
  - [x] Create `deno.json` with dependencies
  - [x] Add dependencies (`commander`, `@apidevtools/swagger-parser`, `zod`, `prettier`, etc.)
- [x] Implement CLI Entrypoint (`src/cli.ts`)
  - [x] Parse arguments `<root-path>` and `<module-name>`
  - [x] Validate paths exist
  - [x] Set up basic logger (`src/logger.ts`)

## Phase 2: OpenAPI Parser & Zod Generator

- [x] Implement OpenAPI Parser (`src/parser.ts`)
  - [x] Integrate `@apidevtools/swagger-parser` to load and validate YAML/JSON
  - [x] Resolve `$ref` references
- [x] Implement Zod Generator (`src/generators/zod.ts`)
  - [x] Map OpenAPI schemas to Zod definitions
  - [x] Handle `x-zod-*` extensions
  - [x] Generate `export const XSchema = z...` code
  - [x] Generate TypeScript types from Zod (`z.infer`)

## Phase 3: Mock & Client Generators

- [x] Implement Mock Generator (`src/generators/mock.ts`)
  - [x] Create mock factory functions using `@anatine/zod-mock` and `@faker-js/faker`
  - [x] Import schemas from generated Zod file
- [x] Implement Client Generator (`src/generators/client.ts`)
  - [x] Generate `ky.create()` instance
  - [x] Add conditional middleware imports
  - [x] Generate API methods with typed Request/Response
  - [x] Integrate Zod parsing for response validation

## Phase 4: Integration & Polish

- [x] Wire up all generators in `src/main.ts`
- [x] Implement file writing logic
  - [x] Check if `_base.*` files exist, don't overwrite
  - [x] Overwrite generated files (`.client.ts`, `.zod.ts`, `.mock.ts`)
  - [x] Run `prettier` on generated code
- [ ] Add unit tests for generators
- [x] Create example `user` module to verify output

## Phase 5: Documentation & Release

- [x] Update README with usage instructions
- [x] Add `gen-openapi.sh` wrapper script to root directory
