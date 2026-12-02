"""Centerline trace of a hand-drawn line doodle into a stroked SVG (stroke width adjustable).
Usage: python3 trace.py <image> <out.svg> [threshold]
"""
import sys, math
import numpy as np
from PIL import Image
from skimage.morphology import skeletonize, remove_small_objects, binary_closing, disk
from scipy import ndimage as ndi

src, out = sys.argv[1], sys.argv[2]
thr = int(sys.argv[3]) if len(sys.argv) > 3 else 110
g = np.asarray(Image.open(src).convert("L")).astype(np.int32)
mask = g < thr
mask = remove_small_objects(mask, 200)
mask = binary_closing(mask, disk(2))
dots = []
shapes = []
sparkles = []
from skimage.morphology import convex_hull_image
lab, nlab = ndi.label(mask)
W0 = mask.shape[1]
d0 = ndi.distance_transform_edt(mask)
sw0 = float(np.median(d0[skeletonize(mask)]) * 2)
for i, sl in enumerate(ndi.find_objects(lab), 1):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    comp = lab[sl] == i
    if max(h, w) < sw0 * 2.6 and comp.sum() / (h * w) > 0.6:
        cy, cx = ndi.center_of_mass(comp)
        dots.append((sl[1].start + cx, sl[0].start + cy, (h + w) / 4))
        mask[sl][comp] = False
    elif max(h, w) < W0 * 0.13 and 0.6 < h / w < 1.8 and (lambda f: f.sum() / max(1, convex_hull_image(f).sum()))(ndi.binary_fill_holes(comp)) < 0.75:
        ys_, xs_ = np.nonzero(comp)
        ys_ = ys_ + sl[0].start; xs_ = xs_ + sl[1].start
        skc = skeletonize(comp)
        wloc = max(4.0, float(np.median(d0[sl][skc])) * 2) if skc.any() else sw0 * 0.6
        hw = wloc / 2
        top = (xs_[ys_ == ys_.min()].mean(), ys_.min() + hw)
        bot = (xs_[ys_ == ys_.max()].mean(), ys_.max() - hw)
        lef = (xs_.min() + hw, ys_[xs_ == xs_.min()].mean())
        rig = (xs_.max() - hw, ys_[xs_ == xs_.max()].mean())
        sparkles.append((top, rig, bot, lef, wloc))
        mask[sl][comp] = False
    elif (d0[sl][comp] > sw0 * 0.9).sum() > comp.sum() * 0.3:
        from skimage.measure import find_contours
        pad = np.pad(comp, 2)
        for cnt in find_contours(pad.astype(float), 0.5):
            pts_ = [(y + sl[0].start - 2, x + sl[1].start - 2) for y, x in cnt]
            shapes.append(pts_)
        mask[sl][comp] = False
dist = ndi.distance_transform_edt(mask)
sk = skeletonize(mask)
H, W = sk.shape
stroke = float(np.median(dist[sk]) * 2)

