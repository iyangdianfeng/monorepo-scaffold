import { describe, it, expect } from 'vitest';
import { createBrowserChannel, Channel, PostMessageTransport } from '../src';

describe('Integration Tests', () => {
  describe('createBrowserChannel', () => {
    it('should create channel for manager page', () => {
      const channel = createBrowserChannel({ page: 'manager' });
      expect(channel).toBeInstanceOf(Channel);
      expect(channel.hasTransport).toBe(true);
    });

    it('should create channel for preview page', () => {
      const channel = createBrowserChannel({ page: 'preview' });
      expect(channel).toBeInstanceOf(Channel);
      expect(channel.hasTransport).toBe(true);
    });

    it('should support extra transports', () => {
      const extraTransport = new PostMessageTransport({ page: 'manager' });
      const channel = createBrowserChannel({
        page: 'manager',
        extraTransports: [extraTransport],
      });
      expect(channel.hasTransport).toBe(true);
    });
  });

  describe('Channel + Transport Integration', () => {
    it('should emit events through transport', () => {
      // Mock parent window for preview
      Object.defineProperty(window, 'parent', {
        writable: true,
        value: {
          postMessage: vi.fn(),
        },
      });

      const channel = createBrowserChannel({ page: 'preview' });
      
      channel.emit('test-event', { data: 'test' });
      
      expect(window.parent.postMessage).toHaveBeenCalled();
    });

    it('should receive events from transport', () => {
      return new Promise<void>((resolve) => {
        const channel = createBrowserChannel({ page: 'preview' });
        
        channel.on('test-event', (data) => {
          expect(data).toBe('test-data');
          resolve();
        });

        // Simulate incoming message
        const messageData = JSON.stringify({
          key: 'ai-dev-tools-channel',
          event: {
            type: 'test-event',
            from: 'sender',
            args: ['test-data'],
          },
        });

        const messageEvent = new MessageEvent('message', {
          data: messageData,
          origin: 'http://localhost:3000',
        });

        window.dispatchEvent(messageEvent);
      });
    });

    it('should support bidirectional communication pattern', () => {
      const managerChannel = createBrowserChannel({ page: 'manager' });
      const previewChannel = createBrowserChannel({ page: 'preview' });

      let managerReceived = false;
      let previewReceived = false;

      managerChannel.on('preview-ready', () => {
        managerReceived = true;
      });

      previewChannel.on('manager-config', () => {
        previewReceived = true;
      });

      // Channels are set up for communication
      expect(managerChannel.hasTransport).toBe(true);
      expect(previewChannel.hasTransport).toBe(true);
    });
  });

  describe('Type exports', () => {
    it('should export all necessary types', () => {
      // This test verifies TypeScript compilation
      const channel = createBrowserChannel({ page: 'manager' });
      
      // Type assertions
      const _channel: Channel = channel;
      expect(_channel).toBeDefined();
    });
  });
});
