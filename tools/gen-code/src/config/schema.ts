/**
 * Zod validation schemas for gen-app configuration
 */
import { z } from 'zod';

/**
 * Package configuration schema
 */
const PackageConfigSchema = z.object({
  name: z
    .string()
    .regex(/^@[a-z0-9-]+\/[a-z0-9-]+$/, {
      message: 'Package name must be in format @scope/name',
    })
    .describe('Package name in format @scope/name'),
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/, {
      message: 'Version must be in semver format (e.g., 0.0.0)',
    })
    .default('0.0.0')
    .describe('Package version in semver format'),
  description: z.string().optional().describe('Package description'),
  private: z.boolean().default(true).describe('Whether package is private'),
});

/**
 * HTML configuration schema
 */
const HtmlConfigSchema = z.object({
  title: z.string().min(1, 'HTML title is required').describe('Page title'),
  favicon: z.string().default('/vite.svg').describe('Favicon path'),
  lang: z.string().default('en').describe('Language code'),
});

/**
 * Environment configuration schema
 */
const EnvironmentConfigSchema = z.object({
  development: z
    .record(z.string())
    .describe('Development environment variables'),
  production: z.record(z.string()).describe('Production environment variables'),
});

/**
 * Router configuration schema
 */
const RouterConfigSchema = z
  .object({
    routesDir: z
      .string()
      .default('./src/routes')
      .describe('Routes directory path'),
    outputFile: z
      .string()
      .default('./routes.ts')
      .describe('Output file path for generated routes'),
  })
  .optional();

/**
 * Index route configuration schema
 */
const IndexRouteConfigSchema = z
  .object({
    title: z.string().optional().describe('Index route title'),
    description: z.string().optional().describe('Index route description'),
  })
  .optional();

/**
 * Electron configuration schema
 */
const ElectronConfigSchema = z
  .object({
    enabled: z.boolean().default(false).describe('Enable Electron support'),
    appId: z
      .string()
      .default('com.electron.app')
      .describe('Electron app ID'),
    productName: z
      .string()
      .optional()
      .describe('Product name for Electron (defaults to package name)'),
  })
  .optional();

/**
 * App settings schema
 */
const AppSettingsSchema = z.object({
  package: PackageConfigSchema,
  html: HtmlConfigSchema,
  env: EnvironmentConfigSchema,
  alias: z
    .record(z.string())
    .default({ '~/': './src/' })
    .describe('Path aliases'),
  router: RouterConfigSchema,
  indexRoute: IndexRouteConfigSchema,
  electron: ElectronConfigSchema,
});

/**
 * Web App configuration schema
 */
export const WebAppConfigSchema = z.object({
  name: z
    .string()
    .regex(/^[a-z0-9-]+$/, {
      message: 'Application name must be lowercase with hyphens',
    })
    .describe('Application name (lowercase-with-hyphens)'),
  type: z
    .literal('web')
    .describe('Application type'),
  outputDir: z
    .string()
    .regex(/^apps\/[a-z0-9-]+$/, {
      message: 'Output directory must be in format apps/app-name',
    })
    .describe('Output directory path'),
  config: AppSettingsSchema,
});

/**
 * Feature Package i18n configuration schema
 */
const FeatureI18nConfigSchema = z.object({
  namespace: z
    .string()
    .regex(/^@feature\/[a-z0-9-]+$/, {
      message: 'i18n namespace must be in format @feature/xxx',
    })
    .describe('i18n namespace (e.g., @feature/auth)'),
});

/**
 * Feature Package API configuration schema
 */
const FeatureApiConfigSchema = z.object({
  includeHttp: z
    .boolean()
    .default(true)
    .describe('Include HTTP API module'),
  includeWebSocket: z
    .boolean()
    .default(false)
    .describe('Include WebSocket API module'),
}).optional();

/**
 * Feature Package configuration schema
 */
export const FeaturePackageConfigSchema = z.object({
  name: z
    .string()
    .regex(/^[a-z0-9-]+$/, {
      message: 'Package name must be lowercase with hyphens',
    })
    .describe('Package name (lowercase-with-hyphens)'),
  type: z
    .literal('feature-package')
    .describe('Package type'),
  outputDir: z
    .string()
    .regex(/^packages\/feature-[a-z0-9-]+$/, {
      message: 'Output directory must be in format packages/feature-xxx',
    })
    .describe('Output directory path'),
  config: z.object({
    package: z.object({
      name: z
        .string()
        .regex(/^@feature\/[a-z0-9-]+$/, {
          message: 'Package name must be in format @feature/xxx',
        })
        .describe('Package name in format @feature/xxx'),
      version: z
        .string()
        .regex(/^\d+\.\d+\.\d+$/, {
          message: 'Version must be in semver format (e.g., 0.0.1)',
        })
        .default('0.0.1')
        .describe('Package version in semver format'),
      description: z
        .string()
        .describe('Package description'),
      private: z
        .boolean()
        .default(true)
        .describe('Whether package is private'),
    }),
    i18n: FeatureI18nConfigSchema,
    api: FeatureApiConfigSchema,
  }),
});

/**
 * App configuration schema (discriminated union)
 */
export const AppConfigSchema = z.discriminatedUnion('type', [
  WebAppConfigSchema,
  FeaturePackageConfigSchema,
]);

/**
 * Root configuration schema
 */
export const ConfigSchema = z
  .object({
    version: z
      .string()
      .regex(/^\d+\.\d+$/, {
        message: 'Version must be in format X.Y',
      })
      .describe('Configuration version'),
    packages: z
      .array(AppConfigSchema)
      .min(1, 'At least one package must be defined')
      .optional()
      .describe('Array of packages to generate (apps or feature packages)'),
    // Keep 'apps' for backward compatibility
    apps: z
      .array(AppConfigSchema)
      .optional()
      .describe('Deprecated: use "packages" instead'),
  })
  .refine(
    (data) => {
      // At least one of 'packages' or 'apps' must be defined
      return (data.packages && data.packages.length > 0) || (data.apps && data.apps.length > 0);
    },
    {
      message: 'At least one of "packages" or "apps" must be defined with at least one item',
    }
  );

/**
 * Inferred types from schemas
 */
export type PackageConfig = z.infer<typeof PackageConfigSchema>;
export type HtmlConfig = z.infer<typeof HtmlConfigSchema>;
export type EnvironmentConfig = z.infer<typeof EnvironmentConfigSchema>;
export type RouterConfig = z.infer<typeof RouterConfigSchema>;
export type IndexRouteConfig = z.infer<typeof IndexRouteConfigSchema>;
export type ElectronConfig = z.infer<typeof ElectronConfigSchema>;
export type AppSettings = z.infer<typeof AppSettingsSchema>;
export type WebAppConfig = z.infer<typeof WebAppConfigSchema>;
export type FeatureI18nConfig = z.infer<typeof FeatureI18nConfigSchema>;
export type FeatureApiConfig = z.infer<typeof FeatureApiConfigSchema>;
export type FeaturePackageConfig = z.infer<typeof FeaturePackageConfigSchema>;
export type AppConfig = z.infer<typeof AppConfigSchema>;
export type Config = z.infer<typeof ConfigSchema>;

/**
 * Parse and validate configuration
 */
export function parseConfig(data: unknown): Config {
  return ConfigSchema.parse(data);
}

/**
 * Safely parse configuration and return result
 */
export function safeParseConfig(data: unknown) {
  return ConfigSchema.safeParse(data);
}
