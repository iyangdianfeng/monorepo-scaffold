import type {
  ChannelArgs,
  ChannelArgsMulti,
  ChannelArgsSingle,
  ChannelEvent,
  ChannelTransport,
  EventsKeyValue,
  Listener,
} from './types';

/**
 * Type guard to check if args contain multiple transports
 */
const isMulti = (args: ChannelArgs): args is ChannelArgsMulti => {
  // @ts-expect-error (we guard against this right here)
  return args.transports !== undefined;
};

/**
 * Generate a random 13-character identifier
 */
const generateRandomId = () => {
  return Math.random().toString(16).slice(2);
};

/**
 * Channel class provides event-based communication over transports
 */
export class Channel {
  readonly isAsync: boolean;

  private sender = generateRandomId();

  private events: EventsKeyValue = {};

  private data: Record<string, any> = {};

  private readonly transports: ChannelTransport[] = [];

  constructor(input: ChannelArgsMulti);
  constructor(input: ChannelArgsSingle);
  constructor(input: ChannelArgs = {}) {
    this.isAsync = input.async || false;

    if (isMulti(input)) {
      this.transports = input.transports || [];

      this.transports.forEach((t) => {
        t.setHandler((event) => this.handleEvent(event));
      });
    } else {
      this.transports = input.transport ? [input.transport] : [];
    }

    this.transports.forEach((t) => {
      t.setHandler((event) => this.handleEvent(event));
    });
  }

  /**
   * Check if channel has at least one transport
   */
  get hasTransport() {
    return this.transports.length > 0;
  }

  /**
   * Add an event listener
   */
  addListener(eventName: string, listener: Listener) {
    this.events[eventName] = this.events[eventName] || [];
    this.events[eventName].push(listener);
  }

  /**
   * Emit an event to all transports and local listeners
   */
  emit(eventName: string, ...args: any) {
    const event: ChannelEvent = { type: eventName, args, from: this.sender };
    let options = {};
    if (args.length >= 1 && args[0] && args[0].options) {
      options = args[0].options;
    }

    const handler = () => {
      this.transports.forEach((t) => {
        t.send(event, options);
      });
      this.handleEvent(event);
    };

    if (this.isAsync) {
      // Use setTimeout as setImmediate alternative for browser
      setTimeout(handler, 0);
    } else {
      handler();
    }
  }

  /**
   * Get the last emitted data for an event
   */
  last(eventName: string) {
    return this.data[eventName];
  }

  /**
   * Get all registered event names
   */
  eventNames() {
    return Object.keys(this.events);
  }

  /**
   * Count listeners for an event
   */
  listenerCount(eventName: string) {
    const listeners = this.listeners(eventName);
    return listeners ? listeners.length : 0;
  }

  /**
   * Get all listeners for an event
   */
  listeners(eventName: string): Listener[] | undefined {
    const listeners = this.events[eventName];
    return listeners || undefined;
  }

  /**
   * Add a one-time listener
   */
  once(eventName: string, listener: Listener) {
    const onceListener: Listener = this.onceListener(eventName, listener);
    this.addListener(eventName, onceListener);
  }

  /**
   * Remove all listeners for an event (or all events)
   */
  removeAllListeners(eventName?: string) {
    if (!eventName) {
      this.events = {};
    } else if (this.events[eventName]) {
      delete this.events[eventName];
    }
  }

  /**
   * Remove a specific listener
   */
  removeListener(eventName: string, listener: Listener) {
    const listeners = this.listeners(eventName);
    if (listeners) {
      this.events[eventName] = listeners.filter((l) => l !== listener);
    }
  }

  /**
   * Alias for addListener
   */
  on(eventName: string, listener: Listener) {
    this.addListener(eventName, listener);
  }

  /**
   * Alias for removeListener
   */
  off(eventName: string, listener: Listener) {
    this.removeListener(eventName, listener);
  }

  /**
   * Handle incoming events
   */
  private handleEvent(event: ChannelEvent) {
    const listeners = this.listeners(event.type);
    if (listeners && listeners.length) {
      listeners.forEach((fn) => {
        fn.apply(event, event.args);
      });
    }
    this.data[event.type] = event.args;
  }

  /**
   * Create a one-time listener wrapper
   */
  private onceListener(eventName: string, listener: Listener) {
    const onceListener: Listener = (...args: any[]) => {
      this.removeListener(eventName, onceListener);
      return listener(...args);
    };
    return onceListener;
  }
}
