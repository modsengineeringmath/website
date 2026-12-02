# Static SVG figures for the advanced integral pages (5.7 indeterminate forms, 5.8 improper integrals,
# 5.9 nonelementary integrals, 5.10 numerical integration). Keys start with "ia-".
# Usage: python3 scripts/int_adv_figs.py          fills empty <!--FIG:ia-...--><!--/FIG--> blocks
#        python3 scripts/int_adv_figs.py --all    redraws every figure this script owns
# Uses the S canvas and the .mf-* classes of scripts/math_figs.py (light/dark aware). Other scripts' keys are left alone.
import math, os, re, sys, glob

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from math_figs import S, f1  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIGS = {}


def fig(key):
    def deco(fn):
        FIGS[key] = fn
        return fn
    return deco


class Ax:
    """a plot panel inside canvas c at (x, y) size (w, h) covering xr × yr, with ticks"""

    def __init__(self, c, x, y, w, h, xr, yr, xt=None, yt=None, title=None, xlab="x", ylab="y", logy=False, logx=False, fmt=None):
        self.c, self.x, self.y, self.w, self.h, self.xr, self.yr = c, x, y, w, h, xr, yr
        self.logy, self.logx = logy, logx
        c.rect(x, y, w, h, "mf-bg", 6)
        fx = fmt or (lambda v: (f"{v:g}"))
        for t in (xt or []):
            X = self.sx(t)
            c.line(X, y, X, y + h, "mf-g")
            c.text(X, y + h + 13, fx(t) if not logx else f"10^{int(round(t))}" if False else fx(t), "mf-k", "middle")
        for t in (yt or []):
            Y = self.sy(t)
            c.line(x, Y, x + w, Y, "mf-g")
            c.text(x - 4, Y + 3.5, fx(t), "mf-k", "end")
        if not logy and yr[0] < 0 < yr[1]:
            c.line(x, self.sy(0), x + w, self.sy(0), "mf-ax")
        elif not logy:
            c.line(x, y + h, x + w, y + h, "mf-ax")
        if not logx and xr[0] < 0 < xr[1]:
            c.line(self.sx(0), y, self.sx(0), y + h, "mf-ax")
        if title:
            c.text(x + 2, y - 7, title, "mf-h")
        if xlab:
            c.text(x + w - 3, y + h - 5, xlab, "mf-l", "end")
        if ylab:
            c.text(x + 5, y + 13, ylab, "mf-l")
        self.cid = f"c{id(self) % 100000}{len(c.p)}"
        c.add(f'<clipPath id="{self.cid}"><rect x="{f1(x)}" y="{f1(y)}" width="{f1(w)}" height="{f1(h)}"/></clipPath>')

    def sx(self, v):
        if self.logx:
            v = math.log10(v)
        return self.x + (v - self.xr[0]) / (self.xr[1] - self.xr[0]) * self.w

    def sy(self, v):
        if self.logy:
            v = math.log10(v) if v > 0 else -99
        return self.y + (self.yr[1] - v) / (self.yr[1] - self.yr[0]) * self.h

    def _pts(self, fn, a, b, n):
        pts, cur = [], []
        for i in range(n + 1):
            t = a + (b - a) * i / n
            try:
                v = fn(t)
            except (ValueError, ZeroDivisionError, OverflowError, TypeError):
                v = None
            if v is None or v != v or abs(v) > 1e7 or (self.logy and v <= 0):
                if cur:
                    pts.append(cur)
                cur = []
                continue
            cur.append((t, v))
        if cur:
            pts.append(cur)
        return pts

    def curve(self, fn, a=None, b=None, cls="mf-sig", n=400, jump=None):
        a = self.xr[0] if a is None else a
        b = self.xr[1] if b is None else b
        d = ""
        lo, hi = self.yr
        span = hi - lo
        for seg in self._pts(fn, a, b, n):
            prev = None
            for k, (t, v) in enumerate(seg):
                Y = self.sy(v)
                Y = max(self.y - span * 3, min(self.y + self.h + span * 3, Y)) if not self.logy else Y
                brk = prev is not None and jump is not None and abs(v - prev) > jump
                d += ("M" if k == 0 or brk else "L") + f"{f1(self.sx(t))} {f1(Y)}"
                prev = v
        self.c.add(f'<g clip-path="url(#{self.cid})"><path class="{cls}" d="{d}"/></g>')

    def area(self, fn, a, b, cls="mf-fill", n=200, base=0.0):
        pts = [(a + (b - a) * i / n) for i in range(n + 1)]
        d = f"M{f1(self.sx(a))} {f1(self.sy(base))}"
        for t in pts:
            try:
                v = fn(t)
            except (ValueError, ZeroDivisionError, OverflowError):
                v = self.yr[1] * 3
            v = max(self.yr[0] - 5 * (self.yr[1] - self.yr[0]), min(self.yr[1] + 5 * (self.yr[1] - self.yr[0]), v))
            d += f"L{f1(self.sx(t))} {f1(self.sy(v))}"
        d += f"L{f1(self.sx(b))} {f1(self.sy(base))}Z"
        self.c.add(f'<g clip-path="url(#{self.cid})"><path class="{cls}" d="{d}"/></g>')

    def poly(self, pts, cls="mf-sig2", close=False):
        d = "M" + "L".join(f"{f1(self.sx(a))} {f1(self.sy(b))}" for a, b in pts) + ("Z" if close else "")
        self.c.add(f'<g clip-path="url(#{self.cid})"><path class="{cls}" d="{d}"/></g>')

    def dot(self, a, b, cls="mf-dot", r=3.6):
        self.c.circle(self.sx(a), self.sy(b), r, cls)

    def label(self, a, b, s, cls="mf-lab", anchor="start", dx=0, dy=0):
        self.c.text(self.sx(a) + dx, self.sy(b) + dy, s, cls, anchor)

    def vline(self, a, cls="mf-dash"):
        self.c.line(self.sx(a), self.y, self.sx(a), self.y + self.h, cls)

    def hline(self, b, cls="mf-dash"):
        self.c.line(self.x, self.sy(b), self.x + self.w, self.sy(b), cls)


