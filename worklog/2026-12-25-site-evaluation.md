# 2026-12-25 個人網站全站評估

## 做了什麼

- 本機啟動 `my-app`（Vite dev server），用 Claude in Chrome 實際操作 About / Notes / Tools / Photos 四個頁面，含深色模式、Lightbox 鍵盤操作、兩個工具的正常與異常輸入、不存在的路由。
- 讀過主要原始碼、CI / Deploy workflow、`npm audit`、production build 產出。
- 手機寬度沒有實測到（Chrome 視窗縮不到手機寬），只從 CSS 斷點確認各頁有寫 RWD。

## 結論

### 實測到的 bug

- 筆記目錄（TOC）連結是 `#標題`，在 HashRouter 下會被當成路由，點了跳回 About。
- 筆記標題 id 在 render 時用 slugger 產生，重複 render 後 id 會變成 `-1`、`-3`，和 TOC 對不上。
- 沒標語言的 code block 被當成 inline code，逐行顯示。
- 重複元素工具：值含 `:`（例如 URL）或單引號字串就解析失敗；失敗時畫面沒有任何提示，還留著上一次結果。
- cookie 差異工具：只認 `; ` 分隔，`b=2;c=3` 會被當成一個 cookie。
- `/tools/不存在` 是空白頁。

### 內容

- 33 篇筆記有 31 篇只有「待補」，是目前最大的產品問題。

### 視覺與 UX

- 工具頁輸入框寫死灰色 `#9d9d9d`，看起來像停用狀態，深色模式下突兀；`TextArea` 還在用舊的 `--color-*` 變數。
- 工具頁欄位名稱直接是變數名（code1、code2、Repeat、notRepeat），按鈕一個叫 Submit 一個叫 Parse。
- 工具頁的複製用 `alert()`，筆記頁的複製是按鈕內提示，兩套行為。
- 筆記搜尋只比對標題。

### 安全性

- 純靜態站，無後端、無密鑰，風險低。
- `npm audit` 10 個弱點，主要來自沒在用的 `react-syntax-highlighter` 與舊版 `react-router-dom`。
- 生日完整日期公開在 About。

### 架構與建置

- `dist` 12 MB、344 個檔案：shiki 用完整版，所有語言都被打包成 chunk；主 bundle 563 kB。
- 未使用：`react-syntax-highlighter`、`DefaultImage`、`src/images` 多數圖檔、Gamja Flower 字型。
- `manifest.json` 還是 CRA 預設內容；沒有任何測試。

### 部署

- Deploy 與 CI 各自在 push master 時觸發，lint 失敗也照樣部署。
- Node 20 已過 EOL。

## 下一步

- 由 Chris 決定優先順序（先修 bug、先補內容、或先整理視覺），再進 spec。
