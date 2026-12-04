// Checks for chapter 29 electromagnetics (29.1–29.10, the pages were 5.13–5.22 of the integral chapter until 2026-12-04) and assets/em-int.js.
// Run after `node build.mjs`:  node scripts/test-em-int.mjs
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import os from "node:os";

const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const require = createRequire(import.meta.url);
const tmp = path.join(os.tmpdir(), "em-int-test.cjs");
fs.copyFileSync(path.join(ROOT, "assets/em-int.js"), tmp);
const E = require(tmp);
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.error("FAIL", msg); } };
const close = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: ${a} vs ${b}`);
const mag = (v) => (Array.isArray(v) ? Math.hypot(...v) : v);

// ---- engine: every slicing preset converges to its closed form
for (const key of Object.keys(E.SL)) {
  const p = E.defaults(E.SL[key]);
  const r = E.sliceSum(key, p, 2000);
  close(mag(r.sum), mag(r.exact), 1e-5, `slice ${key} n=2000`);
  if (Array.isArray(r.sum)) r.sum.forEach((c, i) => ok(Math.abs(c - r.exact[i]) <= 1e-5 * mag(r.exact) + 1e-18, `slice ${key} component ${i}`));
}
// numbers printed in the worked examples (defaults of the labs)
const ex = (key, n = 4000) => mag(E.sliceSum(key, E.defaults(E.SL[key]), n).exact);
close(ex("rod-axis"), 1438.4, 1e-4, "E-1 rod on axis");
close(ex("rod-perp"), 997.35, 1e-4, "E-2 rod bisector");
close(ex("ring"), 575.4, 1e-3, "E-3 ring");
close(ex("disk"), 4969.6, 1e-3, "E-5 disk");
close(ex("arc"), 858.5, 1e-3, "E-4 arc");
close(ex("ring-v"), 249.34, 1e-3, "U-2 ring potential");
close(ex("disk-v"), 1111.2, 1e-3, "U-2 disk potential");
close(ex("wire-b"), 1.9403e-5, 1e-3, "R-1 finite wire");
close(ex("loop-b"), 2.2214e-5, 1e-3, "R-2 loop axis");
close(ex("sol-b"), 4.8146e-3, 1e-3, "R-5 solenoid centre");
// generator / moving loop
const g = E.gen({ N: 100, B: 0.5, A: 0.02, rpm: 3000 });
close(g.Em, 314.16, 1e-4, "FL-5 Em"); close(g.e444, 222, 1e-9, "FL-5 4.44");
close(E.wireLoop({ I: 100, a: 0.1, b: 0.2, v: 2 }, 0.05).emf, 1.0667e-4, 1e-3, "FL-4 emf");
// transformer
const X = (o) => E.xfmr(Object.assign({ wave: "sine", V: 230, f: 50, N: 350, A: 25e-4, lc: 0.4, ang: 90, Br: 0, Bs: 1.6, Hc: 40, H0: 60, cycles: 3 }, o));
const s1 = X({}); close(s1.Bm, 1.1833, 1e-3, "TR Bm"); close(s1.Bpk, s1.Bm, 2e-3, "TR symmetric flux at 90°");
close(s1.loopE, 4 * 40 * s1.Bm, 0.02, "TR-5 loop area ≈ 4HcBm");
const s0 = X({ ang: 0 }); close(s0.Bpk, 2 * s0.Bm, 2e-3, "TR6 doubling at 0°"); ok(s0.ipk > 100 * s1.ipk, "inrush current much larger");
const sq = X({ wave: "square", V: 48, f: 20000, N: 20, A: 1e-4, Bs: 0.4, Hc: 15, lc: 0.08, ang: 0 }); close(sq.Bpk, 0.3, 1e-2, "TR-4 square wave Bm");
// air gap
const ge = E.gapEmf({ Bm: 0.8, l: 0.2, r: 0.08, N: 20, beta: 150, rpm: 3000, poles: 2 });
close(ge.phiP, 0.0256, 1e-9, "MC-3 flux per pole"); close(ge.kp, Math.sin(75 * Math.PI / 180), 1e-12, "MC kp");
close(E.gap({ Bm: 0.8, l: 0.2, r: 0.08, N: 20, beta: 180, shape: "sin" }, 0), 20 * 0.0256, 1e-12, "MC5 full pitch linkage");

// ---- pages
const SLUGS = ["charge-current-integrals", "vectors-3d-em", "electric-field-integrals", "gauss-law", "electric-potential-capacitance", "biot-savart-law", "ampere-law-inductance", "faraday-law", "transformer-integrals", "electric-machines-integrals"];
const redirects = new Set(fs.readFileSync(path.join(ROOT, "_redirects"), "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split(/\s+/)[0].replace(/\/$/, "")));
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const slug of SLUGS) {
  const src = fs.readFileSync(path.join(ROOT, `src/pages/learn/electromagnetics/${slug}.html`), "utf8");
  const f = path.join(ROOT, `learn/electromagnetics/${slug}/index.html`);
  ok(fs.existsSync(f), `${slug} built`);
  const html = fs.readFileSync(f, "utf8");
  ok(!html.includes("katex-error"), `${slug} has no KaTeX errors`);
  ok(!/<!--FIG:em-[\w-]+--><!--\/FIG-->/.test(src), `${slug} figures filled`);
  ok(sitemap.includes(`/learn/electromagnetics/${slug}/`), `${slug} in sitemap`);
  ok(llms.includes(`/learn/electromagnetics/${slug}/`), `${slug} in llms.txt`);
  ok(fs.existsSync(path.join(ROOT, `learn/electromagnetics/${slug}/index.html.md`)), `${slug} markdown copy`);
  ok(/"@type":\s*"FAQPage"/.test(html), `${slug} FAQPage JSON-LD`);
  // formula ids unique and referenced labs present
  const fids = [...src.matchAll(/<div class="tf[^"]*" id="([A-Z]{1,2}\d+)"/g)].map((m) => m[1]);
  ok(fids.length >= 4 && new Set(fids).size === fids.length, `${slug} formula ids (${fids.length}) unique`);
  for (const m of src.matchAll(/data-scene="(\w+)"/g)) ok(["emR", "emCoord", "emSrc", "emGauss", "loop"].includes(m[1]), `${slug} scene ${m[1]}`);
  for (const m of src.matchAll(/data-only="([^"]+)"/g)) m[1].split(",").forEach((k) => ok(E.SL[k], `${slug} slice preset ${k}`));
  // internal links resolve (file, redirect, or anchor on the same page)
  const own = idsOf(html);
  for (const m of html.matchAll(/href="(\/[^"#?]*)(#[^"]*)?"/g)) {
    const [, p, hash] = m;
    if (/\.(css|js|png|jpg|webp|svg|ico|xml|txt|json|md|webmanifest)$/.test(p)) continue;
    const file = path.join(ROOT, p, p.endsWith("/") ? "index.html" : "");
    const exists = fs.existsSync(file) && fs.statSync(file).isFile() || fs.existsSync(path.join(ROOT, p, "index.html")) || redirects.has(p.replace(/\/$/, ""));
    ok(exists, `${slug}: link ${p}`);
    if (exists && hash && hash.length > 1 && fs.existsSync(path.join(ROOT, p, "index.html")) && !hash.startsWith("#q")) {
      const target = fs.readFileSync(path.join(ROOT, p, "index.html"), "utf8");
      ok(idsOf(target).has(hash.slice(1)), `${slug}: anchor ${p}${hash}`);
    }
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) ok(own.has(m[1]), `${slug}: own anchor #${m[1]}`);
}
// ---- English editions (stand-alone pages paired by "alt")
for (const slug of ["vectors-3d-em", "transformer-integrals"]) {
  const f = path.join(ROOT, `en/learn/electromagnetics/${slug}/index.html`);
  ok(fs.existsSync(f), `en ${slug} built`);
  const html = fs.readFileSync(f, "utf8");
  ok(!html.includes("katex-error"), `en ${slug} has no KaTeX errors`);
  const art = html.slice(html.indexOf("<article"), html.indexOf("</article>")).replace(/<[^>]+>/g, " ").replace("ภาษาไทย", "");
  ok(!/[\u0E00-\u0E7F]/.test(art), `en ${slug} has no Thai text in the article`);
  ok(html.includes(`hreflang="th" href="https://modsengineeringmath.com/learn/electromagnetics/${slug}/"`), `en ${slug} hreflang th`);
  ok(fs.readFileSync(path.join(ROOT, `learn/electromagnetics/${slug}/index.html`), "utf8").includes(`hreflang="en" href="https://modsengineeringmath.com/en/learn/electromagnetics/${slug}/"`), `th ${slug} hreflang en`);
  ok(sitemap.includes(`/en/learn/electromagnetics/${slug}/`) && llms.includes(`/en/learn/electromagnetics/${slug}/`), `en ${slug} in sitemap and llms.txt`);
  ok(/"@type":\s*"FAQPage"/.test(html), `en ${slug} FAQPage`);
  for (const m of html.matchAll(/href="(\/[^"#?]*)(#[^"]*)?"/g)) {
    const p = m[1];
    if (/\.(css|js|png|jpg|webp|svg|ico|xml|txt|json|md|webmanifest)$/.test(p)) continue;
    ok(fs.existsSync(path.join(ROOT, p, "index.html")) || redirects.has(p.replace(/\/$/, "")) || fs.existsSync(path.join(ROOT, p)), `en ${slug}: link ${p}`);
  }
}
// ---- chapter 29 (2026-12-04): the pages left the integral chapter; old URLs must redirect and no copy may stay behind
ok(fs.existsSync(path.join(ROOT, "learn/electromagnetics/index.html")), "chapter hub built");
for (const slug of SLUGS) {
  for (const pre of ["/learn/integral-calculus/", ...(["vectors-3d-em", "transformer-integrals"].includes(slug) ? ["/en/learn/integral-calculus/"] : [])]) {
    ok(redirects.has(pre + slug), `redirect ${pre}${slug}/`);
    ok(!fs.existsSync(path.join(ROOT, pre, slug, "index.html")), `no stale copy at ${pre}${slug}/`);
  }
}
console.log(fails ? `${fails} of ${checks} checks failed` : `all ${checks} checks passed`);
process.exit(fails ? 1 : 0);
