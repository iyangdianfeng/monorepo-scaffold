/**
 * Plop configuration file
 * 
 * This file sets up Plop.js with custom generators for different app types.
 */

import type { NodePlopAPI } from "plop";
import { getGenerator, getAvailableTypes } from "./generators/index.ts";
import { registerHelpers } from "./utils/helpers.ts";

/**
 * Plop configuration function
 */
export default function (plop: NodePlopAPI) {
  // Register custom Handlebars helpers globally
  registerHelpers();

  // Register all available generators
  const availableTypes = getAvailableTypes();
  
  for (const type of availableTypes) {
    const generatorFactory = getGenerator(type);
    generatorFactory(plop);
  }

  // Set default configuration
  plop.setWelcomeMessage("Welcome to @tools/gen-code!");
}
