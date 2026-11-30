# Figures for the control-systems "sheet 3" pages (transfer functions from physical models):
#   src/pages/learn/control-systems/tf-electrical.html, tf-mechanical.html, tf-thermal-fluid.html
# and the schematic thumbnails used by the practice lab assets/cs-tfm.js.
# Usage: python3 scripts/tfm_figs.py        fills every <!--TFIG:key-->…<!--/TFIG--> block in those pages
#        python3 scripts/tfm_figs.py --all  redraws figures that are already filled in
# It also rewrites assets/cs-tfm-figs.js (window.TFM_FIGS = {key: svg}) for the lab.
# The marker is TFIG (not FIG) so that cs_figs.py and fg_figs.py leave these blocks alone.
# Styling: the ".fgfig" classes in assets/site.css (light/dark theme follow automatically).
import glob, json, math, os, re, sys
import numpy as np
from svglib import Fig, Sch, Axes, f1

# every schematic drawn on a figure is flushed when the figure is serialised
_sch_init = Sch.__init__
def _init(self, fig):
    _sch_init(self, fig)
    fig.__dict__.setdefault("_schs", []).append(self)
Sch.__init__ = _init
_fig_svg = Fig.svg
def _svg(self):
    for s in self.__dict__.get("_schs", []):
        s.flush()
    return _fig_svg(self)
Fig.svg = _svg

FIGS = {}


def fig(key):
    def deco(fn):
        FIGS[key] = fn
        return fn
    return deco


def sub(s):
    """'v_C(t)' -> v<tspan>C</tspan>(t) : one-character-or-{group} subscripts."""
    out, i = "", 0
    while i < len(s):
        if s[i] == "_" and i + 1 < len(s):
            if s[i + 1] == "{":
                j = s.index("}", i)
                g = s[i + 2:j]
                i = j + 1
            else:
                g = s[i + 1]
                i += 2
            out += f'<tspan dy="4" style="font-size:.78em">{g}</tspan><tspan dy="-4"> </tspan>'
            out = out.replace('<tspan dy="-4"> </tspan>', '<tspan dy="-4">​</tspan>')
        else:
            out += s[i]
            i += 1
    return out


def T(F, x, y, s, cls=None, anchor=None):
    F.text(x, y, sub(s), cls, anchor)


def arrow(F, x1, y1, x2, y2, cls="ar"):
    F.line(x1, y1, x2, y2, cls, "end")


def plusminus(F, x, y1, y2, label=None, lx=10):
    F.text(x, y1 + 5, "+", "a", "middle")
    F.text(x, y2 + 5, "−", "a", "middle")
    if label:
        T(F, x + lx, (y1 + y2) / 2 + 5, label, "a")


# ------------------------------------------------------------------ concept figures
@fig("tfm-box")
def _():
    F = Fig(620, 190, "ระบบมองเป็นกล่องที่มีอินพุตและเอาต์พุต ในโดเมนเวลาเชื่อมกันด้วยสมการเชิงอนุพันธ์ ในโดเมน s เชื่อมกันด้วยการคูณกับฟังก์ชันถ่ายโอน G(s)", "tb")
    F.rect(230, 40, 160, 70, "bx2", 10)
    F.text(310, 72, "ระบบ (system)", "t", "middle")
    F.text(310, 94, "G(s)", "a", "middle")
    arrow(F, 70, 75, 228, 75)
    arrow(F, 392, 75, 550, 75)
    F.text(150, 64, "อินพุต u(t)", "t", "middle")
    F.text(150, 96, "U(s)", "s", "middle")
    F.text(470, 64, "เอาต์พุต y(t)", "t", "middle")
    F.text(470, 96, "Y(s)", "s", "middle")
    F.text(310, 150, "โดเมนเวลา: y(t) ผูกกับ u(t) ด้วยสมการเชิงอนุพันธ์ (ยาก)", "s", "middle")
    F.text(310, 172, "โดเมน s: Y(s) = G(s) · U(s)  แค่คูณ (ง่าย)", "t", "middle")
    return F.svg()


@fig("tfm-recipe")
def _():
    F = Fig(640, 360, "ห้าขั้นตอนหาฟังก์ชันถ่ายโอน: 1 เลือกอินพุตเอาต์พุต 2 เขียนกฎฟิสิกส์ 3 แปลงลาปลาซโดยให้เงื่อนไขเริ่มต้นเป็นศูนย์ 4 จัดรูป Y ส่วน U 5 ตรวจคำตอบด้วยหน่วย ค่า DC และ s เข้าใกล้อนันต์", "tr")
    steps = [
        ("1", "เลือกอินพุต u และเอาต์พุต y", "วงกลมตัวแปรที่ \"สั่ง\" และ \"อยากรู้\""),
        ("2", "เขียนกฎฟิสิกส์", "KVL · KCL · นิวตัน ΣF = ma · สมดุลพลังงาน"),
        ("3", "แปลงลาปลาซ (IC = 0)", "d/dt → s ,  ∫dt → 1/s"),
        ("4", "จัดรูปเป็น Y(s)/U(s)", "กำจัดตัวแปรกลาง เหลือแค่ Y กับ U"),
        ("5", "ตรวจคำตอบ", "หน่วย · s → 0 (DC) · s → ∞ · อันดับ"),
    ]
    y = 22
    for n, a, b in steps:
        F.rect(40, y, 560, 52, "bx" if n != "4" else "bx2", 8)
        F.circle(72, y + 26, 15, "bx2")
        F.text(72, y + 31, n, "t", "middle")
        F.text(100, y + 22, a, "t")
        F.text(100, y + 42, b, "s")
        if n != "5":
            arrow(F, 320, y + 52, 320, y + 70)
        y += 70
    return F.svg()


