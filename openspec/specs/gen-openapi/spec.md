# gen-openapi Specification

## Purpose
TBD - created by archiving change add-gen-openapi-tool. Update Purpose after archive.
## Requirements
### Requirement: Tech Stack Compliance
The tool SHALL be built using the following specific libraries to ensure consistency and quality:
- **Parser**: `@apidevtools/swagger-parser` for parsing and validating OpenAPI definitions.
- **Client**: `ky` (ky.js) for the generated HTTP client.
- **Validation**: `zod` for schema definition and runtime validation.
- **Mocking**: `@anatine/zod-mock` for generating mock data from Zod schemas.

#### Scenario: Use required tech stack
```typescript
// Given: The gen-openapi tool implementation
// When: Checking dependencies in deno.json
// Then: All required libraries are present:
//   - @apidevtools/swagger-parser for OpenAPI parsing
//   - ky for HTTP client generation
//   - zod for schema validation
//   - @anatine/zod-mock for mock data generation
//   - @faker-js/faker for realistic fake data
```

### Requirement: Parse OpenAPI 3.0/3.1 definitions
The tool SHALL parse and validate OpenAPI 3.0 and 3.1 specification files from the local file system using `@openapi/parser`.

#### Scenario: Parse local OpenAPI file
```typescript
// Given: A valid OpenAPI 3.0 definition file at ./packages/feature-common/src/api/http/user.openapi.yaml
// When: Running command: gen-openapi ./packages/feature-common/src/api/http user
// Then: The tool successfully parses the file using @openapi/parser
```

### Requirement: Generate Zod Schemas
The tool SHALL generate `zod` schemas in `{module}.zod.ts` corresponding to OpenAPI schemas.

#### Scenario: Generate Zod schema with extensions
```yaml
# Given OpenAPI schema:
type: string
x-zod-email: true

# Generated {module}.zod.ts:
import { z } from "zod";
export const EmailSchema = z.string().email();
```

### Requirement: Generate Mock Data Factory
The tool SHALL generate dynamic mock factories in `{module}.mock.ts` that use `@anatine/zod-mock` to produce data from the generated Zod schemas.

#### Scenario: Generate mock factory
```typescript
// Generated {module}.mock.ts
import { generateMock } from "@anatine/zod-mock";
import * as Schemas from "./user.zod";

export const mockUser = (overrides?: Partial<Schemas.User>) => {
  return { ...generateMock(Schemas.UserSchema), ...overrides };
};
```

### Requirement: Generate ky.js Client
The tool SHALL generate a type-safe HTTP client in `{module}.client.ts` using `ky`.

#### Scenario: Generate client methods
```typescript
// Generated {module}.client.ts
import ky from "ky";
import { UserSchema } from "./user.zod";

const client = ky.create({ ... });

export const userClient = {
  getUser: async (id: string) => {
    return client.get(`users/${id}`).json<z.infer<typeof UserSchema>>();
  }
};
```

#### Scenario: Support Middleware
```typescript
// Generated {module}.client.ts
// conditionally imports middleware if file exists
import { middleware as baseMiddleware } from "./_base.middleware";
import { middleware as moduleMiddleware } from "./user.middleware";
```

### Requirement: CLI Interface
The tool SHALL provide a simple CLI to target a module directory.

#### Scenario: CLI usage
```bash
gen-openapi <root-path> <module-name>
# Example: gen-openapi ./src/api user
# Output: ./src/api/user.client.ts, ./src/api/user.zod.ts, etc.
```

### Requirement: File Management
The tool SHALL manage files intelligently, overwriting generated files while preserving user-managed files.

#### Scenario: Preserve user files
```bash
# Given: Existing _base.middleware.ts and user.openapi.ssd.md
# When: Running gen-openapi
# Then: These files are NOT modified
```

#### Scenario: Overwrite generated files
```bash
# Given: Existing user.client.ts
# When: Running gen-openapi
# Then: user.client.ts is overwritten with new content
```

