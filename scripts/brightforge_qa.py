#!/usr/bin/env python3
"""Bright Forge own-site QA runner.

Runs repeatable checks that should happen before we call Bright Forge site work done.
Default mode is local/full: build, static checks, and rendered browser screenshots if Edge/Chrome is available.
CI should use --static-only after npm run build.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from typing import Iterable

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
PUBLIC_SITEMAP = ROOT / "public" / "sitemap.xml"
SCREENSHOT_DIR = ROOT / "qa-artifacts" / "screenshots"
BASE_URL = "https://brightforge.com.ph"
ORANGE = "#f0622a"

REPRESENTATIVE_PATHS = [
    "/",
    "/seo-services-philippines/",
    "/content-seo-services-philippines/",
    "/seo-command-centre/",
    "/case-studies/car-auction-seo/",
    "/case-studies/ai-fintech-saas-geo/",
]

EXEMPT_H1_SPAN_PATHS = {
    "thanks/index.html",
}

LIGHT_CARD_PATTERNS = [
    "background: #fff",
    "background:#fff",
    "background: white",
    "background:white",
    "background-color: #fff",
    "background-color:#fff",
    "background-color: white",
    "background-color:white",
    "#f8fafc",
    "#ffffff",
]

DARK_PREMIUM_PAGE_HINTS = [
    "#0d0f1a",
    "#080816",
    "#0b1020",
    "rgba(240, 98, 42",
    ORANGE,
]


def resolve_cmd(cmd: list[str]) -> list[str]:
    if not cmd:
        return cmd
    executable = shutil.which(cmd[0])
    if executable:
        return [executable, *cmd[1:]]
    return cmd


def run(cmd: list[str], *, cwd: Path = ROOT, timeout: int = 600) -> subprocess.CompletedProcess[str]:
    resolved = resolve_cmd(cmd)
    print(f"$ {' '.join(cmd)}")
    return subprocess.run(resolved, cwd=cwd, timeout=timeout, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)


def fail(message: str) -> None:
    print(f"FAIL: {message}")
    raise SystemExit(1)


def warn(message: str) -> None:
    print(f"WARN: {message}")


def ok(message: str) -> None:
    print(f"OK: {message}")


class H1Parser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.h1_depth = 0
        self.in_span = 0
        self.h1_count = 0
        self.h1_has_span: list[bool] = []
        self._current_has_span = False

    def handle_starttag(self, tag: str, attrs) -> None:  # type: ignore[no-untyped-def]
        tag = tag.lower()
        if tag == "h1":
            self.h1_depth += 1
            self.h1_count += 1
            self._current_has_span = False
        elif self.h1_depth and tag == "span":
            self.in_span += 1
            self._current_has_span = True

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "span" and self.in_span:
            self.in_span -= 1
        elif tag == "h1" and self.h1_depth:
            self.h1_depth -= 1
            self.h1_has_span.append(self._current_has_span)


class H2Parser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_h2 = 0
        self.h2_count = 0
        self.h2_without_span = 0
        self._current_has_span = False

    def handle_starttag(self, tag: str, attrs) -> None:  # type: ignore[no-untyped-def]
        tag = tag.lower()
        if tag == "h2":
            self.in_h2 += 1
            self.h2_count += 1
            self._current_has_span = False
        elif self.in_h2 and tag == "span":
            self._current_has_span = True

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "h2" and self.in_h2:
            self.in_h2 -= 1
            if not self._current_has_span:
                self.h2_without_span += 1


def html_files() -> Iterable[Path]:
    if not DIST.exists():
        fail("dist/ does not exist. Run npm run build first, or run this script without --static-only.")
    yield from DIST.rglob("*.html")


def rel(path: Path) -> str:
    return path.relative_to(DIST).as_posix()


def page_url_from_dist_file(path: Path) -> str:
    r = rel(path)
    if r == "index.html":
        return f"{BASE_URL}/"
    if r.endswith("/index.html"):
        return f"{BASE_URL}/{r[:-10]}"
    return f"{BASE_URL}/{r}"


def route_to_dist_path(route: str) -> Path:
    route = route.strip() or "/"
    if route == "/":
        return DIST / "index.html"
    return DIST / route.strip("/") / "index.html"


def check_sitemap() -> None:
    sitemap = DIST / "sitemap.xml"
    if not sitemap.exists():
        sitemap = PUBLIC_SITEMAP
    if not sitemap.exists():
        fail("sitemap.xml is missing from dist/ and public/")
    try:
        tree = ET.parse(sitemap)
    except ET.ParseError as exc:
        fail(f"sitemap XML parse failed: {exc}")
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    entries = tree.findall("sm:url", ns)
    locs = [entry.findtext("sm:loc", "", ns) for entry in entries]
    dupes = [loc for loc, count in Counter(locs).items() if count > 1]
    if dupes:
        fail(f"duplicate sitemap URLs: {dupes[:10]}")
    if f"{BASE_URL}/seo-command-centre/" not in locs:
        fail("/seo-command-centre/ missing from sitemap")

    # Inspect the output independently of the route lists that generate both maps.
    lastmod = {loc: entry.findtext("sm:lastmod", "", ns) for loc, entry in zip(locs, entries)}
    expected = set()
    titles, descriptions = {}, {}
    directory = route_to_dist_path("/site-index/")
    if not directory.exists():
        fail("missing HTML site index")
    for path in html_files():
        if path.name != "index.html":  # Skip 404.html, form detection and verification files.
            continue
        html = path.read_text(encoding="utf-8")
        head = BeautifulSoup(html.partition("</head>")[0], "html.parser")
        robots = head.select('meta[name="robots" i], meta[name="googlebot" i]')
        if any(re.search(r"\b(noindex|none)\b", tag.get("content", ""), re.I) for tag in robots):
            continue
        if path == directory:
            fail("/site-index/ must remain noindex")
        url = page_url_from_dist_file(path)
        if [tag.get("href") for tag in head.select('link[rel~="canonical"]')] != [url]:
            fail(f"expected one self-canonical link on {url}")
        # Read only the document head. Accessible SVG graphics may have a title of their own.
        def unique_text(selector, field, seen):
            tags = head.select(selector)
            if len(tags) != 1:
                fail(f"expected one {field} on {url}, got {len(tags)}")
            text = " ".join((tags[0].get("content") or tags[0].get_text()).split())
            if not text or re.search(r"\bPHT\b|\bundefined\b|\[object Object\]", text):
                fail(f"invalid {field} on {url}: {text!r}")
            key = text.casefold()
            if key in seen:
                fail(f"duplicate {field} on {url} and {seen[key]}")
            seen[key] = url
            # The homepage title experiment must not replace the public share title.
            if url == "https://brightforge.com.ph/" and field == "title" and text == "test":
                text = "SEO Agency Philippines | Bright Forge"
            for attr, prefix in [("property", "og"), ("name", "twitter")]:
                values = head.select(f'meta[{attr}="{prefix}:{field}"]')
                if [" ".join(tag.get("content", "").split()) for tag in values] != [text]:
                    fail(f"inconsistent {prefix}:{field} on {url}")

        unique_text("title", "title", titles)
        unique_text('meta[name="description"]', "description", descriptions)
        graphs = [json.loads(tag.string) for tag in head.select('script[type="application/ld+json"]')]
        types = Counter(g.get("@type") for g in graphs if isinstance(g, dict) and isinstance(g.get("@type"), str))
        for kind in ("Article", "BlogPosting", "Service", "ProfilePage", "WebPage"):
            if types[kind] > 1:
                fail(f"multiple {kind} graphs on {url}")
        if rel(path).startswith("case-studies/") and rel(path) != "case-studies/index.html":
            articles = [g for g in graphs if g.get("@type") == "Article"]
            if len(articles) != 1 or articles[0].get("author", {}).get("@type") != "Organization":
                fail(f"expected one agency-authored case study on {url}")
        if rel(path).startswith("authors/") and types["ProfilePage"] != 1:
            fail(f"missing profile on {url}")
        expected.add(url)
        modified = head.select_one('meta[property="article:modified_time"]')
        if modified and url in lastmod:
            raw = modified.get("content", "")
            try:
                edited = datetime.strptime(raw, "%B %d, %Y") if "," in raw else datetime.fromisoformat(raw)
            except ValueError:
                fail(f"invalid article modification date on {url}: {raw!r}")
            if lastmod[url][:10] != edited.date().isoformat():
                fail(f"sitemap lastmod for {url} is {lastmod[url]!r}, expected {edited.date()}")

    ok(f"Checked unique page titles, descriptions, social tags and main schemas on {len(expected)} indexable pages")
    listed = set(locs)
    if listed != expected:
        fail(f"XML sitemap missing {sorted(expected - listed)[:10]}, unexpected {sorted(listed - expected)[:10]}")
    index = BeautifulSoup(directory.read_text(encoding="utf-8"), "html.parser")
    links = Counter(a.get("href", "") for a in index.select("#directory-links a[data-directory-page]"))
    routes = Counter(url.removeprefix(BASE_URL) for url in expected)
    if links != routes:
        fail(f"site index missing {list(routes - links)[:10]}, extra or repeated {list(links - routes)[:10]}")
    ok(f"XML sitemap and site index match all {len(locs)} canonical indexable pages")


def check_h1_spans() -> None:
    missing = []
    multiple = []
    for path in html_files():
        parser = H1Parser()
        parser.feed(path.read_text(encoding="utf-8", errors="ignore"))
        r = rel(path)
        if parser.h1_count > 1:
            multiple.append(f"{r} ({parser.h1_count})")
        if r not in EXEMPT_H1_SPAN_PATHS and parser.h1_count and not any(parser.h1_has_span):
            if not r.startswith("blog/") and not r.startswith("author/") and not r.startswith("authors/"):
                missing.append(r)
    if multiple:
        warn("pages with multiple H1s: " + ", ".join(multiple[:10]))
    if missing:
        fail("non-exempt pages with H1 but no span: " + ", ".join(missing[:20]))
    ok("H1 orange-span structure present on non-exempt page templates")


def check_h2_spans() -> None:
    offenders = []
    for path in html_files():
        r = rel(path)
        if r.startswith("blog/") or r.startswith("author/"):
            continue
        parser = H2Parser()
        parser.feed(path.read_text(encoding="utf-8", errors="ignore"))
        if parser.h2_without_span:
            offenders.append(f"{r} ({parser.h2_without_span})")
    if offenders:
        warn("non-blog pages with H2s missing span:")
        for offender in offenders[:30]:
            print(f"  - {offender}")
    else:
        ok("H2 orange-span structure present on non-blog pages")


def check_light_cards() -> None:
    offenders = []
    for path in (ROOT / "src").rglob("*.astro"):
        text = path.read_text(encoding="utf-8", errors="ignore")
        lower = text.lower()
        has_dark_premium = any(h.lower() in lower for h in DARK_PREMIUM_PAGE_HINTS)
        if not has_dark_premium:
            continue
        hits = [p for p in LIGHT_CARD_PATTERNS if p.lower() in lower]
        if hits:
            offenders.append((path.relative_to(ROOT).as_posix(), hits[:5]))
    # This is a warning, not a hard fail: some light backgrounds may be intentional outside dark sections.
    if offenders:
        warn("possible light-card CSS inside dark premium files:")
        for file, hits in offenders[:20]:
            print(f"  - {file}: {', '.join(hits)}")
    else:
        ok("no obvious light-card CSS patterns found in dark premium source files")


def check_market_spelling() -> None:
    """American English by default; British-style spelling on the UK, Australia and New Zealand pages."""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from market_spelling import check_dist

    problems = check_dist(DIST)
    for line in problems[:40]:
        print(f"  - {line}")
    if problems:
        fail(f"{len(problems)} spelling(s) break the market policy (see scripts/market_spelling.py)")
    ok("spelling by market: American on general pages, British-style on UK, Australia and New Zealand pages")


def check_required_routes() -> None:
    missing = []
    for route in REPRESENTATIVE_PATHS:
        if not route_to_dist_path(route).exists():
            missing.append(route)
    if missing:
        fail("representative routes missing from build: " + ", ".join(missing))
    ok("representative routes are built")


def find_browser() -> str | None:
    candidates = [
        os.environ.get("BRIGHTFORGE_BROWSER"),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        shutil.which("msedge"),
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chrome"),
    ]
    for candidate in candidates:
        if candidate and Path(candidate).exists():
            return candidate
    return None


def wait_for(url: str, timeout: int = 30) -> None:
    deadline = time.time() + timeout
    last_error = None
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as response:
                if response.status < 500:
                    return
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            time.sleep(0.5)
    fail(f"preview server did not become ready at {url}: {last_error}")


def run_rendered_checks(routes: list[str], *, keep_server: bool = False) -> None:
    browser = find_browser()
    if not browser:
        warn("no Edge/Chrome browser found, skipping rendered screenshot checks")
        return

    preview = subprocess.Popen(
        resolve_cmd(["npm", "run", "preview", "--", "--host", "127.0.0.1"]),
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        wait_for("http://127.0.0.1:4321/")
        SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
        for route in routes:
            safe = route.strip("/").replace("/", "__") or "home"
            for name, size in {"desktop": "1440,1600", "mobile": "390,1200"}.items():
                out = SCREENSHOT_DIR / f"{safe}-{name}.png"
                url = f"http://127.0.0.1:4321{route}"
                cp = run([
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-sandbox",
                    f"--window-size={size}",
                    f"--screenshot={out}",
                    url,
                ], timeout=120)
                if cp.returncode != 0 or not out.exists():
                    fail(f"screenshot failed for {route} {name}: {cp.stdout[-1000:]}")
        ok(f"rendered screenshots written to {SCREENSHOT_DIR}")
    finally:
        if not keep_server:
            preview.terminate()
            try:
                preview.wait(timeout=10)
            except subprocess.TimeoutExpired:
                preview.kill()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--static-only", action="store_true", help="Skip build and browser checks. Use in CI after npm run build.")
    parser.add_argument("--skip-build", action="store_true", help="Do not run npm run build before static checks.")
    parser.add_argument("--routes", nargs="*", default=REPRESENTATIVE_PATHS, help="Routes to screenshot in rendered mode.")
    args = parser.parse_args()

    if not args.static_only and not args.skip_build:
        cp = run(["npm", "run", "build"], timeout=600)
        if cp.returncode != 0:
            print(cp.stdout)
            fail("npm run build failed")
        ok("npm run build passed")

    check_required_routes()
    check_sitemap()
    check_h1_spans()
    check_h2_spans()
    check_light_cards()
    check_market_spelling()

    if not args.static_only:
        run_rendered_checks(args.routes)

    ok("Bright Forge QA complete")


if __name__ == "__main__":
    main()
