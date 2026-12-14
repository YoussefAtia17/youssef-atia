#!/usr/bin/env python3
"""Outside load test through Cloudflare: virtual readers who behave like people.
Each reader: open a page, load its images and JS/CSS the first time it sees that page (a browser
caches them after that), then read for 10-30 s, then open another page. Standard library only.
Usage: python3 cf_readers.py STAGES SECS [BASE]     e.g.  python3 cf_readers.py 25,50,100,200 120
Prints one JSON line per stage. Stops going higher if page p95 > 5 s or errors > 5%."""
import gzip, http.client, json, random, re, sys, threading, time, urllib.parse
STAGES = [int(x) for x in sys.argv[1].split(",")]
SECS = int(sys.argv[2])
BASE = sys.argv[3] if len(sys.argv) > 3 else "https://youssef-atia.unosyn.com"
HOST = urllib.parse.urlparse(BASE).netloc
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15 unosyn-loadtest"

def conn(): return http.client.HTTPSConnection(HOST, timeout=30)
def fetch(c, path):
    """Returns (status, seconds to first byte, total seconds, bytes, cf-cache-status, body, conn)."""
    for attempt in (1, 2):
        try:
            t = time.time()
            c.request("GET", path, headers={"User-Agent": UA, "Accept-Encoding": "gzip", "Accept": "*/*"})
            r = c.getresponse(); ttfb = time.time() - t; b = r.read()
            return r.status, ttfb, time.time() - t, len(b), r.getheader("cf-cache-status", "-"), b, r.getheader("content-encoding"), c
        except Exception:
            c.close(); c = conn()
            if attempt == 2: return 0, 0, time.time() - t, 0, "-", b"", None, c
def body_text(b, enc): return (gzip.decompress(b) if enc == "gzip" else b).decode("utf-8", "replace")
def assets(html):
    out = set()
    for s in re.findall(r'srcSet="([^"]+)"', html, re.I):
        cand = [(int(w), u) for u, w in re.findall(r"(\S+) (\d+)w", s.replace("&amp;", "&"))]
        if cand: out.add(min(cand, key=lambda x: abs(x[0] - 1200))[1])
    out.update(re.findall(r'"(/_next/static/[^"]+\.(?:js|css))"', html))
    return sorted(out)

c0 = conn(); st, _, _, _, _, sm, enc, c0 = fetch(c0, "/sitemap.xml")
PAGES = [urllib.parse.urlparse(u).path for u in re.findall(r"<loc>([^<]+)", body_text(sm, enc))]
WEIGHTS = [6 if p.rstrip("/") in ("/en", "/ar", "") else 1 for p in PAGES]   # home pages are opened most

for n in STAGES:
    lock, stop = threading.Lock(), time.time() + SECS
    pages, files, cache, codes, bytes_in = [], [], {}, {}, [0]
    def reader(i):
        time.sleep(random.uniform(0, min(20, SECS / 4)))        # readers arrive over the first 20 s
        c, ca, seen = conn(), conn(), set()
        while time.time() < stop:
            p = random.choices(PAGES, WEIGHTS)[0]
            s, ttfb, tot, nb, cs, b, enc, c = fetch(c, p)
            with lock: pages.append((ttfb, tot)); codes[s] = codes.get(s, 0) + 1; bytes_in[0] += nb
            if s == 200 and p not in seen:
                seen.add(p)
                for a in assets(body_text(b, enc)):
                    if a in seen: continue
                    seen.add(a); s2, _, t2, nb2, cs2, _, _, ca = fetch(ca, a)
                    with lock: files.append(t2); codes[s2] = codes.get(s2, 0) + 1; cache[cs2] = cache.get(cs2, 0) + 1; bytes_in[0] += nb2
            time.sleep(random.uniform(10, 30))                   # reading time
        c.close(); ca.close()
    t0 = time.time(); th = [threading.Thread(target=reader, args=(i,), daemon=True) for i in range(n)]
    for t in th: t.start()
    for t in th: t.join(SECS + 60)
    def pct(a, q): a = sorted(a); return round(a[min(len(a) - 1, int(len(a) * q))], 3) if a else None
    total = sum(codes.values()); ok = sum(v for k, v in codes.items() if 200 <= k < 400)
    res = {"readers": n, "start_utc": time.strftime("%H:%M:%S", time.gmtime(t0)), "end_utc": time.strftime("%H:%M:%S", time.gmtime()),
           "pages": len(pages), "pages_per_s": round(len(pages) / SECS, 1), "files": len(files), "ok_pct": round(100 * ok / max(total, 1), 2),
           "codes": codes, "page_ttfb_p50": pct([x[0] for x in pages], .5), "page_ttfb_p95": pct([x[0] for x in pages], .95),
           "page_total_p95": pct([x[1] for x in pages], .95), "file_p95": pct(files, .95), "cf_cache": cache, "mb_in": round(bytes_in[0] / 1e6, 1)}
    print(json.dumps(res), flush=True)
    if res["ok_pct"] < 95 or (res["page_total_p95"] or 0) > 5:
        print("STOP: errors over 5% or page p95 over 5 s; not going higher", flush=True); break
