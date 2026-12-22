import sys
import json
import re
import argparse
import asyncio
import urllib.request
from urllib.parse import quote_plus, urljoin
from playwright.async_api import async_playwright

sys.stdout.reconfigure(encoding="utf-8")


def emit(event_type: str, payload):
    print(json.dumps({"type": event_type, "data": payload}, ensure_ascii=False), flush=True)


def clean_phone_and_type(raw: str):
    if not raw:
        return "", "", "none"
    cleaned = re.sub(r"[^\d+\-() ]", "", raw).strip()
    digits = re.sub(r"\D", "", cleaned)
    if not digits:
        return "", "", "none"

    normalized = digits
    if len(digits) == 10 and digits[0] in "6789":
        normalized = "+91" + digits
        phone_type = "mobile"
    elif len(digits) == 11 and digits.startswith("0") and digits[1] in "6789":
        normalized = "+91" + digits[1:]
        phone_type = "mobile"
    elif len(digits) == 12 and digits.startswith("91") and digits[2] in "6789":
        normalized = "+" + digits
        phone_type = "mobile"
    elif len(digits) >= 10 and digits.startswith("0"):
        phone_type = "landline"
    else:
        phone_type = "mobile" if len(digits) == 10 else "landline"

    return cleaned, normalized, phone_type


def fetch_html_sync(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
    )
    with urllib.request.urlopen(req, timeout=2.5) as resp:
        ct = resp.headers.get("Content-Type", "")
        if "text/html" not in ct and "text/plain" not in ct:
            return ""
        return resp.read(200_000).decode("utf-8", errors="ignore")


def enrich_from_website_sync(url: str) -> dict:
    result = {"email": "", "whatsapp": "", "instagram": "", "facebook": "", "linkedin": ""}
    if not url:
        return result
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    bad_domains = ("example.com", "sentry.io", "wixpress.com", "w3.org", "schema.org", "domain.com", "yoursite.com")
    bad_exts = (".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js")

    for page_url in (url, urljoin(url, "/contact")):
        try:
            html = fetch_html_sync(page_url)
            if not html:
                continue

            if not result["email"]:
                mailto = re.findall(r"mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})", html, re.I)
                text_em = re.findall(r"\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b", html)
                for cand in mailto + text_em:
                    low = cand.lower().strip()
                    if any(low.endswith(ext) for ext in bad_exts) or any(b in low for b in bad_domains):
                        continue
                    result["email"] = cand.strip()
                    break

            if not result["whatsapp"]:
                m_wa = re.search(r"https?://(?:wa\.me|api\.whatsapp\.com)/[^\s\"'<>]+", html, re.I)
                if m_wa:
                    result["whatsapp"] = m_wa.group(0).strip()

            if not result["instagram"]:
                m_ig = re.search(r"https?://(?:www\.)?instagram\.com/[a-zA-Z0-9_.\-]+/?", html, re.I)
                if m_ig and "/p/" not in m_ig.group(0):
                    result["instagram"] = m_ig.group(0).strip()

            if not result["facebook"]:
                m_fb = re.search(r"https?://(?:www\.)?facebook\.com/[a-zA-Z0-9_.\-]+/?", html, re.I)
                if m_fb and "sharer" not in m_fb.group(0).lower():
                    result["facebook"] = m_fb.group(0).strip()

            if not result["linkedin"]:
                m_li = re.search(r"https?://(?:www\.)?linkedin\.com/(?:company|in)/[a-zA-Z0-9_.\-]+/?", html, re.I)
                if m_li:
                    result["linkedin"] = m_li.group(0).strip()

            if result["email"] and (result["whatsapp"] or result["instagram"] or result["facebook"]):
                break
        except Exception:
            continue

    return result


async def safe_goto(page, url: str, timeout: int = 35000) -> bool:
    for attempt in range(2):
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=timeout)
            return True
        except Exception:
            if attempt == 0:
                await asyncio.sleep(0.8)
    return False


