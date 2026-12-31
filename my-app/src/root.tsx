import type { ReactNode } from 'react';
import { Links, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse } from 'react-router';
import type { Route } from './+types/root';
import { NavigationBar } from './components/NavigationBar';
import { NotFound } from './components/NotFound';
import { navItems } from './data/nav';
import { SITE_TITLE } from './lib/pageMeta';
import './styles/globals.css';
import './styles/tokens.css';

const ICON = `${import.meta.env.BASE_URL}home_icon.jpg`;

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-Hant">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <link rel="icon" href={ICON} />
        <link rel="apple-touch-icon" href={ICON} />
        <link rel="manifest" href={`${import.meta.env.BASE_URL}manifest.json`} />
        <Links />
      </head>
      <body>
        <noscript>You need to enable JavaScript to run this app.</noscript>
        <div id="root">
          <NavigationBar items={navItems} />
          <div className="App-content">{children}</div>
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

// 404.html（SPA fallback）在 JS 接手前顯示的內容：先給分頁一個標題
export function HydrateFallback() {
  return <title>{SITE_TITLE}</title>;
}

/** 找不到頁面時顯示找不到；chunk 載入失敗或 render 出錯時顯示訊息與重新載入按鈕 */
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  console.error('Page failed to render:', error);
  return (
    <div role="alert" className="App-error">
      <p>頁面載入失敗，可能是網路中斷或網站剛更新。</p>
      <button type="button" onClick={() => window.location.reload()}>
        重新載入
      </button>
    </div>
  );
}
