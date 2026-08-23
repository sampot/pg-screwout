# 螺絲拆解（`pg-screwout`）— 遊戲規劃文檔

> **用途：** 本 repo 的遊戲權威規格——coding agent 改動前必讀：這個遊戲是什麼、規則、設計限制、優化方向。
> **整理方式：** 從本 repo 實作反向整理（2026-08-23）。**改玩法先改此檔再改碼**；本檔與程式碼衝突時，以「規則（§3）」描述的設計意圖為準回報差異。
> **上游契約：** [PG-GAME-AGENT-GUIDE.md](https://github.com/sampot/playgrounds/blob/main/docs/PG-GAME-AGENT-GUIDE.md)（唯一必讀；本檔不重複其全文）· 型錄條目 `playgrounds/catalog/entries/pg-screwout.yaml`

## 1. 一句話

按遮擋依賴順序逐一旋下螺絲、拆光即過關的拓撲排序小益智——致敬螺絲解壓／拆層類型玩法，非任一商業作品復刻。

## 2. 定案速覽

| 項 | 值 |
| --- | --- |
| catalog id / kind / series | `pg-screwout` / `game` / `懷舊` |
| status | `listed` |
| 模式 | 單人關卡制；關卡號無限遞增但**版面只有 2 種**（見 §3.3） |
| 核心 | 有向遮擋圖：上層釘被 `blockedBy` 釘住，拆光阻擋者才可拆 |
| 勝負 | 拆光全部螺絲即過關；無步數限制、無失敗條件 |
| 持久化 | 無（未接 KV／localStorage） |
| 素材 | 無圖檔資產（DOM 按鈕＋emoji 圖示）；無音效 |
| 交付形 | 純 HTML＋CSS＋ESM JS；無 build；`npx vitest run` 測試 |

## 3. 完整規則（現行實作）

### 3.1 目標與流程

- 盤面為一組螺絲 `{id,x,y,layer,blockedBy[]}`；點可拆者移除，全部移除即 `isCleared`。
- 過關後狀態列短暫顯示「過關！」並立即以 `makeLevel(level+1)` 開下一關（關卡號無上限）。
- 沒有計分、計時與失敗判定；「重來」固定回到第 **1** 關（非當前關）。

### 3.2 可拆判定（`game.js`）

- `canRemove(state,id)`：螺絲存在、尚未被移除，且其 `blockedBy` 清單**每一個**都已在 `removed` 集合中。
- `removeScrew` 回傳 `{ok,state}`：不可拆回 `{ok:false}` 與原狀態；可拆則複製 `removed` 集合加入該釘（不可變更新，天然支援 undo/重放）。
- 無環約束由資料保證：`blockedBy` 只指向更早定義、更下層或同層的釘；現行兩版面均為 layer0→layer1 兩層結構。

### 3.3 版面（實際座標）

- 第 1 關（3 釘）：id0 (1,1) L0、id1 (2,1) L0、id2 (1.5,2) L1 blockedBy [0,1]。
- 第 2 關起（5 釘）：以上 3 釘＋id3 (3,2) L0、id4 (2.5,3) L1 blockedBy [1,3]。**第 2 關之後所有關卡共用同一 5 釘版面**——難度不隨關卡號成長。
- 座標單位格渲染為 ×56px 絕對定位；stage 固定高 280px。

### 3.4 邊界處理

- 已移除的釘不再渲染；不可拆的釘按鈕 `disabled`（灰階不可點），玩家可讀出當前合法集合。
- 已知瑕疵：`isCleared` 時先設「過關！」再呼叫 `render()`，後者同步覆寫狀態列文字，「過關」訊息實際上看不到。

## 4. 操作與畫面

| 輸入 | 動作 |
| --- | --- |
| 點／觸控可拆螺絲 | 移除該釘（不可拆者 disabled） |
| 「重來」 | 回到第 1 關重新開始（非破壞性，不需確認） |

- 每顆螺絲是 min 48×48 的按鈕，內容為 emoji 圖示＋id 數字；狀態列顯示「關卡 N · 先拆無遮擋螺絲」。
- Mobile-first 單欄；禁 `alert`／`confirm`／`prompt`；主操作為點按非 hover。

## 5. 持久化（KV 權威）

| key | 內容 | 讀寫時機 |
| --- | --- | --- |
| （無） | — | 本 repo 完全未接 KV／localStorage |

- 新增進度（最高關卡等）時：一律走 `/api/kv/{key}` 為權威，key 必加 `pg-screwout-` 前綴；禁止裸 localStorage 當權威。
- 自訂 functions.js API：無——`functions.js` 為 Playgrounds 預設 stub（回 `ok/name/path` JSON）。

## 6. 美術／音效／署名

- 無外部圖像資產：螺絲以 DOM 按鈕＋emoji 圖示呈現；**無音效**（WebAudio 合成亦未實作）。
- `ATTRIBUTION.md` 為專案通用範本文案（自有素材聲明）；repo 無 `assets/`。
- 若未來加入素材：拷進 `assets/`、更新 `ATTRIBUTION.md`（CC0 也須署名）、同步 `sam-manifest.json` 的 files。

## 7. 測試（`npx vitest run`）

現有覆蓋（`game.test.js`，**1 例**）：上層釘 id2 初始不可拆；依序拆除 id0、id1 後變可拆（遮擋鏈的核心語義）。

零覆蓋缺口（最小必測建議）：`canRemove` 對不存在／已移除 id 的 false 分支；第 2 關起 5 釘版面的雙鏈（[0,1] 與 [1,3]) 各自獨立解鎖；`isCleared` 全拆成立。改動規則必補對應邊界測試；`app.js` DOM 不在測試範圍。

