/**
 * Base generator utilities for file operations and validation
 */

import { exists } from "@std/fs";
import type { AppConfig } from "../config/types.ts";

/**
 * Check if the output directory already exists
 */
export async function checkOutputDirExists(outputDir: string): Promise<boolean> {
  return await exists(outputDir, {
    isDirectory: true,
  });
}

/**
 * Validate app configuration before generation
 */
export function validateAppConfig(config: AppConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Validate package name format
  if (!config.config.package.name.startsWith("@")) {
    errors.push(`Package name must start with @ (scope): ${config.config.package.name}`);
  }

  // Validate output directory format based on type
  if (config.type === "web") {
    if (!config.outputDir.startsWith("apps/")) {
      errors.push(`Output directory for web apps should start with 'apps/': ${config.outputDir}`);
    }
  } else if (config.type === "feature-package") {
    if (!config.outputDir.startsWith("packages/")) {
      errors.push(`Output directory for feature packages should start with 'packages/': ${config.outputDir}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Log generation start message
 */
export function logGenerationStart(appName: string, type: string): void {
  console.log(`\n🚀 Generating ${type} application: ${appName}`);
}

/**
 * Log generation complete message
 */
export function logGenerationComplete(appName: string, outputDir: string): void {
  console.log(`✅ Successfully generated application: ${appName}`);
  console.log(`📁 Output directory: ${outputDir}`);
}

/**
 * Log generation error message
 */
export function logGenerationError(appName: string, error: Error): void {
  console.error(`❌ Failed to generate application: ${appName}`);
  console.error(`Error: ${error.message}`);
}
