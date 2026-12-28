/* Social-media image board, below the LaTeX editor on /tools/latex-equation-editor/ and /en/tools/latex-equation-editor/.
   <div class="mt-board"></div>  Needs mt-core.js (function parser); loads /assets/vendor/mathjax-tex-svg.js on demand
   (shares it with the editor above). The page language picks the interface language.
   The board is one SVG with the exact pixel size of the chosen preset (1:1, 4:5, 3:4, 9:16, 16:9, 1.91:1, 4:3, A4, custom).
   Objects: eq (LaTeX, several lines), text (Thai/English, $…$ for inline maths), graph (functions, axes, ticks, axis labels,
   grid, legend, shaded area, points), arrow/line (straight or curved), rect, ellipse, highlight box, pen, highlighter, image.
   Export: PNG 1×/2×, JPG, SVG (fonts embedded), copy image; save/open project (.json); autosave in localStorage. */
(function () {
  "use strict";
  var MT = window.MTCore;
  var EN = document.documentElement.lang === "en";
  var L = function (th, en) { return EN ? en : th; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var STORE = "mt-board-v1";

  /* ------------------------------------------------------------------ sizes (checked against each platform's help pages, 2026) */
  var PRESETS = [
    { id: "sq", r: "1:1", w: 1080, h: 1080, n: L("จัตุรัส", "Square"), p: "Instagram · Facebook · X · LinkedIn · Threads · LINE",
      d: L("โพสต์ในฟีด แสดงเต็มกรอบทุกแพลตฟอร์ม เลือกขนาดนี้เมื่อจะใช้ภาพเดียวโพสต์หลายที่", "Feed posts; shown uncropped on every platform, the safe choice when one image goes everywhere") },
    { id: "p45", r: "4:5", w: 1080, h: 1350, n: L("แนวตั้งในฟีด", "Portrait feed"), p: "Instagram · Facebook · Threads",
      d: L("กินพื้นที่หน้าจอมือถือมากที่สุดในฟีด เหมาะกับสรุปสูตรหลายบรรทัด", "Takes the most screen space in a mobile feed; good for multi-line formula summaries") },
    { id: "p34", r: "3:4", w: 1080, h: 1440, n: L("แนวตั้ง 3:4", "Portrait 3:4"), p: L("Instagram (ตารางหน้าโปรไฟล์) · Threads · Facebook", "Instagram (profile grid) · Threads · Facebook"),
      d: L("ตรงกับช่องตารางหน้าโปรไฟล์ Instagram จึงไม่ถูกครอปในกริด", "Matches the Instagram profile-grid tile, so the grid does not crop it") },
    { id: "st", r: "9:16", w: 1080, h: 1920, n: L("แนวตั้งเต็มจอ", "Full-screen vertical"), p: "TikTok · Instagram Reels/Stories · YouTube Shorts · Facebook Reels/Stories",
      d: L("ปกและเฟรมวิดีโอสั้น เว้นขอบบน–ล่างไว้ให้ปุ่มของแอป (เปิด “แสดงพื้นที่ปลอดภัย”)", "Short-video frames and covers; keep text away from the app buttons at the top and bottom (turn on safe zones)") },
    { id: "hd", r: "16:9", w: 1920, h: 1080, n: L("แนวนอน Full HD", "Landscape Full HD"), p: L("YouTube (เฟรมวิดีโอ) · สไลด์ PowerPoint/Google Slides · วิดีโอ Facebook", "YouTube (video frame) · PowerPoint/Google Slides · Facebook video"),
      d: L("เฟรมวิดีโอแนวนอนและสไลด์ 16:9", "Landscape video frames and 16:9 slides") },
    { id: "yt", r: "16:9", w: 1280, h: 720, n: L("ภาพปก YouTube", "YouTube thumbnail"), p: "YouTube",
      d: L("ขนาดที่ YouTube แนะนำสำหรับภาพปกวิดีโอ (ไฟล์ไม่เกิน 2 MB ถ้า PNG ใหญ่เกินให้ดาวน์โหลด JPG)", "YouTube's recommended thumbnail size (2 MB limit; download JPG if the PNG is larger)") },
    { id: "x", r: "16:9", w: 1600, h: 900, n: L("ภาพในโพสต์ X", "X post image"), p: "X (Twitter) · LinkedIn",
      d: L("ภาพเดี่ยวในไทม์ไลน์ X แสดงเต็มไม่ถูกครอป", "A single image in the X timeline, shown uncropped") },
    { id: "og", r: "1.91:1", w: 1200, h: 630, n: L("แนวนอน / ลิงก์ที่แชร์", "Horizontal / shared links"), p: L("Facebook · LinkedIn · X (การ์ดลิงก์) · LINE", "Facebook · LinkedIn · X (link card) · LINE"),
      d: L("ภาพกว้างและการ์ดลิงก์ ไม่ถูกครอปแบบแปลก ๆ", "Best for wide shots and link cards without awkward cropping") },
    { id: "ig191", r: "1.91:1", w: 1080, h: 566, n: L("แนวนอน Instagram", "Instagram landscape"), p: "Instagram",
      d: L("ภาพแนวนอนที่กว้างที่สุดที่ฟีด Instagram รับโดยไม่ครอป", "The widest landscape the Instagram feed takes without cropping") },
    { id: "s43", r: "4:3", w: 1440, h: 1080, n: L("แนวนอน 4:3", "Landscape 4:3"), p: L("สไลด์ 4:3 · โปรเจกเตอร์ · แท็บเล็ต · Facebook", "4:3 slides · projectors · tablets · Facebook"),
      d: L("สไลด์แบบดั้งเดิม ห้องเรียนที่ใช้โปรเจกเตอร์ 4:3 และใบงานบนแท็บเล็ต", "Classic slides, 4:3 classroom projectors and tablet worksheets") },
    { id: "a4", r: "A4", w: 1240, h: 1754, n: L("A4 แนวตั้ง (150 dpi)", "A4 portrait (150 dpi)"), p: L("ใบงาน · เอกสารพิมพ์ · ไฟล์ PDF", "Worksheets · print · PDF"),
      d: L("ดาวน์โหลด PNG 2× จะได้ 300 dpi สำหรับงานพิมพ์", "Download PNG 2× for 300 dpi print") },
    { id: "custom", r: L("กำหนดเอง", "Custom"), w: 0, h: 0, n: L("ขนาดกำหนดเอง", "Custom size"), p: L("พิมพ์ความกว้าง × ความสูงเอง", "Type your own width × height"), d: "" }
  ];
  var SWATCH = ["#111111", "#ffffff", "#c94f18", "#1f5fa8", "#2f7d4f", "#e53935", "#8e44ad", "#ffe600", "#ff9800", "#00acc1", "#6d4c41", "#9e9e9e"];
  var FNCOL = ["#1f5fa8", "#c94f18", "#2f7d4f", "#8e44ad", "#d81b60", "#00897b"];
  var FONTS = {
    sans: { fam: "'IBM Plex Sans Thai', 'Noto Sans Thai', Tahoma, sans-serif", css: "IBM Plex Sans Thai", w: [400, 600] },
    serif: { fam: "'Trirong', 'Noto Serif Thai', Georgia, serif", css: "Trirong", w: [500, 700] }
  };
  var MC = document.createElement("canvas").getContext("2d");

  /* ------------------------------------------------------------------ MathJax (shared with the editor above) */
  var MJ = null, MJC = {}, MJN = 0;
  function mjLoad() {
    return new Promise(function (res, rej) {
      var t0 = Date.now(), added = false;
      (function wait() {
        var M = window.MathJax;
        if (M && M.startup && M.startup.promise && M.tex2svg) return M.startup.promise.then(function () { res(M); }, rej);
        if (!added && !document.querySelector('script[src*="mathjax-tex-svg"]')) {
          added = true;
          if (!M) window.MathJax = { tex: { packages: { "[+]": ["ams", "newcommand", "boldsymbol", "cancel", "color"] } }, svg: { fontCache: "none" }, startup: { typeset: false }, options: { enableMenu: false } };
          var s = document.createElement("script"); s.src = "/assets/vendor/mathjax-tex-svg.js"; s.onerror = function () { rej(new Error("load")); }; document.head.appendChild(s);
        }
        if (Date.now() - t0 > 40000) return rej(new Error("timeout"));
        setTimeout(wait, 120);
      })();
    });
  }
  function mj(tex, display) {
    var key = (display ? "D" : "I") + tex;
    if (MJC[key]) return MJC[key];
    if (!MJ) return { wait: true };
    var r;
    try {
      var node = MJ.tex2svg(tex, { display: !!display }), svg = node.querySelector("svg"), bad = node.querySelector("[data-mjx-error]");
      if (bad) r = { err: bad.getAttribute("data-mjx-error") || bad.getAttribute("title") || "LaTeX error" };
      else {
        var ser = new XMLSerializer(), inner = "";
        for (var i = 0; i < svg.childNodes.length; i++) inner += ser.serializeToString(svg.childNodes[i]);
        r = { vb: svg.getAttribute("viewBox").split(/\s+/).map(Number), inner: inner };
      }
    } catch (e) { r = { err: e.message || "LaTeX error" }; }
    if (++MJN > 3000) { MJC = {}; MJN = 0; }
    MJC[key] = r;
    return r;
  }
  /* place a MathJax result: em = font size in px; (x, top) = top-left corner */
  function mjPut(m, x, top, em, color) {
    var s = em / 1000, w = m.vb[2] * s, h = m.vb[3] * s;
    return '<svg x="' + r2(x) + '" y="' + r2(top) + '" width="' + r2(w) + '" height="' + r2(h) + '" viewBox="' + m.vb.join(" ") + '" overflow="visible">' + m.inner.replace(/currentColor/g, color) + "</svg>";
  }
  function mjSize(m, em) { return { w: m.vb[2] * em / 1000, h: m.vb[3] * em / 1000, asc: -m.vb[1] * em / 1000, desc: (m.vb[3] + m.vb[1]) * em / 1000 }; }

  /* ------------------------------------------------------------------ numbers typed in the graph panel: "2pi", "-pi/2", "1e3" */
  function ev(s, fb) {
    s = String(s == null ? "" : s).trim();
    if (!s) return fb;
    var v = +s;
    if (isFinite(v)) return v;
    try { v = MT.evalf(MT.parse(s), {}); return isFinite(v) ? v : fb; } catch (e) { return fb; }
  }
  function niceStep(span, n) {
    var raw = span / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  function piStep(span, n) {
    var c = [1 / 12, 1 / 6, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 10, 20, 50, 100];
    for (var i = 0; i < c.length; i++) if (span / (c[i] * Math.PI) <= n) return c[i] * Math.PI;
    return niceStep(span / Math.PI, n) * Math.PI;
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function numTex(v, step) {
    var d = 0;
    while (d < 6 && Math.abs(Math.round(step * Math.pow(10, d)) - step * Math.pow(10, d)) > 1e-6 * Math.pow(10, d)) d++;
    var s = Math.abs(v) < step * 1e-6 ? "0" : v.toFixed(d);
    if (/^-0(\.0*)?$/.test(s)) s = "0";
    if (Math.abs(v) >= 10000 && d === 0) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");
    return s;
  }
  function piTex(v) {
    var r = v / Math.PI, qs = [1, 2, 3, 4, 6, 12];
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i], p = Math.round(r * q);
      if (Math.abs(r * q - p) < 1e-6) {
        if (p === 0) return "0";
        var g = gcd(p, q); p /= g; q /= g;
        var sg = p < 0 ? "-" : "", a = Math.abs(p), num = (a === 1 ? "" : a) + "\\pi";
        return q === 1 ? sg + num : sg + "\\frac{" + num + "}{" + q + "}";
      }
    }
    return numTex(v, 0.01);
  }
  function tickList(a, b, step) {
    var out = [], k0 = Math.ceil(a / step - 1e-9), k1 = Math.floor(b / step + 1e-9);
    if (k1 - k0 > 300) return out;
    for (var k = k0; k <= k1; k++) out.push(k * step);
    return out;
  }
  function compileFn(src) {
    var s = String(src || "").trim();
    if (s.indexOf("=") >= 0) s = s.slice(s.lastIndexOf("=") + 1);
    var node = MT.parse(s), f = MT.compile(node, "x");
    f(0.37); // throws for unknown variables
    return f;
  }
  function autoLabel(src) {
    var s = String(src || "").trim();
    try { return MT.toLatex(s.indexOf("=") >= 0 ? s : "y = " + s); } catch (e) { return ""; }
  }

  /* ------------------------------------------------------------------ object renderers: each returns { svg, bb } in local coordinates */
  function boxOf(o, bb) { // optional card behind eq / text
    var p = +o.pad || 0, b = { x: bb.x - p, y: bb.y - p, w: bb.w + 2 * p, h: bb.h + 2 * p };
    var on = (o.fill && o.fill !== "none") || (o.stroke && o.stroke !== "none" && +o.sw > 0);
    return { bb: b, svg: on ? '<rect x="' + r2(b.x) + '" y="' + r2(b.y) + '" width="' + r2(b.w) + '" height="' + r2(b.h) + '" rx="' + (+o.rad || 0) + '" fill="' + (o.fill && o.fill !== "none" ? o.fill : "none") + '"' +
      (o.fill && o.fill !== "none" && o.fo != null && +o.fo < 1 ? ' fill-opacity="' + o.fo + '"' : "") + (o.stroke && o.stroke !== "none" && +o.sw > 0 ? ' stroke="' + o.stroke + '" stroke-width="' + o.sw + '"' : "") + "/>" : "" };
  }
  function waitText(size) { return '<text x="0" y="' + r2(size * 0.8) + '" font-size="' + r2(size * 0.5) + '" fill="#888">' + L("กำลังโหลดตัวจัดเรียงสมการ…", "Loading the typesetter…") + "</text>"; }
  function rEq(o) {
    var src = String(o.tex || "").replace(/□/g, "\\square ");
    var size = +o.size || 48, lines = /\\begin\{/.test(src) ? [src] : src.split("\n"), items = [], maxW = 0;
    lines.forEach(function (ln) {
      if (!ln.trim()) { items.push({ h: size * 0.6 }); return; }
      var m = mj(ln, true);
      if (m.wait) { items.push({ wait: true, w: size * 6, h: size }); return; }
      if (m.err) { items.push({ err: m.err, w: Math.min(900, size * 0.3 * (m.err.length + 10)), h: size * 0.8 }); return; }
      var z = mjSize(m, size); items.push({ m: m, w: z.w, h: z.h });
    });
    items.forEach(function (it) { maxW = Math.max(maxW, it.w || 0); });
    var y = 0, out = "", gap = (o.gap == null ? 0.45 : +o.gap) * size;
    items.forEach(function (it, i) {
      if (i) y += gap;
      var x = o.align === "center" ? (maxW - (it.w || 0)) / 2 : o.align === "right" ? maxW - (it.w || 0) : 0;
      if (it.m) out += mjPut(it.m, x, y, size, o.color || "#111");
      else if (it.err) out += '<text x="' + r2(x) + '" y="' + r2(y + size * 0.6) + '" font-size="' + r2(size * 0.4) + '" fill="#c62828">⚠ LaTeX: ' + esc(it.err) + "</text>";
      else if (it.wait) out += '<g transform="translate(' + r2(x) + " " + r2(y) + ')">' + waitText(size) + "</g>";
      y += it.h;
    });
    var bb = { x: 0, y: 0, w: Math.max(maxW, 10), h: Math.max(y, 10) }, bx = boxOf(o, bb);
    return { svg: bx.svg + out, bb: bx.bb };
  }
  function segs(line) {
    var out = [], buf = "", math = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === "\\" && line[i + 1] === "$") { buf += "$"; i++; continue; }
      if (ch === "$") { if (buf) out.push({ m: math, s: buf }); buf = ""; math = !math; continue; }
      buf += ch;
    }
    if (buf) out.push({ m: false, s: (math ? "$" : "") + buf });
    return out;
  }
  function fontCss(o, size) { var F = FONTS[o.font] || FONTS.sans; return (o.italic ? "italic " : "") + (o.bold ? F.w[1] : F.w[0]) + " " + size + "px " + F.fam; }
  function rText(o) {
    var size = +o.size || 40, F = FONTS[o.font] || FONTS.sans, col = o.color || "#111", lines = String(o.text == null ? "" : o.text).split("\n"), rows = [], maxW = 0;
    MC.font = fontCss(o, size);
    lines.forEach(function (ln) {
      var parts = [], x = 0, asc = size * 0.8, desc = size * 0.25;
      segs(ln).forEach(function (sg) {
        if (sg.m) {
          var m = mj(sg.s, false);
          if (m.vb) { var z = mjSize(m, size); parts.push({ m: m, x: x, w: z.w, asc: z.asc }); x += z.w; asc = Math.max(asc, z.asc); desc = Math.max(desc, z.desc); return; }
          sg = { s: "$" + sg.s + "$" };
        }
        var w = MC.measureText(sg.s).width; parts.push({ t: sg.s, x: x, w: w }); x += w;
      });
      rows.push({ parts: parts, w: x, asc: asc, desc: desc });
      maxW = Math.max(maxW, x);
    });
    var lh = (+o.lh || 1.35) * size, out = "", base = 0;
    rows.forEach(function (r, i) {
      base = i === 0 ? Math.max(size * 1.0, r.asc) : base + Math.max(lh, rows[i - 1].desc + r.asc + size * 0.12);
      var dx = o.align === "center" ? (maxW - r.w) / 2 : o.align === "right" ? maxW - r.w : 0;
      r.parts.forEach(function (p) {
        if (p.m) out += mjPut(p.m, dx + p.x, base - p.asc, size, col);
        else if (p.t.trim() || p.t.length) out += '<text x="' + r2(dx + p.x) + '" y="' + r2(base) + '" xml:space="preserve" style="white-space:pre">' + esc(p.t) + "</text>";
      });
    });
    var y = rows.length ? base + Math.max(size * 0.32, rows[rows.length - 1].desc) : size;
    var head = '<g font-family="' + esc(F.fam) + '" font-size="' + size + '" font-weight="' + (o.bold ? F.w[1] : F.w[0]) + '"' + (o.italic ? ' font-style="italic"' : "") + ' fill="' + col + '">';
    var bb = { x: 0, y: 0, w: Math.max(maxW, 10), h: Math.max(y, 10) }, bx = boxOf(o, bb);
    return { svg: bx.svg + head + out + "</g>", bb: bx.bb };
  }
  function dashAttr(d, w) { return d === "dash" ? ' stroke-dasharray="' + r2(w * 3.2) + " " + r2(w * 2.2) + '"' : d === "dot" ? ' stroke-dasharray="0.01 ' + r2(w * 2.2) + '" stroke-linecap="round"' : ""; }
  function rGraph(o) {
    var W = Math.max(60, +o.w || 600), H = Math.max(60, +o.h || 400), fs = +o.fs || 26, ac = o.axc || "#222", alw = +o.alw || 2, gap = fs * 0.35, tl = Math.max(4, fs * 0.25);
    var xmin = ev(o.xmin, -5), xmax = ev(o.xmax, 5), ymin = ev(o.ymin, -3), ymax = ev(o.ymax, 3);
    if (!(xmax > xmin)) { xmin = -5; xmax = 5; }
    if (!(ymax > ymin)) { ymin = -3; ymax = 3; }
    var box = o.style === "box", ah = Math.max(8, alw * 4.5), errs = [];
    var xl = o.xl ? mj(o.xl, false) : null, yl = o.yl ? mj(o.yl, false) : null;
    var xlz = xl && xl.vb ? mjSize(xl, fs * 1.1) : { w: 0, h: 0 }, ylz = yl && yl.vb ? mjSize(yl, fs * 1.1) : { w: 0, h: 0 };
    function ticksFor(a, b, len, isX) {
      var st = ev(isX ? o.xstep : o.ystep, 0), pi = isX ? o.xpi : o.ypi, n = Math.max(2, len / (fs * (isX ? 3.2 : 2.2)));
      if (!(st > 0) || (b - a) / st > 300) st = pi ? piStep(b - a, n) : niceStep(b - a, n);
      return tickList(a, b, st).map(function (v) { var t = pi ? piTex(v) : numTex(v, st); var m = mj(t, false); return { v: v, m: m.vb ? m : null, z: m.vb ? mjSize(m, fs) : { w: 0, h: 0 } }; });
    }
    var mL, mR, mT, mB, px0, py0, pw, ph, xt, yt, X, Y, AX, AY, x0, y0;
    function layout(extraL, extraB) {
      if (box) { mT = fs * 0.8; mR = fs * 1.2; mL = extraL; mB = extraB; }
      else { mT = (yl && yl.vb ? ylz.h + gap * 1.5 : 0) + fs * 0.7; mR = (xl && xl.vb ? xlz.w + gap * 1.5 : 0) + fs * 0.7; mL = fs * 0.5 + extraL; mB = fs * 0.5 + extraB; }
      px0 = mL; py0 = mT; pw = Math.max(20, W - mL - mR); ph = Math.max(20, H - mT - mB);
      if (o.eqs) { var c = (ymin + ymax) / 2, half = (xmax - xmin) * ph / pw / 2; ymin = c - half; ymax = c + half; }
      X = function (x) { return px0 + (x - xmin) / (xmax - xmin) * pw; };
      Y = function (y) { return py0 + ph - (y - ymin) / (ymax - ymin) * ph; };
      xt = ticksFor(xmin, xmax, pw, true); yt = ticksFor(ymin, ymax, ph, false);
      x0 = xmin <= 0 && 0 <= xmax ? 0 : xmin > 0 ? xmin : xmax; y0 = ymin <= 0 && 0 <= ymax ? 0 : ymin > 0 ? ymin : ymax;
      AX = box ? px0 : X(x0); AY = box ? py0 + ph : Y(y0);
    }
    var maxYW = 0, maxXH = 0;
    layout(box ? fs * 3 : 0, box ? fs * 2 : 0);
    yt.forEach(function (t) { maxYW = Math.max(maxYW, t.z.w); }); xt.forEach(function (t) { maxXH = Math.max(maxXH, t.z.h); });
    if (box) layout(maxYW + gap * 2 + tl * 0 + (yl && yl.vb ? ylz.h + gap * 2 : 0) + fs * 0.3, maxXH + gap * 2 + (xl && xl.vb ? xlz.h + gap * 1.5 : 0) + fs * 0.3);
    else {
      var needL = maxYW + tl + gap, needB = maxXH + tl + gap;
      layout(Math.max(0, needL - (AX - px0)), Math.max(0, needB - (py0 + ph - AY)));
    }
    var cid = "mbc" + o.id, out = '<defs><clipPath id="' + cid + '"><rect x="' + r2(px0) + '" y="' + r2(py0) + '" width="' + r2(pw) + '" height="' + r2(ph) + '"/></clipPath></defs>';
    if (o.bg && o.bg !== "none") out += '<rect width="' + r2(W) + '" height="' + r2(H) + '" rx="' + (+o.rad || 0) + '" fill="' + o.bg + '"/>';
    // grid
    if (o.grid) {
      var gp = "", gc = o.gc || "#d5dbe3";
      if (o.minor) {
        var sx = xt.length > 1 ? (xt[1].v - xt[0].v) / 5 : 0, sy = yt.length > 1 ? (yt[1].v - yt[0].v) / 5 : 0, mp = "";
        if (sx > 0) tickList(xmin, xmax, sx).forEach(function (v) { mp += "M" + r2(X(v)) + " " + r2(py0) + "V" + r2(py0 + ph); });
        if (sy > 0) tickList(ymin, ymax, sy).forEach(function (v) { mp += "M" + r2(px0) + " " + r2(Y(v)) + "H" + r2(px0 + pw); });
        if (mp) out += '<path d="' + mp + '" stroke="' + gc + '" stroke-width="' + r2(Math.max(0.6, alw * 0.25)) + '" stroke-opacity="0.55" fill="none"/>';
      }
      xt.forEach(function (t) { gp += "M" + r2(X(t.v)) + " " + r2(py0) + "V" + r2(py0 + ph); });
      yt.forEach(function (t) { gp += "M" + r2(px0) + " " + r2(Y(t.v)) + "H" + r2(px0 + pw); });
      out += '<path d="' + gp + '" stroke="' + gc + '" stroke-width="' + r2(Math.max(1, alw * 0.5)) + '" fill="none"/>';
    }
    // functions (+ shaded areas)
    var fns = (o.fns || []).filter(function (f) { return f.on !== false && String(f.f || "").trim(); });
    var curves = "", shades = "", N = Math.min(2400, Math.max(400, Math.round(pw * 1.5)));
    var top = py0 - 4 * ph, bot = py0 + 5 * ph;
    (o.fns || []).forEach(function (fn, idx) {
      if (fn.on === false || !String(fn.f || "").trim()) return;
      var f;
      try { f = compileFn(fn.f); } catch (e) { errs[idx] = (e && e.code === "var" ? L("มีตัวแปรที่ไม่ใช่ x: ", "Only x is allowed, found: ") + (e.info || "") : L("ฟังก์ชันไม่ถูกต้อง", "Invalid function")); return; }
      var d = "", pen = false, prevY = null;
      for (var i = 0; i <= N; i++) {
        var x = xmin + (xmax - xmin) * i / N, y; try { y = f(x); } catch (e) { y = NaN; }
        if (!isFinite(y)) { pen = false; prevY = null; continue; }
        var Yp = clamp(Y(y), top, bot);
        if (pen && prevY != null && ((prevY < py0 && Yp > py0 + ph) || (prevY > py0 + ph && Yp < py0)) && Math.abs(Yp - prevY) > ph * 1.5) pen = false;
        d += (pen ? "L" : "M") + r2(X(x)) + " " + r2(Yp); pen = true; prevY = Yp;
      }
      var lw = +fn.lw || 3;
      curves += '<path d="' + d + '" fill="none" stroke="' + (fn.c || FNCOL[idx % FNCOL.length]) + '" stroke-width="' + lw + '" stroke-linejoin="round" stroke-linecap="round"' + dashAttr(fn.dash, lw) + "/>";
      if (fn.area && String(fn.area).trim()) {
        var ab = String(fn.area).split(/,|;|\bto\b|ถึง/).map(function (s) { return ev(s, NaN); });
        if (ab.length >= 2 && isFinite(ab[0]) && isFinite(ab[1])) {
          var a = Math.max(Math.min(ab[0], ab[1]), xmin), b = Math.min(Math.max(ab[0], ab[1]), xmax);
          if (b > a) {
            var Y0 = clamp(Y(0), py0, py0 + ph), sd = "M" + r2(X(a)) + " " + r2(Y0), M = Math.max(60, Math.round(N * (b - a) / (xmax - xmin)));
            for (var j = 0; j <= M; j++) { var xx = a + (b - a) * j / M, yy; try { yy = f(xx); } catch (e) { yy = 0; } if (!isFinite(yy)) yy = 0; sd += "L" + r2(X(xx)) + " " + r2(clamp(Y(yy), top, bot)); }
            shades += '<path d="' + sd + "L" + r2(X(b)) + " " + r2(Y0) + 'Z" fill="' + (fn.c || FNCOL[idx % FNCOL.length]) + '" fill-opacity="' + (fn.ao == null ? 0.22 : fn.ao) + '" stroke="none"/>';
          }
        }
      }
    });
    out += '<g clip-path="url(#' + cid + ')">' + shades + "</g>";
    // axes, ticks and tick labels
    var ax = "", lab = "";
    if (box) {
      ax += '<rect x="' + r2(px0) + '" y="' + r2(py0) + '" width="' + r2(pw) + '" height="' + r2(ph) + '" fill="none" stroke="' + ac + '" stroke-width="' + alw + '"/>';
      var tp = "";
      xt.forEach(function (t) { var x = X(t.v); tp += "M" + r2(x) + " " + r2(py0 + ph) + "v" + r2(-tl) + "M" + r2(x) + " " + r2(py0) + "v" + r2(tl); if (t.m) lab += mjPut(t.m, x - t.z.w / 2, py0 + ph + gap, fs, ac); });
      yt.forEach(function (t) { var y = Y(t.v); tp += "M" + r2(px0) + " " + r2(y) + "h" + r2(tl) + "M" + r2(px0 + pw) + " " + r2(y) + "h" + r2(-tl); if (t.m) lab += mjPut(t.m, px0 - gap - t.z.w, y - t.z.h / 2, fs, ac); });
      ax += '<path d="' + tp + '" stroke="' + ac + '" stroke-width="' + r2(alw * 0.8) + '" fill="none"/>';
      if (xl && xl.vb) lab += mjPut(xl, px0 + pw / 2 - xlz.w / 2, py0 + ph + gap * 2 + maxXH + gap * 0.5, fs * 1.1, ac);
      if (yl && yl.vb) lab += '<g transform="translate(' + r2(px0 - gap * 2 - maxYW - gap * 0.5 - ylz.h / 2) + " " + r2(py0 + ph / 2) + ') rotate(-90)">' + mjPut(yl, -ylz.w / 2, -ylz.h / 2, fs * 1.1, ac) + "</g>";
    } else {
      var xEnd = px0 + pw, yEnd = py0, both0 = xmin <= 0 && 0 <= xmax && ymin <= 0 && 0 <= ymax;
      ax += '<path d="M' + r2(px0) + " " + r2(AY) + "H" + r2(xEnd - ah * 0.6) + "M" + r2(AX) + " " + r2(py0 + ph) + "V" + r2(yEnd + ah * 0.6) + '" stroke="' + ac + '" stroke-width="' + alw + '" fill="none"/>';
      ax += '<path d="M' + r2(xEnd) + " " + r2(AY) + "l" + r2(-ah) + " " + r2(-ah * 0.42) + "l" + r2(ah * 0.25) + " " + r2(ah * 0.42) + "l" + r2(-ah * 0.25) + " " + r2(ah * 0.42) + "Z" +
        "M" + r2(AX) + " " + r2(yEnd) + "l" + r2(-ah * 0.42) + " " + r2(ah) + "l" + r2(ah * 0.42) + " " + r2(-ah * 0.25) + "l" + r2(ah * 0.42) + " " + r2(ah * 0.25) + 'Z" fill="' + ac + '"/>';
      var tp2 = "";
      xt.forEach(function (t) {
        var x = X(t.v); if (x > xEnd - ah * 1.3 || x < px0 + 1) return;
        if (Math.abs(t.v - x0) < 1e-9 && AX > px0 + 1) { return; }
        tp2 += "M" + r2(x) + " " + r2(AY - tl) + "v" + r2(2 * tl);
        if (t.m) lab += mjPut(t.m, x - t.z.w / 2, AY + tl + gap * 0.6, fs, ac);
      });
      yt.forEach(function (t) {
        var y = Y(t.v); if (y < yEnd + ah * 1.3 || y > py0 + ph - 1) return;
        if (Math.abs(t.v - y0) < 1e-9 && AY < py0 + ph - 1) return;
        tp2 += "M" + r2(AX - tl) + " " + r2(y) + "h" + r2(2 * tl);
        if (t.m) lab += mjPut(t.m, AX - tl - gap - t.z.w, y - t.z.h / 2, fs, ac);
      });
      if (o.origin !== false && both0) { var om = mj("0", false); if (om.vb) { var oz = mjSize(om, fs); lab += mjPut(om, AX - gap - oz.w, AY + gap * 0.6, fs, ac); } }
      ax += '<path d="' + tp2 + '" stroke="' + ac + '" stroke-width="' + r2(alw * 0.8) + '" fill="none"/>';
      if (xl && xl.vb) lab += mjPut(xl, xEnd + gap, AY - xlz.h / 2, fs * 1.1, ac);
      if (yl && yl.vb) lab += mjPut(yl, AX - ylz.w / 2, yEnd - gap - ylz.h, fs * 1.1, ac);
    }
    out += ax + '<g clip-path="url(#' + cid + ')">' + curves + "</g>" + lab;
    // points: "A(1,2); B(pi, 0)"
    var pts = String(o.pts || ""), re = /([A-Za-z][A-Za-z0-9_']*|\\[a-zA-Z]+)?\s*\(\s*([^,()]+(?:\([^()]*\)[^,()]*)*)\s*,\s*([^()]+(?:\([^()]*\)[^()]*)*)\)/g, mm, pc = o.pc || "#c62828";
    while ((mm = re.exec(pts))) {
      var vx = ev(mm[2], NaN), vy = ev(mm[3], NaN);
      if (!isFinite(vx) || !isFinite(vy) || vx < xmin || vx > xmax || vy < ymin || vy > ymax) continue;
      var cx = X(vx), cy = Y(vy), pr = Math.max(4, fs * 0.22);
      out += '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(pr) + '" fill="' + pc + '" stroke="#fff" stroke-width="' + r2(pr * 0.35) + '"/>';
      var nm = mm[1] ? mm[1] + (o.pco ? "(" + mm[2].trim() + ", " + mm[3].trim() + ")" : "") : (o.pco ? "(" + mm[2].trim() + ", " + mm[3].trim() + ")" : "");
      if (nm) { var pm = mj(nm.replace(/\bpi\b/g, "\\pi "), false); if (pm.vb) out += mjPut(pm, cx + pr + gap * 0.5, cy - pr - mjSize(pm, fs).h, fs, pc); }
    }
    // legend
    if (o.legend && o.legend !== "none" && fns.length) {
      var rows = [], lw2 = 0, lh2 = 0, sw = fs * 1.6;
      (o.fns || []).forEach(function (fn, idx) {
        if (fn.on === false || !String(fn.f || "").trim() || errs[idx]) return;
        var t = String(fn.lab || "").trim() || autoLabel(fn.f), m = t ? mj(t, false) : null;
        if (!m || !m.vb) return;
        var z = mjSize(m, fs); rows.push({ m: m, z: z, fn: fn, idx: idx }); lw2 = Math.max(lw2, z.w); lh2 += Math.max(z.h, fs * 1.2) + gap * 0.6;
      });
      if (rows.length) {
        var bw = sw + gap * 3 + lw2 + gap, bh = lh2 + gap * 1.4, p = o.legend, bx0 = /l$/.test(p) ? px0 + gap * 1.5 : px0 + pw - bw - gap * 1.5, by0 = /^b/.test(p) ? py0 + ph - bh - gap * 1.5 : py0 + gap * 1.5;
        if (!box && /r$/.test(p)) by0 += /^t/.test(p) ? ah : 0;
        out += '<rect x="' + r2(bx0) + '" y="' + r2(by0) + '" width="' + r2(bw) + '" height="' + r2(bh) + '" rx="' + r2(fs * 0.25) + '" fill="#ffffff" fill-opacity="0.9" stroke="' + (o.gc || "#d5dbe3") + '" stroke-width="1.2"/>';
        var yy = by0 + gap;
        rows.forEach(function (r) {
          var rh = Math.max(r.z.h, fs * 1.2), cy = yy + rh / 2, lw = +r.fn.lw || 3;
          out += '<path d="M' + r2(bx0 + gap) + " " + r2(cy) + "h" + r2(sw) + '" stroke="' + (r.fn.c || FNCOL[r.idx % FNCOL.length]) + '" stroke-width="' + lw + '" stroke-linecap="round"' + dashAttr(r.fn.dash, lw) + "/>";
          out += mjPut(r.m, bx0 + gap * 2 + sw, cy - r.z.h / 2, fs, "#222");
          yy += rh + gap * 0.6;
        });
      }
    }
    if ((xl && xl.wait) || (xt[0] && !xt[0].m && MJ === null)) out += '<g transform="translate(' + r2(W / 2 - fs * 3) + " " + r2(H / 2) + ')">' + waitText(fs) + "</g>";
    o._err = errs;
    return { svg: out, bb: { x: 0, y: 0, w: W, h: H } };
  }
  function lineGeo(o) {
    var x1 = 0, y1 = 0, x2 = +o.dx || 0, y2 = +o.dy || 0, len = Math.hypot(x2, y2) || 1, nx = -y2 / len, ny = x2 / len, b = +o.bend || 0;
    return { x1: x1, y1: y1, x2: x2, y2: y2, cx: x2 / 2 + nx * b * 2, cy: y2 / 2 + ny * b * 2, mx: x2 / 2 + nx * b, my: y2 / 2 + ny * b, curved: Math.abs(b) > 0.5 };
  }
  function rLine(o) {
    var g = lineGeo(o), w = +o.sw || 4, col = o.color || "#111", hl = Math.max(12, w * 3.6), out = "", heads = "";
    var sx = g.x1, sy = g.y1, ex = g.x2, ey = g.y2;
    function head(tx, ty, fx, fy) { // tip at t, coming from f
      var dx = tx - fx, dy = ty - fy, l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      var bx = tx - dx * hl, by = ty - dy * hl, px = -dy * hl * 0.42, py = dx * hl * 0.42;
      heads += '<path d="M' + r2(tx) + " " + r2(ty) + "L" + r2(bx + px) + " " + r2(by + py) + "L" + r2(tx - dx * hl * 0.72) + " " + r2(ty - dy * hl * 0.72) + "L" + r2(bx - px) + " " + r2(by - py) + 'Z" fill="' + col + '"/>';
      return [tx - dx * hl * 0.7, ty - dy * hl * 0.7];
    }
    var fx = g.curved ? g.cx : g.x1, fy = g.curved ? g.cy : g.y1, bx = g.curved ? g.cx : g.x2, by = g.curved ? g.cy : g.y2;
    if (o.head === "end" || o.head === "both") { var e = head(g.x2, g.y2, fx, fy); ex = e[0]; ey = e[1]; }
    if (o.head === "start" || o.head === "both") { var s = head(g.x1, g.y1, bx, by); sx = s[0]; sy = s[1]; }
    var d = "M" + r2(sx) + " " + r2(sy) + (g.curved ? "Q" + r2(g.cx) + " " + r2(g.cy) + " " : "L") + r2(ex) + " " + r2(ey);
    out += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + dashAttr(o.dash, w) + "/>" + heads;
    var xs = [g.x1, g.x2, g.mx], ys = [g.y1, g.y2, g.my], pad = Math.max(w, hl * 0.5);
    var bb = { x: Math.min.apply(0, xs) - pad, y: Math.min.apply(0, ys) - pad }; bb.w = Math.max.apply(0, xs) + pad - bb.x; bb.h = Math.max.apply(0, ys) + pad - bb.y;
    return { svg: out, bb: bb, hit: '<path d="M0 0' + (g.curved ? "Q" + r2(g.cx) + " " + r2(g.cy) + " " : "L") + r2(g.x2) + " " + r2(g.y2) + '" fill="none" stroke="#000" stroke-opacity="0" stroke-width="' + Math.max(w + 10, 22) + '" pointer-events="stroke"/>' };
  }
  function blendAttr(o) { return o.blend ? ' style="mix-blend-mode:multiply"' : ""; }
  function rShape(o) {
    var w = Math.max(1, +o.w || 1), h = Math.max(1, +o.h || 1), sw = o.stroke && o.stroke !== "none" ? +o.sw || 0 : 0;
    var paint = ' fill="' + (o.fill && o.fill !== "none" ? o.fill : "none") + '"' + (o.fill && o.fill !== "none" && +o.fo < 1 ? ' fill-opacity="' + o.fo + '"' : "") + (sw ? ' stroke="' + o.stroke + '" stroke-width="' + sw + '"' + dashAttr(o.dash, sw) : "") + blendAttr(o);
    var svg = o.type === "ellipse" ? '<ellipse cx="' + r2(w / 2) + '" cy="' + r2(h / 2) + '" rx="' + r2(w / 2) + '" ry="' + r2(h / 2) + '"' + paint + "/>" : '<rect width="' + r2(w) + '" height="' + r2(h) + '" rx="' + (+o.rad || 0) + '"' + paint + "/>";
    return { svg: svg, bb: { x: 0, y: 0, w: w, h: h } };
  }
  function rPath(o) {
    var p = o.pts || [], w = +o.sw || 4;
    if (!p.length) return { svg: "", bb: { x: 0, y: 0, w: 1, h: 1 } };
    var d = "M" + r2(p[0][0]) + " " + r2(p[0][1]);
    if (p.length === 1) d += "l0.01 0";
    for (var i = 1; i < p.length - 1; i++) d += "Q" + r2(p[i][0]) + " " + r2(p[i][1]) + " " + r2((p[i][0] + p[i + 1][0]) / 2) + " " + r2((p[i][1] + p[i + 1][1]) / 2);
    if (p.length > 1) d += "L" + r2(p[p.length - 1][0]) + " " + r2(p[p.length - 1][1]);
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    return { svg: '<path d="' + d + '" fill="none" stroke="' + (o.color || "#e53935") + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + blendAttr(o) + "/>",
      bb: { x: x0 - w / 2, y: y0 - w / 2, w: x1 - x0 + w, h: y1 - y0 + w }, hit: '<path d="' + d + '" fill="none" stroke="#000" stroke-opacity="0" stroke-width="' + Math.max(w + 10, 22) + '" pointer-events="stroke"/>' };
  }
  function rImg(o) {
    var w = Math.max(1, +o.w || 1), h = Math.max(1, +o.h || 1);
    return { svg: '<image width="' + r2(w) + '" height="' + r2(h) + '" preserveAspectRatio="none" href="' + esc(o.href) + '" xlink:href="' + esc(o.href) + '"/>', bb: { x: 0, y: 0, w: w, h: h } };
  }
  var RENDER = { eq: rEq, text: rText, graph: rGraph, line: rLine, rect: rShape, ellipse: rShape, path: rPath, img: rImg };
  function renderObj(o, forExport) {
    var r = RENDER[o.type](o);
    o._bb = r.bb;
    var op = o.op != null && +o.op < 1 ? ' opacity="' + o.op + '"' : "";
    var hit = forExport ? "" : (r.hit || '<rect x="' + r2(r.bb.x) + '" y="' + r2(r.bb.y) + '" width="' + r2(r.bb.w) + '" height="' + r2(r.bb.h) + '" fill="#000" fill-opacity="0"/>');
    return { inner: (forExport ? "" : hit) + r.svg, op: op };
  }

  /* ------------------------------------------------------------------ board background */
  function bgSvg(B) {
    var g = B.bg || {}, W = B.w, H = B.h, c1 = g.c1 || "#ffffff", c2 = g.c2 || "#dfe7f2", out = "";
    if (g.kind === "none") return "";
    if (g.kind === "grad") {
      var dir = g.dir === "h" ? 'x2="1" y2="0"' : g.dir === "d" ? 'x2="1" y2="1"' : 'x2="0" y2="1"';
      return '<defs><linearGradient id="mbbg" x1="0" y1="0" ' + dir + '><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="' + W + '" height="' + H + '" fill="url(#mbbg)"/>';
    }
    out = '<rect width="' + W + '" height="' + H + '" fill="' + c1 + '"/>';
    var s = Math.max(8, +g.gs || 40), d = "";
    if (g.kind === "grid") {
      for (var x = s; x < W; x += s) d += "M" + x + " 0V" + H;
      for (var y = s; y < H; y += s) d += "M0 " + y + "H" + W;
      out += '<path d="' + d + '" stroke="' + c2 + '" stroke-width="' + Math.max(1, s / 40) + '" fill="none"/>';
    } else if (g.kind === "lines") {
      for (var yy = s * 2; yy < H; yy += s) d += "M0 " + yy + "H" + W;
      out += '<path d="' + d + '" stroke="' + c2 + '" stroke-width="' + Math.max(1, s / 30) + '" fill="none"/>';
    } else if (g.kind === "dots") {
      for (var xx = s; xx < W; xx += s) for (var y2 = s; y2 < H; y2 += s) d += "M" + xx + " " + y2 + "h0.01";
      out += '<path d="' + d + '" stroke="' + c2 + '" stroke-width="' + Math.max(3, s / 10) + '" stroke-linecap="round" fill="none"/>';
    }
    return out;
  }

  /* ------------------------------------------------------------------ fonts embedded in the exported SVG (so PNG/SVG look the same everywhere) */
  var FONTCSS = {};
  function dataURL(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("font"); return r.blob(); }).then(function (b) {
      return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = function () { res(""); }; fr.readAsDataURL(b); });
    });
  }
  function fontFaces(used) {
    var keys = Object.keys(used);
    if (!keys.length) return Promise.resolve("");
    return fetch("/assets/fonts.css").then(function (r) { return r.text(); }).then(function (css) {
      var blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
      return Promise.all(blocks.filter(function (b) {
        var fam = /font-family:\s*['"]?([^;'"]+)/.exec(b), w = /font-weight:\s*(\d+)/.exec(b);
        return fam && w && used[fam[1].trim() + "|" + w[1]];
      }).map(function (b) {
        var url = /url\(([^)]+)\)/.exec(b)[1].replace(/['"]/g, "");
        if (FONTCSS[url]) return FONTCSS[url];
        return (FONTCSS[url] = dataURL(url).then(function (d) { return d ? b.replace(/url\([^)]+\)/, "url(" + d + ")").replace(/font-display:[^;]+;/, "") : ""; }));
      }));
    }).then(function (list) { return list.join("\n"); }).catch(function () { return ""; });
  }

  /* ================================================================== the widget */
  function board(root) {
    if (!MT) { root.innerHTML = '<p class="mt-err">mt-core.js</p>'; return; }
    var B = { v: 1, preset: "sq", w: 1080, h: 1080, bg: { kind: "solid", c1: "#ffffff", c2: "#dfe7f2", dir: "v", gs: 40 }, objs: [] };
    var nextId = 1, sel = null, tool = "select", zoom = 0.5, zfit = true, guides = true, snap = true, undo = [], redo = [], lastSaved = "";
    function find(id) { for (var i = 0; i < B.objs.length; i++) if (B.objs[i].id === id) return B.objs[i]; return null; }
    function clean(o) { var c = {}; Object.keys(o).forEach(function (k) { if (k[0] !== "_") c[k] = o[k]; }); return c; }
    function state() { return JSON.stringify({ v: 1, preset: B.preset, w: B.w, h: B.h, bg: B.bg, objs: B.objs.map(clean) }); }
    function load(js) {
      var d = typeof js === "string" ? JSON.parse(js) : js;
      if (!d || !Array.isArray(d.objs) || !(d.w > 0) || !(d.h > 0)) throw new Error("bad");
      B.preset = d.preset || "custom"; B.w = Math.round(d.w); B.h = Math.round(d.h); B.bg = d.bg || B.bg; B.objs = d.objs.filter(function (o) { return RENDER[o.type]; });
      nextId = 1; B.objs.forEach(function (o) { o.id = nextId++; });
    }

    /* ---------- markup */
    var IC = {
      select: '<path d="M5 3l12 7-5 1.5L9.5 17z"/>', eq: '<path d="M17 4H6l6 8-6 8h11"/>', text: '<path d="M5 5h14M12 5v14M9 19h6"/>',
      graph: '<path d="M3 20h18M4 21V3M5 16c3-9 6-9 8-4s4 5 8-6"/>', arrow: '<path d="M4 20L19 5M11 5h8v8"/>', line: '<path d="M4 20L20 4"/>',
      curve: '<path d="M4 19C6 6 16 4 20 6M14 3l6 3-3 6"/>', rect: '<rect x="4" y="6" width="16" height="12" rx="2"/>', ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6.5"/>',
      hl: '<rect x="3" y="8" width="18" height="8" rx="1.5" fill="#ffe600" fill-opacity=".6" stroke="none"/><path d="M6 12h12"/>', marker: '<path d="M4 18c4-1 6-6 9-7s4 3 7 1" stroke="#f5c400" stroke-width="5"/>',
      pen: '<path d="M4 20l3-1L19 7l-2-2L5 17zM15 5l2 2"/>', img: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>'
    };
    function icon(k) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; }
    var TOOLS = [["select", L("เลือก / ย้าย (V)", "Select / move (V)")], ["eq", L("สมการ LaTeX (E)", "LaTeX equation (E)")], ["text", L("ข้อความอธิบาย (T)", "Text (T)")], ["graph", L("กราฟฟังก์ชัน (G)", "Function graph (G)")],
      ["arrow", L("ลูกศร (A)", "Arrow (A)")], ["curve", L("ลูกศรโค้ง", "Curved arrow")], ["line", L("เส้นตรง (L)", "Line (L)")], ["rect", L("กรอบสี่เหลี่ยม (R)", "Rectangle (R)")], ["ellipse", L("วงรี / วงกลม (O)", "Ellipse / circle (O)")],
      ["hl", L("กล่องไฮไลต์ (H)", "Highlight box (H)")], ["marker", L("ปากกาเน้นข้อความ (M)", "Highlighter pen (M)")], ["pen", L("ปากกาวาดอิสระ (P)", "Freehand pen (P)")], ["img", L("แทรกรูปภาพ / โลโก้", "Insert image / logo")]];
    root.innerHTML =
      '<div class="mb-sizes" role="radiogroup" aria-label="' + L("ขนาดภาพ", "Image size") + '">' + PRESETS.map(function (p) {
        var w = p.w || 4, h = p.h || 3, k = 34 / Math.max(w, h);
        return '<button type="button" class="mb-size" role="radio" data-preset="' + p.id + '" aria-checked="false"><i class="mb-ratio" style="width:' + Math.round(w * k) + "px;height:" + Math.round(h * k) + 'px"></i><span class="mb-sz-t"><b>' + esc(p.n) + " (" + esc(p.r) + ")</b>" +
          (p.w ? '<span class="mb-px">' + p.w.toLocaleString("en-US") + " × " + p.h.toLocaleString("en-US") + " px</span>" : "") + '<span class="mb-plat">' + esc(p.p) + "</span>" + (p.d ? '<span class="mb-desc">' + esc(p.d) + "</span>" : "") + "</span></button>";
      }).join("") + "</div>" +
      '<div class="mb-custom" hidden><label class="mt-f"><span>' + L("กว้าง (px)", "Width (px)") + '</span><input class="num mt-in" id="mb-cw" type="number" min="100" max="6000" step="1"></label><label class="mt-f"><span>' + L("สูง (px)", "Height (px)") + '</span><input class="num mt-in" id="mb-ch" type="number" min="100" max="6000" step="1"></label><button type="button" class="btn btn-ghost btn-sm" data-act="applycustom">' + L("ใช้ขนาดนี้", "Apply") + "</button></div>" +
      '<div class="mb-opts"><label class="mb-chk"><input type="checkbox" id="mb-fitc" checked> ' + L("เปลี่ยนขนาดแล้วย่อ/ขยายเนื้อหาตาม", "Scale the content when the size changes") + '</label>' +
      '<label class="mt-f mb-inl"><span>' + L("พื้นหลัง", "Background") + '</span><select class="num mt-in" id="mb-bgk"><option value="solid">' + L("สีพื้น", "Solid colour") + '</option><option value="none">' + L("โปร่งใส (PNG)", "Transparent (PNG)") + '</option><option value="grad">' + L("ไล่สี", "Gradient") + '</option><option value="grid">' + L("กระดาษกราฟ", "Graph paper") + '</option><option value="dots">' + L("จุดตาราง", "Dot grid") + '</option><option value="lines">' + L("สมุดมีเส้น", "Lined paper") + "</option></select></label>" +
      '<label class="mt-f mb-inl mb-c1"><span>' + L("สี 1", "Colour 1") + '</span><input type="color" id="mb-bg1"></label><label class="mt-f mb-inl mb-c2"><span>' + L("สี 2 / เส้น", "Colour 2 / lines") + '</span><input type="color" id="mb-bg2"></label>' +
      '<label class="mt-f mb-inl mb-dir"><span>' + L("ทิศไล่สี", "Direction") + '</span><select class="num mt-in" id="mb-bgd"><option value="v">' + L("บน → ล่าง", "Top → bottom") + '</option><option value="h">' + L("ซ้าย → ขวา", "Left → right") + '</option><option value="d">' + L("ทแยง", "Diagonal") + "</option></select></label>" +
      '<label class="mt-f mb-inl mb-gs"><span>' + L("ช่องตาราง (px)", "Grid step (px)") + '</span><input class="num mt-in" id="mb-bgs" type="number" min="8" max="400" step="1"></label></div>' +
      '<div class="mb-bar" role="toolbar" aria-label="' + L("เครื่องมือวาด", "Drawing tools") + '">' + TOOLS.map(function (t) { return '<button type="button" class="mb-tool" data-tool="' + t[0] + '" title="' + esc(t[1]) + '" aria-label="' + esc(t[1]) + '" aria-pressed="false">' + icon(t[0]) + "</button>"; }).join("") +
      '<span class="mb-sep"></span><button type="button" class="mb-tool" data-act="undo" title="' + L("เลิกทำ (Ctrl+Z)", "Undo (Ctrl+Z)") + '">↶</button><button type="button" class="mb-tool" data-act="redo" title="' + L("ทำซ้ำ (Ctrl+Y)", "Redo (Ctrl+Y)") + '">↷</button>' +
      '<span class="mb-sep"></span><label class="mb-zoom"><span class="sr-only">' + L("ซูม", "Zoom") + '</span><select class="num mt-in" id="mb-zoom"><option value="fit">' + L("พอดีจอ", "Fit") + '</option><option value="0.25">25%</option><option value="0.5">50%</option><option value="0.75">75%</option><option value="1">100% ' + L("(ขนาดจริง)", "(actual size)") + '</option><option value="1.5">150%</option><option value="2">200%</option></select></label>' +
      '<label class="mb-chk"><input type="checkbox" id="mb-guides" checked> ' + L("เส้นช่วยจัด / พื้นที่ปลอดภัย", "Guides / safe zones") + '</label><label class="mb-chk"><input type="checkbox" id="mb-snap" checked> ' + L("ดูดเข้าแนว", "Snap") + "</label></div>" +
      '<p class="mb-info hint" id="mb-info" aria-live="polite"></p>' +
      '<div class="mb-view" id="mb-view" tabindex="0" aria-label="' + L("พื้นที่ภาพ", "Canvas") + '"><div class="mb-stage" id="mb-stage"><svg class="mb-svg" id="mb-svg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"></svg></div></div>' +
      '<div class="mb-panel" id="mb-panel"></div>' +
      '<div class="mt-acts mb-out"><button type="button" class="btn btn-primary" data-act="png1">' + L("ดาวน์โหลด PNG", "Download PNG") + '</button><button type="button" class="btn btn-ghost" data-act="png2">' + L("PNG 2× (คมชัดพิเศษ)", "PNG 2× (extra sharp)") + '</button><button type="button" class="btn btn-ghost" data-act="jpg">JPG</button><button type="button" class="btn btn-ghost" data-act="svg">' + L("SVG (เวกเตอร์)", "SVG (vector)") + '</button><button type="button" class="btn btn-ghost" data-act="copy">' + L("คัดลอกรูปไปวาง", "Copy image") + "</button></div>" +
      '<div class="mt-acts mb-out"><button type="button" class="btn btn-ghost btn-sm" data-act="save">' + L("บันทึกงาน (.json)", "Save project (.json)") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="open">' + L("เปิดงานที่บันทึกไว้", "Open project") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="demo">' + L("โหลดตัวอย่าง", "Load the example") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="clear">' + L("ล้างกระดาน", "Clear the board") + "</button></div>" +
      '<input type="file" id="mb-file" accept="image/*" hidden><input type="file" id="mb-proj" accept=".json,application/json" hidden>';
    var $ = function (id) { return root.querySelector("#" + id); }, svg = $("mb-svg"), view = $("mb-view"), panel = $("mb-panel"), info = $("mb-info");

    /* ---------- drawing */
    var layerObjs, layerUI;
    function frame() {
      svg.setAttribute("viewBox", "0 0 " + B.w + " " + B.h);
      svg.innerHTML = '<g class="mb-bg">' + bgSvg(B) + '</g><g class="mb-objs"></g><g class="mb-ui"></g>';
      layerObjs = svg.querySelector(".mb-objs"); layerUI = svg.querySelector(".mb-ui");
      B.objs.forEach(function (o) { layerObjs.insertAdjacentHTML("beforeend", '<g data-id="' + o.id + '"></g>'); drawObj(o); });
      svg.parentNode.classList.toggle("mb-transp", B.bg.kind === "none");
      setZoom(); overlay(); syncSizeUI();
    }
    function gOf(o) { return layerObjs.querySelector('g[data-id="' + o.id + '"]'); }
    function drawObj(o) {
      var g = gOf(o); if (!g) return;
      var r = renderObj(o, false);
      g.setAttribute("transform", "translate(" + r2(o.x) + " " + r2(o.y) + ")");
      if (r.op) g.setAttribute("opacity", o.op); else g.removeAttribute("opacity");
      g.innerHTML = r.inner;
    }
    function move(o) { var g = gOf(o); if (g) g.setAttribute("transform", "translate(" + r2(o.x) + " " + r2(o.y) + ")"); }
    function redrawAll() { if (layerObjs) B.objs.forEach(drawObj); overlay(); }
    function restack() { B.objs.forEach(function (o) { var g = gOf(o); if (g) layerObjs.appendChild(g); }); }
    function setZoom() {
      if (zfit) {
        var avail = Math.max(200, view.clientWidth - 24), maxH = Math.max(280, Math.min(window.innerHeight * 0.72, 980));
        zoom = Math.min(avail / B.w, maxH / B.h, 2);
      }
      svg.setAttribute("width", Math.round(B.w * zoom)); svg.setAttribute("height", Math.round(B.h * zoom));
      info.textContent = L("ขนาดจริงของภาพ ", "Actual image size ") + B.w + " × " + B.h + " px · " + L("แสดงที่ ", "shown at ") + Math.round(zoom * 100) + "%" + (zoom < 1 ? L(" (ภาพจริงคมชัดกว่าที่เห็น)", " (the real image is sharper than this preview)") : "");
      overlay();
    }
    function absBB(o) { var b = o._bb || { x: 0, y: 0, w: 0, h: 0 }; return { x: o.x + b.x, y: o.y + b.y, w: b.w, h: b.h }; }
    var snapLines = [];
    function overlay() {
      if (!layerUI) return;
      var u = "", k = 1 / zoom, W = B.w, H = B.h;
      u += '<g pointer-events="none">';
      if (guides) {
        var m = Math.round(Math.min(W, H) * 0.05), gc = 'stroke="#1f8fff" stroke-opacity="0.45" stroke-width="' + r2(k) + '" fill="none" stroke-dasharray="' + r2(6 * k) + " " + r2(5 * k) + '"';
        u += '<rect x="' + m + '" y="' + m + '" width="' + (W - 2 * m) + '" height="' + (H - 2 * m) + '" ' + gc + "/>";
        u += '<path d="M' + W / 2 + " 0V" + H + "M0 " + H / 2 + "H" + W + '" ' + gc + "/>";
        if (B.w * 16 === B.h * 9 || Math.abs(B.w / B.h - 9 / 16) < 0.01) { // app buttons on TikTok / Reels / Shorts (approx.)
          var t = Math.round(H * 0.13), b = Math.round(H * 0.25), r = Math.round(W * 0.14);
          var z = 'fill="#ff3d00" fill-opacity="0.10" stroke="#ff3d00" stroke-opacity="0.5" stroke-width="' + r2(k) + '"';
          u += '<rect width="' + W + '" height="' + t + '" ' + z + '/><rect y="' + (H - b) + '" width="' + W + '" height="' + b + '" ' + z + '/><rect x="' + (W - r) + '" y="' + t + '" width="' + r + '" height="' + (H - t - b) + '" ' + z + "/>";
          u += '<text x="' + r2(W / 2) + '" y="' + r2(H - b / 2) + '" text-anchor="middle" font-size="' + r2(Math.min(W * 0.034, 14 * k)) + '" fill="#d84315" font-family="sans-serif">' + esc(L("ปุ่ม/คำบรรยายของแอปอาจบังส่วนนี้", "App buttons and captions may cover this area")) + "</text>";
        }
        if (Math.abs(B.w / B.h - 1) < 0.01 || Math.abs(B.w / B.h - 0.8) < 0.01) { // Instagram profile grid shows a 3:4 centre crop
          var cw = Math.min(W, H * 0.75), cx = (W - cw) / 2, ch = Math.min(H, W * 4 / 3), cy = (H - ch) / 2;
          u += '<rect x="' + r2(cx) + '" y="' + r2(cy) + '" width="' + r2(cw) + '" height="' + r2(ch) + '" fill="none" stroke="#8e24aa" stroke-opacity="0.55" stroke-width="' + r2(1.5 * k) + '" stroke-dasharray="' + r2(10 * k) + " " + r2(6 * k) + '"/>';
          var gf = Math.min(13 * k, W * 0.029); // smaller on a phone, clear of the picture's own heading
          u += '<text x="' + r2(cx + 8 * k) + '" y="' + r2(cy + Math.min(20 * k, 1.3 * gf)) + '" font-size="' + r2(gf) + '" fill="#8e24aa" font-family="sans-serif">' + esc(L("กรอบที่เห็นในตารางโปรไฟล์ Instagram (3:4)", "Visible in the Instagram profile grid (3:4)")) + "</text>";
        }
      }
      snapLines.forEach(function (s) { u += '<path d="' + (s.v ? "M" + s.p + " 0V" + H : "M0 " + s.p + "H" + W) + '" stroke="#e91e63" stroke-width="' + r2(1.2 * k) + '"/>'; });
      u += "</g>";
      var o = sel && find(sel);
      if (o) {
        var bb = absBB(o), hs = 11 * k, hcol = 'fill="#fff" stroke="#1f5fa8" stroke-width="' + r2(1.6 * k) + '"';
        u += '<rect x="' + r2(bb.x) + '" y="' + r2(bb.y) + '" width="' + r2(bb.w) + '" height="' + r2(bb.h) + '" fill="none" stroke="#1f5fa8" stroke-width="' + r2(1.5 * k) + '" stroke-dasharray="' + r2(5 * k) + " " + r2(4 * k) + '" pointer-events="none"/>';
        if (o.type === "line") {
          var g = lineGeo(o);
          [["p1", o.x + g.x1, o.y + g.y1], ["p2", o.x + g.x2, o.y + g.y2], ["bend", o.x + g.mx, o.y + g.my]].forEach(function (h) {
            u += '<circle data-h="' + h[0] + '" cx="' + r2(h[1]) + '" cy="' + r2(h[2]) + '" r="' + r2(hs * (h[0] === "bend" ? 0.5 : 0.62)) + '" ' + hcol + (h[0] === "bend" ? ' fill-opacity="0.9" style="cursor:move"' : ' style="cursor:crosshair"') + "/>";
          });
        } else {
          [["nw", bb.x, bb.y], ["ne", bb.x + bb.w, bb.y], ["sw", bb.x, bb.y + bb.h], ["se", bb.x + bb.w, bb.y + bb.h]].forEach(function (h) {
            u += '<rect data-h="' + h[0] + '" x="' + r2(h[1] - hs / 2) + '" y="' + r2(h[2] - hs / 2) + '" width="' + r2(hs) + '" height="' + r2(hs) + '" ' + hcol + ' style="cursor:' + (h[0] === "nw" || h[0] === "se" ? "nwse" : "nesw") + '-resize"/>';
          });
          if (o.type === "graph" || o.type === "rect" || o.type === "ellipse" || o.type === "img") {
            [["e", bb.x + bb.w, bb.y + bb.h / 2], ["s", bb.x + bb.w / 2, bb.y + bb.h]].forEach(function (h) {
              u += '<rect data-h="' + h[0] + '" x="' + r2(h[1] - hs * 0.4) + '" y="' + r2(h[2] - hs * 0.4) + '" width="' + r2(hs * 0.8) + '" height="' + r2(hs * 0.8) + '" ' + hcol + ' style="cursor:' + (h[0] === "e" ? "ew" : "ns") + '-resize"/>';
            });
          }
        }
        var tag = Math.round(bb.w) + " × " + Math.round(bb.h) + " px" + (o.type === "eq" || o.type === "text" ? " · " + L("ตัวอักษร ", "font ") + Math.round(o.size) + " px" : "");
        u += '<text x="' + r2(bb.x) + '" y="' + r2(bb.y - 7 * k) + '" font-size="' + r2(12 * k) + '" fill="#1f5fa8" font-family="sans-serif" pointer-events="none">' + esc(tag) + "</text>";
      }
      layerUI.innerHTML = u;
    }

    /* ---------- history + autosave */
    var saveT;
    function commit() {
      var s = state();
      if (s === lastSaved) return;
      undo.push(lastSaved); if (undo.length > 120) undo.shift(); redo = []; lastSaved = s;
      clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(STORE, s); } catch (e) { /* storage full (big images) */ } }, 400);
    }
    var commitT; function commitLater() { clearTimeout(commitT); commitT = setTimeout(commit, 500); }
    function restore(s) { var keep = sel; load(s); lastSaved = s; sel = find(keep) ? keep : null; frame(); buildPanel(); try { localStorage.setItem(STORE, s); } catch (e) { } }
    function doUndo() { clearTimeout(commitT); commit(); if (!undo.length) return; redo.push(lastSaved); restore(undo.pop()); }
    function doRedo() { if (!redo.length) return; undo.push(lastSaved); restore(redo.pop()); }

    /* ---------- objects */
    function editorTex() { var t = document.getElementById("mt-tex"); return t && t.value.trim() ? t.value.trim() : "x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}"; }
    var U = function () { return Math.min(B.w, B.h) / 1080; };
    /* other widgets on the page (assets/mt-aipack.js) hand over a graph: fields as in make("graph") */
    document.addEventListener("mt-board:add-graph", function (e) {
      var d = e.detail || {}, n = make("graph", 0, 0), u = U(), k;
      for (k in d) if (Object.prototype.hasOwnProperty.call(d, k)) n[k] = d[k];
      (n.fns || []).forEach(function (f) { if (f.lw == null) f.lw = Math.max(2, Math.round(4 * u)); if (f.on == null) f.on = true; });
      n = add(n); n.x = (B.w - n._bb.w) / 2 - n._bb.x; n.y = (B.h - n._bb.h) / 2 - n._bb.y; move(n); overlay(); commit();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    function add(o, keepTool) {
      o.id = nextId++; if (o.op == null) o.op = 1;
      B.objs.push(o); layerObjs.insertAdjacentHTML("beforeend", '<g data-id="' + o.id + '"></g>'); drawObj(o);
      sel = o.id; if (!keepTool) setTool("select"); buildPanel(); overlay(); commit();
      return o;
    }
    function make(type, x, y) {
      var u = U();
      if (type === "eq") { var o = { type: "eq", x: x, y: y, tex: editorTex(), size: Math.round(64 * u), color: "#111111", align: "center", gap: 0.45, pad: 0, fill: "none", stroke: "none", sw: 3, rad: 16, fo: 1 }; return o; }
      if (type === "text") return { type: "text", x: x, y: y, text: L("พิมพ์ข้อความอธิบายตรงนี้ ใส่สมการในบรรทัดได้ เช่น $x^2+1$", "Type your note here; inline maths works too, e.g. $x^2+1$"), size: Math.round(40 * u), color: "#111111", font: "sans", bold: false, italic: false, align: "left", lh: 1.35, pad: 0, fill: "none", stroke: "none", sw: 3, rad: 16, fo: 1 };
      if (type === "graph") { var gw = Math.round(Math.min(B.w * 0.8, 900 * u * 1.2)), gh = Math.round(Math.min(B.h * 0.6, gw * 0.62)); return { type: "graph", x: x, y: y, w: gw, h: gh, xmin: "-5", xmax: "5", ymin: "-3", ymax: "3", xstep: "", ystep: "", xpi: false, ypi: false, xl: "x", yl: "y", style: "middle", grid: true, minor: false, fs: Math.round(26 * u), axc: "#222222", alw: Math.max(1.5, r2(2.5 * u)), gc: "#d5dbe3", legend: "tr", eqs: false, bg: "none", rad: 0, pts: "", pc: "#c62828", pco: false, origin: true, fns: [{ f: "sin(x)", c: FNCOL[0], lw: Math.max(2, Math.round(4 * u)), dash: "solid", lab: "", area: "", on: true }] }; }
      return null;
    }

    /* ---------- tools */
    function setTool(t) {
      tool = t;
      root.querySelectorAll(".mb-tool[data-tool]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tool === t)); });
      svg.style.cursor = t === "select" ? "default" : "crosshair";
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * B.w / r.width, y: (e.clientY - r.top) * B.h / r.height }; }
    var drag = null;
    function snapMove(o, nx, ny, alt) {
      snapLines = [];
      if (!snap || alt) return [nx, ny];
      var b = o._bb, w = b.w, h = b.h, th = 8 / zoom, m = Math.round(Math.min(B.w, B.h) * 0.05);
      var xs = [0, m, B.w / 2, B.w - m, B.w], ys = [0, m, B.h / 2, B.h - m, B.h];
      B.objs.forEach(function (p) { if (p.id === o.id || !p._bb) return; var q = absBB(p); xs.push(q.x, q.x + q.w / 2, q.x + q.w); ys.push(q.y, q.y + q.h / 2, q.y + q.h); });
      var bestX = null, bestY = null;
      [0, 0.5, 1].forEach(function (f) {
        var ex = nx + b.x + w * f, ey = ny + b.y + h * f;
        xs.forEach(function (gx) { var d = Math.abs(ex - gx); if (d < th && (!bestX || d < bestX.d)) bestX = { d: d, v: gx - (ex - nx), p: gx }; });
        ys.forEach(function (gy) { var d = Math.abs(ey - gy); if (d < th && (!bestY || d < bestY.d)) bestY = { d: d, v: gy - (ey - ny), p: gy }; });
      });
      if (bestX) { nx = bestX.v; snapLines.push({ v: true, p: bestX.p }); }
      if (bestY) { ny = bestY.v; snapLines.push({ v: false, p: bestY.p }); }
      return [nx, ny];
    }
    svg.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      view.focus({ preventScroll: true });
      var p = pt(e), hEl = e.target.closest("[data-h]"), gEl = e.target.closest("g[data-id]");
      if (tool === "img") { $("mb-file").click(); setTool("select"); return; }
      if (tool === "select") {
        if (hEl && sel) { var o0 = find(sel); drag = { mode: "h", h: hEl.dataset.h, o: o0, p0: p, orig: JSON.parse(JSON.stringify(clean(o0))), bb: absBB(o0) }; }
        else if (gEl) { var o1 = find(+gEl.dataset.id); if (sel !== o1.id) { sel = o1.id; buildPanel(); } drag = { mode: "move", o: o1, p0: p, ox: o1.x, oy: o1.y }; }
        else { if (sel) { sel = null; buildPanel(); } overlay(); return; }
        svg.setPointerCapture(e.pointerId); overlay(); e.preventDefault(); return;
      }
      var u = U(), o;
      if (tool === "eq" || tool === "text" || tool === "graph") {
        o = add(make(tool, p.x, p.y));
        o.x = clamp(p.x - o._bb.w / 2, 0, Math.max(0, B.w - o._bb.w)); o.y = clamp(p.y - o._bb.h / 2, 0, Math.max(0, B.h - o._bb.h)); move(o); overlay(); commit();
        var f = panel.querySelector("[data-focus]"); if (f) { f.focus(); if (f.select) f.select(); }
        return;
      }
      if (tool === "arrow" || tool === "line" || tool === "curve") o = { type: "line", x: p.x, y: p.y, dx: 0, dy: 0, color: "#c94f18", sw: Math.max(2, Math.round(6 * u)), head: tool === "line" ? "none" : "end", dash: "solid", bend: 0 };
      else if (tool === "rect" || tool === "ellipse") o = { type: tool, x: p.x, y: p.y, w: 1, h: 1, stroke: "#c94f18", sw: Math.max(2, Math.round(6 * u)), fill: "none", fo: 1, rad: tool === "rect" ? Math.round(14 * u) : 0, dash: "solid" };
      else if (tool === "hl") o = { type: "rect", x: p.x, y: p.y, w: 1, h: 1, stroke: "none", sw: 0, fill: "#ffe600", fo: 0.45, rad: Math.round(8 * u), blend: true, dash: "solid" };
      else if (tool === "pen") o = { type: "path", x: p.x, y: p.y, pts: [[0, 0]], color: "#e53935", sw: Math.max(2, Math.round(6 * u)), blend: false };
      else if (tool === "marker") o = { type: "path", x: p.x, y: p.y, pts: [[0, 0]], color: "#ffe600", sw: Math.max(10, Math.round(34 * u)), op: 0.5, blend: true };
      if (!o) return;
      o.id = nextId++; if (o.op == null) o.op = 1; B.objs.push(o); layerObjs.insertAdjacentHTML("beforeend", '<g data-id="' + o.id + '"></g>'); drawObj(o); sel = o.id;
      drag = { mode: "create", o: o, p0: p, curve: tool === "curve" };
      svg.setPointerCapture(e.pointerId); e.preventDefault();
    });
    svg.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var p = pt(e), o = drag.o, dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
      if (drag.mode === "move") {
        var s = snapMove(o, drag.ox + dx, drag.oy + dy, e.altKey);
        o.x = s[0]; o.y = s[1]; move(o); overlay(); syncXY(); return;
      }
      if (drag.mode === "create") {
        if (o.type === "line") { o.dx = dx; o.dy = dy; if (e.shiftKey) { var a = Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * Math.PI / 12, l = Math.hypot(dx, dy); o.dx = l * Math.cos(a); o.dy = l * Math.sin(a); } if (drag.curve) o.bend = -Math.hypot(o.dx, o.dy) * 0.18; }
        else if (o.type === "path") { var q = [p.x - o.x, p.y - o.y], last = o.pts[o.pts.length - 1]; if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 2 / zoom) o.pts.push(q); }
        else { var w = Math.abs(dx), h = Math.abs(dy); if (e.shiftKey) w = h = Math.max(w, h); o.w = w; o.h = h; o.x = dx < 0 ? drag.p0.x - w : drag.p0.x; o.y = dy < 0 ? drag.p0.y - h : drag.p0.y; }
        drawObj(o); overlay(); return;
      }
      resizeDrag(drag, p, e); drawObj(o); overlay(); syncXY();
    });
    function endDrag() {
      if (!drag) return;
      var o = drag.o;
      if (drag.mode === "create") {
        var u = U();
        if (o.type === "line" && Math.hypot(o.dx, o.dy) < 6) { o.dx = 220 * u; o.dy = drag.curve ? 0 : -120 * u; if (drag.curve) o.bend = -60 * u; }
        if ((o.type === "rect" || o.type === "ellipse") && (o.w < 6 || o.h < 6)) { o.w = o.fill === "#ffe600" ? 360 * u : 260 * u; o.h = o.fill === "#ffe600" ? 80 * u : 160 * u; }
        drawObj(o); buildPanel();
      }
      drag = null; snapLines = []; overlay(); commit();
    }
    svg.addEventListener("pointerup", endDrag); svg.addEventListener("pointercancel", endDrag);
    svg.addEventListener("dblclick", function (e) {
      var g = e.target.closest("g[data-id]"); if (!g) return;
      sel = +g.dataset.id; buildPanel(); overlay();
      var f = panel.querySelector("[data-focus]"); if (f) { f.focus(); panel.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    });
    function resizeDrag(d, p, e) {
      var o = d.o, b = d.bb, h = d.h, O = d.orig;
      if (o.type === "line") {
        var ax = O.x, ay = O.y, bx2 = O.x + O.dx, by2 = O.y + O.dy;
        if (h === "p1") { o.x = p.x; o.y = p.y; o.dx = bx2 - p.x; o.dy = by2 - p.y; }
        else if (h === "p2") { o.dx = p.x - ax; o.dy = p.y - ay; }
        else { var len = Math.hypot(O.dx, O.dy) || 1, nx = -O.dy / len, ny = O.dx / len; o.bend = (p.x - (ax + O.dx / 2)) * nx + (p.y - (ay + O.dy / 2)) * ny; if (Math.abs(o.bend) < 4 / zoom) o.bend = 0; }
        return;
      }
      var x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
      if (/w/.test(h)) x0 = Math.min(p.x, x1 - 10); if (/e/.test(h)) x1 = Math.max(p.x, x0 + 10);
      if (/n/.test(h)) y0 = Math.min(p.y, y1 - 10); if (/s/.test(h)) y1 = Math.max(p.y, y0 + 10);
      var keep = o.type === "eq" || o.type === "text" || o.type === "path" || (o.type === "img" && !e.shiftKey) || (e.shiftKey && o.type !== "img");
      if (keep && h.length === 2) {
        var k = Math.max((x1 - x0) / b.w, (y1 - y0) / b.h);
        if (/w/.test(h)) x0 = x1 - b.w * k; else x1 = x0 + b.w * k;
        if (/n/.test(h)) y0 = y1 - b.h * k; else y1 = y0 + b.h * k;
      }
      var kx = (x1 - x0) / b.w, ky = (y1 - y0) / b.h;
      if (o.type === "eq" || o.type === "text") {
        if (h.length < 2) return;
        o.size = clamp(Math.round(O.size * kx * 10) / 10, 6, 1200); o.pad = r2((O.pad || 0) * kx);
        var nb = o._bb = RENDER[o.type](o).bb;
        o.x = (/w/.test(h) ? x1 - nb.w : x0) - nb.x; o.y = (/n/.test(h) ? y1 - nb.h : y0) - nb.y;
        syncField("size", o.size);
      } else if (o.type === "path") {
        o.pts = O.pts.map(function (q) { return [q[0] * kx, q[1] * ky]; });
        o.x = x0 + (O.x - b.x) * kx; o.y = y0 + (O.y - b.y) * ky;
      } else {
        o.w = Math.max(10, Math.round(O.w * kx)); o.h = Math.max(10, Math.round(O.h * ky)); o.x = x0; o.y = y0;
        syncField("w", o.w); syncField("h", o.h);
      }
    }

    /* ---------- keyboard, paste, images */
    view.addEventListener("keydown", function (e) {
      var t = e.target; if (t !== view) return;
      var o = sel && find(sel), k = e.key, mod = e.ctrlKey || e.metaKey;
      if (mod && (k === "z" || k === "Z")) { e.preventDefault(); return e.shiftKey ? doRedo() : doUndo(); }
      if (mod && (k === "y" || k === "Y")) { e.preventDefault(); return doRedo(); }
      if (mod && (k === "d" || k === "D")) { e.preventDefault(); return act("dup"); }
      if (o && (k === "Delete" || k === "Backspace")) { e.preventDefault(); return act("del"); }
      if (o && /^Arrow/.test(k)) { e.preventDefault(); var s = e.shiftKey ? 10 : 1; if (k === "ArrowLeft") o.x -= s; if (k === "ArrowRight") o.x += s; if (k === "ArrowUp") o.y -= s; if (k === "ArrowDown") o.y += s; move(o); overlay(); syncXY(); commitLater(); return; }
      if (k === "Escape") { sel = null; setTool("select"); buildPanel(); overlay(); return; }
      if (!mod && !e.altKey) { var map = { v: "select", e: "eq", t: "text", g: "graph", a: "arrow", l: "line", r: "rect", o: "ellipse", h: "hl", m: "marker", p: "pen" }; if (map[k.toLowerCase()]) { setTool(map[k.toLowerCase()]); e.preventDefault(); } }
    });
    function addImage(src) {
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, max = 1600, href = src;
        if (Math.max(w, h) > max || src.length > 2500000) {
          var k = Math.min(1, max / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); href = c.toDataURL(/png|gif|svg/.test(src.slice(0, 30)) ? "image/png" : "image/jpeg", 0.9); w = c.width; h = c.height;
        }
        var f = Math.min(1, B.w * 0.6 / w, B.h * 0.6 / h); w *= f; h *= f;
        add({ type: "img", x: (B.w - w) / 2, y: (B.h - h) / 2, w: Math.round(w), h: Math.round(h), href: href });
      };
      im.src = src;
    }
    function readFile(file, cb) { var fr = new FileReader(); fr.onload = function () { cb(fr.result); }; fr.readAsDataURL(file); }
    $("mb-file").addEventListener("change", function () { var f = this.files && this.files[0]; if (f) readFile(f, addImage); this.value = ""; });
    view.addEventListener("paste", function (e) {
      var items = (e.clipboardData && e.clipboardData.items) || [];
      for (var i = 0; i < items.length; i++) if (/^image\//.test(items[i].type)) { e.preventDefault(); readFile(items[i].getAsFile(), addImage); return; }
      var t = e.clipboardData && e.clipboardData.getData("text/plain");
      if (t && t.trim()) {
        e.preventDefault(); t = t.trim();
        var isTex = /\\[a-zA-Z]|[\^_]\{/.test(t) && !/\s{2,}\w+\s\w+\s\w+/.test(t.replace(/\$[^$]*\$/g, "")), m = /^\$\$?([\s\S]*?)\$?\$$/.exec(t);
        var o = make(isTex || m ? "eq" : "text", 0, 0); if (o.type === "eq") o.tex = m ? m[1] : t; else o.text = t;
        o = add(o); o.x = (B.w - o._bb.w) / 2; o.y = (B.h - o._bb.h) / 2; move(o); overlay(); commit();
      }
    });
    view.addEventListener("dragover", function (e) { e.preventDefault(); });
    view.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); readFile(f, addImage); } });

    /* ---------- property panel */
    function colorField(k, label, val, allowNone) {
      var v = val && val !== "none" ? val : "#ffffff";
      return '<div class="mt-f mb-colf"><span>' + label + '</span><div class="mb-colrow"><input type="color" data-k="' + k + '" value="' + esc(v) + '"' + (allowNone && (!val || val === "none") ? ' data-none="1"' : "") + ">" +
        (allowNone ? '<button type="button" class="mb-sw mb-none' + (!val || val === "none" ? " on" : "") + '" data-setk="' + k + '" data-v="none" title="' + L("ไม่มี", "None") + '">∅</button>' : "") +
        SWATCH.map(function (c) { return '<button type="button" class="mb-sw' + (String(val).toLowerCase() === c ? " on" : "") + '" data-setk="' + k + '" data-v="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; }).join("") + "</div></div>";
    }
    function numF(k, label, val, min, max, step, unit) { return '<label class="mt-f"><span>' + label + '</span><input class="num mt-in" type="number" data-k="' + k + '" value="' + esc(r2(+val || 0)) + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '">' + (unit ? "<em>" + unit + "</em>" : "") + "</label>"; }
    function rangeF(k, label, val, min, max, step) { return '<label class="mt-f"><span>' + label + ' <b class="mb-rv" data-rv="' + k + '">' + r2(+val) + '</b></span><input type="range" data-k="' + k + '" value="' + esc(val) + '" min="' + min + '" max="' + max + '" step="' + step + '"></label>'; }
    function selF(k, label, val, opts) { return '<label class="mt-f"><span>' + label + '</span><select class="num mt-in" data-k="' + k + '">' + opts.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(val) ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</select></label>"; }
    function txtF(k, label, val, wide, ph) { return '<label class="mt-f' + (wide ? " mt-wide" : "") + '"><span>' + label + '</span><input class="num mt-in" data-k="' + k + '" value="' + esc(val) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + ' autocomplete="off" autocapitalize="off" spellcheck="false"></label>'; }
    function chkF(k, label, val) { return '<label class="mb-chk"><input type="checkbox" data-k="' + k + '"' + (val ? " checked" : "") + "> " + label + "</label>"; }
    var ALIGN = [["left", L("ชิดซ้าย", "Left")], ["center", L("กึ่งกลาง", "Centre")], ["right", L("ชิดขวา", "Right")]];
    var DASH = [["solid", L("เส้นทึบ", "Solid")], ["dash", L("เส้นประ", "Dashed")], ["dot", L("จุดไข่ปลา", "Dotted")]];
    var SIZES = [24, 32, 40, 48, 64, 80, 96, 128, 160];
    function sizeChips(cur) { return '<div class="mb-chips"><span class="mono">px</span>' + SIZES.map(function (s) { return '<button type="button" class="mt-chip' + (Math.round(cur) === s ? " on" : "") + '" data-size="' + s + '">' + s + "</button>"; }).join("") + "</div>"; }
    function boxFields(o) {
      return '<details class="mb-more"><summary>' + L("กรอบ / พื้นหลังของกล่อง", "Box / card behind it") + '</summary><div class="mt-row">' + colorField("fill", L("สีพื้นกล่อง", "Box fill"), o.fill, true) + colorField("stroke", L("สีขอบกล่อง", "Box border"), o.stroke, true) +
        numF("sw", L("ความหนาขอบ", "Border width"), o.sw, 0, 60, 1, "px") + numF("pad", L("ระยะห่างขอบใน", "Padding"), o.pad, 0, 400, 1, "px") + numF("rad", L("มุมโค้ง", "Corner radius"), o.rad, 0, 400, 1, "px") + rangeF("fo", L("ความทึบพื้นกล่อง", "Box fill opacity"), o.fo == null ? 1 : o.fo, 0.05, 1, 0.05) + "</div></details>";
    }
    function common(o) {
      return '<div class="mt-row mb-pos">' + numF("x", "X", o.x, -10000, 10000, 1, "px") + numF("y", "Y", o.y, -10000, 10000, 1, "px") + rangeF("op", L("ความทึบ", "Opacity"), o.op == null ? 1 : o.op, 0.05, 1, 0.05) + "</div>" +
        '<div class="mb-acts">' + [["cx", L("กึ่งกลางแนวนอน", "Centre horizontally")], ["cy", L("กึ่งกลางแนวตั้ง", "Centre vertically")], ["front", L("นำมาไว้หน้าสุด", "Bring to front")], ["fwd", L("ขึ้นหนึ่งชั้น", "Forward")], ["bwd", L("ลงหนึ่งชั้น", "Backward")], ["back", L("ส่งไปหลังสุด", "Send to back")], ["dup", L("ทำสำเนา (Ctrl+D)", "Duplicate (Ctrl+D)")], ["del", L("ลบ (Delete)", "Delete")]]
          .map(function (a) { return '<button type="button" class="btn btn-ghost btn-sm' + (a[0] === "del" ? " mb-del" : "") + '" data-act="' + a[0] + '">' + a[1] + "</button>"; }).join("") + "</div>";
    }
    function fnRow(f, i) {
      return '<div class="mb-fn" data-fi="' + i + '"><div class="mt-row">' +
        '<label class="mt-f mt-wide"><span>' + L("ฟังก์ชัน y = f(x) เช่น x^2 - 2x, sin(2x), e^(-x)*cos(3x), sqrt(x), abs(x), ln(x)", "Function y = f(x), e.g. x^2 - 2x, sin(2x), e^(-x)*cos(3x), sqrt(x), abs(x), ln(x)") + '</span><input class="num mt-in" data-fk="f" value="' + esc(f.f) + '"' + (i === 0 ? " data-focus" : "") + ' autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
        colorField("c", L("สีเส้นกราฟ", "Curve colour"), f.c).replace(/data-k=/g, "data-fk=").replace(/data-setk=/g, "data-setfk=") +
        '<label class="mt-f"><span>' + L("ความหนา", "Width") + '</span><input class="num mt-in" type="number" data-fk="lw" value="' + (+f.lw || 3) + '" min="0.5" max="40" step="0.5"><em>px</em></label>' +
        '<label class="mt-f"><span>' + L("ลายเส้น", "Style") + '</span><select class="num mt-in" data-fk="dash">' + DASH.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (f.dash || "solid") ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>" +
        '<label class="mt-f"><span>' + L("ชื่อในคำอธิบาย (LaTeX)", "Legend label (LaTeX)") + '</span><input class="num mt-in" data-fk="lab" value="' + esc(f.lab || "") + '" placeholder="' + esc(autoLabel(f.f)) + '" autocomplete="off" spellcheck="false"></label>' +
        '<label class="mt-f"><span>' + L("แรเงาพื้นที่ใต้กราฟ จาก a ถึง b", "Shade the area from a to b") + '</span><input class="num mt-in" data-fk="area" value="' + esc(f.area || "") + '" placeholder="0, pi" autocomplete="off" spellcheck="false"></label>' +
        '</div><p class="mt-err mb-fnerr" data-ferr="' + i + '" hidden></p><div class="mb-acts"><label class="mb-chk"><input type="checkbox" data-fk="on"' + (f.on !== false ? " checked" : "") + "> " + L("แสดง", "Show") + '</label><button type="button" class="btn btn-ghost btn-sm mb-del" data-act="fdel" data-fi="' + i + '">' + L("ลบฟังก์ชันนี้", "Remove") + "</button></div></div>";
    }
    function buildPanel() {
      var o = sel && find(sel), h = "";
      if (!o) {
        panel.innerHTML = '<div class="mb-empty"><p><b>' + L("วิธีเริ่ม", "Getting started") + "</b> " + L("เลือกเครื่องมือในแถบด้านบน แล้วคลิกบนภาพเพื่อวางสมการ ข้อความ หรือกราฟ ลากเพื่อวาดลูกศร กรอบ หรือไฮไลต์ คลิกวัตถุเพื่อแก้ไข ลากมุมเพื่อย่อ/ขยาย ดับเบิลคลิกเพื่อแก้ข้อความ วางรูปหรือข้อความด้วย Ctrl+V ได้",
          "Pick a tool above, then click the canvas to place an equation, text or graph; drag to draw arrows, boxes and highlights. Click an object to edit it, drag a corner to resize, double-click to edit its text. Ctrl+V pastes an image or text.") + "</p>" +
          '<div class="mb-acts"><button type="button" class="btn btn-primary btn-sm" data-act="fromEditor">' + L("นำสมการจากช่อง LaTeX ด้านบนมาวาง", "Place the equation from the LaTeX box above") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="addText">' + L("เพิ่มข้อความ", "Add text") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="addGraph">' + L("เพิ่มกราฟ", "Add a graph") + "</button></div></div>";
        return;
      }
      var name = { eq: L("สมการ LaTeX", "LaTeX equation"), text: L("ข้อความ", "Text"), graph: L("กราฟฟังก์ชัน", "Function graph"), line: o.head === "none" ? L("เส้น", "Line") : L("ลูกศร", "Arrow"), rect: o.blend ? L("กล่องไฮไลต์", "Highlight box") : L("กรอบสี่เหลี่ยม", "Rectangle"), ellipse: L("วงรี", "Ellipse"), path: o.blend ? L("ปากกาเน้นข้อความ", "Highlighter") : L("เส้นวาดอิสระ", "Freehand"), img: L("รูปภาพ", "Image") }[o.type];
      h += '<h3 class="mb-ph">' + name + "</h3>";
      if (o.type === "eq") {
        h += '<label class="mt-f mt-wide"><span>' + L("LaTeX — กด Enter ขึ้นบรรทัดใหม่ได้หลายบรรทัด ใช้ \\color{red}{…} ระบายสีบางส่วน", "LaTeX — press Enter for more lines; \\color{red}{…} colours a part") + '</span><textarea class="num mt-in mt-ta" rows="4" data-k="tex" data-focus spellcheck="false" autocapitalize="off">' + esc(o.tex) + "</textarea></label>" +
          '<div class="mb-acts"><button type="button" class="btn btn-ghost btn-sm" data-act="fromEditorInto">' + L("ใช้สมการจากช่อง LaTeX ด้านบน", "Use the equation from the LaTeX box above") + "</button></div>" +
          '<div class="mt-row">' + numF("size", L("ขนาดตัวอักษร", "Font size"), o.size, 6, 1200, 1, "px") + colorField("color", L("สีสมการ", "Colour"), o.color) + selF("align", L("จัดบรรทัด", "Align lines"), o.align, ALIGN) + numF("gap", L("ระยะห่างบรรทัด (เท่าของตัวอักษร)", "Line gap (× font size)"), o.gap, 0, 5, 0.05) + "</div>" + sizeChips(o.size) + boxFields(o);
      } else if (o.type === "text") {
        h += '<label class="mt-f mt-wide"><span>' + L("ข้อความ — พิมพ์ได้หลายบรรทัด ใส่สมการในบรรทัดด้วย $…$ เช่น พื้นที่ $A = \\pi r^2$", "Text — several lines; inline maths in $…$, e.g. area $A = \\pi r^2$") + '</span><textarea class="num mt-in mt-ta" rows="3" data-k="text" data-focus>' + esc(o.text) + "</textarea></label>" +
          '<div class="mt-row">' + numF("size", L("ขนาดตัวอักษร", "Font size"), o.size, 6, 1200, 1, "px") + colorField("color", L("สีตัวอักษร", "Colour"), o.color) + selF("font", L("ฟอนต์", "Font"), o.font, [["sans", "IBM Plex Sans Thai"], ["serif", "Trirong"]]) + selF("align", L("จัดบรรทัด", "Align"), o.align, ALIGN) + numF("lh", L("ระยะบรรทัด", "Line height"), o.lh, 0.8, 4, 0.05) + "</div>" +
          '<div class="mb-acts">' + chkF("bold", L("ตัวหนา", "Bold"), o.bold) + chkF("italic", L("ตัวเอียง", "Italic"), o.italic) + "</div>" + sizeChips(o.size) + boxFields(o);
      } else if (o.type === "graph") {
        h += '<div class="mb-fns">' + (o.fns || []).map(fnRow).join("") + '</div><div class="mb-acts"><button type="button" class="btn btn-ghost btn-sm" data-act="fadd">+ ' + L("เพิ่มฟังก์ชัน", "Add a function") + "</button></div>" +
          '<h4 class="mb-sub">' + L("ช่วงแกนและสเกล (พิมพ์ pi ได้ เช่น -2pi)", "Axis ranges and scale (pi works, e.g. -2pi)") + "</h4>" +
          '<div class="mt-row">' + txtF("xmin", "x min", o.xmin) + txtF("xmax", "x max", o.xmax) + txtF("ymin", "y min", o.ymin) + txtF("ymax", "y max", o.ymax) +
          txtF("xstep", L("ระยะขีดแกน x (ว่าง = อัตโนมัติ)", "x tick step (blank = auto)"), o.xstep, false, L("อัตโนมัติ", "auto")) + txtF("ystep", L("ระยะขีดแกน y (ว่าง = อัตโนมัติ)", "y tick step (blank = auto)"), o.ystep, false, L("อัตโนมัติ", "auto")) + "</div>" +
          '<div class="mb-acts">' + chkF("xpi", L("ตัวเลขแกน x เป็นพหุคูณของ π", "x ticks in multiples of π"), o.xpi) + chkF("ypi", L("แกน y เป็นพหุคูณของ π", "y ticks in multiples of π"), o.ypi) + chkF("eqs", L("สเกล x : y เท่ากัน", "Equal x : y scale"), o.eqs) + chkF("grid", L("เส้นตาราง", "Grid"), o.grid) + chkF("minor", L("ตารางย่อย", "Minor grid"), o.minor) + chkF("origin", L("แสดง 0 ที่จุดกำเนิด", "Show 0 at the origin"), o.origin !== false) + "</div>" +
          '<div class="mb-acts mb-gnav"><span class="mono">' + L("ซูม/เลื่อนกราฟ", "Zoom / pan") + '</span><button type="button" class="btn btn-ghost btn-sm" data-act="gzin">＋ ' + L("ซูมเข้า", "Zoom in") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="gzout">－ ' + L("ซูมออก", "Zoom out") + '</button><button type="button" class="btn btn-ghost btn-sm" data-act="gl">←</button><button type="button" class="btn btn-ghost btn-sm" data-act="gr">→</button><button type="button" class="btn btn-ghost btn-sm" data-act="gu">↑</button><button type="button" class="btn btn-ghost btn-sm" data-act="gd">↓</button><button type="button" class="btn btn-ghost btn-sm" data-act="gfit">' + L("ปรับแกน y ให้พอดีกราฟ", "Fit y to the curves") + "</button></div>" +
          '<h4 class="mb-sub">' + L("ชื่อแกน สี และขนาด", "Axis labels, colours and size") + "</h4>" +
          '<div class="mt-row">' + txtF("xl", L("ชื่อแกน x (LaTeX)", "x-axis label (LaTeX)"), o.xl, false, "t\\ (\\mathrm{s})") + txtF("yl", L("ชื่อแกน y (LaTeX)", "y-axis label (LaTeX)"), o.yl, false, "v(t)\\ (\\mathrm{V})") +
          selF("style", L("รูปแบบแกน", "Axis style"), o.style, [["middle", L("แกนตัดกันที่จุดกำเนิด (แบบตำรา)", "Axes through the origin (textbook)")], ["box", L("กรอบรอบกราฟ (แบบ pgfplots)", "Boxed (pgfplots style)")]]) +
          selF("legend", L("คำอธิบายเส้นกราฟ", "Legend"), o.legend, [["tr", L("มุมขวาบน", "Top right")], ["tl", L("มุมซ้ายบน", "Top left")], ["br", L("มุมขวาล่าง", "Bottom right")], ["bl", L("มุมซ้ายล่าง", "Bottom left")], ["none", L("ไม่แสดง", "Off")]]) +
          numF("fs", L("ขนาดตัวเลขบนแกน", "Tick label size"), o.fs, 8, 200, 1, "px") + numF("alw", L("ความหนาแกน", "Axis width"), o.alw, 0.5, 20, 0.5, "px") + colorField("axc", L("สีแกนและตัวเลข", "Axis & label colour"), o.axc) + colorField("gc", L("สีเส้นตาราง", "Grid colour"), o.gc) + colorField("bg", L("พื้นหลังกราฟ", "Graph background"), o.bg, true) +
          numF("w", L("กว้าง", "Width"), o.w, 60, 8000, 1, "px") + numF("h", L("สูง", "Height"), o.h, 60, 8000, 1, "px") + "</div>" +
          '<h4 class="mb-sub">' + L("จุดบนกราฟ", "Points") + "</h4>" +
          '<div class="mt-row">' + txtF("pts", L("เช่น A(1, 2); B(pi, 0); (0, 1)", "e.g. A(1, 2); B(pi, 0); (0, 1)"), o.pts, true, "A(1, 1); B(2, 4)") + colorField("pc", L("สีจุด", "Point colour"), o.pc) + "</div><div class=\"mb-acts\">" + chkF("pco", L("แสดงพิกัดข้างชื่อจุด", "Show coordinates"), o.pco) + "</div>";
      } else if (o.type === "line") {
        h += '<div class="mt-row">' + colorField("color", L("สี", "Colour"), o.color) + numF("sw", L("ความหนา", "Width"), o.sw, 0.5, 80, 0.5, "px") +
          selF("head", L("หัวลูกศร", "Arrowheads"), o.head, [["end", L("ปลายทาง →", "End →")], ["start", L("ต้นทาง ←", "Start ←")], ["both", L("สองทาง ↔", "Both ↔")], ["none", L("ไม่มี (เส้นตรง)", "None (line)")]]) +
          selF("dash", L("ลายเส้น", "Style"), o.dash, DASH) + numF("bend", L("ความโค้ง (0 = ตรง)", "Bend (0 = straight)"), o.bend, -3000, 3000, 1, "px") + "</div>" + '<p class="hint">' + L("ลากจุดกลมที่ปลายเพื่อย้ายปลายลูกศร ลากจุดกลางเพื่อดัดให้โค้ง กด Shift ขณะวาดเพื่อล็อกมุมทีละ 15°", "Drag the end dots to move the ends, the middle dot to bend it. Hold Shift while drawing to snap the angle to 15° steps.") + "</p>";
      } else if (o.type === "rect" || o.type === "ellipse") {
        h += '<div class="mt-row">' + colorField("fill", L("สีพื้น", "Fill"), o.fill, true) + rangeF("fo", L("ความทึบพื้น", "Fill opacity"), o.fo == null ? 1 : o.fo, 0.05, 1, 0.05) + colorField("stroke", L("สีขอบ", "Border"), o.stroke, true) + numF("sw", L("ความหนาขอบ", "Border width"), o.sw, 0, 80, 0.5, "px") +
          selF("dash", L("ลายเส้นขอบ", "Border style"), o.dash || "solid", DASH) + (o.type === "rect" ? numF("rad", L("มุมโค้ง", "Corner radius"), o.rad, 0, 2000, 1, "px") : "") + numF("w", L("กว้าง", "Width"), o.w, 1, 10000, 1, "px") + numF("h", L("สูง", "Height"), o.h, 1, 10000, 1, "px") + "</div><div class=\"mb-acts\">" + chkF("blend", L("ผสมแบบปากกาเน้นข้อความ (ตัวอักษรใต้กล่องไม่จาง)", "Highlighter blend (text underneath stays crisp)"), o.blend) + "</div>";
      } else if (o.type === "path") {
        h += '<div class="mt-row">' + colorField("color", L("สี", "Colour"), o.color) + numF("sw", L("ความหนา", "Width"), o.sw, 0.5, 200, 0.5, "px") + "</div><div class=\"mb-acts\">" + chkF("blend", L("ผสมแบบปากกาเน้นข้อความ", "Highlighter blend"), o.blend) + "</div>";
      } else if (o.type === "img") {
        h += '<div class="mt-row">' + numF("w", L("กว้าง", "Width"), o.w, 1, 10000, 1, "px") + numF("h", L("สูง", "Height"), o.h, 1, 10000, 1, "px") + '</div><p class="hint">' + L("ลากมุมเพื่อย่อ/ขยายโดยคงสัดส่วน กด Shift ค้างเพื่อยืดอิสระ", "Drag a corner to resize in proportion; hold Shift to stretch freely.") + "</p>";
      }
      panel.innerHTML = h + common(o);
      showFnErrors();
    }
    function showFnErrors() {
      var o = sel && find(sel); if (!o || o.type !== "graph") return;
      panel.querySelectorAll("[data-ferr]").forEach(function (p) { var m = o._err && o._err[+p.dataset.ferr]; p.hidden = !m; p.textContent = m || ""; });
    }
    function syncField(k, v) { var el = panel.querySelector('[data-k="' + k + '"]'); if (el && document.activeElement !== el) el.value = r2(v); }
    function syncXY() { var o = sel && find(sel); if (o) { syncField("x", o.x); syncField("y", o.y); } }
    function setProp(o, k, v) {
      o[k] = v;
      if (o.type === "graph" && (k === "w" || k === "h")) o[k] = Math.max(60, +v || 60);
      drawObj(o); overlay(); showFnErrors(); commitLater();
    }
    function readInput(el) { if (el.type === "checkbox") return el.checked; if (el.type === "number" || el.type === "range") { var v = parseFloat(el.value); return isFinite(v) ? v : 0; } return el.value; }
    panel.addEventListener("input", function (e) {
      var el = e.target, o = sel && find(sel); if (!o) return;
      if (el.dataset.k) {
        var v = readInput(el);
        if (el.type === "number" && el.value === "") return;
        if (el.type === "color") el.removeAttribute("data-none");
        setProp(o, el.dataset.k, v);
        var rv = panel.querySelector('[data-rv="' + el.dataset.k + '"]'); if (rv) rv.textContent = r2(v);
        if (el.dataset.k === "x" || el.dataset.k === "y") move(o);
        markSw(el.dataset.k, v, false);
      } else if (el.dataset.fk) {
        var i = +el.closest("[data-fi]").dataset.fi; o.fns[i][el.dataset.fk] = readInput(el);
        if (el.dataset.fk === "f") { var lab = el.closest(".mb-fn").querySelector('[data-fk="lab"]'); if (lab) lab.placeholder = autoLabel(el.value); }
        drawObj(o); overlay(); showFnErrors(); commitLater();
      }
    });
    panel.addEventListener("change", function (e) { if (e.target.dataset.k || e.target.dataset.fk) commit(); });
    function markSw(k, v, fn, scope) { (scope || panel).querySelectorAll('[data-set' + (fn ? "fk" : "k") + '="' + k + '"]').forEach(function (b) { b.classList.toggle("on", String(b.dataset.v).toLowerCase() === String(v).toLowerCase()); }); }
    panel.addEventListener("click", function (e) {
      var o = sel && find(sel), b = e.target.closest("button"); if (!b) return;
      if (b.dataset.act) return act(b.dataset.act, b);
      if (!o) return;
      if (b.dataset.setk) { var k = b.dataset.setk, v = b.dataset.v, inp = panel.querySelector('input[data-k="' + k + '"]'); if (inp && v !== "none") inp.value = v; setProp(o, k, v); markSw(k, v, false); commit(); return; }
      if (b.dataset.setfk) { var row = b.closest("[data-fi]"), i = +row.dataset.fi, inp2 = row.querySelector('input[data-fk="' + b.dataset.setfk + '"]'); o.fns[i][b.dataset.setfk] = b.dataset.v; if (inp2) inp2.value = b.dataset.v; markSw(b.dataset.setfk, b.dataset.v, true, row); drawObj(o); commit(); return; }
      if (b.dataset.size) { var s = +b.dataset.size, c = { x: o.x + o._bb.x + o._bb.w / 2, y: o.y + o._bb.y + o._bb.h / 2 }; o.size = s; drawObj(o); o.x = c.x - o._bb.x - o._bb.w / 2; o.y = c.y - o._bb.y - o._bb.h / 2; move(o); overlay(); syncField("size", s); syncXY(); panel.querySelectorAll("[data-size]").forEach(function (x) { x.classList.toggle("on", +x.dataset.size === s); }); commit(); }
    });

    /* ---------- actions */
    function zoomGraph(o, kx, ky, cx, cy) {
      var a = ev(o.xmin, -5), b = ev(o.xmax, 5), c = ev(o.ymin, -3), d = ev(o.ymax, 3), mx = (a + b) / 2, my = (c + d) / 2;
      if (kx) { o.xmin = fmtR(mx - (b - a) * kx / 2); o.xmax = fmtR(mx + (b - a) * kx / 2); }
      if (ky) { o.ymin = fmtR(my - (d - c) * ky / 2); o.ymax = fmtR(my + (d - c) * ky / 2); }
      if (cx) { o.xmin = fmtR(a + (b - a) * cx); o.xmax = fmtR(b + (b - a) * cx); }
      if (cy) { o.ymin = fmtR(c + (d - c) * cy); o.ymax = fmtR(d + (d - c) * cy); }
    }
    function fmtR(v) {
      var r = v / Math.PI;
      if (Math.abs(v) > 1e-9 && Math.abs(r * 12 - Math.round(r * 12)) < 1e-9) { var t = piTex(v).replace(/\\frac\{(-?\d*)\\pi\}\{(\d+)\}/, "$1pi/$2").replace(/\\pi/g, "pi"); return t; }
      return String(+v.toPrecision(6));
    }
    function fitY(o) {
      var a = ev(o.xmin, -5), b = ev(o.xmax, 5), ys = [];
      (o.fns || []).forEach(function (fn) { if (fn.on === false) return; try { var f = compileFn(fn.f); for (var i = 0; i <= 400; i++) { var y = f(a + (b - a) * i / 400); if (isFinite(y)) ys.push(y); } } catch (e) { } });
      if (!ys.length) return;
      ys.sort(function (p, q) { return p - q; });
      var lo = ys[Math.floor(ys.length * 0.02)], hi = ys[Math.ceil(ys.length * 0.98) - 1];
      if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
      var m = (hi - lo) * 0.12; lo -= m; hi += m;
      if (lo > 0 && lo < (hi - lo) * 0.5) lo = -(hi - lo) * 0.06;
      if (hi < 0 && -hi < (hi - lo) * 0.5) hi = (hi - lo) * 0.06;
      o.ymin = String(+lo.toPrecision(3)); o.ymax = String(+hi.toPrecision(3));
    }
    function act(a, btn) {
      var o = sel && find(sel), i;
      if (a === "undo") return doUndo();
      if (a === "redo") return doRedo();
      if (a === "fromEditor" || a === "addText" || a === "addGraph") {
        var n = add(make(a === "fromEditor" ? "eq" : a === "addText" ? "text" : "graph", 0, 0));
        n.x = (B.w - n._bb.w) / 2 - n._bb.x; n.y = (B.h - n._bb.h) / 2 - n._bb.y; move(n); overlay(); commit(); return;
      }
      if (a === "applycustom") { var cw = Math.round(+$("mb-cw").value), ch = Math.round(+$("mb-ch").value); if (cw >= 50 && ch >= 50 && cw <= 8000 && ch <= 8000) resize("custom", cw, ch); return; }
      if (a === "png1" || a === "png2" || a === "jpg") return exportImg(a === "png2" ? 2 : 1, a === "jpg" ? "image/jpeg" : "image/png", btn);
      if (a === "svg") return exportSvg().then(function (s) { save(new Blob([s], { type: "image/svg+xml;charset=utf-8" }), fname("svg")); });
      if (a === "copy") return copyImg(btn);
      if (a === "save") return save(new Blob([state()], { type: "application/json" }), fname("json").replace(/^mods-board/, "board-project"));
      if (a === "open") return $("mb-proj").click();
      if (a === "clear") { if (!B.objs.length || window.confirm(L("ล้างทุกอย่างบนกระดาน? (กดเลิกทำได้)", "Clear everything on the board? (Undo can bring it back)"))) { B.objs = []; sel = null; frame(); buildPanel(); commit(); } return; }
      if (a === "demo") { demo(); frame(); buildPanel(); commit(); return; }
      if (!o) return;
      if (a === "del") { B.objs = B.objs.filter(function (x) { return x !== o; }); var g = gOf(o); if (g) g.remove(); sel = null; buildPanel(); overlay(); commit(); view.focus({ preventScroll: true }); return; }
      if (a === "dup") { var c = JSON.parse(JSON.stringify(clean(o))); c.x += 24; c.y += 24; add(c); return; }
      if (a === "front" || a === "back" || a === "fwd" || a === "bwd") {
        i = B.objs.indexOf(o); B.objs.splice(i, 1);
        var j = a === "front" ? B.objs.length : a === "back" ? 0 : a === "fwd" ? Math.min(B.objs.length, i + 1) : Math.max(0, i - 1);
        B.objs.splice(j, 0, o); restack(); overlay(); commit(); return;
      }
      if (a === "cx") { o.x = (B.w - o._bb.w) / 2 - o._bb.x; move(o); overlay(); syncXY(); commit(); return; }
      if (a === "cy") { o.y = (B.h - o._bb.h) / 2 - o._bb.y; move(o); overlay(); syncXY(); commit(); return; }
      if (a === "fromEditorInto") { o.tex = editorTex(); var ta = panel.querySelector('[data-k="tex"]'); if (ta) ta.value = o.tex; drawObj(o); overlay(); commit(); return; }
      if (o.type === "graph") {
        if (a === "fadd") { o.fns.push({ f: ["x^2/4", "cos(x)", "e^(-x/2)", "x", "2*sin(x/2)", "abs(x)"][o.fns.length % 6], c: FNCOL[o.fns.length % FNCOL.length], lw: o.fns[0] ? o.fns[0].lw : 4, dash: "solid", lab: "", area: "", on: true }); }
        else if (a === "fdel") { o.fns.splice(+btn.dataset.fi, 1); }
        else if (a === "gzin") zoomGraph(o, 0.8, 0.8);
        else if (a === "gzout") zoomGraph(o, 1.25, 1.25);
        else if (a === "gl") zoomGraph(o, 0, 0, -0.2, 0);
        else if (a === "gr") zoomGraph(o, 0, 0, 0.2, 0);
        else if (a === "gu") zoomGraph(o, 0, 0, 0, 0.2);
        else if (a === "gd") zoomGraph(o, 0, 0, 0, -0.2);
        else if (a === "gfit") fitY(o);
        else return;
        drawObj(o); overlay();
        if (a === "fadd" || a === "fdel") buildPanel(); else ["xmin", "xmax", "ymin", "ymax"].forEach(function (k) { var el = panel.querySelector('[data-k="' + k + '"]'); if (el) el.value = o[k]; });
        commit();
      }
    }
    var gWheel = null;
    svg.addEventListener("wheel", function (e) { // Ctrl/⌘ + wheel over the selected graph zooms its axes
      var o = sel && find(sel); if (!o || o.type !== "graph" || !(e.ctrlKey || e.metaKey)) return;
      var g = e.target.closest("g[data-id]"); if (!g || +g.dataset.id !== o.id) return;
      e.preventDefault(); zoomGraph(o, e.deltaY > 0 ? 1.1 : 1 / 1.1, e.deltaY > 0 ? 1.1 : 1 / 1.1); drawObj(o); overlay();
      ["xmin", "xmax", "ymin", "ymax"].forEach(function (k) { syncText(k, o[k]); }); clearTimeout(gWheel); gWheel = setTimeout(commit, 400);
    }, { passive: false });
    function syncText(k, v) { var el = panel.querySelector('[data-k="' + k + '"]'); if (el) el.value = v; }

    /* ---------- size presets */
    function resize(id, w, h) {
      var ow = B.w, oh = B.h, k = Math.min(w / ow, h / oh), fit = $("mb-fitc").checked;
      if (fit && (w !== ow || h !== oh)) {
        B.objs.forEach(function (o) {
          var bb = o._bb || { x: 0, y: 0, w: 0, h: 0 }, cx = o.x + bb.x + bb.w / 2, cy = o.y + bb.y + bb.h / 2, ncx = w / 2 + (cx - ow / 2) * k, ncy = h / 2 + (cy - oh / 2) * k;
          if (o.type === "eq" || o.type === "text") { o.size = r2(o.size * k); o.pad = r2((o.pad || 0) * k); if (o.sw) o.sw = r2(o.sw * k); }
          else if (o.type === "graph") { o.w = Math.round(o.w * k); o.h = Math.round(o.h * k); o.fs = r2(o.fs * k); o.alw = r2(o.alw * k); o.fns.forEach(function (f) { f.lw = r2(f.lw * k); }); }
          else if (o.type === "line") { o.dx *= k; o.dy *= k; o.bend = (o.bend || 0) * k; o.sw = r2(o.sw * k); }
          else if (o.type === "path") { o.pts = o.pts.map(function (q) { return [q[0] * k, q[1] * k]; }); o.sw = r2(o.sw * k); }
          else { o.w = r2(o.w * k); o.h = r2(o.h * k); if (o.sw) o.sw = r2(o.sw * k); if (o.rad) o.rad = r2(o.rad * k); }
          var r = RENDER[o.type](o); o._bb = r.bb;
          o.x = ncx - r.bb.x - r.bb.w / 2; o.y = ncy - r.bb.y - r.bb.h / 2;
        });
      }
      B.preset = id; B.w = w; B.h = h; frame(); buildPanel(); commit();
    }
    function syncSizeUI() {
      root.querySelectorAll(".mb-size").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.preset === B.preset)); });
      root.querySelector(".mb-custom").hidden = B.preset !== "custom"; $("mb-cw").value = B.w; $("mb-ch").value = B.h;
      var g = B.bg; $("mb-bgk").value = g.kind; $("mb-bg1").value = g.c1 || "#ffffff"; $("mb-bg2").value = g.c2 || "#dfe7f2"; $("mb-bgd").value = g.dir || "v"; $("mb-bgs").value = g.gs || 40;
      root.querySelector(".mb-c1").hidden = g.kind === "none"; root.querySelector(".mb-c2").hidden = !/grad|grid|dots|lines/.test(g.kind); root.querySelector(".mb-dir").hidden = g.kind !== "grad"; root.querySelector(".mb-gs").hidden = !/grid|dots|lines/.test(g.kind);
    }
    root.querySelector(".mb-sizes").addEventListener("click", function (e) {
      var b = e.target.closest("[data-preset]"); if (!b) return;
      var p = PRESETS.filter(function (x) { return x.id === b.dataset.preset; })[0];
      if (p.id === "custom") { B.preset = "custom"; syncSizeUI(); $("mb-cw").focus(); return; }
      resize(p.id, p.w, p.h);
    });
    ["mb-bgk", "mb-bg1", "mb-bg2", "mb-bgd", "mb-bgs"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        B.bg = { kind: $("mb-bgk").value, c1: $("mb-bg1").value, c2: $("mb-bg2").value, dir: $("mb-bgd").value, gs: +$("mb-bgs").value || 40 };
        svg.querySelector(".mb-bg").innerHTML = bgSvg(B); svg.parentNode.classList.toggle("mb-transp", B.bg.kind === "none"); syncSizeUI(); commitLater();
      });
    });
    root.querySelector(".mb-bar").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tool) { if (b.dataset.tool === "img") { $("mb-file").click(); return; } setTool(b.dataset.tool); if (b.dataset.tool !== "select" && sel) { sel = null; buildPanel(); overlay(); } }
      else if (b.dataset.act) act(b.dataset.act, b);
    });
    root.querySelector(".mb-out").parentNode.addEventListener("click", function (e) { var b = e.target.closest(".mb-out [data-act], .mb-custom [data-act]"); if (b) act(b.dataset.act, b); });
    $("mb-zoom").addEventListener("change", function () { zfit = this.value === "fit"; if (!zfit) zoom = +this.value; setZoom(); });
    $("mb-guides").addEventListener("change", function () { guides = this.checked; overlay(); });
    $("mb-snap").addEventListener("change", function () { snap = this.checked; });
    window.addEventListener("resize", function () { if (zfit) setZoom(); });
    $("mb-proj").addEventListener("change", function () {
      var f = this.files && this.files[0]; this.value = ""; if (!f) return;
      var fr = new FileReader(); fr.onload = function () { try { load(fr.result); sel = null; frame(); buildPanel(); commit(); } catch (e) { window.alert(L("ไฟล์นี้ไม่ใช่งานที่บันทึกจากกระดานนี้", "This file is not a board project.")); } }; fr.readAsText(f);
    });

    /* ---------- export */
    function fname(ext) { return "mods-board-" + B.w + "x" + B.h + "." + ext; }
    function save(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); }
    function exportSvg() {
      var used = {}, body = "";
      B.objs.forEach(function (o) {
        if (o.type === "text") { var F = FONTS[o.font] || FONTS.sans; used[F.css + "|" + (o.bold ? F.w[1] : F.w[0])] = 1; }
        var r = renderObj(o, true);
        body += '<g transform="translate(' + r2(o.x) + " " + r2(o.y) + ')"' + r.op + ">" + r.inner + "</g>";
      });
      return fontFaces(used).then(function (css) {
        return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + B.w + '" height="' + B.h + '" viewBox="0 0 ' + B.w + " " + B.h + '" font-family="' + esc(FONTS.sans.fam) + '">' +
          (css ? "<defs><style>" + css + "</style></defs>" : "") + bgSvg(B) + body + "</svg>";
      });
    }
    function toBlob(scale, type) {
      return exportSvg().then(function (s) {
        return new Promise(function (res, rej) {
          var img = new Image(), url = URL.createObjectURL(new Blob([s], { type: "image/svg+xml;charset=utf-8" }));
          img.onload = function () {
            var c = document.createElement("canvas"); c.width = Math.round(B.w * scale); c.height = Math.round(B.h * scale);
            var x = c.getContext("2d");
            if (type === "image/jpeg") { x.fillStyle = B.bg.kind === "none" ? "#ffffff" : B.bg.c1 || "#ffffff"; x.fillRect(0, 0, c.width, c.height); }
            setTimeout(function () { // give embedded fonts a moment to decode
              x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
              c.toBlob(function (b) { b ? res(b) : rej(new Error("png")); }, type, 0.93);
            }, 60);
          };
          img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("img")); };
          img.src = url;
        });
      });
    }
    function flash(btn, t) { if (!btn) return; var o = btn.textContent; btn.textContent = t; btn.disabled = true; setTimeout(function () { btn.textContent = o; btn.disabled = false; }, 1700); }
    function exportImg(scale, type, btn) {
      toBlob(scale, type).then(function (b) {
        save(b, fname(type === "image/jpeg" ? "jpg" : "png").replace(/(\.\w+)$/, scale > 1 ? "@2x$1" : "$1"));
        flash(btn, L("ดาวน์โหลดแล้ว ✓ ", "Downloaded ✓ ") + (b.size / 1048576 < 1 ? Math.round(b.size / 1024) + " KB" : (b.size / 1048576).toFixed(1) + " MB"));
      }).catch(function () { flash(btn, L("สร้างรูปไม่สำเร็จ ลองใช้ SVG", "Export failed; try SVG")); });
    }
    function copyImg(btn) {
      if (!navigator.clipboard || !window.ClipboardItem) return flash(btn, L("เบราว์เซอร์นี้คัดลอกรูปไม่ได้ ใช้ดาวน์โหลดแทน", "This browser cannot copy images; download instead"));
      try { navigator.clipboard.write([new window.ClipboardItem({ "image/png": toBlob(1, "image/png") })]).then(function () { flash(btn, L("คัดลอกแล้ว ✓ วางได้เลย", "Copied ✓ paste it anywhere")); }, function () { flash(btn, L("คัดลอกไม่ได้ ใช้ดาวน์โหลดแทน", "Copy failed; download instead")); }); }
      catch (err) { flash(btn, L("คัดลอกไม่ได้ ใช้ดาวน์โหลดแทน", "Copy failed; download instead")); }
    }
    root._mb = { state: state, exportSvg: exportSvg, toBlob: toBlob, B: B };

    /* ---------- example content */
    function demo() {
      var u = U(), W = B.w, H = B.h, land = W / H > 1.2;
      B.objs = []; nextId = 1; sel = null;
      var push = function (o) { o.id = nextId++; if (o.op == null) o.op = 1; B.objs.push(o); RENDER[o.type](o); o._bb = RENDER[o.type](o).bb; return o; };
      B.bg = { kind: "solid", c1: "#fffdf7", c2: "#dfe7f2", dir: "v", gs: 40 };
      var t = push({ type: "text", x: 0, y: 0, text: L("อนุพันธ์ของ $\\sin x$ คือ $\\cos x$", "The derivative of $\\sin x$ is $\\cos x$"), size: Math.round(60 * u), color: "#172029", font: "serif", bold: true, italic: false, align: "center", lh: 1.3, pad: 0, fill: "none", stroke: "none", sw: 3, rad: 16, fo: 1 });
      t.x = (W - t._bb.w) / 2; t.y = H * 0.06;
      var e = push({ type: "eq", x: 0, y: 0, tex: "\\frac{d}{dx}\\sin x = \\cos x", size: Math.round(72 * u), color: "#c94f18", align: "center", gap: 0.45, pad: Math.round(18 * u), fill: "#ffffff", stroke: "#c94f18", sw: Math.max(2, Math.round(3 * u)), rad: Math.round(18 * u), fo: 1 });
      var gw = land ? Math.round(W * 0.5) : Math.round(W * 0.86), gh = land ? Math.round(H * 0.62) : Math.round(Math.min(H * 0.48, gw * 0.62));
      var g = push({ type: "graph", x: 0, y: 0, w: gw, h: gh, xmin: "-2pi", xmax: "2pi", ymin: "-1.6", ymax: "1.6", xstep: "pi/2", ystep: "", xpi: true, ypi: false, xl: "x", yl: "y", style: "middle", grid: true, minor: false, fs: Math.round(24 * u), axc: "#222222", alw: Math.max(1.5, r2(2.5 * u)), gc: "#dde3ea", legend: "tr", eqs: false, bg: "none", rad: 0, pts: "", pc: "#c62828", pco: false, origin: true,
        fns: [{ f: "sin(x)", c: "#1f5fa8", lw: Math.max(2, Math.round(4 * u)), dash: "solid", lab: "\\sin x", area: "", on: true }, { f: "cos(x)", c: "#c94f18", lw: Math.max(2, Math.round(4 * u)), dash: "dash", lab: "\\cos x", area: "", on: true }] });
      if (land) { e.x = W * 0.27 - e._bb.w / 2 - e._bb.x; e.y = H * 0.5 - e._bb.h / 2; g.x = W * 0.46; g.y = H * 0.28; }
      else { e.x = (W - e._bb.w) / 2 - e._bb.x; e.y = t.y + t._bb.h + H * 0.05 - e._bb.y; g.x = (W - gw) / 2; g.y = e.y + e._bb.y + e._bb.h + H * 0.05; }
      var n = push({ type: "text", x: 0, y: 0, text: L("ความชันของเส้นสีน้ำเงิน = ค่าของเส้นสีส้ม", "Slope of the blue curve = value of the orange one"), size: Math.round(30 * u), color: "#4a5560", font: "sans", bold: false, italic: false, align: "center", lh: 1.3, pad: Math.round(10 * u), fill: "#ffe600", stroke: "none", sw: 0, rad: Math.round(8 * u), fo: 0.45 });
      if (land) { n.x = W * 0.27 - n._bb.w / 2 - n._bb.x; n.y = e.y + e._bb.y + e._bb.h + H * 0.06 - n._bb.y; }
      else { n.x = (W - n._bb.w) / 2 - n._bb.x; n.y = Math.min(H * 0.94 - n._bb.h, g.y + gh + H * 0.03) - n._bb.y; }
      var a0x = land ? e.x + e._bb.x + e._bb.w * 0.8 : e.x + e._bb.x + e._bb.w + 10 * u, a0y = land ? e.y + e._bb.y - 12 * u : e.y + e._bb.y + e._bb.h * 0.6;
      if (land) push({ type: "line", x: a0x, y: a0y, dx: W * 0.6 - a0x, dy: H * 0.22 - a0y + gh * 0.1, color: "#c94f18", sw: Math.max(2, Math.round(5 * u)), head: "end", dash: "solid", bend: -50 * u });
    }

    /* ---------- start */
    var saved = null; try { saved = localStorage.getItem(STORE); } catch (e) { }
    if (saved) { try { load(saved); } catch (e) { saved = null; } }
    setTool("select");
    if (!saved) demo();
    frame(); buildPanel(); lastSaved = state();
    var first = lastSaved;
    function settle() { // re-lay out the example once maths and fonts are ready, unless the reader already changed something
      if (!saved && !undo.length && state() === first) { var keep = sel; demo(); sel = keep && find(keep) ? keep : null; frame(); buildPanel(); lastSaved = first = state(); }
      else redrawAll();
    }
    var fontsReady = document.fonts && document.fonts.load ? Promise.all([["IBM Plex Sans Thai", 400], ["IBM Plex Sans Thai", 600], ["Trirong", 500], ["Trirong", 700]].map(function (f) { return document.fonts.load(f[1] + ' 40px "' + f[0] + '"', "กขAb1").catch(function () { }); })) : Promise.resolve();
    fontsReady.then(settle);
    mjLoad().then(function (M) { MJ = M; MJC = {}; return fontsReady; }).then(settle).catch(function () { info.textContent = L("โหลดตัวจัดเรียงสมการไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วรีเฟรช", "Could not load the typesetter; check the connection and reload."); });
  }

  function boot() { Array.prototype.forEach.call(document.querySelectorAll(".mt-board"), function (el) { if (el.dataset.ready) return; el.dataset.ready = "1"; try { board(el); } catch (e) { el.innerHTML = '<p class="mt-err" role="alert">' + esc(e.message) + "</p>"; } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
