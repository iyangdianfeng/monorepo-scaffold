import { dedent } from 'ts-dedent';

/**
 * Generate the channel setup code
 * This creates a browser channel for preview-side communication
 * Simplified from Storybook's codegen-set-addon-channel.ts
 */
export function generateChannelSetupCode(): string {
  return dedent`
    import { createBrowserChannel } from 'ai-dev-tools-message';

    const channel = createBrowserChannel({ page: 'preview' });
    window.__AI_DEV_TOOLS_CHANNEL__ = channel;

    if (window.CONFIG_TYPE === 'DEVELOPMENT') {
      window.__AI_DEV_TOOLS_SERVER_CHANNEL__ = channel;
    }
  `.trim();
}

/**
 * Generate the preview application script
 * This is the main entry point that runs in the iframe
 * Simplified from Storybook's codegen-modern-iframe-script.ts
 */
export function generatePreviewScript(options: {
  previewEntry: string;
  enableHMR: boolean;
}): string {
  const { previewEntry, enableHMR } = options;

  const hmrCode = enableHMR
    ? dedent`
      if (import.meta.hot) {
        // Accept HMR updates for the preview entry module
        import.meta.hot.accept('${previewEntry}', (newModule) => {
          console.log('[ai-dev-tools] Preview module updated');
          // Notify the manager that the preview has been updated
          if (window.__AI_DEV_TOOLS_CHANNEL__) {
            window.__AI_DEV_TOOLS_CHANNEL__.emit('PREVIEW_UPDATED', {
              timestamp: Date.now()
            });
          }
        });

        // Accept updates for the channel setup
        import.meta.hot.accept('virtual:/@ai-dev-tools/channel-setup.js', () => {
          console.log('[ai-dev-tools] Channel setup updated');
        });
      }
    `
    : '';

  return dedent`
    // Import channel setup first to ensure channel is available
    import 'virtual:/@ai-dev-tools/channel-setup.js';

    // Import the user's preview entry
    import '${previewEntry}';

    ${hmrCode}

    // Notify the manager that the preview is ready
    if (window.__AI_DEV_TOOLS_CHANNEL__) {
      window.__AI_DEV_TOOLS_CHANNEL__.emit('PREVIEW_READY', {
        timestamp: Date.now()
      });
    }
  `.trim();
}
