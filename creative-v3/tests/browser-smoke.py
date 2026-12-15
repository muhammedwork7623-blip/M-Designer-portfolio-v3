from __future__ import annotations

import os
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import Error as PlaywrightError, sync_playwright, expect


BASE = os.environ.get("M_DESIGNER_V3_URL", "http://127.0.0.1:4173/M-Designer-portfolio-v3/creative-v3/")
HERE = Path(__file__).resolve().parent
PREVIEWS = HERE.parent / "docs" / "previews"
PREVIEWS.mkdir(parents=True, exist_ok=True)


def scan_accessibility(page, route: str, language: str) -> list[dict]:
    page.goto(BASE + route, wait_until="domcontentloaded")
    page.wait_for_timeout(250)
    page.add_script_tag(path=str(HERE.parent / "node_modules" / "axe-core" / "axe.min.js"))
    if page.locator("html").get_attribute("lang") != language:
        page.locator("[data-language-toggle]").click()
        expect(page.locator("html")).to_have_attribute("lang", language)
    results = page.evaluate("""async () => await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] }
    })""")
    return [
        {"route": route or "home", "language": language, "id": item["id"], "impact": item["impact"], "help": item["help"], "nodes": len(item["nodes"]), "sample": item["nodes"][0]["target"] if item["nodes"] else []}
        for item in results["violations"]
    ]


