/* Syntax, graph templates and AI prompt pack on /tools/latex-equation-editor/ (both languages).
   <div class="mt-aipack"></div> — reads the LaTeX box of the editor above (#mt-tex, assets/mt-ui.js) and never changes it.
   Needs mathkit.js + /assets/vendor/katex.min.js (legend, MathML). Self-contained parser for plain maths → tree → LaTeX,
   Python/NumPy, pgfplots, GeoGebra, Unicode; numerical features of each curve (roots, extrema, asymptotes, Simpson integral).
   "Send to the board" fires the event mt-board:add-graph that assets/mt-board.js listens for.
   Three outputs: (1) the equation in 7 copy formats, (2) a graph from 10 templates + TikZ/Python/Desmos/GeoGebra code,
   (3) prompts for AI chats (explain, solve, practice set, plotting code) and for image generators (ChatGPT, Gemini, Midjourney, SD).
   State is kept in localStorage "mt-aipack-v1". */
(function () {
  "use strict";
  var MK = window.MK;
  var EN = document.documentElement.lang === "en";
  var L = function (th, en) { return EN ? en : th; };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var K = function (tex) { try { return MK ? MK.texStr(tex, false) : esc(tex); } catch (e) { return esc(tex); } };
  var STORE = "mt-aipack-v1";
  /* same colours as the board's function graphs (FNCOL in mt-board.js) */
  var COL = ["#1f5fa8", "#c94f18", "#2f7d4f", "#8e44ad", "#d81b60"];
  var CN = { th: ["สีน้ำเงิน", "สีส้ม", "สีเขียว", "สีม่วง", "สีชมพู"], en: ["blue", "orange", "green", "purple", "pink"] };
  var DN = { th: { "": "เส้นทึบ", dash: "เส้นประ", dot: "เส้นจุด" }, en: { "": "solid", dash: "dashed", dot: "dotted" } };
  var UL = EN ? "en" : "th";

  /* ---------- plain maths → tree ---------- */
  var FN = ["sinh", "cosh", "tanh", "asin", "acos", "atan", "sqrt", "sin", "cos", "tan", "sec", "csc", "cot", "exp", "abs", "log", "ln"];
  var GU = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", zeta: "ζ", theta: "θ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Sigma: "Σ", Phi: "Φ", Omega: "Ω", eta: "η" };
  var GREEK = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "theta", "lambda", "mu", "pi", "rho", "sigma", "tau", "phi", "omega"];
  var WORDS = FN.concat(GREEK).sort(function (a, b) { return b.length - a.length; });
  function Err(th, en) { return new Error(L(th, en)); }
  function lex(src) {
    var s = String(src).replace(/π/g, "pi").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/\*\*/g, "^").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=").replace(/√/g, "sqrt").replace(/ω/g, "omega").replace(/τ/g, "tau").replace(/θ/g, "theta");
    var t = [], i = 0, m;
    while (i < s.length) {
      var c = s[i], r = s.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      if ((m = /^(\d+\.?\d*|\.\d+)/.exec(r))) { t.push({ k: "n", v: m[1] }); i += m[1].length; continue; }
      if ((m = /^[a-zA-Z]+/.exec(r))) {
        var w = m[0]; i += w.length;
        while (w) {
          var f = null; for (var j = 0; j < WORDS.length; j++) if (w.indexOf(WORDS[j]) === 0) { f = WORDS[j]; break; }
          if (f) { t.push({ k: FN.indexOf(f) >= 0 ? "f" : "v", v: f }); w = w.slice(f.length); } else { t.push({ k: "v", v: w[0] }); w = w.slice(1); }
        }
        continue;
      }
      if ((m = /^(<=|>=|!=|[-+*/^(),=<>!])/.exec(r))) { t.push({ k: "o", v: m[1] }); i += m[1].length; continue; }
      throw Err("ไม่รู้จักเครื่องหมาย “" + c + "”", "Unknown character “" + c + "”");
    }
    return t;
  }
  function parse(src) {
    var t = lex(src), p = 0;
    if (!t.length) throw Err("ยังไม่มีสมการ", "Nothing to read yet");
    var isOp = function (v) { return t[p] && t[p].k === "o" && t[p].v === v; };
    var eat = function (v) { if (!isOp(v)) throw t[p] ? Err("คาดว่าจะเจอ “" + v + "” แต่เจอ “" + t[p].v + "”", "Expected “" + v + "” but found “" + t[p].v + "”") : Err("วงเล็บยังไม่ปิด", "A bracket is not closed"); p++; };
    var starts = function () { var k = t[p]; return k && (k.k !== "o" || k.v === "("); };
    function rel() { var a = sum(); while (t[p] && t[p].k === "o" && ["=", "<", ">", "<=", ">=", "!="].indexOf(t[p].v) >= 0) { var o = t[p++].v; a = { t: "rel", o: o, a: a, b: sum() }; } return a; }
    function sum() { var a = term(); while (isOp("+") || isOp("-")) { var o = t[p++].v; a = { t: "op", o: o, a: a, b: term() }; } return a; }
    function term() { var a = unary(); for (;;) { if (isOp("*") || isOp("/")) { var o = t[p++].v; a = { t: "op", o: o, a: a, b: unary() }; } else if (starts()) a = { t: "op", o: "*", a: a, b: power(), imp: 1 }; else break; } return a; }
    function unary() { if (isOp("-")) { p++; return { t: "neg", a: unary() }; } if (isOp("+")) { p++; return unary(); } return power(); }
    function power() { var b = post(); if (isOp("^")) { p++; return { t: "op", o: "^", a: b, b: unary() }; } return b; }
    function post() { var a = prim(); while (isOp("!")) { p++; a = { t: "fact", a: a }; } return a; }
    function prim() {
      var k = t[p]; if (!k) throw Err("สมการยังไม่จบ", "The expression ends too early");
      if (k.k === "n") { p++; return { t: "n", v: k.v }; }
      if (k.k === "v") { p++; return { t: "v", v: k.v }; }
      if (k.k === "f") { p++; var pw = null, a; if (isOp("^")) { p++; pw = post(); } if (isOp("(")) { p++; a = sum(); eat(")"); } else a = power(); return { t: "fn", f: k.v, a: a, pw: pw }; }
      if (isOp("(")) { p++; var e = sum(); eat(")"); return e; }
      throw Err("ไม่คาดว่าจะเจอ “" + k.v + "” ตรงนี้", "Unexpected “" + k.v + "”");
    }
    var r = rel(); if (p < t.length) throw Err("มีส่วนเกิน: “" + t[p].v + "”", "Extra input: “" + t[p].v + "”"); return r;
  }

  /* ---------- tree → LaTeX ---------- */
  var TEXFN = { asin: "\\arcsin", acos: "\\arccos", atan: "\\arctan", sec: "\\sec", csc: "\\csc", cot: "\\cot", sinh: "\\sinh", cosh: "\\cosh", tanh: "\\tanh", sin: "\\sin", cos: "\\cos", tan: "\\tan", ln: "\\ln", log: "\\log" };
  var pr = function (n) { return n.t === "rel" ? 0 : n.t === "op" ? { "+": 1, "-": 1, "*": 2, "/": 5, "^": 4 }[n.o] : n.t === "neg" ? 1.5 : 5; };
  var lp = function (s) { return "\\left(" + s.trim() + "\\right)"; };
  function first(n) { while ((n.t === "op" && n.o !== "/") || n.t === "fact") n = n.a; return n; }
  function Lx(n) {
    switch (n.t) {
      case "n": return n.v;
      case "v": return GREEK.indexOf(n.v) >= 0 ? "\\" + n.v + " " : n.v;
      case "neg": return "-" + (pr(n.a) < 2 ? lp(Lx(n.a)) : Lx(n.a));
      case "fact": return (pr(n.a) < 5 || n.a.t === "fn" ? lp(Lx(n.a)) : Lx(n.a)) + "!";
      case "rel": return Lx(n.a).trim() + " " + { "=": "=", "<": "<", ">": ">", "<=": "\\le", ">=": "\\ge", "!=": "\\ne" }[n.o] + " " + Lx(n.b).trim();
      case "fn": {
        var a = Lx(n.a).trim();
        if (n.f === "sqrt") return "\\sqrt{" + a + "}";
        if (n.f === "abs") return "\\left|" + a + "\\right|";
        if (n.f === "exp") return "e^{" + a + "}";
        return TEXFN[n.f] + (n.pw ? "^{" + Lx(n.pw).trim() + "}" : "") + (n.a.t === "n" || n.a.t === "v" ? " " + a : lp(a));
      }
      default: {
        var o = n.o, A = n.a, B = n.b;
        if (o === "+") return Lx(A).trim() + " + " + (B.t === "neg" ? lp(Lx(B)) : Lx(B).trim());
        if (o === "-") return Lx(A).trim() + " - " + (pr(B) <= 1.5 ? lp(Lx(B)) : Lx(B).trim());
        if (o === "/") return "\\frac{" + Lx(A).trim() + "}{" + Lx(B).trim() + "}";
        if (o === "^") return (A.t === "n" || A.t === "v" ? Lx(A).trim() : lp(Lx(A))) + "^{" + Lx(B).trim() + "}";
        var la = pr(A) < 1.5 ? lp(Lx(A)) : Lx(A).trim(), rb = pr(B) < 2 ? lp(Lx(B)) : Lx(B).trim();
        return la + (first(B).t === "n" && pr(B) >= 2 ? " \\cdot " : " ") + rb;
      }
    }
  }
  var TeX = function (n) { return Lx(n).trim(); };

  /* ---------- tree → code / text ---------- */
  var SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
  var supd = function (s) { return s.split("").map(function (d) { return SUP[d]; }).join(""); };
  var pp = function (n) { return n.t === "rel" ? 0 : n.t === "op" ? { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 }[n.o] : n.t === "neg" ? 1.5 : 5; };
  var isInt = function (n) { return n.t === "n" && /^\d+$/.test(n.v); };
  var CF = {
    py: { v: function (v) { return v === "pi" ? "np.pi" : v === "e" ? "np.e" : v; }, minus: "-", div: " / ", mul: function () { return " * "; }, pow: function (s) { return "**" + s; }, eExp: 1,
      fn: function (f, a) { return { sec: "(1 / np.cos(" + a + "))", csc: "(1 / np.sin(" + a + "))", cot: "(1 / np.tan(" + a + "))", asin: "np.arcsin(" + a + ")", acos: "np.arccos(" + a + ")", atan: "np.arctan(" + a + ")", ln: "np.log(" + a + ")", log: "np.log10(" + a + ")" }[f] || "np." + f + "(" + a + ")"; },
      fact: function (a) { return "special.factorial(" + a + ")"; } },
    pgf: { v: function (v) { return v === "e" ? "exp(1)" : v; }, minus: "-", div: "/", mul: function () { return "*"; }, pow: function (s) { return "^" + s; }, eExp: 1,
      fn: function (f, a) { return { ln: "ln(" + a + ")", log: "log10(" + a + ")", csc: "cosec(" + a + ")" }[f] || f + "(" + a + ")"; }, fact: function (a) { return "factorial(" + a + ")"; } },
    ggb: { v: function (v) { return v === "e" ? "exp(1)" : v; }, minus: "-", div: " / ", mul: function () { return " * "; }, pow: function (s) { return "^" + s; }, eExp: 1,
      fn: function (f, a) { return (f === "log" ? "lg" : f) + "(" + a + ")"; } },
    asc: { v: function (v) { return v; }, minus: "-", div: "/", mul: function (l, r) { return /\d$/.test(l) && /^[a-z(]/i.test(r) ? "" : "*"; }, pow: function (s) { return "^" + s; }, eExp: 0,
      fn: function (f, a) { return f + "(" + a + ")"; } },
    uni: { v: function (v) { return GU[v] || v; }, minus: "−", div: "/", mul: function (l, r) { return /^[\d.]/.test(r) ? "·" : ""; }, eExp: 0,
      rel: function (o) { return { "<=": "≤", ">=": "≥", "!=": "≠" }[o] || o; },
      pow: function (s, b) { return isInt(b) ? supd(b.v) : b.t === "neg" && isInt(b.a) ? "⁻" + supd(b.a.v) : "^" + s; },
      fn: function (f, a) { return f === "sqrt" ? "√(" + a + ")" : f === "abs" ? "|" + a + "|" : f === "exp" ? "e^(" + a + ")" : ({ asin: "arcsin", acos: "arccos", atan: "arctan" }[f] || f) + "(" + a + ")"; } }
  };
  function P(n, c) {
    var w = function (m, cond) { return cond ? "(" + P(m, c) + ")" : P(m, c); };
    switch (n.t) {
      case "n": return n.v;
      case "v": return c.v(n.v);
      case "neg": return c.minus + w(n.a, pp(n.a) < 2 || (n.a.t === "op" && n.a.o === "^"));
      case "fact": return c.fact ? c.fact(P(n.a, c)) : w(n.a, pp(n.a) < 5) + "!";
      case "rel": return P(n.a, c) + " " + (c.rel ? c.rel(n.o) : n.o) + " " + P(n.b, c);
      case "fn": { var f = c.fn(n.f, P(n.a, c)); return n.pw ? "(" + f + ")" + c.pow(w(n.pw, pp(n.pw) < 5), n.pw) : f; }
      default: {
        var o = n.o, A = n.a, B = n.b, q = pp(n);
        if (o === "^") { if (c.eExp && A.t === "v" && A.v === "e") return c.fn("exp", P(B, c)); return w(A, pp(A) < 5) + c.pow(w(B, pp(B) < 5), B); }
        var Ls = w(A, pp(A) < q), Rs = w(B, pp(B) < q || B.t === "neg" || (pp(B) === q && (o === "-" || o === "/")));
        if (o === "*") return Ls + c.mul(Ls, Rs) + Rs;
        return Ls + (o === "+" ? " + " : o === "-" ? " " + c.minus + " " : c.div) + Rs;
      }
    }
  }

  /* ---------- tree → number ---------- */
  var EV = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: function (x) { return 1 / Math.cos(x); }, csc: function (x) { return 1 / Math.sin(x); }, cot: function (x) { return 1 / Math.tan(x); }, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
  function fct(n) { if (n < 0 || n % 1 || n > 170) return NaN; var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
  function pw(a, b) { if (a >= 0 || Number.isInteger(b)) return Math.pow(a, b); for (var q = 3; q < 16; q += 2) { var k = b * q; if (Math.abs(k - Math.round(k)) < 1e-9) return (Math.round(k) % 2 ? -1 : 1) * Math.pow(-a, b); } return NaN; }
  function comp(n) {
    switch (n.t) {
      case "n": { var v = +n.v; return function () { return v; }; }
      case "v":
        if (n.v === "x" || n.v === "t") return function (x) { return x; };
        if (n.v === "pi") return function () { return Math.PI; };
        if (n.v === "e") return function () { return Math.E; };
        throw Err("ตัวแปร “" + n.v + "” ยังไม่มีค่า กราฟใช้ x เป็นตัวแปร", "“" + n.v + "” has no value; the graph variable is x");
      case "neg": { var a = comp(n.a); return function (x) { return -a(x); }; }
      case "fact": { var a1 = comp(n.a); return function (x) { return fct(a1(x)); }; }
      case "fn": { var g = comp(n.a), f = EV[n.f], k = n.pw ? comp(n.pw) : null; return k ? function (x) { return pw(f(g(x)), k(x)); } : function (x) { return f(g(x)); }; }
      case "op": {
        var A = comp(n.a), B = comp(n.b);
        return n.o === "+" ? function (x) { return A(x) + B(x); } : n.o === "-" ? function (x) { return A(x) - B(x); } : n.o === "*" ? function (x) { return A(x) * B(x); } : n.o === "/" ? function (x) { return A(x) / B(x); } : function (x) { return pw(A(x), B(x)); };
      }
      default: throw Err("ใส่เฉพาะด้านขวาของสมการ เช่น x^2 - 2x", "Type only the right-hand side, e.g. x^2 - 2x");
    }
  }
  function rn(n) { if (!n || typeof n !== "object") return n; if (n.t === "v" && n.v === "t") return { t: "v", v: "x" }; var o = {}, k; for (k in n) o[k] = n[k]; ["a", "b", "pw"].forEach(function (k2) { if (n[k2]) o[k2] = rn(n[k2]); }); return o; }
  var rhs = function (a) { return a.t === "rel" && a.o === "=" ? a.b : a; };
  var hasX = function (n) { return !!n && typeof n === "object" && ((n.t === "v" && n.v === "x") || hasX(n.a) || hasX(n.b) || hasX(n.pw)); };
  var num = function (s) { var v = comp(parse(String(s)))(0); if (!isFinite(v)) throw new Error("nan"); return v; };

  /* ---------- LaTeX → Unicode text / plain maths ---------- */
  var SYM = { cdot: "·", times: "×", pm: "±", mp: "∓", div: "÷", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", equiv: "≡", propto: "∝", infty: "∞", to: "→", rightarrow: "→", Rightarrow: "⇒", Leftrightarrow: "⇔", partial: "∂", nabla: "∇", int: "∫", iint: "∬", sum: "∑", prod: "∏", angle: "∠", circ: "°", "in": "∈", forall: "∀", exists: "∃", ldots: "…", cdots: "⋯", perp: "⊥", square: "□", text: "", mathrm: "", mathcal: "", mathbf: "", boldsymbol: "", left: "", right: "", displaystyle: "", quad: " ", qquad: "  ", arcsin: "arcsin", arccos: "arccos", arctan: "arctan", begin: "", end: "" };
  function texToUni(l) {
    var s = l, wr = function (t) { return /^[\w.α-ωΑ-Ω]+$/.test(t) ? t : "(" + t + ")"; };
    for (var k = 0; k < 6; k++) s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, function (m, a, b) { return wr(a.trim()) + "/" + wr(b.trim()); }).replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
    s = s.replace(/\\[,;:! ]/g, " ").replace(/\^\{(-?\d+)\}|\^(\d)/g, function (m, a, b) { return supd(a || b); });
    return s.replace(/\\([a-zA-Z]+)/g, function (m, w) { return SYM[w] != null ? SYM[w] : GU[w] || w; }).replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  }
  function texToPlain(l) {
    var s = l.replace(/\\left\|(.*?)\\right\|/g, "abs($1)").replace(/\\arc(sin|cos|tan)/g, "a$1");
    for (var k = 0; k < 6; k++) s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))").replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)").replace(/\^\{([^{}]*)\}/g, "^($1)").replace(/_\{([^{}]*)\}/g, "");
    return s.replace(/\\left|\\right/g, "").replace(/\\cdot|\\times/g, "*").replace(/\\[,;:! ]|\\quad/g, " ").replace(/\\([a-zA-Z]+)/g, "$1").replace(/\{/g, "(").replace(/\}/g, ")");
  }

  /* ---------- numbers ---------- */
  var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
  function piLab(v, tex) {
    var r = v / Math.PI, ds = [1, 2, 3, 4, 6];
    for (var i = 0; i < ds.length; i++) {
      var d = ds[i], n = Math.round(r * d);
      if (Math.abs(r * d - n) < 1e-6) {
        if (n === 0) return "0";
        var g = gcd(Math.abs(n), d), N = n / g, D = d / g, a = Math.abs(N), s = N < 0 ? "-" : "", nm = (a === 1 ? "" : a) + (tex ? "\\pi" : "π");
        return D === 1 ? s + nm : tex ? s + "\\frac{" + nm + "}{" + D + "}" : s + nm + "/" + D;
      }
    }
    return null;
  }
  var fmtA = function (v) { return String(Math.abs(v) < 1e-12 ? 0 : +v.toFixed(4)); };
  var fmt = function (v) { return !isFinite(v) ? "—" : String(Math.abs(v) < 1e-9 ? 0 : +v.toFixed(Math.abs(v) >= 100 ? 1 : 3)).replace("-", "−"); };
  var fx = function (v) { return G.pi ? (piLab(v) || fmt(v)).replace("-", "−") : fmt(v); };
  function ticks(a, b, n, pi) {
    var raw = (b - a) / Math.max(1, n), st, v = [];
    if (pi) { var c = [0.25, 0.5, 1, 2, 4, 8, 16].map(function (k) { return k * Math.PI; }); st = c.filter(function (x) { return x >= raw; })[0] || c[c.length - 1]; }
    else { var e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e; st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; }
    for (var k = Math.ceil(a / st - 1e-9); k * st <= b + 1e-9; k++) v.push(Math.abs(k * st) < st * 1e-9 ? 0 : k * st);
    return v;
  }

  /* ---------- templates and state ---------- */
  var TPL = [
    { id: "damped", n: ["การสั่นแบบหน่วง", "Damped oscillation"], topic: ["การสั่นแบบหน่วง (damped oscillation)", "Damped oscillation"], en: "a damped oscillation inside its exponential envelope", f: [["e^(-0.3x)*sin(2x)", "", 0], ["e^(-0.3x)", "dash", 1], ["-e^(-0.3x)", "dash", 1]], x: ["0", "12"], y: ["-1.1", "1.1"], xl: "t", yl: "y(t)" },
    { id: "parabola", n: ["พาราโบลาและราก", "Parabola and roots"], topic: ["รากของสมการกำลังสอง", "Roots of a quadratic"], en: "the roots of a quadratic function", f: [["x^2 - 2x - 3", "", 0]], x: ["-3", "5"], y: ["-5", "6"] },
    { id: "trig", n: ["ไซน์และโคไซน์", "Sine and cosine"], topic: ["ฟังก์ชันไซน์และโคไซน์", "Sine and cosine functions"], en: "sine and cosine waves", f: [["sin(x)", "", 0], ["cos(x)", "dash", 1]], x: ["-2pi", "2pi"], y: ["-1.5", "1.5"], pi: 1 },
    { id: "decay", n: ["การสลายเอกซ์โพเนนเชียล", "Exponential decay"], topic: ["การสลายแบบเอกซ์โพเนนเชียล", "Exponential decay"], en: "exponential decay at two different rates", f: [["e^(-x)", "", 0], ["e^(-0.5x)", "dash", 2]], x: ["-0.5", "5"], y: ["-0.1", "1.2"] },
    { id: "rc", n: ["ชาร์จตัวเก็บประจุ RC", "RC capacitor charging"], topic: ["การชาร์จตัวเก็บประจุในวงจร RC", "Charging a capacitor in an RC circuit"], en: "charging a capacitor in an RC circuit, time measured in time constants", f: [["1 - e^(-x)", "", 0], ["0.632", "dot", 1]], x: ["0", "5"], y: ["0", "1.1"], xl: "t/\\tau", yl: "v_C/V_s" },
    { id: "area", n: ["พื้นที่ใต้กราฟ", "Area under a curve"], topic: ["อินทิกรัลจำกัดเขตกับพื้นที่ใต้กราฟ", "Definite integrals and the area under a curve"], en: "a definite integral shown as the area under a curve", f: [["x^2", "", 0]], x: ["-1", "3"], y: ["-1", "9"], sh: [0, "0", "2"] },
    { id: "tan", n: ["แทนเจนต์และเส้นกำกับ", "Tangent and asymptotes"], topic: ["ฟังก์ชันแทนเจนต์และเส้นกำกับแนวตั้ง", "The tangent function and its vertical asymptotes"], en: "the tangent function and its vertical asymptotes", f: [["tan(x)", "", 0]], x: ["-2pi", "2pi"], y: ["-4", "4"], pi: 1 },
    { id: "inverse", n: ["eˣ กับ ln x", "eˣ and ln x"], topic: ["ฟังก์ชันผกผัน: เอกซ์โพเนนเชียลกับลอการิทึมธรรมชาติ", "Inverse functions: the exponential and the natural logarithm"], en: "the exponential and natural logarithm as inverse functions mirrored across y = x", f: [["e^x", "", 0], ["ln(x)", "", 1], ["x", "dot", 3]], x: ["-3", "5"], y: ["-3", "5"] },
    { id: "step2", n: ["ระบบอันดับสอง", "Second-order system"], topic: ["ผลตอบสนองขั้นบันไดของระบบอันดับสองแบบหน่วงน้อย", "Step response of an underdamped second-order system"], en: "the step response of an underdamped second-order system", f: [["1 - e^(-0.5x)*(cos(2x) + 0.25sin(2x))", "", 0], ["1", "dot", 1]], x: ["0", "12"], y: ["0", "1.6"], xl: "t", yl: "c(t)" },
    { id: "normal", n: ["การแจกแจงปกติ", "Normal distribution"], topic: ["การแจกแจงปกติมาตรฐาน", "The standard normal distribution"], en: "the standard normal distribution", f: [["e^(-x^2/2)/sqrt(2pi)", "", 0]], x: ["-4", "4"], y: ["-0.05", "0.45"], sh: [0, "-1", "1"] }
  ];
  var tn = function (a) { return a[EN ? 1 : 0]; };
  var G = {}, A = { task: "explain", level: "y1", lang: EN ? "en" : "thx", plang: "en", useEq: true, useGraph: true, topic: "", topicEn: "", extra: "", nq: "5", code: "py", ai: "gpt", ar: "16:9", style: "textbook", txt: "none" };
  var fmtK = "chat", gfmt = "tikz", V = null, FEAT = [], TEX = "", PLAIN = null;
  function applyTpl(t) {
    G = { tpl: t.id, fns: t.f.map(function (r) { return { e: r[0], d: r[1], c: r[2] }; }), xmin: t.x[0], xmax: t.x[1], ymin: t.y[0], ymax: t.y[1], yauto: false, pi: !!t.pi, grid: true, title: tn(t.n), xl: t.xl || "x", yl: t.yl || "y",
      sh: t.sh ? { on: true, i: t.sh[0], a: t.sh[1], b: t.sh[2] } : { on: false, i: 0, a: "0", b: "1" } };
    A.topic = tn(t.topic); A.topicEn = t.en;
  }
  applyTpl(TPL[0]);
  try { var sv = JSON.parse(localStorage.getItem(STORE) || "null"); if (sv && sv.lang === UL) { if (sv.G && sv.G.fns) G = sv.G; if (sv.A) for (var k0 in sv.A) A[k0] = sv.A[k0]; if (sv.fmt) fmtK = sv.fmt; if (sv.gfmt) gfmt = sv.gfmt; } } catch (e) { }
  var svT; function save() { clearTimeout(svT); svT = setTimeout(function () { try { localStorage.setItem(STORE, JSON.stringify({ lang: UL, G: G, A: A, fmt: fmtK, gfmt: gfmt })); } catch (e) { } }, 300); }

  function copy(text, btn) {
    var done = function (ok) { if (!btn) return; var o = btn.dataset.l || btn.textContent; btn.dataset.l = o; btn.textContent = ok ? L("คัดลอกแล้ว ✓", "Copied ✓") : L("คัดลอกไม่ได้ ลองเลือกข้อความเอง", "Copy failed; select the text instead"); setTimeout(function () { btn.textContent = o; }, 1600); };
    var fallback = function () { var ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) { } ta.remove(); done(ok); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); else fallback();
  }
  function seg(items, cur, attr) { return items.map(function (it) { return '<button type="button" ' + attr + '="' + it[0] + '" aria-pressed="' + (it[0] === cur) + '">' + esc(it[1]) + (it[2] ? "<small>" + esc(it[2]) + "</small>" : "") + "</button>"; }).join(""); }
  function opt(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }

  /* ---------- copy formats for the equation ---------- */
  var FMT = [
    ["chat", L("แชต AI ($$…$$)", "AI chat ($$…$$)"), function (l) { return "$$\n" + l + "\n$$"; }, L("ChatGPT, Claude และ Gemini แสดงสมการจาก $$…$$ ได้ วางไว้ก่อนคำถามได้เลย", "ChatGPT, Claude and Gemini render maths written as $$…$$; paste it before your question.")],
    ["raw", "LaTeX", function (l) { return l; }, L("วางใน Overleaf หรือ Word: แทรก → สมการ → เลือกโหมด LaTeX แล้ววาง", "Paste into Overleaf, or into Word: Insert → Equation → LaTeX mode, then paste.")],
    ["inline", L("อินไลน์ $…$", "Inline $…$"), function (l) { return "$" + l + "$"; }, L("ใช้กลางประโยคใน Markdown, Notion, Obsidian, Jupyter", "For maths inside a sentence in Markdown, Notion, Obsidian or Jupyter.")],
    ["bracket", "\\[ … \\]", function (l) { return "\\[\n" + l + "\n\\]"; }, L("รูปแบบ display มาตรฐานของ LaTeX และหน้าเว็บที่ใช้ MathJax", "The standard display form in LaTeX and on web pages that use MathJax.")],
    ["doc", L("equation มีเลขกำกับ", "Numbered equation"), function (l) { return "\\begin{equation}\n  " + l + "\n  \\label{eq:main}\n\\end{equation}"; }, L("ในเอกสาร LaTeX อ้างถึงสมการด้วย \\eqref{eq:main}", "Refer to it in the document with \\eqref{eq:main}.")],
    ["mml", "MathML", function (l) { try { var h = window.katex.renderToString(l, { output: "mathml", displayMode: true, throwOnError: true }); var m = /<math[\s\S]*<\/math>/.exec(h); return m ? m[0] : h; } catch (e) { return L("แปลงเป็น MathML ไม่ได้: ", "Cannot convert to MathML: ") + e.message; } }, L("ฝังในหน้าเว็บ HTML ได้โดยไม่ต้องโหลดสคริปต์", "Embed in an HTML page without loading any script.")],
    ["uni", L("ข้อความ Unicode", "Unicode text"), function () { return eqUni(); }, L("วางใน LINE, Facebook หรือช่องที่ไม่รองรับ LaTeX", "For LINE, Facebook or any box that does not render LaTeX.")]
  ];
  function eqUni() { return PLAIN ? P(PLAIN, CF.uni) : texToUni(TEX); }

  /* ---------- AI prompt data ---------- */
  var TASKS = [["explain", L("อธิบายทีละขั้น", "Explain step by step"), L("แชต ChatGPT · Claude · Gemini", "ChatGPT · Claude · Gemini chat")], ["solve", L("แก้โจทย์และตรวจคำตอบ", "Solve and check"), L("แชต AI", "AI chat")], ["quiz", L("สร้างโจทย์ฝึกและเฉลย", "Practice set with answers"), L("ใบงาน ข้อสอบ", "Worksheets, quizzes")], ["code", L("ให้ AI เขียนโค้ดวาดกราฟ", "Plotting code"), "Python · TikZ · Desmos · GeoGebra"], ["image", L("พรอมต์สร้างภาพประกอบ", "Image prompt"), "ChatGPT · Gemini · Midjourney"]];
  var LV = {
    hs: [L("ม.ปลาย", "High school"), "นักเรียน ม.ปลาย", "high-school student", "high-school"],
    y1: [L("วิศวกรรม ปี 1", "First-year engineering"), "นักศึกษาวิศวกรรมชั้นปีที่ 1", "first-year engineering student", "first-year university"],
    ee: [L("วิศวกรรมไฟฟ้า ปี 2–3", "Electrical engineering, years 2–3"), "นักศึกษาวิศวกรรมไฟฟ้าชั้นปีที่ 2–3", "second- or third-year electrical engineering student", "second- or third-year electrical engineering"],
    t: [L("ครูผู้สอน", "Teacher"), "ครูผู้สอน (ต้องการรายละเอียดเชิงลึกและจุดที่ผู้เรียนมักพลาด)", "teacher who wants depth and the usual pitfalls", "university teaching"]
  };
  var lvTxt = function () { return LV[A.level][EN ? 2 : 1]; };
  var LANG = { thx: [L("ไทย + ศัพท์อังกฤษ", "Thai with English terms"), "ภาษาไทย กำกับศัพท์เทคนิคภาษาอังกฤษในวงเล็บเมื่อใช้ครั้งแรก", "Thai, with the English technical term in brackets the first time it is used"], th: [L("ไทยล้วน", "Thai"), "ภาษาไทย", "Thai"], en: [L("อังกฤษ", "English"), "ภาษาอังกฤษ", "English"] };
  var langTxt = function () { return LANG[A.lang][EN ? 2 : 1]; };
  var AR = { "16:9": [1920, 1080, "16:9", "w"], "1:1": [1080, 1080, "1:1", "s"], "4:5": [1080, 1350, "4:5", "t"], "9:16": [1080, 1920, "9:16", "t"], "1.91:1": [1200, 630, "191:100", "w"], "4:3": [1440, 1080, "4:3", "w"] };
  var STY = {
    textbook: [L("ภาพประกอบตำราแบบเวกเตอร์", "Flat vector textbook figure"), "clean flat vector textbook figure", "thin precise lines, generous white space, subtle light-blue grid", "on a white background", "ภาพประกอบตำราแบบเวกเตอร์เรียบ", "เส้นบางคมชัด พื้นที่ว่างมาก ตารางสีฟ้าอ่อนจาง ๆ", "บนพื้นขาว"],
    chalk: [L("กระดานดำเขียนชอล์ก", "Chalkboard"), "chalkboard illustration", "hand-drawn chalk strokes with light chalk dust, a different chalk colour for each curve", "drawn in chalk on a dark green classroom chalkboard", "ภาพกระดานดำเขียนชอล์ก", "ลายเส้นชอล์กวาดมือ มีฝุ่นชอล์กเล็กน้อย ใช้ชอล์กสีต่างกันในแต่ละเส้น", "เขียนด้วยชอล์กบนกระดานดำสีเขียวเข้มในห้องเรียน"],
    paper: [L("สเก็ตช์ปากกาบนกระดาษกราฟ", "Pen sketch on graph paper"), "hand-drawn ink sketch", "blue and red ballpoint pen on pale green engineering computation paper, slight hand wobble but accurate shapes, photographed from directly above", "on engineering graph paper", "ภาพสเก็ตช์ปากกาบนกระดาษกราฟ", "ปากกาลูกลื่นสีน้ำเงินและแดงบนกระดาษคำนวณวิศวกรรมสีเขียวอ่อน เส้นมือแต่รูปร่างถูกต้อง ถ่ายตรงจากด้านบน", "บนกระดาษกราฟวิศวกรรม"],
    scope: [L("หน้าจอออสซิลโลสโคป", "Oscilloscope screen"), "realistic oscilloscope screen photo", "bright phosphor traces, 8 by 10 division graticule, part of the instrument bezel and knobs at the edge, dim lab lighting", "shown as traces on an oscilloscope display", "ภาพหน้าจอออสซิลโลสโคปสมจริง", "เส้นสัญญาณเรืองแสงคมชัด ตาราง graticule 8 × 10 ช่อง เห็นขอบเครื่องและปุ่มปรับเล็กน้อย แสงห้องแล็บสลัว", "แสดงเป็นเส้นสัญญาณบนจอออสซิลโลสโคป"],
    poster: [L("อินโฟกราฟิกโพสต์โซเชียล", "Social-media infographic"), "modern infographic poster", "bold flat colour blocks, rounded shapes, gentle depth, one strong focal point on the curve", "on a bold solid-colour background", "อินโฟกราฟิกสำหรับโพสต์โซเชียล", "บล็อกสีแบนสด รูปทรงมุมมน มีมิติเล็กน้อย จุดเด่นอยู่ที่เส้นกราฟ", "บนพื้นสีทึบสด"],
    render: [L("เรนเดอร์ 3 มิติ", "3D render"), "photorealistic 3D render", "each curve formed as a glowing neon tube floating just above a matte grid floor, soft studio light, shallow depth of field", "above a matte grid floor", "ภาพเรนเดอร์ 3 มิติสมจริง", "แต่ละเส้นเป็นท่อนีออนเรืองแสงลอยเหนือพื้นตารางผิวด้าน แสงสตูดิโอนุ่ม ระยะชัดตื้น", "ลอยเหนือพื้นตาราง"]
  };

  /* ---------- markup ---------- */
  function build(root) {
    var GF = [["tikz", "TikZ / pgfplots"], ["py", "Python"], ["desmos", "Desmos"], ["ggb", "GeoGebra"]];
    root.innerHTML =
      '<div class="ap-block"><h3 class="ap-h" id="ap-syntax">' + L("1. ซินแท็กซ์ของสมการในช่อง LaTeX ด้านบน", "1. The equation above, ready to paste") + "</h3>" +
      '<p class="ap-src"><span>' + L("อ่านจากช่อง LaTeX ของเครื่องมือด้านบน:", "Read from the LaTeX box of the editor above:") + '</span> <span class="ap-srcm" id="ap-srcm"></span></p>' +
      '<div class="seg seg-sm ap-fmts" id="ap-fmts" role="group" aria-label="' + L("รูปแบบที่จะคัดลอก", "Copy format") + '">' + seg(FMT.map(function (f) { return [f[0], f[1]]; }), fmtK, "data-fmt") + "</div>" +
      '<div class="ap-code"><pre id="ap-fcode"></pre><button type="button" class="btn btn-primary btn-sm" id="ap-cfmt">' + L("คัดลอก", "Copy") + "</button></div>" +
      '<p class="hint" id="ap-fhint"></p>' +
      '<div class="mt-acts"><button type="button" class="btn btn-ghost btn-sm" id="ap-tograph">' + L("ส่งสมการนี้ไปเป็นกราฟด้านล่าง", "Plot this equation below") + '</button><span class="hint ap-msg" id="ap-msg" role="status"></span></div></div>' +

      '<div class="ap-block"><h3 class="ap-h" id="ap-graph">' + L("2. กราฟต้นแบบ", "2. Graph templates") + "</h3>" +
      '<div class="ap-gal" id="ap-gal">' + TPL.map(function (t) { return '<button type="button" class="ap-card" data-tpl="' + t.id + '" aria-pressed="false">' + thumb(t) + "<span>" + esc(tn(t.n)) + "</span></button>"; }).join("") + "</div>" +
      '<div class="ap-cols ap-gcols"><div class="ap-ctl">' +
      '<p class="ap-lab">' + L("ฟังก์ชัน (ตัวแปร x หรือ t)", "Functions (variable x or t)") + '</p><div class="ap-fns" id="ap-fns"></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="ap-add">' + L("เพิ่มเส้น", "Add a curve") + "</button>" +
      '<div class="mt-row ap-rng">' + [["ap-xmin", L("x ต่ำสุด", "x min")], ["ap-xmax", L("x สูงสุด", "x max")], ["ap-ymin", L("y ต่ำสุด", "y min")], ["ap-ymax", L("y สูงสุด", "y max")]].map(function (f) { return '<label class="mt-f"><span>' + f[1] + '</span><input class="num mt-in" id="' + f[0] + '" spellcheck="false" autocomplete="off"></label>'; }).join("") + "</div>" +
      '<div class="ap-checks"><label class="mb-chk"><input type="checkbox" id="ap-yauto"> ' + L("y อัตโนมัติ", "Auto y") + '</label><label class="mb-chk"><input type="checkbox" id="ap-pi"> ' + L("แกน x เป็นพหุคูณ π", "x ticks in multiples of π") + '</label><label class="mb-chk"><input type="checkbox" id="ap-grid"> ' + L("เส้นตาราง", "Grid") + "</label></div>" +
      '<div class="mt-row"><label class="mt-f mt-wide"><span>' + L("ชื่อกราฟ", "Title") + '</span><input class="mt-in" id="ap-title"></label><label class="mt-f"><span>' + L("แกนนอน (LaTeX)", "x label (LaTeX)") + '</span><input class="num mt-in" id="ap-xl" spellcheck="false"></label><label class="mt-f"><span>' + L("แกนตั้ง (LaTeX)", "y label (LaTeX)") + '</span><input class="num mt-in" id="ap-yl" spellcheck="false"></label></div>' +
      '<label class="mb-chk ap-shon"><input type="checkbox" id="ap-shon"> ' + L("แรเงาพื้นที่ใต้เส้น (อินทิกรัล)", "Shade the area under a curve (integral)") + "</label>" +
      '<div class="mt-row" id="ap-shbox"><label class="mt-f"><span>' + L("เส้น", "Curve") + '</span><select class="mt-in" id="ap-shi"></select></label><label class="mt-f"><span>' + L("จาก x", "From x") + '</span><input class="num mt-in" id="ap-sha"></label><label class="mt-f"><span>' + L("ถึง x", "To x") + '</span><input class="num mt-in" id="ap-shb"></label></div>' +
      '</div><div class="ap-out"><div class="ap-fig"><svg id="ap-plot" role="img" aria-label="' + L("กราฟฟังก์ชัน", "Function graph") + '"></svg></div><div class="ap-legend" id="ap-legend"></div><ul class="ap-feat" id="ap-feat"></ul>' +
      '<div class="mt-acts"><button type="button" class="btn btn-ghost btn-sm" id="ap-toboard">' + L("ส่งกราฟนี้ไปวางบนกระดานสร้างภาพ", "Put this graph on the image board") + "</button></div></div></div>" +
      '<p class="ap-lab">' + L("โค้ดกราฟ", "Graph code") + '</p><div class="seg seg-sm" id="ap-gfmts" role="group" aria-label="' + L("รูปแบบโค้ด", "Code format") + '">' + seg(GF, gfmt, "data-g") + "</div>" +
      '<div class="ap-code"><pre id="ap-gcode"></pre><button type="button" class="btn btn-primary btn-sm" id="ap-cg">' + L("คัดลอก", "Copy") + '</button></div><p class="hint" id="ap-ghint"></p></div>' +

      '<div class="ap-block"><h3 class="ap-h" id="ap-ai">' + L("3. ชุดข้อความสำหรับ AI", "3. Prompts for AI") + "</h3>" +
      '<div class="ap-tasks" id="ap-tasks" role="group" aria-label="' + L("งาน", "Task") + '">' + seg(TASKS, A.task, "data-task") + "</div>" +
      '<div class="ap-cols"><div class="ap-ctl"><div class="mt-row">' +
      '<label class="mt-f mt-wide"><span>' + L("หัวข้อ", "Topic") + '</span><input class="mt-in" id="ap-topic"></label>' +
      '<label class="mt-f"><span>' + L("ระดับผู้เรียน", "Learner level") + '</span><select class="mt-in" id="ap-level">' + opt(Object.keys(LV).map(function (k) { return [k, LV[k][0]]; }), A.level) + "</select></label>" +
      '<label class="mt-f" data-for="explain solve quiz code"><span>' + L("ภาษาคำตอบ", "Answer language") + '</span><select class="mt-in" id="ap-lang">' + opt((EN ? ["en", "th", "thx"] : ["thx", "th", "en"]).map(function (k) { return [k, LANG[k][0]]; }), A.lang) + "</select></label>" +
      '<label class="mt-f" data-for="image"><span>' + L("ภาษาพรอมต์", "Prompt language") + '</span><select class="mt-in" id="ap-plang">' + opt([["en", L("อังกฤษ (แนะนำ)", "English (recommended)")], ["th", L("ไทย", "Thai")]], A.plang) + "</select></label>" +
      '<label class="mt-f" data-for="quiz"><span>' + L("จำนวนข้อ", "Problems") + '</span><select class="mt-in" id="ap-nq">' + opt([["3", "3"], ["5", "5"], ["10", "10"]], A.nq) + "</select></label>" +
      '<label class="mt-f" data-for="code"><span>' + L("ให้เขียนเป็น", "Write it in") + '</span><select class="mt-in" id="ap-codel">' + opt([["py", "Python (Matplotlib)"], ["tikz", "LaTeX (TikZ / pgfplots)"], ["desmos", "Desmos"], ["ggb", "GeoGebra"]], A.code) + "</select></label>" +
      '<label class="mt-f" data-for="image"><span>' + L("AI สร้างภาพ", "Image AI") + '</span><select class="mt-in" id="ap-aiT">' + opt([["gpt", "ChatGPT"], ["gemini", "Gemini"], ["mj", "Midjourney"], ["sd", L("Stable Diffusion / อื่น ๆ", "Stable Diffusion / other")]], A.ai) + "</select></label>" +
      '<label class="mt-f" data-for="image"><span>' + L("สัดส่วนภาพ", "Aspect ratio") + '</span><select class="mt-in" id="ap-ar">' + opt(Object.keys(AR).map(function (k) { return [k, k + " · " + AR[k][0] + "×" + AR[k][1]]; }), A.ar) + "</select></label>" +
      '<label class="mt-f" data-for="image"><span>' + L("สไตล์ภาพ", "Style") + '</span><select class="mt-in" id="ap-style">' + opt(Object.keys(STY).map(function (k) { return [k, STY[k][0]]; }), A.style) + "</select></label>" +
      '<label class="mt-f mt-wide" data-for="image"><span>' + L("ตัวอักษรในภาพ", "Text in the image") + '</span><select class="mt-in" id="ap-txt">' + opt([["none", L("ไม่มีตัวอักษร เว้นที่วางสมการทีหลัง", "No text; leave space for the equation")], ["axes", L("มีแค่ชื่อแกน x, y", "Axis letters x, y only")], ["eq", L("ใส่สมการสั้นในภาพ", "Write a short equation in the image")]], A.txt) + "</select></label>" +
      "</div>" +
      '<div class="ap-checks"><label class="mb-chk"><input type="checkbox" id="ap-useEq"> ' + L("ใส่สมการ", "Include the equation") + '</label><label class="mb-chk"><input type="checkbox" id="ap-useGraph"> ' + L("ใส่ข้อมูลกราฟ", "Include the graph") + "</label></div>" +
      '<label class="mt-f mt-wide"><span>' + L("ข้อกำหนดเพิ่มเติม", "Extra instructions") + '</span><textarea class="mt-in mt-ta" id="ap-extra" rows="2" placeholder="' + L("เช่น ใช้ค่า R = 1 kΩ, C = 10 µF", "e.g. use R = 1 kΩ, C = 10 µF") + '"></textarea></label>' +
      '</div><div class="ap-out"><div class="ap-ptools"><span class="hint" id="ap-pmeta"></span><span class="ap-pbtn"><button type="button" class="btn btn-ghost btn-sm" id="ap-call">' + L("คัดลอกทั้งชุด", "Copy the whole pack") + '</button><button type="button" class="btn btn-primary btn-sm" id="ap-cp">' + L("คัดลอกพรอมต์", "Copy prompt") + "</button></span></div>" +
      '<textarea class="mt-in mt-ta ap-prompt" id="ap-prompt" rows="18" spellcheck="false" aria-label="' + L("พรอมต์ที่สร้าง", "Generated prompt") + '"></textarea>' +
      '<p class="hint">' + L("แก้ข้อความได้ก่อนคัดลอก เปลี่ยนตัวเลือกแล้วข้อความจะสร้างใหม่", "You can edit the text before copying; changing an option writes it again.") + "</p>" +
      '<p class="hint ap-note" id="ap-note"></p></div></div></div>';
    return GF;
  }
  function thumb(t) {
    var W = 140, H = 62, o = "", x0 = num(t.x[0]), x1 = num(t.x[1]), y0 = num(t.y[0]), y1 = num(t.y[1]);
    var X = function (x) { return (x - x0) / (x1 - x0) * W; }, Y = function (y) { return H - 4 - (y - y0) / (y1 - y0) * (H - 8); };
    if (y0 < 0 && y1 > 0) o += '<line x1="0" x2="' + W + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" class="ap-ax"/>';
    t.f.forEach(function (r) {
      var f = comp(rn(rhs(parse(r[0])))), p = "", on = false, py = NaN;
      for (var i = 0; i <= 140; i++) { var x = x0 + (x1 - x0) * i / 140, y = f(x); if (!isFinite(y) || (on && Math.abs(y - py) > (y1 - y0) * 2)) { on = false; py = y; continue; } p += (on ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.max(y0 - 1, Math.min(y1 + 1, y))).toFixed(1); on = true; py = y; }
      o += '<path d="' + p + '" fill="none" class="ap-k' + r[2] + '" stroke-width="2"' + (r[1] === "dash" ? ' stroke-dasharray="5 4"' : r[1] === "dot" ? ' stroke-dasharray="1.5 3"' : "") + "/>";
    });
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' + o + "</svg>";
  }

  /* ---------- the widget ---------- */
  function widget(root) {
    var GF = build(root);
    var $ = function (id) { return root.querySelector("#" + id); };
    var GH = { tikz: L("วางใน Overleaf ต้องมี \\usepackage{pgfplots} ในส่วนหัว ถ้ามีภาษาไทยให้คอมไพล์ด้วย XeLaTeX", "Paste into Overleaf; the preamble needs \\usepackage{pgfplots}."),
      py: L("รันใน Jupyter, Google Colab หรือ VS Code ต้องมี numpy และ matplotlib", "Run in Jupyter, Google Colab or VS Code; needs numpy and matplotlib."),
      desmos: L("วางทีละบรรทัดในช่องนิพจน์ของ desmos.com/calculator แล้วตั้งช่วงแกนจากไอคอนประแจ", "Paste line by line into the expression list at desmos.com/calculator, then set the window with the wrench icon."),
      ggb: L("วางทีละบรรทัดในช่องป้อนข้อมูลของ GeoGebra Classic คำสั่งสุดท้ายตั้งช่วงแกนให้", "Paste line by line into the GeoGebra Classic input bar; the last command sets the window.") };

    /* 1. equation formats */
    function readTex() {
      var ta = document.getElementById("mt-tex"), t = ta ? ta.value.replace(/□/g, "\\square ").trim() : "";
      if (t === TEX) return false;
      TEX = t; PLAIN = null;
      var pl = document.getElementById("mt-plain"), box = pl && pl.closest(".mt-plainbox");
      if (pl && box && !box.hidden) { try { var a = parse(pl.value); if (TeX(a).replace(/\s/g, "") === TEX.replace(/\s/g, "")) PLAIN = a; } catch (e) { } }
      return true;
    }
    function renderFmt() {
      var f = FMT.filter(function (x) { return x[0] === fmtK; })[0] || FMT[0];
      $("ap-srcm").innerHTML = TEX ? K(TEX) : '<i>' + L("ช่อง LaTeX ด้านบนยังว่าง", "The LaTeX box above is empty") + "</i>";
      $("ap-fcode").textContent = TEX ? f[2](TEX) : "";
      $("ap-fhint").textContent = f[3];
    }
    $("ap-fmts").addEventListener("click", function (e) { var b = e.target.closest("[data-fmt]"); if (!b) return; fmtK = b.dataset.fmt; pressed($("ap-fmts"), b); renderFmt(); save(); });
    $("ap-cfmt").addEventListener("click", function (e) { copy($("ap-fcode").textContent, e.currentTarget); });
    $("ap-tograph").addEventListener("click", function () {
      var a = null; try { a = PLAIN || parse(texToPlain(TEX)); } catch (e) { }
      if (!a) { $("ap-msg").textContent = L("สมการนี้ยังแปลงเป็นกราฟไม่ได้ ลองพิมพ์แบบธรรมดาในรูป y = …", "This equation cannot be plotted yet; try plain maths in the form y = …"); return; }
      $("ap-msg").textContent = "";
      a = rn(rhs(a)); var wasTpl = !!G.tpl; G.fns = [{ e: P(a, CF.asc), d: "", c: 0 }]; G.tpl = null; G.yauto = true; G.title = ""; G.sh.on = false;
      if (G.pi || G.xl !== "x") { G.xmin = "-5"; G.xmax = "5"; G.pi = false; G.xl = "x"; G.yl = "y"; }
      if (wasTpl) { G.xmin = "-5"; G.xmax = "5"; }
      A.topic = eqUni(); A.topicEn = "";
      syncG(); rows(); syncA(); renderGraph();
      $("ap-graph").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });

    /* 2. graph */
    var GIN = { "ap-xmin": "xmin", "ap-xmax": "xmax", "ap-ymin": "ymin", "ap-ymax": "ymax", "ap-title": "title", "ap-xl": "xl", "ap-yl": "yl", "ap-sha": "sh.a", "ap-shb": "sh.b" };
    var getP = function (k) { return k.indexOf("sh.") === 0 ? G.sh[k.slice(3)] : G[k]; };
    var setP = function (k, v) { if (k.indexOf("sh.") === 0) G.sh[k.slice(3)] = v; else G[k] = v; };
    function syncG() {
      Object.keys(GIN).forEach(function (id) { $(id).value = getP(GIN[id]); });
      $("ap-yauto").checked = G.yauto; $("ap-pi").checked = G.pi; $("ap-grid").checked = G.grid; $("ap-shon").checked = G.sh.on; $("ap-shbox").hidden = !G.sh.on;
      $("ap-ymin").disabled = $("ap-ymax").disabled = G.yauto;
    }
    function rows() {
      $("ap-fns").innerHTML = G.fns.map(function (f, i) {
        return '<div class="ap-fn" data-i="' + i + '"><button type="button" class="ap-sw" aria-label="' + L("เปลี่ยนสีเส้นที่ ", "Change the colour of curve ") + (i + 1) + '"><i class="ap-b' + f.c + '"></i></button>' +
          '<input class="num mt-in ap-fx" value="' + esc(f.e) + '" aria-label="' + L("ฟังก์ชันเส้นที่ ", "Function ") + (i + 1) + '" spellcheck="false" autocomplete="off">' +
          '<select class="mt-in ap-ds" aria-label="' + L("รูปแบบเส้น", "Line style") + '">' + opt([["", DN[UL][""]], ["dash", DN[UL].dash], ["dot", DN[UL].dot]], f.d) + "</select>" +
          '<button type="button" class="ap-rm" aria-label="' + L("ลบเส้นที่ ", "Remove curve ") + (i + 1) + '"' + (G.fns.length < 2 ? " disabled" : "") + ">×</button><p class=\"ap-err\" role=\"alert\"></p></div>";
      }).join("");
      $("ap-add").disabled = G.fns.length >= 5;
      $("ap-shi").innerHTML = opt(G.fns.map(function (f, i) { return [i, L("เส้นที่ ", "Curve ") + (i + 1)]; }), G.sh.i);
      Array.prototype.forEach.call($("ap-gal").children, function (c) { c.setAttribute("aria-pressed", String(c.dataset.tpl === G.tpl)); });
    }
    $("ap-gal").addEventListener("click", function (e) { var b = e.target.closest("[data-tpl]"); if (!b) return; applyTpl(TPL.filter(function (t) { return t.id === b.dataset.tpl; })[0]); syncG(); rows(); syncA(); renderGraph(); });
    $("ap-fns").addEventListener("input", function (e) { var r = e.target.closest(".ap-fn"); if (!r || !e.target.classList.contains("ap-fx")) return; G.fns[+r.dataset.i].e = e.target.value; G.tpl = null; renderGraph(); });
    $("ap-fns").addEventListener("change", function (e) { var r = e.target.closest(".ap-fn"); if (!r || !e.target.classList.contains("ap-ds")) return; G.fns[+r.dataset.i].d = e.target.value; renderGraph(); });
    $("ap-fns").addEventListener("click", function (e) {
      var r = e.target.closest(".ap-fn"); if (!r) return; var i = +r.dataset.i;
      if (e.target.closest(".ap-sw")) { G.fns[i].c = (G.fns[i].c + 1) % COL.length; r.querySelector(".ap-sw i").className = "ap-b" + G.fns[i].c; renderGraph(); }
      if (e.target.closest(".ap-rm") && G.fns.length > 1) { G.fns.splice(i, 1); if (G.sh.i >= G.fns.length) G.sh.i = 0; rows(); renderGraph(); }
    });
    $("ap-add").addEventListener("click", function () {
      if (G.fns.length >= 5) return; var used = G.fns.map(function (f) { return f.c; }), c = [0, 1, 2, 3, 4].filter(function (k) { return used.indexOf(k) < 0; })[0];
      G.fns.push({ e: "", d: "", c: c == null ? 0 : c }); rows(); renderGraph(); $("ap-fns").lastElementChild.querySelector(".ap-fx").focus();
    });
    Object.keys(GIN).forEach(function (id) { $(id).addEventListener("input", function (e) { setP(GIN[id], e.target.value); renderGraph(); }); });
    [["ap-yauto", "yauto"], ["ap-pi", "pi"], ["ap-grid", "grid"]].forEach(function (p) { $(p[0]).addEventListener("change", function (e) { G[p[1]] = e.target.checked; syncG(); renderGraph(); }); });
    $("ap-shon").addEventListener("change", function (e) { G.sh.on = e.target.checked; syncG(); renderGraph(); });
    $("ap-shi").addEventListener("change", function (e) { G.sh.i = +e.target.value; renderGraph(); });

    function simpson(f, a, b) { var n = 600, h = (b - a) / n, s = f(a) + f(b); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }
    function compileG() {
      var x0, x1, y0, y1, errs = [];
      try { x0 = num(G.xmin); x1 = num(G.xmax); if (!(x1 > x0)) throw 0; } catch (e) { x0 = -5; x1 = 5; errs.push(L("ช่วงแกน x ไม่ถูกต้อง ใช้ −5 ถึง 5 แทน", "The x range is not valid; using −5 to 5")); }
      var fs = G.fns.map(function (r) { if (!String(r.e).trim()) return { ok: 0, err: "", r: r }; try { var a = rn(rhs(parse(r.e))); return { ok: 1, a: a, f: comp(a), r: r }; } catch (e) { return { ok: 0, err: e.message, r: r }; } });
      if (G.yauto) {
        var v = []; fs.forEach(function (f) { if (f.ok) for (var i = 0; i <= 400; i++) { var y = f.f(x0 + (x1 - x0) * i / 400); if (isFinite(y)) v.push(y); } });
        v.sort(function (a, b) { return a - b; });
        if (v.length) { var lo = v[Math.floor(v.length * 0.02)], hi = v[Math.ceil(v.length * 0.98) - 1]; if (hi - lo < 1e-9) { lo -= 1; hi += 1; } var pd = (hi - lo) * 0.1; y0 = +(lo - pd).toPrecision(3); y1 = +(hi + pd).toPrecision(3); } else { y0 = -1; y1 = 1; }
      } else try { y0 = num(G.ymin); y1 = num(G.ymax); if (!(y1 > y0)) throw 0; } catch (e) { y0 = -5; y1 = 5; errs.push(L("ช่วงแกน y ไม่ถูกต้อง ใช้ −5 ถึง 5 แทน", "The y range is not valid; using −5 to 5")); }
      var sh = null;
      if (G.sh.on && fs[G.sh.i] && fs[G.sh.i].ok) try { var a = num(G.sh.a), b = num(G.sh.b); if (b > a) sh = { f: fs[G.sh.i], i: G.sh.i, a: a, b: b, I: simpson(fs[G.sh.i].f, a, b) }; } catch (e) { }
      return { x0: x0, x1: x1, y0: y0, y1: y1, fs: fs, errs: errs, sh: sh };
    }
    function feat(f, x0, x1, y0, y1) {
      var N = 1500, dx = (x1 - x0) / N, R = y1 - y0, xs = [], ys = [], i;
      for (i = 0; i <= N; i++) { var x = x0 + i * dx; xs.push(x); ys.push(f(x)); }
      var bis = function (a, b) { var fa = f(a); for (var k = 0; k < 60; k++) { var m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; };
      var ext = function (a, b, mx) { for (var k = 0; k < 60; k++) { var m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if ((f(m1) < f(m2)) === mx) a = m1; else b = m2; } var x = (a + b) / 2; return [x, f(x)]; };
      var roots = [], mins = [], maxs = [], asym = [];
      for (i = 1; i <= N; i++) {
        var a = ys[i - 1], b = ys[i];
        if (!isFinite(a) || !isFinite(b)) continue;
        if (Math.abs(b - a) > R * 2) { if (a * b < 0) asym.push(bis(xs[i - 1], xs[i])); continue; }
        if (a === 0) roots.push(xs[i - 1]); else if (a * b < 0) roots.push(bis(xs[i - 1], xs[i]));
        if (i === N && b === 0) roots.push(xs[i]);
        if (i < N) { var c = ys[i + 1]; if (isFinite(c) && Math.abs(c - b) < R * 2) { if (b > a && b >= c) maxs.push(ext(xs[i - 1], xs[i + 1], true)); else if (b < a && b <= c) mins.push(ext(xs[i - 1], xs[i + 1], false)); } }
      }
      var u = function (arr, g) { return arr.filter(function (v, k) { return k === 0 || Math.abs(g(v) - g(arr[k - 1])) > dx * 3; }); };
      var yi = x0 <= 0 && x1 >= 0 ? f(0) : NaN, id = function (v) { return v; }, x0f = function (v) { return v[0]; };
      return { roots: u(roots, id), mins: u(mins, x0f), maxs: u(maxs, x0f), asym: u(asym, id), yi: isFinite(yi) ? yi : null };
    }
    var pt = function (p) { return "(" + fx(p[0]) + ", " + fmt(p[1]) + ")"; };
    function lst(a, g, en) { var s = a.slice(0, 4).map(g).join(", "); return a.length > 4 ? s + (en ? " … (" + a.length + " in total)" : " … (รวม " + a.length + " จุด)") : s; }
    function featTxt(F, en) {
      if (!F) return ""; var o = [];
      if (F.roots.length) o.push((en ? "crosses the x-axis at x ≈ " : "ตัดแกน x ที่ x ≈ ") + lst(F.roots, fx, en));
      if (F.maxs.length) o.push((en ? "local maximum at " : "สูงสุดเฉพาะที่ ") + lst(F.maxs, pt, en));
      if (F.mins.length) o.push((en ? "local minimum at " : "ต่ำสุดเฉพาะที่ ") + lst(F.mins, pt, en));
      if (F.yi !== null && !F.roots.some(function (r) { return Math.abs(r) < 1e-6; })) o.push((en ? "y-intercept " : "ตัดแกน y ที่ ") + fmt(F.yi));
      if (F.asym.length) o.push((en ? "vertical asymptotes near x ≈ " : "เส้นกำกับแนวตั้งใกล้ x ≈ ") + lst(F.asym, fx, en));
      return o.join(en ? "; " : " · ") || (en ? "no axis crossings or turning points in this window" : "ไม่มีจุดตัดแกน x หรือจุดวกกลับในช่วงนี้");
    }
    function draw() {
      var s = $("ap-plot"), W = s.clientWidth, H = s.clientHeight; if (!W || !H || !V) return;
      var x0 = V.x0, x1 = V.x1, y0 = V.y0, y1 = V.y1, R = y1 - y0, m = { l: W < 520 ? 40 : 50, r: 14, t: 14, b: 30 }, pw2 = W - m.l - m.r, ph = H - m.t - m.b;
      var X = function (x) { return m.l + (x - x0) / (x1 - x0) * pw2; }, Y = function (y) { return m.t + (y1 - y) / R * ph; }, cl = function (y) { return Math.max(y0 - R * 3, Math.min(y1 + R * 3, y)); };
      var tx = ticks(x0, x1, Math.max(3, Math.round(pw2 / (W < 520 ? 64 : 84))), G.pi), ty = ticks(y0, y1, Math.max(3, Math.round(ph / 52)), false);
      var o = '<defs><clipPath id="ap-cp"><rect x="' + m.l + '" y="' + m.t + '" width="' + pw2 + '" height="' + ph + '"/></clipPath></defs>', x, y;
      if (G.grid) {
        var mx = tx.length > 1 ? (tx[1] - tx[0]) / (G.pi ? 2 : 5) : 0, my = ty.length > 1 ? (ty[1] - ty[0]) / 5 : 0;
        if (mx) for (x = tx[0] - Math.ceil((tx[0] - x0) / mx) * mx; x <= x1; x += mx) o += '<line x1="' + X(x) + '" x2="' + X(x) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '" class="ap-g1"/>';
        if (my) for (y = ty[0] - Math.ceil((ty[0] - y0) / my) * my; y <= y1; y += my) o += '<line x1="' + m.l + '" x2="' + (m.l + pw2) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" class="ap-g1"/>';
        tx.forEach(function (v) { o += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '" class="ap-g2"/>'; });
        ty.forEach(function (v) { o += '<line x1="' + m.l + '" x2="' + (m.l + pw2) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="ap-g2"/>'; });
      }
      if (y0 <= 0 && y1 >= 0) o += '<line x1="' + m.l + '" x2="' + (m.l + pw2) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" class="ap-axl"/>';
      if (x0 <= 0 && x1 >= 0) o += '<line x1="' + X(0) + '" x2="' + X(0) + '" y1="' + m.t + '" y2="' + (m.t + ph) + '" class="ap-axl"/>';
      o += '<rect x="' + m.l + '" y="' + m.t + '" width="' + pw2 + '" height="' + ph + '" fill="none" class="ap-frame"/>';
      tx.forEach(function (v, k) { if (W < 420 && k % 2) return; o += '<text x="' + X(v) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(G.pi ? (piLab(v) || fmt(v)).replace("-", "−") : fmt(v)) + "</text>"; });
      ty.forEach(function (v) { o += '<text x="' + (m.l - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + fmt(v) + "</text>"; });
      o += '<g clip-path="url(#ap-cp)">';
      if (V.sh) {
        var sf = V.sh.f, aa = Math.max(V.sh.a, x0), bb = Math.min(V.sh.b, x1), d = "M" + X(aa) + " " + Y(0);
        for (var j = 0; j <= 240; j++) { x = aa + (bb - aa) * j / 240; y = sf.f(x); if (isFinite(y)) d += "L" + X(x).toFixed(1) + " " + Y(cl(y)).toFixed(1); }
        o += '<path d="' + d + "L" + X(bb) + " " + Y(0) + 'Z" class="ap-f' + sf.r.c + '" fill-opacity=".2"/>';
      }
      var N = Math.min(2400, Math.round(pw2 * 2));
      V.fs.forEach(function (f) {
        if (!f.ok) return; var d2 = "", on = false, py = NaN;
        for (var i = 0; i <= N; i++) { x = x0 + (x1 - x0) * i / N; y = f.f(x); if (!isFinite(y) || (on && Math.abs(y - py) > R * 2 && (y > y1 || y < y0 || py > y1 || py < y0))) { on = false; py = y; continue; } d2 += (on ? "L" : "M") + X(x).toFixed(1) + " " + Y(cl(y)).toFixed(1); on = true; py = y; }
        o += '<path d="' + d2 + '" fill="none" class="ap-k' + f.r.c + '" stroke-width="' + (f.r.d === "dot" ? 3 : 2.6) + '" stroke-linejoin="round"' + (f.r.d === "dash" ? ' stroke-dasharray="8 6"' : f.r.d === "dot" ? ' stroke-dasharray="1 5" stroke-linecap="round"' : "") + "/>";
      });
      V.fs.forEach(function (f, i) {
        var F = FEAT[i]; if (!f.ok || !F || f.r.d) return;
        F.roots.slice(0, 12).forEach(function (r) { o += '<circle cx="' + X(r) + '" cy="' + Y(0) + '" r="4.5" class="ap-root"/>'; });
        F.maxs.concat(F.mins).slice(0, 12).forEach(function (p) { if (p[1] >= y0 && p[1] <= y1) o += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="4" class="ap-ext"/>'; });
      });
      s.innerHTML = o + "</g>";
    }
    if (window.ResizeObserver) new ResizeObserver(draw).observe($("ap-plot")); else window.addEventListener("resize", draw);
    var okF = function () { return V ? V.fs.filter(function (f) { return f.ok; }) : []; };
    function renderGraph() {
      V = compileG();
      FEAT = V.fs.map(function (f) { return f.ok ? feat(f.f, V.x0, V.x1, V.y0, V.y1) : null; });
      Array.prototype.forEach.call($("ap-fns").children, function (r, i) { r.querySelector(".ap-err").textContent = V.fs[i] ? V.fs[i].err || "" : ""; });
      draw();
      var ok = V.fs.map(function (f, i) { return [f, i]; }).filter(function (p) { return p[0].ok; });
      $("ap-legend").innerHTML = ok.map(function (p) { return '<span class="ap-lg"><i class="ap-ln ap-b' + p[0].r.c + " " + p[0].r.d + '"></i>' + K("y = " + TeX(p[0].a)) + "</span>"; }).join("") +
        '<span class="ap-lg ap-axn">' + L("แกนนอน ", "x axis ") + K(G.xl || "x") + L(" แกนตั้ง ", " · y axis ") + K(G.yl || "y") + "</span>";
      $("ap-feat").innerHTML = ok.map(function (p) { return '<li><i class="ap-dot ap-b' + p[0].r.c + '"></i><span>' + esc(featTxt(FEAT[p[1]], EN)) + "</span></li>"; }).join("") +
        (V.sh ? '<li><i class="ap-dot ap-b' + V.sh.f.r.c + '" style="opacity:.4"></i><span>' + esc(L("พื้นที่แรเงาจาก x = ", "Shaded from x = ") + fx(V.sh.a) + L(" ถึง ", " to ") + fx(V.sh.b) + L(": อินทิกรัล ≈ ", ": integral ≈ ") + fmt(V.sh.I)) + "</span></li>" : "") +
        V.errs.map(function (e) { return '<li class="ap-errli">' + esc(e) + "</li>"; }).join("");
      if (G.yauto) { $("ap-ymin").value = V.y0; $("ap-ymax").value = V.y1; }
      renderGcode(); renderPrompt(); save();
    }
    $("ap-toboard").addEventListener("click", function (e) {
      var fs = okF(); if (!fs.length) return;
      var detail = { xmin: String(G.xmin), xmax: String(G.xmax), ymin: G.yauto ? fmtA(V.y0) : String(G.ymin), ymax: G.yauto ? fmtA(V.y1) : String(G.ymax), xpi: !!G.pi, xstep: G.pi ? "pi/2" : "", xl: G.xl || "x", yl: G.yl || "y", grid: !!G.grid, legend: "tr",
        fns: fs.map(function (f) { var sh = V.sh && V.sh.f === f; return { f: P(f.a, CF.asc), c: COL[f.r.c], dash: f.r.d || "solid", lab: "y = " + TeX(f.a), area: sh ? fmtA(V.sh.a) + "," + fmtA(V.sh.b) : "", on: true }; }) };
      if (!document.querySelector(".mt-board")) return;
      document.dispatchEvent(new CustomEvent("mt-board:add-graph", { detail: detail }));
      var b = e.currentTarget, o = b.textContent; b.textContent = L("วางบนกระดานแล้ว ✓", "Placed on the board ✓"); setTimeout(function () { b.textContent = o; }, 1800);
    });

    /* graph code */
    function genTikz() {
      var fs = okF(), R = V.y1 - V.y0, o = [L("% ต้องมี \\usepackage{pgfplots} และ \\pgfplotsset{compat=1.18}", "% needs \\usepackage{pgfplots} and \\pgfplotsset{compat=1.18}")];
      fs.forEach(function (f, i) { o.push("\\definecolor{c" + (i + 1) + "}{HTML}{" + COL[f.r.c].slice(1).toUpperCase() + "}"); });
      o.push("\\begin{tikzpicture}", "\\begin{axis}[");
      var op = ["width=12cm, height=7.5cm", "axis lines=middle", "xlabel={$" + (G.xl || "x") + "$}, ylabel={$" + (G.yl || "y") + "$}", "xlabel style={anchor=north west}, ylabel style={anchor=south east}", "xmin=" + fmtA(V.x0) + ", xmax=" + fmtA(V.x1) + ", ymin=" + fmtA(V.y0) + ", ymax=" + fmtA(V.y1), "domain=" + fmtA(V.x0) + ":" + fmtA(V.x1) + ", samples=400", "trig format plots=rad", "unbounded coords=jump", "restrict y to domain=" + fmtA(V.y0 - 2 * R) + ":" + fmtA(V.y1 + 2 * R), "legend pos=outer north east, legend style={draw=none}"];
      if (G.title) op.push("title={" + G.title + "}");
      if (G.grid) op.push("grid=both, minor tick num=1", "grid style={draw=gray!15}, major grid style={draw=gray!35}");
      if (G.pi) { var t = ticks(V.x0, V.x1, 8, true); op.push("xtick={" + t.map(fmtA).join(", ") + "}", "xticklabels={" + t.map(function (v) { return "$" + piLab(v, true) + "$"; }).join(", ") + "}"); }
      o.push(op.map(function (s) { return "  " + s; }).join(",\n"), "]");
      if (V.sh) o.push("\\addplot[draw=none, fill=c" + (fs.indexOf(V.sh.f) + 1) + ", fill opacity=0.2, domain=" + fmtA(V.sh.a) + ":" + fmtA(V.sh.b) + ", forget plot] {" + P(V.sh.f.a, CF.pgf) + "} \\closedcycle;");
      fs.forEach(function (f, i) { o.push("\\addplot[" + ["c" + (i + 1), "thick", f.r.d === "dash" ? "dashed" : f.r.d === "dot" ? "densely dotted" : ""].filter(Boolean).join(", ") + "] {" + P(f.a, CF.pgf) + "};", "\\addlegendentry{$y = " + TeX(f.a) + "$}"); });
      o.push("\\end{axis}", "\\end{tikzpicture}");
      return o.join("\n");
    }
    function genPy() {
      var fs = okF(), R = V.y1 - V.y0, body = [];
      fs.forEach(function (f, i) { var k = i + 1, ex = P(f.a, CF.py); body.push(hasX(f.a) ? "y" + k + " = " + ex : "y" + k + " = np.full_like(x, " + ex + ")", "y" + k + "[np.abs(np.diff(y" + k + ", prepend=y" + k + "[0])) > " + fmtA(2 * R) + "] = np.nan  " + L("# ตัดเส้นตรงจุดที่ค่ากระโดด", "# break the line at jumps")); });
      fs.forEach(function (f, i) { body.push("ax.plot(x, y" + (i + 1) + ', color="' + COL[f.r.c] + '", lw=2.2, ls="' + (f.r.d === "dash" ? "--" : f.r.d === "dot" ? ":" : "-") + '", label=r"$y = ' + TeX(f.a) + '$")'); });
      if (V.sh) { var k2 = fs.indexOf(V.sh.f) + 1; body.push("m = (x >= " + fmtA(V.sh.a) + ") & (x <= " + fmtA(V.sh.b) + ")", "ax.fill_between(x[m], y" + k2 + '[m], 0, color="' + COL[V.sh.f.r.c] + '", alpha=0.2)'); }
      body.push("ax.set_xlim(" + fmtA(V.x0) + ", " + fmtA(V.x1) + ")", "ax.set_ylim(" + fmtA(V.y0) + ", " + fmtA(V.y1) + ")", 'ax.axhline(0, color="k", lw=0.8)', 'ax.axvline(0, color="k", lw=0.8)');
      if (G.grid) body.push('ax.grid(True, which="major", alpha=0.35)', "ax.minorticks_on()", 'ax.grid(True, which="minor", alpha=0.12)');
      if (G.pi) { var t = ticks(V.x0, V.x1, 8, true); body.push("ax.set_xticks([" + t.map(fmtA).join(", ") + "])", "ax.set_xticklabels([" + t.map(function (v) { return 'r"$' + piLab(v, true) + '$"'; }).join(", ") + "])"); }
      body.push('ax.set_xlabel(r"$' + (G.xl || "x") + '$")', 'ax.set_ylabel(r"$' + (G.yl || "y") + '$")');
      if (G.title) body.push('ax.set_title("' + G.title.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '")');
      body.push("ax.legend(frameon=False)", "fig.tight_layout()", 'fig.savefig("graph.png", dpi=300)', "plt.show()");
      var head = ["import numpy as np", "import matplotlib.pyplot as plt"];
      if (body.join("").indexOf("special.") >= 0) head.push("from scipy import special");
      if (/[\u0E00-\u0E7F]/.test(G.title)) head.push('plt.rcParams["font.family"] = ["Tahoma", "DejaVu Sans"]  # ฟอนต์ที่มีภาษาไทย');
      return head.concat(["", 'np.seterr(all="ignore")', "x = np.linspace(" + fmtA(V.x0) + ", " + fmtA(V.x1) + ", 2000)", "fig, ax = plt.subplots(figsize=(9, 5.5))", ""], body).join("\n");
    }
    function genDesmos() {
      var fs = okF(), o = fs.map(function (f, i) { return "f_{" + (i + 1) + "}(x)=" + TeX(f.a); });
      if (V.sh) { var k = fs.indexOf(V.sh.f) + 1; o.push("\\min(0,f_{" + k + "}(x))\\le y\\le\\max(0,f_{" + k + "}(x))\\left\\{" + fmtA(V.sh.a) + "\\le x\\le " + fmtA(V.sh.b) + "\\right\\}"); }
      return o.join("\n");
    }
    function genGgb() {
      var fs = okF(), o = [];
      fs.forEach(function (f, i) { var n = "f_" + (i + 1); o.push(n + "(x) = " + P(f.a, CF.ggb), "SetColor(" + n + ', "' + COL[f.r.c].toUpperCase() + '")'); if (f.r.d) o.push("SetLineStyle(" + n + ", " + (f.r.d === "dash" ? 1 : 3) + ")"); });
      if (V.sh) o.push("Integral(f_" + (fs.indexOf(V.sh.f) + 1) + ", " + fmtA(V.sh.a) + ", " + fmtA(V.sh.b) + ")");
      o.push("ZoomIn(" + fmtA(V.x0) + ", " + fmtA(V.y0) + ", " + fmtA(V.x1) + ", " + fmtA(V.y1) + ")");
      return o.join("\n");
    }
    var GEN = { tikz: genTikz, py: genPy, desmos: genDesmos, ggb: genGgb };
    function renderGcode() { $("ap-gcode").textContent = okF().length ? GEN[gfmt]() : L("ยังไม่มีฟังก์ชันที่วาดได้", "No function to plot yet"); $("ap-ghint").textContent = GH[gfmt]; }
    $("ap-gfmts").addEventListener("click", function (e) { var b = e.target.closest("[data-g]"); if (!b) return; gfmt = b.dataset.g; pressed($("ap-gfmts"), b); renderGcode(); save(); });
    $("ap-cg").addEventListener("click", function (e) { copy($("ap-gcode").textContent, e.currentTarget); });

    /* 3. prompts */
    var AIN = { "ap-topic": "topic", "ap-level": "level", "ap-lang": "lang", "ap-plang": "plang", "ap-nq": "nq", "ap-codel": "code", "ap-aiT": "ai", "ap-ar": "ar", "ap-style": "style", "ap-txt": "txt", "ap-extra": "extra" };
    function syncA() {
      Object.keys(AIN).forEach(function (id) { $(id).value = A[AIN[id]]; });
      $("ap-useEq").checked = A.useEq; $("ap-useGraph").checked = A.useGraph;
      Array.prototype.forEach.call(root.querySelectorAll("[data-for]"), function (el) { el.hidden = el.dataset.for.split(" ").indexOf(A.task) < 0; });
    }
    Object.keys(AIN).forEach(function (id) { $(id).addEventListener(id === "ap-topic" || id === "ap-extra" ? "input" : "change", function (e) { A[AIN[id]] = e.target.value; if (id === "ap-topic") A.topicEn = ""; renderPrompt(); save(); }); });
    ["useEq", "useGraph"].forEach(function (k) { $("ap-" + k).addEventListener("change", function (e) { A[k] = e.target.checked; renderPrompt(); save(); }); });
    $("ap-tasks").addEventListener("click", function (e) { var b = e.target.closest("[data-task]"); if (!b) return; A.task = b.dataset.task; pressed($("ap-tasks"), b); syncA(); renderPrompt(); save(); });

    function gInfo() { return V ? V.fs.map(function (f, i) { return f.ok ? { k: i + 1, tex: "y = " + TeX(f.a), uni: "y = " + P(f.a, CF.uni), c: f.r.c, d: f.r.d, F: FEAT[i] } : null; }).filter(Boolean) : []; }
    var join = function (a) { return a.filter(Boolean).join("\n\n").replace(/\n{3,}/g, "\n\n"); };
    var topic = function () { return A.topic || "—"; };
    var extra = function () { return A.extra.trim() ? (EN ? "Also: " : "ข้อกำหนดเพิ่มเติม: ") + A.extra.trim() : ""; };
    function eqBlock() { return A.useEq && TEX ? (EN ? "Equation:" : "สมการ:") + "\n$$\n" + TEX + "\n$$" : ""; }
    function graphBlock() {
      if (!A.useGraph) return ""; var gi = gInfo(); if (!gi.length) return "";
      var o = [(EN ? "Graph" : "กราฟประกอบ") + (G.title ? ": " + G.title : "")];
      gi.forEach(function (g) { o.push(EN ? "- Curve " + g.k + " (" + CN.en[g.c] + ", " + DN.en[g.d] + "): $" + g.tex + "$ — " + featTxt(g.F, true) : "- เส้นที่ " + g.k + " (" + CN.th[g.c] + " " + DN.th[g.d] + "): $" + g.tex + "$ — " + featTxt(g.F, false)); });
      o.push(EN ? "- Window: x from " + fx(V.x0) + " to " + fx(V.x1) + ", y from " + fmt(V.y0) + " to " + fmt(V.y1) + (G.pi ? " (x ticks in multiples of π)" : "") : "- ช่วงแกน: x ตั้งแต่ " + fx(V.x0) + " ถึง " + fx(V.x1) + ", y ตั้งแต่ " + fmt(V.y0) + " ถึง " + fmt(V.y1) + (G.pi ? " (ตัวเลขแกน x เป็นพหุคูณของ π)" : ""));
      o.push(EN ? "- Axis labels: horizontal $" + (G.xl || "x") + "$, vertical $" + (G.yl || "y") + "$" : "- ชื่อแกน: แกนนอน $" + (G.xl || "x") + "$, แกนตั้ง $" + (G.yl || "y") + "$");
      if (V.sh) o.push(EN ? "- Shaded: the region between curve " + (V.sh.i + 1) + " and the x-axis from x = " + fx(V.sh.a) + " to " + fx(V.sh.b) + " (numerical integral ≈ " + fmt(V.sh.I) + ")" : "- แรเงาพื้นที่ระหว่างเส้นที่ " + (V.sh.i + 1) + " กับแกน x จาก x = " + fx(V.sh.a) + " ถึง " + fx(V.sh.b) + " (อินทิกรัลเชิงตัวเลข ≈ " + fmt(V.sh.I) + ")");
      return o.join("\n");
    }
    var fmtLine = function () { return EN ? "Answer in " + langTxt() + ". Write all maths in LaTeX: $…$ inline and $$…$$ for displayed equations." : "รูปแบบคำตอบ: " + langTxt() + " เขียนคณิตศาสตร์ด้วย LaTeX ใช้ $…$ ในบรรทัด และ $$…$$ สำหรับสมการแยกบรรทัด"; };
    function pExplain() {
      var g = A.useGraph && gInfo().length, list = EN
        ? ["What each term and variable means, with units where relevant", "Where it comes from, or how to work it out, step by step with the reason for each step"].concat(g ? ["How the equation matches the graph: axis crossings, maxima and minima, and the trend as the variable grows"] : [], ["One real engineering application", "Two or three mistakes learners often make", "A summary in at most three lines"])
        : ["ความหมายของแต่ละพจน์ ตัวแปร และหน่วย (ถ้ามี)", "ที่มาหรือขั้นตอนการคิดทีละขั้น พร้อมเหตุผลของแต่ละขั้น"].concat(g ? ["เชื่อมสมการกับรูปร่างกราฟ: จุดตัดแกน ค่าสูงสุด/ต่ำสุด และแนวโน้มเมื่อตัวแปรเพิ่มขึ้น"] : [], ["ตัวอย่างการใช้งานจริงทางวิศวกรรม 1 ตัวอย่าง", "ข้อผิดพลาดที่ผู้เรียนมักทำ 2–3 ข้อ", "สรุปไม่เกิน 3 บรรทัด"]);
      return join([EN ? "You are an engineering lecturer who explains step by step. The learner is a " + lvTxt() + ".\nTopic: " + topic() : "คุณคือผู้สอนวิศวกรรมศาสตร์ที่อธิบายเป็นขั้นตอนชัดเจน ผู้เรียนคือ" + lvTxt() + "\nหัวข้อ: " + topic(),
        eqBlock(), graphBlock(), (EN ? "Please explain:\n" : "ช่วยอธิบายดังนี้\n") + list.map(function (s, i) { return (i + 1) + ". " + s; }).join("\n"), fmtLine(), extra()]);
    }
    function pSolve() {
      return join([EN ? "Solve the following problem in full, for a " + lvTxt() + ".\nTopic: " + topic() : "ช่วยแก้โจทย์ต่อไปนี้อย่างละเอียด สำหรับ" + lvTxt() + "\nหัวข้อ: " + topic(), eqBlock(), graphBlock(),
        EN ? "Requirements\n1. State what is given and what is asked before solving\n2. Show every line of working; do not skip algebra\n3. Check the answer a second way: substitute back, estimate numerically, or compare with the key points of the graph above\n4. If the equation or data are inconsistent, say so before solving\n5. Put the final answer in \\boxed{…} with units"
          : "ข้อกำหนด\n1. ระบุสิ่งที่โจทย์ให้มาและสิ่งที่ต้องหา ก่อนเริ่มแก้\n2. แสดงวิธีทำทุกบรรทัด ไม่ข้ามขั้นพีชคณิต\n3. ตรวจคำตอบด้วยวิธีที่สอง เช่น แทนค่ากลับ ประมาณเชิงตัวเลข หรือเทียบกับจุดสำคัญของกราฟที่ให้ไว้\n4. ถ้าสมการหรือข้อมูลขัดแย้งกัน ให้ชี้จุดนั้นก่อนแก้\n5. ใส่คำตอบสุดท้ายใน \\boxed{…} พร้อมหน่วย", fmtLine(), extra()]);
    }
    function pQuiz() {
      return join([EN ? "Write " + A.nq + " practice problems for a " + lvTxt() + ", modelled on the equation and graph below.\nTopic: " + topic() : "สร้างโจทย์ฝึก " + A.nq + " ข้อ สำหรับ" + lvTxt() + " โดยใช้สมการและกราฟต่อไปนี้เป็นต้นแบบ\nหัวข้อ: " + topic(), eqBlock(), graphBlock(),
        EN ? "Requirements\n1. Go from easy to hard: the first is direct substitution, the last needs several steps\n2. At least one problem is answered by reading or interpreting the graph, and one is an engineering situation with units\n3. List all problems first, then a heading “Answers” with a short worked solution for each\n4. Mark each problem easy, medium or hard\n5. Write every equation in LaTeX ($…$ and $$…$$) so it can be pasted straight into an equation editor"
          : "ข้อกำหนด\n1. เรียงจากง่ายไปยาก: ข้อแรกแทนค่าตรง ๆ ข้อท้ายต้องคิดหลายขั้น\n2. มีอย่างน้อย 1 ข้อที่ต้องอ่านค่าหรือตีความจากกราฟ และ 1 ข้อเป็นสถานการณ์ทางวิศวกรรมพร้อมหน่วย\n3. เขียนโจทย์ทั้งหมดก่อน แล้วขึ้นหัวข้อ “เฉลย” แสดงวิธีทำย่อของทุกข้อ\n4. ระบุระดับความยาก (ง่าย/กลาง/ยาก) ท้ายโจทย์แต่ละข้อ\n5. เขียนทุกสมการด้วย LaTeX ($…$ และ $$…$$) เพื่อคัดลอกไปวางในเครื่องมือเขียนสมการได้ทันที",
        (EN ? "Language: " : "ภาษา: ") + langTxt(), extra()]);
    }
    var CL = { py: ["Python (NumPy + Matplotlib)", "python", "ใช้ NumPy + Matplotlib ป้ายแกนและคำอธิบายเส้นเป็น LaTeX (mathtext) ตัดเส้นตรงจุดที่ค่ากระโดด บันทึกเป็น PNG 300 dpi และ SVG", "use NumPy + Matplotlib, LaTeX (mathtext) axis labels and legend, break the line at jumps, save PNG at 300 dpi and SVG"],
      tikz: ["LaTeX (TikZ/pgfplots)", "latex", "ใช้ pgfplots compat=1.18 คอมไพล์ใน Overleaf ได้ทันที ใช้ trig format plots=rad ถ้ามีภาษาไทยให้ตั้ง XeLaTeX + fontspec", "use pgfplots with compat=1.18, compile in Overleaf as is, use trig format plots=rad"],
      desmos: ["Desmos", "text", "เขียนนิพจน์ทีละบรรทัดที่วางในช่องนิพจน์ของ Desmos ได้ทันที เพิ่มตัวเลื่อน (slider) สำหรับพารามิเตอร์สำคัญ และบอกวิธีตั้งช่วงแกน", "one expression per line that pastes straight into Desmos, sliders for the main parameters, and how to set the window"],
      ggb: ["GeoGebra", "text", "เขียนคำสั่ง GeoGebra ทีละบรรทัดสำหรับช่องป้อนข้อมูล เพิ่มตัวเลื่อนสำหรับพารามิเตอร์ ตั้งสีและรูปแบบเส้นตามสเปก", "GeoGebra input-bar commands, one per line, sliders for the parameters, colours and line styles as in the spec"] };
    function pCode() {
      var c = CL[A.code], gi = gInfo(), spec = "";
      if (gi.length) spec = [(EN ? "Graph spec" : "สเปกกราฟ") + (G.title ? ": " + G.title : "")].concat(
        gi.map(function (g) { return EN ? "- Curve " + g.k + ": $" + g.tex + "$, colour " + COL[g.c] + ", " + DN.en[g.d] : "- เส้นที่ " + g.k + ": $" + g.tex + "$ สี " + COL[g.c] + " " + DN.th[g.d]; }),
        [EN ? "- Window: x ∈ [" + fx(V.x0) + ", " + fx(V.x1) + "], y ∈ [" + fmt(V.y0) + ", " + fmt(V.y1) + "]" + (G.pi ? ", x ticks in multiples of π" : "") : "- ช่วงแกน: x ∈ [" + fx(V.x0) + ", " + fx(V.x1) + "], y ∈ [" + fmt(V.y0) + ", " + fmt(V.y1) + "]" + (G.pi ? " ตัวเลขแกน x เป็นพหุคูณของ π" : ""),
          EN ? "- Axis labels $" + (G.xl || "x") + "$ and $" + (G.yl || "y") + "$" + (G.grid ? ", with a grid" : "") : "- ชื่อแกน: $" + (G.xl || "x") + "$ และ $" + (G.yl || "y") + "$" + (G.grid ? " มีเส้นตาราง" : ""),
          V.sh ? (EN ? "- Shade under curve " + (V.sh.i + 1) + " from x = " + fx(V.sh.a) + " to " + fx(V.sh.b) : "- แรเงาพื้นที่ใต้เส้นที่ " + (V.sh.i + 1) + " จาก x = " + fx(V.sh.a) + " ถึง " + fx(V.sh.b)) : "",
          (EN ? "- Mark the key points with coordinate labels: " : "- มาร์กจุดสำคัญพร้อมป้ายพิกัด: ") + gi.filter(function (g) { return !g.d; }).map(function (g) { return featTxt(g.F, EN); }).join(" | ")]).filter(Boolean).join("\n");
      var starter = gi.length ? (EN ? "Working starter code (polish it and complete the spec):" : "โค้ดตั้งต้นที่ใช้งานได้แล้ว (ปรับให้สวยและครบตามสเปก):") + "\n```" + c[1] + "\n" + GEN[A.code]() + "\n```" : "";
      return join([EN ? "Write " + c[0] + " code that draws the graph in this spec, ready for teaching material for a " + lvTxt() + ".\nTopic: " + topic() : "เขียนโค้ด " + c[0] + " วาดกราฟตามสเปกนี้ ให้พร้อมใช้ในเอกสารการสอนสำหรับ" + lvTxt() + "\nหัวข้อ: " + topic(),
        eqBlock(), spec, starter, EN ? "Requirements: " + c[3] + ". Explain the code briefly in " + langTxt() + "." : "ข้อกำหนด: " + c[2] + " อธิบายโค้ดสั้น ๆ เป็น" + langTxt(), extra()]);
    }
    function pImage() {
      var st = STY[A.style], ar = AR[A.ar], en = A.plang === "en", gi = A.useGraph ? gInfo() : [], uni = TEX ? eqUni() : "", lv = LV[A.level];
      var keyPts = []; gi.forEach(function (g) { if (g.d || !g.F) return; g.F.roots.slice(0, 3).forEach(function (r) { keyPts.push("(" + fx(r) + ", 0)"); }); g.F.maxs.concat(g.F.mins).slice(0, 3).forEach(function (p) { keyPts.push(pt(p)); }); });
      keyPts = keyPts.filter(function (v, i) { return keyPts.indexOf(v) === i; }).slice(0, 6);
      var sh = V && V.sh && A.useGraph ? V.sh : null, shC = sh ? sh.f.r.c : 0, S, neg, comp2, txt;
      var mj = " --ar " + ar[2] + " --style raw --no " + (A.txt === "none" ? "text, letters, numbers, " : "") + "watermark, logo";
      if (en) {
        var tp = A.topicEn || A.topic || "engineering mathematics", res = A.txt === "eq" ? "where the equation is written" : "for an equation to be added later";
        comp2 = { w: "Place the graph in the left two-thirds and keep the right third as clean empty space " + res + ".", t: "Place the graph in the middle of the frame, keep the top quarter as clean empty space " + res + ", and keep the bottom 15% free of important detail.", s: "Place the graph in the lower 70% of the frame and keep a clean empty band across the top " + res + "." }[ar[3]];
        txt = { none: "Do not draw any letters, numbers, equations, labels or symbols anywhere in the image.", axes: "The only text allowed is the letters \"x\" and \"y\" at the ends of the axes; no numbers, equations or other words.", eq: "The only text in the image is this equation, written once and cleanly typeset like a textbook: " + (uni || "y = f(x)") + ". Copy it exactly, character by character; no other words or numbers." }[A.txt];
        S = ["Create a " + st[1] + " for a " + lv[3] + " engineering mathematics lesson about " + tp + ".",
          gi.length ? "Main subject: a 2D Cartesian graph " + st[3] + " showing " + gi.map(function (g) { return "a " + (g.d ? DN.en[g.d] + " " : "") + CN.en[g.c] + " curve of " + g.uni; }).join(", ") + "." : "Main subject: an elegant visual that represents " + (uni ? "the equation " + uni : "the topic") + " " + st[3] + ".",
          gi.length ? "The x-axis spans " + fx(V.x0) + " to " + fx(V.x1) + " and the y-axis " + fmt(V.y0) + " to " + fmt(V.y1) + "; both axes and the origin are clearly visible" + (G.grid ? ", with a light grid" : "") + ". Keep the curve shapes mathematically accurate: " + gi.filter(function (g) { return !g.d; }).map(function (g) { return featTxt(g.F, true); }).join("; ") + "." : "",
          sh ? "The region between the " + CN.en[shC] + " curve and the x-axis from x = " + fx(sh.a) + " to x = " + fx(sh.b) + " is filled with translucent " + CN.en[shC] + "." : "",
          keyPts.length ? "Mark these key points with small red dots: " + keyPts.join(", ") + "." : "", comp2, txt, "Style: " + st[2] + ". Sharp clean lines, high contrast, correct proportions.", A.extra.trim() ? "Also: " + A.extra.trim() : ""].filter(Boolean);
        neg = "garbled or misspelled text, random symbols, extra curves, wavy or distorted axes, perspective tilt, watermark, logo, clutter" + (A.txt === "none" ? ", any text or numbers" : "");
        if (A.ai === "mj") return S.join(" ") + mj;
        if (A.ai === "sd") return "Positive prompt:\n" + S.join(" ") + "\n\nNegative prompt:\n" + neg + "\n\nImage size: " + ar[0] + " × " + ar[1] + " px (" + A.ar + ")";
        return "Generate an image:\n\n" + S.join("\n") + "\n\nAspect ratio " + A.ar + " (" + ar[0] + " × " + ar[1] + " px).\nAvoid: " + neg + ".";
      }
      var res2 = A.txt === "eq" ? "สำหรับเขียนสมการ" : "ไว้วางสมการภายหลัง";
      comp2 = { w: "วางกราฟในสองในสามด้านซ้าย เว้นหนึ่งในสามด้านขวาเป็นพื้นที่ว่างสะอาด" + res2, t: "วางกราฟกลางภาพ เว้นหนึ่งในสี่ด้านบนเป็นพื้นที่ว่าง" + res2 + " และไม่วางรายละเอียดสำคัญใน 15% ล่างสุด", s: "วางกราฟใน 70% ล่างของภาพ เว้นแถบด้านบนเป็นพื้นที่ว่าง" + res2 }[ar[3]];
      txt = { none: "ห้ามมีตัวอักษร ตัวเลข สมการ หรือป้ายกำกับใด ๆ ในภาพ", axes: "ตัวอักษรที่อนุญาตมีเพียง \"x\" และ \"y\" ที่ปลายแกน ไม่มีตัวเลขหรือคำอื่น", eq: "ตัวอักษรเดียวในภาพคือสมการนี้ เขียนครั้งเดียวแบบตำรา: " + (uni || "y = f(x)") + " ต้องสะกดตรงทุกตัวอักษร ไม่มีคำอื่น" }[A.txt];
      S = ["สร้าง" + st[4] + " สำหรับบทเรียนคณิตศาสตร์วิศวกรรมของ" + lv[1] + " เรื่อง" + (A.topic || "คณิตศาสตร์วิศวกรรม"),
        gi.length ? "องค์ประกอบหลัก: กราฟสองมิติบนระนาบพิกัด" + st[6] + " แสดง" + gi.map(function (g) { return (g.d ? DN.th[g.d] : "เส้นโค้ง") + CN.th[g.c] + "ของ " + g.uni; }).join(", ") : "องค์ประกอบหลัก: ภาพที่สื่อความหมายของ" + (uni ? "สมการ " + uni : "หัวข้อนี้") + " " + st[6],
        gi.length ? "แกน x ตั้งแต่ " + fx(V.x0) + " ถึง " + fx(V.x1) + " แกน y ตั้งแต่ " + fmt(V.y0) + " ถึง " + fmt(V.y1) + " เห็นแกนและจุดกำเนิดชัด" + (G.grid ? " มีตารางจาง ๆ" : "") + " รูปร่างเส้นต้องถูกต้องทางคณิตศาสตร์: " + gi.filter(function (g) { return !g.d; }).map(function (g) { return featTxt(g.F, false); }).join(" | ") : "",
        sh ? "แรเงาพื้นที่ระหว่างเส้น" + CN.th[shC] + "กับแกน x จาก x = " + fx(sh.a) + " ถึง " + fx(sh.b) + " ด้วย" + CN.th[shC] + "โปร่งแสง" : "",
        keyPts.length ? "มาร์กจุดสำคัญด้วยจุดสีแดงเล็ก ๆ: " + keyPts.join(", ") : "", comp2, txt, "สไตล์: " + st[5] + " เส้นคม คอนทราสต์สูง สัดส่วนถูกต้อง", A.extra.trim() ? "ข้อกำหนดเพิ่มเติม: " + A.extra.trim() : ""].filter(Boolean);
      neg = "ตัวอักษรเพี้ยนหรือสะกดผิด สัญลักษณ์มั่ว เส้นเกิน แกนบิดเบี้ยว มุมมองเอียง ลายน้ำ โลโก้ ความรก" + (A.txt === "none" ? " ตัวอักษรหรือตัวเลขใด ๆ" : "");
      if (A.ai === "mj") return S.join(" ") + mj;
      return "สร้างภาพตามรายละเอียดนี้\n\n" + S.join("\n") + "\n\nสัดส่วนภาพ " + A.ar + " (" + ar[0] + " × " + ar[1] + " px)\nหลีกเลี่ยง: " + neg;
    }
    var PB = { explain: pExplain, solve: pSolve, quiz: pQuiz, code: pCode, image: pImage };
    var NOTES = { code: L("โค้ดตั้งต้นในพรอมต์ใช้งานได้แล้ว ให้ AI ช่วยจัดรูปแบบหรือเพิ่มตัวเลื่อนพารามิเตอร์", "The starter code in the prompt already runs; the AI polishes it or adds parameter sliders."),
      image: L("AI สร้างภาพมักเขียนสัญลักษณ์คณิตศาสตร์เพี้ยน วิธีที่ได้ผลดีคือสร้างภาพแบบไม่มีตัวอักษร แล้วนำสมการ PNG/SVG จากเครื่องมือด้านบนไปวางทับบนกระดานสร้างภาพด้านล่าง พรอมต์ภาษาอังกฤษให้รูปร่างกราฟแม่นกว่า", "Image generators often garble maths symbols. Ask for an image with no text, then lay the PNG/SVG equation from the editor above over it on the image board below. English prompts give more accurate curve shapes.") };
    var pT; function renderPrompt() {
      clearTimeout(pT); pT = setTimeout(function () {
        if (!V) return; var t = PB[A.task]();
        $("ap-prompt").value = t;
        $("ap-pmeta").textContent = t.length.toLocaleString(EN ? "en-US" : "th-TH") + L(" ตัวอักษร · ", " characters · ") + TASKS.filter(function (x) { return x[0] === A.task; })[0][2];
        $("ap-note").textContent = NOTES[A.task] || ""; $("ap-note").hidden = !NOTES[A.task];
      }, 60);
    }
    $("ap-cp").addEventListener("click", function (e) { copy($("ap-prompt").value, e.currentTarget); });
    $("ap-call").addEventListener("click", function (e) {
      var cur = A.task, parts = [];
      if (TEX) parts.push("=== " + L("สมการ (LaTeX สำหรับแชต AI)", "Equation (LaTeX for AI chats)") + " ===\n$$\n" + TEX + "\n$$", "=== " + L("สมการ (Unicode)", "Equation (Unicode)") + " ===\n" + eqUni());
      if (okF().length) parts.push("=== " + L("กราฟ: ", "Graph: ") + GF.filter(function (g) { return g[0] === gfmt; })[0][1] + " ===\n" + GEN[gfmt]());
      TASKS.forEach(function (t) { A.task = t[0]; parts.push("=== " + L("พรอมต์: ", "Prompt: ") + t[1] + " ===\n" + PB[t[0]]()); });
      A.task = cur; copy(parts.join("\n\n"), e.currentTarget);
    });
    function pressed(group, b) { Array.prototype.forEach.call(group.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }

    /* follow the editor above: typing, palette buttons, templates and plain mode all end in #mt-tex */
    function tick() { if (readTex()) { renderFmt(); renderPrompt(); } }
    document.addEventListener("input", function (e) { if (e.target && (e.target.id === "mt-tex" || e.target.id === "mt-plain")) setTimeout(tick, 260); });
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".mt-tool")) setTimeout(tick, 60); });
    setInterval(tick, 1500);

    readTex(); syncG(); rows(); syncA(); renderFmt(); renderGraph();
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll(".mt-aipack"), function (el) { if (el.dataset.ready) return; el.dataset.ready = "1"; try { widget(el); } catch (e) { el.innerHTML = '<p class="mt-err" role="alert">' + esc(e.message) + "</p>"; } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
