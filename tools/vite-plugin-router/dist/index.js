// src/index.ts
import fs3 from "fs";
import path3 from "path";
import { watch } from "chokidar";

// src/scanner.ts
import fs from "fs";
import path from "path";

// src/file-matcher.ts
var ROUTE_FILES = {
  root: "root.tsx",
  page: "+page.tsx",
  layout: "+layout.tsx",
  index: "+index.tsx"
};
function matchRouteFile(fileName) {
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
function isRouteGroup(segment) {
  return segment.startsWith("(") && segment.endsWith(")");
}
function extractRouteGroupId(segment) {
  if (!isRouteGroup(segment)) {
    throw new Error(
      `Segment '${segment}' is not a route group. Expected format: (groupName)`
    );
  }
  const groupName = segment.slice(1, -1);
  if (!groupName || groupName.trim() === "") {
    throw new Error(
      `Invalid route group '${segment}': group name cannot be empty`
    );
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(groupName)) {
    throw new Error(
      `Invalid route group name '${groupName}' in '${segment}': must contain only letters, numbers, underscores, and hyphens`
    );
  }
  const pathlessId = "_" + groupName.replace(/-/g, "_");
  return pathlessId;
}
function convertPathToRoute(fsPath) {
  const normalized = fsPath.replace(/\/+$/, "");
  const segments = normalized.split("/").filter(Boolean);
  const routeSegments = segments.filter((segment) => !isRouteGroup(segment)).map((segment) => convertSegment(segment));
  const routePath = "/" + routeSegments.join("/");
  return routePath.replace(/\/+/g, "/");
}
function convertSegment(segment) {
  if (isRouteGroup(segment)) {
    throw new Error(
      `Route group '${segment}' should be filtered before conversion`
    );
  }
  const openBrackets = (segment.match(/\[/g) || []).length;
  const closeBrackets = (segment.match(/\]/g) || []).length;
  if (openBrackets !== closeBrackets) {
    throw new Error(
      `Invalid bracket syntax in segment '${segment}': mismatched brackets`
    );
  }
  if (segment.startsWith("[...") && segment.endsWith("]")) {
    const paramName = segment.slice(4, -1);
    if (paramName && paramName.trim()) {
      validateParamName(paramName, segment);
    }
    return "*";
  }
  if (segment.startsWith("[[") && segment.endsWith("]]")) {
    const paramName = segment.slice(2, -2);
    validateParamName(paramName, segment);
    return `{-$${paramName}}`;
  }
  if (segment.startsWith("[") && segment.endsWith("]")) {
    const paramName = segment.slice(1, -1);
    validateParamName(paramName, segment);
    return `$${paramName}`;
  }
  if (segment.includes("[") || segment.includes("]")) {
    throw new Error(
      `Invalid segment '${segment}': brackets can only be used for dynamic parameters`
    );
  }
  return segment;
}
function validateParamName(paramName, originalSegment) {
  if (!paramName || paramName.trim() === "") {
    throw new Error(
      `Invalid parameter name in segment '${originalSegment}': parameter name cannot be empty`
    );
  }
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(paramName)) {
    throw new Error(
      `Invalid parameter name '${paramName}' in segment '${originalSegment}': must be a valid JavaScript identifier`
    );
  }
}
function parseRoutePath(filePath) {
  const parts = filePath.split("/");
  const fileName = parts[parts.length - 1];
  if (!fileName) {
    return null;
  }
  const matchResult = matchRouteFile(fileName);
  if (!matchResult.matched || !matchResult.type) {
    return null;
  }
  if (matchResult.type === "root") {
    return { type: "root", routePath: "/" };
  }
  const dirPath = parts.slice(0, -1).join("/");
  const routePath = convertPathToRoute(dirPath);
  return { type: matchResult.type, routePath };
}

