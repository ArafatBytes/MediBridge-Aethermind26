"""Capture phone-sized screenshots of the MediBridge prototype for the demo video.

Usage:  python scripts/capture_screens.py [base-url] [shot names...]
Needs:  pip install playwright pillow && playwright install chromium

Every screen is the real prototype, opened in a 390x844 phone viewport with the
demo login already set. Images are written to public/screens/.

A name ending in "-full" is the whole page, for scrolling in the video. It is
photographed one screen at a time and joined, because one very tall screenshot
repeats parts of the page. Its bottom dock is saved separately as "<name>-dock.png".
"""

import io
import json
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import TimeoutError as PlaywrightTimeout
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "https://medibridge-tan-three.vercel.app"
OUT = Path(__file__).resolve().parent.parent / "public" / "screens"
OUT.mkdir(parents=True, exist_ok=True)

DEFAULTS = {
    "language": "en",
    "theme": "default",
    "textScale": 1,
    "simpleMode": False,
    "dyslexia": False,
    "motion": "system",
    "readAloud": False,
    "soundVolume": 0.4,
    "soundTimer": 30,
}

# name, path, settings overrides, whole page?, (optional) a button to press first
SHOTS = [
    ("landing", "/", {}, False),
    ("landing-bn", "/", {"language": "bn"}, False),
    ("home", "/home", {}, False),
    ("home-simple", "/home?as=abba", {"simpleMode": True, "readAloud": True}, False),
    ("home-simple-bn", "/home?as=abba", {"simpleMode": True, "readAloud": True, "language": "bn"}, False),
    ("timeline-full", "/timeline", {"motion": "reduce"}, True),
    ("record", "/records/abba-2026-03-lab", {}, False),
    ("record-rx-full", "/records/abba-2026-04-rx", {"motion": "reduce"}, True),
    ("explain", "/records/abba-2026-04-rx/explain", {}, False),
    ("explain-bn-full", "/records/abba-2026-04-rx/explain", {"language": "bn", "motion": "reduce"}, True),
    ("family-full", "/family", {"motion": "reduce"}, True),
    ("blood-donors-full", "/blood/request", {"motion": "reduce"}, True, "Find donors"),
    ("home-simple-full", "/home?as=abba", {"simpleMode": True, "readAloud": True, "motion": "reduce"}, True),
    ("blood-donor-full", "/blood?as=nabila", {"motion": "reduce"}, True),
    ("add", "/add", {}, False),
    ("bridge-pack-full", "/bridge-pack?as=shahed", {"motion": "reduce"}, True),
    ("shared-pack-full", "/share/demo-nasima", {"motion": "reduce"}, True),
    ("accessibility-full", "/settings/accessibility", {"motion": "reduce"}, True),
    # The same screen in each theme and comfort setting (AX-01 to AX-11)
    ("theme-cvd-rg", "/timeline", {"theme": "cvd-rg"}, False),
    ("theme-cvd-by", "/timeline", {"theme": "cvd-by"}, False),
    ("theme-mono", "/timeline", {"theme": "mono"}, False),
    ("home-contrast", "/home", {"theme": "contrast"}, False),
    ("home-text-200", "/home", {"textScale": 2}, False),
    ("home-dyslexia", "/home", {"dyslexia": True}, False),
]

only = set(sys.argv[2:])

DOCK = "nav.fixed.bottom-0"
# Everything except the dock becomes invisible, on a transparent page, so the dock can be saved alone.
ONLY_DOCK = """
  html, body, #root { background: transparent !important; }
  body * { visibility: hidden !important; }
  nav.fixed.bottom-0, nav.fixed.bottom-0 * { visibility: visible !important; }
"""
HIDE_DOCK = "nav.fixed.bottom-0 { display: none !important; }"


def init_script(settings: dict) -> str:
    stored = json.dumps({"state": {**DEFAULTS, **settings}, "version": 1})
    return f"""
      try {{
        sessionStorage.setItem('medibridge-demo-access', '1');
        localStorage.setItem('medibridge-settings', {json.dumps(stored)});
      }} catch (e) {{}}
    """


