/**
 * Web application generator using Plop.js
 */

import { NodePlopAPI } from "plop";
import Handlebars from "handlebars";
import { join, dirname } from "@std/path";
import type { AppConfig } from "../config/types.ts";
import { registerHelpers } from "../utils/helpers.ts";

/**
 * Create a web application generator
 */
export function createWebAppGenerator(plop: NodePlopAPI) {
  // Register custom Handlebars helpers
  registerHelpers();

  // Set template base path
  const currentDir = new URL(".", import.meta.url).pathname;
  const templateBasePath = join(currentDir, "../templates/web");

  plop.setGenerator("web-app", {
    description: "Generate a web application",
    prompts: [],
    actions: (data) => {
      const config = data as unknown as AppConfig;
      const actions: any[] = [];

      // Add action to copy and render template files
      const templateFiles = [
        // Handlebars templates (will be rendered)
        { src: "package.json.hbs", dest: "package.json" },
        { src: "index.html.hbs", dest: "index.html" },
        { src: ".env.hbs", dest: ".env" },
        { src: ".env.production.hbs", dest: ".env.production" },
        { src: "vite.config.ts.hbs", dest: "vite.config.ts" },
        { src: "tsconfig.app.json.hbs", dest: "tsconfig.app.json" },
        { src: "src/env.ts.hbs", dest: "src/env.ts" },
        { src: "src/routes/+index.tsx.hbs", dest: "src/routes/+index.tsx" },

        // Static files (will be copied as-is)
        { src: "tsconfig.json", dest: "tsconfig.json", static: true },
        { src: "tsconfig.node.json", dest: "tsconfig.node.json", static: true },
        { src: "eslint.config.js", dest: "eslint.config.js", static: true },
        { src: ".gitignore", dest: ".gitignore", static: true },
        { src: "src/main.tsx", dest: "src/main.tsx", static: true },
        { src: "src/index.css", dest: "src/index.css", static: true },
        { src: "src/routes/root.tsx", dest: "src/routes/root.tsx", static: true },
      ];

      // Conditionally add Electron files
      if (config.type === 'web' && config.config.electron?.enabled) {
        // Add Electron config templates
        templateFiles.push(
          { src: "electron.vite.config.ts.hbs", dest: "electron.vite.config.ts" },
          { src: "electron-builder.yml.hbs", dest: "electron-builder.yml" },
        );

        // Add Electron source files
        templateFiles.push(
          { src: "electron/main/index.ts", dest: "electron/main/index.ts", static: true },
          { src: "electron/preload/index.ts", dest: "electron/preload/index.ts", static: true },
          { src: "electron/preload/index.d.ts", dest: "electron/preload/index.d.ts", static: true },
        );

        // Use Electron-aware App.tsx
        templateFiles.push(
          { src: "src/App.electron.tsx", dest: "src/App.tsx", static: true },
        );
      } else {
        // Use standard App.tsx
        templateFiles.push(
          { src: "src/App.tsx", dest: "src/App.tsx", static: true },
        );
      }

      for (const file of templateFiles) {
        const sourcePath = join(templateBasePath, file.src);
        const destPath = join(config.outputDir, file.dest);

        if (file.static) {
          // Copy static file as-is
          actions.push({
            type: "add",
            path: destPath,
            templateFile: sourcePath,
            skipIfExists: true,
          });
        } else {
          // Render template with config data
          actions.push({
            type: "add",
            path: destPath,
            templateFile: sourcePath,
            data: config,
            skipIfExists: true,
          });
        }
      }

      return actions;
    },
  });

  return plop.getGenerator("web-app");
}
