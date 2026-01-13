/**
 * OpenAPI Parser Module
 * Parses OpenAPI YAML/JSON files and resolves $ref references
 */

import SwaggerParser from "@apidevtools/swagger-parser";
import { logger } from "./logger.ts";

// OpenAPI v3 type definitions
export interface ParsedOpenAPI {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  servers?: Array<{ url: string; description?: string }>;
  paths?: Record<string, PathItemObject>;
  components?: {
    schemas?: Record<string, SchemaObject>;
  };
}

export interface PathItemObject {
  get?: OperationObject;
  post?: OperationObject;
  put?: OperationObject;
  patch?: OperationObject;
  delete?: OperationObject;
  options?: OperationObject;
  head?: OperationObject;
}

export interface OperationObject {
  operationId?: string;
  summary?: string;
  description?: string;
  parameters?: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses: Record<string, ResponseObject>;
}

export interface ParameterObject {
  name: string;
  in: "query" | "path" | "header" | "cookie";
  required?: boolean;
  schema?: SchemaObject;
  description?: string;
}

export interface RequestBodyObject {
  required?: boolean;
  content?: Record<string, MediaTypeObject>;
}

export interface ResponseObject {
  description: string;
  content?: Record<string, MediaTypeObject>;
}

export interface MediaTypeObject {
  schema?: SchemaObject;
}

export interface SchemaObject {
  type?: "string" | "number" | "integer" | "boolean" | "array" | "object";
  format?: string;
  properties?: Record<string, SchemaObject>;
  items?: SchemaObject;
  required?: string[];
  enum?: unknown[];
  default?: unknown;
  description?: string;
  nullable?: boolean;
  // x-zod extensions
  [key: string]: unknown;
}

/**
 * Parse and dereference OpenAPI file
 */
export async function parseOpenAPI(filePath: string): Promise<ParsedOpenAPI> {
  try {
    logger.debug(`Parsing OpenAPI file: ${filePath}`);

    // Parse and dereference all $ref pointers
    const api = (await SwaggerParser.dereference(filePath)) as ParsedOpenAPI;

    logger.debug(`Successfully parsed OpenAPI v${api.openapi}`);
    logger.debug(`API Title: ${api.info.title}`);
    logger.debug(`API Version: ${api.info.version}`);

    return api;
  } catch (error) {
    logger.error("Failed to parse OpenAPI file", error as Error);
    throw error;
  }
}

/**
 * Extract all schema definitions from components
 */
export function extractSchemas(api: ParsedOpenAPI): Record<string, SchemaObject> {
  const schemas = api.components?.schemas || {};
  const result: Record<string, SchemaObject> = {};

  for (const [name, schema] of Object.entries(schemas)) {
    // Filter out reference objects (they should already be dereferenced)
    if (schema && typeof schema === "object") {
      result[name] = schema as SchemaObject;
    }
  }

  logger.debug(`Extracted ${Object.keys(result).length} schemas`);
  return result;
}

/**
 * Extract all operations (endpoints) from paths
 */
export interface Operation {
  path: string;
  method: string;
  operationId: string;
  summary?: string;
  description?: string;
  parameters?: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses: Record<string, ResponseObject>;
}

export function extractOperations(api: ParsedOpenAPI): Operation[] {
  const operations: Operation[] = [];

  if (!api.paths) {
    return operations;
  }

  for (const [path, pathItem] of Object.entries(api.paths)) {
    if (!pathItem) continue;

    const methods = ["get", "post", "put", "patch", "delete", "options", "head"] as const;

    for (const method of methods) {
      const operation = pathItem[method];
      if (!operation) continue;

      operations.push({
        path,
        method: method.toUpperCase(),
        operationId: operation.operationId || `${method}_${path.replace(/\//g, "_")}`,
        summary: operation.summary,
        description: operation.description,
        parameters: operation.parameters,
        requestBody: operation.requestBody,
        responses: operation.responses,
      });
    }
  }

  logger.debug(`Extracted ${operations.length} operations`);
  return operations;
}

/**
 * Extract x-zod-* extensions from schema
 */
export interface ZodExtensions {
  format?: string;
  min?: number;
  max?: number;
  email?: boolean;
  url?: boolean;
  uuid?: boolean;
  regex?: string;
  refine?: string;
  [key: string]: unknown;
}

export function extractZodExtensions(schema: SchemaObject): ZodExtensions {
  const extensions: ZodExtensions = {};

  for (const [key, value] of Object.entries(schema)) {
    if (key.startsWith("x-zod-")) {
      const zodKey = key.replace("x-zod-", "");
      extensions[zodKey] = value;
    }
  }

  return extensions;
}

/**
 * Get JSON Schema from request body
 */
export function getRequestBodySchema(
  requestBody: RequestBodyObject | undefined,
): SchemaObject | undefined {
  if (!requestBody?.content) return undefined;

  const jsonContent = requestBody.content["application/json"];
  if (!jsonContent?.schema) return undefined;

  return jsonContent.schema;
}

/**
 * Get JSON Schema from response
 */
export function getResponseSchema(
  response: ResponseObject | undefined,
): SchemaObject | undefined {
  if (!response?.content) return undefined;

  const jsonContent = response.content["application/json"];
  if (!jsonContent?.schema) return undefined;

  return jsonContent.schema;
}

/**
 * Parse OpenAPI file without dereferencing (to preserve $ref)
 */
export async function parseOpenAPIWithRefs(filePath: string): Promise<any> {
  try {
    logger.debug(`Parsing OpenAPI file (preserving refs): ${filePath}`);
    const api = await SwaggerParser.parse(filePath);
    logger.debug(`Successfully parsed OpenAPI with refs preserved`);
    return api;
  } catch (error) {
    logger.error("Failed to parse OpenAPI file", error as Error);
    throw error;
  }
}

/**
 * Extract schema reference name from $ref string
 * Example: "#/components/schemas/User" -> "User"
 */
export function extractSchemaRefName(ref: string): string | null {
  const match = ref.match(/#\/components\/schemas\/(.+)$/);
  return match ? match[1] : null;
}
