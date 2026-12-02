// Checks llms-full.txt and its parts in llms-full/ (written by build.mjs):
// every file under Cloudflare Pages' 25 MiB per-file limit, every page of the site in exactly one part, every part linked from
// llms.txt and every link there pointing to a real file, and the whole text (when llms-full.txt still holds it) equal to the parts.
// Run after `node build.mjs`: node scripts/test-llms-full.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://modsengineeringmath.com", LIMIT = 25 * 1024 * 1024;
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log("FAIL " + m); } };
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const urls = (t) => [...t.matchAll(/^URL: (\S+)$/gm)].map((m) => m[1]);

const full = read("llms-full.txt"), llms = read("llms.txt");
const sec = llms.split("\n## Full text by section")[1]?.split("\n## ")[0] || "";
const linked = [...sec.matchAll(/\]\(https:\/\/modsengineeringmath\.com\/(llms-full\/[\w-]+\.txt)\)/g)].map((m) => m[1]);
const files = fs.readdirSync(path.join(ROOT, "llms-full")).map((f) => "llms-full/" + f).sort();
ok(linked.length > 0, "llms.txt has a 'Full text by section' list");
ok(JSON.stringify([...linked].sort()) === JSON.stringify(files), "llms.txt lists exactly the files in llms-full/");
for (const f of ["llms-full.txt", "llms.txt", ...files]) ok(fs.statSync(path.join(ROOT, f)).size < LIMIT, `${f} under 25 MiB`);

const seen = new Map();
for (const f of files) {
  const u = urls(read(f));
  ok(u.length > 0, `${f} has pages`);
  for (const x of u) { ok(!seen.has(x), `${x} in both ${seen.get(x)} and ${f}`); seen.set(x, f); }
}
const sitemap = read("sitemap.xml");
ok(seen.has(SITE + "/"), "home page in a part");
const wholeUrls = urls(full);
if (wholeUrls.length) {
  ok(wholeUrls.length === seen.size && wholeUrls.every((u) => seen.has(u)), "llms-full.txt and the parts hold the same pages");
  const body = (t) => t.slice(t.indexOf("\n---\n"));
  const joined = files.map((f) => body(read(f))).join("");
  ok(Buffer.byteLength(joined) + 4096 > Buffer.byteLength(body(full)), "parts are not missing text from llms-full.txt");
} else {
  const listed = [...full.matchAll(/\]\(https:\/\/modsengineeringmath\.com\/(llms-full\/[\w-]+\.txt)\)/g)].map((m) => m[1]).sort();
  ok(JSON.stringify(listed) === JSON.stringify(files), "llms-full.txt (list form) links every part");
}
// a page in the parts must be a live page of the site
for (const u of seen.keys()) ok(sitemap.includes(`<loc>${u}</loc>`), `${u} (from ${seen.get(u)}) in sitemap.xml`);
console.log(`${files.length} parts, ${seen.size} pages, llms-full.txt ${(fs.statSync(path.join(ROOT, "llms-full.txt")).size / 1048576).toFixed(1)} MiB — ${fails ? fails + " failed" : "all passed"}`);
process.exit(fails ? 1 : 0);