def main() -> None:
    errors: list[str] = []
    failures: list[str] = []
    checks = 0
    lab_metrics = {"lcp": None, "cls": None}
    axe_findings: list[dict] = []

    with sync_playwright() as playwright:
        try:
            browser = playwright.chromium.launch(channel="msedge", headless=True, args=["--enable-webgl", "--use-gl=swiftshader"])
            browser_label = "Microsoft Edge / Chromium"
        except PlaywrightError:
            browser = playwright.chromium.launch(headless=True, args=["--enable-webgl", "--use-gl=swiftshader"])
            browser_label = "Playwright Chromium"
        browser_version = browser.version
        page = browser.new_page(viewport={"width": 1440, "height": 1000}, reduced_motion="no-preference")
        page.add_init_script("""
          window.__mdLcp = 0; window.__mdCls = 0;
          if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
            new PerformanceObserver(list => { const rows=list.getEntries(); if(rows.length) window.__mdLcp=rows[rows.length-1].startTime; }).observe({type:'largest-contentful-paint', buffered:true});
          }
          if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
            new PerformanceObserver(list => { for(const row of list.getEntries()) if(!row.hadRecentInput) window.__mdCls += row.value; }).observe({type:'layout-shift', buffered:true});
          }
        """)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.goto(BASE, wait_until="domcontentloaded")
        expect(page.locator("#hero-title")).to_be_visible()
        expect(page.locator("#work-grid [data-work-card]")).to_have_count(78)
        checks += 2
        page.wait_for_timeout(1400)
        lab_metrics = page.evaluate("({lcp:window.__mdLcp,cls:window.__mdCls})")
        axe_findings = []
        for route in ("", "cv/", "work/albaik-crispy-addiction/"):
            for language in ("ar", "en"):
                axe_findings.extend(scan_accessibility(page, route, language))
        failures.extend(
            f"axe-core {finding['impact']} {finding['id']} on {finding['route']} ({finding['language']}; {finding['nodes']} nodes; {finding['sample']})"
            for finding in axe_findings
        )
        checks += 6
        page.goto(BASE, wait_until="domcontentloaded")
        if page.locator("html").get_attribute("lang") != "ar":
            page.locator("[data-language-toggle]").click()
        expect(page.locator("html")).to_have_attribute("lang", "ar")
        search = page.locator("#work-search")
        page.keyboard.press("Control+k")
        expect(search).to_be_focused()
        checks += 1

        # Search, category and client filters combine and reset without dropping the source catalogue.
        search.fill("crispy")
        expect(page.locator("#work-grid [data-work-card]:visible")).to_have_count(4)
        page.locator("[data-category-filter='restaurants']").click()
        expect(page.locator("#work-grid [data-work-card]:visible")).to_have_count(4)
        page.locator("#brand-filter").select_option(value="Al Baik")
        expect(page.locator("#work-grid [data-work-card]:visible")).to_have_count(2)
        search.fill("no-such-project-987")
        expect(page.locator("#empty-state")).to_be_visible()
        page.locator("[data-reset-filters]").click()
        expect(page.locator("#work-grid [data-work-card]:visible")).to_have_count(78)
        checks += 4

        # The locale switch updates layout direction and persists using V3's own key.
        page.locator("[data-language-toggle]").click()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page.locator("html")).to_have_attribute("dir", "ltr")
        expect(search).to_have_attribute("placeholder", "Search by brand or project idea…")
        expect(page).to_have_title("Muhammad Al-Masri — Graphic Designer | M DESIGNER")
        page.locator("[data-language-toggle]").click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        assert page.evaluate("localStorage.getItem('m-designer-v3-language')") == "ar"
        checks += 4

        # Quick view opens a native modal, can change its format, and Escape restores focus.
        preview = page.locator("[data-preview]").first
        preview.click()
        dialog = page.locator("[data-work-dialog]")
        expect(dialog).to_be_visible()
        expect(dialog.locator("[data-dialog-variant]")).to_have_count(1)
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
        expect(preview).to_be_focused()
        checks += 4

        # Page refreshes at a generated deep route and at the CV path.
        project_url = BASE + "work/albaik-crispy-chicken/"
        page.goto(project_url, wait_until="domcontentloaded")
        expect(page.locator("[data-project-page]")).to_be_visible()
        expect(page.locator(".project-variants")).to_be_visible()
        page.reload(wait_until="domcontentloaded")
        expect(page.locator("[data-project-page]")).to_be_visible()
        page.add_init_script("window.print = () => { window.__printCalled = true; }")
        page.goto(BASE + "cv/", wait_until="domcontentloaded")
        expect(page.locator(".cv-page")).to_be_visible()
        page.locator("[data-print]").click()
        assert page.evaluate("window.__printCalled") is True
        checks += 5

        # Required viewport sweep; this is browser emulation, not a physical-device claim.
        for width in (360, 390, 768, 1024, 1440):
            page.set_viewport_size({"width": width, "height": 900})
            page.goto(BASE, wait_until="domcontentloaded")
            overflow = page.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            if overflow:
                failures.append(f"horizontal overflow at {width}px")
            expect(page.locator("#hero-title")).to_be_visible()
            checks += 1

        # Reduced-motion preference is browser-emulated; the hero remains available.
        reduced = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        reduced.goto(BASE, wait_until="domcontentloaded")
        expect(reduced.locator("#hero-title")).to_be_visible()
        assert reduced.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches") is True
        checks += 2
        reduced.close()

        # Static content and the project route remain readable when JavaScript is disabled.
        no_js = browser.new_page(viewport={"width": 1024, "height": 800}, java_script_enabled=False)
        no_js.goto(BASE, wait_until="domcontentloaded")
        expect(no_js.locator("#hero-title")).to_be_visible()
        expect(no_js.locator("#work-grid [data-work-card]")).to_have_count(78)
        no_js.locator("#work-grid .work-card__image").first.click()
        expect(no_js.locator("[data-project-page]")).to_be_visible()
        checks += 3
        no_js.close()

        # A throttled connection still exposes the static title and main content before 3D finishes.
        slow = browser.new_page(viewport={"width": 1024, "height": 800})
        cdp = slow.context.new_cdp_session(slow)
        cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {
            "offline": False, "latency": 250, "downloadThroughput": 120 * 1024,
            "uploadThroughput": 48 * 1024, "connectionType": "cellular3g",
        })
        slow.goto(BASE, wait_until="domcontentloaded", timeout=30000)
        expect(slow.locator("#hero-title")).to_be_visible()
        expect(slow.locator("#work-grid [data-work-card]")).to_have_count(78)
        checks += 2
        slow.close()

        # A touch-capable phone context can use the viewer without hover.
        phone = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        phone.goto(BASE, wait_until="domcontentloaded")
        phone.locator("[data-preview]").first.tap()
        expect(phone.locator("[data-work-dialog]")).to_be_visible()
        phone.locator("[data-dialog-close]").tap()
        expect(phone.locator("[data-work-dialog]")).not_to_be_visible()
        checks += 2
        phone.close()

        # Force a single WebP failure and confirm the JPEG fallback succeeds on a deep link.
        fallback_page = browser.new_page(viewport={"width": 1000, "height": 800})
        fallback_page.route("**/albaik-crispy-chicken-0.webp", lambda route: route.abort())
        fallback_page.goto(project_url, wait_until="domcontentloaded")
        image = fallback_page.locator(".project-variant img").first
        image.wait_for(state="visible")
        fallback_page.wait_for_function("img => img.complete && img.naturalWidth > 0", arg=image.element_handle())
        expect(image).to_have_attribute("src", "/M-Designer-portfolio-v3/assets/img/albaik-crispy-chicken-0.jpg")
        checks += 2
        fallback_page.close()

        # Simulate context loss only; actual GPU/device loss cannot be forced by this test.
        page.goto(BASE, wait_until="domcontentloaded")
        page.wait_for_timeout(2500)
        canvas = page.locator("[data-scene-canvas]")
        if canvas.count():
            scene_rendered = canvas.evaluate("el => el.classList.contains('is-ready')")
            canvas.evaluate("el => el.dispatchEvent(new Event('webglcontextlost', {cancelable:true}))")
            expect(page.locator("[data-scene-fallback]")).to_be_visible()
            checks += 1
        else:
            scene_rendered = False

        # Save reviewable desktop and phone captures from Chromium.
        page.set_viewport_size({"width": 1440, "height": 1050})
        page.goto(BASE, wait_until="domcontentloaded")
        page.wait_for_timeout(1800)
        page.screenshot(path=str(PREVIEWS / "m-designer-v3-desktop.png"), full_page=False, animations="disabled")
        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(BASE, wait_until="domcontentloaded")
        page.wait_for_timeout(900)
        page.screenshot(path=str(PREVIEWS / "m-designer-v3-mobile.png"), full_page=False, animations="disabled")

        if errors:
            failures.extend(f"browser error: {error}" for error in errors)
        browser.close()

    print(f"{browser_label} checks passed: {checks}")
    print(f"WebGL scene rendered before simulated loss: {scene_rendered}")
    print(f"Lab vitals at 1440x1000: LCP {lab_metrics['lcp']:.0f}ms; CLS {lab_metrics['cls']:.3f}; INP not measured as field data.")
    print(f"axe-core WCAG 2.2 AA / best-practice violations across home, CV and project pages in Arabic/English: {len(axe_findings)}")
    for finding in axe_findings:
        print("AXE " + json.dumps(finding, ensure_ascii=True))
    print(f"Screenshots: {PREVIEWS}")
    print("Optional Firefox/WebKit: not run by this Chromium smoke script.")
    build = HERE.parent / "dist"
    assets = build / "v3-assets"
    html_bytes = (build / "index.html").stat().st_size
    css_bytes = next(assets.glob("index-*.css")).stat().st_size
    app_bytes = next(assets.glob("index-*.js")).stat().st_size
    scene_bytes = next(assets.glob("world-*.js")).read_bytes()
    scene_gzip_bytes = int(subprocess.run(
        ["node", "--input-type=module", "-e", "import { readFileSync, readdirSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; const file = readdirSync('dist/v3-assets').find(name => name.startsWith('world-')); console.log(gzipSync(readFileSync(`dist/v3-assets/${file}`)).length);"],
        cwd=HERE.parent, capture_output=True, text=True, check=True,
    ).stdout.strip())
    print(f"Build bytes — HTML {html_bytes}; CSS {css_bytes}; app JS {app_bytes}; deferred 3D {len(scene_bytes)} ({scene_gzip_bytes} gzip).")
    report = (
        "# M DESIGNER V3 — performance check\n\n"
        f"Run: {datetime.now(timezone.utc).isoformat()}\n"
        f"Browser: {browser_label} {browser_version}; viewport 1440×1000.\n"
        f"Lab LCP: {lab_metrics['lcp']:.0f} ms. Lab CLS: {lab_metrics['cls']:.3f}.\n"
        "INP: not reported; a local browser run is not field p75 data.\n\n"
        f"axe-core WCAG 2.2 AA / best-practice findings across the home, CV and project pages in Arabic and English: {len(axe_findings)}.\n"
        f"Finding IDs: {', '.join(finding['id'] for finding in axe_findings) or 'none'}.\n"
        "Automated accessibility scans cover the home, CV and a direct project page in both languages; they do not replace manual review.\n\n"
        "## Built bytes\n\n"
        f"Static HTML: {html_bytes:,} bytes; CSS: {css_bytes:,}; app JavaScript: {app_bytes:,}; deferred 3D JavaScript: {len(scene_bytes):,} ({scene_gzip_bytes:,} gzip).\n\n"
        "The HTML/CSS/app and deferred 3D byte budgets are verified by `tests/build.test.mjs`.\n"
        "These local lab values describe this machine and run only; they are not production field metrics.\n"
    )
    (PREVIEWS.parent / "performance-report.md").write_text(report, encoding="utf-8")
    if failures:
        for failure in failures:
            print(f"FAIL: {failure}")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
