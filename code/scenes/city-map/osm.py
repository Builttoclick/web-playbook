#!/usr/bin/env python3
"""osm.py: a neighbourhood as compact 3D data, from OpenStreetMap (free, ODbL: credit "© OpenStreetMap contributors").

    python3 osm.py <lat> <lon> <radius_m> <out.json> [--lot lat,lon]
    python3 osm.py -25.2945 -57.5790 650 data/neighbourhood.json      (the sample page)

One Overpass query (buildings + main streets) around the point, projected to metres around it (x east, z south).
Heights from `height`, else `building:levels` x 3.2 m, else a modest default by building type (real heights exist
for only a few percent of buildings in most cities). Coordinates rounded to 0.1 m.
Output: {"r": radius, "b": [[h, x1, z1, x2, z2, ...]], "s": [[x1, z1, ...]], "n": [[name, x, z]],
"lot": index of the footprint closest to --lot (the client's lot, drawn in their colour) or null}.
Use a generic user agent: never send a client's name to a public API.
Standard library only.
"""
import json, math, sys, urllib.parse, urllib.request

if len(sys.argv) < 5:
    sys.exit(__doc__)
lat0, lon0, R, out = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
lot = None
if "--lot" in sys.argv:
    a, b = sys.argv[sys.argv.index("--lot") + 1].split(",")
    lot = (float(a), float(b))
dlat = R / 110540
dlon = R / (111320 * math.cos(math.radians(lat0)))
bbox = f"{lat0 - dlat},{lon0 - dlon},{lat0 + dlat},{lon0 + dlon}"
q = f"""[out:json][timeout:90];
(way["building"]({bbox});
 way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"]({bbox}););
out geom tags;"""
# The main Overpass server answers 502 when it is busy: try the public mirrors in turn.
SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter",
           "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
data = None
for url in SERVERS:
    try:
        req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": q}).encode(), headers={"User-Agent": "scene-recipes/1.0"})
        data = json.load(urllib.request.urlopen(req, timeout=120))
        print(f"data from {url}")
        break
    except Exception as e:
        print(f"{url}: {e}")
if data is None:
    sys.exit("every Overpass server failed; try again in a few minutes")

kx = 111320 * math.cos(math.radians(lat0))
def xy(lat, lon):
    return round((lon - lon0) * kx, 1), round((lat0 - lat) * 110540, 1)

def height(t):
    try:
        if "height" in t:
            return max(3.0, float(str(t["height"]).split()[0].replace(",", ".")))
        if "building:levels" in t:
            return max(1.0, float(str(t["building:levels"]).replace(",", "."))) * 3.2
    except ValueError:
        pass
    kind = t.get("building", "yes")
    return {"apartments": 18.0, "commercial": 10.0, "retail": 7.0, "office": 16.0, "hotel": 24.0, "church": 14.0,
            "school": 8.0, "garage": 3.0, "roof": 4.0}.get(kind, 5.5)

buildings, streets, names = [], [], {}
for el in data["elements"]:
    pts = [xy(g["lat"], g["lon"]) for g in el.get("geometry", [])]
    if len(pts) < 2:
        continue
    t = el.get("tags", {})
    if "building" in t and len(pts) >= 4:
        if pts[0] == pts[-1]:
            pts = pts[:-1]
        buildings.append([round(height(t), 1)] + [c for p in pts for c in p])
    elif "highway" in t:
        streets.append([c for p in pts for c in p])
        n = t.get("name")
        if n and t["highway"] in ("trunk", "primary", "secondary"):
            length = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
            if length > names.get(n, (0,))[0]:
                m = pts[len(pts) // 2]
                names[n] = (length, m[0], m[1])

idx = None
if lot:
    lx, lz = xy(*lot)
    best = 1e18
    for i, b in enumerate(buildings):
        cx = sum(b[1::2]) / len(b[1::2]); cz = sum(b[2::2]) / len(b[2::2])
        d = (cx - lx) ** 2 + (cz - lz) ** 2
        if d < best:
            best, idx = d, i
res = {"r": R, "b": buildings, "s": streets, "n": [[k, v[1], v[2]] for k, v in sorted(names.items(), key=lambda kv: -kv[1][0])[:5]], "lot": idx}
import os
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
json.dump(res, open(out, "w"), separators=(",", ":"))
print(f"{len(buildings)} buildings, {len(streets)} streets, names {[n[0] for n in res['n']]}, lot index {idx}")
