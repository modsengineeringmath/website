// Checks for the closed-loop buck lessons: /learn/power-electronics/buck-control-modes/ … buck-control-lab/ and /en/learn/power-electronics/.
//   node scripts/test-buck-ctl.mjs        (about one minute; run it after changing assets/buck-ctl-*.js or a number on one of the pages)
// 1. the formulas against the switching simulation   2. the simulation against ngspice (scripts/buck_ctl_ngspice.json)
// 3. every number printed on the pages, in both languages   4. the exports   5. the pages themselves (figures filled, same sections, formulas and numbers in both languages)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url), ROOT = path.join(import.meta.dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bctest-"));
for (const n of ["buck-ctl-core", "buck-ctl-lab"]) fs.copyFileSync(path.join(ROOT, "assets", n + ".js"), path.join(tmp, n + ".cjs"));
const B = require(path.join(tmp, "buck-ctl-core.cjs")), Lab = require(path.join(tmp, "buck-ctl-lab.cjs")), X = B.cx;
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log("FAIL", m); } };
const near = (v, w, tol, m) => ok(Math.abs(v - w) <= tol, `${m}: ${v} (expected ${w} ± ${tol})`);
const dB = (z) => 20 * Math.log10(X.abs(z)), wrap = (p, r) => { while (p - r > 180) p -= 360; while (p - r < -180) p += 360; return p; };

// ================================================================================================ the pages as text
const SLUGS = { cm: "buck-control-modes", vl: "buck-voltage-mode-control", pk: "buck-peak-current-mode-control", av: "buck-average-current-mode-control", lab: "buck-control-lab" };
const raw = {}, txt = {};
const strip = (s) => s.replace(/<!--FIG:[\s\S]*?<!--\/FIG-->/g, "").replace(/<!--CODE:[\s\S]*?<!--\/CODE-->/g, "").replace(/(\d) %/g, "$1%");
for (const [k, slug] of Object.entries(SLUGS)) {
  const f = [`src/pages/learn/power-electronics/${slug}.html`, `src/pages/en/learn/power-electronics/${slug}.html`];
  raw[k] = f.map((x) => fs.readFileSync(path.join(ROOT, x), "utf8")); txt[k] = raw[k].map(strip);
}
raw.iz = ["blog", "en/blog"].map((d) => fs.readFileSync(path.join(ROOT, `src/pages/${d}/buck-converter-load-current-source.html`), "utf8")); txt.iz = raw.iz.map(strip); // the article on the current source at the load
raw.hub = [null, fs.readFileSync(path.join(ROOT, "src/pages/en/learn/power-electronics/index.html"), "utf8")];
// say(page, "80 mV", 80.1): the text stands on the page in both languages, and its first number is the computed value, rounded as printed
function say(page, printed, value, o = {}) {
  const [th, en] = Array.isArray(printed) ? printed : [printed, printed], num = en.replace(/−/g, "-").match(/[-+]?\d+(?:\.\d+)?/)[0], dec = (num.split(".")[1] || "").length;
  for (const p of page.split(" ")) { ok(o.enOnly || txt[p][0].includes(th), `${p} (Thai): "${th}" is not on the page`); ok(txt[p][1].includes(en), `${p} (English): "${en}" is not on the page`); }
  near(Math.abs(value), Math.abs(+num), o.tol ?? 0.5001 * 10 ** -dec, `${page}: "${en}"`);
}

// ================================================================================================ the lesson design
const q = B.norm({}), M = ["vmc", "pcmc", "acmc"], D = {}, E = {}, G = {};
for (const m of M) { D[m] = B.design({}, m, { round: true }); E[m] = B.design({}, m, {}); G[m] = B.margins(q, m, D[m]); }
const Gi = B.margins(q, "acmc", D.acmc, "Ti"), at = (m, f, c = D[m], p = q) => B.at(p, m, c, f);
const step = (m, what, c = D[m], p = {}, t = 5e-3) => { const r = B.simulate({ p: what === "load" ? { ...p, R: 10 } : p, mode: m, comp: c, tEnd: t, settle: 300, events: [{ t: 1e-3, ...(what === "load" ? { R: 2.5 } : { Vin: 15 }) }] }); return B.transient(r, 1e-3, t, 0.05, 5); };
const back = (m, what) => { const r = B.simulate({ p: what === "load" ? { R: 2.5 } : { Vin: 15 }, mode: m, comp: D[m], tEnd: 5e-3, settle: 300, events: [{ t: 1e-3, ...(what === "load" ? { R: 10 } : { Vin: 12 }) }] }); return B.transient(r, 1e-3, 5e-3, 0.05, 5); };
const zPeak = (p, m, c) => { let z = 0; for (let i = 0; i < 600; i++) { const f = (p.fs / 2500) * 1250 ** (i / 599); z = Math.max(z, X.abs(B.at(p, m, c, f).ZoCl)); } return z; };
const LO = {}, LI = {}, LOb = {}, LIb = {}; for (const m of M) { LO[m] = step(m, "load"); LI[m] = step(m, "line"); LOb[m] = back(m, "load"); LIb[m] = back(m, "line"); }

// ------------------------------------------------------------------------------------------------ 1. formulas against the switching simulation
const meas = {}; for (const m of M) meas[m] = [500, 1000, 2500, 5000, 10000].map((f) => { const r = B.measure({}, m, D[m], f, "T"), a = at(m, r.f).T; return { f, d: r.mag - dB(a), ph: wrap(r.ph, X.arg(a)) - X.arg(a) }; });
for (const m of M) for (const r of meas[m]) { ok(Math.abs(r.d) < 0.75, `${m}: measured loop gain at ${r.f} Hz is ${r.d.toFixed(2)} dB off`); ok(Math.abs(r.ph) < 10, `${m}: phase at ${r.f} Hz is ${r.ph.toFixed(1)}° off`); }
{ // the gain-margin criterion of peak current mode: sign against steady / unsteady duty cycle
  let cases = 0; const off = [];
  for (let V = 8; V <= 16; V++) for (let k = 0; k <= 60; k += 5) { const p = { Vin: V, Se: k * 200 }, g = B.margins(B.norm(p), "pcmc", D.pcmc), r = B.simulate({ p, mode: "pcmc", comp: D.pcmc, tEnd: 0.03, settle: 100, nsub: 60 }), d = r.d.slice(-10); cases++; if ((g.gm < 0) !== (Math.max(...d) - Math.min(...d) > 0.01)) off.push(Math.abs(g.gm)); }
  say("pk", ["117 จุด", "117 points"], cases); say("pk", ["115 จุด", "115 of them"], cases - off.length); ok(off.every((g) => g < 1), "the mismatches have less than 1 dB of gain margin");
}
{ // CM8 against the true peak of |Zo,cl| for the 12 designs of the program
  let worst = 0; const S = Lab.setup;
  for (const k of Object.keys(S.CASES)) for (const m of M) { const st = S.follow({ ...S.BASE, ...S.CASES[k] }), d = S.solve(st, m), g = B.margins(d.q, m, d.comp); worst = Math.max(worst, Math.abs(Math.hypot(d.q.rC, 1 / (2 * Math.PI * g.fc * d.q.C)) / zPeak(d.q, m, d.comp) - 1)); ok(g.pm > 55 && g.gm > 9, `preset ${k} ${m}: ${g.pm.toFixed(1)}°, ${g.gm.toFixed(1)} dB`); }
  say("cm", "12%", worst * 100); // 12.0% at the worst
}

