# Static SVG figures for the electromagnetism pages of the integral chapter (5.13–5.22). Keys start with "em-".
# Usage: python3 scripts/em_figs.py          fills empty <!--FIG:em-...--><!--/FIG--> blocks
#        python3 scripts/em_figs.py --all    redraws every figure this script owns
# Uses the S canvas of scripts/math_figs.py, the .mf-* classes and the .emf-* classes ("EM INTEGRALS" block in site.css).
import glob, math, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from math_figs import S, f1  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIGS = {}


def fig(key):
    def deco(fn):
        FIGS[key] = fn
        return fn
    return deco


def arrow(c, x1, y1, x2, y2, kind="e", head=9):
    """line with a filled head; kind e (field), b (magnetic), r (R vector), n (normal), k (ink)"""
    L = math.hypot(x2 - x1, y2 - y1)
    if L < 1:
        return
    ux, uy = (x2 - x1) / L, (y2 - y1) / L
    bx, by = x2 - ux * head, y2 - uy * head
    cls = {"e": ("emf-e", "emf-eh"), "b": ("emf-b", "emf-bh"), "r": ("emf-r", "emf-rh"), "n": ("emf-n", "emf-nh"), "k": ("mf-line", "mf-arrowh")}[kind]
    c.line(x1, y1, bx + ux * 2, by + uy * 2, cls[0])
    hw = head * 0.45
    c.add(f'<polygon class="{cls[1]}" points="{f1(x2)},{f1(y2)} {f1(bx - uy * hw)},{f1(by + ux * hw)} {f1(bx + uy * hw)},{f1(by - ux * hw)}"/>')


def charge(c, x, y, r=9, neg=False, label=True):
    c.circle(x, y, r, "emf-qn" if neg else "emf-q")
    if label:
        c.text(x, y + 4, "−" if neg else "+", "emf-qt", "middle")


