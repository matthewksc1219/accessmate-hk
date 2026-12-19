#!/usr/bin/env node
/* Unit + static tests: pure helpers, i18n parity, privacy (no ads/tracking,
   AI keys excluded from export), MTR snapshot sanity, alight state machine. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) { pass++; console.log("  ok - " + name); }
  else { fail++; console.log("  FAIL - " + name); } }
function extractFn(src, name) {
  const start = src.indexOf("function " + name + "(");
  if (start < 0) throw new Error("missing " + name);
  let i = src.indexOf("{", start), depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "{") depth++;
    if (src[j] === "}" && --depth === 0) return src.slice(start, j + 1);
  }
  throw new Error("unbalanced " + name);
}
const sandbox = {};
vm.createContext(sandbox);
["haversine","etaMinutes","classifyEta","bookingRemindDate","icsEscape","makeICS",
 "alightStage","manualStage","versionNewer","normName","fareMatch",
 "lonToWorldX","latToWorldY","worldXToLon","worldYToLat","tileUrl","fitZoom","bearingDeg"].forEach(n =>
  vm.runInContext(extractFn(html, n), sandbox));
const { haversine, etaMinutes, classifyEta, bookingRemindDate, makeICS,
        alightStage, manualStage, versionNewer, fareMatch,
        lonToWorldX, latToWorldY, worldXToLon, worldYToLat, tileUrl, fitZoom, bearingDeg } = sandbox;

/* distance */
ok(haversine(22.3, 114.17, 22.3, 114.17) === 0, "haversine zero");
const d = haversine(22.3193, 114.1694, 22.2819, 114.1588);
ok(d > 4000 && d < 4500, "haversine TST->Central ~4.3km (" + Math.round(d) + "m)");
ok(Math.abs(haversine(0, 0, 0, 1) - 111195) < 500, "haversine 1 degree lon at equator");
/* ETA */
ok(etaMinutes(new Date(Date.now() + 5 * 60000).toISOString()) === 5, "etaMinutes +5");
ok(etaMinutes(null) === null && etaMinutes("junk") === null, "etaMinutes null/junk");
ok(classifyEta([{ eta: null, rmk: "" }]).kind === "nodata", "classify nodata (eta null)");
ok(classifyEta([]).kind === "nodata", "classify nodata (empty)");
ok(classifyEta([{ eta: null, rmk: "服務暫停" }]).kind === "suspended", "classify suspended");
const c = classifyEta([9, 3, 20, 1].map(m => ({ eta: new Date(Date.now() + m * 60000).toISOString(), rmk: "" })));
ok(c.kind === "ok" && c.list.length === 3 && c.list[0].min === 1, "classify ok, sorted, next 3");
ok(classifyEta([{ eta: new Date(Date.now() - 30 * 60000).toISOString(), rmk: "" }]).kind === "nodata",
   "stale ETA not shown as live");
/* booking + ICS */
ok(bookingRemindDate("2026-12-25T10:00", 7).getDate() === 18, "booking remind = ride - 7d");
ok(bookingRemindDate("2026-01-05T10:00", 14).getMonth() === 11, "booking remind crosses month");
const ics = makeICS([{ start: "2026-12-20T10:00:00Z", title: "復康巴士;預約,提醒", desc: "line1\nline2" }]);
ok(ics.includes("BEGIN:VCALENDAR") && ics.includes("\\;") && ics.includes("\\,") && ics.includes("\\n"), "ICS escaping");
/* alight state machine: simulated GPS sequence */
let st = { minDist: Infinity, announced: {} }; const seq = [];
[1200, 700, 450, 250, 60, 600].forEach(dist => {
  const r = alightStage(dist, 800, st); st = r.state; seq.push(r.stage + (r.fresh ? "*" : "")); });
ok(seq.join(",") === "wait,prepare*,prepare,soon*,now*,over*", "GPS sequence stages: " + seq.join(","));
let st2 = { minDist: Infinity, announced: {} };
ok(alightStage(500, 300, st2).stage === "wait", "advance 300: 500m still wait");
ok(alightStage(250, 300, st2).stage === "soon", "advance 300: 250m soon");
ok(manualStage(5) === "wait" && manualStage(2) === "prepare" &&
   manualStage(1) === "soon" && manualStage(0) === "now", "manual countdown stages");
ok(versionNewer("1.0.1", "1.0.0") && versionNewer("2.0.0", "1.9.9") &&
   !versionNewer("1.0.0", "1.0.0") && !versionNewer("0.9.0", "1.0.0"), "version compare");
