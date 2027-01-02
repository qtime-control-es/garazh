#!/usr/bin/env python3
"""Проверка модели Renault Master после перескульпта.

  python3 validate_master.py новая.glb [--changes Master_Agreed_Changes.json] [--cars ../../../cars/master] [--report отчёт.json]

Сравнивает новую модель с Master_Baseline.json.gz (снят с исходной full.glb, коммит acfb544).
Нужны Python 3.9+ и numpy. Для GLB со сжатием EXT_meshopt_compression: pip install meshoptimizer
Код выхода: 0 = ошибок нет, 1 = есть ошибки, 2 = файл не прочитан.
Единицы в отчёте: мм. Система: X вперёд, Y вверх, Z вправо; 1 единица GLB = 6225 мм.
"""
import argparse, ctypes, gzip, hashlib, json, multiprocessing, os, re, struct, sys
import numpy as np

MM = 6225.0
ROOT = "QTime_Master"
HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
NORM = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}


# ---------------------------------------------------------------- чтение GLB
def _meshopt(src, count, stride, mode, flt):
    try:
        from meshoptimizer import _loader
    except ImportError:
        raise SystemExit("Файл сжат EXT_meshopt_compression. Установите: pip install meshoptimizer "
                         "(или сохраните GLB без сжатия).")
    lib, z = _loader.lib, ctypes.c_size_t
    out = (ctypes.c_ubyte * (count * stride))()
    buf = (ctypes.c_ubyte * len(src)).from_buffer_copy(src)
    fn = {"ATTRIBUTES": lib.meshopt_decodeVertexBuffer, "TRIANGLES": lib.meshopt_decodeIndexBuffer,
          "INDICES": lib.meshopt_decodeIndexSequence}[mode]
    fn.restype, fn.argtypes = ctypes.c_int, None
    if fn(ctypes.byref(out), z(count), z(stride), ctypes.byref(buf), z(len(src))):
        raise ValueError("повреждён блок meshopt")
    if flt and flt != "NONE":
        f = {"OCTAHEDRAL": lib.meshopt_decodeFilterOct, "QUATERNION": lib.meshopt_decodeFilterQuat,
             "EXPONENTIAL": lib.meshopt_decodeFilterExp}[flt]
        f.restype, f.argtypes = None, None
        f(ctypes.byref(out), z(count), z(stride))
    return bytes(out)


