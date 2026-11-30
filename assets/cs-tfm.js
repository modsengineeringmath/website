/* Transfer-function modeling lab for the control-systems "sheet 3" pages (tf-electrical, tf-mechanical, tf-thermal-fluid).
 *   <div class="tfm-lab" data-group="elec|mech|therm|all" data-sys="rc,rlc,…"></div>
 * Two modes: explore (sliders → derivation with numbers, G(s), standard form, poles/zeros, step response)
 * and practice (random system and values → the student types G(s) → checked by comparing G(jω) at many frequencies).
 * Needs assets/cs-core.js (window.CS: parseTF, roots, stepResponse), assets/cs-tfm-figs.js (window.TFM_FIGS) and,
 * for nicer maths, assets/vendor/katex.min.js. The SYSTEMS table below is the single source of truth: every G(s) is
 * built from the same parameters the derivation prints. Node can require this file to test SYSTEMS (no DOM needed). */
(function (global) {
  "use strict";
  var CS = global.CS;

  /* ------------------------------------------------------------ number formatting */
  function sig(x, n) {
    if (x === 0 || !isFinite(x)) return String(x);
    var s = Number(x.toPrecision(n || 4));
    return String(s);
  }
  /* TeX number: 0.1, 1000, 2.5\times10^{-6} */
  function tn(x, n) {
    if (!isFinite(x)) return "\\infty";
    if (x === 0) return "0";
    var a = Math.abs(x), neg = x < 0 ? "-" : "";
    if (a >= 1e-3 && a < 1e5) return neg + sig(a, n || 4);
    var e = Math.floor(Math.log10(a)), m = a / Math.pow(10, e);
    m = Number(m.toPrecision(n || 4));
    if (m >= 10) { m /= 10; e += 1; }
    return neg + (m === 1 ? "" : m + "\\times") + "10^{" + e + "}";
  }
  /* plain text number for inputs/readouts */
  function pn(x, n) {
    if (!isFinite(x)) return "∞";
    if (x === 0) return "0";
    var a = Math.abs(x);
    if (a >= 1e-3 && a < 1e5) return sig(x, n || 4).replace("-", "−");
    return x.toExponential((n || 3) - 1).replace("e", "×10^").replace("+", "").replace(/-/g, "−");
  }
  /* polynomial in s as TeX, highest power first; drops zero terms */
  function polyTex(p, v) {
    v = v || "s";
    var out = "", n = p.length - 1, first = true;
    for (var i = 0; i < p.length; i++) {
      var c = p[i], pw = n - i;
      if (Math.abs(c) < 1e-300) continue;
      var a = Math.abs(c), cs = (Math.abs(a - 1) < 1e-12 && pw > 0) ? "" : tn(a);
      var term = cs + (pw > 0 ? v + (pw > 1 ? "^{" + pw + "}" : "") : "");
      if (first) out += (c < 0 ? "-" : "") + term;
      else out += (c < 0 ? " - " : " + ") + term;
      first = false;
    }
    return out || "0";
  }
  function fracTex(N, D, lead) { return (lead || "") + "\\dfrac{" + polyTex(N) + "}{" + polyTex(D) + "}"; }
  function trim(p) { var i = 0; while (i < p.length - 1 && Math.abs(p[i]) < 1e-300) i++; return p.slice(i); }
  function pmul(a, b) { var r = []; for (var i = 0; i < a.length + b.length - 1; i++) r.push(0); for (i = 0; i < a.length; i++) for (var j = 0; j < b.length; j++) r[i + j] += a[i] * b[j]; return r; }
  function padd(a, b) { var n = Math.max(a.length, b.length), r = []; for (var i = 0; i < n; i++) r.push((a[i - n + a.length] || 0) + (b[i - n + b.length] || 0)); return r; }
  function pscale(a, k) { return a.map(function (c) { return c * k; }); }

  /* ------------------------------------------------------------ the systems */
  // param: k key, l label (TeX), u display unit (TeX), m multiplier display→SI, d default (display), min/max (display), log slider, pr practice values (display)
  function P(k, l, u, m, d, min, max, pr, log) { return { k: k, l: l, u: u, m: m, d: d, min: min, max: max, pr: pr, log: log !== false }; }
  var GROUPS = { elec: "วงจรไฟฟ้า (ชีท 3.1)", mech: "กลไกและมอเตอร์ (ชีท 3.2)", therm: "ความร้อนและของไหล (ชีท 3.3)" };
  var SYSTEMS = [
    {
      id: "rc", g: "elec", name: "วงจร RC", fig: "tfm-rc", page: "/learn/control-systems/tf-electrical/#ex-rc",
      params: [P("R", "R", "\\text{k}\\Omega", 1e3, 10, 0.1, 100, [1, 2, 4.7, 10, 22, 47]), P("C", "C", "\\mu\\text{F}", 1e-6, 10, 0.1, 1000, [1, 2.2, 10, 22, 47, 100])],
      outs: [{ k: "vc", l: "V_C(s)/V_i(s)" }, { k: "vr", l: "V_R(s)/V_i(s)" }],
      tf: function (p, o) { var a = p.R * p.C; return o === "vr" ? { N: [a, 0], D: [a, 1] } : { N: [1], D: [a, 1] }; },
      sym: function (o) { return o === "vr" ? "\\dfrac{RCs}{RCs + 1}" : "\\dfrac{1}{RCs + 1}"; },
      steps: function (p, o) {
        var a = p.R * p.C;
        return [
          "เปลี่ยนชิ้นส่วนเป็นอิมพีแดนซ์: \\(Z_R = R\\), \\(Z_C = \\tfrac{1}{sC}\\) วงจรเป็นตัวแบ่งแรงดัน",
          o === "vr" ? "\\(\\dfrac{V_R}{V_i} = \\dfrac{R}{R + \\frac{1}{sC}}\\) คูณบนล่างด้วย \\(sC\\) → \\(\\dfrac{RCs}{RCs + 1}\\)"
                     : "\\(\\dfrac{V_C}{V_i} = \\dfrac{\\frac{1}{sC}}{R + \\frac{1}{sC}}\\) คูณบนล่างด้วย \\(sC\\) → \\(\\dfrac{1}{RCs + 1}\\)",
          "แทนค่า \\(RC = (" + tn(p.R) + ")(" + tn(p.C) + ") = " + tn(a) + "\\) s",
          "ตรวจ: \\(s = 0\\) → " + (o === "vr" ? "0 (C ขาด ไม่มีกระแส)" : "1 (C ขาด \\(v_C = v_i\\))") + " · \\(s \\to \\infty\\) → " + (o === "vr" ? "1" : "0")
        ];
      }
    },
    {
      id: "rl", g: "elec", name: "วงจร RL", fig: "tfm-rl", page: "/learn/control-systems/tf-electrical/#ex-rl",
      params: [P("R", "R", "\\Omega", 1, 10, 0.5, 1000, [2, 5, 10, 20, 50, 100]), P("L", "L", "\\text{mH}", 1e-3, 500, 1, 5000, [10, 20, 50, 100, 200, 500])],
      outs: [{ k: "vr", l: "V_R(s)/V_i(s)" }, { k: "i", l: "I(s)/V_i(s)" }, { k: "vl", l: "V_L(s)/V_i(s)" }],
      tf: function (p, o) { var D = [p.L, p.R]; return o === "i" ? { N: [1], D: D } : o === "vl" ? { N: [p.L, 0], D: D } : { N: [p.R], D: D }; },
      sym: function (o) { return o === "i" ? "\\dfrac{1}{Ls + R}" : o === "vl" ? "\\dfrac{Ls}{Ls + R}" : "\\dfrac{R}{Ls + R}"; },
      steps: function (p, o) {
        return [
          "อิมพีแดนซ์รวม \\(Z = R + sL\\) กระแส \\(I = \\dfrac{V_i}{Ls + R}\\)",
          o === "i" ? "เอาต์พุตคือกระแสเลย: \\(\\dfrac{I}{V_i} = \\dfrac{1}{Ls + R}\\) (หน่วย A/V)" : o === "vl" ? "\\(V_L = sL\\cdot I\\) → \\(\\dfrac{V_L}{V_i} = \\dfrac{Ls}{Ls + R}\\)" : "\\(V_R = R\\cdot I\\) → \\(\\dfrac{V_R}{V_i} = \\dfrac{R}{Ls + R}\\)",
          "แทนค่า \\(L = " + tn(p.L) + "\\) H, \\(R = " + tn(p.R) + "\\ \\Omega\\) · ค่าคงเวลา \\(\\tau = L/R = " + tn(p.L / p.R) + "\\) s",
          "ตรวจ: \\(s = 0\\) (L ลัด) → " + (o === "i" ? "\\(1/R\\)" : o === "vl" ? "0" : "1")
        ];
      }
    },
    {
      id: "rlc", g: "elec", name: "วงจร RLC อนุกรม", fig: "tfm-rlc", page: "/learn/control-systems/tf-electrical/#rlc",
      params: [P("R", "R", "\\Omega", 1, 10, 0.5, 500, [2, 5, 10, 20, 40, 100]), P("L", "L", "\\text{mH}", 1e-3, 10, 0.1, 1000, [1, 10, 20, 50, 100]), P("C", "C", "\\mu\\text{F}", 1e-6, 100, 0.1, 1000, [1, 10, 47, 100, 220])],
      outs: [{ k: "vc", l: "V_C(s)/V_i(s)" }, { k: "vr", l: "V_R(s)/V_i(s)" }, { k: "vl", l: "V_L(s)/V_i(s)" }, { k: "i", l: "I(s)/V_i(s)" }],
      tf: function (p, o) {
        var D = [p.L * p.C, p.R * p.C, 1];
        return { N: o === "vr" ? [p.R * p.C, 0] : o === "vl" ? [p.L * p.C, 0, 0] : o === "i" ? [p.C, 0] : [1], D: D };
      },
      sym: function (o) { var d = "LCs^2 + RCs + 1"; return "\\dfrac{" + (o === "vr" ? "RCs" : o === "vl" ? "LCs^2" : o === "i" ? "Cs" : "1") + "}{" + d + "}"; },
      steps: function (p, o) {
        return [
          "กระแสเดียวกันไหลผ่านทุกตัว: \\(I = \\dfrac{V_i}{R + sL + \\frac{1}{sC}} = \\dfrac{sC\\,V_i}{LCs^2 + RCs + 1}\\)",
          "เอาต์พุต = อิมพีแดนซ์ของตัวนั้น × I: " + (o === "vr" ? "\\(V_R = R\\,I\\)" : o === "vl" ? "\\(V_L = sL\\,I\\)" : o === "i" ? "ใช้ I ตรง ๆ" : "\\(V_C = \\tfrac{1}{sC}I\\)") + " → \\(G(s) = " + SYS.rlc.sym(o) + "\\)",
          "แทนค่า \\(LC = " + tn(p.L * p.C) + "\\), \\(RC = " + tn(p.R * p.C) + "\\)",
          "\\(\\omega_n = 1/\\sqrt{LC} = " + tn(1 / Math.sqrt(p.L * p.C)) + "\\) rad/s · \\(\\zeta = \\tfrac R2\\sqrt{C/L} = " + tn(p.R / 2 * Math.sqrt(p.C / p.L), 3) + "\\)"
        ];
      }
    },
    {
      id: "rc2", g: "elec", name: "RC สองชั้น (มีผลการโหลด)", fig: "tfm-rc2", page: "/learn/control-systems/tf-electrical/#ex-rc2",
      params: [P("R1", "R_1", "\\text{k}\\Omega", 1e3, 1, 0.1, 100, [1, 2, 5, 10]), P("C1", "C_1", "\\mu\\text{F}", 1e-6, 100, 1, 1000, [10, 22, 47, 100]), P("R2", "R_2", "\\text{k}\\Omega", 1e3, 1, 0.1, 100, [1, 2, 5, 10]), P("C2", "C_2", "\\mu\\text{F}", 1e-6, 100, 1, 1000, [10, 22, 47, 100])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [1], D: [p.R1 * p.C1 * p.R2 * p.C2, p.R1 * p.C1 + p.R2 * p.C2 + p.R1 * p.C2, 1] }; },
      sym: function () { return "\\dfrac{1}{R_1C_1R_2C_2s^2 + (R_1C_1 + R_2C_2 + R_1C_2)s + 1}"; },
      steps: function (p) {
        var a = p.R1 * p.C1, b = p.R2 * p.C2, c = p.R1 * p.C2;
        return [
          "KCL ที่โหนด \\(V_1\\): \\(\\frac{V_1 - V_i}{R_1} + sC_1V_1 + \\frac{V_1 - V_o}{R_2} = 0\\) · ที่โหนด \\(V_o\\): \\(\\frac{V_o - V_1}{R_2} + sC_2V_o = 0\\)",
          "จากโหนดหลัง \\(V_1 = (R_2C_2s + 1)V_o\\) แทนในสมการแรกแล้วคูณด้วย \\(R_1\\) → \\(G(s) = " + SYS.rc2.sym() + "\\)",
          "แทนค่า \\(R_1C_1 = " + tn(a) + "\\), \\(R_2C_2 = " + tn(b) + "\\), \\(R_1C_2 = " + tn(c) + "\\) (พจน์โหลด)",
          "เทียบคำตอบที่ผิดถ้าคูณสองชั้นตรง ๆ: ตัวส่วน \\(" + polyTex([a * b, a + b, 1]) + "\\) ขาดพจน์ \\(R_1C_2 s\\)"
        ];
      }
    },
    {
      id: "lcr", g: "elec", name: "วงจรกรอง LC ของบั๊ก (มีโหลด R)", fig: "tfm-lcr", page: "/learn/control-systems/tf-electrical/#lc-filter",
      params: [P("L", "L", "\\mu\\text{H}", 1e-6, 100, 1, 2000, [22, 47, 100, 220]), P("C", "C", "\\mu\\text{F}", 1e-6, 100, 1, 2000, [47, 100, 220, 470]), P("R", "R", "\\Omega", 1, 5, 0.1, 100, [1, 2, 5, 10, 20])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [1], D: [p.L * p.C, p.L / p.R, 1] }; },
      sym: function () { return "\\dfrac{1}{LCs^2 + \\frac{L}{R}s + 1}"; },
      steps: function (p) {
        return [
          "ขาล่างคือ \\(R \\parallel \\tfrac{1}{sC} = \\dfrac{R}{RCs + 1}\\)",
          "ตัวแบ่งแรงดันกับ \\(sL\\): \\(\\dfrac{V_o}{V_i} = \\dfrac{\\frac{R}{RCs+1}}{sL + \\frac{R}{RCs+1}} = " + SYS.lcr.sym() + "\\)",
          "แทนค่า \\(LC = " + tn(p.L * p.C) + "\\), \\(L/R = " + tn(p.L / p.R) + "\\)",
          "\\(\\omega_n = " + tn(1 / Math.sqrt(p.L * p.C)) + "\\) rad/s · \\(\\zeta = \\tfrac{1}{2R}\\sqrt{L/C} = " + tn(Math.sqrt(p.L / p.C) / (2 * p.R), 3) + "\\)"
        ];
      }
    },
    {
      id: "opamp-inv", g: "elec", name: "ออปแอมป์ขยายกลับเฟส", fig: "tfm-opamp-inv", page: "/learn/control-systems/tf-electrical/#opamp",
      params: [P("R1", "R_1", "\\text{k}\\Omega", 1e3, 10, 1, 1000, [1, 2, 10, 22]), P("R2", "R_2", "\\text{k}\\Omega", 1e3, 47, 1, 1000, [10, 22, 47, 100])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [-p.R2 / p.R1], D: [1] }; },
      sym: function () { return "-\\dfrac{R_2}{R_1}"; },
      steps: function (p) {
        return ["กราวด์เสมือน \\(V_- = 0\\) และไม่มีกระแสเข้าขาลบ: \\(\\dfrac{V_i}{Z_i} = -\\dfrac{V_o}{Z_f}\\)", "\\(Z_i = R_1,\\ Z_f = R_2\\) → \\(G = -R_2/R_1 = " + tn(-p.R2 / p.R1) + "\\) (อันดับศูนย์ ไม่มีขั้ว)"];
      }
    },
    {
      id: "opamp-int", g: "elec", name: "ออปแอมป์อินทิเกรเตอร์", fig: "tfm-opamp-int", page: "/learn/control-systems/tf-electrical/#opamp",
      params: [P("R", "R", "\\text{k}\\Omega", 1e3, 10, 1, 1000, [1, 10, 22, 47, 100]), P("C", "C", "\\mu\\text{F}", 1e-6, 1, 0.01, 100, [0.1, 1, 2.2, 10])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [-1], D: [p.R * p.C, 0] }; },
      sym: function () { return "-\\dfrac{1}{RCs}"; },
      steps: function (p) {
        return ["สูตรออปแอมป์กลับเฟส \\(G = -Z_f/Z_i\\)", "\\(Z_i = R\\), \\(Z_f = \\tfrac{1}{sC}\\) → \\(G = -\\dfrac{1}{RCs}\\)", "แทนค่า \\(RC = " + tn(p.R * p.C) + "\\) s · ขั้วที่ \\(s = 0\\) (อินทิเกรเตอร์ เอาต์พุตไต่ขึ้นเรื่อย ๆ จนอิ่มตัว)"];
      }
    },
    {
      id: "opamp-lp", g: "elec", name: "ออปแอมป์กรองผ่านต่ำ (R₂ ∥ C)", fig: "tfm-opamp-lp", page: "/learn/control-systems/tf-electrical/#ex-opamp",
      params: [P("R1", "R_1", "\\text{k}\\Omega", 1e3, 10, 1, 1000, [1, 10, 22, 47]), P("R2", "R_2", "\\text{k}\\Omega", 1e3, 100, 1, 1000, [10, 47, 100, 220]), P("C", "C", "\\mu\\text{F}", 1e-6, 0.1, 0.001, 100, [0.01, 0.1, 1])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [-p.R2 / p.R1], D: [p.R2 * p.C, 1] }; },
      sym: function () { return "-\\dfrac{R_2/R_1}{R_2Cs + 1}"; },
      steps: function (p) {
        return ["\\(Z_f = R_2 \\parallel \\tfrac{1}{sC} = \\dfrac{R_2}{R_2Cs + 1}\\), \\(Z_i = R_1\\)", "\\(G = -\\dfrac{Z_f}{Z_i} = " + SYS["opamp-lp"].sym() + "\\)", "แทนค่า \\(R_2/R_1 = " + tn(p.R2 / p.R1) + "\\), \\(R_2C = " + tn(p.R2 * p.C) + "\\) s · ความถี่มุม \\(" + tn(1 / (p.R2 * p.C)) + "\\) rad/s"];
      }
    },
    {
      id: "opamp-pi", g: "elec", name: "ตัวควบคุม PI ด้วยออปแอมป์", fig: "tfm-opamp-pi", page: "/learn/control-systems/tf-electrical/#M24",
      params: [P("R1", "R_1", "\\text{k}\\Omega", 1e3, 10, 1, 1000, [1, 10, 20, 47]), P("R2", "R_2", "\\text{k}\\Omega", 1e3, 100, 1, 1000, [10, 22, 47, 100]), P("C", "C", "\\mu\\text{F}", 1e-6, 1, 0.01, 100, [0.1, 1, 10])],
      outs: [{ k: "vo", l: "V_o(s)/V_i(s)" }],
      tf: function (p) { return { N: [-p.R2 * p.C, -1], D: [p.R1 * p.C, 0] }; },
      sym: function () { return "-\\dfrac{R_2Cs + 1}{R_1Cs}"; },
      steps: function (p) {
        return ["\\(Z_f = R_2 + \\tfrac{1}{sC} = \\dfrac{R_2Cs + 1}{sC}\\), \\(Z_i = R_1\\)", "\\(G = -\\dfrac{Z_f}{Z_i} = " + SYS["opamp-pi"].sym() + " = -\\Big(\\dfrac{R_2}{R_1} + \\dfrac{1}{R_1C\\,s}\\Big)\\)", "แทนค่า \\(K_p = R_2/R_1 = " + tn(p.R2 / p.R1) + "\\), \\(K_i = 1/(R_1C) = " + tn(1 / (p.R1 * p.C)) + "\\ \\text{s}^{-1}\\)"];
      }
    },
    /* ---------------- mechanical */
    {
      id: "msd", g: "mech", name: "มวล–สปริง–ดัมเปอร์", fig: "tfm-msd", page: "/learn/control-systems/tf-mechanical/#msd",
      params: [P("m", "m", "\\text{kg}", 1, 1, 0.1, 100, [0.5, 1, 2, 4, 5]), P("b", "b", "\\text{N}\\cdot\\text{s/m}", 1, 4, 0.1, 500, [1, 2, 4, 10, 20]), P("k", "k", "\\text{N/m}", 1, 100, 1, 10000, [20, 50, 100, 200, 400])],
      outs: [{ k: "x", l: "X(s)/F(s)" }, { k: "v", l: "V(s)/F(s)\\ (v = \\dot x)" }],
      tf: function (p, o) { return { N: o === "v" ? [1, 0] : [1], D: [p.m, p.b, p.k] }; },
      sym: function (o) { return "\\dfrac{" + (o === "v" ? "s" : "1") + "}{ms^2 + bs + k}"; },
      steps: function (p, o) {
        return [
          "แผนภาพแรง (สมมติมวลไปทางบวก): \\(f - kx - b\\dot x = m\\ddot x\\)",
          "ลาปลาซ IC = 0: \\((ms^2 + bs + k)X = F\\)" + (o === "v" ? " และ \\(V = sX\\)" : ""),
          "แทนค่า: ตัวส่วน \\(" + polyTex([p.m, p.b, p.k]) + "\\)",
          "\\(\\omega_n = \\sqrt{k/m} = " + tn(Math.sqrt(p.k / p.m)) + "\\) rad/s · \\(\\zeta = \\dfrac{b}{2\\sqrt{km}} = " + tn(p.b / (2 * Math.sqrt(p.k * p.m)), 3) + "\\)"
        ];
      }
    },
    {
      id: "rot", g: "mech", name: "ระบบหมุน J–b–k", fig: "tfm-rot", page: "/learn/control-systems/tf-mechanical/#rotation",
      params: [P("J", "J", "\\text{kg}\\cdot\\text{m}^2", 1, 0.01, 1e-4, 10, [0.001, 0.01, 0.02, 0.05]), P("b", "b", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 0.1, 1e-4, 10, [0.01, 0.02, 0.1, 0.5]), P("k", "k", "\\text{N}\\cdot\\text{m/rad}", 1, 1, 0.01, 1000, [0.5, 1, 2, 5, 10])],
      outs: [{ k: "th", l: "\\Theta(s)/T(s)" }],
      tf: function (p) { return { N: [1], D: [p.J, p.b, p.k] }; },
      sym: function () { return "\\dfrac{1}{Js^2 + bs + k}"; },
      steps: function (p) {
        return ["\\(\\Sigma T = J\\ddot\\theta\\): \\(T - k\\theta - b\\dot\\theta = J\\ddot\\theta\\)", "ลาปลาซ: \\((Js^2 + bs + k)\\Theta = T\\)", "แทนค่า: ตัวส่วน \\(" + polyTex([p.J, p.b, p.k]) + "\\) · \\(\\omega_n = " + tn(Math.sqrt(p.k / p.J)) + "\\), \\(\\zeta = " + tn(p.b / (2 * Math.sqrt(p.k * p.J)), 3) + "\\)"];
      }
    },
    {
      id: "rot-w", g: "mech", name: "เพลาหมุน (ความเร็ว)", fig: "tfm-rot", page: "/learn/control-systems/tf-mechanical/#M28",
      params: [P("J", "J", "\\text{kg}\\cdot\\text{m}^2", 1, 0.01, 1e-5, 10, [0.002, 0.01, 0.05, 0.1]), P("b", "b", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 0.01, 1e-5, 10, [0.001, 0.01, 0.05, 0.1])],
      outs: [{ k: "w", l: "\\Omega(s)/T(s)" }],
      tf: function (p) { return { N: [1], D: [p.J, p.b] }; },
      sym: function () { return "\\dfrac{1}{Js + b}"; },
      steps: function (p) {
        return ["ไม่มีสปริง เขียนด้วยความเร็ว \\(\\omega = \\dot\\theta\\): \\(J\\dot\\omega + b\\omega = T\\)", "ลาปลาซ: \\(\\dfrac{\\Omega}{T} = \\dfrac{1}{Js + b} = \\dfrac{1/b}{(J/b)s + 1}\\)", "แทนค่า: \\(\\tau = J/b = " + tn(p.J / p.b) + "\\) s · เกน DC \\(1/b = " + tn(1 / p.b) + "\\)"];
      }
    },
    {
      id: "gear", g: "mech", name: "มอเตอร์ + เฟือง + โหลด (ความเร็วเพลามอเตอร์)", fig: "tfm-gear", page: "/learn/control-systems/tf-mechanical/#gears",
      params: [P("Jm", "J_m", "\\text{kg}\\cdot\\text{m}^2", 1, 1e-4, 1e-6, 0.1, [1e-5, 5e-5, 1e-4]), P("JL", "J_L", "\\text{kg}\\cdot\\text{m}^2", 1, 0.01, 1e-4, 10, [0.004, 0.01, 0.04]), P("bL", "b_L", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 0.01, 1e-4, 10, [0.004, 0.01, 0.04]), P("N", "N", "", 1, 10, 1, 100, [2, 5, 10, 20])],
      outs: [{ k: "wm", l: "\\Omega_m(s)/T_m(s)" }],
      tf: function (p) { return { N: [1], D: [p.Jm + p.JL / (p.N * p.N), p.bL / (p.N * p.N)] }; },
      sym: function () { return "\\dfrac{1}{J_{eq}s + b_{eq}}"; },
      steps: function (p) {
        var J = p.Jm + p.JL / (p.N * p.N), b = p.bL / (p.N * p.N);
        return ["สะท้อนโหลดมาที่เพลามอเตอร์ด้วย \\(N^2\\): \\(J_{eq} = J_m + J_L/N^2\\), \\(b_{eq} = b_m + b_L/N^2\\) (ที่นี่ \\(b_m = 0\\))", "แทนค่า \\(J_{eq} = " + tn(J) + "\\), \\(b_{eq} = " + tn(b) + "\\)", "\\(\\dfrac{\\Omega_m}{T_m} = \\dfrac{1}{J_{eq}s + b_{eq}}\\) · \\(\\tau = " + tn(J / b) + "\\) s"];
      }
    },
    {
      id: "2mass", g: "mech", name: "ระบบสองมวล", fig: "tfm-2mass", page: "/learn/control-systems/tf-mechanical/#two-mass",
      params: [P("m1", "m_1", "\\text{kg}", 1, 1, 0.1, 10, [1, 2]), P("m2", "m_2", "\\text{kg}", 1, 1, 0.1, 10, [1, 2]), P("k1", "k_1", "\\text{N/m}", 1, 2, 0.1, 100, [1, 2, 4]), P("k2", "k_2", "\\text{N/m}", 1, 1, 0.1, 100, [1, 2, 4]), P("b", "b", "\\text{N}\\cdot\\text{s/m}", 1, 1, 0.01, 50, [0.5, 1, 2])],
      outs: [{ k: "x2", l: "X_2(s)/F(s)" }],
      tf: function (p) {
        var a = [p.m1, p.b, p.k1 + p.k2], c = [p.b, p.k2], d = [p.m2, p.b, p.k2];
        return { N: a, D: padd(pmul(a, d), pscale(pmul(c, c), -1)) };
      },
      sym: function () { return "\\dfrac{m_1s^2 + bs + k_1 + k_2}{(m_1s^2 + bs + k_1 + k_2)(m_2s^2 + bs + k_2) - (bs + k_2)^2}"; },
      steps: function (p) {
        var a = [p.m1, p.b, p.k1 + p.k2], d = [p.m2, p.b, p.k2];
        return [
          "มวล 1: \\(m_1\\ddot x_1 = -k_1x_1 - k_2(x_1 - x_2) - b(\\dot x_1 - \\dot x_2)\\) · มวล 2: \\(m_2\\ddot x_2 = f - k_2(x_2 - x_1) - b(\\dot x_2 - \\dot x_1)\\)",
          "เมทริกซ์: \\(\\begin{bmatrix} m_1s^2+bs+k_1+k_2 & -(bs+k_2) \\\\ -(bs+k_2) & m_2s^2+bs+k_2 \\end{bmatrix}\\begin{bmatrix}X_1\\\\X_2\\end{bmatrix} = \\begin{bmatrix}0\\\\F\\end{bmatrix}\\)",
          "คราเมอร์: \\(X_2 = \\dfrac{(m_1s^2+bs+k_1+k_2)F}{\\Delta}\\) แทนค่าได้ตัวเศษ \\(" + polyTex(a) + "\\)",
          "\\(\\Delta = (" + polyTex(a) + ")(" + polyTex(d) + ") - (" + polyTex([p.b, p.k2]) + ")^2\\)"
        ];
      }
    },
    {
      id: "motor-w", g: "mech", name: "มอเตอร์ DC: ความเร็วต่อแรงดัน (เต็ม)", fig: "tfm-motor", page: "/learn/control-systems/tf-mechanical/#dc-motor",
      params: [P("R", "R", "\\Omega", 1, 4, 0.1, 50, [1, 2, 4]), P("L", "L", "\\text{mH}", 1e-3, 2, 0.01, 1000, [1, 2, 10, 20]), P("J", "J", "\\text{kg}\\cdot\\text{m}^2", 1, 2e-6, 1e-7, 1, [1e-5, 1e-4, 1e-3]), P("b", "b", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 1e-6, 1e-8, 1, [1e-5, 1e-4]), P("K", "K", "\\text{N}\\cdot\\text{m/A}", 1, 0.01, 1e-3, 2, [0.01, 0.02, 0.05, 0.1])],
      outs: [{ k: "w", l: "\\Omega(s)/V(s)" }],
      tf: function (p) { return { N: [p.K], D: padd(pmul([p.J, p.b], [p.L, p.R]), [p.K * p.K]) }; },
      sym: function () { return "\\dfrac{K}{(Js + b)(Ls + R) + K^2}"; },
      steps: function (p) { return motorSteps(p, false); }
    },
    {
      id: "motor-th", g: "mech", name: "มอเตอร์ DC: มุมต่อแรงดัน (เต็ม)", fig: "tfm-motor", page: "/learn/control-systems/tf-mechanical/#M32",
      params: [P("R", "R", "\\Omega", 1, 4, 0.1, 50, [1, 2, 4]), P("L", "L", "\\text{mH}", 1e-3, 2, 0.01, 1000, [1, 2, 10]), P("J", "J", "\\text{kg}\\cdot\\text{m}^2", 1, 2e-6, 1e-7, 1, [1e-5, 1e-4]), P("b", "b", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 1e-6, 1e-8, 1, [1e-5, 1e-4]), P("K", "K", "\\text{N}\\cdot\\text{m/A}", 1, 0.01, 1e-3, 2, [0.01, 0.02, 0.05])],
      outs: [{ k: "th", l: "\\Theta(s)/V(s)" }],
      tf: function (p) { return { N: [p.K], D: pmul(padd(pmul([p.J, p.b], [p.L, p.R]), [p.K * p.K]), [1, 0]) }; },
      sym: function () { return "\\dfrac{K}{s\\,[(Js + b)(Ls + R) + K^2]}"; },
      steps: function (p) { return motorSteps(p, true); }
    },
    {
      id: "motor-simple", g: "mech", name: "มอเตอร์ DC แบบย่อ (ตัด L)", fig: "tfm-motor", page: "/learn/control-systems/tf-mechanical/#M33",
      params: [P("R", "R", "\\Omega", 1, 2, 0.1, 50, [1, 2, 4, 5]), P("J", "J", "\\text{kg}\\cdot\\text{m}^2", 1, 1e-4, 1e-7, 1, [1e-5, 1e-4, 5e-4]), P("b", "b", "\\text{N}\\cdot\\text{m}\\cdot\\text{s}", 1, 1e-4, 1e-8, 1, [1e-5, 1e-4]), P("K", "K", "\\text{N}\\cdot\\text{m/A}", 1, 0.05, 1e-3, 2, [0.01, 0.02, 0.05, 0.1])],
      outs: [{ k: "w", l: "\\Omega(s)/V(s)" }, { k: "th", l: "\\Theta(s)/V(s)" }],
      tf: function (p, o) { var D = [p.R * p.J, p.R * p.b + p.K * p.K]; return { N: [p.K], D: o === "th" ? pmul(D, [1, 0]) : D }; },
      sym: function (o) { return "\\dfrac{K}{" + (o === "th" ? "s(RJs + Rb + K^2)" : "RJs + Rb + K^2") + "}"; },
      steps: function (p, o) {
        var d = p.R * p.b + p.K * p.K;
        return ["ตั้ง \\(L = 0\\) ในแบบเต็ม: \\(\\dfrac{\\Omega}{V} = \\dfrac{K}{R(Js + b) + K^2} = \\dfrac{K}{RJs + Rb + K^2}\\)",
          "\\(K_m = \\dfrac{K}{Rb + K^2} = " + tn(p.K / d) + "\\) (rad/s)/V · \\(\\tau_m = \\dfrac{RJ}{Rb + K^2} = " + tn(p.R * p.J / d) + "\\) s",
          o === "th" ? "มุมคือปริพันธ์ของความเร็ว: \\(\\Theta = \\Omega/s\\) → คูณ \\(s\\) ที่ตัวส่วน" : "รูปมาตรฐาน \\(\\dfrac{K_m}{\\tau_m s + 1}\\)"];
      }
    },
    /* ---------------- thermal and fluid */
    {
      id: "thermal", g: "therm", name: "ระบบความร้อนหนึ่งก้อน", fig: "tfm-thermal", page: "/learn/control-systems/tf-thermal-fluid/#thermal",
      params: [P("Rt", "R_t", "\\text{K/W}", 1, 0.2, 0.005, 50, [0.05, 0.1, 0.2, 0.5, 2, 8]), P("Ct", "C_t", "\\text{J/K}", 1, 500, 1, 1e5, [20, 100, 500, 1000, 5000])],
      outs: [{ k: "th", l: "\\Theta(s)/Q(s)" }],
      tf: function (p) { return { N: [p.Rt], D: [p.Rt * p.Ct, 1] }; },
      sym: function () { return "\\dfrac{R_t}{R_tC_ts + 1}"; },
      steps: function (p) {
        return ["สมดุลพลังงาน (θ = อุณหภูมิเหนืออากาศ): \\(C_t\\dot\\theta = q - \\theta/R_t\\)", "ลาปลาซ: \\((C_ts + 1/R_t)\\Theta = Q\\) คูณ \\(R_t\\) → \\(\\dfrac{\\Theta}{Q} = \\dfrac{R_t}{R_tC_ts + 1}\\)", "แทนค่า \\(\\tau = R_tC_t = " + tn(p.Rt * p.Ct) + "\\) s · เกน DC \\(" + tn(p.Rt) + "\\) K/W"];
      }
    },
    {
      id: "heatsink", g: "therm", name: "MOSFET บนฮีตซิงก์ (θj ต่อ P)", fig: "tfm-heatsink", page: "/learn/control-systems/tf-thermal-fluid/#heatsink",
      params: [P("Rjs", "R_{jc} + R_{cs}", "\\text{K/W}", 1, 1.5, 0.1, 10, [0.5, 1, 1.5, 2]), P("Rsa", "R_{sa}", "\\text{K/W}", 1, 3, 0.1, 20, [1, 2, 3, 5]), P("Cs", "C_s", "\\text{J/K}", 1, 50, 1, 2000, [20, 50, 100, 200])],
      outs: [{ k: "tj", l: "\\Theta_j(s)/P(s)" }],
      tf: function (p) { return { N: [p.Rjs * p.Rsa * p.Cs, p.Rjs + p.Rsa], D: [p.Rsa * p.Cs, 1] }; },
      sym: function () { return "R_{jc} + R_{cs} + \\dfrac{R_{sa}}{R_{sa}C_ss + 1}"; },
      steps: function (p) {
        return ["ปมฮีตซิงก์มี C ตัวเดียว: \\(\\dfrac{\\Theta_s}{P} = \\dfrac{R_{sa}}{R_{sa}C_ss + 1}\\)", "รอยต่อร้อนกว่าฮีตซิงก์ทันที \\((R_{jc} + R_{cs})P\\): \\(\\dfrac{\\Theta_j}{P} = (R_{jc} + R_{cs}) + \\dfrac{R_{sa}}{R_{sa}C_ss + 1}\\)", "รวมเศษส่วน แทนค่า \\(\\tau = R_{sa}C_s = " + tn(p.Rsa * p.Cs) + "\\) s · เกน DC \\(" + tn(p.Rjs + p.Rsa) + "\\) K/W"];
      }
    },
    {
      id: "tank", g: "therm", name: "ถังน้ำหนึ่งใบ", fig: "tfm-tank", page: "/learn/control-systems/tf-thermal-fluid/#fluid",
      params: [P("A", "A", "\\text{m}^2", 1, 2, 0.05, 50, [0.5, 1, 2, 4]), P("R", "R", "\\text{s/m}^2", 1, 50, 0.1, 1000, [10, 20, 50, 100])],
      outs: [{ k: "h", l: "H(s)/Q_{in}(s)" }, { k: "qo", l: "Q_{out}(s)/Q_{in}(s)" }],
      tf: function (p, o) { return { N: [o === "qo" ? 1 : p.R], D: [p.A * p.R, 1] }; },
      sym: function (o) { return o === "qo" ? "\\dfrac{1}{ARs + 1}" : "\\dfrac{R}{ARs + 1}"; },
      steps: function (p, o) {
        return ["อนุรักษ์มวล: \\(A\\dot h = q_{in} - h/R\\)", "ลาปลาซ คูณ R: \\(\\dfrac{H}{Q_{in}} = \\dfrac{R}{ARs + 1}\\)" + (o === "qo" ? " และ \\(Q_{out} = H/R\\) → \\(\\dfrac{1}{ARs + 1}\\)" : ""), "แทนค่า \\(\\tau = AR = " + tn(p.A * p.R) + "\\) s"];
      }
    },
    {
      id: "tank2", g: "therm", name: "ถังสองใบต่อกัน (ส่งผลถึงกัน)", fig: "tfm-tank2", page: "/learn/control-systems/tf-thermal-fluid/#ex-tank2",
      params: [P("A1", "A_1", "\\text{m}^2", 1, 1, 0.1, 20, [0.5, 1, 2]), P("A2", "A_2", "\\text{m}^2", 1, 1, 0.1, 20, [0.5, 1, 2]), P("R1", "R_1", "\\text{s/m}^2", 1, 1, 0.1, 200, [1, 2, 5]), P("R2", "R_2", "\\text{s/m}^2", 1, 1, 0.1, 200, [1, 2, 5])],
      outs: [{ k: "h2", l: "H_2(s)/Q_{in}(s)" }],
      tf: function (p) { return { N: [p.R2], D: [p.A1 * p.A2 * p.R1 * p.R2, p.A1 * p.R1 + p.A2 * p.R2 + p.A1 * p.R2, 1] }; },
      sym: function () { return "\\dfrac{R_2}{A_1A_2R_1R_2s^2 + (A_1R_1 + A_2R_2 + A_1R_2)s + 1}"; },
      steps: function (p) {
        return ["ถัง 1: \\(A_1\\dot h_1 = q_{in} - \\frac{h_1 - h_2}{R_1}\\) · ถัง 2: \\(A_2\\dot h_2 = \\frac{h_1 - h_2}{R_1} - \\frac{h_2}{R_2}\\)", "ลาปลาซ กำจัด \\(H_1\\) → \\(" + SYS.tank2.sym() + "\\)", "แทนค่า: พจน์โหลด \\(A_1R_2 = " + tn(p.A1 * p.R2) + "\\)"];
      }
    },
    {
      id: "tank-lin", g: "therm", name: "ถังที่ไหลออกตาม √h (ทำให้เป็นเชิงเส้น)", fig: "tfm-tank", page: "/learn/control-systems/tf-thermal-fluid/#ex-lin-tank",
      params: [P("A", "A", "\\text{m}^2", 1, 1, 0.1, 20, [0.5, 1, 2]), P("k", "k", "\\text{m}^{2.5}/\\text{s}", 1, 0.1, 0.01, 2, [0.05, 0.1, 0.2]), P("h0", "h_0", "\\text{m}", 1, 1, 0.05, 10, [0.25, 1, 2.25, 4])],
      outs: [{ k: "dh", l: "\\delta H(s)/\\delta Q_{in}(s)" }],
      tf: function (p) { var R = 2 * Math.sqrt(p.h0) / p.k; return { N: [R], D: [p.A * R, 1] }; },
      sym: function () { return "\\dfrac{R_{lin}}{AR_{lin}s + 1},\\ \\ R_{lin} = \\dfrac{2\\sqrt{h_0}}{k}"; },
      steps: function (p) {
        var R = 2 * Math.sqrt(p.h0) / p.k;
        return ["ไม่เชิงเส้น: \\(A\\dot h = q_{in} - k\\sqrt h\\) · จุดทำงาน \\(q_{in,0} = k\\sqrt{h_0} = " + tn(p.k * Math.sqrt(p.h0)) + "\\)", "เส้นสัมผัส: \\(\\dfrac{d(k\\sqrt h)}{dh}\\Big|_{h_0} = \\dfrac{k}{2\\sqrt{h_0}}\\) → \\(R_{lin} = \\dfrac{2\\sqrt{h_0}}{k} = " + tn(R) + "\\)", "สมการของ δ เหมือนถังเชิงเส้น: \\(\\tau = AR_{lin} = " + tn(p.A * R) + "\\) s"];
      }
    }
  ];
  var SYS = {};
  SYSTEMS.forEach(function (s) { SYS[s.id] = s; });

  function motorSteps(p, theta) {
    var D = padd(pmul([p.J, p.b], [p.L, p.R]), [p.K * p.K]);
    var te = p.L / p.R, tm = p.R * p.J / (p.R * p.b + p.K * p.K);
    return [
      "ไฟฟ้า: \\((Ls + R)I = V - K\\Omega\\) · กล: \\((Js + b)\\Omega = KI\\) (ยังไม่มีแรงบิดโหลด)",
      "แทน \\(I = \\dfrac{K\\Omega}{Js + b}\\) ลงในสมการไฟฟ้า → \\(\\dfrac{\\Omega}{V} = \\dfrac{K}{(Js + b)(Ls + R) + K^2}\\)" + (theta ? " และ \\(\\Theta = \\Omega/s\\)" : ""),
      "แทนค่า ตัวส่วน \\((" + polyTex([p.J, p.b]) + ")(" + polyTex([p.L, p.R]) + ") + " + tn(p.K * p.K) + " = " + polyTex(D) + "\\)",
      "เทียบค่าคงเวลา: ไฟฟ้า \\(L/R = " + tn(te) + "\\) s · กล \\(\\tau_m = " + tn(tm) + "\\) s → " + (tm > 10 * te ? "ต่างกันเกิน 10 เท่า ตัด L ได้" : "ใกล้กัน ห้ามตัด L")
    ];
  }

  /* ------------------------------------------------------------ evaluation helpers */
  function evalPoly(p, re, im) { var r = 0, i = 0; for (var k = 0; k < p.length; k++) { var nr = r * re - i * im + p[k], ni = r * im + i * re; r = nr; i = ni; } return { re: r, im: i }; }
  function evalTF(tf, re, im) {
    var n = evalPoly(tf.N, re, im), d = evalPoly(tf.D, re, im), dd = d.re * d.re + d.im * d.im;
    return { re: (n.re * d.re + n.im * d.im) / dd, im: (n.im * d.re - n.re * d.im) / dd };
  }
  function polesOf(tf) { return CS && trim(tf.D).length > 1 ? CS.roots(trim(tf.D)) : []; }
  function zerosOf(tf) { return CS && trim(tf.N).length > 1 ? CS.roots(trim(tf.N)) : []; }
  function charFreq(tf) {
    var pts = polesOf(tf).concat(zerosOf(tf)).map(function (r) { return Math.hypot(r.re, r.im); }).filter(function (x) { return x > 1e-9; });
    if (!pts.length) return 1;
    return Math.sqrt(Math.min.apply(null, pts) * Math.max.apply(null, pts));
  }
  /* compare the student's TF with the true one at s = jω over 4 decades around the dynamics, plus s = 0.37·wc */
  function compare(user, truth) {
    var wc = charFreq(truth), lo = Math.min(wc, charFreq(user)), hi = Math.max(wc, charFreq(user));
    var ws = [], k;
    for (k = 0; k <= 24; k++) ws.push(lo / 100 * Math.pow(10, 4 * k / 24) * Math.pow(hi / lo, k / 24));
    var maxRel = 0, scaleMax = 0, ratios = [];
    ws.forEach(function (w) { var g = evalTF(truth, 0, w); scaleMax = Math.max(scaleMax, Math.hypot(g.re, g.im)); });
    ws.forEach(function (w) {
      var g = evalTF(truth, 0, w), u = evalTF(user, 0, w), mg = Math.hypot(g.re, g.im);
      if (!isFinite(u.re) || !isFinite(u.im)) { maxRel = Infinity; return; }
      var err = Math.hypot(u.re - g.re, u.im - g.im) / Math.max(mg, 1e-6 * scaleMax);
      maxRel = Math.max(maxRel, err);
      if (mg > 1e-9 * scaleMax) { var mu = Math.hypot(u.re, u.im); ratios.push({ re: (u.re * g.re + u.im * g.im) / (mg * mg), im: (u.im * g.re - u.re * g.im) / (mg * mg), m: mu / mg }); }
    });
    var res = { ok: maxRel < 0.015, err: maxRel };
    if (!res.ok && ratios.length) {
      // same shape, different constant factor?
      var r0 = ratios[0], same = ratios.every(function (r) { return Math.hypot(r.re - r0.re, r.im - r0.im) < 0.02 * Math.hypot(r0.re, r0.im); });
      if (same) res.factor = r0.re;
    }
    // poles compare
    var pu = polesOf(user), pt = polesOf(truth);
    if (pu.length === pt.length) {
      var used = [], okp = pt.every(function (p) {
        for (var i = 0; i < pu.length; i++) if (used.indexOf(i) < 0 && Math.hypot(pu[i].re - p.re, pu[i].im - p.im) < 0.02 * Math.max(1e-9, Math.hypot(p.re, p.im)) + 1e-9) { used.push(i); return true; }
        return false;
      });
      res.polesOk = okp;
    } else res.polesOk = false;
    res.orderU = trim(user.D).length - 1; res.orderT = trim(truth.D).length - 1;
    return res;
  }
  function stdInfo(tf) {
    var N = trim(tf.N), D = trim(tf.D), n = D.length - 1, info = { order: n };
    var d0 = D[D.length - 1], n0 = N[N.length - 1];
    info.dc = Math.abs(d0) > 1e-300 ? n0 / d0 : (Math.abs(n0) > 1e-300 ? Infinity : 0);
    if (n === 1 && Math.abs(d0) > 1e-300) info.tau = D[0] / d0;
    if (n === 2 && D[2] * D[0] > 0) { info.wn = Math.sqrt(D[2] / D[0]); info.zeta = D[1] / (2 * Math.sqrt(D[0] * D[2])); }
    return info;
  }

  /* ------------------------------------------------------------ export for Node tests */
  var API = { SYSTEMS: SYSTEMS, SYS: SYS, compare: compare, stdInfo: stdInfo, polyTex: polyTex, tn: tn, evalTF: evalTF };
  global.TFM = API;
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  if (typeof document === "undefined") return;

  /* ------------------------------------------------------------ DOM */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function texHTML(src, display) {
    if (global.katex) { try { return global.katex.renderToString(src, { throwOnError: false, displayMode: !!display }); } catch (e) {} }
    return "<code>" + esc(src) + "</code>";
  }
  /* text with \( … \) segments → HTML */
  function rich(s) {
    var out = "", re = /\\\(([\s\S]*?)\\\)/g, last = 0, m;
    while ((m = re.exec(s))) { out += s.slice(last, m.index) + texHTML(m[1]); last = re.lastIndex; }
    return out + s.slice(last);
  }
  var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  function plain(l) {
    return l.replace(/\\ \(.*\)$/, "").replace(/\\Omega/g, "Ω").replace(/\\Theta/g, "Θ").replace(/\\delta\s?/g, "δ")
      .replace(/_\{([^}]*)\}/g, "$1").replace(/_(\w)/g, "$1").replace(/\\[a-zA-Z]+/g, "").replace(/[{}]/g, "");
  }
  function svgNS(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  function drawPZ(box, tf) {
    var W = 300, H = 220, poles = polesOf(tf), zeros = zerosOf(tf), all = poles.concat(zeros);
    var R = 0; all.forEach(function (r) { R = Math.max(R, Math.abs(r.re), Math.abs(r.im)); }); if (R === 0) R = 1;
    R *= 1.25;
    var sx = function (x) { return W / 2 + x / R * (W / 2 - 16); }, sy = function (y) { return H / 2 - y / R * (H / 2 - 16); };
    var s = svgNS("svg", { viewBox: "0 0 " + W + " " + H, class: "tfm-pz", role: "img", "aria-label": "ขั้วและศูนย์บนระนาบ s" });
    s.appendChild(svgNS("rect", { x: 0, y: 0, width: W / 2, height: H, class: "tfm-stable" }));
    s.appendChild(svgNS("line", { x1: 0, y1: H / 2, x2: W, y2: H / 2, class: "tfm-ax" }));
    s.appendChild(svgNS("line", { x1: W / 2, y1: 0, x2: W / 2, y2: H, class: "tfm-ax" }));
    var t = svgNS("text", { x: W - 6, y: H / 2 - 6, "text-anchor": "end", class: "tfm-tx" }); t.textContent = "σ"; s.appendChild(t);
    t = svgNS("text", { x: W / 2 + 6, y: 14, class: "tfm-tx" }); t.textContent = "jω"; s.appendChild(t);
    t = svgNS("text", { x: 6, y: H - 8, class: "tfm-tx" }); t.textContent = "±" + pn(R / 1.25, 3); s.appendChild(t);
    poles.forEach(function (p) {
      var x = sx(p.re), y = sy(p.im);
      s.appendChild(svgNS("path", { d: "M" + (x - 6) + " " + (y - 6) + "L" + (x + 6) + " " + (y + 6) + "M" + (x + 6) + " " + (y - 6) + "L" + (x - 6) + " " + (y + 6), class: "tfm-pole" }));
    });
    zeros.forEach(function (z) { s.appendChild(svgNS("circle", { cx: sx(z.re), cy: sy(z.im), r: 6, class: "tfm-zero" })); });
    box.innerHTML = ""; box.appendChild(s);
  }

  function drawStep(box, tf, yUnit) {
    var W = 420, H = 220, L = 52, Rr = 12, T = 14, B = 30;
    var N = trim(tf.N), D = trim(tf.D), t = [], y = [];
    if (D.length === 1) { for (var i = 0; i <= 50; i++) { t.push(i / 50); y.push(N[N.length - 1] / D[0]); } }
    else { var r = CS.stepResponse(N, D); t = r.t; y = r.y; }
    var tMax = t[t.length - 1], yMin = Math.min(0, Math.min.apply(null, y)), yMax = Math.max(0, Math.max.apply(null, y));
    if (yMax - yMin < 1e-12) { yMax += 1; }
    var pad = (yMax - yMin) * 0.08; yMin -= yMin < 0 ? pad : 0; yMax += pad;
    var X = function (v) { return L + v / tMax * (W - L - Rr); }, Y = function (v) { return T + (yMax - v) / (yMax - yMin) * (H - T - B); };
    var s = svgNS("svg", { viewBox: "0 0 " + W + " " + H, class: "tfm-step", role: "img", "aria-label": "ผลตอบสนองต่อขั้นบันไดหนึ่งหน่วย" });
    s.appendChild(svgNS("line", { x1: L, y1: Y(0), x2: W - Rr, y2: Y(0), class: "tfm-ax" }));
    s.appendChild(svgNS("line", { x1: L, y1: T, x2: L, y2: H - B, class: "tfm-ax" }));
    var info = stdInfo(tf);
    if (isFinite(info.dc) && info.dc !== 0 && polesOf(tf).every(function (p) { return p.re < -1e-9; })) {
      s.appendChild(svgNS("line", { x1: L, y1: Y(info.dc), x2: W - Rr, y2: Y(info.dc), class: "tfm-dsh" }));
    }
    var d = ""; for (i = 0; i < t.length; i++) { var yy = Math.max(yMin, Math.min(yMax, y[i])); d += (i ? "L" : "M") + X(t[i]).toFixed(1) + " " + Y(yy).toFixed(1); }
    s.appendChild(svgNS("path", { d: d, class: "tfm-curve" }));
    [0, 0.5, 1].forEach(function (f) { var tx = svgNS("text", { x: X(f * tMax), y: H - 10, "text-anchor": f === 0 ? "start" : f === 1 ? "end" : "middle", class: "tfm-tx" }); tx.textContent = pn(f * tMax, 3) + (f === 1 ? " s" : ""); s.appendChild(tx); });
    [yMax - pad, yMin < 0 ? yMin + pad : 0].forEach(function (v) { var tx = svgNS("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end", class: "tfm-tx" }); tx.textContent = pn(v, 3); s.appendChild(tx); });
    box.innerHTML = ""; box.appendChild(s);
  }

  function initLab(root) {
    var group = root.getAttribute("data-group") || "all";
    var only = (root.getAttribute("data-sys") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    var list = SYSTEMS.filter(function (s) { return only.length ? only.indexOf(s.id) >= 0 : (group === "all" || s.g === group); });
    if (!list.length || !CS) { root.innerHTML = "<p class='hint'>โหลดแล็บไม่สำเร็จ</p>"; return; }
    var st = { mode: "explore", sys: list[0], out: list[0].outs[0].k, p: {}, prob: null, hint: 0, score: LS.get("tfm-score") || { ok: 0, n: 0 } };
    var m = /lab=([\w-]+)/.exec(location.hash); if (m && SYS[m[1]] && list.indexOf(SYS[m[1]]) >= 0) st.sys = SYS[m[1]], st.out = st.sys.outs[0].k;

    root.innerHTML = "";
    root.classList.add("tfm-ready");
    var bar = el("div", "tfm-bar");
    var bEx = el("button", "tfm-tab", "สำรวจ: ปรับค่าแล้วดูวิธีทำ"), bPr = el("button", "tfm-tab", "ฝึกทำโจทย์: สุ่มโจทย์ ตรวจคำตอบ");
    bEx.type = bPr.type = "button";
    bar.appendChild(bEx); bar.appendChild(bPr);
    root.appendChild(bar);
    var pick = el("div", "tfm-pick");
    var selSys = el("select", "tfm-sel"); selSys.setAttribute("aria-label", "เลือกระบบ");
    var groups = {};
    list.forEach(function (s) {
      var og = groups[s.g]; if (!og) { og = groups[s.g] = document.createElement("optgroup"); og.label = GROUPS[s.g]; selSys.appendChild(og); }
      var o = document.createElement("option"); o.value = s.id; o.textContent = s.name; og.appendChild(o);
    });
    var selOut = el("select", "tfm-sel"); selOut.setAttribute("aria-label", "เลือกเอาต์พุต");
    var lab1 = el("label", "tfm-lbl", "ระบบ "); lab1.appendChild(selSys);
    var lab2 = el("label", "tfm-lbl", "หา "); lab2.appendChild(selOut);
    pick.appendChild(lab1); pick.appendChild(lab2);
    var lab3 = el("label", "tfm-lbl tfm-prsel", "สุ่มจาก ");
    var selScope = el("select", "tfm-sel");
    [["sys", "ระบบที่เลือก"], ["all", "ทุกระบบในแล็บนี้"]].forEach(function (a) { var o = document.createElement("option"); o.value = a[0]; o.textContent = a[1]; selScope.appendChild(o); });
    selScope.value = "all";
    lab3.appendChild(selScope); pick.appendChild(lab3);
    root.appendChild(pick);

    var main = el("div", "tfm-main");
    var left = el("div", "tfm-left"), right = el("div", "tfm-right");
    var fig = el("div", "tfm-fig fgfig"), params = el("div", "tfm-params");
    left.appendChild(fig); left.appendChild(params);
    var ex = el("div", "tfm-explore"), pr = el("div", "tfm-practice");
    right.appendChild(ex); right.appendChild(pr);
    main.appendChild(left); main.appendChild(right);
    root.appendChild(main);
    var foot = el("p", "hint tfm-foot");
    root.appendChild(foot);

    function fillOuts() {
      selOut.innerHTML = "";
      st.sys.outs.forEach(function (o) { var op = document.createElement("option"); op.value = o.k; op.textContent = plain(o.l); selOut.appendChild(op); });
      if (!st.sys.outs.some(function (o) { return o.k === st.out; })) st.out = st.sys.outs[0].k;
      selOut.value = st.out;
      lab2.style.display = st.sys.outs.length > 1 ? "" : "none";
    }
    function defaults() { st.p = {}; st.sys.params.forEach(function (q) { st.p[q.k] = q.d; }); }
    function si(p) { var o = {}; st.sys.params.forEach(function (q) { o[q.k] = p[q.k] * q.m; }); return o; }
    function showFig() { fig.innerHTML = (global.TFM_FIGS && global.TFM_FIGS[st.sys.fig]) || ""; }

    function buildParams(editable) {
      params.innerHTML = "";
      st.sys.params.forEach(function (q) {
        var row = el("div", "tfm-prow");
        var lb = el("span", "tfm-plbl", texHTML(q.l + (q.u ? "\\ [" + q.u + "]" : "")));
        row.appendChild(lb);
        if (editable) {
          var rg = document.createElement("input"); rg.type = "range"; rg.min = 0; rg.max = 1000; rg.step = 1;
          var nb = document.createElement("input"); nb.type = "number"; nb.className = "tfm-num"; nb.step = "any";
          var toR = function (v) { return q.log ? Math.round(1000 * Math.log(v / q.min) / Math.log(q.max / q.min)) : Math.round(1000 * (v - q.min) / (q.max - q.min)); };
          var fromR = function (r) { var v = q.log ? q.min * Math.pow(q.max / q.min, r / 1000) : q.min + (q.max - q.min) * r / 1000; return Number(v.toPrecision(3)); };
          rg.value = toR(st.p[q.k]); nb.value = st.p[q.k];
          rg.setAttribute("aria-label", q.k); nb.setAttribute("aria-label", q.k);
          rg.addEventListener("input", function () { st.p[q.k] = fromR(+rg.value); nb.value = st.p[q.k]; renderExplore(); });
          nb.addEventListener("change", function () { var v = parseFloat(nb.value); if (v > 0 && isFinite(v)) { st.p[q.k] = v; rg.value = toR(Math.min(q.max, Math.max(q.min, v))); renderExplore(); } else nb.value = st.p[q.k]; });
          row.appendChild(rg); row.appendChild(nb);
        } else {
          row.appendChild(el("b", "tfm-pval mono", pn(st.p[q.k])));
        }
        params.appendChild(row);
      });
    }

    function readouts(tf) {
      var info = stdInfo(tf), poles = polesOf(tf), zeros = zerosOf(tf);
      var fmtR = function (r) { return pn(r.re, 4) + (Math.abs(r.im) > 1e-9 * Math.max(1, Math.abs(r.re)) ? (r.im >= 0 ? " + j" : " − j") + pn(Math.abs(r.im), 4) : ""); };
      var rows = [["อันดับ", String(info.order)], ["เกน DC  G(0)", pn(info.dc, 4)]];
      if (info.tau != null) rows.push(["ค่าคงเวลา τ", pn(info.tau, 4) + " s"]);
      if (info.wn != null) { rows.push(["ωn", pn(info.wn, 4) + " rad/s"]); rows.push(["ζ", pn(info.zeta, 3)]); }
      rows.push(["ขั้ว", poles.length ? poles.map(fmtR).join(" · ") : "ไม่มี"]);
      rows.push(["ศูนย์", zeros.length ? zeros.map(fmtR).join(" · ") : "ไม่มี"]);
      var stable = poles.every(function (p) { return p.re < -1e-9; });
      rows.push(["เสถียรไหม", !poles.length ? "ไม่มีขั้ว (เกนคงที่)" : stable ? "เสถียร (ขั้วทุกตัวอยู่ซีกซ้าย)" : "ไม่เสถียรแบบเอเชิงเส้นกำกับ (มีขั้วที่ 0 หรือซีกขวา)"]);
      return "<table class='tfm-rd'>" + rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td class='mono'>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>";
    }

    function outLabel() { var o = st.sys.outs.filter(function (x) { return x.k === st.out; })[0]; return o.l; }

    function renderExplore() {
      var p = si(st.p), tf = st.sys.tf(p, st.out);
      ex.innerHTML = "";
      var h = el("div", "tfm-head", texHTML("G(s) = " + outLabel().replace(/\\ \(.*\)$/, "") + " = " + st.sys.sym(st.out), true));
      ex.appendChild(h);
      var ol = el("ol", "tfm-steps");
      st.sys.steps(p, st.out).forEach(function (s) { ol.appendChild(el("li", null, rich(s))); });
      ex.appendChild(ol);
      ex.appendChild(el("div", "tfm-res", texHTML("G(s) = " + fracTex(trim(tf.N), trim(tf.D)), true)));
      var grid = el("div", "tfm-plots");
      var a = el("figure", "tfm-plot"), b = el("figure", "tfm-plot"), c = el("div", "tfm-rdbox");
      grid.appendChild(c); grid.appendChild(a); grid.appendChild(b);
      ex.appendChild(grid);
      c.innerHTML = readouts(tf);
      drawPZ(a, tf); a.appendChild(el("figcaption", null, "ระนาบ s: × ขั้ว ○ ศูนย์"));
      drawStep(b, tf); b.appendChild(el("figcaption", null, "ผลตอบสนองต่อขั้นบันไดหนึ่งหน่วย (เส้นประ = เกน DC)"));
      ex.appendChild(el("p", "hint", "อ่านคำอธิบายเต็มที่ <a href='" + st.sys.page + "'>ชีทที่เกี่ยวข้อง</a> · ลิงก์นี้เปิดระบบนี้ตรง ๆ: <code>#lab=" + st.sys.id + "</code>"));
    }

    function newProblem() {
      var pool = selScope.value === "sys" ? [st.sys] : list;
      var s = pool[Math.floor(Math.random() * pool.length)];
      st.sys = s; selSys.value = s.id;
      st.out = s.outs[Math.floor(Math.random() * s.outs.length)].k;
      fillOuts();
      st.p = {}; s.params.forEach(function (q) { st.p[q.k] = q.pr[Math.floor(Math.random() * q.pr.length)]; });
      var tf = s.tf(si(st.p), st.out), info = stdInfo(tf), asks = [];
      if (isFinite(info.dc) && info.dc !== 0) asks.push({ k: "dc", l: "เกน DC  G(0)", v: info.dc });
      if (info.tau != null) asks.push({ k: "tau", l: "ค่าคงเวลา τ [s]", v: info.tau });
      if (info.wn != null) asks.push({ k: "wn", l: "ωn [rad/s]", v: info.wn }, { k: "zeta", l: "ζ", v: info.zeta });
      st.prob = { tf: tf, ask: asks.length ? asks[Math.floor(Math.random() * asks.length)] : null, done: false, tfOk: false };
      st.hint = 0;
      showFig(); buildParams(false); renderPractice();
    }

    function renderPractice() {
      pr.innerHTML = "";
      var q = st.prob;
      pr.appendChild(el("p", "tfm-q", rich("<b>โจทย์:</b> " + esc(st.sys.name) + " ใช้ค่าในตารางข้างรูป จงหา \\(G(s) = " + outLabel() + "\\)")));
      var row = el("div", "tfm-ans");
      var inp = document.createElement("input"); inp.type = "text"; inp.className = "tfm-in mono"; inp.placeholder = "เช่น 1/(0.1s+1) หรือ 10^6/(s^2+1000s+10^6)"; inp.setAttribute("aria-label", "พิมพ์ G(s)");
      inp.autocomplete = "off"; inp.spellcheck = false;
      var bc = el("button", "btn btn-sm", "ตรวจ"), bh = el("button", "btn btn-ghost btn-sm", "ขอคำใบ้"), bs = el("button", "btn btn-ghost btn-sm", "เฉลย"), bn = el("button", "btn btn-ghost btn-sm", "โจทย์ใหม่ ↻");
      [bc, bh, bs, bn].forEach(function (b) { b.type = "button"; });
      row.appendChild(inp); row.appendChild(bc);
      pr.appendChild(row);
      var preview = el("div", "tfm-preview");
      pr.appendChild(preview);
      var fb = el("div", "tfm-fb"); fb.setAttribute("aria-live", "polite");
      pr.appendChild(fb);
      var act = el("div", "tfm-act"); act.appendChild(bh); act.appendChild(bs); act.appendChild(bn);
      pr.appendChild(act);
      var hints = el("ol", "tfm-steps tfm-hints");
      pr.appendChild(hints);
      var follow = el("div", "tfm-follow");
      pr.appendChild(follow);
      var score = el("p", "hint tfm-score");
      pr.appendChild(score);
      function paintScore() { score.textContent = "คะแนนสะสมในเครื่องนี้: ถูก " + st.score.ok + " จาก " + st.score.n + " ข้อ"; }
      paintScore();
      var steps = st.sys.steps(si(st.p), st.out);
      function paintHints(all) {
        hints.innerHTML = "";
        var n = all ? steps.length : st.hint;
        for (var i = 0; i < n; i++) hints.appendChild(el("li", null, rich(steps[i])));
      }
      inp.addEventListener("input", function () {
        try { var u = CS.parseTF(inp.value); preview.innerHTML = texHTML("G(s) = " + fracTex(trim(u.N), trim(u.D)), false); }
        catch (e) { preview.textContent = inp.value.trim() ? "… " + e.message : ""; }
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") bc.click(); });
      bc.addEventListener("click", function () {
        var u;
        try { u = CS.parseTF(inp.value); } catch (e) { fb.className = "tfm-fb bad"; fb.textContent = "อ่านนิพจน์ไม่ได้: " + e.message + " (ใช้ s เป็นตัวแปร เช่น 1/(0.1s+1))"; return; }
        var r = compare(u, q.tf), first = !q.done;
        if (r.ok) {
          fb.className = "tfm-fb ok"; fb.innerHTML = "✓ ถูกต้อง G(s) ของคุณเท่ากับคำตอบทางคณิตศาสตร์ (เทียบที่ 25 ความถี่ คลาดไม่เกิน " + (r.err * 100).toFixed(2) + "%)";
          if (first) { st.score.ok++; st.score.n++; LS.set("tfm-score", st.score); paintScore(); }
          q.done = true; q.tfOk = true; showFollow();
        } else {
          var msg = "✗ ยังไม่ตรง";
          if (r.orderU !== r.orderT) msg += " · อันดับของตัวส่วนคือ " + r.orderU + " แต่ระบบนี้มีอันดับ " + r.orderT + " (นับตัวเก็บพลังงานอิสระดู)";
          else if (r.factor != null) msg += " · รูปร่างถูกแล้ว แต่ผิดไปเป็นเท่าตัวคงที่ " + pn(r.factor, 3) + " เท่า (ตรวจเกน ตัวเศษ หรือเครื่องหมาย)";
          else if (r.polesOk) msg += " · ขั้วถูกแล้ว (ตัวส่วนถูก) ให้ตรวจตัวเศษ";
          else msg += " · ขั้วยังไม่ตรง ลองตรวจตัวส่วนด้วย s → 0 และ s → ∞";
          fb.className = "tfm-fb bad"; fb.textContent = msg;
          if (first) { st.score.n++; LS.set("tfm-score", st.score); paintScore(); q.done = true; }
        }
      });
      bh.addEventListener("click", function () { if (st.hint < steps.length) st.hint++; paintHints(false); if (st.hint >= steps.length) bh.disabled = true; });
      bs.addEventListener("click", function () {
        paintHints(true);
        fb.className = "tfm-fb"; fb.innerHTML = "เฉลย: " + texHTML("G(s) = " + st.sys.sym(st.out) + " = " + fracTex(trim(q.tf.N), trim(q.tf.D)), false);
        if (!q.done) { st.score.n++; LS.set("tfm-score", st.score); paintScore(); q.done = true; }
        showFollow(true);
      });
      bn.addEventListener("click", newProblem);
      function showFollow(reveal) {
        follow.innerHTML = "";
        if (!q.ask) return;
        var r2 = el("div", "tfm-ans");
        r2.appendChild(el("span", null, "ต่ออีกข้อ: " + q.ask.l + " = "));
        var i2 = document.createElement("input"); i2.type = "text"; i2.className = "tfm-in tfm-in-s mono"; i2.setAttribute("aria-label", q.ask.l);
        var b2 = el("button", "btn btn-sm", "ตรวจ"); b2.type = "button";
        var f2 = el("span", "tfm-fb2");
        r2.appendChild(i2); r2.appendChild(b2); r2.appendChild(f2);
        follow.appendChild(r2);
        b2.addEventListener("click", function () {
          var v = parseFloat(String(i2.value).replace(/[×x]\s*10\^/i, "e").replace("−", "-"));
          if (!isFinite(v)) { f2.textContent = "พิมพ์เป็นตัวเลข เช่น 0.05 หรือ 2.5e-3"; f2.className = "tfm-fb2 bad"; return; }
          var ok = Math.abs(v - q.ask.v) <= 0.02 * Math.abs(q.ask.v);
          f2.className = "tfm-fb2 " + (ok ? "ok" : "bad");
          f2.textContent = ok ? "✓ ถูก (" + pn(q.ask.v, 4) + ")" : "✗ คำตอบคือ " + pn(q.ask.v, 4);
        });
        if (reveal) { i2.value = ""; }
      }
      paintHints(false);
    }

    function setMode(mode) {
      st.mode = mode;
      bEx.setAttribute("aria-pressed", mode === "explore"); bPr.setAttribute("aria-pressed", mode === "practice");
      ex.hidden = mode !== "explore"; pr.hidden = mode !== "practice";
      lab3.style.display = mode === "practice" ? "" : "none";
      lab1.style.display = lab2.style.display = "";
      if (mode === "explore") { defaults(); fillOuts(); showFig(); buildParams(true); renderExplore(); foot.textContent = "เลื่อนแถบหรือพิมพ์ค่าเอง (หน่วยตามวงเล็บ) · ทุกบรรทัดของวิธีทำคำนวณจากค่าที่ตั้ง"; }
      else { newProblem(); foot.textContent = "พิมพ์ได้ทั้งรูปแยกตัวประกอบและรูปกระจาย เช่น 1/((0.1s+1)(0.02s+1)) · ใช้ ^ แทนยกกำลัง 10^-3 หรือ 1e-3 · คูณกันใช้ * หรือเขียนติดกัน"; }
    }
    selSys.value = st.sys.id; fillOuts();
    selSys.addEventListener("change", function () { st.sys = SYS[selSys.value]; st.out = st.sys.outs[0].k; fillOuts(); if (st.mode === "explore") { defaults(); showFig(); buildParams(true); renderExplore(); } else { selScope.value = "sys"; newProblem(); } });
    selOut.addEventListener("change", function () { st.out = selOut.value; if (st.mode === "explore") renderExplore(); else { var tf = st.sys.tf(si(st.p), st.out); st.prob.tf = tf; st.prob.done = false; renderPractice(); } });
    selScope.addEventListener("change", function () { if (st.mode === "practice") newProblem(); });
    bEx.addEventListener("click", function () { setMode("explore"); });
    bPr.addEventListener("click", function () { setMode("practice"); });
    setMode("explore");
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll(".tfm-lab"), initLab); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(typeof window !== "undefined" ? window : globalThis);
