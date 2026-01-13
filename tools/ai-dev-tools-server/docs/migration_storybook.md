# Storybook Logic Migration Plan

## 1. Objective
Enable `ai-dev-tools-server` (Deno-based) to parse, analyze, and index `*.stories.tsx` files directly from the codebase, reusing the robust logic from Storybook's core but adapted for a lightweight Deno environment.

## 2. Technical Feasibility & Stack
Based on POC (Proof of Concept) verification:
- **Runtime**: Deno (v2.x recommended for best NPM compatibility).
- **AST Parsing**: `npm:@babel/parser` and `npm:@babel/traverse` run successfully in Deno.
- **File Discovery**: `npm:globby` runs successfully in Deno.
- **Path Handling**: Deno's `std/path` or `node:path` polyfill.

## 3. Module Mapping Strategy

We will port specific files from `.reference/storybook/code/core` to `tools/ai-dev-tools-server/src/storybook`.

| Original Storybook File | Target Deno File | Responsibility |
|-------------------------|------------------|----------------|
| `core/src/common/utils/normalize-stories.ts` | `src/storybook/utils/normalize.ts` | Standardize `stories` config from `main.ts` |
| `core/src/csf-tools/CsfFile.ts` | `src/storybook/CsfFile.ts` | Parse `stories.tsx` files via Babel to extract meta/stories |
| `core/src/core-server/utils/StoryIndexGenerator.ts` | `src/storybook/StoryIndexGenerator.ts` | Orchestrate file finding and indexing |
| `core/src/common/utils/glob-to-regexp.ts` | `src/storybook/utils/glob.ts` | Helper for path matching |

## 4. Implementation Details

### 4.1 Dependency Management
Use `deno.json` to manage npm dependencies:
```json
{
  "imports": {
    "@babel/parser": "npm:@babel/parser@^7.26.0",
    "@babel/traverse": "npm:@babel/traverse@^7.26.0",
    "@babel/types": "npm:@babel/types@^7.26.0",
    "globby": "npm:globby@^14.0.0",
    "picomatch": "npm:picomatch@^4.0.0",
    "slash": "npm:slash@^5.1.0",
    "std/": "https://deno.land/std@0.224.0/"
  }
}
```

### 4.2 File System Adaptation
Storybook code heavily relies on `node:fs` (synchronous and promise-based).
- **Strategy**: Use Deno's `node:fs` and `node:path` compatibility layer where possible to minimize code changes.
- **Refactoring**: Where `fs.readFileSync` is used for blocking operations, prefer `Deno.readTextFileSync`. For async, use `Deno.readTextFile`.

### 4.3 Babel Integration
The `CsfFile.ts` relies on `babelParse` wrapper. We need to implement a lightweight version of this wrapper that directly calls `@babel/parser` without the full Storybook Babel integration (which supports transforms/presets we don't need).

### 4.4 Global Variable Handling
Node.js globals like `process.cwd()` and `__dirname` will be replaced:
- `process.cwd()` -> `Deno.cwd()`
- `__dirname` -> `import.meta.dirname` (or `path.dirname(path.fromFileUrl(import.meta.url))`)

## 5. Execution Plan

### Phase 1: Foundation Setup
- Initialize Deno project in `tools/ai-dev-tools-server`.
- Configure `deno.json` with necessary dependencies.
- Create helper utilities (Logger, FS wrappers).

### Phase 2: Core Utilities Porting
- Port `normalize-stories.ts` and its dependencies.
- Verify `stories` config parsing works with Deno paths.

### Phase 3: CSF Parsing (The Hard Part)
- Port `CsfFile.ts`.
- Simplify Babel usage (remove `recast` if we only need read-only access, or keep it if we plan to write back). *Decision: Start with read-only.*
- Unit test: Parse a sample `Button.stories.tsx`.

### Phase 4: Index Generation
- Port `StoryIndexGenerator.ts`.
- Replace `indexers` architecture with a simplified version (only hardcode support for CSF/TSX initially, skip MDX for now unless required).
- Implement `findMatchingFiles` using `globby`.

### Phase 5: API Exposure
- Create a `StoryService` that exposes:
  - `loadConfig(path: string)`
  - `getStoryIndex()`
  - `getStoryFile(importPath: string)`

## 6. Risk Assessment
- **MDX Support**: Storybook's MDX support is complex. We will initially **scope out** MDX files (`.mdx`) and focus purely on CSF (`.stories.tsx`).
- **Performance**: Parsing many files with Babel in Deno might be slower than SWC, but it guarantees compatibility with Storybook's logic. Optimization can be done later (e.g., caching ASTs).
