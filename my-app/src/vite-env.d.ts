/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 正式站的網域，例如 https://example.github.io；沒設定時不輸出完整網址 */
  readonly VITE_SITE_ORIGIN?: string;
}