async def block_heavy_assets(route):
    if route.request.resource_type in ("image", "media", "font", "stylesheet"):
        await route.abort()
    else:
        await route.continue_()


async def extract_single_place(context, place_url: str, extract_emails: bool):
    page = await context.new_page()
    await page.route("**/*", block_heavy_assets)
    try:
        if not await safe_goto(page, place_url, timeout=25000):
            return None
        await page.locator("h1.DUwDvf").first.wait_for(state="visible", timeout=7000)

        data = await page.evaluate("""() => {
            const txt = (sel) => (document.querySelector(sel)?.innerText || '').trim();
            const attr = (sel, a) => (document.querySelector(sel)?.getAttribute(a) || '').trim();
            const name = txt('h1.DUwDvf');
            const category = txt('button.DkEaL');
            const rating = txt("div.F7nice span[aria-hidden='true']");
            const revRaw = attr("div.F7nice span[aria-label*='review']", 'aria-label') || txt("div.F7nice span[aria-label*='review']");
            const mRev = revRaw.match(/([\\d,]+)/);
            const reviews = mRev ? mRev[1] : '';
            const addrRaw = attr('button[data-item-id="address"]', 'aria-label') || txt('button[data-item-id="address"]');
            const address = addrRaw.replace(/^Address:\\s*/i, '').trim();
            const phoneRaw = attr('button[data-item-id^="phone:tel:"]', 'aria-label') || txt('button[data-item-id^="phone:tel:"]');
            const raw_phone = phoneRaw.replace(/^Phone:\\s*/i, '').trim();
            const website = attr('a[data-item-id="authority"]', 'href');
            return { name, category, rating, reviews, address, raw_phone, website };
        }""")

        if not data or not data.get("name"):
            return None

        phone, phone_norm, phone_type = clean_phone_and_type(data.get("raw_phone", ""))
        website = data.get("website", "")
        enriched = (
            await asyncio.to_thread(enrich_from_website_sync, website)
            if (extract_emails and website)
            else {"email": "", "whatsapp": "", "instagram": "", "facebook": "", "linkedin": ""}
        )

        return {
            "source": "Google Maps",
            "name": data["name"],
            "category": data.get("category", ""),
            "phone": phone,
            "phone_normalized": phone_norm,
            "phone_type": phone_type,
            "email": enriched["email"],
            "whatsapp": enriched["whatsapp"],
            "instagram": enriched["instagram"],
            "facebook": enriched["facebook"],
            "linkedin": enriched["linkedin"],
            "website": website,
            "rating": data.get("rating", ""),
            "reviews": data.get("reviews", ""),
            "address": data.get("address", ""),
            "maps_url": place_url,
        }
    except Exception:
        return None
    finally:
        await page.close()


