/**
 * ai-dev-tools-vite-plugin
 *
 * Vite plugin for iframe preview integration with ai-dev-tools
 * Migrated from Storybook's @storybook/builder-vite
 */

import type { AiDevToolsPluginOptions, AiDevToolsPlugin } from './types';
import { createVirtualModulePlugin } from './virtual-plugin';

// Re-export types
export type { AiDevToolsPluginOptions, AiDevToolsPlugin, ConfigType } from './types';

// Re-export utilities for advanced use cases
export { transformIframeHtml } from './transform-html';
export { generateChannelSetupCode, generatePreviewScript } from './codegen-preview';
export { VIRTUAL_FILES } from './virtual-file-names';

/**
 * Create the ai-dev-tools Vite plugin
 *
 * @param options - Plugin configuration options
 * @returns Array of Vite plugins
 *
 * @example
 * ```ts
 * import { defineConfig } from 'vite';
 * import { aiDevToolsPlugin } from 'ai-dev-tools-vite-plugin';
 *
 * export default defineConfig({
 *   plugins: [
 *     aiDevToolsPlugin({
 *       previewEntry: './src/preview.ts',
 *       configType: 'DEVELOPMENT',
 *       features: {
 *         interactiveDebugger: true
 *       }
 *     })
 *   ]
 * });
 * ```
 */
export function aiDevToolsPlugin(options: AiDevToolsPluginOptions): AiDevToolsPlugin {
  // Validate required options
  if (!options.previewEntry) {
    throw new Error('[ai-dev-tools-vite-plugin] previewEntry is required');
  }

  // Merge with defaults
  const mergedOptions: Required<AiDevToolsPluginOptions> = {
    previewEntry: options.previewEntry,
    configType: options.configType ?? 'DEVELOPMENT',
    features: options.features ?? {},
    headHtml: options.headHtml ?? '',
    bodyHtml: options.bodyHtml ?? '',
    hmr: {
      enabled: options.hmr?.enabled ?? true,
    },
  };

  // Return array of plugins
  // This allows for future expansion with additional plugins
  return [
    createVirtualModulePlugin(mergedOptions),
  ];
}

export const version = '0.0.1';
