# @tools/vite-plugin-router

A Vite plugin that automatically generates TanStack Router configuration from your file system, inspired by SvelteKit's file-based routing conventions.

## Features

- 🚀 **File-System Based Routing** - Automatically scan and generate routes from your project structure
- 📁 **SvelteKit-Style Conventions** - Use familiar `+page.tsx`, `+layout.tsx`, `+index.tsx` file naming
- 🎯 **Dynamic Parameters** - Full support for `[id]`, `[[optional]]`, and `[...rest]` parameters
- 🗂️ **Route Groups** - Organize routes with `(group)` syntax without affecting URLs
- 🔄 **Hot Module Replacement** - Automatic route regeneration during development
- ✨ **Prettier Integration** - Auto-format generated code with your project's Prettier config
- 🌳 **Virtual Routes** - Automatic creation of virtual intermediate nodes for nested routing
- 📦 **Zero Config** - Works out of the box with sensible defaults

## Installation

```bash
# Using pnpm (recommended)
pnpm add -D @tools/vite-plugin-router

# Using npm
npm install -D @tools/vite-plugin-router

# Using yarn
yarn add -D @tools/vite-plugin-router
```

## Quick Start

### 1. Add the Plugin to Vite Config

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { vitePluginRouter } from '@tools/vite-plugin-router';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';

export default defineConfig({
  plugins: [
    vitePluginRouter({
      routesDir: 'src/routes',
      outputFile: 'routes.ts',
    }),
    TanStackRouterVite(), // Must come after vitePluginRouter
  ],
});
```

> **Important**: `vitePluginRouter` must be placed **before** `TanStackRouterVite` in the plugins array.

### 2. Create Your Routes

Create files in your `src/routes` directory:

```
src/routes/
├── root.tsx           # Root layout (required)
├── +index.tsx         # Index route (/)
├── about/
│   └── +page.tsx      # About page (/about)
└── blog/
    ├── +layout.tsx    # Blog layout
    └── [slug]/
        └── +page.tsx  # Blog post (/blog/:slug)
```

### 3. Define Route Components

```typescript
// src/routes/root.tsx
import { Outlet, createRootRoute } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: () => (
    <div>
      <nav>
        {/* Your navigation */}
      </nav>
      <Outlet />
    </div>
  ),
});

// src/routes/+index.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: () => <h1>Home Page</h1>,
});

// src/routes/blog/[slug]/+page.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/blog/$slug')({
  component: () => {
    const { slug } = Route.useParams();
    return <h1>Blog Post: {slug}</h1>;
  },
});
```

### 4. Use Generated Routes

The plugin automatically generates a `routes.ts` file:

```typescript
// routes.ts (auto-generated)
import { rootRoute, route, layout, index } from "@tanstack/virtual-file-routes";

export const routes = rootRoute("root.tsx", [
  index("+index.tsx"),
  route("/about", "about/+page.tsx"),
  layout("blog/+layout.tsx", [
    route("/blog", [
      route("/$slug", "blog/[slug]/+page.tsx"),
    ]),
  ]),
]);
```

## File Naming Conventions

### Special Files

| File Name | Purpose | Route Type |
|-----------|---------|------------|
| `root.tsx` | Root layout component (required) | Root |
| `+page.tsx` | Page component for current directory | Page |
| `+layout.tsx` | Layout component that wraps child routes | Layout |
| `+index.tsx` | Index page for root directory | Index |

### Dynamic Parameters

| Pattern | TanStack Router | Description | Example URL |
|---------|----------------|-------------|-------------|
| `[id]` | `$id` | Required parameter | `/user/123` |
| `[[slug]]` | `{-$slug}` | Optional parameter | `/docs` or `/docs/intro` |
| `[...path]` | `*` | Rest/catch-all parameter | `/files/a/b/c` |

#### Examples

```
src/routes/
├── user/
│   └── [id]/
│       └── +page.tsx          # /user/$id
├── docs/
│   └── [[slug]]/
│       └── +page.tsx          # /docs or /docs/{-$slug}
└── files/
    └── [...path]/
        └── +page.tsx          # /files/*
```

## Route Groups

Route groups allow you to organize routes logically without affecting the URL structure. Use parentheses `(group)` to create a route group.

### Basic Usage

```
src/routes/
├── (app)/
│   ├── +layout.tsx           # Shared layout for app routes
│   ├── dashboard/
│   │   └── +page.tsx         # /dashboard (not /(app)/dashboard)
│   └── settings/
│       └── +page.tsx         # /settings (not /(app)/settings)
└── (marketing)/
    ├── +layout.tsx           # Shared layout for marketing routes
    ├── pricing/
    │   └── +page.tsx         # /pricing
    └── features/
        └── +page.tsx         # /features
