/**
 * Main generator orchestration
 * Coordinates the entire code generation pipeline
 */

import { parseOpenAPI, extractSchemas, extractOperations } from "./parser.ts";
import { generateZodFile } from "./generators/zod.ts";
import { generateMockFile } from "./generators/mock.ts";
import { generateClientFile } from "./generators/client.ts";
import { logger } from "./logger.ts";
import { join } from "@std/path";

export interface GenerateOptions {
  rootPath: string;
  moduleName: string;
  openapiFile: string;
}

export interface GenerationResult {
  files: {
    zod: string;
    mock: string;
    client: string;
  };
  filesWritten: string[];
}

/**
 * Main generation pipeline
 */
export async function generateAll(
  options: GenerateOptions,
): Promise<GenerationResult> {
  const { rootPath, moduleName, openapiFile } = options;

  logger.info("Step 1: Parsing OpenAPI file...");
  const api = await parseOpenAPI(openapiFile);
  logger.success("OpenAPI file parsed successfully");

  logger.info("Step 2: Extracting schemas...");
  const schemas = extractSchemas(api);
  logger.success(`Extracted ${Object.keys(schemas).length} schemas`);

  logger.info("Step 3: Extracting operations...");
  const operations = extractOperations(api);
  logger.success(`Extracted ${operations.length} operations`);

  logger.info("Step 4: Generating Zod schemas...");
  const zodCode = generateZodFile(schemas, moduleName);
  logger.success("Zod schemas generated");

  logger.info("Step 5: Generating mock data...");
  const mockCode = generateMockFile({
    moduleName,
    operations,
    schemas,
  });
  logger.success("Mock data generated");

  logger.info("Step 6: Generating API client...");
  const baseUrl = api.servers?.[0]?.url;
  const clientCode = generateClientFile({
    moduleName,
    operations,
    schemas,
    baseUrl,
    rootPath,
  });
  logger.success("API client generated");

  logger.info("Step 7: Formatting code...");
  const zodFormatted = await formatCode(zodCode);
  const mockFormatted = await formatCode(mockCode);
  const clientFormatted = await formatCode(clientCode);
  logger.success("Code formatted");

  logger.info("Step 8: Writing files...");
  const filesWritten: string[] = [];

  // Always overwrite generated files (as per proposal)
  const zodFile = join(rootPath, `${moduleName}.zod.ts`);
  await Deno.writeTextFile(zodFile, zodFormatted);
  filesWritten.push(zodFile);
  logger.debug(`Written: ${zodFile}`);

  const mockFile = join(rootPath, `${moduleName}.mock.ts`);
  await Deno.writeTextFile(mockFile, mockFormatted);
  filesWritten.push(mockFile);
  logger.debug(`Written: ${mockFile}`);

  const clientFile = join(rootPath, `${moduleName}.client.ts`);
  await Deno.writeTextFile(clientFile, clientFormatted);
  filesWritten.push(clientFile);
  logger.debug(`Written: ${clientFile}`);

  // Check for user-maintained files and warn if they don't exist
  await checkUserFiles(rootPath, moduleName);

  logger.success(`Successfully written ${filesWritten.length} files`);

  return {
    files: {
      zod: zodFormatted,
      mock: mockFormatted,
      client: clientFormatted,
    },
    filesWritten,
  };
}

/**
 * Check if user-maintained files exist and provide helpful warnings
 */
async function checkUserFiles(rootPath: string, moduleName: string): Promise<void> {
  const userFiles = [
    { path: join(rootPath, "_base.middleware.ts"), description: "Base middleware" },
    { path: join(rootPath, `${moduleName}.middleware.ts`), description: "Module middleware" },
    { path: join(rootPath, "_env.ts"), description: "Environment variables" },
    { path: join(rootPath, `${moduleName}.openapi.yaml`), description: "OpenAPI definition" },
  ];

  for (const { path, description } of userFiles) {
    try {
      await Deno.stat(path);
      logger.debug(`${description} exists: ${path}`);
    } catch {
      if (path.endsWith(".openapi.yaml")) {
        logger.warn(`Missing required file: ${path} - this is needed for generation!`);
      } else {
        logger.debug(`Optional file not found: ${path} (${description})`);
      }
    }
  }
}

/**
 * Format TypeScript code with Prettier
 */
async function formatCode(code: string): Promise<string> {
  try {
    // Import prettier dynamically
    const prettier = await import("prettier");
    const formatted = await prettier.format(code, {
      parser: "typescript",
      semi: true,
      singleQuote: false,
      tabWidth: 2,
      printWidth: 100,
    });
    return formatted;
  } catch (error) {
    logger.warn("Failed to format code with Prettier, returning unformatted");
    logger.debug(`Prettier error: ${(error as Error).message}`);
    return code; // Return unformatted code if formatting fails
  }
}
