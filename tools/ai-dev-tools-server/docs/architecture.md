# Architecture: AI Dev Tools Server

## Overview
The `ai-dev-tools-server` is a Deno-based service designed to provide intelligent development assistance tools directly to the developer's environment. It acts as a bridge between the codebase (file system) and higher-level AI agents or UI interfaces.

## Core Capabilities
1.  **Codebase Indexing**: Efficiently scanning and indexing project files.
2.  **Storybook Analysis**: Specialized capability to understand `*.stories.tsx` files, extracting component metadata, variants, and documentation.
3.  **Search Service**: Semantic and syntax-based search over the codebase.

## Tech Stack
- **Runtime**: Deno (Security, TypeScript native, Web Standards).
- **Language**: TypeScript.
- **Dependencies**:
  - `std`: Deno standard library.
  - `@babel/*`: For AST parsing of React/TypeScript files.
  - `globby`: For file discovery.

## Module Structure
```
src/
├── main.ts                 # Entry point
├── api/                    # HTTP API handlers (if applicable)
├── storybook/              # Storybook analysis module (Ported from Storybook Core)
│   ├── CsfFile.ts          # CSF file parser
│   ├── StoryIndexGenerator.ts # Indexing orchestrator
│   └── utils/              # Helper utilities
├── services/
│   └── StoryService.ts     # High-level service exposing Storybook capabilities
└── utils/
    └── fs.ts               # File system abstractions
```

## Data Flow (Storybook Analysis)
1.  **Configuration**: Server reads `.storybook/main.ts` (or defaults) to identify where stories are located.
2.  **Discovery**: `StoryIndexGenerator` scans the file system matching the glob patterns.
3.  **Parsing**: Each found `*.stories.tsx` file is passed to `CsfFile` parser.
4.  **Extraction**: AST analysis extracts:
    - `export default`: Component meta (title, component, tags).
    - `export const`: Story entries (name, args).
5.  **Indexing**: Aggregated data is stored in an in-memory `StoryIndex`.

## Future Extensions
- **MDX Support**: Adding support for `.mdx` docs.
- **Component Preview**: Serving rendered components (requires bundling, e.g., with Vite/Esbuild).
