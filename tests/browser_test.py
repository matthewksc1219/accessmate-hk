#!/usr/bin/env python3
"""Browser test + screenshots using headless Chromium (no Playwright dependency).
Loads index.html?demo=1&autotest=1 (in-page checks incl. simulated GPS sequence,
visibilitychange return warning, i18n parity, horizontal overflow), captures
mobile/tablet/desktop screenshots and a print PDF. Screenshots stay local."""
import pathlib, re, shutil, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"; SHOTS.mkdir(exist_ok=True)
URL = (ROOT / "index.html").as_uri() + "?demo=1"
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
def run_chrome(args, timeout=90):
    return subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-sandbox",
                           "--hide-scrollbars", "--virtual-time-budget=8000"] + args,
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
failed = [n for c, n in checks if not c]
print(f"\n{len(checks)-len(failed)}/{len(checks)} browser checks passed")
sys.exit(1 if failed else 0)