// src/scanner.ts
async function scanRoutes(routesDir) {
  const errors = [];
  const warnings = [];
  const nodes = [];
  let root = null;
  if (!fs.existsSync(routesDir)) {
    errors.push(
      `Routes directory not found: ${routesDir}. Please create it first.`
    );
    return { root, nodes, errors, warnings };
  }
  try {
    await scanDirectory(routesDir, "", nodes, 0);
  } catch (error) {
    errors.push(
      `Failed to scan routes directory: ${error instanceof Error ? error.message : String(error)}`
    );
    return { root, nodes, errors, warnings };
  }
  root = nodes.find((node) => node.type === "root") || null;
  if (!root) {
    errors.push(
      `No root route found. Please create a 'root.tsx' file in ${routesDir}.`
    );
  }
  validateRoutes(nodes, warnings);
  return { root, nodes, errors, warnings };
}
async function scanDirectory(baseDir, relativePath, nodes, depth) {
  const fullPath = path.join(baseDir, relativePath);
  let entries;
  try {
    entries = fs.readdirSync(fullPath, { withFileTypes: true });
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      const nodeError = error;
      if (nodeError.code === "EACCES" || nodeError.code === "EPERM") {
        throw new Error(
          `Permission denied: Cannot read directory '${fullPath}'. Please check file permissions.`
        );
      }
    }
    throw error;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") {
      continue;
    }
    const entryRelativePath = relativePath ? path.join(relativePath, entry.name) : entry.name;
    if (entry.isDirectory()) {
      await scanDirectory(baseDir, entryRelativePath, nodes, depth + 1);
    } else if (entry.isFile()) {
      try {
        const parsed = parseRoutePath(entryRelativePath);
        if (parsed) {
          const segments = entryRelativePath.split(path.sep);
          const routeGroupSegment = segments.find((seg) => isRouteGroup(seg));
          const node = {
            type: parsed.type,
            path: parsed.routePath,
            filePath: entryRelativePath,
            children: [],
            depth,
            isRouteGroup: !!routeGroupSegment
          };
          if (routeGroupSegment && parsed.type === "layout") {
            const parentDir = segments[segments.length - 2];
            if (parentDir && isRouteGroup(parentDir)) {
              node.pathlessId = extractRouteGroupId(parentDir);
            }
          }
          nodes.push(node);
        }
      } catch (error) {
        if (error instanceof Error) {
          throw new Error(`Invalid route file '${entryRelativePath}': ${error.message}`);
        }
        throw error;
      }
    }
  }
}
function validateRoutes(nodes, warnings) {
  const pathGroups = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    if (node.type === "root") continue;
    const dirPath = path.dirname(node.filePath);
    const key = dirPath;
    if (!pathGroups.has(key)) {
      pathGroups.set(key, []);
    }
    pathGroups.get(key).push(node);
  }
  for (const [dirPath, groupNodes] of pathGroups) {
    const hasPage = groupNodes.some((n) => n.type === "page");
    const hasIndex = groupNodes.some((n) => n.type === "index");
    if (hasPage && hasIndex) {
      warnings.push(
        `Directory '${dirPath}' contains both +page.tsx and +index.tsx. This may cause routing conflicts. Consider using only one.`
      );
    }
  }
  const pathCounts = /* @__PURE__ */ new Map();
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
  validateRouteGroups(nodes, warnings);
}
function validateRouteGroups(nodes, warnings) {
  const routeGroupsByLevel = /* @__PURE__ */ new Map();
  for (const node of nodes) {
    if (!node.pathlessId) continue;
    const dirPath = path.dirname(node.filePath);
    const parentDir = path.dirname(dirPath);
    if (!routeGroupsByLevel.has(parentDir)) {
      routeGroupsByLevel.set(parentDir, /* @__PURE__ */ new Set());
    }
    const groupsAtLevel = routeGroupsByLevel.get(parentDir);
    if (groupsAtLevel.has(node.pathlessId)) {
      warnings.push(
        `Duplicate route group '${node.pathlessId}' found at level '${parentDir}'. Route group names must be unique within the same directory level.`
      );
    }
    groupsAtLevel.add(node.pathlessId);
  }
}

