import { describe, it, expect } from 'vitest';
import { transformIframeHtml } from '../src/transform-html';

describe('transformIframeHtml', () => {
  const baseHtml = `
<!doctype html>
<html>
  <head>
    <script>
      window.CONFIG_TYPE = '[CONFIG_TYPE HERE]';
      window.FEATURES = '[FEATURES HERE]';
    </script>
    <!-- [HEAD HTML SNIPPET HERE] -->
  </head>
  <body>
    <!-- [BODY HTML SNIPPET HERE] -->
    <div id="ai-dev-tools-root"></div>
    <script type="module" src="virtual:/@ai-dev-tools/preview-app.js"></script>
  </body>
</html>
  `.trim();

  it('should replace CONFIG_TYPE placeholder', () => {
    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'PRODUCTION',
      features: {},
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain("window.CONFIG_TYPE = 'PRODUCTION'");
    expect(result).not.toContain('[CONFIG_TYPE HERE]');
  });

  it('should replace FEATURES placeholder with JSON', () => {
    const features = {
      interactiveDebugger: true,
      performance: { enabled: false },
    };

    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features,
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain(JSON.stringify(features));
    expect(result).not.toContain('[FEATURES HERE]');
  });

  it('should inject head HTML snippet', () => {
    const headHtml = '<link rel="stylesheet" href="/custom.css" />';

    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features: {},
      headHtml,
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain(headHtml);
    expect(result).not.toContain('[HEAD HTML SNIPPET HERE]');
  });

  it('should inject body HTML snippet', () => {
    const bodyHtml = '<div class="custom-overlay">Loading...</div>';

    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features: {},
      headHtml: '',
      bodyHtml,
      hmr: { enabled: true },
    });

    expect(result).toContain(bodyHtml);
    expect(result).not.toContain('[BODY HTML SNIPPET HERE]');
  });

  it('should transform virtual module path in development mode', () => {
    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features: {},
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain('/@id/__x00__virtual:/@ai-dev-tools/preview-app.js');
    expect(result).not.toContain('src="virtual:/@ai-dev-tools/preview-app.js"');
  });

  it('should NOT transform virtual module path in production mode', () => {
    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'PRODUCTION',
      features: {},
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain('src="virtual:/@ai-dev-tools/preview-app.js"');
    expect(result).not.toContain('/@id/__x00__');
  });

  it('should handle empty options gracefully', () => {
    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features: {},
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toBeTruthy();
    expect(result).toContain('window.CONFIG_TYPE');
    expect(result).toContain('window.FEATURES');
  });

  it('should preserve HTML structure', () => {
    const result = transformIframeHtml(baseHtml, {
      previewEntry: './preview.ts',
      configType: 'DEVELOPMENT',
      features: {},
      headHtml: '',
      bodyHtml: '',
      hmr: { enabled: true },
    });

    expect(result).toContain('<!doctype html>');
    expect(result).toContain('<html>');
    expect(result).toContain('</html>');
    expect(result).toContain('<div id="ai-dev-tools-root">');
  });
});
