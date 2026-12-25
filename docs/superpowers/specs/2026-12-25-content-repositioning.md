# 內容重新定位：AI 應用 / 數據工程

日期：2026-12-25

## 意圖

網站的讀者是面試官與同行。現在首頁自我介紹寫的是爬蟲與全端，往下看到的卻是幾年前的 React 小作品和 31 篇只有「待補」的筆記，讀完得不到任何結論。

這一輪把內容換成能支撐新定位的東西：

> **AI 應用 / 數據工程（ETL + Data Mart）**

爬蟲與後端不再是主軸：爬蟲太耗人，未來也不打算只做後端。爬蟲仍然要列出來，自成一篇，但排在兩條主軸之後；後端收進數據工程那篇當其中一段。

## 目標

- 面試官花兩三分鐘，能看出「這個人做 AI 應用與數據工程，而且有數字」。
- 同類工作統整成一篇，不逐專案列流水帳。
- 站上只留寫完的內容。

## 非目標

- Tools 頁不動（之後可能拿掉，另案）。
- Photos 頁不動。
- 不新增依賴套件，不改路由架構。
- 不為了補技能缺口去開新的個人專案。
- `todo.md` 裡的 SEO、視覺、部署項目不在這輪。

## 反目標

做到以下任何一項，就算技術上完成也是失敗：

- 洩漏商業機密。
- 寫出履歷沒有的數字或事蹟。
- 變成專案流水帳。

## 公開內容的規則

長期有效的版本在 `docs/content-guide.md`；以下是本輪適用的內容，兩者衝突時以該文件為準。

這個 repo 與網站都是公開的，以下規則同時適用於網站內容、commit message 與本 repo 的所有文件。

1. **不寫得比履歷更具體。** 工作內容的事實與數字，唯一來源是使用者 2026-12 版履歷；公司內部文件（考核、日報、專案地圖）的內容不得引用。履歷不放進 repo；本文件第 5 節的大綱是各篇的骨架，細節以履歷為上限，履歷沒有的不寫。個人公開專案（NBA Fantasy、本網站）以其公開 repo 為來源。
2. **不出現**：客戶名稱、內部產品代號、主機與網路拓撲、合約與驗收細節、資料表與欄位的實際名稱。
3. 客戶以產業稱呼（金融業客戶、房仲業客戶）；內部產品以功能稱呼（企業盡調平台、KOL 資料產品）。
4. **資料擷取寫到履歷的層級為止**：做過哪些事、結果如何可以列（包含簽章逆向、驗證碼、反偵測這些項目名稱），但不寫成可照做的步驟，不貼相關程式碼。平台名稱可以寫。
5. 不放電話、地址、出生日期。範圍是部署出去的網站與 `my-app/` 內的資料；既有的舊 spec、plan 見「舊文件裡的出生日期」。
6. 禁用詞清單不寫進 repo。實作者對照履歷用語撰寫，使用者在 PR 逐篇確認。

雇主名稱與任職期間照履歷公開。

## 做法的選擇

| 做法 | 取捨 |
|---|---|
| **A. 照主軸統整成少數幾篇案例（採用）** | 焦點清楚，同類工作併在一起；每篇要重新組織，不能直接貼履歷 |
| B. 照履歷的六個專案各一篇 | 最省工，但與履歷重複，且正是使用者要避免的流水帳 |
| C. 整站縮成單頁履歷 | 最精簡，但沒有地方放之後的個人開發紀錄 |

使用者選 A，並指定兩條主軸、一篇非主軸的資料擷取，加個人作品。

案例文章放哪裡，是我的判斷：**沿用筆記頁的 markdown 渲染**，在筆記新增一個排在最前面的分類，首頁的卡片連過去。理由是目錄、程式碼區塊、深色模式都已經有，不必另做一頁。

## 設計

### 1. 首頁 Hero

- `tagline` 改為 `AI 應用 / 數據工程（ETL + Data Mart）`。
- `description` 改寫，草稿如下，實作時可潤飾但不得新增事實：

  > 4 年 5 個月的後端與資料擷取經驗。做產品以需求為主體，適合的情境才導入 LLM；長期以 Claude Code 協作開發，並建立無人值守的 Agentic 流程。擅長把格式各異的資料源整理成可溯源、可重跑的資料管線，從資料建模、排程回補到對外查詢一手完成。

