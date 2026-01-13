/**
 * Vite Plugin Router
 * Automatically generates TanStack Router configuration from file system
 */

import type { Plugin, ResolvedConfig } from "vite";
import fs from "node:fs";
import path from "node:path";
import { watch } from "chokidar";
import type { PluginOptions, ResolvedPluginOptions } from "./types.js";
import { scanRoutes } from "./scanner.js";
import { buildRouteTree } from "./route-tree.js";
import { generateRoutesCode } from "./code-generator.js";
import { formatCode } from "./formatter.js";

/**
 * Vite plugin for automatic route generation
 * Scans file system and generates TanStack Router configuration
 * @param options - Plugin configuration options
 * @param options.routesDir - Routes directory path (default: 'src/routes')
 * @param options.outputFile - Output file path (default: 'routes.ts')
 * @param options.prettier - Prettier formatting options
 * @param options.debug - Enable debug logging
 * @returns Vite plugin instance
 * @example
 * // vite.config.ts
 * import { vitePluginRouter } from '@tools/vite-plugin-router';
 * 
 * export default {
 *   plugins: [
 *     vitePluginRouter({
 *       routesDir: 'src/routes',
 *       outputFile: 'routes.ts',
 *       prettier: { enabled: true }
 *     })
 *   ]
 * }
 */
export function vitePluginRouter(options: PluginOptions = {}): Plugin {
  let config: ResolvedConfig;
  let resolvedOptions: ResolvedPluginOptions;
  let watcher: ReturnType<typeof watch> | null = null;

  return {
    name: "vite-plugin-router",
    enforce: "pre", // Run before @tanstack/router-plugin

    configResolved(resolvedConfig) {
      config = resolvedConfig;

      // Resolve options with defaults
      resolvedOptions = {
        routesDir: path.resolve(
          config.root,
          options.routesDir || "src/routes"
        ),
        outputFile: path.resolve(config.root, options.outputFile || "routes.ts"),
        root: config.root,
        prettier: {
          enabled: options.prettier?.enabled !== false,
          configPath: options.prettier?.configPath,
        },
        debug: options.debug || false,
      };

      if (resolvedOptions.debug) {
        console.log("[vite-plugin-router] Resolved options:", resolvedOptions);
      }
    },

    async buildStart() {
      // Generate routes on build start
      await generateRoutes(resolvedOptions);

      // Setup file watcher in dev mode
      if (config.command === "serve") {
        setupWatcher(resolvedOptions);
      }
    },

    async buildEnd() {
      // Cleanup watcher
      if (watcher) {
        await watcher.close();
        watcher = null;
      }
    },
  };

  /**
   * Setup file watcher for hot reload
   */
  function setupWatcher(opts: ResolvedPluginOptions): void {
    if (watcher) return;

    if (opts.debug) {
      console.log("[vite-plugin-router] Setting up file watcher...");
    }

    watcher = watch(opts.routesDir, {
      ignored: /(^|[\/\\])\../, // Ignore hidden files
      persistent: true,
      ignoreInitial: true,
    });

    watcher.on("add", async (filePath) => {
      if (opts.debug) {
        console.log(`[vite-plugin-router] File added: ${filePath}`);
      }
      await generateRoutes(opts);
    });

    watcher.on("unlink", async (filePath) => {
      if (opts.debug) {
        console.log(`[vite-plugin-router] File removed: ${filePath}`);
      }
      await generateRoutes(opts);
    });

    watcher.on("change", async (filePath) => {
      if (opts.debug) {
        console.log(`[vite-plugin-router] File changed: ${filePath}`);
      }
      // We don't need to regenerate on file content changes
      // Only structural changes (add/remove) matter
    });

    if (opts.debug) {
      console.log(`[vite-plugin-router] Watching: ${opts.routesDir}`);
    }
  }
}

/**
 * Generate routes configuration file
 */
async function generateRoutes(opts: ResolvedPluginOptions): Promise<void> {
  try {
    // Scan routes directory
    const scanResult = await scanRoutes(opts.routesDir);

    // Log errors
    if (scanResult.errors.length > 0) {
      console.error("[vite-plugin-router] Errors:");
      scanResult.errors.forEach((error) => {
        console.error(`  ❌ ${error}`);
      });
      return;
    }

    // Log warnings
    if (scanResult.warnings.length > 0) {
      console.warn("[vite-plugin-router] Warnings:");
      scanResult.warnings.forEach((warning) => {
        console.warn(`  ⚠️  ${warning}`);
      });
    }

    // Check if root exists
    if (!scanResult.root) {
      console.error(
        `[vite-plugin-router] No root route found. Please create a 'root.tsx' file.`
      );
      return;
    }

    // Build route tree
    const tree = buildRouteTree(scanResult.nodes);
    if (!tree) {
      console.error("[vite-plugin-router] Failed to build route tree");
      return;
    }

    // Generate code
    let code = generateRoutesCode(tree);

    // Format code with Prettier
    code = await formatCode(code, {
      enabled: opts.prettier.enabled,
      configPath: opts.prettier.configPath,
      projectRoot: opts.root,
    });

    // Write to file
    try {
      fs.writeFileSync(opts.outputFile, code, "utf-8");
    } catch (error) {
      if (error instanceof Error && 'code' in error) {
        const nodeError = error as NodeJS.ErrnoException;
        if (nodeError.code === 'EACCES' || nodeError.code === 'EPERM') {
          console.error(
            `[vite-plugin-router] Permission denied: Cannot write to '${opts.outputFile}'. Please check file permissions.`
          );
          return;
        }
        if (nodeError.code === 'ENOENT') {
          console.error(
            `[vite-plugin-router] Directory not found: Cannot write to '${opts.outputFile}'. Please ensure the directory exists.`
          );
          return;
        }
      }
      throw error;
    }

    console.log(
      `[vite-plugin-router] ✅ Generated routes.ts with ${scanResult.nodes.length} route(s)`
    );

    if (opts.debug) {
      console.log(`[vite-plugin-router] Output file: ${opts.outputFile}`);
    }
  } catch (error) {
    console.error(
      `[vite-plugin-router] Failed to generate routes: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

export default vitePluginRouter;