@fig("tfm-pz")
def _():
    F = Fig(560, 300, "ระนาบ s ของ G(s) = 2(s+3)/((s+1)(s+2+j2)(s+2−j2)) ขั้วสามตัวแสดงด้วยกากบาท ศูนย์หนึ่งตัวแสดงด้วยวงกลม ซีกซ้ายคือเสถียร", "pz")
    A = Axes(F, 70, 30, 420, 230, -4.5, 1.5, -3, 3)
    F.add(f'<rect x="{f1(A.X(-4.5))}" y="30" width="{f1(A.X(0) - A.X(-4.5))}" height="230" style="fill:color-mix(in srgb,#16a34a 7%,transparent)"/>')
    for v in range(-4, 2):
        F.line(A.X(v), 30, A.X(v), 260, "gr")
        F.text(A.X(v), A.Y(0) + 18, str(v).replace("-", "−"), "s", "middle")
    for v in (-2, 2):
        F.line(70, A.Y(v), 490, A.Y(v), "gr")
        F.text(A.X(0) + 6, A.Y(v) + 4, ("j" if v > 0 else "−j") + "2", "s")
    F.line(70, A.Y(0), 500, A.Y(0), "ax", "end")
    F.line(A.X(0), 262, A.X(0), 22, "ax", "end")
    F.text(506, A.Y(0) + 4, "σ", "t")
    F.text(A.X(0) + 8, 26, "jω", "t")
    for (re_, im) in ((-1, 0), (-2, 2), (-2, -2)):
        x, y = A.X(re_), A.Y(im)
        F.add(f'<path class="w3" d="M{f1(x-7)} {f1(y-7)} L{f1(x+7)} {f1(y+7)} M{f1(x+7)} {f1(y-7)} L{f1(x-7)} {f1(y+7)}"/>')
    F.add(f'<circle class="w2" cx="{f1(A.X(-3))}" cy="{f1(A.Y(0))}" r="7"/>')
    F.text(A.X(-3), A.Y(0) - 14, "ศูนย์ −3", "s", "middle")
    F.text(A.X(-1) + 10, A.Y(0) - 12, "ขั้ว −1", "s")
    F.text(A.X(-2) + 12, A.Y(2) + 4, "ขั้ว −2+j2", "s")
    F.text(A.X(-2) + 12, A.Y(-2) + 4, "ขั้ว −2−j2", "s")
    F.text(A.X(-4.3), 50, "ซีกซ้าย: เสถียร", "t")
    F.text(A.X(0.15), 50, "ซีกขวา: ไม่เสถียร", "s")
    F.text(280, 290, "× = ขั้ว (รากตัวส่วน)    ○ = ศูนย์ (รากตัวเศษ)", "s", "middle")
    return F.svg()


@fig("tfm-rc-step")
def _():
    F = Fig(560, 270, "ผลตอบสนองขั้นบันไดของวงจร RC ที่ τ = RC: ขึ้นถึง 63.2 เปอร์เซ็นต์ที่ τ 86.5 ที่ 2τ 95 ที่ 3τ และ 98.2 ที่ 4τ", "rs")
    A = Axes(F, 60, 30, 400, 190, 0, 5, 0, 1.1)
    for k in range(1, 6):
        A.vline(k, "gr")
        F.text(A.X(k), 240, f"{k}τ", "s", "middle")
    A.axes(xlabel="t", ylabel="v_C / V")
    A.plot(lambda t: 1 - math.exp(-t), "w1")
    A.hline(1, "dsh", "V", "s")
    for k, p in ((1, 0.632), (2, 0.865), (3, 0.950), (4, 0.982)):
        F.dot(A.X(k), A.Y(p))
        F.text(A.X(k) + 6, A.Y(p) + 16, f"{p*100:.1f}%", "s")
    F.line(A.X(0), A.Y(0), A.X(1), A.Y(1), "dsh")
    F.text(A.X(2.6), A.Y(0.45), "เส้นประจาก 0: สัมผัสโค้งที่ t = 0 ตัดค่าสุดท้ายที่ τ", "s", "middle")
    F.text(A.X(0), 240, "0", "s", "middle")
    return F.svg()


@fig("tfm-limits")
def _():
    F = Fig(640, 230, "ตรวจคำตอบด้วยกรณีสุดขั้ว: เมื่อ s เข้าใกล้ศูนย์ (DC) ตัวเหนี่ยวนำเหมือนลัดวงจร ตัวเก็บประจุเหมือนเปิดวงจร เมื่อ s เข้าใกล้อนันต์ (ความถี่สูงมาก) กลับกัน", "lm")
    S = Sch(F)
    F.text(170, 24, "s → 0  (DC, ความถี่ต่ำ)", "t", "middle")
    F.text(470, 24, "s → ∞  (ความถี่สูงมาก)", "t", "middle")
    F.line(320, 10, 320, 220, "gr")
    # L at DC -> short
    S.ind(40, 70, 120, 70)
    F.text(140, 75, "→", "t")
    S.wire((170, 70), (250, 70))
    F.text(80, 100, "L: |Z| = |sL| → 0", "s", "middle")
    F.text(210, 100, "ลัดวงจร (สายไฟ)", "s", "middle")
    S.cap(40, 160, 120, 160)
    F.text(140, 165, "→", "t")
    S.wire((170, 160), (200, 160))
    S.wire((220, 160), (250, 160))
    F.text(80, 195, "C: |Z| = |1/sC| → ∞", "s", "middle")
    F.text(210, 195, "เปิดวงจร (ขาด)", "s", "middle")
    # high frequency
    S.ind(340, 70, 420, 70)
    F.text(440, 75, "→", "t")
    S.wire((470, 70), (500, 70))
    S.wire((520, 70), (550, 70))
    F.text(380, 100, "L: |sL| → ∞", "s", "middle")
    F.text(510, 100, "เปิดวงจร", "s", "middle")
    S.cap(340, 160, 420, 160)
    F.text(440, 165, "→", "t")
    S.wire((470, 160), (550, 160))
    F.text(380, 195, "C: |1/sC| → 0", "s", "middle")
    F.text(510, 195, "ลัดวงจร", "s", "middle")
    S.flush()
    for x in (170, 250, 200, 220, 470, 500, 520, 550):
        pass
    return F.svg()


# ------------------------------------------------------------------ electrical circuits
def series_two(F, S, z1, z2, l1, l2, out_lbl="v_o(t)", key="", w=560):
    """vi -> element1 (top) -> element2 (shunt) ; output across element2."""
    S.src(60, 120, 18, "sine")
    T(F, 32, 124, "v_i(t)", "t", "end")
    plusminus(F, 82, 98, 146)
    S.wire((60, 102), (60, 50), (120, 50))
    z1(S, 120, 50, 230, 50)
    T(F, 175, 32, l1, "t", "middle")
    S.wire((230, 50), (300, 50))
    z2(S, 300, 50, 300, 190)
    T(F, 324, 124, l2, "t")
    S.wire((60, 138), (60, 190), (300, 190))
    S.wire((300, 50), (420, 50))
    S.wire((300, 190), (420, 190))
    S.node(300, 50).node(300, 190)
    S.term(420, 50).term(420, 190)
    plusminus(F, 420, 74, 168)
    T(F, 436, 124, out_lbl, "a")
    arrow(F, 110, 36, 140, 36)
    T(F, 96, 34, "i", "s", "end")


def R(S, x1, y1, x2, y2):
    if x1 == x2:
        S.res(x1, y1 + 30, x2, y2 - 30, body=40)
        S.wire((x1, y1), (x1, y1 + 30))
        S.wire((x2, y2 - 30), (x2, y2))
    else:
        S.res(x1, y1, x2, y2, body=46)


def C(S, x1, y1, x2, y2):
    S.cap(x1, y1, x2, y2)


