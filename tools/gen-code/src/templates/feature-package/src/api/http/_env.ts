/**
 * API 环境配置
 * 
 * 定义 API 基础 URL 和环境变量
 */

// @ts-expect-error - Vite env variables
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const env = {
  apiUrl: API_BASE_URL,
  // @ts-expect-error - Vite env variables
  isDevelopment: import.meta.env.DEV,
  // @ts-expect-error - Vite env variables
  isProduction: import.meta.env.PROD,
};
