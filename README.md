# modsengineeringmath.com

Static site served by Cloudflare Pages straight from this repo (no build step on Cloudflare).
The HTML in the repo root, `about/` and `learn/` is generated — edit `src/` and rebuild.

## Site structure rules (added 2026-11-21) — every new page must fit one of these; do not invent new top-level paths
The site was getting cluttered; the online classroom `/courses/` was removed on 2026-11-21 (all its URLs 301 to
`/learn/control-systems/` or `/learn/en/`, see `_redirects`). From now on:
- **Lessons** live only under `/learn/<topic>/<page>/` (one topic = one entry in `TOPICS`). Never start a second copy of a subject
  elsewhere (no new "course", "classroom" or "e-learning" trees); a teaching sequence is a hub page inside the topic.
- **Calculators** live only under `/tools/<name>/` (English `/en/tools/<name>/`). A lesson that needs one embeds it or links to it.
- **Articles** `/blog/<slug>/`, **solutions** `/solutions/<slug>/`, **videos** `/videos/<slug>/`, **history** `/history/…`.
- **English pages**: `/en/` is the English home page (see "English edition: /en/"). New English sections go under `/en/…` mirroring the Thai path. The existing `/learn/en/…` lessons stay where
  they are (they already rank); do not move them. **An English page has no Thai text and no link to a page in Thai** except the TH | EN switch in the
  header (owner's rule, 2026-12-29); Thai pages may use English.
- **Never change or delete a live URL** without adding a 301 line to `_redirects` in the same commit.
- **Never type counts or chapter numbers by hand** on hub/home pages: use `<!--page-count:<topic>-->`, `<!--chapter:<topic>-->`,
  `<!--formula-count:<topic>-->`, `<!--solution-count-->`, `<!--blog-count-->`, `<!--video-count-->` (build.mjs fills them in).
- A new top-level menu item needs the owner's explicit approval.

## Checklist for every new page or article (Claude sessions: follow this without being asked)
The owner should only have to say what to write. Every addition goes through these steps:
1. **Write the source.** Lessons: `src/pages/learn/…` plus the entry in `TOPICS` (build.mjs). Articles: `src/pages/blog/<slug>.html`
   and, when an English edition is wanted, `src/pages/en/blog/<same slug>.html`. Solutions: `node scripts/new-solution.mjs`.
   The sections below give the details for each series.
2. **Log it in `data/updates.json` every time** — the home page promises that every new lesson, lab, exam set, article and
   solution is recorded. Newest first; `tag` is one of บทเรียน · แล็บ · แนวข้อสอบ · บทความ · เฉลยโจทย์ · เว็บไซต์; Thai `text`,
   `link`, `linkText`, optional `links`. Give `"hero"` (a short Thai headline) only to the day's headline item: the first entry
   with `hero` and `link` becomes the "ใหม่" banner at the top of the home page. Site-plumbing changes (tag เว็บไซต์) get no `hero`
   and go after the day's content entries.
3. **Build and test:** `npm install` (first time), `node build.mjs`, then the tests that apply — `node scripts/test-blog.mjs`
   (articles, both languages), `node scripts/test-solutions.mjs` (solutions), `node scripts/test-en.mjs` (always: header switch and
   English edition), `node scripts/test-geo.mjs` (after touching `functions/index.js`), and the series tests in `scripts/test-*.mjs`.
   After changing a widget or a figure on English pages also run `python3 scripts/sweep_en.py` (see "Checking what the browser really shows").
4. **Share images** for new pages: `python3 scripts/og.py --prefix <key>` then `node build.mjs` again (needs Playwright and
   Chromium; if they are missing, say so instead of skipping silently). The script shrinks a long symbol or title until it fits and rewrites a
   picture only when it looks different; a title over 60 characters is cut at its first colon (the rest becomes the second line) unless the
   page has its own `"og": {"title"}`.
5. **Commit sources and generated files together and push to `main`**; Cloudflare Pages deploys in about a minute.

Automatic, nothing to edit by hand: sitemap.xml, llms.txt, llms-full.txt, the Markdown copy (`index.html.md`), search-index.json,
mcp-index.json (so the `/mcp` connector in Claude finds the page), feed.xml, JSON-LD, prev/next, hub and category lists, `_headers`.

## Calculators: /tools/ and /en/tools/ (added 2026-11-10)
Hub `src/pages/tools/index.html` + 9 tool pages, each with an English twin of the same slug in `src/pages/en/tools/` (paired by
`"alt"` in the meta block → reciprocal hreflang, TH/EN switch, og:locale): `latex-equation-editor`, `laplace-transform-calculator`,
`inverse-laplace-transform-calculator`, `fourier-series-calculator`, `derivative-calculator`, `integral-calculator`, `area-calculator`,
`power-factor-calculator`, `electricity-bill-calculator`; added since: `ode-solver`, `convolution-calculator` (ms-lab.js), and on 2026-12-28
`root-locus-bode-nyquist` (cs-ui.js), `lesson-editor` in English (editor.js, one draft per language) and `/en/tools/matrix-calculator/` (linalg.js;
its Thai twin is the lesson page `/learn/linear-algebra/matrix-lab/`, listed in `TH_TWIN` of test-tools.mjs). The pages are ordinary hand-edited sources: explanations, tables, FAQ and
`"keywords"` are written per language; the widget is one line, `<div class="mt-tool" data-tool="…">`, and takes its language from `<html lang>`.
- `assets/mt-core.js` (`window.MTCore`, no DOM): expression parser → tree, simplifier, TeX/plain printers, exact differentiation,
  rule-based integration (table, linear and u-substitution, by parts, partial fractions, trig powers), Gauss–Kronrod quadrature,
  Laplace transform of exponential-polynomials with steps/unit step/delta, Fourier coefficients of piecewise functions, `niceTex`
  (recognises fractions and multiples of π, 1/π, √2 …).
- `assets/mt-ui.js`: the nine widgets, Thai and English texts side by side in `L("ไทย", "English")`. Inputs come from the query string, so
  results are linkable (`/tools/derivative-calculator/?f=x^2*sin(x)`). **Rule: a symbolic answer is shown only after an independent
  numerical check** (derivative vs finite differences, antiderivative differentiated back, Laplace vs ∫f(t)e^{-st}dt, inverse Laplace
  transformed forward). Keep that rule when adding a tool.
- Inverse Laplace reuses `lap-core.js`; integrals the rule table cannot do fall back to `assets/vendor/nerdamer.min.js` (loaded on demand,
  result goes through the same check); image export uses `assets/vendor/mathjax-tex-svg.js` (loaded on demand). Both are copied from
  `node_modules` by build.mjs like the other vendor files.
- **Equation board** (added 2026-12-04, below the editor on both `latex-equation-editor` pages, section `#board` + size table `#sizes` +
  how-to `#board-how`): `assets/mt-board.js` + `assets/mt-board.css` (page meta `"css"`), widget `<div class="mt-board">`, separate from
  `mt-ui.js` so the original editor is untouched. One SVG at the exact pixel size of a preset (`PRESETS` at the top of the file: 1:1, 4:5, 3:4,
  9:16, 16:9 ×3, 1.91:1 ×2, 4:3, A4, custom; each with the platforms it suits — keep the size table on both pages in step with it).
  Objects: LaTeX (multi-line), text with `$…$`, function graphs (MTCore parser; ticks/labels typeset by MathJax), arrows, shapes,
  highlighter, pen, images. Export PNG/PNG 2×/JPG/SVG with the site fonts embedded from `fonts.css`; autosave in localStorage `mt-board-v1`.
- **Syntax, graph templates and AI prompts** (added 2026-12-05, between the editor and the board on both `latex-equation-editor` pages,
  section `#ai-pack`): `assets/mt-aipack.js` + `assets/mt-aipack.css` (page meta `"scripts"`/`"css"`), widget `<div class="mt-aipack">`.
  It only reads the editor's `#mt-tex` (input events + a 1.5 s poll, so palette buttons, templates and plain mode are followed) and never
  writes to it. Three parts: the equation in 7 copy formats (`$$…$$`, LaTeX, `$…$`, `\[…\]`, numbered `equation`, MathML via KaTeX,
  Unicode); 10 graph templates (`TPL` at the top) with its own small parser → LaTeX / NumPy / pgfplots / GeoGebra / Unicode printers,
  numerical roots, extrema, asymptotes and a Simpson integral for the shaded area, and TikZ, Python, Desmos, GeoGebra code; prompts for
  AI chats (explain, solve and check, practice set, plotting code with the generated code as a starter) and for image generators
  (ChatGPT, Gemini, Midjourney `--ar … --no`, Stable Diffusion positive/negative; aspect ratios match the board presets). Thai and English
  text side by side in `L("ไทย", "English")`, prompts written in the page language. "Put this graph on the image board" fires the
  document event `mt-board:add-graph` (detail = fields of a board graph object), which `mt-board.js` listens for. State in localStorage
  `mt-aipack-v1`.
- **Electricity tariff: `assets/thai-tariff.js` is the only file to edit** when the ERC announces a new Ft (every 4 months) or MEA/PEA
  change the schedule; instructions and sources are at the top of that file. Then update the rate tables and the worked example in
  the two `electricity-bill-calculator.html` pages, run the test, and log the change in `data/updates.json`.
- Check: `node build.mjs && node scripts/test-tools.mjs` (engine cases, the bill examples printed on the pages, TH⇄EN pairing, JSON-LD,
  sitemap/llms.txt, internal links, no Thai text in the English pages). Social images: `python3 scripts/og.py --prefix tools` and `--prefix en-tools`.
- The nav "เครื่องมือ" list is in `src/layout.html`; its English labels and `/en/tools/` links are the `EN_CHROME` pairs in build.mjs.
- **A new calculator** goes into: both hub pages (card + `ItemList` entry + `numberOfItems`), the menu line in `src/layout.html` with its
  `EN_CHROME` pair, `EN_TOOLS` (English footer), `SLUGS` in test-tools.mjs. **The English hub lists only tools that work in English**: until a
  Thai-only tool is translated (today: the sequence and series calculators, the solar design lab) it is not linked there.
- Money on English pages is written THB, not ฿ (test-en.mjs checks it). Large and small axis numbers go through `MK.tick` (mathkit.js): 2×10⁷, not 2.00e+7.
  Short URLs (`/calculators`, `/bill`, `/latex`, `/rai`, `/pf-calculator` …) are in `_redirects`.

## History of mathematics & engineering: /history/ and /en/history/ (added 2026-11-12)
Hub `src/pages/history/index.html` + 6 discipline hubs (`mathematics`, `electrical-engineering`, `civil-engineering`,
`mechanical-engineering`, `chemical-engineering`, `industrial-engineering`, each `src/pages/history/<discipline>/index.html`) +
28 branch pages (`src/pages/history/<discipline>/<branch>.html`). Every file has an English twin with the same path under
`src/pages/en/history/`, paired by `"alt"` in the meta block (reciprocal hreflang, TH/EN switch, og:locale). 68 pages in all.
- **The HTML files are the source** (hand-editable like `/tools/`); they were scaffolded once by a script that is not in the repo.
  To add a branch page, copy a sibling in both languages, change the meta block and the content, add the page to the
  `hx-strip` nav and the prev/next `hx-next` links of its siblings and to the cards and `ItemList` of the discipline hub (both languages).
- Page anatomy: header (crumbs, `<!--lang-switch-->`, eyebrow, h1, lede) → `nav.hx-strip` (pages of the discipline, current one has
  `aria-current`) → narrative `section.tsec` blocks → `ol.hx-tl` timeline (`<li><time>year</time><p>…</p></li>`) →
  `div.hx-people` cards (`article.hx-person` with `h3[id]`, `.hx-yr`) → links into lessons → `<!--faq-->` → `ul.hx-refs` sources →
  `nav.hx-next` → `<!--pager-->` (build.mjs puts the share bar there for every `/history/` route). Styles: `assets/history.css`
  (loaded through `"css"` in the meta block).
- JSON-LD is written in each meta block: branch pages `Article` (with `about`, `mentions` → `Person` + Wikipedia `sameAs`,
  `workTranslation`/`translationOfWork`) + `BreadcrumbList` + `FAQPage`; hubs `CollectionPage` + `ItemList`. Keep the `faq` in the
  meta block and the `FAQPage` in sync when editing a question.
- Writing rules used: Thai and English are full parallel texts (no Thai left in English pages; Thai government sources get an
  English description in the English edition). Years in Common Era; Thai events also carry B.E. in the Thai text. Every factual
  page lists its sources. English pages link to English pages only (see "English edition: /en/").
- History links in the header menu "เพิ่มเติม" (`aria-controls="navmore"`, English labels in `EN_CHROME`), footer link, home section `#history`,
  llms.txt section "History of mathematics and engineering". Short URLs (`/history-of-mathematics`, `/war-of-the-currents`,
  `/history-of-calculus`, `/mathematicians` …) are in `_redirects`.
- Social images: `python3 scripts/og.py --prefix history` and `--prefix en-history`, then `node build.mjs`.

## Update the status feed (no build needed)
Edit `data/updates.json` (on GitHub web or the GitHub app is fine) and commit.
The home page box "มีอะไรใหม่บนเว็บไซต์" (`/#updates`, newest 6 entries), the changelog page `/updates/` and the profile page
all read this file live, so the change shows up after Cloudflare deploys (~1 min). Put the newest entry first.

```json
{ "date": "2026-10-08", "tag": "งานสอน", "text": "ข้อความสเตตัส", "link": "/learn/", "linkText": "ดูเพิ่มเติม" }
```
`link` and `linkText` are optional. `now` holds the "ตอนนี้กำลังทำ" list.
Run the build occasionally so the pre-rendered copy (for search engines) matches.

## AI assistants: Markdown copies and the MCP endpoint (added 2026-10-25)
- **Markdown copies:** every indexable page (lessons, articles in both languages, worked solutions, hubs, about) gets
  `<page URL>index.html.md` (front matter + description + the page text with math as LaTeX + FAQ) and a
  `<link rel="alternate" type="text/markdown">` in its head. Pages with `noindex` or `"noLlms": true` are skipped.
  `MD_GUIDES` in build.mjs adds the hand-written series guides (`src/md/*.md` → `/learn/<series>/guide.md`, `{{updated}}` comes from the hub's meta).
  build.mjs writes the block between `# BEGIN generated: markdown copies` and `# END generated` in `_headers`: `/*.md` → text/markdown,
  `/*index.html.md` and `/*guide.md` → `Link: <https://modsengineeringmath.com/:splat>; rel="canonical"` (the HTML page). It checks every copy
  against those rules, so a guide must live at `<hub route>guide.md`.
- **MCP server:** `functions/mcp.js` is a Cloudflare Pages Function at `https://modsengineeringmath.com/mcp` — a read-only
  Model Context Protocol server (Streamable HTTP, stateless JSON, no sign-in) that Claude and other AI apps can add as a connector.
  Tools: `search_site` (same weights as the header search, plus: listing pages rank lower and TH/EN twins are merged), `get_page`
  (the Markdown copy, one section by heading text or `#anchor`, long pages in 40,000-character parts, follows `_redirects`),
  `list_topics` (from the Lessons/Articles/Worked solutions/labs sections of llms.txt) and `get_updates` (`data/updates.json`).
  A browser GET shows a Thai help page. It reads only static files through `env.ASSETS`, so it needs no bindings, secrets or database.
- **`mcp-index.json`** (build output) is the search index in flat arrays for the function: a cold Worker parses it in a few ms
  (Workers Free allows 10 ms CPU per request). `search-index.json` stays the format for the header search.
- **`_routes.json`** limits Functions to the home page `/` (see "Visitors from abroad") and `/mcp`, `/mcp/*`: every other request is a plain
  static file and never counts toward the Workers Free quota (100,000 requests/day, shared by the two). If the quota is ever used up, `/mcp`
  stops until midnight UTC and `/` depends on one setting: Cloudflare Pages → Settings → Runtime → **Fail open** serves the static Thai home
  page, "Fail closed" shows an error page. Keep it on Fail open.
- Local test: `npx wrangler pages dev .` then POST JSON-RPC to `http://localhost:8788/mcp`
  (`{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_site","arguments":{"query":"bode"}}}`).
  Delete the `.wrangler/` folder it creates (it is in `.gitignore`).

## Reading order: `LEARN_TRACKS` (added 2026-12-04)
Chapter numbers are a topic's place in `TOPICS` and never move (they are written on pages, share images, videos and notes; new
topics are appended). The order readers follow is separate: `LEARN_TRACKS` in build.mjs puts every Thai topic in one of four tracks
(คณิตศาสตร์พื้นฐาน · คณิตศาสตร์วิศวกรรม · วงจร สัญญาณ และระบบควบคุม · ไฟฟ้ากำลังและงานประยุกต์), in curriculum order.
It drives `<!--topic-cards-->` (cards grouped by track, labelled "ขั้น k · บทที่ n"), the header menu panel คลังความรู้ (`navLearn()`), the hub pager and the last sub-page's
"บทถัดไป" link (`readingList()`; English editions follow their Thai twin), and the "Lessons (reading order)" list in llms.txt.
The build stops if a Thai topic is missing from the tracks or listed twice. The home page shows the same tracks through
`<!--track-map-->` (see "Home page and header").

## Home page and header (reworked 2026-12-04)
The home page was cut from ~30,000 px to ~11,400 px (desktop). Order: hero → `#learn` "เริ่มเรียนตรงไหน" (`<!--track-map-->`: the four
LEARN_TRACKS side by side, each topic with its chapter number, short names in `TOPIC_SHORT`; plus formula-table chips; an empty
`<span id="math">` keeps old `/#math` links working) → `#calculators` → `#updates` → `#path` → `#watch` → `#blog` → `#solutions` →
`#history` (compact chips) → `#about` → `#follow`. The per-subject feature blocks, the lab teasers, the second card list and the
lesson-editor box were removed; that content lives on the topic hubs. **Do not add a section per new subject**: a new topic shows up
in the track map by itself. Only `assets/home.js` is loaded on the home page.
Header and footer: see "Header menu and footer" below (the `nav-quick` bar of 2026-12-04 was folded into the new one-row menu).

## Header menu and footer (reworked 2026-12-18)
The old menu put 22 subject dropdowns (~250 links) in two header rows from 1900 px and ran under the site name on Full-HD screens;
below 1900 px the ☰ panel was a full-width list longer than the screen. Now:
- **One row from 1100 px**: คลังความรู้ ▾ · เครื่องมือ ▾ · บทความ · เฉลยโจทย์ · ดูคลิป · มีอะไรใหม่ · เพิ่มเติม ▾, then YouTube, search, theme.
  It is about 570 px wide and fits from 1100 px up (checked 1100–2560 px: never touches the site name, never scrolls sideways).
  Panels open on hover after a short pause, on click, or with Enter/Space; Esc or a click outside closes them (`assets/site.js`, "menu").
- **คลังความรู้ panel = `{{navLearn}}`**, written by `navLearn()` in build.mjs from `LEARN_TRACKS`: the four tracks side by side, every
  chapter with its number (same map as the home page), the chapter of the current page highlighted, and the formula-sheet chips
  (`NAV_QUICK`). Sub-pages are not listed in the menu: every hub lists its own pages, and every page in the sitemap is linked from
  some page's content or the footer (checked 2026-12-18), so nothing is orphaned. **Never hand-edit chapter links**; a new topic in
  `LEARN_TRACKS` appears by itself. English pages get their own panel, `navLearnEn()`: English lessons only (changed 2026-12-28).
- **เครื่องมือ** and **เพิ่มเติม** (history · English sections · about) are hand-edited lists in `src/layout.html`; their English text is
  `EN_CHROME` pairs, which match exact strings — after editing one of those lines, update its pair (the build prints a warning when a
  pair no longer matches). English pages show
  Lessons · Calculators · Articles · History · More (history by field, About, Privacy). Solutions and videos exist only in Thai and are not listed there.
- **Current section:** the menu item of the page's section is underlined. It comes from `"nav"` in the meta block, or from the path for articles, solutions,
  videos, calculators and history (`navKey` in build.mjs); `aria-current="page"` only on the section's own page. One item at a time: a group is not marked when a plain
  item is (English history pages: History, not More as well).
- **Keyboard:** Tab reaches every menu, Enter opens it, Esc closes it. On phones and tablets ☰ opened with the keyboard moves the cursor into the drawer,
  which stands before the button in the page. Esc closes the search box at once.
- **Below 1100 px** the same `<nav>` is a drawer behind ☰ (full width on phones, a 420 px panel from the right on tablets). Every group
  and each of the four tracks is an accordion; the track of the current chapter opens by itself (`data-open` written at build time).
- **Footer**: brand + follow links, then one column of site links (with the calculators and English links) and one column per reading
  track: chapter hubs first, their most-searched pages under them (`a.fl-sub`). All links of the old single 80-link column were kept;
  the hubs that were missing (precalculus, multivariable, electromagnetics, ODE, DC circuits, induction motor, motor control, PLC) were added.
- **TH | EN switch** (added 2026-12-28, approved by the owner): `{{navLang}}` = `langBar()` in build.mjs, in the header of every page.
  To make room, the desktop menu items sit closer together, the YouTube button moves into the drawer below 641 px, and the site name
  takes two lines on phones. Checked at 23 widths from 320 to 2560 px: nothing overlaps.
- A new top-level menu item still needs the owner's explicit approval (see "Site structure rules").

## English edition: /en/ (added 2026-12-28)
Goal: a reader who came for English stays in English. Everything below runs at build time, so the page sources need no special care.
- **Pages:** `/en/` (`src/pages/en/index.html`, pair of `/`), `/en/about/` (pair of `/about/`; keep the two in step, the Thai status feed is
  left out), and `en/404.html` + `learn/en/404.html` (Cloudflare Pages serves the nearest `404.html` up the tree). `/en` and `/english` → `/en/`.
- **Pairs:** `twinRoute()` finds the page in the other language: `"alt"` in the meta block, else the same sub-page of the topic's other
  edition, else the article with the same slug. It feeds hreflang, the switch inside the page and the TH | EN switch in the header. On a page
  without a pair the header switch leads to the same kind of page (`EN_SECTIONS`: a Thai-only lesson → `/learn/en/`; solutions, videos → `/en/`).
- **English lessons list:** `EN_LESSONS` = topics with an English edition + single lessons in `src/pages/en/learn/<topic>/`, in `LEARN_TRACKS`
  order. The Lessons menu, the footer (`footerEn()`), the cards on `/en/` and the not-found pages (`<!--en-courses-->`, `<!--en-singles-->`) and the
  "More lessons in English" box under single lessons (`enMore()`, needs `<!--pager-->`) are built from it: **a new translation shows up in all of
  them by itself**. Optional meta for a single lesson: `"short"` (menu label) and `"blurb"` (one line for the card); for a course, `blurb` in its topic.
- **Links in English text** (changed 2026-12-29; `englishOnly()` and `linksEn()` in build.mjs). Page sources may keep naming the Thai page of a lesson:
  - the page has an English edition: the link goes there, and a leftover "(in Thai)" is dropped;
  - it exists only in Thai: a list item that starts with the link, and a button or chip (`a.btn`, `a.chip`), is left out and **comes back by itself once the
    lesson is translated** (the build ends with "N links on M pages are left out until their lesson is translated");
  - running text: put the sentence between `<!--en-if-->` and `<!--/en-if-->`; it is shown when every page it links to exists in English;
  - any other link to a Thai-only page loses its link and is reported as `⚠ English edition — …`: rewrite the sentence or link to an English page.
  Do not write "in Thai", "Thai edition" or "the Thai library" on an English page. Facts about Thailand and notes on external Thai sources stay.
- **Chapter numbers:** Thai pages say บทที่ 21.5; English pages count inside their own course (Chapter 5) and name lessons by title, because an English
  reader never sees the Thai list. `chNo()` in build.mjs writes the numbers on hub cards and share images; eyebrows are typed in the page.
- **Search, feed, manifest:** English pages load `/en/search-index.json` (English pages only), announce `/en/feed.xml` (the English articles) and
  use `/en/site.webmanifest`. The share bar has Facebook, X and LinkedIn; LINE is on Thai pages only.
- **Pictures:** no Thai writing in a picture on an English page. Drawn figures have `-en` versions; two class photos have `-en` copies in which only
  the Thai handwriting on the board was painted over (see "About page photos"); a photo with a large Thai sign is left out.
- **"Now" list on /en/about/:** `"en"` next to `"text"` in the `now` items of `data/updates.json`; an item without `"en"` is not shown there.
- **Warnings:** the build prints `⚠ English edition — …` for Thai text left on an English page and for links that lost their target. It does not stop (a typo
  made on github.com must not block the site); `node scripts/test-en.mjs` does fail on it: no Thai letter in the text, source, Markdown copy, search index,
  feed or manifest, no link to a Thai page, the pairs, the switch on every page, and every English page reachable from `/en/` through English pages only.
- Share images: `python3 scripts/og.py --key en` and `--prefix en-about`.
- English pages have the switch in the header only; Thai pages also have the one under the breadcrumbs (`<!--lang-switch-->`). When a Thai page has no
  English edition, the EN switch leads to the English list of that kind with `#thai-only`, which shows one line, "The page you came from is only in Thai for
  now" (`THAI_ONLY`, `thaiOnlyNote` in build.mjs; hidden without the hash).

## Style of the English pages (added 2026-12-29)
Owner's rule: an English page reads like a site made abroad. `node scripts/test-en.mjs` (part 8) fails on most of what follows, on the pages and in the
English strings of `assets/*.js`.
- **American English:** color, center, meter, analyze, modeling, aluminum, grounding, toward. Say steps or work (not "working"), parentheses for ( ),
  right away, the other way around, onward, on exams, reflected across the x-axis, 2 p.m. Titles of publications keep their spelling (`REFERENCES` in test-en.mjs). Name the American term once where it
  differs: wye–delta, across-the-line, circuit breaker. `data/search-synonyms.json` joins both spellings for the search.
- **Numbers and dates:** 50% (no space; Thai pages keep "50 %"), 1,234.5, Dec 29, 2026 (`enDate()`), 2–4 with an en dash, 230 V with a space. "vs.", "e.g.,".
  No comma before the last "and" of a list; a comma before "and", "but", "so" that joins two sentences.
- **Titles:** `title` = at most 60 characters + ` | Mod's Engineering Math`, `h1` at most 70, `description` 110–160 (a result page shows no more).
  `title`, `h1` and share-image titles in Title Case (With, From, Between and other words of four letters or more get a capital; a, an, the, and, or,
  of, in, on, to, by, for, vs. do not). Headings from `h2` down, menus, chips, breadcrumbs and small headings in sentence case.
- **"and", not "&"**, except in the names of publishers and authors. Straight apostrophes in the sources; the build shows ’ (`curly()` in build.mjs), and
  leaves formulas, code, drawings and primes alone. The same function keeps a number and its unit on one line (400 V, 50 Hz) with an unbreakable space.
- **Author:** "By Teerawut Savangboon" with a link to `/en/about/`. "Ajarn Mod" is explained once, on the About page.
- **Header and footer:** no YouTube button in the English header (the videos are in Thai; the link is in the footer and on `/en/about/`). Contact leads to
  `/en/about/#contact`. Site name on English pages: Mod's Engineering Math (header, titles, `og:site_name`, feed, manifest).
- **Readers live anywhere:** name the place (Southeast Asia, Europe, North America), never "in the region", "our systems" or "neighboring countries". A page
  about one country says so in its title (Thailand Electricity Bill Calculator).
- **Units for the reader:** SI first. `/en/tools/area-calculator/` also has feet, yards, acres and hectares (`LAND_EN`, `landEn()` in mt-ui.js); rai and wa
  stay there as one row for readers in Thailand. Motor and supply pages say 400 V, 50 Hz and name the 480 V, 60 Hz (NEMA) case where it differs.
- **Search engines:** `x-default` = the English page of each pair, on both pages; the two home pages name `/`, because it sends visitors from abroad to `/en/`.
- **Chapter names** in `src/topics-*.mjs`: `en: [short name, H1, description]`, the H1 the same as `h1` of the page. `name` is the English name that the Thai
  pages show beside the Thai title; without it the part of the H1 before ":" is used.
- **Words written by the style sheet** (`content: "…"`): a Thai one needs its `:lang(en)` twin, because the browser checks do not see them.
- **Generators:** `scripts/*_figs.py` hold the English text of the figures; change it there and run `--all`, or the old words come back.

## Visitors from abroad: `/` sends them to `/en/` (added 2026-12-28)
`functions/index.js` (Pages Function, runs for `/` only) answers 302 → `/en/` when **all** of this is true, otherwise the static Thai home page is served:
the country (`CF-IPCountry`) is known and is not TH; `Accept-Language` names languages and Thai is not among them; the request is a person opening a page
(`Sec-Fetch-Mode: navigate`, `Sec-Fetch-Dest: document`); and it does not come from a page of this site (`Sec-Fetch-Site`, `Referer`). So:
- Search engines, link previews and the IndexNow check name no language or send no `Sec-Fetch-*` headers and always get the Thai page; `hreflang` tells
  them about the English one. The answer is never cached (`private, no-store`) and nothing is stored: no cookie, no log (said on `/privacy/` and `/en/privacy/`).
- The TH switch, the site name on Thai pages and every link to `/` keep working from abroad, because they come from this site.
- **Only `/` does this.** A visitor who opens a Thai lesson from a search result stays there and has the TH | EN switch.
- A Thai reader abroad has Thai in the browser's language list and stays on the Thai page; a foreigner in Thailand gets the Thai page and the switch.
- Test: `node scripts/test-geo.mjs` (26 cases). In the emulator: `npx wrangler pages dev .` and
  `curl -i localhost:8788/ -H 'CF-IPCountry: US' -H 'Accept-Language: en-US' -H 'Sec-Fetch-Mode: navigate' -H 'Sec-Fetch-Dest: document'`.
- To switch it off: remove `"/"` from `_routes.json`.

## Checking what the browser really shows (added 2026-12-28)
The build and test-en.mjs read HTML; widgets write their text later. `python3 scripts/sweep_en.py [regex]` (Playwright + Chrome) opens every English page,
presses every button, moves every slider, tries every option, types odd values, hovers over the drawings and records any Thai letter that ever appears in
the page, on a canvas, in the clipboard or in a dialog, JavaScript errors, and labels in SVG drawings that collide or run out of the picture. It serves
the built site itself; about five minutes for all pages, `--phone` for a 390 px screen.
- Labels on curves: charts from the figure scripts carry `xf-plot` (mc_figs.py) or `mf-halo` (roc_figs.py), which draws the text with an outline in the
  card colour. Move a label off the line first; the outline is for what still crosses a grid line. Figures are drawn by `scripts/*_figs.py`: change the
  script and redraw, never the SVG in the page. (`int_adv_figs.py --all` does not reproduce its pages any more: do not run it with `--all`.)

## Phones, keyboard, screen readers (added 2026-12-29)
Done by `assets/site.js` and the shared scripts, nothing to add in a page:
- **Long formulas:** `wideMath()` lets an inline formula wider than the screen scroll by itself (`.kx-wide`) and puts a shadow at the edge of a display
  equation only when there is more to scroll (`.kx-more`). A page must never be wider than the screen; code blocks and tables scroll inside their own box.
- **Names of fields:** `nameControls()` gives an input or list without a label the text beside it, or its row and column heading in a table, as `aria-label`.
  A `<label>` or an `aria-label` typed in the page wins.
- **Names of graphs:** `plotName()` in `assets/mathkit.js` says "กราฟ … เทียบกับ …" / "Graph of y against x" when a plot has no label of its own.
- **Colours:** small grey text uses `--ink-3` (4.5:1 or better on every paper colour); orange text uses `--accent-text` (same rule; `--accent` is for
  fills, borders, curves and the large word in the home title); text on an orange or blue fill uses `--accent-ink`, not white, because the fills are light
  in the dark theme.
- **Touch:** sliders are at least 24 px high on touch screens.

## Pages on the same subject: `PAGE_TWINS` (added 2026-12-04)
Some subjects are taught on more than one page at different levels or from different angles (ฟังก์ชัน: chapter 1 and precalculus;
ตรีโกณมิติ: the formula sheet, the precalculus lesson, laws of sines/cosines and the 0°–360° table; ลำดับและอนุกรม: chapter 26, the
one-page summary 3.1 and the two precalculus pages; ระบบอันดับหนึ่ง/สอง: the labs and the differential-equation pages). They were
checked on 2026-12-04 and are **not duplicates**, so none is redirected. `PAGE_TWINS` in build.mjs lists each group with a short
role for every page; the build puts an `aside.note.twin-note` right under the page's `<div class="lesson-meta">` saying what this
page is for and linking the others (the build stops if that div is missing). When you write a page that overlaps an existing one,
add it to a group (or start one) instead of letting the two compete. `/en/learn/` and its folders had no page; they now 301 to `/learn/en/`.

## Add a lesson
1. Add an entry to `TOPICS` in `build.mjs` (slug, title, en, sym, summary, optional playlist), and put its slug in the right
   place of `LEARN_TRACKS` (the build stops otherwise).
2. Copy an existing file in `src/pages/learn/` to `src/pages/learn/<slug>.html` and write the content.
   Math: `\( inline \)` and `\[ display \]` — pre-rendered with KaTeX at build time.
3. `npm install` (first time) then `node build.mjs`, commit everything, push.

The new page appears in the library, on the home page, in the header menu (also add its English short name to `TOPIC_SHORT_EN`;
the build stops otherwise), in the prev/next links, sitemap.xml and llms.txt automatically.

## SEO and AI visibility (added 2026-10-09)
- `node build.mjs` also writes `llms.txt`, `llms-full.txt` (plain text of every page for AI assistants), `feed.xml` (RSS from `data/updates.json`), `sitemap.xml` and `404.html`.
- **llms-full.txt split by section (2026-12-02):** Cloudflare Pages refuses any single file of 25 MiB or more (no plan raises it).
  The build also writes the same text as `llms-full/<part>.txt` — one file per lesson series (`learn-<topic>`, English `learn-en-<topic>`)
  or page group (`blog`, `en-blog`, `history`, `en-history`, `solutions`, `tools`, `en-tools`, `videos`, `site`, `en-site`), listed in
  llms.txt under "Full text by section". A part over 5 MiB is cut into `<part>-1.txt`, `-2` …; `/llms-full.txt` keeps the whole text while it
  is under 20 MiB and then automatically becomes the list of parts (same URL, links stay valid). The folder is rebuilt from scratch each
  build (no stale parts) and the build throws if any file it writes there reaches 25 MiB. Check: `node scripts/test-llms-full.mjs`.
- It also writes `search-index.json` for the search button in the header (`assets/site.js`, opens with the magnifier, `/` or Ctrl/⌘+K): title, description, keywords, FAQ questions and `h2`/`h3` headings with their `id` (results deep-link to the section) of every indexable page, plus the other English terms in the body. Give headings an `id` so they show up as section results. Pages with `noindex` are left out.
- **Header search, typo/synonym/full-text (2026-12-01):** besides `search-index.json`, the build writes `search-synonyms.json` from
  `data/search-synonyms.json` (groups of spellings and Thai⇄English terms: ลาปลาส=ลาปลาซ=laplace, ตัวประกอบกำลัง=เพาเวอร์แฟกเตอร์=power factor …;
  **add a group there when a reader's spelling finds nothing**) and `search-body.json` (Thai phrases of each page's body, grouped by the h2/h3 id they
  first appear under; loaded only when the index finds fewer than 8 pages, results then deep-link to that section). `assets/site.js` tries, in order:
  the words as typed + synonyms (Latin words match at the start of a word, so "op" no longer hits "properties") → Thai words typed without spaces split
  into known terms (บักคอนเวอร์เตอร์ → บัก + คอนเวอร์เตอร์; also when the whole word is found only in running text) → Latin words with a typo ("laplase",
  "matirx": one letter wrong, two from 8 letters) → Thai without tone marks; "close matches" is shown when a fallback was used. When nothing is found: links to
  the main lists and a "search on Google (site:)" link. Pages in the reader's language come first and the two home pages last. English pages search
  `/en/search-index.json` and never load the Thai full text. `?search=<words>` on any URL opens the dialog with that query (home page JSON-LD has the
  matching `SearchAction`). `/mcp` still uses only `mcp-index.json`.
- Social share images: `python3 scripts/og.py && node build.mjs` renders `images/og/<page>.jpg` (1200×630) from `src/og-manifest.json`. Run it after adding a page or changing a title. A page can set `"og": {"title","sub","eyebrow","sym"}` in its meta block.
- `robots.txt` explicitly allows AI crawlers and carries a `Content-Signal: search=yes, ai-input=yes, ai-train=yes` line (contentsignals.org); `_headers` sets UTF-8 for text files and `noindex` on source files.
- **`_headers` limit:** Cloudflare Pages applies only the first **100** rules in `_headers` and ignores the rest. Keep per-file rules out of it; the build throws if the file goes over 100 rules. Markdown copies share three splat rules (see below).
- Lesson pages get previous / next links and a share bar (Thai: LINE, Facebook, X, copy link; English: Facebook, X, LinkedIn, copy link) from
  `<!--pager-->` before `</article>`. The build prints `⚠ …: add <!--pager-->` for a lesson page without it.
- New pages are picked up by `sitemap.xml`, `llms.txt`, `llms-full.txt`, `search-index.json`, the Markdown copies and the RSS feed on the next `node build.mjs`; nothing is edited by hand. Latest additions (2026-10-19): `/learn/motor-control/star-delta-analysis/`, `/learn/en/motor-control/star-delta-analysis/`, `/blog/star-delta-timer-setting/`, `/en/blog/star-delta-timer-setting/` (short URLs `/star-delta-timer`, `/star-delta-research`, `/closed-transition`, `/wye-delta` … in `_redirects`).

## Integral calculus hub (reworked 2026-12-02)
`/learn/integral-calculus/` is the main page (หน้าหลัก) of chapter 5. Top of the page: intent shortcuts `nav.ic-intent` → `#roadmap`, a
7-step map in textbook order (Thomas/Stewart: review → antiderivatives → definite integral & FTC → substitution → techniques → applications →
practice) built from `ol.ic-road > li.ic-step` with link badges `.ic-t.ic-here` (anchor on this page), `.ic-pg` (sub-page 5.x), `.ic-ext`
(other chapter, solution, tool); styles "INTEGRAL HUB" in site.css. The page body sections follow the same order (definite integral moved
before substitution; strategy is the summary at the end). Sub-pages were reordered to textbook order and renumbered: 5.1 calculus-basics,
5.2 integral-table, 5.3 integration-by-parts, 5.4 factoring-denominators, 5.5 partial-fractions, 5.6 partial-fraction-integration,
5.7 engineering-applications, 5.8 exam-practice (URLs unchanged). `hubLabel` on a topic renames the "0 ภาพรวม" pill (here "หน้าหลัก").
When a page is added to the chapter: add it to `sub`, to the right roadmap step and to the `navint` menu group in `src/layout.html`.
**Parts and advanced pages (2026-12-02, later the same day):** the chapter now has `parts` (base · tech · adv · use) and 12 sub-pages:
5.1 calculus-basics, 5.2 integral-table (part base) · 5.3 integration-by-parts, 5.4–5.6 partial fractions (tech) · 5.7 indeterminate-forms (J),
5.8 improper-integrals (I), 5.9 nonelementary-integrals (X), 5.10 numerical-integration (W) (adv) · 5.11 engineering-applications (A),
5.12 exam-practice (use). Hub roadmap has 8 steps (0–7), step 5 = advanced. Labs: `assets/int-adv.js` (needs mathkit.js + KaTeX):
`<div class="ia-lh" data-preset="sin2x|cos|exp|xsin|log|trap">` L'Hôpital zoom · `<div class="ia-imp" data-preset="p1|exp|xexp|atan|sin|p2|ln">`
improper integral (slide b → ∞ / ε → 0) · `<div class="ia-ser" data-fn="gauss|sinc|fs|fc">` series of erf/Si/Fresnel vs exact ·
`<div class="ia-num" data-fn="inv|gauss|sinc|circle|cubic">` every quadrature rule with shapes and a log–log error plot (`rule()` is exported for Node).
Figures: `python3 scripts/int_adv_figs.py` fills `<!--FIG:ia-…-->` blocks (`--all` redraws; reuses `S` from math_figs.py). Every number on the
four pages was checked with sympy/mpmath/numpy.
OG artwork: `images/og-art/<og key>.svg` replaces the big symbol on any share image (scripts/og.py); the hub uses `learn-integral-calculus.svg`.

## Electromagnetics through integrals — chapter 29, `/learn/electromagnetics/` (split out 2026-12-04)
The ten pages were part `phys` (5.13–5.22) of the integral chapter from 2026-12-03; on 2026-12-04 the owner approved moving them into
their own topic `electromagnetics`, appended after differential equations so no chapter number moved. Track: คณิตศาสตร์วิศวกรรม, after
multivariable calculus (`LEARN_TRACKS`); menu group `navem` (`data-nav="em"`) at the top of the วิศวกรรมไฟฟ้า section. Parts: `static`
29.1 `charge-current-integrals` (C), 29.2 `vectors-3d-em` (V), 29.3 `electric-field-integrals` (E), 29.4 `gauss-law` (O),
29.5 `electric-potential-capacitance` (U) · `mag` 29.6 `biot-savart-law` (R), 29.7 `ampere-law-inductance` (L) · `induct`
29.8 `faraday-law` (FL), 29.9 `transformer-integrals` (TR), 29.10 `electric-machines-integrals` (MC). Formula ids and section anchors
did not change. Every old URL `/learn/integral-calculus/<slug>` (with and without `/`) and the two English ones 301 to the new path
(`_redirects`), and `scripts/test-em-int.mjs` checks that and that no built copy is left at the old path. Hub
`src/pages/learn/electromagnetics/index.html`: roadmap table against Serway/Halliday/Young → Hayt/Sadiku/Cheng → Chapman/Fitzgerald,
series cards, formula index, "งงตรงไหน" links, FAQ. The integral hub keeps the `.ic-new` card and roadmap step 8 as pointers to chapter 29.
Order follows physics 2 → engineering EM → machines; constants k = 8.99e9, ε₀ = 8.85e-12, μ₀ = 4π e-7.
**Formula ids may have two capital letters** (`[A-Z]{1,2}\d+` in build.mjs); they were made while the pages shared the integral chapter.
- `assets/em-int.js` (`window.EMI`; copy to `.cjs` for Node): engine `SL` presets + `sliceSum` (rod/ring/disk/arc E, potentials, wire/loop/solenoid B — each checked
  against its closed form), `gen`, `wireLoop`, `xfmr` (v → Φ = (1/N)∫v dt → B → H via B = Bs·tanh(H/H0)+μ₀H, ±Hc hysteresis), `gap`/`gapEmf`. Widgets:
  `<div class="emi-qi" data-preset="const|ramp|exp|sine|tri">`, `<div class="emi-slice" data-only="…" data-preset="…" data-n="8">`,
  `<div class="emi-gen" data-mode="coil|wire">`, `<div class="emi-xfmr" data-preset="sine|inrush|sat|square|dc">`, `<div class="emi-gap" data-mode="pitch|rmf">`.
  3D scenes added to vec3d.js at load (load vec3d.js before em-int.js): `<div class="v3d" data-scene="emR|emCoord|emSrc|emGauss" data-p='{…}'>`.
  Styles: "EM INTEGRALS" block in site.css.
- Figures: `python3 scripts/em_figs.py` fills `<!--FIG:em-…-->` (`--all` redraws, `--preview out.html`).
- Check: `node scripts/test-em-int.mjs` (engine vs closed forms and every lab-default number in the worked examples, no KaTeX errors, figures filled, sitemap,
  llms.txt, Markdown copies, FAQPage, unique formula ids, every internal link and anchor). Short URLs `/gauss-law`, `/biot-savart`, `/faraday`, `/transformer`,
  `/inrush`, `/inductance`, `/electric-machines`, `/rotating-magnetic-field`, `/electromagnetics` … in `_redirects`. OG: `python3 scripts/og.py --prefix learn-electromagnetics`.
- **English editions (2026-12-03):** `src/pages/en/learn/electromagnetics/{vectors-3d-em,transformer-integrals}.html` → `/en/learn/electromagnetics/<slug>/`,
  stand-alone pages paired with the Thai lessons by `"alt"` (both ways) like Laplace 8.6; JSON-LD written in the meta block (keep FAQPage in step with `"faq"`).
  Figures use the `-en` keys of em_figs.py (same drawing, text swapped from the `EN` table; the script stops if Thai is left). `em-int.js` and `vec3d.js` show English
  labels when `<html lang="en">` (`L()` + `EN_T` in em-int.js: the transformer lab and the emR/emCoord/emSrc scenes; other labs are still Thai-only).
  Cards on `/learn/en/`; build.mjs now lists every `/en/learn/…` page in llms.txt under "Lessons in English". OG: `--prefix en-learn-electromagnetics`.
- **SEO note (2026-12-03):** `/llms-full.txt` and `/llms-full/*` send `X-Robots-Tag: noindex` so the plain-text copies never compete with the HTML lessons in
  Google; AI crawlers still read them (noindex only affects search indexing).

## Lecture-style math markup (integral page and future lessons)
Inside `\( \)` / `\[ \]` you can use: `\hlF{..}` formula used (amber), `\hlP{..}` property used (blue), `\hlU{..}` u-substitution (green), `\hlC{..}` constant C (purple), `\rc{..}` red strike-through, `\carry{2}{6}` strike 6 and write 2 above in red. Worked examples use `<div class="wx">` with `<ol class="steps">`; formula cards use ids (F2, P1, Q11…) so `<a class="tag tf" href="#F2">` links back to them. Polynomial long division uses the `.ldiv` grid (see `src/pages/learn/integral-calculus.html`).

## Linear algebra series (added 2026-10-12)
A topic can have sub-pages. `linear-algebra` in `TOPICS` (build.mjs) has a `sub` list; the hub is
`src/pages/learn/linear-algebra/index.html` and each sub-page is `src/pages/learn/linear-algebra/<sub>.html`
with `"lesson": "linear-algebra", "sub": "<sub>"` in its meta block. The build adds the series strip
(`<!--series-nav-->`), prev/next within the series, breadcrumbs and llms.txt entries.
- Formula cards: `<div class="tf" id="M10" data-k="keywords"><p class="tf-n"><b><span class="fid">M10</span> English</b> ไทย</p> \[ … \]`.
  IDs are permanent and citable (M matrices, D determinants, L systems, I inverse, C Cramer, E eigen, A applications).
  Every card is collected into the searchable index on the hub (`<!--formula-index:linear-algebra-->`).
- Level badge in a heading: `<span class="lv lv-b">พื้นฐาน</span>` (`lv-i` กลาง, `lv-a` ขั้นสูง).
- Interactive parts live in `assets/linalg.js`: `<div class="mx-calc" data-modes="solve,det,inv,eig" data-mode="det" data-n="3" data-a="1,2;3,4" data-b="5,6">`
  (exact-fraction calculator with steps), `<div class="la-lab" data-mode="det|eig" data-m="a,b;c,d">` (2×2 lab),
  `<div class="mx-prod" data-a=… data-b=…>` (product explainer). A button `<button class="wx-btn calc-go" data-calc="mode=inv&amp;A=…">`
  inside a worked example fills the page's calculator.
- Old URL `/learn/matrix-determinant/` redirects to `/learn/linear-algebra/` (`_redirects`).

## Function generator & oscilloscope lab (added 2026-10-12)
Series `function-generator` in `TOPICS` (build.mjs): hub `src/pages/learn/function-generator/index.html` + 9 sub-pages
(waveforms W, generator V, oscilloscope O, simulator, measurements B, rc-rlc R, op-amp U, build K, applications X).
Formula cards use the same markup as linear algebra, so every card appears in the hub's formula index automatically.
- Virtual bench: `assets/fgs-core.js` (generator + circuit engine), `fgs-scope.js` (probe, ADC, trigger, measurements, FFT),
  `fgs-ui.js` (knobs, generator panel, circuit board), `fgs-app.js` (bench, embedded scopes, presets, share links).
  Full bench: `<div class="fgs-bench" data-preset="sine-basic">`. Embedded scope in a lesson:
  `<div class="fgs-mini" data-preset="rc-tau" data-ch="1" data-ctl="R,C,tdiv" data-meas="vpp,rise" data-theory>`
  (controls: wave freq amp offset duty sym phase load term noise tdiv vdiv1 vdiv2 pos1 level slope tmode tsrc coup1 coup2
  comp1 probe2 xy math avg R C L Cf RL Rf op out; ranges via data-fmin/fmax, data-rmin/rmax, data-cmin/cmax).
  Presets live in `P` at the top of `fgs-app.js`; any page can link `/learn/function-generator/simulator/#preset=<name>`,
  and on the simulator page `<button data-fgs-preset="<name>">` loads one in place.
- Calculators: `<div class="fg-calc" data-calc="vconv|load|scope|rc|rlc|opamp|schmitt|ripple|relax|555|wien|dds">` (`assets/fgcalc.js`).
- DDS phase-accumulator visualiser: `<div class="dds-lab" data-n="5" data-m="3" data-b="4">` (`assets/fgdds.js`).
- Figures are generated, not hand-drawn: `python3 scripts/fg_figs.py` rewrites every `<!--FIG:key-->…<!--/FIG-->` block in
  the series pages and the home page from the functions in `scripts/fg_figs.py` (helpers in `scripts/svglib.py`).
  Run it before `node build.mjs` after editing a figure.
- Short URLs (`/oscilloscope`, `/simulator`, `/op-amp`, `/bode`, `/ad9833` …) are in `_redirects`.

## Control systems engineering (added 2026-10-12)
Series `control-systems` in `TOPICS` (build.mjs), topic 11. It is the first series with `parts`: 9 parts × 29 sub-pages
(introduction F, modeling M, sheet 3.1–3.3 tf-electrical / tf-mechanical / tf-thermal-fluid M13–M39, block-diagrams B, time-response T, steady-state-error E, stability S, routh-hurwitz R,
root-locus L, root-locus-sketching W, root-locus-design J, frequency-response Q, bode-plot D, margins G, nyquist N,
compensators C, pid P, pid-tuning Z, state-space X, controllability-observability O, state-feedback V, digital-control Y,
nonlinear-robust U, mechatronics K, robotics A, power-electronics-control H, examples gallery).
- A sub-page goes live as soon as `src/pages/learn/control-systems/<slug>.html` exists; until then the hub shows its card
  as "เร็วๆ นี้" and it is left out of the pager, sitemap and llms.txt (`live()` in build.mjs). Numbering never shifts.
- The series nav groups pages by part (`<details class="sn-all">`); the hub groups cards with `.cs-part`. On the main page of a course with `parts` the
  build moves the open list below the lede and the buttons, so the title is the first thing on the screen (2026-12-29); lesson pages keep it closed above the title.
- Interactive tools (all plain JS, no dependencies):
  - `assets/cs-core.js` — math engine: TF parser (`1/(s(s+1)(s+2))`, `e^(-0.5s)/(s+1)`), roots, Bode, margins, root locus
    with all sketching-rule quantities, Nyquist counting, step response, state space, ZOH. Verified against python-control.
  - `assets/cs-ui.js` — `<div class="cs-lab" data-tf="…" data-views="rl,bode,nyq,step" data-k="2" data-kmax="12"
    data-zeta="0.5,0.7" data-rules data-neg data-edit="false" data-presets='[{"n":"…","tf":"…","k":1}]'>`. Thai and English (from `<html lang>`);
    laid out for the width it gets, so the letters stay readable on phones. Rule 7 (stable range of K) comes from `CS.stableRanges(tf)`, which tests
    between the jω crossings; until 2026-12-28 it always said "0 < K < first crossing", wrong for loops that need a minimum gain such as (s+1)²/s³.
    Its own page: `/tools/root-locus-bode-nyquist/` and `/en/tools/root-locus-bode-nyquist/`.
  - `assets/cs-routh.js` — `<div class="rh-calc" data-p="1+K/(s(s+1)(s+2))" data-presets='[{"n":"…","p":"…"}]'>`;
    a `<button class="wx-btn" data-rh="s^3+3s^2+2s+K">` in a worked example fills it.
  - `assets/cs-pid.js` (needs cs-ui.js) — `<div class="pid-lab" data-presets='[{"n":"…","plant":"…","kp":1,"ki":0,"kd":0,"tend":20,"umax":2}]'>`.
- Figures: `python3 scripts/cs_figs.py` fills empty `<!--FIG:key--><!--/FIG-->` blocks in the series pages from
  `scripts/cs_figs.py` (root loci, Bode, Nyquist, step responses, block diagrams); `--all` redraws every figure.
- **Sheet 3 (added 2026-11-30):** three beginner-paced teaching sheets inserted after `modeling` (chapters 13.3–13.5; every later page's
  eyebrow moved up by three). Formula cards continue the modeling page's IDs: M13–M24 (3.1 circuits), M25–M34 (3.2 mechanical + DC motor),
  M35–M39 (3.3 thermal, fluid, linearization, dead time). Figures: `python3 scripts/tfm_figs.py` fills `<!--TFIG:key--><!--/TFIG-->` blocks
  (a separate marker so `cs_figs.py` ignores them; uses `scripts/svglib.py`, `.fgfig` styles) and rewrites `assets/cs-tfm-figs.js`
  (`window.TFM_FIGS`, the lab's schematics). Practice lab `assets/cs-tfm.js`: `<div class="tfm-lab" data-group="elec|mech|therm|all" data-sys="rc,rlc,…">`
  — explore mode (sliders → derivation with numbers, G(s), poles/zeros, step response) and practice mode (random system and values,
  the student types G(s), checked by comparing G(jω) at 25 frequencies; hints are the derivation lines). `SYSTEMS` in that file is the
  only place a system is defined; `#lab=<id>` opens one. Test: `node scripts/test-tfm.mjs`.
- Every worked-example number was checked with python-control / sympy before publishing.
- Short URLs (`/control`, `/routh`, `/root-locus`, `/bode-plot`, `/pid`, `/robotics` …) are in `_redirects`.

## Fourier series & harmonic analysis (added 2026-10-12)
Series `fourier-series` in `TOPICS` (build.mjs), topic 12, 4 parts × 14 sub-pages: introduction F, coefficients T,
symmetry S, complex-spectrum C, convergence-parseval P, waveform-table W, circuit-analysis A, power-harmonics H,
rectifiers R, inverters-pwm V, dc-dc-converters B, mitigation M, dft-fft D, analyzer-lab (the full lab page).
Formula cards use the same markup as the other series; in the waveform table a thumbnail may sit between the title and
the formula (`<div class="wtfig"><!--FIG:fs-wt-…--><!--/FIG--></div>`) and the formula index still picks the formula up.
- Engine `assets/fs-core.js` (UMD, `window.FSCore` / `require`): complex helpers, exact piecewise Fourier coefficients
  (`coefSegs`), the waveform library `WAVES` (13 shapes + typed `x(t)` via `sigexpr.js`), symmetry detection,
  `waveStats` (RMS, THD, Parseval, Gibbs), circuits `CIRCUITS` with per-harmonic `circuitHarmonics` and the exact periodic
  ODE solution `circuitExact`, load models `LOADS`/`loadModel` (R, RL, SMPS bridge + C, bridge + choke, TRIAC, PFC,
  6/12-pulse with α and overlap, VFD, custom spectrum), the network solver `solveNetwork` (source Isc/IL and X/R, line
  reactor, plain/detuned/tuned capacitor, active filter, damping branch) and `metrics` (P Q1 S D PF DPF THD TDD K In),
  plus IEEE 519-2022 / IEC 61000-3-2 limit tables.
- UI `assets/fs-lab.js`: `<div class="fs-lab" data-tabs="synth,circuit,power" data-tab="power" data-preset="smps"
  data-compact data-open="steps" data-full-link data-waves="square,pulse" data-hash>` — tabs ① Fourier synthesis/analysis
  with step-by-step working, ② circuit harmonic by harmonic, ③ oscilloscope + power analyzer with automatic diagnosis.
  `<button data-fs-preset="<name>" [data-fs-target="<lab id>"]>` loads a preset into a lab on the page (or opens the
  full lab). Presets are in `PRESETS` near the top of `fs-lab.js`; links `/learn/fourier-series/analyzer-lab/#preset=<name>`
  and the share link `#lab=<state>` open a configured lab.
- Figures: `python3 scripts/fs_figs.py` fills empty `<!--FIG:key--><!--/FIG-->` blocks in the series pages and the two
  Fourier figures on the home page (`fs-home`, `fs-home-lab`); `--all` redraws every figure. Unknown keys owned by
  `fg_figs.py` / `cs_figs.py` are left alone, and vice versa.
- Markdown for AI assistants (llmstxt.org convention): see "AI assistants: Markdown copies and the MCP endpoint" below;
  the hand-written guide `src/md/fourier-series.md` is published as `/learn/fourier-series/guide.md` (`MD_GUIDES`).
- Worked-example numbers were checked with numpy/scipy/sympy and against the lab engine (Node) before publishing.
- Short URLs (`/fourier`, `/harmonics`, `/thd`, `/ieee519`, `/harmonic-analyzer`, `/power-analyzer`, `/parseval`, `/gibbs`,
  `/spwm`, `/fft` …) are in `_redirects`.

## Power electronics (added 2026-10-13)
Series `power-electronics` in `TOPICS` (build.mjs), topic 13 (chapter 15 on the site), 5 parts × 27 sub-pages (17 original + the 5-page buck deep-dive and the 5 closed-loop chapters below): DC-DC (buck-converter B, boost-converter U,
buck-boost-converter W, cuk-converter K), control (small-signal-model S, compensator-design C, analog-control A, digital-control Z,
observers O, ai-control), hardware (inductor-design L, test-power-sources V, controller-selection, switching-power-supply),
practice (engineering-techniques, troubleshooting, converter-lab). Formula cards use the same markup as the other series and appear
in the hub's formula index; every page has a Markdown copy for AI assistants.
- Engine `assets/pe-sim.js` (`window.PESim`; in Node copy it to `.cjs` because package.json is `"type": "module"`): switching-level
  simulator (fixed step ≈ Ts/120) of buck / boost / inverting buck-boost / Cuk with Rds(on), diode Vf, DCR, ESR, CCM/DCM; sources
  battery / 50 Hz mains through transformer + bridge + bulk C / PV single-diode model; loads R / constant current / step; control
  open loop, digital voltage-mode PI (anti-windup, soft-start), peak current mode + slope compensation, P&O MPPT (measures panel
  power, perturbs every 4 ms, step ≥ the simulator's PWM resolution); `designCalc` for L/C sizing. Checked against the textbook
  equations (buck 24→12 V, boost 24→48 V, PV MPP 96 W at 18.6 V).
- UI `assets/pe-lab.js`: `<div class="pe-lab" data-topo="buck|boost|buckboost|cuk" data-preset="<name>" [data-compact] [data-full-link] [data-hash]>`
  — 2-channel oscilloscope (min/max envelope), function generator into Vref or duty, sources, loads, controller, L/C + turns calculator.
  Presets are in `PRESETS` at the top of `pe-lab.js`; `<button data-pe-preset="<name>" [data-pe-target="<lab id>"]>` loads one;
  `/learn/power-electronics/converter-lab/#preset=<name>` opens the full lab with it. Styles: "POWER ELECTRONICS CONVERTER LAB" in site.css.
- Short URLs (`/power-electronics`, `/pe`, `/buck`, `/boost`, `/cuk`, `/compensator`, `/type-iii`, `/smps`, `/converter-lab` …) are in `_redirects`.
- Next topics planned on the hub: SEPIC/Zeta, synchronous & interleaved, rectifiers & PFC, LLC & soft switching, DAB, inverters, SiC/GaN, EV charger.

### Buck converter deep-dive (added 2026-10-15)
Five sub-pages inserted right after `buck-converter` in the `power-electronics` series (so the chapter numbers 15.2–15.6 follow it and every later page moved
up by five — the `// บทที่ 15.N` eyebrows of the older pages were renumbered; OG images regenerated with `python3 scripts/og.py --prefix learn-power-electronics`):
`buck-ccm-analysis` (formula prefix H), `buck-dcm-analysis` (J), `buck-averaged-model` (X), `buck-transfer-functions` (T), `buck-design-lab` (D).
- Engine `assets/buck-core.js` (`window.BuckCore`; copy to `.cjs` for Node because package.json is `"type": "module"`): closed-form CCM/DCM steady state and the
  required duty cycle (`dutyForVo`, with Rds(on)/DCR/Vf/Rd/synchronous), ideal waveforms, switched → averaged → small-signal state space (`ssModel`), the transfer function of
  any input (d, vg, ix) → output (vo, iL, iC, ig) pair via `C(sI−A)⁻¹B+E` (`tf`), first-order DCM model, Bode/step helpers, and a switching-level simulator (`simulate`:
  RK4 per switch interval with exact PWM edges, DCM/current-limit event detection, ESR/DCR/Ron/Vf+Rd, synchronous FET, inductor saturation, load/line program,
  open loop / PI / peak current mode, per-period loss accounting) plus a virtual network analyzer (`freqPoint`, `freqSweep`) and `designCalc`.
  **Verification done before publishing:** all 15 transfer functions at 3 operating points agree with an independent numpy Jacobian linearisation to 3·10⁻⁶; the six
  closed forms on the TF page (Gvd, Gvg, GiLd, GiLg, Zout, Zin with parasitics) match the matrices to 10⁻¹⁵; switching-sim steady state matches the formulas
  (CCM with parasitics, ideal DCM) to < 0.1 %; Pin − Pout = Σ losses to 10⁻⁵; the virtual network analyzer reproduces the theory to 0.00 dB at low frequency (CCM and DCM).
  Every number printed in the worked examples was computed by these tools.
- `assets/buck-parts.js` (`window.BuckParts`): 6 MOSFETs, 10 diodes, 22 inductors (hard/soft/no saturation), 10 capacitors — rounded datasheet-class values for teaching.
- `assets/buck-ui.js` (SVG charts with hover read-out that follow the theme, slider+number fields, matrix tables, worksheet-button API), `assets/buck-lab.js`
  (widgets `.bk-wave`, `.bk-duty`, `.bk-ss`, `.bk-avg`, `.bk-tf`), `assets/buck-design.js` (`.bk-design`). Styles: "BUCK CONVERTER DEEP-DIVE LABS" in site.css.
  Page scripts: `["/assets/lesson.js","/assets/buck-core.js","/assets/buck-ui.js","/assets/buck-lab.js"]`; the design page also loads `buck-parts.js` and `buck-design.js`.
- Worksheet buttons: `<button data-bk-preset="dcm" data-bk-target="<widget id>" data-bk-set="R=1000;L=0.0006">` loads a preset into a widget (state keys in SI units);
  `.bk-tf` also takes `data-bk-in`/`data-bk-out`; `.bk-design` takes `data-bk-prog` (std|light|over|line), `data-bk-ctrl` (pcmc|open), `data-bk-ind|dio|cap|fet`, `data-bk-n`.
- Figures: `python3 scripts/bk_figs.py` fills empty `<!--FIG:bk-…--><!--/FIG-->` blocks (circuits with the active current path, vL/iL waveforms, averaging concept,
  canonical small-signal circuit, annotated Gvd Bode); `--all` redraws.
- Short URLs: `/buck-ccm`, `/buck-duty-cycle`, `/buck-dcm`, `/state-space-averaging`, `/buck-averaged-model`, `/buck-transfer-function(s)`, `/gvd`, `/zout`, `/buck-design`, `/buck-load-test` (in `_redirects`).

### Closed-loop buck control: VMC, PCMC, ACMC (added 2026-12-31, Thai and English)
Five chapters at the end of the series (15.23–15.27), written once per language with the same slugs, section ids, formula ids and numbers:
`buck-control-modes` (formula prefix CM), `buck-voltage-mode-control` (VL), `buck-peak-current-mode-control` (PK), `buck-average-current-mode-control` (AV),
`buck-control-lab` (the program). Topic data for both languages: `src/topics-buck-loop.mjs`.
- **English course at `/en/learn/power-electronics/`** (sources in `src/pages/en/learn/power-electronics/`, hub `index.html`). It is the first English course under `/en/learn/`
  (the older ones live under `/learn/en/`): its topic entry `PE_EN` has slug `en/power-electronics` plus **`at`**, the real address; `topicUrl()`, `topicSrc()` and `seriesUrl()` in build.mjs
  use it everywhere. The counters take the slug: `<!--page-count:en/power-electronics-->`. To translate another chapter of the series, add its slug to `PE_EN.sub` and write the source.
- **Engine** `assets/buck-ctl-core.js` (`window.BuckCtl`; copy to `.cjs` for Node): small-signal model from two impedances (`plant`, `at`, `sweep`, `margins`), design by the rules of the
  lessons or the K factor (`design`, `roundNet`), switching simulation of the power stage with the op amp networks (`simulate`: RK4 per switch interval, comparator crossing solved, DCM, latch,
  clamp `vcLim`), averaged simulation, virtual loop-gain measurement (`measure`), exports `netlist` (ngspice/LTspice), `pyscript`, `mscript` (MATLAB/Octave).
  For peak current mode the gain margin is read at fs/2 with the voltage loop closed; the sign agrees with the simulation at 115 of 117 test points.
- **Labs** `assets/buck-ctl-lab.js` (needs `buck-ui.js`): `<div class="bk-ctlab" id data-tabs="vmc,pcmc,acmc,cmp" data-mode data-view="loop|zo|step|pwm|out">` and `<div class="bk-slope" id data-preset>`.
  Language from `<html lang>`. Worksheet buttons: `data-bk-preset data-bk-target data-bk-mode data-bk-view data-bk-set="Vin=9;SeK=20;test=line;vmc_fc=10000"`.
- **Figures and scripts on the pages:** `node scripts/buck_ctl_figs.mjs` fills empty `<!--FIG:bc-…--><!--/FIG-->` blocks (`--all` redraws, `--preview out.html` shows all of them) and keeps
  `<!--CODE:vmc|pcmc|acmc--><!--/CODE-->` equal to the exported Python script. English labels on pages below `/en/`.
- **Tests:** `node scripts/test-buck-ctl.mjs` recomputes every number printed on the ten pages and compares both languages, the simulation and the stored ngspice results
  (`scripts/buck_ctl_ngspice.json`, made by `python3 scripts/buck_ctl_ngspice.py`, needs ngspice). Run it after touching the engine or a number.
- The idea of comparing the three methods on one power stage and the symbol i_z come from a thesis at KMITL (credited on chapter 15.23); all derivations, numbers, figures and code are our own.
- Article `buck-converter-load-current-source` (Thai and English, 2026-12-31): why the load change i_z is a current source, and where the model comes from. Its figures `bc-iz-ckt` and `bc-iz-step`
  come from the same generator, and test-buck-ctl.mjs recomputes its numbers. The short version is the note `#why-iz` under the circuit on chapter 15.23.
- `buck-ui.js` changed for these labs (read-outs in English, legends that wrap, labels that stay inside the plot); the older buck labs use the same file.
- The k-factor example of `compensator-design` multiplies the loop by H. That holds only with a buffer after the divider; the note `#h-in-loop` gives the parts for R1 wired straight to the op amp.
- Short URLs: `/buck-control`, `/vmc`, `/pcmc`, `/acmc`, `/buck-control-lab`, `/loop-designer`, `/en/power-electronics`, `/en/buck-control`, `/en/buck-control-lab` … (in `_redirects`).

## Solar PV system design (added 2026-10-13)
Series `solar-pv` in `TOPICS` (build.mjs), topic 14, 5 parts × 19 sub-pages: basics (pv-cell P, solar-resource R, panel-selection M),
system (system-types S, string-sizing D, wiring-protection W, battery-storage B), forecast (energy-yield E, load-sizing L, economics F,
forecasting-monitoring A), power electronics (mppt T, pv-inverter V, controller-selection C), applications (solar-air-conditioner H,
solar-farm G, solar-agriculture K, installation-maintenance I, design-lab). Formula cards use the same markup as the other series and
appear in the hub's formula index, and `src/md/solar-pv.md` is published as `/learn/solar-pv/guide.md`
(`MD_GUIDES` entries now carry their own `desc` for llms.txt). Worked-example numbers were checked with Python and against the
calculator engine in Node.
- Calculators `assets/pv-calc.js` (`window.PVCalc`; in Node copy it to `.cjs`): `<div class="fg-calc pv-calc" data-pv="string|yield|size|battery|ac|pump|cable|econ">`
  — any input can be preset with `data-<key>="value"` (keys are the first field of each entry in `CALC[...].ins`). I-V/P-V lab with partial
  shading: `<div class="pv-iv" [data-shade="100,100,25"] [data-g="1000"] [data-ta="30"] [data-stc]>` — 580 Wp module, single-diode model fitted
  to Voc/Isc/MPP, three bypass-diode substrings, shows the global MPP and where P&O started from Voc gets stuck. Thai site irradiance,
  monthly shape, orientation and mounting factors are the tables at the top of the file (rounded teaching values). Styles: "SOLAR PV DESIGN" in site.css.
- The MPPT page embeds the converter lab (`pe-lab`, preset `solar-mppt`).
- OG images: the solar pages set `"og": {"title": …}` (short title) because the full titles are long.
- Short URLs (`/solar`, `/pv`, `/mppt`, `/solar-calculator`, `/string-sizing`, `/solar-ac`, `/solar-pump`, `/lcoe` …) are in `_redirects`.

## Main menu (changed 2026-10-13, replaced 2026-12-18)
Superseded by "Header menu and footer". What still holds: a dropdown is `<div class="nav-grp"><button class="nav-tg" aria-controls>` +
`<div class="nav-list [nav-list-r] [nav-list-wide]">` (links and `<span class="nav-h">` headings); `site.js` marks the link of the current
page with `.nav-here` and its group with `.nav-cur`. Do not add a menu group per subject any more: subjects live in the คลังความรู้ panel.

## Vector algebra series (added 2026-10-13)
The original `/learn/vector-algebra/` URL is now a hub with 7 sub-pages: foundations (F), operations (V),
components-projection (P), dot-product (D), cross-product (C), engineering-applications (E), vector-lab.
Each formula has a citable ID; the hub builds the searchable index automatically.
- `assets/vector-lab.js`: `<div class="vec-lab" data-dim="2" data-operation="projection" data-a="3,4,0" data-b="2,1,0">`
  supports 2D/3D addition, subtraction, scalar scaling, dot/angle, signed scalar and vector projection, and cross.
  3D diagrams are isometric projections; use numeric results for true angles and lengths.
- `images/vector-algebra/*.svg` are topic illustrations used by the home page and social cards.
- Rebuild: `npm run build`; render only vector social cards: `python3 scripts/og.py --prefix learn-vector-algebra`;
  rebuild again so Open Graph tags point to the created JPGs. Python Playwright and Chromium are needed for OG generation.
- `src/md/vector-algebra.md` publishes the vector guide.
  The build refreshes navigation, sitemap, RSS, llms.txt/full, Markdown copies and headers.
- Vector math regression checks: `node scripts/test-vectors.mjs` (known geometry and 1,000 deterministic identity checks).
- Cloudflare Pages serves the committed root files directly; commit generated outputs with source changes.

## Home EV charging · Power systems & protection · Power factor (added 2026-10-13)
Three series in `TOPICS` (build.mjs), topics 15–17; formula cards use the same markup as the other series.
- `ev-charging` (9 pages, prefixes C B M W H P T S): charging basics, battery & time, Mode 2 portable charger ("ชาร์จช้าด้วยไฟบ้าน"),
  wallbox & Control Pilot ("ชาร์จเร็วที่บ้าน"), home electrical (meter, load, cable), safety (RCD Type B, earthing), tariffs/TOU,
  solar + air conditioning + EV (home energy management), ev-lab.
- `power-systems` (11 pages, prefixes G A U L F S P R E D): preparation course for power system analysis and protection, power-lab.
- `power-factor` (8 pages, prefixes B W C K T H M): basics, waveforms, correction, capacitor banks, billing, harmonics, measurement, pf-lab.
- Shared toolkit `assets/ee-kit.js` (`window.EEKit`: parser, formatting, SVG `chart`, calculator builder). Load it before:
  - `assets/ev-calc.js`: `<div class="fg-calc ev-calc" data-ev="time|portable|cp|home|cable|cost|solar">`, Control Pilot lab `<div class="ev-cp" data-a="32" data-state="C">`,
    24-h home energy simulator `<div class="ev-sim" data-preset="now|offpeak|solar-commuter|wfh-solar|battery|small-meter">`; `<button data-ev-preset>` loads a preset.
  - `assets/ps-calc.js`: `<div class="fg-calc ps-calc" data-ps="pu|base|fault|ufault|seq|reg|pd|earth|diff|relay">`, TCC lab `<div class="ps-tcc" data-if="10000">`.
  - `assets/pf-lab.js`: simulator `<div class="pf-sim" data-preset="motor" [data-compact] [data-mini data-loads="motor"] [data-views="wave,phasor,tri,meter,cable"]>`
    (presets in `PRESETS`, `#preset=<name>` on the page URL), virtual capacitor bank `<div class="pf-bank" data-steps="6 × 25 kvar" data-target="0.95">`,
    calculators `<div class="fg-calc pf-calc" data-pf="qc|bill|twowatt|truepf|resonance|motor|avg">`.
  - Any calculator input can be preset with `data-<key>`; `<button data-ev-fill|data-ps-fill|data-pf-fill="key" data-vals='{"k":"v"}'>` refills one.
  - In Node, copy the files to `.cjs` and set `globalThis.EEKit = require("./ee-kit.cjs")` before requiring a calculator file.
- Thai tariffs (2025 rates, Ft as an input), cable ampacity and meter tables are rounded teaching values; worked-example numbers were checked against the engines in Node.
- Menu: one group "ไฟฟ้ากำลัง" (`data-nav` ev ps pf). Short URLs (`/ev`, `/wallbox`, `/tou`, `/per-unit`, `/tcc`, `/pf`, `/pf-lab` …) are in `_redirects`.
- **EV battery health (added 2026-12-09):** `ev-charging/battery-health` (17.3, formula prefix L; later pages renumbered 17.4–17.10) + article
  `ev-battery-myths` (TH/EN). Calculators `data-ev="life"` (SOH from Geotab 2026 fleet rates 1.5/2.2/3.0 %/yr + 0.4 hot) and `data-ev="crate"`
  (C-rate, passive balancing time) in `ev-calc.js`. Figures: `node scripts/ev_battery_figs.mjs` fills `<!--FIG:evb-…-->`. A meta block may carry
  `"citation": [{name, author, year, journal?, doi?, url?, type?}]` → schema.org `citation` in the Article/BlogPosting JSON-LD (any lesson or post).
  Short URLs `/ev-battery`, `/battery-health`, `/ev-battery-myths`, `/en/ev-battery-myths`.

## Mathematics split into subjects · calculus track · Laplace series (added 2026-10-14)
- Menu: the old combined math dropdown is gone. Inside `<div class="nav-math">` each subject has its own group, in reading order:
  `fn` functions · `trig` trigonometry · `lim` limits · `der` derivatives · `int` integrals · `vec` vectors · `la` linear algebra · `lap` Laplace.
  From 1600 px `.nav-math` is a second tab row under the header; below that it is a "คณิตศาสตร์" heading in the hamburger panel
  (CSS "MATH TABS" block). `<span class="nav-sec">` headings separate math from electrical engineering.
- Chapters (TOPICS order): 1 functions, 2 trigonometry, 3 limits, 4 differential-calculus (+ `engineering-applications`, prefix A),
  5 integral-calculus (+ `calculus-basics`, + `engineering-applications`), 6 vector-algebra, 7 linear-algebra (+ `matrix-lab`,
  + `engineering-applications`, prefix G), 8 laplace-transform (series: `complex-analysis` Z, `pole-zero-roc` R, `properties` P,
  `differential-equations` Q, `inverse-laplace-transform` V; hub formulas prefix L). Everything after Laplace moved up by 2.
  `/learn/calculus-basics/` redirects to `/learn/integral-calculus/calculus-basics/`.
- `hubFx: true` + `hubShort`/`hubPrefix` on a topic adds the hub page's own formulas to the series formula index.
- New scripts: `assets/mathkit.js` (MK: rationals, nice numbers, TeX, SVG plot with draggable marks), `assets/lap-core.js`
  (LapCore: parse rational F(s) with e^(-Ts) delays, poles with multiplicity, residues, f(t) and step-by-step TeX; checked against sympy),
  `assets/lap-lab.js` (widgets `.lap-inv` `.lap-pz` `.lap-cplx` `.lap-map` `.lap-surf` `.lap-res` `.lap-prop` `.lap-ode`;
  `<button data-lap-f="...">` loads the calculator, `#f=` in the URL too; `data-lap-ode='{"order":2,"a":1,...}'`),
  `assets/calc-lab.js` (`.cl-fn` `.cl-limit` `.cl-tangent` `.cl-newton` `.cl-opt` `.cl-cap` `.cl-crank` `.cl-rms` `.cl-beam`),
  `assets/la-eng.js` (`.la-truss`, `.la-modes`). Matrix calculator links: `/learn/linear-algebra/matrix-lab/#calc=`.
- Static figures: `python3 scripts/math_figs.py` fills empty `<!--FIG:key--><!--/FIG-->` blocks (`--all` redraws). Classes `.mf-*` in site.css.
- Home: `#math` section (`.math-grid` of subject cards + Laplace feature `home-lap`). Short URLs: `/functions` `/limits`
  `/derivative` `/laplace` `/inverse-laplace` `/partial-fractions` `/matrix-lab` `/truss` `/beam-lab` in `_redirects`.

## Sensors & transducers (expanded 2026-10-14)
Series `sensors-transducers` in `TOPICS` (build.mjs), topic 20, 4 parts × 20 sub-pages; guide `src/md/sensors-transducers.md`
→ `/learn/sensors-transducers/guide.md`. Parts: foundations (fundamentals F, history-technology H, units U, unit-lab C, measurement-standards M,
electrical-standards E), quantities (temperature-sensors T, pressure-sensors P, flow-measurement Q, level-measurement L, force-position R,
current-voltage-sensing V), signals (signal-conditioning-adc A, industrial-signals I, modbus D, fieldbus B, smart-sensors-iiot N),
practice (pid-symbols, installation-calibration K, instrumentation-lab). Hub formulas S1–S4 (`hubFx`).
- **Spelling decision (whole site):** เซนเซอร์ · ทรานส์ดิวเซอร์ · ทรานสมิตเตอร์ (Royal Institute transliteration rules). The variants
  เซ็นเซอร์ / ทรานสดิวเซอร์ appear only in descriptions, JSON-LD `alternateName` and llms.txt so search still matches them. Rationale: hub `#terms`.
- `assets/sx-calc.js` (`window.SXCalc`, needs ee-kit.js): engine (IEC 60751 CVD, NIST ITS-90 thermocouples B E J K N R S T, IEC 60584 tolerances,
  NTC, ISO 5167-2 Reader-Harris/Gallagher orifice with iteration, Modbus CRC-16, float32 byte orders) + 26 calculators
  `<div class="fg-calc sx-calc" data-sx="rtd|tc|cjc|ntc|ptx|reynolds|orifice|mag|ultra|vortex|hydro|dplevel|radar|usonic|tankvol|bridge|loadcell|encoder|shunt|ct|adc|loop|scale|fbseg|rs485|battery">`;
  `<button data-sx-fill="key" data-vals='{...}'>` refills one. Verified: NIST tables (K 100 °C = 4.096 mV), Pt100 138.5055 Ω, `fluids` library for ISO 5167, CRC `01 03 00 00 00 02` → `C4 0B`.
- `assets/sx-bus.js` (needs sx-calc.js): `.sx-loop` 4–20 mA loop simulator (faults; `button[data-sx-loop=fault][data-v]`), `.sx-hart`, `.sx-modbus`
  (frame builder + virtual transmitter), `.sx-crc`, `.sx-f32`, `.sx-tagdec` (ISA-5.1 decoder), `.sx-cal` (5-point calibration sheet).
- `assets/sx-plant.js`: `<div class="sx-plant" data-preset="level-pid" [data-compact]>` virtual plant (tank, VFD pump, valve, heater, LT/FT/PT/TT with NE 43,
  two PID loops, alarms, interlock, live Modbus map, 8 faults). Presets in `PRESETS`; `button[data-plant-preset]`, `button[data-plant-fault]`. Used on the home page too.
- `assets/sx-std.js` standards database (64 entries with country/city) + selector by sensor type.
- Figures: `python3 scripts/sx_figs.py` fills empty `<!--FIG:sx-…--><!--/FIG-->` blocks (`--all` redraws); styles `.xf-*` in site.css "SENSORS SERIES".
- Menu: own group `navg8` "เซนเซอร์ · วัดคุม" with a `nav-sec` heading "เครื่องมือวัด · วัดคุม" (hamburger). Home: section `#sensors` + hero badge.
- Short URLs (`/sensors`, `/pt100`, `/thermocouple`, `/orifice`, `/magmeter`, `/radar-level`, `/4-20ma`, `/hart`, `/ne43`, `/modbus`, `/profibus`,
  `/io-link`, `/p-and-id`, `/calibration`, `/sil`, `/instrument-lab` …) in `_redirects`.

## Motor control & PLC series + English editions (2026-10-14)
Topics in `src/topics-mc-plc.mjs` (`MC_PLC_TOPICS`, spread at the end of `TOPICS`): `motor-control` (topic 21, 15 pages: induction-motor M,
supply-systems S, motor-connections C, control-devices D, diagrams-symbols G, dol-starter L, forward-reverse R, star-delta Y, star-delta-analysis E (added 2026-10-19, see below), soft-starters T,
applied-circuits A, vfd V, vfd-applications P, design-installation K, motor-lab; hub H1–H4) and `plc` (topic 22, 11 pages: plc-fundamentals F,
io-wiring W, ladder-basics B, timers-counters T, iec-languages L, plc-motor-control M, sequential-control S, analog-pid-vfd P, commissioning-safety K, plc-lab).
All numbers are for 230/400 V 50 Hz (TH, LA, KH, VN, MM, MY, SG). Motor model: double-cage 7.5 kW 4-pole fit (In ≈ 14 A, Is/In ≈ 6.5, Ts/Tn ≈ 2.15, Tk/Tn ≈ 3).
- **i18n:** a topic with `lang: "en"` (`en/motor-control`, `en/plc`, pages in `src/pages/learn/en/<series>/` → `/learn/en/…`) is an English edition;
  `enSlug`/`thSlug` link the twins. `UI` dict in build.mjs localises TOC, series nav, pager, FAQ, formula index, share, dates. `<!--lang-switch-->`
  renders the TH/EN pill switch to the twin page (same sub slug, or `meta.alt` for stand-alone pages such as `/learn/en/`). `meta.lang` sets the
  language of a page without a lesson. hreflang/og:locale come from the layout vars. Menu, footer and links of English pages: see
  "English edition: /en/". lesson.js / ee-kit.js switch UI strings when `<html lang="en">`.
- Figures: `python3 scripts/mc_figs.py [files]` fills empty `<!--FIG:mc-…-->` / `<!--FIG:plc-…-->` blocks (`--all` redraws, `--list`, `--preview out.html`);
  a key ending `-en` draws English labels. Control circuits use a small layout engine in the script (IEC 60617 symbols, IEC 81346 codes).
- `assets/mc-calc.js` calculators `data-mc="current|speed|stardelta|starting|cable|vf|energy|scale|scan"`; `assets/mc-lab.js` starting simulator
  `.mc-lab[data-mode=dol|fr|yd|soft|vfd][data-modes][data-load]`; `assets/plc-sim.js` ladder simulator `.plc-sim[data-preset=dol|fr|yd|flasher|traffic|tank|counter|setreset][data-edit]`
  (text program: coils, S/R, TON/TOF/TP, CTU, P()/N(); `module.exports {compile, PRESETS}` for Node tests). All bilingual.
- Home: section `#motor-plc`. Short URLs `/motor-control` `/dol` `/star-delta` `/vfd` `/plc` `/ladder` `/plc-lab` `/motor-lab` `/en` … in `_redirects`.

### Diagram update (2026-10-15)
- `scripts/mc_figs.py` IEC schematics now follow IEC 60617 / IEC 60204-1 more closely: fuse symbol with the conductor through it, thermal overload relay with dashed coupling and 95-96 link, breaker with I>> release, motor with terminal rings and PE bonded to the frame, column numbers + contact cross-reference box under every coil (`control(..., below=58, labels=…)`, `f.mains`), lamp colour codes, coils on the N rail. Reversing / star-delta power circuits route each tap at its own height (the old figures shorted L1-L2-L3 with one bus line).
- New NEMA/JIC figures (`mc-nema-symbols`, `mc-nema-dol`, `mc-nema-fr`, `mc-nema-yd`) built with the ladder engine `nema_ladder()` / `NE NS NP NRN` (rung numbers, wire numbers, underlined NC refs) and single-line diagrams `mc-sld-iec`, `mc-sld-nema`. Sections `#single` and `#nema` on the diagrams-symbols page, `#nema` on dol-starter, forward-reverse and star-delta (Thai + English).

## Blog / articles (added 2026-10-16)
`/blog/` holds short, search-oriented articles (one question each) that link into the lesson series. `/articles/` redirects to it.
- A post is `src/pages/blog/<slug>.html` with a meta block containing `"blog": true`, `"tag"` (label on the card), `"series"` (lesson slug(s), e.g. `["laplace-transform"]`), `"published"`, `"updated"`, `"keywords"`, `"faq"` and `"og"`. Copy an existing post as the template. Add `"draft": true` to hide a post (noindex, not listed, not in sitemap/llms.txt).
- Write the in-body links by hand (descriptive anchor text, at least 3 links into `/learn/`, plus a `post-next` box). The build adds the rest automatically: hub list (`<!--blog-list-->`), "more articles" and share bar at the bottom of each post (`<!--pager-->`), BlogPosting + BreadcrumbList + FAQPage JSON-LD, sitemap.xml, llms.txt and llms-full.txt.
- Reverse links: every page of a lesson series listed in a post's `"series"` shows an "บทความอ่านง่ายเกี่ยวกับหัวข้อนี้" box (`blogForTopic()` in build.mjs). The home page shows the 3 newest posts (`<!--blog-latest-->`).
- **English edition** (`/en/blog/`): every Thai post has a full translation (not a summary; formulas and worked numbers unchanged) at `src/pages/en/blog/<same slug>.html`, route `/en/blog/<slug>/`, and the hub is `src/pages/en/blog/index.html`. Use the same slug as the Thai post: the two are paired by slug, so the build adds the reciprocal `hreflang` (th ⇄ en, `x-default` = English since 2026-12-29), `og:locale` (`th_TH` / `en_US`) plus `og:locale:alternate` for the twin, and the TH/EN switch (`<!--lang-switch-->` under the breadcrumb of the Thai file; the English page has it in the header). An English post needs `"lang": "en"` and its own English `title`, `description`, `ogTitle`, `keywords`, `tag`, `faq` and `og` (the Thai `tag` and `og` are not reused). In-body links go to English pages: at least 3 different lessons, calculators, history pages or articles; a link to a lesson that exists only in Thai is left out (rules under "English edition: /en/"). Cards, "more articles", JSON-LD (`inLanguage`, breadcrumbs, `Blog`), sitemap.xml, llms.txt and llms-full.txt are language-aware. The English social images are `images/og/en-blog-*.jpg` (`python3 scripts/og.py --prefix en-blog`).
- **YouTube Shorts in a post** (added 2026-10-17, first used in `3-phase-motor-delta-connection`): `<div class="screen short" data-yt-id="VIDEO_ID" data-yt-title="…">` with the usual `.facade` and `.play` button gives a 9:16 click-to-load player (`assets/site.js`); add a `VideoObject` to the meta `"jsonld"` array (name, description, thumbnailUrl `https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg`, uploadDate, duration, embedUrl). Paired figures that stack on phones: `<figure class="post-fig"><div class="fig-pair"><svg class="xf">…</svg><svg class="xf">…</svg></div>`; `xf-big`, `xf-lbl`, `xf-note` are larger text classes for small viewBoxes.
- `"keywords"` in a page's meta block is also written as `<meta name="keywords">` (`{{keywords}}` in `src/layout.html`); Google ignores it, other engines may read it. `"ogDescription"` overrides the description for og:/twitter: tags.
- `"featured": true` pins a post first in the hub list and the home-page strip (used for the long-form guide).
- **Categories (added 2026-10-25).** Every post needs `"category"` in its meta block, the same key in the Thai post and its English twin
  (the build stops otherwise). Keys and texts live in `BLOG_CATS` in build.mjs: `sequences-series` ลำดับและอนุกรม, `linear-algebra`
  เวกเตอร์และพีชคณิตเชิงเส้น, `laplace-transform` การแปลงลาปลาซ, `control-systems` ระบบควบคุมและ PID, `power-electronics` อิเล็กทรอนิกส์กำลัง (added 2026-12-31), `power-motors` ไฟฟ้ากำลังและมอเตอร์,
  `programming-ai` การเขียนโปรแกรมและ AI. From that one field the build makes: category chips + "บทความล่าสุด" + one section per category on
  `/blog/` and `/en/blog/` (markers `<!--blog-chips-->`, `<!--blog-recent-->`, `<!--blog-cats-->`, `<!--blog-cat-count-->`); a generated page per
  category at `/blog/category/<key>/` and `/en/blog/category/<key>/` (no source file; TH ⇄ EN hreflang and switch, CollectionPage + ItemList +
  BreadcrumbList JSON-LD, sitemap, search index, llms.txt grouped by category); the category level in every post's breadcrumbs
  (Home › Articles › category › post, visible and in JSON-LD) and `articleSection`; "ดูบทความทั้งหมดในหมวด…" under "more articles".
  To add a category, add an entry to `BLOG_CATS` (name, h1, title, desc, lede, keywords in both languages, `sym`, 3 `learn` links to Thai lessons and `learnEn`, the buttons of the English page, to English ones), then
  `python3 scripts/og.py --prefix blog-category && python3 scripts/og.py --prefix en-blog-category && node build.mjs`.
- `"time": "HH:MM"` (optional, Bangkok time) orders posts published on the same day; the newest goes first in "บทความล่าสุด".
- First `programming-ai` article: `learn-programming-ai-era-python` (TH/EN), short URLs `/python` `/learn-python` `/learn-programming`
  `/programming` (category) `/en/python` `/en/programming`.
- **Long-form guide** `pid-tuning-guide` ("PID Academy", `/blog/pid-tuning-guide/` and `/en/blog/pid-tuning-guide/`): full-length instead of a short answer. Its four figures and every simulated number in the comparison table are generated by `python3 scripts/pid_guide_figs.py` (FOPDT plant K=2, L=2 s, T=10 s; rewrites the `<!--FIG:…-->` blocks in both editions; `--table` prints the numbers used in the text, including gain/phase margin). Re-run it if you change a tuning rule or the plant, and update the tables by hand.
- Check after building: `node build.mjs && node scripts/test-blog.mjs` (title/description length, one h1, canonical, JSON-LD, KaTeX errors, broken links, sitemap/llms.txt, reverse links; for both languages also the TH⇄EN pairing: hreflang, og:locale, language switch, no Thai text in the English pages).
- Social images: `python3 scripts/og.py` renders every card; it also re-renders old ones, so `git checkout -- images/og` for files you did not mean to change and keep the new `blog-*.jpg`.

## Limits series: sequences & series · mathematical induction (added 2026-10-17)
`limits` in `TOPICS` (build.mjs) is now a series (chapter 3, `hubFx` prefix L): the hub moved to `src/pages/learn/limits/index.html`
(same URL `/learn/limits/`) and gained the series nav, cards and formula index. Sub-pages: `sequences-series` (3.1, formula prefix S,
S1–S28) and `mathematical-induction` (3.2, prefix I, I1–I14). Chosen over a new chapter so every later chapter number stays the same.
- `assets/seq-lab.js` (`window.SQ`; works in Node with `require`): safe expression language (variables n, a, k, x; implicit
  multiplication, `n!`), exact Taylor coefficients by Taylor-mode automatic differentiation (jets), numerical analysis of sequences
  and partial sums (checkpoints 10³…10⁶, Aitken extrapolation, snapping to fractions / e / π² / 6 / ln 2 / φ). Widgets:
  - `<div class="sq-lab" data-mode="explicit|recursive" data-f="…" data-g="…" data-a1="…" data-n="30" data-eps="0.05" data-view="terms|sums|cobweb">`
    sequence explorer (ε–N band and N(ε), partial sums, cobweb diagram with g′(L), arithmetic/geometric detection);
  - `<div class="sq-test" data-preset="harmonic">` series tester (14 presets with exact reasoning: geo harmonic pseries n2n nth comp alt factn
    nlogn exp2 root tele sin sqrtn, plus a custom aₙ with numeric diagnostics clearly labelled as evidence, not proof);
  - `<div class="sq-taylor" data-f="sin(x)" data-a="0" data-n="5" data-x="2">` Taylor polynomial, true error, Lagrange bound, radius of convergence;
  - `<div class="in-domino">` (base case / inductive step / strong induction with one or two base cases),
    `<div class="in-check" data-preset="sum-k2">` (table of P(n), the step P(k) ⇒ P(k+1) with numbers, custom Σ f(k) = g(n) with a
    polynomial proof certificate when both are written as polynomials), `<div class="in-flaw" data-preset="horses">` (find the wrong line).
  - Page buttons: `data-sq-set='{…}'`, `data-sqt="<preset>"`, `data-ty-set='{…}'`, `data-in-preset="<id>"`, `data-flaw="<id>"`.
- Figures: keys `sq-terms sq-geo-square sq-integral-test sq-taylor-sin sq-ladder in-staircase in-chain` in `scripts/math_figs.py`.
  Styles: "SEQUENCES · SERIES · INDUCTION" in site.css.
- Every worked-example number was checked with sympy (and the engine with Node) before publishing.
- Short URLs: `/sequences` `/series` `/geometric-series` `/convergence-tests` `/ratio-test` `/power-series` `/taylor-series` `/maclaurin`
  `/induction` `/mathematical-induction` `/proof-by-induction` `/strong-induction` (in `_redirects`).

## AC induction motors — complete guide (added 2026-10-17)
Stand-alone topic `ac-induction-motor` (chapter 23, appended after the PLC topic in `TOPICS` so no chapter number moved), one long page
`src/pages/learn/ac-induction-motor.html` → `/learn/ac-induction-motor/`. Sections: Thai grid (EGAT/MEA/PEA voltage levels), factory vs house supply,
principle (formula prefix P), single-phase motors (S), rotor types incl. deep bar, double cage, wound rotor and new tech (R), connections,
torque–speed curves against load curves (L: loads, operating point, stability, acceleration, voltage), transients (T), star–delta in depth (Y),
starting methods (M), cable and breaker design (D, Thai EIT 125 % / 250 % rules), control overview, checklist. Menu: first link of group `navg9` (`data-nav="acm"`).
- Models: `scripts/acm_model.py` — the 7.5 kW double-cage motor of the motor-control series plus rotor variants (single cage low/high R, wound rotor +
  R_ext), loads, operating point, quasi-static run-up, an αβ dynamic model (checked against the equivalent circuit to 1e-6) used for the DOL and
  star–delta changeover transients, a two-winding single-phase capacitor-motor model and the deep-bar skin-effect formulas.
  `python3 scripts/acm_model.py` prints every number quoted in the worked examples.
- Figures: `python3 scripts/acm_figs.py` fills empty `<!--FIG:acm-…--><!--/FIG-->` blocks (`--all` redraws, `--preview out.html`); curves are
  simplified in pixel space (RDP) so the dynamic traces stay small. The page also reuses `mc-` figures (rotating field, equivalent circuit, terminal box,
  voltage choice, supply phasor, star–delta control/timing, DOL control) — fill those with `python3 scripts/mc_figs.py src/pages/learn/ac-induction-motor.html`.
- `assets/acm-lab.js` (needs ee-kit.js; `module.exports` for Node): `.acm-lab` torque–speed lab (rotor, start method DOL/Y-Δ/soft/autotransformer/VFD,
  voltage, load type, load level, inertia → operating point, accelerating area, run-up in time, verdict); `<button data-acm-set='{…}'>` loads a scenario.
  Calculators `<div class="fg-calc acm-calc" data-acm="branch|feeder|accel">`. Styles: "AC INDUCTION MOTOR GUIDE" in site.css.
- Star–delta phase order: the simulation and manufacturer guidance favour KM3 pairing U1–V2 · V1–W2 · W1–U2 (L3→U2) for a lower changeover transient.
- Short URLs `/ac-motor`, `/torque-speed`, `/speed-torque-curve`, `/single-phase-motor`, `/double-cage`, `/wound-rotor`, `/motor-cable-size`, `/motor-breaker` … in `_redirects`.

## Multivariable & vector calculus (added 2026-10-17)
Chapter 24 `multivariable-calculus` (appended to `TOPICS`, no chapter renumbered): hub `/learn/multivariable-calculus/` + 12 content pages and the lab
bench, 13 sub-pages in 6 parts. Menu group "หลายตัวแปร" (`data-nav="mvc"`, list `navmvc`) in `src/layout.html`. Formula prefixes: F functions, P partial
derivatives, G gradient, O optimisation, M multiple integrals, R vector functions, D vector fields, L line integrals, S surface integrals,
E electrical, K mechanical, C civil. Pages: `functions-of-several-variables`, `partial-derivatives`, `gradient-directional-derivative`, `optimization`,
`multiple-integrals`, `vector-functions`, `vector-fields`, `line-integrals`, `surface-integrals`, `electrical-engineering`, `mechanical-engineering`,
`civil-engineering`, `multivariable-lab`. SEO pattern on every page: Thai-first title/H1 + (English term) + search words, meta description with Thai and
English main terms, first technical term as "ไทย (English)", FAQ ×4–5, English URLs, English terms in figure `aria-label`s.
- `assets/mvc-core.js` — dependency-free engine (`window.MVC`, Node-importable): expression parser (implicit products, `^`, `ln`, no `eval`),
  symbolic ∂ with simplification and TeX output, vector operators (grad, div, curl, curl2, lap, hessian, jacobian), Gauss–Legendre quadrature with a
  cosine map (`quad`, `quad2`, `quad3`), marching-squares contours, critical points (Newton + second-derivative test), gradient descent,
  space curves (T N B κ τ, arc length), line integrals and parametric surfaces (area, flux). Checked by `node scripts/test-mvc.mjs`
  (sympy/closed-form references: helix κ = τ = ½, sphere flux 4π, Stokes π, ball volume, polar Gaussian disc, …).
- Labs (all take their state from `data-*` attributes; a page button with `data-mv-target="<id>" data-mv-set='{…}'` reloads a widget through `box._set`):
  `assets/mvc-lab.js` (Scene3D canvas orbit viewer, Map2D SVG plan view; `.mv-surf` `.mv-grad` `.mv-limit` `.mv-err`), `assets/mvc-opt.js`
  (`.mv-opt` data-mode crit | lagrange | lsq, `.mv-int` rect | typeI | polar with mass/centroid/inertia, `.mv-tri` rect | cyl | sph, `.mv-jac`),
  `assets/mvc-vec.js` (`.mv-curve` `.mv-field` `.mv-flux` data-mode gauss | stokes, `.mv-work`), `assets/mvc-eng.js` (`.mv-charge` `.mv-heat`
  `.mv-terrain` `.mv-sect`). Each file calls `MVL.boot()` at its end (idempotent), so any subset can be loaded; list the files in the page meta
  `scripts` after `/assets/mathkit.js` and `/assets/mvc-core.js`. Styles: "MULTIVARIABLE CALCULUS LABS" block in `assets/site.css`.
- Figures: `python3 scripts/mv_figs.py` fills empty `<!--FIG:mv-…--><!--/FIG-->` blocks (`--all` redraws, `--preview out.html`); surfaces and curves are
  computed from their equations with a small oblique projection; classes `.mf-*`.
- Social cards: `python3 scripts/og.py --prefix learn-multivariable-calculus --chromium /opt/pw-browsers/chromium-1194/chrome-linux/chrome`.
- `src/md/multivariable-calculus.md` publishes `/learn/multivariable-calculus/guide.md`.
- Short URLs (`/multivariable`, `/calculus-3`, `/vector-calculus`, `/partial-derivatives`, `/gradient`, `/lagrange-multiplier`, `/double-integral`,
  `/greens-theorem`, `/stokes-theorem`, `/divergence-theorem`, `/cut-and-fill`, …) are in `_redirects`.
- Every worked-example number was checked with sympy/numpy before publishing.

## About page photos (added 2026-10-18)
Photos live in `images/about/` as WebP in several widths (no metadata, licence plates blurred) and are used with `srcset`/`sizes`
in `src/pages/about.html`: profile photo `teerawut-savangboon-160/320.webp`, classroom strip `teaching-*-480/800/1200.webp`,
field trip `egat-lamtakhong-*-360/640.webp`. `teerawut-savangboon-ajarn-mod.jpg` (800×800) is the Person `image` in the
JSON-LD of the about and home pages. `/en/about/` uses `teaching-derivative-en-*` and `teaching-laplace-en-*`: the same photos with the Thai handwriting
on the board painted over in the board's colour, nothing else changed; the learning-centre photo (large Thai sign) is only on the Thai page. The About page's share card is the hand-made `images/about/og-about.jpg`
(set with `"ogImage"` in its meta block), so `scripts/og.py` no longer decides that page's preview.
Credentials (education, position, ORCID, Scopus, Google Scholar) are the `#credentials` section of `src/pages/about.html`;
the same facts are in the Person JSON-LD (`alumniOf`, `hasCredential`, `identifier`, `sameAs`) on the about and home pages — update both together.

## DC circuit analysis (added 2026-10-18)
Topic 25 `dc-circuits` in `TOPICS` (build.mjs): one long lesson page `src/pages/learn/dc-circuits.html` with 8 sections
(formula cards B basics, E elements, K Kirchhoff, S series/parallel/Δ–Y, N nodal/mesh/MNA, T theorems, R transients, H technology),
a full-width virtual lab between the two lesson columns, and a problem bank (26 problems, 4 levels) with unlimited random practice.
- `assets/dc-core.js` — MNA engine (`DCE`: R L C V I, ammeter/voltmeter, E/G/H/F dependent sources, DC operating point and
  trapezoidal transient with consistent t = 0⁺ start), circuit builders and presets (`CK`), canvas schematic renderer (`RND`).
- `assets/dc-lab.js` — the grid editor (place, wire, drag, rotate, undo, presets, JSON share), results table with power balance,
  MNA matrix view, transient plots with a time scrubber. The board is kept in `localStorage` (`dc-lab-v1`).
- `assets/dc-lesson.js` — lesson widgets (colour code, loaded divider, max power, RC/RL, ζ shape, HV loss table), schematic figures
  (`<canvas data-fig="key">`), `data-open="key"` buttons that load a circuit into the lab, the problem bank (`PB.LIST`) and practice
  generators (answers computed by the same solver). Progress is kept in `localStorage` (`dc-prog-v1`).
- Styles are in `site.css` under `.dcx` (all class names prefixed `dc-` where they could collide).
- Every worked-example and problem answer was checked against the solver in Node before publishing.
- Short URLs: `/dc`, `/dc-circuits`, `/circuit-lab`, `/circuit-simulator`, `/kcl`, `/kvl`, `/nodal-analysis`, `/mesh-analysis`, `/thevenin`, `/circuit-problems`.

## Star–delta analysis & research (added 2026-10-19)
Sub-page `star-delta-analysis` of the `motor-control` series (chapter 21.9, inserted right after `star-delta`, formula prefix E, E1–E24), Thai
`src/pages/learn/motor-control/star-delta-analysis.html` and English `src/pages/learn/en/motor-control/star-delta-analysis.html`. The later
chapters moved up by one (soft-starters 21.10 … motor-lab 21.15; eyebrows renumbered in both languages, OG images re-rendered). Sections: research
questions and key results, choosing Y / Δ / Y-Δ from the nameplate (wye = star), star-stage mathematics, timer setting (t = c·τm, τm = J·ωs/Tn,
c table, current/speed relays, on-site method, calculator), changeover physics (residual voltage, phase drift δ, |V_Δ − e|, peak estimate, dead time,
KM3 standard vs lagging order, closed transition), current/energy/heat (I²t, rotor heat, overload budget, voltage dip on transformers and gensets),
permanent star running at light load, dynamic lab + sweep + worksheet, 8 simulated case studies, past/present/future timeline, research summary
(abstract, findings, limitations, further research, how to reproduce), checklist and references. The research write-up is the article
`src/pages/blog/star-delta-timer-setting.html` + `src/pages/en/blog/star-delta-timer-setting.html` (IMRaD structure; `series` motor-control + ac-induction-motor).
- Engine `assets/yd-core.js` (`window.YDCore`; copy to `.cjs` for Node): the 7.5 kW double-cage motor of `scripts/acm_model.py`; steady state
  (`motor`, `opPoint`, `breakdown`, `runupQS` with Y/Δ/soft/VFD, `state` = running in Y or Δ at a shaft power, `breakEven`, `recommend` = timer rule),
  and `run(o)` — αβ dynamic model in winding quantities, fixed-step RK4 (0.1 ms research, 0.2 ms lab), modes Y / open / Δ (lagging −30° or standard +30°) /
  closed transition through Rt / DOL, triggers time / current / speed, metrics (peaks, time above 3·In, torque, residual voltage and angle, I²t, energies).
- Labs `assets/yd-lab.js` (needs ee-kit.js + yd-core.js, bilingual): `<div class="yd-lab" data-preset="pump|fan|conv|mix" …>` (dynamic start + zoom on the
  changeover; `<button data-yd-set='{"preset":"fan","ty":8}' data-yd-target="id">`), `<div class="yd-sweep" data-preset data-param="ty|td|rt">` (runs a
  sweep, CSV export), `<div class="yd-run" data-x="25">` (Y vs Δ running, savings), `<div class="fg-calc yd-calc" data-yd="timer">` (timer calculator).
  Styles: "STAR–DELTA ANALYSIS" block at the end of site.css (`.yd-*`, usable outside `.mc`).
- Numerical experiments: `node scripts/yd_research.mjs` runs E1–E14 (+ traces T), prints every table quoted in the pages and writes `scripts/yd_results.json`;
  `node scripts/yd_research.mjs E3 E5` runs a subset without rewriting the JSON. Verification: `python3 scripts/yd_check.py` (steady state vs the
  equivalent circuit to 1e-16, changeover transient vs scipy LSODA within 0.3 %; exits 1 on failure).
- Figures: `python3 scripts/yd_figs.py` fills empty `<!--FIG:yd-…-->` blocks from `yd_results.json` (`-en` keys draw English labels, `--all`, `--preview`):
  yd-runup, yd-timer, yd-trace, yd-voltage, yd-phasor, yd-deadtime, yd-zoom, yd-closed, yd-energy, yd-dip, yd-yvd. The pages also reuse `mc-voltage-choice`.
- Wording: KM3 "standard" order L1→W2 L2→U2 L3→V2 (as the terminal links, leads 30°) vs "lagging" order L1→V2 L2→W2 L3→U2 (recommended); case studies are
  labelled as simulated cases, not plant data. Home page: hero "ใหม่" badge, chip + lab button in `#motor-plc`, newest-article strip; status feed entries in `data/updates.json` (rendered on /about/ and in feed.xml).
- Short URLs: `/star-delta-analysis`, `/star-delta-timer`, `/wye-delta-timer`, `/star-delta-dead-time`, `/closed-transition`, `/star-delta-energy`,
  `/star-delta-saving`, `/star-delta-research`, `/star-delta-lab`, `/wye-delta`, `/en/star-delta-analysis`, `/en/star-delta-timer` (in `_redirects`).

## Sequences & series — chapter 26 (added 2026-10-24)
`sequences-and-series` in `TOPICS` (build.mjs), 12 sub-pages since 2026-10-26 (see the 26.11–26.12 section below); originally 10 sub-pages under `src/pages/learn/sequences-and-series/`:
sequences (Q1–Q22), infinite-series (S1–S16), convergence-tests (T1–T12), alternating-series (A1–A11), power-series (P1–P14),
taylor-series (Y1–Y23), laurent-series (L1–L13), engineering-applications (E1–E11), exam-practice (60 problems, sets A/B/C) and
series-lab (12 tools). The one-page overview `/learn/limits/sequences-series/` (3.1) stays as the short version and links here.
Markdown guide for AI tools: `src/md/sequences-and-series.md` → `/learn/sequences-and-series/guide.md` (MD_GUIDES).
- `assets/series-lab.js` (`window.SRLab`; also `require`-able): widgets `sr-sums`, `sr-integral`, `sr-alt` (error bound / Riemann
  rearrangement), `sr-quiz` (40 series, 3 levels), `sr-power` (real interval + complex disc; `_set` takes preset, n, c, a), `sr-need`
  (terms needed), `sr-laurent` (annulus regions by partial fractions, draggable z, coefficient stems, Z-transform view), `sr-drill`
  (9 random problem types, score in localStorage `sr-drill-v1`), `sr-approx` (pendulum, MCU sine with Horner C code, diode).
  Page buttons: `data-sr-set='{…}' data-sr-target="<id>"`. Uses `assets/mathkit.js` and `assets/seq-lab.js` (sequence explorer,
  tester, Taylor). Both lab scripts size plots to their box (`plotIn`) so graphs stay readable on phones.
- Figures: `scripts/sr_figs.py` (keys `sr-*`, each with an `-en` twin for English posts); run `python3 scripts/sr_figs.py` after editing
  a `<!--FIG:sr-…-->` marker, `--all` to redraw everything. Styles: "SEQUENCES & SERIES CHAPTER" in site.css.
- Articles (TH `/blog/<slug>/`, EN `/en/blog/<slug>/`): sequences-and-series-roadmap, convergence-test-flowchart,
  radius-of-convergence, laurent-series-vs-taylor-series.
- Every worked-example number was checked with sympy/mpmath (Laurent coefficients also in Node) before publishing.
- Short URLs (`_redirects`): `/series` `/sequences` `/sequences-and-series` `/convergence-tests` `/ratio-test` `/power-series`
  `/taylor-series` `/maclaurin` now point to chapter 26, plus `/series-lab` `/series-exam` `/integral-test` `/comparison-test`
  `/root-test` `/alternating-series` `/radius-of-convergence` `/taylor-table` `/laurent` `/laurent-series` `/residues` `/z-transform-roc`.

## Sequences & series 26.11 calculators · 26.12 strong induction (added 2026-10-26)
Two sub-pages appended to `sequences-and-series` in `TOPICS` (new part `tools`, so no chapter number moved):
`calculators` (26.11, formula prefix C, C1–C17) and `strong-induction` (26.12, prefix N, N1–N9). Both articles carry the class
`sc-page` (long inline math scrolls inside its paragraph on phones). Every worked number was checked with sympy.
- `assets/seq-calc.js` (`window.SC`, loads after `mathkit.js` and `seq-lab.js`): exact arithmetic with BigInt fractions, polynomials over Q,
  rational roots, the fields Q(√D) (surds and complex roots), exact Gaussian elimination. Widgets, each with worked steps and a 🎯
  practice mode (score in localStorage `sc-score-v1`):
  `<div class="sc-ag" data-mode="arith|geo|two">` arithmetic/geometric solver (any 3 of a₁, d|r, n, aₙ, Sₙ, S∞, or two given terms),
  `<div class="sc-sigma" data-f data-m data-n>` Σ with method detection (Faulhaber, P(k)rᵏ by discrete anti-difference, telescoping by
  partial fractions, Euler–Maclaurin fallback), `<div class="sc-find" data-terms data-n0>` formula from terms (difference table/Newton,
  geometric, hypergeometric ratio, Berlekamp–Massey), `<div class="sc-rec" data-rhs data-init data-n0>` linear recurrences up to order 3
  with forcing P(n)sⁿ (roots, resonance, constants, check table, generating function, generated strong-induction proof),
  `<div class="sc-em" data-mode="em|alt">` Euler–Maclaurin / Cohen–Villegas–Zagier, `<div class="sc-misc" data-mode="decimal|means|annuity">`.
  Page buttons: `data-sc-set='{…}' data-sc-target="<id>"`. The calculators page reads `?q=` (`sum k^2, k=1..n`, `a(n)=…, a(0)=…`,
  `2, 6, 12, 20`) — this is the MathSolver `SolveMathAction` target declared in its `"jsonld"` (usageInfo → `/privacy/`).
- `assets/strong-ind.js` (`window.SI`): `si-deps` (which cases P(n) needs, base-case count), `si-stamps` (Frobenius + generated proof),
  `si-fact`, `si-choc`, `si-nim`, `si-rep` (binary / Zeckendorf), `si-tile`, `si-bound` (aₙ ≤ Crⁿ slider), `si-order` (proof-line ordering
  with a decoy), `si-flaw`. Page buttons: `data-si-set='{…}' data-si-target="<id>"`.
- Styles: "SEQUENCE CALCULATORS … STRONG INDUCTION" at the end of site.css. Test: `node scripts/test-seq-calc.mjs` (engines vs sympy values).
- Short URLs: `/series-calculator` (now → 26.11) `/sequence-calculator` `/sigma-calculator` `/summation-calculator` `/recurrence-solver`
  `/arithmetic-sequence-calculator` `/geometric-sequence-calculator` `/finite-differences` `/euler-maclaurin` `/repeating-decimal`
  `/strong-induction` (now → 26.12) `/frobenius` `/postage-stamp` `/zeckendorf` `/well-ordering` `/privacy-policy`.
- `/privacy/` and `/en/privacy/` (`src/pages/privacy.html`, `src/pages/en/privacy.html`, `noLlms`; **change both together**): factual privacy policy (no ads, no analytics, no cookies, no accounts, tools run in the
  browser, localStorage, Cloudflare, self-hosted fonts, youtube-nocookie); linked from the footer. Update it if a form, analytics or sign-in is ever added.

## Precalculus — chapter 27, Thai + English (added 2026-11-09)
Two topics in `src/topics-precalc.mjs` (imported into `TOPICS` by build.mjs): Thai `precalculus` and English `en/precalculus`
(`lang: "en"`, `thSlug`/`enSlug` pair → language switch + hreflang on every page). 16 sub-pages with the same slugs in both languages,
`src/pages/learn/precalculus/*.html` and `src/pages/learn/en/precalculus/*.html`: algebra (A1–A14), functions (F), graphs (G),
polynomial-functions (P), rational-functions (R), inverse-functions (I), exponential-functions (E), logarithmic-functions (L),
trigonometric-functions (T), applications-of-trigonometry (K), trig-table (V), sequences (Q), series (S), probability (C),
statistics (D), statistical-tables (Z); hub formulas H1–H8. 154 formula cards and 106 worked examples per language, same IDs in both.
**Keep both languages in step**: an edit to a Thai page (numbers, IDs, widget keys, `data-pc-set` buttons) goes into the English twin too.
- `assets/precalc.js` (`window.PC`; in Node `module.exports` = engine): parser (`log` = base 10, `ln`, `|x|`, `n!`, implicit ×), polynomials,
  distributions (Φ, Φ⁻¹, t, χ², F, binomial; NR3 lgamma), statistics (quartiles at r(n+1)/4), SVG `plotIn` sized to the box, controls,
  widgets `pc-quad pc-fn pc-tr pc-poly pc-rat pc-inv pc-exp pc-log`. `assets/precalc-trig.js`: `pc-uc` (draggable unit circle), `pc-sin`,
  `pc-tri` (all five cases, both SSA triangles), `pc-trig` (angle ⇄ value lookup, links to table rows `#t-<deg>`), `pc-ttab` (table toolbar).
  `assets/precalc-data.js`: `pc-seq pc-sum pc-count pc-sim pc-binom pc-stat pc-norm pc-reg pc-dist pc-tlook`. UI text switches on `<html lang>`.
  Page buttons: `data-pc-set='{…}' data-pc-target="<id>"`. Data keys must not differ only by case (HTML attributes are case-insensitive):
  hence `angA/angB`, `sa sb sk sc`, `half`.
- Tables: `python3 scripts/pc_tables.py` fills every `<!--TABLE:pc-…-->…<!--/TABLE-->` block in both languages from NumPy/SciPy
  (trig 0°–360° all six functions, exact values, z negative/positive/0-to-z/critical, t, χ², F 0.05 and 0.01); then `node build.mjs`.
- Mobile: plots use the real box width, `touch-action: pan-y`; big tables sit in `.pc-scroll` with sticky header row and first column.
- Home card "00", `/learn/en/` card + `hasPart`. The Thai pages are numbered 27.1–27.16, the English ones Chapter 1–16.
- Markdown guides (MD_GUIDES): `src/md/precalculus.md` → `/learn/precalculus/guide.md`, `src/md/precalculus-en.md` → `/learn/en/precalculus/guide.md`.
- Test: `node scripts/test-precalc.mjs` (engine vs scipy values). Share images: `python3 scripts/og.py --prefix learn-precalculus` and
  `--prefix learn-en-precalculus`, then `node build.mjs`.
- Short URLs (`_redirects`): `/precalculus` `/precalc` `/trigonometric-table` `/unit-circle` `/triangle-solver` `/z-table` `/t-table`
  `/chi-square-table` `/f-table` `/statistical-tables` `/p-value` `/compound-interest` `/logarithm` `/probability` `/statistics` … and
  `/en/precalculus` `/en/trig-table` `/en/z-table` … (`/trig-table`, `/law-of-sines`, `/law-of-cosines`, `/arithmetic-sequence` keep older targets).

## No ads, no tracking, no cookies (2026-10-26)
- **Google AdSense was removed completely on 2026-10-26** (the opt-in consent bar added earlier the same day went with it):
  no `adsbygoogle.js`, no `google-adsense-account` meta, no `ads.txt`, no `assets/consent.js`, no "ตั้งค่าคุกกี้" footer button.
  The site sets no cookies and loads no analytics or tracking scripts, so it needs no cookie banner under PDPA.
- `assets/site.js` (top) deletes what the old setup may have left for visitors who had accepted: AdSense's first-party cookies
  (`__gads __gpi __eoi FCCDCF FCNEC _gcl_au`) and localStorage `mem-consent-v1`. Harmless to keep; can be dropped after a few months.
- **Keep it that way:** adding any ads, analytics, pixel or third-party embed that sets cookies brings back the need for opt-in
  consent and a `/privacy/` update. Cookieless options (e.g. Cloudflare Web Analytics) don't need a banner.
- **Fonts are self-hosted**: `assets/fonts.css` + `assets/fonts/*.woff2` (IBM Plex Sans Thai 400/500/600, IBM Plex Mono 400/500,
  Trirong 500/700; thai, latin and latin-ext subsets from @fontsource 5.3.0). No request goes to fonts.googleapis.com; a page view
  makes no third-party request at all (YouTube loads only after the visitor presses play, via youtube-nocookie.com).

## Home page "what's new" box and /updates/ (added 2026-10-24)
Before this change the home page had no list of updates — `data/updates.json` was only shown on `/about/` and in `feed.xml`, so edits
never appeared on the home page. Now `<!--home-updates-->` (build.mjs `homeUpdatesHtml`, newest 6, icons per tag, "ใหม่" badge on the
newest date) is pre-rendered into `src/pages/index.html` and `assets/home.js` refreshes it live from `/data/updates.json`.
`/updates/` (`src/pages/updates.html`) lists every entry with tag filters (15 per page, `data-page` on `#feed`, handled by about.js).
Short URLs `/whats-new` `/changelog` `/news` → `/updates/`.


## Fourier series lesson in English (added 2026-12-01)
`src/pages/en/learn/fourier-series/introduction.html` → `/en/learn/fourier-series/introduction/`, a full translation of 14.1, paired with the
Thai page by `"alt"` in both meta blocks (same pattern as the Laplace 8.6 English edition: JSON-LD written in the meta block, keep the FAQPage
in step with `"faq"`). Added because Search Console showed "fourier series" with ~950 impressions and no clicks. The two figures are static
SVG copies with English labels (no `<!--FIG-->` markers, so `fs_figs.py` never overwrites them); the synthesis lab exists only in Thai,
so the English calculator `/en/tools/fourier-series-calculator/` is linked instead. Card on `/learn/en/`.

## Solutions / เฉลยโจทย์ (added 2026-10-24)
ส่วนเฉลยโจทย์ทีละขั้น ข้อละหน้า สำหรับโพสต์โจทย์บนเพจ Facebook แล้วส่งลิงก์มาที่เว็บ
- หน้ารวม `/solutions/` (`src/pages/solutions/index.html`) จัดกลุ่มตามหมวด (`/solutions/#integral`) มีชิปหมวดและจำนวนข้อ
- หน้าโจทย์ `/solutions/<slug>/` (`src/pages/solutions/<slug>.html`) ลิงก์สั้น `/s/<short>` เช่น `/s/int1`
- เมนู "เฉลยโจทย์", ลิงก์ท้ายเว็บ, กล่อง "เฉลยโจทย์ทีละขั้น" บนหน้าแรก (`<!--solutions-latest-->`) และกล่อง
  "เฉลยโจทย์ทีละขั้นในหัวข้อนี้" ท้ายทุกหน้าของบทเรียนที่อยู่ใน `"series"` (`solutionsForTopic()`) สร้างให้อัตโนมัติ
- ข้อแรก: `integral-euler-substitution-sqrt-x2-a2` (อินทิเกรต #001, `/s/int1`)

### เพิ่มโจทย์ใหม่ (5 ขั้น)
1. สร้างไฟล์จากแม่แบบ ได้เลขข้อถัดไป ลิงก์สั้น และวันที่ให้เอง (เริ่มเป็น draft ยังไม่แสดงบนเว็บ)
   ```
   node scripts/new-solution.mjs integral integral-by-parts-x-ex
   ```
   หมวดที่มี: `integral derivative limit series ode laplace multivariable vector matrix trig circuit`
   (เพิ่มหมวดใหม่ที่ `SOLUTION_TOPICS` ใน build.mjs: key, th, en, sym, learn)
2. เขียน meta และเนื้อหา (ดูตารางด้านล่าง) โครงหน้าที่แนะนำ: มองโจทย์ก่อน → ที่มาของขั้นสำคัญ → วิธีทำ (`.wx` + `ol.steps`)
   → ตรวจคำตอบ → (ตัวอย่างตัวเลข / เทียบวิธีอื่น / งานวิศวกรรม) → จุดที่มักพลาด → FAQ
3. ลบบรรทัด `"draft": true`
4. สร้างเว็บ ภาพแชร์ และตรวจ
   ```
   node build.mjs && python3 scripts/og.py --prefix solutions- && node build.mjs && node scripts/test-solutions.mjs
   ```
5. commit ทุกไฟล์ (รวม `images/og/solutions-*.jpg` และ `images/solutions/*.jpg`) แล้ว push — Cloudflare deploy ประมาณ 1 นาที

| ฟิลด์ | ความหมาย |
|---|---|
| `"solution": true` | บอกว่าเป็นหน้าเฉลย |
| `"topic"`, `"no"` | หมวดและเลขข้อ แสดงเป็น "อินทิเกรต #001" บนการ์ดและภาพ **ห้ามเปลี่ยนหรือใช้เลขซ้ำ** (build จะหยุดถ้าซ้ำ) |
| `"name"` | ชื่อสั้นของโจทย์ ใช้บนการ์ด เบรดครัมบ์ ปุ่มข้อก่อน/ถัดไป |
| `"problem"`, `"answer"` | LaTeX ไม่ต้องมี `\[ \]` แสดงในกล่องโจทย์ การ์ด และภาพแชร์ |
| `"statement"` | ข้อความโจทย์ ใส่ `\( \)` ได้ |
| `"technique"`, `"level"` | ชื่อเทคนิค (อังกฤษ) และระดับ 1 พื้นฐาน · 2 ปานกลาง · 3 ท้าทาย |
| `"hook"` | ประโยคชวนคิดบนภาพแชร์ ใส่ `\( \)` ได้ |
| `"short"` | ลิงก์สั้น `/s/<short>` (a-z 0-9 -) เขียนลง `_redirects` ในบล็อก generated ให้เอง |
| `"series"` | slug บทเรียนที่เกี่ยวข้อง → กล่องลิงก์กลับท้ายบทเรียน |
| `"fb"` | (ถ้ามี) URL โพสต์ Facebook → ปุ่ม "คุยกันในโพสต์ Facebook" |
| `"og": {"title"}` | หัวข้อบนภาพแนวตั้ง ใช้ `\|` เพื่อขึ้นบรรทัดใหม่ |
| `"title"`, `"h1"`, `"description"`, `"ogTitle"`, `"ogDescription"`, `"keywords"`, `"faq"` | SEO เหมือนบทความ |

build เติมให้เอง: กล่องโจทย์ + คำตอบซ่อน + โหมดฝึกทำ + ปุ่มแชร์ด้านบน (`<!--solution-head-->`), แชร์ + ข้อก่อน/ถัดไปในหมวด +
โจทย์อื่น (`<!--pager-->`), ปุ่ม "ดูทีละขั้น" (lesson.js), JSON-LD (Article + LearningResource + BreadcrumbList + FAQPage),
sitemap, llms.txt, search index และ manifest ของภาพแชร์ สีในสมการ: `\hlU{}` ตัวแปรใหม่ `\hlF{}` สูตร `\hlP{}` คุณสมบัติ
`\hlC{}` ค่าคงที่ `\rc{}` ขีดฆ่าสีแดง `\carry{}{}` ทดค่า ลิงก์สูตรใช้ `<a class="tag tf" href="/learn/integral-calculus/#F3">F3</a>`

### ภาพแชร์และการโพสต์ Facebook / LINE / X
- `images/og/solutions-<slug>.jpg` 1200×630 ภาพตัวอย่างลิงก์ (โจทย์อยู่กลางภาพ ครอปเป็นสี่เหลี่ยมจัตุรัสก็ยังเห็นโจทย์)
  URL ใน `og:image` มี `?v=<hash>` เปลี่ยนเองเมื่อภาพเปลี่ยน
- `images/solutions/<slug>.jpg` 1080×1350 ภาพแนวตั้งสำหรับโพสต์เป็นรูปบนเพจ/กลุ่ม/LINE มีลิงก์สั้นบนภาพ
- วิธีโพสต์ที่แนะนำ: โพสต์รูปแนวตั้ง + แคปชันชวนคิด แล้วใส่ลิงก์สั้นในแคปชันหรือคอมเมนต์แรก หรือโพสต์ลิงก์ตรงให้ Facebook แสดงการ์ด
  ```
  🧮 โจทย์อินทิเกรต #001  ∫dx/√(x²+a²) = ?
  ใบ้: ลองให้ u − x = √(x²+a²) แล้วยกกำลังสอง x² จะหายไปเอง
  เฉลยละเอียดทุกขั้น + ที่มาของการแทนค่า 👉 modsengineeringmath.com/s/int1
  #แคลคูลัส #อินทิเกรต #คณิตศาสตร์วิศวกรรม
  ```
- แก้หน้าที่แชร์ไปแล้ว: Facebook ใช้ Sharing Debugger (developers.facebook.com/tools/debug) กด "Scrape Again", LINE ใช้ Page Poker
- ลิงก์สั้นแต่ละข้อใช้ 2 บรรทัดใน `_redirects` (Cloudflare Pages รับ static redirect ได้ 2,000 บรรทัด)
- ลบโจทย์: ลบ `src/pages/solutions/<slug>.html`, โฟลเดอร์ `solutions/<slug>/` และภาพทั้งสองไฟล์ แล้ว build

## Linear algebra 7.10–7.12: rank · numerical methods · exam practice (added 2026-10-25)
Three new sub-pages appended to `linear-algebra` in `TOPICS` (numbers stay stable; the reading order is shown on the hub in
`#path-systems`: 7.1 → 7.2 → 7.3 → 7.10 → 7.4 → 7.5 → 7.11 → 7.12):
- `rank` (R1–R18): row reduction and minors, parameter-k procedure, Rouché–Capelli, homogeneous systems, null/column space,
  rank–nullity, Sylvester, rank of adj A, incidence matrix (KCL n − 1), Kalman controllability, numerical rank (SVD).
- `numerical-methods` (N1–N26): operation counts, machine epsilon, Gaussian elimination algorithm, partial/scaled pivoting, LU,
  PA = LU, det from LU, Cholesky, Thomas, Jacobi, Gauss–Seidel, SOR, convergence (diagonal dominance, ρ(T), Young's ω*),
  norms, condition number, residual vs error, iterative refinement, heat plate, method-choice table, NumPy/SciPy/MATLAB code.
- `exam-practice` (X1–X8 cheat sheet): 45 problems in `<details class="sr-q">` — set A entrance exam (18), set B undergraduate (15),
  set C numerical/engineering (12) — and a random drill.
- Also added: determinants `#exam-shortcuts` (D22–D25: det adj A, adj(kA), adj adj A, constant-diagonal pattern, example D-9),
  Cramer `#parameter` (C10, example C-7), cross-link notes in linear-systems, hub path/notation/help entries, menu links.
- Labs: `assets/la-num.js` (`window.LANum`, testable in Node): `ln-rank` (exact REF/RREF, bases, [A|b]), `ln-krank` (rank and
  det(k)), `ln-planes` (three planes in 3-D, drag/slider rotation), `ln-pivot` (round-off at 2–10 digits), `ln-lu` (LU / PA = LU /
  Cholesky with substitution steps), `ln-iter` (Jacobi · GS · SOR, log-error plot with hover readout, ρ(T), 2×2 path, ω scan),
  `ln-cond` (nearly parallel lines + exact Hilbert κ), `ln-heat` (Laplace plate relaxation), `ln-drill` (10 problem types,
  score in localStorage `ln-drill-v1`). Buttons: `data-ln-set='{…}' data-ln-target="<id>"` (opens a closed `<details>` first).
  Plots use `MK.plot` sized to the box (`plotIn`) so labels stay readable on phones. Styles: "LINEAR ALGEBRA 7.10–7.12" in site.css.
- Figures: `python3 scripts/la_figs.py` (keys `la-*`, `-en` twins; class `lnf-fig` — note `.la-fig` is an older, different class).
- Checks: `python3 scripts/la_check.py` (every worked number, SymPy) and `node scripts/test-la-num.mjs` (lab functions).
- Articles (TH `/blog/<slug>/`, EN `/en/blog/<slug>/`): matrix-determinant-roadmap, matrix-rank, cramers-rule,
  determinant-properties, jacobi-vs-gauss-seidel. Markdown guide for AI tools: `src/md/linear-algebra.md` → `/learn/linear-algebra/guide.md`.
- Short URLs: `/rank` `/matrix-rank` `/rouche-capelli` `/numerical-methods` `/lu-decomposition` `/cholesky` `/thomas-algorithm`
  `/jacobi` `/gauss-seidel` `/sor` `/condition-number` `/matrix-exam` `/determinant-exam` `/determinant-properties`.

## Home "ใหม่" pill and update chips (changed 2026-10-25)
The hero pill at the top of the home page is no longer hand-written: `<!--hero-new-->` (build.mjs `heroNewHtml`) takes the newest
entry of `data/updates.json` that has a short `"hero"` text and a `"link"` (else the newest with a link), and `assets/home.js`
refreshes it live together with the box, so editing `data/updates.json` alone updates both. An entry may also carry
`"links": [{"href": "...", "text": "..."}]`, shown as chips under the text on the home page, `/updates/` and `/about/`.
`<!--updates-date-->` prints the newest date in the box heading.
```json
{ "date": "2026-10-25", "tag": "บทเรียน", "hero": "ข้อความสั้นสำหรับแถบใหม่", "text": "รายละเอียด", "link": "/learn/…", "linkText": "เปิดบทเรียน",
  "links": [{ "href": "/learn/…", "text": "หน้าย่อย" }] }
```

## Tarot tools moved to tarotmod.com (2026-11-04)
The Celtic Cross reader (`/tools/tarot/`) and the photo reader (`/tools/tarot-photo/`), Thai and English, were removed from this
site with their scripts, styles, tests, share images and changelog entries. Permanent 301s in `_redirects` send every old URL
(including `index.html`, `index.html.md` and the short links `/tarot`, `/celtic-cross` …) to the matching TarotMod page. Keep
those lines; don't add tarot content back here. The MCP `get_page` tool answers "moved" for them.

## Derivative table · differential equations (ch. 28) · Signals and Systems series (ch. 11) · ms-lab.js (added 2026-11-14)

- **Pages**: `learn/differential-calculus/{derivative-table,trig-derivatives,exam-practice}`, the new topic `learn/differential-equations/` (hub + 6 subpages), and `learn/signals/` turned into a series (hub = the old lab page, now `src/pages/learn/signals/index.html`, plus `lti-convolution`, `fourier-transform`, `sampling-aliasing`, `z-transform`, `exam-practice`). All are registered in `TOPICS` in `build.mjs`.
- **Tools**: `/tools/ode-solver/` and `/tools/convolution-calculator/` (TH + EN twins). They use the `ms-ode2` and `ms-dconv` widgets with `data-tool`, which adds presets and writes the inputs to the URL query so results can be shared. `scripts/test-tools.mjs` accepts either an `mt-tool` widget or a `cl-lab ms-*` widget.
- **`assets/ms-lab.js`**: one file, no dependencies besides `mathkit.js` + KaTeX. A widget is a `<div class="cl-lab ms-NAME" data-...>`: `ms-trigd`, `ms-sinlim`, `ms-field`, `ms-ode2`, `ms-conv`, `ms-dconv`, `ms-ft`, `ms-alias`, `ms-zpz`. Language follows `<html lang>`. Rule kept from the other calculators: a closed-form answer is shown only after it passes an independent numerical check (RK4 for ODEs, float re-check for exact fractions, numerical integration for Fourier pairs).
- **Trig chips** (`.tg` in `site.css`): small pills next to a step that name the identity used, link to its section in `/learn/trigonometry/`, and show the formula on hover. In page sources they are plain `<a class="tg" href="/learn/trigonometry/#..." title="formula">name</a>`; the widget steps create the same markup through `tg(key)` in `ms-lab.js`.
- **Checks**: every worked number and every exam answer was verified with sympy or numerics before being written (ODE exam 32 problems, signals exam 27, derivative exam, z-transform table by summing the series).
- **OG images**: `python3 scripts/og.py --prefix learn-signals` (or `learn-differential-equations`, `tools-ode`, `en-tools-conv`, …) then `node build.mjs`.

## `_redirects`: splat rules go last (fixed 2026-11-14)
Cloudflare Pages counts every rule that comes after the first rule with a splat (`*`) or placeholder (`:name`) as dynamic,
allows only 100 dynamic rules, and skips the rest of the file with only a line in the deploy log ("Maximum number of dynamic
rules supported is 100. Skipping remaining … lines"). The tarot splats added on 2026-11-04 sat near the top, so from then on
only the first 141 rules worked and ~530 short URLs (`/series`, `/laplace`, `/s/int1` …) returned 404. `node build.mjs` now
moves every splat/placeholder rule below the generated short-link block and throws if there are more than 100 of them.
Write new rules anywhere; after a deploy, the Cloudflare deployment's build log should say "Parsed N valid redirect rules"
with N equal to the number of rules in the file.

## Search engines: sitemap + IndexNow (added 2026-11-04)
- Google reads `sitemap.xml` (listed in robots.txt) and Search Console. **`lastmod` is automatic (since 2026-11-20): `src/lastmod.mjs`**
  fingerprints what a reader gets (title, description, text and images in `<main>`, without breadcrumbs, sub-page menu, TH/EN switch,
  share bar/prev-next/related links and `<time>` dates) and keeps the date of the last real change in `data/lastmod.json`
  (`"/route/": ["date", "fingerprint"]`). Changed fingerprint → today (Bangkok); unchanged → the stored date; new page → today.
  Layout, CSS, JS, menu and markup-only edits do not move it. The same date is used for the visible "อัปเดต/Updated", JSON-LD
  `dateModified`, the Markdown copy and `video-sitemap.xml`. A hand-written `"updated"` in a meta block only counts when it is newer.
  In JSON-LD, any date-only `dateModified`/`datePublished`/`dateCreated`/`uploadDate` is written as `YYYY-MM-DDT00:00:00+07:00`
  (since 2026-12-03): Google rejects a bare date as "Invalid DateTime value" (Search Console flagged ProfilePage on /about/).
  Commit `data/lastmod.json` with the pages (the GitHub build does). Never edit it by hand; to rebuild it from git history:
  `git fetch --unshallow; node scripts/lastmod-seed.mjs; node build.mjs`.
- IndexNow (Bing, Yandex, Naver, Seznam, Yep): the key file `b8dd506014d1a0e9decb6b4e56fe3748.txt` sits in the repo root (keep it).
  `.github/workflows/indexnow.yml` runs after every push to `main` that changes `sitemap.xml`: it waits until the live sitemap
  matches the commit, then `scripts/indexnow.mjs` sends the URLs that are new, have a new `lastmod`, or left the sitemap (moved
  or deleted pages, so the engines see the redirect). Run the workflow by hand ("Run workflow", tick "all") to resubmit every page.
  Check what would be sent: `node scripts/indexnow.mjs --from <rev> --to <rev> --dry-run`.

## Videos / วิดีโอ — watch pages for Google video indexing (added 2026-11-03)
One page per YouTube video at `/videos/<slug>/` (`src/pages/videos/<slug>.html`), hub `/videos/` (`src/pages/videos/index.html`),
menu item "ดูคลิป" (`data-nav="videos"`). First four: `cramers-rule`, `inverse-matrix`, `minor-cofactor`, `buck-converter-duty-cycle`.

**Why the pages look the way they do (Google's video rules — keep them):**
- Google shows a video result only for a *watch page*: a page whose main content is **one** video. A post with a video inside,
  or a list of videos, is not a watch page. So each video gets its own page, and the hub has cards only (no player).
- The video must be in the HTML as an `<iframe>` that loads **without a click**. The click-to-load facade used in lessons and
  posts (`data-yt-id`, `data-yt-list`) cannot be indexed as a video — never use it on a watch page.
- Layout follows YouTube's watch page (the owner asked for the page to match YouTube): player first, full column width
  (978 × 549 px on desktop, full width on phones), then the title exactly as on YouTube (h1), the channel row with a subscribe
  link, and the description box — all generated by `<!--video-player-->`. Under that, "สรุปสูตรอ่านประกอบคลิป" and
  "ตัวอย่างฝึกเพิ่ม" are companion notes; don't present your own examples as if they were in the clip.
- Hub cards and "วิดีโออื่นที่น่าดู" show YouTube's own thumbnail (`hqdefault`, cropped to 16:9 by `object-fit:cover`) and title.
  The share image (`og:image`, 480 × 360) of a watch page is the same YouTube thumbnail; no generated card is made for watch pages.
- Thumbnail: `https://i.ytimg.com/vi/<id>/hqdefault.jpg` (exists for every public video), the same URL in the VideoObject and the video sitemap.
- h1 = `video.name` = `<video:title>`; each page has its own title and description.
- Privacy: the iframe uses `youtube-nocookie.com` (no cookies until play); the JSON-LD/sitemap player URL is `https://www.youtube.com/embed/<id>`.
  `/privacy/` says the watch pages load the player with the page.

**Add a video (3 steps):** copy a file in `src/pages/videos/`, fill the meta block, then
`node build.mjs && node scripts/test-videos.mjs`, log it in `data/updates.json` (tag `วิดีโอ`), commit, push.

| `"video"` field | meaning |
|---|---|
| `id` | 11-character YouTube id (`youtu.be/<id>`); each id may appear on one watch page only |
| `name` | the title **exactly as on YouTube**; becomes the h1, VideoObject name and `<video:title>`. Meta `"h1"` and `"ogTitle"` = the same text |
| `description` | shown in the description box; VideoObject and video-sitemap description (≤ 2,048 chars). Base it on the YouTube description |
| `uploadDate` | date first published on YouTube, `YYYY-MM-DD` (written as `T00:00:00+07:00`) — required by Google |
| `duration` | optional ISO 8601 (`PT12M30S`); only fill it from the real video length |
| `tag`, `order`, `hashtags` | label on the card, position on the hub, optional hashtags in the description box (only ones the YouTube description has) |
| `about` | schema.org `about` (English topic names) |
| `pages` | routes of lessons/posts that get a "ดูคลิปอธิบายหัวข้อนี้" box linking here (internal links help Google find the page) |

The build adds: the player (`<!--video-player-->`), share + "วิดีโออื่นที่น่าดู" (`<!--pager-->`), VideoObject + WebPage(`mainEntity` = the video)
+ BreadcrumbList + FAQPage JSON-LD, `video-sitemap.xml` (listed in `robots.txt`), sitemap.xml, llms.txt "Videos", Markdown copy, search index,
the hub list (`<!--video-list-->`, `<!--video-count-->`) and CollectionPage + ItemList on the hub.
`node scripts/test-videos.mjs` checks one iframe per page, no facade/lazy, player before the text, required VideoObject fields,
time zone on uploadDate, sitemap thumbnail/title/player = JSON-LD, canonical, no noindex, hub and reverse links.

**Shorts page `/videos/shorts/`** (added 2026-12-02): `src/pages/videos/shorts/index.html` is a *list* page (in a subfolder, so the
watch-page loader skips it), a grid of 9:16 click-to-load `.screen.short` facades (swipe row on phones, grid from 720 px; styles at
the end of `assets/videos.css`). Add a Short by copying one `<article class="short-item">` (id, YouTube title in `data-yt-title`,
facade text, lesson link). Each facade shows the clip's own thumbnail (`img.short-thumb`, `i.ytimg.com/vi/<id>/hqdefault.jpg`, cropped to 9:16 by `object-fit:cover`; covered by the privacy page's i.ytimg.com note for /videos/). The `/videos/` hub links to it in its "คลิปสั้น" section.

**Search Console (owner, once):** Sitemaps → add `video-sitemap.xml`; URL Inspection → each `/videos/…/` URL → Request indexing;
then watch Indexing → Videos (takes days to weeks). "Video isn't on a watch page" on lesson/post URLs is expected and harmless.

## Editing by hand — owner notes (added 2026-11-03)
- Cloudflare Pages serves the repo as-is: after editing anything in `src/`, run `node build.mjs` and commit the generated files too.
  Since 2026-11-11 `.github/workflows/build.yml` does that on GitHub, so editing sources on github.com works too (about 3–5 minutes to go live).
- A typo in a page's `<!--meta {...} -->` block stops the build with the file name and the line/column inside the block
  (`parseMeta()` in build.mjs), e.g. `Meta block in src/pages/videos/x.html is not valid JSON (meta line 7, column 3: …)`.
- Images in a page: `images/<section>/<name>-<width>.webp` inside `<figure class="post-fig"><img src alt width height loading="lazy"><figcaption>`;
  `.post-fig img` scales to the column with `height:auto`. A replaced image gets a new file name (images are cached for a day).
- Local preview: `npx http-server -p 8000 -c-1`, then `http://localhost:8000/<route>`.
- The owner's step-by-step guide (Thai) is the Claude Doc "คู่มือแก้ไขเว็บ modsengineeringmath.com ด้วยตัวเอง".

## Laplace 8.6 — why Re{s} > 0 for c/s and 1/s (added 2026-11-25)
Sub-page `why-re-s-positive` appended to the `laplace-transform` series (8.6, formula prefix U, U1–U19), source
`src/pages/learn/laplace-transform/why-re-s-positive.html`. Appended rather than inserted so no chapter number moved; the hub says to read it right after 8.1.
Sections: the question · improper integral · real s (s > 0) · Euler split |e^(−st)| = e^(−σt) · complex s step by step · real/imaginary integrals by parts ·
the boundary Re s = 0 (s = 0 grows, s = jω circles) · lab · absolute convergence / exponential order · 1/s as an analytic function (Cauchy–Riemann, continuation,
w = 1/s mapping) · bilateral (u(t) vs −u(−t), constant for all t has no transform) · Bromwich line · Fourier of u(t) · control systems (step input, final value theorem) · mistakes · 10 exercises.
- `assets/lap-roc.js` (`window.LapROC`; `module.exports` in Node): engine `partial`, `limit`, `simpson`, `state`; widgets `<div class="roc-real" data-s data-c data-t>` (real s,
  area under c·e^(−st)) and `<div class="roc-euler" data-sig data-om data-c data-a data-tmax>` (s-plane picker, Euler spiral, time plot that switches to a narrow layout
  under 520 px, path of I(T) towards c/(s − a)). `<button data-roc-set='{"sig":0,"om":3}' data-roc-target="id">` reloads a lab. Styles: "WHY Re{s} > 0" block in site.css.
  The page also reuses `lap-map` (fn inv), `lap-surf` (1/s) and `lap-pz` (pole at 0, bilateral).
- Figures: `python3 scripts/roc_figs.py` fills empty `<!--FIG:roc-…-->` blocks (`--all` redraws); multi-panel figures are separate SVGs in `.roc-figrow` so they wrap on phones.
- Check: `node scripts/test-lap-roc.mjs` (closed forms vs Simpson, every printed number, page has no KaTeX errors or empty figures).
- Linked from the Laplace hub (ex. L-1), 8.1 `#s-plane`, 8.2 `#roc`, control-systems `modeling` and `steady-state-error #fvt`, the blog post what-is-laplace-transform
  and the watch page `laplace-transform-constant-function` (`pages`). Short URLs `/why-re-s`, `/re-s-positive`, `/laplace-of-constant`, `/laplace-unit-step`, `/laplace-1-over-s`, `/euler-laplace`.
- **English edition (2026-11-25):** `src/pages/en/learn/laplace-transform/why-re-s-positive.html` → `/en/learn/laplace-transform/why-re-s-positive/`, a stand-alone page
  paired with the Thai lesson by `"alt"` in both meta blocks (the Laplace series has no English topic). Its JSON-LD (Article + LearningResource, BreadcrumbList, FAQPage)
  is written in the meta block: keep the FAQPage in step with `"faq"`. Figures use the `-en` keys of `roc_figs.py` (the `EN` table; the script stops if Thai is left).
  The Thai-only reused labs (lap-map, lap-surf, lap-pz) are left out. Card on `/learn/en/`.
- **Short articles:** `why-laplace-transform-needs-re-s-greater-than-zero` (TH `/blog/…`, EN `/en/blog/…`), category laplace-transform. Short URLs `/why-1-over-s`,
  `/en/why-1-over-s`, `/en/why-re-s`, `/en/laplace-unit-step`, `/en/laplace-of-constant`.
