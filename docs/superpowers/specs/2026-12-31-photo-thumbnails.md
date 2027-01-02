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

## 後續：格狀頁加 srcset（2027-01-03）

手機單欄時一張圖佔滿螢幕寬，高解析度螢幕需要超過 640px 的圖，縮圖會略軟。

- `Photo` 多一個 `thumbSrcSet`，`photos.ts` 每張多一行 import：`?w=640;1280&format=webp&withoutEnlargement&as=srcset`。原圖不到 1280px 寬的不放大，清單裡寫實際寬度。
- 只有格狀頁用 `srcset` 與 `sizes`（跟欄數斷點一致）。封面與 Lightbox 底部那排顯示尺寸小，維持 640px。
- 代價：高解析度螢幕會改抓大的那張（41–107 KB），格狀頁在這類螢幕上約 440 KB，仍遠小於原圖的 1.4 MB；一般螢幕不變。