// src/route-tree.ts
function buildRouteTree(nodes) {
  const root = nodes.find((node) => node.type === "root");
  if (!root) {
    return null;
  }
  const tree = { ...root, children: [] };
  const otherNodes = nodes.filter((node) => node.type !== "root");
  tree.children = buildChildren("", "", otherNodes);
  return tree;
}
function buildChildren(parentDir, parentPath, allNodes) {
  const children = [];
  const segmentGroups = /* @__PURE__ */ new Map();
  for (const node of allNodes) {
    const nodeDir = getDirectory(node.filePath);
    let childSegment = null;
    if (parentDir === "") {
      const parts = node.filePath.split("/");
      if (parts.length === 1) {
        childSegment = "";
      } else if (parts[0]) {
        childSegment = parts[0];
      }
    } else {
      if (nodeDir === parentDir) {
        childSegment = "";
      } else if (nodeDir.startsWith(parentDir + "/")) {
        const relative = nodeDir.slice(parentDir.length + 1);
        const firstSlash = relative.indexOf("/");
        childSegment = firstSlash === -1 ? relative : relative.substring(0, firstSlash);
      }
    }
    if (childSegment !== null) {
      if (!segmentGroups.has(childSegment)) {
        segmentGroups.set(childSegment, []);
      }
      segmentGroups.get(childSegment).push(node);
    }
  }
  for (const [segment, nodes] of Array.from(segmentGroups.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
    if (segment === "") {
      for (const node of nodes) {
        const nodeCopy = { ...node, children: [] };
        const nodeDir = getDirectory(node.filePath);
        const descendants = allNodes.filter((n) => {
          const nDir = getDirectory(n.filePath);
          return n !== node && nDir.startsWith(nodeDir + "/");
        });
        const nodeRoutePath = convertPathToRoute(nodeDir);
        if (node.type === "layout" && descendants.length > 0) {
          nodeCopy.children = buildChildren(nodeDir, nodeRoutePath, descendants);
        }
        children.push(nodeCopy);
      }
    } else {
      const segmentPath = parentDir ? `${parentDir}/${segment}` : segment;
      const segmentRoutePath = convertPathToRoute(segmentPath);
      const layoutFile = `${segmentPath}/+layout.tsx`;
      const pageFile = `${segmentPath}/+page.tsx`;
      const layoutNode = nodes.find((n) => n.filePath === layoutFile);
      const pageNode = nodes.find((n) => n.filePath === pageFile);
      const otherNodes = nodes.filter((n) => n.filePath !== layoutFile && n.filePath !== pageFile);
      if (layoutNode) {
        const layoutCopy = { ...layoutNode, children: [] };
        const descendants = allNodes.filter((n) => {
          const nDir = getDirectory(n.filePath);
          return n !== layoutNode && nDir.startsWith(segmentPath + "/");
        });
        layoutCopy.children = buildChildren(segmentPath, segmentRoutePath, descendants);
        children.push(layoutCopy);
      } else if (pageNode && otherNodes.length === 0) {
        const pageCopy = { ...pageNode, children: [] };
        const relativePath = calculateRelativePath(parentPath, pageNode.path);
        pageCopy.path = relativePath;
        children.push(pageCopy);
      } else {
        const relativePath = calculateRelativePath(parentPath, segmentRoutePath);
        const virtualNode = {
          type: "virtual",
          path: relativePath,
          filePath: "",
          children: [],
          depth: parentDir === "" ? 1 : parentDir.split("/").length + 1,
          isRouteGroup: false
        };
        virtualNode.children = buildChildren(segmentPath, segmentRoutePath, nodes);
        children.push(virtualNode);
      }
    }
  }
  return children;
}
function calculateRelativePath(parentPath, childPath) {
  if (!parentPath || parentPath === "") {
    return childPath;
  }
  if (!childPath.startsWith(parentPath)) {
    return childPath;
  }
  const relative = childPath.slice(parentPath.length);
  return relative.startsWith("/") ? relative : "/" + relative;
}
function getDirectory(filePath) {
  const parts = filePath.split("/");
  return parts.slice(0, -1).join("/");
}

// src/code-generator.ts
function generateRoutesCode(root) {
  const lines = [];
  lines.push("/**");
  lines.push(" * AUTO-GENERATED FILE - DO NOT EDIT");
  lines.push(" * Generated by @tools/vite-plugin-router");
  lines.push(` * Generated at: ${(/* @__PURE__ */ new Date()).toISOString()}`);
  lines.push(" */");
  lines.push("");
  lines.push(
    'import { rootRoute, route, layout, index } from "@tanstack/virtual-file-routes";'
  );
  lines.push("");
  lines.push("export const routes = " + generateRouteNode(root, 0) + ";");
  lines.push("");
  return lines.join("\n");
}
function generateRouteNode(node, indent) {
  const indentStr = "  ".repeat(indent);
  if (node.type === "root") {
    const childrenCode = generateChildren(node.children, indent + 1);
    if (childrenCode) {
      return `rootRoute("${node.filePath}", [
${childrenCode}
${indentStr}])`;
    } else {
      return `rootRoute("${node.filePath}")`;
    }
  } else if (node.type === "index") {
    return `${indentStr}index("${node.filePath}")`;
  } else if (node.type === "layout") {
    const childrenCode = generateChildren(node.children, indent + 1);
    if (node.pathlessId) {
      if (childrenCode) {
        return `${indentStr}layout("${node.pathlessId}", "${node.filePath}", [
${childrenCode}
${indentStr}])`;
      } else {
        return `${indentStr}layout("${node.pathlessId}", "${node.filePath}")`;
      }
    } else {
      if (childrenCode) {
        const layoutPath = "/" + node.filePath.split("/").slice(0, -1).join("/").replace(/\[([^\]]+)\]/g, ":$1");
        return `${indentStr}layout("${node.filePath}", [
${indentStr}  route("${layoutPath}", [
${childrenCode}
${indentStr}  ]),
${indentStr}])`;
      } else {
        return `${indentStr}layout("${node.filePath}")`;
      }
    }
  } else if (node.type === "virtual") {
    const childrenCode = generateChildren(node.children, indent + 1);
    if (childrenCode) {
      return `${indentStr}route("${node.path}", [
${childrenCode}
${indentStr}])`;
    } else {
      return `${indentStr}route("${node.path}")`;
    }
  } else if (node.type === "page") {
    const childrenCode = generateChildren(node.children, indent + 1);
    if (childrenCode) {
      return `${indentStr}route("${node.path}", "${node.filePath}", [
${childrenCode}
${indentStr}])`;
    } else {
      return `${indentStr}route("${node.path}", "${node.filePath}")`;
    }
  }
  return "";
}
function generateChildren(children, indent) {
  if (children.length === 0) {
    return "";
  }
  const childrenCode = children.map((child) => {
    return generateRouteNode(child, indent);
  });
  return childrenCode.join(",\n");
}