/* fare matching: direction-aware, never guess */
ok(fareMatch([["甲站","乙站",6.7,"2026-01-01",""],["乙站","甲站",7.8,"2026-01-01",""]],"甲站","乙站").fare===6.7,"fareMatch direction");
ok(fareMatch([["粉嶺(華明)","清河(循環線)",5.6,"2025-05-06",""]],"粉嶺(華明)","清河(循環線)").fare===5.6,"fareMatch 70K TD record");
ok(fareMatch([["甲站","乙站",6.7,"2026-01-01",""],["丙站","丁站",7.8,"2026-01-01",""]],"戊站","己站")===null,"fareMatch no guess on mismatch");
ok(fareMatch([],"甲","乙")===null,"fareMatch empty");
const fares=JSON.parse(fs.readFileSync(path.join(ROOT,"data/fares.json"),"utf8"));
ok(fares.snapshot==="2026-12-19"&&fares.routes["KMB|70K"]&&fares.routes["KMB|70K"][0][2]===5.6,"TD fare snapshot 70K full fare");
ok(Object.keys(fares.routes).length>1500,"TD fare snapshot coverage "+Object.keys(fares.routes).length+" route keys");
ok(html.includes("雙輪椅泊位")&&html.includes("APP1933")&&html.includes("唔會估邊班有雙輪椅位"),"double wheelchair bay gap honestly labelled");
ok(!/tile\.google|maps\.googleapis|leaflet/i.test(html),"no Google tiles / no Leaflet CDN");
ok(html.includes("tile.openstreetmap.org/{")||html.includes('tile.openstreetmap.org/"+z'),"OSM tile URL per policy");
ok(html.includes("©")&&html.includes("OpenStreetMap contributors")&&html.includes("openstreetmap.org/copyright"),"OSM attribution + licence link");
ok(html.includes("mapTilesToggle")&&html.includes("mapLocked")&&html.includes("離線地圖未載入"),"tiles toggle + lock + offline label");
ok(html.includes("createRouteMap")&&html.includes("data-pin")&&html.includes("map-label"),"real map pins + selected label");
ok(Math.abs(worldXToLon(lonToWorldX(114.17,16),16)-114.17)<1e-9,"mercator lon roundtrip");
ok(Math.abs(worldYToLat(latToWorldY(22.3,16),16)-22.3)<1e-9,"mercator lat roundtrip");
ok(tileUrl(16,53555,28612)==="https://tile.openstreetmap.org/16/53555/28612.png","tileUrl exact policy URL");
ok(tileUrl(2,0,9)===null&&tileUrl(2,-1,1).includes("/2/3/1.png"),"tileUrl bounds/wrap");
ok(fitZoom([{lat:22.49,long:114.13},{lat:22.51,long:114.15}],390,380)>=13,"fitZoom close route");
ok(Math.abs(bearingDeg(22.3,114.17,22.4,114.17))<1,"bearing north ~0");
const sw=fs.readFileSync(path.join(ROOT,"sw.js"),"utf8");
ok(sw.includes("TILE_LIMIT = 150")&&sw.includes("tile.openstreetmap.org"),"SW bounded tile cache");
ok(!/prefetch/i.test(sw.replace(/no[^\n]*prefetch[^\n]*/gi,"")),"SW no tile prefetch/bulk");
ok(html.includes("timeline")&&html.includes("data-board")&&html.includes("data-alightstop"),"route timeline board/alight buttons");
/* i18n parity */
const i18nSrc = html.slice(html.indexOf("const I18N="), html.indexOf("let LANG="));
vm.runInContext(i18nSrc.replace("const I18N=", "I18N="), sandbox);
const langs = Object.keys(sandbox.I18N);
const base = Object.keys(sandbox.I18N["zh-Hant"]).sort().join(",");
ok(langs.length === 3 && langs.every(l => Object.keys(sandbox.I18N[l]).sort().join(",") === base),
   "i18n key parity zh-Hant/zh-Hans/en (" + Object.keys(sandbox.I18N["zh-Hant"]).length + " keys)");
ok(langs.every(l => Object.values(sandbox.I18N[l]).every(v => v && v.trim().length > 0)),
   "i18n no empty strings");
/* MTR snapshot */
const mtrSrc = html.slice(html.indexOf("const MTR="), html.indexOf("const TABS="));
vm.runInContext(mtrSrc.replace("const MTR=", "MTR="), sandbox);
const MTR = sandbox.MTR;
ok(MTR.stations.length === 97, "MTR 97 named stations");
ok(Object.keys(MTR.cats).length === 36, "MTR 36 facility types");
ok(Object.keys(MTR.fac).length === 98, "MTR facility rows for 98 station ids (incl. unnamed 70)");
ok(MTR.stations.every(s => s.tc && s.en && s.lines.length), "MTR stations named with lines");
const adm = MTR.stations.find(s => s.tc === "金鐘");
ok(adm && (MTR.fac[adm.id] || []).some(f => f.k === "AJ3"), "Admiralty has unpaid-area lift (AJ3)");
/* privacy / no ads / no tracking */
ok(!/googletagmanager|google-analytics|adsbygoogle|doubleclick|facebook\.net\/.*fbevents/i.test(html),
   "no ads / no tracking scripts");
ok(!/(api[_-]?key|secret|password|token)\s*[:=]\s*['"][A-Za-z0-9_\-]{12,}/i.test(html),
   "no hard-coded secrets");
ok(html.includes("accessmate.aikeys.v1") && /delete data\.update/.test(html) &&
   !/data\.aiKeys|aiKeys\(\)[\s\S]{0,80}download/.test(html), "AI keys stored separately, excluded from export");
ok(html.includes("永不賣廣告") || html.includes("No ads ever"), "no-ads promise present");
ok(!/cloudflare/i.test(html.replace(/唔放 Cloudflare|不放 Cloudflare|not Cloudflare/g, "")),
   "no Cloudflare dependency");
/* honest-limit strings */
ok(html.includes("404") && html.includes("nlb"), "NLB ETA gap honestly labelled");
ok(html.includes("wakeLock") && html.includes("visibilitychange"), "wake lock + visibility handling present");
ok(!/silent.*audio|無聲音樂.*繞過/.test(html) || html.includes("No silent-audio"), "no silent-audio trick");
/* files */
["manifest.webmanifest","sw.js","version.json","assets/icon-192.png","assets/icon-512.png",
 "assets/icon.svg","README.md","產品比較.md","測試報告.md","data/fares.json"].forEach(f =>
  ok(fs.existsSync(path.join(ROOT, f)), "exists " + f));
const ver = JSON.parse(fs.readFileSync(path.join(ROOT, "version.json"), "utf8"));
ok(ver.version === "1.2.0" && ver.notes["zh-Hant"] && ver.notes["zh-Hans"] && ver.notes.en,
   "version.json trilingual notes");
console.log(`\n${pass}/${pass + fail} tests passed`);
process.exit(fail ? 1 : 0);
