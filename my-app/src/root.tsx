import type { ReactNode } from 'react';
import { Links, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse } from 'react-router';
import type { Route } from './+types/root';
import { NavigationBar } from './components/NavigationBar';
import { NotFound } from './components/NotFound';
import { navItems } from './data/nav';
import { initTheme } from './hooks/useTheme';
import { legacyHashToPath } from './lib/legacyHash';
import { SITE_TITLE } from './lib/pageMeta';
import './styles/globals.css';
import './styles/tokens.css';

const ICON = `${import.meta.env.BASE_URL}home_icon.jpg`;

// 要在畫面出現前執行的兩件事，所以放成 <head> 的行內 script：
// 1. 舊的 #/… 連結轉到新網址（站已經開著時貼上舊連結只會觸發 hashchange，所以也要聽）
// 2. 設好主題，避免深色模式先閃一下淺色
const HEAD_SCRIPT = `(function(){function go(){var p=(${legacyHashToPath.toString()})(location.hash);if(p===null)return false;location.replace(${JSON.stringify(
  import.meta.env.BASE_URL,
)}+p);return true}if(go())return;addEventListener('hashchange',go);(${initTheme.toString()})()})()`;

export function Layout({ children }: { children: ReactNode }) {
  return (
    // data-theme 由行內 script 設定，React 不知道這個屬性
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <link rel="icon" href={ICON} />
        <link rel="apple-touch-icon" href={ICON} />
        <link rel="manifest" href={`${import.meta.env.BASE_URL}manifest.json`} />
        {/* 兩邊 build 的函式字串排版不同（壓縮與否），內容等價 */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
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
