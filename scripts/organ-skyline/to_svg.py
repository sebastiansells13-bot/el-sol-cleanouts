# Turns profile.json into the hero and footer SVG paths (paths.json).
# Usage: python3 to_svg.py AZ_FROM AZ_TO HERO_TOP_Y HERO_BASE_Y   (e.g. 48 122 48 292)
import json, sys
prof = {float(k): v for k, v in json.load(open("profile.json")).items()}
azs = sorted(prof)
AZ0, AZ1 = float(sys.argv[1]), float(sys.argv[2])   # azimuth window mapped to 0..1440
TOP, BASE = float(sys.argv[3]), float(sys.argv[4])   # hero y for highest point / for angle 0
FT, FB = 13.0, 36.0                                   # footer y range
sel = [a for a in azs if AZ0 <= a <= AZ1]
amax = max(prof[a][0] for a in sel)
def x(a): return (a - AZ0) / (AZ1 - AZ0) * 1440
def y(ang, top, base): return base - max(ang, 0) / amax * (base - top)
def path(top, base, bottom, tol):
    pts = [(x(a), y(prof[a][0], top, base)) for a in sel]
    # drop points that sit on a straight line (keeps the file small)
    out = [pts[0]]
    for i in range(1, len(pts) - 1):
        (x0, y0), (x1, y1), (x2, y2) = out[-1], pts[i], pts[i + 1]
        if abs((y2 - y0) * (x1 - x0) - (y1 - y0) * (x2 - x0)) / max(1e-9, ((x2-x0)**2+(y2-y0)**2) ** .5) > tol:
            out.append(pts[i])
    out.append(pts[-1])
    d = f"M0,{bottom} L0,{out[0][1]:.1f} " + " ".join(f"L{px:.1f},{py:.1f}" for px, py in out) + f" L1440,{out[-1][1]:.1f} L1440,{bottom} Z"
    return d, len(out)
hero, n1 = path(TOP, BASE, 360, 1.1)
foot, n2 = path(FT, FB, 40, 0.1)
peak = max(sel, key=lambda a: prof[a][0])
json.dump({"hero": hero, "footer": foot, "peakX": x(peak), "peakAz": peak, "amax": amax}, open("paths.json", "w"))
print("points", n1, n2, "peak az", peak, "x", round(x(peak)), "max angle", round(amax, 3))
for a in sel[::8]: print(a, round(prof[a][0], 3), round(prof[a][1]), round(prof[a][2]))
