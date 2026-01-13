/**
 * Plop loader utility
 * 
 * This module provides a clean interface to load and use Plop.js in Deno environment.
 * Plop is a CommonJS module, so we need special handling for imports.
 */

import type { NodePlopAPI } from "plop";

/**
 * Load nodePlop from the node-plop package
 * 
 * node-plop is the programmatic API for Plop.js
 */
async function loadNodePlop() {
  try {
    // Import node-plop from node_modules
    // @ts-ignore - dynamic import of CommonJS module
    const nodePlopModule = await import("../../node_modules/.deno/node-plop@0.32.3/node_modules/node-plop/src/index.js");
    return nodePlopModule.default;
  } catch (error) {
    throw new Error(`Failed to load node-plop: ${(error as Error).message}`);
  }
}

/**
 * Create a Plop instance with the given configuration
 * 
 * @param plopfile - The plopfile configuration function
 * @param destBasePath - The base path for file generation
 * @returns Plop instance
 */
export async function createPlopInstance(
  plopfile: (plop: NodePlopAPI) => void,
  destBasePath: string = Deno.cwd()
): Promise<NodePlopAPI> {
  const nodePlop = await loadNodePlop();
  
  // Create plop instance without plopfile path (pass empty string)
  // This prevents node-plop from trying to load an external plopfile
  // @ts-ignore - nodePlop function signature
  const plop = await nodePlop("", { destBasePath, force: false });
  
  // Manually configure with our plopfile function
  plopfile(plop);
  
  return plop;
}
