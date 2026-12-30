# 系統架構：資料這一半

「移次搞定」網站分成兩個 repo：

- **chung38/translate**：網站畫面加翻譯 API，放在 Cloudflare Pages。正式網址：https://yicipass.com
- **chung38/migrant-poster-hub**（這個）：爬蟲與資料。GitHub Actions 依排程抓資料，存成 JSON 放在 `docs/`，再由 GitHub Pages 公開。

網站每次開啟都會直接讀 `https://chung38.github.io/migrant-poster-hub/` 底下的 JSON 和縮圖，所以資料更新後不需要重新部署網站。
整體架構、金鑰放在哪、網站程式要改哪個檔，請看 translate repo 的 [ARCHITECTURE.md](https://github.com/chung38/translate/blob/main/ARCHITECTURE.md)。

> `docs/index.html` 和 `docs/view.html` 現在只負責把舊網址轉到新站，網站畫面請改 translate repo 的 `index.html`。

## 資料檔一覽

| 檔案 | 誰產生 | 什麼時候（台灣時間） | 網站哪裡用 |
|---|---|---|---|
| `docs/catalog.json`、`docs/thumbs/` | `crawler/crawl.js` | 每天 06:23（`crawl.yml`） | 文宣、搜尋 |
| `docs/report.json` | `crawler/crawl.js` | 同上 | 文宣頁底下「各來源抓取狀態」 |
| `data/state.json` | `crawler/crawl.js` | 同上 | 不給網站用；記錄看過的網頁，避免重抓 |
| `docs/news.json`、`data/news-raw.json` | `crawler/news.js` | 每 4 小時（`news.yml`），文宣排程也會順便跑 | 新聞 |
| `docs/watch.json` | `crawler/watch.js` | 同上 | 最低工資、就安費新公告提醒 |
| `docs/sea-news.json`、`data/sea-raw.json` | `crawler/sea-news.js` | 每天 08:13、18:13（`sea-news.yml`） | 新聞頁的東南亞頭條 |
| `docs/laws.json` | `crawler/laws.js` | 每天 03:37（`laws.yml`） | 聘僱指南的法規清單、法條原文 |
| `docs/policy.json` | `crawler/policy.js` | 同上 | 聘僱指南的勞動部新公告 |
| `docs/guides.json` | **人工維護** | 法規有變時（會自動開 Issue 提醒） | 聘僱指南、申請應備文件 |
| `docs/info.json` | **人工維護** | 費率、電話有變時 | 工具：緊急電話、辦事處、節日、薪資計算費率 |
| `sources.json` | **人工維護** | 新增或停用來源時 | 爬蟲要抓哪些政府網站 |
| `categories.json` | **人工維護** | 調整分類時 | 文宣分類與多國語關鍵字 |
| `titles-zh.json` | **人工維護** | 有只出外文版的新文宣時 | 只有外文標題的文宣（交通部 168）在網站卡片上顯示的中文標題 |

## 每次排程的流程

```
GitHub Actions 依時間啟動
  → 爬蟲抓資料、寫入 JSON
  → crawler/check-data.js 檢查格式
       合格  → 存回 GitHub → GitHub Pages 約 1 分鐘後更新 → 網站下次開啟就看得到
       不合格 → 那一組檔案還原成上一版（網站繼續顯示舊資料，不會開天窗）
                → 這次 Action 標成失敗，GitHub 寄信通知
```

`check-data.js` 會擋兩種狀況：

- **格式壞掉**：網站要用的欄位不見了、JSON 寫壞。
- **資料突然變少**：例如文宣目錄比上一版少了兩成以上、新聞從有變成 0 則。這多半是來源網站改版或暫時連不上。

收到失敗通知時，打開那次 Action，在「檢查」步驟裡會寫哪個檔、哪一筆、缺什麼欄位。若是來源網站改版，要修改對應的 `crawler/*.js`。

## 分類、標題與新聞篩選

- **分類每次重算**：每天的文宣排程會用最新的 `categories.json` 把全部文宣重新分類，改了關鍵字下一次排程就生效，不用另外跑 `--reclassify`。網站卡片的主類別取各語言版本裡最常見、而且不是「其他」的那個。
- **中文標題**：交通部 168 只有越、印、泰、英文版，網站卡片改用 `titles-zh.json` 的中文標題（左邊英文標題要和來源一模一樣）。沒列到的維持原文。
- **抓取狀態**：列表一筆都沒抓到時，`report.json` 標 `warn`，網站頁尾顯示 ⚠（以前會標成功）。彰化縣的「0 筆」是統計寫錯：API 列到的筆數被列表頁的 0 蓋掉，已改成相加。
- **新聞篩選**（`crawler/news-filter.js`，測試 `node crawler/news-filter.test.js`，不用安裝套件）：
  - 台灣新聞：不收社群平台、中國／香港官方或親官方媒體、股市網站；不收政黨互相指責、認知作戰這類口水新聞；不收同類翻譯產品的介紹文。
  - 東南亞頭條：跟移工、匯款、簽證、物價、節慶、天災、交通有關的排最前面；外交、高層會議、選舉、軍事、個股財經不放。某國當天都是這類新聞時，那一國顯示「今天沒有和移工、生活相關的頭條」。越南兩家報紙網站是簡體字（標題已轉繁體），網站上會註明。

## 手動修改資料檔

在 GitHub 網頁上修改 `docs/guides.json`、`docs/info.json`、`sources.json` 或 `categories.json` 並存檔後，`check.yml` 會自動檢查格式。如果變紅色，通常是少了逗號、引號或括號，照訊息修正即可。

也可以在自己電腦執行 `node crawler/check-data.js`，一次檢查全部資料檔。

## 權限與設定

- **Actions 要能寫回 repo**：Settings → Actions → General → Workflow permissions 選 **Read and write permissions**。用的是 GitHub 內建的權杖，不需要另外建 token。
- **GitHub Pages**：Settings → Pages → Deploy from a branch → `main` / `docs`。
- **法規異動通知**：會自動開 Issue。請在 repo 右上角 Watch 保持預設或設為 All Activity，才會收到 Email。
- 這個 repo 沒有存放任何金鑰。
