/* Advanced integral labs (chapter 5.7–5.10). Needs mathkit.js (window.MK) and KaTeX for the formulas.
   <div class="ia-lh"  [data-preset="sin2x|cos|exp|xsin|log|trap"]>   L'Hôpital zoom lab: f, g near a; f/g vs f'/g'
   <div class="ia-imp" [data-preset="p1|exp|xexp|atan|sin|p2|ln"]>   improper integral: drag b → ∞ or ε → 0
   <div class="ia-ser" [data-fn="gauss|sinc|fs|fc"]>                 series of a nonelementary integral vs exact value
   <div class="ia-num" [data-fn="inv|gauss|sinc|circle|cubic"]>      numerical integration: every rule, shapes, error vs n */
(function () {
  "use strict";
  var MK = window.MK;
  if (!MK) return;
  var T = function (s, d) { return MK.texStr(s, d); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var fmt = function (x, s) { return isFinite(x) ? MK.sig(x, s || 6) : (x > 0 ? "∞" : x < 0 ? "−∞" : "—"); };
  var SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  var sci = function (x) { if (!isFinite(x)) return "—"; if (x === 0) return "0"; var a = Math.abs(x); if (a >= 1e-3 && a < 1e4) return MK.sig(x, 4); var p = x.toExponential(2).split("e"); return p[0] + "×10" + p[1].replace("+", "").split("").map(function (ch) { return SUP[ch] || ch; }).join(""); };
  function narrow(box) { return (box.clientWidth || window.innerWidth) < 520; }
  function onWidth(box, draw) { var was = narrow(box); window.addEventListener("resize", function () { if (narrow(box) !== was) { was = !was; draw(); } }); }
  function chips(list, key, cur) {
    return '<div class="lap-chips">' + list.map(function (p) { return '<button type="button" class="lap-chip' + (p[0] === cur ? " on" : "") + '" data-' + key + '="' + p[0] + '">' + p[1] + "</button>"; }).join("") + "</div>";
  }
  function slider(k, label, min, max, step, val) {
    return '<label class="lap-row cl-sl"><span class="lap-lbl">' + label + '</span><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output></output></label>';
  }
  function bind(box, st, draw, show) {
    $$("input[data-k]", box).forEach(function (r) {
      r.addEventListener("input", function () { st[r.getAttribute("data-k")] = +r.value; draw(); });
    });
    box.__out = function () { $$("input[data-k]", box).forEach(function (r) { r.parentNode.querySelector("output").textContent = show ? show(r.getAttribute("data-k"), +r.value) : r.value; }); };
  }
  function setOn(box, key, val) { $$("[data-" + key + "]", box).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-" + key) === val); }); }
  function simpson(f, a, b, n) { n = n || 2000; var h = (b - a) / n, s = f(a) + f(b); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }

  /* ================================================================ 1. L'Hôpital zoom */
  var LH = {
    sin2x: { n: "sin 2x / ln(1+x), x→0", a: 0, f: function (x) { return Math.sin(2 * x); }, g: function (x) { return Math.log(1 + x); }, fp: function (x) { return 2 * Math.cos(2 * x); }, gp: function (x) { return 1 / (1 + x); }, L: 2, tex: "\\lim_{x\\to0}\\frac{\\sin 2x}{\\ln(1+x)}", w: 0.8 },
    cos: { n: "(1 − cos x) / x², x→0", a: 0, f: function (x) { return 1 - Math.cos(x); }, g: function (x) { return x * x; }, fp: function (x) { return Math.sin(x); }, gp: function (x) { return 2 * x; }, L: 0.5, tex: "\\lim_{x\\to0}\\frac{1-\\cos x}{x^2}", w: 2 },
    exp: { n: "(eˣ − 1 − x) / x², x→0", a: 0, f: function (x) { return Math.exp(x) - 1 - x; }, g: function (x) { return x * x; }, fp: function (x) { return Math.exp(x) - 1; }, gp: function (x) { return 2 * x; }, L: 0.5, tex: "\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}", w: 1.5 },
    xsin: { n: "(x − sin x) / x³, x→0", a: 0, f: function (x) { return x - Math.sin(x); }, g: function (x) { return x * x * x; }, fp: function (x) { return 1 - Math.cos(x); }, gp: function (x) { return 3 * x * x; }, L: 1 / 6, tex: "\\lim_{x\\to0}\\frac{x-\\sin x}{x^3}", w: 2 },
    log: { n: "ln x / (x − 1), x→1", a: 1, f: function (x) { return Math.log(x); }, g: function (x) { return x - 1; }, fp: function (x) { return 1 / x; }, gp: function () { return 1; }, L: 1, tex: "\\lim_{x\\to1}\\frac{\\ln x}{x-1}", w: 0.8 },
    trap: { n: "กับดัก: x² sin(1/x) / sin x", a: 0, f: function (x) { return x * x * Math.sin(1 / x); }, g: function (x) { return Math.sin(x); }, fp: function (x) { return 2 * x * Math.sin(1 / x) - Math.cos(1 / x); }, gp: function (x) { return Math.cos(x); }, L: 0, tex: "\\lim_{x\\to0}\\frac{x^2\\sin(1/x)}{\\sin x}", w: 0.3, trap: true }
  };
  function initLH(box) {
    var st = { p: LH[box.dataset.preset] ? box.dataset.preset : "sin2x", k: 1 };
    box.innerHTML = chips(Object.keys(LH).map(function (k) { return [k, LH[k].n]; }), "p", st.p) +
      slider("k", "ระยะห่างจากจุด h = 10^(−k)", 0.3, 4, 0.05, 1) +
      '<div class="ia-p1"></div><div class="ia-p2"></div><div class="ia-info"></div>';
    var p1 = box.querySelector(".ia-p1"), p2 = box.querySelector(".ia-p2"), info = box.querySelector(".ia-info");
    function draw() {
      var P = LH[st.p], a = P.a, h = Math.pow(10, -st.k), x = a + h, w = P.w, nw = narrow(box), W = nw ? 400 : 680;
      var ga = P.fp(a + 1e-9), gb = P.gp(a + 1e-9);
      var fs = MK.sample(P.f, a - w, a + w, 600), gs = MK.sample(P.g, a - w, a + w, 600);
      p1.innerHTML = MK.plot({ w: W, h: nw ? 240 : 220, xmin: a - w, xmax: a + w, series: [{ pts: fs, color: "var(--accent)" }, { pts: gs, color: "var(--signal)" }].concat(P.trap ? [] : [{ pts: [[a - w, ga * -w], [a + w, ga * w]], color: "var(--accent)", width: 1, dash: "5 4" }, { pts: [[a - w, gb * -w], [a + w, gb * w]], color: "var(--signal)", width: 1, dash: "5 4" }]),
        vlines: [{ x: x, label: "x = a + h" }], marks: [{ x: x, y: P.f(x), color: "var(--accent)" }, { x: x, y: P.g(x), color: "var(--signal)" }], xlabel: "x", ylabel: "f (ส้ม) · g (น้ำเงิน)", id: MK.uid("lh1"), clip: 6 });
      var r1 = [], r2 = [], n = 900;
      for (var i = 0; i <= n; i++) { var t = a - w + 2 * w * i / n; if (Math.abs(t - a) < w * 1e-3) { r1.push([t, NaN]); r2.push([t, NaN]); continue; } r1.push([t, P.f(t) / P.g(t)]); r2.push([t, P.fp(t) / P.gp(t)]); }
      p2.innerHTML = MK.plot({ w: W, h: nw ? 220 : 190, xmin: a - w, xmax: a + w, ymin: P.L - 1.6, ymax: P.L + 1.6, series: [{ pts: r2, color: "var(--signal)", width: 1.4 }, { pts: r1, color: "var(--accent)", width: 2.4 }],
        hlines: [{ y: P.L, color: "var(--ok)", label: "ลิมิต = " + MK.sig(P.L, 4) }], vlines: [{ x: x }], marks: [{ x: x, y: P.f(x) / P.g(x), color: "var(--accent)" }], xlabel: "x", ylabel: "f/g (ส้ม) · f′/g′ (น้ำเงิน)", id: MK.uid("lh2") });
      var rows = [0.1, 0.01, 0.001, h].map(function (hh, j) { var xx = a + hh; return "<tr" + (j === 3 ? ' class="in"' : "") + "><td>" + fmt(hh, 3) + "</td><td>" + fmt(P.f(xx), 6) + "</td><td>" + fmt(P.g(xx), 6) + "</td><td><b>" + fmt(P.f(xx) / P.g(xx), 7) + "</b></td><td>" + fmt(P.fp(xx) / P.gp(xx), 7) + "</td></tr>"; }).join("");
      info.innerHTML = '<div class="lap-eq">' + T(P.tex + " = " + MK.sig(P.L, 6), true) + '</div><div class="table-wrap"><table class="lap-pt"><thead><tr><th>h</th><th>f(a+h)</th><th>g(a+h)</th><th>f/g</th><th>f′/g′</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        '<p class="lap-note">' + (P.trap ? "f/g เข้าหา 0 อย่างเรียบร้อย แต่ f′/g′ แกว่งระหว่าง −1 กับ 1 ไม่หยุด กฎของโลปิตาลจึงไม่ให้คำตอบ (เงื่อนไขข้อ 3 ไม่ผ่าน) ต้องใช้วิธีอื่น" : "ทั้งตัวเศษและตัวส่วนเข้าหา 0 พร้อมกัน (ดูกราฟบน) แต่อัตราส่วนเข้าหาค่าเดียวกับอัตราส่วนของอนุพันธ์ เส้นประคือเส้นสัมผัสที่ a: ใกล้จุดพอ กราฟแนบเส้นสัมผัส อัตราส่วนจึงเท่ากับอัตราส่วนความชัน") + "</p>";
      setOn(box, "p", st.p); box.__out();
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (b) { st.p = b.getAttribute("data-p"); draw(); } });
    bind(box, st, draw, function (k, v) { return "h = " + fmt(Math.pow(10, -v), 3); });
    onWidth(box, draw); draw();
  }

  /* ================================================================ 2. improper integrals */
  var IMP = {
    p1: { n: "1/xᵖ บน [1, ∞)", t: 1, a: 1, p: true },
    exp: { n: "e⁻ˣ บน [0, ∞)", t: 1, a: 0, f: function (x) { return Math.exp(-x); }, I: function (b) { return 1 - Math.exp(-b); }, L: 1, tex: "\\int_0^\\infty e^{-x}dx = 1" },
    xexp: { n: "x e⁻ˣ บน [0, ∞)", t: 1, a: 0, f: function (x) { return x * Math.exp(-x); }, I: function (b) { return 1 - (b + 1) * Math.exp(-b); }, L: 1, tex: "\\int_0^\\infty xe^{-x}dx = 1" },
    atan: { n: "1/(1+x²) บน [0, ∞)", t: 1, a: 0, f: function (x) { return 1 / (1 + x * x); }, I: function (b) { return Math.atan(b); }, L: Math.PI / 2, tex: "\\int_0^\\infty\\frac{dx}{1+x^2} = \\frac{\\pi}{2}" },
    sin: { n: "sin x บน [0, ∞) (แกว่ง)", t: 1, a: 0, lin: true, f: Math.sin, I: function (b) { return 1 - Math.cos(b); }, L: NaN, tex: "\\int_0^\\infty\\sin x\\,dx\\ \\text{ลู่ออก (แกว่ง)}" },
    p2: { n: "1/xᵖ บน (0, 1]", t: 2, p: true },
    ln: { n: "ln x บน (0, 1]", t: 2, f: Math.log, I: function (e) { return -1 - (e * Math.log(e) - e); }, L: -1, tex: "\\int_0^1\\ln x\\,dx = -1" }
  };
  function initImp(box) {
    var st = { k: IMP[box.dataset.preset] ? box.dataset.preset : "p1", s: 1, p: 2 };
    box.innerHTML = chips(Object.keys(IMP).map(function (k) { return [k, IMP[k].n]; }), "k", st.k) +
      slider("s", "ขอบเขต", 0, 3, 0.01, 1) + '<div class="ia-pw">' + slider("p", "กำลัง p", 0.2, 3, 0.05, 2) + "</div>" +
      '<div class="ia-p1"></div><div class="ia-p2"></div><div class="ia-info"></div>';
    var p1 = box.querySelector(".ia-p1"), p2 = box.querySelector(".ia-p2"), info = box.querySelector(".ia-info"), sIn = box.querySelector('[data-k="s"]');
    function cfg() {
      var P = IMP[st.k];
      if (!P.p) return P;
      var p = st.p, one = Math.abs(p - 1) < 1e-9;
      if (P.t === 1) return { t: 1, a: 1, f: function (x) { return Math.pow(x, -p); }, I: function (b) { return one ? Math.log(b) : (Math.pow(b, 1 - p) - 1) / (1 - p); }, L: p > 1 && !one ? 1 / (p - 1) : Infinity, tex: "\\int_1^\\infty\\frac{dx}{x^{" + MK.sig(p, 3) + "}} = " + (p > 1 && !one ? "\\frac{1}{p-1} = " + MK.sig(1 / (p - 1), 5) : "\\infty") };
      return { t: 2, f: function (x) { return Math.pow(x, -p); }, I: function (e) { return one ? -Math.log(e) : (1 - Math.pow(e, 1 - p)) / (1 - p); }, L: p < 1 ? 1 / (1 - p) : Infinity, tex: "\\int_0^1\\frac{dx}{x^{" + MK.sig(p, 3) + "}} = " + (p < 1 ? "\\frac{1}{1-p} = " + MK.sig(1 / (1 - p), 5) : "\\infty") };
    }
    function draw() {
      var P = cfg(), raw = IMP[st.k], nw = narrow(box), W = nw ? 400 : 680;
      box.querySelector(".ia-pw").hidden = !raw.p;
      sIn.max = raw.lin ? 40 : (P.t === 2 ? 6 : 3);
      if (+sIn.value > +sIn.max) { sIn.value = sIn.max; st.s = +sIn.max; }
      var lim = P.t === 1 ? (raw.lin ? st.s : Math.pow(10, st.s)) : Math.pow(10, -st.s);
      var val = P.I(lim), x0, x1, ymin, ymax, shade;
      if (P.t === 1) {
        x0 = P.a; x1 = raw.lin ? 40 : Math.max(6, Math.min(lim * 1.15, 1000)); if (!raw.lin && lim < 6) x1 = 8;
        shade = MK.sample(P.f, P.a, lim, 600);
      } else { x0 = 0; x1 = 1.05; shade = MK.sample(P.f, lim, 1, 600); }
      var curve = MK.sample(function (x) { return x <= 0 ? NaN : P.f(x); }, Math.max(x0, 1e-4), x1, 900);
      var ys = curve.map(function (q) { return q[1]; }).filter(isFinite);
      ymin = Math.min(0, Math.min.apply(null, ys)); ymax = P.t === 2 && st.k !== "ln" ? Math.min(8, Math.max.apply(null, ys)) : Math.max.apply(null, ys);
      if (st.k === "ln") { ymin = -6; ymax = 0.3; }
      p1.innerHTML = MK.plot({ w: W, h: nw ? 230 : 210, xmin: x0, xmax: x1, ymin: ymin - 0.05 * (ymax - ymin), ymax: ymax + 0.08 * (ymax - ymin), series: [{ pts: shade, color: "var(--accent)", fill: 0.22, width: 0.1 }, { pts: curve, color: "var(--accent)" }], vlines: [{ x: Math.min(lim, x1), label: P.t === 1 ? "b = " + fmt(lim, 4) : "ε = " + fmt(lim, 3) }], xlabel: "x", ylabel: "f(x)", id: MK.uid("im1") });
      var tr = [], N = 300, smax = +sIn.max;
      for (var i = 0; i <= N; i++) { var s = smax * i / N, L = P.t === 1 ? (raw.lin ? s : Math.pow(10, s)) : Math.pow(10, -s); tr.push([s, P.I(L)]); }
      var good = tr.map(function (q) { return q[1]; }).filter(isFinite), lo = Math.min.apply(null, good.concat([0])), hi = Math.max.apply(null, good.concat([isFinite(P.L) ? P.L : 0]));
      p2.innerHTML = MK.plot({ w: W, h: nw ? 210 : 180, xmin: 0, xmax: smax, ymin: lo - 0.08 * (hi - lo + 0.1), ymax: hi + 0.12 * (hi - lo + 0.1), series: [{ pts: tr, color: "var(--signal)" }], hlines: isFinite(P.L) ? [{ y: P.L, color: "var(--ok)", label: "ลิมิต " + MK.sig(P.L, 5) }] : [], marks: [{ x: st.s, y: val, color: "var(--signal)" }], xlabel: raw.lin ? "b" : (P.t === 1 ? "log₁₀ b" : "−log₁₀ ε"), ylabel: "ค่าอินทิกรัลถึงขอบเขต", id: MK.uid("im2") });
      var conv = isFinite(P.L), word = conv ? "ลู่เข้า" : (raw.lin ? "ลู่ออก (แกว่ง ไม่มีลิมิต)" : "ลู่ออก (โตไม่หยุด)");
      info.innerHTML = '<div class="lap-eq">' + T((P.t === 1 ? "\\int_{" + P.a + "}^{b}f\\,dx" : "\\int_{\\varepsilon}^{1}f\\,dx") + " = " + MK.sig(val, 7), true) + '</div><div class="lap-ans">' + T(P.tex) + " · <b>" + word + "</b></div>" +
        '<p class="lap-note">' + (P.t === 1 ? "เลื่อน b ไปทางขวา (แกนล่างเป็น log₁₀ b: ค่า 3 คือ b = 1000)" : "เลื่อนให้ ε เล็กลง (ค่า 6 คือ ε = 10⁻⁶)") + (raw.p ? " · ลองปรับ p ข้าม 1: ชนิดที่ 1 ลู่เข้าเมื่อ p > 1 ชนิดที่ 2 ลู่เข้าเมื่อ p < 1" : "") + (conv && isFinite(val) ? " · ยังห่างจากลิมิต " + sci(P.L - val) : "") + "</p>";
      setOn(box, "k", st.k); box.__out();
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b && b.tagName === "BUTTON") { st.k = b.getAttribute("data-k"); draw(); } });
    bind(box, st, draw, function (k, v) {
      if (k === "p") return "p = " + MK.sig(v, 3);
      var P = cfg(), raw = IMP[st.k];
      return P.t === 1 ? (raw.lin ? "b = " + MK.sig(v, 3) : "b = " + fmt(Math.pow(10, v), 4)) : "ε = " + fmt(Math.pow(10, -v), 3);
    });
    onWidth(box, draw); draw();
  }

  /* ================================================================ 3. series of nonelementary integrals */
  function fact(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
  var SER = {
    gauss: { n: "∫₀ˣ e^(−t²) dt", f: function (t) { return Math.exp(-t * t); }, term: function (k, x) { return Math.pow(-1, k) * Math.pow(x, 2 * k + 1) / (fact(k) * (2 * k + 1)); }, tex: "\\sum_{n}\\frac{(-1)^n x^{2n+1}}{n!\\,(2n+1)}" },
    sinc: { n: "Si(x) = ∫₀ˣ sin t / t dt", f: function (t) { return t === 0 ? 1 : Math.sin(t) / t; }, term: function (k, x) { return Math.pow(-1, k) * Math.pow(x, 2 * k + 1) / (fact(2 * k + 1) * (2 * k + 1)); }, tex: "\\sum_{n}\\frac{(-1)^n x^{2n+1}}{(2n+1)!\\,(2n+1)}" },
    fs: { n: "S(x) = ∫₀ˣ sin(t²) dt", f: function (t) { return Math.sin(t * t); }, term: function (k, x) { return Math.pow(-1, k) * Math.pow(x, 4 * k + 3) / (fact(2 * k + 1) * (4 * k + 3)); }, tex: "\\sum_{n}\\frac{(-1)^n x^{4n+3}}{(2n+1)!\\,(4n+3)}" },
    fc: { n: "C(x) = ∫₀ˣ cos(t²) dt", f: function (t) { return Math.cos(t * t); }, term: function (k, x) { return Math.pow(-1, k) * Math.pow(x, 4 * k + 1) / (fact(2 * k) * (4 * k + 1)); }, tex: "\\sum_{n}\\frac{(-1)^n x^{4n+1}}{(2n)!\\,(4n+1)}" }
  };
  function initSer(box) {
    var st = { fn: SER[box.dataset.fn] ? box.dataset.fn : "gauss", x: 1, N: 3 };
    box.innerHTML = chips(Object.keys(SER).map(function (k) { return [k, SER[k].n]; }), "fn", st.fn) +
      slider("x", "ขอบบน x", 0.1, 4, 0.05, 1) + slider("N", "จำนวนพจน์ N", 1, 20, 1, 3) +
      '<div class="ia-p1"></div><div class="ia-info"></div>';
    var p1 = box.querySelector(".ia-p1"), info = box.querySelector(".ia-info");
    function exact(P, x) { return x === 0 ? 0 : simpson(P.f, 0, x, 2000); }
    function part(P, x, N) { var s = 0; for (var k = 0; k < N; k++) s += P.term(k, x); return s; }
    function draw() {
      var P = SER[st.fn], nw = narrow(box), W = nw ? 400 : 680;
      var ex = [], ps = [], fi = [];
      for (var i = 0; i <= 160; i++) { var x = 4 * i / 160; ex.push([x, exact(P, x)]); ps.push([x, part(P, x, st.N)]); fi.push([x, P.f(x)]); }
      p1.innerHTML = MK.plot({ w: W, h: nw ? 280 : 260, xmin: 0, xmax: 4, ymin: -1.2, ymax: 2.2, series: [{ pts: fi, color: "var(--ink-3)", width: 1.2, dash: "2 4" }, { pts: ex, color: "var(--accent)", width: 2.6 }, { pts: ps, color: "var(--signal)", width: 2, dash: "7 4" }],
        vlines: [{ x: st.x }], marks: [{ x: st.x, y: exact(P, st.x), color: "var(--accent)" }, { x: st.x, y: part(P, st.x, st.N), color: "var(--signal)", open: true }], xlabel: "x", ylabel: "ค่าจริง (ส้ม) · อนุกรม N พจน์ (น้ำเงินประ) · ตัวถูกอินทิเกรต (เทา)", id: MK.uid("sr") });
      var E = exact(P, st.x), S = part(P, st.x, st.N), nx = Math.abs(P.term(st.N, st.x));
      var rows = [], k;
      for (k = 0; k < Math.min(st.N, 8); k++) rows.push("<tr><td>" + k + "</td><td>" + fmt(P.term(k, st.x), 8) + "</td><td>" + fmt(part(P, st.x, k + 1), 9) + "</td></tr>");
      if (st.N > 8) rows.push('<tr><td colspan="3">… ' + (st.N - 8) + " พจน์ถัดไป</td></tr>");
      info.innerHTML = '<div class="lap-eq">' + T(P.tex, true) + '</div><div class="lap-ans">ค่าจริง ' + fmt(E, 9) + " · อนุกรม " + st.N + " พจน์ " + fmt(S, 9) + " · ผิด <b>" + sci(S - E) + "</b> · พจน์ถัดไป (ขอบเขตความผิด) " + sci(nx) + '</div><div class="table-wrap"><table class="lap-pt"><thead><tr><th>n</th><th>พจน์ที่ n</th><th>ผลรวมถึงพจน์นี้</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>" +
        '<p class="lap-note">ใกล้ x = 0 พจน์เล็กลงเร็วมาก ไม่กี่พจน์ก็แม่น · เมื่อ x ใหญ่ พจน์แรก ๆ กลับโตขึ้นก่อนแล้วจึงเล็กลง ต้องใช้พจน์มาก และผลรวมของพจน์ใหญ่ที่สลับเครื่องหมายทำให้เสียความแม่นจากการปัดเศษ โปรแกรมจริงจึงเปลี่ยนไปใช้สูตรอื่นเมื่อ x ใหญ่</p>';
      setOn(box, "fn", st.fn); box.__out();
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-fn]"); if (b && b.tagName === "BUTTON") { st.fn = b.getAttribute("data-fn"); draw(); } });
    bind(box, st, draw);
    onWidth(box, draw); draw();
  }

  /* ================================================================ 4. numerical integration */
  var NF = {
    inv: { n: "1/x บน [1, 2]", f: function (x) { return 1 / x; }, a: 1, b: 2, ex: Math.LN2, tex: "\\int_1^2\\frac{dx}{x} = \\ln 2" },
    gauss: { n: "e^(−x²) บน [0, 1]", f: function (x) { return Math.exp(-x * x); }, a: 0, b: 1, ex: 0.746824132812427, tex: "\\int_0^1e^{-x^2}dx" },
    sinc: { n: "sin x / x บน [0, π]", f: function (x) { return x === 0 ? 1 : Math.sin(x) / x; }, a: 0, b: Math.PI, ex: 1.851937051982466, tex: "\\int_0^\\pi\\frac{\\sin x}{x}dx = \\operatorname{Si}(\\pi)" },
    circle: { n: "√(1 − x²) บน [0, 1]", f: function (x) { return Math.sqrt(Math.max(0, 1 - x * x)); }, a: 0, b: 1, ex: Math.PI / 4, tex: "\\int_0^1\\sqrt{1-x^2}\\,dx = \\frac{\\pi}{4}" },
    cubic: { n: "x³ บน [0, 2]", f: function (x) { return x * x * x; }, a: 0, b: 2, ex: 4, tex: "\\int_0^2x^3dx = 4" }
  };
  var GL = { 2: [[-1 / Math.sqrt(3), 1], [1 / Math.sqrt(3), 1]], 3: [[-Math.sqrt(0.6), 5 / 9], [0, 8 / 9], [Math.sqrt(0.6), 5 / 9]] };
  var METH = [["L", "ซ้าย"], ["R", "ขวา"], ["M", "จุดกึ่งกลาง"], ["T", "คางหมู"], ["S", "ซิมป์สัน 1/3"], ["S38", "ซิมป์สัน 3/8"], ["G2", "เกาส์ 2 จุด"], ["G3", "เกาส์ 3 จุด"]];
  var MCOL = { L: "#9b59b6", R: "#9b59b6", M: "#d4a017", T: "var(--signal)", S: "var(--accent)", S38: "#c0392b", G2: "var(--ok)", G3: "var(--ok)" };
  function fixN(m, n) { if (m === "S") return n % 2 ? n + 1 : n; if (m === "S38") return Math.max(3, Math.ceil(n / 3) * 3); return n; }
  function rule(m, f, a, b, n) {
    n = fixN(m, n);
    var h = (b - a) / n, s = 0, i, j;
    if (m === "L") { for (i = 0; i < n; i++) s += f(a + i * h); return { v: s * h, ev: n }; }
    if (m === "R") { for (i = 1; i <= n; i++) s += f(a + i * h); return { v: s * h, ev: n }; }
    if (m === "M") { for (i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return { v: s * h, ev: n }; }
    if (m === "T") { s = (f(a) + f(b)) / 2; for (i = 1; i < n; i++) s += f(a + i * h); return { v: s * h, ev: n + 1 }; }
    if (m === "S") { s = f(a) + f(b); for (i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return { v: s * h / 3, ev: n + 1 }; }
    if (m === "S38") { s = f(a) + f(b); for (i = 1; i < n; i++) s += (i % 3 ? 3 : 2) * f(a + i * h); return { v: 3 * h / 8 * s, ev: n + 1 }; }
    var G = GL[m === "G2" ? 2 : 3];
    for (i = 0; i < n; i++) { var A = a + i * h, B = A + h; for (j = 0; j < G.length; j++) s += h / 2 * G[j][1] * f(h / 2 * G[j][0] + (A + B) / 2); }
    return { v: s, ev: n * G.length };
  }
  function lagr(xs, ys) { return function (t) { var s = 0; for (var i = 0; i < xs.length; i++) { var p = ys[i]; for (var j = 0; j < xs.length; j++) if (j !== i) p *= (t - xs[j]) / (xs[i] - xs[j]); s += p; } return s; }; }
  function initNum(box) {
    var st = { fn: NF[box.dataset.fn] ? box.dataset.fn : "inv", m: "S", n: 4 };
    box.innerHTML = chips(Object.keys(NF).map(function (k) { return [k, NF[k].n]; }), "fn", st.fn) + chips(METH, "m", st.m) +
      slider("n", "จำนวนช่วง n", 1, 64, 1, 4) + '<div class="ia-p1"></div><div class="ia-p2"></div><div class="ia-info"></div>';
    var p1 = box.querySelector(".ia-p1"), p2 = box.querySelector(".ia-p2"), info = box.querySelector(".ia-info");
    function draw() {
      var P = NF[st.fn], f = P.f, a = P.a, b = P.b, n = fixN(st.m, st.n), h = (b - a) / n, nw = narrow(box), W = nw ? 400 : 680;
      var shapes = [], marks = [], i, col = MCOL[st.m], show = n <= 40;
      if (show) for (i = 0; i < n; i++) {
        var A = a + i * h, B = A + h, y;
        if (st.m === "L" || st.m === "R" || st.m === "M") { y = f(st.m === "L" ? A : st.m === "R" ? B : (A + B) / 2); shapes.push({ pts: [[A, y], [B, y]], color: col, fill: 0.16, width: 1.2 }); shapes.push({ pts: [[A, 0], [A, y]], color: col, width: 1 }); }
        else if (st.m === "T") shapes.push({ pts: [[A, f(A)], [B, f(B)]], color: col, fill: 0.16, width: 1.4 });
        else if (st.m === "G2" || st.m === "G3") { GL[st.m === "G2" ? 2 : 3].forEach(function (g) { var xx = h / 2 * g[0] + (A + B) / 2; marks.push({ x: xx, y: f(xx), color: col, r: 3.5 }); }); shapes.push({ pts: [[A, 0], [A, 0.0001]], color: col, width: 0.6 }); }
      }
      if (show && (st.m === "S" || st.m === "S38")) {
        var k = st.m === "S" ? 2 : 3;
        for (i = 0; i < n; i += k) { var xs = [], ys = []; for (var j = 0; j <= k; j++) { xs.push(a + (i + j) * h); ys.push(f(a + (i + j) * h)); } shapes.push({ pts: MK.sample(lagr(xs, ys), xs[0], xs[k], 40), color: col, fill: 0.16, width: 1.6, dash: "6 3" }); }
      }
      if (show && (st.m === "T" || st.m === "S" || st.m === "S38")) for (i = 0; i <= n; i++) { marks.push({ x: a + i * h, y: f(a + i * h), color: col, r: 3 }); shapes.push({ pts: [[a + i * h, 0], [a + i * h, f(a + i * h)]], color: col, width: 0.8 }); }
      var cur = MK.sample(f, a, b, 500), ymax = Math.max.apply(null, cur.map(function (q) { return q[1]; }));
      p1.innerHTML = MK.plot({ w: W, h: nw ? 240 : 220, xmin: a - 0.03 * (b - a), xmax: b + 0.03 * (b - a), ymin: 0, ymax: ymax * 1.12, series: shapes.concat([{ pts: cur, color: "var(--ink)", width: 2.2 }]), marks: marks, xlabel: "x", ylabel: "f(x) และรูปที่ใช้ประมาณ", id: MK.uid("nm1") });
      var ns = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256], series = [], ptsCur = [];
      METH.forEach(function (mm) {
        var pts = [], seen = {};
        ns.forEach(function (nn) { var N2 = fixN(mm[0], nn); if (seen[N2]) return; seen[N2] = 1; var e = Math.abs(rule(mm[0], f, a, b, N2).v - P.ex); if (e > 1e-15) pts.push([Math.log10(N2), Math.log10(e)]); });
        series.push({ pts: pts, color: MCOL[mm[0]], width: mm[0] === st.m ? 3 : 1, dash: mm[0] === st.m ? null : "3 3" });
      });
      var r = rule(st.m, f, a, b, n), err = r.v - P.ex;
      var leg = '<p class="ia-leg">' + METH.map(function (q) { return '<span style="color:' + MCOL[q[0]] + '">━ ' + q[1] + "</span>"; }).join(" ") + "</p>";
      p2.innerHTML = leg + MK.plot({ w: W, h: nw ? 230 : 210, xmin: 0, xmax: Math.log10(256), ymin: -16, ymax: 0.5, series: series, marks: Math.abs(err) > 1e-15 ? [{ x: Math.log10(n), y: Math.log10(Math.abs(err)), color: MCOL[st.m] }] : [], xlabel: "log₁₀ n", ylabel: "log₁₀ |ผิด| (เส้นหนา = วิธีที่เลือก)", id: MK.uid("nm2") });
      info.innerHTML = '<div class="lap-eq">' + T(P.tex + (st.fn === "inv" || st.fn === "circle" || st.fn === "cubic" ? " = " : "\\approx ") + MK.sig(P.ex, 10), true) + '</div><div class="lap-ans">' + METH.filter(function (q) { return q[0] === st.m; })[0][1] + " n = " + n + (n !== st.n ? " (ปรับให้ใช้ได้กับวิธีนี้)" : "") + " · ค่า " + fmt(r.v, 10) + " · ผิด <b>" + sci(err) + "</b> · คำนวณ f " + r.ev + " ครั้ง</div>" +
        '<p class="lap-note">' + (st.fn === "circle" ? "√(1 − x²) มีอนุพันธ์พุ่งที่ x = 1 เส้นของทุกวิธีจึงลาดน้อยกว่าทฤษฎี ซิมป์สันและเกาส์เสียความได้เปรียบไปมาก" : st.fn === "cubic" ? "x³ เป็นดีกรีสาม: ซิมป์สัน 3/8 และเกาส์ 2 จุดตรงเป๊ะทุก n (ความผิดเป็นศูนย์ จึงไม่มีจุดบนกราฟ)" : "เส้นในกราฟล่างยิ่งชันยิ่งลู่เข้าเร็ว: ซ้าย/ขวา ชัน −1 คางหมู/จุดกึ่งกลาง −2 ซิมป์สัน −4 เกาส์ 2 จุด −4 เกาส์ 3 จุด −6 · พื้นราว 10⁻¹⁵ คือขีดจำกัดของเลขทศนิยมในคอมพิวเตอร์") + "</p>";
      setOn(box, "fn", st.fn); setOn(box, "m", st.m); box.__out();
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-fn],button[data-m]"); if (!b) return;
      if (b.hasAttribute("data-fn")) st.fn = b.getAttribute("data-fn"); else st.m = b.getAttribute("data-m");
      draw();
    });
    bind(box, st, draw);
    onWidth(box, draw); draw();
  }

  var INIT = { "ia-lh": initLH, "ia-imp": initImp, "ia-ser": initSer, "ia-num": initNum };
  function boot() {
    Object.keys(INIT).forEach(function (cls) {
      $$("div." + cls).forEach(function (box) {
        if (box.__ia) return; box.__ia = true;
        box.classList.add("cl-lab");
        try { INIT[cls](box); } catch (e) { box.innerHTML = '<p class="lap-err">แล็บโหลดไม่สำเร็จ: ' + MK.esc(e.message) + "</p>"; if (window.console) console.error(e); }
      });
    });
  }
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot(); }
  if (typeof module !== "undefined" && module.exports) module.exports = { rule: rule, NF: NF, SER: SER, IMP: IMP, LH: LH };
})();
