import { defineConfig } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { BASE } from './site.config.ts';

export default defineConfig({
  plugins: [reactRouter()],
  base: BASE,
  server: { port: 3000, open: true },
});
