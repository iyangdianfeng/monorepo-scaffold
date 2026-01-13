# gen-openapi

A powerful code generator that creates type-safe TypeScript API clients from OpenAPI specifications.

## Features

- 🎯 **Type Safety**: Generates Zod schemas and TypeScript types from OpenAPI definitions
- 🔄 **Auto-generated Clients**: Creates ready-to-use API clients based on `ky.js`
- 🎭 **Dynamic Mocking**: Generates realistic mock data using `@anatine/zod-mock` and `@faker-js/faker`
- ✅ **Runtime Validation**: Optional request/response validation with Zod
- 🎨 **Code Formatting**: Automatically formats generated code with Prettier
- 🛡️ **Safe Updates**: Never overwrites user-maintained files (middleware, OpenAPI specs)

## Installation

This tool is designed to run with Deno. Make sure you have Deno installed:

```bash
# Install Deno if you haven't already
curl -fsSL https://deno.land/install.sh | sh
```

## Usage

### Basic Command

```bash
deno run --allow-read --allow-write --allow-env --allow-sys \
  src/cli.ts <root-path> <module-name>
```

### Example

```bash
# Generate client for the 'user' module in the examples directory
deno run --allow-read --allow-write --allow-env --allow-sys \
  src/cli.ts examples user
```

This will:
1. Read `examples/user.openapi.yaml`
2. Generate:
   - `examples/user.zod.ts` - Zod schemas and TypeScript types
   - `examples/user.mock.ts` - Mock data generators
   - `examples/user.client.ts` - Type-safe API client

## File Structure Convention

The tool follows a specific file naming convention in your `<root-path>`:

### User-Maintained Files (Never Overwritten)
- `_base.middleware.ts` - Optional base middleware for all API calls
- `_env.ts` - Optional environment configuration
- `{module}.middleware.ts` - Optional module-specific middleware
- `{module}.openapi.yaml` - **Required**: OpenAPI specification
- `{module}.openapi.ssd.md` - Optional supplementary documentation

### Generated Files (Always Overwritten)
- `{module}.zod.ts` - Zod schemas and TypeScript types
- `{module}.mock.ts` - Mock data generators
- `{module}.client.ts` - API client implementation

## OpenAPI Extensions

The tool supports custom `x-zod-*` extensions to fine-tune Zod schema generation:

```yaml
components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          x-zod-format: uuid
        email:
          type: string
          x-zod-format: email
        name:
          type: string
          x-zod-min: 1
          x-zod-max: 100
        age:
          type: integer
          x-zod-min: 0
          x-zod-max: 150
```

### Supported Extensions

- `x-zod-format`: `email`, `uuid`, `url`, `datetime`
- `x-zod-min`: Minimum value/length
- `x-zod-max`: Maximum value/length
- `x-zod-regex`: Regular expression pattern

## Generated Client Usage

### Basic Usage

```typescript
import { createClient } from "./user.client.ts";

// Create a client instance
const client = createClient({
  baseUrl: "https://api.example.com/v1",
  mode: "strict", // Enable runtime validation
});

// Make API calls
const users = await client.listUsers({ page: 1, pageSize: 10 });
const newUser = await client.createUser({
  name: "John Doe",
  email: "john@example.com",
  age: 30,
});
const user = await client.getUser({ id: "123" });
```

### Client Modes

The generated client supports three modes:

1. **`strict`** (default): Validates requests and responses with Zod schemas
   ```typescript
   const client = createClient({ mode: "strict" });
   // Throws error if response doesn't match schema
   ```

2. **`normal`**: Makes real API calls without validation
   ```typescript
   const client = createClient({ mode: "normal" });
   // Faster, but no runtime validation
   ```

3. **`mock`**: Returns mock data without making real requests
   ```typescript
   const client = createClient({ mode: "mock" });
   // Perfect for development and testing
   ```

### Mock Data Usage

```typescript
import { mocks } from "./user.mock.ts";

// Generate realistic mock data
const mockUser = mocks.createUser();
const mockUserList = mocks.listUsers();
```

## Middleware Support

### Base Middleware (Optional)

Create `_base.middleware.ts` for global request/response handling:

```typescript
import type { BeforeRequestHook, AfterResponseHook } from "ky";

export const beforeRequest: BeforeRequestHook = async (request) => {
  // Add auth token
  request.headers.set("Authorization", `Bearer ${getToken()}`);
};

export const afterResponse: AfterResponseHook = async (request, options, response) => {
  // Handle common errors
  if (response.status === 401) {
    await refreshToken();
  }
  return response;
};
```

### Module Middleware (Optional)

Create `{module}.middleware.ts` for module-specific handling:

```typescript
import type { BeforeRequestHook } from "ky";

export const beforeRequest: BeforeRequestHook = async (request) => {
  // Add module-specific headers
  request.headers.set("X-Module", "user");
};
```

## Development

### Project Structure

```
tools/gen-openapi/
├── src/
│   ├── cli.ts              # CLI entry point
│   ├── logger.ts           # Logging utilities
│   ├── parser.ts           # OpenAPI parser
│   ├── main.ts             # Generation orchestration
│   └── generators/
│       ├── zod.ts          # Zod schema generator
│       ├── mock.ts         # Mock data generator
│       └── client.ts       # API client generator
├── examples/
│   ├── user.openapi.yaml   # Example OpenAPI spec
│   ├── user.zod.ts         # Generated schemas
│   ├── user.mock.ts        # Generated mocks
│   └── user.client.ts      # Generated client
└── deno.json               # Deno configuration
```

### Running Tests

```bash
# Type check generated code
deno check examples/user.zod.ts examples/user.mock.ts examples/user.client.ts

# Run the generator on examples
deno run --allow-read --allow-write --allow-env --allow-sys \
  src/cli.ts examples user
```

## Dependencies

- **Runtime**: Deno
- **Code Generation**:
  - `@apidevtools/swagger-parser` - OpenAPI parsing and validation
  - `zod` - Runtime type validation
  - `prettier` - Code formatting
- **Generated Client Dependencies**:
  - `ky` - Modern HTTP client
  - `@anatine/zod-mock` - Mock data generation
  - `@faker-js/faker` - Realistic fake data

## Benefits

1. **Automated Workflow**: Generate all API-related code with a single command
2. **Type Safety**: Compile-time and runtime type checking
3. **Consistency**: Enforced file structure and code style
4. **Development Speed**: High-quality mock data for independent frontend development
5. **Maintainability**: Single source of truth (OpenAPI spec)

## License

MIT
