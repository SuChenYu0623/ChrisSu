# 相簿縮圖

## 為什麼

相簿格狀頁、封面與 Lightbox 底部那排小圖都直接載入原圖（每張 98–370 KB，6 張共約 1.4 MB），而它們在畫面上只有幾百像素寬。

## 做法

考慮過兩種：

1. 手動產一次縮圖放進 repo，不加依賴：之後每加一張照片都要多做一步。
2. 新增開發依賴 `vite-imagetools`，build 時自動產生。**採用**：加照片只要放原圖。

`vite-imagetools` 12.x 要求 Vite 8 以上，仍在維護；底下用 `sharp`，只在 build 時執行，不進正式站的程式。

## 設計

- `Photo` 多一個 `thumb`。`photos.ts` 每張照片多一行 import：原圖路徑加 `?w=640&format=webp`。
- 格狀頁、相簿封面、Lightbox 底部那排用 `thumb`；Lightbox 大圖用 `src`。
- `vite.config.ts` 與 `vitest.config.ts` 都載入 `imagetools()`；`vite-env.d.ts` 宣告這種 import 的型別。
- 寬高仍然手寫，這次不動。

## 結果

6 張縮圖 14–50 KB，合計約 181 KB。

## 驗收

- lint、typecheck、test、build 全過
- 元件測試：格狀頁、封面、底部那排用縮圖，大圖用原圖
- 預先渲染的相簿 HTML 裡是 `.webp`
