/**
 * File matcher - handles file pattern matching and route path conversion
 */

import type { RouteNodeType, FileMatchResult } from "./types.js";

/**
 * Special route file names
 */
const ROUTE_FILES = {
  root: "root.tsx",
  page: "+page.tsx",
  layout: "+layout.tsx",
  index: "+index.tsx",
} as const;

/**
 * Check if a file name matches a route pattern
 * @param fileName - The file name to check
 * @returns Match result with type if matched
 * @example
 * matchRouteFile('root.tsx') // => { matched: true, type: 'root' }
 * matchRouteFile('+page.tsx') // => { matched: true, type: 'page' }
 * matchRouteFile('other.tsx') // => { matched: false }
 */
export function matchRouteFile(fileName: string): FileMatchResult {
  if (fileName === ROUTE_FILES.root) {
    return { matched: true, type: "root" };
  }
  if (fileName === ROUTE_FILES.page) {
    return { matched: true, type: "page" };
  }
  if (fileName === ROUTE_FILES.layout) {
    return { matched: true, type: "layout" };
  }
  if (fileName === ROUTE_FILES.index) {
    return { matched: true, type: "index" };
  }
  return { matched: false };
}

/**
 * Check if a segment is a route group (wrapped in parentheses)
 * Route groups like (app) or (marketing) don't affect the URL path
 * @param segment - Path segment to check
 * @returns True if segment is a route group
 * @example
 * isRouteGroup('(app)') // => true
 * isRouteGroup('admin') // => false
 */
export function isRouteGroup(segment: string): boolean {
  return segment.startsWith("(") && segment.endsWith(")");
}

/**
 * Extract pathless ID from a route group segment
 * Route groups like (app) or (marketing) are converted to pathless IDs
 * @param segment - Route group segment (e.g., '(app)')
 * @returns Pathless ID (e.g., '_app')
 * @throws Error if segment is not a route group or has invalid name
 * @example
 * extractRouteGroupId('(app)') // => '_app'
 * extractRouteGroupId('(marketing)') // => '_marketing'
 * extractRouteGroupId('(admin-panel)') // => '_admin_panel'
 */
export function extractRouteGroupId(segment: string): string {
  if (!isRouteGroup(segment)) {
    throw new Error(
      `Segment '${segment}' is not a route group. Expected format: (groupName)`
    );
  }

  // Remove parentheses
  const groupName = segment.slice(1, -1);

  // Validate group name
  if (!groupName || groupName.trim() === "") {
    throw new Error(
      `Invalid route group '${segment}': group name cannot be empty`
    );
  }

  // Validate group name is a valid identifier (alphanumeric, underscore, hyphen)
  if (!/^[a-zA-Z0-9_-]+$/.test(groupName)) {
    throw new Error(
      `Invalid route group name '${groupName}' in '${segment}': must contain only letters, numbers, underscores, and hyphens`
    );
  }

  // Convert to pathless ID: replace hyphens with underscores and prefix with underscore
  // (app) -> _app
  // (admin-panel) -> _admin_panel
  const pathlessId = "_" + groupName.replace(/-/g, "_");

  return pathlessId;
}

/**
 * Convert file system path to route path
 * @param fsPath - File system path (e.g., 'admin/user/[id]')
 * @returns Route path (e.g., '/admin/user/$id')
 * @example
 * convertPathToRoute('admin/user/[id]') // => '/admin/user/$id'
 * convertPathToRoute('docs/[[slug]]') // => '/docs/{-$slug}'
 * convertPathToRoute('files/[...path]') // => '/files/*'
 * convertPathToRoute('(app)/dashboard') // => '/dashboard'
 * convertPathToRoute('(marketing)/about') // => '/about'
 */
export function convertPathToRoute(fsPath: string): string {
  // Remove trailing slashes
  const normalized = fsPath.replace(/\/+$/, "");

  // Split into segments
  const segments = normalized.split("/").filter(Boolean);

  // Filter out route groups and convert remaining segments
  const routeSegments = segments
    .filter((segment) => !isRouteGroup(segment)) // Remove route groups
    .map((segment) => convertSegment(segment));

  // Join with / and ensure leading slash
  const routePath = "/" + routeSegments.join("/");

  // Normalize multiple slashes
  return routePath.replace(/\/+/g, "/");
}

/**
 * Convert a single path segment to route format
 * @param segment - Path segment to convert
 * @returns Converted route segment
 * @throws Error if segment has invalid bracket syntax
 * @internal
 */
function convertSegment(segment: string): string {
  // Route groups should have been filtered out before this point
  if (isRouteGroup(segment)) {
    throw new Error(
      `Route group '${segment}' should be filtered before conversion`
    );
  }

  // Check for invalid bracket patterns
  const openBrackets = (segment.match(/\[/g) || []).length;
  const closeBrackets = (segment.match(/\]/g) || []).length;
  
  if (openBrackets !== closeBrackets) {
    throw new Error(
      `Invalid bracket syntax in segment '${segment}': mismatched brackets`
    );
  }

  // Rest parameter: [...param] -> *
  if (segment.startsWith("[...") && segment.endsWith("]")) {
    const paramName = segment.slice(4, -1);
    // Rest parameter can be empty (just [...])
    if (paramName && paramName.trim()) {
      validateParamName(paramName, segment);
    }
    return "*";
  }

  // Optional parameter: [[param]] -> {-$param}
  if (segment.startsWith("[[") && segment.endsWith("]]")) {
    const paramName = segment.slice(2, -2);
    validateParamName(paramName, segment);
    return `{-$${paramName}}`;
  }

  // Required parameter: [param] -> $param
  if (segment.startsWith("[") && segment.endsWith("]")) {
    const paramName = segment.slice(1, -1);
    validateParamName(paramName, segment);
    return `$${paramName}`;
  }

  // Check for invalid bracket usage in static segments
  if (segment.includes("[") || segment.includes("]")) {
    throw new Error(
      `Invalid segment '${segment}': brackets can only be used for dynamic parameters`
    );
  }

  // Static segment - return as is
  return segment;
}

/**
 * Validate parameter name
 * @param paramName - Parameter name to validate
 * @param originalSegment - Original segment for error messages
 * @throws Error if parameter name is empty or not a valid identifier
 * @internal
 */
function validateParamName(paramName: string, originalSegment: string): void {
  if (!paramName || paramName.trim() === "") {
    throw new Error(
      `Invalid parameter name in segment '${originalSegment}': parameter name cannot be empty`
    );
  }

  // Check for valid JavaScript identifier (alphanumeric + underscore, no leading digit)
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(paramName)) {
    throw new Error(
      `Invalid parameter name '${paramName}' in segment '${originalSegment}': must be a valid JavaScript identifier`
    );
  }
}

/**
 * Extract route type from file path
 * @param filePath - Relative file path (e.g., 'admin/user/[id]/+page.tsx')
 * @returns Route type and route path
 */
export function parseRoutePath(
  filePath: string
): { type: RouteNodeType; routePath: string } | null {
  const parts = filePath.split("/");
  const fileName = parts[parts.length - 1];
  
  if (!fileName) {
    return null;
  }

  const matchResult = matchRouteFile(fileName);
  if (!matchResult.matched || !matchResult.type) {
    return null;
  }

  // For root, path is always '/'
  if (matchResult.type === "root") {
    return { type: "root", routePath: "/" };
  }

  // For other types, convert directory path to route path
  const dirPath = parts.slice(0, -1).join("/");
  const routePath = convertPathToRoute(dirPath);

  return { type: matchResult.type, routePath };
}
