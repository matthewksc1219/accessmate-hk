# 私隱說明 Privacy — 暢行伴 AccessMate HK

## 繁體中文

- **無帳號、無追蹤、永不賣廣告**：冇廣告程式碼、冇分析追蹤、冇第三方 cookie。
- **個人資料只存裝置**：收藏、清單、預約提醒、聯絡人、緊急卡、常用路線全部存瀏覽器
  localStorage，唔上傳任何後端（本程式冇後端）。
- **定位座標即時用**：附近車站同提示落車用 GPS 計距離，座標唔儲存、唔上傳、唔寫入備份。
- **AI Key 只存裝置**：最多 5 個，獨立儲存，匯出備份會剔除；程式唔會將你嘅行程／健康／
  位置資料送去任何雲端 AI。本地 Ollama／LM Studio 完全喺自己電腦運行。
- **對外連線只有**：官方開放數據端點（九巴／城巴／小巴／嶼巴到站與車站資料——請求只含
  路線／車站編號，唔含個人資料）、你撳嘅官方／第三方連結、每日一次 version.json 更新檢查。
- **地圖瓦片（可關閉）**：路線地圖用 OpenStreetMap 瓦片（© OpenStreetMap contributors，
  ODbL）。瓦片要網絡先載入；請求會俾底圖伺服器知你大概睇緊邊區（同一般網站請求一樣
  含 IP／瀏覽器資料），但唔會夾帶你嘅精確 GPS 座標。唔想載入可喺地圖上方關閉開關，
  用返本機示意圖＋時間軸。快取只留最近睇過瓦片（上限 150 張），唔預下載全港離線瓦片。
  定位藍點前景先更新，鎖屏／切走會停，唔做背景追蹤。
- **清除**：「更多／設定」一鍵清除所有本機資料（連 AI Key）。
- 匯出備份由你自己保管同傳送，入面有你填嘅聯絡人／備註，分享前自己檢查。
  推薦用加密備份（AES-GCM-256，備份密碼永不儲存、唔上傳）；明文備份任何人開到檔案都睇到內容。唔記得密碼就開唔到加密備份。

## 简体中文

- **无帐号、无追踪、永不卖广告**：没有广告程式码、没有分析追踪、没有第三方 cookie。
- **个人资料只存装置**：收藏、清单、预约提醒、联络人、紧急卡、常用路线全部存浏览器
  localStorage，不上载任何后端（本程式没有后端）。
- **定位坐标即时用**：附近车站与提示下车用 GPS 计距离，坐标不储存、不上载、不写入备份。
- **AI Key 只存装置**：最多 5 个，独立储存，汇出备份会剔除；程式不会将你的行程／健康／
  位置资料送去任何云端 AI。本地 Ollama／LM Studio 完全在自己电脑运行。
- **对外连线只有**：官方开放数据端点（请求只含路线／车站编号）、你按的官方／第三方连结、
  每日一次 version.json 更新检查。
- **地图瓦片（可关闭）**：路线地图用 OpenStreetMap 瓦片（© OpenStreetMap contributors，
  ODbL）。瓦片需要网络；请求会让底图服务器知道你大概在看哪一区（含 IP／浏览器资料），
  但不夹带精确 GPS 坐标。不想载入可关闭开关，用回本机示意图＋时间轴。缓存只留最近
  看过的瓦片（上限 150 张），不预下载全港离线瓦片。定位蓝点只在前景更新，不做背景追踪。
- **清除**：「更多／设定」一键清除所有本机资料（连 AI Key）。

## English

- **No account, no tracking, no ads ever**: no ad code, no analytics, no third-party cookies.
- **Personal data stays on device**: favourites, checklists, reminders, contacts,
  emergency card and saved routes live in browser localStorage; nothing is uploaded
  (there is no backend).
- **Coordinates are instant-only**: GPS is used to compute distances for nearby stops
  and alighting alerts; coordinates are never stored, uploaded or put in backups.
- **AI keys stay on device**: up to 5, stored separately and excluded from backup
  exports; the app never sends your trip/health/location data to any cloud AI.
  Local Ollama/LM Studio run entirely on your computer.
- **Outbound connections only**: official open-data endpoints (route/stop IDs only,
  no personal data), links you tap, and a once-daily version.json update check.
- **Map tiles (can be turned off)**: the route map uses OpenStreetMap tiles
  (© OpenStreetMap contributors, ODbL). Tiles need a network connection; requests tell
  the tile server roughly which area you are viewing (with IP/browser data as usual)
  but never carry your precise GPS coordinates. Turn tiles off above the map to use the
  on-device schematic + timeline. Cache keeps only recently viewed tiles (max 150);
  no whole-Hong-Kong offline download. The location dot updates in the foreground only;
  no background tracking.
- **Clear everything** in More / Settings (including AI keys) at any time.

## v1.3.0 港鐵功能私隱
- 港鐵路線／車費係有日期標示嘅本機快照（`data/mtr.json`），查行程唔上傳起訖站。
- Next Train／輕鐵／交通延誤查詢會向 data.gov.hk 官方端點傳送所揀路線／車站代碼
  （查邊站就傳邊站），唔夾帶定位、唔夾帶個人資料。
- 語音講站名用瀏覽器 Web Speech API，辨識可能經瀏覽器供應商伺服器處理（視裝置），
  本程式唔儲存錄音，辨識文字只填入搜尋框俾你修改。
- 常用站、求助卡自填句、摺板提醒只存你部裝置，匯出備份先會離開裝置；
  AI Key 照舊匯出剔除。永不賣廣告、冇追蹤。

## v1.3.1 自動定位私隱
- 自動定位只喺你之前已允許定位、而且「開啟時自動定位」開關開住嗰陣，先喺開程式／
  返前景（節流，最密約 60 秒一次）即時攞一次位置計附近車站距離。
- 未決定權限時唔會自動彈窗，要你撳特大允許大掣先會問；已拒絕唔反覆彈，
  只顯示重新允許指引同手動搜尋後備。
- 座標即時用完即棄：唔儲存、唔上傳、唔寫入備份、唔送去 AI；附近到站查詢只傳車站編號。
- 背景／鎖屏唔追蹤、唔定位。關閉自動定位開關後，只會喺你撳手動定位掣先定位。
- Auto-locate (EN): only when permission was already granted and the setting is on;
  prompt state never auto-pops, denied state never nags; coordinates instant-only,
  never stored/uploaded/backed up/sent to AI; no background tracking.