def ellipse_path(cx, cy, rx, ry, a0=0, a1=2 * math.pi, n=60):
    pts = [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy - ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    return "M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts)


def dot_out(c, x, y, cls="emf-cb"):
    c.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="7" fill="none" class="emf-b"/><circle class="{cls}" cx="{f1(x)}" cy="{f1(y)}" r="2.2"/>')


def cross_in(c, x, y):
    c.add(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="7" fill="none" class="emf-b"/>')
    c.line(x - 4.5, y - 4.5, x + 4.5, y + 4.5, "emf-b")
    c.line(x - 4.5, y + 4.5, x + 4.5, y - 4.5, "emf-b")


# ---------------------------------------------------------------- 5.13
@fig("em-slice-recipe")
def slice_recipe():
    c = S(720, 210, "สี่ขั้นของการคิดแบบชิ้นเล็ก: หั่นแท่งประจุเป็นชิ้น dq ประมาณแต่ละชิ้นเป็นจุด รวมผลจากทุกชิ้น และให้ชิ้นเล็กลงจนเป็นอินทิกรัล")
    titles = ["① หั่น (slice)", "② ประมาณ (approximate)", "③ รวม (sum)", "④ ลิมิต (integrate)"]
    for k in range(4):
        x0 = 10 + k * 178
        c.rect(x0, 26, 168, 150, "mf-bg", 8)
        c.text(x0 + 84, 18, titles[k], "mf-h", "middle")
        y = 140
        if k == 0:
            for i in range(6):
                c.rect(x0 + 18 + i * 22, y - 7, 20, 14, "emf-cf", 2)
            c.text(x0 + 84, y + 26, "แบ่งเป็น n ชิ้น ยาว Δx", "mf-l", "middle")
        elif k == 1:
            c.line(x0 + 18, y, x0 + 150, y, "emf-chg")
            charge(c, x0 + 62, y, 8)
            c.circle(x0 + 140, 60, 4, "mf-dot")
            c.text(x0 + 140, 52, "P", "mf-h", "middle")
            c.line(x0 + 62, y, x0 + 140, 60, "mf-dash")
            c.text(x0 + 84, y + 26, "ชิ้นเล็กพอ = ประจุจุด Δq", "mf-l", "middle")
        elif k == 2:
            c.line(x0 + 18, y, x0 + 150, y, "emf-chg")
            px, py = x0 + 84, 70
            c.circle(px, py, 4, "mf-dot")
            for i in range(5):
                xx = x0 + 28 + i * 28
                c.circle(xx, y, 4, "emf-q")
                dx, dy = px - xx, py - y
                L = math.hypot(dx, dy)
                arrow(c, px, py, px + 34 * dx / L, py + 34 * dy / L, "e", 7)
            c.text(x0 + 84, y + 26, "E ≈ Σ kΔqᵢ r̂ᵢ / rᵢ²", "mf-l", "middle")
        else:
            c.line(x0 + 18, y, x0 + 150, y, "emf-chg")
            arrow(c, x0 + 84, 92, x0 + 84, 48, "e", 10)
            c.text(x0 + 84, y + 26, "E = ∫ k dq r̂ / r²", "mf-l", "middle")
            c.text(x0 + 84, 112, "n → ∞ , Δx → dx", "mf-k", "middle")
    c.text(360, 202, "หั่น → ประมาณ → รวม → ลิมิต คือสูตรเดียวที่ใช้ทั้งหมวดนี้", "mf-t", "middle")
    return c.svg()


@fig("em-elements")
def elements():
    c = S(720, 230, "ชิ้นเล็กสามแบบ: ส่วนของเส้นยาว dx ให้ dq = λ dx วงแหวนกว้าง dr ให้ dA = 2πr dr เปลือกทรงกลมหนา dr ให้ dV = 4πr² dr")
    # strip
    c.rect(10, 20, 220, 190, "mf-bg", 8)
    c.text(120, 40, "เส้น: dq = λ dx", "mf-h", "middle")
    c.line(30, 130, 210, 130, "emf-chg")
    c.rect(112, 121, 18, 18, "emf-ff", 2)
    c.text(121, 160, "dx", "mf-l", "middle")
    c.text(121, 190, "ประจุ = ∫ λ(x) dx", "mf-t", "middle")
    # ring
    c.rect(250, 20, 220, 190, "mf-bg", 8)
    c.text(360, 40, "พื้นผิว: dA = 2πr dr", "mf-h", "middle")
    c.circle(360, 120, 62, "emf-cf")
    c.add(f'<circle cx="360" cy="120" r="40" class="emf-ff" style="stroke-width:9;fill:none;opacity:.9"/>')
    c.line(360, 120, 400, 120, "mf-line")
    c.text(378, 114, "r", "mf-l", "middle")
    c.text(418, 104, "dr", "mf-l")
    c.text(360, 200, "แผ่นจาน = ∫ σ(r) 2πr dr", "mf-t", "middle")
    # shell
    c.rect(490, 20, 220, 190, "mf-bg", 8)
    c.text(600, 40, "ปริมาตร: dV = 4πr² dr", "mf-h", "middle")
    c.circle(600, 120, 62, "emf-cf")
    c.add('<circle cx="600" cy="120" r="42" class="emf-ff" style="stroke-width:8;fill:none"/>')
    c.path(ellipse_path(600, 120, 42, 12, math.pi, 2 * math.pi), "mf-dash")
    c.line(600, 120, 642, 120, "mf-line")
    c.text(620, 114, "r", "mf-l", "middle")
    c.text(600, 200, "ทรงกลม = ∫ ρ(r) 4πr² dr", "mf-t", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.14
def iso(x, y, z, ox, oy, s=38):
    """simple oblique projection used by the 3D figures"""
    return (ox + s * (x - 0.5 * y * 0.0) + s * 0.0 * z + s * (-0.62) * y * 0.0 + s * (0.0), 0)


def P3(x, y, z, ox, oy, s):
    # x to the lower-left, y to the right, z up (textbook right-handed sketch)
    return ox + s * (y - 0.55 * x), oy - s * (z - 0.38 * x)


@fig("em-rvec")
def rvec():
    c = S(720, 300, "จุดกำเนิด O ตำแหน่งประจุ r′ ตำแหน่งจุดที่วัด r และเวกเตอร์ระยะทาง R = r − r′ ชี้จากประจุไปหาจุดที่วัด")
    ox, oy, s = 230, 220, 42
    # axes
    for (v, lab) in [((3.2, 0, 0), "x"), ((0, 4.9, 0), "y"), ((0, 0, 4.2), "z")]:
        X, Y = P3(*v, ox, oy, s)
        arrow(c, ox, oy, X, Y, "k", 8)
        c.text(X + (6 if lab != "x" else -12), Y + (4 if lab != "z" else -4), lab, "mf-h")
    Sx = (1, 2, -1)
    Px = (3, -1, 5)
    # draw with friendlier numbers on the sketch (positions only, labels carry the real numbers)
    sp = P3(0.6, 2.0, -0.8, ox, oy, s)
    pp = P3(0.2, 3.9, 3.6, ox, oy, s)
    c.line(ox, oy, sp[0], sp[1], "mf-dash")
    c.line(ox, oy, pp[0], pp[1], "mf-dash")
    c.text((ox + sp[0]) / 2 + 3, (oy + sp[1]) / 2 - 4, "r′", "mf-h")
    c.text((ox + pp[0]) / 2 - 14, (oy + pp[1]) / 2 - 4, "r", "mf-h")
    arrow(c, sp[0], sp[1], pp[0], pp[1], "r", 11)
    charge(c, sp[0], sp[1], 9)
    c.circle(pp[0], pp[1], 5, "mf-dot")
    c.text(pp[0] - 8, pp[1] - 12, "P", "mf-h", "end")
    c.text(pp[0] - 8, pp[1] + 6, "(จุดที่วัด)", "mf-l", "end")
    c.text(sp[0] + 12, sp[1] + 18, "q (ต้นเหตุ)", "mf-h")
    c.text((sp[0] + pp[0]) / 2 + 12, (sp[1] + pp[1]) / 2 + 10, "R = r − r′", "mf-h")
    c.text(ox - 6, oy - 6, "O", "mf-h", "end")
    # side box: numbers
    c.rect(460, 30, 250, 240, "mf-bg", 8)
    lines = ["ตัวอย่าง V1", "ประจุที่ r′ = (1, 2, −1)", "จุดที่วัด r = (3, −1, 5)", "R = (3−1, −1−2, 5−(−1))", "   = (2, −3, 6)", "|R| = √(4 + 9 + 36) = 7", "R̂ = (2, −3, 6)/7", "ชี้จาก q ไปหา P เสมอ"]
    for i, t in enumerate(lines):
        c.text(474, 58 + i * 27, t, "mf-h" if i == 0 else "mf-t")
    return c.svg()


@fig("em-coords")
def coords():
    c = S(720, 270, "ระบบพิกัดสามแบบ: พิกัดฉาก x y z พิกัดทรงกระบอก ρ φ z และพิกัดทรงกลม r θ φ พร้อมเวกเตอร์หน่วยที่จุด P")
    titles = [("พิกัดฉาก (x, y, z)", "กล่อง · แผ่น · เส้นตรง"), ("ทรงกระบอก (ρ, φ, z)", "ลวด · สายโคแอก · โซลินอยด์"), ("ทรงกลม (r, θ, φ)", "ประจุจุด · ทรงกลม · เปลือก")]
    for k in range(3):
        x0 = 8 + k * 238
        c.rect(x0, 10, 228, 250, "mf-bg", 8)
        c.text(x0 + 114, 30, titles[k][0], "mf-h", "middle")
        c.text(x0 + 114, 250, titles[k][1], "mf-k", "middle")
        ox, oy, s = x0 + 80, 190, 34
        for (v, lab) in [((2.2, 0, 0), "x"), ((0, 3.6, 0), "y"), ((0, 0, 3.8), "z")]:
            X, Y = P3(*v, ox, oy, s)
            c.line(ox, oy, X, Y, "mf-thin")
            c.text(X - 4, Y - 4, lab, "mf-k")
        if k == 0:
            p = (1.2, 2.2, 2.0)
            P = P3(*p, ox, oy, s)
            for a, b in [((1.2, 0, 0), (1.2, 2.2, 0)), ((0, 2.2, 0), (1.2, 2.2, 0)), ((1.2, 2.2, 0), p)]:
                A, B = P3(*a, ox, oy, s), P3(*b, ox, oy, s)
                c.line(A[0], A[1], B[0], B[1], "mf-dash")
            for v, lab, kind in [((0.9, 0, 0), "a_x", "r"), ((0, 0.9, 0), "a_y", "e"), ((0, 0, 0.9), "a_z", "n")]:
                Q = P3(p[0] + v[0], p[1] + v[1], p[2] + v[2], ox, oy, s)
                arrow(c, P[0], P[1], Q[0], Q[1], kind, 7)
                if lab == "a_x":  # this arrow points to the lower left: its name goes beyond the head
                    c.text(Q[0] - 2, Q[1] + 11, lab, "mf-l", "end")
                else:
                    c.text(Q[0] + 3, Q[1] - 3, lab, "mf-l")
        elif k == 1:
            ph = math.radians(50)
            rho = 2.0
            pts = [P3(rho * math.cos(t), rho * math.sin(t), 0, ox, oy, s) for t in [i * 2 * math.pi / 60 for i in range(61)]]
            c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts), "mf-dash")
            p = (rho * math.cos(ph), rho * math.sin(ph), 1.8)
            P = P3(*p, ox, oy, s)
            F = P3(p[0], p[1], 0, ox, oy, s)
            c.line(ox, oy, F[0], F[1], "mf-line")
            c.line(F[0], F[1], P[0], P[1], "mf-dash")
            c.text(ox + 3, oy + 17, "ρ", "mf-h")
            er = (math.cos(ph), math.sin(ph), 0)
            ef = (-math.sin(ph), math.cos(ph), 0)
            for v, lab, kind in [(er, "a_ρ", "r"), (ef, "a_φ", "e"), ((0, 0, 1), "a_z", "n")]:
                Q = P3(p[0] + 0.9 * v[0], p[1] + 0.9 * v[1], p[2] + 0.9 * v[2], ox, oy, s)
                arrow(c, P[0], P[1], Q[0], Q[1], kind, 7)
                c.text(Q[0] + 3, Q[1] - 3, lab, "mf-l")
        else:
            th, ph, r = math.radians(50), math.radians(45), 3.0
            p = (r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))
            P = P3(*p, ox, oy, s)
            c.line(ox, oy, P[0], P[1], "mf-line")
            F = P3(p[0], p[1], 0, ox, oy, s)
            c.line(F[0], F[1], P[0], P[1], "mf-dash")
            c.line(ox, oy, F[0], F[1], "mf-dash")
            c.text((ox + P[0]) / 2 - 12, (oy + P[1]) / 2, "r", "mf-h")
            c.text(ox + 6, oy - 52, "θ", "mf-h")
            er = (math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))
            et = (math.cos(th) * math.cos(ph), math.cos(th) * math.sin(ph), -math.sin(th))
            ef = (-math.sin(ph), math.cos(ph), 0)
            for v, lab, kind in [(er, "a_r", "r"), (et, "a_θ", "e"), (ef, "a_φ", "n")]:
                Q = P3(p[0] + 0.9 * v[0], p[1] + 0.9 * v[1], p[2] + 0.9 * v[2], ox, oy, s)
                arrow(c, P[0], P[1], Q[0], Q[1], kind, 7)
                c.text(Q[0] + 3, Q[1] - 3, lab, "mf-l")
        c.circle(P[0], P[1], 4, "mf-dot")
    return c.svg()


