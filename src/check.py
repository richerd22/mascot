"""Fails on dead internal links, missing pages, unsourced data rows, em dashes, promises of updates, or a missing pixel or note."""
import glob, html, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad = []; ids = {}
P = [p for p in glob.glob(f"{R}/**/index.html", recursive=True) if "/src/" not in p] + [f"{R}/404.html"]
for p in P:
    t = open(p, encoding="utf-8").read(); u = "/" + os.path.relpath(os.path.dirname(p), R).replace(".", "") + "/"; u = u.replace("//", "/")
    if p.endswith("404.html"): u = "/404"
    ids[u] = set(re.findall(r'\bid="([^"]+)"', t))
for p in P:
    t = open(p, encoding="utf-8").read(); n = os.path.relpath(p, R); me = "/" + os.path.dirname(n) + "/" if os.path.dirname(n) else "/"
    b = re.sub(r"<(script|style)\b[\s\S]*?</\1>", "", t)
    for h in re.findall(r'href="([^"]+)"', b):
        h = html.unescape(h)
        if re.match(r"https?:|mailto:", h): continue
        path, _, frag = h.partition("#"); path = path or ("/404" if n == "404.html" else me)
        if path in ids:
            if frag and frag not in ids[path]: bad.append(f"{n}: no #{frag} on {path}")
        elif not os.path.exists(R + path) or path.endswith("/"): bad.append(f"{n}: dead {h}")
    for need in ("2368576097306858", "thirdpolararch.com/privacy", 'class="use-note"', "<title>", 'name="description"', 'rel="canonical"'):
        if need not in t: bad.append(f"{n}: missing {need}")
    if "\u2014" in b or "\u2013" in b: bad.append(f"{n}: long dash")
    if re.search(r"will be updated|check back|we'll update|stay tuned", b, re.I): bad.append(f"{n}: promises an update")
    if len(re.findall(r"<h1\b", b)) != 1: bad.append(f"{n}: h1 count")
for f in ("mascots", "people", "numbers", "timeline"):
    for r in json.load(open(f"{R}/{f}.json")):
        if not str(r.get("source_url", "")).startswith("http"): bad.append(f"{f}: no source {r}")
sm = open(f"{R}/sitemap.xml").read()
for u in ids:
    if u != "/404" and f"<loc>https://mascot.cold.fyi{u}</loc>" not in sm: bad.append(f"sitemap: {u}")
print(f"{len(P)} pages checked, {len(bad)} problems"); print("\n".join(bad[:60])); sys.exit(bool(bad))
