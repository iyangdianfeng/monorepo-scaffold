import type { AiDevToolsPluginOptions } from './types';

/**
 * Transform the iframe.html template by replacing placeholders with actual values
 * Migrated from Storybook's transform-iframe-html.ts
 */
export function transformIframeHtml(
  html: string,
  options: Required<AiDevToolsPluginOptions>
): string {
  const { configType, features, headHtml, bodyHtml } = options;

  let transformedHtml = html
    // Replace config type
    .replace('[CONFIG_TYPE HERE]', configType)
    // Replace feature flags
    .replace(`'[FEATURES HERE]'`, JSON.stringify(features))
    // Replace head HTML snippet
    .replace('<!-- [HEAD HTML SNIPPET HERE] -->', headHtml || '')
    // Replace body HTML snippet
    .replace('<!-- [BODY HTML SNIPPET HERE] -->', bodyHtml || '');

  // In development mode, Vite requires a special prefix for virtual modules
  // Production build doesn't need this transformation
  if (configType === 'DEVELOPMENT') {
    // Vite's dev server uses /@id/__x00__ prefix for virtual modules
    transformedHtml = transformedHtml.replace(
      'virtual:/@ai-dev-tools/preview-app.js',
      '/@id/__x00__virtual:/@ai-dev-tools/preview-app.js'
    );
  }

  return transformedHtml;
}