def legend(c, x, y, items):
    for i, (cls, txt) in enumerate(items):
        yy = y + i * 17
        c.line(x, yy - 4, x + 22, yy - 4, cls)
        c.text(x + 28, yy, txt, "mf-t")


# ===================================================================== 5.7 indeterminate forms
@fig("ia-zero-race")
def zero_race():
    c = S(720, 250, "สามกรณีที่เป็น 0/0 แต่ลิมิตต่างกัน: x²/x → 0, 5x/x → 5, x/x² → ∞")
    cases = [("x² / x → 0", lambda t: t * t, lambda t: t, (0, 1)), ("5x / x → 5", lambda t: 5 * t, lambda t: t, (0, 5)),
             ("x / x² → ∞", lambda t: t, lambda t: t * t, (0, 1))]
    for k, (title, fnum, fden, _) in enumerate(cases):
        A = Ax(c, 40 + k * 235, 30, 200, 180, (0, 1), (0, 1.2 if k != 1 else 5.5), xt=[0, 0.5, 1], yt=[0, 1] if k != 1 else [0, 5], title=title, ylab="")
        A.curve(fnum, cls="mf-sig")
        A.curve(fden, cls="mf-sig2")
        A.dot(0, 0)
    legend(c, 40, 238, [("mf-sig", "ตัวเศษ")])
    legend(c, 160, 238, [("mf-sig2", "ตัวส่วน")])
    c.text(330, 238, "ทุกคู่วิ่งเข้าหา (0, 0) พร้อมกัน แต่ความชันใกล้ 0 ต่างกัน", "mf-k")
    return c.svg()


@fig("ia-lh-tangent")
def lh_tangent():
    c = S(640, 290, "sin 2x กับ ln(1+x) ใกล้ 0 แนบเส้นสัมผัสความชัน 2 และ 1")
    A = Ax(c, 46, 24, 560, 230, (-0.4, 0.8), (-0.8, 1.2), xt=[-0.4, 0, 0.4, 0.8], yt=[-0.5, 0, 0.5, 1])
    A.curve(lambda t: 2 * t, cls="mf-dash")
    A.curve(lambda t: t, cls="mf-dash")
    A.curve(lambda t: math.sin(2 * t), cls="mf-sig")
    A.curve(lambda t: math.log(1 + t), cls="mf-sig2")
    A.dot(0, 0)
    legend(c, 70, 50, [("mf-sig", "f = sin 2x"), ("mf-sig2", "g = ln(1 + x)"), ("mf-dash", "เส้นสัมผัส y = 2x และ y = x")])
    c.text(320, 280, "ใกล้ x = 0:  f(x) ≈ 2x,  g(x) ≈ x  ⇒  f/g ≈ 2x/x = 2", "mf-l", "middle")
    return c.svg()