@fig("em-dv")
def dv():
    c = S(720, 250, "ชิ้นปริมาตรในพิกัดทรงกระบอกมีด้าน dρ, ρ dφ และ dz ส่วนในพิกัดทรงกลมมีด้าน dr, r dθ และ r sin θ dφ")
    for k in range(2):
        x0 = 10 + k * 360
        c.rect(x0, 10, 340, 230, "mf-bg", 8)
        cx, cy = x0 + 120, 175
        if k == 0:
            c.text(x0 + 170, 32, "ทรงกระบอก: dV = ρ dρ dφ dz", "mf-h", "middle")
            r1, r2, a1, a2, h = 90, 130, math.radians(20), math.radians(50), 60
            def pt(r, a, z):
                return cx + r * math.cos(a), cy - 0.45 * r * math.sin(a) - z
            for z in (0, h):
                for r in (r1, r2):
                    pts = [pt(r, a1 + (a2 - a1) * i / 20, z) for i in range(21)]
                    c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts), "emf-cf" if False else "mf-sig")
                for a in (a1, a2):
                    A, B = pt(r1, a, z), pt(r2, a, z)
                    c.line(A[0], A[1], B[0], B[1], "mf-sig")
            for r in (r1, r2):
                for a in (a1, a2):
                    A, B = pt(r, a, 0), pt(r, a, h)
                    c.line(A[0], A[1], B[0], B[1], "mf-sig")
            c.line(cx, cy, *pt(r1, a1, 0), "mf-dash")
            c.line(cx, cy, *pt(r1, a2, 0), "mf-dash")
            A = pt((r1 + r2) / 2, a1, 0)
            c.text(A[0], A[1] + 16, "dρ", "mf-h", "middle")
            A = pt(r2, (a1 + a2) / 2, 0)
            c.text(A[0] + 6, A[1] - h - 6, "ρ dφ", "mf-h")
            A = pt(r2, a1, h / 2)
            c.text(A[0] + 6, A[1], "dz", "mf-h")
            c.text(cx - 6, cy + 16, "แกน z", "mf-k", "middle")
            c.text(x0 + 170, 228, "ด้านโค้งยาว ρ dφ (ความยาวส่วนโค้ง = รัศมี × มุม)", "mf-l", "middle")
        else:
            c.text(x0 + 170, 32, "ทรงกลม: dV = r² sin θ dr dθ dφ", "mf-h", "middle")
            R = 120
            ox, oy = x0 + 90, 200
            c.path(f"M{f1(ox)} {f1(oy - R)} A{R} {R} 0 0 1 {f1(ox + R)} {f1(oy)}", "mf-dash")
            th1, th2 = math.radians(35), math.radians(55)
            def sp(r, t):
                return ox + r * math.sin(t), oy - r * math.cos(t)
            r1, r2 = 95, 125
            for r in (r1, r2):
                pts = [sp(r, th1 + (th2 - th1) * i / 20) for i in range(21)]
                c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts), "mf-sig")
            for t in (th1, th2):
                c.line(*sp(r1, t), *sp(r2, t), "mf-sig")
                c.line(ox, oy, *sp(r1, t), "mf-dash")
            A = sp((r1 + r2) / 2, th1)
            c.text(A[0] - 18, A[1] - 2, "dr", "mf-h")
            A = sp(r2, (th1 + th2) / 2)
            c.text(A[0] + 8, A[1], "r dθ", "mf-h")
            c.text(x0 + 270, 90, "ด้านที่สาม", "mf-t", "middle")
            c.text(x0 + 270, 110, "r sin θ dφ", "mf-h", "middle")
            c.text(x0 + 270, 132, "(วงกลมละติจูด", "mf-l", "middle")
            c.text(x0 + 270, 150, "รัศมี r sin θ)", "mf-l", "middle")
            c.text(ox + 12, oy - R + 34, "θ", "mf-h")
            c.text(x0 + 170, 228, "ใกล้ขั้ว (θ → 0) วงละติจูดเล็กลง ชิ้นจึงแคบลงตาม sin θ", "mf-l", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.15
@fig("em-ring-sym")
def ring_sym():
    c = S(720, 260, "วงแหวนประจุ ชิ้น dq สองชิ้นที่อยู่ตรงข้ามกันให้ dE ที่จุด P บนแกน ส่วนที่ตั้งฉากกับแกนหักล้างกัน เหลือเพียงส่วนตามแกน")
    c.rect(10, 10, 700, 240, "mf-bg", 8)
    cx, cy, a = 180, 130, 80
    c.path(ellipse_path(cx, cy, 26, a), "emf-chg")
    c.line(60, cy, 680, cy, "mf-dash")
    Px = 480
    top, bot = (cx, cy - a), (cx, cy + a)
    charge(c, *top, 8)
    charge(c, *bot, 8)
    c.text(top[0] - 14, top[1] - 12, "dq₁", "mf-h")
    c.text(bot[0] + 14, bot[1] + 12, "dq₂", "mf-h")
    c.line(*top, Px, cy, "emf-r")
    c.line(*bot, Px, cy, "emf-r")
    c.circle(Px, cy, 5, "mf-dot")
    c.text(Px - 4, cy + 22, "P", "mf-h")
    # dE vectors along R from each charge, length 120
    for (sx, sy), sgn in [(top, 1), (bot, -1)]:
        dx, dy = Px - sx, cy - sy
        L = math.hypot(dx, dy)
        ex, ey = Px + 130 * dx / L, cy + 130 * dy / L
        arrow(c, Px, cy, ex, ey, "e", 10)
        c.line(ex, ey, ex, cy, "mf-dash")
        c.text(ex + 6, ey + (4 if sgn > 0 else 10), "dE₁" if sgn > 0 else "dE₂", "mf-h")
    arrow(c, Px, cy, Px + 2 * 130 * (Px - cx) / math.hypot(Px - cx, a) * 0.98, cy, "n", 11)
    c.text(640, cy + 22, "รวม = 2 dEₓ", "mf-h", "middle")
    c.text(70, 240, "วงแหวนรัศมี a", "mf-l")
    c.text(320, cy - 38, "r = √(x² + a²)", "mf-l", "middle")
    c.text(560, 40, "ส่วนตั้งฉาก (แนวตั้ง) หักล้างกันเป็นคู่", "mf-t", "middle")
    c.text(560, 228, "dEₓ = dE · cos α = dE · x / r", "mf-t", "middle")
    return c.svg()


@fig("em-rod-angle")
def rod_angle():
    c = S(720, 250, "เส้นประจุตรงกับจุด P ที่ระยะตั้งฉาก y ชิ้น dx ที่ตำแหน่ง x ทำมุม θ กับเส้นตั้งฉาก ใช้แทนค่า x = y tan θ")
    c.rect(10, 10, 700, 230, "mf-bg", 8)
    y0 = 200
    c.line(60, y0, 660, y0, "emf-chg")
    Px, Py = 330, 60
    c.line(Px, Py, Px, y0, "mf-dash")
    c.text(Px + 6, (Py + y0) / 2, "y", "mf-h")
    xs = 500
    c.rect(xs - 9, y0 - 9, 18, 18, "emf-ff", 2)
    c.text(xs, y0 + 26, "dx ที่ตำแหน่ง x", "mf-l", "middle")
    c.line(xs, y0, Px, Py, "emf-r")
    c.text((xs + Px) / 2 + 14, (y0 + Py) / 2 - 2, "r = √(x² + y²) = y sec θ", "mf-l")
    c.path(f"M{Px} {Py + 40} A40 40 0 0 0 {f1(Px + 40 * math.sin(math.atan((xs - Px) / (y0 - Py))))} {f1(Py + 40 * math.cos(math.atan((xs - Px) / (y0 - Py))))}", "emf-n")
    c.text(Px + 14, Py + 58, "θ", "mf-h")
    c.circle(Px, Py, 5, "mf-dot")
    c.text(Px - 18, Py - 8, "P", "mf-h")
    dx, dy = Px - xs, Py - y0
    L = math.hypot(dx, dy)
    arrow(c, Px, Py, Px + 60 * dx / L, Py + 60 * dy / L, "e", 10)
    c.text(Px + 60 * dx / L - 26, Py + 60 * dy / L + 4, "dE", "mf-h")
    c.text(90, 40, "x = y tan θ", "mf-h")
    c.text(90, 62, "dx = y sec²θ dθ", "mf-h")
    c.text(90, 84, "dx / r² = dθ / y", "mf-h")
    c.text(90, 112, "ตัวแปรใหม่ θ ทำให้", "mf-t")
    c.text(90, 130, "อินทิกรัลเหลือแค่ cos, sin", "mf-t")
    return c.svg()


# ---------------------------------------------------------------- 5.16
@fig("em-gauss-shapes")
def gauss_shapes():
    c = S(720, 250, "ผิวเกาส์เซียนสามแบบ: ทรงกลมรอบประจุจุด ทรงกระบอกรอบเส้นประจุ และกล่องแบนตัดผ่านแผ่นประจุ")
    titles = [("ทรงกลม", "E·4πr² = q/ε₀"), ("ทรงกระบอก", "E·2πrL = λL/ε₀"), ("กล่องแบน (pillbox)", "2EA = σA/ε₀")]
    for k in range(3):
        x0 = 8 + k * 238
        c.rect(x0, 10, 228, 230, "mf-bg", 8)
        c.text(x0 + 114, 30, titles[k][0], "mf-h", "middle")
        c.text(x0 + 114, 228, titles[k][1], "mf-h", "middle")
        cx, cy = x0 + 114, 125
        if k == 0:
            c.circle(cx, cy, 66, "emf-sf")
            c.path(ellipse_path(cx, cy, 66, 18, math.pi, 2 * math.pi), "mf-dash")
            charge(c, cx, cy, 9)
            for i in range(8):
                a = i * math.pi / 4
                arrow(c, cx + 66 * math.cos(a), cy - 66 * math.sin(a), cx + 92 * math.cos(a), cy - 92 * math.sin(a), "e", 7)
        elif k == 1:
            cy += 8
            c.rect(cx - 50, cy - 62, 100, 124, "emf-sf")
            c.path(ellipse_path(cx, cy - 62, 50, 12), "emf-n")
            c.path(ellipse_path(cx, cy + 62, 50, 12, math.pi, 2 * math.pi), "emf-n")
            c.line(cx, cy - 80, cx, cy + 80, "emf-chg")
            for yy in (cy - 40, cy, cy + 40):
                arrow(c, cx + 50, yy, cx + 84, yy, "e", 7)
                arrow(c, cx - 50, yy, cx - 84, yy, "e", 7)
            arrow(c, cx + 22, cy - 62, cx + 22, cy - 84, "n", 7)
            c.text(cx + 30, cy - 76, "n̂ ⟂ E", "mf-k")
        else:
            c.add(f'<polygon class="emf-cf" points="{cx - 100},{cy + 18} {cx + 60},{cy + 18} {cx + 100},{cy - 18} {cx - 60},{cy - 18}"/>')
            c.rect(cx - 28, cy - 50, 56, 100, "emf-sf")
            arrow(c, cx, cy - 50, cx, cy - 84, "e", 8)
            arrow(c, cx, cy + 50, cx, cy + 84, "e", 8)
            c.text(cx + 34, cy - 56, "A", "mf-h")
            c.text(cx - 96, cy + 36, "แผ่นประจุ σ", "mf-k")
    return c.svg()


# ---------------------------------------------------------------- 5.17
@fig("em-coax")
def coax():
    c = S(720, 260, "หน้าตัดสายโคแอกเชียล ตัวนำในรัศมี a ตัวนำนอกรัศมี b สนามไฟฟ้าชี้ตามแนวรัศมี และเปลือกทรงกระบอกบาง dr ที่ใช้อินทิเกรตพลังงาน")
    c.rect(10, 10, 700, 240, "mf-bg", 8)
    cx, cy = 170, 130
    c.circle(cx, cy, 100, "emf-core")
    c.circle(cx, cy, 88, "emf-sf")
    c.add(f'<circle cx="{cx}" cy="{cy}" r="56" fill="none" class="emf-ff" style="stroke-width:7"/>')
    c.circle(cx, cy, 26, "emf-cf")
    for i in range(12):
        a = i * math.pi / 6
        arrow(c, cx + 30 * math.cos(a), cy - 30 * math.sin(a), cx + 84 * math.cos(a), cy - 84 * math.sin(a), "e", 7)
    c.text(cx, cy + 4, "+λ", "mf-h", "middle")
    c.line(cx, cy, cx + 26, cy - 1, "mf-line")
    c.text(cx + 300 - 300, cy + 118, "", "mf-k")
    c.text(320, 50, "E(r) = λ / (2πεr) ตามแนวรัศมี  (a < r < b)", "mf-t")
    c.text(320, 80, "V = ∫ₐᵇ E dr = (λ / 2πε) ln(b/a)", "mf-t")
    c.text(320, 110, "C′ = λ / V = 2πε / ln(b/a)  (F/m)", "mf-h")
    c.text(320, 150, "เปลือกบาง: dV = 2πr dr · L (แถบสีเหลือง)", "mf-t")
    c.text(320, 180, "W = ∫ ½εE² dV = (λ²L / 4πε) ln(b/a) = Q²/(2C)", "mf-t")
    c.text(320, 214, "สนามแรงสุดที่ผิวตัวนำใน: E_max = V / (a ln(b/a))", "mf-h")
    c.text(cx, 245, "a = รัศมีตัวนำใน · b = รัศมีด้านในของชีลด์", "mf-k", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.18
@fig("em-biot")
def biot():
    c = S(720, 260, "กฎของบิโอต์–ซาวาร์ต ชิ้นกระแส I dl บนลวดตรง เวกเตอร์ R ไปยังจุด P และ dB ชี้เข้าหรือออกจากระนาบตามกฎมือขวา dl × R")
    c.rect(10, 10, 700, 240, "mf-bg", 8)
    y0 = 200
    c.line(60, y0, 660, y0, "emf-cur")
    arrow(c, 600, y0, 650, y0, "k", 9)
    c.text(640, y0 - 10, "I", "mf-h")
    Px, Py = 230, 60
    c.line(Px, Py, Px, y0, "mf-dash")
    c.text(Px + 6, 140, "a", "mf-h")
    xs = 400
    arrow(c, xs - 18, y0, xs + 22, y0, "r", 8)
    c.text(xs, y0 + 24, "I dl", "mf-h", "middle")
    c.line(xs, y0, Px, Py, "emf-r")
    c.text((xs + Px) / 2 + 8, 126, "R", "mf-h")
    dot_out(c, Px, Py)
    c.text(Px - 14, Py - 14, "dB ออกจากจอ ⊙", "mf-h", "end")
    th = math.atan2(y0 - Py, xs - Px)
    c.path(f"M{xs - 40} {y0} A40 40 0 0 1 {f1(xs - 40 * math.cos(th))} {f1(y0 - 40 * math.sin(th))}", "emf-n")
    c.text(xs - 56, y0 - 12, "φ", "mf-h")
    c.text(440, 50, "dB = (μ₀/4π) I dl × R̂ / R²", "mf-h")
    c.text(440, 74, "|dl × R̂| = dl sin φ", "mf-t")
    c.text(440, 98, "ทุกชิ้นบนลวดให้ dB ทิศเดียวกัน (⊙)", "mf-t")
    c.text(440, 120, "จึงบวกขนาดกันได้ตรง ๆ", "mf-t")
    return c.svg()


@fig("em-loop-axis")
def loop_axis():
    c = S(720, 240, "ขดลวดวงกลมมีกระแส ชิ้น I dl ที่ด้านบนให้ dB ตั้งฉากกับ R เมื่อรวมทุกชิ้นส่วนที่ตั้งฉากกับแกนหักล้างกัน เหลือส่วนตามแกน")
    c.rect(10, 10, 700, 220, "mf-bg", 8)
    cx, cy, a = 170, 120, 80
    c.path(ellipse_path(cx, cy, 26, a), "emf-cur")
    c.line(60, cy, 680, cy, "mf-dash")
    top = (cx, cy - a)
    c.text(top[0] - 20, top[1] - 8, "I dl ⊙", "mf-h")
    Px = 470
    c.line(*top, Px, cy, "emf-r")
    c.circle(Px, cy, 5, "mf-dot")
    c.text(Px - 4, cy + 22, "P", "mf-h")
    dx, dy = Px - top[0], cy - top[1]
    L = math.hypot(dx, dy)
    # dB perpendicular to R in the plane (rotate R by -90°)
    bx, by = dy / L, -dx / L
    arrow(c, Px, cy, Px + 85 * bx, cy + 85 * by, "b", 10)
    c.text(Px + 85 * bx + 8, cy + 85 * by + 4, "dB ⟂ R", "mf-h")
    c.line(Px + 85 * bx, cy + 85 * by, Px + 85 * bx, cy, "mf-dash")
    arrow(c, Px, cy, Px + 85 * bx, cy, "n", 9)
    c.text(Px + 70, cy + 22, "dB cos α (ตามแกน)", "mf-l")
    c.text(400, 214, "B = ∮ (μ₀I/4π) dl/(x²+a²) · a/√(x²+a²) = μ₀Ia² / [2(x²+a²)^(3/2)]", "mf-t", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.19
@fig("em-ampere-paths")
def ampere_paths():
    c = S(720, 250, "เส้นทางแอมแปร์: วงกลมรอบลวดตรงยาว และวงกลมภายในทอรอยด์ ซึ่ง B ขนานกับเส้นทางและมีขนาดเท่ากันทุกจุด")
    c.rect(10, 10, 340, 230, "mf-bg", 8)
    c.text(180, 32, "ลวดตรงยาว: B·2πr = μ₀I", "mf-h", "middle")
    cx, cy = 180, 135
    dot_out(c, cx, cy, "emf-c5")
    c.text(cx + 12, cy + 4, "I ⊙", "mf-k")
    c.add(f'<circle cx="{cx}" cy="{cy}" r="70" class="emf-n" style="stroke-dasharray:6 4"/>')
    for i in range(8):
        a = i * math.pi / 4
        x, y = cx + 70 * math.cos(a), cy - 70 * math.sin(a)
        arrow(c, x, y, x - 26 * math.sin(a), y - 26 * math.cos(a), "b", 7)
    c.text(cx + 52, cy + 66, "r", "mf-h")
    c.rect(370, 10, 340, 230, "mf-bg", 8)
    c.text(540, 32, "ทอรอยด์: B·2πr = μ₀NI", "mf-h", "middle")
    cx, cy = 540, 135
    c.circle(cx, cy, 86, "emf-core")
    c.circle(cx, cy, 46, "mf-bg")
    c.add(f'<circle cx="{cx}" cy="{cy}" r="66" class="emf-n" style="stroke-dasharray:6 4"/>')
    for i in range(16):
        a = i * math.pi / 8
        c.line(cx + 42 * math.cos(a), cy - 42 * math.sin(a), cx + 90 * math.cos(a), cy - 90 * math.sin(a), "emf-cur")
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 8
        x, y = cx + 66 * math.cos(a), cy - 66 * math.sin(a)
        arrow(c, x, y, x - 24 * math.sin(a), y - 24 * math.cos(a), "b", 7)
    c.text(cx, cy + 4, "a < r < b", "mf-k", "middle")
    return c.svg()


@fig("em-rect-flux")
def rect_flux():
    c = S(720, 230, "ฟลักซ์ผ่านขดสี่เหลี่ยมข้างลวดยาว B ลดลงตาม 1/r จึงแบ่งขดเป็นแถบบาง กว้าง dr ยาว b แล้วอินทิเกรต")
    c.rect(10, 10, 700, 210, "mf-bg", 8)
    xw = 80
    c.line(xw, 25, xw, 205, "emf-cur")
    arrow(c, xw, 160, xw, 60, "k", 9)
    c.text(xw - 16, 50, "I", "mf-h")
    x1, x2 = 220, 440
    c.rect(x1, 45, x2 - x1, 140, "emf-ff")
    c.rect(318, 45, 14, 140, "emf-sf")
    c.text(325, 202, "dr", "mf-h", "middle")
    for k in range(5):
        xx = 150 + k * 90
        for yy in (70, 160):
            cross_in(c, xx, yy) if xx < 600 else None
    c.line(xw, 120, x1, 120, "mf-dash")
    c.text((xw + x1) / 2, 114, "c", "mf-h", "middle")
    c.text((x1 + x2) / 2, 40, "a", "mf-h", "middle")
    c.text(x2 + 10, 120, "b", "mf-h")
    c.text(540, 70, "B(r) = μ₀I / 2πr", "mf-h")
    c.text(540, 100, "dΦ = B(r) · b dr", "mf-t")
    c.text(540, 130, "Φ = (μ₀Ib/2π) ln((c+a)/c)", "mf-h")
    return c.svg()


# ---------------------------------------------------------------- 5.20
@fig("em-faraday-cases")
def faraday_cases():
    c = S(720, 240, "ฟลักซ์เปลี่ยนได้สามทาง: B เปลี่ยนตามเวลา พื้นที่เปลี่ยน (ราวเลื่อน) และมุมเปลี่ยน (ขดหมุน)")
    t = [("① B เปลี่ยน: dB/dt", "หม้อแปลง"), ("② พื้นที่เปลี่ยน: ราวเลื่อน", "ℰ = Bℓv"), ("③ มุมเปลี่ยน: ขดหมุน", "เครื่องกำเนิด")]
    for k in range(3):
        x0 = 8 + k * 238
        c.rect(x0, 10, 228, 220, "mf-bg", 8)
        c.text(x0 + 114, 30, t[k][0], "mf-h", "middle")
        c.text(x0 + 114, 218, t[k][1], "mf-k", "middle")
        cx, cy = x0 + 114, 122
        if k == 0:
            c.rect(cx - 60, cy - 50, 120, 100, "emf-ff")
            for i in range(3):
                for j in range(3):
                    dot_out(c, cx - 36 + 36 * i, cy - 30 + 30 * j)
            c.text(cx, cy + 74, "B(t) ⊙ แรงขึ้นเรื่อย ๆ", "mf-l", "middle")
        elif k == 1:
            c.line(cx - 90, cy - 50, cx + 60, cy - 50, "mf-line")
            c.line(cx - 90, cy + 50, cx + 60, cy + 50, "mf-line")
            c.line(cx - 90, cy - 50, cx - 90, cy + 50, "mf-line")
            c.line(cx + 20, cy - 56, cx + 20, cy + 56, "emf-cur")
            arrow(c, cx + 26, cy, cx + 76, cy, "n", 8)
            c.text(cx + 52, cy - 8, "v", "mf-h", "middle")
            for i in range(2):
                for j in range(2):
                    cross_in(c, cx - 60 + 44 * i, cy - 24 + 48 * j)
            c.text(cx + 32, cy + 74, "ℓ = ความยาวราว", "mf-l", "middle")
        else:
            c.path(ellipse_path(cx, cy, 30, 60), "emf-cur")
            for yy in (cy - 50, cy, cy + 50):
                arrow(c, cx - 95, yy, cx + 95, yy, "b", 8)
            arrow(c, cx, cy, cx + 50, cy - 30, "n", 8)
            c.text(cx + 56, cy - 34, "n̂", "mf-h")
            c.text(cx, cy + 82, "Φ = BA cos ωt", "mf-l", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.21
@fig("em-xfmr-core")
def xfmr_core():
    c = S(720, 260, "หม้อแปลงแกนเหล็กแบบหน้าต่าง ขดปฐมภูมิ N₁ รอบและทุติยภูมิ N₂ รอบ ฟลักซ์ Φ วิ่งวนในแกนผ่านทั้งสองขด")
    c.rect(10, 10, 700, 240, "mf-bg", 8)
    x0, y0, W, H, t = 160, 40, 300, 180, 40
    c.rect(x0, y0, W, H, "emf-core")
    c.rect(x0 + t, y0 + t, W - 2 * t, H - 2 * t, "mf-bg")
    # flux path
    c.add(f'<rect x="{x0 + t / 2}" y="{y0 + t / 2}" width="{W - t}" height="{H - t}" rx="6" class="emf-b" style="stroke-dasharray:7 5;fill:none"/>')
    arrow(c, x0 + 120, y0 + t / 2, x0 + 170, y0 + t / 2, "b", 9)
    c.text(x0 + 145, y0 + t / 2 - 8 + 0, "", "mf-h")
    c.text(x0 + 150, y0 - 6, "Φ(t) ในแกน", "mf-h", "middle")
    for i in range(7):
        yy = y0 + 52 + i * 12
        c.line(x0 - 10, yy, x0 + t + 10, yy, "emf-cur")
        c.line(x0 + W - t - 10, yy, x0 + W + 10, yy, "emf-cur")
    c.text(x0 - 20, y0 + 96, "N₁", "mf-h", "end")
    c.text(x0 + W + 20, y0 + 96, "N₂", "mf-h")
    c.text(x0 - 20, y0 + 120, "v₁ = N₁ dΦ/dt", "mf-l", "end")
    c.text(x0 + W + 20, y0 + 120, "v₂ = N₂ dΦ/dt", "mf-l")
    c.text(x0 + W / 2, y0 + H / 2 - 6, "ความยาวเส้นทางเฉลี่ย ℓ_c", "mf-k", "middle")
    c.text(x0 + W / 2, y0 + H / 2 + 12, "พื้นที่หน้าตัด A", "mf-k", "middle")
    c.text(360, 246, "Φ(t) = (1/N₁) ∫ v₁ dt  ·  B = Φ/A  ·  H ℓ_c = N₁ i_m", "mf-t", "middle")
    return c.svg()


@fig("em-inrush")
def inrush():
    c = S(720, 260, "เปรียบเทียบการสับสวิตช์ ถ้าสับตอนแรงดันสูงสุด ฟลักซ์สมมาตรรอบศูนย์ ถ้าสับตอนแรงดันผ่านศูนย์ ฟลักซ์เลื่อนขึ้นไปถึงสองเท่า แกนอิ่มตัว เกิดกระแสพุ่งเข้า")
    for k in range(2):
        x0 = 10 + k * 355
        c.rect(x0, 10, 345, 240, "mf-bg", 8)
        c.text(x0 + 172, 30, "สับที่ยอดแรงดัน (α = 90°)" if k == 0 else "สับที่แรงดันผ่านศูนย์ (α = 0°)", "mf-h", "middle")
        ox, oy, w, h = x0 + 20, 140, 310, 46
        c.line(ox, oy, ox + w, oy, "mf-ax")
        c.line(ox, oy - 2 * h - 8, ox + w, oy - 2 * h - 8, "emf-b")
        c.text(ox + w - 2, oy - 2 * h - 12, "2Φm", "mf-k", "end")
        c.line(ox, oy - h * 1.35, ox + w, oy - h * 1.35, "mf-dash")
        c.text(ox + w / 2, oy - h * 1.35 - 4, "Φ อิ่มตัว", "mf-k", "middle")
        a = math.pi / 2 if k == 0 else 0.0
        pv, pf = [], []
        for i in range(201):
            th = 4 * math.pi * i / 200
            pv.append((ox + w * i / 200, oy - 0.6 * h * math.sin(th + a)))
            pf.append((ox + w * i / 200, oy - h * (math.cos(a) - math.cos(th + a))))
        c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pv), "mf-dash")
        c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pf), "mf-sig")
        c.text(x0 + 172, 232, "Φ สมมาตร ±Φm ไม่อิ่มตัว" if k == 0 else "Φ แกว่ง 0 ถึง 2Φm → แกนอิ่มตัว", "mf-t", "middle")
        c.text(x0 + 172, 212, "ประ: v(t)  ทึบ: Φ(t) = (1/N)∫v dt", "mf-k", "middle")
    return c.svg()


