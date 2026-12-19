# 原生 App 路線圖 — 暢行伴 AccessMate HK

結論先講：**而家唔轉原生**。整 iOS／Android App 唔易，唔好未驗證需求就燒錢燒時間。
三階段行，達標先下一步。

## 三階段

### 階段 1：WebApp／PWA（而家）
- 目的：驗證需求同數據準確度——巴士到站啱唔啱、提示落車真機成功率、
  用戶係咪真係用預約提醒同清單。
- 成本：GitHub Pages 免費派發，更新即時，唔使審核。
- 已做嘅 WebApp 誠實設計：Wake Lock、切走返嚟警告、開始前檢查、加入主畫面引導、
  手動倒數後備、限制寫明。唔用無聲音樂等取巧方法繞過系統限制。

### 階段 2：Capacitor 包裝（有真用戶同試點回饋後）
- 用 Capacitor 包**同一套 Web 程式碼**出 iOS／Android，唔使重寫。
- 原生插件補 WebApp 缺口：背景定位（提示落車鎖屏都行）、原生震動、原生語音、
  本地通知（預約提醒）、安全儲存（AI Key）。
- 程式碼已保持可移植：定位／震動／語音／儲存／Wake Lock／電量全部抽做
  `Platform` 介面層（見 index.html 註解），WebApp 專有假設唔散落全程式，
  將來換插件實作唔使大改。

### 階段 3：全原生（真係需要先考慮）
- 只有當 Capacitor 插件都滿足唔到（例如深度系統整合、極低延遲定位）先考慮。
- 成本最高：兩套程式碼、兩隊維護，除非有機構資助／合作，否則唔建議。

## 難點老實列（2026-12-19 查官方）

- **費用**：Apple Developer Program **US$99／年**（developer.apple.com 官方頁查證，
  地區價格以報名時為準）；Google Play 開發者註冊 **US$25 一次性**
  （Play Console Help 官方說明查證）。呢啲只係入場費，未計維護時間。
- **背景定位權限審核嚴**：iOS／Android 都要解釋用途、提供示範影片／說明，
  可能被拒或要求改設計；「提示落車」用途合理但要寫得清楚，唔保證批。
- **上架審核**：App Store／Play 審核、私隱標籤（Apple Privacy Nutrition Labels／
  Google Data Safety）、無障礙同內容政策，每次更新都可能再審。
- **每年跟系統更新維護**：新 iOS／Android 版本、插件更新、目標 API 級別要求，
  唔維護會被下架。
- **真機測試矩陣**：iPhone 多代、Android 多廠商（背景定位殺程式行為各異）、
  輪椅使用者實地測試，時間成本高過寫程式本身。

## 觸發條件（達標先值得投原生）

以下係建議門檻，Kenny 可調整；未達標唔好燒錢：

1. **試點用戶**：至少 20–30 位真實輪椅使用者／長者／照顧者持續用 4 星期以上，
   有主動回饋（唔係一次性試用）。
2. **提示落車真機成功率**：試點實測 ≥90% 喺目標站前成功提示，
   而且失敗主因係 WebApp 背景／鎖屏限制（即原生真係解決到嘅問題）。
3. **機構合作意向**：至少一間社福／復康機構願意試點派發或共同推廣，
   或者有資助覆蓋開發者年費同維護。
4. **數據準確度**：巴士到站同設施資料投訴率低，官方端點穩定。

達唔到就繼續 PWA 優化：數據更新、真機修正、試點擴大。

---

## 简体摘要

现在不转原生。三阶段：1）WebApp/PWA 先验证需求与数据准确度；
2）有真用户与试点回馈后，用 Capacitor 包同一套 Web 程式码出 iOS/Android
（背景定位、震动、语音用原生插件），不用重写；3）真需要才考虑全原生。
费用（2026-12-19 查官方）：Apple Developer US$99/年、Google Play US$25 一次性。
难点：背景定位权限审核严、上架审核、私隐标签、每年跟系统更新维护、真机测试矩阵。
程式码已将定位/震动/语音/储存抽做介面层，将来包装不用大改。
触发条件：20–30 位试点用户持续使用、提示下车真机成功率 ≥90% 且失败主因是
WebApp 限制、机构合作意向；未达标不要烧钱。

## English summary

Do not go native now. Three stages: 1) WebApp/PWA to validate demand and data
accuracy; 2) after real users and pilot feedback, wrap the same web codebase
with Capacitor for iOS/Android (native plugins for background location,
haptics, speech) — no rewrite; 3) full native only if truly needed.
Fees (checked against official pages 2026-12-19): Apple Developer US$99/year,
Google Play US$25 one-time. Hard parts: strict background-location review,
store review, privacy labels, yearly OS maintenance, device test matrix.
Location/haptics/speech/storage already sit behind a `Platform` interface
layer, so wrapping later needs no major rework. Triggers: 20–30 sustained
pilot users, ≥90% real-device alighting-alert success with failures mainly
caused by WebApp limits, and institutional partnership interest.