@fig("ia-growth")
def growth():
    c = S(640, 300, "ลำดับการโต ln x, x², x¹⁰, eˣ บนแกนตั้งสเกลลอการิทึม")
    A = Ax(c, 56, 20, 560, 240, (1, 50), (0, 20), xt=[1, 10, 20, 30, 40, 50], yt=[0, 5, 10, 15, 20], logy=False, ylab="log₁₀ y", fmt=lambda v: f"{v:g}")
    lg = lambda f: (lambda t: (lambda v: math.log10(v) if v is not None and v > 0 else None)(f(t)))
    A.curve(lg(lambda t: math.log(t) if t > 1.01 else None), cls="mf-s1")
    A.curve(lg(lambda t: t * t), cls="mf-s3")
    A.curve(lg(lambda t: t ** 10), cls="mf-sig2")
    A.curve(lg(lambda t: math.exp(t)), cls="mf-sig")
    A.vline(35.77)
    A.label(35.77, 19, "x ≈ 35.8: eˣ แซง x¹⁰", "mf-k", "end", -4)
    legend(c, 470, 150, [("mf-sig", "eˣ"), ("mf-sig2", "x¹⁰"), ("mf-s3", "x²"), ("mf-s1", "ln x")])
    c.text(336, 292, "x", "mf-l", "middle")
    return c.svg()


@fig("ia-trap-osc")
def trap_osc():
    c = S(640, 300, "x² sin(1/x)/sin x เข้าหา 0 แต่อัตราส่วนอนุพันธ์แกว่ง")
    A = Ax(c, 46, 20, 560, 220, (-0.3, 0.3), (-1.4, 1.4), xt=[-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3], yt=[-1, 0, 1])
    A.curve(lambda t: (2 * t * math.sin(1 / t) - math.cos(1 / t)) / math.cos(t), cls="mf-sig2", n=6000)
    A.curve(lambda t: t * t * math.sin(1 / t) / math.sin(t), cls="mf-sig", n=3000)
    legend(c, 60, 288, [("mf-sig", "f/g = x² sin(1/x) / sin x  → 0")])
    legend(c, 350, 288, [("mf-sig2", "f′/g′ แกว่ง ไม่มีลิมิต")])
    return c.svg()


@fig("ia-flow")
def flow():
    c = S(700, 300, "ผังตัดสินใจหาลิมิตรูปแบบยังไม่กำหนด")
    def box(x, y, w, h, t1, t2=None, cls="mf-box"):
        c.rect(x, y, w, h, cls, 8)
        c.text(x + w / 2, y + (h / 2 + 4 if not t2 else h / 2 - 3), t1, "mf-h", "middle")
        if t2:
            c.text(x + w / 2, y + h / 2 + 12, t2, "mf-k", "middle")
    def arr(x1, y1, x2, y2):
        c.line(x1, y1, x2, y2, "mf-line")
        ang = math.atan2(y2 - y1, x2 - x1)
        p = [(x2, y2), (x2 - 8 * math.cos(ang - 0.4), y2 - 8 * math.sin(ang - 0.4)), (x2 - 8 * math.cos(ang + 0.4), y2 - 8 * math.sin(ang + 0.4))]
        c.path("M" + "L".join(f"{f1(a)} {f1(b)}" for a, b in p) + "Z", "mf-arrow")
    box(260, 10, 180, 40, "แทนค่าก่อน")
    box(20, 90, 150, 46, "ได้ตัวเลข / a/0", "จบ ไม่ต้องใช้กฎ")
    box(195, 90, 150, 46, "0·∞", "ส่งตัวหนึ่งลงเป็นส่วน (J7)")
    box(360, 90, 150, 46, "∞ − ∞", "รวมเศษส่วน/คอนจูเกต (J8)")
    box(525, 90, 160, 46, "1^∞ · 0⁰ · ∞⁰", "ใส่ ln (J9)")
    box(230, 175, 240, 44, "0/0 หรือ ∞/∞", "ลองพีชคณิตก่อน (A1–A3)")
    box(130, 245, 200, 44, "โลปิตาล (J2, J3)", "ตรวจเงื่อนไข J4 ทุกรอบ")
    box(370, 245, 200, 44, "อนุกรมเทย์เลอร์ (J11)", "เมื่อต้องดิฟ ≥ 3 รอบ")
    arr(320, 50, 95, 90); arr(340, 50, 270, 90); arr(360, 50, 435, 90); arr(380, 50, 605, 90)
    arr(270, 136, 320, 175); arr(435, 136, 380, 175); arr(605, 136, 460, 180)
    arr(320, 219, 240, 245); arr(380, 219, 460, 245)
    c.text(620, 160, "ได้ 0·∞", "mf-k", "middle")
    return c.svg()


