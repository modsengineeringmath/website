// Checks for the control-systems sheet 3 pages and their practice lab:  node build.mjs && node scripts/test-tfm.mjs
// 1. assets/cs-tfm.js: every system builds a finite, proper G(s) and a derivation without NaN, for the default and every practice value;
//    G(s) of each worked example printed on the sheets equals the lab's G(s); the answer checker accepts equal forms and rejects wrong ones.
// 2. the three pages: every <!--TFIG--> block is filled, formula IDs M13–M39 are unique and present, every internal link resolves.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tfm-"));
for (const f of ["cs-core", "cs-tfm"]) fs.copyFileSync(path.join(ROOT, "assets", f + ".js"), path.join(tmp, f + ".cjs"));
const require = createRequire(import.meta.url);
const CS = require(path.join(tmp, "cs-core.cjs"));
globalThis.CS = CS;
const T = require(path.join(tmp, "cs-tfm.cjs"));
let fail = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fail++; console.error("FAIL", msg); } };
const S = T.SYS;

// --- 1. engine
for (const s of T.SYSTEMS) {
  const sets = [Object.fromEntries(s.params.map((q) => [q.k, q.d * q.m]))];
  const nPr = Math.max(...s.params.map((q) => q.pr.length));
  for (let i = 0; i < nPr; i++) sets.push(Object.fromEntries(s.params.map((q) => [q.k, q.pr[i % q.pr.length] * q.m])));
  for (const p of sets) for (const o of s.outs) {
    const tf = s.tf(p, o.k);
    ok(tf.N.length <= tf.D.length && tf.N.concat(tf.D).every(Number.isFinite), `${s.id}/${o.k} finite & proper`);
    ok(s.steps(p, o.k).every((x) => !/NaN|undefined|Infinity/.test(x)), `${s.id}/${o.k} derivation text`);
    ok(T.compare(tf, tf).ok, `${s.id}/${o.k} self-compare`);
    ok(s.params.every((q) => q.d >= q.min && q.d <= q.max && q.pr.every((v) => v >= q.min && v <= q.max)), `${s.id} values inside slider range`);
  }
  ok(fs.existsSync(path.join(ROOT, s.page.split("#")[0], "index.html")), `${s.id} page link ${s.page}`);
}
const ex = [
  ["rc", { R: 1e4, C: 1e-5 }, "vc", "1/(0.1s+1)"],
  ["rc", { R: 1e4, C: 1e-5 }, "vr", "0.1s/(0.1s+1)"],
  ["rl", { R: 10, L: 0.5 }, "i", "0.1/(0.05s+1)"],
  ["rlc", { R: 10, L: 0.01, C: 1e-4 }, "vc", "10^6/(s^2+1000s+10^6)"],
  ["rlc", { R: 100, L: 0.1, C: 1e-5 }, "i", "10s/(s^2+1000s+10^6)"],
  ["rc2", { R1: 1e3, R2: 1e3, C1: 1e-4, C2: 1e-4 }, "vo", "1/(0.01s^2+0.3s+1)"],
  ["lcr", { L: 1e-4, C: 1e-4, R: 5 }, "vo", "1/(1e-8s^2+2e-5s+1)"],
  ["opamp-lp", { R1: 1e4, R2: 1e5, C: 1e-7 }, "vo", "-10/(0.01s+1)"],
  ["opamp-pi", { R1: 1e4, R2: 1e5, C: 1e-6 }, "vo", "-(0.1s+1)/(0.01s)"],
  ["msd", { m: 1, b: 4, k: 100 }, "x", "1/(s^2+4s+100)"],
  ["2mass", { m1: 1, m2: 1, k1: 2, k2: 1, b: 1 }, "x2", "(s^2+s+3)/(s^4+2s^3+4s^2+2s+2)"],
  ["rot-w", { J: 0.01, b: 0.01 }, "w", "100/(s+1)"],
  ["gear", { Jm: 1e-4, JL: 0.01, bL: 0.01, N: 10 }, "wm", "10^4/(2s+1)"],
  ["motor-w", { R: 4, L: 2e-3, J: 2e-6, b: 1e-6, K: 0.01 }, "w", "0.01/(4e-9s^2+8.002e-6s+1.04e-4)"],
  ["motor-w", { R: 0.5, L: 0.02, J: 0.02, b: 0.002, K: 0.5 }, "w", "0.5/(4e-4s^2+0.01004s+0.251)"],
  ["motor-simple", { R: 4, J: 2e-6, b: 1e-6, K: 0.01 }, "w", "96.1538/(0.0769231s+1)"],
  ["thermal", { Rt: 0.025, Ct: 8372 }, "th", "0.025/(209.3s+1)"],
  ["heatsink", { Rjs: 1.5, Rsa: 3, Cs: 50 }, "tj", "(225s+4.5)/(150s+1)"],
  ["tank", { A: 2, R: 50 }, "h", "50/(100s+1)"],
  ["tank2", { A1: 1, A2: 1, R1: 1, R2: 1 }, "h2", "1/(s^2+3s+1)"],
  ["tank-lin", { A: 1, k: 0.1, h0: 1 }, "dh", "20/(20s+1)"],
];
for (const [id, p, o, txt] of ex) ok(T.compare(CS.parseTF(txt), S[id].tf(p, o)).ok, `worked example ${id}: ${txt}`);
const rlc = S.rlc.tf({ R: 10, L: 0.01, C: 1e-4 }, "vc");
for (const s of ["1/(1e-6s^2+1e-3s+1)", "1000000/((s+500)^2+750000)", "1e6/(s^2+1000*s+1e6)", "1/((0.001s)^2+0.001s+1)"]) ok(T.compare(CS.parseTF(s), rlc).ok, "accepts " + s);
for (const s of ["1/(s^2+1000s+10^6)", "10^6/(s^2+100s+10^6)", "10^6/(s+1000)", "-10^6/(s^2+1000s+10^6)"]) ok(!T.compare(CS.parseTF(s), rlc).ok, "rejects " + s);
const info = T.stdInfo(rlc);
ok(Math.abs(info.wn - 1000) < 1e-6 && Math.abs(info.zeta - 0.5) < 1e-9, "stdInfo rlc");