## 8. 硬約束（不可違反）

1. 僅 HTML＋CSS＋JS；**無 build**、不入庫 `node_modules`、不安套件；工具一律 `npx <pkg>` 臨時執行。
2. 禁瀏覽器原生 `alert`／`confirm`／`prompt`；確認一律頁內 UI。
3. Mobile-first；主操作不可 hover-only。
4. 分數/進度以 `fetch('/api/kv/…')` 為權威；禁止裸 `localStorage` 當權威；新增 key 必加 `pg-screwout-` 前綴。
5. 不自行載入 `sdk.js`；宿主注入 `window.PG`。本作未用 `PG.libs`。
6. 改動可執行邏輯前先寫失敗測試（TDD）。
7. 檔案清單變動須同步 `sam-manifest.json`（下載契約）。
8. 遮擋語義不變：`blockedBy` 必須構成無環依賴且只指向已存在釘；任何新關卡／生成器輸出都要滿足「存在合法拆解序」。

## 9. 優化建議（可玩性與樂趣）

依優先級；實作前先在此登記並補測試。原則：把「看懂遮擋、排對順序」的推理樂趣做出來，不改變純邏輯短關的核心認同。

**高優先**

1. **關卡生成器**：現行僅 2 種版面、第 2 關起永遠同一盤；寫小型生成器——在網格撒 L0 底釘，再疊 L1+ 上釘並令其 `blockedBy` 指向幾何鄰近的下層釘，驗證拓撲序可解（DAG 即必然可解）；關卡號控制釘數與層數曲線。
2. **過關提示修正**：把「過關！」放進獨立 toast 區或在 `render()` 延後覆寫，讓玩家真的看到；順帶補一拍延遲再開下一關，給完成感。

**中優先**

3. **層級視覺化**：以金屬板／板件蓋住上層螺絲、拆光對應底釘後板材飛離的視覺敘事，取代 emoji 按鈕＋disabled 慣用法；`blockedBy` 關係一眼可讀，這是此類玩法樂趣的一半。
4. **進度持久化**：KV `pg-screwout-level` 記最高到達關卡，「重來」提供「本關重试／從第 1 關」選擇（現行固定回第 1 關）。

**低優先**

5. 步數統計與每關 par（拓撲排序最短＝釘數，par 意義在於「零誤觸」），存 KV。
6. 撤銷上一步：state 已是不可變結構，存 stack 即可。
7. 音效：旋下螺絲的棘輪聲＋過關叮聲，WebAudio 合成。
