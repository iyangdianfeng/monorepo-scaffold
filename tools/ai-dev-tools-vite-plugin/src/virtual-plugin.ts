import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import type { AiDevToolsPluginOptions } from './types';
import { generateChannelSetupCode, generatePreviewScript } from './codegen-preview';
import { transformIframeHtml } from './transform-html';
import { VIRTUAL_FILES, VIRTUAL_FILE_IDS, getResolvedVirtualModuleId } from './virtual-file-names';

/**
 * Virtual module plugin for ai-dev-tools
 * Handles virtual file resolution and code generation
 * Migrated from Storybook's code-generator-plugin.ts
 */
export function createVirtualModulePlugin(
  options: Required<AiDevToolsPluginOptions>
): Plugin {
  // Resolve the iframe.html path at build time
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  const iframePath = resolve(__dirname, '../input/iframe.html');

  let iframeId: string;

  return {
    name: 'ai-dev-tools:virtual-module-plugin',
    enforce: 'pre',

    configResolved(config) {
      iframeId = `${config.root}/iframe.html`;
    },

    config(config, { command }) {
      // In build mode, add iframe.html as an entry point
      if (command === 'build') {
        if (!config.build) {
          config.build = {};
        }
        config.build.rollupOptions = {
          ...config.build.rollupOptions,
          input: iframePath,
        };
      }
    },

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();
        
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/iframe.html') {
          try {
            const html = readFileSync(iframePath, 'utf-8');
            // Apply Vite's HTML transforms (including our transformIndexHtml hook)
            const transformed = await server.transformIndexHtml(req.url, html);
            
            res.setHeader('Content-Type', 'text/html');
            res.statusCode = 200;
            res.end(transformed);
            return;
          } catch (e) {
            console.error('Failed to serve iframe.html', e);
            return next(e);
          }
        }
        next();
      });
    },

    resolveId(source) {
      // Handle virtual module resolution
      if (VIRTUAL_FILE_IDS.includes(source as any)) {
        return getResolvedVirtualModuleId(source);
      }

      // Handle iframe.html resolution
      if (source === iframePath) {
        return iframeId;
      }

      return undefined;
    },

    load(id) {
      // Generate code for virtual modules
      switch (id) {
        case getResolvedVirtualModuleId(VIRTUAL_FILES.VIRTUAL_CHANNEL_SETUP):
          return generateChannelSetupCode();

        case getResolvedVirtualModuleId(VIRTUAL_FILES.VIRTUAL_PREVIEW_APP):
          return generatePreviewScript({
            previewEntry: options.previewEntry,
            enableHMR: options.hmr.enabled,
          });

        case iframeId:
          // Load the iframe.html template
          try {
            return readFileSync(iframePath, 'utf-8');
          } catch (error) {
            this.error(`Failed to read iframe.html: ${error}`);
          }
      }

      return undefined;
    },

    transformIndexHtml(html, ctx) {
      // Only transform iframe.html, not other HTML files
      if (ctx.path !== '/iframe.html') {
        return undefined;
      }

      return transformIframeHtml(html, options);
    },
  };
}
