# 第一交響樂團｜公會紀念網站

《瑪奇 M》與《瑪奇》（PC）公會「第一交響樂團」的紀念網站。
網址：<https://bubblesdream.github.io/first-symphony/>

純 HTML／CSS／原生 JavaScript／JSON，不需要安裝任何東西、也沒有建置步驟。

> 目前已放入正式的成員名單、公會簡介與影片；照片、造型、語錄與自我介紹整理中。沒有資料的區塊會自動顯示「整理中」。

## 本機預覽

直接雙擊 HTML 檔會因為瀏覽器的安全限制讀不到資料，請在專案資料夾執行：

```bash
python3 -m http.server 8000
```

然後開啟 <http://localhost:8000/>。

## 檔案位置

| 位置 | 內容 |
|---|---|
| `*.html` | 各頁面（首頁、故事、成員、成員詳情、影片、紀念館、虛擬公會城堡、404） |
| `data/*.json` | 所有內容資料，一個檔案＝試算表的一個分頁 |
| `assets/css/tokens.css` | 配色、字型、字級、間距（換版只要改這裡） |
| `assets/css/` 其他檔案 | `base.css` 基本樣式、`components.css` 共用元件、`pages.css` 各頁版面 |
| `assets/js/config.js` | 每張資料表的來源設定、遊戲名稱 |
| `assets/js/data.js` | 讀取資料的唯一入口（含 CSV 解析） |
| `assets/js/validate.js` | 圖片網址與 YouTube 網址檢查 |
| `assets/images/` | 圖片：`members/` 頭像、`outfits/` 造型、`gallery/` 相簿、`history/` 歷史、`placeholders/` 佔位圖 |

## 修改內容

每個 JSON 檔都是「一列一筆」的清單，每筆只有簡單欄位（文字、數字、true/false），不要在欄位裡再放清單或物件。

共同規則：

- `id`：只用英文小寫、數字、連字號，例如 `cello-2024`，不能重複。
- 日期：寫成 `2024`、`2024-03` 或 `2024-03-15` 都可以，畫面會依精度顯示。
- `game`：只能是 `mabinogi_m`（瑪奇 M）、`mabinogi_pc`（瑪奇 PC）、`both`（兩者）。
- 內文：純文字，要換行就在文字裡寫 `\n`。不支援 HTML。
- 圖片：放在 `assets/images/` 對應資料夾，欄位寫相對路徑，例如 `assets/images/members/cello.png`；也可以填 `https://` 開頭的網址。其他格式會自動換成佔位圖。
- 選填欄位不需要時，整個欄位刪掉或留空字串都可以。
- `is_demo`：示範資料填 `true`（畫面會標示「示範資料」），正式資料填 `false`。

### 成員 `data/members.json`

```json
{
  "id": "cello",
  "nickname": "遊戲暱稱",
  "aka": "瑪奇 PC：另一個角色名（選填）",
  "game": "mabinogi_m",
  "role": "會長",
  "avatar": "assets/images/members/cello.png",
  "intro": "自我介紹",
  "joined": "2024-03",
  "featured": true,
  "sort_order": 1,
  "is_demo": false
}
```

同一個人在兩款遊戲都有角色時只建一筆，`game` 填 `both`，另一款的角色名寫在 `aka`。`id` 目前用 `m01`、`m02`… 編號。

`featured: true` 的成員會出現在首頁預覽（最多 6 位）；`sort_order` 數字小的排前面。

### 造型 `data/outfits.json`

每一套造型一筆，用 `member_id` 對到成員的 `id`：

```json
{ "id": "cello-outfit-1", "member_id": "cello", "name": "造型名稱", "image": "assets/images/outfits/cello-1.png", "note": "小故事（選填）", "sort_order": 1, "is_demo": false }
```

造型圖建議直式 3:4。

### 照片 `data/gallery.json`

這個檔案由圖片同步程式自動產生，**不要手動修改**。照片請放進 Google 雲端硬碟的「網站相簿」資料夾，見下方「素材與更新流程」。

### 影片 `data/videos.json`

```json
{ "id": "video-anniversary", "youtube_url": "https://www.youtube.com/watch?v=XXXXXXXXXXX", "title": "標題", "published": "2024-03", "game": "both", "category": "活動紀錄", "summary": "簡介", "featured": true, "is_demo": false }
```

`youtube_url` 接受 `youtube.com/watch?v=`、`youtu.be/`、`youtube.com/shorts/`、`youtube.com/embed/` 四種格式。網址留空會顯示「尚未設定影片網址」的佔位卡片；格式不對的影片不會顯示。只放願意公開的影片。

### 歷史事件 `data/history.json`

```json
{ "id": "founding", "date": "2024-03", "title": "標題", "body": "內文", "image": "assets/images/history/founding.jpg", "video_url": "", "game": "mabinogi_m", "is_demo": false }
```

`image`、`video_url` 選填。`date` 可寫模糊的年代，如 `2008 左右`、`約 2008`，會顯示成「約 2008 年」。時間軸依日期排序。

### 歷任會長 `data/leaders.json`

```json
{ "id": "leader-1", "nickname": "暱稱", "member_id": "cello", "period": "2005～2008 左右", "sort_order": 1, "note": "", "is_demo": false }
```

`period` 自由文字、原樣顯示；`sort_order` 越小越前面；`member_id` 有填且對得到成員時，名字會連到成員頁。

### 語錄 `data/quotes.json`

```json
{ "id": "quote-1", "text": "語錄內容", "speaker": "說話的人", "date": "2024", "context": "背景（選填）", "is_demo": false }
```

### 網站文字 `data/site.json`