# neighbours
offs = [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
pts = set(zip(*np.nonzero(sk)))
def nb(p):
    y, x = p
    return [(y+dy, x+dx) for dy, dx in offs if (y+dy, x+dx) in pts]
deg = {p: len(nb(p)) for p in pts}
nodes = {p for p, d in deg.items() if d != 2}
visited_edges = set()
paths = []
def ek(a, b): return (a, b) if a < b else (b, a)
for s in nodes:
    for n in nb(s):
        if ek(s, n) in visited_edges: continue
        path = [s, n]; visited_edges.add(ek(s, n)); prev, cur = s, n
        while cur not in nodes:
            nxt = [q for q in nb(cur) if q != prev and ek(cur, q) not in visited_edges]
            if not nxt: break
            q = nxt[0]; visited_edges.add(ek(cur, q)); path.append(q); prev, cur = cur, q
        paths.append(path)
# closed loops with no nodes
left = {p for p in pts if all(ek(p, q) not in visited_edges for q in nb(p))}
while left:
    s = left.pop(); path = [s]; prev = None; cur = s
    while True:
        nxt = [q for q in nb(cur) if q != prev and ek(cur, q) not in visited_edges]
        if not nxt: break
        q = nxt[0]; visited_edges.add(ek(cur, q)); path.append(q); left.discard(q); prev, cur = cur, q
    paths.append(path)

# prune short spurs (one end free) and merge paths through degree-2 joins at junction clusters
def length(p): return sum(math.dist(p[i], p[i+1]) for i in range(len(p)-1))
def lw(p): return max(4.0, float(np.median([dist[y, x] for y, x in p])) * 2)
paths = [p for p in paths if not ((deg[p[0]] == 1 and deg[p[-1]] != 1) or (deg[p[-1]] == 1 and deg[p[0]] != 1)) or length(p) > lw(p) * 1.6]
paths = [p for p in paths if length(p) > lw(p) * 0.8]

# join paths whose ends meet, preferring straight continuation
def ang(a, b): return math.atan2(b[0]-a[0], b[1]-a[1])
changed = True
while changed:
    changed = False
    for i in range(len(paths)):
        for j in range(len(paths)):
            if i == j: continue
            a, b = paths[i], paths[j]
            for ra in (False, True):
                for rb in (False, True):
                    A = a[::-1] if ra else a; B = b[::-1] if rb else b
                    if math.dist(A[-1], B[0]) <= stroke * 0.9:
                        k = min(6, len(A)-1, len(B)-1)
                        if k < 1: continue
                        d = abs((ang(A[-1-k], A[-1]) - ang(B[0], B[k]) + math.pi) % (2*math.pi) - math.pi)
                        if d < 0.9:
                            paths[i] = A + B[1:]; del paths[j]; changed = True; break
                if changed: break
            if changed: break
        if changed: break

def rdp(p, eps):
    if len(p) < 3: return p
    a, b = np.array(p[0], float), np.array(p[-1], float)
    ab = b - a; L = np.hypot(*ab)
    best, idx = 0, 0
    for i in range(1, len(p)-1):
        q = np.array(p[i], float)
        v = q - a; d = abs(ab[0]*v[1]-ab[1]*v[0]) / L if L else np.hypot(*v)
        if d > best: best, idx = d, i
    if best > eps: return rdp(p[:idx+1], eps)[:-1] + rdp(p[idx:], eps)
    return [p[0], p[-1]]

def star(t, r, b, l):
    cx = (l[0] + r[0]) / 2; cy = (t[1] + b[1]) / 2
    k = 0.18
    def q(a, c):
        mx, my = (a[0] + c[0]) / 2, (a[1] + c[1]) / 2
        return (cx + (mx - cx) * k, cy + (my - cy) * k)
    pts = [t, r, b, l]
    d = f"M{t[0]:.1f} {t[1]:.1f}"
    for i in range(4):
        a, c = pts[i], pts[(i + 1) % 4]
        qx, qy = q(a, c)
        d += f" Q{qx:.1f} {qy:.1f} {c[0]:.1f} {c[1]:.1f}"
    return d + "Z"

def smooth(p):
    # catmull-rom to cubic bezier, (x, y) order
    P = [(x, y) for y, x in p]
    closed = math.dist(P[0], P[-1]) < stroke and len(P) > 3
    if closed: P = P[:-1]
    n = len(P)
    if n < 2: return ""
    d = f"M{P[0][0]:.1f} {P[0][1]:.1f}"
    rng = range(n) if closed else range(n-1)
    for i in rng:
        p0 = P[(i-1) % n] if (closed or i > 0) else P[i]
        p1, p2 = P[i], P[(i+1) % n]
        p3 = P[(i+2) % n] if (closed or i+2 < n) else p2
        c1 = (p1[0] + (p2[0]-p0[0])/6, p1[1] + (p2[1]-p0[1])/6)
        c2 = (p2[0] - (p3[0]-p1[0])/6, p2[1] - (p3[1]-p1[1])/6)
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    if closed: d += "Z"
    return d

def pw(p):
    v = [dist[y, x] for y, x in p]
    return float(np.median(v) * 2)
ds = [(smooth(rdp(p, 1.6)), pw(p)) for p in paths]
ys, xs = np.nonzero(mask | (lab > 0))
pad = stroke * 1.5
x0, y0, x1, y1 = xs.min()-pad, ys.min()-pad, xs.max()+pad, ys.max()+pad
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}" '
       f'fill="none" stroke="currentColor" stroke-width="{stroke:.1f}" stroke-linecap="round" stroke-linejoin="round">\n'
       + "\n".join((f'  <path d="{d}"/>' if abs(w - stroke) < stroke * 0.2 else f'  <path d="{d}" stroke-width="{w:.1f}"/>') for d, w in ds if d)
       + "".join(f'\n  <path d="{smooth(rdp([(round(y,1), round(x,1)) for y, x in sh], 1.2))}" fill="currentColor" fill-rule="evenodd" stroke="none"/>' for sh in shapes)
       + "".join(f'\n  <path d="{star(*sp[:4])}" stroke-width="{sp[4]:.1f}" class="sparkle"/>' for sp in sparkles)
       + "".join(f'\n  <circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="currentColor" stroke="none"/>' for x, y, r in dots) + "\n</svg>\n")
open(out, "w").write(svg)
print(f"paths={len(ds)} stroke={stroke:.1f} size={W}x{H}")
