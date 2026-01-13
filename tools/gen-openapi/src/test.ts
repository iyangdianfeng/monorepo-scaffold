/**
 * Simple test script to validate parser and zod generator
 */

import { parseOpenAPI, extractSchemas } from "./parser.ts";
import { generateZodFile } from "./generators/zod.ts";
import { logger } from "./logger.ts";
import { join } from "@std/path";

async function main() {
  logger.setVerbose(true);
  
  const exampleFile = join(
    Deno.cwd(),
    "examples",
    "user.openapi.yaml"
  );

  logger.info("Testing OpenAPI Parser and Zod Generator");
  logger.info(`Input file: ${exampleFile}`);

  try {
    // Parse OpenAPI file
    const api = await parseOpenAPI(exampleFile);
    logger.success("Successfully parsed OpenAPI file");

    // Extract schemas
    const schemas = extractSchemas(api);
    logger.success(`Extracted ${Object.keys(schemas).length} schemas`);

    // Generate Zod file
    const zodCode = generateZodFile(schemas, "user");
    logger.success("Successfully generated Zod code");

    // Print preview
    console.log("\n" + "=".repeat(80));
    console.log("Generated Zod Code Preview:");
    console.log("=".repeat(80));
    console.log(zodCode);
    console.log("=".repeat(80));

  } catch (error) {
    logger.error("Test failed", error as Error);
    Deno.exit(1);
  }
}

main();
