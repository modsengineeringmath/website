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

// 8. the conventions of an English-language site (2026-12-29, README "Style of the English pages"): American spelling, 50%, Dec 29, 2026, "and",
//    typographic apostrophes, titles that fit a result page, the author's real name, x-default = the English page of each pair
const BRITISH = new RegExp("\\b(" + [
  "(?:colour|behaviour|favour|honour|labour|neighbour|vapour|harbour|armour|odour|rigour|humour)\\w*", "(?:centre|metre|kilometre|centimetre|millimetre|litre|fibre|theatre|calibre)[sd]?",
  "(?:analys|catalys|paralys)(?:e|ed|ing)", "(?:organ|recogn|optim|minim|maxim|normal|linear|magnet|energ|synchron|stabil|summar|visual|general|special|standard|character|util|initial|discret|parametr|polar|ion|oxid|factor|memor|emphas|critic|real|priorit|categor|crystall|neutral|pressur|vapor|steril|final|revolution|rigor|author|custom|modern|local|central|digit|equal)is(?:e|es|ed|er|ers|ing|ation|ations|able)",
  "de-?energis\\w*", "(?:model|travel|cancel|label|signal|level|fuel|channel|tunnel|pedal|total)l(?:ed|ing|er|ers)", "aluminium", "sulph\\w*", "programmes?", "catalogues?", "analogues?", "(?:un)?earth(?:ing|ed)", "tyres?", "kerbs?", "grey", "storeys?", "defence", "licence", "ageing", "judgement", "fulfil", "enrol", "instalments?",
  "per cent", "learnt", "burnt", "spelt", "whilst", "amongst", "towards", "anti-?clockwise", "maths", "straight away", "the other way round", "for ever", "tonnes?",
  "(?:after|on|up|down|back|for)wards", "parlour", "saltpetre", "caesium", "sceptic\\w*", "mould\\w*", "plough\\w*", "manoeuvr\\w*", "practis(?:e|es|ed|ing)", "artefacts?", "skilful\\w*", "post-war", "(?:in|on) hospital", "at university(?! level)",
  "in (?:the |your )?exams?(?! hall| room)", "reflect(?:s|ed|ion|ions)? in (?:the|its) (?=[xy]-axis|line)",
].join("|") + ")\\b", "i");
const REFERENCES = /ageing mechanisms in Lithium-ion batteries|The Stabilisation of the Leaning Tower of Pisa|Modelling Switching-Converter Power Stages|Attempts to Rigorise It|Grounding \(Earthing\)/gi; // titles of publications keep their spelling; one mention of the IEC word
const NAMES = /Simon & Schuster|Harper & Brothers|Fitzgerald & Kingsley|Hayt & Buck/g; // publishers and authors keep "&"
const NEARBY = /\bin the region\b(?! of)|\bour (?:country|region|systems|utility|grid)\b|\bneighboring countries\b/i; // the reader may live anywhere: name the place
const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)";
const unescape = (t) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const SUFFIX = " | Mod's Engineering Math", titles = new Map();
for (const p of [...en, "/en/404.html", "/learn/en/404.html"]) {
  const src = read(p), h = strip(src), get = (re) => unescape(h.match(re)?.[1] || ""), is404 = p.endsWith("404.html");
  const title = get(/<title>([^<]*)<\/title>/), desc = get(/<meta name="description" content="([^"]*)"/), h1 = unescape(text((h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || "").replace(/<annotation[\s\S]*?<\/annotation>|<math[\s\S]*?<\/math>/g, "")));
  const body = h.slice(h.indexOf("<body")).replace(/<annotation[\s\S]*?<\/annotation>|<(code|pre|math)\b[\s\S]*?<\/\1>/g, " ");
  const seenText = unescape(text(body)), spoken = [...body.matchAll(/\s(?:alt|aria-label|title|placeholder)="([^"]*)"/g)].map((m) => unescape(m[1])).join(" | ");
  const all = [title, desc, seenText, spoken].join(" | ").replace(REFERENCES, "");
  const parts = unescape(body.replace(/<[^>]+>/g, " | ")) + spoken; // one label per part: an axis number next to "% of DOL" is no "160 %"
  const near = (re) => { const m = all.match(re); return m ? all.slice(Math.max(0, m.index - 25), m.index + m[0].length + 20) : ""; };
  ok(!near(BRITISH), `${p}: British spelling: "${near(BRITISH)}"`);
  ok(!near(NEARBY), `${p}: a place the reader cannot know, name it: "${near(NEARBY)}"`);
  const pct = parts.match(/.{0,20}\d %(?![A-Z]).{0,12}/);
  ok(!pct, `${p}: a space before %: "${pct?.[0]}"`);
  ok(!near(new RegExp(`\\b\\d{1,2} ${MONTH}\\.? \\d{4}\\b`)), `${p}: date not in the form Dec 29, 2026: "${near(new RegExp(`\\b\\d{1,2} ${MONTH}\\.? \\d{4}\\b`))}"`);
  const amp = all.replace(NAMES, "").match(/.{0,20}[a-z)] & [a-z].{0,15}/i);
  ok(!amp, `${p}: "&" for "and": "${amp?.[0]}"`);
  const straight = unescape(text(body.replace(/<(svg|textarea)\b[\s\S]*?<\/\1>/g, " "))).match(/.{0,15}\p{L}'\p{L}.{0,10}/u);
  ok(!straight, `${p}: straight apostrophe in the text: "${straight?.[0]}"`);
  ok(p === "/en/" || p === "/en/about/" || !/Ajarn/i.test(all), `${p}: "Ajarn Mod" where the author's name belongs`);
  ok(h.includes(`<meta property="og:site_name" content="${"Mod's Engineering Math"}">`) || h.includes(`<meta property="og:site_name" content="Mod&#39;s Engineering Math">`), `${p}: og:site_name`);
  ok(!/<header class="site-head[\s\S]*?youtube\.com[\s\S]*?<\/header>/.test(h), `${p}: the header of an English page has no YouTube button (the videos are in Thai)`);
  if (is404) continue;
  ok(p === "/en/" ? title.length <= 60 : title.endsWith(SUFFIX) && title.length - SUFFIX.length <= 60, `${p}: <title> is longer than 60 characters${p === "/en/" ? "" : ` or does not end with "${SUFFIX}"`}: ${title}`);
  ok(h1.length > 0 && h1.length <= 72, `${p}: H1 has ${h1.length} characters: ${h1}`);
  ok(desc.length >= 100 && desc.length <= 162, `${p}: description has ${desc.length} characters`);
  ok(!titles.has(title), `${p}: same <title> as ${titles.get(title)}`); titles.set(title, p);
  const a = hreflang(h);
  ok(a["x-default"] === (p === "/en/" ? "/" : p), `${p}: x-default leads to ${a["x-default"]}`);
  // the name of a chapter on the course page is the H1 of the chapter
  const hub = p.match(/^(\/learn\/en\/[\w-]+\/)[\w-]+\/$/)?.[1];
  if (hub) ok(unescape(text(html.get(hub).replace(/<annotation[\s\S]*?<\/annotation>|<math[\s\S]*?<\/math>/g, ""))).includes(h1), `${p}: the course page does not use this page's H1: ${h1}`);
}
for (const [t, e] of enOf) ok(hreflang(html.get(t))["x-default"] === (t === "/" ? "/" : e), `${t}: x-default should be ${t === "/" ? "/" : e}`);
//    words the style sheets write (content: "…"): a Thai one needs its English twin, ":lang(en) <same selector>", because no other check sees them
for (const f of fs.readdirSync(path.join(ROOT, "assets")).filter((x) => x.endsWith(".css"))) {
  const rules = [...fs.readFileSync(path.join(ROOT, "assets", f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2].match(/content:([^;]*)/)?.[1] || ""]);
  for (const [sel, content] of rules) if (/[\u0E01-\u0E7F]/.test(content) && !/lang\(th\)/.test(sel))
    ok(rules.some(([s2, c2]) => s2 === ":lang(en) " + sel && c2 && !/[\u0E01-\u0E7F]/.test(c2)), `assets/${f}: ${sel} writes ${content.trim()} on English pages too`);
}
//    numbers the build writes: no marker left empty on any page, and "15 pages" on a course page is the number of its pages
for (const p of [...en, ...th]) { const m = read(p).match(/<!--[a-z-]+-count(?::[^>]*)?-->/); ok(!m, `${p}: the build did not fill in ${m?.[0]}`); }
for (const c of ["precalculus", "motor-control", "plc"]) {
  const real = en.filter((p) => p.startsWith(`/learn/en/${c}/`)).length - 1, typed = [...(read(`/learn/en/${c}/`).match(/<main[\s\S]*<\/main>/)?.[0] || "").matchAll(/\b(\d+)[ -]pages?\b/g)].map((m) => +m[1]);
  ok(typed.length > 0 && typed.every((x) => x === real), `/learn/en/${c}/: says ${[...new Set(typed)].join(", ")} pages, there are ${real}`);
}
//    the same spelling in the English texts of the calculators and labs (string literals without Thai)
for (const f of fs.readdirSync(path.join(ROOT, "assets")).filter((x) => x.endsWith(".js"))) {
  const js = fs.readFileSync(path.join(ROOT, "assets", f), "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "").replace(/\s\/\/ .*$/gm, "");
  for (const m of js.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) if (/[a-z]{3} [a-z]/i.test(m[1]) && !/[\u0E01-\u0E7F]/.test(m[1])) ok(!BRITISH.test(m[1]), `assets/${f}: British spelling: "${m[1].slice(0, 90)}"`);
}

console.log(`${en.length} English pages, ${th.length} Thai pages (${enOf.size} with an English edition)`);
if (bad) { console.error(`${bad} of ${n} checks failed`); process.exit(1); }
console.log(`all ${n} checks passed`);
