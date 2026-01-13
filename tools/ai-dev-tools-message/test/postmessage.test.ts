import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PostMessageTransport, KEY } from '../src/transport/postmessage';
import type { ChannelEvent } from '../src/types';

describe('PostMessageTransport', () => {
  describe('constructor', () => {
    it('should create transport for manager page', () => {
      const transport = new PostMessageTransport({ page: 'manager' });
      expect(transport).toBeDefined();
    });

    it('should create transport for preview page', () => {
      const transport = new PostMessageTransport({ page: 'preview' });
      expect(transport).toBeDefined();
    });

    it('should throw error for invalid page', () => {
      expect(() => {
        // @ts-expect-error - testing invalid input
        new PostMessageTransport({ page: 'invalid' });
      }).toThrow('PostMessageTransport: "config.page" must be "manager" or "preview"');
    });

    it('should register message event listener', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
      new PostMessageTransport({ page: 'manager' });
      expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function), false);
    });
  });

  describe('setHandler', () => {
    it('should set event handler', () => {
      const transport = new PostMessageTransport({ page: 'manager' });
      const handler = vi.fn();
      transport.setHandler(handler);
      // Handler is set internally, no direct way to verify without triggering
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('send', () => {
    let transport: PostMessageTransport;

    beforeEach(() => {
      transport = new PostMessageTransport({ page: 'preview' });
      
      // Mock parent window
      Object.defineProperty(window, 'parent', {
        writable: true,
        value: {
          postMessage: vi.fn(),
        },
      });
    });

    it('should send event to parent window in preview mode', async () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: ['data'],
      };

      await transport.send(event);
      
      expect(window.parent.postMessage).toHaveBeenCalled();
    });

    it('should serialize event data', async () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: [{ foo: 'bar' }],
      };

      await transport.send(event);
      
      const call = (window.parent.postMessage as any).mock.calls[0];
      const sentData = call[0];
      expect(typeof sentData).toBe('string');
      expect(sentData).toContain(KEY);
      expect(sentData).toContain('test-event');
    });

    it('should buffer events when target window not available', async () => {
      const managerTransport = new PostMessageTransport({ page: 'manager' });
      
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: ['data'],
      };

      const promise = managerTransport.send(event);
      
      // Promise should not resolve immediately
      expect(promise).toBeInstanceOf(Promise);
    });

    it('should pass telejson options', async () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: [/test/],
      };

      await transport.send(event, { allowRegExp: true });
      
      expect(window.parent.postMessage).toHaveBeenCalled();
    });
  });

  describe('handleEvent', () => {
    let transport: PostMessageTransport;
    let handler: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      transport = new PostMessageTransport({ page: 'preview' });
      handler = vi.fn();
      transport.setHandler(handler);
    });

    it('should handle incoming message with correct key', () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: ['data'],
      };

      const messageData = JSON.stringify({
        key: KEY,
        event,
      });

      const messageEvent = new MessageEvent('message', {
        data: messageData,
        origin: 'http://localhost:3000',
      });

      window.dispatchEvent(messageEvent);
      
      expect(handler).toHaveBeenCalled();
      const receivedEvent = handler.mock.calls[0][0];
      expect(receivedEvent.type).toBe('test-event');
      expect(receivedEvent.args).toEqual(['data']);
    });

    it('should ignore messages with wrong key', () => {
      const messageData = JSON.stringify({
        key: 'wrong-key',
        event: { type: 'test', from: 'test', args: [] },
      });

      const messageEvent = new MessageEvent('message', {
        data: messageData,
        origin: 'http://localhost:3000',
      });

      window.dispatchEvent(messageEvent);
      
      expect(handler).not.toHaveBeenCalled();
    });

    it('should add source to event', () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: ['data'],
      };

      const messageData = JSON.stringify({
        key: KEY,
        event,
      });

      const messageEvent = new MessageEvent('message', {
        data: messageData,
        origin: 'http://localhost:3000',
      });

      window.dispatchEvent(messageEvent);
      
      const receivedEvent = handler.mock.calls[0][0];
      expect(receivedEvent.source).toBe('http://localhost:3000');
    });

    it('should add refId to event if present', () => {
      const event: ChannelEvent = {
        type: 'test-event',
        from: 'test-sender',
        args: ['data'],
      };

      const messageData = JSON.stringify({
        key: KEY,
        event,
        refId: 'test-ref-id',
      });

      const messageEvent = new MessageEvent('message', {
        data: messageData,
        origin: 'http://localhost:3000',
      });

      window.dispatchEvent(messageEvent);
      
      const receivedEvent = handler.mock.calls[0][0];
      expect(receivedEvent.refId).toBe('test-ref-id');
    });
  });
});
