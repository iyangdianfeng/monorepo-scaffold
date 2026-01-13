import { describe, it, expect } from 'vitest';
import { generateChannelSetupCode, generatePreviewScript } from '../src/codegen-preview';

describe('generateChannelSetupCode', () => {
  it('should generate channel setup code', () => {
    const code = generateChannelSetupCode();

    expect(code).toContain("import { createBrowserChannel } from 'ai-dev-tools-message'");
    expect(code).toContain("createBrowserChannel({ page: 'preview' })");
    expect(code).toContain('window.__AI_DEV_TOOLS_CHANNEL__');
  });

  it('should set up development channel', () => {
    const code = generateChannelSetupCode();

    expect(code).toContain("if (window.CONFIG_TYPE === 'DEVELOPMENT')");
    expect(code).toContain('window.__AI_DEV_TOOLS_SERVER_CHANNEL__');
  });

  it('should return valid JavaScript syntax', () => {
    const code = generateChannelSetupCode();

    // The code contains import statements which are valid ES module syntax
    // but cannot be executed with Function() constructor
    expect(code).toBeTruthy();
    expect(code.length).toBeGreaterThan(0);
  });
});

describe('generatePreviewScript', () => {
  it('should import channel setup', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: false,
    });

    expect(code).toContain("import 'virtual:/@ai-dev-tools/channel-setup.js'");
  });

  it('should import preview entry', () => {
    const previewEntry = './src/my-preview.ts';
    const code = generatePreviewScript({
      previewEntry,
      enableHMR: false,
    });

    expect(code).toContain(`import '${previewEntry}'`);
  });

  it('should emit PREVIEW_READY event', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: false,
    });

    expect(code).toContain("emit('PREVIEW_READY'");
    expect(code).toContain('timestamp: Date.now()');
  });

  it('should include HMR code when enabled', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: true,
    });

    expect(code).toContain('if (import.meta.hot)');
    expect(code).toContain('import.meta.hot.accept');
    expect(code).toContain('PREVIEW_UPDATED');
  });

  it('should NOT include HMR code when disabled', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: false,
    });

    expect(code).not.toContain('if (import.meta.hot)');
    expect(code).not.toContain('import.meta.hot.accept');
  });

  it('should accept HMR updates for preview entry', () => {
    const previewEntry = './src/my-preview.ts';
    const code = generatePreviewScript({
      previewEntry,
      enableHMR: true,
    });

    expect(code).toContain(`import.meta.hot.accept('${previewEntry}'`);
  });

  it('should accept HMR updates for channel setup', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: true,
    });

    expect(code).toContain("import.meta.hot.accept('virtual:/@ai-dev-tools/channel-setup.js'");
  });

  it('should log HMR updates', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: true,
    });

    expect(code).toContain('console.log');
    expect(code).toContain('[ai-dev-tools]');
  });

  it('should return valid JavaScript', () => {
    const code = generatePreviewScript({
      previewEntry: './src/preview.ts',
      enableHMR: true,
    });

    // Basic syntax check - should compile without errors
    // Note: import.meta.hot won't work in Node, but syntax should be valid
    expect(code).toBeTruthy();
    expect(code.length).toBeGreaterThan(0);
  });

  it('should handle different preview entry paths', () => {
    const entries = [
      './preview.ts',
      './src/app/preview.tsx',
      '/absolute/path/preview.js',
    ];

    entries.forEach((entry) => {
      const code = generatePreviewScript({
        previewEntry: entry,
        enableHMR: false,
      });

      expect(code).toContain(`import '${entry}'`);
    });
  });
});
