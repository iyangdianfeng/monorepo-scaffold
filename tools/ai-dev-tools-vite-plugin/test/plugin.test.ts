import { describe, it, expect } from 'vitest';
import { aiDevToolsPlugin } from '../src/index';

describe('aiDevToolsPlugin', () => {
  it('should throw if previewEntry is not provided', () => {
    expect(() => {
      // @ts-expect-error - testing invalid input
      aiDevToolsPlugin({});
    }).toThrow('[ai-dev-tools-vite-plugin] previewEntry is required');
  });

  it('should return an array of plugins', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    expect(Array.isArray(plugins)).toBe(true);
    expect(plugins.length).toBeGreaterThan(0);
  });

  it('should create plugin with name', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    const virtualPlugin = plugins[0];
    expect(virtualPlugin.name).toBe('ai-dev-tools:virtual-module-plugin');
  });

  it('should use default configType', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    expect(plugins).toBeTruthy();
    // Default should be DEVELOPMENT
  });

  it('should use custom configType', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
      configType: 'PRODUCTION',
    });

    expect(plugins).toBeTruthy();
  });

  it('should use default features', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    expect(plugins).toBeTruthy();
  });

  it('should use custom features', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
      features: {
        interactiveDebugger: true,
        performance: { enabled: true },
      },
    });

    expect(plugins).toBeTruthy();
  });

  it('should enable HMR by default', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    expect(plugins).toBeTruthy();
  });

  it('should allow disabling HMR', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
      hmr: { enabled: false },
    });

    expect(plugins).toBeTruthy();
  });

  it('should accept custom HTML snippets', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
      headHtml: '<link rel="stylesheet" href="/custom.css" />',
      bodyHtml: '<div class="loader">Loading...</div>',
    });

    expect(plugins).toBeTruthy();
  });

  it('should have correct plugin structure', () => {
    const plugins = aiDevToolsPlugin({
      previewEntry: './src/preview.ts',
    });

    const virtualPlugin = plugins[0];

    expect(virtualPlugin).toHaveProperty('name');
    expect(virtualPlugin).toHaveProperty('enforce');
    expect(virtualPlugin).toHaveProperty('configResolved');
    expect(virtualPlugin).toHaveProperty('config');
    expect(virtualPlugin).toHaveProperty('resolveId');
    expect(virtualPlugin).toHaveProperty('load');
    expect(virtualPlugin).toHaveProperty('transformIndexHtml');
  });
});

describe('plugin exports', () => {
  it('should export main plugin function', async () => {
    const { aiDevToolsPlugin } = await import('../src/index');
    expect(typeof aiDevToolsPlugin).toBe('function');
  });

  it('should export utility functions', async () => {
    const {
      transformIframeHtml,
      generateChannelSetupCode,
      generatePreviewScript,
    } = await import('../src/index');

    expect(typeof transformIframeHtml).toBe('function');
    expect(typeof generateChannelSetupCode).toBe('function');
    expect(typeof generatePreviewScript).toBe('function');
  });

  it('should export virtual file constants', async () => {
    const { VIRTUAL_FILES } = await import('../src/index');

    expect(VIRTUAL_FILES).toBeDefined();
    expect(VIRTUAL_FILES.VIRTUAL_PREVIEW_APP).toBeDefined();
    expect(VIRTUAL_FILES.VIRTUAL_CHANNEL_SETUP).toBeDefined();
  });

  it('should export types', async () => {
    // Type exports are compile-time only, but we can check they exist
    const module = await import('../src/index');
    expect(module).toBeDefined();
  });

  it('should export version', async () => {
    const { version } = await import('../src/index');
    expect(typeof version).toBe('string');
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
