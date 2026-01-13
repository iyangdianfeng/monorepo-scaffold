# ai-dev-tools-vite-plugin

Vite plugin for iframe preview integration with ai-dev-tools. Migrated from Storybook's `@storybook/builder-vite`.

## Features

- 🎯 **iframe Preview Integration** - Seamless iframe-based preview environment
- 🔄 **Hot Module Replacement** - Fast HMR for preview updates
- 📡 **Message Channel** - Built-in communication between manager and preview
- ⚡ **Virtual Modules** - Efficient code generation via Vite virtual modules
- 🎨 **Customizable** - Flexible HTML injection and configuration

## Installation

```bash
pnpm add ai-dev-tools-vite-plugin ai-dev-tools-message
```

## Usage

### Basic Setup

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { aiDevToolsPlugin } from 'ai-dev-tools-vite-plugin';

export default defineConfig({
  plugins: [
    aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    }),
  ],
});
```

### Preview Entry Example

```typescript
// src/preview.ts
import { render } from 'solid-js/web';
import { App } from './App';

// Access the channel created by the plugin
const channel = window.__AI_DEV_TOOLS_CHANNEL__;

// Render your application
render(() => <App />, document.getElementById('ai-dev-tools-root')!);

// Listen for events from the manager
channel.on('CONFIG_UPDATE', (config) => {
  console.log('Config updated:', config);
});
```

### Advanced Configuration

```typescript
aiDevToolsPlugin({
  previewEntry: './src/preview.ts',
  
  // Environment configuration
  configType: 'DEVELOPMENT', // or 'PRODUCTION'
  
  // Feature flags
  features: {
    interactiveDebugger: true,
    performance: { enabled: true },
  },
  
  // Custom HTML injection
  headHtml: '<link rel="stylesheet" href="/custom.css" />',
  bodyHtml: '<div class="custom-overlay">Loading...</div>',
  
  // HMR configuration
  hmr: {
    enabled: true, // default: true
  },
});
```

## API Reference

### `aiDevToolsPlugin(options)`

Creates the Vite plugin with the specified configuration.

#### Options

- **`previewEntry`** (string, required) - Entry point for the preview application
- **`configType`** (string, optional) - Configuration type: `'DEVELOPMENT'` | `'PRODUCTION'` (default: `'DEVELOPMENT'`)
- **`features`** (object, optional) - Feature flags to inject into the preview (default: `{}`)
- **`headHtml`** (string, optional) - Custom HTML to inject into the `<head>` tag (default: `''`)
- **`bodyHtml`** (string, optional) - Custom HTML to inject into the `<body>` tag (default: `''`)
- **`hmr.enabled`** (boolean, optional) - Enable/disable HMR (default: `true`)

### Global Variables

The plugin injects the following global variables into the preview:

- **`window.__AI_DEV_TOOLS_CHANNEL__`** - Channel instance for communication
- **`window.__AI_DEV_TOOLS_SERVER_CHANNEL__`** - Server channel (development mode only)
- **`window.CONFIG_TYPE`** - Configuration type (`'DEVELOPMENT'` | `'PRODUCTION'`)
- **`window.FEATURES`** - Feature flags object

### Virtual Modules

The plugin provides virtual modules:

- **`virtual:/@ai-dev-tools/preview-app.js`** - Main preview application entry
- **`virtual:/@ai-dev-tools/channel-setup.js`** - Channel initialization

## Architecture

```
┌─────────────────────────────────────────┐
│ Manager (Main Window)                   │
│  - SolidJS Component                    │
│  - Renders <iframe>                     │
│  - Creates Channel (page: 'manager')   │
└─────────────────┬───────────────────────┘
                  │ postMessage
                  ▼
┌─────────────────────────────────────────┐
│ Preview (iframe)                        │
│  - Virtual Module (preview-app.js)     │
│  - Creates Channel (page: 'preview')   │
│  - User's preview entry                 │
│  - HMR support                          │
└─────────────────────────────────────────┘
```

## Development

### Build

```bash
pnpm build
```

### Test

```bash
pnpm test        # Watch mode
pnpm test:ci     # CI mode
```

### Type Check

```bash
pnpm typecheck
```

## Migration from Storybook

This plugin is migrated from Storybook's builder-vite with the following changes:

- ✅ Removed Storybook-specific dependencies (presets, story handling)
- ✅ Simplified to core iframe and messaging functionality
- ✅ Updated to use `ai-dev-tools-message` package
- ✅ Streamlined configuration API
- ✅ Full TypeScript support with strict mode

## License

MIT
