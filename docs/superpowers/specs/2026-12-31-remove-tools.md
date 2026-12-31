# 移除 Tools 頁

## 為什麼

網站的定位是作品集與筆記。兩個工具（檢查重複元素、檢查 cookie 差異）跟定位無關，擁有者也認為沒什麼用，卻佔主導覽一格，還要持續維護與測試。

## 做法

考慮過三種：

1. 整頁刪除。**採用。**
2. 留著但移出主導覽：仍要維護與測試。
3. 維持現狀：沒解決問題。

## 範圍

刪除：

- 導覽列的 Tools 項目
- `pages/ToolsPage/`、四個工具路由模組、`routes.ts` 的 `tools` 區段
- `data/tools.ts`、`ToolEntry` 型別
- `lib/cookieDiff`、`lib/findDuplicates` 與測試
- `TextArea` 元件、`CopyButton` 的 `prominent` prop（都只有工具在用）
- `sitePaths.ts` 的三個工具網址（sitemap 從 33 頁變 30 頁）

保留：

- `CopyButton`（程式碼區塊在用）、`--app-danger`（複製失敗的顏色）
- 2026-12-25 的工具頁設計與計畫文件（歷史紀錄）

不做轉址：`/tools/…` 與舊的 `#/tools/…` 顯示「找不到這個頁面」。

## 驗收

- lint、typecheck、test、build 全過
- 導覽列剩 About、Projects、Notes、Photos
- `/tools/` 顯示找不到，其他頁面不受影響

## 還原

程式在 git 歷史裡，還原這次的 merge commit 即可。
