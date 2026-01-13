/**
 * Integration tests for gen-openapi
 * Tests the full pipeline from OpenAPI to generated code
 */

import { assertEquals, assertExists } from "@std/assert";
import { generateAll } from "./main.ts";
import { join } from "@std/path";

/**
 * Test: Full generation pipeline with example user.openapi.yaml
 */
Deno.test("generateAll - should generate all files from user OpenAPI spec", async () => {
  const rootPath = join(Deno.cwd(), "examples");
  const moduleName = "user";
  const openapiFile = join(rootPath, `${moduleName}.openapi.yaml`);

  const result = await generateAll({
    rootPath,
    moduleName,
    openapiFile,
  });

  // Check that all files were generated
  assertExists(result.files.zod);
  assertExists(result.files.mock);
  assertExists(result.files.client);

  // Check that files contain expected content
  assertEquals(result.files.zod.includes("UserSchema"), true);
  assertEquals(result.files.zod.includes("CreateUserRequestSchema"), true);
  assertEquals(result.files.mock.includes("mockListUsers"), true);
  assertEquals(result.files.mock.includes("mockCreateUser"), true);
  assertEquals(result.files.client.includes("createClient"), true);
  assertEquals(result.files.client.includes("listUsers"), true);

  // Check that files were actually written
  assertEquals(result.filesWritten.length, 3);
});

/**
 * Test: Generated Zod schemas are valid
 */
Deno.test("generated zod schemas - should be valid and importable", async () => {
  const zodModule = await import("../examples/user.zod.ts");

  // Check that schemas exist
  assertExists(zodModule.UserSchema);
  assertExists(zodModule.CreateUserRequestSchema);
  assertExists(zodModule.UserListResponseSchema);

  // Check that types are exported
  assertExists(zodModule.schemas);
  assertEquals(typeof zodModule.schemas, "object");
});

/**
 * Test: Generated mock functions work
 */
Deno.test("generated mock functions - should generate valid data", async () => {
  const mockModule = await import("../examples/user.mock.ts");

  // Check that mock functions exist
  assertExists(mockModule.mockListUsers);
  assertExists(mockModule.mockCreateUser);
  assertExists(mockModule.mockGetUser);

  // Generate mock data
  const mockUser = mockModule.mockCreateUser();
  assertExists(mockUser);
  assertExists(mockUser.id);
  assertExists(mockUser.email);
  assertExists(mockUser.name);

  // Validate against schema
  const { UserSchema } = await import("../examples/user.zod.ts");
  const parseResult = UserSchema.safeParse(mockUser);
  assertEquals(parseResult.success, true);
});

/**
 * Test: Generated client can be created
 */
Deno.test("generated client - should be creatable with different modes", async () => {
  const clientModule = await import("../examples/user.client.ts");

  // Check that createClient exists
  assertExists(clientModule.createClient);

  // Create clients in different modes
  const strictClient = clientModule.createClient({ mode: "strict" });
  const normalClient = clientModule.createClient({ mode: "normal" });
  const mockClient = clientModule.createClient({ mode: "mock" });

  assertExists(strictClient.listUsers);
  assertExists(normalClient.createUser);
  assertExists(mockClient.getUser);
});

/**
 * Test: Mock mode returns valid data without network requests
 */
Deno.test("generated client - mock mode should return valid data", async () => {
  const clientModule = await import("../examples/user.client.ts");
  const client = clientModule.createClient({ mode: "mock" });

  // Call mock API methods
  const users = await client.listUsers();
  const newUser = await client.createUser({ name: "Test", email: "test@example.com" });
  const user = await client.getUser({ id: "test-id" });

  // Verify data structure
  assertExists(users);
  assertExists(newUser);
  assertExists(user);

  // Validate against schemas
  const { UserListResponseSchema, UserSchema } = await import("../examples/user.zod.ts");
  assertEquals(UserListResponseSchema.safeParse(users).success, true);
  assertEquals(UserSchema.safeParse(newUser).success, true);
  assertEquals(UserSchema.safeParse(user).success, true);
});