def L(S, x1, y1, x2, y2):
    if x1 == x2:
        S.ind(x1, y1 + 30, x2, y2 - 30)
        S.wire((x1, y1), (x1, y1 + 30))
        S.wire((x2, y2 - 30), (x2, y2))
    else:
        S.ind(x1, y1, x2, y2)


@fig("tfm-rc")
def _():
    F = Fig(540, 220, "วงจร RC: แหล่งแรงดัน v_i ต่ออนุกรมกับ R แล้วต่อ C ลงกราวด์ เอาต์พุตคือแรงดันคร่อม C", "rc")
    S = Sch(F)
    series_two(F, S, R, C, "R", "C", "v_o = v_C")
    return F.svg()


@fig("tfm-rl")
def _():
    F = Fig(540, 220, "วงจร RL: แหล่งแรงดัน v_i ต่ออนุกรมกับ L แล้วต่อ R ลงกราวด์ เอาต์พุตคือแรงดันคร่อม R", "rl")
    S = Sch(F)
    series_two(F, S, L, R, "L", "R", "v_o = v_R")
    return F.svg()


@fig("tfm-rlc")
def _():
    F = Fig(600, 240, "วงจร RLC อนุกรม: แหล่ง v_i ต่อ R L และ C อนุกรมกัน กระแส i เดียวกันไหลผ่านทุกตัว แรงดัน v_R v_L v_C เป็นเอาต์พุตที่เลือกได้", "rlc")
    S = Sch(F)
    S.src(60, 130, 18, "sine")
    T(F, 32, 134, "v_i(t)", "t", "end")
    plusminus(F, 82, 108, 156)
    S.wire((60, 112), (60, 50), (100, 50))
    S.res(100, 50, 200, 50, body=46)
    T(F, 150, 30, "R", "t", "middle")
    S.wire((200, 50), (240, 50))
    S.ind(240, 50, 340, 50)
    T(F, 290, 30, "L", "t", "middle")
    S.wire((340, 50), (430, 50))
    C(S, 430, 50, 430, 210)
    T(F, 452, 134, "C", "t")
    S.wire((60, 148), (60, 210), (430, 210))
    F.text(130, 78, "+", "a", "middle"); F.text(172, 78, "−", "a", "middle")
    T(F, 150, 96, "v_R", "a", "middle")
    F.text(262, 78, "+", "a", "middle"); F.text(318, 78, "−", "a", "middle")
    T(F, 290, 96, "v_L", "a", "middle")
    F.text(408, 100, "+", "a", "middle"); F.text(408, 172, "−", "a", "middle")
    T(F, 498, 134, "v_C", "a")
    arrow(F, 90, 36, 120, 36)
    T(F, 82, 34, "i(t)", "s", "end")
    S.flush()
    F.text(300, 234, "กระแส i เดียวกันไหลผ่าน R, L, C  →  เลือกแรงดันตัวไหนเป็นเอาต์พุตก็ได้", "s", "middle")
    return F.svg()


@fig("tfm-rc2")
def _():
    F = Fig(600, 230, "วงจร RC สองชั้น: v_i ผ่าน R1 ไปโหนด v1 มี C1 ลงกราวด์ แล้วผ่าน R2 ไปโหนดเอาต์พุต v_o มี C2 ลงกราวด์ ชั้นที่สองดึงกระแสจากชั้นแรก (loading)", "r2")
    S = Sch(F)
    S.src(50, 120, 18, "sine")
    T(F, 26, 124, "v_i", "t", "end")
    S.wire((50, 102), (50, 50), (90, 50))
    S.res(90, 50, 190, 50, body=46)
    T(F, 140, 30, "R_1", "t", "middle")
    S.wire((190, 50), (330, 50))
    C(S, 240, 50, 240, 190)
    T(F, 262, 124, "C_1", "t")
    S.res(330, 50, 430, 50, body=46)
    T(F, 380, 30, "R_2", "t", "middle")
    S.wire((430, 50), (520, 50))
    C(S, 470, 50, 470, 190)
    T(F, 492, 124, "C_2", "t")
    S.wire((50, 138), (50, 190), (520, 190))
    S.node(240, 50).node(470, 50).node(240, 190).node(470, 190)
    S.term(520, 50).term(520, 190)
    T(F, 240, 36, "v_1", "a", "middle")
    T(F, 536, 124, "v_o", "a")
    arrow(F, 300, 66, 300, 96, "ar")
    T(F, 306, 90, "i_2", "s")
    S.flush()
    F.text(300, 222, "ชั้นที่ 2 ดึงกระแส i₂ ออกจากโหนด v₁  →  G(s) ≠ (1/(R₁C₁s+1))·(1/(R₂C₂s+1))", "s", "middle")
    return F.svg()


@fig("tfm-lcr")
def _():
    F = Fig(560, 220, "วงจรกรอง LC ของบั๊กคอนเวอร์เตอร์: v_i ผ่าน L ไปโหนดเอาต์พุต ซึ่งมี C และโหลด R ขนานกันลงกราวด์", "lc")
    S = Sch(F)
    S.src(60, 120, 18, "square")
    T(F, 32, 124, "v_i", "t", "end")
    S.wire((60, 102), (60, 50), (110, 50))
    S.ind(110, 50, 220, 50)
    T(F, 165, 30, "L", "t", "middle")
    S.wire((220, 50), (460, 50))
    C(S, 290, 50, 290, 190)
    T(F, 312, 124, "C", "t")
    R(S, 390, 50, 390, 190)
    T(F, 410, 124, "R (โหลด)", "t")
    S.wire((60, 138), (60, 190), (460, 190))
    S.node(290, 50).node(390, 50).node(290, 190).node(390, 190)
    S.term(460, 50).term(460, 190)
    plusminus(F, 460, 74, 168)
    T(F, 476, 124, "v_o", "a")
    S.flush()
    return F.svg()


def opamp_frame(F, S, zin, zf, title):
    """Inverting stage: vi -> Zi -> (−) ; Zf from (−) to out ; (+) to ground."""
    S.src(50, 140, 18, "sine")
    T(F, 26, 144, "v_i", "t", "end")
    S.wire((50, 122), (50, 110), (80, 110))
    zin(S, 80, 110, 190)
    S.wire((190, 110), (230, 110))
    o = S.opamp(230, 124, 84)
    S.wire((215, 110), (215, 50))
    zf(S, 215, 50, 345)
    S.wire((345, 50), (345, 124))
    S.wire(o["out"], (420, 124))
    S.wire(o["non"], (205, o["non"][1]), (205, 200))
    S.wire((50, 158), (50, 200), (420, 200))
    S.gnd(205, 200)
    S.node(215, 110).node(345, 124)
    S.term(420, 124).term(420, 200)
    T(F, 436, 166, "v_o", "a")
    T(F, 200, 104, "v_−", "s", "end")
    F.text(250, 244, title, "s", "middle")