async def extract_google_maps(keyword: str, location: str, areas_raw: str, limit: int, extract_emails: bool):
    queries = []
    custom_areas = [a.strip() for a in areas_raw.split(",") if a.strip()] if areas_raw else []
    if custom_areas:
        for area in custom_areas:
            queries.append(f"{keyword} in {area}" + (f" {location}" if location and location.lower() not in area.lower() else ""))
    else:
        queries.append(f"{keyword} in {location}" if location else keyword)

    seen_keys = set()
    seen_urls = set()
    extracted_count = 0
    lock = asyncio.Lock()
    sem = asyncio.Semaphore(5)

    async with async_playwright() as p:
        try:
            browser = await p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-dev-shm-usage"])
        except Exception as le:
            emit("error", f"Could not launch browser: {str(le).splitlines()[0]}")
            return

        context = await browser.new_context(
            viewport={"width": 1280, "height": 900},
            locale="en-US",
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        )
        search_page = await context.new_page()
        await search_page.route("**/*", block_heavy_assets)

        try:
            for q_idx, q in enumerate(queries, start=1):
                if extracted_count >= limit:
                    break

                remaining = limit - extracted_count
                emit("status", f"[{q_idx}/{len(queries)}] Searching: {q}")
                search_url = f"https://www.google.com/maps/search/{quote_plus(q)}?hl=en"
                if not await safe_goto(search_page, search_url, timeout=35000):
                    emit("status", f"Search '{q}' timed out, skipping...")
                    continue
                await asyncio.sleep(1.5)

                body_txt = ((await search_page.inner_text("body")) or "").lower()
                if "unusual traffic" in body_txt or "recaptcha" in search_page.url.lower() or "sorry/index" in search_page.url.lower():
                    emit("error", "Google Maps returned a verification challenge. Please try again later.")
                    return

                for btn_sel in ['button:has-text("Accept all")', 'button:has-text("I agree")']:
                    try:
                        btn = search_page.locator(btn_sel).first
                        if await btn.is_visible(timeout=600):
                            await btn.click()
                            await asyncio.sleep(0.8)
                            break
                    except Exception:
                        pass

                zone_urls = []
                feed = search_page.locator('div[role="feed"]').first
                has_feed = False
                try:
                    await feed.wait_for(state="visible", timeout=7000)
                    has_feed = True
                except Exception:
                    has_feed = False

                if has_feed:
                    stale_rounds = 0
                    prev_count = 0
                    while len(zone_urls) < remaining and stale_rounds < 5:
                        hrefs = await search_page.evaluate("""() =>
                            Array.from(document.querySelectorAll('a.hfpxzc, a[href*="/maps/place/"]'))
                                .map(a => a.getAttribute('href'))
                                .filter(h => h && h.includes('/maps/place/'))
                        """)
                        for href in hrefs:
                            if href not in seen_urls:
                                seen_urls.add(href)
                                zone_urls.append(href)
                                if len(zone_urls) >= remaining:
                                    break

                        if len(zone_urls) >= remaining:
                            break
                        if len(zone_urls) == prev_count:
                            stale_rounds += 1
                        else:
                            stale_rounds = 0
                            prev_count = len(zone_urls)

                        emit("status", f"[{q_idx}/{len(queries)}] Found {len(zone_urls)} businesses in '{q}'...")
                        try:
                            await feed.evaluate("el => el.scrollBy(0, 2200)")
                        except Exception:
                            break
                        await asyncio.sleep(0.9)
                elif "/maps/place/" in search_page.url and search_page.url not in seen_urls:
                    seen_urls.add(search_page.url)
                    zone_urls.append(search_page.url)

                if not zone_urls:
                    emit("status", f"No results found in '{q}'.")
                    continue

                emit("status", f"[{q_idx}/{len(queries)}] Extracting {len(zone_urls)} leads (5x parallel)...")

                async def worker_task(purl):
                    nonlocal extracted_count
                    async with sem:
                        if extracted_count >= limit:
                            return
                        lead = await extract_single_place(context, purl, extract_emails)
                        if not lead:
                            return
                        async with lock:
                            if extracted_count >= limit:
                                return
                            dedup_key = (lead["name"].lower(), lead["phone_normalized"] or lead["address"].lower())
                            if dedup_key in seen_keys:
                                return
                            seen_keys.add(dedup_key)
                            extracted_count += 1
                            lead["index"] = extracted_count
                            emit("lead", lead)
                            emit("progress", {"current": extracted_count, "total": limit, "extracted": extracted_count})

                await asyncio.gather(*(worker_task(u) for u in zone_urls))

            emit("done", {"total": extracted_count})
        finally:
            await browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--keyword", required=True)
    parser.add_argument("--location", default="")
    parser.add_argument("--areas", default="")
    parser.add_argument("--limit", type=int, default=25)
    parser.add_argument("--extract-emails", default="true")
    args = parser.parse_args()

    extract_emails_bool = args.extract_emails.lower() == "true"
    asyncio.run(extract_google_maps(args.keyword, args.location, args.areas, args.limit, extract_emails_bool))