// --- 2. pages
const ids = new Map();
for (const slug of ["tf-electrical", "tf-mechanical", "tf-thermal-fluid"]) {
  const src = fs.readFileSync(path.join(ROOT, "src/pages/learn/control-systems", slug + ".html"), "utf8");
  ok(!/<!--TFIG:[\w-]+--><!--\/TFIG-->/.test(src), `${slug}: every TFIG figure filled (run python3 scripts/tfm_figs.py)`);
  for (const m of src.matchAll(/class="tf[^"]*" id="(M\d+)"/g)) { ok(!ids.has(m[1]), `${m[1]} unique (${slug} and ${ids.get(m[1])})`); ids.set(m[1], slug); }
  const out = path.join(ROOT, "learn/control-systems", slug, "index.html");
  ok(fs.existsSync(out), `${slug} built`);
  if (!fs.existsSync(out)) continue;
  const html = fs.readFileSync(out, "utf8");
  for (const m of html.matchAll(/href="(\/[^"#?]*)(#[^"]*)?"/g)) {
    const u = m[1];
    if (/\.(css|js|png|jpg|xml|json|txt|ico|webmanifest|svg)$/.test(u) || u.startsWith("/assets/") || u.startsWith("/images/")) continue;
    const f = path.join(ROOT, u, u.endsWith("/") ? "index.html" : "");
    ok(fs.existsSync(f) || fs.existsSync(path.join(ROOT, u + ".html")) || fs.existsSync(path.join(ROOT, u)), `${slug}: link ${u}`);
  }
  ok(/class="tfm-lab"/.test(html) && /cs-tfm\.js/.test(html) && /cs-tfm-figs\.js/.test(html), `${slug}: lab and scripts present`);
}
for (let k = 13; k <= 39; k++) ok(ids.has("M" + k), `formula M${k} present`);
console.log(`${n - fail}/${n} checks passed`);
process.exit(fail ? 1 : 0);
