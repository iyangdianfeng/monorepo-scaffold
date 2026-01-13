import { Plugin } from 'vite';

/**
 * Plugin options for vite-plugin-router
 */
interface PluginOptions {
    /**
     * Directory containing route files
     * @default 'src/routes'
     */
    routesDir?: string;
    /**
     * Output file for generated routes configuration
     * @default 'routes.ts'
     */
    outputFile?: string;
    /**
     * Project root directory
     * @default process.cwd()
     */
    root?: string;
    /**
     * Prettier formatting options
     */
    prettier?: {
        /**
         * Enable/disable Prettier formatting
         * @default true
         */
        enabled?: boolean;
        /**
         * Path to Prettier configuration file
         * If not specified, will search for config in project root
         */
        configPath?: string;
    };
    /**
     * Enable debug logging
     * @default false
     */
    debug?: boolean;
}

/**
 * Vite Plugin Router
 * Automatically generates TanStack Router configuration from file system
 */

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
declare function vitePluginRouter(options?: PluginOptions): Plugin;

export { vitePluginRouter as default, vitePluginRouter };
