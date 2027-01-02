# CLAUDE.md

## 目標

這是我的個人網站，希望可以放個人履歷、個人筆記、相片集等等功能

## 限制和規則

- 請依照第一性原理開發
- 不過度設計、不過度抽象、不重造工具
- 每次完成 spec 或 plan 後，記得更新相關文件
- 新增或修改網站內容（首頁文字、筆記）前，先讀 `docs/content-guide.md`
- 該專案需要放在 github page 上

## 開發習慣

### 一件事的流程

1. 待辦記在 `todo.md`，從裡面挑要做的項目；一次只做一項。
2. 先討論再動手：列出做法與取捨並附上建議，由我選。選項用分段與短清單，不用寬表格（終端機會跑版）。版面類的決定先給我看畫面。
3. 寫成設計文件 `docs/superpowers/specs/YYYY-MM-DD-<主題>.md`，我核准後才開始改。較大的改動再加一份 `docs/superpowers/plans/` 的實作計畫。
4. 開分支實作，不直接在 `master` 上改。分支名稱用 `feat/`、`fix/`、`chore/`、`style/` 開頭。
5. 開 PR，CI 通過後 merge（merge commit，合併後刪掉分支），再確認部署成功、正式站真的更新了。
6. 做完的項目在 `todo.md` 勾選並寫上怎麼解的；過程中發現但沒處理的事也記進去。

多項不相關的改動各自一個小 PR，不要合成一包。

### Commit 與 PR

- 一個邏輯改動一個 commit，訊息格式 `<type>: <繁體中文描述>`（`feat`、`fix`、`chore`、`style`、`test`、`docs`、`ci`、`content`）。
- 改 code 的同一個 commit 內同步更新 `my-app/README.md`、`todo.md`、相關 spec。
- commit 前看過 `git status`，不用 `git add -A`：build 產出與工具暫存檔不進 repo。
- PR 內文寫做了什麼、代價、怎麼驗證的，沒驗證到的部分也要寫。

### 實作與驗證

- 先寫測試並看它失敗，再實作。
- push 前在 `my-app/` 跑過 `npm run lint`、`npm run typecheck`、`npm test`、`npm run build`。
- 會影響畫面或網址的改動，用 `npm run preview`（模擬 GitHub Pages 的子路徑）在本機看過。
- 回報時分清楚「驗證過的」與「沒驗證的」，不把沒看過的說成沒問題。

### 要先問我的事

- 新增或移除依賴套件、刪除頁面或功能、架構層級的選擇。
- 建立分支、commit、push、merge（已核准的 spec 範圍內可以直接做）。

### 公開 repo 的注意事項

- 這個 repo 與網站都是公開的。公司專案相關的內容照 `docs/content-guide.md` 的規則，不寫客戶名稱、內部代號、主機與網域等資訊；commit message 與 PR 內文也一樣。
- 會因環境而變的網址放環境變數（例如 `VITE_SITE_ORIGIN`），不寫死在程式裡。
- 用 `gh` 操作這個 repo 時使用 repo 擁有者的帳號，不更動電腦上全域登入的帳號。