# ---------------------------------------------------------------- 5.22
@fig("em-machine")
def machine():
    c = S(720, 270, "หน้าตัดเครื่องจักรกลไฟฟ้าสองขั้ว โรเตอร์อยู่ในสเตเตอร์ ช่องอากาศรัศมี r ขดลวดหนึ่งขดมีด้านขดห่างกันช่วงขด β และกราฟ B ในช่องอากาศที่คลี่ออก")
    c.rect(10, 10, 300, 250, "mf-bg", 8)
    cx, cy = 160, 135
    c.circle(cx, cy, 110, "emf-core")
    c.circle(cx, cy, 78, "mf-bg")
    c.circle(cx, cy, 72, "emf-core")
    c.text(cx, cy - 26, "N", "mf-h", "middle")
    c.text(cx, cy + 34, "S", "mf-h", "middle")
    for i in range(5):
        x = cx - 50 + 25 * i
        arrow(c, x, cy + 66, x, cy - 66, "b", 7)
    for ang, sym in [(90 + 75, "dot"), (90 - 75 + 180, "x")]:
        pass
    a1, a2 = math.radians(180 - 15), math.radians(-15)
    x1, y1 = cx + 94 * math.cos(a1), cy - 94 * math.sin(a1)
    x2, y2 = cx + 94 * math.cos(a2), cy - 94 * math.sin(a2)
    dot_out(c, x1, y1, "emf-c5")
    cross_in(c, x2, y2)
    c.line(x1, y1, x2, y2, "mf-dash")
    c.text(cx, 254, "ด้านขดสองด้านห่างกัน β", "mf-k", "middle")
    c.text(cx + 60, cy - 84, "ช่องอากาศ", "mf-k")
    # unrolled B(θ)
    c.rect(320, 10, 390, 250, "mf-bg", 8)
    ox, oy, w, h = 345, 150, 340, 72
    c.line(ox, oy, ox + w, oy, "mf-ax")
    pts = [(ox + w * i / 200, oy - h * math.cos(2 * math.pi * i / 200 - math.pi)) for i in range(201)]
    lo, hi = 0.25, 0.75
    fill = [(ox + w * lo, oy)] + [p for p in pts if ox + w * lo <= p[0] <= ox + w * hi] + [(ox + w * hi, oy)]
    c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in fill) + "Z", "mf-fill")
    c.path("M" + " L".join(f"{f1(x)} {f1(y)}" for x, y in pts), "mf-sig")
    for xx, lab in [(ox, "−180°"), (ox + w / 2, "0°"), (ox + w, "180°")]:
        c.text(xx, oy + h + 22, lab, "mf-k", "middle")
    c.line(ox + w * lo, oy - h - 6, ox + w * lo, oy + h, "mf-dash")
    c.line(ox + w * hi, oy - h - 6, ox + w * hi, oy + h, "mf-dash")
    c.text(ox + w / 2, oy - h - 12, "ช่วงขด β", "mf-h", "middle")
    c.text(ox + w / 2, 236, "", "mf-k", "middle")
    c.text(ox + w / 2, 30, "B(θ) = B_m cos θ  ·  Φ = ∫ B ℓ r dθ = 2B_mℓr sin(β/2)", "mf-t", "middle")
    c.text(ox + w / 2, oy + h - 22, "พื้นที่แรเงา ∝ ฟลักซ์ที่ขดคล้อง", "mf-l", "middle")
    return c.svg()


