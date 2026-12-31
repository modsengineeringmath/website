// Figures for the closed-loop buck pages (/learn/power-electronics/buck-control-modes/ … buck-control-lab/ and their English pages).
// Every curve is computed here by the engine of the lab (assets/buck-ctl-core.js), so a figure and the lab always agree.
//   node scripts/buck_ctl_figs.mjs          fills empty <!--FIG:bc-…--><!--/FIG--> blocks in src/pages
//   node scripts/buck_ctl_figs.mjs --all    redraws every bc- figure
// It also keeps <!--CODE:vmc|pcmc|acmc--><!--/CODE--> in step with the Python script that the lab exports for the lesson design.
// Pages below an /en/ folder get English labels. bc-valid reads scripts/buck_ctl_ngspice.json (made by scripts/buck_ctl_ngspice.py).
// Colors: voltage mode s1 (blue), peak current mode s2 (orange), average current mode s5 (purple), everything else grey.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url), ROOT = path.join(import.meta.dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bcfig-"));
const load = (n) => { const f = path.join(tmp, n + ".cjs"); fs.copyFileSync(path.join(ROOT, "assets", n + ".js"), f); return require(f); };
const B = load("buck-ctl-core"), Lab = load("buck-ctl-lab"), X = B.cx;
const NG = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/buck_ctl_ngspice.json"), "utf8"));

