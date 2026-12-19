#!/usr/bin/env python3
"""Browser test + screenshots using headless Chromium (no Playwright dependency).
Loads index.html?demo=1&autotest=1 (in-page checks incl. simulated GPS sequence,
visibilitychange return warning, i18n parity, horizontal overflow), captures
mobile/tablet/desktop screenshots and a print PDF. Screenshots stay local."""
import functools, http.server, pathlib, re, shutil, subprocess, sys, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"; SHOTS.mkdir(exist_ok=True)
_handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
_server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), _handler)
threading.Thread(target=_server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{_server.server_address[1]}/index.html"
URL = BASE + "?demo=1"
CANDIDATES = [
    pathlib.Path.home() / ".cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell",
    pathlib.Path(shutil.which("chromium") or "/nonexistent"),
    pathlib.Path(shutil.which("google-chrome") or "/nonexistent"),
]
CHROME = next((str(p) for p in CANDIDATES if p.exists()), None)
if not CHROME:
    print("FAIL - no headless Chromium found"); sys.exit(1)
checks = []
def ok(cond, name):
    checks.append((bool(cond), name)); print(("  ok - " if cond else "  FAIL - ") + name)
def run_chrome(args, timeout=90, budget=8000):
    return subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-sandbox",
                           "--hide-scrollbars", f"--virtual-time-budget={budget}"] + args,
                          capture_output=True, text=True, timeout=timeout)
res = run_chrome(["--dump-dom", "--window-size=390,844", URL + "&autotest=1"])
dom = res.stdout
m = re.search(r"AUTOTEST (\d+)/(\d+) :: ([^<]+)", dom)
ok(m is not None, "autotest results present in DOM")
if m:
    print("   ", m.group(0)[:800])
    ok(m.group(1) == m.group(2) and "FAIL" not in m.group(3),
       f"all in-page autotest checks pass ({m.group(1)}/{m.group(2)})")
ok("暢行伴" in dom, "app name rendered")
ok("提示落車" in dom and "巴士到站" in dom, "bus ETA + alight tabs rendered")
ok("999" in dom, "emergency content rendered")
for name, size in [("desktop", "1280,900"), ("tablet", "834,1112"), ("mobile", "390,844")]:
    out = SHOTS / f"{name}.png"
    run_chrome([f"--window-size={size}", f"--screenshot={out}", URL])
    ok(out.exists() and out.stat().st_size > 5000,
       f"{name} screenshot captured ({out.stat().st_size if out.exists() else 0} bytes)")
pdf = SHOTS / "print-preview.pdf"
run_chrome([f"--print-to-pdf={pdf}", "--no-pdf-header-footer", URL])
ok(pdf.exists() and pdf.stat().st_size > 3000,
   f"print PDF generated ({pdf.stat().st_size if pdf.exists() else 0} bytes)")
# route detail map screenshot (real tiles if network allows, schematic fallback otherwise)
map_url = BASE + "?route=70K&board=16"
res_map = run_chrome(["--dump-dom", "--window-size=390,844", map_url], timeout=180, budget=45000)
ok("mapSlot" in res_map.stdout and ("routeMap" in res_map.stdout or "示意圖" in res_map.stdout),
   "route detail map or fallback rendered")
ok("OpenStreetMap contributors" in res_map.stdout or "示意圖" in res_map.stdout,
   "OSM attribution or fallback label present")
ok("tile.openstreetmap.org" in res_map.stdout or "示意圖" in res_map.stdout,
   "OSM tile imgs requested or honest fallback")
out = SHOTS / "mobile-map.png"
run_chrome(["--window-size=390,844", f"--screenshot={out}", map_url], timeout=180, budget=45000)
ok(out.exists() and out.stat().st_size > 5000,
   f"mobile-map screenshot captured ({out.stat().st_size if out.exists() else 0} bytes)")


# v1.3 MTR page: journey planner, fast-exit reverse, next train, help card
mtr_url = BASE + "?tab=mtr"
res_mtr = run_chrome(["--dump-dom", "--window-size=390,844", mtr_url], timeout=120, budget=20000)
for needle, name in [("港鐵簡易行程指南", "MTR journey planner rendered"),
                     ("快捷出站反推", "fast-exit reverse rendered"),
                     ("Next Train", "next train section rendered"),
                     ("非緊急求助大字卡", "help card rendered"),
                     ("輪椅活動摺板預約提醒", "ramp reminder rendered"),
                     ("交通消息", "traffic news rendered"),
                     ("估算", "journey time labelled estimate")]:
    ok(needle in res_mtr.stdout, name)
out = SHOTS / "mobile-mtr.png"
run_chrome(["--window-size=390,844", f"--screenshot={out}", mtr_url], timeout=120, budget=20000)
ok(out.exists() and out.stat().st_size > 5000,
   f"mobile-mtr screenshot captured ({out.stat().st_size if out.exists() else 0} bytes)")

# v1.3.1 auto-locate: mock permission granted / prompt / denied
for state, needles in [
    ("granted", [("示範定位", "auto-locate granted shows nearby without tap"),
                 ("定位準確度約", "accuracy shown"),
                 ("定位更新時間", "updated time shown"),
                 ("其他附近車站（按距離）", "other stops distance-sorted")]),
    ("prompt", [("允許定位睇附近路線", "prompt state extra-large allow button"),
                ("唔儲存、唔上傳", "prompt privacy line")]),
    ("denied", [("定位權限已拒絕", "denied state guide"),
                ("唔會反覆彈窗", "denied no-nag promise"),
                ("手動搜尋路線", "denied manual search fallback")]),
]:
    res_g = run_chrome(["--dump-dom", "--window-size=390,844", BASE + f"?geo={state}"],
                       timeout=120, budget=20000)
    for needle, name in needles:
        ok(needle in res_g.stdout, f"{state}: {name}")
    ok("開啟時自動定位" in res_g.stdout, f"{state}: auto-locate toggle rendered")
out = SHOTS / "mobile-autolocate.png"
run_chrome(["--window-size=390,844", f"--screenshot={out}", BASE + "?geo=prompt"],
           timeout=120, budget=20000)
ok(out.exists() and out.stat().st_size > 5000,
   f"mobile-autolocate screenshot captured ({out.stat().st_size if out.exists() else 0} bytes)")

failed = [n for c, n in checks if not c]
print(f"\n{len(checks)-len(failed)}/{len(checks)} browser checks passed")
sys.exit(1 if failed else 0)
