# Design: OpenAPI Client Generator

## Architecture

The `gen-openapi` tool will be a CLI application built within the project's tooling ecosystem (likely Node.js given `package.json` and `pnpm`). It follows a standard generator pipeline:

1.  **Input Resolution**: Accept `rootPath` and `moduleName` arguments.
2.  **Schema Loading**: Read `${rootPath}/${moduleName}.openapi.yaml`.
3.  **Parsing & Validation**: Parse OpenAPI YAML using `@openapi/parser`.
4.  **Code Generation**:
    *   **Zod Schema Generator**: Convert OpenAPI Schemas to Zod definitions.
    *   **Client Generator**: Generate `ky.js` based HTTP client methods.
    *   **Mock Generator**: Generate data factories based on Zod schemas using `@anatine/zod-mock`.
5.  **Output**: Write files to disk, overwriting existing generated files but preserving user files.

## Command Interface

```bash
gen-openapi <root-path> <module-name>
```

- `<root-path>`: Target directory for generated files (e.g., `./packages/feature-common/src/api/http`).
- `<module-name>`: Prefix for module-specific files (e.g., `user`).

## File Generation Strategy

### 1. Zod Schema (`{module}.zod.ts`)

Converts OpenAPI `components/schemas` and inline request/response bodies into Zod schemas.

```typescript
import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  // ...
});

export type User = z.infer<typeof UserSchema>;
```

### 2. Client (`{module}.client.ts`)

The client encapsulates `ky` and integrates with the Zod schemas for validation (optional) and type inference.

**Key Features:**
- Uses `ky.create()` for instance creation.
- Imports optional middlewares from `_base.middleware.ts` and `{module}.middleware.ts`.
- Methods are typed with Request/Response types derived from Zod.

```typescript
import ky from "ky";
import { z } from "zod";
import * as Schemas from "./user.zod";
// Import optional middlewares if they exist
// ...

const client = ky.create({
  prefixUrl: "...", // From _env.ts or config
  hooks: {
    beforeRequest: [/* middleware hooks */],
    afterResponse: [/* middleware hooks */]
  }
});

export const userClient = {
  getUser: async (id: string) => {
    return client.get(`users/${id}`).json<Schemas.User>();
  },
  // ...
};
```

### 3. Mock Data (`{module}.mock.ts`)

Generates dynamic mock data helpers.

```typescript
import { faker } from "@faker-js/faker";
import { generateMock } from "@anatine/zod-mock";
import * as Schemas from "./user.zod";

export const mockUser = (overrides?: Partial<Schemas.User>) => {
  return {
    ...generateMock(Schemas.UserSchema),
    ...overrides
  };
};
```

## Middleware Pattern

The tool respects user-defined middleware files if they exist:

- `_base.middleware.ts`: Applied to all generated clients in this directory.
- `{module}.middleware.ts`: Applied only to the specific module client.

The generator checks for the existence of these files and conditionally adds import statements and hook registration in the generated client code.

## Dependencies

- **Runtime**: `ky` (HTTP Client), `zod` (Validation), `@faker-js/faker` (Mocking), `@anatine/zod-mock` (Zod to Mock).
- **Dev/Generator**: `@openapi/parser` (OpenAPI Parsing).