# ===================================================================== 5.8 improper integrals
@fig("ia-imp-types")
def imp_types():
    c = S(720, 270, "ชนิดที่ 1 พื้นที่ใต้ 1/x² จาก 1 ถึงอนันต์ และชนิดที่ 2 พื้นที่ใต้ 1/√x จาก 0 ถึง 1")
    A = Ax(c, 40, 30, 310, 200, (0, 8), (0, 1.3), xt=[0, 1, 2, 4, 6, 8], yt=[0, 0.5, 1], title="ชนิดที่ 1: ∫₁^∞ dx/x² = 1")
    A.area(lambda t: 1 / t ** 2, 1, 8)
    A.curve(lambda t: 1 / t ** 2 if t > 0.2 else None, a=0.3)
    A.vline(1)
    A.label(7.8, 0.25, "ยาวต่อไปไม่สิ้นสุด →", "mf-k", "end")
    B = Ax(c, 390, 30, 310, 200, (0, 1.2), (0, 6), xt=[0, 0.5, 1], yt=[0, 2, 4, 6], title="ชนิดที่ 2: ∫₀¹ dx/√x = 2")
    B.area(lambda t: 1 / math.sqrt(t) if t > 0 else 99, 0.0005, 1)
    B.curve(lambda t: 1 / math.sqrt(t) if t > 0 else None, a=0.02)
    B.vline(1)
    B.label(0.06, 5.5, "↑ สูงขึ้นไม่สิ้นสุดที่ x = 0", "mf-k")
    c.text(360, 262, "ทั้งสองแบบเป็นพื้นที่ที่ “ไม่มีขอบ” ด้านหนึ่ง แต่มีค่าจำกัด", "mf-k", "middle")
    return c.svg()


@fig("ia-p-integral")
def p_integral():
    c = S(640, 300, "1/√x, 1/x และ 1/x² เทียบพื้นที่ใกล้ 0 และที่อนันต์")
    A = Ax(c, 46, 20, 560, 240, (0, 5), (0, 3), xt=[0, 1, 2, 3, 4, 5], yt=[0, 1, 2, 3])
    A.area(lambda t: 1 / t ** 2, 1, 5, cls="mf-fill")
    A.area(lambda t: 1 / math.sqrt(t) if t > 0 else 99, 0.001, 1, cls="mf-fill2")
    A.curve(lambda t: 1 / math.sqrt(t) if t > 0 else None, a=0.05, cls="mf-sig2")
    A.curve(lambda t: 1 / t if t > 0 else None, a=0.2, cls="mf-s3")
    A.curve(lambda t: 1 / t ** 2 if t > 0 else None, a=0.4, cls="mf-sig")
    A.vline(1)
    legend(c, 360, 50, [("mf-sig2", "1/√x  (p = ½): จำกัดที่ [0,1] · อนันต์ที่ [1,∞)"), ("mf-s3", "1/x  (p = 1): อนันต์ทั้งสองข้าง"), ("mf-sig", "1/x²  (p = 2): อนันต์ที่ [0,1] · จำกัดที่ [1,∞)")])
    A.label(3.2, 0.22, "พื้นที่ = 1", "mf-lab")
    A.label(0.12, 0.6, "พื้นที่ = 2", "mf-lab")
    c.text(336, 292, "x", "mf-l", "middle")
    return c.svg()


@fig("ia-trap-x2")
def trap_x2():
    c = S(640, 310, "1/x² บน [-1,1] พุ่งที่ 0 และปฏิยานุพันธ์ -1/x ที่ขาดตอน")
    A = Ax(c, 46, 20, 560, 230, (-1.2, 1.2), (-6, 8), xt=[-1, -0.5, 0, 0.5, 1], yt=[-5, 0, 5])
    A.area(lambda t: 1 / t ** 2 if t != 0 else 99, -1, -0.001)
    A.area(lambda t: 1 / t ** 2 if t != 0 else 99, 0.001, 1)
    A.curve(lambda t: 1 / t ** 2 if abs(t) > 0.05 else None, cls="mf-sig", n=800)
    A.curve(lambda t: -1 / t if abs(t) > 0.05 else None, cls="mf-sig2", n=800, jump=5)
    A.dot(-1, 1, "mf-dot2"); A.dot(1, -1, "mf-dot2")
    legend(c, 60, 296, [("mf-sig", "f(x) = 1/x² > 0 ทั้งช่วง: พื้นที่ = ∞")])
    legend(c, 360, 296, [("mf-sig2", "F(x) = −1/x ขาดตอนที่ 0")])
    A.label(-1.15, -4.2, "ใช้ F(1) − F(−1) = −2 ✗ (กระโดดข้ามรอยขาด)", "mf-lab")
    return c.svg()