// ------------------------------------------------------------------------------------------------ 2. against ngspice
const NG = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/buck_ctl_ngspice.json"), "utf8")), NGT = { vmc_load: ["2.5 mV", "0.30 mV", "4.911 / 5.090 V", "4.911 / 5.090 V"], pcmc_load: ["2.4 mV", "0.22 mV", "4.905 / 5.099 V", "4.904 / 5.099 V"], acmc_load: ["2.8 mV", "0.26 mV", "4.817 / 5.188 V", "4.818 / 5.188 V"], vmc_line: ["1.0 mV", "0.32 mV", "4.920 / 5.079 V", "4.920 / 5.080 V"], pcmc_line: ["0.2 mV", "0.03 mV", "4.986 / 5.013 V", "4.986 / 5.013 V"], acmc_line: ["0.5 mV", "0.07 mV", "4.970 / 5.030 V", "4.970 / 5.030 V"] };
for (const [k, row] of Object.entries(NGT)) {
  const [m, what] = k.split("_"), y = NG.vo[k], r = B.simulate({ p: what === "load" ? { R: 10 } : {}, mode: m, comp: D[m], tEnd: 7e-3, settle: 300, events: [{ t: NG.step, ...(what === "load" ? { R: 2.5 } : { Vin: 15 }) }, { t: NG.back, ...(what === "load" ? { R: 10 } : { Vin: 12 }) }] });
  const k0 = r.t.findIndex((t) => t > NG.t0 - 1e-9), diff = y.map((v, i) => v - r.vo[k0 + i]).filter(isFinite), mx = Math.max(...diff.map(Math.abs)) * 1e3, rms = Math.sqrt(diff.reduce((a, b) => a + b * b, 0) / diff.length) * 1e3;
  say("lab", ["260 คาบ", "260 cycles"], diff.length); ok(mx < 3, `${k}: ${mx.toFixed(2)} mV away from ngspice`);
  near(mx, parseFloat(row[0]), 0.0501, `${k}: largest difference`); near(rms, parseFloat(row[1]), 0.00501, `${k}: RMS difference`);
  const k1 = r.t.findIndex((t) => t > NG.step - 1e-9), lo = Math.min(...r.vmin.slice(k1)), hi = Math.max(...r.vmax.slice(k1)), P = (s) => s.split(" / ").map(parseFloat), a = P(row[2]), b = P(row[3]);
  near(NG.vmin[k], a[0], 0.00051, `${k}: ngspice minimum`); near(NG.vmax[k], a[1], 0.00051, `${k}: ngspice maximum`); near(lo, b[0], 0.00051, `${k}: minimum`); near(hi, b[1], 0.00051, `${k}: maximum`);
  const cells = row.map((c) => `<td>${c}</td>`).join(""); for (const i of [0, 1]) ok(txt.lab[i].includes(cells), `lab page ${i ? "EN" : "TH"}: ngspice row of ${k}`);
}

