import { defineConfig } from 'vite';
import { imagetools } from 'vite-imagetools';
import { reactRouter } from '@react-router/dev/vite';
import { BASE } from './site.config.ts';

export default defineConfig({
  plugins: [reactRouter(), imagetools()],
  base: BASE,
  server: { port: 3000, open: true },
});
