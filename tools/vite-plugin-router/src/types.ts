/**
 * Type definitions for vite-plugin-router
 */

/**
 * Route node type - represents different types of route files
 */
export type RouteNodeType = "root" | "page" | "layout" | "index" | "virtual";

/**
 * Route node - represents a single route in the file system
 */
export interface RouteNode {
  /** Type of route (root, page, layout, index, or virtual) */
  type: RouteNodeType;
  /** URL path for the route (e.g., '/admin/user/:id') */
  path: string;
  /** File path relative to routes directory (e.g., 'admin/user/[id]/+page.tsx') */
  /** For virtual nodes, this will be empty string */
  filePath: string;
  /** Child routes */
  children: RouteNode[];
  /** Depth level in the route tree (0 for root) */
  depth: number;
  /** Whether this node is a route group (doesn't affect URL path) */
  isRouteGroup: boolean;
  /** Pathless ID for route groups (e.g., '(app)' -> '_app') */
  /** Only set for layout nodes within route groups */
  pathlessId?: string;
}

/**
 * Plugin options for vite-plugin-router
 */
export interface PluginOptions {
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
 * Resolved plugin options with defaults applied
 */
export interface ResolvedPluginOptions {
  routesDir: string;
  outputFile: string;
  root: string;
  prettier: {
    enabled: boolean;
    configPath?: string;
  };
  debug: boolean;
}

/**
 * File pattern matching result
 */
export interface FileMatchResult {
  /** Whether the file matches a route pattern */
  matched: boolean;
  /** Type of route if matched */
  type?: RouteNodeType;
  /** Parsed route path if matched */
  routePath?: string;
}

/**
 * Scanner result
 */
export interface ScanResult {
  /** Root route node */
  root: RouteNode | null;
  /** All route nodes (flat array) */
  nodes: RouteNode[];
  /** Errors encountered during scanning */
  errors: string[];
  /** Warnings encountered during scanning */
  warnings: string[];
}
