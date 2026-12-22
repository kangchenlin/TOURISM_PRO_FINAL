---
name: travel-journal-dev
description: 修改、擴充或除錯「自由行旅遊手帳」網站（index.html、style.css、app.js）時使用。包含架構、資料結構、慣例、新增城市與欄位的步驟，以及容易踩的坑。凡是要改這個專案的功能、畫面、內建城市資料、匯率、備份或資料格式，都先讀這份。
---

# 自由行旅遊手帳｜開發指南

純前端、繁體中文、手機優先。沒有建置步驟，也沒有後端。所有資料存在瀏覽器 localStorage（鍵名 `travelJournal.v1`）。

## 檔案
- `index.html`：骨架，只有 `<main id="app">`、`<dialog id="dlg">`，並載入 `style.css` 與 `app.js`。
- `style.css`：樣式。主題色用 CSS 變數 `--p`（主色）、`--a`（強調）、`--bg`。
- `app.js`：全部邏輯。沒有框架、沒有模組。
- `tests/`：自動化測試，先讀 `skills/travel-journal-testing/SKILL.md`。

## 架構（改程式前先懂這個）
- **單一全域狀態 `S`**，改完呼叫 `save()` 再 `render()`。
- **`render()`** 會把整個 `#app` 重新組成 HTML 字串。因此：畫面上的暫時狀態（目前第幾天 `day`、分頁 `tab`、摘要是否展開 `sumOpen`）必須放在變數裡；橫向捲動位置在 `render()` 內自行保存與還原。日期列 `.days` 固定在畫面上方（sticky），選中的日期用 `.solid` 標示；天氣住宿卡不固定。
- **事件委派**：按鈕用 `data-act`（動作）與 `data-id`（目標）。點擊先走 `#app.onclick`，依序交給 `editFlight`、`more()`（清單／住宿／資訊）、`dayAct()`（每日行程）。勾選框用 `data-done`（行程）與 `data-chk`（清單），在 `#app.onchange` 處理。
- **`open(標題, 表單HTML, 送出回呼, 按鈕文字)`** 是通用對話框：送出時會把表單轉成物件交給回呼，之後自動 `save()`、關閉、`render()`。需要自訂點擊的對話框（如景點推薦）在 `open()` 之後設定 `$('#dlg').onclick`。
- `open` 這個名稱在檔案內被覆蓋成對話框函式，不要在 app.js 裡使用 `window.open`。

## 資料結構（`S`）
```
sample, theme(jp|city|sea|hill), name, city, country, start, end(YYYY-MM-DD)
fromTz, toTz(IANA 時區), cur, home, rate, ratePair, rateManual, rateAt
out / ret: {airline,no,from,ft,to,tt,dd,dt,ad,at}   // 起降日期與時間皆為當地時間
days: { "1": {w:{icon,hi,lo,rain,wear}, hotel(id), plans:{sun:[…],rain:[]}, legs:{"idA>idB":{by,line,from,to,min,foot,walk,dist}}, exp:[{id,what,amt}]} }
hotels: [{id,name,addr,station,walk,cin,cout,book}]
list: {pre:[{id,t,ok}], pack:[…]}    shop:[{id,area,item,note}]
info: {book:[{id,what,code}], ins:{co,no,tel}, emg:{police,amb,help}}
todo: {out,ret}   // 換目的地後的「請更新航班」提醒（不是行前待辦，行前待辦是 list.pre）
backupAt
```
- 行程項目：`{id,time,type(0景點 1美食 2購物 3交通),name,stay,must,cuisine,dish,budget,booking,goods,tax,hours,note,done}`。
- `plans.rain` 已停用，只為相容舊資料保留，畫面與生成都不使用。
- 新增欄位一律用 `??=` 或 `?.` 讀取，**舊資料沒有新欄位也必須能開**。不要改既有欄位的意義。

## 慣例
- 介面文字一律繁體中文。字級內文至少 16px，觸控目標至少 44px（導覽按鈕 64px）。
- 所有使用者輸入顯示前都要 `esc()`，包含放進屬性裡的值。不要直接把輸入塞進 innerHTML。
- 外部網址（地圖）一律 `encodeURIComponent`，並加 `rel="noopener"`。
- 不使用漸層。卡片：白底、1.5px 主色邊框、16px 圓角。淺色底（黃、粉、淺藍）只作底色，文字用深色。
- 動畫必須尊重 `prefers-reduced-motion`（`style.css` 已有全域關閉規則，新增動畫不要繞過）。
- 日期以字串 `YYYY-MM-DD` 保存，用 `dayNum()` 換算天數，避免時區偏移。時間換算用 `utc(日期,時間,時區)`，已處理夏令時間。

