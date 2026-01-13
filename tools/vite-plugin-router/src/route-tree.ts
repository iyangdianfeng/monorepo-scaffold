/**
 * Route tree builder - converts flat list of route nodes into hierarchical tree
 * with support for virtual intermediate nodes
 */

import type { RouteNode } from "./types.js";
import { convertPathToRoute } from "./file-matcher.js";

/**
 * Build a hierarchical route tree from flat list of nodes
 * Creates virtual intermediate nodes for multi-level nesting
 * @param nodes - Flat array of route nodes from scanner
 * @returns Root node with hierarchical children, or null if no root found
 * @example
 * const tree = buildRouteTree(scanResult.nodes);
 * if (tree) {
 *   console.log('Root children:', tree.children);
 * }
 */
export function buildRouteTree(nodes: RouteNode[]): RouteNode | null {
  // Find root node
  const root = nodes.find((node) => node.type === "root");
  if (!root) {
    return null;
  }

  // Create a copy of root to avoid mutating original
  const tree: RouteNode = { ...root, children: [] };

  // Get all non-root nodes
  const otherNodes = nodes.filter((node) => node.type !== "root");

  // Build tree by creating a hierarchical structure with virtual nodes
  // Pass empty string as parent path for root level
  tree.children = buildChildren("", "", otherNodes);

  return tree;
}

/**
 * Build children for a given parent directory
 * @param parentDir - The directory path to build children under
 * @param parentPath - The route path of the parent (for calculating relative paths)
 * @param allNodes - All available route nodes
 */
function buildChildren(parentDir: string, parentPath: string, allNodes: RouteNode[]): RouteNode[] {
  const children: RouteNode[] = [];
  
  // Group nodes by their immediate child segment under parentDir
  const segmentGroups = new Map<string, RouteNode[]>();
  
  for (const node of allNodes) {
    const nodeDir = getDirectory(node.filePath);
    
    // Determine if this node belongs under parentDir
    let childSegment: string | null = null;
    
    if (parentDir === "") {
      // At root level
      const parts = node.filePath.split("/");
      if (parts.length === 1) {
        // Direct child like "+index.tsx"
        childSegment = "";
      } else if (parts[0]) {
        // Has directory like "admin/+layout.tsx" -> "admin"
        childSegment = parts[0];
      }
    } else {
      // Under a directory
      if (nodeDir === parentDir) {
        // Direct child in same directory
        childSegment = "";
      } else if (nodeDir.startsWith(parentDir + "/")) {
        // Descendant - extract immediate child segment
        const relative = nodeDir.slice(parentDir.length + 1);
        const firstSlash = relative.indexOf("/");
        childSegment = firstSlash === -1 ? relative : relative.substring(0, firstSlash);
      }
    }
    
    if (childSegment !== null) {
      if (!segmentGroups.has(childSegment)) {
        segmentGroups.set(childSegment, []);
      }
      segmentGroups.get(childSegment)!.push(node);
    }
  }
  
  // Process each segment group
  for (const [segment, nodes] of Array.from(segmentGroups.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
    if (segment === "") {
      // Direct children - add them directly
      for (const node of nodes) {
        const nodeCopy = { ...node, children: [] as RouteNode[] };
        
        // Find descendants of this node
        const nodeDir = getDirectory(node.filePath);
        const descendants = allNodes.filter(n => {
          const nDir = getDirectory(n.filePath);
          return n !== node && nDir.startsWith(nodeDir + "/");
        });
        
        // Calculate the full route path for this node
        const nodeRoutePath = convertPathToRoute(nodeDir);
        
        // Recursively build children for layout nodes
        if (node.type === "layout" && descendants.length > 0) {
          nodeCopy.children = buildChildren(nodeDir, nodeRoutePath, descendants);
        }
        
        children.push(nodeCopy);
      }
    } else {
      // Has a segment - check for layout or page at this level
      const segmentPath = parentDir ? `${parentDir}/${segment}` : segment;
      const segmentRoutePath = convertPathToRoute(segmentPath);
      const layoutFile = `${segmentPath}/+layout.tsx`;
      const pageFile = `${segmentPath}/+page.tsx`;
      
      const layoutNode = nodes.find(n => n.filePath === layoutFile);
      const pageNode = nodes.find(n => n.filePath === pageFile);
      const otherNodes = nodes.filter(n => n.filePath !== layoutFile && n.filePath !== pageFile);
      
      if (layoutNode) {
        // Has layout - use it as container
        const layoutCopy = { ...layoutNode, children: [] as RouteNode[] };
        const descendants = allNodes.filter(n => {
          const nDir = getDirectory(n.filePath);
          return n !== layoutNode && nDir.startsWith(segmentPath + "/");
        });
        layoutCopy.children = buildChildren(segmentPath, segmentRoutePath, descendants);
        children.push(layoutCopy);
      } else if (pageNode && otherNodes.length === 0) {
        // Only a page, no descendants - calculate relative path
        const pageCopy = { ...pageNode, children: [] as RouteNode[] };
        // Calculate relative path from parent
        const relativePath = calculateRelativePath(parentPath, pageNode.path);
        pageCopy.path = relativePath;
        children.push(pageCopy);
      } else {
        // No layout - need virtual node with relative path
        const relativePath = calculateRelativePath(parentPath, segmentRoutePath);
        const virtualNode: RouteNode = {
          type: "virtual",
          path: relativePath,
          filePath: "",
          children: [] as RouteNode[],
          depth: parentDir === "" ? 1 : parentDir.split("/").length + 1,
          isRouteGroup: false,
        };
        
        // Build children for virtual node
        virtualNode.children = buildChildren(segmentPath, segmentRoutePath, nodes);
        children.push(virtualNode);
      }
    }
  }
  
  return children;
}

/**
 * Calculate relative path from parent to child
 * Handles both absolute paths and nested paths
 * @param parentPath - Parent route path (e.g., '/admin')
 * @returns Relative path (e.g., '/dashboard')
 * @example
 * calculateRelativePath('/admin', '/admin/dashboard') // => '/dashboard'
 * calculateRelativePath('', '/about') // => '/about'
 * @internal
 */
function calculateRelativePath(parentPath: string, childPath: string): string {
  // If no parent path, return child path as-is
  if (!parentPath || parentPath === "") {
    return childPath;
  }
  
  // If child doesn't start with parent, return child as-is
  if (!childPath.startsWith(parentPath)) {
    return childPath;
  }
  
  // Extract relative part
  const relative = childPath.slice(parentPath.length);
  
  // Ensure it starts with /
  return relative.startsWith("/") ? relative : "/" + relative;
}

/**
 * Get directory path from file path
 * @param filePath - File path (e.g., 'admin/user/+page.tsx')
 * @returns Directory path (e.g., 'admin/user')
 * @internal
 */
function getDirectory(filePath: string): string {
  const parts = filePath.split("/");
  return parts.slice(0, -1).join("/");
}