- 「View Projects →」目前是 `<a href="#projects">`，在 HashRouter 下會被當成路由（與上一輪修掉的筆記目錄是同一類問題）。先重現，確認有問題再改成捲動到該區塊的按鈕。

### 2. About

- 移除 `Born` 卡片與 `Profile.birthday` 欄位。
- 卡片改為四張：Education、Currently、Experience（4 年 5 個月）、Certification（Claude Certified Architect – Foundations，2026/11）。
- 新增經歷時間軸，新到舊：

  | 期間 | 內容 |
  |---|---|
  | 2025/9 – 現在 | 大數據股份有限公司，資深軟體工程師 |
  | 2022/7 – 2025/8 | BigGo（樂方股份有限公司），crawler engineer |
  | 2021/9 – 2025/7 | 國立高雄科技大學 電機工程系 碩士 |
  | 2016/9 – 2021/7 | 國立高雄應用科技大學 電機工程系 學士 |

  兩筆工作各附一句話：

  - 大數據：一人完成企業盡調平台的全端開發，負責金融業 PoC 的 LLM 告警與素材生成，並自建 46 個資料源的收錄。
  - BigGo：電商數據收錄。以 Chrome Extension 與原生 JavaScript 維運約 600～700 個電商網站的資料擷取，並負責接收爬蟲資料的 API 與團隊共用的查詢工具。

  學士那筆也附一句話：大學期間以 React、React Native 開發多個網頁與 App；專題為區塊鏈藝術品交易平台（Solidity 智能合約加 web3.js），獲系上專題製作競賽佳作。

`Profile` 型別因此新增兩個欄位：`experience`（每筆含期間、單位、職稱或學位、選填的一句話）與 `certification`（字串）；`school`、`company` 保留給卡片使用。「4 年 5 個月」寫成靜態文字。

### 3. Skills

分組與順序改成跟定位一致，項目取自履歷「專長」段：

| 順序 | 組 | 項目 |
|---|---|---|
| 1 | AI / LLM | Claude Code（skill / plugin / subagent）、Agentic 流程設計、Gemini API、結構化輸出（Pydantic）、生成品質控管、YOLO / Cloud Vision OCR |
| 2 | Data Engineering | 資料建模與去重鍵、原始 / 整理分層、dbt、Airflow、Cloud Run Job + Cloud Scheduler、跨資料庫回補與同步、資料品質監控 |
| 3 | Database & Search | PostgreSQL（含 TimescaleDB）、MSSQL、MySQL、Elasticsearch、Redis、RabbitMQ |
| 4 | Backend | Python、FastAPI、Pydantic、SQLAlchemy 2.0（async）、Alembic、Pytest |
| 5 | Cloud & DevOps | GCP Cloud Run、Cloud SQL、Cloud Storage、Docker / Docker Compose、GitHub Actions、GitLab CI |
| 6 | Data Acquisition | curl-cffi / httpx / Scrapy、Playwright / Patchright、Chrome DevTools Protocol、Chrome Extension（MV3）、簽章逆向、排程與併發控制 |
| 7 | Frontend | React、TypeScript、Vite、Next.js、React Native |
| 8 | Workflow | Spec-driven development with Claude Code |

原本的 `Languages`、`Queue & Cache`、`DevOps` 三組移除，項目已併入上表；About 讀 Languages 的程式一併刪除。dbt 的依據是個人專案 NBA Fantasy。

### 4. 首頁 Projects 區塊

區塊分成兩段。第一段是新的五張卡片，依序：

| 卡片 | 連到 |
|---|---|
| AI 應用 | 案例文章 |
| 數據工程 | 案例文章 |
| 資料擷取 | 案例文章 |
| NBA Fantasy 資料倉儲 | 案例文章，並附 GitHub 連結 |
| 這個網站 | GitHub 連結 |

`Project` 型別因此調整：`githubUrl` 改為選填，新增選填的站內連結欄位。有站內連結時標題是連結（用 react-router 的 `Link`），GitHub 圖示維持獨立連結，兩者不可巢狀。