```

### Generated Output

```typescript
export const routes = rootRoute("root.tsx", [
  layout("_app", "(app)/+layout.tsx", [
    route("/dashboard", "(app)/dashboard/+page.tsx"),
    route("/settings", "(app)/settings/+page.tsx"),
  ]),
  layout("_marketing", "(marketing)/+layout.tsx", [
    route("/pricing", "(marketing)/pricing/+page.tsx"),
    route("/features", "(marketing)/features/+page.tsx"),
  ]),
]);
```

### Route Group Rules

- Route group names must be wrapped in parentheses: `(name)`
- They can contain letters, numbers, underscores, and hyphens
- They are converted to pathless IDs: `(app)` → `_app`, `(admin-panel)` → `_admin_panel`
- Route groups do NOT appear in the URL path
- Each route group can have its own `+layout.tsx`

## Virtual Intermediate Nodes

The plugin automatically creates virtual nodes for multi-level nested routes without explicit layout files.

### Example

```
src/routes/
└── admin/
    ├── +layout.tsx
    └── system/
        ├── permission/
        │   └── +page.tsx     # /admin/system/permission
        └── menu/
            └── +page.tsx     # /admin/system/menu
```

**Generated routes:**

```typescript
layout("admin/+layout.tsx", [
  route("/admin", [
    route("/system", [              // Virtual node (no file)
      route("/permission", "admin/system/permission/+page.tsx"),
      route("/menu", "admin/system/menu/+page.tsx"),
    ]),
  ]),
]);
```

## Configuration

### Plugin Options

```typescript
interface PluginOptions {
  /**
   * Routes directory path (relative to project root)
   * @default 'src/routes'
   */
  routesDir?: string;

  /**
   * Output file path (relative to project root)
   * @default 'routes.ts'
   */
  outputFile?: string;

  /**
   * Prettier formatting options
   */
  prettier?: {
    /**
     * Enable Prettier formatting
     * @default true
     */
    enabled?: boolean;

    /**
     * Custom Prettier config path
     */
    configPath?: string;
  };

  /**
   * Enable debug logging
   * @default false
   */
  debug?: boolean;
}
```

### Example Configurations

#### Custom Routes Directory

```typescript
vitePluginRouter({
  routesDir: 'app/routes',
  outputFile: 'app/routes.gen.ts',
});
```

#### Disable Prettier

```typescript
vitePluginRouter({
  prettier: {
    enabled: false,
  },
});
```

#### Debug Mode

```typescript
vitePluginRouter({
  debug: true,
});
```

## Advanced Examples

### Nested Layouts

```
src/routes/
├── root.tsx
├── +index.tsx
└── admin/
    ├── +layout.tsx           # Admin layout
    ├── dashboard/
    │   └── +page.tsx         # /admin/dashboard
    └── users/
        ├── +layout.tsx       # Users sub-layout
        ├── +page.tsx         # /admin/users
        └── [id]/
            └── +page.tsx     # /admin/users/$id
```

### Route Groups with Dynamic Parameters

```
src/routes/
├── (app)/
│   ├── +layout.tsx
│   ├── posts/
│   │   ├── +page.tsx         # /posts
│   │   └── [id]/
│   │       └── +page.tsx     # /posts/$id
│   └── users/
│       └── [username]/
│           └── +page.tsx     # /users/$username
└── (auth)/
    ├── +layout.tsx
    ├── login/
    │   └── +page.tsx         # /login
    └── register/
        └── +page.tsx         # /register
```

## How It Works

1. **Scan**: The plugin recursively scans your `routesDir` for route files
2. **Parse**: Identifies special files (`+page.tsx`, `+layout.tsx`, etc.) and dynamic parameters
3. **Build**: Constructs a hierarchical route tree with virtual intermediate nodes
4. **Generate**: Creates TypeScript code using TanStack Router's virtual file routes API
5. **Format**: Applies Prettier formatting (if enabled)
6. **Watch**: In development mode, watches for file changes and regenerates routes

## Troubleshooting

### Routes Not Updating

Make sure the plugin is placed **before** `TanStackRouterVite` in your `vite.config.ts`:

```typescript
export default defineConfig({
  plugins: [
    vitePluginRouter(), // ← Must be first
    TanStackRouterVite(),
  ],
});
```

### Missing Root Route

Ensure you have a `root.tsx` file in your routes directory:

```bash
# Error: No root route found
# Solution: Create root.tsx
touch src/routes/root.tsx
```

### Invalid Parameter Names

Parameter names must be valid JavaScript identifiers:

```
✅ [id], [userId], [post_id]
❌ [user-id], [123], [my id]
```

### Conflicting Routes

Avoid having both `+page.tsx` and `+index.tsx` in the same directory:

```
src/routes/
├── +index.tsx      # ← Use this for root index
└── +page.tsx       # ❌ Don't use both
```

## Comparison with SvelteKit

| Feature | SvelteKit | This Plugin |
|---------|-----------|-------------|
| Route files | `+page.svelte` | `+page.tsx` |
| Layouts | `+layout.svelte` | `+layout.tsx` |
| Route groups | `(group)` | `(group)` |
| Dynamic params | `[id]` | `[id]` → `$id` |
| Optional params | `[[slug]]` | `[[slug]]` → `{-$slug}` |
| Rest params | `[...path]` | `[...path]` → `*` |
| Framework | Svelte | React (TanStack Router) |

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Related

- [TanStack Router](https://tanstack.com/router)
- [TanStack Virtual File Routes](https://tanstack.com/router/latest/docs/framework/react/guide/virtual-file-routes)
- [SvelteKit Routing](https://kit.svelte.dev/docs/routing)