# ---------------------------------------------------------------- English editions (keys "<key>-en"): same drawing, text swapped
EN = {
    "จุดกำเนิด O ตำแหน่งประจุ r′ ตำแหน่งจุดที่วัด r และเวกเตอร์ระยะทาง R = r − r′ ชี้จากประจุไปหาจุดที่วัด": "Origin O, charge position r′, field point r and the distance vector R = r − r′ pointing from the charge to the field point",
    "(จุดที่วัด)": "(field point)", "q (ต้นเหตุ)": "q (source)", "ตัวอย่าง V1": "Example V1", "ประจุที่ r′ = (1, 2, −1)": "Charge at r′ = (1, 2, −1)",
    "จุดที่วัด r = (3, −1, 5)": "Field point r = (3, −1, 5)", "ชี้จาก q ไปหา P เสมอ": "Always points from q to P",
    "ระบบพิกัดสามแบบ: พิกัดฉาก x y z พิกัดทรงกระบอก ρ φ z และพิกัดทรงกลม r θ φ พร้อมเวกเตอร์หน่วยที่จุด P": "Three coordinate systems: Cartesian x y z, cylindrical ρ φ z and spherical r θ φ, with the unit vectors at a point P",
    "พิกัดฉาก (x, y, z)": "Cartesian (x, y, z)", "กล่อง · แผ่น · เส้นตรง": "boxes · sheets · straight lines", "ทรงกระบอก (ρ, φ, z)": "Cylindrical (ρ, φ, z)",
    "ลวด · สายโคแอก · โซลินอยด์": "wires · coax · solenoids", "ทรงกลม (r, θ, φ)": "Spherical (r, θ, φ)", "ประจุจุด · ทรงกลม · เปลือก": "point charges · spheres · shells",
    "ชิ้นปริมาตรในพิกัดทรงกระบอกมีด้าน dρ, ρ dφ และ dz ส่วนในพิกัดทรงกลมมีด้าน dr, r dθ และ r sin θ dφ": "The cylindrical volume element has edges dρ, ρ dφ and dz; the spherical one has edges dr, r dθ and r sin θ dφ",
    "ทรงกระบอก: dV = ρ dρ dφ dz": "Cylindrical: dV = ρ dρ dφ dz", "แกน z": "z axis", "ด้านโค้งยาว ρ dφ (ความยาวส่วนโค้ง = รัศมี × มุม)": "Curved edge = ρ dφ (arc = radius × angle)",
    "ทรงกลม: dV = r² sin θ dr dθ dφ": "Spherical: dV = r² sin θ dr dθ dφ", "ด้านที่สาม": "Third edge", "(วงกลมละติจูด": "(a latitude circle", "รัศมี r sin θ)": "of radius r sin θ)",
    "ใกล้ขั้ว (θ → 0) วงละติจูดเล็กลง ชิ้นจึงแคบลงตาม sin θ": "Near the pole (θ → 0) it narrows as sin θ",
    "หม้อแปลงแกนเหล็กแบบหน้าต่าง ขดปฐมภูมิ N₁ รอบและทุติยภูมิ N₂ รอบ ฟลักซ์ Φ วิ่งวนในแกนผ่านทั้งสองขด": "Core-type transformer with an N₁-turn primary and an N₂-turn secondary; the flux Φ circulates in the core through both windings",
    "Φ(t) ในแกน": "Φ(t) in the core", "ความยาวเส้นทางเฉลี่ย ℓ_c": "mean path length ℓ_c", "พื้นที่หน้าตัด A": "cross-section A",
    "เปรียบเทียบการสับสวิตช์ ถ้าสับตอนแรงดันสูงสุด ฟลักซ์สมมาตรรอบศูนย์ ถ้าสับตอนแรงดันผ่านศูนย์ ฟลักซ์เลื่อนขึ้นไปถึงสองเท่า แกนอิ่มตัว เกิดกระแสพุ่งเข้า": "Switching at the voltage peak gives a flux symmetric about zero; switching at a voltage zero shifts the flux up to twice its peak, saturates the core and causes inrush current",
    "สับที่ยอดแรงดัน (α = 90°)": "Switched at the voltage peak (α = 90°)", "Φ อิ่มตัว": "Φ saturation", "Φ สมมาตร ±Φm ไม่อิ่มตัว": "Φ symmetric ±Φm, no saturation",
    "ประ: v(t)  ทึบ: Φ(t) = (1/N)∫v dt": "dashed: v(t)  solid: Φ(t) = (1/N)∫v dt", "สับที่แรงดันผ่านศูนย์ (α = 0°)": "Switched at a voltage zero (α = 0°)",
    "Φ แกว่ง 0 ถึง 2Φm → แกนอิ่มตัว": "Φ swings 0 to 2Φm → core saturates",
}


