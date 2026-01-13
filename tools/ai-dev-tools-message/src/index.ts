/**
 * ai-dev-tools-message
 * 
 * Message communication protocol for ai-dev-tools
 * Migrated from Storybook's @storybook/core/channels
 */

import { Channel } from './channel';
import { PostMessageTransport } from './transport/postmessage';
import type { ChannelTransport, Config } from './types';

// Re-export core classes
export { Channel } from './channel';
export { PostMessageTransport } from './transport/postmessage';

// Re-export types
export type {
  ChannelArgs,
  ChannelArgsSingle,
  ChannelArgsMulti,
  ChannelEvent,
  ChannelHandler,
  ChannelTransport,
  Listener,
  EventsKeyValue,
  Config,
  BufferedEvent,
} from './types';

/**
 * Options for creating a browser channel
 */
type CreateBrowserChannelOptions = Config & {
  /**
   * Additional transports beyond PostMessage
   */
  extraTransports?: ChannelTransport[];
};

/**
 * Create a browser channel instance with PostMessage transport
 * 
 * @param options - Channel configuration
 * @param options.page - Page identifier ('manager' or 'preview')
 * @param options.extraTransports - Optional array of additional transports
 * @returns Channel instance configured for browser communication
 * 
 * @example
 * ```typescript
 * // In manager window
 * const channel = createBrowserChannel({ page: 'manager' });
 * channel.on('preview-ready', (data) => console.log('Preview ready:', data));
 * 
 * // In preview iframe
 * const channel = createBrowserChannel({ page: 'preview' });
 * channel.emit('preview-ready', { status: 'loaded' });
 * ```
 */
export function createBrowserChannel({
  page,
  extraTransports = [],
}: CreateBrowserChannelOptions): Channel {
  const transports: ChannelTransport[] = [
    new PostMessageTransport({ page }),
    ...extraTransports,
  ];

  return new Channel({ transports });
}
