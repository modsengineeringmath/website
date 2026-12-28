// Who is sent from the Thai home page to /en/ (functions/index.js):  node scripts/test-geo.mjs
import fs from "node:fs";
import path from "node:path";
import { onRequest } from "../functions/index.js";

const ROOT = path.resolve(import.meta.dirname, ".."), HOME = "https://modsengineeringmath.com/";
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.error("✗ " + msg); } };

// a person typing the address, opening a bookmark, or coming from a search result
const typed = { "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document", "Sec-Fetch-Site": "none", "Accept-Language": "en-US,en;q=0.9" };
const google = { ...typed, "Sec-Fetch-Site": "cross-site", Referer: "https://www.google.com/" };
const without = (h, ...names) => Object.fromEntries(Object.entries(h).filter(([k]) => !names.includes(k)));

async function visit(country, headers, url = HOME, method = "GET") {
  const request = new Request(url, { method, headers: country ? { ...headers, "CF-IPCountry": country } : headers });
  return onRequest({ request, next: async () => new Response("Thai home page", { status: 200 }) });
}
const CASES = [
  // who, country, headers, goes to /en/?
  ["typed address in the USA", "US", typed, true],
  ["from Google in India", "IN", google, true],
  ["Japanese browser in Japan", "JP", { ...typed, "Accept-Language": "ja,en-US;q=0.9,en;q=0.8" }, true],
  ["Chinese browser in China", "CN", { ...google, "Accept-Language": "zh-CN,zh;q=0.9" }, true],
  ["link in a Facebook post, Vietnam", "VN", { ...google, Referer: "https://l.facebook.com/", "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.5" }, true],
  ["in Thailand, Thai browser", "TH", { ...typed, "Accept-Language": "th-TH,th;q=0.9,en;q=0.8" }, false],
  ["in Thailand, English browser", "TH", typed, false],
  ["Thai living in the USA, Thai browser", "US", { ...typed, "Accept-Language": "th-TH,th;q=0.9,en;q=0.8" }, false],
  ["Thai as the second language, Germany", "DE", { ...typed, "Accept-Language": "de-DE,de;q=0.9,th;q=0.7" }, false],
  ["pressed TH on the English site", "US", { ...typed, "Sec-Fetch-Site": "same-origin", Referer: HOME + "en/" }, false],
  ["reload after pressing TH", "US", { ...typed, Referer: HOME + "en/" }, false],
  ["unknown country", "XX", typed, false],
  ["Tor", "T1", typed, false],
  ["no country at all", "", typed, false],
  ["Googlebot (names no language)", "US", { "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }, false],
  ["browser headers but no language", "US", without(typed, "Accept-Language"), false],
  ["Accept-Language: *", "US", { ...typed, "Accept-Language": "*" }, false],
  ["link preview (Facebook, LINE)", "US", { "User-Agent": "facebookexternalhit/1.1", "Accept-Language": "en-US" }, false],
  ["old browser without Sec-Fetch headers", "US", { "Accept-Language": "en-US" }, false],
  ["page shown in a frame", "US", { ...typed, "Sec-Fetch-Dest": "iframe" }, false],
  ["script reading the page", "US", { ...typed, "Sec-Fetch-Mode": "cors", "Sec-Fetch-Dest": "empty" }, false],
];
for (const [who, country, headers, away] of CASES) {
  const r = await visit(country, headers);
  if (away) ok(r.status === 302 && r.headers.get("location") === "/en/" && /no-store/.test(r.headers.get("cache-control")), `${who}: expected 302 → /en/, got ${r.status} ${r.headers.get("location")}`);
  else ok(r.status === 200 && (await r.text()) === "Thai home page", `${who}: expected the Thai home page, got ${r.status} ${r.headers.get("location")}`);
}
const q = await visit("US", google, HOME + "?search=fourier%20series&utm_source=x");
ok(q.headers.get("location") === "/en/?search=fourier%20series&utm_source=x", `query string lost: ${q.headers.get("location")}`);
ok((await visit("US", typed, HOME, "HEAD")).status === 200, "only GET is sent on");

// the function runs for the home page only, and the page it leads to exists
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, "_routes.json"), "utf8"));
ok(JSON.stringify(routes.include) === JSON.stringify(["/", "/mcp", "/mcp/*"]), `_routes.json: ${JSON.stringify(routes.include)}`);
ok(fs.existsSync(path.join(ROOT, "en/index.html")), "en/index.html is missing");
// search engines are told that / is the page for everybody else (x-default) and /en/ the English one
const home = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
ok(home.includes(`hreflang="x-default" href="${HOME}"`) && home.includes(`hreflang="en" href="${HOME}en/"`), "index.html: hreflang x-default / en");

if (bad) { console.error(`${bad} of ${n} checks failed`); process.exit(1); }
console.log(`all ${n} checks passed`);
