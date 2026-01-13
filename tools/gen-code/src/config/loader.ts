/**
 * Configuration file loader - supports YAML and JSON
 */
import { parse as parseYAML } from '@std/yaml';
import { parseConfig } from './schema.ts';
import type { Config } from './types.ts';

/**
 * Error thrown when configuration file cannot be loaded
 */
export class ConfigLoadError extends Error {
  override cause?: Error;

  constructor(message: string, cause?: Error) {
    super(message);
    this.name = 'ConfigLoadError';
    this.cause = cause;
  }
}

/**
 * Error thrown when configuration validation fails
 */
export class ConfigValidationError extends Error {
  errors?: string[];

  constructor(message: string, errors?: string[]) {
    super(message);
    this.name = 'ConfigValidationError';
    this.errors = errors;
  }
}

/**
 * Detect file format based on extension
 */
function detectFileFormat(filePath: string): 'yaml' | 'json' {
  if (/\.json$/i.test(filePath)) {
    return 'json';
  }
  if (/\.ya?ml$/i.test(filePath)) {
    return 'yaml';
  }
  // Default to YAML for backward compatibility
  return 'yaml';
}

/**
 * Parse file content based on format
 */
function parseFileContent(content: string, format: 'yaml' | 'json', filePath: string): unknown {
  if (format === 'json') {
    try {
      return JSON.parse(content);
    } catch (error) {
      const jsonError = error as Error;
      throw new ConfigLoadError(
        `Invalid JSON syntax in ${filePath}: ${jsonError.message}`,
        jsonError,
      );
    }
  } else {
    try {
      return parseYAML(content);
    } catch (error) {
      const yamlError = error as Error;
      const message = yamlError.message || 'Unknown YAML parsing error';
      throw new ConfigLoadError(
        `Invalid YAML syntax in ${filePath}: ${message}`,
        yamlError,
      );
    }
  }
}

/**
 * Load and validate configuration from YAML or JSON file
 *
 * @param filePath - Path to configuration file (.yaml, .yml, or .json)
 * @returns Validated configuration object
 * @throws {ConfigLoadError} When file cannot be read or parsed
 * @throws {ConfigValidationError} When validation fails
 */
export async function loadConfig(filePath: string): Promise<Config> {
  // Read file using Deno
  let fileContent: string;
  try {
    fileContent = await Deno.readTextFile(filePath);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new ConfigLoadError(
        `Configuration file not found: ${filePath}`,
        error,
      );
    }
    throw new ConfigLoadError(
      `Failed to read configuration file: ${filePath}`,
      error as Error,
    );
  }

  // Detect format and parse
  const format = detectFileFormat(filePath);
  let parsedData: unknown;
  try {
    parsedData = parseFileContent(fileContent, format, filePath);
  } catch (error) {
    if (error instanceof ConfigLoadError) {
      throw error;
    }
    throw new ConfigLoadError(
      `Failed to parse ${format.toUpperCase()} file: ${filePath}`,
      error as Error,
    );
  }

  // Validate with Zod schema
  try {
    return parseConfig(parsedData);
  } catch (error) {
    // deno-lint-ignore no-explicit-any
    const zodError = error as any;
    // deno-lint-ignore no-explicit-any
    const errors = zodError.errors?.map(
      (err: any) => `${err.path.join('.')}: ${err.message}`,
    );
    throw new ConfigValidationError(
      `Configuration validation failed:\n${errors?.join('\n') || zodError.message}`,
      errors,
    );
  }
}

/**
 * Synchronous version of loadConfig for testing
 */
export function loadConfigSync(filePath: string): Config {
  // Read file using Deno
  let fileContent: string;
  try {
    fileContent = Deno.readTextFileSync(filePath);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new ConfigLoadError(
        `Configuration file not found: ${filePath}`,
        error,
      );
    }
    throw new ConfigLoadError(
      `Failed to read configuration file: ${filePath}`,
      error as Error,
    );
  }

  // Detect format and parse
  const format = detectFileFormat(filePath);
  let parsedData: unknown;
  try {
    parsedData = parseFileContent(fileContent, format, filePath);
  } catch (error) {
    if (error instanceof ConfigLoadError) {
      throw error;
    }
    throw new ConfigLoadError(
      `Failed to parse ${format.toUpperCase()} file: ${filePath}`,
      error as Error,
    );
  }

  // Validate with Zod schema
  try {
    return parseConfig(parsedData);
  } catch (error) {
    const zodError = error as any;
    const errors = zodError.errors?.map(
      (err: any) => `${err.path.join('.')}: ${err.message}`,
    );
    throw new ConfigValidationError(
      `Configuration validation failed:\n${errors?.join('\n') || zodError.message}`,
      errors,
    );
  }
}

/**
 * Check if a file path points to a valid YAML file
 */
export function isYAMLFile(filePath: string): boolean {
  return /\.ya?ml$/i.test(filePath);
}

/**
 * Check if a file path points to a valid JSON file
 */
export function isJSONFile(filePath: string): boolean {
  return /\.json$/i.test(filePath);
}

/**
 * Check if a file path points to a valid configuration file (YAML or JSON)
 */
export function isConfigFile(filePath: string): boolean {
  return isYAMLFile(filePath) || isJSONFile(filePath);
}
