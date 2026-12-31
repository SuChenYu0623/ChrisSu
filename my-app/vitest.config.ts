import { defineConfig } from 'vitest/config';
import { BASE } from './site.config.ts';

// 測試不載入 React Router 的 Vite plugin：它只處理路由模組的 build
export default defineConfig({
  base: BASE,
  test: { include: ['{src,scripts}/**/*.test.{ts,tsx}'] },
});