def _english(key):
    def fn():
        svg = FIGS[key]()
        for th in sorted(EN, key=len, reverse=True):
            svg = svg.replace(">" + th + "<", ">" + EN[th] + "<").replace('aria-label="' + th + '"', 'aria-label="' + EN[th] + '"')
        if re.search("[\u0E00-\u0E7F]", svg):
            raise SystemExit(f"Thai text left in {key}-en")
        return svg
    return fn


for _k in ["em-rvec", "em-coords", "em-dv", "em-xfmr-core", "em-inrush"]:
    FIGS[_k + "-en"] = _english(_k)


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
        for k in re.findall(r"<!--FIG:(em-[\w-]+)--><!--/FIG-->", open(fpath, encoding="utf-8").read()):
            left.add(k)
    if left:
        print("unknown em- figure keys:", ", ".join(sorted(left)))


if __name__ == "__main__":
    if "--preview" in sys.argv:
        out = sys.argv[sys.argv.index("--preview") + 1]
        css = open(os.path.join(ROOT, "assets/site.css"), encoding="utf-8").read()
        body = "".join(f"<h3>{k}</h3><div style='max-width:760px'>{fn()}</div>" for k, fn in FIGS.items())
        open(out, "w", encoding="utf-8").write(f"<!doctype html><meta charset=utf-8><style>{css}</style><body style='padding:20px'>{body}</body>")
        print("preview", out)
    else:
        main()
