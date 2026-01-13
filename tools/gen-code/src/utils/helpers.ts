/**
 * Custom Handlebars helper functions for template transformations
 */
import Handlebars from 'handlebars';

/**
 * Convert string to camelCase
 * Example: "my-app-name" -> "myAppName"
 */
function camelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, char) => (char ? char.toUpperCase() : ''))
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

/**
 * Convert string to PascalCase
 * Example: "my-app-name" -> "MyAppName"
 */
function pascalCase(str: string): string {
  const camel = camelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

/**
 * Convert string to kebab-case
 * Example: "MyAppName" -> "my-app-name"
 */
function kebabCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}

/**
 * JSON stringify with formatting
 * Example: {key: "value"} -> "{\n  \"key\": \"value\"\n}"
 */
function json(obj: unknown, indent = 2): string {
  return JSON.stringify(obj, null, indent);
}

/**
 * Equality comparison helper
 * Example: {{#if (eq type "admin")}}...{{/if}}
 */
function eq(a: unknown, b: unknown): boolean {
  return a === b;
}

/**
 * Register all custom Handlebars helpers
 */
export function registerHelpers(): void {
  Handlebars.registerHelper('camelCase', camelCase);
  Handlebars.registerHelper('pascalCase', pascalCase);
  Handlebars.registerHelper('kebabCase', kebabCase);
  Handlebars.registerHelper('json', json);
  Handlebars.registerHelper('eq', eq);
}

/**
 * Export individual helpers for testing
 */
export const helpers = {
  camelCase,
  pascalCase,
  kebabCase,
  json,
  eq,
};