@fig("ia-compare")
def compare():
    c = S(640, 280, "e^(-x²) อยู่ใต้ e^(-x) ตั้งแต่ x = 1")
    A = Ax(c, 46, 20, 560, 220, (0, 4), (0, 1.05), xt=[0, 1, 2, 3, 4], yt=[0, 0.5, 1])
    A.area(lambda t: math.exp(-t), 1, 4, cls="mf-fill2")
    A.area(lambda t: math.exp(-t * t), 1, 4, cls="mf-fill")
    A.curve(lambda t: math.exp(-t), cls="mf-sig2")
    A.curve(lambda t: math.exp(-t * t), cls="mf-sig")
    A.vline(1)
    legend(c, 360, 50, [("mf-sig2", "g = e⁻ˣ: ∫₁^∞ = e⁻¹ ≈ 0.368"), ("mf-sig", "f = e^(−x²): ∫₁^∞ ≈ 0.139")])
    c.text(336, 272, "0 ≤ f ≤ g และ ∫g ลู่เข้า ⇒ ∫f ลู่เข้า", "mf-l", "middle")
    return c.svg()


@fig("ia-horn")
def horn():
    c = S(640, 230, "แตรของกาเบรียล หมุน y = 1/x รอบแกน x")
    X0, Y0, sc = 60, 110, 90
    up = [(X0 + (t - 1) * 70, Y0 - sc / t) for t in [1 + i * 0.05 for i in range(161)]]
    dn = [(a, 2 * Y0 - b) for a, b in up]
    d = "M" + "L".join(f"{f1(a)} {f1(b)}" for a, b in up) + "L" + "L".join(f"{f1(a)} {f1(b)}" for a, b in reversed(dn)) + "Z"
    c.path(d, "mf-fill")
    c.path("M" + "L".join(f"{f1(a)} {f1(b)}" for a, b in up), "mf-sig")
    c.path("M" + "L".join(f"{f1(a)} {f1(b)}" for a, b in dn), "mf-sig")
    for t in [1, 1.5, 2, 3, 4, 6, 8]:
        x = X0 + (t - 1) * 70
        r = sc / t
        c.add(f'<ellipse class="mf-dash" cx="{f1(x)}" cy="{Y0}" rx="{f1(max(2, r * 0.22))}" ry="{f1(r)}"/>')
    c.line(30, Y0, 620, Y0, "mf-ax")
    c.text(X0, 216, "x = 1", "mf-k", "middle")
    c.text(600, 60, "ปริมาตร V = π∫₁^∞ dx/x² = π", "mf-lab", "end")
    c.text(600, 80, "พื้นที่ผิว S ≥ 2π∫₁^∞ dx/x = ∞", "mf-lab", "end")
    return c.svg()


# ===================================================================== 5.9 nonelementary
def Si(x, n=400):
    if x == 0:
        return 0.0
    h = x / n
    s = 0
    for i in range(n + 1):
        t = i * h
        v = 1.0 if t == 0 else math.sin(t) / t
        s += v * (1 if i in (0, n) else (4 if i % 2 else 2))
    return s * h / 3


def fresnel(x, n=400):
    h = x / n
    sc = ss = 0
    for i in range(n + 1):
        t = i * h
        w = 1 if i in (0, n) else (4 if i % 2 else 2)
        sc += w * math.cos(t * t)
        ss += w * math.sin(t * t)
    return sc * h / 3, ss * h / 3


@fig("ia-gallery")
def gallery():
    c = S(720, 330, "กราฟของฟังก์ชันที่หาปฏิยานุพันธ์ในรูปฟังก์ชันมูลฐานไม่ได้")
    items = [("e^(−x²)", lambda t: math.exp(-t * t), (-3, 3), (0, 1.1)),
             ("sin x / x", lambda t: 1 if t == 0 else math.sin(t) / t, (-12, 12), (-0.35, 1.1)),
             ("sin(x²)", lambda t: math.sin(t * t), (0, 4), (-1.1, 1.1)),
             ("eˣ / x", lambda t: math.exp(t) / t if t != 0 else None, (-3, 3), (-6, 8)),
             ("1 / ln x", lambda t: 1 / math.log(t) if t > 0 and t != 1 else None, (0, 5), (-6, 6)),
             ("√(1 + x³)", lambda t: math.sqrt(1 + t ** 3) if 1 + t ** 3 >= 0 else None, (-1, 2), (0, 3.2))]
    for k, (name, fn, xr, yr) in enumerate(items):
        col, row = k % 3, k // 3
        A = Ax(c, 20 + col * 237, 26 + row * 155, 215, 118, xr, yr, title=name, xlab="", ylab="")
        A.area(fn, xr[0] + 1e-6, xr[1], cls="mf-fill", n=300) if k in (0, 1, 2) else None
        A.curve(fn, cls="mf-sig", n=800, jump=(yr[1] - yr[0]) * 0.8)
    return c.svg()


