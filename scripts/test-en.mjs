// Checks for the English edition:  node build.mjs && node scripts/test-en.mjs
// The English edition reads like an international site: a reader who starts at /en/ reaches every English page through English pages
// only, sees no Thai text, and is never led to a page in Thai; the TH | EN switch in the header is the only way over. Also checks that
// switch on every page. README "English edition: /en/".
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, ".."), SITE = "https://modsengineeringmath.com";
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.error("✗ " + msg); } };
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

// 3. nothing in Thai on an English page, menus and switches included (<code> samples are fine; amounts say THB or baht, not ฿),
//    nor in what the browser, a search engine or a feed reader gets with it: page source, Markdown copy, search index, feed, manifest
const thaiIn = (s) => (s.replace(/<code>[\s\S]*?<\/code>|`[^`\n]*`/g, " ").match(/[^<>"\n]*[\u0E01-\u0E7F][^<>"\n]*/g) || []).slice(0, 2).map((x) => x.trim().slice(0, 60)).join(" | ");
for (const p of en) {
  const left = thaiIn(html.get(p)), src = thaiIn(read(p)), md = file(p) + ".md";
  ok(!left, `${p}: Thai text: ${left}`);
  ok(left || !src, `${p}: Thai text in the page source (comment, script or JSON-LD): ${src}`);
  if (fs.existsSync(md)) { const m = thaiIn(fs.readFileSync(md, "utf8")); ok(!m, `${p}index.html.md: Thai text: ${m}`); }
}
for (const f of ["en/404.html", "learn/en/404.html", "en/search-index.json", "en/feed.xml", "en/site.webmanifest", "learn/en/precalculus/guide.md"]) {
  const t = thaiIn(fs.readFileSync(path.join(ROOT, f), "utf8")); ok(!t, `${f}: Thai text: ${t}`);
}
const index = fs.readFileSync(path.join(ROOT, "en/search-index.json"), "utf8");
for (const p of en) ok(index.includes(`"${p}"`), `en/search-index.json: ${p} is missing`);
for (const p of th) ok(!index.includes(`"${p}"`), `en/search-index.json: lists the Thai page ${p}`);

// 4. site name, Home and breadcrumbs stay in the English edition
for (const p of en) {
  const h = html.get(p);
  for (const m of h.matchAll(/<a class="(?:brand|nav-home)" href="([^"]*)"/g)) ok(m[1] === "/en/", `${p}: site name / Home leads to ${m[1]}`);
  const ld = read(p).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  for (const g of ld ? JSON.parse(ld[1])["@graph"] : []) if (g["@type"] === "BreadcrumbList") for (const x of g.itemListElement) ok(!x.item || isEn(x.item.replace(SITE, "")), `${p}: breadcrumb JSON-LD leads to ${x.item}`);
}

// 5. no link on an English page leads to a page in Thai, except the TH | EN switch in the header; no text points to a Thai edition
for (const p of en) {
  const h = html.get(p).replace(/<nav class="nav-lang"[\s\S]*?<\/nav>/g, "");
  for (const l of links(h)) {
    const base = l.href.replace(SITE, "").split(/[?#]/)[0];
    ok(!base.startsWith("/") || isEn(base) || /\.\w+$/.test(base), `${p}: "${l.text.slice(0, 40)}" leads to ${l.href}, a page in Thai`);
  }
  const note = text(h).match(/.{0,30}\b(?:Thai (?:library|edition|version|original|page)|English (?:version|lessons|articles))\b.{0,30}/i);
  ok(!note, `${p}: speaks of a Thai or an English edition: "${note?.[0]}"`);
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
