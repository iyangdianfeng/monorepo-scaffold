/**
 * Unit tests for route-tree.ts
 */

import { describe, it, expect } from "vitest";
import { buildRouteTree } from "../src/route-tree.js";
import type { RouteNode } from "../src/types.js";

describe("buildRouteTree", () => {
  it("should build a simple tree with root and index", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "index", path: "/", filePath: "+index.tsx", children: [], depth: 1 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    expect(tree?.type).toBe("root");
    expect(tree?.children).toHaveLength(1);
    expect(tree?.children[0].type).toBe("index");
  });

  it("should build tree with simple pages", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "index", path: "/", filePath: "+index.tsx", children: [], depth: 1 },
      { type: "page", path: "/about", filePath: "about/+page.tsx", children: [], depth: 1 },
      { type: "page", path: "/test", filePath: "test/+page.tsx", children: [], depth: 1 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    expect(tree?.children).toHaveLength(3); // index, about, test
    
    const aboutPage = tree?.children.find(c => c.path === "/about");
    expect(aboutPage).toBeDefined();
    expect(aboutPage?.filePath).toBe("about/+page.tsx");
  });

  it("should build tree with layout and nested pages", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "layout", path: "/admin", filePath: "admin/+layout.tsx", children: [], depth: 1 },
      { type: "page", path: "/admin/dashboard", filePath: "admin/dashboard/+page.tsx", children: [], depth: 2 },
      { type: "page", path: "/admin/profile", filePath: "admin/profile/+page.tsx", children: [], depth: 2 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    expect(tree?.children).toHaveLength(1); // Just the layout
    
    const layout = tree?.children[0];
    expect(layout?.type).toBe("layout");
    expect(layout?.children).toHaveLength(2); // dashboard, profile
  });

  it("should create virtual nodes for multi-level nested routes", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "layout", path: "/admin", filePath: "admin/+layout.tsx", children: [], depth: 1 },
      { type: "page", path: "/admin/dashboard", filePath: "admin/dashboard/+page.tsx", children: [], depth: 2 },
      { type: "page", path: "/admin/system/permission", filePath: "admin/system/permission/+page.tsx", children: [], depth: 3 },
      { type: "page", path: "/admin/system/menu", filePath: "admin/system/menu/+page.tsx", children: [], depth: 3 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    
    const layout = tree?.children[0];
    expect(layout?.type).toBe("layout");
    expect(layout?.children.length).toBeGreaterThan(0);
    
    // Should have dashboard as direct child and a virtual node for system
    const dashboardPage = layout?.children.find(c => c.filePath === "admin/dashboard/+page.tsx");
    expect(dashboardPage).toBeDefined();
    
    // Should have a virtual node for /system (relative path)
    const systemVirtual = layout?.children.find(c => c.type === "virtual" && c.path === "/system");
    expect(systemVirtual).toBeDefined();
    expect(systemVirtual?.children).toHaveLength(2); // permission, menu
  });

  it("should handle dynamic parameters in paths", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "layout", path: "/admin", filePath: "admin/+layout.tsx", children: [], depth: 1 },
      { type: "page", path: "/admin/user/:id", filePath: "admin/user/[id]/+page.tsx", children: [], depth: 3 },
      { type: "page", path: "/admin/user/list", filePath: "admin/user/list/+page.tsx", children: [], depth: 3 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    
    const layout = tree?.children[0];
    expect(layout?.type).toBe("layout");
    
    // Should have a virtual node for /user (relative path)
    const userVirtual = layout?.children.find(c => c.type === "virtual" && c.path === "/user");
    expect(userVirtual).toBeDefined();
    expect(userVirtual?.children).toHaveLength(2); // [id], list
    
    const userIdPage = userVirtual?.children.find(c => c.path === "/:id");
    expect(userIdPage).toBeDefined();
  });

  it("should handle top-level dynamic routes", () => {
    const nodes: RouteNode[] = [
      { type: "root", path: "/", filePath: "root.tsx", children: [], depth: 0 },
      { type: "page", path: "/docs/:docId", filePath: "docs/[docId]/+page.tsx", children: [], depth: 2 },
    ];

    const tree = buildRouteTree(nodes);

    expect(tree).not.toBeNull();
    
    // Should have a virtual node for /docs
    const docsVirtual = tree?.children.find(c => c.type === "virtual" && c.path === "/docs");
    expect(docsVirtual).toBeDefined();
    expect(docsVirtual?.children).toHaveLength(1);
    
    const docPage = docsVirtual?.children[0];
    // Under the /docs virtual node, the child path should be relative (/:docId)
    expect(docPage?.path).toBe("/:docId");
  });

  it("should return null if no root node exists", () => {
    const nodes: RouteNode[] = [
      { type: "page", path: "/about", filePath: "about/+page.tsx", children: [], depth: 1 },
    ];

    const tree = buildRouteTree(nodes);
    expect(tree).toBeNull();
  });
});