| 卡片標題 | 說明 | tags |
|---|---|---|
| AI 應用 | LLM 事件告警、合規素材生成，以及用 Claude Code 建立的無人值守查證流程。 | LLM · Agentic · Claude Code |
| 數據工程 | 把 36 個格式各異的政府資料源整理成可溯源、可重跑的資料管線，從建模、回補到對外查詢。 | ETL · PostgreSQL · Elasticsearch |
| 資料擷取 | 從 600～700 個電商站的 Chrome Extension 收錄，到高防護平台的分層擷取、排程併發與穩定性。 | Crawler · Chrome Extension · Playwright |
| NBA Fantasy 資料倉儲 | 個人專案。raw、staging、mart 三層的 PostgreSQL 資料倉儲，以 dbt 建模、每日排程更新。GitHub：`https://github.com/SuChenYu0623/nba-fantasy-analysis` | dbt · PostgreSQL · Python |
| 這個網站 | 以 spec 驅動流程與 Claude Code 開發，設計文件與計畫都在 repo 裡。GitHub：`https://github.com/SuChenYu0623/ChrisSu` | React · TypeScript · Vite |

第二段是小標「早期作品」，放現有的五張舊卡片（React 的 SocialMedia 與 Game、React Native 的 RandomSelectMealApp 與 ReactNative_game_app、JavaScript 的 CrawlerData），資料與連結照舊，排在新卡片之後，視覺上比第一段輕。

### 5. 案例文章

筆記新增分類，key `work`，標籤「案例」（含工作與個人專案），排在第一個。四篇文章，前兩篇是主軸：

**`ai-applications`：AI 應用**

- 開頭一段：需求為主體，適合才導入 LLM。
- 事件告警：多條規則共用同一條管線；LLM 事件聚類後，依降級、冷卻、上限、無成長判斷是否寄送；判定結果快取，不重複送判；每則告警可追溯寄或不寄的原因。
- 素材生成：產品事實表依主題插入 prompt 防幻覺；正則加 LLM 雙層攔截合規禁語；圖上文字以程式驗證格位、品牌與數字；不合格自動重寫。
- 無人值守的資料查證流程：抓原文、抽欄位、回補、寫入四層分離；主 session 只調度；每次比對「名單 × 題目」只補缺的格子；遇驗證碼或連續失敗自動熔斷並通知；每個欄位帶出處與抓取時間，時間由系統取得而非 AI 產生。
- 協作方式：CLAUDE.md 定規範、先訂 spec 與計畫、subagent 分工、TDD 驗證；3 個 plugin、12 個 skill。
- 成果：973 個查證檔案零失敗、其中一輪夜間無人值守 7.5 小時跑完、交付 20 個子指標中的 12 個；CCAR-F 776 分（及格 720）。

**`data-engineering`：數據工程**

以「一條管線從頭到尾」為骨架，各段用不同專案的實例填入：

- 來源取得：自建 46 個資料源（政府公開資料 36、社群與搜尋平台 10）；以 fixture 測試偵測網站改版；區分「沒資料」與「被擋」。這段只寫幾句，連到資料擷取那篇。
- 建模與分層：逐一分析資料源，定義結構與去重鍵；原始層與整理層分開，規則調整時不必重爬；來源沒有 ID 時設計複合鍵；UPSERT 讓重跑冪等。
- 排程與回補：Airflow、Cloud Run Job 加 Cloud Scheduler；跨資料庫比對收錄狀態找出缺漏並回補；快照差異增量寫入，中斷可續。
- 實體整合：以 Union-Find 關聯 160 萬筆頻道、約 13 萬位 KOL 的跨平台帳號；URL 正規化；共用上限避免過度合併。
- 查詢效能：以 EXPLAIN ANALYZE 找出吃不到索引的寫法，單次查詢由約 44 ms 降到 1–5 ms，並以比對腳本驗證新舊結果一致；130 萬筆公司名的即時搜尋改用前綴索引。
- 資料品質：進線監控、即時性合格率、三層對帳、告警去重。
- 對外提供：FastAPI、帳號權限、Cloud Run、CI 檢查 migration 與 model 一致。這段只寫幾句。
- 成果：企業盡調平台一人完成全端，累積 14 萬筆裁罰紀錄、130 萬筆公司字典，內部 15–30 人使用，後端 500 個以上的測試。

**`data-acquisition`：資料擷取與高防護網站**

非主軸，同類項目併在一起，依時間從第一份工作講到現職：