def zres(lbl):
    def f(S, x1, y, x2):
        S.res(x1, y, x2, y, body=44)
        T(S.f, (x1 + x2) / 2, y - 18, lbl, "t", "middle")
    return f


def zcap(lbl):
    def f(S, x1, y, x2):
        S.cap(x1, y, x2, y)
        T(S.f, (x1 + x2) / 2, y - 20, lbl, "t", "middle")
    return f


def zbox(lbl):
    def f(S, x1, y, x2):
        S.wire((x1, y), (x1 + 25, y))
        S.wire((x2 - 25, y), (x2, y))
        S.flush()
        S.f.rect(x1 + 25, y - 14, x2 - x1 - 50, 28, "bx2", 6)
        T(S.f, (x1 + x2) / 2, y + 5, lbl, "t", "middle")
    return f


def zrc_series(lr, lc):
    def f(S, x1, y, x2):
        m = (x1 + x2) / 2
        S.res(x1, y, m + 5, y, body=34)
        S.cap(m + 5, y, x2, y)
        T(S.f, (x1 + m) / 2 + 2, y - 18, lr, "t", "middle")
        T(S.f, (m + x2) / 2 + 3, y - 20, lc, "t", "middle")
    return f


def zrc_par(lr, lc):
    def f(S, x1, y, x2):
        S.wire((x1, y), (x1 + 15, y), (x1 + 15, y - 22), (x1 + 30, y - 22))
        S.res(x1 + 30, y - 22, x2 - 30, y - 22, body=40)
        S.wire((x2 - 30, y - 22), (x2 - 15, y - 22), (x2 - 15, y), (x2, y))
        S.wire((x1 + 15, y), (x1 + 15, y + 22), (x1 + 30, y + 22))
        S.cap(x1 + 30, y + 22, x2 - 30, y + 22)
        S.wire((x2 - 30, y + 22), (x2 - 15, y + 22), (x2 - 15, y))
        T(S.f, (x1 + x2) / 2, y - 36, lr, "t", "middle")
        T(S.f, (x1 + x2) / 2, y + 50, lc, "t", "middle")
    return f


@fig("tfm-opamp")
def _():
    F = Fig(500, 256, "ออปแอมป์ขยายกลับเฟสแบบทั่วไป: อินพุตผ่านอิมพีแดนซ์ Z_i เข้าขาลบ อิมพีแดนซ์ Z_f ป้อนกลับจากเอาต์พุตมาขาลบ ขาบวกลงกราวด์", "oa")
    S = Sch(F)
    opamp_frame(F, S, zbox("Z_i(s)"), zbox("Z_f(s)"), "Vₒ/Vᵢ = −Z_f(s) / Z_i(s)  (f = feedback, i = input)")
    return F.svg()


@fig("tfm-opamp-int")
def _():
    F = Fig(500, 256, "วงจรอินทิเกรเตอร์ด้วยออปแอมป์: R ที่อินพุต C ที่ป้อนกลับ", "oi")
    S = Sch(F)
    opamp_frame(F, S, zres("R"), zcap("C"), "อินทิเกรเตอร์: −1/(RCs)")
    return F.svg()


@fig("tfm-opamp-lp")
def _():
    F = Fig(500, 256, "วงจรกรองผ่านต่ำแบบแอกทีฟ: R1 ที่อินพุต R2 ขนานกับ C ที่ป้อนกลับ", "ol")
    S = Sch(F)
    opamp_frame(F, S, zres("R_1"), zrc_par("R_2", "C"), "กรองผ่านต่ำแอกทีฟ: −(R₂/R₁)/(R₂Cs+1)")
    return F.svg()


@fig("tfm-opamp-pi")
def _():
    F = Fig(500, 256, "ตัวควบคุม PI ด้วยออปแอมป์: R1 ที่อินพุต R2 อนุกรมกับ C ที่ป้อนกลับ", "op")
    S = Sch(F)
    opamp_frame(F, S, zres("R_1"), zrc_series("R_2", "C"), "ตัวควบคุม PI: −(R₂Cs+1)/(R₁Cs)")
    return F.svg()


@fig("tfm-opamp-inv")
def _():
    F = Fig(500, 256, "ออปแอมป์ขยายกลับเฟส: R1 ที่อินพุต R2 ที่ป้อนกลับ", "ov")
    S = Sch(F)
    opamp_frame(F, S, zres("R_1"), zres("R_2"), "ขยายกลับเฟส: −R₂/R₁")
    return F.svg()


# ------------------------------------------------------------------ mechanical
def wall(F, x, y1, y2, side="left"):
    F.line(x, y1, x, y2, "ar")
    d = -10 if side == "left" else 10
    p = " ".join(f"M{f1(x)} {f1(y)} L{f1(x + d)} {f1(y + 10)}" for y in range(int(y1), int(y2) - 4, 12))
    F.path(p, "ax")


def ground(F, x1, x2, y):
    F.line(x1, y, x2, y, "ar")
    p = " ".join(f"M{f1(x)} {f1(y)} L{f1(x - 10)} {f1(y + 10)}" for x in range(int(x1) + 10, int(x2), 12))
    F.path(p, "ax")


def spring(F, x1, y, x2, n=6, amp=9):
    L = x2 - x1
    a = 14
    pts = [(x1, y), (x1 + a, y)]
    seg = (L - 2 * a) / (2 * n)
    for i in range(2 * n):
        pts.append((x1 + a + seg * (i + 0.5), y + (amp if i % 2 == 0 else -amp)))
    pts += [(x2 - a, y), (x2, y)]
    F.poly(pts, "ar")


def damper(F, x1, y, x2):
    m = (x1 + x2) / 2
    F.line(x1, y, m - 6, y, "ar")
    F.path(f"M{f1(m - 18)} {f1(y - 12)} H{f1(m + 14)} M{f1(m - 18)} {f1(y + 12)} H{f1(m + 14)} M{f1(m - 18)} {f1(y - 12)} V{f1(y + 12)}", "ar")
    F.line(m - 6, y - 9, m - 6, y + 9, "ar")
    F.line(m - 6, y, x2, y, "ar")