class Glb:
    def __init__(self, path):
        b = open(path, "rb").read()
        if b[:4] != b"glTF":
            raise ValueError("это не GLB")
        n = struct.unpack("<I", b[12:16])[0]
        self.j = json.loads(b[20:20 + n])
        o = 20 + n
        self.bin = b[o + 8:o + 8 + struct.unpack("<I", b[o:o + 4])[0]] if o < len(b) else b""
        self.size, self._bv, self._wm = len(b), {}, {}
        self.nodes = self.j.get("nodes", [])
        self.parent = {c: i for i, x in enumerate(self.nodes) for c in x.get("children", [])}

    def view(self, i):
        if i not in self._bv:
            v = self.j["bufferViews"][i]
            e = v.get("extensions", {}).get("EXT_meshopt_compression")
            s = e or v
            src = self.bin[s.get("byteOffset", 0):s.get("byteOffset", 0) + s["byteLength"]]
            self._bv[i] = _meshopt(src, e["count"], e["byteStride"], e["mode"], e.get("filter")) if e else src
        return self._bv[i]

    def raw(self, i):
        a = self.j["accessors"][i]
        d, k = np.dtype(CT[a["componentType"]]), NC[a["type"]]
        if a["count"] == 0:
            return np.zeros((0, k), d)
        v = self.j["bufferViews"][a["bufferView"]]
        e = v.get("extensions", {}).get("EXT_meshopt_compression")
        size = d.itemsize * k
        st = (e or v).get("byteStride") or size
        u = np.frombuffer(self.view(a["bufferView"]), np.uint8)
        o = a.get("byteOffset", 0)
        if st == size:
            return np.frombuffer(u[o:o + size * a["count"]].tobytes(), d).reshape(-1, k)
        return np.frombuffer(u[o + np.arange(a["count"])[:, None] * st + np.arange(size)].tobytes(), d).reshape(-1, k)

    def acc(self, i):
        a, r = self.j["accessors"][i], self.raw(i)
        return np.maximum(r / NORM[a["componentType"]], -1.0) if a.get("normalized") else r.astype(np.float64)

    def local(self, i):
        n = self.nodes[i]
        if "matrix" in n:
            return np.array(n["matrix"], float).reshape(4, 4).T
        M = np.eye(4)
        x, y, z, w = n.get("rotation", [0, 0, 0, 1])
        M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                              [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                              [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(n.get("scale", [1, 1, 1]), float)
        M[:3, 3] = n.get("translation", [0, 0, 0])
        return M

    def world(self, i):
        if i not in self._wm:
            self._wm[i] = (self.world(self.parent[i]) if i in self.parent else np.eye(4)) @ self.local(i)
        return self._wm[i]

    def material(self, i):
        return "(нет)" if i is None else self.j["materials"][i].get("name", "#%d" % i)

    def meshnodes(self, i):
        out = [i] if "mesh" in self.nodes[i] else []
        for c in self.nodes[i].get("children", []):
            out += self.meshnodes(c)
        return out


def read_part(g, i, root=None):
    """Деталь целиком в мм: вершины, треугольники, нормали, материалы, дефекты."""
    V, F, N, mats, o = [], [], [], [], 0
    for m in g.meshnodes(i):
        M = g.world(m)
        R = M[:3, :3]
        try:
            Rn = np.linalg.inv(R).T
        except np.linalg.LinAlgError:
            Rn = R
        for p in g.j["meshes"][g.nodes[m]["mesh"]]["primitives"]:
            v = g.acc(p["attributes"]["POSITION"])
            f = g.raw(p["indices"]).reshape(-1, 3).astype(np.int64) if "indices" in p else np.arange(len(v) // 3 * 3).reshape(-1, 3)
            V.append((v @ R.T + M[:3, 3]) * MM)
            F.append(f + o)
            o += len(v)
            N.append(g.acc(p["attributes"]["NORMAL"]) @ Rn.T if "NORMAL" in p["attributes"] else np.full((len(v), 3), np.nan))
            mats.append([g.material(p.get("material")), int(len(f))])
    if not V:
        z = np.zeros((0, 3))
        return dict(V=z, F=np.zeros((0, 3), np.int64), N=z, mats=[])
    return dict(V=np.concatenate(V), F=np.concatenate(F), N=np.concatenate(N), mats=mats)


def find_root(g):
    for i, n in enumerate(g.nodes):
        if n.get("name") == ROOT:
            return i
    return None


def part_nodes(g):
    r = find_root(g)
    return None if r is None else [(g.nodes[c].get("name", "#%d" % c), c) for c in g.nodes[r].get("children", [])]


# ---------------------------------------------------------------- геометрия
def blocks(items):
    """Блок разборки каждой детали, как в app.js: родитель действует, только если стоит в файле раньше."""
    out = {}
    for n, ex in items:
        out[n] = out.get(ex.get("parent"), n)
    return out


def tri_area(V, F):
    return np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1) / 2


def summary(p):
    V, F, N = p["V"], p["F"], p["N"]
    if not len(F):
        return dict(tris=0, verts=int(len(V)), area=0.0, min=None, max=None, centroid=None, hash="", nbad=0, nflip=0.0, nan=0, degen=0)
    nan = int((~np.isfinite(V)).any(1).sum())
    U = V[np.unique(F)]
    a = tri_area(V, F)
    A = a.sum()
    c = (V[F].mean(1) * a[:, None]).sum(0) / A if A > 0 else U.mean(0)
    L = np.linalg.norm(N, axis=1)
    bad = int((~np.isfinite(L) | (L < 0.5)).sum())
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    s = np.einsum("ij,ij->i", np.nan_to_num(N[F].sum(1)), fn)
    flip = float(a[s < 0].sum() / A) if A > 0 else 0.0
    # хеш формы не зависит от порядка вершин; шаг 0,01 мм
    k = np.round((V[F].mean(1) - U.min(0)) * 100).astype(np.int64)
    k = k[np.lexsort(k.T)]
    return dict(tris=int(len(F)), verts=int(len(V)), area=round(float(A), 2), min=[round(float(x), 4) for x in U.min(0)],
                max=[round(float(x), 4) for x in U.max(0)], centroid=[round(float(x), 4) for x in c],
                hash=hashlib.sha1(k.tobytes()).hexdigest()[:16], nbad=bad, nflip=round(flip, 5), nan=nan, degen=int((a < 1e-6).sum()))


def candidates(A, B):
    """Пары треугольников с пересекающимися габаритами (деление пополам)."""
    la, ha, lb, hb = A.min(1), A.max(1), B.min(1), B.max(1)
    out, st = [], [(np.arange(len(A)), np.arange(len(B)))]
    while st:
        i, j = st.pop()
        if not len(i) or not len(j):
            continue
        lo = np.maximum(la[i].min(0), lb[j].min(0))
        hi = np.minimum(ha[i].max(0), hb[j].max(0))
        if (lo > hi).any():
            continue
        i = i[((la[i] <= hi) & (ha[i] >= lo)).all(1)]
        j = j[((lb[j] <= hi) & (hb[j] >= lo)).all(1)]
        if not len(i) or not len(j):
            continue
        if len(i) * len(j) <= 60000:
            k = ((la[i][:, None] <= hb[j][None]) & (ha[i][:, None] >= lb[j][None])).all(2)
            x, y = np.nonzero(k)
            if len(x):
                out.append(np.stack([i[x], j[y]], 1))
            continue
        big = len(i) >= len(j)
        k, l, h = (i, la, ha) if big else (j, lb, hb)
        c = (l[k] + h[k]) / 2
        ax = int(np.argmax(np.ptp(c, axis=0)))
        o = np.argpartition(c[:, ax], len(k) // 2)
        for s in (k[o[:len(k) // 2]], k[o[len(k) // 2:]]):
            st.append((s, j) if big else (i, s))
    return np.concatenate(out) if out else np.zeros((0, 2), np.int64)


def _seg_tri(P, Q, T, eps=1e-7):
    """Отрезки P-Q против треугольников T (попарно)."""
    d, e1, e2 = Q - P, T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
    h = np.cross(d, e2)
    a = np.einsum("ij,ij->i", e1, h)
    ok = np.abs(a) > 1e-9
    f = 1 / np.where(ok, a, 1)
    s = P - T[:, 0]
    u = f * np.einsum("ij,ij->i", s, h)
    q = np.cross(s, e1)
    v = f * np.einsum("ij,ij->i", d, q)
    t = f * np.einsum("ij,ij->i", e2, q)
    return ok & (u >= -eps) & (v >= -eps) & (u + v <= 1 + eps) & (t >= -eps) & (t <= 1 + eps), P + t[:, None] * d


def cross(A, B):
    """Пересечения двух сеток: пары треугольников и отрезки линии пересечения."""
    c = candidates(A, B)
    if not len(c):
        return c, np.zeros((0, 2, 3))
    n = len(c)
    lo, hi, cnt = np.full((n, 3), np.nan), np.full((n, 3), np.nan), np.zeros(n, int)
    for X, Y in ((A[c[:, 0]], B[c[:, 1]]), (B[c[:, 1]], A[c[:, 0]])):
        for e in range(3):
            ok, p = _seg_tri(X[:, e], X[:, (e + 1) % 3], Y)
            first = ok & (cnt == 0)
            lo[first] = p[first]
            far = ok & (cnt > 0)
            new = far & (np.nan_to_num(np.linalg.norm(p - lo, axis=1)) > np.nan_to_num(np.linalg.norm(hi - lo, axis=1)))
            hi[new] = p[new]
            cnt[ok] += 1
    k = (cnt >= 2) & np.isfinite(hi).all(1)
    k[k] = np.linalg.norm(hi[k] - lo[k], axis=1) > 1e-3
    return c[k], np.stack([lo[k], hi[k]], 1)


def point_tri(P, T):
    """Расстояние от точек до ближайшего треугольника."""
    best = np.full(len(P), np.inf)
    who = np.zeros(len(P), np.int64)
    a, b, c = T[:, 0], T[:, 1], T[:, 2]
    ab, ac = b - a, c - a
    n = np.cross(ab, ac)
    nn = np.einsum("ij,ij->i", n, n)
    flat = nn < 1e-10  # вырожденные треугольники: считаем только рёбра
    nn = np.where(flat, 1.0, nn)
    step = max(1, int(400000 // max(1, len(T))))
    for s in range(0, len(P), step):
        p = P[s:s + step][:, None]
        ap = p - a
        d = np.full(ap.shape[:2], np.inf)
        for o, e in ((a, ab), (a, ac), (b, c - b)):
            q = p - o
            t = np.clip((q * e).sum(2) / np.maximum((e * e).sum(1), 1e-18), 0, 1)
            d = np.minimum(d, ((q - t[..., None] * e) ** 2).sum(2))
        g = (np.cross(ab, ap) * n).sum(2) / nn
        be = (np.cross(ap, ac) * n).sum(2) / nn
        h = (ap * n).sum(2) ** 2 / nn
        ins = (g >= 0) & (be >= 0) & (g + be <= 1) & ~flat
        d = np.where(ins, np.minimum(d, h), d)
        k = d.argmin(1)
        who[s:s + step] = k
        best[s:s + step] = np.sqrt(d[np.arange(len(k)), k])
    return best, who


def inside(P, T):
    """Точка внутри сетки: чётность лучей, голосование 2 из 3 направлений."""
    votes = np.zeros(len(P), int)
    for d in ((0.0137, 0.9998, 0.0113), (0.9997, 0.0173, 0.0151), (0.0161, 0.0119, 0.9998)):
        d = np.array(d) / np.linalg.norm(d)
        u = np.cross(d, [0.3, 0.5, 0.7]); u /= np.linalg.norm(u)
        w = np.cross(d, u)
        B = np.stack([u, w, d], 1)
        p, t = P @ B, T @ B
        t = t[(t[..., 2].max(1) > p[:, 2].min())]
        lo, hi = t[..., :2].min(1), t[..., :2].max(1)
        k = ((lo <= p[:, :2].max(0)) & (hi >= p[:, :2].min(0))).all(1)
        t, lo, hi = t[k], lo[k], hi[k]
        c = np.zeros(len(p), int)
        step = max(1, int(1500000 // max(1, len(t))))
        for s in range(0, len(p), step):
            q = p[s:s + step]
            x, y = np.nonzero(((q[:, None, :2] >= lo) & (q[:, None, :2] <= hi)).all(2))
            a, b, e, o = t[y, 0], t[y, 1], t[y, 2], q[x]
            D = (b[:, 0] - a[:, 0]) * (e[:, 1] - a[:, 1]) - (e[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
            good = np.abs(D) > 1e-12
            D = np.where(good, D, 1)
            m = ((o[:, 0] - a[:, 0]) * (e[:, 1] - a[:, 1]) - (e[:, 0] - a[:, 0]) * (o[:, 1] - a[:, 1])) / D
            n = ((b[:, 0] - a[:, 0]) * (o[:, 1] - a[:, 1]) - (o[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])) / D
            z = a[:, 2] + m * (b[:, 2] - a[:, 2]) + n * (e[:, 2] - a[:, 2])
            np.add.at(c, s + x[good & (m >= 0) & (n >= 0) & (m + n < 1) & (z > o[:, 2])], 1)
        votes += c % 2
    return votes >= 2


def far(P, T):
    """Наибольшее из расстояний точек до сетки. Дальние треугольники отсекаются по габариту: результат тот же, счёт быстрее."""
    lo, hi, v, r = T.min(1), T.max(1), T[:, 0], 0.0
    for p in P:
        m = np.sqrt(((v - p) ** 2).sum(1).min()) + 1e-6
        if m <= r:
            continue
        k = (np.maximum(np.maximum(lo - p, p - hi), 0) ** 2).sum(1) <= m * m
        r = max(r, float(point_tri(p[None], T[k])[0][0]))
    return r


def depth(A, B, zone, limit=400):
    """Наибольшее заглубление вершин одной сетки внутрь другой, мм. Для открытых листов это нижняя оценка."""
    r = 0.0
    lo, hi = zone[0] - 60, zone[1] + 60
    for X, Y in ((A, B), (B, A)):
        p = np.unique(np.round(X.reshape(-1, 3), 3), axis=0)
        p = p[((p >= np.maximum(lo, Y.min((0, 1)))) & (p <= np.minimum(hi, Y.max((0, 1))))).all(1)]
        if len(p) > limit:
            p = p[np.linspace(0, len(p) - 1, limit).astype(int)]
        if not len(p):
            continue
        p = p[inside(p, Y)]
        if len(p):
            l, h = p.min(0) - 60, p.max(0) + 60
            y = Y[((Y.min(1) <= h) & (Y.max(1) >= l)).all(1)]
            if len(y):
                r = max(r, far(p, y))
    return r


def pair_info(A, B, want_depth=True):
    c, s = cross(A, B)
    if not len(c):
        return None
    z = np.array([s.reshape(-1, 3).min(0), s.reshape(-1, 3).max(0)])
    return dict(n=int(len(c)), lo=z[0].round(2).tolist(), hi=z[1].round(2).tolist(), size=round(float((z[1] - z[0]).max()), 2),
                line=round(float(np.linalg.norm(s[:, 1] - s[:, 0], axis=1).sum()), 1),
                depth=round(depth(A, B, z), 2) if want_depth else None)


# ---------------------------------------------------------------- контрольные точки
def probe(r, box, tris):
    """Повторить измерение контрольной точки. box(id) -> (min,max), tris(id) -> треугольники в мм."""
    k = r["type"]
    if k == "bbox":
        b = [box(i) for i in r["parts"]]
        if any(x is None for x in b):
            return None
        lo, hi = np.min([x[0] for x in b], 0), np.max([x[1] for x in b], 0)
        return [None if s is None else float({"min": lo, "max": hi, "mid": (lo + hi) / 2}[s][a]) for a, s in enumerate(r["side"])]
    if k == "ray":
        o, d = np.array(r["from"], float), np.array(r["dir"], float)
        best = None
        for i in r["parts"]:
            T = tris(i)
            if T is None or not len(T):
                continue
            ax = [a for a in range(3) if abs(d[a]) < 1e-9]
            T = T[np.all([(T[..., a].min(1) <= o[a]) & (T[..., a].max(1) >= o[a]) for a in ax], axis=0)] if ax else T
            if not len(T):
                continue
            ok, p = _seg_tri(np.repeat(o[None], len(T), 0), np.repeat((o + d * 20000)[None], len(T), 0), T)
            if ok.any():
                t = ((p[ok] - o) * d).sum(1)
                t = np.sort(t)
                t = t[np.r_[True, np.diff(t) > 1e-3]]
                n = r.get("hit", 0)
                if n < len(t) and (best is None or t[n] < best):
                    best = float(t[n])
        return None if best is None else (o + d * best).tolist()
    if k == "clear":
        # край проёма в проекции: ось a меняется, высота b задана, третья ось c в пределах range
        a, b, c = r["axes"]
        T = np.concatenate([x for x in map(tris, r["parts"]) if x is not None] or [np.zeros((0, 3, 3))])
        m = T[..., c].mean(1)
        T = T[(m >= r["range"][0]) & (m <= r["range"][1]) & (T[..., b].min(1) <= r["at"]) & (T[..., b].max(1) >= r["at"])]
        I = np.stack([np.full(len(T), np.inf), np.full(len(T), -np.inf)], 1)
        for e in range(3):
            p, q = T[:, e], T[:, (e + 1) % 3]
            d = q[:, b] - p[:, b]
            t = (r["at"] - p[:, b]) / np.where(np.abs(d) < 1e-9, 1, d)
            ok = (np.abs(d) >= 1e-9) & (t >= 0) & (t <= 1)
            x = p[:, a] + t * (q[:, a] - p[:, a])
            I[:, 0] = np.where(ok, np.minimum(I[:, 0], x), I[:, 0])
            I[:, 1] = np.where(ok, np.maximum(I[:, 1], x), I[:, 1])
        I = I[I[:, 0] <= I[:, 1]]
        h = I[I[:, 0] >= r["start"], 0] if r["sign"] > 0 else I[I[:, 1] <= r["start"], 1]
        if not len(h) or ((I[:, 0] < r["start"]) & (I[:, 1] > r["start"])).any():
            return None
        out = [None, None, None]
        out[a], out[b] = float(h.min() if r["sign"] > 0 else h.max()), float(r["at"])
        return out
    return None


def hinges(doors, box):
    """Ось каждой двери по тем же формулам, что doors.js."""
    out = {}
    for k, d in doors.items():
        b = box(k)
        if b is None:
            continue
        (x0, y0, z0), (x1, y1, z1) = b
        my, lev = (y0 + y1) / 2, d.get("side", 0) < 0
        if d["type"] == "cab":
            p = [x1 + d["hx"], my, z0 + d["hz"] if lev else z1 - d["hz"]]
        elif d["type"] == "rear":
            p = [x0, my, z0 if lev else z1]
        elif d["type"] == "hood":
            p = [x0, y1, 0.0]
        else:
            p = [x1, y0, 0.0]
        out[k] = [round(float(v), 3) for v in p]
    return out


# ---------------------------------------------------------------- базовый снимок
def make_baseline(glb, out, pairs=None, control=None, doors=None, axes=None, commit=""):
    g = Glb(glb)
    parts = {}
    for name, i in part_nodes(g):
        s = summary(read_part(g, i))
        n = g.nodes[i]
        s.update(parent=ROOT, extras=n.get("extras", {}), world=[round(float(x), 9) for x in g.world(i).T.ravel()],
                 mats=sorted({g.material(p.get("material")) for m in g.meshnodes(i) for p in g.j["meshes"][g.nodes[m]["mesh"]]["primitives"]}))
        parts[name] = s
    box = lambda i: (parts[i]["min"], parts[i]["max"]) if i in parts else None
    d = dict(commit=commit, bytes=g.size, tris=sum(p["tris"] for p in parts.values()), nodes=len(g.nodes), materials=sorted({m.get("name", "") for m in g.j["materials"]}),
             root=[round(float(x), 9) for x in g.world(find_root(g)).T.ravel()], parts=parts, doors=doors or {}, hinges=hinges(doors or {}, box), axes=axes or {},
             control=control or [], pairs=pairs or {})
    with gzip.GzipFile(out, "wb", mtime=0) as f:
        f.write(json.dumps(d, ensure_ascii=False, separators=(",", ":")).encode())
    return d


# ---------------------------------------------------------------- проверка
CHANGES = dict(added=[], removed={}, moved={}, geometry=[], materials=[], parents=[], control_points=[], pivots=[], intersections=[],
               max_triangles=7500000, max_mb=80)


_T = {}


def _pair(x):
    return pair_info(_T[x[0]], _T[x[1]])


def pairs_of(T, jobs):
    """Пересечения списка пар; длинный список считается в несколько процессов (где есть fork)."""
    _T.update(T)
    if len(jobs) > 400 and "fork" in multiprocessing.get_all_start_methods():
        with multiprocessing.get_context("fork").Pool() as p:
            return p.map(_pair, jobs, chunksize=8)
    return [_pair(x) for x in jobs]


def match(name, rules):
    return any(re.fullmatch(r, name) for r in rules)


def near_origin_shift(a, b):
    return float(np.abs(np.array(a) - np.array(b)).max())


def validate(path, base, ch, cars=None, full=False, log=print):
    R = []

    def add(level, check, ident, text):
        R.append(dict(level=level, check=check, id=ident, text=text))
    err = lambda *a: add("ошибка", *a)
    warn = lambda *a: add("внимание", *a)
    ok = lambda *a: add("согласовано", *a)
    g = Glb(path)
    nodes = part_nodes(g)
    if nodes is None:
        err("структура", ROOT, "нет корневого узла %s" % ROOT)
        return R, {}
    names = [n for n, _ in nodes]
    B = base["parts"]
    dup = sorted({n for n in names if names.count(n) > 1}) if len(set(names)) != len(names) else []
    for n in dup:
        err("идентификаторы", n, "идентификатор повторяется")
    new = dict(nodes)
    # система координат и масштаб
    W = g.world(find_root(g)).T.ravel()
    if np.abs(W - np.array(base["root"])).max() > 1e-6:
        err("система координат", ROOT, "матрица корня изменилась: был поворот, сдвиг или масштаб")
    # потерянные и новые детали
    removed = ch["removed"]
    owner = {}
    for o, by in removed.items():
        for n in new:
            if match(n, by):
                owner[n] = o
    for n in B:
        if n not in new:
            if n not in removed:
                err("идентификаторы", n, "деталь пропала")
            elif removed[n] and not any(owner.get(x) == n for x in new):
                err("идентификаторы", n, "согласованной замены в модели нет: %s" % ", ".join(removed[n]))
            else:
                ok("идентификаторы", n, "удалена по списку, замен: %d" % sum(v == n for v in owner.values()))
    everywhere = {g.nodes[i].get("name") for i in range(len(g.nodes))}
    for n in B:
        if n not in new and n in everywhere:
            err("родительские связи", n, "деталь есть в файле, но вынута из %s" % ROOT)
    for n in new:
        if n not in B:
            (ok if match(n, ch["added"]) or n in owner else err)("идентификаторы", n, "новая деталь" + ("" if match(n, ch["added"]) or n in owner else " не внесена в список согласованных"))
    # каждая деталь
    S, T, changed = {}, {}, set()
    for n, i in new.items():
        p = read_part(g, i)
        s = S[n] = summary(p)
        T[n] = p["V"][p["F"]]
        if not s["tris"] or s["area"] < 1e-3:
            err("пустая геометрия", n, "нет треугольников")
            continue
        if s["nan"]:
            err("геометрия", n, "повреждённых координат: %d" % s["nan"])
            T[n] = T[n][np.isfinite(T[n]).all((1, 2))]
        b = B.get(n)
        bb = b or dict(nbad=0, nflip=0.02)
        if s["nbad"] > bb["nbad"]:
            err("нормали", n, "нулевых или пустых нормалей: %d, было %d" % (s["nbad"], bb["nbad"]))
        if s["nflip"] > bb["nflip"] + 0.02:
            err("нормали", n, "вывернуто %.1f %% поверхности, было %.1f %%" % (100 * s["nflip"], 100 * bb["nflip"]))
        mats = sorted({g.material(p2.get("material")) for m in g.meshnodes(i) for p2 in g.j["meshes"][g.nodes[m]["mesh"]]["primitives"]})
        if "(нет)" in mats:
            err("материалы", n, "часть без материала")
        if not b:
            changed.add(n)
            if g.nodes[i].get("extras", {}).get("parent") not in new:
                warn("родительские связи", n, "у новой детали нет поля parent: в разборке она поедет отдельно")
            continue
        if mats != b["mats"]:
            a = "было %s, стало %s" % (", ".join(b["mats"]), ", ".join(mats))
            (ok if match(n, ch["materials"]) else err)("материалы", n, a)
        ex = g.nodes[i].get("extras", {})
        if ex != b["extras"]:
            lost = sorted(k for k in b["extras"] if ex.get(k) != b["extras"][k])
            (ok if match(n, ch["parents"]) else err)("родительские связи", n, "изменены поля extras: %s (разборка и привязка к узлу)" % ", ".join(lost or sorted(set(ex) - set(b["extras"]))))
        size0, size1 = np.subtract(b["max"], b["min"]), np.subtract(s["max"], s["min"])
        same = s["hash"] == b["hash"] or (s["tris"] == b["tris"] and abs(s["area"] - b["area"]) <= 2e-4 * b["area"] + 0.5 and np.abs(size1 - size0).max() < 0.1)
        shift = np.subtract(s["min"], b["min"]) if same else (np.add(s["min"], s["max"]) - np.add(b["min"], b["max"])) / 2
        d = float(np.abs(shift).max())
        lim = max([v for k, v in ch["moved"].items() if re.fullmatch(k, n)] or [0])
        k = size1[size0 > 20] / size0[size0 > 20]
        if not same and len(k) > 1 and np.ptp(k) < 0.002 and abs(k.mean() - 1) > 0.003:
            err("масштаб", n, "все размеры изменены в %.4f раза" % k.mean())
        if n in removed and any(o == n and x != n for x, o in owner.items()):
            changed.add(n)
            ok("геометрия", n, "разделена на части по списку: %d" % sum(o == n for o in owner.values()))
            continue
        if not same:
            changed.add(n)
            t = "форма изменена: треугольников %d → %d, габарит до %.1f мм" % (b["tris"], s["tris"], np.abs(size1 - size0).max())
            (ok if match(n, ch["geometry"]) else err)("геометрия", n, t)
        if d > 0.5:
            changed.add(n)
            t = "сдвиг [%.1f, %.1f, %.1f] мм" % tuple(shift)
            if d <= lim:
                ok("положение", n, t)
            elif not same and match(n, ch["geometry"]):
                (warn if d <= 10 else err)("положение", n, t + " вместе с изменением формы")
            else:
                err("положение", n, t + (" больше согласованного %.1f" % lim if lim else ""))
        elif near_origin_shift(g.world(i).T.ravel(), b["world"]) > 1e-6:
            (ok if match(n, ch["pivots"]) else err)("точки вращения", n, "геометрия на месте, но локальный ноль детали перенесён")
    # разборка: порядок узлов в файле решает, с каким блоком едет деталь
    k0 = blocks([(n, b["extras"]) for n, b in B.items()])
    k1 = blocks([(n, g.nodes[i].get("extras", {})) for n, i in nodes])
    for n, r in k0.items():
        if n in k1 and k1[n] != r and owner.get(k1[n]) != r:
            (ok if match(n, ch["parents"]) else err)("родительские связи", n, "блок разборки сменился: был %s, стал %s (важны поле parent и порядок узлов в файле)" % (r, k1[n]))
    # общий сдвиг или другой масштаб всей модели
    both = [n for n in new if n in B and S[n]["tris"]]
    if both:
        c0 = np.array([np.add(B[n]["min"], B[n]["max"]) / 2 for n in both])
        c1 = np.array([np.add(S[n]["min"], S[n]["max"]) / 2 for n in both])
        m = np.median(c1 - c0, 0)
        if np.abs(m).max() > 0.5:
            err("система координат", "вся модель", "общий сдвиг [%.1f, %.1f, %.1f] мм" % tuple(m))
        q = np.median(np.linalg.norm(c1 - np.median(c1, 0), axis=1)) / np.median(np.linalg.norm(c0 - np.median(c0, 0), axis=1))
        if abs(q - 1) > 0.001:
            err("масштаб", "вся модель", "масштаб изменён в %.5f раза" % q)
    # габариты после замены детали набором
    def box(n):
        k = [x for x in new if x == n or owner.get(x) == n]
        k = [S[x] for x in k if S[x]["tris"]]
        return (np.min([x["min"] for x in k], 0).tolist(), np.max([x["max"] for x in k], 0).tolist()) if k else None

    def tris(n):
        k = [T[x] for x in new if x == n or owner.get(x) == n]
        return np.concatenate(k) if k else None
    for n in removed:
        if n in B and box(n):
            d = max(near_origin_shift(box(n)[0], B[n]["min"]), near_origin_shift(box(n)[1], B[n]["max"]))
            if d > 1:
                (ok if match(n, ch["geometry"]) else err)("положение", n, "общий габарит набора отличается от исходного на %.1f мм" % d)
    # материалы файла
    now = {m.get("name", "") for m in g.j.get("materials", [])}
    used = {m for n in B for m in B[n]["mats"]}
    for m in sorted(set(base["materials"]) - now):
        if m in used and not ch["materials"]:
            warn("материалы", m, "материала нет в файле")
    # точки вращения
    h = hinges(base["doors"], box)
    for n, p in base["hinges"].items():
        if n not in h:
            err("точки вращения", n, "ось двери не вычисляется: детали нет")
        elif near_origin_shift(h[n], p) > 0.5:
            (ok if match(n, ch["pivots"]) else err)("точки вращения", n, "ось двери ушла: было %s, стало %s" % (p, h[n]))
    for ax, a in base["axes"].items():
        o, d = np.array(a["origin"]), np.array(a["dir"])
        for n, r0 in a["parts"].items():
            if n in S and S[n]["tris"]:
                v = np.add(S[n]["min"], S[n]["max"]) / 2 - o
                r = float(np.linalg.norm(v - d * (v @ d)))
                if abs(r - r0) > 0.5:
                    (ok if match(n, ch["pivots"]) else err)("точки вращения", n, "центр ушёл от оси «%s»: было %.2f мм, стало %.2f" % (ax, r0, r))
    # контрольные точки
    for c in base["control"]:
        if "check" not in c:
            continue
        p = probe(c["check"], box, tris)
        tol = c.get("tol", 1.0)
        if p is None:
            err("контрольные точки", c["id"], "%s: точка не измеряется" % c["name"])
            continue
        d = max(abs(a - b) for a, b in zip(p, c["check"]["value"]) if a is not None and b is not None)
        if d > tol:
            (ok if match(c["id"], ch["control_points"]) else err)("контрольные точки", c["id"], "%s: ушла на %.1f мм (допуск %.1f)" % (c["name"], d, tol))
    # пересечения: изменённые и новые детали со всеми соседями
    who = sorted(changed) if not full else sorted(new)
    if any(r["level"] == "ошибка" and (r["check"] == "система координат" or (r["check"] == "масштаб" and r["id"] == "вся модель")) for r in R):
        who = []
        warn("пересечения", "вся модель", "не проверялись: сначала исправьте систему координат или масштаб")
    nm = [n for n in new if S[n]["tris"]]
    lo, hi = np.array([S[n]["min"] for n in nm]), np.array([S[n]["max"] for n in nm])
    seen, jobs = set(), []
    for n in who:
        if not S[n]["tris"]:
            continue
        for k in np.nonzero(((lo <= np.array(S[n]["max"])) & (hi >= np.array(S[n]["min"]))).all(1))[0]:
            m = nm[k]
            key = "|".join(sorted((n, m)))
            if m != n and key not in seen and owner.get(n, n) != owner.get(m, m):
                seen.add(key)
                jobs.append((n, m))
    log("Пересечения: проверяется деталей %d, пар %d" % (len(who), len(jobs)))
    for (n, m), i in zip(jobs, pairs_of(T, jobs)):
        if not i:
            continue
        b = base["pairs"].get("|".join(sorted((owner.get(n, n), owner.get(m, m)))))
        allow = any(re.fullmatch(a, x) and re.fullmatch(c, y) for a, c in ch["intersections"] for x, y in ((n, m), (m, n)))
        t = "глубина %.1f мм, зона %.0f мм, центр %s" % (i["depth"], i["size"], [round((a + c) / 2) for a, c in zip(i["lo"], i["hi"])])
        if b is None:
            if i["depth"] > 0.5 or i["size"] > 5:
                (ok if allow else err)("пересечения", "%s ↔ %s" % (n, m), "новое: " + t)
        elif i["depth"] > b[1] + 0.5 or i["size"] > b[2] * 1.2 + 5:
            (ok if allow else err)("пересечения", "%s ↔ %s" % (n, m), "стало больше: %s; было %.1f / %.0f мм" % (t, b[1], b[2]))
    # связи с каталогом
    if cars:
        rd = lambda f: json.load(open(os.path.join(cars, f), encoding="utf-8"))
        alive = set(new) | {o for o in owner.values()}
        m = rd("menu.json")["map"]
        for k, v in m.items():
            if v not in alive:
                err("каталог", v, "позиция меню %s ведёт на отсутствующую деталь" % k)
        for n in sorted(set(new) - set(m.values())):
            if n not in owner:
                (warn if match(n, ch["added"]) else err)("каталог", n, "детали нет в menu.json")
        for r in rd("nomera.json")["stroki"]:
            for k in r.get("kod", []):
                if k not in alive:
                    err("каталог", k, "nomera.json: «%s» ведёт на отсутствующую деталь" % r["detal"])
    # размер
    tr = sum(s["tris"] for s in S.values())
    if tr > ch["max_triangles"]:
        err("треугольники", "вся модель", "%d, предел %d" % (tr, ch["max_triangles"]))
    if g.size / 1e6 > ch["max_mb"]:
        err("размер файла", os.path.basename(path), "%.1f МБ, предел %.1f" % (g.size / 1e6, ch["max_mb"]))
    return R, dict(parts=[len(B), len(new)], triangles=[base["tris"], tr], bytes=[base["bytes"], g.size], changed=len(changed))


def main():
    a = argparse.ArgumentParser(description="Проверка модели Master")
    a.add_argument("glb")
    a.add_argument("--baseline", default=os.path.join(HERE, "Master_Baseline.json.gz"))
    a.add_argument("--changes", help="список согласованных изменений (см. Master_Agreed_Changes.json)")
    a.add_argument("--cars", help="папка cars/master: проверить связи с каталогом")
    a.add_argument("--report", help="куда записать отчёт JSON")
    a.add_argument("--full-collisions", action="store_true", help="пересечения всех деталей, а не только изменённых")
    x = a.parse_args()
    ch = dict(CHANGES)
    if x.changes:
        u = json.load(open(x.changes, encoding="utf-8"))
        bad = [k for k in u if k not in CHANGES and not k.startswith("_")]
        if bad:
            sys.exit("Неизвестные разделы в списке изменений: " + ", ".join(bad))
        ch.update({k: v for k, v in u.items() if k in CHANGES})
    base = json.loads(gzip.open(x.baseline).read())
    try:
        R, st = validate(x.glb, base, ch, x.cars, x.full_collisions)
    except (ValueError, KeyError, IndexError, struct.error) as e:
        print("Файл не прочитан:", e)
        sys.exit(2)
    for lv in ("ошибка", "внимание", "согласовано"):
        r = [i for i in R if i["level"] == lv]
        print("\n%s: %d" % (lv.upper(), len(r)))
        cnt = {}
        for i in r:
            cnt[i["check"]] = cnt.get(i["check"], 0) + 1
            if cnt[i["check"]] <= 20:
                print("  [%s] %s: %s" % (i["check"], i["id"], i["text"]))
        for k, v in cnt.items():
            if v > 20:
                print("  [%s] ещё %d, полный список в отчёте --report" % (k, v - 20))
    if st:
        print("\nДеталей %d → %d; треугольников %d → %d; файл %.1f → %.1f МБ; изменено деталей: %d" % (*st["parts"], *st["triangles"], st["bytes"][0] / 1e6, st["bytes"][1] / 1e6, st["changed"]))
    if x.report:
        json.dump(dict(model=os.path.basename(x.glb), baseline_commit=base["commit"], stats=st, results=R), open(x.report, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    bad = any(i["level"] == "ошибка" for i in R)
    print("ИТОГ:", "есть ошибки" if bad else "ошибок нет")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
