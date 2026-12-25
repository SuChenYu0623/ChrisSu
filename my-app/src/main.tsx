import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import './styles/tokens.css';

// 部署後舊分頁會抓不到舊 hash 的 chunk：重新載入一次拿新版。
// 10 秒內只重載一次，避免 chunk 真的壞掉時無限重載。
window.addEventListener('vite:preloadError', () => {
  const key = 'chunk-reload-at';
  const last = Number(window.sessionStorage.getItem(key) ?? 0);
  if (Date.now() - last < 10_000) return;
  window.sessionStorage.setItem(key, String(Date.now()));
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
