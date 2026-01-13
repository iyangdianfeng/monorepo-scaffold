import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Channel } from '../src/channel';
import type { ChannelTransport, ChannelEvent } from '../src/types';

describe('Channel', () => {
  describe('constructor', () => {
    it('should create channel without transport', () => {
      const channel = new Channel({});
      expect(channel.hasTransport).toBe(false);
    });

    it('should create channel with single transport', () => {
      const mockTransport: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const channel = new Channel({ transport: mockTransport });
      expect(channel.hasTransport).toBe(true);
      expect(mockTransport.setHandler).toHaveBeenCalled();
    });

    it('should create channel with multiple transports', () => {
      const mockTransport1: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const mockTransport2: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const channel = new Channel({ transports: [mockTransport1, mockTransport2] });
      expect(channel.hasTransport).toBe(true);
      expect(mockTransport1.setHandler).toHaveBeenCalled();
      expect(mockTransport2.setHandler).toHaveBeenCalled();
    });

    it('should support async mode', () => {
      const channel = new Channel({ async: true });
      expect(channel.isAsync).toBe(true);
    });
  });

  describe('event subscription', () => {
    let channel: Channel;

    beforeEach(() => {
      channel = new Channel({});
    });

    it('should add listener with on()', () => {
      const listener = vi.fn();
      channel.on('test-event', listener);
      expect(channel.listenerCount('test-event')).toBe(1);
    });

    it('should add listener with addListener()', () => {
      const listener = vi.fn();
      channel.addListener('test-event', listener);
      expect(channel.listenerCount('test-event')).toBe(1);
    });

    it('should support multiple listeners for same event', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      channel.on('test-event', listener1);
      channel.on('test-event', listener2);
      expect(channel.listenerCount('test-event')).toBe(2);
    });

    it('should call listeners when event is emitted', () => {
      const listener = vi.fn();
      channel.on('test-event', listener);
      channel.emit('test-event', 'arg1', 'arg2');
      expect(listener).toHaveBeenCalledWith('arg1', 'arg2');
    });

    it('should support once() for one-time listeners', () => {
      const listener = vi.fn();
      channel.once('test-event', listener);
      channel.emit('test-event', 'data');
      channel.emit('test-event', 'data2');
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith('data');
    });
  });

  describe('event emission', () => {
    it('should emit event to transport', () => {
      const mockTransport: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const channel = new Channel({ transport: mockTransport });
      channel.emit('test-event', 'data');
      
      expect(mockTransport.send).toHaveBeenCalled();
      const sentEvent = (mockTransport.send as any).mock.calls[0][0] as ChannelEvent;
      expect(sentEvent.type).toBe('test-event');
      expect(sentEvent.args).toEqual(['data']);
    });

    it('should emit to multiple transports', () => {
      const mockTransport1: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const mockTransport2: ChannelTransport = {
        send: vi.fn(),
        setHandler: vi.fn(),
      };
      const channel = new Channel({ transports: [mockTransport1, mockTransport2] });
      channel.emit('test-event', 'data');
      
      expect(mockTransport1.send).toHaveBeenCalled();
      expect(mockTransport2.send).toHaveBeenCalled();
    });
  });

  describe('listener management', () => {
    let channel: Channel;

    beforeEach(() => {
      channel = new Channel({});
    });

    it('should remove listener with off()', () => {
      const listener = vi.fn();
      channel.on('test-event', listener);
      channel.off('test-event', listener);
      expect(channel.listenerCount('test-event')).toBe(0);
    });

    it('should remove listener with removeListener()', () => {
      const listener = vi.fn();
      channel.addListener('test-event', listener);
      channel.removeListener('test-event', listener);
      expect(channel.listenerCount('test-event')).toBe(0);
    });

    it('should remove all listeners for specific event', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      channel.on('test-event', listener1);
      channel.on('test-event', listener2);
      channel.removeAllListeners('test-event');
      expect(channel.listenerCount('test-event')).toBe(0);
    });

    it('should remove all listeners for all events', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      channel.on('event1', listener1);
      channel.on('event2', listener2);
      channel.removeAllListeners();
      expect(channel.eventNames()).toEqual([]);
    });

    it('should get event names', () => {
      channel.on('event1', vi.fn());
      channel.on('event2', vi.fn());
      const names = channel.eventNames();
      expect(names).toContain('event1');
      expect(names).toContain('event2');
    });

    it('should get listeners for event', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      channel.on('test-event', listener1);
      channel.on('test-event', listener2);
      const listeners = channel.listeners('test-event');
      expect(listeners).toHaveLength(2);
      expect(listeners).toContain(listener1);
      expect(listeners).toContain(listener2);
    });
  });

  describe('last() method', () => {
    it('should store last emitted event data', () => {
      const channel = new Channel({});
      channel.emit('test-event', 'data1', 'data2');
      const last = channel.last('test-event');
      expect(last).toEqual(['data1', 'data2']);
    });

    it('should update last data on subsequent emits', () => {
      const channel = new Channel({});
      channel.emit('test-event', 'data1');
      channel.emit('test-event', 'data2');
      const last = channel.last('test-event');
      expect(last).toEqual(['data2']);
    });
  });
});
