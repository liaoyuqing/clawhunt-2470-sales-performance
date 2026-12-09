/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * CSP 由构建期环境变量拼装，仓库内不写死任何后端主机名：
 * - VITE_API_ORIGIN：真实后端源（如接口网关），留空表示同源；
 * - 其余指令固定为最小集，脚本与样式保留 inline 以兼容 TDesign 与开发态热更新。
 */
function cspPlugin(apiOrigin: string): Plugin {
  const extra = apiOrigin ? ' ' + apiOrigin : '';
  const policy = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:" + extra,
    "font-src 'self' data:",
    "connect-src 'self'" + extra,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'clawhunt-inject-csp',
    transformIndexHtml(html: string) {
      return html.replace('__CSP_POLICY__', policy);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const apiOrigin = (env.VITE_API_ORIGIN ?? '').trim();
  return {
    plugins: [react(), cspPlugin(apiOrigin)],
    server: { port: 5288 },
    preview: { port: 5288 },
    build: { outDir: 'dist', sourcemap: false },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./vitest.setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      restoreMocks: true,
    },
  };
});