let EN = false;
const L = (th, en) => (EN ? en : th);
const f1 = (v) => { const s = (+v).toFixed(1); return s.endsWith(".0") ? s.slice(0, -2) : s; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const mt = (s) => Lab.sub(esc(s)); // "v_o" → subscript
const T = (x, y, s, c = "", a = "") => `<text class="${c}" x="${f1(x)}" y="${f1(y)}"${a ? ` text-anchor="${a}"` : ""}>${mt(s)}</text>`;
const DL = (x, y, s, c, a) => T(x, y, s, "bk-dl bk-halo", a) + T(x, y, s, "bk-dl " + c, a); // direct label: a halo below the text keeps it readable on top of curves
const dB = (z) => 20 * Math.log10(X.abs(z));
const C = { vmc: "s1", pcmc: "s2", acmc: "s5" }, TC = { s1: "bk-c1", s2: "bk-c2", s5: "bk-c5", s4: "bk-c4", s3: "bk-c3" };
const svg = (w, h, label, body, cls = "bk-svg bk-staticsvg") => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const minus = (v) => String(v).replace("-", "−");
const si = (f) => (f >= 1e6 ? f / 1e6 + "M" : f >= 1e3 ? f / 1e3 + "k" : String(f));

// ================================================================================================ plots
// o: x y w h, X: [lo, hi], Y: [lo, hi], xlog, ylog, xt, yt (ticks), xf, yf (tick labels), title, xlab, series: [{x, y, c, w, dash}], hl: [{y, t}], vl: [{x, t, c, side}],
//    pts: [{x, y, c}], tx: [{x, y, t, c, a}] (data coordinates), bands: [{x0, x1, c}]
function panel(o) {
  const lx = (v) => (o.xlog ? Math.log10(v) : v), ly = (v) => (o.ylog ? Math.log10(Math.max(v, 1e-12)) : v);
  const px = (v) => o.x + ((lx(v) - lx(o.X[0])) / (lx(o.X[1]) - lx(o.X[0]))) * o.w, py = (v) => o.y + o.h - ((ly(v) - ly(o.Y[0])) / (ly(o.Y[1]) - ly(o.Y[0]))) * o.h;
  const id = "bc" + (panel.n = (panel.n || 0) + 1);
  let s = "";
  for (const b of o.bands || []) s += `<rect class="bk-band ${b.c}" x="${f1(px(b.x0))}" y="${f1(o.y)}" width="${f1(px(b.x1) - px(b.x0))}" height="${f1(o.h)}"/>`;
  const minor = (lo, hi) => { const r = []; for (let e = Math.floor(Math.log10(lo)); e <= Math.log10(hi); e++) for (let m = 1; m < 10; m++) { const v = m * 10 ** e; if (v > lo * 1.001 && v < hi * 0.999) r.push(v); } return r; };
  if (o.xlog) for (const v of minor(...o.X)) s += `<line class="bk-gr" x1="${f1(px(v))}" x2="${f1(px(v))}" y1="${f1(o.y)}" y2="${f1(o.y + o.h)}"/>`;
  if (o.ylog) for (const v of minor(...o.Y)) s += `<line class="bk-gr" x1="${f1(o.x)}" x2="${f1(o.x + o.w)}" y1="${f1(py(v))}" y2="${f1(py(v))}"/>`;
  for (const v of o.xt || []) s += (o.xlog ? "" : `<line class="bk-gr" x1="${f1(px(v))}" x2="${f1(px(v))}" y1="${f1(o.y)}" y2="${f1(o.y + o.h)}"/>`) + (o.xf === null ? "" : T(px(v), o.y + o.h + 15, (o.xf || (o.xlog ? si : minus))(v), "bk-tk", "middle"));
  for (const v of o.yt || []) s += (o.ylog ? "" : `<line class="bk-gr" x1="${f1(o.x)}" x2="${f1(o.x + o.w)}" y1="${f1(py(v))}" y2="${f1(py(v))}"/>`) + T(o.x - 6, py(v) + 4, (o.yf || (o.ylog ? si : minus))(v), "bk-tk", "end");
  s += `<rect class="bk-frame" x="${f1(o.x)}" y="${f1(o.y)}" width="${f1(o.w)}" height="${f1(o.h)}"/>`;
  if (o.title) s += T(o.x, o.y - 8, o.title, "bk-title");
  if (o.xlab) s += T(o.x + o.w / 2, o.y + o.h + 32, o.xlab, "bk-al", "middle");
  for (const h of o.hl || []) s += `<line class="bk-ref" x1="${f1(o.x)}" x2="${f1(o.x + o.w)}" y1="${f1(py(h.y))}" y2="${f1(py(h.y))}"/>` + (h.t ? T(h.left ? o.x + 5 : o.x + o.w - 4, py(h.y) + (h.dy || -4), h.t, "bk-rl", h.left ? "" : "end") : "");
  for (const v of o.vl || []) s += `<line class="bk-ref ${v.c || ""}" x1="${f1(px(v.x))}" x2="${f1(px(v.x))}" y1="${f1(o.y)}" y2="${f1(o.y + o.h)}"/>` + (v.t ? DL(px(v.x) + (v.side === "l" ? -4 : 4), o.y + (v.dy || o.h - 8), v.t, TC[v.c] || "bk-c4", v.side === "l" ? "end" : "") : "");
  s += `<clipPath id="${id}"><rect x="${f1(o.x)}" y="${f1(o.y - 1)}" width="${f1(o.w)}" height="${f1(o.h + 2)}"/></clipPath><g clip-path="url(#${id})">`;
  for (const q of o.series || []) {
    let d = "", pen = false, last = "";
    for (let i = 0; i < q.x.length; i++) { if (!isFinite(q.x[i]) || !isFinite(q.y[i])) { pen = false; continue; } const p = f1(px(q.x[i])) + " " + f1(py(q.y[i])); if (p === last) continue; d += (pen ? "L" : "M") + p; pen = true; last = p; }
    s += `<path class="bk-line ${q.c}${q.dash ? " dash" : ""}"${q.w ? ` style="stroke-width:${q.w}"` : ""} d="${d}"/>`;
  }
  s += "</g>";
  for (const p of o.pts || []) s += `<circle class="bk-pt ${p.c}" cx="${f1(px(p.x))}" cy="${f1(py(p.y))}" r="${p.r || 4}"/>`;
  for (const t of o.tx || []) s += DL(px(t.x) + (t.dx || 0), py(t.y) + (t.dy || 0), t.t, TC[t.c] || t.c || "bk-c4", t.a || "");
  return s;
}
const stack = (label, W, H, ps) => svg(W, H, label, ps.map(panel).join(""));
const thin = (x, y, n = 260) => { // keep the extremes of every bucket
  if (x.length <= 2 * n) return { x, y };
  const a = [], b = [], k = Math.ceil(x.length / n);
  for (let i = 0; i < x.length; i += k) { let lo = i, hi = i; for (let j = i; j < Math.min(x.length, i + k); j++) { if (y[j] < y[lo]) lo = j; if (y[j] > y[hi]) hi = j; } for (const j of lo < hi ? [lo, hi] : [hi, lo]) { a.push(x[j]); b.push(y[j]); } }
  return { x: a, y: b };
};

// ================================================================================================ the lesson example
const q0 = B.norm({}), D = {}, G = {};
for (const m of ["vmc", "pcmc", "acmc"]) { D[m] = B.design({}, m, { round: true }); G[m] = B.margins(q0, m, D[m]); }
const LOAD = [{ t: 1e-3, R: 2.5 }, { t: 3.5e-3, R: 10 }], LINE = [{ t: 1e-3, Vin: 15 }, { t: 3.5e-3, Vin: 12 }];
const memo = new Map();
const once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
const sim = (m, what, avg) => once(m + what + (avg ? "a" : ""), () => (avg ? B.averaged : B.simulate)({ p: what === "load" ? { R: 10 } : {}, mode: m, comp: D[m], tEnd: 6e-3, settle: 300, events: what === "load" ? LOAD : LINE }));
const ms = (r) => r.t.map((t) => (t - 1e-3) * 1e3), mv = (r) => r.vo.map((v) => (v - 5) * 1e3);

function bode(m, key, o = {}) { // magnitude over phase of one loop, with the crossover marked
  const w = B.sweep(q0, m, D[m], [key, "Gvc", "Gc"], 20, 25e3, 240), g = B.margins(q0, m, D[m], key), c = C[m], W = 470, name = key === "Ti" ? "T_i" : "T";
  const mag = [{ x: w.f, y: w[key].mag, c, w: 2.8 }];
  if (key === "T") mag.push({ x: w.f, y: w.Gvc.mag, c: "s4", w: 1.8 }, { x: w.f, y: w.Gc.mag, c: "s4", w: 1.8, dash: true });
  const yp = o.yp || [-225, 0];
  return stack(L("กราฟโบเดของลูปเกน", "Bode plot of the loop gain"), W, 420, [
    { x: 46, y: 26, w: 408, h: 180, X: [20, 25e3], Y: o.ym || [-40, 60], xlog: true, xt: [100, 1e3, 1e4], xf: null, yt: o.yt || [-40, -20, 0, 20, 40, 60], title: L("ขนาด (dB)", "Magnitude (dB)"), series: mag, hl: [{ y: 0 }], vl: [{ x: g.fc, c, t: "f_c = " + (g.fc / 1e3).toFixed(2) + " kHz", side: o.side, dy: 16 }], tx: o.tx || [] },
    { x: 46, y: 242, w: 408, h: 138, X: [20, 25e3], Y: yp, xlog: true, xt: [100, 1e3, 1e4], yt: [-225, -180, -135, -90, -45, 0].filter((v) => v >= yp[0] && v <= yp[1]), title: L(`เฟสของ ${name} (°)`, `Phase of ${name} (°)`), xlab: L("ความถี่ (Hz)", "Frequency (Hz)"), series: [{ x: w.f, y: w[key].ph, c, w: 2.8 }], hl: [{ y: -180 }], vl: [{ x: g.fc, c, t: "PM = " + g.pm.toFixed(0) + "°", side: o.side, dy: 128 }] },
  ]);
}
function steps(m, yl, yn) { // load step over line step: switching circuit against the averaged model
  const W = 470, P = (what, y, Y, yt, title, tx) => { const a = sim(m, what), b = sim(m, what, true); return { x: 46, y, w: 408, h: 150, X: [-0.3, 5], Y, xt: [0, 1, 2, 3, 4, 5], yt, title, xlab: what === "line" ? L("เวลา (ms)", "Time (ms)") : "", series: [{ x: ms(a), y: mv(a), c: C[m], w: 2.6 }, { x: ms(b), y: mv(b), c: "s4", w: 1.8, dash: true }], hl: Y[1] > 50 ? [{ y: 50, t: L("+1 %", "+1%") }, { y: -50, t: L("−1 %", "−1%"), dy: 12 }] : [], tx }; };
  const a = B.transient(sim(m, "load"), 1e-3, 3.5e-3, 0.05, 5), b = B.transient(sim(m, "load"), 3.5e-3, 6e-3, 0.05, 5), c = B.transient(sim(m, "line"), 1e-3, 3.5e-3, 0.05, 5), d = B.transient(sim(m, "line"), 3.5e-3, 6e-3, 0.05, 5), n = (v) => (v > 0 ? "+" : "−") + (Math.abs(v) * 1e3).toFixed(Math.abs(v) < 0.01 ? 1 : 0) + " mV";
  return stack(L("ผลทดสอบโหลดสเต็ปและไลน์สเต็ป", "Load-step and line-step tests"), W, 420, [
    P("load", 26, yl[0], yl[1], L("โหลด 0.5 → 2 → 0.5 A: v_o − 5 V (mV)", "Load 0.5 → 2 → 0.5 A: v_o − 5 V (mV)"), [{ x: 0.2, y: a.dv * 1e3, t: n(a.dv), c: C[m], dy: 4, dx: 6 }, { x: 2.7, y: b.dv * 1e3, t: n(b.dv), c: C[m], dy: 8, dx: 6 }]),
    P("line", 224, yn[0], yn[1], L("V_{in} 12 → 15 → 12 V: v_o − 5 V (mV)", "V_{in} 12 → 15 → 12 V: v_o − 5 V (mV)"), [{ x: 0.35, y: c.dv * 1e3, t: n(c.dv), c: C[m], dy: 8, dx: 4 }, { x: 2.85, y: d.dv * 1e3, t: n(d.dv), c: C[m], dy: 2, dx: 4 }]),
  ]);
}

// ================================================================================================ circuit vocabulary (class .bk-sch)
const P = (d, c = "") => `<path${c ? ` class="${c}"` : ""} d="${d}"/>`;
const wire = (...p) => P("M" + p.map(([x, y]) => f1(x) + " " + f1(y)).join("L"));
const dot = (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="3" style="fill:currentColor;stroke:none"/>`;
const gnd = (x, y) => P(`M${x - 10} ${y}h20M${x - 6} ${y + 4}h12M${x - 2} ${y + 8}h4`);
const resV = (x, y) => P(`M${x} ${y}l-7 4l14 8l-14 8l14 8l-14 8l7 4`); // 40 px
const capV = (x, y) => P(`M${x - 11} ${y}h22M${x - 11} ${y + 7}h22`); // 7 px
const ind = (x, y) => P(`M${x} ${y}q8 -15 16 0q8 -15 16 0q8 -15 16 0q8 -15 16 0`); // 64 px
const diodeUp = (x, y) => P(`M${x - 11} ${y + 24}h22l-11 -24zM${x - 11} ${y}h22`); // cathode at the top, 24 px
const src = (x, y, r = 17) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const head = (x, y, d) => { const k = { r: "l-9 -4.5v9z", l: "l9 -4.5v9z", u: "l-4.5 9h9z", d: "l-4.5 -9h9z" }[d]; return `<path style="fill:currentColor;stroke-width:1" d="M${f1(x)} ${f1(y)}${k}"/>`; };
const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="fill:var(--card)"/>` + (Array.isArray(t) ? t : [t]).map((q, i, a) => T(x + w / 2, y + h / 2 + 4.5 + (i - (a.length - 1) / 2) * 16, q, "bc-bx", "middle")).join("");
const sum = (x, y) => `<circle cx="${x}" cy="${y}" r="10" style="fill:var(--card)"/>`;
const saw = (x, y) => P(`M${x} ${y}l13 -11v11l13 -11v11`); // 26 px

// buck power stage, 490 px wide, ground rail at y = 142; sense: the current-sense element on the inductor lead
function power(sense) {
  const t = 44, g = 142; let s = "";
  s += wire([30, t + 32], [30, t], [66, t]) + src(30, t + 49) + T(30, t + 45, "+", "", "middle") + T(30, t + 58, "−", "", "middle") + wire([30, t + 66], [30, g]) + T(50, t + 53, "V_{in}", "bc-nm");
  s += P(`M66 ${t}v8M62 ${t + 8}h36M94 ${t + 8}v-8M66 ${t + 14}h28M80 ${t + 14}v14`) + wire([94, t], [150, t]) + T(80, t - 9, "Q", "bc-nm", "middle"); // MOSFET, gate lead ends at (80, 72)
  s += dot(122, t) + wire([122, t], [122, t + 36]) + diodeUp(122, t + 36) + wire([122, t + 60], [122, g]) + T(140, t + 53, "D", "bc-nm");
  s += ind(150, t) + T(182, t - 13, "L", "bc-nm", "middle") + wire([214, t], [470, t]) + T(296, t - 9, "i_L →", "bc-nm", "middle");
  if (sense) s += `<circle cx="246" cy="${t}" r="10" style="fill:var(--card)"/>` + wire([236, t], [256, t]) + T(246, t - 15, "R_i", "lbl2", "middle");
  s += dot(344, t) + wire([344, t], [344, t + 18]) + capV(344, t + 18) + wire([344, t + 25], [344, t + 46]) + resV(344, t + 46) + wire([344, t + 86], [344, g]) + T(361, t + 27, "C", "bc-nm") + T(357, t + 71, "r_C", "bc-nm");
  s += dot(416, t) + wire([416, t], [416, t + 28]) + resV(416, t + 28) + wire([416, t + 68], [416, g]) + T(430, t + 53, "R", "bc-nm");
  s += wire([30, g], [416, g]) + dot(122, g) + dot(344, g) + dot(470, t) + T(470, t - 11, "v_o", "lbl2", "middle");
  return s;
}
// comparator that points left: inputs at (x, y − 11) and (x, y + 11), output at (x − 42, y)
const cmpL = (x, y, a, b) => `<path d="M${x} ${y - 25}V${y + 25}L${x - 42} ${y}Z" style="fill:var(--card)"/>` + T(x - 9, y - 6, a, "", "middle") + T(x - 9, y + 16, b, "", "middle");
const amp = (x, y, o) => `<g transform="translate(${x} ${y})">${Lab.schem(Object.assign({ inner: true, flip: true, vin: "", vout: "" }, o))}</g>`; // op-amp stage, input at (x + 332, y + 130), output at (x + 36, y + 146)

// ================================================================================================ more helpers for curves
const wave = (m, o = {}) => once("w" + m + JSON.stringify(o), () => B.simulate({ p: o.p || {}, mode: m, comp: o.comp || D[m], tEnd: 8e-3, settle: 100, nsub: 60, capture: [8e-3 - (o.n || 3) * 2e-5, 8e-3] }).wave);
function pwm(y, m, Y, yt, title, series, tx, xlab, o = {}) {
  const n = o.n || 3, w = o.w || wave(m, o), t = w.t.map((v) => (v - (8e-3 - n * 2e-5)) * 1e6), bands = []; let on = null;
  w.gate.forEach((g, i) => { if (g && on == null) on = t[i]; if ((!g || i === t.length - 1) && on != null) { if (t[i] > on) bands.push({ x0: on, x1: t[i], c: "on" }); on = null; } });
  return { x: 46, y, w: 408, h: o.h || 104, X: [0, n * 20], Y, xt: o.xt || [0, 20, 40, 60], yt, title, xlab, bands, series: series(w, t), tx, xf: xlab ? undefined : null };
}
const freq = (m, keys, o = {}) => B.sweep(B.norm(o.p || {}), m, o.comp || D[m], keys, o.f0 || 20, o.f1 || 25e3, 240);
const XF = { xlog: true, xt: [100, 1e3, 1e4], X: [20, 25e3], x: 46, w: 408 };
const meas = (m, what, fs, o = {}) => fs.map((f) => once("m" + m + what + f + JSON.stringify(o), () => B.measure(o.p || {}, m, o.comp || D[m], f, what)));
const wrapPh = (ph, ref) => { while (ph - ref > 180) ph -= 360; while (ph - ref < -180) ph += 360; return ph; };

// ================================================================================================ the figures
const FIGS = {
  // ------------------------------------------------------------------ 1. overview
  "bc-why"() {
    const ev = { settle: 300, tEnd: 9e-3, events: [{ t: 1e-3, R: 2.5 }] }, o = once("open", () => B.simulate({ p: { R: 10 }, mode: "vmc", comp: D.vmc, duty: B.norm({ R: 10 }).D, ...ev })), c = once("closed", () => B.simulate({ p: { R: 10 }, mode: "vmc", comp: D.vmc, ...ev }));
    return stack(L("แรงดันขาออกหลังโหลดกระโดดจาก 0.5 เป็น 2 A เทียบดิวตี้คงที่กับมีการป้อนกลับ", "Output voltage after a load step from 0.5 to 2 A: fixed duty cycle against feedback"), 470, 262, [{ x: 46, y: 26, w: 408, h: 190, X: [-0.4, 7], Y: [-650, 350], xt: [0, 1, 2, 3, 4, 5, 6, 7], yt: [-600, -400, -200, 0, 200], title: "v_o − 5 V (mV)", xlab: L("เวลาหลังโหลดเปลี่ยน (ms)", "Time after the load step (ms)"), series: [{ x: ms(o), y: mv(o), c: "s4", w: 2 }, { x: ms(c), y: mv(c), c: "s1", w: 2.8 }], tx: [{ x: 0.55, y: -540, t: L("ดิวตี้คงที่: ตก 577 mV แล้วแกว่ง", "fixed duty cycle: dips 577 mV, then rings"), c: "s4" }, { x: 2.3, y: 230, t: L("มีการป้อนกลับ: ตก 80 mV", "with feedback: dips 80 mV"), c: "s1" }] }]);
  },
  "bc-divider"() {
    let s = wire([80, 88], [80, 44], [138, 44]) + src(80, 106, 18) + T(80, 103, "+", "", "middle") + T(80, 117, "−", "", "middle") + wire([80, 124], [80, 178]) + T(54, 111, "d·v_{in}", "lbl", "end");
    s += box(138, 26, 122, 36, "Z_L = r_L + sL") + wire([260, 44], [326, 44]) + dot(326, 44) + wire([326, 44], [326, 76]) + box(258, 76, 136, 48, ["Z_p", "R ∥ (r_C + 1/sC)"]) + wire([326, 124], [326, 178]);
    s += wire([326, 44], [438, 44], [438, 88]) + src(438, 106, 18) + wire([438, 96], [438, 110]) + head(438, 118, "d") + wire([438, 124], [438, 178]) + T(414, 111, "i_z", "lbl2", "end") + wire([80, 178], [438, 178]) + dot(326, 178) + gnd(200, 178) + T(326, 32, "v_o", "lbl2", "middle");
    s += T(199, 82, "i_L →", "bc-nm", "middle");
    return svg(470, 196, L("ภาคกำลังเฉลี่ยของบั๊กเขียนเป็นตัวแบ่งแรงดัน Z_L กับ Z_p", "The averaged buck power stage drawn as a voltage divider of Z_L and Z_p").replace(/_/g, ""), s, "bk-sch bc-sch");
  },
  "bc-block"() {
    const yO = 30, yA = 104, yB = 214, yH = 262; let s = "";
    s += wire([24, yA], [52, yA]) + head(52, yA, "r") + T(36, yA - 10, "v̂_c", "lbl", "middle") + box(52, yA - 17, 40, 34, "H_c") + wire([92, yA], [116, yA]) + head(116, yA, "r") + sum(126, yA) + T(113, yA - 6, "+", "bc-sg", "middle");
    s += wire([136, yA], [160, yA]) + head(160, yA, "r") + box(160, yA - 17, 42, 34, "F_m") + wire([202, yA], [288, yA]) + head(288, yA, "r") + T(222, yA - 9, "d̂", "lbl", "middle") + box(288, yA - 17, 50, 34, "G_{vd}") + wire([338, yA], [380, yA]) + head(380, yA, "r") + sum(390, yA) + T(376, yA - 6, "+", "bc-sg", "middle") + wire([400, yA], [458, yA]) + head(462, yA, "r") + T(452, yA - 11, "v̂_o", "lbl2", "middle");
    s += wire([390, yA + 44], [390, yA + 10]) + head(390, yA + 10, "u") + T(400, yA + 24, "+", "bc-sg", "middle") + T(384, yA + 60, "G_{vg}·v̂_{in} − Z_o·î_z", "bc-nm", "middle");
    s += dot(244, yA) + wire([244, yA], [244, yB], [288, yB]) + head(288, yB, "r") + box(288, yB - 17, 50, 34, "G_{id}") + wire([338, yB], [380, yB]) + head(380, yB, "r") + sum(390, yB) + T(376, yB - 6, "+", "bc-sg", "middle");
    s += wire([458, yB], [400, yB]) + head(400, yB, "l") + T(410, yB - 6, "+", "bc-sg", "middle") + T(466, yB - 26, "G_{ig}·v̂_{in} + G_{iz}·î_z", "bc-nm", "end");
    s += wire([390, yB + 10], [390, yH], [202, yH]) + head(202, yH, "l") + T(402, yB + 34, "î_L", "lbl2") + box(160, yH - 17, 42, 34, "H_i") + wire([160, yH], [126, yH], [126, yA + 10]) + head(126, yA + 10, "u") + T(116, yA + 24, "−", "bc-sg", "middle");
    s += T(208, yH + 22, L("วงกระแส  T_i = F_m·H_i·G_{id}", "current loop  T_i = F_m·H_i·G_{id}"), "bc-nm");
    s += dot(430, yA) + wire([430, yA], [430, yO], [252, yO]) + head(252, yO, "l") + box(200, yO - 17, 52, 34, "−G_c") + wire([200, yO], [24, yO], [24, yA]) + T(262, yO - 9, L("วงแรงดัน", "voltage loop"), "bc-nm");
    return svg(480, 292, L("แผนภาพบล็อกเดียวของการควบคุมทั้งสามวิธี", "One block diagram for the three control methods"), s, "bk-sch bc-sch");
  },
  "bc-mod"() {
    return stack(L("สัญญาณที่ตัวเปรียบเทียบของ VMC PCMC และ ACMC", "Signals at the comparator in VMC, PCMC and ACMC"), 470, 470, [
      pwm(26, "vmc", [0, 2.8], [0, 1, 2], L("VMC: v_c กับแรมป์คงที่ (V)", "VMC: v_c against a fixed ramp (V)"), (w, t) => [{ x: t, y: w.ramp, c: "s4" }, { x: t, y: w.vc, c: "s1", w: 2.8 }], [{ x: 34.5, y: 1.3, t: "v_c", c: "s1" }]),
      pwm(168, "pcmc", [0.6, 1.1], [0.6, 0.8, 1], L("PCMC: v_c กับกระแสที่วัดได้บวกแรมป์ชดเชย (V)", "PCMC: v_c against sensed current plus slope compensation (V)"), (w, t) => [{ x: t, y: w.sense, c: "s4", dash: true, w: 1.6 }, { x: t, y: w.sense.map((v, i) => v + (w.gate[i] ? w.ramp[i] : NaN)), c: "s4" }, { x: t, y: w.vc, c: "s2", w: 2.8 }], [{ x: 34.5, y: 1.025, t: "v_c", c: "s2" }, { x: 3, y: 0.63, t: L("เส้นประ R_i·i_L", "dashed: R_i·i_L"), c: "s4" }]),
      pwm(310, "acmc", [0, 2.8], [0, 1, 2], L("ACMC: v_{ci} จากตัวขยายกระแสกับแรมป์คงที่ (V)", "ACMC: v_{ci} from the current amplifier against a fixed ramp (V)"), (w, t) => [{ x: t, y: w.ramp, c: "s4" }, { x: t, y: w.vci, c: "s5", w: 2.8 }], [{ x: 36, y: 1.5, t: "v_{ci}", c: "s5" }], L("เวลา (µs) · แถบสี = สวิตช์นำ", "Time (µs), shaded = switch on")),
    ]);
  },
  "bc-zo"() {
    const mo = (y) => y.map((v) => 10 ** (v / 20) * 1e3), v = freq("vmc", ["Zo", "ZoCl"]), p = freq("pcmc", ["ZoOl", "ZoCl"]), c = freq("acmc", ["ZoOl", "ZoCl"]);
    const pn = (y, title, a, b, d, tx, xlab) => ({ ...XF, y, h: 170, Y: [1, 6000], ylog: true, yt: [1, 10, 100, 1000], title, xlab, series: [{ x: v.f, y: mo(a), c: "s1", w: 2.6 }, { x: v.f, y: mo(b), c: "s2", w: 2.6 }, { x: v.f, y: mo(d), c: "s5", w: 2.6 }], tx });
    return stack(L("อิมพีแดนซ์ขาออกก่อนและหลังปิดวงแรงดัน", "Output impedance before and after the voltage loop is closed"), 470, 464, [
      pn(26, L("ยังไม่ปิดวงแรงดัน: |Z_o| (mΩ)", "Voltage loop open: |Z_o| (mΩ)"), v.Zo.mag, p.ZoOl.mag, c.ZoOl.mag, [{ x: 40, y: 55, t: L("VMC พีกที่ความถี่ LC", "VMC peaks at the LC frequency"), c: "s1", dy: 14 }, { x: 26, y: 3200, t: "PCMC", c: "s2" }, { x: 26, y: 420, t: "ACMC", c: "s5" }]),
      pn(248, L("ปิดวงแรงดันแล้ว: |Z_o| (mΩ)", "Voltage loop closed: |Z_o| (mΩ)"), v.ZoCl.mag, p.ZoCl.mag, c.ZoCl.mag, [{ x: 170, y: 1.9, t: "VMC", c: "s1" }, { x: 78, y: 6.5, t: "PCMC", c: "s2", a: "end" }, { x: 110, y: 40, t: "ACMC", c: "s5", a: "end" }], L("ความถี่ (Hz)", "Frequency (Hz)")),
    ]);
  },

  // ------------------------------------------------------------------ 2. voltage mode
  "bc-vmc-ckt"() {
    let s = power() + wire([470, 44], [470, 298]) + amp(138, 168, { type: 3 }) + T(262, 334, "V_{ref}", "lbl2").replace(/.*/, "");
    s += wire([174, 314], [146, 314]) + T(160, 305, "v_c", "lbl", "middle") + cmpL(146, 325, "+", "−") + wire([146, 336], [164, 336], [164, 366]) + saw(151, 380) + T(182, 380, L("แรมป์ V_M", "ramp V_M"), "bc-nm") + wire([104, 325], [80, 325], [80, 72]) + T(72, 236, "d", "lbl", "end");
    return svg(490, 400, L("วงจรควบคุมโหมดแรงดันของบั๊กคอนเวอร์เตอร์ ตัวชดเชย Type III", "Buck converter with voltage mode control and a Type III compensator"), s, "bk-sch bc-sch");
  },
  "bc-vmc-plant"() {
    const a = freq("vmc", ["Gvc"]), lo = freq("vmc", ["Gvc"], { p: { Vin: 10 } }), hi = freq("vmc", ["Gvc"], { p: { Vin: 15 } });
    return stack(L("ผลตอบสนองจาก v_c ไป v_o ของบั๊กโหมดแรงดัน", "Control-to-output response of the buck converter in voltage mode").replace(/_/g, ""), 470, 420, [
      { ...XF, y: 26, h: 180, Y: [-45, 30], xf: null, yt: [-40, -20, 0, 20], title: L("|v_o/v_c| (dB)", "|v_o/v_c| (dB)"), series: [{ x: lo.f, y: lo.Gvc.mag, c: "s4", w: 1.6, dash: true }, { x: hi.f, y: hi.Gvc.mag, c: "s4", w: 1.6, dash: true }, { x: a.f, y: a.Gvc.mag, c: "s1", w: 2.8 }], vl: [{ x: 734, t: L("f_0 = 734 Hz", "f_0 = 734 Hz"), side: "l", dy: 172 }, { x: 8466, t: L("ศูนย์ ESR 8.47 kHz", "ESR zero 8.47 kHz"), side: "l", dy: 16 }], hl: [{ y: 0 }], tx: [{ x: 26, y: 22.5, t: L("เส้นประ: V_{in} 10 V และ 15 V", "dashed: V_{in} 10 V and 15 V"), c: "s4" }] },
      { ...XF, y: 242, h: 138, Y: [-180, 0], yt: [-180, -135, -90, -45, 0], title: L("เฟส (°)", "Phase (°)"), xlab: L("ความถี่ (Hz)", "Frequency (Hz)"), series: [{ x: a.f, y: a.Gvc.ph, c: "s1", w: 2.8 }], vl: [{ x: 5000, t: L("ที่ 5 kHz: −146°", "at 5 kHz: −146°"), side: "l", dy: 20 }] },
    ]);
  },
  "bc-t3"() {
    const n = D.vmc.ea, k = B.corners(n), hz = (w) => w / 2 / Math.PI, fi = hz(k.wi), z = [hz(k.wz1), hz(k.wz2)], p = [hz(k.wp1), hz(k.wp2)], f = [], g = [], as = [], ph = []; let prev = null;
    for (let i = 0; i <= 260; i++) { const x = 30 * (1e5 / 30) ** (i / 260), c = B.gc(n, 2 * Math.PI * x); f.push(x); g.push(dB(c)); let a = X.arg(c) - 180; a = prev == null ? a + 0 : wrapPh(a, prev); prev = a; ph.push(a + 180); let m = 20 * Math.log10(fi / x); for (const q of z) if (x > q) m += 20 * Math.log10(x / q); for (const q of p) if (x > q) m -= 20 * Math.log10(x / q); as.push(m); }
    const V = [{ x: z[0], t: "f_{z1}", side: "l", dy: 172 }, { x: z[1], t: "f_{z2}", dy: 172 }, { x: p[0], t: "f_{p1}", side: "l", dy: 172 }, { x: p[1], t: "f_{p2}", dy: 172 }], Xx = { x: 46, w: 408, xlog: true, X: [30, 1e5], xt: [100, 1e3, 1e4, 1e5] };
    return stack(L("ขนาดและเฟสของตัวชดเชย Type III พร้อมเส้นกำกับ", "Magnitude and phase of a Type III compensator with asymptotes"), 470, 420, [
      { ...Xx, y: 26, h: 180, Y: [-10, 40], xf: null, yt: [0, 10, 20, 30, 40], title: "|G_c| (dB)", series: [{ x: f, y: as, c: "s4", w: 1.8, dash: true }, { x: f, y: g, c: "s1", w: 2.8 }], vl: V, tx: [{ x: 95, y: 24, t: "−20 dB/dec", c: "s4" }, { x: 1500, y: 1, t: "+20 dB/dec", c: "s4" }] },
      { ...Xx, y: 242, h: 138, Y: [-90, 90], yt: [-90, -45, 0, 45, 90], title: L("เฟสของ G_c ไม่รวมการกลับเฟสของออปแอมป์ (°)", "Phase of G_c without the op-amp inversion (°)"), xlab: L("ความถี่ (Hz)", "Frequency (Hz)"), series: [{ x: f, y: ph, c: "s1", w: 2.8 }], hl: [{ y: 0 }], vl: [{ x: 5000, t: L("ที่ 5 kHz: ", "at 5 kHz: ") + "+" + Math.round(X.arg(B.gc(n, 2 * Math.PI * 5000))) + "°", side: "l", dy: 20 }] },
    ]);
  },
  "bc-vmc-loop": () => bode("vmc", "T", { side: "l", tx: [{ x: 26, y: 47, t: "T", c: "s1", dy: -4 }, { x: 26, y: 8, t: "v_o/v_c", c: "s4" }, { x: 60, y: 26, t: "G_c", c: "s4", dy: 16 }] }),
  "bc-vmc-step": () => steps("vmc", [[-120, 120], [-100, -50, 0, 50, 100]], [[-120, 120], [-100, -50, 0, 50, 100]]),

  // ------------------------------------------------------------------ 3. peak current mode
  "bc-pcmc-ckt"() {
    let s = power(true) + wire([470, 44], [470, 298]) + amp(138, 168, { type: 2 });
    s += wire([246, 54], [246, 166], [170, 166]) + head(170, 166, "l") + sum(160, 166) + T(160, 170.5, "+", "bc-sg", "middle") + T(238, 158, "R_i·i_L", "bc-nm", "end") + wire([160, 176], [160, 292], [146, 292]);
    s += saw(108, 170) + wire([137, 166], [150, 166]) + head(150, 166, "r") + T(118, 188, "S_e·t", "bc-nm", "middle");
    s += wire([174, 314], [146, 314]) + T(164, 332, "v_c", "lbl", "middle") + cmpL(146, 303, "+", "−") + wire([104, 303], [94, 303], [94, 250]) + head(94, 250, "u");
    s += box(52, 206, 56, 44, "") + T(94, 244, "R", "bc-nm", "middle") + T(66, 244, "S", "bc-nm", "middle") + T(80, 222, "Q", "bc-nm", "middle") + wire([80, 206], [80, 72]) + wire([66, 278], [66, 250]) + head(66, 250, "u") + T(60, 293, "clock f_s", "bc-nm", "middle");
    return svg(490, 400, L("วงจรควบคุมกระแสพีกของบั๊กคอนเวอร์เตอร์ ตัวชดเชย Type II", "Buck converter with peak current mode control and a Type II compensator"), s, "bk-sch bc-sch");
  },
  "bc-pcmc-geom"() {
    const q = q0, Ts = 20, Dt = q.D * Ts, lo = q.Ri * (q.Io - q.dI / 2), hi = q.Ri * (q.Io + q.dI / 2), vc = hi + q.Se * q.D * q.Ts, x = [], a = [], l = [], r = [];
    for (let k = 0; k < 2; k++) { x.push(k * Ts, k * Ts + Dt, (k + 1) * Ts); a.push(lo, hi, lo); }
    const lx = [0, Ts, NaN, Ts, 2 * Ts], ly = [vc, vc - q.Se * q.Ts, NaN, vc, vc - q.Se * q.Ts];
    return stack(L("เรขาคณิตของการตัดกระแสพีก", "Geometry of the peak-current comparison"), 470, 282, [{ x: 46, y: 26, w: 408, h: 210, X: [0, 40], Y: [0.62, 1.06], xt: [0, 10, 20, 30, 40], yt: [0.7, 0.8, 0.9, 1], title: L("กระแสที่วัดได้กับเส้นปิดสวิตช์ (V)", "Sensed current and the turn-off line (V)"), xlab: L("เวลา (µs)", "Time (µs)"), bands: [{ x0: 0, x1: Dt, c: "on" }, { x0: Ts, x1: Ts + Dt, c: "on" }],
      series: [{ x: lx, y: ly, c: "s4", dash: true }, { x, y: a, c: "s2", w: 2.8 }, { x: [0, 40], y: [vc, vc], c: "s4" }], hl: [{ y: q.Ri * q.Io }], pts: [{ x: Dt, y: hi, c: "s2" }, { x: Ts + Dt, y: hi, c: "s2" }],
      tx: [{ x: 20.5, y: vc, t: "v_c", c: "s4", dy: -6 }, { x: 13.4, y: vc - q.Se * 13.4e-6, t: "v_c − S_e·t", c: "s4", dy: -8, a: "start" }, { x: 5.4, y: 0.77, t: L("ลาด +S_n", "slope +S_n"), c: "s2", dx: 4, dy: 12 }, { x: 15.6, y: 0.69, t: L("ลาด −S_f", "slope −S_f"), c: "s2", a: "end" }, { x: 39.6, y: q.Ri * q.Io, t: "R_i·⟨i_L⟩", c: "s4", a: "end", dy: 16 }] }]);
  },
  "bc-pcmc-sub"() {
    const Vo = 5, m2 = 5e4, m1 = 4e4, Ri = 0.4, Ts = 20e-6, Dd = Vo / 9, dI = m1 * Dd * Ts, n = 8;
    const run = (k, dev) => { const Se = k * Ri * m2, vc = Ri * (2 + dI / 2) + Se * Dd * Ts, t = [0], y = [2 - dI / 2 + dev]; let i = y[0]; for (let c = 0; c < n; c++) { const on = Math.min(0.95 * Ts, Math.max(0, (vc - Ri * i) / (Ri * m1 + Se))); t.push((c * Ts + on) * 1e6); y.push(i + m1 * on); i += m1 * on - m2 * (Ts - on); t.push((c + 1) * Ts * 1e6); y.push(i); } return { t, y }; };
    const pn = (y, k, title, tx, xlab) => { const a = run(k, 0), b = run(k, 0.1); return { x: 46, y, w: 408, h: 150, X: [0, 160], Y: [1.15, 2.4], xt: [0, 20, 40, 60, 80, 100, 120, 140, 160], yt: [1.2, 1.4, 1.6, 1.8, 2, 2.2], xf: xlab ? undefined : null, title, xlab, series: [{ x: a.t, y: a.y, c: "s4", w: 1.8 }, { x: b.t, y: b.y, c: "s2", w: 2.6 }], tx }; };
    return stack(L("กระแสตัวเหนี่ยวนำหลังถูกผลัก เมื่อไม่มีและมีแรมป์ชดเชย", "Inductor current after a push, without and with slope compensation"), 470, 412, [
      pn(26, 0, L("V_{in} = 9 V ไม่มีแรมป์: i_L (A)", "V_{in} = 9 V, no ramp: i_L (A)"), [{ x: 6, y: 1.22, t: L("ความคลาดเคลื่อนคูณ −1.25 ทุกคาบ", "the error is multiplied by −1.25 every cycle"), c: "s2" }]),
      pn(218, 0.5, L("V_{in} = 9 V, S_e = 0.5 S_f: i_L (A)", "V_{in} = 9 V, S_e = 0.5 S_f: i_L (A)"), [{ x: 6, y: 1.22, t: L("คูณ −0.38 ทุกคาบ หายไปใน 4 คาบ", "multiplied by −0.38 every cycle, gone in 4 cycles"), c: "s2" }], L("เวลา (µs)", "Time (µs)")),
    ]);
  },
  "bc-pcmc-se"() {
    const x = [], y = [], g = (k) => B.norm({ Se: k * 20e3 }); for (let k = 0; k <= 200; k += 1) { x.push(k); y.push(dB(B.at(g(k / 100), "pcmc", D.pcmc, 500).GvgCl)); }
    const pts = [0, 10, 20, 30, 40, 50, 60, 70, 80, 100, 125, 150, 200].map((k) => ({ x: k, y: once("se" + k, () => B.measure({ Se: k * 200 }, "pcmc", D.pcmc, 500, "Gvg")).mag, c: "s3" }));
    return stack(L("ผลของแรมป์ชดเชยต่อการส่งผ่านจากอินพุตไปขาออก", "Effect of slope compensation on the line-to-output response"), 470, 262, [{ x: 46, y: 26, w: 408, h: 190, X: [0, 200], Y: [-115, -45], xt: [0, 25, 50, 75, 100, 125, 150, 175, 200], yt: [-110, -100, -90, -80, -70, -60, -50], title: L("|v_o/v_{in}| ที่ 500 Hz เมื่อปิดลูปครบ (dB)", "|v_o/v_{in}| at 500 Hz with all loops closed (dB)"), xlab: L("S_e เป็น % ของ S_f", "S_e as a percentage of S_f"), series: [{ x, y, c: "s2", w: 2.8 }], pts, tx: [{ x: 104, y: -100, t: L("เส้น: สูตร", "line: formula"), c: "s2" }, { x: 104, y: -108, t: L("จุด: วัดจากวงจรสวิตชิ่ง", "dots: switching circuit"), c: "s4" }] }]);
  },
  "bc-pcmc-plant"() {
    const S = [[0.15, "s4", true], [0.5, "s2", false], [1.5, "s4", false]].map(([k, c, dash]) => ({ k, c, dash, w: freq("pcmc", ["Gvc"], { p: { Vin: 10, Se: k * 20e3 } }) })), M = meas("pcmc", "Gvc", [100, 250, 500, 1000, 2500, 5000, 10000, 16667], { p: { Vin: 10 } });
    const ref = (f) => X.arg(B.at(B.norm({ Vin: 10 }), "pcmc", D.pcmc, f).Gvc);
    return stack(L("ผลตอบสนองจาก v_c ไป v_o ของโหมดกระแสพีกที่ V_in 10 V", "Control-to-output response in peak current mode at Vin 10 V").replace("V_in", "Vin").replace(/_/g, ""), 470, 420, [
      { ...XF, y: 26, h: 180, Y: [-40, 25], xf: null, yt: [-40, -20, 0, 20], title: L("|v_o/v_c| ที่ V_{in} = 10 V (dB)", "|v_o/v_c| at V_{in} = 10 V (dB)"), series: S.map((q) => ({ x: q.w.f, y: q.w.Gvc.mag, c: q.c, dash: q.dash, w: q.c === "s2" ? 2.8 : 1.8 })), pts: M.map((m) => ({ x: m.f, y: m.mag, c: "s3" })), vl: [{ x: 133, t: L("ขั้วโหลด", "load pole"), dy: 172 }, { x: 8466, t: L("ศูนย์ ESR", "ESR zero"), side: "l", dy: 172 }], tx: [{ x: 1100, y: 12, t: L("ประ: S_e = 0.15 S_f", "dashed: S_e = 0.15 S_f"), c: "s4" }, { x: 1100, y: 6, t: L("ส้ม: 0.5 S_f · เทา: 1.5 S_f", "orange: 0.5 S_f, gray: 1.5 S_f"), c: "s4" }] },
      { ...XF, y: 242, h: 138, Y: [-225, 0], yt: [-180, -135, -90, -45, 0], title: L("เฟส (°)", "Phase (°)"), xlab: L("ความถี่ (Hz)", "Frequency (Hz)"), series: S.map((q) => ({ x: q.w.f, y: q.w.Gvc.ph, c: q.c, dash: q.dash, w: q.c === "s2" ? 2.8 : 1.8 })), pts: M.map((m) => ({ x: m.f, y: wrapPh(m.ph, ref(m.f)), c: "s3" })), tx: [{ x: 26, y: -200, t: L("จุดเขียว: วัดจากวงจรสวิตชิ่ง", "green dots: measured on the switching circuit"), c: "s4" }] },
    ]);
  },
  "bc-pcmc-loop": () => bode("pcmc", "T", { side: "l", ym: [-40, 80], yt: [-40, -20, 0, 20, 40, 60, 80], tx: [{ x: 60, y: 60, t: "T", c: "s2" }, { x: 26, y: 9, t: "v_o/v_c", c: "s4" }, { x: 60, y: 34, t: "G_c", c: "s4", dy: 16 }] }),
  "bc-pcmc-step": () => steps("pcmc", [[-120, 120], [-100, -50, 0, 50, 100]], [[-4, 4], [-4, -2, 0, 2, 4]]),

  // ------------------------------------------------------------------ 4. average current mode
  "bc-acmc-ckt"() {
    let s = power(true) + wire([470, 44], [470, 530]) + amp(108, 168, { type: 2, Rb: null, vref: "", names: { R1: "R_{c1}", R2: "R_{c2}", C1: "C_{c1}", C2: "C_{c2}" } }) + amp(138, 400, { type: 2 });
    s += wire([246, 54], [246, 160], [440, 160], [440, 298]) + T(434, 178, "R_i·i_L", "bc-nm", "end");
    s += wire([144, 314], [130, 314]) + cmpL(130, 325, "+", "−") + T(140, 304, "v_{ci}", "lbl", "middle") + wire([130, 336], [140, 336], [140, 352]) + saw(127, 366) + T(140, 384, L("แรมป์ V_M", "ramp V_M"), "bc-nm", "middle") + wire([88, 325], [80, 325], [80, 72]) + T(72, 236, "d", "lbl", "end");
    s += wire([174, 546], [174, 402], [262, 402], [262, 330]) + T(182, 396, "v_c", "lbl");
    s += T(344, 236, L("ตัวขยายกระแส", "current amplifier"), "bc-nm", "middle") + T(400, 470, L("ตัวขยายแรงดัน", "voltage amplifier"), "bc-nm", "middle");
    return svg(490, 620, L("วงจรควบคุมกระแสเฉลี่ยของบั๊กคอนเวอร์เตอร์ มีตัวขยายสองตัว", "Buck converter with average current mode control: two amplifiers"), s, "bk-sch bc-sch");
  },
  "bc-acmc-slope"() {
    // flat current amplifiers (pole at 10 fs) so that the straight edges can be compared with the ramp
    const mk = (G) => ({ ci: { type: 2, R1: 1e4, R2: G * 1e4, C1: 1 / (2 * Math.PI * 400 * G * 1e4), C2: 1 / (2 * Math.PI * 5e5 * G * 1e4) }, ea: D.acmc.ea }), lim = B.ciGainMax(q0);
    const pn = (y, G, title, xlab) => pwm(y, "acmc", [0, 2.8], [0, 1, 2], title, (v, t) => [{ x: t, y: v.ramp, c: "s4" }, { x: t, y: v.vci, c: "s5", w: 2.6 }], [], xlab, { w: wave("acmc", { comp: mk(G) }), h: 150 });
    return stack(L("ขีดจำกัดความชันของตัวขยายกระแส", "Slope limit of the current amplifier"), 470, 412, [
      pn(26, 2.62, L("อัตราขยาย 2.62: ช่วงสวิตช์ดับ v_{ci} ขึ้น 53 mV/µs แรมป์ขึ้น 125 (V)", "Gain 2.62: with the switch off, v_{ci} rises 53 mV/µs, the ramp 125 (V)")),
      pn(218, lim, L(`อัตราขยาย ${lim.toFixed(2)}: v_{ci} ขึ้นขนานกับแรมป์ = ขีดจำกัด (V)`, `Gain ${lim.toFixed(2)}: v_{ci} rises parallel to the ramp = the limit (V)`), L("เวลา (µs) · แถบสี = สวิตช์นำ", "Time (µs), shaded = switch on")),
    ]);
  },
  "bc-acmc-inner": () => bode("acmc", "Ti", { side: "l", ym: [-20, 80], yt: [-20, 0, 20, 40, 60, 80], tx: [{ x: 60, y: 41, t: "T_i", c: "s5" }] }),
  "bc-acmc-loop": () => bode("acmc", "T", { side: "l", ym: [-40, 60], tx: [{ x: 60, y: 47, t: "T", c: "s5", dx: 6 }, { x: 26, y: 9, t: "v_o/v_c", c: "s4" }, { x: 60, y: 22, t: "G_c", c: "s4", dy: 8 }] }),
  "bc-acmc-ratio"() {
    const F = [1000, 1600, 2500, 3500, 4000, 5000, 6250, 8333], R = F.map((fc) => once("rt" + fc, () => { const c = B.design({}, "acmc", { fc }), g = B.margins(q0, "acmc", c), m = B.measure({}, "acmc", c, fc, "T"), a = B.at(q0, "acmc", c, m.f).T, r = B.simulate({ p: { R: 10 }, mode: "acmc", comp: c, tEnd: 4e-3, settle: 300, events: [{ t: 1e-3, R: 2.5 }] }); return { r: g.fc / 8000, pm: g.pm, mp: g.pm + wrapPh(m.ph, X.arg(a)) - X.arg(a), dv: -B.transient(r, 1e-3, 4e-3, 0.05, 5).dv * 1e3 }; }));
    const fx = [], fy = []; for (let f = 800; f <= 8800; f += 200) { const c = B.design({}, "acmc", { fc: f }); fx.push(f / 8000); fy.push(B.margins(q0, "acmc", c).pm); }
    return stack(L("ผลของอัตราส่วนความถี่ครอสโอเวอร์วงแรงดันต่อวงกระแส", "Effect of the ratio of voltage-loop to current-loop crossover"), 470, 412, [
      { x: 46, y: 26, w: 408, h: 150, X: [0, 1.1], Y: [0, 100], xf: null, xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 20, 40, 60, 80, 100], title: L("เฟสมาร์จินของวงแรงดัน (°)", "Phase margin of the voltage loop (°)"), series: [{ x: fx, y: fy, c: "s5", w: 2.8 }], pts: R.map((a) => ({ x: a.r, y: a.mp, c: "s3" })), hl: [{ y: 45, t: "45°" }], tx: [{ x: 0.03, y: 12, t: L("เส้น: สูตร · จุด: วัดจากวงจรสวิตชิ่ง", "line: formula, dots: measured on the switching circuit"), c: "s4" }] },
      { x: 46, y: 214, w: 408, h: 150, X: [0, 1.1], Y: [0, 360], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 100, 200, 300], title: L("แรงดันตกเมื่อโหลดเพิ่ม 1.5 A (mV)", "Dip when the load rises by 1.5 A (mV)"), xlab: "f_{cv}/f_{ci}", series: [{ x: R.map((a) => a.r), y: R.map((a) => a.dv), c: "s5", w: 2 }], pts: R.map((a) => ({ x: a.r, y: a.dv, c: "s5" })) },
    ]);
  },
  "bc-acmc-limit"() {
    const r = once("limit", () => B.simulate({ p: { vcLim: 1 }, mode: "acmc", comp: D.acmc, tEnd: 8e-3, settle: 200, events: [{ t: 1e-3, R: 1 }, { t: 4e-3, R: 2.5 }] })), x = ms(r);
    const S = { x: 46, w: 408, X: [-0.5, 7], xt: [0, 1, 2, 3, 4, 5, 6, 7] };
    return stack(L("การจำกัดกระแสเมื่อโหลดเกิน", "Current limiting under overload"), 470, 332, [
      { ...S, y: 26, h: 110, Y: [0, 3.4], xf: null, yt: [0, 1, 2, 3], title: L("i_L เฉลี่ยรายคาบ (A)", "i_L, cycle average (A)"), series: [{ x, y: r.iL, c: "s5", w: 2.8 }], hl: [{ y: 2.5, t: L("ขีดจำกัด 1.0 V / 0.4 V/A = 2.5 A", "limit 1.0 V / 0.4 V/A = 2.5 A") }], vl: [{ x: 0 }, { x: 3 }] },
      { ...S, y: 174, h: 110, Y: [0, 6], yt: [0, 1, 2, 3, 4, 5], title: "v_o (V)", xlab: L("เวลา (ms)", "Time (ms)"), series: [{ x, y: r.vo, c: "s5", w: 2.8 }], vl: [{ x: 0, t: L("โหลด 1 Ω", "1 Ω load"), dy: 102 }, { x: 3, t: L("กลับเป็น 2.5 Ω", "back to 2.5 Ω"), dy: 102 }] },
    ]);
  },
  "bc-acmc-step": () => steps("acmc", [[-240, 240], [-200, -100, 0, 100, 200]], [[-24, 24], [-20, -10, 0, 10, 20]]),

  // ------------------------------------------------------------------ 5. comparison and checks
  "bc-cmp-load"() {
    const S = (k) => ["vmc", "pcmc", "acmc"].map((m) => { const r = sim(m, "load"); return { x: ms(r), y: k === "v" ? mv(r) : r.iL, c: C[m], w: 2.6 }; }), Q = { x: 46, w: 408, X: [-0.2, 4], xt: [0, 1, 2, 3, 4] };
    return stack(L("ผลโหลดสเต็ปของสามวิธี", "Load step with the three methods"), 470, 382, [
      { ...Q, y: 26, h: 170, Y: [-200, 200], xf: null, yt: [-200, -100, 0, 100, 200], title: L("โหลด 0.5 → 2 → 0.5 A: v_o − 5 V (mV)", "Load 0.5 → 2 → 0.5 A: v_o − 5 V (mV)"), series: S("v"), hl: [{ y: 50, t: L("+1 %", "+1%"), left: 1 }, { y: -50, t: L("−1 %", "−1%"), dy: 12 }], tx: [{ x: 0.25, y: -160, t: "ACMC −170", c: "s5" }, { x: 0.95, y: -95, t: "VMC −80 · PCMC −83", c: "s4" }] },
      { ...Q, y: 234, h: 100, Y: [0, 2.6], yt: [0, 0.5, 1, 1.5, 2, 2.5], title: L("i_L เฉลี่ยรายคาบ (A)", "i_L, cycle average (A)"), xlab: L("เวลา (ms)", "Time (ms)"), series: S("i") },
    ]);
  },
  "bc-cmp-line"() {
    const S = ["vmc", "pcmc", "acmc"].map((m) => { const r = sim(m, "line"); return { x: ms(r), y: mv(r), c: C[m], w: 2.6 }; });
    return stack(L("ผลไลน์สเต็ปของสามวิธี", "Line step with the three methods"), 470, 262, [{ x: 46, y: 26, w: 408, h: 190, X: [-0.2, 5], Y: [-90, 90], xt: [0, 1, 2, 3, 4, 5], yt: [-80, -40, 0, 40, 80], title: L("V_{in} 12 → 15 → 12 V: v_o − 5 V (mV)", "V_{in} 12 → 15 → 12 V: v_o − 5 V (mV)"), xlab: L("เวลา (ms)", "Time (ms)"), series: S, hl: [{ y: 50, t: L("+1 %", "+1%") }, { y: -50, t: L("−1 %", "−1%"), dy: 12, left: 1 }], tx: [{ x: 0.42, y: 60, t: "VMC +67", c: "s1" }, { x: 0.62, y: 24, t: "ACMC +18", c: "s5", dx: 26 }, { x: 1.15, y: -14, t: "PCMC +0.9", c: "s2" }] }]);
  },
  "bc-phase"() {
    const ph = []; for (let k = 0; k <= 20; k++) ph.push(k / 20);
    const R = ["vmc", "pcmc", "acmc"].map((m) => ({ m, y: ph.map((k) => once("ph" + m + k, () => -B.transient(B.simulate({ p: { R: 10 }, mode: m, comp: D[m], tEnd: 3e-3, settle: 300, events: [{ t: 1e-3 + k * 2e-5, R: 2.5 }] }), 1e-3, 3e-3, 0.05, 5).dv * 1e3)) }));
    return stack(L("แรงดันตกขึ้นกับจังหวะที่โหลดเปลี่ยนภายในคาบ", "The dip depends on when in the cycle the load changes"), 470, 262, [{ x: 46, y: 26, w: 408, h: 190, X: [0, 1], Y: [0, 200], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [0, 50, 100, 150, 200], title: L("แรงดันตก เฉลี่ยรายคาบ (mV)", "Dip, cycle average (mV)"), xlab: L("จังหวะที่โหลดเปลี่ยน (ส่วนของคาบ, 0 = สวิตช์เริ่มนำ)", "Moment of the step (fraction of the cycle, 0 = switch turns on)"), series: R.map((r) => ({ x: ph, y: r.y, c: C[r.m], w: 2.6 })), tx: [{ x: 0.03, y: 178, t: "ACMC", c: "s5" }, { x: 0.03, y: 97, t: "PCMC", c: "s2" }, { x: 0.12, y: 58, t: "VMC", c: "s1" }] }]);
  },
  "bc-valid"() {
    const S = [], T0 = (i) => (NG.t0 + (i + 0.5) * NG.Ts - NG.step) * 1e3;
    for (const m of ["vmc", "pcmc", "acmc"]) { const r = sim(m, "load"), y = NG.vo[m + "_load"].map((v) => (v - 5) * 1e3); S.push({ x: ms(r), y: mv(r), c: C[m], w: 2.4 }); S.pts = (S.pts || []).concat(y.map((v, i) => ({ x: T0(i), y: v, c: C[m], r: 2.6 })).filter((p, i) => p.x > -0.1 && p.x < 0.9 && i % 2 === 0)); }
    return stack(L("เทียบโปรแกรมบนเว็บกับ ngspice", "The program on this site against ngspice"), 470, 262, [{ x: 46, y: 26, w: 408, h: 190, X: [-0.1, 0.9], Y: [-200, 40], xt: [0, 0.2, 0.4, 0.6, 0.8], yt: [-200, -150, -100, -50, 0], title: L("โหลดเพิ่ม: v_o − 5 V (mV)", "Load up: v_o − 5 V (mV)"), xlab: L("เวลา (ms) · เส้น = โปรแกรมบนเว็บ จุด = ngspice", "Time (ms); lines = this site, dots = ngspice"), series: S, pts: S.pts, tx: [{ x: 0.2, y: -140, t: "ACMC", c: "s5", dx: 8 }, { x: 0.17, y: 16, t: "VMC", c: "s1" }, { x: 0.02, y: -96, t: "PCMC", c: "s2", dx: 34, dy: 8 }] }]);
  },

  // ------------------------------------------------------------------ article: the current source at the load (src/pages/(en/)blog/buck-converter-load-current-source.html)
  "bc-iz-ckt"() {
    const t = 74, g = 196, grp = (x, w, v) => `<rect x="${x}" y="34" width="${w}" height="178" rx="10" style="stroke:var(${v});stroke-width:1.6;stroke-dasharray:6 5"/>`; let s = grp(14, 276, "--accent") + grp(310, 146, "--signal");
    s += T(16, 25, L("คอนเวอร์เตอร์: แหล่งจ่ายแรงดันของเรา", "converter: our voltage source"), "lbl") + T(312, 25, L("โหลด", "load"), "lbl2");
    s += wire([56, 117], [56, t], [92, t]) + src(56, 135, 18) + T(56, 132, "+", "", "middle") + T(56, 146, "−", "", "middle") + wire([56, 153], [56, g]) + T(82, 140, "d·v_{in}", "lbl") + box(92, 56, 122, 36, "Z_L = r_L + sL") + T(153, 110, "i_L →", "bc-nm", "middle");
    s += wire([214, t], [426, t], [426, 117]) + dot(252, t) + wire([252, t], [252, 96]) + capV(252, 96) + wire([252, 103], [252, 120]) + resV(252, 120) + wire([252, 160], [252, g]) + T(268, 105, "C", "bc-nm") + T(265, 145, "r_C", "bc-nm");
    s += dot(300, t) + T(300, 62, "v_o", "lbl2", "middle") + dot(346, t) + wire([346, t], [346, 115]) + resV(346, 115) + wire([346, 155], [346, g]) + T(361, 140, "R", "bc-nm") + src(426, 135, 18) + wire([426, 125], [426, 139]) + head(426, 147, "d") + wire([426, 153], [426, g]) + T(402, 140, "i_z", "lbl2", "end");
    s += wire([56, g], [426, g]) + dot(252, g) + dot(346, g) + gnd(152, g) + T(346, 230, L("โหลดเดิม", "present load"), "bc-nm", "middle") + T(426, 230, L("ดึงเพิ่ม", "extra"), "bc-nm", "middle");
    return svg(470, 240, L("แบบจำลองเฉลี่ยของบั๊ก แยกคอนเวอร์เตอร์ออกจากโหลด โหลดคือ R ขนานกับแหล่งกระแส iz", "Averaged buck converter model with the converter and the load marked; the load is R in parallel with the current source iz"), s, "bk-sch bc-sch");
  },
  "bc-iz-step"() {
    const go = (k, ev, open) => once("iz" + k, () => B.simulate({ p: { R: 10 }, mode: "vmc", comp: D.vmc, ...(open ? { duty: B.norm({ R: 10 }).D } : {}), settle: 300, tEnd: 9e-3, events: [{ t: 1e-3, ...ev }] }));
    const R = [go("Rc", { R: 2.5 }), go("Ro", { R: 2.5 }, 1)], I = [go("Ic", { Iz: 1.5 }), go("Io", { Iz: 1.5 }, 1)], dip = (r) => (-mv(r).filter((v, i) => r.t[i] >= 1e-3).reduce((a, b) => Math.min(a, b), 0)).toFixed(0);
    const pn = (i, y, h, X, xt, Y, yt, title, tx) => ({ x: 46, y, w: 408, h, X, Y, xt, yt, title, xlab: L("เวลาหลังโหลดเปลี่ยน (ms)", "Time after the load change (ms)"), series: [{ x: ms(R[i]), y: mv(R[i]), c: "s4", w: 4.6 }, { x: ms(I[i]), y: mv(I[i]), c: "s1", w: 2.2, dash: true }], tx });
    return stack(L("เปลี่ยนตัวต้านทานโหลดจริง เทียบกับใส่แหล่งกระแส 1.5 A", "Changing the load resistor compared with adding a 1.5 A current source"), 470, 452, [
      pn(0, 26, 156, [-0.1, 1.2], [0, 0.2, 0.4, 0.6, 0.8, 1], [-100, 40], [-80, -40, 0, 40], L("ปิดลูป: v_o − 5 V (mV)", "Loop closed: v_o − 5 V (mV)"), [{ x: 0.17, y: -58, t: L("เส้นเทา: เปลี่ยน R 10 → 2.5 Ω ตก " + dip(R[0]) + " mV", "gray: R 10 → 2.5 Ω, dips " + dip(R[0]) + " mV"), c: "s4" }, { x: 0.17, y: -78, t: L("เส้นประ: R 10 Ω + i_z 1.5 A ตก " + dip(I[0]) + " mV", "dashed: R 10 Ω + i_z 1.5 A, dips " + dip(I[0]) + " mV"), c: "s1" }]),
      pn(1, 256, 156, [-0.4, 7], [0, 1, 2, 3, 4, 5, 6, 7], [-720, 420], [-600, -300, 0, 300], L("ดิวตี้คงที่: v_o − 5 V (mV)", "Fixed duty cycle: v_o − 5 V (mV)"), [{ x: 2.9, y: -480, t: L("เส้นเทา: ตก " + dip(R[1]) + " mV", "gray: dips " + dip(R[1]) + " mV"), c: "s4" }, { x: 2.9, y: -620, t: L("เส้นประ: ตก " + dip(I[1]) + " mV", "dashed: dips " + dip(I[1]) + " mV"), c: "s1" }]),
    ]);
  },
};

