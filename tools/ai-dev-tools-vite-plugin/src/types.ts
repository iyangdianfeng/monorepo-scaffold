/**
 * Type definitions for ai-dev-tools-vite-plugin
 * Simplified from Storybook builder-vite types
 */

import type { Plugin } from 'vite';

/**
 * Configuration type for the preview environment
 */
export type ConfigType = 'DEVELOPMENT' | 'PRODUCTION';

/**
 * Plugin options
 */
export interface AiDevToolsPluginOptions {
  /**
   * Entry point for the preview application
   * This file will be imported in the iframe
   */
  previewEntry: string;

  /**
   * Configuration type (development or production)
   * @default 'DEVELOPMENT'
   */
  configType?: ConfigType;

  /**
   * Feature flags to inject into the preview
   */
  features?: Record<string, any>;

  /**
   * Custom HTML to inject into the <head> tag
   */
  headHtml?: string;

  /**
   * Custom HTML to inject into the <body> tag
   */
  bodyHtml?: string;

  /**
   * Allow configuring HMR behavior
   */
  hmr?: {
    /**
     * Whether to enable HMR for preview updates
     * @default true
     */
    enabled: boolean;
  };
}

/**
 * Internal plugin state
 */
export interface PluginState {
  projectRoot: string;
  iframeId: string;
  options: Required<AiDevToolsPluginOptions>;
}

/**
 * Return type for the plugin factory
 */
export type AiDevToolsPlugin = Plugin[];
