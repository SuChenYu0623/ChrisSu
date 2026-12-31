import { join } from 'node:path';
import type { Config } from '@react-router/dev/config';
import { BASE } from './site.config.ts';
import { postbuild } from './scripts/postbuild.ts';
import { allPaths, pageTitles } from './src/lib/sitePaths.ts';

export default {
  appDirectory: 'src',
  basename: BASE,
  // 沒有執行時的伺服器：build 時把每一頁渲染成 HTML
  ssr: false,
  prerender: allPaths(),
  buildEnd({ reactRouterConfig }) {
    postbuild({
      clientDir: join(reactRouterConfig.buildDirectory, 'client'),
      base: BASE,
      paths: allPaths(),
      expectedText: pageTitles(),
      origin: process.env.VITE_SITE_ORIGIN,
    });
  },
} satisfies Config;
