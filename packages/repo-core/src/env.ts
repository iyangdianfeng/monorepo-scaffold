/// <reference types="vite/client" />

/** API 基础 URL */
export const BASE_API_URL: string = import.meta.env.VITE_STOAT_API_URL ?? "";

/** 是否为开发环境 */
export const IS_DEV = import.meta.env.DEV;

/** 是否为生产环境 */
export const IS_PROD = import.meta.env.PROD;