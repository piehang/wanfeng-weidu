import json
import urllib.parse
import urllib.request

proxy = urllib.request.ProxyHandler({"http": "http://127.0.0.1:7877", "https": "http://127.0.0.1:7877"})
opener = urllib.request.build_opener(proxy)
opener.addheaders = [("User-Agent", "WanfengWeiduGameArtBot/1.0 (https://github.com)")]

queries = {
    "rooftop": "school rooftop Japan",
    "rooftop_alt": "sunset ocean clouds Japan",
    "bedroom": "Japanese bedroom window",
    "bedroom_alt": "study desk window lamp",
    "classroom": "Japanese school classroom",
    "corridor": "Japanese school hallway",
    "library": "library bookshelves reading",
    "seat7": "wooden desk books window",
    "activity": "Japanese school art room",
    "konbini": "Lawson night Japan",
    "konbini_alt": "FamilyMart night Japan",
    "busstop": "Japan bus stop rain",
    "busstop_alt": "bus stop shelter Japan",
    "milktea": "cafe interior wood Japan",
    "stationery": "bookstore interior Japan",
    "canteen": "school cafeteria Japan",
    "auditorium": "school auditorium stage Japan",
    "station": "train station platform sea Japan",
}

results = {}
for k, q in queries.items():
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": f"filetype:bitmap {q}",
            "gsrnamespace": 6,
            "gsrlimit": 6,
            "prop": "imageinfo",
            "iiprop": "url|size|extmetadata",
            "iiurlwidth": 1280,
        }
    )
    try:
        with opener.open(url, timeout=15) as r:
            data = json.loads(r.read().decode())
        pages = data.get("query", {}).get("pages", {})
        items = []
        for p in pages.values():
            ii = p.get("imageinfo", [{}])[0]
            w, h = ii.get("width", 0), ii.get("height", 0)
            if w > h and w >= 1000:
                lic = ii.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "?")
                thumb = ii.get("thumburl", ii.get("url", ""))
                items.append({"title": p.get("title"), "w": w, "h": h, "lic": lic, "url": thumb})
        results[k] = items
        print(f"=== {k} ({len(items)}) ===")
        for it in items[:3]:
            print(f"  [{it['w']}x{it['h']}] {it['lic']} | {it['title']}")
    except Exception as e:
        print(f"=== {k} ERR: {e}")

with open("scripts/bg_candidates.json", "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=2)