## 常見修改

### 新增一個內建城市
1. 在 `CITY` 加一筆，值是 **5 組**字串，每組 `上午,午餐,下午,室內景點`，下午前面加 `*` 代表購物。項目名稱內不可含逗號。
2. 在 `MODE` 加該城市的大眾運輸文字（不含自駕）。
3. 在 `AREA` 加 `[建議住宿區域, 最近車站]`。
4. 有需要遠行的景點，在 `SPECIAL` 加關鍵字與免自駕的交通方式。
5. 在 `tests/test-e2e.js` 的 `F` 加該城市（機場代碼、時區、飛行時數、住宿區域、車站）。
6. 若該時區不在 `ZONES`，補上，否則旅程設定選不到。
7. 執行 `npm test`。景點只放知名、穩定的地點，不要編造餐廳名稱或營業時間。

### 新增一個欄位或功能
- 先決定存在 `S` 的哪裡，並確保舊資料可用。
- 備份匯入只檢查 `name/out/ret/start/end/theme`，新欄位不用改檢查，但要確認匯出的 JSON 帶得出去。
- 新增對話框欄位用 `inp()` 與 `sel()` 產生。
- 寫測試（見測試 skill）。

### 匯率
- `getRate()` 依序試 3 個來源，每個最多 8 秒，全部失敗回傳 `null`。
- 手動輸入的匯率 `rateManual=true`，不可被自動更新覆蓋。換幣別時 `ratePair` 與 `pair()` 不一致，要視為「待更新」，不可沿用舊匯率換算。

## 接收規劃師交付包
`travel-planner` 規劃完成後，會交給這個 Skill 產出一份 **JSON，格式等同網頁的備份檔**。使用者在「⚙️ 旅程設定」→「匯入備份」匯入即可。產出後必須通過 `node tests/validate-handoff.js 檔案.json app.js`。範例：`skills/travel-planner/handoff-example.json`。

### 對應規則
| 規劃師的資料 | JSON 位置 |
|---|---|
| 旅程名稱、城市、國家、日期 | `name`、`city`、`country`、`start`、`end`（`YYYY-MM-DD`） |
| 時區與幣別 | `fromTz`、`toTz`（IANA）、`cur`、`home`；`rate` 填 `0`，網頁開啟時會自動更新 |
| 景點、美食、購物、交通 | `days["1".."N"].plans.sun[]`，`type`：0 景點、1 美食、2 購物、3 交通 |
| 美食欄位 | `cuisine`、`dish`、`budget`、`booking` |
| 景點與購物欄位 | `stay`、`must`（勾選填 `"on"`）、`goods`、`tax`、`hours` |
| 景點之間的交通 | `days[n].legs["前一項id>後一項id"]`：`{by,line,from,to,min,foot}`，或步行 `{walk:"on",dist}` |
| 飯店 | `hotels[]` 與 `days[n].hotel`（填飯店 id；退房日留空） |
| 航班 | `out`、`ret`；未確定就留空字串，但日期要填（`dd`、`ad`＝出發日，回程為回程日） |
| 假設與未查證 | `planner:{verified:false, assumptions:[…], unverified:[…]}`（網頁會保留但不顯示） |

### 規則
- 每個項目需要**唯一的 `id`**（短字串即可）、`time`（`HH:MM`）、`type`、`name`。項目依時間排序。
- 交通預設**不含自駕**。需要遠行時寫跟團、包車、火車、渡輪。
- 不要填 `sample:true`；不要編造 `book`（訂房編號）。
- `days` 的天數要等於出發到回程的天數。
- 未查證的店名與飯店，用「區域＋類型」描述，並放進 `planner.unverified`。

## 已知限制（不要承諾做不到的事）
- 離線時抓不到匯率與網路字型；天氣由使用者手動輸入。
- 備份檔不加密。
- iPhone 從「檔案」App 開啟本機 HTML 常常不能執行 JavaScript，建議發佈到網頁空間。
- 內建景點、交通、退稅文字是參考資料，不是即時資訊。

## 交付前檢查
1. `node --check app.js`
2. `npm test` 全部通過
3. 舊版備份 JSON 仍可匯入
4. 在手機寬度（約 380px）手動點過改動的畫面

## 介面決定（不要改回去）
- 沒有「自動生成行程」與「補上交通方式」按鈕。`autoPlan()` 僅保留供測試，介面不呼叫。
- 缺少的交通在開啟每日行程時自動補上；點交通列可編輯，已編輯的內容不可覆蓋。
- 預載資料更新時，要遷移使用者已存的資料（見 `plan.js` 結尾），不可清掉使用者的修改。
