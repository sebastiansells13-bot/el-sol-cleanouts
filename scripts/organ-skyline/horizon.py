# Traces the Organ Mountains skyline as seen from downtown Las Cruces.
# Samples USGS 10 m elevation (OpenTopoData ned10m) along each bearing and keeps
# the highest elevation angle, with earth-curvature/refraction correction.
# Writes profile.json for to_svg.py. See documentation/DESIGN.md.
import json, math, time, urllib.request, sys, os
LAT0, LON0 = 32.3125, -106.7783   # downtown Las Cruces
H0 = 1191 + 10
R = 6371000
azs = [40 + i*0.5 for i in range(30)] + [55 + i*0.2 for i in range(226)] + [100.5 + i*0.5 for i in range(60)]
dists = list(range(5000, 32001, 250))
pts = []
for az in azs:
    for d in dists:
        b = math.radians(az); dr = d/R; la = math.radians(LAT0); lo = math.radians(LON0)
        la2 = math.asin(math.sin(la)*math.cos(dr)+math.cos(la)*math.sin(dr)*math.cos(b))
        lo2 = lo + math.atan2(math.sin(b)*math.sin(dr)*math.cos(la), math.cos(dr)-math.sin(la)*math.sin(la2))
        pts.append((round(az,2), d, round(math.degrees(la2),5), round(math.degrees(lo2),5)))
cache = json.load(open("cache.json")) if os.path.exists("cache.json") else {}
elev = []
for i in range(0, len(pts), 100):
    if str(i) in cache: elev += cache[str(i)]; continue
    chunk = pts[i:i+100]
    url = "https://api.opentopodata.org/v1/ned10m?locations=" + "|".join(f"{p[2]},{p[3]}" for p in chunk)
    for tries in range(20):
        try:
            got = [r["elevation"] or 0 for r in json.load(urllib.request.urlopen(url, timeout=60))["results"]]; break
        except Exception as e:
            print("wait", i, e, flush=True); time.sleep(5)
    else: sys.exit("failed")
    elev += got; cache[str(i)] = got
    if (i//100) % 10 == 0: json.dump(cache, open("cache.json","w")); print(i, len(pts), flush=True)
    time.sleep(1.05)
json.dump(cache, open("cache.json","w"))
prof = {}
for (az, d, la, lo), h in zip(pts, elev):
    ang = math.degrees(math.atan((h - H0 - 0.87*d*d/(2*R))/d))
    if ang > prof.get(az, (-99,))[0]: prof[az] = (ang, d, h, la, lo)
json.dump(prof, open("profile.json", "w"))
print("done", len(prof))