// src/formatter.ts
import * as prettier from "prettier";
import fs2 from "fs";
import path2 from "path";
var DEFAULT_PRETTIER_CONFIG = {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  trailingComma: "es5",
  parser: "typescript"
};
async function formatCode(code, options = {}) {
  if (options.enabled === false) {
    return code;
  }
  try {
    let prettierConfig = null;
    if (options.projectRoot) {
      prettierConfig = await loadPrettierConfig(
        options.projectRoot,
        options.configPath
      );
    }
    const finalConfig = {
      ...DEFAULT_PRETTIER_CONFIG,
      ...prettierConfig
    };
    const formatted = await prettier.format(code, finalConfig);
    return formatted;
  } catch (error) {
    console.warn(
      `Warning: Failed to format code with Prettier: ${error instanceof Error ? error.message : String(error)}`
    );
    return code;
  }
}
async function loadPrettierConfig(projectRoot, configPath) {
  try {
    if (configPath) {
      const fullPath = path2.resolve(projectRoot, configPath);
      if (fs2.existsSync(fullPath)) {
        const config2 = await prettier.resolveConfig(fullPath);
        return config2;
      }
    }
    const config = await prettier.resolveConfig(projectRoot);
    return config;
  } catch (error) {
    console.warn(
      `Warning: Failed to load Prettier config: ${error instanceof Error ? error.message : String(error)}`
    );
    return null;
  }
}