// ================================================================================================ runner
const all = process.argv.includes("--all"), files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (f.endsWith(".html")) files.push(f); } })(path.join(ROOT, "src/pages"));
let n = 0; const unknown = new Set(), used = new Set();
for (const f of files) {
  const src = fs.readFileSync(f, "utf8"); if (!/<!--(FIG:bc-|CODE:(vmc|pcmc|acmc)-->)/.test(src)) continue;
  EN = /[\\/]en[\\/]/.test(path.relative(path.join(ROOT, "src"), f));
  panel.n = 0;
  const out = src.replace(/<!--FIG:(bc-[\w-]+)-->([\s\S]*?)<!--\/FIG-->/g, (m, k, body) => { used.add(k); if (!FIGS[k]) { unknown.add(k); return m; } if (body && !all) return m; return `<!--FIG:${k}-->${FIGS[k]()}<!--/FIG-->`; })
    .replace(/<!--CODE:(vmc|pcmc|acmc)-->[\s\S]*?<!--\/CODE-->/g, (_, m) => `<!--CODE:${m}--><pre class="code">${B.pyscript({}, m, D[m]).trimEnd().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre><!--/CODE-->`);
  if (out !== src) { fs.writeFileSync(f, out); n++; console.log("updated", path.relative(ROOT, f)); }
}
if (unknown.size) { console.log("unknown bc keys:", [...unknown].join(", ")); process.exitCode = 1; }
const idle = Object.keys(FIGS).filter((k) => !used.has(k)); if (idle.length) console.log("not used on any page:", idle.join(", "));
console.log(n, "file(s) updated");
if (process.argv.includes("--preview")) { // all figures on one page, both languages: node scripts/buck_ctl_figs.mjs --preview out.html
  let h = "";
  for (const k of Object.keys(FIGS)) for (EN of [false, true]) h += `<figure class="bk-fig-static bc-fig" id="${k}${EN ? "-en" : ""}">${FIGS[k]()}<figcaption>${k} ${EN ? "EN" : "TH"}</figcaption></figure>`;
  fs.writeFileSync(process.argv[process.argv.indexOf("--preview") + 1], `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/site.css"></head><body><main class="wrap"><article class="lesson">${h}</article></main></body></html>`);
}
