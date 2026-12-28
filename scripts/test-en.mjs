// Checks for the English edition:  node build.mjs && node scripts/test-en.mjs
// A reader who starts at /en/ must be able to reach every English page through English pages only, see no Thai text, and be told
// before a link leads to a page in Thai. Also checks the TH | EN switch in the header of every page. README "English edition: /en/".
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, ".."), SITE = "https://modsengineeringmath.com";
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.error("✗ " + msg); } };
const WANTS_THAI = /\bThai (?:library|edition|version|page|home page)\b/i; // as in build.mjs: such a link must lead to the Thai page
const isEn = (p) => /^\/(?:en|learn\/en)(?:\/|$)/.test(p);
const file = (p) => path.join(ROOT, p, p.endsWith("/") ? "index.html" : "");
const read = (p) => fs.readFileSync(file(p), "utf8");
const strip = (h) => h.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, " ");
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const links = (h) => [...h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>(\s*\((?:in )?Thai[^)]{0,20}\))?/g)].map((m) => ({ attrs: m[1], href: m[1].match(/\shref="([^"]*)"/)?.[1] || "", text: text(m[2]) + (m[3] || "") }));
const hreflang = (h) => Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2].replace(SITE, "")]));

const pages = [...fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ""));
const html = new Map(pages.map((p) => [p, strip(read(p))]));
const en = pages.filter(isEn), th = pages.filter((p) => !isEn(p));
const enOf = new Map(); // Thai page → its English edition
for (const p of th) { const e = hreflang(html.get(p)).en; if (e) enOf.set(p, e); }

// 1. TH | EN switch in the header of every page
for (const p of pages) {
  const bar = html.get(p).match(/<nav class="nav-lang"[\s\S]*?<\/nav>/g) || [];
  ok(bar.length === 1, `${p}: ${bar.length} header switches`);
  if (bar.length !== 1) continue;
  const l = links(bar[0]);
  ok(l.length === 1 && /aria-current="true">(TH|EN)</.test(bar[0]), `${p}: header switch should have one current language and one link`);
  const [to, note] = (l[0]?.href || "").split("#"); // #thai-only: the list opens with a line saying that the page has no English edition
  ok(isEn(to) !== isEn(p) && fs.existsSync(file(to)), `${p}: header switch leads to ${to}`);
  const twin = isEn(p) ? hreflang(html.get(p)).th : enOf.get(p);
  if (twin) ok(to === twin && !note, `${p}: header switch leads to ${l[0]?.href}, its twin is ${twin}`);
  else ok(isEn(p) || (note === "thai-only" && html.get(to)?.includes('id="thai-only"')), `${p}: header switch leads to ${l[0]?.href} without the note`);
}

// 2. pairs: every English page has a Thai twin that points back
for (const p of en) {
  const h = html.get(p), a = hreflang(h);
  ok(/<html lang="en">/.test(h), `${p}: <html lang> is not en`);
  ok(a.en === p && a.th && enOf.get(a.th) === p, `${p}: hreflang pair is not reciprocal (th: ${a.th})`);
}

// 3. nothing in Thai on an English page, menus and switches included (<code> samples are fine; amounts say THB or baht, not ฿)
for (const p of en) {
  const left = html.get(p).replace(/<code>[\s\S]*?<\/code>/g, " ").match(/[^<>"]*[\u0E01-\u0E7F][^<>"]*/g) || [];
  ok(!left.length, `${p}: Thai text: ${left.slice(0, 2).map((x) => x.trim().slice(0, 60)).join(" | ")}`);
}

// 4. site name, Home and breadcrumbs stay in the English edition
for (const p of en) {
  const h = html.get(p);
  for (const m of h.matchAll(/<a class="(?:brand|nav-home)" href="([^"]*)"/g)) ok(m[1] === "/en/", `${p}: site name / Home leads to ${m[1]}`);
  for (const l of links(h)) if (WANTS_THAI.test(l.text)) ok(!isEn(l.href), `${p}: "${l.text.slice(0, 40)}" leads to the English page ${l.href}`);
  for (const l of links(h)) if (l.href === "/") ok(/hreflang="th"/.test(l.attrs), `${p}: "${l.text}" leads to the Thai home page`);
  const ld = read(p).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  for (const g of ld ? JSON.parse(ld[1])["@graph"] : []) if (g["@type"] === "BreadcrumbList") ok(g.itemListElement[0].item !== SITE + "/", `${p}: breadcrumb JSON-LD starts at the Thai home page`);
}

// 5. links from English text to Thai pages: marked, and only when there is no English edition of that page (or of that section)
for (const p of en) {
  const main = html.get(p).match(/<main id="main">([\s\S]*)<\/main>/)[1].replace(/<nav class="lang-sw"[\s\S]*?<\/nav>/g, "");
  for (const l of links(main)) {
    const [q, id] = l.href.split("#"), base = q.split("?")[0];
    if (!base.startsWith("/") || isEn(base) || /\.\w+$/.test(base)) continue;
    ok(/hreflang="th"/.test(l.attrs) && (/class="[^"]*\bth-only\b/.test(l.attrs) || /\bthai\b/i.test(l.text)), `${p}: link to ${l.href} ("${l.text.slice(0, 40)}") does not say it is in Thai`);
    const e = enOf.get(base);
    ok(!e || WANTS_THAI.test(l.text) || (id && !html.get(e)?.includes(`id="${id}"`)), `${p}: link to ${l.href} although ${e} exists`);
  }
}

// 6. every English page can be reached from /en/ without leaving the English edition
const seen = new Set(["/en/"]), queue = ["/en/"];
while (queue.length) for (const l of links(html.get(queue.shift()) || "")) {
  const q = l.href.split(/[?#]/)[0];
  if (isEn(q) && html.has(q) && !seen.has(q)) seen.add(q), queue.push(q);
}
for (const p of en) ok(seen.has(p), `${p}: no way there from /en/ through English pages`);

// 7. links on the hand-written English pages, the not-found pages and the redirects
for (const p of ["/en/", "/en/about/", "/learn/en/"]) for (const l of links(html.get(p))) {
  const [q, id] = l.href.split("#"), base = q.split("?")[0];
  if (!l.href.startsWith("/")) continue;
  ok(fs.existsSync(file(base)), `${p}: broken link ${l.href}`);
  if (id && fs.existsSync(file(base))) ok(read(base).includes(`id="${id}"`), `${p}: no #${id} on ${base}`);
}
for (const f of ["en/404.html", "learn/en/404.html"]) {
  const h = fs.readFileSync(path.join(ROOT, f), "utf8");
  ok(/<html lang="en">/.test(h) && /content="noindex"/.test(h), `${f}: must be English and noindex`);
}
const rules = fs.readFileSync(path.join(ROOT, "_redirects"), "utf8").split("\n").map((l) => l.trim().split(/\s+/)).filter((r) => r[0]?.startsWith("/"));
ok(rules.some((r) => r[0] === "/en" && r[1] === "/en/"), "_redirects: /en should lead to /en/");
for (const [from, to] of rules) {
  ok(!(html.has(from) && isEn(from)), `_redirects: ${from} hides an English page`);
  if (/^\/en(gli\w+)?\//.test(from) && to?.startsWith("/") && !/[*:]/.test(from)) ok(fs.existsSync(file(to.split("#")[0])), `_redirects: ${from} → ${to} does not exist`);
}

console.log(`${en.length} English pages, ${th.length} Thai pages (${enOf.size} with an English edition)`);
if (bad) { console.error(`${bad} of ${n} checks failed`); process.exit(1); }
console.log(`all ${n} checks passed`);