- 電商數據收錄（第一份工作，3 年 2 個月）：以 Chrome Extension 與原生 JavaScript 為約 600～700 個電商網站設定 selector 與爬取流程，必要時直接呼叫網站 API；負責日常維護、改版與異常排查。從 header、cookie、local storage 與請求流程判斷資料來自靜態 HTML、AJAX 或 API，再選擇擷取方式。接收爬蟲資料的 API 以 Pydantic 驗證格式後送入 RabbitMQ；把原本分散在多個工具的資料與 log 查詢整合成團隊共用的查詢工具。
- Chrome Extension 的延續：現職仍以 Chrome Extension（MV3）補抓單篇資料，並在頁面環境直接執行原生 JS 請求。
- 依防護強度分層擷取：HTTP 直連、瀏覽器暖機後交給 HTTP 接手、完整瀏覽器。前一份工作的封包判斷方式延續到這裡。
- 高防護平台：平台簽章改版後重建並跨 7 個 SDK 版本維持收錄；驗證碼以 YOLO 系列模型為主；帳號池與瀏覽器池。只列項目與結果。
- 排程與併發：以任務型別派發與串接的排程管理器；錯誤分類重試；服務間背壓與動態降速；找出凍結 event loop 的同步呼叫並改為非同步。
- 穩定性：區分被擋與真的沒資料、異常頁自動存證、記憶體與連線洩漏修正。
- 成果：每日追蹤 5,000 個頻道；一輪 21,197 個地點由 10 小時跑不完縮短為 74 分鐘、0 失敗；驗證碼最壞等待由 500 秒降到 60 秒；監測一週 161 輪最終被擋 2 次。

**`nba-fantasy-warehouse`：NBA Fantasy 資料倉儲（個人專案）**

唯一有公開程式碼的一篇，也是 dbt 分層的實作證據。內容取自該公開 repo 的 README 與設計文件：raw（原始回傳只新增不覆蓋）、staging、mart 三層，Alembic 管 raw、dbt 管 staging 與 mart；每次執行留紀錄；回填可中斷接續；每日排程與備份。不寫登入第三方網站抓名單的部分。

文章與首頁文字的格式，以 `docs/content-guide.md` 為準（本輪新增，之後所有內容共用）：首頁是簡歷式的一句話加一個數字；筆記一篇講一個題目，同題目的多個案例併在同一篇，固定結構為「目的、遇到的問題、做法、成果」，另有選填的「取捨與限制」「相關」。這四篇是主軸層級的總覽，之後某一節長大了再依該文件的規則拆成獨立筆記。

### 6. 筆記頁其餘內容

- 31 篇只有「待補」的筆記：從 `data/notes.ts` 移除項目並刪除對應的 md 檔。清空的分類一併移除。
- 保留已寫完的兩篇（Python 常用指令、JavaScript 常用指令）。
- 被移除的題目清單寫進 `todo.md`，之後要寫再加回來。只列標題；「逆向解密：常見加密類型與破解流程」改列為「逆向解密」。

### 7. 文件

同一批 commit 內更新：`my-app/README.md`（結構與內容說明）、`todo.md`（「內容」一節改寫：照該檔慣例，已處理的項目直接移除；新增待寫題目清單）、`index.html` 的標題與描述（目前是舊定位）。

## 舊文件裡的出生日期

以下三份舊文件還寫著完整出生日期，這輪一併改掉（改成不含日期的寫法）；git 歷史不重寫：

- `docs/superpowers/specs/2026-06-09-site-wide-redesign.md`
- `docs/superpowers/plans/2026-06-09-site-wide-redesign.md`
- `docs/superpowers/plans/2026-06-08-chrissu-revamp.md`

## 留給實作者決定

- 四篇文章的實際文句（受「公開內容的規則」約束）。
- 時間軸與可點卡片的樣式，沿用現有 `--app-*` token。
- 筆記分類為空或只剩一篇時，側欄與 landing 的呈現是否需要調整。
- 哪些部分值得寫測試（至少：`notes.ts` 每個項目都有對應的 md 檔）。

## 驗收

- `npm run lint`、`typecheck`、`test`、`build` 全過。
- 瀏覽器實測：首頁五張卡片的連結、四篇文章在淺色與深色下的渲染與目錄、About 時間軸、筆記頁不再出現「待補」。
- 部署的網站與 `my-app/` 內搜尋不到出生日期、電話、地址。
- 使用者在 PR 逐篇確認文章沒有超出履歷的內容。
