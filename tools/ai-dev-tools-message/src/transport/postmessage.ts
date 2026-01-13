import { isJSON, parse, stringify } from 'telejson';
import type {
  BufferedEvent,
  ChannelEvent,
  ChannelHandler,
  ChannelTransport,
  Config,
} from '../types';

/**
 * Message key for identifying ai-dev-tools messages
 */
export const KEY = 'ai-dev-tools-channel';

/**
 * Default serialization options
 */
const defaultEventOptions = { maxDepth: 25 };

/**
 * Maximum message size in bytes (default 1MB to prevent DoS)
 */
const MAX_MESSAGE_SIZE = 1024 * 1024;

/**
 * Check if origin is allowed
 * In development, allow localhost and file protocol
 * In production, only allow same origin
 */
function isOriginAllowed(origin: string): boolean {
  // Development mode: allow localhost, 127.0.0.1, and file protocol
  const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
  
  if (isDev) {
    return (
      origin === window.location.origin ||
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1') ||
      origin.startsWith('https://localhost') ||
      origin.startsWith('https://127.0.0.1') ||
      origin === 'null' // file:// protocol
    );
  }

  // Production mode: strict same-origin check
  return origin === window.location.origin;
}

/**
 * PostMessage transport layer for cross-window communication
 */
export class PostMessageTransport implements ChannelTransport {
  private buffer: BufferedEvent[];

  private handler?: ChannelHandler;

  private connected = false;

  constructor(private readonly config: Config) {
    this.buffer = [];

    if (typeof window?.addEventListener === 'function') {
      window.addEventListener('message', this.handleEvent.bind(this), false);
    }

    // Validate config.page parameter
    if (config.page !== 'manager' && config.page !== 'preview') {
      throw new Error(`PostMessageTransport: "config.page" must be "manager" or "preview", got "${config.page}"`);
    }

    // Security warning for development mode
    const isDev = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';
    if (isDev) {
      console.warn(
        '[PostMessageTransport] Running in development mode: origin validation is relaxed. ' +
        'Ensure proper origin validation is enabled in production.'
      );
    }
  }

  /**
   * Set the handler for incoming events
   */
  setHandler(handler: ChannelHandler): void {
    this.handler = (...args) => {
      handler.apply(this, args);

      if (!this.connected && this.getLocalFrame().length) {
        this.flush();
        this.connected = true;
      }
    };
  }

  /**
   * Send an event to the target window
   * Buffers the event if the target window is not ready
   */
  send(event: ChannelEvent, options?: any): Promise<any> {
    const {
      target,

      // telejson options
      allowRegExp,
      allowSymbol,
      allowDate,
      allowError,
      allowUndefined,
      maxDepth,
      space,
    } = options || {};

    const eventOptions = Object.fromEntries(
      Object.entries({
        allowRegExp,
        allowSymbol,
        allowDate,
        allowError,
        allowUndefined,
        maxDepth,
        space,
      }).filter(([_k, v]) => typeof v !== 'undefined')
    );

    const stringifyOptions = {
      ...defaultEventOptions,
      ...eventOptions,
    };

    const frames = this.getFrames(target);

    // Get refId from URL if available
    const query = new URLSearchParams(window.location?.search || '');

    const data = stringify(
      {
        key: KEY,
        event,
        refId: query.get('refId'),
      },
      stringifyOptions
    );

    if (!frames.length) {
      return new Promise((resolve, reject) => {
        this.buffer.push({ event, resolve, reject });
      });
    }
    if (this.buffer.length) {
      this.flush();
    }

    frames.forEach((f) => {
      try {
        f.postMessage(data, '*');
      } catch (e) {
        console.error('PostMessageTransport: Failed to send message', e);
      }
    });

    return Promise.resolve(null);
  }

  /**
   * Flush buffered events
   */
  private flush(): void {
    const { buffer } = this;
    this.buffer = [];
    buffer.forEach((item) => {
      this.send(item.event).then(item.resolve).catch(item.reject);
    });
  }

  /**
   * Get target frames based on configuration
   */
  private getFrames(target?: string): Window[] {
    if (this.config.page === 'manager') {
      // Manager: find iframe with specific ID
      const nodes: HTMLIFrameElement[] = Array.from(
        document.querySelectorAll('iframe[data-is-loaded]')
      );

      const list = nodes.flatMap((e) => {
        try {
          if (e.contentWindow && e.id === target) {
            return [e.contentWindow];
          }
          return [];
        } catch (er) {
          return [];
        }
      });

      return list?.length ? list : this.getCurrentFrames();
    }

    // Preview: return parent window
    if (window && window.parent && window.parent !== window.self) {
      return [window.parent];
    }

    return [];
  }

  /**
   * Get all current iframe frames
   */
  private getCurrentFrames(): Window[] {
    if (this.config.page === 'manager') {
      const list: HTMLIFrameElement[] = Array.from(
        document.querySelectorAll('iframe[data-is-loaded]')
      );
      return list.flatMap((e) => (e.contentWindow ? [e.contentWindow] : []));
    }
    if (window && window.parent) {
      return [window.parent];
    }

    return [];
  }

  /**
   * Get the local iframe (for initial connection)
   */
  private getLocalFrame(): Window[] {
    if (this.config.page === 'manager') {
      // Look for ai-dev-tools preview iframe
      const list: HTMLIFrameElement[] = Array.from(
        document.querySelectorAll('#ai-dev-tools-preview-iframe')
      );
      return list.flatMap((e) => (e.contentWindow ? [e.contentWindow] : []));
    }
    if (window && window.parent) {
      return [window.parent];
    }

    return [];
  }

  /**
   * Handle incoming postMessage events
   */
  private handleEvent(rawEvent: MessageEvent): void {
    try {
      // Security: Verify origin
      if (!isOriginAllowed(rawEvent.origin)) {
        console.warn(
          `PostMessageTransport: Rejected message from unauthorized origin: ${rawEvent.origin}`
        );
        return;
      }

      const { data } = rawEvent;

      // Security: Check message size
      if (typeof data === 'string' && data.length > MAX_MESSAGE_SIZE) {
        console.error(
          `PostMessageTransport: Message size exceeds limit (${data.length} > ${MAX_MESSAGE_SIZE})`
        );
        return;
      }

      const { key, event, refId } =
        typeof data === 'string' && isJSON(data) ? parse(data) : data;

      if (key === KEY) {
        if (refId) {
          event.refId = refId;
        }

        event.source = this.config.page === 'preview' ? rawEvent.origin : rawEvent.origin;

        if (!event.source) {
          console.error(
            `PostMessageTransport: Received event but unable to determine source`
          );
          return;
        }

        if (!this.handler) {
          console.error('PostMessageTransport: Handler not set');
          return;
        }

        this.handler(event);
      }
    } catch (error) {
      console.error('PostMessageTransport: Error handling event', error);
    }
  }
}