@fig("ia-erf")
def erf_fig():
    c = S(720, 270, "พื้นที่ใต้ e^(-t²) จาก 0 ถึง x และกราฟ erf(x)")
    A = Ax(c, 40, 30, 310, 200, (-3, 3), (0, 1.15), xt=[-2, -1, 0, 1, 2], yt=[0, 0.5, 1], title="y = e^(−t²) · แรเงา 0 ถึง x = 1", xlab="t")
    A.area(lambda t: math.exp(-t * t), 0, 1)
    A.curve(lambda t: math.exp(-t * t))
    A.vline(1)
    B = Ax(c, 400, 30, 300, 200, (-3, 3), (-1.15, 1.15), xt=[-2, -1, 0, 1, 2], yt=[-1, 0, 1], title="erf(x) = (2/√π)·พื้นที่", ylab="")
    B.hline(1); B.hline(-1)
    B.curve(lambda t: math.erf(t), cls="mf-sig2")
    B.dot(1, math.erf(1))
    B.label(1, math.erf(1), "erf(1) ≈ 0.843", "mf-lab", "start", 6, 14)
    return c.svg()


@fig("ia-gauss-polar")
def gauss_polar():
    c = S(640, 280, "ระฆัง e^(-(x²+y²)) มองจากด้านบน แบ่งเป็นวงแหวน")
    cx, cy = 160, 140
    for k in range(10, 0, -1):
        r = k * 12
        v = math.exp(-(k * 0.25) ** 2)
        c.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="var(--accent)" opacity="{f1(0.08 + 0.5 * v)}" stroke="var(--rule)" stroke-width=".6"/>')
    c.add(f'<circle cx="{cx}" cy="{cy}" r="60" fill="none" stroke="var(--signal)" stroke-width="7" opacity=".55"/>')
    c.line(cx, cy, cx + 60, cy, "mf-line")
    c.text(cx + 30, cy - 6, "r", "mf-lab", "middle")
    c.text(cx, 270, "มุมมองด้านบน: วงแหวนรัศมี r กว้าง dr", "mf-k", "middle")
    A = Ax(c, 340, 30, 270, 200, (0, 3), (0, 1.05), xt=[0, 1, 2, 3], yt=[0, 0.5, 1], title="ความสูง e^(−r²) และ e^(−r²)·r", xlab="r", ylab="")
    A.area(lambda t: math.exp(-t * t) * t, 0, 3, cls="mf-fill2")
    A.curve(lambda t: math.exp(-t * t), cls="mf-sig")
    A.curve(lambda t: t * math.exp(-t * t), cls="mf-sig2")
    A.label(1.5, 0.5, "r e^(−r²): พื้นที่ = ½", "mf-lab")
    c.text(475, 270, "ปริมาตร = ∫₀^2π ∫₀^∞ e^(−r²) r dr dθ = 2π·½ = π", "mf-k", "middle")
    return c.svg()


@fig("ia-si")
def si_fig():
    c = S(640, 270, "กราฟ Si(x) พุ่งเกิน π/2 ที่ x = π แล้วแกว่งเข้าหา π/2")
    A = Ax(c, 46, 20, 560, 210, (0, 25), (0, 2.1), xt=[0, 5, 10, 15, 20, 25], yt=[0, 0.5, 1, 1.5, 2])
    A.hline(math.pi / 2)
    pts = [(x, Si(x)) for x in [i * 0.1 for i in range(251)]]
    A.poly(pts, "mf-sig")
    A.dot(math.pi, Si(math.pi))
    A.label(math.pi, Si(math.pi), "Si(π) ≈ 1.852", "mf-lab", "start", 6, -6)
    A.label(24.5, math.pi / 2, "π/2 ≈ 1.571", "mf-k", "end", 0, -6)
    c.text(336, 262, "x", "mf-l", "middle")
    return c.svg()


@fig("ia-normal")
def normal():
    c = S(640, 270, "การแจกแจงปกติ พื้นที่ภายใน ±1σ ±2σ ±3σ")
    A = Ax(c, 46, 20, 560, 200, (-4, 4), (0, 0.45), xt=[-3, -2, -1, 0, 1, 2, 3], yt=[0, 0.2, 0.4], xlab="z = (x − μ)/σ", ylab="")
    pdf = lambda t: math.exp(-t * t / 2) / math.sqrt(2 * math.pi)
    A.area(pdf, -3, 3, cls="mf-fill2")
    A.area(pdf, -2, 2, cls="mf-fill2")
    A.area(pdf, -1, 1, cls="mf-fill")
    A.curve(pdf)
    A.label(0, 0.16, "68.3%", "mf-h", "middle")
    A.label(1.5, 0.045, "95.4%", "mf-h", "middle"); A.label(-1.5, 0.045, "95.4%", "mf-h", "middle")
    A.label(2.55, 0.015, "99.7%", "mf-k", "middle"); A.label(-2.55, 0.015, "99.7%", "mf-k", "middle")
    c.text(336, 262, "P(|X − μ| < kσ) = erf(k/√2)", "mf-l", "middle")
    return c.svg()


