#!/usr/bin/env -S deno run --allow-read --allow-write --allow-env

/**
 * gen-openapi CLI
 * Generates TypeScript client, Zod schemas, and mock data from OpenAPI definitions
 */

import { Command } from "commander";
import { logger } from "./logger.ts";
import { existsSync } from "@std/fs";
import { join, resolve } from "@std/path";

const VERSION = "0.1.0";

interface CliOptions {
  verbose?: boolean;
}

/**
 * Validate that the root path exists and contains the OpenAPI file
 */
async function validateInputs(
  rootPath: string,
  moduleName: string,
): Promise<{ rootPath: string; openapiFile: string }> {
  const resolvedRoot = resolve(rootPath);

  // Check if root path exists
  if (!existsSync(resolvedRoot, { isDirectory: true })) {
    throw new Error(`Root path does not exist: ${resolvedRoot}`);
  }

  // Check if OpenAPI file exists
  const openapiFile = join(resolvedRoot, `${moduleName}.openapi.yaml`);
  if (!existsSync(openapiFile, { isFile: true })) {
    throw new Error(
      `OpenAPI file not found: ${openapiFile}\nExpected file: ${moduleName}.openapi.yaml`,
    );
  }

  logger.debug(`Validated root path: ${resolvedRoot}`);
  logger.debug(`Found OpenAPI file: ${openapiFile}`);

  return {
    rootPath: resolvedRoot,
    openapiFile,
  };
}

/**
 * Main generation function
 */
async function generate(
  rootPath: string,
  moduleName: string,
  options: CliOptions,
): Promise<void> {
  try {
    if (options.verbose) {
      logger.setVerbose(true);
    }

    logger.info(`Starting OpenAPI client generation...`);
    logger.info(`Root path: ${rootPath}`);
    logger.info(`Module name: ${moduleName}`);

    // Validate inputs
    const { rootPath: validatedRoot, openapiFile } = await validateInputs(
      rootPath,
      moduleName,
    );

    logger.success(`Validation complete`);

    // Import and run the main generator
    const { generateAll } = await import("./main.ts");

    const result = await generateAll({
      rootPath: validatedRoot,
      moduleName,
      openapiFile,
    });

    logger.success(`Generation complete!`);
    logger.info(`Generated files:`);
    for (const file of result.filesWritten) {
      logger.info(`  ✓ ${file}`);
    }
  } catch (error) {
    logger.error(`Generation failed`, error as Error);
    Deno.exit(1);
  }
}

/**
 * CLI Entry Point
 */
async function main() {
  const program = new Command();

  program
    .name("gen-openapi")
    .description("Generate TypeScript client, Zod schemas, and mocks from OpenAPI definitions")
    .version(VERSION)
    .argument("<root-path>", "Target directory for generated files")
    .argument("<module-name>", "Module name (prefix for generated files)")
    .option("-v, --verbose", "Enable verbose logging", false)
    .action(async (rootPath: string, moduleName: string, options: CliOptions) => {
      await generate(rootPath, moduleName, options);
    });

  // Note: Deno.args doesn't include process name like Node.js does
  await program.parseAsync(['node', 'gen-openapi', ...Deno.args]);
}

// Run CLI if this is the main module
if (import.meta.main) {
  main();
}

export { generate, validateInputs };