// src/index.ts
function vitePluginRouter(options = {}) {
  let config;
  let resolvedOptions;
  let watcher = null;
  return {
    name: "vite-plugin-router",
    enforce: "pre",
    // Run before @tanstack/router-plugin
    configResolved(resolvedConfig) {
      config = resolvedConfig;
      resolvedOptions = {
        routesDir: path3.resolve(
          config.root,
          options.routesDir || "src/routes"
        ),
        outputFile: path3.resolve(config.root, options.outputFile || "routes.ts"),
        root: config.root,
        prettier: {
          enabled: options.prettier?.enabled !== false,
          configPath: options.prettier?.configPath
        },
        debug: options.debug || false
      };
      if (resolvedOptions.debug) {
        console.log("[vite-plugin-router] Resolved options:", resolvedOptions);
      }
    },
    async buildStart() {
      await generateRoutes(resolvedOptions);
      if (config.command === "serve") {
        setupWatcher(resolvedOptions);
      }
    },
    async buildEnd() {
      if (watcher) {
        await watcher.close();
        watcher = null;
      }
    }
  };
  function setupWatcher(opts) {
    if (watcher) return;
    if (opts.debug) {
      console.log("[vite-plugin-router] Setting up file watcher...");
    }
    watcher = watch(opts.routesDir, {
      ignored: /(^|[\/\\])\../,
      // Ignore hidden files
      persistent: true,
      ignoreInitial: true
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
    });
    if (opts.debug) {
      console.log(`[vite-plugin-router] Watching: ${opts.routesDir}`);
    }
  }
}
async function generateRoutes(opts) {
  try {
    const scanResult = await scanRoutes(opts.routesDir);
    if (scanResult.errors.length > 0) {
      console.error("[vite-plugin-router] Errors:");
      scanResult.errors.forEach((error) => {
        console.error(`  \u274C ${error}`);
      });
      return;
    }
    if (scanResult.warnings.length > 0) {
      console.warn("[vite-plugin-router] Warnings:");
      scanResult.warnings.forEach((warning) => {
        console.warn(`  \u26A0\uFE0F  ${warning}`);
      });
    }
    if (!scanResult.root) {
      console.error(
        `[vite-plugin-router] No root route found. Please create a 'root.tsx' file.`
      );
      return;
    }
    const tree = buildRouteTree(scanResult.nodes);
    if (!tree) {
      console.error("[vite-plugin-router] Failed to build route tree");
      return;
    }
    let code = generateRoutesCode(tree);
    code = await formatCode(code, {
      enabled: opts.prettier.enabled,
      configPath: opts.prettier.configPath,
      projectRoot: opts.root
    });
    try {
      fs3.writeFileSync(opts.outputFile, code, "utf-8");
    } catch (error) {
      if (error instanceof Error && "code" in error) {
        const nodeError = error;
        if (nodeError.code === "EACCES" || nodeError.code === "EPERM") {
          console.error(
            `[vite-plugin-router] Permission denied: Cannot write to '${opts.outputFile}'. Please check file permissions.`
          );
          return;
        }
        if (nodeError.code === "ENOENT") {
          console.error(
            `[vite-plugin-router] Directory not found: Cannot write to '${opts.outputFile}'. Please ensure the directory exists.`
          );
          return;
        }
      }
      throw error;
    }
    console.log(
      `[vite-plugin-router] \u2705 Generated routes.ts with ${scanResult.nodes.length} route(s)`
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
var index_default = vitePluginRouter;
export {
  index_default as default,
  vitePluginRouter
};
//# sourceMappingURL=index.js.map