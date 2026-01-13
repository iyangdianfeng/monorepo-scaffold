/**
 * Scanner - recursively scans the file system for route files
 */

import fs from "node:fs";
import path from "node:path";
import type { RouteNode, ScanResult } from "./types.js";
import { parseRoutePath, isRouteGroup, extractRouteGroupId } from "./file-matcher.js";

/**
 * Scan the routes directory and build a flat list of route nodes
 * @param routesDir - Absolute path to the routes directory
 * @returns Scan result with root node, flat list of nodes, errors, and warnings
 * @example
 * const result = await scanRoutes('/path/to/src/routes');
 * if (result.errors.length > 0) {
 *   console.error('Scan errors:', result.errors);
 * }
 */
export async function scanRoutes(routesDir: string): Promise<ScanResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const nodes: RouteNode[] = [];
  let root: RouteNode | null = null;

  // Check if routes directory exists
  if (!fs.existsSync(routesDir)) {
    errors.push(
      `Routes directory not found: ${routesDir}. Please create it first.`
    );
    return { root, nodes, errors, warnings };
  }

  // Scan directory recursively
  try {
    await scanDirectory(routesDir, "", nodes, 0);
  } catch (error) {
    errors.push(
      `Failed to scan routes directory: ${error instanceof Error ? error.message : String(error)}`
    );
    return { root, nodes, errors, warnings };
  }

  // Find root route
  root = nodes.find((node) => node.type === "root") || null;
  if (!root) {
    errors.push(
      `No root route found. Please create a 'root.tsx' file in ${routesDir}.`
    );
  }

  // Validate routes
  validateRoutes(nodes, warnings);

  return { root, nodes, errors, warnings };
}

/**
 * Recursively scan a directory for route files
 * @param baseDir - Base directory (routes directory root)
 * @param relativePath - Relative path from base directory
 * @param nodes - Array to collect route nodes
 * @param depth - Current depth level (for tracking nesting)
 * @throws Error if directory cannot be read
 * @internal
 */
async function scanDirectory(
  baseDir: string,
  relativePath: string,
  nodes: RouteNode[],
  depth: number
): Promise<void> {
  const fullPath = path.join(baseDir, relativePath);

  let entries;
  try {
    entries = fs.readdirSync(fullPath, { withFileTypes: true });
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      const nodeError = error as NodeJS.ErrnoException;
      if (nodeError.code === 'EACCES' || nodeError.code === 'EPERM') {
        throw new Error(
          `Permission denied: Cannot read directory '${fullPath}'. Please check file permissions.`
        );
      }
    }
    throw error;
  }

  for (const entry of entries) {
    // Skip hidden files and node_modules
    if (entry.name.startsWith(".") || entry.name === "node_modules") {
      continue;
    }

    const entryRelativePath = relativePath
      ? path.join(relativePath, entry.name)
      : entry.name;

    if (entry.isDirectory()) {
      // Recursively scan subdirectory
      await scanDirectory(baseDir, entryRelativePath, nodes, depth + 1);
    } else if (entry.isFile()) {
      // Check if it's a route file
      try {
        const parsed = parseRoutePath(entryRelativePath);
        if (parsed) {
          // Check if this file is within a route group
          const segments = entryRelativePath.split(path.sep);
          const routeGroupSegment = segments.find(seg => isRouteGroup(seg));
          
          const node: RouteNode = {
            type: parsed.type,
            path: parsed.routePath,
            filePath: entryRelativePath,
            children: [],
            depth,
            isRouteGroup: !!routeGroupSegment,
          };

          // If this is a layout within a route group, set pathlessId
          if (routeGroupSegment && parsed.type === "layout") {
            // Find the direct parent directory to check if it's the route group itself
            const parentDir = segments[segments.length - 2];
            
            // Only set pathlessId if the layout is directly inside the route group
            if (parentDir && isRouteGroup(parentDir)) {
              node.pathlessId = extractRouteGroupId(parentDir);
            }
          }

          nodes.push(node);
        }
      } catch (error) {
        // Re-throw validation errors with file context
        if (error instanceof Error) {
          throw new Error(`Invalid route file '${entryRelativePath}': ${error.message}`);
        }
        throw error;
      }
    }
  }
}

/**
 * Validate route nodes and add warnings
 * Checks for:
 * - Conflicting routes in the same directory (+page.tsx and +index.tsx)
 * - Duplicate route paths
 * - Route group naming issues
 * @param nodes - Array of route nodes to validate
 * @param warnings - Array to collect validation warnings
 * @internal
 */
function validateRoutes(nodes: RouteNode[], warnings: string[]): void {
  // Check for conflicting routes in the same directory
  const pathGroups = new Map<string, RouteNode[]>();

  for (const node of nodes) {
    if (node.type === "root") continue; // Root is special

    // Get directory path
    const dirPath = path.dirname(node.filePath);
    const key = dirPath;

    if (!pathGroups.has(key)) {
      pathGroups.set(key, []);
    }
    pathGroups.get(key)!.push(node);
  }

  // Check each directory for conflicts
  for (const [dirPath, groupNodes] of pathGroups) {
    const hasPage = groupNodes.some((n) => n.type === "page");
    const hasIndex = groupNodes.some((n) => n.type === "index");

    if (hasPage && hasIndex) {
      warnings.push(
        `Directory '${dirPath}' contains both +page.tsx and +index.tsx. ` +
          `This may cause routing conflicts. Consider using only one.`
      );
    }
  }

  // Check for duplicate route paths
  const pathCounts = new Map<string, number>();
  for (const node of nodes) {
    if (node.type === "root") continue;
    const count = pathCounts.get(node.path) || 0;
    pathCounts.set(node.path, count + 1);
  }

  for (const [routePath, count] of pathCounts) {
    if (count > 1) {
      warnings.push(
        `Multiple routes map to the same path '${routePath}'. This will cause conflicts.`
      );
    }
  }

  // Validate route groups
  validateRouteGroups(nodes, warnings);
}

/**
 * Validate route group usage
 * Ensures route group names are unique within the same directory level
 * @param nodes - Array of route nodes to validate
 * @param warnings - Array to collect validation warnings
 * @internal
 */
function validateRouteGroups(nodes: RouteNode[], warnings: string[]): void {
  // Track route groups at each level to detect duplicates
  const routeGroupsByLevel = new Map<string, Set<string>>();

  for (const node of nodes) {
    if (!node.pathlessId) continue;

    const dirPath = path.dirname(node.filePath);
    const parentDir = path.dirname(dirPath);
    
    if (!routeGroupsByLevel.has(parentDir)) {
      routeGroupsByLevel.set(parentDir, new Set());
    }

    const groupsAtLevel = routeGroupsByLevel.get(parentDir)!;
    if (groupsAtLevel.has(node.pathlessId)) {
      warnings.push(
        `Duplicate route group '${node.pathlessId}' found at level '${parentDir}'. ` +
          `Route group names must be unique within the same directory level.`
      );
    }
    groupsAtLevel.add(node.pathlessId);
  }
}
