/**
 * Formatter - handles Prettier code formatting
 */

import * as prettier from "prettier";
import fs from "node:fs";
import path from "node:path";

/**
 * Default Prettier configuration
 */
const DEFAULT_PRETTIER_CONFIG: prettier.Options = {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  parser: "typescript",
};

/**
 * Format TypeScript code using Prettier
 * Automatically loads project Prettier config or uses defaults
 * @param code - Code to format
 * @param options - Formatting options
 * @param options.enabled - Whether formatting is enabled (default: true)
 * @param options.configPath - Custom Prettier config path
 * @param options.projectRoot - Project root for config resolution
 * @returns Formatted code, or original code if formatting fails
 * @example
 * const formatted = await formatCode(generatedCode, {
 *   projectRoot: '/path/to/project'
 * });
 */
export async function formatCode(
  code: string,
  options: {
    enabled?: boolean;
    configPath?: string;
    projectRoot?: string;
  } = {}
): Promise<string> {
  // If formatting is disabled, return code as-is
  if (options.enabled === false) {
    return code;
  }

  try {
    let prettierConfig: prettier.Options | null = null;

    // Try to load Prettier config from project
    if (options.projectRoot) {
      prettierConfig = await loadPrettierConfig(
        options.projectRoot,
        options.configPath
      );
    }

    // Merge with defaults
    const finalConfig: prettier.Options = {
      ...DEFAULT_PRETTIER_CONFIG,
      ...prettierConfig,
    };

    // Format the code
    const formatted = await prettier.format(code, finalConfig);
    return formatted;
  } catch (error) {
    // If formatting fails, return original code with a warning comment
    console.warn(
      `Warning: Failed to format code with Prettier: ${error instanceof Error ? error.message : String(error)}`
    );
    return code;
  }
}

/**
 * Load Prettier configuration from project
 * Searches for Prettier config files in project root
 * @param projectRoot - Project root directory
 * @param configPath - Optional custom config path
 * @returns Prettier options or null if not found
 * @internal
 */
async function loadPrettierConfig(
  projectRoot: string,
  configPath?: string
): Promise<prettier.Options | null> {
  try {
    // If a specific config path is provided, try to load it
    if (configPath) {
      const fullPath = path.resolve(projectRoot, configPath);
      if (fs.existsSync(fullPath)) {
        const config = await prettier.resolveConfig(fullPath);
        return config;
      }
    }

    // Otherwise, search for config in project root
    const config = await prettier.resolveConfig(projectRoot);
    return config;
  } catch (error) {
    // If config loading fails, return null to use defaults
    console.warn(
      `Warning: Failed to load Prettier config: ${error instanceof Error ? error.message : String(error)}`
    );
    return null;
  }
}
