/**
 * Feature package generator using Plop.js
 */

import { NodePlopAPI } from "plop";
import { join } from "@std/path";
import type { FeaturePackageConfig } from "../config/types.ts";
import { registerHelpers } from "../utils/helpers.ts";

/**
 * Create a feature package generator
 */
export function createFeaturePackageGenerator(plop: NodePlopAPI) {
  // Register custom Handlebars helpers
  registerHelpers();

  // Set template base path
  const currentDir = new URL(".", import.meta.url).pathname;
  const templateBasePath = join(currentDir, "../templates/feature-package");

  plop.setGenerator("feature-package", {
    description: "Generate a new feature package with components, i18n, and API",
    prompts: [],
    actions: (data) => {
      const config = data as unknown as FeaturePackageConfig;
      const actions: any[] = [];

      // Core files
      actions.push(
        {
          type: "add",
          path: join(config.outputDir, "package.json"),
          templateFile: join(templateBasePath, "package.json.hbs"),
          data: config,
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "tsconfig.json"),
          templateFile: join(templateBasePath, "tsconfig.json"),
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/index.ts"),
          templateFile: join(templateBasePath, "src/index.ts.hbs"),
          data: config,
          skipIfExists: true,
        }
      );

      // i18n module
      actions.push(
        {
          type: "add",
          path: join(config.outputDir, "src/i18n/index.ts"),
          templateFile: join(templateBasePath, "src/i18n/index.ts.hbs"),
          data: config,
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/i18n/locales/zh-CN.json"),
          template: "{}",
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/i18n/locales/zh-TW.json"),
          template: "{}",
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/i18n/locales/en.json"),
          template: "{}",
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/i18n/locales/ja.json"),
          template: "{}",
          skipIfExists: true,
        }
      );

      // API module (conditional)
      if (config.config.api?.includeHttp !== false) {
        // Default to true if not specified
        actions.push(
          {
            type: "add",
            path: join(config.outputDir, "src/api/http/_env.ts"),
            templateFile: join(templateBasePath, "src/api/http/_env.ts"),
            skipIfExists: true,
          },
          {
            type: "add",
            path: join(config.outputDir, "src/api/http/README.md"),
            templateFile: join(templateBasePath, "src/api/http/README.md"),
            skipIfExists: true,
          }
        );
      }

      if (config.config.api?.includeWebSocket) {
        actions.push({
          type: "add",
          path: join(config.outputDir, "src/api/websocket/rationale.md"),
          templateFile: join(templateBasePath, "src/api/websocket/rationale.md"),
          skipIfExists: true,
        });
      }

      // Components module
      actions.push(
        {
          type: "add",
          path: join(config.outputDir, "src/components/README.md"),
          templateFile: join(templateBasePath, "src/components/README.md"),
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/components/example/example.tsx"),
          templateFile: join(templateBasePath, "src/components/example/example.tsx.hbs"),
          data: config,
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/components/example/example.stories.tsx"),
          templateFile: join(templateBasePath, "src/components/example/example.stories.tsx.hbs"),
          data: config,
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, "src/components/example/index.ts"),
          templateFile: join(templateBasePath, "src/components/example/index.ts"),
          skipIfExists: true,
        }
      );

      // Storybook configuration
      actions.push(
        {
          type: "add",
          path: join(config.outputDir, ".storybook/main.ts"),
          templateFile: join(templateBasePath, ".storybook/main.ts.hbs"),
          data: config,
          skipIfExists: true,
        },
        {
          type: "add",
          path: join(config.outputDir, ".storybook/preview.ts"),
          templateFile: join(templateBasePath, ".storybook/preview.ts"),
          skipIfExists: true,
        }
      );

      return actions;
    },
  });

  return plop.getGenerator("feature-package");
}