@fig("tfm-msd")
def _():
    F = Fig(560, 220, "ระบบมวล สปริง ดัมเปอร์: ผนังซ้ายต่อสปริง k และดัมเปอร์ b เข้ากับมวล m ที่วางบนพื้นลื่น แรง f(t) ดึงมวลไปทางขวา ตำแหน่ง x(t)", "md")
    wall(F, 60, 40, 180)
    spring(F, 60, 80, 250)
    T(F, 155, 62, "k", "t", "middle")
    damper(F, 60, 140, 250)
    T(F, 155, 172, "b", "t", "middle")
    F.rect(250, 55, 110, 110, "bx2", 6)
    T(F, 305, 116, "m", "t", "middle")
    ground(F, 230, 420, 166)
    arrow(F, 360, 110, 450, 110, "acc")
    T(F, 460, 115, "f(t)", "a")
    F.line(305, 30, 305, 50, "ax")
    arrow(F, 305, 36, 380, 36, "ar")
    T(F, 386, 40, "x(t)", "t")
    F.text(280, 208, "พื้นลื่น (ไม่มีแรงเสียดทานอื่น) · x วัดจากตำแหน่งที่สปริงไม่ยืดไม่หด", "s", "middle")
    return F.svg()


@fig("tfm-fbd")
def _():
    F = Fig(560, 210, "แผนภาพแรงอิสระ (free-body diagram) ของมวล m: แรง f ไปทางขวา แรงสปริง kx และแรงดัมเปอร์ b ẋ ไปทางซ้าย", "fb")
    F.rect(220, 55, 120, 100, "bx2", 6)
    T(F, 280, 110, "m", "t", "middle")
    arrow(F, 340, 105, 450, 105, "acc")
    T(F, 458, 110, "f(t)", "a")
    arrow(F, 220, 80, 110, 80, "ar")
    T(F, 102, 85, "k·x", "t", "end")
    arrow(F, 220, 130, 110, 130, "ar")
    T(F, 102, 135, "b·ẋ", "t", "end")
    arrow(F, 250, 30, 330, 30, "ar")
    T(F, 336, 34, "ทิศ + (x, ẋ, ẍ)", "s")
    F.text(280, 190, "ΣF (ทิศ +) = f − kx − bẋ = m ẍ", "t", "middle")
    return F.svg()


@fig("tfm-2mass")
def _():
    F = Fig(600, 210, "ระบบสองมวล: ผนัง สปริง k1 ต่อกับมวล m1 ซึ่งต่อสปริง k2 และดัมเปอร์ b ไปยังมวล m2 แรง f กระทำที่ m2", "m2")
    wall(F, 40, 40, 170)
    spring(F, 40, 105, 150)
    T(F, 95, 88, "k_1", "t", "middle")
    F.rect(150, 60, 90, 90, "bx2", 6)
    T(F, 195, 110, "m_1", "t", "middle")
    spring(F, 240, 82, 360)
    T(F, 300, 66, "k_2", "t", "middle")
    damper(F, 240, 128, 360)
    T(F, 300, 158, "b", "t", "middle")
    F.rect(360, 60, 90, 90, "bx2", 6)
    T(F, 405, 110, "m_2", "t", "middle")
    ground(F, 130, 470, 151)
    arrow(F, 450, 105, 530, 105, "acc")
    T(F, 538, 110, "f(t)", "a")
    arrow(F, 195, 40, 245, 40); T(F, 250, 44, "x_1", "t")
    arrow(F, 405, 40, 455, 40); T(F, 460, 44, "x_2", "t")
    F.text(300, 196, "แรงในสปริง k₂ และดัมเปอร์ b ขึ้นกับระยะ \"ต่างกัน\" x₂ − x₁", "s", "middle")
    return F.svg()


@fig("tfm-rot")
def _():
    F = Fig(560, 200, "ระบบหมุน: แรงบิด T(t) หมุนจานความเฉื่อย J บนเพลา มีแบริ่งหน่วง b และเพลาบิดเป็นสปริง k ยึดกับผนัง มุม θ(t)", "ro")
    wall(F, 50, 50, 150)
    spring(F, 50, 100, 200, n=5, amp=7)
    T(F, 125, 82, "k (เพลาบิด)", "s", "middle")
    F.add('<ellipse class="bx2" cx="250" cy="100" rx="26" ry="62"/>')
    F.add('<path class="bx2" d="M250 38 H330 A26 62 0 0 1 330 162 H250"/>')
    F.add('<ellipse class="bx" cx="330" cy="100" rx="26" ry="62"/>')
    T(F, 290, 104, "J", "t", "middle")
    F.line(356, 100, 450, 100, "ar")
    F.rect(390, 86, 34, 28, "bx", 4)
    T(F, 407, 136, "b (แบริ่ง)", "s", "middle")
    F.add('<path class="acc" d="M470 70 A30 30 0 1 1 470 130" marker-end="url(#roa)"/>')
    T(F, 510, 104, "T(t)", "a")
    F.add('<path class="ar" d="M300 28 A60 20 0 0 1 360 40" marker-end="url(#roa)"/>')
    T(F, 368, 36, "θ(t), ω = θ̇", "t")
    F.text(280, 192, "แรงบิด = J·α  (คู่กับ F = m·a)", "s", "middle")
    return F.svg()


@fig("tfm-gear")
def _():
    F = Fig(560, 220, "ชุดเฟือง: เฟืองเล็กฝั่งมอเตอร์มีฟัน N1 เฟืองใหญ่ฝั่งโหลดมีฟัน N2 ความเร็วลดลง แรงบิดเพิ่มขึ้นตามอัตราทด N = N2/N1", "gr")
    def gear(cx, cy, r, teeth):
        pts = []
        for i in range(teeth * 2):
            a = math.pi * i / teeth
            rr = r + 6 if i % 2 == 0 else r - 2
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        F.poly(pts, "bx2", close=True)
        F.circle(cx, cy, 5, "bx")
    gear(180, 110, 36, 10)
    gear(296, 110, 74, 20)
    T(F, 180, 168, "N_1 ฟัน", "t", "middle")
    T(F, 296, 210, "N_2 ฟัน", "t", "middle")
    T(F, 120, 40, "มอเตอร์: ω_m, T_m, J_m", "s", "middle")
    T(F, 450, 40, "โหลด: ω_L, T_L, J_L", "s", "middle")
    F.text(450, 100, "N = N₂/N₁", "a", "middle")
    T(F, 450, 124, "ω_L = ω_m / N", "s", "middle")
    T(F, 450, 146, "T_L = N · T_m", "s", "middle")
    return F.svg()


@fig("tfm-analogy")
def _():
    F = Fig(640, 230, "เทียบระบบมวล สปริง ดัมเปอร์ กับวงจร RLC อนุกรม: แรงคู่กับแรงดัน ความเร็วคู่กับกระแส มวลคู่กับ L ดัมเปอร์คู่กับ R สปริงคู่กับ 1/C", "an")
    rows = [("f (แรง)", "v (แรงดัน)"), ("ẋ (ความเร็ว)", "i (กระแส)"), ("m (มวล)", "L (ความเหนี่ยวนำ)"),
            ("b (ดัมเปอร์)", "R (ความต้านทาน)"), ("k (สปริง)", "1/C (ส่วนกลับความจุ)"), ("x (ระยะ)", "q (ประจุ)")]
    F.text(170, 26, "กลไกเลื่อนที่", "t", "middle")
    F.text(470, 26, "วงจรไฟฟ้า (อนุกรม)", "t", "middle")
    y = 50
    for a, b in rows:
        F.rect(60, y - 16, 220, 26, "bx", 5)
        F.rect(360, y - 16, 220, 26, "bx", 5)
        F.text(170, y + 2, a, None, "middle")
        F.text(470, y + 2, b, None, "middle")
        F.line(282, y - 3, 358, y - 3, "dsh")
        y += 30
    F.text(320, 228, "m ẍ + b ẋ + k x = f    ⟷    L q̈ + R q̇ + q/C = v", "a", "middle")
    return F.svg()