`key` / `value` 兩欄，例如首頁橫幅圖 `banner_image`、橫幅引言 `banner_quote`、故事摘要 `story_summary`、創立緣由 `story_origin`、名稱由來 `story_name`、頁尾短句 `footer_quote` 等。直接改 `value` 即可。

### 虛擬公會城堡 `data/castle_looks.json`、`data/castle_lines.json`

- 外觀：一位成員一列，`member_id` 對應成員 id；顏色填 `#rrggbb`（`hair` 髮色、`outfit` 衣服、`skin` 膚色、`accent` 配件色），`mark` 可填 `none`、`hat`、`ribbon`、`glasses`、`cape`。沒有填的成員會依 id 自動配色。
- 投稿：成員可在 `doll.html`（捏娃娃）捏外觀、在 `lines.html`（寫台詞）寫台詞，兩頁都輸出一段 JSON，管理員貼進對應的資料表（台詞的 `id` 由管理員補上）。
- 台詞：`member_id` 空白＝所有人都可能說；`room` 填 `hall` 或 `music` 表示只在那個房間說。聊天時會先挑本人的台詞，不夠再補通用台詞，一次 1～3 句。
- 測試：`hall.html?seed=1` 固定抽選結果，`?debug=1` 顯示不能走的格子、演出點與 NPC 狀態，`?date=2026-12-25` 假裝今天是幾號（測試節日裝飾）。
- 節日裝飾：聖誕節（12/20～12/26）、跨年（12/31～1/2）、農曆新年（除夕到元宵）、萬聖節（10/25～10/31）會自動掛燈串、燈籠或換盆栽，聖誕節外庭會下雪。日期與農曆新年對照表在 `assets/js/castle/festival.js`。
- 房間地圖與演出點在 `assets/js/castle/rooms/`。
- 加歌（公會歌播放器與演奏室合奏）：不用改程式，在 `assets/audio/castle/songs.json` 加一筆 `{ "title": "曲名", "file": "整首.mp3", "ensemble": "資料夾名", "parts": [六個樂器名稱] }`。
  - 整首：放 `assets/audio/castle/<file>`，給公會歌播放器播（不填 `file` 就只用在合奏）。
  - 合奏：放 `assets/audio/castle/ensemble/<ensemble>/part1.mp3`～`part6.mp3`，六個聲部要從頭對齊、長度一樣（不填 `ensemble` 就只當公會歌）。有 MIDI（第 1～6 軌是聲部）可以用 `python tools/castle_stems.py` 拆。
  - 樂器名稱要是 `assets/js/castle/props.js` 認得的樂器（例如 魯特琴、曼陀林、大提琴、長笛、小提琴、定音鼓、蕭姆管、木琴）。
  - 加完執行 `node tools/check_castle.mjs`，會列出缺哪些檔案。

## 首頁靜態內容（給搜尋引擎看）

`index.html` 的「關於」區塊是靜態 HTML，程式跑完也會留在頁面上。其中成員名單、影片紀錄、最近更新由資料產生：改了 `data/members.json`、`data/videos.json` 或 `data/updates.json` 之後，執行 `python tools/home_static.py` 更新（`--check` 只檢查是不是最新）。

## 素材與更新流程

網站圖片（成員頭像、造型、橫幅、故事配圖、相簿照片）放在 Google 雲端硬碟的「管理員專用」資料夾。GitHub Action 每天自動把圖片轉成 WebP，有變更就開一個 Pull Request，管理員確認後合併，網站幾分鐘內更新。

1. 從投稿區挑照片，放進「管理員專用」資料夾的對應位置（成員／網站相簿／橫幅與故事配圖）。
2. 在試算表補上文字說明（例如「相簿」分頁）。
3. 等每天的自動同步，或到 GitHub 的 Actions 頁面手動執行「同步雲端硬碟圖片」。
4. 檢查自動開出的 Pull Request，沒問題就合併。

第一次設定需要 Google Cloud 服務帳號（金鑰放 GitHub Secrets 的 `GDRIVE_SA_KEY`、資料夾 id 放 Variables 的 `GDRIVE_ROOT_FOLDER_ID`）。

`assets/images/members/`、`assets/images/site/`、`assets/images/gallery/`、`data/gallery.json`、`tools/image-sync-state.json` 都由同步程式產生，不要手動修改。

## 未來改接 Google 試算表

1. 建一份 Google 試算表，每個分頁對應一個 JSON 檔（分頁名稱用 `members`、`outfits`…），第一列是欄位名稱，欄位名稱和 JSON 相同。
2. 布林欄位填 `TRUE`／`FALSE`，數字欄位填數字，選填欄位可留空。
3. 「檔案 → 共用 → 發布到網路」，選擇要發布的分頁、格式選「逗號分隔值 (.csv)」，複製網址。每個分頁各發布一次。
4. 打開 `assets/js/config.js`，把對應的表改成：

   ```js
   members: { source: 'csv', url: '貼上剛剛複製的 CSV 網址' },
   ```

5. 存檔、推上 GitHub 即可。頁面程式不需要修改，`data.js` 會自動把文字轉成布林與數字。

注意：發布到網路的試算表任何人都看得到，只放可以公開的資訊（遊戲暱稱、截圖網址、影片網址），不要放真實姓名或聯絡方式。

## 部署（GitHub Pages）

1. Settings → Pages → Source 選「Deploy from a branch」。
2. Branch 選 `main`、資料夾選 `/ (root)`，儲存。
3. 幾分鐘後開啟 <https://bubblesdream.github.io/first-symphony/>。

根目錄的 `.nojekyll` 讓 GitHub 直接提供檔案，不經過 Jekyll 處理。所有連結都是相對路徑，所以網站在子路徑底下也能正常運作。