@fig("ia-clothoid")
def clothoid():
    c = S(640, 300, "เส้นโค้ง clothoid จากอินทิกรัลเฟรเนล")
    A = Ax(c, 46, 20, 400, 250, (0, 1.05), (0, 0.75), xt=[0, 0.25, 0.5, 0.75, 1], yt=[0, 0.25, 0.5, 0.75], xlab="C(t)", ylab="S(t)")
    pts = [fresnel(i * 0.02) for i in range(0, 176)]
    A.poly(pts, "mf-sig")
    lim = math.sqrt(math.pi / 8)
    A.dot(lim, lim, "mf-dot2")
    A.label(lim, lim, "จุดที่ม้วนเข้าหา (0.627, 0.627)", "mf-k", "end", -10, -26)
    A.poly([fresnel(i * 0.02) for i in range(0, 51)], "mf-sig2")
    c.text(470, 70, "ช่วงต้น (สีน้ำเงิน) ใช้เป็น", "mf-lab")
    c.text(470, 88, "ทางเปลี่ยนผ่านถนนและรถไฟ", "mf-lab")
    c.text(470, 116, "ความโค้งเพิ่มเป็นเส้นตรงตาม", "mf-k")
    c.text(470, 132, "ระยะทาง: κ = s / A²", "mf-k")
    return c.svg()


# ===================================================================== 5.10 numerical
F = lambda t: 1 / t


@fig("ia-num-rects")
def num_rects():
    c = S(720, 250, "ผลบวกรีมันน์ซ้าย ขวา และจุดกึ่งกลางของ 1/x บน [1,2] กับ n = 4")
    for k, (name, pick) in enumerate([("ซ้าย L₄ = 0.7595", 0), ("ขวา R₄ = 0.6345", 1), ("จุดกึ่งกลาง M₄ = 0.6912", 0.5)]):
        A = Ax(c, 40 + k * 235, 30, 205, 180, (0.9, 2.1), (0, 1.1), xt=[1, 1.5, 2], yt=[0, 0.5, 1], title=name, ylab="")
        for i in range(4):
            a = 1 + 0.25 * i
            hgt = F(a + 0.25 * pick)
            A.poly([(a, 0), (a, hgt), (a + 0.25, hgt), (a + 0.25, 0)], "mf-sig2", close=True)
            A.area(lambda t, hh=hgt: hh, a, a + 0.25, cls="mf-fill2", n=2)
        A.curve(F, a=0.95, cls="mf-sig")
    c.text(360, 240, "ln 2 = 0.6931 · เส้นส้ม = 1/x", "mf-k", "middle")
    return c.svg()


@fig("ia-num-trap")
def num_trap():
    c = S(640, 260, "กฎคางหมูกับ 1/x บน [1,2] n = 4")
    A = Ax(c, 46, 20, 560, 200, (0.9, 2.1), (0, 1.1), xt=[1, 1.25, 1.5, 1.75, 2], yt=[0, 0.5, 1])
    xs = [1 + 0.25 * i for i in range(5)]
    A.poly([(xs[0], 0)] + [(x, F(x)) for x in xs] + [(xs[-1], 0)], "mf-fill2", close=True)
    A.poly([(x, F(x)) for x in xs], "mf-sig2")
    for x in xs:
        A.c.line(A.sx(x), A.sy(0), A.sx(x), A.sy(F(x)), "mf-thin")
        A.dot(x, F(x))
    A.curve(F, a=0.95, cls="mf-sig")
    A.label(1.55, 0.85, "เส้นตรง (น้ำเงิน) อยู่เหนือกราฟจริง → T₄ = 0.6970 เกิน", "mf-lab")
    c.text(336, 252, "x", "mf-l", "middle")
    return c.svg()