@fig("tfm-motor")
def _():
    F = Fig(640, 240, "มอเตอร์ไฟฟ้ากระแสตรงควบคุมด้วยอาร์เมเจอร์: วงจรอาร์เมเจอร์มี R และ L อนุกรมกับแรงเคลื่อนไฟฟ้าต้าน e_b = K_e ω ด้านกลไกเพลาขับโหลดที่มีความเฉื่อย J และแรงเสียดทานหนืด b", "mo")
    S = Sch(F)
    S.src(50, 130, 18, "dc")
    T(F, 24, 134, "v(t)", "t", "end")
    S.wire((50, 112), (50, 50), (90, 50))
    S.res(90, 50, 180, 50, body=44)
    T(F, 135, 30, "R", "t", "middle")
    S.wire((180, 50), (210, 50))
    S.ind(210, 50, 300, 50)
    T(F, 255, 30, "L", "t", "middle")
    S.wire((300, 50), (330, 50), (330, 96))
    S.flush()
    F.circle(330, 130, 34, "bx2")
    F.text(330, 135, "M", "t", "middle")
    S.wire((330, 164), (330, 210), (50, 210), (50, 148))
    F.text(318, 108, "+", "a", "middle"); F.text(318, 160, "−", "a", "middle")
    T(F, 288, 140, "e_b = K_eω", "s", "end")
    arrow(F, 80, 36, 110, 36)
    T(F, 74, 34, "i", "s", "end")
    # shaft
    F.rect(364, 122, 120, 16, "bx", 3)
    F.add('<ellipse class="bx2" cx="500" cy="130" rx="18" ry="48"/>')
    F.add('<path class="bx2" d="M500 82 H560 A18 48 0 0 1 560 178 H500"/>')
    F.add('<ellipse class="bx" cx="560" cy="130" rx="18" ry="48"/>')
    T(F, 530, 134, "J", "t", "middle")
    F.rect(410, 140, 30, 22, "bx", 3)
    T(F, 425, 184, "b", "t", "middle")
    F.add('<path class="ar" d="M470 72 A50 18 0 0 1 560 70" marker-end="url(#moa)"/>')
    T(F, 566, 66, "ω, θ", "t")
    T(F, 420, 110, "T_m = K_ti", "a", "middle")
    F.text(470, 228, "ไฟฟ้า ⟷ กล เชื่อมด้วย Kₜ (แรงบิด/กระแส) และ Kₑ (แรงดันต้าน/ความเร็ว)", "s", "middle")
    return F.svg()


def bd_block(F, x, y, w, h, s, cls="bx"):
    F.rect(x, y - h / 2, w, h, cls, 6)
    T(F, x + w / 2, y + 5, s, "t", "middle")


def bd_sum(F, x, y, r=13):
    F.circle(x, y, r, "bx")
    F.line(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, "ax")
    F.line(x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7, "ax")


@fig("tfm-motor-bd")
def _():
    F = Fig(680, 230, "บล็อกไดอะแกรมของมอเตอร์ DC: V ลบด้วยแรงดันต้าน ผ่าน 1/(Ls+R) ได้กระแส คูณ Kt ได้แรงบิด ลบแรงบิดโหลด ผ่าน 1/(Js+b) ได้ความเร็ว ω ผ่าน 1/s ได้มุม θ และ ω คูณ Ke ป้อนกลับเป็นแรงดันต้าน", "mb")
    y = 80
    arrow(F, 20, y, 67, y); T(F, 22, y - 12, "V(s)", "t")
    bd_sum(F, 80, y)
    arrow(F, 93, y, 128, y)
    bd_block(F, 130, y, 100, 40, "1/(Ls+R)")
    arrow(F, 230, y, 268, y); T(F, 249, y - 10, "I", "s", "middle")
    bd_block(F, 270, y, 50, 40, "K_t")
    arrow(F, 320, y, 357, y); T(F, 338, y - 10, "T_m", "s", "middle")
    bd_sum(F, 370, y)
    arrow(F, 370, 22, 370, y - 13); T(F, 378, 30, "T_L (โหลด)", "s")
    F.text(362, y - 16, "−", "a", "end")
    F.text(356, y - 4, "+", "a", "end")
    arrow(F, 383, y, 418, y)
    bd_block(F, 420, y, 100, 40, "1/(Js+b)")
    arrow(F, 520, y, 566, y); T(F, 540, y - 10, "Ω", "a", "middle")
    bd_block(F, 568, y, 40, 40, "1/s")
    arrow(F, 608, y, 660, y); T(F, 640, y - 10, "Θ", "a", "middle")
    F.dot(545, y)
    F.poly([(545, y), (545, 160), (350, 160)], "ar")
    bd_block(F, 300, 160, 50, 36, "K_e")
    F.poly([(300, 160), (80, 160), (80, y + 13)], "ar", arrow="end")
    F.text(74, y + 30, "−", "a", "end")
    F.text(64, y - 6, "+", "a", "end")
    T(F, 190, 154, "E_b = K_eΩ (แรงดันต้าน)", "s", "middle")
    F.text(340, 214, "ป้อนกลับ \"ธรรมชาติ\" ในตัวมอเตอร์: หมุนเร็วขึ้น → แรงดันต้านมากขึ้น → กระแสลดลง", "s", "middle")
    return F.svg()


