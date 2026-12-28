// / — sends a visitor from abroad on to the English home page (/en/). Everybody else gets the Thai home page, a static file.
//
// A visitor is sent on only when all of this is true, so that nobody who reads Thai and no search engine is moved:
//   1. the request comes from a known country other than Thailand (Cloudflare adds the country; no IP address is read or kept)
//   2. the browser names its languages and Thai is not one of them (search engines and link previews name none)
//   3. a person opens the page in a browser (Sec-Fetch-* headers), not a robot, a feed reader, a frame or a script
//   4. the visitor does not come from a page of this site: the TH switch and every link to the Thai home page keep working
// 302 (not 301) and no-store, so that no browser or cache remembers it. No cookie, nothing stored.
// README "Visitors from abroad" · test: node scripts/test-geo.mjs

export function sendToEnglish(request, country) {
  const h = (name) => request.headers.get(name) || "";
  if (request.method !== "GET") return false;
  if (!/^[A-Z]{2}$/.test(country || "") || country === "TH" || country === "XX") return false; // XX = unknown, T1 = Tor
  const langs = h("Accept-Language").toLowerCase().split(",").map((x) => x.split(";")[0].trim()).filter((x) => /^[a-z]{2,3}(?:-|$)/.test(x));
  if (!langs.length || langs.some((x) => /^th(?:-|$)/.test(x))) return false;
  if (h("Sec-Fetch-Mode") !== "navigate" || h("Sec-Fetch-Dest") !== "document") return false;
  if (/^same-(?:origin|site)$/.test(h("Sec-Fetch-Site"))) return false;
  const from = h("Referer"); // kept by the browser when the page is reloaded
  if (from && URL.canParse(from) && new URL(from).host === new URL(request.url).host) return false;
  return true;
}

export async function onRequest(context) {
  const { request } = context;
  try {
    if (sendToEnglish(request, request.headers.get("CF-IPCountry") || request.cf?.country))
      return new Response(null, { status: 302, headers: { Location: "/en/" + new URL(request.url).search, "Cache-Control": "private, no-store" } });
  } catch { /* anything unexpected: the normal page */ }
  return context.next();
}