@fig("ia-num-simpson")
def num_simpson():
    c = S(640, 260, "ซิมป์สันกับ 1/x บน [1,2] n = 4 พาราโบลาสองเส้น")
    A = Ax(c, 46, 20, 560, 200, (0.9, 2.1), (0.3, 1.1), xt=[1, 1.25, 1.5, 1.75, 2], yt=[0.4, 0.6, 0.8, 1])
    for x0 in (1.0, 1.5):
        xs = [x0, x0 + 0.25, x0 + 0.5]
        ys = [F(x) for x in xs]
        def par(t, xs=xs, ys=ys):
            return sum(ys[i] * math.prod((t - xs[j]) / (xs[i] - xs[j]) for j in range(3) if j != i) for i in range(3))
        A.area(par, x0, x0 + 0.5, cls="mf-fill2", n=60, base=0.3)
        A.curve(par, a=x0, b=x0 + 0.5, cls="mf-sig2")
        for x in xs:
            A.dot(x, F(x))
    A.curve(F, a=0.95, cls="mf-sig")
    A.vline(1.5)
    A.label(1.25, 0.55, "พาราโบลาที่ 1", "mf-k", "middle")
    A.label(1.75, 0.45, "พาราโบลาที่ 2", "mf-k", "middle")
    A.label(2.05, 1.02, "S₄ = 0.693254 (ผิด 1.1×10⁻⁴)", "mf-lab", "end")
    return c.svg()


@fig("ia-num-conv")
def num_conv():
    c = S(640, 300, "ความผิดเทียบกับ n บนสเกลล็อก-ล็อก")
    ex = math.log(2)
    def L(n):
        h = 1 / n
        return h * sum(F(1 + i * h) for i in range(n))
    def T(n):
        h = 1 / n
        return h * (F(1) / 2 + sum(F(1 + i * h) for i in range(1, n)) + F(2) / 2)
    def M(n):
        h = 1 / n
        return h * sum(F(1 + (i + 0.5) * h) for i in range(n))
    def Sm(n):
        h = 1 / n
        return h / 3 * (F(1) + F(2) + 4 * sum(F(1 + i * h) for i in range(1, n, 2)) + 2 * sum(F(1 + i * h) for i in range(2, n, 2)))
    A = Ax(c, 56, 20, 540, 240, (math.log10(2), math.log10(256)), (-12, 0), xt=[], yt=[-12, -9, -6, -3, 0], ylab="log₁₀|ผิด|", xlab="", fmt=lambda v: f"{v:g}")
    for n in [2, 4, 8, 16, 32, 64, 128, 256]:
        X = A.x + (math.log10(n) - A.xr[0]) / (A.xr[1] - A.xr[0]) * A.w
        c.line(X, A.y, X, A.y + A.h, "mf-g")
        c.text(X, A.y + A.h + 13, str(n), "mf-k", "middle")
    for fn, cls in [(L, "mf-s1"), (T, "mf-sig2"), (M, "mf-s3"), (Sm, "mf-sig")]:
        pts = [(math.log10(n), math.log10(abs(fn(n) - ex))) for n in [2, 4, 8, 16, 32, 64, 128, 256]]
        A.poly(pts, cls)
        for p in pts:
            A.dot(*p, r=2.6)
    legend(c, 80, 185, [("mf-s1", "ซ้าย: ชัน −1"), ("mf-sig2", "คางหมู: ชัน −2"), ("mf-s3", "จุดกึ่งกลาง: ชัน −2"), ("mf-sig", "ซิมป์สัน: ชัน −4")])
    c.text(326, 294, "จำนวนช่วง n (สเกลล็อก)", "mf-l", "middle")
    return c.svg()


# ---------------------------------------------------------------- run
def main():
    force = "--all" in sys.argv
    files = [a for a in sys.argv[1:] if not a.startswith("--")] or sorted(
        glob.glob(os.path.join(ROOT, "src/pages/**/*.html"), recursive=True))
    cache = {}
    for fpath in files:
        src = open(fpath, encoding="utf-8").read()

        def rep(m):
            key, body = m.group(1), m.group(2)
            if key not in FIGS or (body and not force):
                return m.group(0)
            if key not in cache:
                cache[key] = FIGS[key]()
            return f"<!--FIG:{key}-->" + cache[key] + "<!--/FIG-->"
        out = re.sub(r"<!--FIG:([\w-]+)-->(<svg[\s\S]*?</svg>)?<!--/FIG-->", rep, src)
        if out != src:
            open(fpath, "w", encoding="utf-8").write(out)
            print("updated", os.path.relpath(fpath, ROOT))
    left = set()
    for fpath in files:
        for k in re.findall(r"<!--FIG:(ia-[\w-]+)--><!--/FIG-->", open(fpath, encoding="utf-8").read()):
            left.add(k)
    if left:
        print("unknown ia- figure keys:", ", ".join(sorted(left)))


if __name__ == "__main__":
    main()
