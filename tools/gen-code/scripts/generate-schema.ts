/**
 * Generate JSON Schema from Zod schema
 * 
 * This script generates a JSON Schema file from the Zod configuration schema
 * for use with editors and validators.
 */

import { zodToJsonSchema } from "npm:zod-to-json-schema@3.25.1";
import { ConfigSchema } from "../src/config/schema.ts";

const jsonSchema = zodToJsonSchema(ConfigSchema, {
  name: "GenAppConfig",
  $refStrategy: "none",
  errorMessages: true,
  markdownDescription: true,
});

// Add additional metadata
const schema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://github.com/your-org/gen-code/config.schema.json",
  title: "Gen-App Configuration",
  description: "Configuration schema for @tools/gen-code - Frontend application generator",
  ...jsonSchema,
};

// Write to file
const schemaJson = JSON.stringify(schema, null, 2);
await Deno.writeTextFile("schema/config.schema.json", schemaJson);

console.log("✅ Generated schema/config.schema.json");
console.log(`📊 Schema size: ${schemaJson.length} bytes`);
