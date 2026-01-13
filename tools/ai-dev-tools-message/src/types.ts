/**
 * Configuration for channel creation
 */
export interface Config {
  page: 'manager' | 'preview';
}

/**
 * Event stored in buffer before transport is ready
 */
export interface BufferedEvent {
  event: ChannelEvent;
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}

/**
 * Handler function for incoming channel events
 */
export type ChannelHandler = (event: ChannelEvent) => void;

/**
 * Transport layer interface for sending/receiving events
 */
export interface ChannelTransport {
  send(event: ChannelEvent, options?: any): void | Promise<any>;
  setHandler(handler: ChannelHandler): void;
}

/**
 * Event structure for channel communication
 */
export interface ChannelEvent {
  type: string; // event name
  from: string; // sender identifier
  args: any[]; // event arguments
  refId?: string; // optional reference ID
  source?: string; // event source URL
}

/**
 * Event listener function
 */
export interface Listener {
  (...args: any[]): void;
}

/**
 * Map of event names to listener arrays
 */
export interface EventsKeyValue {
  [key: string]: Listener[];
}

/**
 * Channel constructor arguments - single transport
 */
export interface ChannelArgsSingle {
  transport?: ChannelTransport;
  async?: boolean;
}

/**
 * Channel constructor arguments - multiple transports
 */
export interface ChannelArgsMulti {
  transports: ChannelTransport[];
  async?: boolean;
}

/**
 * Union type for channel arguments
 */
export type ChannelArgs = ChannelArgsSingle | ChannelArgsMulti;
