# ai-dev-tools-message

Message communication protocol for ai-dev-tools, migrated from Storybook's channels implementation.

## Overview

This package provides a Channel abstraction layer for bi-directional communication between Manager (main window) and Preview (iframe) contexts using PostMessage transport.

## Features

- **Channel API**: Event-based pub/sub system (on/emit/once)
- **PostMessage Transport**: Secure cross-window communication
- **Message Serialization**: Uses telejson for handling complex types
- **Type-Safe**: Full TypeScript support
- **Security**: Origin validation and message size limits

## Security

The package includes built-in security features:

- **Origin Validation**: 
  - Production: Strict same-origin policy
  - Development: Allows localhost and 127.0.0.1
- **Message Size Limit**: Max 1MB to prevent DoS attacks
- **Automatic Filtering**: Rejects unauthorized messages

### Security Best Practices

```typescript
// Always validate event data
channel.on('user:input', (data) => {
  if (!isValidInput(data)) {
    console.error('Invalid input received');
    return;
  }
  // Process data
});
```

## Installation

```bash
pnpm add ai-dev-tools-message
```

## Usage

```typescript
import { createBrowserChannel } from 'ai-dev-tools-message';

// In Manager (main window)
const channel = createBrowserChannel({ page: 'manager' });
channel.on('COMPONENT_RENDERED', (data) => console.log(data));
channel.emit('PREVIEW_READY', { config: {} });

// In Preview (iframe)
const channel = createBrowserChannel({ page: 'preview' });
channel.on('PREVIEW_READY', (config) => console.log(config));
channel.emit('COMPONENT_RENDERED', { status: 'success' });
```

## API

See TypeScript type definitions for full API documentation.

## Migration from Storybook

This package is extracted from Storybook's `@storybook/core/channels` with the following changes:

- Removed UniversalStore integration
- Simplified iframe detection (single iframe only)
- Updated virtual module paths
- Removed Storybook-specific dependencies

## License

MIT
