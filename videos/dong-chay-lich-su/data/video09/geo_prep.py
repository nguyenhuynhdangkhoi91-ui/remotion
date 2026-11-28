# Tạo nền địa hình (hillshade) + đường vector cho 3 khung bản đồ video 9, cùng phép chiếu Mercator tuyến tính.
import json, math, os, io, sys, concurrent.futures as cf, urllib.request
import numpy as np
from PIL import Image, ImageFilter
OUT_IMG, OUT_JSON = sys.argv[1], sys.argv[2]
os.makedirs(OUT_IMG, exist_ok=True)
EW, EH = 2880, 1620
VIEWS = {
 "region": dict(cx=123.5, cy=15.5, ppd=1920/36.0, z=6),
 "north":  dict(cx=105.6, cy=20.4, ppd=1920/8.0, z=8),
 "hanoi":  dict(cx=105.855, cy=21.07, ppd=1920/0.42, z=11),
}
def merc(lat):
    lat = max(-85, min(85, lat)); return math.degrees(math.log(math.tan(math.pi/4 + math.radians(lat)/2)))
def imerc(y): return math.degrees(2*math.atan(math.exp(math.radians(y))) - math.pi/2)
def tile(z, x, y):
    p = f"/tmp/w9/geo/tiles/{z}_{x}_{y}.png"
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        b = urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", timeout=60).read()
        open(p, "wb").write(b)
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.float32)
    return a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768
def elev_grid(v):
    cx, cy, ppd, z = v["cx"], v["cy"], v["ppd"], v["z"]
    lon0, lon1 = cx - EW/2/ppd, cx + EW/2/ppd
    my0, my1 = merc(cy) + EH/2/ppd, merc(cy) - EH/2/ppd
    n = 2**z
    def tx(lon): return (lon+180)/360*n
    def ty(lat): return (1 - math.log(math.tan(math.radians(lat)) + 1/math.cos(math.radians(lat)))/math.pi)/2*n
    x0, x1 = int(tx(lon0)), int(tx(lon1)); y0, y1 = int(ty(imerc(my0))), int(ty(imerc(my1)))
    jobs = [(z, x, y) for x in range(x0, x1+1) for y in range(y0, y1+1)]
    with cf.ThreadPoolExecutor(16) as ex: res = dict(zip(jobs, ex.map(lambda j: tile(*j), jobs)))
    mosaic = np.zeros(((y1-y0+1)*256, (x1-x0+1)*256), np.float32)
    for (zz, x, y), a in res.items(): mosaic[(y-y0)*256:(y-y0+1)*256, (x-x0)*256:(x-x0+1)*256] = a
    # lấy mẫu lại vào khung EWxEH
    xs = np.array([tx(cx + (i - EW/2)/ppd) for i in range(EW)]) - x0
    ys = np.array([ty(imerc(merc(cy) - (j - EH/2)/ppd)) for j in range(EH)]) - y0
    xi = np.clip((xs*256).astype(int), 0, mosaic.shape[1]-1); yi = np.clip((ys*256).astype(int), 0, mosaic.shape[0]-1)
    return mosaic[yi][:, xi]
def shade(e, ppd, zf):
    m_per_px = 111320/ppd
    gy, gx = np.gradient(e, m_per_px)
    gx *= zf; gy *= zf
    az, alt = math.radians(315), math.radians(40)
    slope = np.arctan(np.hypot(gx, gy)); aspect = np.arctan2(-gx, gy)
    return np.clip(np.sin(alt)*np.cos(slope) + np.cos(alt)*np.sin(slope)*np.cos(az - aspect), 0, 1)
def render(name, v):
    e = elev_grid(v)
    hs = shade(e, v["ppd"], {"region": 6, "north": 2.2, "hanoi": 1}[name])
    land = e > 0.5
    rgb = np.zeros((EH, EW, 3), np.float32)
    base = np.array([42, 36, 25], np.float32); hi = np.array([104, 92, 68], np.float32)
    t = np.clip(e/1800, 0, 1)[..., None]
    landc = base*(1-t) + np.array([60, 52, 38], np.float32)*t
    landc = landc*(0.55 + 0.75*hs[..., None])
    sea_t = np.clip(-e/4000, 0, 1)[..., None]
    seac = np.array([22, 38, 46], np.float32)*(1-sea_t) + np.array([10, 18, 24], np.float32)*sea_t
    rgb = np.where(land[..., None], landc, seac)
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    im.save(os.path.join(OUT_IMG, f"{name}.jpg"), quality=90)
def proj(v, lon, lat): return ((lon - v["cx"])*v["ppd"] + EW/2, -(merc(lat) - merc(v["cy"]))*v["ppd"] + EH/2)
def paths_from(features, v, closed=False, margin=400, min_len=3):
    out = []
    for f in features:
        g = f["geometry"]
        if g is None: continue
        rings = {"LineString": [g["coordinates"]], "MultiLineString": g["coordinates"], "Polygon": g["coordinates"],
                 "MultiPolygon": [r for p in g["coordinates"] for r in p]}[g["type"]]
        for r in rings:
            pts = [proj(v, *p[:2]) for p in r]
            if not any(-margin < x < EW+margin and -margin < y < EH+margin for x, y in pts): continue
            # bỏ điểm quá sát nhau
            keep = [pts[0]]
            for p in pts[1:]:
                if abs(p[0]-keep[-1][0]) + abs(p[1]-keep[-1][1]) > 1.2: keep.append(p)
            if len(keep) < min_len: continue
            out.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in keep) + ("Z" if closed else ""))
    return out
countries = json.load(open("/tmp/w9/geo/ne_10m_admin_0_countries.geojson"))["features"]
rivers = json.load(open("/tmp/w9/geo/ne_10m_rivers_lake_centerlines.geojson"))["features"]
lakes = json.load(open("/tmp/w9/geo/ne_10m_lakes.geojson"))["features"]
out = {"EW": EW, "EH": EH, "views": {}}
for name, v in VIEWS.items():
    if "--novec" not in sys.argv and not os.path.exists(os.path.join(OUT_IMG, f"{name}.jpg")): render(name, v)
    rv = [f for f in rivers if f["properties"].get("name") in ("Hong", "Da", "Ma", "Ca", "Lô", "Lo", "Thao", "Mekong", "Chao Phraya")]
    out["views"][name] = {k: v[k] for k in ("cx", "cy", "ppd")} | {
        "countries": paths_from(countries, v, closed=True),
        "rivers": paths_from(rv, v),
        "lakes": paths_from(lakes, v, closed=True),
    }
    print(name, {k: len(x) for k, x in out["views"][name].items() if isinstance(x, list)}, flush=True)
json.dump(out, open(OUT_JSON, "w"))
