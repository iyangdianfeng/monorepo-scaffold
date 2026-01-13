/**
 * Generator registry - maps app types to generator factories
 */

import type { NodePlopAPI } from "plop";
import { createWebAppGenerator } from "./web-app.ts";
import { createFeaturePackageGenerator } from "./feature-package.ts";

export type GeneratorFactory = (plop: NodePlopAPI) => any;

/**
 * Registry of available generators
 */
export const generators: Record<string, GeneratorFactory> = {
  web: createWebAppGenerator,
  "feature-package": createFeaturePackageGenerator,
};

/**
 * Get a generator factory by app type
 */
export function getGenerator(type: string): GeneratorFactory {
  const generator = generators[type];
  
  if (!generator) {
    const availableTypes = Object.keys(generators).join(", ");
    throw new Error(
      `Unknown app type: ${type}. Available types: ${availableTypes}`
    );
  }

  return generator;
}

/**
 * Get all available generator types
 */
export function getAvailableTypes(): string[] {
  return Object.keys(generators);
}
