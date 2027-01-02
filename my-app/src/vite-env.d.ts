/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 正式站的網域，例如 https://example.github.io；沒設定時不輸出完整網址 */
  readonly VITE_SITE_ORIGIN?: string;
}

// vite-imagetools：帶圖片處理參數的 import 會得到處理後檔案的網址
declare module '*&format=webp' {
  const src: string;
  export default src;
}
declare module '*&as=srcset' {
  const srcset: string;
  export default srcset;
}
