# 首頁年資自動計算

## 為什麼

首頁的「4 年 5 個月」寫死在 Hero 說明與 About 卡片兩處，每個月要手動改，忘了就是錯的。

## 做法

考慮過兩種：

1. 各段工作期間加總，進行中的算到上個月。**採用**：空檔不會被算進去，結果與原本手寫的數字一致。
2. 從第一份工作的起始月算到今天：只要一個日期，但有空檔時會多算。

## 設計

- `Experience` 加上 `kind`（`work` / `education`）、`start`、`end`（`YYYY-MM`，進行中的不寫 `end`）；拿掉手寫的 `period`，顯示文字由 `formatPeriod` 產生。
- `Profile.experienceLength` 拿掉；`description` 不再含年資，由頁面在最前面接上。
- `lib/experience.ts`：`workMonths(items, now)`、`formatDuration(months)`、`formatPeriod(item)`，都是純函式。
  - 已結束的那段含頭尾兩個月；進行中的算到上個月；只有 `work` 計入。
  - 剛好整年顯示「N 年」，不滿一年顯示「N 個月」。
- `ExperienceLength` 元件：HTML 裡是 build 當天算的值；瀏覽器接手後重新掛載，用當下日期再算一次。久沒部署時訪客看到的仍是對的，搜尋引擎看到的最多落後到上次部署。

## 驗收

- lint、typecheck、test、build 全過
- 2026-12 顯示「4 年 5 個月」，2027-01 起顯示「4 年 6 個月」
- HTML 過期時瀏覽器會換成當下的值，且沒有 hydration 錯誤（有測試）