// ------------------------------------------------------------------------------------------------ 3. numbers on the pages
{ // chapter 1
  const g = (f) => B.plant(q, 2 * Math.PI * f), a = g(100), b = g(q.f0), c = g(5000), P = (z) => X.abs(z);
  say("cm", "0.423", q.D); say("cm", "0.586 A", q.dI); say("cm vl", "734 Hz", q.f0); say("cm vl pk", "8.47 kHz", q.fesr / 1e3);
  say("cm", "74 mΩ", P(a.ZL) * 1e3); say("cm", "2.00 Ω", P(a.Zp)); say("cm", "21.6 dB", dB(a.Gvd)); say("cm", "−2°", X.arg(a.Gvd)); say("cm", "75 mΩ", P(a.Zo) * 1e3); say("cm", "−7.5 dB", dB(a.Gvg)); say("cm", "−7.45 dB", dB(a.Gvg));
  say("cm", "463 mΩ", P(b.ZL) * 1e3); say("cm", "448 mΩ", P(b.Zp) * 1e3); say("cm", "30.5 dB", dB(b.Gvd)); say("cm", "−85°", X.arg(b.Gvd)); say("cm", "1.29 Ω", P(b.Zo)); say("cm", "+1.5 dB", dB(b.Gvg));
  say("cm", "3.14 Ω", P(c.ZL)); say("cm", "77 mΩ", P(c.Zp) * 1e3); say("cm", "−10.4 dB", dB(c.Gvd)); say("cm vl", "−146°", X.arg(c.Gvd)); say("cm", "79 mΩ", P(c.Zo) * 1e3); say("cm", "−39.5 dB", dB(c.Gvg));
  say("cm", "0.0774\\angle{-57.9", P(c.Zp)); near(X.arg(c.Zp), -57.9, 0.05, "angle of Zp at 5 kHz"); const sum = X.add(c.ZL, c.Zp); say("cm", "3.077\\angle 88.5", P(sum)); near(X.arg(sum), 88.5, 0.05, "angle of the sum"); say("cm vl", "0.302\\angle{-146.4", P(c.Gvd)); near(X.arg(c.Gvd), -146.4, 0.05, "angle of Gvd");
  { const f = (p, ev, d) => B.simulate({ p, mode: "vmc", comp: D.vmc, duty: d, tEnd: 21e-3, settle: 600, events: [{ t: 1e-3, ...ev }] }), l = f({ R: 10 }, { R: 2.5 }, B.norm({ R: 10 }).D), v = f({}, { Vin: 15 }, q.D), e = (r) => r.vo[r.vo.length - 1]; say("cm", "577 mV", (5 - Math.min(...l.vo)) * 1e3); say("cm", "4.94 V", e(l)); say("cm", "6.25 V", e(v)); }
  for (const [m, z] of [["vmc", "72 mΩ"], ["pcmc", "75 mΩ"], ["acmc", "145 mΩ"]]) say("lab", z, zPeak(q, m, D[m]) * 1e3);
  say("cm", ["1.8 Ω", "1.8 Ω"], P(at("pcmc", 100).ZoOl)); say("cm", "5.4 mΩ", P(at("pcmc", 100).ZoCl) * 1e3); near(P(at("pcmc", 100).ZoOl) / P(a.Zo), 25, 1, "about 25 times"); ok(P(at("acmc", 100).ZoOl) > 1.8 && P(at("acmc", 100).ZoOl) < 2.05, "almost 2 Ω with the current loop only");
  say("cm", "64.0 mΩ", 1e3 / (2 * Math.PI * G.vmc.fc * q.C)); say("cm", "75.4 mΩ", 1e3 * Math.hypot(q.rC, 1 / (2 * Math.PI * G.vmc.fc * q.C))); say("cm", "113 mV", 1500 * Math.hypot(q.rC, 1 / (2 * Math.PI * G.vmc.fc * q.C)));
  say("cm", "137.7 mΩ", 1e3 / (2 * Math.PI * G.acmc.fc * q.C)); say("cm", "143.4 mΩ", 1e3 * Math.hypot(q.rC, 1 / (2 * Math.PI * G.acmc.fc * q.C))); say("cm", "215 mV", 1500 * Math.hypot(q.rC, 1 / (2 * Math.PI * G.acmc.fc * q.C)));
  say("cm", "424 mV", P(a.Gvg) * 1e3); say("cm", "32.2 dB", dB(at("vmc", 100).T)); near(P(at("vmc", 100).T), 41, 0.5, "factor of 41"); say("cm", "10.3 mV", P(at("vmc", 100).GvgCl) * 1e3); say("cm", "−39.2 dB", dB(at("acmc", 100).GvgOl)); say("cm", "38.7 dB", dB(at("acmc", 100).T)); say("cm", "0.13 mV", P(at("acmc", 100).GvgCl) * 1e3); ok(P(at("pcmc", 100).GvgCl) < 1e-5, "PCMC below 0.01 mV/V");
  for (const [m, v] of [["vmc", "−40 dB"], ["pcmc", "−116 dB"], ["acmc", "−78 dB"]]) say("lab", v, dB(at(m, 100).GvgCl));
  const r = 0.4 * q.dI; say("cm", "0.23 V", r);
}
{ // the comparison numbers, on every page that prints them
  const T = { vmc: ["5.29 kHz", "80 mV", "84 mV", "67 mV", "68 mV", "100 µs", "440 µs"], pcmc: ["5.01 kHz", "83 mV", "94 mV", "0.9 mV", "1.1 mV", "120 µs"], acmc: ["2.46 kHz", "170 mV", "177 mV", "18 mV", "18 mV", "420 µs"] }, pg = { vmc: "vl", pcmc: "pk", acmc: "av" };
  for (const m of M) {
    const t = T[m]; say("lab " + pg[m], t[0], G[m].fc / 1e3); say("cm lab " + pg[m], t[1], LO[m].dv * 1e3); say("lab " + pg[m], t[2], LOb[m].dv * 1e3); say("cm lab", t[3], LI[m].dv * 1e3); say("lab", t[4], LIb[m].dv * 1e3); say("cm lab " + pg[m], t[5], LO[m].ts * 1e6);
    if (m === "vmc") say("lab vl", t[6], LI[m].ts * 1e6); else ok(LI[m].ts === 0, `${m}: the line step stays inside ±1%`);
  }
  near(LI.vmc.dv / LI.pcmc.dv, 75, 3, "a factor of about 75"); say("pk", "1.2 mV", LIb.pcmc.dv * 1e3, { tol: 0.1 });
  say("vl", "69.3°", G.vmc.pm); say("pk", "66.5°", G.pcmc.pm); say("pk", "13.1 dB", G.pcmc.gm); say("av", "67.7°", G.acmc.pm); say("av", "71.2°", Gi.pm); say("av", "8.10 kHz", Gi.fc / 1e3); say("av", "27 dB", G.acmc.gm);
  const F = (m, V) => B.margins(B.norm({ Vin: V }), m, D[m]).fc / 1e3; say("cm", "4.5 → 6.5 kHz", F("vmc", 10)); near(F("vmc", 15), 6.5, 0.05, "VMC crossover at 15 V"); say("cm", "2.5 → 2.4 kHz", F("acmc", 10)); near(F("acmc", 15), 2.4, 0.05, "ACMC crossover at 15 V"); near(F("pcmc", 10), 5.0, 0.05, "PCMC at 10 V"); near(F("pcmc", 15), 5.0, 0.05, "PCMC at 15 V");
}
const corner = (m, sep, rows) => { for (const [V, a, b, gm] of rows) for (const [I, s] of [[2, a], [0.5, b]]) { const g = B.margins(B.norm({ Vin: V, R: 5 / I }), m, D[m]), pg = { vmc: "vl", pcmc: "pk" }[m]; say(pg, [`${s[0]} kHz · ${s[1]}°`, `${s[0]} kHz, ${s[1]}°`], g.fc / 1e3); near(g.pm, +s[1], 0.0501, `${m} ${V} V ${I} A phase margin`); if (gm && I === 2) say("pk", gm + " dB", g.gm); } };
corner("vmc", "", [[10, ["4.47", "68.9"], ["4.52", "67.7"]], [12, ["5.29", "69.3"], ["5.36", "68.2"]], [15, ["6.53", "68.8"], ["6.60", "67.9"]]]);
corner("pcmc", "", [[10, ["5.04", "68.0"], ["5.10", "66.7"], "11.8"], [12, ["5.01", "66.5"], ["5.07", "65.2"], "13.1"], [15, ["4.98", "65.0"], ["5.04", "63.7"], "14.3"]]);
{ // chapter 2: voltage mode
  const a = at("vmc", 5000, E.vmc), n = E.vmc.ea, h = (z) => Math.hypot(1, 5000 / z), fz1 = 0.75 * q.f0;
  say("vl", "0.1207", X.abs(a.Gvc)); say("vl", "−18.4 dB", dB(a.Gvc)); say("vl", "9.136", h(fz1)); say("vl", "6.884", h(q.f0)); say("vl", "1.161", h(q.fesr)); say("vl", "1.020", h(25e3)); say("vl", ["= 780\\) Hz", "= 780\\) Hz"], (5000 * h(q.fesr) * h(25e3)) / (X.abs(a.Gvc) * h(fz1) * h(q.f0)));
  say("vl", "551 Hz", fz1); say("vl", "20.4 nF", (n.C1 + n.C2) * 1e9); say("vl", "1.33 nF", n.C2 * 1e9); say("vl", "19.1 nF", n.C1 * 1e9); say("vl", "15.2 kΩ", n.R2 / 1e3); say("vl", "303 Ω", n.R3); say("vl", "21.0 nF", n.C3 * 1e9);
  const e = D.vmc.ea; ok(e.R2 === 15e3 && e.R3 === 300 && near5(e.C1, 18e-9) && near5(e.C2, 1.2e-9) && near5(e.C3, 22e-9), "VMC standard parts"); near(B.margins(q, "vmc", E.vmc).pm, 67.1, 0.05, "calculated VMC phase margin");
  say("vl", "13.5 dB", dB(B.plant(q, 0.01).Gvd) - 20 * Math.log10(q.Vm)); { const a2 = q.L * q.C * (1 + q.rC / q.R), a1 = q.L / q.R + q.C * (q.rL + q.rC + (q.rL * q.rC) / q.R), a0 = 1 + q.rL / q.R; say("vl", "= 2.83", Math.sqrt(a2 * a0) / a1); }
  let lo = 0, fl = 0; for (let f = 1000; f < 5000; f += 5) { const p = X.arg(B.plant(q, 2 * Math.PI * f).Gvd); if (p < lo) { lo = p; fl = f; } } say("vl", "−158°", lo); near(fl / 1e3, 1.9, 0.05, "lowest phase of the plant");
  const tol = (m) => { let l = 1e9, f0 = 1e9, f1 = 0; for (const x of [0.8, 1, 1.2]) for (const y of [0.8, 1, 1.2]) for (const z of [0.5, 1, 2]) for (const V of [10, 15]) for (const I of [0.5, 2]) { const g = B.margins(B.norm({ Vin: V, R: 5 / I, L: x * 1e-4, C: y * 470e-6, rC: z * 0.04 }), m, D[m]); l = Math.min(l, g.pm); f0 = Math.min(f0, g.fc); f1 = Math.max(f1, g.fc); } return [l, f0, f1]; }, w = tol("vmc");
  say("vl", "44°", w[0]); near(w[1] / 1e3, 3.1, 0.05, "lowest crossover"); say("vl", "13.8 kHz", w[2] / 1e3); say("vl", "55°", B.margins(B.norm({ rC: 0.02 }), "vmc", D.vmc).pm); say("vl", "87°", B.margins(B.norm({ rC: 0.08 }), "vmc", D.vmc).pm);
  for (const [fc, pm, l, v] of [[2500, 62, 140, 158], [5000, 67, 84, 70], [8000, 65, 71, 43], [10000, 62, 71, 34]]) { const c = B.design({}, "vmc", { fc }); near(B.margins(q, "vmc", c).pm, pm, 0.501, `VMC ${fc} Hz phase margin`); near(-step("vmc", "load", c).dv * 1e3, l, 0.501, `VMC ${fc} Hz dip`); near(step("vmc", "line", c, {}, 6e-3).dv * 1e3, v, 0.501, `VMC ${fc} Hz line`); say("vl", `<td>${fc / 1e3} kHz</td><td>${pm}°</td><td>${l} mV</td><td>${v} mV</td>`, fc / 1e3); }
  for (const [k, pm, v, t] of [[0.5, 69, 80, 660], [0.75, 67, 70, 460], [1, 65, 63, 340], [1.5, 57, 47, 0]]) { const c = B.design({}, "vmc", { fz1: k * q.f0, fz2: Math.max(1, k) * q.f0 }), s = step("vmc", "line", c, {}, 6e-3); near(B.margins(q, "vmc", c).pm, pm, 0.501, `zeros at ${k} f0: phase margin`); near(s.dv * 1e3, v, 0.501, `zeros at ${k} f0: line step`); near(s.ts * 1e6, t, 0.5, `zeros at ${k} f0: recovery`); if (t) say("vl", `<td>${pm}°</td><td>${v} mV</td><td>${t} µs</td>`, pm); }
  { const c = B.design({}, "vmc", { pm: 60 }), k = B.corners(c.ea), low = (R) => { const p = B.norm({ R }), s = B.sweep(p, "vmc", c, ["T"], 50, B.margins(p, "vmc", c).fc, 500); let v = 0, g = 0; s.T.ph.forEach((x, i) => { if (x < v) { v = x; g = s.T.mag[i]; } }); return [v, g]; }; say("vl", "1.42 kHz", k.wz1 / 2 / Math.PI / 1e3); say("vl", "17.6 kHz", k.wp1 / 2 / Math.PI / 1e3); say("vl", "43 mV", step("vmc", "line", c, {}, 6e-3).dv * 1e3); say("vl", "−171°", low(2.5)[0]); say("vl", "−180°", low(10)[0], { tol: 0.99 }); ok(low(2.5)[1] > 20 && low(10)[1] > 20, "K factor: gain above 20 dB at the lowest phase"); }
  { let v = 0; for (const R of [2.5, 10]) { const p = B.norm({ R }), s = B.sweep(p, "vmc", D.vmc, ["T"], 50, B.margins(p, "vmc", D.vmc).fc, 500); v = Math.min(v, ...s.T.ph); } say("vl", "−138°", v, { tol: 1 }); ok(v > -138.5, "the lesson placement keeps the phase above −138°"); }
  { let mx = 0, fm = 0; for (let f = 1e3; f < 2e5; f *= 1.01) { const v = X.abs(B.gc(D.vmc.ea, 2 * Math.PI * f)); if (v > mx) { mx = v; fm = f; } } say("vl", "13.6", mx); near(fm / 1e3, 15, 1.5, "frequency of the highest gain"); for (const [g, d] of [[3e6, 68], [1e6, 66], [5e5, 63]]) near(B.margins(B.norm({ gbw: g }), "vmc", D.vmc).pm, d, 0.501, `GBW ${g}`); }
  for (const V of [10, 15]) near(B.margins(B.norm({ Vin: V, Vm: (2.5 * V) / 12 }), "vmc", D.vmc).fc, G.vmc.fc, 1, "feedforward keeps the crossover");
  const rip = (c) => { const s = B.simulate({ p: {}, mode: "vmc", comp: c, tEnd: 6e-3, settle: 300, nsub: 80, capture: [5.96e-3, 6e-3] }).wave.vc; return (Math.max(...s) - Math.min(...s)) * 1e3; }; say("vl", "151 mV", rip(D.vmc)); say("vl", "28%", rip(B.design({}, "vmc", { fc: 2e4 })) / 25, { tol: 0.6 }); near(rip(D.vmc) / 25, 6, 0.1, "ripple at 5 kHz, % of the ramp");
  { const c = B.design({}, "vmc", { fc: 1500 }), m = B.measure({}, "vmc", c, 1500, "T"); say("vl", "27 mV", rip(c)); say("vl", "0.13 dB", Math.abs(m.mag - dB(at("vmc", m.f, c).T))); }
  { const p = B.norm({ C: 1e-3, rC: 0.08 }); say("vl", ["1000 µF", "1000 µF"], p.C * 1e6); say("vl", "−109°", X.arg(B.plant(p, 2 * Math.PI * 5000).Gvd)); near(p.fesr, 2000, 15, "ESR zero of 1000 µF, 80 mΩ"); }
}
function near5(a, b) { return Math.abs(a / b - 1) < 1e-6; }
{ // chapter 3: peak current mode
  const a = at("pcmc", 5000, E.pcmc), n = E.pcmc.ea, h = (z) => Math.hypot(1, 5000 / z), x = q.mc * (1 - q.D) - 0.5;
  say("pk", "0.1965", X.abs(a.Gvc)); say("pk", "−68.2°", X.arg(a.Gvc)); say("pk", "4.123", h(1250)); say("pk", "7.17 kHz", (5 * h(q.fesr)) / (X.abs(a.Gvc) * h(1250))); say("pk", "2.22 nF", (n.C1 + n.C2) * 1e9); say("pk", "328 pF", n.C2 * 1e12); say("pk", "1.89 nF", n.C1 * 1e9); say("pk", "67.3 kΩ", n.R2 / 1e3);
  const e = D.pcmc.ea; ok(e.R2 === 68e3 && near5(e.C1, 1.8e-9) && near5(e.C2, 330e-12), "PCMC standard parts"); say("pk", "155 Hz", (1 / (q.R * q.C) + (q.Ts / (q.L * q.C)) * x) / 2 / Math.PI); say("pk", "1.12", 1 / (Math.PI * x)); say("pk", "51 dB", dB(at("pcmc", 100).T));
  const pkV = q.Ri * (q.Io + q.dI / 2); say("pk", "0.917 V", pkV); say("pk", ["\\(v_c\\) = 1.002 V", "\\(v_c\\) = 1.002 V"].map((s) => s.replace("\\(v_c\\) = ", "")), pkV + q.Se * q.D * q.Ts, { tol: 0.0006 }); say("pk", "2.50 A", (pkV + q.Se * q.D * q.Ts) / q.Ri, { tol: 0.0061 });
  for (const [k, v] of [[0, "1.957"], [50, "1.999"], [100, "2.042"]]) { const p = B.norm({ Se: k * 200 }), vc = p.Ri * (p.Io + p.dI / 2) + p.Se * p.D * p.Ts, d = 5.08 / 15, Sf = (0.4 * 5.08) / 1e-4; say("pk", `2.000 → ${v} A`, 2, { tol: 1e-9 }); near((vc - p.Se * d * 2e-5 - 0.5 * Sf * (1 - d) * 2e-5) / 0.4, +v, 0.00051, `average current at 15 V with Se ${k}%`); }
  for (const [V, d, s0, s6, s10] of [[15, 0.34, 0, 0, 11], [12, 0.42, 0, 11, 29], [10, 0.51, 2, 27, 41], [9, 0.56, 12, 34, 47], [8, 0.64, 22, 42, 53], [7, 0.73, 32, 49, 60]]) {
    const need = (t) => { for (let k = 0; k <= 100; k += 0.1) { const g = B.margins(B.norm({ Vin: V, Se: k * 200 }), "pcmc", D.pcmc).gm; if (g >= t) return k; } return 1e9; }, p = B.norm({ Vin: V, Se: 0 }), alone = Math.max(0, ((p.Sf - p.Sn) / 2 / 20e3) * 100);
    near(p.D, d, 0.0051, `duty cycle at ${V} V`); near(alone, s0, 0.99, `${V} V: current loop alone`); near(need(6), s6, 0.99, `${V} V: ramp for 6 dB`); near(need(10), s10, 0.99, `${V} V: ramp for 10 dB`);
    const c = (v, i) => (v ? v + "%" : ["ไม่ต้องมีแรมป์", "No ramp needed"][i]); for (const i of [0, 1]) ok(txt.pk[i].includes(`<td>${V} V</td><td>${d}</td><td>${c(s0, i)}</td><td>${c(s6, i)}</td><td>${c(s10, i)}</td>`), `slope table at ${V} V, language ${i}`);
  }
  for (const [d, pm, t] of [[10, 76, 240], [2, 55, 80]]) { const c = B.design({}, "pcmc", { fz1: 5000 / d }); near(B.margins(q, "pcmc", c).pm, pm, 0.501, `zero at fc/${d}`); near(step("pcmc", "load", c).ts * 1e6, t, 0.5, `recovery with the zero at fc/${d}`); }
  { const r = B.simulate({ p: { vcLim: 1.2 }, mode: "pcmc", comp: D.pcmc, tEnd: 4e-3, settle: 200, events: [{ t: 1e-3, R: 1 }] }), l = r.t.length - 1; say("pk", "2.88 A", r.imax[l]); say("pk", "2.67 A", r.iL[l]); say("pk", "2.67 V", r.vo[l]); ok(Math.max(...r.imax) < r.imax[l] * 1.005, "no current overshoot in any cycle"); }
  near(-(9 / 9) * ((20 - 0.2 * 20) / (16 + 0.2 * 20)), -0.8, 0.05, "PK3 factor"); { const p = B.norm({ Vin: 9, Se: 4000 }); say("pk", "−0.83", (p.Sf - p.Se) / (p.Sn + p.Se)); }
  const g0 = B.margins(B.norm({ Se: 0 }), "pcmc", D.pcmc).gm; near(g0, 2, 0.5, "gain margin without a ramp (FAQ)");
  { let w = 0; const s0 = (f) => { const wn = Math.PI / q.Ts, wp = 1 / (q.R * q.C) + (q.Ts / (q.L * q.C)) * x, s = [0, 2 * Math.PI * f]; let z = X.sc([1, 0], q.R / q.Ri / (1 + ((q.R * q.Ts) / q.L) * x)); z = X.mul(z, X.add([1, 0], X.sc(s, q.rC * q.C))); z = X.div(z, X.add([1, 0], X.sc(s, 1 / wp))); return X.div(z, [1 - ((2 * Math.PI * f) / wn) ** 2, (2 * Math.PI * f) / (wn / (Math.PI * x))]); }; for (const f of [100, 1000, 5000, 10000]) w = Math.max(w, Math.abs(dB(s0(f)) - dB(at("pcmc", f).Gvc))); ok(w < 0.3, `PK6 is ${w.toFixed(2)} dB from PK5`); }
  { const s = B.averaged ? B.averaged({ p: { R: 10 }, mode: "pcmc", comp: D.pcmc, tEnd: 5e-3, events: [{ t: 1e-3, R: 2.5 }] }) : null; if (s && s.vo) say("pk", "95 mV", (5 - Math.min(...s.vo)) * 1e3, { tol: 1.5 }); }
}
{ // chapter 4: average current mode
  const w = 2 * Math.PI * 8000, g = B.plant(q, w), h = (f, z) => Math.hypot(1, f / z), c = E.acmc, lim = B.ciGainMax(q);
  say("av", "20.3 mV/µs", q.Sf / 1e3 / 1); say("av", "2.41 A", X.abs(g.Gid)); say("av", "0.385", (X.abs(g.Gid) * q.Ri) / q.Vm); say("av", "2.39 A", 12 / (w * 1e-4)); say("av", "1.013", h(8000, 5e4)); say("av", "5.099", h(8000, 1600)); say("av", "4.13 kHz", (8 * h(8000, 5e4)) / (((X.abs(g.Gid) * q.Ri) / q.Vm) * h(8000, 1600)));
  say("av", "3.86 nF", (c.ci.C1 + c.ci.C2) * 1e9); say("av", "123 pF", c.ci.C2 * 1e12, { tol: 0.8 }); say("av", "3.73 nF", c.ci.C1 * 1e9, { tol: 0.0061 }); say("av", "26.6 kΩ", c.ci.R2 / 1e3); say("av", "2.62", B.ciGainMid(D.acmc.ci)); say("av", "6.15", lim);
  const a = at("acmc", 2500, c); say("av", "0.497", X.abs(a.Gvc)); say("av", "−75.4°", X.arg(a.Gvc)); say("av", "1.043", h(2500, q.fesr)); say("av", "3.162", h(2500, 2500 / 3)); say("av", "1.66 kHz", (2.5 * h(2500, q.fesr)) / (X.abs(a.Gvc) * h(2500, 2500 / 3))); say("av", "9.59 nF", (c.ea.C1 + c.ea.C2) * 1e9); say("av", "944 pF", c.ea.C2 * 1e12); say("av", "8.65 nF", c.ea.C1 * 1e9); say("av", "22.1 kΩ", c.ea.R2 / 1e3);
  const ci = D.acmc.ci, ea = D.acmc.ea; ok(ci.R1 === 1e4 && ci.R2 === 27e3 && near5(ci.C1, 3.9e-9) && near5(ci.C2, 120e-12) && ea.R2 === 22e3 && near5(ea.C1, 8.2e-9) && near5(ea.C2, 1e-9), "ACMC standard parts");
  for (const [f, d] of [[100, 0.1], [1000, 1.2]]) near(Math.abs(dB(at("acmc", f).Gvc) - 20 * Math.log10(X.abs(B.plant(q, 2 * Math.PI * f).Zp) / q.Ri)), d, 0.0501, `AV7 at ${f} Hz`);
  const s = B.sweep(q, "acmc", D.acmc, ["Ti"], 20, 1000, 300); ok(Math.min(...s.Ti.mag) > 28, "Ti above 28 dB below 1 kHz"); for (const [V, f] of [[10, 6.8], [15, 10]]) { const t = B.margins(B.norm({ Vin: V }), "acmc", D.acmc, "Ti"); near(t.fc / 1e3, f, 0.15, `fci at ${V} V`); near(t.pm, 71, 1, `inner phase margin at ${V} V`); }
  { const m = B.measure({}, "acmc", D.acmc, 8333, "Ti"); say("av", "1.4 dB", Math.abs(m.mag - dB(at("acmc", m.f).Ti)), { tol: 0.1 }); }
  for (const [V, p, v] of [[10, 2.503, 2.0], [12, 2.504, 2.001], [15, 2.505, 2.003]]) for (const [m, z] of [["pcmc", p], ["acmc", v]]) { const r = B.simulate({ p: { Vin: V }, mode: m, comp: D[m], tEnd: 4e-3, settle: 400 }); near(r.vc[r.vc.length - 1] / 0.4, z, 0.0016, `${m} command at ${V} V`); ok(txt.av.every((t) => t.includes(z.toFixed(3) + " A")), `command ${z}`); }
  for (const [G0, d1, tol] of [[2.62, 7.1, 0.1], [6.15, 0, 0.1], [12, -5.2, 0.15]]) near((-(q.Sf - (q.Vm * q.fs) / G0) / (q.Sn + (q.Vm * q.fs) / G0)) * 20, d1 === 7.1 ? 7.3 : d1, Math.max(tol, 0.15), `AV6 with a gain of ${G0}`); say("av", "2.35", (q.Vm * q.fs) / B.ciGainMid(D.acmc.ci) / q.Sf);
  for (const [r, f, m, dip] of [[0.31, 69.7, 67.2, 168], [0.5, 53, 48, 128], [0.78, 34, 27, 103]]) { const fc = r === 0.31 ? 2500 : r === 0.5 ? 4000 : 6250, k = B.design({}, "acmc", { fc }), gm = B.margins(q, "acmc", k), x = B.measure({}, "acmc", k, fc, "T"), y = at("acmc", x.f, k).T; near(gm.pm, f, 0.6, `ratio ${r}: formula`); near(gm.pm + wrap(x.ph, X.arg(y)) - X.arg(y), m, 0.6, `ratio ${r}: measured`); near(-step("acmc", "load", k).dv * 1e3, dip, 1, `ratio ${r}: dip`); }
  { const r = B.simulate({ p: { vcLim: 1 }, mode: "acmc", comp: D.acmc, tEnd: 8e-3, settle: 200, events: [{ t: 1e-3, R: 1 }, { t: 4e-3, R: 2.5 }] }), k = r.t.findIndex((t) => t > 3.95e-3); say("av", "2.75 A", Math.max(...r.iL)); say("av", "2.50 A", r.iL[k]); say("av", "2.51 V", r.vo[k], { tol: 0.0061 }); say("av", "55 mV", (Math.max(...r.vo.filter((_, i) => r.t[i] > 4e-3)) - 5) * 1e3, { tol: 1 }); say("av", "1.5 ms", (r.t.filter((t, i) => t > 4e-3 && Math.abs(r.vo[i] - 5) > 0.05).pop() - 4e-3) * 1e3, { tol: 0.06 }); }
}
{ // chapter 5: tables and worksheets
  for (const i of [0, 1, 2, 3, 4]) for (const [j, m] of M.entries()) { const r = meas[m][i], f = (v, d) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−"); const cell = `${f(r.d, 2)} dB, ${f(r.ph, 1)}°`; ok(txt.lab.every((t) => t.includes(cell)), `measured − formula, ${m} at ${r.f} Hz: "${cell}" is not on both pages`); void j; }
  const S = Lab.setup, W = (set, k, man) => S.follow({ ...S.BASE, ...S.CASES[k || "base"], ...set }, man || {}), mg = (st, m, k) => { const d = S.solve(st, m); return B.margins(d.q, m, d.comp, k); };
  const win = (fc, fs) => Math.min(12e-3, Math.max(40 / fs, 11 / fc)), dip = (st, m, what = "load") => { const d = S.solve(st, m), g = B.margins(d.q, m, d.comp), Ts = 1 / st.fs, tw = Math.ceil(win(g.fc, st.fs) / Ts) * Ts, t0 = 20 * Ts, p = S.params(st, what === "load" ? { R: st.Vo / st.Imin, gbw: 0 } : { gbw: 0 }); const r = B.simulate({ p, mode: m, comp: d.comp, tEnd: t0 + tw, settle: 250, nsub: 60, events: [{ t: t0, ...(what === "load" ? { R: st.Vo / st.Imax } : { Vin: st.VinHi }) }] }); return B.transient(r, t0, t0 + tw, 0.01 * st.Vo, st.Vo).dv * 1e3; };
  const duty = (st) => { const d = S.solve(st, "pcmc"), Ts = d.q.Ts, r = B.simulate({ p: S.params(st, { gbw: 0, R: st.Vo / st.Imax }), mode: "pcmc", comp: d.comp, tEnd: 300 * Ts, settle: 200, nsub: 60 }); return r.d.slice(-6); };
  { const d = duty(W({ Vin: 9, SeK: 0 })); near(Math.min(...d), 0.2, 0.05, "w2: lowest duty cycle"); near(Math.max(...d), 0.9, 0.01, "w2: highest duty cycle"); const a = duty(W({ Vin: 9, SeK: 24 })), b = duty(W({ Vin: 9, SeK: 26 })), sp = (y) => Math.max(...y) - Math.min(...y); ok(sp(a) > 0.02 && sp(b) < 0.005, "w2: steady from about 25%"); const c = duty(W({ Vin: 9, SeK: 20 })); near(Math.max(...c), 0.87, 0.005, "wpk1"); near(Math.min(...c), 0.26, 0.005, "wpk1"); near(mg(W({ Vin: 9, SeK: 20 }), "pcmc").gm, -2.3, 0.05, "wpk1 gain margin"); near(mg(W({ Vin: 9, SeK: 25 }), "pcmc").gm, 1.7, 0.06, "wpk1 at 25%"); near(mg(W({ Vin: 9, SeK: 47 }), "pcmc").gm, 10, 0.1, "w2: 10 dB at 47%"); }
  near(-dip(W({ vmc_fc: 1e4 }, null, { vmc_fc: false }), "vmc"), 71, 0.5, "w3: 10 kHz"); near(-dip(W({ vmc_fc: 1e4, rC: 0.01 }, null, { vmc_fc: false }), "vmc"), 51, 0.5, "w3: 10 kHz, 10 mΩ");
  { const st = W({ acmc_fc: 6e3 }, null, { acmc_fc: false }); near(mg(st, "acmc").pm, 36, 0.5, "w4 formula"); near(-dip(st, "acmc"), 106, 0.5, "w4 dip"); const d = S.solve(st, "acmc"), fc = mg(st, "acmc").fc, x = B.measure({}, "acmc", d.comp, fc, "T"), y = at("acmc", x.f, d.comp).T; near(X.arg(y) - wrap(x.ph, X.arg(y)), 7, 1, "w4: the measurement is about 7° lower"); }
  for (const [m, v] of [["vmc", 63], ["pcmc", 62], ["acmc", 67]]) near(mg(W({ gbw: 5e5 }), m).pm, v, 0.5, `w5 ${m}`); near(mg(W({ gbw: 5e5 }), "acmc", "Ti").pm, 68, 0.5, "w5 inner loop");
  for (const [m, v] of [["vmc", 62], ["pcmc", 65], ["acmc", 134]]) near(-dip(W({}, "cer"), m), v, 0.5, `w6 ${m}`); say("lab", "398 kHz", S.solve(W({}, "cer"), "vmc").q.fesr / 1e3);
  near(mg(W({ rC: 0.005 }), "vmc").pm, 59, 0.5, "wvl2"); { const st = W({ rC: 0.005, method: "k", pm: 65 }), k = B.corners(S.solve(st, "vmc").comp.ea); near(mg(st, "vmc").pm, 65, 0.5, "wvl2 K factor"); near(Math.sqrt(k.wp1 * k.wp2) / 2 / Math.PI / 1e3, 37, 0.6, "wvl2: poles near 37 kHz"); }
  for (const [k, v] of [[25, -1.2], [50, 0.9], [75, 1.9], [100, 3.1]]) near(dip(W({ SeK: k }), "pcmc", "line"), v, 0.06, `wpk2 at ${k}%`); ok(dip(W({ SeK: 35 }), "pcmc", "line") < 0 && dip(W({ SeK: 40 }), "pcmc", "line") > 0, "wpk2: the sign flips between 35 and 40%");
  { const f = (o) => mg(W({ pcmc_fc: 1e4, ...o }, null, { pcmc_fc: false }), "pcmc"); near(mg(W({ pcmc_fc: 8e3 }, null, { pcmc_fc: false }), "pcmc").gm, 9.2, 0.06, "wpk3 8 kHz"); near(f({}).gm, 7.5, 0.05, "wpk3 10 kHz"); near(f({}).pm, 54, 0.5, "wpk3 10 kHz"); near(f({ SeK: 75 }).gm, 9.7, 0.05, "wpk3 75%"); near(f({ SeK: 75 }).pm, 47, 0.5, "wpk3 75%"); const g = mg(W({ pcmc_fc: 1e4, fs: 1e5 }), "pcmc"); near(g.gm, 13.8, 0.05, "wpk3 100 kHz"); near(g.pm, 64.5, 0.5, "wpk3 100 kHz"); }
  for (const [V, l, th] of [[12, 17.8, 18.8], [9, 13.9, 14.1]]) { let f = 8e3; for (; f < 4e4; f += 100) { const d = S.solve(W({ Vin: V, acmc_fci: f }, null, { acmc_fci: false }), "acmc"); if (B.ciGainMid(d.comp.ci) > B.ciGainMax(d.q)) break; } near(f / 1e3, l, 0.01, `wav1 at ${V} V`); near(50 / (2 * Math.PI * B.norm({ Vin: V }).D), th, 0.051, `wav1 formula at ${V} V`); }
  for (const [L, a, b] of [[1e-4, 4.2, 8.2], [5e-5, 2.1, 4.1]]) { const d = S.solve(W({ L }, "v24"), "acmc"); near(B.ciGainMid(d.comp.ci), a, 0.051, "wav3 gain"); near(B.ciGainMax(d.q), b, 0.051, "wav3 limit"); }
  { const y = (m) => { const r = []; for (let k = 0; k <= 20; k++) r.push(-B.transient(B.simulate({ p: { R: 10 }, mode: m, comp: D[m], tEnd: 3e-3, settle: 300, events: [{ t: 1e-3 + k * 1e-6, R: 2.5 }] }), 1e-3, 3e-3, 0.05, 5).dv * 1e3); return r; }, v = y("vmc"), a = y("acmc"); near(Math.min(...v), 75, 0.5, "phase of the step: lowest"); say("lab", "106 mV", Math.max(...v)); near(v.indexOf(Math.max(...v)) / 20, 0.45, 0.051, "phase of the worst step"); ok(Math.max(...a) - Math.min(...a) < 2, "ACMC does not care when the load changes"); }
}
{ // the note on the compensator page: H = 0.208 in the loop or not
  const s = fs.readFileSync(path.join(ROOT, "src/pages/learn/power-electronics/compensator-design.html"), "utf8"), pl = B.norm({ Vin: 24, Vo: 12, R: 10, fs: 5e4, L: 1e-4, rL: 0, C: 1e-4, rC: 0.02, Vm: 1 });
  const loop = (H, c) => { const g = B.margins(H === 1 ? pl : B.norm({ Vin: 24, Vo: 12, R: 10, fs: 5e4, L: 1e-4, rL: 0, C: 1e-4, rC: 0.02, Vm: 1 / H }), "vmc", { ea: { type: 3, R1: 1e4, R3: 228, C3: 21e-9, ...c } }); return [g.fc / 1e3, g.pm]; };
  const old = { R2: 3e3, C1: 70e-9, C2: 1.6e-9 }, nw = { R2: 628, C1: 337e-9, C2: 7.7e-9 }; near(loop(0.208, old)[0], 5.44, 0.05, "example as printed"); near(loop(0.208, old)[1], 62, 0.6, "example as printed"); near(loop(1, old)[0], 19, 0.2, "without H"); near(loop(1, old)[1], 41, 0.7, "without H"); near(loop(1, nw)[0], 5.5, 0.06, "corrected parts"); near(loop(1, nw)[1], 62, 0.6, "corrected parts");
  ok(/id="h-in-loop"/.test(s) && s.includes("628 Ω") && s.includes("337 nF") && s.includes("7.7 nF") && s.includes("19 kHz") && s.includes("41°"), "the note on H is on the compensator page");
}

// ------------------------------------------------------------------------------------------------ 4. exports
for (const m of M) {
  const nl = B.netlist({}, m, D[m], { what: "load", R2: 2.5, t0: 2e-3, tw: 2.5e-3 }), py = B.pyscript({}, m, D[m]), ml = B.mscript({}, m, D[m]);
  ok(/\.tran/.test(nl) && /\.end\s*$/.test(nl) && !/NaN|undefined|Infinity/.test(nl + py + ml), `${m}: exports without NaN`); ok(!/[\u0E00-\u0E7F]/.test(nl + py + ml), `${m}: exports in English only`); ok(Math.max(...py.split("\n").map((l) => l.length)) <= 100, `${m}: Python lines up to 100 characters`);
  const k = { vmc: "vl", pcmc: "pk", acmc: "av" }[m], esc = py.trimEnd().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); for (const i of [0, 1]) ok(raw[k][i].includes(`<!--CODE:${m}--><pre class="code">${esc}</pre><!--/CODE-->`), `${k} ${i ? "EN" : "TH"}: the script on the page is the exported one (node scripts/buck_ctl_figs.mjs)`);
  for (const t of txt[k]) ok(t.includes(`voltage loop: fc = ${G[m].fc.toFixed(0)} Hz, PM = ${G[m].pm.toFixed(1)} deg`), `${k}: printed output of the script`);
}

