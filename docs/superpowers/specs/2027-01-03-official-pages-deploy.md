# 改用 GitHub 官方的 Pages 部署

## 為什麼

原本 `deploy` job 重新安裝、重新 build 一次，再用第三方的 `peaceiris/actions-gh-pages` 把產出推到 `gh-pages` 分支，因此需要 repo 的寫入權限，部署的也不是 `check` 測過的那一份。

## 做法

考慮過的：

1. 維持 `peaceiris`，只讓 `deploy` 沿用 `check` 的產出：仍依賴第三方 action 與 repo 寫入權限。
2. 改用官方的 `actions/upload-pages-artifact` + `actions/deploy-pages`（採用）：一次解掉第三方 action、重複 build、寫入權限、`gh-pages` 分支四件事。

採用 2：

- `check` job build 完，只有 push 到 `master` 時上傳 `my-app/build/client`。
- `deploy` job 不 checkout、不 build，只部署那份產出；權限是 `pages: write` 與 `id-token: write`，環境是 `github-pages`。
- repo 的 Pages 設定由「`gh-pages` 分支」改成「GitHub Actions」。

## 不做

- Actions 用 commit SHA 固定版本：先不做。
- 自訂網域：需要先有網域。
- 刪除 `gh-pages` 分支：之後用不到，刪不刪另外決定。

## 切換順序

PR 的 CI 通過後，先改 Pages 設定，再 merge。改設定後到新部署完成前，網站維持最後一次部署的內容。

## 驗證

- merge 後 `check` 與 `deploy` 都成功
- 正式站各頁 200、不存在的網址 404、sitemap 與圖檔正常