STATIC_BAR = "header[data-app-bar] { position: static !important; }"
VIEW_HEIGHT = 844


def capture(browser, name, path, settings, full, scale, press=None):
    context = browser.new_context(
        viewport={"width": 390, "height": VIEW_HEIGHT},
        device_scale_factor=scale,
        is_mobile=True,
        has_touch=True,
        locale="en-GB",
        timezone_id="Asia/Dhaka",
        reduced_motion="reduce" if full else "no-preference",
    )
    try:
        context.add_init_script(init_script(settings))
        page = context.new_page()
        try:
            page.goto(BASE + path, wait_until="networkidle", timeout=60_000)
        except PlaywrightTimeout:
            # The page loaded but something is still fetching: carry on. A failed connection is a
            # different error and is not caught here, so it can never be saved as a screenshot.
            print("  (network still busy)", name, flush=True)
        if "MediBridge" not in page.title():
            raise RuntimeError(f"the app did not load (page title: {page.title()!r})")
        # The app opens on a loading screen that draws Doel. Wait until the app itself takes it
        # away (it adds the class "done"), then for the fade and the first screen's own entrance.
        page.wait_for_function(
            "() => { const s = document.getElementById('splash'); return !s || s.classList.contains('done'); }",
            timeout=60_000,
        )
        page.wait_for_timeout(3500)
        if press:
            # A plain DOM click: the button can sit under the dock, where a real tap would miss it.
            page.get_by_role("button", name=press).first.evaluate("button => button.click()")
            page.wait_for_timeout(5000)
        target = OUT / f"{name}.png"
        if not full:
            page.screenshot(path=str(target), timeout=90_000)
            print("saved", target.name, flush=True)
            return

        def height():
            return page.evaluate("document.documentElement.scrollHeight")

        # Walk down the page so anything revealed on scroll is drawn, then return to the top.
        for y in range(0, height(), 500):
            page.evaluate(f"window.scrollTo(0, {y})")
            page.wait_for_timeout(120)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(500)

        # The bottom dock is fixed to the phone's screen. Save it on its own (the video pins it
        # to the phone), then hide it and let the top bar scroll away with the page.
        dock = page.locator(DOCK)
        if dock.count():
            only = page.add_style_tag(content=ONLY_DOCK)
            page.wait_for_timeout(200)
            dock.first.screenshot(path=str(OUT / f"{name}-dock.png"), omit_background=True, timeout=90_000)
            only.evaluate("node => node.remove()")
        page.add_style_tag(content=HIDE_DOCK + STATIC_BAR)
        page.wait_for_timeout(300)

        total = height()
        sheet = Image.new("RGB", (390 * scale, total * scale), "white")
        y = 0
        while True:
            y = max(0, min(y, total - VIEW_HEIGHT))
            page.evaluate(f"window.scrollTo(0, {y})")
            page.wait_for_timeout(350)
            at = page.evaluate("Math.round(window.scrollY)")
            tile = Image.open(io.BytesIO(page.screenshot(timeout=90_000))).convert("RGB")
            sheet.paste(tile, (0, at * scale))
            if y >= total - VIEW_HEIGHT:
                break
            y += VIEW_HEIGHT
        sheet.save(target)
        print("saved", target.name, f"({total} px tall)", flush=True)
    finally:
        context.close()


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    failed = []
    for name, path, settings, full, *rest in SHOTS:
        if only and name not in only:
            continue
        if not only and (OUT / f"{name}.png").exists():
            continue  # already captured; name a shot to capture it again
        # A whole page is always 2x. A single screen is tried at 3x, then 2x. Each gets a second go,
        # since the usual failure is a dropped connection.
        for scale in ([2, 2] if full else [3, 3, 2]):
            try:
                capture(browser, name, path, settings, full, scale, *rest)
                break
            except Exception as error:
                print("  failed", name, f"at {scale}x:", str(error).splitlines()[0][:100], flush=True)
        else:
            failed.append(name)
    browser.close()
    if failed:
        sys.exit("NOT captured: " + ", ".join(failed))