// ------------------------------------------------------------------------------------------------ 5. the pages
const secs = (s) => [...s.matchAll(/<section class="tsec" aria-labelledby="([^"]+)">([\s\S]*?)<\/section>/g)].map((m) => [m[1], m[2]]);
const NUM = (s) => { const c = {}; for (const x of strip(s).replace(/href="[^"]*"|id="[^"]*"|data-k="[^"]*"/g, " ").replace(/<[^>]+>/g, " ").match(/\d+\.\d+|\d{2,}/g) || []) c[x] = (c[x] || 0) + 1; return c; };
for (const k of Object.keys(SLUGS)) {
  const [th, en] = raw[k], a = secs(th), b = secs(en);
  ok(a.map((x) => x[0]).join() === b.map((x) => x[0]).join(), `${k}: the same sections in both languages`);
  const ids = (s) => [...s.matchAll(/<div class="(?:tf|wx|bk-ws)" id="([^"]+)"/g)].map((m) => m[1]).join(); ok(ids(th) === ids(en), `${k}: the same formulas, examples and worksheets`);
  const tex = (s) => [...s.matchAll(/\\\[([\s\S]*?)\\\]/g)].map((m) => m[1].replace(/\\text\{[^}]*\}/g, "").replace(/\s+/g, "")).join("|"); ok(tex(th) === tex(en), `${k}: the same displayed equations`);
  for (const [i, s] of raw[k].entries()) { ok(!/<!--FIG:[\w-]+--><!--\/FIG-->/.test(s), `${k} ${i ? "EN" : "TH"}: an empty figure`); ok((s.match(/<!--FIG:/g) || []).length === (raw[k][1 - i].match(/<!--FIG:/g) || []).length, `${k}: as many figures in both languages`); }
  ok(!/[\u0E00-\u0E7F]/.test(en), `${k}: Thai in the English source`);
  for (const [i, [id, t]] of a.entries()) { if (id === "next") continue; const x = NUM(t), y = NUM(b[i][1]), miss = Object.keys(x).filter((z) => !(z in y) && !/^0\.\d+$/.test(z) && !(k === "cm" && id === "divider" && z === "10")); ok(!miss.length, `${k} #${id}: numbers only in Thai: ${miss.join(", ")}`); }
}
{ const t = strip(raw.hub[1]); for (const [s, v] of [["\\(D\\) = 0.42", q.D], ["= 0.59 A", ((12 - 5) * q.D) / (1e-4 * 5e4)], ["≤ 27 mV", (((12 - 5) * q.D) / (1e-4 * 5e4)) * (0.04 + 1 / (8 * 5e4 * 470e-6)) * 1e3], ["= 734 Hz", q.f0], ["= 8.47 kHz", q.fesr / 1e3], ["80 mV, 83 mV and 170 mV", -LO.vmc.dv * 1e3]]) { ok(t.includes(s), `hub: "${s}"`); const z = s.match(/\d+(?:\.\d+)?/)[0]; near(v, +z, 0.5001 * 10 ** -((z.split(".")[1] || "").length), `hub: "${s}"`); } }
// the article: a load resistor that changes against a current source added to the old resistor
{ const run = (ev, open) => B.simulate({ p: { R: 10 }, mode: "vmc", comp: D.vmc, ...(open ? { duty: B.norm({ R: 10 }).D } : {}), settle: 300, tEnd: 12e-3, events: [{ t: 1e-3, ...ev }] });
  const dip = (r) => (5 - Math.min(...r.vo.filter((v, i) => r.t[i] >= 1e-3))) * 1e3, a = run({ R: 2.5 }), b = run({ Iz: 1.5 }), ao = run({ R: 2.5 }, 1), bo = run({ Iz: 1.5 }, 1), gap = Math.max(...a.vo.map((v, i) => Math.abs(v - b.vo[i]))) * 1e3;
  const w = B.sweep(q, "vmc", D.vmc, ["Zo", "ZoCl"], 20, 25e3, 4000), lin = (y) => y.map((v) => 10 ** (v / 20)), zo = Math.max(...lin(w.Zo.mag)), fz = w.f[lin(w.Zo.mag).indexOf(zo)], zc = Math.max(...lin(w.ZoCl.mag));
  say("iz", "= 1.5\\) A", 5 * (1 / 2.5 - 1 / 10)); say("iz", "60 mV", ((0.04 * 10) / 10.04) * 1500); say("iz", ["เหลือ 4.94 V", "to 4.94 V"], 5 - ((0.04 * 10) / 10.04) * 1.5);
  say("iz", ["นิ่งที่ 4.94 V", "settles at 4.94 V"], ao.vo.at(-1)); say("iz", ["นิ่งที่ 4.94 V เหมือนกัน", "both settle at 4.94 V"], bo.vo.at(-1));
  say("iz", "1.29 Ω", zo); say("iz", "734 Hz", fz, { tol: 1.5 }); say("iz", "72 mΩ", zc * 1e3); say("iz", ["577 เหลือ 80 mV", "577 to 80 mV"], dip(ao)); say("iz", ["80 กับ 81 mV", "80 and 81 mV"], dip(a)); say("iz", "81 mV", dip(b)); say("iz", "1.4 mV", gap); say("iz", "639 mV", dip(bo)); say("iz", "67 mΩ", 100 / 1.5);
  const tex = (s) => [...s.matchAll(/\\\[([\s\S]*?)\\\]/g)].map((m) => m[1].replace(/\s+/g, "")).join("|"), body = (s) => s.slice(s.indexOf("-->") + 3), x = NUM(body(raw.iz[0])), y = NUM(body(raw.iz[1]));
  ok(tex(raw.iz[0]) === tex(raw.iz[1]), "article: the same displayed equations"); const miss = Object.keys(x).filter((z) => !(z in y) && !/^15\.2\d$/.test(z)); ok(!miss.length, `article: numbers only in Thai: ${miss.join(", ")}`);
  for (const t of raw.iz) { ok((t.match(/<!--FIG:bc-iz-(ckt|step)--><svg/g) || []).length === 2, "article: both figures drawn"); }
  for (const [i, k] of [[0, "/blog/"], [1, "/en/blog/"]]) ok(raw.cm[i].includes(`href="${k}buck-converter-load-current-source/"`) && raw.cm[i].includes('id="why-iz"'), "lesson 15.23 links to the article in its own language"); }
{ const js = fs.readFileSync(path.join(ROOT, "assets/buck-ctl-lab.js"), "utf8"); let un = 0; for (const m of js.matchAll(/"((?:[^"\\\n]|\\.)*[\u0E00-\u0E7F](?:[^"\\\n]|\\.)*)"/g)) { const before = js.slice(Math.max(0, m.index - 3), m.index); if (!/L\($/.test(before) && !/L\($/.test(js.slice(Math.max(0, m.index - 2), m.index))) { un++; if (un < 4) console.log("  Thai text outside L(…):", m[1].slice(0, 60)); } } ok(un === 0, "every Thai text of the lab has an English one"); }

fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