# ------------------------------------------------------------------ thermal and fluid
@fig("tfm-thermal")
def _():
    F = Fig(600, 230, "ระบบความร้อน: วัตถุมีความจุความร้อน C_t อุณหภูมิ θ ได้รับความร้อน q จากฮีตเตอร์ และสูญเสียความร้อนออกสู่อากาศรอบข้างผ่านความต้านทานความร้อน R_t ด้านขวาคือวงจรไฟฟ้าที่สมมูลกัน", "th")
    F.rect(60, 50, 170, 120, "bx2", 10)
    T(F, 145, 100, "ก้อนวัตถุ C_t", "t", "middle")
    T(F, 145, 124, "อุณหภูมิ θ", "s", "middle")
    F.path("M80 150 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "w1")
    arrow(F, 145, 210, 145, 172, "acc")
    T(F, 155, 206, "q (W) จากฮีตเตอร์", "a")
    for yy in (70, 110, 150):
        arrow(F, 232, yy, 272, yy, "ar")
    T(F, 252, 40, "θ/R_t", "s", "middle")
    T(F, 280, 116, "อากาศ θ_a", "s")
    # electrical analogue
    S = Sch(F)
    S.flush()
    F.circle(400, 120, 18, "bx")
    arrow(F, 400, 132, 400, 108)
    T(F, 372, 124, "q", "a", "end")
    S.wire((400, 102), (400, 60), (520, 60))
    S.node(470, 60)
    C(S, 470, 60, 470, 190)
    T(F, 490, 130, "C_t", "t")
    R(S, 540, 60, 540, 190)
    S.wire((520, 60), (540, 60))
    T(F, 556, 130, "R_t", "t")
    S.wire((400, 138), (400, 190), (540, 190))
    T(F, 470, 46, "θ (เหมือนแรงดัน)", "s", "middle")
    F.text(470, 222, "วงจรสมมูล: แหล่งกระแส q จ่ายเข้า C ขนาน R", "s", "middle")
    return F.svg()


@fig("tfm-heatsink")
def _():
    F = Fig(640, 200, "วงจรความร้อนของ MOSFET บนฮีตซิงก์: กำลังสูญเสีย P ไหลจาก junction ผ่าน R_jc ไปตัวถัง ผ่าน R_cs ไปฮีตซิงก์ ผ่าน R_sa ไปอากาศ ฮีตซิงก์มีความจุความร้อน C_s", "hs")
    S = Sch(F)
    F.circle(60, 110, 18, "bx")
    arrow(F, 60, 122, 60, 98)
    T(F, 34, 114, "P", "a", "end")
    S.wire((60, 92), (60, 60), (90, 60))
    S.res(90, 60, 190, 60, body=44); T(F, 140, 42, "R_{jc}", "t", "middle")
    S.wire((190, 60), (230, 60))
    S.res(230, 60, 330, 60, body=44); T(F, 280, 42, "R_{cs}", "t", "middle")
    S.wire((330, 60), (390, 60))
    C(S, 390, 60, 390, 160); T(F, 412, 114, "C_s", "t")
    S.wire((390, 60), (450, 60))
    S.res(450, 60, 550, 60, body=44); T(F, 500, 42, "R_{sa}", "t", "middle")
    S.wire((550, 60), (580, 60), (580, 160))
    S.wire((60, 128), (60, 160), (580, 160))
    S.node(390, 60).node(390, 160)
    T(F, 90, 84, "θ_j", "a", "middle"); T(F, 210, 84, "θ_c", "s", "middle"); T(F, 360, 84, "θ_s", "s", "middle")
    T(F, 596, 114, "θ_a", "s")
    F.text(320, 192, "อุณหภูมิ ⟷ แรงดัน · กำลังความร้อน ⟷ กระแส · R (K/W) ⟷ R · C (J/K) ⟷ C", "s", "middle")
    return F.svg()


@fig("tfm-tank")
def _():
    F = Fig(560, 260, "ถังน้ำ: น้ำไหลเข้า q_in จากด้านบน ถังมีพื้นที่หน้าตัด A ระดับน้ำ h ไหลออกทางวาล์วด้านล่าง q_out = h/R", "tk")
    F.add('<path class="fill2" d="M150 110 H330 V200 H150 Z"/>')
    F.path("M150 40 V200 H330 V40", "ar")
    F.line(150, 110, 330, 110, "w2")
    arrow(F, 200, 20, 200, 90, "acc")
    T(F, 210, 34, "q_{in}", "a")
    F.line(340, 110, 340, 200, "ax")
    arrow(F, 340, 150, 340, 112); arrow(F, 340, 160, 340, 198)
    T(F, 350, 160, "h", "t")
    T(F, 240, 160, "พื้นที่หน้าตัด A", "s", "middle")
    F.path("M330 185 H420", "ar"); F.path("M330 197 H420", "ar")
    F.add('<path class="bx" d="M385 177 L405 205 L405 177 L385 205 Z"/>')
    T(F, 395, 225, "วาล์ว R", "s", "middle")
    arrow(F, 420, 191, 480, 191, "acc")
    T(F, 486, 196, "q_{out} = h/R", "a")
    F.text(280, 254, "ปริมาตรที่เพิ่มต่อวินาที = ไหลเข้า − ไหลออก", "s", "middle")
    return F.svg()


@fig("tfm-tank2")
def _():
    F = Fig(640, 230, "ถังสองใบต่อกันด้วยท่อที่มีวาล์ว R1 ถังแรกรับน้ำ q_in ถังที่สองระบายออกทางวาล์ว R2 น้ำไหลระหว่างถังขึ้นกับผลต่างระดับ h1 ลบ h2", "t2")
    F.add('<path class="fill2" d="M80 90 H220 V190 H80 Z"/>')
    F.add('<path class="fill2" d="M330 130 H470 V190 H330 Z"/>')
    F.path("M80 40 V190 H220 V40", "ar")
    F.path("M330 40 V190 H470 V40", "ar")
    F.line(80, 90, 220, 90, "w2"); F.line(330, 130, 470, 130, "w2")
    arrow(F, 120, 16, 120, 80, "acc"); T(F, 130, 30, "q_{in}", "a")
    F.path("M220 172 H330 M220 184 H330", "ar")
    F.add('<path class="bx" d="M265 166 L285 190 L285 166 L265 190 Z"/>')
    T(F, 275, 208, "R_1", "s", "middle")
    F.path("M470 172 H540 M470 184 H540", "ar")
    F.add('<path class="bx" d="M495 166 L515 190 L515 166 L495 190 Z"/>')
    T(F, 505, 208, "R_2", "s", "middle")
    arrow(F, 540, 178, 600, 178, "acc"); T(F, 560, 168, "q_o", "a")
    T(F, 150, 140, "A_1, h_1", "t", "middle"); T(F, 400, 165, "A_2, h_2", "t", "middle")
    T(F, 275, 150, "q_1 = (h_1−h_2)/R_1", "s", "middle")
    F.text(320, 226, "ถังสองขึ้นกับถังหนึ่ง และถังหนึ่งก็ \"รู้สึก\" ถึงถังสอง (interacting)", "s", "middle")
    return F.svg()


@fig("tfm-linear")
def _():
    F = Fig(560, 260, "การทำให้เป็นเชิงเส้น: เส้นโค้ง y = f(x) ที่จุดทำงาน x0 แทนด้วยเส้นสัมผัสที่มีความชัน f'(x0) ใกล้จุดนั้นเส้นตรงกับเส้นโค้งแทบทับกัน", "ln")
    A = Axes(F, 60, 30, 440, 190, 0, 4, 0, 2.2)
    A.axes(xlabel="x", ylabel="y = f(x)")
    f = lambda x: math.sqrt(x)
    A.plot(f, "w1", t0=0.0, t1=4)
    x0 = 1.6
    sl = 0.5 / math.sqrt(x0)
    A.plot(lambda x: f(x0) + sl * (x - x0), "w2", t0=0.2, t1=3.6)
    F.dot(A.X(x0), A.Y(f(x0)))
    A.vline(x0, "dsh")
    F.line(A.X(0), A.Y(f(x0)), A.X(x0), A.Y(f(x0)), "dsh")
    T(F, A.X(x0), 240, "x_0 (จุดทำงาน)", "s", "middle")
    T(F, A.X(0) - 6, A.Y(f(x0)) + 4, "y_0", "s", "end")
    F.add(f'<rect x="{f1(A.X(x0 - 0.45))}" y="{f1(A.Y(f(x0) + 0.33))}" width="{f1(A.X(x0 + 0.45) - A.X(x0 - 0.45))}" height="{f1(A.Y(f(x0) - 0.33) - A.Y(f(x0) + 0.33))}" style="fill:none;stroke:var(--accent);stroke-dasharray:3 3"/>')
    F.text(A.X(3.05), A.Y(2.02), "เส้นสัมผัส: ความชัน f′(x₀)", "s", "middle")
    F.text(A.X(3.2), A.Y(1.55), "เส้นโค้งจริง f(x)", "s", "middle")
    F.text(A.X(1.6), A.Y(0.35), "ใน \"กรอบเล็ก ๆ\" รอบ x₀ ทั้งสองเส้นแทบทับกัน", "s", "middle")
    return F.svg()


@fig("tfm-pend")
def _():
    F = Fig(560, 240, "ลูกตุ้มกลับหัวยาว l มวล m บนข้อต่อที่มีมอเตอร์ให้แรงบิด τ มุม θ วัดจากแนวดิ่ง แรงโน้มถ่วงพยายามทำให้ล้ม", "pd")
    px, py = 260, 200
    th = math.radians(20)
    l = 140
    tx, ty = px + l * math.sin(th), py - l * math.cos(th)
    F.line(px, py, px, py - 160, "dsh")
    F.line(px, py, tx, ty, "w3")
    F.circle(tx, ty, 14, "bx2")
    T(F, tx + 20, ty, "m", "t")
    F.circle(px, py, 8, "bx")
    ground(F, 200, 320, py + 8)
    F.add(f'<path class="ar" d="M{px} {py - 60} A60 60 0 0 1 {f1(px + 60 * math.sin(th))} {f1(py - 60 * math.cos(th))}"/>')
    T(F, px + 14, py - 70, "θ", "a")
    T(F, (px + tx) / 2 + 12, (py + ty) / 2 + 10, "l", "t")
    arrow(F, tx, ty + 16, tx, ty + 70, "acc")
    T(F, tx + 8, ty + 60, "mg", "a")
    F.add(f'<path class="acc" d="M{px - 26} {py + 2} A26 26 0 0 1 {px + 2} {py - 26}"/>')
    T(F, px - 34, py - 16, "τ", "a", "end")
    F.text(280, 236, "ตั้งตรง (θ = 0) คือจุดสมดุลที่ไม่เสถียร", "s", "middle")
    return F.svg()


@fig("tfm-heater")
def _():
    F = Fig(560, 250, "กำลังฮีตเตอร์ P = v²/R_h เป็นพาราโบลาเทียบกับแรงดัน v ที่จุดทำงาน v0 = 100 V เส้นสัมผัสมีความชัน 2v0/R_h", "ht")
    A = Axes(F, 70, 30, 420, 180, 0, 160, 0, 1300)
    A.axes(xlabel="v (V)", ylabel="P (W)")
    Rh = 20.0
    A.plot(lambda v: v * v / Rh, "w1")
    v0 = 100
    A.plot(lambda v: v0 * v0 / Rh + 2 * v0 / Rh * (v - v0), "w2", t0=55, t1=150)
    F.dot(A.X(v0), A.Y(v0 * v0 / Rh))
    A.vline(v0, "dsh")
    for v in (0, 50, 100, 150):
        F.text(A.X(v), 228, str(v), "s", "middle")
    for p in (500, 1000):
        F.text(64, A.Y(p) + 4, str(p), "s", "end")
    F.text(A.X(112), A.Y(520) + 4, "P₀ = 500 W ที่ v₀ = 100 V", "s")
    F.text(A.X(20), A.Y(1100), "ความชัน dP/dv = 2v₀/Rₕ = 10 W/V", "a")
    return F.svg()


# ------------------------------------------------------------------ main
def lab_figs():
    """Schematic thumbnails used by the practice lab (assets/cs-tfm.js)."""
    keys = ["tfm-rc", "tfm-rl", "tfm-rlc", "tfm-rc2", "tfm-lcr", "tfm-opamp-inv", "tfm-opamp-int", "tfm-opamp-lp", "tfm-opamp-pi",
            "tfm-msd", "tfm-2mass", "tfm-rot", "tfm-gear", "tfm-motor", "tfm-thermal", "tfm-heatsink", "tfm-tank", "tfm-tank2"]
    out = {}
    for k in keys:
        svg = FIGS[k]()
        # unique marker ids inside the lab so two figures on one page do not clash
        out[k] = svg
    return out


def inject(paths):
    for p in paths:
        src = open(p, encoding="utf8").read()

        def rep(m):
            key = m.group(1)
            if key not in FIGS:
                raise SystemExit(f"unknown figure {key} in {p}")
            if m.group(2) and not FORCE:
                return m.group(0)
            return f"<!--TFIG:{key}-->" + FIGS[key]() + "<!--/TFIG-->"

        out, n = re.subn(r"<!--TFIG:([\w-]+)-->(<svg[\s\S]*?</svg>)?<!--/TFIG-->", rep, src)
        if out != src:
            open(p, "w", encoding="utf8").write(out)
        print(f"{os.path.basename(p)}: {n} figures")


FORCE = "--all" in sys.argv
if __name__ == "__main__":
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    pages = [os.path.join(root, "src/pages/learn/control-systems", f + ".html") for f in ("tf-electrical", "tf-mechanical", "tf-thermal-fluid")]
    inject([p for p in pages if os.path.exists(p)])
    js = "/* generated by scripts/tfm_figs.py — do not edit */\nwindow.TFM_FIGS = " + json.dumps(lab_figs(), ensure_ascii=False) + ";\n"
    open(os.path.join(root, "assets/cs-tfm-figs.js"), "w", encoding="utf8").write(js)
    print("assets/cs-tfm-figs.js written")
