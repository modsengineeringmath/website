// Build script for modsengineeringmath.com
// Usage: npm install && node build.mjs
// Reads src/layout.html + src/pages/**.html, writes finished pages into the repo root
// (index.html, about/index.html, learn/index.html, learn/<topic>/index.html),
// plus sitemap.xml and llms.txt. Math written as \( ... \) or \[ ... \] is pre-rendered with KaTeX.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import katex from "katex";
import { MC_PLC_TOPICS } from "./src/topics-mc-plc.mjs";
import { PRECALC_TOPICS } from "./src/topics-precalc.mjs";
import { BUCK_LOOP_PART, BUCK_LOOP_SUB, PE_EN } from "./src/topics-buck-loop.mjs";

import { openLedger } from "./src/lastmod.mjs";
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SITE = "https://modsengineeringmath.com";
const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
// KaTeX stylesheet + woff2 fonts are self-hosted under /assets/katex/ (copied from node_modules)
const KATEX_SRC = path.join(ROOT, "node_modules/katex/dist");
const KATEX_DST = path.join(ROOT, "assets/katex");
fs.mkdirSync(path.join(KATEX_DST, "fonts"), { recursive: true });
fs.copyFileSync(path.join(KATEX_SRC, "katex.min.css"), path.join(KATEX_DST, "katex.min.css"));
for (const f of fs.readdirSync(path.join(KATEX_SRC, "fonts")).filter((f) => f.endsWith(".woff2")))
  fs.copyFileSync(path.join(KATEX_SRC, "fonts", f), path.join(KATEX_DST, "fonts", f));
const KATEX_CSS = `/assets/katex/katex.min.css?v=${katex.version}`;
// Browser-side libraries for the lesson editor, self-hosted under /assets/vendor/
const VENDOR_DST = path.join(ROOT, "assets/vendor");
fs.mkdirSync(VENDOR_DST, { recursive: true });
for (const [src, name] of [
  ["katex/dist/katex.min.js", "katex.min.js"],
  ["katex/dist/contrib/auto-render.min.js", "katex-auto-render.min.js"],
  ["marked/marked.min.js", "marked.min.js"],
  ["dompurify/dist/purify.min.js", "purify.min.js"],
  ["nerdamer-prime/all.min.js", "nerdamer.min.js"], // /tools/integral-calculator/ fallback (loaded on demand)
  ["mathjax/es5/tex-svg.js", "mathjax-tex-svg.js"], // /tools/latex-equation-editor/ SVG/PNG export (loaded on demand)
]) fs.copyFileSync(path.join(ROOT, "node_modules", src), path.join(VENDOR_DST, name));
const PERSON_ID = `${SITE}/#mod`;
import crypto from "node:crypto";
const ASSET_V = crypto.createHash("sha1").update(
  fs.readdirSync(path.join(ROOT, "assets")).filter((f) => fs.statSync(path.join(ROOT, "assets", f)).isFile()).sort().map((f) => fs.readFileSync(path.join(ROOT, "assets", f))).join("")
).digest("hex").slice(0, 8);

// ---------------------------------------------------------------------------
// Topics in the knowledge library, in reading order.
// To add a topic: add an entry here and a page at src/pages/learn/<slug>.html
// ---------------------------------------------------------------------------
export const TOPICS = [
  {
    // Topics 1–5: the calculus track (split out of the old combined "คณิตศาสตร์" menu on 2026-10-14)
    slug: "functions",
    title: "ฟังก์ชัน: โดเมน เรนจ์ กราฟ และการแปลง",
    en: "Functions",
    sym: "f(x)",
    summary: "ฟังก์ชันคืออะไร โดเมน เรนจ์ กราฟของฟังก์ชันพื้นฐาน การเลื่อน ยืด สะท้อน ฟังก์ชันประกอบ ฟังก์ชันผกผัน ฟังก์ชันเป็นช่วง และสัญญาณขั้นบันได แรมป์ เอกซ์โพเนนเชียล ไซน์ในงานวิศวกรรม พร้อมแล็บกราฟโต้ตอบ",
  },
  {
    slug: "trigonometry",
    title: "สูตรตรีโกณมิติและตารางค่า",
    en: "Trigonometric Identities & Table",
    sym: "θ",
    summary: "วงกลมหนึ่งหน่วยแบบโต้ตอบ สูตรครบทุกหมวดพร้อมชื่ออังกฤษ และตาราง sin cos tan ทุก 0.05° ตั้งแต่ 0° ถึง 90° ทั้งองศาและเรเดียน",
  },
  {
    // A series since 2026-10-17: hub = limits & continuity; 3.1 sequences & series, 3.2 mathematical induction (assets/seq-lab.js)
    slug: "limits",
    hubFx: true, hubShort: "ลิมิต · ความต่อเนื่อง", hubPrefix: "L",
    title: "ลิมิตและความต่อเนื่อง",
    en: "Limits & Continuity",
    sym: "lim",
    summary: "ลิมิตจากกราฟและตาราง นิยาม ε–δ แบบโต้ตอบ ลิมิตทางเดียว สมบัติของลิมิต รูปแบบ 0/0 ลิมิตที่อนันต์ ลิมิตตรีโกณ e ทฤษฎีบทแซนด์วิช ความต่อเนื่อง IVT และกฎของโลปิตาล · หน้าย่อย: ลำดับและอนุกรม อุปนัยเชิงคณิตศาสตร์",
    fxHint: "พิมพ์ เช่น epsilon, sequence, geometric, ratio test, taylor, induction, sigma, telescoping, lhopital",
    sub: [
      { slug: "sequences-series", short: "ลำดับและอนุกรม", title: "ลำดับและอนุกรม (Sequences and Series): สูตร ตัวอย่าง การลู่เข้า และอนุกรมเทย์เลอร์", en: "Sequences and Series", sym: "Σ", prefix: "S",
        summary: "ลำดับเลขคณิต เรขาคณิต เวียนเกิด ลิมิตของลำดับ ε–N ซิกมาและสูตรผลบวก อนุกรมเรขาคณิตอนันต์ การทดสอบการลู่เข้าครบทุกแบบ อนุกรมกำลัง เทย์เลอร์-แมคลอริน พร้อมแล็บและงานวิศวกรรม" },
      { slug: "mathematical-induction", short: "อุปนัยเชิงคณิตศาสตร์", title: "อุปนัยเชิงคณิตศาสตร์ (Mathematical Induction): หลักการ วิธีพิสูจน์ และตัวอย่าง", en: "Mathematical Induction", sym: "P(k)⇒", prefix: "I",
        summary: "หลักโดมิโน กรณีฐาน ขั้นอุปนัย แม่แบบเขียนพิสูจน์ สูตรผลบวก การหารลงตัว อสมการ อุปนัยแบบเข้ม อุปนัยในแคลคูลัสและลาปลาซ บทพิสูจน์ผิดที่พบบ่อย พร้อมตัวตรวจแบบโต้ตอบ" },
    ],
  },
  {
    // A series: hub = the derivative lesson, plus the engineering-applications page
    slug: "differential-calculus",
    hubFx: true, hubShort: "สูตรอนุพันธ์", hubPrefix: "D",
    title: "อนุพันธ์ (Differential Calculus)",
    en: "Differential Calculus",
    sym: "dy/dx",
    summary: "นิยามอนุพันธ์จากเส้นตัด–เส้นสัมผัส สูตรอนุพันธ์ครบ กฎลูกโซ่ อนุพันธ์โดยปริยาย อันดับสูง ค่าสุดขีด อัตราสัมพัทธ์ การประมาณเชิงเส้น นิวตัน-ราฟสัน และการประยุกต์ในงานไฟฟ้า เครื่องกล โยธา",
    sub: [
      { slug: "engineering-applications", short: "การประยุกต์ ไฟฟ้า · เครื่องกล · โยธา", title: "การประยุกต์อนุพันธ์ทางวิศวกรรมไฟฟ้า เครื่องกล และโยธา", en: "Applications of Derivatives in Electrical, Mechanical & Civil Engineering", sym: "d/dt", prefix: "A",
        summary: "i = C dv/dt, v = L di/dt ถ่ายโอนกำลังสูงสุด ความไว ความเร็ว-ความเร่ง กลไกข้อเหวี่ยง ออกแบบภาชนะต้นทุนต่ำสุด ความชันและความโค้งของคาน แรงเฉือน dM/dx และการหาค่าเหมาะสมที่สุด" },
      // 4.2–4.4 (added 2026-11-14): derivative table (S1–S40, sympy-checked), trig derivatives in depth (ms-lab.js), exam practice
      { slug: "derivative-table", short: "สูตรดิฟทั้งหมด", title: "สูตรดิฟทั้งหมด (Table of Derivatives): ดิฟอะไรได้อะไร พร้อมที่มา", en: "Table of Derivatives", sym: "f′", tag: "40 สูตร · ตรีโกณครบ",
        summary: "ตารางสูตรดิฟ 40 แถว ดิฟ sin cos tan sec ln eˣ √x arcsin ได้อะไร พร้อมกฎผลคูณ ผลหาร ลูกโซ่ และป้ายบอกเอกลักษณ์ตรีโกณที่ใช้ในแต่ละแถว" },
      { slug: "trig-derivatives", short: "อนุพันธ์ตรีโกณ", title: "อนุพันธ์ของฟังก์ชันตรีโกณมิติ: ทำไมดิฟ sin ได้ cos ถึง arcsin", en: "Derivatives of Trigonometric Functions", sym: "sin′", tag: "พิสูจน์ครบ + แล็บ 2 ชุด",
        summary: "จุดบนวงกลมหนึ่งหน่วย ลิมิต sin h/h ด้วยการบีบพื้นที่ ทำไมต้องเรเดียน พิสูจน์อนุพันธ์ทั้งหกฟังก์ชันและตรีโกณผกผัน วงจรสี่จังหวะของการดิฟ ตัวอย่าง 10 ข้อ และกระแสตัวเก็บประจุนำหน้า 90°" },
      { slug: "exam-practice", short: "โจทย์ดิฟพร้อมเฉลย", title: "โจทย์ดิฟพร้อมเฉลย 36 ข้อ: ผลคูณ ผลหาร ลูกโซ่ ตรีโกณ โดยปริยาย", en: "Derivative Exam Practice", sym: "✓", tag: "36 ข้อ 3 ระดับ",
        summary: "ชุด A พื้นฐาน ม.6 ชุด B ผลคูณ ผลหาร ลูกโซ่ และตรีโกณ ชุด C ดิฟโดยปริยาย ลอการิทึม ผกผัน อันดับสูง อัตราสัมพัทธ์ และงานไฟฟ้า ทุกข้อมีเฉลยและป้ายบอกสูตร" },
    ],
  },
  {
    // A series: hub = the integral formulas page; calculus-basics moved in here as 5.1 (old URL /learn/calculus-basics/ redirects)
    slug: "integral-calculus",
    hubFx: true, hubShort: "สูตรในหน้าหลัก", hubPrefix: "", hubLabel: "หน้าหลัก",
    title: "อินทิกรัล: สูตรและวิธีทำ",
    en: "Integral Calculus",
    sym: "∫",
    summary: "สูตรอินทิเกรตพร้อมชื่อสากล คุณสมบัติ สูตรสำเร็จ และวิธีทำทีละขั้น: เปลี่ยนตัวแปร u หารยาว เศษส่วนย่อย ทีละส่วน อินทิกรัลจำกัดเขต พร้อมแคลคูลัสเบื้องต้นและการประยุกต์ในงานไฟฟ้า เครื่องกล โยธา",
    parts: [
      { id: "base", n: 1, title: "ปูพื้นและสูตร", en: "Foundations & Formulas", blurb: "ทบทวนลิมิตและอนุพันธ์ แล้วรวบรวมสูตรอินทิเกรตที่ใช้บ่อยไว้ในตารางเดียว" },
      { id: "tech", n: 2, title: "เทคนิคการอินทิเกรต", en: "Techniques of Integration", blurb: "ทีละส่วนและเศษส่วนย่อยครบสามขั้น ต่อจากการเปลี่ยนตัวแปร u ในหน้าหลัก" },
      { id: "adv", n: 3, title: "อินทิกรัลขั้นสูง", en: "Advanced Integration", blurb: "รูปแบบยังไม่กำหนด ปริพันธ์ไม่ตรงแบบ ปริพันธ์ที่หาค่าไม่ได้ และการหาปริพันธ์เชิงตัวเลข" },
      { id: "use", n: 4, title: "ประยุกต์และฝึกทำ", en: "Applications & Practice", blurb: "อินทิกรัลในงานไฟฟ้า เครื่องกล โยธา และโจทย์พร้อมเฉลย" },
    ],
    sub: [
      // 2026-12-02: textbook order in 4 parts; 5.7–5.10 advanced pages inserted before applications (5.11) and practice (5.12)
      { slug: "calculus-basics", part: "base", short: "แคลคูลัสเบื้องต้น", title: "แคลคูลัสเบื้องต้นสำหรับวิศวกรรมไฟฟ้า", en: "Basic Calculus", sym: "f′", tag: "ทบทวนก่อนอินทิกรัล",
        summary: "ลิมิต อนุพันธ์ และปริพันธ์ในหน้าเดียว พร้อมตัวอย่างกระแสในตัวเก็บประจุ พลังงานที่สะสม และค่า RMS ของไฟบ้าน 220 V" },
      { slug: "integral-table", part: "base", short: "ตารางสูตรอินทิเกรต", title: "ตารางสูตรอินทิเกรต (Table of Integrals): 64 สูตรที่ใช้บ่อย พร้อมชื่อสากล", en: "Table of Integrals", sym: "∫=", tag: "64 สูตร · พิมพ์ได้",
        summary: "สูตรอินทิเกรตที่ใช้บ่อยในหน้าเดียว: ยกกำลัง เลขชี้กำลัง ลอการิทึม ตรีโกณ sec csc รูปอาร์กแทนเจนต์ อาร์กไซน์ รากที่สอง ผลคูณแบบทีละส่วน ไฮเพอร์โบลิก สูตรลดกำลัง และอินทิกรัลจำกัดเขตที่ใช้ในงานวิศวกรรม" },
      { slug: "integration-by-parts", part: "tech", short: "อินทิเกรตทีละส่วน", title: "อินทิเกรตทีละส่วน (Integration by Parts): ที่มาของสูตร การเลือก u กับ dv และวิธีตาราง DI", en: "Integration by Parts & the Tabular (DI) Method", sym: "∫u dv", prefix: "B",
        summary: "ทำไมอินทิกรัลไม่มีกฎผลคูณ พิสูจน์สูตรจากกฎผลคูณของอนุพันธ์ หลักเลือก u กับ dv (LIATE) เลือกผิดแล้วเกิดอะไรพร้อมชื่อเรียกสากล วิธีตาราง DI หยุดได้ 3 แบบ โจทย์ประยุกต์ โจทย์ซับซ้อน โจทย์ย้อนกลับ และโจทย์หาจุดผิด" },
      { slug: "factoring-denominators", part: "tech", short: "แยกตัวประกอบตัวส่วน", title: "แยกตัวประกอบตัวส่วน: ขั้นแรกของเศษส่วนย่อย", en: "Factoring Denominators for Partial Fractions", sym: "(x−a)", prefix: "K",
        summary: "แยกตัวส่วนให้เหลือตัวประกอบเชิงเส้นกับกำลังสองที่แยกไม่ได้: ดึงตัวร่วม ดิสคริมิแนนต์ วิธี AC รูปพิเศษ a³ ± b³ และ x⁴ + 4 จัดกลุ่ม รากตรรกยะ หารสังเคราะห์ ตรวจรากซ้ำ และตารางแปลงเป็นรูปเศษส่วนย่อย" },
      { slug: "partial-fractions", part: "tech", short: "แยกเศษส่วนย่อย", title: "แยกเศษส่วนย่อย (Partial Fractions): รูปแบบพจน์และวิธีหาค่าคงที่ทุกวิธี", en: "Partial Fraction Decomposition", sym: "A/(x−a)", prefix: "M",
        summary: "ตั้งรูปตามตัวประกอบเชิงเส้น ซ้ำ กำลังสอง กำลังสองซ้ำ ล้างตัวส่วนแล้วกระจายทีละพจน์ หาค่าคงที่ด้วยเทียบสัมประสิทธิ์ แทนค่า x ปิดตัวประกอบ (แทนค่าเข้าใกล้โพล) เรซิดิว N(a)/D′(a) อนุพันธ์ รากเชิงซ้อน และ x → ∞ พร้อมโจทย์ย้อนกลับและโจทย์หาจุดผิด" },
      { slug: "partial-fraction-integration", part: "tech", short: "อินทิเกรตด้วยเศษส่วนย่อย", title: "อินทิเกรตด้วยเศษส่วนย่อย: ทุกรูปแบบพจน์ พร้อมโจทย์จากง่ายไปซับซ้อน", en: "Integration by Partial Fractions", sym: "∫N/D", prefix: "N",
        summary: "สูตรอินทิเกรตพจน์ทั้ง 4 แบบ แยกตัวเศษแล้วทำกำลังสองสมบูรณ์ได้ ln กับ arctan ตัวอย่าง 15 ข้อจนถึง x⁴ + 4 เปลี่ยนตัวแปรให้เป็นเศษส่วนพหุนาม งานลอจิสติก แรงต้านอากาศ วงจร RL โจทย์ย้อนกลับ และโจทย์หาจุดผิด" },
      { slug: "indeterminate-forms", part: "adv", short: "รูปแบบยังไม่กำหนด · โลปิตาล", title: "รูปแบบยังไม่กำหนดและกฎของโลปิตาล: 0/0 ∞/∞ 0·∞ ∞−∞ 1^∞ 0⁰ ∞⁰", en: "Indeterminate Forms & L'Hôpital's Rule", sym: "0/0", prefix: "J",
        summary: "ทำไม 0/0 ไม่ใช่ 1 รูปแบบยังไม่กำหนดครบ 7 แบบ กฎของโลปิตาลพร้อมเงื่อนไขและภาพเส้นสัมผัส ลำดับการโตของ ln xᵖ eˣ วิธีแปลงทุกแบบ กับดัก 4 แบบ ทางลัดด้วยอนุกรมเทย์เลอร์ และลิมิตในวงจร RLC ที่ใช้ปิดท้ายปริพันธ์ไม่ตรงแบบ" },
      { slug: "improper-integrals", part: "adv", short: "ปริพันธ์ไม่ตรงแบบ", title: "ปริพันธ์ไม่ตรงแบบ (Improper Integrals): ขอบเขตอนันต์ ฟังก์ชันไม่มีขอบเขต และการทดสอบการลู่เข้า", en: "Improper Integrals", sym: "∫₀^∞", prefix: "I",
        summary: "ชนิดที่ 1 ขอบเขตอนันต์ ชนิดที่ 2 กราฟพุ่งไม่สิ้นสุด แบบผสม ปริพันธ์ p การทดสอบโดยการเปรียบเทียบและเปรียบเทียบลิมิต ลู่เข้าสัมบูรณ์ ค่าหลักโคชี ฟังก์ชันแกมมา การแปลงลาปลาซ พลังงานตัวเก็บประจุ ความเร็วหลุดพ้น MTTF และแตรของกาเบรียล" },
      { slug: "nonelementary-integrals", part: "adv", short: "ปริพันธ์ที่หาค่าไม่ได้", title: "ปริพันธ์ที่หาค่าไม่ได้ในรูปฟังก์ชันมูลฐาน: ทำไม ∫e^(−x²)dx ไม่มีสูตร และหาค่าอย่างไร", en: "Nonelementary Integrals & Special Functions", sym: "erf", prefix: "X",
        summary: "ฟังก์ชันมูลฐานคืออะไร ทฤษฎีบทของลียูวิลล์แบบเข้าใจง่าย รายชื่อที่ต้องจำ ตัวหลอกที่ทำได้ ฟังก์ชันพิเศษ erf Si Fresnel Ei อนุกรมกำลัง อินทิกรัลเกาส์เซียน √π อินทิกรัลดีริชเลต์ π/2 การแจกแจงปกติ ปรากฏการณ์กิบส์ การแพร่สารเจือ ลูกตุ้ม และทางโค้งถนน" },
      { slug: "numerical-integration", part: "adv", short: "ปริพันธ์เชิงตัวเลข", title: "การหาปริพันธ์เชิงตัวเลข: คางหมู ซิมป์สัน รอมเบิร์ก เกาส์ พร้อมขอบเขตค่าคลาดเคลื่อน", en: "Numerical Integration", sym: "Σh", prefix: "W",
        summary: "ผลบวกรีมันน์ จุดกึ่งกลาง คางหมู ซิมป์สัน 1/3 และ 3/8 ที่มาของสูตร ขอบเขตค่าคลาดเคลื่อนและการหา n อันดับการลู่เข้า รอมเบิร์ก เกาส์ แบบปรับช่วง ข้อมูลจากการวัด ระยะไม่เท่ากัน RMS ดิจิทัล และปริพันธ์ไม่ตรงแบบเชิงตัวเลข พร้อมแล็บเทียบทุกวิธี" },
      { slug: "engineering-applications", part: "use", short: "การประยุกต์ ไฟฟ้า · เครื่องกล · โยธา", title: "การประยุกต์อินทิกรัลทางวิศวกรรมไฟฟ้า เครื่องกล และโยธา", en: "Applications of Integrals in Electrical, Mechanical & Civil Engineering", sym: "∫dx", prefix: "A",
        summary: "ประจุ พลังงาน ค่าเฉลี่ยและ RMS งานของแรง จุดศูนย์ถ่วง โมเมนต์ความเฉื่อย แรงดันน้ำบนเขื่อน ปริมาตรดินขุด-ถม และแล็บคาน น้ำหนัก → แรงเฉือน → โมเมนต์ → ความชัน → การโก่ง" },
      { slug: "exam-practice", part: "use", short: "โจทย์อินทิเกรตพร้อมเฉลย", title: "โจทย์อินทิเกรตพร้อมเฉลย 32 ข้อ: พื้นฐาน เทคนิค และอินทิกรัลจำกัดเขต", en: "Integration Exam Practice", sym: "✓", tag: "32 ข้อ 3 ระดับ",
        summary: "โจทย์แบ่งสามชุด: สูตรพื้นฐาน เทคนิค (เปลี่ยนตัวแปร ทีละส่วน หารยาว เศษส่วนย่อย แทนค่าตรีโกณ) และอินทิกรัลจำกัดเขตกับงานวิศวกรรม (พื้นที่ ค่าเฉลี่ย RMS ประจุ งาน) ทุกข้อซ่อนเฉลยทีละขั้นไว้ให้ลองทำก่อน" },
    ],
  },
  {
    // Topic 4: vectors — redone 2026-10-14 as a 5-part series (basics, products, mechanics, electrical, labs) with the
    // 3D viewer / Vector Studio (assets/vec3d.js), mechanics lab (vec-mech.js), field lab (vec-field.js) and AC phasor lab (ac-phasor.js).
    slug: "vector-algebra",
    title: "เวกเตอร์: จากแรงลัพธ์ถึงเฟสเซอร์",
    en: "Vectors: Forces, Fields & Phasors",
    sym: "→",
    summary: "เวกเตอร์ 2D/3D ทิศทางโคไซน์ แรงลัพธ์ด้วยกฎไซน์-โคไซน์ ระบบแรงและโมเมนต์ การหมุนแกน แขนกล สนามไฟฟ้า-แม่เหล็ก sin/cos สู่เฟสเซอร์และวงจรไฟฟ้ากระแสสลับ พร้อมแล็บ 3 มิติหมุนได้ แล็บกลศาสตร์ แล็บสนาม และแล็บวงจร AC",
    fxHint: "พิมพ์ เช่น cosine law, sine law, direction cosine, moment, couple, rotation, jacobian, coulomb, lorentz, phasor, impedance, kvl",
    parts: [
      { id: "basics", n: 1, title: "พื้นฐานเวกเตอร์ 2D / 3D", en: "Vector Basics", blurb: "ขนาด ทิศทาง พิกัด บวก ลบ คูณสเกลาร์ แตกองค์ประกอบ การฉาย และทิศทางโคไซน์ของแรงสามมิติ" },
      { id: "products", n: 2, title: "ผลคูณของเวกเตอร์", en: "Dot & Cross Products", blurb: "Dot product สำหรับมุม งาน และการฉาย · Cross product สำหรับพื้นที่ แรงบิด และทิศตั้งฉาก" },
      { id: "mechanics", n: 3, title: "แรงและกลศาสตร์", en: "Forces & Mechanics", blurb: "แรงลัพธ์ด้วยกฎของไซน์-โคไซน์ ระบบแรงและโมเมนต์ การหมุนแกนพิกัด และเวกเตอร์ในแขนกล" },
      { id: "electrical", n: 4, title: "ไฟฟ้า: สนามและเฟสเซอร์", en: "Fields & Phasors", blurb: "สนามไฟฟ้า สนามแม่เหล็ก แรงลอเรนซ์ ความสัมพันธ์ sin–cos เฟสเซอร์ และการวิเคราะห์วงจรไฟฟ้ากระแสสลับ" },
      { id: "labs", n: 5, title: "ห้องแล็บและเครื่องมือ", en: "Labs & Tools", blurb: "สตูดิโอเวกเตอร์ 3 มิติ แล็บกลศาสตร์แบบฟิสิกส์ 1 แล็บสนามแบบฟิสิกส์ 2 แล็บวงจร AC และเครื่องมือระดับโลก" },
    ],
    sub: [
      { slug: "foundations", part: "basics", short: "พื้นฐาน 2D/3D", title: "เวกเตอร์ ขนาด ทิศทาง และพิกัด 2D/3D", en: "Vector foundations", sym: "→", prefix: "F", summary: "แยกสเกลาร์กับเวกเตอร์ พิกัด จุดต้นปลาย ขนาด เวกเตอร์หนึ่งหน่วย และทิศทางสามมิติ" },
      { slug: "operations", part: "basics", short: "บวก ลบ สเกลาร์", title: "การบวก ลบ และคูณเวกเตอร์ด้วยสเกลาร์", en: "Vector operations", sym: "+", prefix: "V", summary: "ต่อหัวกับหาง กฎสี่เหลี่ยมด้านขนาน แรงลัพธ์ และการคำนวณทีละองค์ประกอบ" },
      { slug: "components-projection", part: "basics", short: "Component · Projection", title: "องค์ประกอบและการฉายเวกเตอร์", en: "Components & projection", sym: "⊥", prefix: "P", summary: "แตกแรงตามแกน ฉายบนทิศที่ไม่ใช่เวกเตอร์หนึ่งหน่วย และแยกส่วนขนานกับตั้งฉาก" },
      { slug: "direction-cosines", part: "basics", short: "ทิศทางโคไซน์", title: "ทิศทางโคไซน์และการแตกแรงสามมิติ: α β γ มุมราบ-มุมเงย และแรงตามแนวเส้น", en: "Direction cosines & 3D force components", sym: "cos γ", prefix: "K",
        summary: "มุม α β γ กับสามแกน cos²α + cos²β + cos²γ = 1 แตกแรงสองขั้นด้วยมุมราบ-มุมเงย แรงตามสายเคเบิลจากพิกัดสองจุด และฉาก 3 มิติหมุนดูได้" },
      { slug: "dot-product", part: "products", short: "Dot product", title: "ผลคูณจุดและมุมระหว่างเวกเตอร์", en: "Dot product", sym: "·", prefix: "D", summary: "ความหมายเชิงเรขาคณิต พิสูจน์สูตร หามุม ความตั้งฉาก และงานของแรง" },
      { slug: "cross-product", part: "products", short: "Cross product", title: "ผลคูณไขว้ กฎมือขวา พื้นที่และปริมาตร", en: "Cross product", sym: "×", prefix: "C", summary: "คำนวณสามมิติ ลำดับและเครื่องหมาย พื้นที่เวกเตอร์ และผลคูณสามชั้น" },
      { slug: "resultant-forces", part: "mechanics", short: "แรงลัพธ์ · กฎไซน์-โคไซน์", title: "แรงลัพธ์ด้วยกฎของโคไซน์และกฎของไซน์: สี่เหลี่ยมด้านขนาน สามเหลี่ยมแรง และการแตกแรงตามแนวเฉียง", en: "Resultant forces: laws of sines & cosines", sym: "R²", prefix: "R",
        summary: "พิสูจน์กฎโคไซน์จากเวกเตอร์ รวมสองแรงด้วยสามเหลี่ยมแรง หาทิศด้วยกฎไซน์และกรณีกำกวม แตกแรงตามสองแนวที่ไม่ตั้งฉาก สามแรงขึ้นไปด้วยองค์ประกอบ และทฤษฎีของลามี" },
      { slug: "force-systems", part: "mechanics", short: "ระบบแรง · โมเมนต์", title: "ระบบแรง: โมเมนต์ แรงคู่ควบ ระบบสมมูล แรงลัพธ์เดี่ยว และสมดุลของวัตถุแข็งเกร็ง", en: "Force systems, moments & equilibrium", sym: "ΣM", prefix: "S",
        summary: "แรงร่วมจุด แรงในระนาบ โมเมนต์ M = r × F และทฤษฎีวาริยอง แรงคู่ควบ ย้ายแรงเป็นระบบแรง-แรงคู่ควบ แรงลัพธ์เดี่ยว แผนภาพวัตถุอิสระ และแรงปฏิกิริยาของคาน" },
      { slug: "coordinate-rotation", part: "mechanics", short: "หมุนแกนพิกัด", title: "การหมุนแกนพิกัด 2D/3D: เมทริกซ์หมุน มุมออยเลอร์ และการเปลี่ยนกรอบอ้างอิง", en: "Rotation of axes & rotation matrices", sym: "R(θ)", prefix: "T",
        summary: "องค์ประกอบเดียวกันในสองกรอบ หมุนแกนกับหมุนเวกเตอร์ เมทริกซ์หมุนตั้งฉาก RᵀR = I มุมออยเลอร์ Z-Y-X สูตรโรดริเกส พื้นเอียง และกรอบ dq ของมอเตอร์" },
      { slug: "robot-arm", part: "mechanics", short: "แขนกล", title: "เวกเตอร์ในแขนกล: จลนศาสตร์ไปข้างหน้า-ย้อนกลับ Jacobian ความเร็ว และแรงบิดข้อต่อ", en: "Vectors in robot arms", sym: "J", prefix: "A",
        summary: "ตำแหน่งปลายแขนเป็นผลบวกเวกเตอร์ของข้อแขน FK/IK ของแขน 2 ข้อต่อ แขน 3 มิติ Jacobian v = Jθ̇ ภาวะเอกฐาน และ τ = JᵀF สำหรับเลือกมอเตอร์" },
      { slug: "engineering-applications", part: "mechanics", short: "งานวิศวกรรม", title: "การประยุกต์เวกเตอร์ทางวิศวกรรม", en: "Engineering applications", sym: "τ", prefix: "E", summary: "แรงในสายเคเบิล งาน แรงบิด แรงแม่เหล็ก และการเคลื่อนที่ของหุ่นยนต์ พร้อมหน่วยและข้อสมมติ" },
      { slug: "em-fields", part: "electrical", short: "สนามไฟฟ้า-แม่เหล็ก", title: "เวกเตอร์ในสนามไฟฟ้าและสนามแม่เหล็ก: คูลอมบ์ การซ้อนทับ ลอเรนซ์ F = IL × B และแรงบิดของมอเตอร์", en: "Vectors in electromagnetic fields", sym: "E·B", prefix: "M",
        summary: "แรงคูลอมบ์เชิงเวกเตอร์ สนามจากประจุหลายตัว ศักย์สเกลาร์ ฟลักซ์ Φ = B·A แรงลอเรนซ์ แรงบนลวด สนามจากลวดตรง แรงระหว่างลวดขนาน และแรงบิดบนขดลวด τ = m × B" },
      { slug: "sinusoids", part: "electrical", short: "sin · cos ไฟฟ้า AC", title: "ความสัมพันธ์ของ sin และ cos ในไฟฟ้ากระแสสลับ: แอมพลิจูด เฟส นำหน้า-ตามหลัง และค่า RMS", en: "Sine & cosine in AC circuits", sym: "∿", prefix: "W",
        summary: "v(t) = Vm sin(ωt + φ) ความถี่ คาบ ω เปลี่ยน sin เป็น cos ด้วย ±90° หาความต่างเฟสและนำหน้า-ตามหลัง รวม A cos + B sin เป็นไซน์เดียว ค่าเฉลี่ยและ RMS" },
      { slug: "phasors", part: "electrical", short: "เฟสเซอร์", title: "พื้นฐานเฟสเซอร์: เวกเตอร์หมุน สูตรออยเลอร์ จำนวนเชิงซ้อน และการบวกไซน์ด้วยเวกเตอร์", en: "Phasor fundamentals", sym: "V∠φ", prefix: "H",
        summary: "เฟสเซอร์คือลูกศรหมุนที่หยุดไว้ที่ t = 0 สูตรออยเลอร์ รูปสี่เหลี่ยมมุมฉากและเชิงขั้ว บวก คูณ หาร อนุพันธ์เป็น jω และการบวกไซน์ความถี่เดียวกันด้วยกฎโคไซน์" },
      { slug: "ac-circuits", part: "electrical", short: "วิเคราะห์วงจร AC", title: "วิเคราะห์วงจรไฟฟ้ากระแสสลับด้วยเฟสเซอร์: อิมพีแดนซ์ KVL KCL เชิงเวกเตอร์ แผนภาพเฟสเซอร์ กำลัง และเรโซแนนซ์", en: "AC circuit analysis with phasors", sym: "Z", prefix: "Z",
        summary: "อิมพีแดนซ์ R jX_L −jX_C วงจรอนุกรม ขนาน และผสม KVL/KCL เป็นการบวกเวกเตอร์ แผนภาพเฟสเซอร์ กำลังเชิงซ้อน S = VI* การแก้ PF เรโซแนนซ์ และ nodal analysis" },
      { slug: "vector-lab", part: "labs", short: "สตูดิโอเวกเตอร์ 3D", title: "สตูดิโอเวกเตอร์ 2D/3D: วาด หมุนแกน วิเคราะห์ และส่งออกไป GeoGebra MATLAB Python", en: "Vector Studio 2D/3D", sym: "↗", tag: "แล็บโต้ตอบ 3 มิติ",
        summary: "หมุนมุมมอง 3 มิติด้วยการลาก มุมมอง xy xz yz ผลรวม หัวต่อหาง กล่ององค์ประกอบ มุม α β γ projection cross กรอบหมุนมุมออยเลอร์ และเครื่องคิดเลขเวกเตอร์เดิม" },
      { slug: "mechanics-lab", part: "labs", short: "แล็บกลศาสตร์", title: "แล็บกลศาสตร์เสมือน (ฟิสิกส์ 1): โต๊ะแรง สามเหลี่ยมแรง เชือกแขวน พื้นเอียง คาน และแขนกล", en: "Virtual mechanics lab (Physics 1)", sym: "⚖", tag: "แล็บโต้ตอบ + ใบงาน",
        summary: "ทดลองโต๊ะแรงหาแรงสมดุลพร้อม %error กฎไซน์-โคไซน์ ทฤษฎีลามี พื้นเอียงกับแรงเสียดทาน ระบบแรงบนคาน และแขนกล พร้อมใบงานแบบรายงานแล็บ" },
      { slug: "field-lab", part: "labs", short: "แล็บสนามไฟฟ้า", title: "แล็บสนามไฟฟ้าและแม่เหล็กเสมือน (ฟิสิกส์ 2): ประจุจุด เส้นแรง ศักย์ ลวดตัวนำ และแรงลอเรนซ์", en: "Virtual electric & magnetic field lab (Physics 2)", sym: "E", tag: "แล็บโต้ตอบ + ใบงาน",
        summary: "ลากประจุแล้วเห็นเวกเตอร์สนาม เส้นแรง เส้นศักย์เท่า และการซ้อนทับที่จุด P สนามจากลวดตรง แรงระหว่างลวด และอนุภาคในสนาม E กับ B" },
      { slug: "ac-lab", part: "labs", short: "แล็บวงจร AC", title: "แล็บวงจรไฟฟ้ากระแสสลับเสมือน: เฟสเซอร์หมุน บวกไซน์ วงจร RLC และเครื่องคิดเลขจำนวนเชิงซ้อน", en: "Virtual AC circuit lab", sym: "∠", tag: "แล็บโต้ตอบ + ใบงาน",
        summary: "เฟสเซอร์หมุนกับรูปคลื่น บวกไซน์ด้วยเวกเตอร์ วงจร RLC อนุกรม ขนาน และแก้ PF พร้อมแผนภาพเฟสเซอร์ สามเหลี่ยมกำลัง ผลตอบสนองเชิงความถี่ และเครื่องคิดเลขเชิงซ้อน" },
      { slug: "vector-tools", part: "labs", short: "เครื่องมือระดับโลก", title: "เครื่องมือระดับโลกสำหรับเวกเตอร์ สนาม และวงจร AC: PhET GeoGebra Falstad MATLAB Python", en: "World-class vector tools", sym: "⊕", tag: "ฝังเครื่องมือจริง + วิธีใช้",
        summary: "เปิดซิมูเลชัน PhET GeoGebra 3D และ Falstad ในหน้าเดียว วิธีใช้ให้ได้ผลกับบทเรียน ส่งออกเวกเตอร์ไป GeoGebra MATLAB Python และตารางเลือกเครื่องมือ" },
    ],
  },
  {
    // A series: hub page at src/pages/learn/linear-algebra/index.html, sub-pages at src/pages/learn/linear-algebra/<sub>.html
    slug: "linear-algebra",
    title: "พีชคณิตเชิงเส้น",
    en: "Linear Algebra",
    sym: "⊞",
    summary: "เมทริกซ์ ดีเทอร์มิแนนต์ ระบบสมการ แรงก์ (ค่าลำดับขั้น) อินเวอร์ส กฎของคราเมอร์ ผลเฉลยเชิงตัวเลข (LU จาโคบี เกาส์-ไซเดล) ค่าเฉพาะ และแนวข้อสอบ 45 ข้อ พร้อมโจทย์วงจรไฟฟ้า ตั้งแต่ ม.ปลาย ถึง ป.โท",
    playlist: "PLAJhR5azwWpJkUHNvACZSpBG2C7l7VJTO",
    sub: [
      { slug: "matrices", short: "เมทริกซ์", title: "เมทริกซ์และการดำเนินการ", en: "Matrices & Matrix Operations", sym: "[ ]", prefix: "M",
        summary: "ชนิดของเมทริกซ์ บวก ลบ คูณ ทรานสโพส เทรซ กำลัง และเมทริกซ์บล็อก พร้อมตัวช่วยดูการคูณทีละช่อง" },
      { slug: "determinants", short: "ดีเทอร์มิแนนต์", title: "ดีเทอร์มิแนนต์", en: "Determinants", sym: "|A|", prefix: "D",
        summary: "2×2 ซาร์รัส ไมเนอร์ โคแฟกเตอร์ กระจายลาปลาซ สมบัติตามการดำเนินการแถว ความหมายเชิงพื้นที่ และวิธีลดแถว" },
      { slug: "linear-systems", short: "ระบบสมการ", title: "ระบบสมการเชิงเส้นและการกำจัดแบบเกาส์", en: "Systems of Linear Equations", sym: "Ax=b", prefix: "L",
        summary: "เมทริกซ์แต่งเติม การดำเนินการแถว เกาส์ เกาส์-จอร์แดน ลำดับชั้น (rank) คำตอบเดียว ไม่มีคำตอบ อนันต์ LU และกำลังสองน้อยสุด" },
      { slug: "inverse", short: "อินเวอร์ส", title: "อินเวอร์สของเมทริกซ์", en: "Matrix Inverse", sym: "A⁻¹", prefix: "I",
        summary: "สูตร 2×2 วิธีแอดจอยต์ วิธีเกาส์-จอร์แดน [A | I] สมบัติ ทฤษฎีบทเมทริกซ์หาอินเวอร์สได้ และการแก้ x = A⁻¹b" },
      { slug: "cramers-rule", short: "คราเมอร์", title: "กฎของคราเมอร์", en: "Cramer's Rule", sym: "Δᵢ/Δ", prefix: "C",
        summary: "แก้ระบบสมการทีละตัวแปรด้วยดีเทอร์มิแนนต์ 2×2 และ 3×3 กรณี Δ = 0 จำนวนเชิงซ้อน และตัวแปร s" },
      { slug: "eigenvalues", short: "ค่าเฉพาะ λ", title: "ค่าเฉพาะและเวกเตอร์เฉพาะ", en: "Eigenvalues & Eigenvectors", sym: "λ", prefix: "E",
        summary: "สมการลักษณะเฉพาะ ค่าซ้ำ ค่าเชิงซ้อน การทำให้เป็นเมทริกซ์ทแยงมุม เมทริกซ์สมมาตร เคย์ลีย์-แฮมิลตัน และเมทริกซ์เอกซ์โพเนนเชียล" },
      { slug: "ee-applications", short: "งานไฟฟ้า", title: "ประยุกต์ในวิศวกรรมไฟฟ้า", en: "Applications in Electrical Engineering", sym: "Ω", prefix: "A",
        summary: "เมช โนด แหล่งจ่ายไม่อิสระ เฟเซอร์ AC ฟังก์ชันถ่ายโอน ปริภูมิสถานะ RLC สองพอร์ต องค์ประกอบสมมาตร และ Y-bus" },
      { slug: "engineering-applications", short: "ประยุกต์ ไฟฟ้า · เครื่องกล · โยธา", title: "การประยุกต์พีชคณิตเชิงเส้นทางวิศวกรรมไฟฟ้า เครื่องกล และโยธา", en: "Linear Algebra in Electrical, Mechanical & Civil Engineering", sym: "K u = f", prefix: "G",
        summary: "เมทริกซ์อุบัติการณ์กับ KCL/KVL การไหลของกำลังเชิงเส้น ระบบมวล-สปริงหลายองศาอิสระและโหมดการสั่น วิธีสติฟเนส โครงข้อหมุน (truss) การปรับแก้งานรังวัดด้วยกำลังสองน้อยสุด และสมดุลโครงข่ายจราจร พร้อมแล็บ" },
      { slug: "matrix-lab", short: "แล็บเมทริกซ์", title: "แล็บเมทริกซ์: เครื่องคิดเลขแสดงวิธีทำ ดูการคูณทีละช่อง และการแปลง 2×2", en: "Matrix Lab", sym: "⊞", tag: "แล็บโต้ตอบ + เครื่องคิดเลข",
        summary: "ดีเทอร์มิแนนต์ อินเวอร์ส แก้ Ax = b และค่าเฉพาะด้วยเศษส่วนแม่นตรงทีละขั้น ดูการคูณเมทริกซ์ทีละช่อง และลากหลักของเมทริกซ์ 2×2 ดูพื้นที่กับทิศเวกเตอร์เฉพาะ" },
      // added 2026-10-25 (numbers 7.10–7.12 stay stable; reading order is shown on the hub)
      { slug: "rank", short: "แรงก์ (ค่าลำดับขั้น)", title: "ค่าลำดับขั้นของเมทริกซ์ (Rank): ลดแถว ไมเนอร์ พารามิเตอร์ k และการมีคำตอบของระบบสมการ", en: "Rank of a Matrix", sym: "r(A)", prefix: "R", tag: "บทเรียน + แล็บ 3 มิติ",
        summary: "แรงก์คือจำนวนแถวอิสระ หาด้วยการลดแถวเป็นขั้นบันไดและด้วยไมเนอร์ โจทย์แรงก์มีพารามิเตอร์ k ทฤษฎีบทรูเช-กาเปลลี (มีคำตอบเดียว ไม่จำกัด ไม่มี) ปริภูมิหลัก ปริภูมิศูนย์ แรงก์-ภาวะศูนย์ และแรงก์ในวงจรกับระบบควบคุม พร้อมแล็บสามระนาบ" },
      { slug: "numerical-methods", short: "ผลเฉลยเชิงตัวเลข", title: "การหาผลเฉลยเชิงตัวเลขของระบบสมการเชิงเส้น: เกาส์ การสลับแถว LU โชเลสกี โทมัส จาโคบี เกาส์-ไซเดล SOR และเลขเงื่อนไข", en: "Numerical Solution of Linear Systems", sym: "x⁽ᵏ⁾", prefix: "N", tag: "บทเรียน + ซิมูเลเตอร์ 5 ชุด",
        summary: "ทำไมคอมพิวเตอร์ไม่ใช้คราเมอร์ จำนวนการคำนวณ การกำจัดแบบเกาส์กับการสลับแถว (partial pivoting) LU และ PA = LU โชเลสกี อัลกอริทึมโทมัส วิธีทำซ้ำจาโคบี เกาส์-ไซเดล SOR เงื่อนไขการลู่เข้า รัศมีสเปกตรัม เลขเงื่อนไข และซิมูเลเตอร์แผ่นความร้อน" },
      { slug: "exam-practice", short: "แนวข้อสอบ 45 ข้อ", title: "แนวข้อสอบเมทริกซ์ ดีเทอร์มิแนนต์ แรงก์ และกฎของคราเมอร์ 45 ข้อ พร้อมเฉลย: เตรียมสอบเข้ามหาวิทยาลัยถึงคณิตศาสตร์วิศวกรรม", en: "Matrices, Determinants, Rank & Cramer's Rule: Exam Practice", sym: "✎", prefix: "X", tag: "แนวข้อสอบ + โจทย์สุ่ม",
        summary: "45 ข้อพร้อมเฉลยทีละขั้น 3 ระดับ: เตรียมสอบเข้ามหาวิทยาลัย (A-Level) ป.ตรีพีชคณิตเชิงเส้น และวิธีเชิงตัวเลขกับงานวิศวกรรม พร้อมเครื่องสุ่มโจทย์ 10 แบบที่ตรวจคำตอบและแสดงเฉลยได้ไม่จำกัด" },
    ],
  },
  {
    // A series since 2026-10-14: hub = definition, existence, table and roadmap; sub-pages go deep (complex analysis → ROC → properties → ODEs → inverse)
    slug: "laplace-transform",
    hubFx: true, hubShort: "นิยาม · ตาราง", hubPrefix: "L",
    title: "การแปลงลาปลาซ",
    en: "Laplace Transform",
    sym: "ℒ",
    summary: "นิยาม การมีอยู่ ตารางคู่การแปลง จำนวนเชิงซ้อนและฟังก์ชันวิเคราะห์ เรซิดิว แผนภาพโพล-ซีโร่และ ROC คุณสมบัติครบทุกข้อ การแก้สมการเชิงอนุพันธ์อันดับหนึ่ง-สอง และการแปลงลาปลาซผกผันระดับตำรา Ogata พร้อมแล็บโต้ตอบ",
    playlist: "PLAJhR5azwWpLgWalcHsCEE8q_bPJv0Eaa",
    fxHint: "พิมพ์ เช่น euler, cauchy-riemann, residue, roc, pole, time shift, convolution, final value, partial fraction, repeated, complex poles, heaviside",
    sub: [
      { slug: "complex-analysis", short: "จำนวนเชิงซ้อน · ฟังก์ชันวิเคราะห์", title: "จำนวนเชิงซ้อน ตัวแปรเชิงซ้อน ฟังก์ชันวิเคราะห์ และเรซิดิว สำหรับการแปลงลาปลาซ", en: "Complex Variables, Analytic Functions & Residues", sym: "z", prefix: "Z",
        summary: "รูปคาร์ทีเซียน เชิงขั้ว ออยเลอร์ ราก n ตัว ระนาบ s ฟังก์ชันเชิงซ้อนและการส่ง (mapping) ลิมิต อนุพันธ์ สมการโคชี-รีมันน์ ฟังก์ชันวิเคราะห์ ภาวะเอกฐาน อนุกรมโลรองต์ เรซิดิว และทฤษฎีบทเรซิดิว" },
      { slug: "pole-zero-roc", short: "โพล · ซีโร่ · ROC", title: "แผนภาพโพล-ซีโร่และบริเวณลู่เข้า (ROC) ของการแปลงลาปลาซ", en: "Pole–Zero Diagrams & Region of Convergence", sym: "×○", prefix: "R",
        summary: "โพล ซีโร่ อันดับ แผนภาพบนระนาบ s ROC ของสัญญาณด้านขวา ด้านซ้าย สองด้าน และช่วงจำกัด สมบัติ ROC ทั้ง 8 ข้อ ตารางคู่การแปลงพร้อม ROC ตำแหน่งโพลกับรูปคลื่น เสถียรภาพ และความเป็นเหตุเป็นผล" },
      { slug: "properties", short: "คุณสมบัติการแปลง", title: "คุณสมบัติของการแปลงลาปลาซครบทุกข้อ พร้อมพิสูจน์และตัวอย่าง", en: "Properties of the Laplace Transform", sym: "ℒ{·}", prefix: "P",
        summary: "เชิงเส้น เลื่อนเวลา เลื่อนความถี่ สเกลเวลา อนุพันธ์ ปริพันธ์ คูณด้วย t หารด้วย t คอนโวลูชัน ฟังก์ชันคาบ ทฤษฎีบทค่าเริ่มต้น-ค่าสุดท้าย พร้อมผลต่อ ROC" },
      { slug: "differential-equations", short: "แก้สมการเชิงอนุพันธ์", title: "แก้สมการเชิงอนุพันธ์อันดับหนึ่งและอันดับสองด้วยการแปลงลาปลาซ", en: "Solving ODEs with the Laplace Transform", sym: "y″", prefix: "Q",
        summary: "ขั้นตอนมาตรฐาน อันดับหนึ่ง RC RL อันดับสอง RLC มวล-สปริง-ตัวหน่วง ผลตอบสนองอิสระกับบังคับ สัมประสิทธิ์ตัวแปร ระบบสมการ และอินพุตไม่ต่อเนื่อง พร้อมตัวแก้สมการโต้ตอบ" },
      { slug: "inverse-laplace-transform", short: "Inverse Laplace", title: "การแปลงลาปลาซผกผัน (Inverse Laplace Transform) ครบทุกกรณี", en: "Inverse Laplace Transform", sym: "ℒ⁻¹", prefix: "V",
        summary: "เศษส่วนย่อยโพลเดี่ยว โพลซ้ำ โพลเชิงซ้อน เศษส่วนไม่แท้ วิธีปิดตัวประกอบของเฮวิไซด์ สูตรอนุพันธ์สำหรับโพลซ้ำ เติมกำลังสอง ตัวหน่วงเวลา คอนโวลูชัน อินทิกรัลบรอมวิชกับเรซิดิว และเครื่องคิดเลขแสดงวิธีทำ" },
      // 8.6 (2026-11-25), appended so no chapter number moves; it is read best right after 8.1 (the hub says so)
      { slug: "why-re-s-positive", short: "ทำไม Re{s} > 0", title: "ทำไม s > 0 และ Re{s} > 0: ลาปลาซของค่าคงที่ c/s และฟังก์ชันขั้นบันได 1/s", en: "Why Re s > 0: Constant & Unit Step", sym: "σ>0", prefix: "U",
        summary: "ที่มาของเงื่อนไข s > 0 และ Re{s} > 0 ใน L{c} = c/s และ L{u(t)} = 1/s พิสูจน์ด้วยเอกลักษณ์ออยเลอร์ |e^(−st)| = e^(−σt) กรณีบนแกน jω ที่แกว่งไม่ลู่เข้า ROC ครึ่งระนาบ 1/s ในฐานะฟังก์ชันเชิงซ้อน การแปลงสองด้าน เส้นบรอมวิช และทฤษฎีบทค่าสุดท้าย พร้อมแล็บเกลียวออยเลอร์" },
    ],
  },
  {
    slug: "first-order-system",
    title: "ระบบอันดับหนึ่ง",
    en: "First-Order System · Lab",
    sym: "τ",
    summary: "แล็บโต้ตอบ: ปรับค่าคงตัวเวลา τ หรือ R, C, L แล้วดูผลตอบสนอง สเกลลอการิทึม ระนาบ s และ Bode พร้อมเส้นช่วยวิเคราะห์",
  },
  {
    slug: "second-order-system",
    title: "ระบบอันดับสอง",
    en: "Second-Order System · Lab",
    sym: "ζ",
    summary: "แล็บโต้ตอบ: ζ กำหนดรูปร่าง ωn กำหนดความเร็ว ลากขั้วบนระนาบ s แล้วดูผลตอบสนองเวลา เปลือก %OS และ Bode เปลี่ยนพร้อมกัน",
  },
  {
    // Series: hub (lab) at src/pages/learn/signals/index.html
    slug: "signals",
    title: "สัญญาณและระบบ (Signals and Systems)",
    en: "Signals and Systems",
    sym: "∿",
    summary: "แล็บโต้ตอบ: พิมพ์สมการสัญญาณเอง ทั้ง x(t) และ x[n] แล้วต่อด้วยระบบ LTI คอนโวลูชัน การแปลงฟูริเยร์ การสุ่มและอเลียสซิง การแปลง Z และโจทย์ 27 ข้อ",
    sub: [
      { slug: "lti-convolution", short: "LTI · คอนโวลูชัน", title: "ระบบ LTI และคอนโวลูชัน: ผลตอบสนองอิมพัลส์ กลับ-เลื่อน-คูณ-อินทิเกรต", en: "LTI Systems & Convolution", sym: "x∗h", tag: "ไซน์เข้า ไซน์ออก",
        summary: "คุณสมบัติของระบบ ทำไม h(t) บอกทุกอย่าง อินทิกรัลคอนโวลูชัน ตารางคูณคอนโวลูชันไม่ต่อเนื่อง คอซัล เสถียรภาพ และพิสูจน์ด้วยสูตรผลบวกมุมว่าไซน์เข้าแล้วไซน์ออก" },
      { slug: "fourier-transform", short: "การแปลงฟูริเยร์", title: "การแปลงฟูริเยร์: ตารางคู่การแปลง คุณสมบัติ มอดูเลต AM และพาร์เซวาล", en: "Fourier Transform", sym: "X(f)", tag: "ตาราง + แล็บสเปกตรัม",
        summary: "จากอนุกรมสู่การแปลง ทำไม e^{−j2πft} คือ cos ลบ j sin หาคู่การแปลงด้วยมือ ตารางคู่การแปลง คุณสมบัติ การมอดูเลตและดีมอดูเลต ตัวกรอง และพาร์เซวาล" },
      { slug: "sampling-aliasing", short: "การสุ่ม · อเลียสซิง", title: "การสุ่มสัญญาณและอเลียสซิง: ทฤษฎีบทการสุ่ม อัตรา Nyquist ความถี่ปลอม", en: "Sampling & Aliasing", sym: "fₛ", tag: "แล็บอเลียสซิง",
        summary: "ความถี่ดิจิทัล พิสูจน์อเลียสซิงด้วยคาบและความเป็นฟังก์ชันคู่ของ cos สเปกตรัมซ้ำทุก fₛ ทฤษฎีบทการสุ่ม สูตรความถี่ปลอม ตัวกรองกันอเลียส การสร้างกลับ และ ADC" },
      { slug: "z-transform", short: "การแปลง Z", title: "การแปลง Z: ตารางคู่การแปลง ROC สมการผลต่าง โพล-ซีโร และตัวกรองดิจิทัล", en: "Z-Transform", sym: "z⁻¹", tag: "แล็บโพล-ซีโร",
        summary: "นิยามและ ROC ตารางคู่การแปลงพร้อมที่มาของคู่ cos ผกผันด้วยเศษส่วนย่อยของ X(z)/z แก้สมการผลต่าง เสถียรภาพ ผลตอบสนองบนวงกลมหนึ่งหน่วย และตัวกรองนอตช์" },
      { slug: "exam-practice", short: "โจทย์พร้อมเฉลย", title: "โจทย์สัญญาณและระบบพร้อมเฉลย 27 ข้อ", en: "Signals & Systems Exam Practice", sym: "✓", tag: "27 ข้อ ตรวจทุกข้อ",
        summary: "ชุด A ระบบและคอนโวลูชัน ชุด B การแปลงฟูริเยร์ ชุด C การสุ่ม ชุด D การแปลง Z เฉลยทีละขั้นพร้อมป้ายเอกลักษณ์ตรีโกณ" },
    ],
  },
  {
    // A series with a full virtual bench: hub at src/pages/learn/function-generator/index.html
    slug: "function-generator",
    title: "แล็บเครื่องกำเนิดสัญญาณและออสซิลโลสโคป",
    en: "Function Generator & Oscilloscope Lab",
    sym: "Hz",
    summary: "แล็บจำลองเสมือนจริง: เครื่องกำเนิดสัญญาณคู่กับออสซิลโลสโคป 2 ช่อง ปรับได้ทุกปุ่ม พร้อมทฤษฎี Vpp Vrms ทริกเกอร์ โพรบ การวัดเฟส Bode วงจร RC RLC ไดโอด ออปแอมป์ และการสร้างเครื่องเอง ตั้งแต่ ม.ปลาย ถึง ป.โท",
    fxHint: "พิมพ์ เช่น vrms, duty, 50, trigger, probe, rise, phase, Q, slew, 555",
    sub: [
      { slug: "waveforms", short: "อ่านค่าสัญญาณ", title: "สัญญาณพื้นฐานและการอ่านค่า: Vp Vpp Vrms ความถี่ ดิวตี้ และเฟส", en: "Waveforms & Their Values", sym: "Vpp", prefix: "W",
        summary: "ไซน์ สี่เหลี่ยม สามเหลี่ยม พัลส์ ค่ายอด ยอดถึงยอด RMS ค่าเฉลี่ย ออฟเซต DC คาบ ความถี่ ดิวตี้ เฟส และเดซิเบล พร้อมตารางสูตร RMS ทุกรูปคลื่น" },
      { slug: "generator", short: "เครื่องกำเนิดสัญญาณ", title: "เครื่องกำเนิดสัญญาณ (Function Generator): ปุ่ม เอาต์พุต 50 Ω มอดูเลชัน และ DDS", en: "The Function Generator", sym: "∿", prefix: "V",
        summary: "ทุกปุ่มบนแผงหน้า ความต้านทานขาออก 50 Ω โหลด High-Z กับ 50 Ω ขีดจำกัดแอมพลิจูด AM FM PWM Sweep Burst Sync และหลักการ DDS" },
      { slug: "oscilloscope", short: "ออสซิลโลสโคป", title: "ออสซิลโลสโคป: V/div Time/div ทริกเกอร์ โพรบ และแบนด์วิดท์", en: "The Oscilloscope", sym: "V/t", prefix: "O",
        summary: "อ่านกราติคูล ตั้งทริกเกอร์ให้ภาพนิ่ง โพรบ 1× 10× การชดเชยโพรบ คัปปลิง AC DC แบนด์วิดท์ เวลาขาขึ้น อัตราสุ่ม อเลียสซิง FFT และความปลอดภัยเรื่องกราวด์" },
      { slug: "simulator", short: "แล็บจำลอง", title: "แล็บจำลองเครื่องกำเนิดสัญญาณ + ออสซิลโลสโคป เสมือนจริง", en: "FG + Oscilloscope Simulator", sym: "▶",
        summary: "โต๊ะแล็บเสมือนจริง: เครื่องกำเนิดสัญญาณ บอร์ดวงจร 15 แบบ และสโคป 2 ช่อง ปุ่มหมุนครบ วัดอัตโนมัติ เคอร์เซอร์ XY FFT พร้อมใบงาน 16 การทดลอง" },
      { slug: "measurements", short: "เทคนิคการวัด", title: "เทคนิคการวัด: แอมพลิจูด ความถี่ เฟส ลิสซาจู และผลตอบสนองความถี่ (Bode)", en: "Measurement Techniques", sym: "φ", prefix: "B",
        summary: "วัดจากกราติคูลและเคอร์เซอร์ ความคลาดเคลื่อน วัดเฟสจาก Δt และวงรีลิสซาจู วัด Bode ทีละความถี่ กวาดความถี่ และวัดอิมพีแดนซ์" },
      { slug: "rc-rlc", short: "RC · RLC", title: "วงจร RC RL RLC กับคลื่นสี่เหลี่ยมและไซน์", en: "RC, RL & RLC on the Bench", sym: "τ", prefix: "R",
        summary: "หา τ จากกราฟ ความถี่ตัด −3 dB เฟส −45° อินทิเกรเตอร์และดิฟเฟอเรนชิเอเตอร์แบบพาสซีฟ เรโซแนนซ์ Q แบนด์วิดท์ และการแกว่งเมื่อป้อนคลื่นสี่เหลี่ยม" },
      { slug: "op-amp", short: "ออปแอมป์", title: "ออปแอมป์บนโต๊ะแล็บ: ขยาย อินทิเกรต ดิฟเฟอเรนชิเอต คอมพาเรเตอร์ และชมิตต์ทริกเกอร์", en: "Op-Amp Lab", sym: "▷", prefix: "U",
        summary: "เกนกลับเฟสและไม่กลับเฟส GBW สลูว์เรต แบนด์วิดท์กำลังเต็ม การอิ่มตัว อินทิเกรเตอร์ ดิฟเฟอเรนชิเอเตอร์ คอมพาเรเตอร์ และฮิสเทอรีซิสของชมิตต์ทริกเกอร์" },
      { slug: "build", short: "สร้างเครื่องเอง", title: "สร้างเครื่องกำเนิดสัญญาณเอง: 555 ออสซิลเลเตอร์ Wien และ DDS AD9833", en: "Build Your Own Signal Generator", sym: "555", prefix: "K",
        summary: "ออสซิลเลเตอร์ผ่อนคลายด้วยออปแอมป์ ไอซี 555 วงจร Wien bridge XR2206 DAC R-2R และ DDS AD9833 กับ Arduino/ESP32 พร้อมภาคขาออกและสโคปทำเอง" },
      { slug: "applications", short: "งานประยุกต์", title: "งานประยุกต์และโจทย์ที่เจอเสมอ: เรกติไฟเออร์ PWM คลิปเปอร์ และการวัด L C", en: "Engineering Applications", sym: "Σ", prefix: "X",
        summary: "รูปแบบงานจริงที่เจอบ่อย: แรงดันริปเปิล PWM กับค่าเฉลี่ย คลิปเปอร์ แคลมเปอร์ หา C และ L จากการวัด ความต้านทานขาออก ทดสอบเครื่องขยายเสียง และสัญญาณเซนเซอร์" },
    ],
  },
  {
    // A large series grouped into parts. A sub-page is "live" only when src/pages/learn/control-systems/<slug>.html exists;
    // the others show as "เร็วๆ นี้" on the hub and are skipped by prev/next, sitemap and llms.txt.
    slug: "control-systems",
    title: "ระบบควบคุม (Control Systems Engineering)",
    en: "Control Systems Engineering",
    sym: "G(s)",
    summary: "วิศวกรรมระบบควบคุมจากพื้นฐานถึงขั้นสูง: ป้อนกลับ แบบจำลอง เสถียรภาพ Routh–Hurwitz รูทโลคัสแบบวาดด้วยมือ ตอบสนองความถี่ Bode Nyquist ตัวชดเชย P PI PD PID ปริภูมิสถานะ ดิจิทัล ไปจนถึงเมคาทรอนิกส์ โรโบติกส์ และตัวแปลงกำลัง",
    playlist: "PLAJhR5azwWpK04F2C2Vp6h3v82Wvqn9ka",
    fxHint: "พิมพ์ เช่น routh, root locus, asymptote, breakaway, bode, phase margin, nyquist, PID, lead, ziegler",
    parts: [
      { id: "foundations", n: 1, title: "ภาพรวมและแบบจำลอง", en: "Foundations & Modeling", blurb: "เริ่มจากวงจรไฟฟ้าที่เรารู้จัก แล้วมองมันเป็นระบบที่มีอินพุต เอาต์พุต และป้อนกลับ" },
      { id: "performance", n: 2, title: "สมรรถนะของระบบ", en: "Performance", blurb: "ระบบดีหรือไม่ดี วัดจากอะไร: ความเร็ว overshoot และความแม่นยำ" },
      { id: "stability", n: 3, title: "เสถียรภาพ", en: "Stability", blurb: "คำถามแรกของวิศวกรควบคุม: ระบบนี้เสถียรไหม และเสถียรได้ถึงเกนเท่าไร" },
      { id: "root-locus", n: 4, title: "รูทโลคัส", en: "Root Locus", blurb: "ดูว่าขั้วเคลื่อนอย่างไรเมื่อปรับเกน วาดด้วยมือให้ได้ก่อนเปิดโปรแกรม" },
      { id: "frequency", n: 5, title: "ตอบสนองความถี่", en: "Frequency Response", blurb: "มองระบบผ่านไซน์: Bode, margin และ Nyquist ภาษาที่วิศวกรทั่วโลกใช้" },
      { id: "design", n: 6, title: "ออกแบบตัวควบคุม", en: "Compensator & PID Design", blurb: "นำทุกเครื่องมือมาออกแบบ lead lag และ PID ให้ได้ตามสเปก" },
      { id: "modern", n: 7, title: "ระบบควบคุมสมัยใหม่", en: "Modern Control", blurb: "ปริภูมิสถานะ ต่อยอดจากพีชคณิตเชิงเส้น: วางขั้ว ตัวสังเกต LQR" },
      { id: "advanced", n: 8, title: "ดิจิทัลและขั้นสูง", en: "Digital & Advanced", blurb: "เมื่อตัวควบคุมคือไมโครคอนโทรลเลอร์ และเมื่อโลกไม่เป็นเชิงเส้น" },
      { id: "applications", n: 9, title: "งานประยุกต์", en: "Mechatronics, Robotics & Power Electronics", blurb: "ทฤษฎีลงสนามจริง: มอเตอร์ หุ่นยนต์ และตัวแปลงกำลัง ทางไปสู่อิเล็กทรอนิกส์กำลัง" },
    ],
    sub: [
      { slug: "introduction", part: "foundations", short: "ภาพรวมป้อนกลับ", title: "ระบบควบคุมคืออะไร: วงเปิด วงปิด และการป้อนกลับ", en: "What Is a Control System?", sym: "⟲", prefix: "F",
        summary: "ระบบควบคุมอัตโนมัติทำงานอย่างไร เปรียบเทียบวงเปิดกับวงปิด ป้อนกลับลดความผิดพลาดและต้านการรบกวนได้อย่างไร เป้าหมายการออกแบบ และตัวอย่างระบบจริงจากไฟฟ้า เมคาทรอนิกส์ โรโบติกส์ ถึงอิเล็กทรอนิกส์กำลัง" },
      { slug: "modeling", part: "foundations", short: "แบบจำลอง", title: "แบบจำลองทางคณิตศาสตร์: วงจรไฟฟ้า มอเตอร์ กลไก ความร้อน", en: "Mathematical Modeling", sym: "G(s)", prefix: "M",
        summary: "จากกฎฟิสิกส์สู่ฟังก์ชันถ่ายโอน วงจร RLC ออปแอมป์ มอเตอร์ไฟฟ้ากระแสตรง มวล-สปริง-ดัมเปอร์ ระบบหมุน ความร้อน ของไหล ความคล้ายเชิงอุปมาไฟฟ้า-กล และการทำให้เป็นเชิงเส้น" },
      { slug: "tf-electrical", part: "foundations", short: "ชีท 3.1 วงจรไฟฟ้า", title: "ชีทชุดที่ 3.1 · ฟังก์ชันถ่ายโอนจากวงจรไฟฟ้า ทีละขั้นจาก KVL ถึง G(s)", en: "Sheet 3.1 · Transfer Functions of Electrical Circuits", sym: "Z(s)", prefix: "M",
        summary: "ชีทเรียนแบบละเอียดสำหรับผู้เริ่มต้น: ห้าขั้นตอนหาฟังก์ชันถ่ายโอน ขั้ว ศูนย์ เกน DC วิธีอิมพีแดนซ์ การตรวจคำตอบด้วย s→0 และ s→∞ วงจร RC RL RLC ทุกเอาต์พุต ผลการโหลด ฟิลเตอร์ LC ออปแอมป์และ PI พร้อมโจทย์และแล็บตรวจคำตอบ" },
      { slug: "tf-mechanical", part: "foundations", short: "ชีท 3.2 กลไก · มอเตอร์", title: "ชีทชุดที่ 3.2 · ระบบกลไกและมอเตอร์ไฟฟ้ากระแสตรง", en: "Sheet 3.2 · Mechanical Systems & DC Motors", sym: "J", prefix: "M",
        summary: "มวล สปริง ดัมเปอร์ แผนภาพแรงอิสระ ระบบสองมวล ระบบหมุน เฟืองและการสะท้อนความเฉื่อย อุปมาไฟฟ้า–กล และมอเตอร์ DC แบบเต็มกับแบบย่อ ผลของแรงบิดโหลด พร้อมโจทย์และแล็บตรวจคำตอบ" },
      { slug: "tf-thermal-fluid", part: "foundations", short: "ชีท 3.3 ความร้อน · ของไหล", title: "ชีทชุดที่ 3.3 · ระบบความร้อน ของไหล การทำให้เป็นเชิงเส้น และสรุปทั้งชุด", en: "Sheet 3.3 · Thermal, Fluid & Linearization", sym: "θ", prefix: "M",
        summary: "ความต้านทานและความจุความร้อน ฮีตซิงก์ MOSFET ถังน้ำหนึ่งและสองใบ ตารางอุปมาสี่โดเมน การทำให้เป็นเชิงเส้นรอบจุดทำงาน เวลาหน่วง ตารางสรุปและโจทย์รวมชีทชุดที่ 3 พร้อมแล็บรวมทุกระบบ" },
      { slug: "block-diagrams", part: "foundations", short: "บล็อกไดอะแกรม", title: "บล็อกไดอะแกรม แผนภาพสัญญาณ และฟังก์ชันถ่ายโอนวงปิด", en: "Block Diagrams & Signal-Flow Graphs", sym: "▭→▭", prefix: "B",
        summary: "การลดรูปบล็อกแบบอนุกรม ขนาน และป้อนกลับ ย้ายจุดรวมสัญญาณและจุดแยก กฎของเมสัน ฟังก์ชันถ่ายโอนวงปิด ความผิดพลาด และสัญญาณรบกวน" },
      { slug: "time-response", part: "performance", short: "ตอบสนองเวลา", title: "ผลตอบสนองเวลา: ขั้ว ศูนย์ และสเปกการออกแบบ", en: "Time Response & Specifications", sym: "y(t)", prefix: "T",
        summary: "ผลตอบสนองต่อขั้นบันไดของระบบอันดับหนึ่ง สอง และสูงกว่า ขั้วเด่น ผลของศูนย์และขั้วเพิ่ม เวลาขึ้น overshoot เวลาเข้าที่ และความสัมพันธ์กับตำแหน่งบนระนาบ s" },
      { slug: "steady-state-error", part: "performance", short: "ความผิดพลาดอยู่ตัว", title: "ความผิดพลาดสถานะอยู่ตัว ชนิดของระบบ และความไว", en: "Steady-State Error & System Type", sym: "e∞", prefix: "E",
        summary: "ทฤษฎีบทค่าสุดท้าย ชนิดของระบบ (type 0, 1, 2) ค่าคงตัวความผิดพลาด Kp Kv Ka ความผิดพลาดจากการรบกวน ความไว (sensitivity) และการยกชนิดด้วยอินทิเกรเตอร์" },
      { slug: "stability", part: "stability", short: "เสถียรภาพ", title: "เสถียรภาพของระบบควบคุม: ขั้วบนระนาบ s และเงื่อนไขเบื้องต้น", en: "Stability of Control Systems", sym: "Re s<0", prefix: "S",
        summary: "นิยามเสถียรภาพแบบ BIBO และเชิงอาการ ตำแหน่งขั้วบนระนาบ s เสถียรวิกฤต เงื่อนไขจำเป็นของสัมประสิทธิ์ ความไม่เสถียรจากการป้อนกลับ และเสถียรภาพสัมพัทธ์" },
      { slug: "routh-hurwitz", part: "stability", short: "เราท์–เฮอร์วิตซ์", title: "เกณฑ์เสถียรภาพของเราท์–เฮอร์วิตซ์ (Routh–Hurwitz Criterion)", en: "Routh–Hurwitz Stability Criterion", sym: "R", prefix: "R",
        summary: "สร้างตารางเราท์ทีละขั้น นับขั้วฝั่งขวา กรณีพิเศษ (ศูนย์ในคอลัมน์แรก แถวเป็นศูนย์) หาช่วงเกน K ที่เสถียร เกนวิกฤตและความถี่วิกฤต ε-method พหุนามช่วย เฮอร์วิตซ์ดีเทอร์มิแนนต์ และเสถียรภาพสัมพัทธ์" },
      { slug: "root-locus", part: "root-locus", short: "รูทโลคัส", title: "รูทโลคัส (Root Locus): นิยามและกฎการวาดทุกข้อ", en: "Root Locus: Definition & Sketching Rules", sym: "K→", prefix: "L",
        summary: "ขั้วของวงปิดเคลื่อนอย่างไรเมื่อเกน K เปลี่ยน เงื่อนไขมุมและขนาด กฎการวาดทุกข้อ: จุดเริ่ม-จบ เส้นกำกับ จุดแยก จุดตัดแกน jω มุมออก-เข้า พร้อมที่มาของแต่ละกฎ" },
      { slug: "root-locus-sketching", part: "root-locus", short: "วาดรูทโลคัส", title: "ฝึกวาดรูทโลคัสด้วยมือ: ทีละขั้น พร้อมตัวอย่างและแกลเลอรีรูปแบบ", en: "Sketching Root Loci by Hand", sym: "✎", prefix: "W",
        summary: "ตัวอย่างวาดด้วยมือทีละขั้นตั้งแต่ระบบง่ายถึงซับซ้อน ขั้วเชิงซ้อน ศูนย์ จุดแยกเชิงซ้อน ขั้วซ้ำ ผลของการเพิ่มศูนย์ (PD) แกลเลอรีรูปแบบมาตรฐาน และแล็บที่ตรวจคำตอบของกฎแต่ละข้อ ใช้แทน MATLAB" },
      { slug: "root-locus-design", part: "root-locus", short: "ออกแบบด้วยรูทโลคัส", title: "ออกแบบด้วยรูทโลคัส: เลือกเกน เพิ่มขั้วหรือศูนย์ และตัวชดเชย", en: "Design by Root Locus", sym: "ζ", prefix: "J",
        summary: "เลือก K จากสเปก ζ และ ωn ผลของการเพิ่มขั้วและศูนย์ต่อรูปร่างโลคัส ออกแบบ PD PI และ lead/lag ด้วยรูทโลคัส การหักล้างขั้ว-ศูนย์ รูทโลคัสเมื่อ K ติดลบ และรูทโลคัสของพารามิเตอร์อื่น" },
      { slug: "frequency-response", part: "frequency", short: "ตอบสนองความถี่", title: "ผลตอบสนองความถี่: G(jω) ขนาด เฟส และแบนด์วิดท์", en: "Frequency Response", sym: "G(jω)", prefix: "Q",
        summary: "ป้อนไซน์เข้าระบบเชิงเส้น ออกมาเป็นไซน์ที่ขนาดและเฟสเปลี่ยน ที่มาของ G(jω) ความถี่เรโซแนนซ์ ยอดเรโซแนนซ์ Mr แบนด์วิดท์ และความสัมพันธ์กับผลตอบสนองเวลาของระบบอันดับสอง" },
      { slug: "bode-plot", part: "frequency", short: "โบดไดอะแกรม", title: "โบดไดอะแกรม (Bode Plot): วาดด้วยมือทีละขั้น", en: "Bode Plot by Hand", sym: "dB", prefix: "D",
        summary: "เดซิเบล เดคาด การวาดขนาดและเฟสด้วยเส้นกำกับ ปัจจัยพื้นฐาน K sⁿ (1+τs) อันดับสอง และหน่วงเวลา ค่าแก้ที่จุดมุม ตัวอย่างหลายแบบ การหาฟังก์ชันถ่ายโอนจากกราฟ และแล็บโบดที่ตรวจคำตอบ" },
      { slug: "margins", part: "frequency", short: "เกนและเฟสมาร์จิน", title: "วิเคราะห์โบด: เกนมาร์จิน เฟสมาร์จิน และเสถียรภาพจากกราฟ", en: "Gain & Phase Margins", sym: "PM", prefix: "G",
        summary: "ความถี่ครอสโอเวอร์ เกนมาร์จิน เฟสมาร์จิน อ่านจากโบด ความสัมพันธ์ PM กับ ζ และ overshoot แบนด์วิดท์กับความเร็ว ระบบเสถียรแบบมีเงื่อนไข ผลของหน่วงเวลา และฟังก์ชันความไว S T" },
      { slug: "nyquist", part: "frequency", short: "ไนควิสต์", title: "เกณฑ์เสถียรภาพของไนควิสต์ (Nyquist Criterion)", en: "Nyquist Stability Criterion", sym: "−1", prefix: "N",
        summary: "ทฤษฎีบทอาร์กิวเมนต์ เส้นทางไนควิสต์ Z = N + P วาดกราฟขั้วทีละขั้น จัดการขั้วบนแกน jω ตัวอย่างเสถียร ไม่เสถียร และมีเงื่อนไข อ่านมาร์จิน และเปรียบเทียบกับโบด" },
      { slug: "compensators", part: "design", short: "Lead · Lag", title: "ตัวชดเชย Lead, Lag และ Lag-Lead: ออกแบบด้วยโบดและรูทโลคัส", en: "Lead, Lag & Lag-Lead Compensators", sym: "α", prefix: "C",
        summary: "ตัวชดเชยเลื่อนเฟส (lead) ลดความผิดพลาดอยู่ตัว (lag) และรวมสองแบบ สูตรเลือก α และ T ขั้นตอนออกแบบทีละขั้นด้วยโบดและรูทโลคัส วงจรออปแอมป์และ RC จริง และข้อควรระวัง" },
      { slug: "pid", part: "design", short: "P · PI · PD · PID", title: "ตัวควบคุม P, PI, PD และ PID: โครงสร้าง ผลของแต่ละเทอม และการออกแบบ", en: "P, PI, PD & PID Controllers", sym: "PID", prefix: "P",
        summary: "โครงสร้างขนาน อุดมคติ และอนุกรม ผลของเทอม P I D ต่อ rise time overshoot และความผิดพลาดอยู่ตัว ความเกี่ยวข้องกับ lead/lag ออกแบบ PID ด้วยรูทโลคัสและโบด พร้อมแล็บ PID แบบโต้ตอบ" },
      { slug: "pid-tuning", part: "design", short: "จูน PID", title: "การจูน PID: Ziegler–Nichols, Cohen–Coon, IMC และเรื่องที่ใช้งานจริง", en: "PID Tuning & Practical Issues", sym: "ZN", prefix: "Z",
        summary: "จูนจากกราฟตอบสนองขั้นบันได (reaction curve) และเกนวิกฤต (ultimate gain) Cohen–Coon, Lambda/IMC ฟิลเตอร์อนุพันธ์ anti-windup setpoint weighting ตัวควบคุม 2 องศาอิสระ และ relay auto-tune" },
      { slug: "state-space", part: "modern", short: "ปริภูมิสถานะ", title: "ปริภูมิสถานะ (State-Space): สมการสถานะ รูปแบบมาตรฐาน และ e^{At}", en: "State-Space Representation", sym: "ẋ=Ax", prefix: "X",
        summary: "ตัวแปรสถานะ สมการสถานะและสมการเอาต์พุต จากสมการเชิงอนุพันธ์ วงจร และฟังก์ชันถ่ายโอน รูปแบบมาตรฐานควบคุมได้ สังเกตได้ และโมดัล คำตอบ e^{At} ขั้วคือค่าเฉพาะ G(s) = C(sI − A)⁻¹B + D" },
      { slug: "controllability-observability", part: "modern", short: "ควบคุมได้ · สังเกตได้", title: "ความสามารถควบคุมได้และสังเกตได้ (Controllability & Observability)", en: "Controllability & Observability", sym: "𝒞", prefix: "O",
        summary: "นิยาม เมทริกซ์ควบคุมได้และสังเกตได้ ทดสอบแบบ Kalman และ PBH การแยกส่วนของ Kalman ความเกี่ยวข้องกับการหักล้างขั้ว-ศูนย์ และ realization ที่น้อยที่สุด" },
      { slug: "state-feedback", part: "modern", short: "ป้อนกลับสถานะ", title: "ป้อนกลับสถานะ: วางขั้ว ตัวสังเกต และ LQR", en: "State Feedback, Observers & LQR", sym: "u=−Kx", prefix: "V",
        summary: "การวางขั้ว (pole placement) สูตร Ackermann ตัวสังเกตสถานะ Luenberger หลักการแยกส่วน การติดตามสัญญาณอ้างอิงและอินทิเกรเตอร์ LQR สมการริคคาติเบื้องต้น และตัวกรองคาลมานโดยย่อ" },
      { slug: "digital-control", part: "advanced", short: "ควบคุมดิจิทัล", title: "ระบบควบคุมดิจิทัล: การสุ่ม z-transform และ PID ดิจิทัล", en: "Digital Control", sym: "z", prefix: "Y",
        summary: "การสุ่มและ ZOH, aliasing, การแปลง z, ฟังก์ชันถ่ายโอนแบบไม่ต่อเนื่อง เสถียรภาพบนวงกลมหนึ่งหน่วย (Jury) การแปลงตัวควบคุม (Euler, Tustin) PID ดิจิทัล และการเลือกความถี่สุ่ม" },
      { slug: "nonlinear-robust", part: "advanced", short: "ไม่เชิงเส้น · ทนทาน", title: "ระบบไม่เชิงเส้นและการควบคุมแบบทนทาน", en: "Nonlinear & Robust Control", sym: "NL", prefix: "U",
        summary: "การอิ่มตัว dead-zone backlash ฟังก์ชันพรรณนา (describing function) ลิมิตไซเคิล ระนาบเฟส เสถียรภาพแบบลียาปูนอฟ sliding mode ความไม่แน่นอนของแบบจำลอง ความทนทาน และแนวคิด H∞" },
      { slug: "mechatronics", part: "applications", short: "เมคาทรอนิกส์", title: "ระบบควบคุมเมคาทรอนิกส์: เซนเซอร์ แอคชูเอเตอร์ เซอร์โว และคาสเคด", en: "Mechatronic Systems Control", sym: "M", prefix: "K",
        summary: "มอเตอร์ DC เซนเซอร์ (เอนโค้ดเดอร์ โพเทนชิโอมิเตอร์ IMU) ไดรเวอร์และ PWM ลูปกระแส-ความเร็ว-ตำแหน่งแบบคาสเคด เซอร์โวตำแหน่ง ชุดเกียร์ ความฝืด backlash และตัวอย่างจริง" },
      { slug: "robotics", part: "applications", short: "โรโบติกส์", title: "ระบบควบคุมโรโบติกส์: แขนกล หุ่นยนต์เคลื่อนที่ และการควบคุมข้อต่อ", en: "Robotics & Robot Control", sym: "θ", prefix: "A",
        summary: "จลนศาสตร์ตรงและผกผัน จาโคเบียน พลศาสตร์แขนกล (Euler–Lagrange) ควบคุมข้อต่อแบบ PD/PID ชดเชยแรงโน้มถ่วง computed torque การสร้างวิถี หุ่นยนต์ล้อ differential drive และการติดตามเส้นทาง" },
      { slug: "power-electronics-control", part: "applications", short: "สะพานสู่อิเล็กทรอนิกส์กำลัง", title: "ควบคุมตัวแปลงกำลัง: จากฟังก์ชันถ่ายโอนบั๊กคอนเวอร์เตอร์ ถึงตัวชดเชย Type II/III", en: "Control of Power Converters", sym: "DC", prefix: "H",
        summary: "แบบจำลองสัญญาณเล็กของบั๊กคอนเวอร์เตอร์ Gvd(s) โหมดแรงดันและโหมดกระแส เลือกความถี่ครอสโอเวอร์ ตัวชดเชย Type II และ Type III ด้วยออปแอมป์ เฟสมาร์จิน และเส้นทางสู่บทอิเล็กทรอนิกส์กำลัง" },
      { slug: "examples", part: "applications", short: "คลังตัวอย่าง", title: "คลังไอเดียระบบควบคุม 60+ ระบบ: ตั้งแต่เทอร์โมสตัทถึงโดรน", en: "Control Systems Examples Gallery", sym: "✦", tag: "ตารางและโจทย์โปรเจกต์",
        summary: "รวมระบบควบคุมรอบตัวพร้อมตัวแปรที่ควบคุม แอคชูเอเตอร์ เซนเซอร์ ชนิดตัวควบคุม และบทเรียนที่เกี่ยวข้อง ใช้เป็นโจทย์โปรเจกต์ ไอเดียสอน และแรงบันดาลใจ" },
    ],
  },
  {
    // Topic 12: Fourier series → harmonics in circuits → power electronics → measurement, with the harmonic lab
    // (assets/fs-core.js + fs-lab.js). Same series machinery as control-systems (parts, live(), formula index).
    slug: "fourier-series",
    title: "อนุกรมฟูเรียร์และการวิเคราะห์ฮาร์มอนิก",
    en: "Fourier Series & Harmonic Analysis",
    sym: "Σ",
    summary: "อนุกรมฟูเรียร์ทีละขั้นจนใช้งานจริง: หาสัมประสิทธิ์ สมมาตร สเปกตรัม พาร์เซวาล วิเคราะห์วงจรทีละฮาร์มอนิก THD PF และกำลังไฟฟ้า เรกติไฟเออร์ อินเวอร์เตอร์ PWM บั๊กคอนเวอร์เตอร์ การแก้ฮาร์มอนิก และ FFT พร้อมแล็บออสซิลโลสโคปและเครื่องวิเคราะห์กำลังไฟฟ้าเสมือน",
    fxHint: "พิมพ์ เช่น euler, a0, bn, odd, half-wave, parseval, gibbs, sinc, thd, pf, neutral, 6k±1, spwm, ripple, resonance, fft",
    parts: [
      { id: "math", n: 1, title: "คณิตศาสตร์ของอนุกรมฟูเรียร์", en: "The Mathematics", blurb: "จากคลื่นคาบสู่ผลรวมของไซน์: หาสัมประสิทธิ์ ใช้สมมาตรลดงาน อ่านสเปกตรัม และรู้ว่าอนุกรมลู่เข้าอย่างไร" },
      { id: "circuits", n: 2, title: "ฮาร์มอนิกในวงจรไฟฟ้า", en: "Harmonics in Circuits & Power", blurb: "ใช้ฟูเรียร์แก้วงจร คำนวณ RMS กำลัง THD และเพาเวอร์แฟกเตอร์เมื่อกระแสไม่ใช่ไซน์" },
      { id: "power-electronics", n: 3, title: "อิเล็กทรอนิกส์กำลัง", en: "Power Electronics", blurb: "ตัวแปลงกำลังทุกชนิดคือเครื่องสร้างฮาร์มอนิก: เรกติไฟเออร์ อินเวอร์เตอร์ PWM บั๊กคอนเวอร์เตอร์ และวิธีแก้" },
      { id: "lab", n: 4, title: "การวัดและแล็บ", en: "Measurement & Lab", blurb: "เครื่องมือวัดคำนวณฮาร์มอนิกอย่างไร และแล็บเสมือนสำหรับทดลอง วิเคราะห์ และแก้ปัญหาด้วยตัวเอง" },
    ],
    sub: [
      { slug: "introduction", part: "math", short: "ฟูเรียร์คืออะไร", title: "อนุกรมฟูเรียร์คืออะไร: ทุกคลื่นคาบคือผลรวมของไซน์", en: "What Is a Fourier Series?", sym: "∿", prefix: "F",
        summary: "สัญญาณคาบ ฮาร์มอนิก สเปกตรัม การสังเคราะห์และการวิเคราะห์ ทำไมวิศวกรไฟฟ้าต้องรู้ และแผนที่การเรียนทั้งชุด" },
      { slug: "coefficients", part: "math", short: "หา a₀ aₙ bₙ", title: "หาสัมประสิทธิ์ฟูเรียร์ทีละขั้น: ความตั้งฉากและสูตรออยเลอร์", en: "Finding the Fourier Coefficients", sym: "aₙ", prefix: "T",
        summary: "ความตั้งฉากของไซน์ สูตรออยเลอร์ a₀ aₙ bₙ อินทิกรัลที่ใช้บ่อย ขั้นตอน 6 ขั้น ตัวอย่างสี่เหลี่ยม พัลส์ ฟันเลื่อย สามเหลี่ยม เรียงกระแส และข้อผิดพลาดที่เจอบ่อย" },
      { slug: "symmetry", part: "math", short: "สมมาตร", title: "ทางลัดด้วยสมมาตร: ฟังก์ชันคู่ คี่ ครึ่งคลื่น เสี้ยวคลื่น และการเลื่อน", en: "Symmetry Shortcuts", sym: "±", prefix: "S",
        summary: "รู้ก่อนอินทิเกรตว่าพจน์ไหนเป็นศูนย์ สมมาตรครึ่งคลื่นกับฮาร์มอนิกคู่ เสี้ยวคลื่นของอินเวอร์เตอร์ การเลื่อนเวลา การตัดยอด และอนุกรมครึ่งช่วง" },
      { slug: "complex-spectrum", part: "math", short: "เชิงซ้อน · สเปกตรัม", title: "รูปเชิงซ้อน สเปกตรัมขนาด–เฟส และสมบัติของอนุกรมฟูเรียร์", en: "Complex Form & Spectrum", sym: "cₙ", prefix: "C",
        summary: "cₙ จากสูตรออยเลอร์ รูปแอมพลิจูด–เฟส สเปกตรัมด้านเดียวและสองด้าน พัลส์กับเอนเวโลป sinc สมบัติการเลื่อน อนุพันธ์ ปริพันธ์ และเฟเซอร์ของแต่ละฮาร์มอนิก" },
      { slug: "convergence-parseval", part: "math", short: "กิบส์ · พาร์เซวาล", title: "การลู่เข้า ปรากฏการณ์กิบส์ ทฤษฎีบทพาร์เซวาล และอัตราลดของฮาร์มอนิก", en: "Convergence, Gibbs & Parseval", sym: "Σ²", prefix: "P",
        summary: "เงื่อนไขดีริชเลต์ ค่าที่จุดกระโดด หูกิบส์ 9 % พาร์เซวาลกับค่า RMS และ THD ความเรียบกับอัตราลด 1/n 1/n² และควรรวมกี่ฮาร์มอนิกในงานจริง" },
      { slug: "waveform-table", part: "circuits", short: "ตารางรูปคลื่น", title: "ตารางอนุกรมฟูเรียร์ของรูปคลื่นในงานไฟฟ้าและอิเล็กทรอนิกส์กำลัง", en: "Fourier Series Table of Common Waveforms", sym: "⊓", prefix: "W",
        summary: "18 รูปคลื่นพร้อมอนุกรม RMS และ THD: สี่เหลี่ยม พัลส์ สามเหลี่ยม ฟันเลื่อย เรียงกระแส quasi-square six-step กระแส 6 พัลส์ SPWM คางหมู ไตรแอก ตัดยอด และริปเปิลตัวเหนี่ยวนำ" },
      { slug: "circuit-analysis", part: "circuits", short: "วิเคราะห์วงจร", title: "วิเคราะห์วงจรด้วยอนุกรมฟูเรียร์: ซูเปอร์โพซิชันทีละฮาร์มอนิก", en: "Circuit Analysis with Fourier Series", sym: "H(jnω)", prefix: "A",
        summary: "แยก คูณ H(jnω₀) แล้วรวม: สี่เหลี่ยมเข้า RC อินเวอร์เตอร์ป้อนโหลด RL ฟิลเตอร์ LC ของเรียงกระแส RLC คัดฮาร์มอนิก กำลังเฉลี่ยจากฮาร์มอนิก และข้อจำกัดของวิธี" },
      { slug: "power-harmonics", part: "circuits", short: "THD · PF · กำลัง", title: "กำลังไฟฟ้าเมื่อมีฮาร์มอนิก: RMS THD PF DPF P Q S D และมาตรฐาน IEEE 519", en: "Power, THD & Power Factor with Harmonics", sym: "THD", prefix: "H",
        summary: "True RMS THD TDD crest factor กำลังจริง Q₁ และกำลังความเพี้ยน D เพาเวอร์แฟกเตอร์ที่แก้ด้วยคาปาซิเตอร์ไม่ได้ K-factor ลำดับเฟสกับนิวทรัลร้อน แรงดันเพี้ยนที่ PCC และขีดจำกัด IEEE 519-2022" },
      { slug: "rectifiers", part: "power-electronics", short: "เรกติไฟเออร์", title: "ฮาร์มอนิกของวงจรเรียงกระแส: 1 เฟส 3 เฟส 6 พัลส์ 12 พัลส์ และตัวเก็บประจุ", en: "Rectifier Harmonics", sym: "6k±1", prefix: "R",
        summary: "ฝั่ง DC และฝั่ง AC ของบริดจ์ 1 เฟส บริดจ์ + ตัวเก็บประจุของ SMPS และ VFD กฎ h = kp ± 1 ช่วงทับซ้อน μ ไทริสเตอร์กับ cos α และการหักล้างฮาร์มอนิกด้วย 12 และ 18 พัลส์" },
      { slug: "inverters-pwm", part: "power-electronics", short: "อินเวอร์เตอร์ · PWM", title: "สเปกตรัมของอินเวอร์เตอร์: สี่เหลี่ยม quasi-square six-step SHE และ SPWM", en: "Inverter & PWM Spectra", sym: "m_f", prefix: "V",
        summary: "อินเวอร์เตอร์คลื่นสี่เหลี่ยม กำจัดฮาร์มอนิกด้วยมุม α six-step 3 เฟส SHE SPWM ไบโพลาร์และยูนิโพลาร์ mₐ m_f ตำแหน่งไซด์แบนด์ WTHD และผลต่อมอเตอร์" },
      { slug: "dc-dc-converters", part: "power-electronics", short: "บั๊ก · ริปเปิล · EMI", title: "ฟูเรียร์ในคอนเวอร์เตอร์ DC-DC: บั๊ก ริปเปิล ฟิลเตอร์ LC และ EMI", en: "DC-DC Converters: Ripple & EMI", sym: "D", prefix: "B",
        summary: "โหนดสวิตช์คือพัลส์ DC = DV_in ประมาณริปเปิลด้วยฮาร์มอนิกแรกเทียบสูตรจริง กระแสตัวเหนี่ยวนำ ตัวเก็บประจุอินพุต เอนเวโลปคางหมูกับ EMI และการเลือกความถี่สวิตช์" },
      { slug: "mitigation", part: "power-electronics", short: "แก้ฮาร์มอนิก", title: "แก้ปัญหาฮาร์มอนิก: รีแอกเตอร์ เรโซแนนซ์ คาปาซิเตอร์ดีจูน ฟิลเตอร์จูน ฟิลเตอร์แอกทีฟ และ PFC", en: "Harmonic Mitigation", sym: "LC", prefix: "M",
        summary: "รีแอกเตอร์ไลน์และโช้ก DC เรโซแนนซ์ขนาน h_r = √(S_sc/Q_c) คาปาซิเตอร์ดีจูน 7 % 14 % ออกแบบฟิลเตอร์จูนทีละขั้น 12 พัลส์ ฟิลเตอร์แอกทีฟ PFC และเช็กลิสต์แก้ปัญหาหน้างาน" },
      { slug: "dft-fft", part: "lab", short: "DFT · FFT", title: "จากอนุกรมฟูเรียร์สู่ DFT และ FFT: เครื่องวัดคำนวณฮาร์มอนิกอย่างไร", en: "From Fourier Series to DFT & FFT", sym: "X[k]", prefix: "D",
        summary: "สุ่มสัญญาณแล้วได้ cₙ ความละเอียดความถี่ อเลียสซิง การรั่วของสเปกตรัมและหน้าต่าง มาตรฐาน IEC 61000-4-7 การใช้ FFT บนสโคป และ Goertzel บนไมโครคอนโทรลเลอร์" },
      { slug: "analyzer-lab", part: "lab", short: "แล็บเสมือน", title: "แล็บวิเคราะห์ฮาร์มอนิก: ออสซิลโลสโคปเสมือน + เครื่องวิเคราะห์กำลังไฟฟ้า", en: "Harmonic Analyzer Lab (Virtual Oscilloscope & Power Analyzer)", sym: "▶", tag: "แล็บโต้ตอบ + ใบงาน 16 ชุด",
        summary: "สังเคราะห์และวิเคราะห์ฟูเรียร์ ป้อนคลื่นเข้าวงจรทีละฮาร์มอนิก และวัดโหลดจริง 10 แบบด้วยสโคปกับเครื่องวิเคราะห์กำลัง พร้อมแปลผลอัตโนมัติ วิธีคำนวณทีละขั้น ใบงาน และกรณีศึกษาหน้างาน" },
    ],
  },
  {
    // Topic 13: Power electronics — DC-DC converters, modeling & control, hardware, practice, with the switching-level
    // converter lab (assets/pe-sim.js + pe-lab.js). Same series machinery as control-systems (parts, live(), formula index).
    slug: "power-electronics",
    enSlug: "en/power-electronics",
    title: "อิเล็กทรอนิกส์กำลัง",
    en: "Power Electronics",
    sym: "⚡",
    summary: "วงจรแปลงผัน DC-DC บั๊ก บูสต์ บั๊ก-บูสต์ ชุค ตั้งแต่ volt-second balance ถึงแบบจำลองสัญญาณเล็ก ออกแบบตัวชดเชย Type II/III peak current mode ควบคุมด้วยออปแอมป์และไมโครคอนโทรลเลอร์ ตัวสังเกต AI ออกแบบตัวเหนี่ยวนำ แหล่งจ่ายทดสอบ SMPS เทคนิคหน้างาน วิเคราะห์อาการเสีย พร้อมแล็บจำลองคอนเวอร์เตอร์",
    fxHint: "พิมพ์ เช่น duty, ripple, volt-second, dcm, rhp, gvd, type iii, k-factor, slope, tustin, observer, air gap, bulk capacitor, mppt",
    parts: [
      { id: "dc-dc", n: 1, title: "วงจรแปลงผัน DC-DC", en: "DC-DC Converters", blurb: "บั๊ก บูสต์ บั๊ก-บูสต์ และชุค ตั้งแต่ volt-second balance ริปเปิล CCM/DCM ความเค้น การสูญเสีย จนถึงฟังก์ชันถ่ายโอนและตัวอย่างออกแบบ" },
      { id: "control", n: 2, title: "การควบคุมและตัวชดเชย", en: "Modeling & Control", blurb: "แบบจำลองสัญญาณเล็ก ออกแบบตัวชดเชย Type II/III ควบคุมด้วยออปแอมป์และไมโครคอนโทรลเลอร์ ตัวสังเกตสถานะ และ AI ช่วยควบคุม" },
      { id: "hardware", n: 3, title: "ออกแบบฮาร์ดแวร์", en: "Hardware Design", blurb: "พันตัวเหนี่ยวนำ เลือกแหล่งจ่ายทดสอบ เลือกชิปควบคุมและไมโครคอนโทรลเลอร์ และภาพรวมแหล่งจ่ายไฟสวิตชิ่ง" },
      { id: "practice", n: 4, title: "ภาคปฏิบัติและแล็บ", en: "Practice & Lab", blurb: "เทคนิคหน้างาน การวัด การ bring-up งานบำรุงรักษา วิเคราะห์อาการเสีย และแล็บจำลองคอนเวอร์เตอร์พร้อมใบงาน" },
      BUCK_LOOP_PART, // src/topics-buck-loop.mjs (added at the end, so the numbers of the other pages do not move)
    ],
    sub: [
      { slug: "buck-converter", part: "dc-dc", short: "บั๊ก", title: "บั๊กคอนเวอร์เตอร์ (Buck Converter): หลักการ สูตร ริปเปิล CCM/DCM การออกแบบ และฟังก์ชันถ่ายโอน", en: "Buck Converter", sym: "↓V", prefix: "B",
        summary: "วงจรลดแรงดัน: volt-second balance V_o = DV_in ริปเปิลกระแสและแรงดัน ขอบ CCM/DCM ความเค้นของอุปกรณ์ การสูญเสีย G_vd(s) และตัวอย่างออกแบบ 24 V → 12 V" },
      { slug: "buck-ccm-analysis", part: "dc-dc", short: "บั๊ก CCM · หา D", title: "บั๊กคอนเวอร์เตอร์โหมด CCM: ไล่วงจรทีละขั้นเพื่อหาดิวตี้ไซเคิล D = Vo/Vin พร้อมค่าแฝงและแล็บรูปคลื่น", en: "Buck in CCM: Duty-Cycle Derivation", sym: "D", prefix: "H",
        summary: "ไล่วงจรช่วงสวิตช์ ON และ OFF ด้วย KVL/KCL หา volt-second balance charge balance ริปเปิล ขอบเขต CCM/DCM และดิวตี้ที่ต้องใช้เมื่อมี Rds(on) DCR และ Vf พร้อมแล็บรูปคลื่นเทียบทฤษฎีกับซิมูเลชันสวิตชิ่ง" },
      { slug: "buck-dcm-analysis", part: "dc-dc", short: "บั๊ก DCM · หา D", title: "บั๊กคอนเวอร์เตอร์โหมด DCM: ไล่วงจรสามช่วงเวลาเพื่อหาดิวตี้ไซเคิลจากโหลด M = 2/(1+√(1+4K/D²))", en: "Buck in DCM: Three-Interval Analysis", sym: "D₃", prefix: "J",
        summary: "ช่วง D₁ D₂ D₃ กระแสพีก ipk หา D₂ จาก volt-second สมการกำลังสองของ M สูตร M(D,K) และดิวตี้ที่ต้องใช้ D = M√(K/(1−M)) ทำไมแรงดันขาออกสูงขึ้นเมื่อไร้โหลด กราฟดิวตี้เทียบโหลด และแล็บ" },
      { slug: "buck-averaged-model", part: "dc-dc", short: "แบบจำลองเฉลี่ย", title: "แบบจำลองบั๊กด้วยการเฉลี่ยสถานะ (State-Space Averaging): จากสวิตช์ ON/OFF สู่สเตตสเปซสัญญาณเล็กทีละขั้น", en: "Buck Averaged Model & State Space", sym: "x̂", prefix: "X",
        summary: "เขียนสมการสถานะช่วง ON และ OFF เฉลี่ยกระแสตัวเหนี่ยวนำและแรงดันตัวเก็บประจุตลอดคาบ หาจุดทำงาน DC แล้วรบกวนด้วยสัญญาณเล็ก ได้เมทริกซ์ A B C E พร้อมแล็บสร้างสเตตสเปซเองและแล็บเทียบแบบจำลองเฉลี่ยกับสวิตชิ่งจริง" },
      { slug: "buck-transfer-functions", part: "dc-dc", short: "ฟังก์ชันถ่ายโอนทุกแบบ", title: "ฟังก์ชันถ่ายโอนของบั๊กทุกคู่อินพุต–เอาต์พุต: Gvd Gvg Zout Zin GiLd พร้อมที่มาและเครื่องวัดสัญญาณเล็กเสมือน", en: "Buck Transfer Functions", sym: "G(s)", prefix: "T",
        summary: "ตาราง 12 ฟังก์ชันจากอินพุต d̂ v̂g îx ไปเอาต์พุต v̂o îL îC îg ที่มาด้วย C(sI−A)⁻¹B+E รูปปิดแม่นยำเมื่อมี DCR และ ESR ผลของ ESR zero DCM แบบอันดับหนึ่ง และเครื่องวัดสัญญาณเล็กเสมือนที่ฉีดไซน์ใส่สวิตชิ่งจริงแล้วเทียบกับทฤษฎี" },
      { slug: "buck-design-lab", part: "dc-dc", short: "ออกแบบ · โปรแกรมโหลด", title: "ออกแบบและทดสอบบั๊กคอนเวอร์เตอร์ครบวงจร: เลือกแรงดันอินพุต ไดโอด ตัวเหนี่ยวนำ ตัวเก็บประจุ และโปรแกรมโหลดหลายสภาวะ", en: "Buck Design Lab & Load Program", sym: "Ω", prefix: "D", tag: "แล็บโต้ตอบ + โปรแกรมโหลด",
        summary: "ขั้นตอนออกแบบ 8 ขั้น คัดเลือกไดโอด 10 แบบ ตัวเหนี่ยวนำ 22 แบบ ตัวเก็บประจุ 10 แบบ MOSFET 6 แบบ กำหนดโปรแกรมโหลดเป็นช่วงๆ กี่โอห์มนานเท่าไร ดูแรงดันและกระแสแบบเรียลไทม์ ตรวจความเค้น ความสูญเสีย การอิ่มตัว และกราฟศักยภาพการจ่ายกระแส" },
      { slug: "boost-converter", part: "dc-dc", short: "บูสต์", title: "บูสต์คอนเวอร์เตอร์ (Boost Converter): สูตร ขีดจำกัดอัตราขยาย RHP zero และการออกแบบ", en: "Boost Converter", sym: "↑V", prefix: "U",
        summary: "วงจรเพิ่มแรงดัน 1/(1−D) ความต้านทานแฝงจำกัดอัตราขยาย ริปเปิลและ ESR ขอบ DCM อันตรายเมื่อไร้โหลด RHP zero และตัวอย่าง 24 V → 48 V" },
      { slug: "buck-boost-converter", part: "dc-dc", short: "บั๊ก-บูสต์", title: "บั๊ก-บูสต์คอนเวอร์เตอร์: แบบกลับขั้ว แบบ 4 สวิตช์ และการเลือกโทโพโลยี", en: "Buck-Boost Converter", sym: "±V", prefix: "W",
        summary: "บั๊ก-บูสต์กลับขั้ว −D/(1−D) ความเค้น V_in + |V_o| RHP zero บั๊ก-บูสต์ 4 สวิตช์แบบไม่กลับขั้ว และตารางเลือกระหว่าง SEPIC Ćuk และ flyback" },
      { slug: "cuk-converter", part: "dc-dc", short: "ชุค (Ćuk)", title: "ชุคคอนเวอร์เตอร์ (Ćuk Converter): ตัวเก็บประจุคัปปลิ้ง การออกแบบ การหน่วง และ zero ripple", en: "Ćuk Converter", sym: "Ć", prefix: "K",
        summary: "ถ่ายโอนพลังงานผ่านตัวเก็บประจุ C1 สมการออกแบบ L1 L2 C1 ไดนามิกอันดับสี่และการหน่วง coupled inductor กับกระแสริปเปิลเกือบศูนย์" },
      { slug: "small-signal-model", part: "control", short: "แบบจำลองสัญญาณเล็ก", title: "แบบจำลองสัญญาณเล็กของคอนเวอร์เตอร์ DC-DC: State-Space Averaging และฟังก์ชันถ่ายโอน", en: "Small-Signal Modeling", sym: "Gvd", prefix: "S",
        summary: "เฉลี่ยสถานะตลอดคาบแล้ว linearize ได้ G_vd G_vg Z_out ตารางฟังก์ชันถ่ายโอนของบั๊ก บูสต์ บั๊ก-บูสต์ PWM gain ลูปเกน และเกณฑ์ฟิลเตอร์ขาเข้าของ Middlebrook" },
      { slug: "compensator-design", part: "control", short: "ออกแบบตัวชดเชย", title: "ออกแบบตัวชดเชย Type I II III ด้วยวิธี k-factor และ Peak Current Mode กับ Slope Compensation", en: "Compensator Design", sym: "Type III", prefix: "C",
        summary: "เป้าหมายลูป เฟสมาร์จิน ขีดจำกัดความถี่ครอสโอเวอร์ สูตรค่า R C ของ Type II/III ด้วย k-factor ตัวอย่างบั๊กที่ตรวจด้วย python-control และ peak current mode" },
      { slug: "analog-control", part: "control", short: "ควบคุมแบบอนาล็อก", title: "ควบคุมคอนเวอร์เตอร์แบบอนาล็อกด้วยออปแอมป์: PWM, Error Amplifier, วัดกระแส, TL494, UC3843", en: "Analog Control with Op-Amps", sym: "op-amp", prefix: "A",
        summary: "สร้าง PWM ด้วยออปแอมป์ล้วน error amplifier การเลือกออปแอมป์ วิธีวัดกระแส 4 แบบ ชิปคลาสสิก TL494 UC384x TL431 + optocoupler และเช็กลิสต์" },
      { slug: "digital-control", part: "control", short: "ควบคุมแบบดิจิทัล", title: "ควบคุมคอนเวอร์เตอร์ DC-DC แบบดิจิทัล: ADC, DPWM, Limit Cycle, Tustin และโค้ด PI", en: "Digital Control", sym: "z⁻¹", prefix: "Z",
        summary: "จังหวะสุ่มสัญญาณ ดีเลย์ ความละเอียด DPWM กับ limit cycle แปลงตัวชดเชยด้วย Tustin โค้ด PI พร้อม anti-windup การป้องกันในฮาร์ดแวร์ และขั้นตอน bring-up" },
      { slug: "observers", part: "control", short: "ตัวสังเกตกระแส", title: "ตัวสังเกตกระแสและสถานะ (Observer) ในคอนเวอร์เตอร์ และการเฝ้าสังเกตสภาวะแวดล้อม", en: "Observers & Condition Monitoring", sym: "x̂", prefix: "O",
        summary: "Luenberger observer ประมาณ i_L disturbance observer ประมาณกระแสโหลดเพื่อ feedforward Kalman filter ข้อควรระวัง และการเฝ้าสังเกต V_in อุณหภูมิ ESR และการอิ่มตัว" },
      { slug: "ai-control", part: "control", short: "AI ช่วยควบคุม", title: "AI ช่วยควบคุมและวินิจฉัยคอนเวอร์เตอร์: ปรับจูนอัตโนมัติ RL วินิจฉัยจากรูปคลื่น และ LLM", en: "AI-Assisted Control & Diagnosis", sym: "AI",
        summary: "แบ่งชั้นให้ปลอดภัย ลูปเร็วต้องเชิงกำหนด AI อยู่ชั้นกำกับ ปรับจูนอัตโนมัติ RL วินิจฉัยความผิดพลาดจากรูปคลื่น บำรุงรักษาเชิงพยากรณ์ และใช้ LLM เป็นผู้ช่วยออกแบบ" },
      { slug: "inductor-design", part: "hardware", short: "ออกแบบตัวเหนี่ยวนำ", title: "ออกแบบและพันตัวเหนี่ยวนำกำลัง: เลือกแกน จำนวนรอบ ช่องอากาศ ลวด และการสูญเสีย", en: "Power Inductor Design", sym: "N²A_L", prefix: "L",
        summary: "สมการ L = N²A_L ความหนาแน่นฟลักซ์ area product ขั้นตอนออกแบบพร้อมตัวเลข skin depth Steinmetz เลือกวัสดุแกน และวิธีวัด L กับกระแสอิ่มตัวในแล็บ" },
      { slug: "test-power-sources", part: "hardware", short: "แหล่งจ่ายทดสอบ", title: "แหล่งจ่ายไฟสำหรับทดสอบวงจร: แบตเตอรี่ ไฟบ้าน 220 V ผ่านเรกติไฟเออร์ และโซลาร์เซลล์", en: "Test Power Sources", sym: "⚡", prefix: "V",
        summary: "กฎทองของการทดสอบ แบตเตอรี่ 3 ชนิด คำนวณตัวเก็บประจุหลังบริดจ์ inrush ฟิวส์ หม้อแปลงแยกขด แบบจำลองแผงโซลาร์ MPPT และตารางเลือกแหล่งจ่าย" },
      { slug: "controller-selection", part: "hardware", short: "เลือกชิปควบคุม", title: "เลือกชิปควบคุมและไมโครคอนโทรลเลอร์สำหรับคอนเวอร์เตอร์: รุ่นปัจจุบันและรุ่นที่ไม่ตกยุค", en: "Controller & MCU Selection", sym: "IC",
        summary: "กรอบการตัดสินใจ ชิปอนาล็อกคลาสสิก TL494 SG3525 UC3843 TL431 ชิปรุ่นปัจจุบัน MCU C2000 STM32G4 dsPIC33 gate driver และคำเตือนเรื่องของปลอม" },
      { slug: "switching-power-supply", part: "hardware", short: "แหล่งจ่ายสวิตชิ่ง", title: "แหล่งจ่ายไฟสวิตชิ่ง (SMPS): Flyback Forward Bridge LLC PFC และมาตรฐานความปลอดภัย", en: "Switching Power Supply (SMPS)", sym: "SMPS", prefix: "F",
        summary: "โครงสร้างแหล่งจ่ายต่อไฟบ้าน EMI filter PFC ตระกูลวงจรแยกฉนวน ขั้นตอนออกแบบ flyback 7 ขั้น มาตรฐาน IEC 62368-1 และ CISPR 32" },
      { slug: "engineering-techniques", part: "practice", short: "เทคนิคหน้างาน", title: "เทคนิคเชิงช่างและวิศวกรรมสำหรับวงจรสวิตชิ่ง: Layout, Snubber, การวัด, Bode, Bring-up และงานประจำ", en: "Engineering Techniques & Routine Work", sym: "⚙",
        summary: "hot loop และ layout ออกแบบ RC snubber วัดด้วยสโคปให้ถูก วัดลูปเกนจริง ขั้นตอน bring-up 7 ขั้น ตารางงานบำรุงรักษา และกฎจากประสบการณ์" },
      { slug: "troubleshooting", part: "practice", short: "วิเคราะห์อาการเสีย", title: "วิเคราะห์อาการเสียของคอนเวอร์เตอร์และแหล่งจ่ายไฟสวิตชิ่ง: อาการ สาเหตุ วิธีตรวจ", en: "Troubleshooting", sym: "⚠",
        summary: "วิธีคิดแบบเป็นระบบ ตาราง 17 อาการ เช่น ไม่มีเอาต์พุต hiccup แกว่ง เสียงหอน MOSFET ระเบิด แกนอิ่มตัว ริปเปิลสูง EMI และวิธีฝึกด้วยซิมูเลเตอร์" },
      { slug: "converter-lab", part: "practice", short: "แล็บจำลอง", title: "แล็บจำลองคอนเวอร์เตอร์ DC-DC: ออสซิลโลสโคป ฟังก์ชันเจนเนอเรเตอร์ แหล่งจ่าย โหลด และคำนวณตัวเหนี่ยวนำ", en: "DC-DC Converter Simulator Lab", sym: "▶", tag: "แล็บโต้ตอบ + ใบงาน 10 ชุด",
        summary: "ซิมูเลเตอร์ระดับการสวิตช์ของบั๊ก บูสต์ บั๊ก-บูสต์ ชุค กับแบตเตอรี่ ไฟบ้าน โซลาร์ โหลด 3 แบบ ตัวควบคุม 4 โหมด สโคป 2 ช่อง ฟังก์ชันเจนฯ คำนวณ L และใบงาน 10 ชุด" },
      ...BUCK_LOOP_SUB,
    ],
  },
  {
    // Topic 14: Solar PV system design — from the cell to rooftop, battery, air conditioning, solar farms and farming,
    // with the design calculators in assets/pv-calc.js. Same series machinery as power-electronics (parts, live(), formula index).
    slug: "solar-pv",
    title: "ออกแบบระบบโซลาร์เซลล์",
    en: "Solar PV System Design",
    sym: "☀",
    summary: "ออกแบบและใช้งานโซลาร์เซลล์ครบวงจร ตั้งแต่เส้นโค้ง I-V เลือกแผง แสงอาทิตย์ในไทย ระบบ on-grid off-grid hybrid ออกแบบสตริง สายไฟและการป้องกัน แบตเตอรี่ คาดการณ์พลังงานและความคุ้มค่า พยากรณ์ล่วงหน้า MPPT อินเวอร์เตอร์ เลือกตัวควบคุม โซลาร์จ่ายแอร์ โซลาร์ฟาร์ม ปั๊มน้ำเพื่อการเกษตร งานติดตั้งและบำรุงรักษา พร้อมเครื่องคำนวณออกแบบฟรี",
    fxHint: "พิมพ์ เช่น voc, string, psh, pr, kwh, dod, btu, mppt, lcoe, irr, ระยะคืนทุน, แรงดันตก, ปั๊มน้ำ",
    parts: [
      { id: "basics", n: 1, title: "พื้นฐานและการเลือกแผง", en: "Fundamentals & Modules", blurb: "เซลล์แสงอาทิตย์ทำงานอย่างไร เส้นโค้ง I-V ผลของแสงและอุณหภูมิ แสงอาทิตย์ในไทย มุมเอียง เงาบัง และการเลือกแผงจากดาต้าชีต" },
      { id: "system", n: 2, title: "ออกแบบระบบและการจ่ายไฟ", en: "System Design & Grid Connection", blurb: "เลือกชนิดระบบ ขนานไฟกับ กฟภ./กฟน. ออกแบบสตริงให้เข้ากับอินเวอร์เตอร์ สายไฟ อุปกรณ์ป้องกัน กราวด์ และแบตเตอรี่" },
      { id: "forecast", n: 3, title: "คาดการณ์ล่วงหน้าและความคุ้มค่า", en: "Prediction & Economics", blurb: "คำนวณพลังงานที่จะผลิตได้ก่อนติดตั้ง เลือกขนาดจากบิลค่าไฟ ระยะคืนทุน NPV IRR LCOE และพยากรณ์กำลังผลิตรายชั่วโมงถึงรายวัน" },
      { id: "power-electronics", n: 4, title: "อิเล็กทรอนิกส์กำลังในระบบโซลาร์", en: "Power Electronics for PV", blurb: "MPPT อินเวอร์เตอร์เชื่อมกริด PLL การควบคุมกระแส anti-islanding และการเลือกตัวควบคุม ชิป และ MCU ที่ทันสมัยแต่ไม่ตกยุค" },
      { id: "applications", n: 5, title: "งานประยุกต์และภาคปฏิบัติ", en: "Applications & Practice", blurb: "โซลาร์จ่ายแอร์ โซลาร์ฟาร์ม ปั๊มน้ำและเกษตร งานติดตั้ง ทดสอบ บำรุงรักษา วิเคราะห์อาการเสีย และเครื่องมือออกแบบออนไลน์" },
    ],
    sub: [
      { slug: "pv-cell", part: "basics", short: "เซลล์และเส้น I-V", title: "เซลล์แสงอาทิตย์ทำงานอย่างไร: เส้นโค้ง I-V แบบจำลองไดโอด STC NOCT และผลของอุณหภูมิ", en: "How a Solar Cell Works: I-V Curve", sym: "I-V", prefix: "P",
        summary: "รอยต่อ p-n กับแสง แบบจำลองไดโอดเดี่ยว Isc Voc MPP fill factor ประสิทธิภาพ STC กับ NOCT สัมประสิทธิ์อุณหภูมิ บายพาสไดโอด พร้อมแล็บเส้นโค้ง I-V และเงาบัง" },
      { slug: "solar-resource", part: "basics", short: "แสงอาทิตย์ · มุม · เงา", title: "แสงอาทิตย์ในประเทศไทย: ความเข้มแสง ชั่วโมงแดดสูงสุด มุมเอียง ทิศ และเงาบัง", en: "Solar Resource, Orientation & Shading", sym: "PSH", prefix: "R",
        summary: "GHI DNI DHI POA ชั่วโมงแดดสูงสุด (PSH) ข้อมูลแสงของไทย ตำแหน่งดวงอาทิตย์ มุมเอียงและทิศที่เหมาะ ระยะห่างแถวกันเงา และวิธีประเมินเงาบังหน้างาน" },
      { slug: "panel-selection", part: "basics", short: "เลือกแผง", title: "เลือกแผงโซลาร์เซลล์: PERC TOPCon HJT Back-contact Bifacial อ่านดาต้าชีต และมาตรฐาน", en: "Choosing Solar Panels", sym: "Wp", prefix: "M",
        summary: "เทคโนโลยีเซลล์ปัจจุบัน half-cut multi-busbar bifacial อ่านดาต้าชีตทุกบรรทัด tolerance การเสื่อม ประกัน มาตรฐาน IEC 61215 61730 มอก. และเช็กลิสต์เลือกซื้อ" },
      { slug: "system-types", part: "system", short: "ชนิดระบบ · ขนานไฟ", title: "ระบบโซลาร์ On-grid Off-grid Hybrid และการขนานไฟกับ กฟภ. กฟน.", en: "System Types & Grid Connection", sym: "⇄", prefix: "S",
        summary: "เปรียบเทียบ on-grid off-grid hybrid และระบบ DC ตรง zero export net billing ขั้นตอนขออนุญาต กฟภ. กฟน. กกพ. ท้องถิ่น และการเลือกระบบตามรูปแบบการใช้ไฟ" },
      { slug: "string-sizing", part: "system", short: "ออกแบบสตริง", title: "ออกแบบสตริงและจับคู่อินเวอร์เตอร์: Voc ตอนหนาว ช่วง MPPT กระแส และ DC/AC ratio", en: "String Sizing & Inverter Matching", sym: "Ns", prefix: "D",
        summary: "คำนวณจำนวนแผงต่ออนุกรมสูงสุดต่ำสุด สตริงขนานต่อ MPPT ตรวจกระแส Isc DC/AC ratio และ clipping พร้อมเครื่องคำนวณและตัวอย่างระบบ 5 kW 10 kW และ 100 kW" },
      { slug: "wiring-protection", part: "system", short: "สายไฟ · ป้องกัน", title: "สายไฟ ฟิวส์ เบรกเกอร์ SPD กราวด์ และการต่อเข้าตู้ไฟ สำหรับระบบโซลาร์", en: "Wiring, Protection & Earthing", sym: "⏚", prefix: "W",
        summary: "สาย PV1-F ขั้วต่อ MC4 แรงดันตก ฟิวส์สตริง DC isolator SPD Type 1/2 RCD Type A/B กราวด์และ equipotential bonding การต่อเข้าตู้ไฟบ้าน ไฟไหม้ DC และ rapid shutdown" },
      { slug: "battery-storage", part: "system", short: "แบตเตอรี่", title: "แบตเตอรี่สำหรับโซลาร์: LiFePO4 ขนาด kWh DoD C-rate BMS และระบบสำรองไฟ", en: "Battery Storage for PV", sym: "kWh", prefix: "B",
        summary: "เคมีแบตเตอรี่ LFP NMC ตะกั่วกรด โซเดียมไอออน ขนาดตามพลังงานกลางคืนและวันสำรอง DoD C-rate อายุรอบ BMS ระบบ 48 V กับ high voltage ความปลอดภัย และความคุ้มค่า" },
      { slug: "energy-yield", part: "forecast", short: "คาดการณ์พลังงาน", title: "คาดการณ์พลังงานที่ผลิตได้: Performance Ratio ห่วงโซ่การสูญเสีย และ kWh/kWp ในไทย", en: "Energy Yield Prediction", sym: "PR", prefix: "E",
        summary: "สมการพลังงาน E = P·H·PR แยกการสูญเสียทีละขั้น อุณหภูมิ ฝุ่น สาย อินเวอร์เตอร์ clipping การเสื่อมรายปี P50 P90 รายเดือน และการใช้ PVGIS PVsyst SAM" },
      { slug: "load-sizing", part: "forecast", short: "ขนาดจากบิลค่าไฟ", title: "เลือกขนาดระบบจากบิลค่าไฟและโปรไฟล์โหลด: ใช้เองกลางวัน ส่งคืนกริด และแบตเตอรี่", en: "Sizing from Bills & Load Profile", sym: "kWp", prefix: "L",
        summary: "อ่านบิลค่าไฟ แยกโหลดกลางวันกลางคืน self-consumption self-sufficiency โปรไฟล์บ้าน ร้านค้า โรงงาน TOU ความต้องการพลังไฟฟ้า และตัวอย่างเลือกขนาด 3 กรณี" },
      { slug: "economics", part: "forecast", short: "ความคุ้มค่า", title: "ความคุ้มค่าของโซลาร์เซลล์: ระยะคืนทุน NPV IRR LCOE และการวิเคราะห์ความไว", en: "Economics: Payback, NPV, IRR, LCOE", sym: "฿", prefix: "F",
        summary: "ต้นทุนระบบ ผลประหยัดรายปี ระยะคืนทุนอย่างง่ายและคิดลด NPV IRR LCOE ค่าเสื่อม การเปลี่ยนอินเวอร์เตอร์ ภาษีและสินเชื่อ และการวิเคราะห์ความไวพร้อมเครื่องคำนวณ" },
      { slug: "forecasting-monitoring", part: "forecast", short: "พยากรณ์ · เฝ้าติดตาม", title: "พยากรณ์กำลังผลิตโซลาร์ล่วงหน้าและการเฝ้าติดตาม: clear-sky พยากรณ์อากาศ ML และตรวจจับความผิดปกติ", en: "PV Forecasting & Monitoring", sym: "ŷ", prefix: "A",
        summary: "ระยะพยากรณ์นาทีถึงวัน แบบจำลอง clear-sky persistence NWP ดาวเทียม machine learning ตัวชี้วัด MAE RMSE skill score ระบบเฝ้าติดตาม KPI และตรวจจับความผิดปกติอัตโนมัติ" },
      { slug: "mppt", part: "power-electronics", short: "MPPT", title: "MPPT ติดตามจุดกำลังสูงสุด: P&O Incremental Conductance เงาบังบางส่วน และ Global MPPT", en: "Maximum Power Point Tracking", sym: "MPP", prefix: "T",
        summary: "ทำไมต้องมีคอนเวอร์เตอร์ระหว่างแผงกับโหลด จุดทำงานกับความต้านทาน P&O InC ขนาดก้าว ความถี่ ประสิทธิภาพ MPPT เงาบังกับหลายยอด global scan และโค้ดตัวอย่าง พร้อมซิมูเลเตอร์" },
      { slug: "pv-inverter", part: "power-electronics", short: "อินเวอร์เตอร์", title: "อินเวอร์เตอร์โซลาร์: โครงสร้าง Boost + H-bridge PLL ควบคุมกระแสกริด Anti-islanding และมาตรฐาน", en: "PV Inverters & Grid-Tie Control", sym: "DC→AC", prefix: "V",
        summary: "string micro optimizer central โครงสร้างสองขั้น DC-link SPWM ฟิลเตอร์ L LCL PLL ควบคุมกระแสแบบ PR และ dq anti-islanding grid code ride-through Volt-VAR และฮาร์มอนิก" },
      { slug: "controller-selection", part: "power-electronics", short: "เลือกตัวควบคุม", title: "เลือกตัวควบคุมโซลาร์: ชาร์จคอนโทรลเลอร์ อินเวอร์เตอร์ ชิป และ MCU รุ่นปัจจุบันกับรุ่นที่แข็งแกร่งไม่ตกยุค", en: "Choosing Solar Controllers, Chips & MCUs", sym: "IC", prefix: "C",
        summary: "PWM กับ MPPT ชาร์จคอนโทรลเลอร์ เกณฑ์เลือกอินเวอร์เตอร์ on-grid hybrid ชิป MPPT ชาร์จเจอร์ gate driver MCU C2000 STM32G4 dsPIC33 ESP32 การสื่อสาร Modbus CAN และการวางแผนไม่ให้ตกยุค" },
      { slug: "solar-air-conditioner", part: "applications", short: "โซลาร์จ่ายแอร์", title: "โซลาร์เซลล์จ่ายแอร์: คำนวณ BTU เป็น kW ขนาดแผง แอร์อินเวอร์เตอร์ แอร์ DC/AC ไฮบริด และกระแสกระชาก", en: "Solar Power for Air Conditioning", sym: "❄", prefix: "H",
        summary: "ภาระความเย็น BTU COP EER SEER แอร์เบอร์ 5 กำลังไฟจริงตลอดวัน ทำไมแอร์กับโซลาร์เข้ากันดี วิธีต่อแบบ on-grid hybrid และแอร์โซลาร์ DC การเลือกขนาดและตัวอย่าง" },
      { slug: "solar-farm", part: "applications", short: "โซลาร์ฟาร์ม", title: "ออกแบบโซลาร์ฟาร์ม: ผังแผง ระยะห่างแถว GCR Tracker อินเวอร์เตอร์ หม้อแปลง และการเชื่อมต่อระบบ", en: "Utility-Scale Solar Farm Design", sym: "MW", prefix: "G",
        summary: "ขั้นตอนพัฒนาโครงการ เลือกที่ดิน ผังและ GCR fixed tilt กับ single-axis tracker bifacial central กับ string inverter MV สถานีไฟฟ้า SCADA grid code โซลาร์ลอยน้ำ และพลังงานต่อไร่" },
      { slug: "solar-agriculture", part: "applications", short: "ปั๊มน้ำ · เกษตร", title: "โซลาร์เพื่อการเกษตร: ปั๊มน้ำโซลาร์ คำนวณ Head และอัตราไหล Agrivoltaics และฟาร์มอัจฉริยะ", en: "Solar Pumping & Agrivoltaics", sym: "Q·H", prefix: "K",
        summary: "ความต้องการน้ำของพืช กำลังปั๊ม ρgQH หัวสูบรวม ปั๊ม DC บัสเลส ปั๊ม AC ผ่าน VFD ถังเก็บน้ำแทนแบตเตอรี่ โซลาร์ร่วมกับเกษตร โรงเรือน ฟาร์มปศุสัตว์และประมง และ IoT" },
      { slug: "installation-maintenance", part: "applications", short: "ติดตั้ง · บำรุงรักษา", title: "ติดตั้ง ทดสอบ ส่งมอบ และบำรุงรักษาระบบโซลาร์: IEC 62446 I-V tracer ภาพความร้อน และวิเคราะห์อาการเสีย", en: "Installation, Commissioning & O&M", sym: "✓", prefix: "I",
        summary: "หลังคาและโครงยึด ขั้นตอนติดตั้งปลอดภัย การทดสอบก่อนจ่ายไฟ Voc Isc ฉนวน I-V curve ภาพถ่ายความร้อน ล้างแผง ตารางบำรุงรักษา และตารางอาการเสีย 20 แบบ" },
      { slug: "design-lab", part: "applications", short: "เครื่องมือออกแบบ", title: "เครื่องมือออกแบบระบบโซลาร์ออนไลน์: สตริง พลังงาน แบตเตอรี่ แอร์ ปั๊มน้ำ สายไฟ และความคุ้มค่า", en: "Solar PV Design Calculator", sym: "▶", tag: "เครื่องคำนวณ 9 ตัว",
        summary: "รวมเครื่องคำนวณทุกตัวในหน้าเดียว: แล็บเส้น I-V ขนาดจากบิล ออกแบบสตริง คาดการณ์พลังงาน แบตเตอรี่ แอร์ ปั๊มน้ำ แรงดันตก และความคุ้มค่า พร้อมใบงานฝึกออกแบบ" },
    ],
  },
  {
    // Topic 15: Home EV charging — portable (Mode 2) "slow" charging from a house socket, the home wallbox (Mode 3),
    // the house wiring behind it, and how solar PV, air conditioning and the car share one supply. Tools in assets/ev-calc.js.
    slug: "ev-charging",
    title: "ระบบชาร์จรถยนต์ไฟฟ้าที่บ้าน",
    en: "Home EV Charging",
    sym: "🔌",
    summary: "ชาร์จช้าด้วยสายชาร์จพกพาจากเต้ารับบ้าน (Mode 2) กับชาร์จเร็วที่บ้านด้วยวอลล์บ็อกซ์ (Mode 3) ตั้งแต่ kW กับ kWh แบตเตอรี่ CC-CV สัญญาณ Control Pilot ขนาดมิเตอร์ สายไฟ เบรกเกอร์ RCD Type B กราวด์ ค่าไฟ TOU และการใช้โซลาร์ แอร์ และรถ EV ร่วมกันในบ้านเดียว พร้อมเครื่องคำนวณและซิมูเลเตอร์พลังงานบ้าน 24 ชั่วโมง",
    fxHint: "พิมพ์ เช่น kwh, mode 2, wallbox, duty, control pilot, rcd, มิเตอร์, แรงดันตก, tou, solar, แอร์, เวลาชาร์จ",
    parts: [
      { id: "basics", n: 1, title: "พื้นฐานการชาร์จ", en: "Charging Fundamentals", blurb: "กำลังกับพลังงาน โหมดและระดับการชาร์จ AC กับ DC เครื่องชาร์จในรถ หัวชาร์จ แบตเตอรี่ลิเทียม CC-CV และการคำนวณเวลาชาร์จ" },
      { id: "home", n: 2, title: "ชาร์จที่บ้าน: ชาร์จช้าและชาร์จเร็ว", en: "Home Charging Equipment & Wiring", blurb: "สายชาร์จพกพาเสียบเต้ารับบ้าน วอลล์บ็อกซ์ 7.4–22 kW สัญญาณ Control Pilot ระบบไฟบ้าน มิเตอร์ สายไฟ เบรกเกอร์ RCD กราวด์ และมาตรฐานความปลอดภัย" },
      { id: "energy", n: 3, title: "ค่าไฟและพลังงานในบ้าน", en: "Cost & Home Energy", blurb: "ค่าไฟปกติกับ TOU ค่าใช้จ่ายต่อกิโลเมตร และการจัดการพลังงานที่เชื่อมโซลาร์เซลล์ แอร์ และการชาร์จรถเข้าด้วยกัน" },
      { id: "lab", n: 4, title: "เครื่องมือคำนวณและซิมูเลเตอร์", en: "Calculators & Simulator", blurb: "เครื่องคำนวณทุกตัวในหน้าเดียว และซิมูเลเตอร์พลังงานบ้าน 24 ชั่วโมงพร้อมใบงาน" },
    ],
    sub: [
      { slug: "charging-basics", part: "basics", short: "พื้นฐาน · โหมดชาร์จ", title: "พื้นฐานการชาร์จรถยนต์ไฟฟ้า: kW กับ kWh, Mode 1–4, AC กับ DC, On-board Charger และหัวชาร์จ", en: "EV Charging Basics: Modes, AC vs DC, Connectors", sym: "kW", prefix: "C",
        summary: "กำลังกับพลังงาน ชาร์จช้า ชาร์จเร็วที่บ้าน และชาร์จด่วน DC ต่างกันอย่างไร Mode 1–4 ตาม IEC 61851 เครื่องชาร์จในรถ (OBC) หัว Type 2 CCS2 CHAdeMO GB/T และตารางเลือกวิธีชาร์จ" },
      { slug: "battery-charging", part: "basics", short: "แบตเตอรี่ · เวลาชาร์จ", title: "แบตเตอรี่รถ EV กับเวลาชาร์จ: SOC, CC-CV, ประสิทธิภาพ, กำลังที่ลดลงหลัง 80 % และอายุแบตเตอรี่", en: "EV Battery & Charging Time", sym: "SOC", prefix: "B",
        summary: "ความจุ kWh กับ Ah แรงดันแพ็ก SOC กราฟ CC-CV ทำไมชาร์จช้าลงหลัง 80 % การสูญเสียในเครื่องชาร์จ คำนวณเวลาชาร์จจริง อุณหภูมิ และวิธีชาร์จให้แบตอายุยาว" },
      { slug: "battery-health", part: "basics", short: "ดูแลแบตให้อายุยืน", title: "ดูแลแบตเตอรี่รถ EV ให้อายุยืน: กลไกการเสื่อม วิธีชาร์จที่ถูก และสิ่งที่งานวิจัยยืนยันแล้ว", en: "EV Battery Health & Longevity", sym: "SOH", prefix: "L", tag: "งานวิจัย + เครื่องประเมิน SOH",
        summary: "แบตเสื่อมปีละเท่าไรจากรถจริง 22,700 คัน ความร้อนกับ SOC ขณะจอด ชาร์จ DC มีผลแค่ไหน 80 % หรือ 100 % สำหรับ LFP กับ NMC การปรับสมดุลเซลล์ ไฟ 1 เฟสกับ 3 เฟส ความเชื่อผิด ๆ และเอกสารอ้างอิงงานวิจัย" },
      { slug: "portable-charger", part: "home", short: "ชาร์จช้า (Mode 2)", title: "ชาร์จช้าด้วยไฟบ้าน (Mode 2): สายชาร์จพกพา เต้ารับ 16 A กระแสที่ปลอดภัย และความร้อนที่ปลั๊ก", en: "Portable Charger from a House Socket (Mode 2)", sym: "16A", prefix: "M",
        summary: "สายชาร์จพกพา (ICCB) ทำงานอย่างไร เลือกกระแส 8–16 A ให้เหมาะกับเต้ารับและสาย ความร้อนที่หน้าสัมผัส I²R แรงดันตก เต้ารับ IEC 60309 กับเต้ารับบ้าน ข้อห้ามสายพ่วง และเวลาชาร์จ" },
      { slug: "wallbox", part: "home", short: "ชาร์จเร็วที่บ้าน (Wallbox)", title: "ชาร์จเร็วที่บ้านด้วยวอลล์บ็อกซ์ (Mode 3): 7.4 kW 11 kW 22 kW, Control Pilot PWM, Proximity และการเลือกเครื่อง", en: "Home Wallbox Charger (Mode 3) & Control Pilot", sym: "PWM", prefix: "W",
        summary: "วอลล์บ็อกซ์ไม่ใช่ตัวชาร์จแต่เป็นสวิตช์อัจฉริยะ สัญญาณ Control Pilot ±12 V PWM duty → กระแส สถานะ A–F ตัวต้านทาน Proximity 1 เฟสกับ 3 เฟส ขีดจำกัด OBC load balancing และเกณฑ์เลือกซื้อ" },
      { slug: "home-electrical", part: "home", short: "ระบบไฟบ้าน · มิเตอร์ · สาย", title: "เตรียมระบบไฟบ้านสำหรับชาร์จรถ EV: ขนาดมิเตอร์ โหลดรวม สายเมน เบรกเกอร์ ขนาดสาย และแรงดันตก", en: "Home Electrical System for EV Charging", sym: "A", prefix: "H",
        summary: "คำนวณโหลดรวมของบ้านเมื่อเพิ่มรถ EV ดีมานด์แฟกเตอร์ มิเตอร์ 15(45) A กับ 30(100) A เมนเบรกเกอร์ วงจรย่อยเฉพาะ ขนาดสายตามกระแสต่อเนื่อง 125 % แรงดันตก และขั้นตอนขอ กฟภ. กฟน." },
      { slug: "safety-standards", part: "home", short: "ความปลอดภัย · RCD · กราวด์", title: "ความปลอดภัยการชาร์จรถ EV: RCD Type A กับ Type B, กระแสรั่ว DC 6 mA, การต่อลงดิน, มาตรฐาน และอาการเสีย", en: "EV Charging Safety, RCD & Earthing", sym: "⏚", prefix: "P",
        summary: "ไฟดูดเกิดอย่างไร RCD ทำงานด้วยหลักอะไร ทำไมต้อง Type B หรือ RDC-DD 6 mA ระบบ TN-C-S กับ TT หลักดิน แรงดันสัมผัส IP มาตรฐาน IEC 61851 IEC 62196 IEC 60364-7-722 วสท. และตารางอาการเสีย" },
      { slug: "charging-cost", part: "energy", short: "ค่าไฟ · TOU · ต่อกิโลเมตร", title: "ค่าชาร์จรถ EV ที่บ้าน: ค่าไฟอัตราก้าวหน้ากับ TOU, ค่าใช้จ่ายต่อกิโลเมตร และความคุ้มค่าของการเปลี่ยนมิเตอร์", en: "Home Charging Cost: Tariffs, TOU & Cost per km", sym: "฿", prefix: "T",
        summary: "อ่านโครงสร้างค่าไฟบ้าน อัตราก้าวหน้า ค่า Ft VAT อัตรา TOU On-Peak Off-Peak พลังงานต่อ 100 km ค่าใช้จ่ายต่อกิโลเมตรเทียบน้ำมัน และคำนวณว่าเปลี่ยนเป็นมิเตอร์ TOU คุ้มหรือไม่" },
      { slug: "solar-ac-ev", part: "energy", short: "โซลาร์ + แอร์ + รถ EV", title: "โซลาร์เซลล์ แอร์ และรถ EV ในบ้านเดียว: สมดุลพลังงาน การชาร์จจากโซลาร์ส่วนเกิน การจัดการโหลด และ V2H", en: "Solar PV, Air Conditioning & EV in One Home", sym: "☀", prefix: "S",
        summary: "หลักการที่เชื่อมสามระบบ: กำลังทุกขณะต้องสมดุล ไฟไหลไปทางไหน โปรไฟล์โหลด 24 ชั่วโมง self-consumption การชาร์จจากโซลาร์ส่วนเกิน dynamic load balancing แบตเตอรี่บ้าน V2L V2H และขนาดระบบที่เหมาะ" },
      { slug: "ev-lab", part: "lab", short: "เครื่องมือ · ซิมูเลเตอร์", title: "เครื่องมือคำนวณการชาร์จรถ EV ที่บ้าน และซิมูเลเตอร์พลังงานบ้าน 24 ชั่วโมง (โซลาร์ + แอร์ + รถ)", en: "Home EV Charging Calculators & Energy Simulator", sym: "▶", tag: "เครื่องคำนวณ 7 ตัว + ซิมูเลเตอร์",
        summary: "เวลาชาร์จ สายชาร์จพกพา Control Pilot ระบบไฟบ้าน ขนาดสายและแรงดันตก ค่าไฟและ TOU และซิมูเลเตอร์ที่จำลองโซลาร์ แอร์ และรถ EV ทุก 15 นาทีตลอดวัน พร้อมใบงาน" },
    ],
  },
  {
    // Topic 16: Power systems & protection (a preparation course): structure, phasors and three-phase, per-unit,
    // transformers and lines, faults and symmetrical components, protection, overcurrent coordination, earthing. Tools in assets/ps-calc.js.
    slug: "power-systems",
    title: "ระบบไฟฟ้ากำลังและระบบป้องกัน",
    en: "Power Systems & Protection",
    sym: "⚡",
    summary: "ปูพื้นก่อนเรียนวิชาระบบไฟฟ้ากำลังและการป้องกันระบบไฟฟ้ากำลัง: โครงสร้างระบบไฟฟ้าไทย เฟสเซอร์ สามเฟส กำลังเชิงซ้อน ระบบต่อหน่วย หม้อแปลงและสายส่ง การลัดวงจร องค์ประกอบสมมาตร หลักการป้องกัน CT รีเลย์กระแสเกินและการประสาน การต่อลงดิน รีเลย์ผลต่างและระยะทาง พร้อมแล็บคำนวณ",
    fxHint: "พิมพ์ เช่น per unit, base, fault, mva, %z, symmetrical, sequence, idmt, tms, cti, ct, earth, 87, mho",
    parts: [
      { id: "foundations", n: 1, title: "พื้นฐานระบบไฟฟ้ากำลัง", en: "Foundations", blurb: "ระบบไฟฟ้าตั้งแต่โรงไฟฟ้าถึงบ้าน เฟสเซอร์และสามเฟส กำลังเชิงซ้อน ระบบต่อหน่วย หม้อแปลง และสายส่ง" },
      { id: "faults", n: 2, title: "การลัดวงจร", en: "Fault Analysis", blurb: "คำนวณกระแสลัดวงจรสามเฟสด้วย %Z และ MVA องค์ประกอบสมมาตร และการลัดวงจรไม่สมมาตร" },
      { id: "protection", n: 3, title: "ระบบป้องกัน", en: "Power System Protection", blurb: "หลักการป้องกัน CT VT รีเลย์กระแสเกินและการประสาน การต่อลงดินและความปลอดภัย รีเลย์ผลต่างและรีเลย์ระยะทาง" },
      { id: "lab", n: 4, title: "แล็บคำนวณ", en: "Lab", blurb: "ระบบต่อหน่วย กระแสลัดวงจร กราฟประสานรีเลย์ (TCC) การส่งกำลัง P-δ และองค์ประกอบสมมาตร" },
    ],
    sub: [
      { slug: "power-system-overview", part: "foundations", short: "ภาพรวมระบบไฟฟ้า", title: "ภาพรวมระบบไฟฟ้ากำลัง: ผลิต ส่ง จำหน่าย ระดับแรงดันในประเทศไทย และทำไมต้องส่งด้วยแรงดันสูง", en: "Power System Overview", sym: "G", prefix: "G",
        summary: "โรงไฟฟ้า สายส่ง สถานีไฟฟ้า ระบบจำหน่าย 500/230/115 kV 22/33 kV 400/230 V บทบาท กฟผ. กฟภ. กฟน. ทำไมแรงดันสูงลดการสูญเสีย I²R ความถี่ 50 Hz สมดุลกำลัง และแผนที่วิชาที่ต้องเรียน" },
      { slug: "phasors-three-phase", part: "foundations", short: "เฟสเซอร์ · สามเฟส", title: "เฟสเซอร์ อิมพีแดนซ์ กำลังเชิงซ้อน และระบบสามเฟส: Y กับ Δ, √3 และกำลังสามเฟส", en: "Phasors, Complex Power & Three-Phase Systems", sym: "∠", prefix: "A",
        summary: "เขียนไซน์เป็นเฟสเซอร์ อิมพีแดนซ์ R X Z กำลังเชิงซ้อน S = VI* แรงดันเฟสกับแรงดันสาย การต่อ Y และ Δ กำลังสามเฟส √3 V_L I_L cosφ และวงจรสมมูลเฟสเดียว" },
      { slug: "per-unit", part: "foundations", short: "ระบบต่อหน่วย", title: "ระบบต่อหน่วย (Per-Unit System): ค่าฐาน การเปลี่ยนฐาน หม้อแปลง และไดอะแกรมอิมพีแดนซ์", en: "Per-Unit System", sym: "pu", prefix: "U",
        summary: "ทำไมวิศวกรระบบไฟฟ้าใช้ pu เลือก S_base V_base คำนวณ Z_base I_base เปลี่ยนฐานอิมพีแดนซ์ หม้อแปลงหายไปจากวงจร ตัวอย่างระบบเครื่องกำเนิด–หม้อแปลง–สายส่ง–โหลด" },
      { slug: "transformers-lines", part: "foundations", short: "หม้อแปลง · สายส่ง", title: "หม้อแปลงและสายส่งในระบบกำลัง: วงจรสมมูล %Z การควบคุมแรงดัน แบบจำลองสายส่ง และสมการส่งกำลัง P-δ", en: "Transformers, Lines & Power Transfer", sym: "P-δ", prefix: "L",
        summary: "วงจรสมมูลหม้อแปลง %Z จากการทดสอบลัดวงจร voltage regulation การต่อ Dyn11 แบบจำลองสายสั้น ปานกลาง ยาว แรงดันตก ΔV ≈ (RP + XQ)/V และ P = V₁V₂ sin δ / X" },
      { slug: "fault-analysis", part: "faults", short: "กระแสลัดวงจร", title: "คำนวณกระแสลัดวงจร: ลัดวงจรสามเฟสด้วย %Z และวิธี MVA, แหล่งจ่าย หม้อแปลง สาย และค่ายอดที่ไม่สมมาตร", en: "Short-Circuit Calculation", sym: "Isc", prefix: "F",
        summary: "ทำไมต้องรู้กระแสลัดวงจร แหล่งจ่ายต้นทาง หม้อแปลง สายเคเบิล วิธี %Z กับวิธี MVA กระแสลัดวงจรที่ตู้ MDB อัตรา X/R ค่ายอด i_p พิกัดตัดกระแส (Icu kA) และตัวอย่างหม้อแปลง 1,000 kVA" },
      { slug: "symmetrical-components", part: "faults", short: "องค์ประกอบสมมาตร", title: "องค์ประกอบสมมาตรและการลัดวงจรไม่สมมาตร: ลำดับบวก ลบ ศูนย์ ลัดลงดินหนึ่งเฟส สองเฟส และสองเฟสลงดิน", en: "Symmetrical Components & Unbalanced Faults", sym: "a", prefix: "S",
        summary: "ตัวดำเนินการ a เมทริกซ์ Fortescue แยกระบบไม่สมดุลเป็นลำดับ 1 2 0 วงจรลำดับของเครื่องกำเนิด หม้อแปลง Dyn สายส่ง การต่อวงจรลำดับสำหรับ SLG LL DLG และกระแสลงดิน" },
      { slug: "protection-principles", part: "protection", short: "หลักการป้องกัน · CT", title: "หลักการระบบป้องกันไฟฟ้ากำลัง: โซนป้องกัน การเลือกตัด CT VT รหัส ANSI และคุณสมบัติของรีเลย์", en: "Protection Principles, CTs & Relays", sym: "52", prefix: "P",
        summary: "คุณสมบัติ 5 ข้อของระบบป้องกัน โซนป้องกันและการซ้อนทับ ป้องกันหลักกับสำรอง เบรกเกอร์ CT ความอิ่มตัว คลาส 5P20 VT รหัส ANSI 50 51 50N 87 21 27 59 81 และรีเลย์ดิจิทัล" },
      { slug: "overcurrent-coordination", part: "protection", short: "รีเลย์กระแสเกิน · ประสาน", title: "รีเลย์กระแสเกินและการประสานการป้องกัน: กราฟ IDMT IEC 60255, TMS, CTI, ฟิวส์ และเบรกเกอร์ MCB/MCCB", en: "Overcurrent Protection & Coordination", sym: "TCC", prefix: "R",
        summary: "รีเลย์ 50/51 กราฟ Standard Very Extremely Inverse ตั้ง pickup และ TMS ช่วงเวลาประสาน CTI 0.3 s การประสานรีเลย์–ฟิวส์–เบรกเกอร์ กราฟ MCB B C D และตัวอย่างประสาน 3 ระดับ" },
      { slug: "earthing-safety", part: "protection", short: "การต่อลงดิน", title: "การต่อลงดินและการป้องกันไฟดูด: TN-C-S TT IT อิมพีแดนซ์วงรอบ เวลาตัดวงจร RCD แรงดันสัมผัส และหลักดิน", en: "Earthing Systems & Shock Protection", sym: "⏚", prefix: "E",
        summary: "ระบบการต่อลงดิน TN TT IT วงรอบความผิดพร่อง Z_s เงื่อนไขตัดวงจรอัตโนมัติ 0.4 s แรงดันสัมผัส RCD 30 mA ความต้านทานหลักดิน 5 Ω ตามแบบไทย และการวัดด้วย fall-of-potential" },
      { slug: "differential-distance", part: "protection", short: "รีเลย์ผลต่าง · ระยะทาง", title: "รีเลย์ผลต่าง (87) และรีเลย์ระยะทาง (21): ป้องกันหม้อแปลง บัส สายส่ง เปอร์เซ็นต์ไบแอส และโซน Mho", en: "Differential (87) & Distance (21) Protection", sym: "87", prefix: "D",
        summary: "หลักกฎกระแสของเคอร์ชอฟฟ์ในรีเลย์ผลต่าง ไบแอสเปอร์เซ็นต์ inrush และฮาร์มอนิกที่ 2 ป้องกันหม้อแปลง รีเลย์ระยะทาง Z = V/I วงกลม Mho โซน 1 2 3 และระยะเวลาหน่วง" },
      { slug: "power-lab", part: "lab", short: "แล็บคำนวณ", title: "แล็บคำนวณระบบไฟฟ้ากำลังและการป้องกัน: Per-unit กระแสลัดวงจร TCC ประสานรีเลย์ P-δ และองค์ประกอบสมมาตร", en: "Power Systems & Protection Lab", sym: "▶", tag: "เครื่องคำนวณ 6 ตัว + ใบงาน",
        summary: "ระบบต่อหน่วย เปลี่ยนฐาน กระแสลัดวงจรจากแหล่งจ่าย–หม้อแปลง–สาย ประสานรีเลย์ IDMT 3 ระดับบนกราฟ log-log การส่งกำลัง P-δ และแยกองค์ประกอบสมมาตร พร้อมใบงาน" },
    ],
  },
  {
    // Topic 17: Power factor for every level — waveforms, power triangle, correction, billing, harmonics, measurement,
    // with the PF simulator and virtual capacitor bank in assets/pf-lab.js.
    slug: "power-factor",
    title: "เพาเวอร์แฟกเตอร์ เข้าใจได้ทุกระดับ",
    en: "Power Factor Explained",
    sym: "φ",
    summary: "เพาเวอร์แฟกเตอร์ตั้งแต่ภาพเปรียบเทียบง่าย ๆ จนถึงสมการ รูปคลื่น v i p สามเหลี่ยมกำลัง P Q S การปรับปรุงด้วยคาปาซิเตอร์ ตู้คาปาซิเตอร์อัตโนมัติ ค่าปรับ kvar ของการไฟฟ้า ฮาร์มอนิกกับ PF จริง และการวัด พร้อมซิมูเลเตอร์และอุปกรณ์จำลองเสมือนที่ทดลองได้ทันที",
    fxHint: "พิมพ์ เช่น cos, kvar, tan, capacitor, μF, ค่าปรับ, true pf, dpf, thd, wattmeter, resonance, ตู้คาปาซิเตอร์",
    parts: [
      { id: "understand", n: 1, title: "เข้าใจเพาเวอร์แฟกเตอร์", en: "Understanding Power Factor", blurb: "ภาพเปรียบเทียบ สามเหลี่ยมกำลัง รูปคลื่นแรงดัน กระแส และกำลังขณะใดขณะหนึ่ง" },
      { id: "correct", n: 2, title: "ปรับปรุงเพาเวอร์แฟกเตอร์", en: "Power Factor Correction", blurb: "คำนวณคาปาซิเตอร์ ตู้คาปาซิเตอร์อัตโนมัติ และค่าปรับ kvar ในบิลค่าไฟ" },
      { id: "advanced", n: 3, title: "ฮาร์มอนิกและการวัด", en: "Harmonics & Measurement", blurb: "PF จริงเมื่อมีฮาร์มอนิก เรโซแนนซ์ ตู้ detuned และการวัด PF ด้วยเครื่องมือจริง" },
      { id: "lab", n: 4, title: "ซิมูเลเตอร์และอุปกรณ์จำลอง", en: "Simulator & Virtual Equipment", blurb: "ซิมูเลเตอร์ PF แบบเห็นคลื่นและเฟสเซอร์ ตู้คาปาซิเตอร์อัตโนมัติจำลอง และใบงาน" },
    ],
    sub: [
      { slug: "pf-basics", part: "understand", short: "PF คืออะไร", title: "เพาเวอร์แฟกเตอร์คืออะไร: ภาพเปรียบเทียบ สามเหลี่ยมกำลัง P Q S, cos φ, ตามหลังกับนำหน้า", en: "What Is Power Factor?", sym: "S", prefix: "B",
        summary: "เริ่มจากแก้วเบียร์และเรือลากจูง แล้วไปสู่ P (kW) Q (kvar) S (kVA) สามเหลี่ยมกำลัง cos φ โหลดตัวต้านทาน ตัวเหนี่ยวนำ ตัวเก็บประจุ PF ของเครื่องใช้ไฟฟ้า และ PF ต่ำทำให้เสียอะไร" },
      { slug: "waveforms-power", part: "understand", short: "รูปคลื่น v · i · p", title: "เพาเวอร์แฟกเตอร์ในรูปคลื่น: กำลังขณะหนึ่ง p(t) กำลังไหลกลับ เฟสเซอร์ และความหมายของกำลังรีแอกทีฟ", en: "Power Factor in Waveforms & Phasors", sym: "p", prefix: "W",
        summary: "คูณ v(t) กับ i(t) ทีละจุด ได้ p(t) ที่มีค่าเฉลี่ยคือ P และแกว่งด้วยความถี่สองเท่า กำลังไหลกลับไปมา พลังงานที่เก็บในสนามแม่เหล็กและไฟฟ้า เฟสเซอร์ และพิสูจน์ P = VI cos φ" },
      { slug: "pf-correction", part: "correct", short: "คำนวณคาปาซิเตอร์", title: "ปรับปรุงเพาเวอร์แฟกเตอร์ด้วยคาปาซิเตอร์: Q_c = P(tan φ₁ − tan φ₂), kvar เป็น μF, กระแสลด การสูญเสียลด และ kVA ที่ได้คืน", en: "Power Factor Correction Calculation", sym: "Qc", prefix: "C",
        summary: "สูตรขนาดคาปาซิเตอร์ ตารางตัวคูณ kvar/kW แปลง kvar เป็น μF ทั้ง 1 เฟส สามเฟส Y Δ กระแสสายลดลงเท่าไร การสูญเสียลดตาม 1/PF² kVA หม้อแปลงที่ได้คืน แรงดันเพิ่ม และการชดเชยมอเตอร์รายตัว" },
      { slug: "capacitor-bank", part: "correct", short: "ตู้คาปาซิเตอร์", title: "ตู้คาปาซิเตอร์อัตโนมัติ: PF Controller ขั้นสวิตช์ C/k คอนแทกเตอร์ ตัวต้านทานคายประจุ กระแสพุ่งเข้า และการบำรุงรักษา", en: "Automatic Capacitor Banks", sym: "C", prefix: "K",
        summary: "ส่วนประกอบของตู้ คอนโทรลเลอร์วัดและตัดต่ออย่างไร ค่า C/k การแบ่งขั้น 1:1:2:2 คอนแทกเตอร์สำหรับคาปาซิเตอร์ inrush ตัวต้านทานคายประจุ แรงดันเกิน การตรวจเช็กประจำปี และอาการเสีย" },
      { slug: "pf-billing", part: "correct", short: "ค่าปรับ kvar ในบิล", title: "เพาเวอร์แฟกเตอร์กับค่าไฟ: ค่าปรับ kvar ส่วนที่เกิน 61.97 % ของ kW ความต้องการพลังไฟฟ้า และความคุ้มค่าของตู้คาปาซิเตอร์", en: "Power Factor & the Electricity Bill", sym: "฿", prefix: "T",
        summary: "ผู้ใช้ไฟประเภทใดเสียค่าเพาเวอร์แฟกเตอร์ ทำไมเกณฑ์คือ PF 0.85 คำนวณ kvar ที่ถูกเรียกเก็บ ค่าความต้องการพลังไฟฟ้า และระยะคืนทุนของตู้คาปาซิเตอร์จากบิลจริง" },
      { slug: "harmonics-true-pf", part: "advanced", short: "PF จริง · ฮาร์มอนิก", title: "PF จริงกับฮาร์มอนิก: Displacement PF, Distortion PF, THD, เรโซแนนซ์ของคาปาซิเตอร์ และตู้ Detuned 7 %", en: "True Power Factor & Harmonics", sym: "THD", prefix: "H",
        summary: "ทำไมโหลดอิเล็กทรอนิกส์มี cos φ ≈ 1 แต่ PF จริงแค่ 0.6 PF = DPF/√(1+THD²) คาปาซิเตอร์ช่วยไม่ได้ เรโซแนนซ์ h = √(S_sc/Q_c) ตู้ detuned 7 % 14 % active filter และ PFC" },
      { slug: "pf-measurement", part: "advanced", short: "การวัด PF", title: "วัดเพาเวอร์แฟกเตอร์: แคลมป์มิเตอร์วัดกำลัง เพาเวอร์มิเตอร์ วัตต์มิเตอร์สองตัว และการอ่านมิเตอร์ของการไฟฟ้า", en: "Measuring Power Factor", sym: "W", prefix: "M",
        summary: "วัด P Q S PF ด้วยแคลมป์มิเตอร์ เพาเวอร์อนาไลเซอร์ และมิเตอร์ดิจิทัล วิธีวัตต์มิเตอร์สองตัว tan φ = √3(W₁−W₂)/(W₁+W₂) ทิศ CT ที่กลับข้าง การบันทึกโหลด และเช็กลิสต์ก่อนออกแบบตู้" },
      { slug: "pf-lab", part: "lab", short: "ซิมูเลเตอร์ PF", title: "ซิมูเลเตอร์เพาเวอร์แฟกเตอร์: รูปคลื่น เฟสเซอร์ สามเหลี่ยมกำลัง มิเตอร์เสมือน และตู้คาปาซิเตอร์อัตโนมัติจำลอง", en: "Power Factor Simulator & Virtual Capacitor Bank", sym: "▶", tag: "ซิมูเลเตอร์ + อุปกรณ์จำลอง + ใบงาน 10 ชุด",
        summary: "เลือกโหลดจริง เช่น มอเตอร์ หลอดไฟ ฮีตเตอร์ ไดรเวอร์ LED เปิดคาปาซิเตอร์ทีละขั้น เห็นคลื่น v i p เฟสเซอร์หมุน สามเหลี่ยมกำลัง มิเตอร์ และค่าไฟ พร้อมตู้คาปาซิเตอร์อัตโนมัติจำลองตลอดวันทำงาน" },
    ],
  },
  {
    // Topic 20: Sensors & transducers — pillar series (4 parts × 20 pages): foundations/units/standards, process & physical
    // quantities, standard signals and industrial networks, plant practice + virtual instrumentation lab.
    // Spelling decision (hub #terms): เซนเซอร์ / ทรานส์ดิวเซอร์ / ทรานสมิตเตอร์ — Royal Institute transliteration rules.
    // Tools: assets/sx-calc.js (EEKit calculators data-sx=…), sx-bus.js (4–20 mA loop, HART FSK, Modbus frames/CRC),
    // sx-plant.js (virtual process plant), figures from scripts/sx_figs.py.
    slug: "sensors-transducers",
    title: "เซนเซอร์และทรานส์ดิวเซอร์",
    en: "Sensors & Transducers",
    sym: "🌡",
    hubFx: true, hubShort: "ภาพรวม · นิยาม", hubPrefix: "S",
    summary: "เซนเซอร์ (sensor) ทรานส์ดิวเซอร์ (transducer) และเครื่องมือวัดคุมกระบวนการครบชุด: นิยามตาม VIM ประวัติ หน่วย SI มาตรวิทยา มาตรฐานพร้อมประเทศต้นแบบ การวัดอุณหภูมิ ความดัน อัตราการไหล ระดับ แรง ตำแหน่ง กระแส แรงดัน สัญญาณมาตรฐาน 4–20 mA HART Modbus PROFIBUS FOUNDATION Fieldbus IO-Link PROFINET Ethernet-APL เซนเซอร์อัจฉริยะ IIoT สัญลักษณ์ P&ID การสอบเทียบ และแล็บวัดคุมเสมือน",
    fxHint: "พิมพ์ เช่น pt100, type k, cjc, ความดัน, orifice, magmeter, coriolis, radar, ระดับ, load cell, 4-20 mA, ne 43, hart, crc, modbus, profibus, adc, sil",
    parts: [
      { id: "foundations", n: 1, title: "รากฐานการวัด หน่วย และมาตรฐาน", en: "Foundations, History, Units & Standards", blurb: "นิยาม ห่วงโซ่การวัด ประวัติและวิวัฒนาการ หน่วย SI เครื่องแปลงหน่วย มาตรวิทยา และมาตรฐานพร้อมประเทศต้นแบบ" },
      { id: "quantities", n: 2, title: "เครื่องมือวัดตามปริมาณ", en: "Measuring Instruments by Quantity", blurb: "อุณหภูมิ ความดัน อัตราการไหล ระดับ แรงและตำแหน่ง กระแสและแรงดัน ตั้งแต่หลักฟิสิกส์ถึงทรานสมิตเตอร์ในโรงงาน" },
      { id: "signals", n: 3, title: "สัญญาณมาตรฐานและเครือข่ายอุตสาหกรรม", en: "Standard Signals & Industrial Networks", blurb: "ปรับสภาพสัญญาณและ ADC, 4–20 mA กับ HART, Modbus, ฟิลด์บัสและ Industrial Ethernet, เซนเซอร์อัจฉริยะและ IIoT" },
      { id: "practice", n: 4, title: "งานวัดคุมในโรงงานและแล็บ", en: "Plant Practice & Virtual Lab", blurb: "สัญลักษณ์ P&ID ตาม ISA-5.1 การเลือก ติดตั้ง และสอบเทียบ และห้องแล็บวัดคุมเสมือนทั้งระบบ" },
    ],
    sub: [
      { slug: "fundamentals", part: "foundations", short: "หลักการเบื้องต้น", title: "หลักการเบื้องต้นของเซนเซอร์และทรานส์ดิวเซอร์: ห่วงโซ่การวัด ความคลาดเคลื่อน และการตอบสนอง", en: "Sensor & Transducer Fundamentals", sym: "S", prefix: "F",
        summary: "นิยามตาม VIM ห่วงโซ่การวัด หลักการแปลงพลังงาน sensitivity hysteresis nonlinearity %FS กับ %RDG ค่าคงตัวเวลา พร้อมแล็บ 3 ชุด" },
      { slug: "history-technology", part: "foundations", short: "ประวัติ · วิวัฒนาการ", title: "ประวัติและวิวัฒนาการของเซนเซอร์และเครื่องมือวัดคุม: จากเทอร์โมสโคปถึง Ethernet-APL", en: "History & Evolution of Instrumentation", sym: "⌛", prefix: "H",
        summary: "เส้นเวลา 400 ปี: ปรากฏการณ์ที่ค้นพบ ยุคนิวแมติก 3–15 psi ยุค 4–20 mA ยุคดิจิทัล HART ฟิลด์บัส และยุคเซนเซอร์อัจฉริยะ พร้อมประเทศต้นกำเนิด" },
      { slug: "units", part: "foundations", short: "หน่วยและระบบหน่วย", title: "หน่วยและระบบหน่วยสำหรับงานเซนเซอร์: SI ค่าคงตัวนิยามปี 2019 คำนำหน้า และกับดักในดาต้าชีต", en: "Units & Systems of Units", sym: "SI", prefix: "U",
        summary: "SI 7 หน่วยฐาน หน่วยอนุพันธ์ทางไฟฟ้า คำนำหน้า ระบบหน่วยอื่น psi kgf gauss กฎการเขียน และเครื่องมือวิเคราะห์มิติ" },
      { slug: "unit-lab", part: "foundations", short: "เครื่องมือแปลงหน่วย", title: "เครื่องมือแปลงหน่วยออนไลน์ สเกล 4–20 mA และเครื่องมือเดซิเบล", en: "Unit Converter Lab", sym: "⇄", prefix: "C", tag: "เครื่องมือ",
        summary: "แปลงหน่วยแบบพิมพ์นิพจน์ psi bar kgf/cm² °C/°F rpm W/(m·K) สเกลกระแส 4–20 mA และเดซิเบล ทำงานในเบราว์เซอร์" },
      { slug: "measurement-standards", part: "foundations", short: "มาตรวิทยา", title: "มาตรฐานการวัดและมาตรวิทยา: การสอบกลับ SI ปี 2019 Josephson และ ITS-90", en: "Metrology & Measurement Standards", sym: "kg", prefix: "M",
        summary: "โซ่การสอบกลับจาก SI ถึงเซนเซอร์หน้างาน ประวัติต้นแบบ มาตรฐานไฟฟ้าควอนตัม จุดคงที่ ITS-90 และเครื่องคิดเลขงบความไม่แน่นอน" },
      { slug: "electrical-standards", part: "foundations", short: "มาตรฐาน · ประเทศต้นแบบ", title: "มาตรฐานสำหรับเซนเซอร์และเครื่องมือวัด: IEC ISO IEEE ISA NAMUR DIN JIS มอก. และประเทศต้นแบบ", en: "Standards & Their Countries of Origin", sym: "IEC", prefix: "E", tag: "ฐานข้อมูลมาตรฐาน",
        summary: "ฐานข้อมูลมาตรฐานที่ค้นหาและกรองได้ พร้อมประเทศและองค์กรต้นแบบ แผนที่ประเทศ และตัวเลือกมาตรฐานตามชนิดเซนเซอร์" },
      { slug: "temperature-sensors", part: "quantities", short: "อุณหภูมิ", title: "การวัดอุณหภูมิ: RTD Pt100 เทอร์โมคัปเปิล เทอร์มิสเตอร์ IC และอินฟราเรด", en: "Temperature Measurement", sym: "°C", prefix: "T",
        summary: "สมการ Callendar–Van Dusen ตาม IEC 60751 การต่อ 2/3/4 สาย เทอร์โมคัปเปิล IEC 60584 การชดเชยจุดเย็น Steinhart–Hart ไพโรมิเตอร์ ทรานสมิตเตอร์อุณหภูมิ พร้อมเครื่องคำนวณ" },
      { slug: "pressure-sensors", part: "quantities", short: "ความดัน", title: "การวัดความดัน: Gauge Absolute DP เบอร์ดอง สเตรนเกจ ไพอีโซรีซิสทีฟ คาปาซิทีฟ และทรานสมิตเตอร์", en: "Pressure Measurement", sym: "Pa", prefix: "P",
        summary: "ความดันสัมบูรณ์ เกจ และผลต่าง หลักการเซนเซอร์ทุกแบบ ทรานสมิตเตอร์ DP ซีลไดอะแฟรม การเลือกช่วงและ turndown พร้อมแล็บ" },
      { slug: "flow-measurement", part: "quantities", short: "อัตราการไหล", title: "การวัดอัตราการไหล: ออริฟิซ ISO 5167 แม่เหล็กไฟฟ้า อัลตราโซนิก วอร์เท็กซ์ คอริโอลิส และเทอร์ไบน์", en: "Flow Measurement", sym: "Q", prefix: "Q",
        summary: "เรย์โนลด์ส์ สมการเบอร์นูลลีสู่ ISO 5167 การถอดรากที่สอง magmeter E = kBDv อัลตราโซนิกเวลาเดินทาง วอร์เท็กซ์ Strouhal คอริโอลิส และตารางเลือกมิเตอร์" },
      { slug: "level-measurement", part: "quantities", short: "ระดับ", title: "การวัดระดับ: ความดันไฮโดรสแตติก DP เรดาร์ FMCW เรดาร์นำคลื่น อัลตราโซนิก ลูกลอย และสวิตช์ระดับ", en: "Level Measurement", sym: "h", prefix: "L",
        summary: "h = ΔP/(ρg) ถังเปิดและถังปิด ขาเปียกขาแห้ง เรดาร์ FMCW 80 GHz TDR อัลตราโซนิก การชดเชยอุณหภูมิ ปริมาตรถังนอน และสวิตช์ระดับ" },
      { slug: "force-position", part: "quantities", short: "แรง · ตำแหน่ง", title: "เซนเซอร์แรง น้ำหนัก ตำแหน่ง และการเคลื่อนที่: สเตรนเกจ โหลดเซลล์ LVDT เอนโค้ดเดอร์ และพร็อกซิมิตี", en: "Force, Weight & Position", sym: "N", prefix: "R",
        summary: "สเตรนเกจและสะพานวีตสโตน โหลดเซลล์ mV/V LVDT เอนโค้ดเดอร์ A/B/Z พร็อกซิมิตีสวิตช์ NPN/PNP และความเร็วรอบ" },
      { slug: "current-voltage-sensing", part: "quantities", short: "กระแส · แรงดัน", title: "เซนเซอร์วัดกระแสและแรงดัน: ชันต์ CT ฮอลล์ โรโกวสกี และตัวแบ่งแรงดันแบบแยกโดดเดี่ยว", en: "Current & Voltage Sensing", sym: "A", prefix: "V",
        summary: "ชันต์และ Kelvin หม้อแปลงกระแส IEC 61869 คลาสและภาระ ฮอลล์ open/closed loop ขดโรโกวสกี และการวัดแรงดันแบบแยกโดดเดี่ยว" },
      { slug: "signal-conditioning-adc", part: "signals", short: "ปรับสภาพสัญญาณ · ADC", title: "การปรับสภาพสัญญาณและ ADC: บริดจ์ อินสทรูเมนเทชันแอมป์ ฟิลเตอร์ การแยกโดดเดี่ยว และการสุ่ม", en: "Signal Conditioning & ADC", sym: "ADC", prefix: "A",
        summary: "สะพานวีตสโตน INA CMRR ฟิลเตอร์กันรอยต่อ (anti-aliasing) ความละเอียด LSB ENOB สัญญาณรบกวน การต่อกราวด์ และงบความคลาดเคลื่อนทั้งห่วงโซ่" },
      { slug: "industrial-signals", part: "signals", short: "4–20 mA · HART", title: "สัญญาณมาตรฐานอุตสาหกรรม: 4–20 mA สองสาย 0–10 V NAMUR NE 43 และ HART", en: "Standard Signals: 4–20 mA & HART", sym: "mA", prefix: "I",
        summary: "ทำไมต้อง 4–20 mA ลูปสองสาย สามสาย สี่สาย งบแรงดันลูปและความต้านทานโหลด NE 43 HART FSK 1200/2200 Hz พร้อมซิมูเลเตอร์ลูปและโมเด็ม HART" },
      { slug: "modbus", part: "signals", short: "Modbus RTU · TCP", title: "Modbus RTU และ Modbus TCP: RS-485 เฟรม ฟังก์ชันโค้ด รีจิสเตอร์ CRC-16 และ Float32", en: "Modbus RTU & TCP", sym: "01", prefix: "D",
        summary: "RS-485 การต่อสายและเทอร์มิเนเตอร์ แบบจำลองข้อมูล 4 ตาราง ฟังก์ชันโค้ด 03/04/06/16 คำนวณ CRC-16 และเวลาเฟรม แปลง Float32 สลับไบต์ พร้อมเครื่องสร้างเฟรม" },
      { slug: "fieldbus", part: "signals", short: "ฟิลด์บัส · Industrial Ethernet", title: "ฟิลด์บัสและ Industrial Ethernet: PROFIBUS DP/PA FOUNDATION Fieldbus IO-Link PROFINET EtherNet/IP EtherCAT และ Ethernet-APL", en: "Fieldbus & Industrial Ethernet", sym: "⇆", prefix: "B",
        summary: "เปรียบเทียบเครือข่ายภาคสนาม: ชั้นกายภาพ ความเร็ว ระยะ การจ่ายไฟบนสาย ความปลอดภัยในตัว งบกระแสเซกเมนต์ ประเทศต้นกำเนิด และวิธีเลือก" },
      { slug: "smart-sensors-iiot", part: "signals", short: "เซนเซอร์อัจฉริยะ · IIoT", title: "เซนเซอร์อัจฉริยะและ IIoT: MEMS เซนเซอร์ไร้สาย IEEE 1451 OPC UA MQTT และการบำรุงรักษาเชิงพยากรณ์", en: "Smart Sensors & IIoT", sym: "IoT", prefix: "N",
        summary: "หลักการสมัยใหม่: MEMS วินิจฉัยตัวเอง TEDS WirelessHART ISA100 LoRaWAN OPC UA MQTT NAMUR Open Architecture สถาปัตยกรรม Industry 4.0 และงบพลังงานแบตเตอรี่" },
      { slug: "pid-symbols", part: "practice", short: "P&ID · แท็กเครื่องมือ", title: "สัญลักษณ์และแท็กเครื่องมือวัดบน P&ID ตาม ISA-5.1: อ่าน FT-101 TIC-205 และวงจรควบคุม", en: "P&ID Symbols & Instrument Tags (ISA-5.1)", sym: "FT", prefix: "G",
        summary: "ตัวอักษรตัวแรกและตัวตาม สัญลักษณ์วงกลมตามตำแหน่ง เส้นสัญญาณ ตัวอย่างลูปควบคุมระดับ อัตราไหล ความดัน อุณหภูมิ และเครื่องมือถอดรหัสแท็ก" },
      { slug: "installation-calibration", part: "practice", short: "เลือก · ติดตั้ง · สอบเทียบ", title: "เลือก ติดตั้ง และสอบเทียบเครื่องมือวัด: ช่วงวัด IP Ex SIL การสอบเทียบ 5 จุด ลูปเช็ก และใบรับรอง", en: "Selection, Installation & Calibration", sym: "✓", prefix: "K",
        summary: "เช็กลิสต์เลือกเครื่องมือ IP ตาม IEC 60529 พื้นที่อันตราย Ex SIL ตาม IEC 61508/61511 การสอบเทียบ as-found/as-left TUR ลูปเช็กและการแก้ปัญหาหน้างาน" },
      { slug: "instrumentation-lab", part: "practice", short: "แล็บวัดคุมเสมือน", title: "ห้องแล็บวัดคุมเสมือน: ถังน้ำ ปั๊ม วาล์ว ทรานสมิตเตอร์ 4–20 mA Modbus และ PID ในหน้าเดียว", en: "Virtual Instrumentation & Control Lab", sym: "⚗", tag: "ซิมูเลเตอร์",
        summary: "โรงงานจำลองแบบเรียลไทม์: LT FT PT TT ส่ง 4–20 mA เข้า PLC ควบคุม PID ใส่ความผิดพลาด (สายขาด drift ฟองอากาศ) อ่านรีจิสเตอร์ Modbus และใบงาน" },
    ],
  },
  // Topics 21–22 (motor control, PLC) and their English editions live in src/topics-mc-plc.mjs
  ...MC_PLC_TOPICS,
  PE_EN, // English course on closed-loop buck control (src/topics-buck-loop.mjs)
  {
    // Topic 23 (added 2026-10-17): one long reference page on AC induction motors — Thai grid to shaft, 1-phase and 3-phase
    // rotors, torque–speed curves against load curves, transients, star–delta in depth, cable and breaker design.
    // Figures: scripts/acm_figs.py (models in scripts/acm_model.py) · lab + calculators: assets/acm-lab.js
    slug: "ac-induction-motor",
    title: "มอเตอร์ไฟฟ้ากระแสสลับ ฉบับสมบูรณ์",
    en: "AC Induction Motors · Complete Guide",
    sym: "T–n",
    summary: "มอเตอร์เหนี่ยวนำตั้งแต่ระบบไฟฟ้าไทยถึงเพลา: มอเตอร์ 1 เฟสและ 3 เฟส กรงกระรอก กรงคู่ โรเตอร์พันขดลวด กราฟแรงบิด-ความเร็วกับเส้นโหลด ทรานเซียนต์ สตาร์-เดลต้าเชิงลึก และการออกแบบสาย-เบรกเกอร์ พร้อมแล็บจำลอง",
  },
  {
    // Topic 24 (added 2026-10-17): multivariable & vector calculus — appended so no chapter number moved (menu: math tabs, group "หลายตัวแปร").
    // Engine + labs: assets/mvc-core.js (parser, symbolic ∂, quadrature, curves, fields), mvc-lab.js, mvc-opt.js, mvc-vec.js, mvc-eng.js · figures: scripts/mv_figs.py · tests: scripts/test-mvc.mjs
    slug: "multivariable-calculus",
    title: "แคลคูลัสหลายตัวแปรและแคลคูลัสเวกเตอร์",
    en: "Multivariable & Vector Calculus",
    sym: "∇",
    summary: "ฟังก์ชันหลายตัวแปร อนุพันธ์ย่อย gradient ค่าสุดขีดและ Lagrange อินทิกรัลสองชั้น-สามชั้น ฟังก์ชันเวกเตอร์ divergence curl อินทิกรัลตามเส้น Green Gauss Stokes พร้อมงานไฟฟ้า เครื่องกล โยธา และแล็บโต้ตอบ 15 ชุด",
    fxHint: "พิมพ์ เช่น gradient, hessian, lagrange, jacobian, polar, spherical, curvature, divergence, curl, green, stokes, flux, laplace",
    parts: [
      { id: "functions", n: 1, title: "ฟังก์ชันหลายตัวแปร", en: "Functions of Several Variables", blurb: "โดเมน กราฟผิว เส้นชั้นความสูง (contour) ลิมิตและความต่อเนื่องในสองตัวแปร" },
      { id: "derivatives", n: 2, title: "อนุพันธ์หลายตัวแปร", en: "Multivariable Differentiation", blurb: "อนุพันธ์ย่อย ระนาบสัมผัส กฎลูกโซ่ gradient อนุพันธ์ตามทิศ จุดวิกฤต Hessian ตัวคูณลากรองจ์ และกำลังสองน้อยสุด" },
      { id: "integrals", n: 3, title: "อินทิกรัลหลายชั้น", en: "Multiple Integrals", blurb: "อินทิกรัลสองชั้นและสามชั้น พิกัดขั้ว ทรงกระบอก ทรงกลม จาโคเบียน จุดศูนย์กลางมวล และโมเมนต์ความเฉื่อย" },
      { id: "vector", n: 4, title: "ฟังก์ชันเวกเตอร์และแคลคูลัสเวกเตอร์", en: "Vector Functions & Vector Calculus", blurb: "เส้นโค้งในอวกาศ ความโค้ง สนามเวกเตอร์ divergence curl อินทิกรัลตามเส้น ทฤษฎีบท Green Gauss และ Stokes" },
      { id: "engineering", n: 5, title: "การประยุกต์ทางวิศวกรรม", en: "Engineering Applications", blurb: "ไฟฟ้า: สนามและศักย์ แมกซ์เวลล์ · เครื่องกล: ความร้อน ของไหล มวล · โยธา: ภูมิประเทศ ดินขุด-ถม หน้าตัด ซึมผ่าน" },
      { id: "labs", n: 6, title: "ห้องแล็บ", en: "Labs", blurb: "เครื่องมือโต้ตอบรวมทุกบท: พื้นผิว gradient จุดวิกฤต อินทิกรัล เส้นโค้ง สนามเวกเตอร์ Gauss–Stokes" },
    ],
    sub: [
      { slug: "functions-of-several-variables", part: "functions", short: "ฟังก์ชันหลายตัวแปร", title: "ฟังก์ชันหลายตัวแปร (Functions of Several Variables) คืออะไร: โดเมน กราฟผิว เส้นชั้นความสูง และลิมิต", en: "Functions of Several Variables", sym: "f(x,y)", prefix: "F",
        summary: "z = f(x, y) กราฟเป็นผิว โดเมนและเรนจ์ เส้นชั้นความสูง (level curves) ผิวระดับ (level surfaces) ผิวกำลังสอง ลิมิตตามหลายเส้นทางและความต่อเนื่อง พร้อมแล็บพื้นผิว 3 มิติกับแผนที่ contour" },
      { slug: "partial-derivatives", part: "derivatives", short: "อนุพันธ์ย่อย", title: "อนุพันธ์ย่อย (Partial Derivatives): สูตร ตัวอย่าง ระนาบสัมผัส กฎลูกโซ่ และการประมาณความคลาดเคลื่อน", en: "Partial Derivatives", sym: "∂f/∂x", prefix: "P",
        summary: "อนุพันธ์ย่อยคืออะไร ความหมายเชิงเรขาคณิต อนุพันธ์อันดับสูงและทฤษฎีบทของแคลโร ระนาบสัมผัสและการประมาณเชิงเส้น ผลต่างรวม กฎลูกโซ่ อนุพันธ์โดยปริยาย และการแพร่ความคลาดเคลื่อน" },
      { slug: "gradient-directional-derivative", part: "derivatives", short: "Gradient · ทิศทาง", title: "เกรเดียนต์ (Gradient) และอนุพันธ์ตามทิศ (Directional Derivative): ความหมาย สูตร และตัวอย่าง", en: "Gradient & Directional Derivative", sym: "∇f", prefix: "G",
        summary: "∇f ชี้ทางขึ้นชันที่สุด D_u f = ∇f·u ตั้งฉากกับเส้นชั้นความสูง เวกเตอร์ปกติของผิวระดับ ระนาบสัมผัสของ F(x,y,z)=c และ gradient descent พร้อมแล็บกราฟขั้ว" },
      { slug: "optimization", part: "derivatives", short: "ค่าสุดขีด · Lagrange", title: "ค่าสูงสุด-ต่ำสุดของฟังก์ชันหลายตัวแปร: จุดวิกฤต Hessian ตัวคูณลากรองจ์ (Lagrange Multiplier) และกำลังสองน้อยสุด", en: "Optimization, Lagrange Multipliers & Least Squares", sym: "∇f=0", prefix: "O",
        summary: "∇f = 0 การทดสอบอนุพันธ์อันดับสอง (D = fxx fyy − fxy²) ค่าสุดขีดสัมบูรณ์บนบริเวณปิด ตัวคูณลากรองจ์ λ ความหมายของ λ การถดถอยเชิงเส้นด้วยกำลังสองน้อยสุด และโจทย์ออกแบบวิศวกรรม" },
      { slug: "multiple-integrals", part: "integrals", short: "อินทิกรัลหลายชั้น", title: "อินทิกรัลสองชั้นและสามชั้น (Double & Triple Integrals): พิกัดขั้ว ทรงกระบอก ทรงกลม และ Jacobian", en: "Double & Triple Integrals", sym: "∬", prefix: "M",
        summary: "ผลรวมรีมันน์ในสองมิติ ทฤษฎีบทฟูบินี บริเวณ type I/II สลับลำดับ พิกัดขั้ว อินทิกรัลสามชั้น พิกัดทรงกระบอกและทรงกลม จาโคเบียนเปลี่ยนตัวแปร มวล จุดศูนย์กลางมวล และโมเมนต์ความเฉื่อย" },
      { slug: "vector-functions", part: "vector", short: "ฟังก์ชันเวกเตอร์", title: "ฟังก์ชันเวกเตอร์ (Vector-Valued Functions): เส้นโค้งในอวกาศ ความเร็ว ความเร่ง ความยาวส่วนโค้ง และความโค้ง", en: "Vector-Valued Functions & Space Curves", sym: "r(t)", prefix: "R",
        summary: "r(t) = ⟨x(t), y(t), z(t)⟩ ลิมิต อนุพันธ์ อินทิกรัล เส้นสัมผัส ความเร็ว-ความเร่ง ลูกกระสุน ความยาวส่วนโค้ง ความโค้ง κ กรอบ Frenet–Serret (T, N, B) torsion และ a_T a_N พร้อมแล็บเส้นโค้ง 3 มิติ" },
      { slug: "vector-fields", part: "vector", short: "สนามเวกเตอร์ · div · curl", title: "สนามเวกเตอร์ (Vector Fields): Gradient, Divergence, Curl และสนามอนุรักษ์", en: "Vector Fields: Divergence & Curl", sym: "∇·F", prefix: "D",
        summary: "F(x,y,z) ตัวดำเนินการ ∇ ดีเวอร์เจนซ์ เคิร์ล ลาปลาเซียน เอกลักษณ์ curl(grad)=0 และ div(curl)=0 สนามอนุรักษ์และฟังก์ชันศักย์ เส้นกระแส พร้อมแล็บสนามเวกเตอร์ที่วัด div curl บนวงกลม" },
      { slug: "line-integrals", part: "vector", short: "อินทิกรัลตามเส้น · Green", title: "อินทิกรัลตามเส้น (Line Integrals) งานของแรง และทฤษฎีบทกรีน (Green's Theorem)", en: "Line Integrals & Green's Theorem", sym: "∮", prefix: "L",
        summary: "∫ f ds และ ∫ F·dr งานของแรงตามเส้นทาง ทฤษฎีบทมูลฐานของอินทิกรัลตามเส้น ความไม่ขึ้นกับเส้นทาง ทฤษฎีบทกรีนทั้งรูปการหมุนและฟลักซ์ พื้นที่ด้วยอินทิกรัลเส้น และตัวอย่างวิศวกรรม" },
      { slug: "surface-integrals", part: "vector", short: "ผิว · Gauss · Stokes", title: "อินทิกรัลบนผิว (Surface Integrals) ฟลักซ์ ทฤษฎีบทดีเวอร์เจนซ์ (Gauss) และทฤษฎีบทสโตกส์ (Stokes)", en: "Surface Integrals, Divergence Theorem & Stokes' Theorem", sym: "∯", prefix: "S",
        summary: "ผิวพารามิเตอร์ พื้นที่ผิว ฟลักซ์ ∬F·n dS ทฤษฎีบทดีเวอร์เจนซ์ ทฤษฎีบทสโตกส์ กฎของเกาส์ กฎของฟาราเดย์ และสมการแมกซ์เวลล์ พร้อมตัวตรวจ Gauss–Stokes ที่คำนวณทั้งสองฝั่ง" },
      { slug: "electrical-engineering", part: "engineering", short: "ไฟฟ้า", title: "แคลคูลัสหลายตัวแปรในวิศวกรรมไฟฟ้า: สนามไฟฟ้า ศักย์ กฎของเกาส์ ตัวเก็บประจุ และสมการแมกซ์เวลล์", en: "Multivariable Calculus in Electrical Engineering", sym: "E=−∇V", prefix: "E",
        summary: "E = −∇V ประจุจุดและแล็บลากประจุ กฎของเกาส์ในรูปปริพันธ์และอนุพันธ์ สมการลาปลาซ-พัวซอง ความจุของตัวเก็บประจุ ฟลักซ์แม่เหล็กและกฎของฟาราเดย์ เวกเตอร์พอยน์ติง และความต้านทานจากสนาม" },
      { slug: "mechanical-engineering", part: "engineering", short: "เครื่องกล", title: "แคลคูลัสหลายตัวแปรในวิศวกรรมเครื่องกล: การนำความร้อน การไหลของของไหล จุดศูนย์กลางมวล และจาโคเบียนหุ่นยนต์", en: "Multivariable Calculus in Mechanical Engineering", sym: "q=−k∇T", prefix: "K",
        summary: "กฎของฟูริเยร์ q = −k∇T สมการความร้อนและลาปลาซ ท่อกลมและผนัง ความต่อเนื่อง ∇·v = 0 ความหมุนวน (vorticity) ของไหล จุดศูนย์กลางมวลและโมเมนต์ความเฉื่อย อนุพันธ์ย่อยทางเทอร์โมไดนามิกส์ และจาโคเบียนแขนกล" },
      { slug: "civil-engineering", part: "engineering", short: "โยธา", title: "แคลคูลัสหลายตัวแปรในวิศวกรรมโยธา: ภูมิประเทศ ดินขุด-ถม คุณสมบัติหน้าตัด แรงดันน้ำ และการไหลซึมของน้ำ", en: "Multivariable Calculus in Civil Engineering", sym: "cut/fill", prefix: "C",
        summary: "แผนที่เส้นชั้นความสูง ความชันและทิศน้ำไหล ปริมาตรดินขุด-ถมด้วยอินทิกรัลสองชั้น ระดับสมดุล A ȳ I ของหน้าตัดด้วยทฤษฎีบทกรีน น้ำหนักแผ่นพื้นที่กระจายไม่สม่ำเสมอ แรงดันน้ำบนผิวโค้ง และฟลักซ์ซึมผ่านดิน" },
      { slug: "multivariable-lab", part: "labs", short: "แล็บรวม", title: "แล็บแคลคูลัสหลายตัวแปร: พื้นผิว gradient จุดวิกฤต อินทิกรัล เส้นโค้ง สนามเวกเตอร์ Gauss–Stokes ในหน้าเดียว", en: "Multivariable Calculus Lab Bench", sym: "⚗", tag: "แล็บรวม",
        summary: "ห้องแล็บ 19 ชุดในหน้าเดียว: พื้นผิวและระนาบสัมผัส gradient และ gradient descent จุดวิกฤต Lagrange กำลังสองน้อยสุด อินทิกรัลสองชั้น-สามชั้น Jacobian เส้นโค้งในอวกาศ สนามเวกเตอร์ และตัวตรวจ Gauss–Stokes" },
    ],
  },
  {
    // Topic 25 (added 2026-10-18): DC circuit analysis — one long lesson (8 sections, formula cards B E K S N T R H),
    // a full-width virtual lab with an MNA solver (DC + trapezoidal transient) and a 26-problem bank with unlimited practice.
    // Engine, circuit builders, schematic renderer: assets/dc-core.js · lab: assets/dc-lab.js · widgets + problems: assets/dc-lesson.js
    slug: "dc-circuits",
    title: "วงจรไฟฟ้ากระแสตรง",
    en: "DC Circuit Analysis",
    sym: "Ω",
    summary: "วงจร DC ตั้งแต่ศูนย์ถึงระดับโอลิมปิก: ปริมาณพื้นฐาน R L C แหล่งจ่ายไม่อิสระ KCL KVL อนุกรม-ขนาน Δ-Y วิธีโหนด เมช MNA เทวินิน นอร์ตัน กำลังสูงสุด ทรานเซียนต์ RC RL RLC เทคโนโลยี DC ล่าสุด แล็บต่อวงจรที่แก้สมการจริง และโจทย์ 4 ระดับ",
  },
  {
    // Topic 26 (added 2026-10-24): sequences & series as a full chapter — appended so no chapter number moved (menu: math tabs, group "ลำดับ · อนุกรม").
    // The short overview stays at /learn/limits/sequences-series/ (3.1). Labs: assets/seq-lab.js (sq-lab, sq-test, sq-taylor) + assets/series-lab.js
    // (sr-sums sr-integral sr-alt sr-quiz sr-power sr-need sr-laurent sr-drill sr-approx) · figures: scripts/sr_figs.py · every worked number checked with sympy.
    slug: "sequences-and-series",
    title: "ลำดับและอนุกรม: จากลำดับถึงอนุกรมโลรองต์",
    en: "Sequences & Series",
    sym: "Σ",
    summary: "ลำดับ ลิมิตของลำดับ อนุกรมอนันต์ การทดสอบการลู่เข้าทุกแบบ อนุกรมสลับ อนุกรมกำลัง อนุกรมเทย์เลอร์-แมคลอริน อนุกรมโลรองต์ และอุปนัยแบบเข้ม ตั้งแต่ระดับเตรียมสอบเข้ามหาวิทยาลัยถึงคณิตศาสตร์วิศวกรรม พร้อมเครื่องคิดเลขแสดงวิธีทำ 6 ชุด แล็บ 23 ชุด แนวข้อสอบ 60 ข้อ และเครื่องสุ่มโจทย์",
    fxHint: "พิมพ์ เช่น geometric, telescoping, faulhaber, recurrence, generating function, euler-maclaurin, frobenius, strong induction, ratio, radius, maclaurin, laurent, z-transform",
    parts: [
      { id: "sequences", n: 1, title: "ลำดับ", en: "Sequences", blurb: "ลำดับเลขคณิต เรขาคณิต เวียนเกิด ลิมิตของลำดับ ε–N ทฤษฎีบทแซนด์วิช ลำดับทางเดียวมีขอบเขต และลำดับโคชี" },
      { id: "series", n: 2, title: "อนุกรมและการทดสอบการลู่เข้า", en: "Series & Convergence Tests", blurb: "ผลบวกย่อย อนุกรมเรขาคณิต กล้องส่องทางไกล อนุกรม p การทดสอบทุกแบบ อนุกรมสลับ และการลู่เข้าแบบสัมบูรณ์-มีเงื่อนไข" },
      { id: "power", n: 3, title: "อนุกรมกำลัง เทย์เลอร์ และโลรองต์", en: "Power, Taylor & Laurent Series", blurb: "รัศมีการลู่เข้า อนุพันธ์-อินทิกรัลทีละพจน์ อนุกรมเทย์เลอร์-แมคลอรินพร้อมเศษเหลือ และอนุกรมโลรองต์บนวงแหวนในระนาบเชิงซ้อน" },
      { id: "practice", n: 4, title: "การประยุกต์ แล็บ และแนวข้อสอบ", en: "Applications, Labs & Exam Practice", blurb: "อนุกรมในวงจร สัญญาณดิจิทัล การแปลง Z วิธีเชิงตัวเลข แล็บรวม และแนวข้อสอบเข้ามหาวิทยาลัยถึงไฟนอลพร้อมเครื่องสุ่มโจทย์" },
      { id: "tools", n: 5, title: "เครื่องคิดเลขและอุปนัยแบบเข้ม", en: "Calculators & Strong Induction", blurb: "เครื่องคิดเลขลำดับและอนุกรมที่แสดงวิธีทำด้วยเลขแม่นตรงทั้งระดับพื้นฐาน กลาง ขั้นสูง และการพิสูจน์ด้วยอุปนัยแบบเข้มพร้อมแล็บฝึกพิสูจน์" },
    ],
    sub: [
      { slug: "sequences", part: "sequences", short: "ลำดับ · ลิมิตของลำดับ", title: "ลำดับ (Sequences): เลขคณิต เรขาคณิต เวียนเกิด ลิมิตของลำดับ และทฤษฎีบทการลู่เข้า", en: "Sequences & Their Limits", sym: "aₙ", prefix: "Q",
        summary: "นิยามลำดับ สูตรพจน์ทั่วไป ลำดับเลขคณิต เรขาคณิต ฮาร์มอนิก ความสัมพันธ์เวียนเกิดและสมการลักษณะเฉพาะ ลิมิต ε–N ทฤษฎีบทลิมิต แซนด์วิช ลำดับทางเดียวมีขอบเขต ลำดับย่อย ลำดับโคชี และลิมิตมาตรฐาน" },
      { slug: "infinite-series", part: "series", short: "อนุกรมอนันต์", title: "อนุกรมอนันต์ (Infinite Series): ผลบวกย่อย อนุกรมเรขาคณิต กล้องส่องทางไกล ฮาร์มอนิก และอนุกรม p", en: "Infinite Series", sym: "Σaₙ", prefix: "S",
        summary: "อนุกรมคือลิมิตของผลบวกย่อย อนุกรมเรขาคณิตและทศนิยมซ้ำ อนุกรมกล้องส่องทางไกล ฮาร์มอนิก อนุกรม p สมบัติเชิงเส้น nth-term test สูตรผลบวก Σk Σk² Σk³ และอนุกรมเลขคณิต-เรขาคณิต พร้อมแล็บผลบวกย่อย" },
      { slug: "convergence-tests", part: "series", short: "การทดสอบการลู่เข้า", title: "การทดสอบการลู่เข้าของอนุกรม (Convergence Tests): พจน์ที่ n ปริพันธ์ เปรียบเทียบ อัตราส่วน ราก และผังเลือกใช้", en: "Convergence Tests for Series", sym: "ρ < 1", prefix: "T",
        summary: "nth-term test การทดสอบด้วยปริพันธ์และขอบเขตเศษเหลือ การเปรียบเทียบโดยตรงและแบบลิมิต อัตราส่วน ราก การควบแน่นของโคชี ราบี และผังตัดสินใจเลือกการทดสอบ พร้อมเกมฝึกเลือกการทดสอบ" },
      { slug: "alternating-series", part: "series", short: "อนุกรมสลับ · ลู่เข้าสัมบูรณ์", title: "อนุกรมสลับและการลู่เข้าแบบสัมบูรณ์ (Alternating Series & Absolute Convergence): ไลบ์นิซ ความคลาดเคลื่อน และการจัดเรียงใหม่", en: "Alternating Series & Absolute Convergence", sym: "±", prefix: "A",
        summary: "การทดสอบอนุกรมสลับ (Leibniz) ขอบเขตความคลาดเคลื่อน ลู่เข้าแบบสัมบูรณ์และมีเงื่อนไข ทฤษฎีบทการจัดเรียงใหม่ของรีมันน์ การทดสอบดีริชเลต์-อาเบล และผลคูณโคชี พร้อมแล็บจัดเรียงอนุกรมให้ได้ผลบวกที่ต้องการ" },
      { slug: "power-series", part: "power", short: "อนุกรมกำลัง", title: "อนุกรมกำลัง (Power Series): รัศมีและช่วงการลู่เข้า อนุพันธ์-อินทิกรัลทีละพจน์ และการแทนฟังก์ชัน", en: "Power Series", sym: "Σcₙxⁿ", prefix: "P",
        summary: "รูปทั่วไป Σcₙ(x − a)ⁿ หารัศมีการลู่เข้าด้วยอัตราส่วน ราก และโคชี-อาดามาร์ ตรวจปลายช่วง อนุพันธ์และอินทิกรัลทีละพจน์ แทนฟังก์ชันด้วยอนุกรมเรขาคณิต ทฤษฎีบทของอาเบล และแก้สมการเชิงอนุพันธ์ด้วยอนุกรม" },
      { slug: "taylor-series", part: "power", short: "อนุกรมเทย์เลอร์ · แมคลอริน", title: "อนุกรมเทย์เลอร์และแมคลอริน (Taylor & Maclaurin Series): สูตร ตารางอนุกรม เศษเหลือ ทวินาม และการประมาณค่า", en: "Taylor & Maclaurin Series", sym: "f⁽ⁿ⁾/n!", prefix: "Y",
        summary: "สร้างพหุนามเทย์เลอร์ ตารางแมคลอรินที่ต้องจำ ทฤษฎีบทเทย์เลอร์และเศษเหลือลากรองจ์ จำนวนพจน์ที่ต้องใช้ อนุกรมทวินาม เทคนิคแทนค่า คูณ หาร หาลิมิตด้วยอนุกรม หาผลบวกอนุกรม สูตรออยเลอร์ และฟังก์ชันที่ไม่ใช่ฟังก์ชันวิเคราะห์" },
      { slug: "laurent-series", part: "power", short: "อนุกรมโลรองต์", title: "อนุกรมโลรองต์ (Laurent Series): บริเวณวงแหวน ภาวะเอกฐาน เรซิดิว และการแปลง Z", en: "Laurent Series", sym: "Σaₙzⁿ", prefix: "L",
        summary: "ทำไมอนุกรมเทย์เลอร์ใช้ไม่ได้ใกล้จุดเอกฐาน วงแหวนการลู่เข้า ส่วนหลัก กระจาย 1/((z−1)(z−2)) ทั้งสามบริเวณ จุดเอกฐานถอดได้ โพล เอกฐานแท้ เรซิดิวและทฤษฎีบทเรซิดิว และการแปลง Z ที่แท้จริงคืออนุกรมโลรองต์" },
      { slug: "engineering-applications", part: "practice", short: "อนุกรมในงานวิศวกรรม", title: "อนุกรมในงานวิศวกรรม (Series in Engineering): การประมาณ วงจรไม่เชิงเส้น สัญญาณดิจิทัล การแปลง Z และวิธีเชิงตัวเลข", en: "Series in Engineering", sym: "≈", prefix: "E",
        summary: "ประมาณมุมเล็กและคาบลูกตุ้ม แบบจำลองสัญญาณเล็กของไดโอด บันไดตัวต้านทานอนันต์ การคำนวณ sin และ eˣ ในไมโครคอนโทรลเลอร์ ตัวกรองดิจิทัลและการแปลง Z มูลค่าปัจจุบันของโครงการ และการแพร่ความคลาดเคลื่อน" },
      { slug: "exam-practice", part: "practice", short: "แนวข้อสอบ · โจทย์สุ่ม", title: "แนวข้อสอบลำดับและอนุกรม (Exam Practice): เตรียมสอบเข้ามหาวิทยาลัย มิดเทอม และไฟนอล พร้อมเฉลยละเอียดและโจทย์สุ่ม", en: "Sequences & Series Exam Practice", sym: "✓", tag: "โจทย์ 60 ข้อ 3 ระดับ + เครื่องสุ่มโจทย์",
        summary: "โจทย์แบ่งสามระดับ: เตรียมสอบเข้ามหาวิทยาลัย (A-Level · TCAS) แคลคูลัส 1-2 ในมหาวิทยาลัย และคณิตศาสตร์วิศวกรรมขั้นสูง ทุกข้อมีเฉลยทีละขั้น พร้อมเครื่องสุ่มโจทย์ไม่จำกัดที่ตรวจคำตอบให้ทันที" },
      { slug: "series-lab", part: "practice", short: "แล็บรวม", title: "แล็บลำดับและอนุกรม (Series Lab): ผลบวกย่อย การทดสอบ อนุกรมกำลัง เทย์เลอร์ และโลรองต์ในหน้าเดียว", en: "Sequences & Series Lab Bench", sym: "▶", tag: "แล็บ 12 ชุด พิมพ์สมการเองได้",
        summary: "รวมเครื่องมือโต้ตอบทุกบท: สำรวจลำดับและใยแมงมุม ผลบวกย่อย ทดสอบการลู่เข้า ขอบเขตปริพันธ์ จัดเรียงอนุกรมสลับ รัศมีการลู่เข้าในระนาบเชิงซ้อน พหุนามเทย์เลอร์ จำนวนพจน์ที่ต้องใช้ และวงแหวนโลรองต์" },
      // 26.11–26.12 (added 2026-10-26): exact-arithmetic calculators (assets/seq-calc.js) and strong induction (assets/strong-ind.js)
      { slug: "calculators", part: "tools", short: "เครื่องคิดเลข · วิธีทำ", title: "เครื่องคิดเลขลำดับและอนุกรม (Sequence & Series Calculators): พื้นฐาน กลาง ขั้นสูง พร้อมวิธีทำและโหมดฝึก", en: "Sequence & Series Calculators", sym: "Σ=", prefix: "C", tag: "6 เครื่องมือ · เลขแม่นตรง · โหมดฝึก",
        summary: "ลำดับเลขคณิต-เรขาคณิต (กรอก 3 ค่า หาที่เหลือ) ซิกมาแบบรูปปิด (สูตรผลบวกกำลัง กล้องส่องทางไกล พหุนาม×rᵏ) หาสูตรจากพจน์ด้วยตารางผลต่าง แก้ความสัมพันธ์เวียนเกิดพร้อมฟังก์ชันก่อกำเนิดและบทพิสูจน์ ออยเลอร์–แมคลอริน ทศนิยมซ้ำ และเงินงวด ทุกเครื่องมือแสดงวิธีทำและสุ่มโจทย์ฝึก" },
      { slug: "strong-induction", part: "tools", short: "อุปนัยแบบเข้ม", title: "อุปนัยแบบเข้ม (Strong Induction): หลักการ จำนวนกรณีฐาน ตัวอย่างเข้มข้น 17 ข้อ และแล็บฝึกพิสูจน์", en: "Strong Induction", sym: "∀j<n", prefix: "N", tag: "17 ตัวอย่าง · แล็บ 11 ชุด",
        summary: "หลักอุปนัยแบบเข้มและความเท่าเทียมกับอุปนัยธรรมดาและหลักการจัดอันดับดี กฎจำนวนกรณีฐาน แสตมป์และจำนวนโฟรเบเนียส ทฤษฎีบทหลักมูลเลขคณิต ฟีโบนัชชีและสูตรบิเนต์ ขอบเขตเรขาคณิต ช็อกโกแลต ปูกระเบื้อง เซกเคนดอร์ฟ เกมหยิบ merge sort เบซู และระบบควบคุมดิจิทัล" },
      // 26.13 (added 2026-11-14): Thai–English vocabulary for the whole chapter (search demand: "อนุกรม ภาษาอังกฤษ")
      { slug: "english-terms", part: "practice", short: "ศัพท์ภาษาอังกฤษ", title: "ลำดับและอนุกรม ภาษาอังกฤษ: ศัพท์ไทย–อังกฤษ วิธีอ่านสัญลักษณ์ และประโยคในข้อสอบ", en: "Sequences & Series Vocabulary", sym: "Aa", tag: "ศัพท์ไทย–อังกฤษ",
        summary: "ลำดับคือ sequence อนุกรมคือ series รวมศัพท์ทั้งบทไทย–อังกฤษ: เลขคณิต เรขาคณิต ผลต่างร่วม อัตราส่วนร่วม ลู่เข้า ลู่ออก การทดสอบ อนุกรมกำลัง เทย์เลอร์ อุปนัย พร้อมวิธีอ่านสัญลักษณ์และประโยคที่เจอในข้อสอบภาษาอังกฤษ" },
    ],
  },
  // Topic 27 (added 2026-11-09): precalculus, Thai + English edition — see src/topics-precalc.mjs
  ...PRECALC_TOPICS,
  {
    // Topic 28 (added 2026-11-14): ordinary differential equations — appended so no chapter number moved (menu group "สมการเชิงอนุพันธ์").
    // Labs: assets/ms-lab.js (ms-field slope field + Euler/Heun/RK4, ms-ode2 solver with steps and an RK4 check). Tool: /tools/ode-solver/.
    slug: "differential-equations",
    title: "สมการเชิงอนุพันธ์ (Differential Equations)",
    en: "Differential Equations",
    sym: "y′",
    summary: "สมการเชิงอนุพันธ์สามัญครบบท: การจำแนก อันดับหนึ่ง (แยกตัวแปร ตัวประกอบอินทิเกรต แม่นตรง เบอร์นูลลี) อันดับสอง (สามกรณีของราก สูตรออยเลอร์) ไม่เอกพันธ์ (เดาสัมประสิทธิ์ เรโซแนนซ์ บีต แปรผันพารามิเตอร์) สปริง RLC ไฟ AC วิธีเชิงตัวเลข และโจทย์ 32 ข้อ พร้อมแล็บแก้สมการแสดงวิธีทำ",
    sub: [
      { slug: "first-order", short: "อันดับหนึ่ง", title: "สมการเชิงอนุพันธ์อันดับหนึ่ง: แยกตัวแปร ตัวประกอบอินทิเกรต แม่นตรง เบอร์นูลลี", en: "First-Order ODEs", sym: "μ(t)", tag: "5 วิธี + RC RL",
        summary: "แยกตัวแปร สมการเชิงเส้นด้วยตัวประกอบอินทิเกรต สมการแม่นตรง เอกพันธ์แบบ y/x เบอร์นูลลี วงจร RC RL ไฟ AC การเย็นตัวของนิวตัน และถังผสม" },
      { slug: "second-order", short: "อันดับสอง", title: "สมการเชิงอนุพันธ์อันดับสอง: สมการลักษณะเฉพาะและสามกรณีของราก", en: "Second-Order Linear ODEs", sym: "r²", tag: "รากเชิงซ้อน → cos sin",
        summary: "สมการลักษณะเฉพาะ รากจริง รากซ้ำและที่มาของ te^{rt} รากเชิงซ้อนกับสูตรออยเลอร์ การเขียนเป็น R cos(ωt − φ) วรอนสเกียน และสมการยูเลอร์–โคชี" },
      { slug: "nonhomogeneous", short: "ไม่เอกพันธ์", title: "สมการไม่เอกพันธ์: เดาสัมประสิทธิ์ เรโซแนนซ์ บีต แปรผันพารามิเตอร์", en: "Nonhomogeneous ODEs", sym: "y_p", tag: "ตารางรูปเดา",
        summary: "ตารางรูปเดาและกฎคูณ t แรงขับ sin cos ทางลัดเลขเชิงซ้อน เรโซแนนซ์ บีตด้วยสูตรผลบวกเป็นผลคูณ และการแปรผันพารามิเตอร์กับ y″ + y = sec t" },
      { slug: "applications", short: "การประยุกต์", title: "การประยุกต์: มวล-สปริง วงจร RLC การหน่วง ไฟ AC ลูกตุ้ม", en: "ODE Applications", sym: "ζ", tag: "ตัวเลขจริง + แล็บ",
        summary: "เทียบมวล-สปริงกับ RLC ความถี่ธรรมชาติ อัตราส่วนการหน่วง ผลตอบสนองขั้นบันไดและ %OS สภาวะอยู่ตัว AC ทำไมเฟสเซอร์ใช้ได้ ลูกตุ้มมุมเล็ก และการเติบโต-สลาย" },
      { slug: "numerical-methods", short: "วิธีเชิงตัวเลข", title: "วิธีเชิงตัวเลข: Euler, Heun, RK4 ความแม่น เสถียรภาพ และระบบสมการ", en: "Numerical Methods for ODEs", sym: "RK4", tag: "แล็บสนามความชัน",
        summary: "ออยเลอร์จากเส้นสัมผัส ฮอยน์ รุงเงอ-คุตตาอันดับ 4 ตารางความคลาดเคลื่อนจริง เสถียรภาพของขนาดก้าว การแปลงอันดับสองเป็นระบบ และโค้ด Python" },
      { slug: "exam-practice", short: "โจทย์พร้อมเฉลย", title: "โจทย์สมการเชิงอนุพันธ์พร้อมเฉลย 32 ข้อ", en: "ODE Exam Practice", sym: "✓", tag: "32 ข้อ 3 ชุด",
        summary: "ชุด A อันดับหนึ่ง ชุด B อันดับสองและไม่เอกพันธ์ ชุด C สปริง RLC ยูเลอร์–โคชี และวิธีเชิงตัวเลข ทุกข้อตรวจด้วยการแทนกลับแล้ว" },
    ],
  },
  {
    // Topic 29 (added 2026-12-04): electromagnetics through integrals — the 10 pages were part "phys" of the integral chapter
    // (5.13–5.22, 2026-12-03) and moved here as 29.1–29.10; old URLs redirect (_redirects). Labs: assets/em-int.js, figures: scripts/em_figs.py.
    slug: "electromagnetics",
    title: "แม่เหล็กไฟฟ้าด้วยอินทิกรัล: จากประจุถึงหม้อแปลงและมอเตอร์",
    en: "Electromagnetics through Integrals",
    sym: "∮",
    summary: "ไล่จากฟิสิกส์ 2 สู่แม่เหล็กไฟฟ้าวิศวกรรม แล้วจบที่หม้อแปลงและเครื่องจักรกลไฟฟ้า: ประจุ กระแส สนามไฟฟ้า กฎของเกาส์ ศักย์และความจุ บิโอต์–ซาวาร์ต แอมแปร์ ฟาราเดย์ ทุกเรื่องตั้งอินทิกรัลจากชิ้นเล็ก ๆ พร้อมแล็บ 3 มิติ",
    fxHint: "พิมพ์ เช่น coulomb, gauss, flux, potential, capacitance, biot-savart, ampere, inductance, faraday, emf, transformer, torque",
    parts: [
      { id: "static", n: 1, title: "ไฟฟ้าสถิต", en: "Electrostatics", blurb: "ประจุและกระแส เวกเตอร์ 3 มิติ สนามไฟฟ้าจากประจุกระจาย กฎของเกาส์ ศักย์ ความจุ และพลังงานในสนาม" },
      { id: "mag", n: 2, title: "สนามแม่เหล็กจากกระแส", en: "Magnetostatics", blurb: "กฎของบิโอต์–ซาวาร์ต กฎของแอมแปร์ ฟลักซ์แม่เหล็ก และความเหนี่ยวนำ" },
      { id: "induct", n: 3, title: "การเหนี่ยวนำ หม้อแปลง และเครื่องจักรกล", en: "Induction, Transformers & Machines", blurb: "กฎของฟาราเดย์ แล้วต่อถึงหม้อแปลงไฟฟ้าและมอเตอร์-เครื่องกำเนิด" },
    ],
    sub: [
      { slug: "charge-current-integrals", part: "static", short: "ประจุ กระแส · คิดแบบชิ้นเล็ก dq", title: "ปริพันธ์ในฟิสิกส์ไฟฟ้า: ประจุ กระแส ความหนาแน่นประจุ และการคิดแบบชิ้นเล็ก dq", en: "Integrals in Electricity: Charge, Current & Charge Density", sym: "dq", prefix: "C",
        summary: "จุดเริ่มของหมวดแม่เหล็กไฟฟ้า: หั่น ประมาณ รวม ลิมิต q = ∫i dt แรงดันตัวเก็บประจุ λ σ ρ กับชิ้น dx วงแหวน 2πr dr เปลือก 4πr² dr ความหนาแน่นกระแส ความต้านทานของตัวนำเรียว และพลังงาน" },
      { slug: "vectors-3d-em", part: "static", short: "เวกเตอร์ 3 มิติ · พิกัดทรงกระบอก ทรงกลม", title: "เวกเตอร์ 3 มิติสำหรับแม่เหล็กไฟฟ้า: R = r − r′ พิกัดทรงกระบอก ทรงกลม และ dl dS dV", en: "3D Vectors & Coordinate Systems for Electromagnetics", sym: "R̂", prefix: "V",
        summary: "จุดต้นเหตุกับจุดที่วัด เวกเตอร์ระยะทาง R = r − r′ และเวกเตอร์หนึ่งหน่วย พิกัดฉาก ทรงกระบอก ทรงกลม เวกเตอร์หน่วยที่เปลี่ยนทิศตามตำแหน่ง ชิ้นความยาว พื้นที่ ปริมาตร และขั้นตอน 5 ขั้นที่ใช้ตั้งอินทิกรัลสนามทุกข้อ พร้อมแล็บหมุนได้" },
      { slug: "electric-field-integrals", part: "static", short: "สนามไฟฟ้าจากประจุกระจาย", title: "สนามไฟฟ้าจากประจุกระจายต่อเนื่อง: แท่ง วงแหวน จาน ส่วนโค้ง ด้วยการอินทิเกรต", en: "Electric Field of Continuous Charge Distributions", sym: "∫dE", prefix: "E",
        summary: "dE = k dq R̂/R² แท่งประจุบนแนวแกนและแนวตั้งฉาก การแทนค่า x = y tan θ วงแหวน แผ่นจาน แผ่นอนันต์ σ/2ε₀ ส่วนโค้ง เส้นประจุยาว λ/2πε₀ρ แบบตำราแม่เหล็กไฟฟ้า และแล็บหั่นชิ้นดูการหักล้าง" },
      { slug: "gauss-law", part: "static", short: "ฟลักซ์ไฟฟ้า · กฎของเกาส์", title: "ฟลักซ์ไฟฟ้าและกฎของเกาส์: อินทิกรัลผิวปิด ∮E·dA กับทรงกลม ทรงกระบอก แผ่นระนาบ", en: "Electric Flux & Gauss's Law", sym: "∮E·dA", prefix: "O",
        summary: "ฟลักซ์คือผลบวกของ E·n̂ dA พิสูจน์ q/ε₀ ด้วยอินทิกรัลทรงกลม เลือกผิวเกาส์เซียน ทรงกลมตันประจุไม่สม่ำเสมอ เส้นประจุ สายโคแอก แผ่นระนาบ ฟลักซ์ผ่านแผ่นวงกลม และรูปแบบอนุพันธ์ ∇·D = ρ" },
      { slug: "electric-potential-capacitance", part: "static", short: "ศักย์ไฟฟ้า · ความจุ · พลังงานในสนาม", title: "ศักย์ไฟฟ้า ความจุไฟฟ้า และพลังงานในสนาม: V = −∫E·dl ความจุสายโคแอก และ ½εE²", en: "Electric Potential, Capacitance & Field Energy", sym: "−∫E·dl", prefix: "U",
        summary: "อินทิกรัลตามเส้น V = −∫E·dl ศักย์ของวงแหวนและจานแบบสเกลาร์ ความจุแผ่นขนาน ทรงกลม สายโคแอก (RG-58, สายแรงสูง) สนามสูงสุดที่ผิวตัวนำ พลังงาน ½εE² dV และพลังงานของทรงกลมประจุ" },
      { slug: "biot-savart-law", part: "mag", short: "สนามแม่เหล็ก · บิโอต์–ซาวาร์ต", title: "กฎของบิโอต์–ซาวาร์ต: สนามแม่เหล็กจากลวดตรง ส่วนโค้ง ขดวงกลม และโซลินอยด์", en: "Biot–Savart Law: Magnetic Field of Currents", sym: "I dl × R̂", prefix: "R",
        summary: "dB = (μ₀/4π) I dl × R̂/R² ลวดตรงยาวจำกัดและไม่จำกัด ส่วนโค้ง ขดสี่เหลี่ยม ขดวงกลมบนแกน คอยล์เฮล์มโฮลทซ์ โซลินอยด์จากการรวมขด และสนามใต้สายส่ง พร้อมแล็บ 3 มิติ dl × R" },
      { slug: "ampere-law-inductance", part: "mag", short: "กฎของแอมแปร์ · ฟลักซ์ · ความเหนี่ยวนำ", title: "กฎของแอมแปร์ ฟลักซ์แม่เหล็ก และความเหนี่ยวนำ: ทอรอยด์ สายโคแอก พลังงาน B²/2μ", en: "Ampère's Law, Magnetic Flux & Inductance", sym: "∮B·dl", prefix: "L",
        summary: "∮B·dl = μ₀I ลวดหนา สายโคแอก โซลินอยด์ ทอรอยด์ ฟลักซ์ผ่านขดข้างลวด (ได้ ln) ความเหนี่ยวนำทอรอยด์และสายโคแอก ความเหนี่ยวนำภายใน μ₀/8π จากพลังงาน ความเหนี่ยวนำร่วม และวงจรแม่เหล็ก" },
      { slug: "faraday-law", part: "induct", short: "กฎของฟาราเดย์ · แรงเคลื่อนเหนี่ยวนำ", title: "กฎของฟาราเดย์และแรงเคลื่อนไฟฟ้าเหนี่ยวนำ: ฟลักซ์เปลี่ยน ราวเลื่อน ขดหมุน เครื่องกำเนิด", en: "Faraday's Law & Induced EMF", sym: "−dΦ/dt", prefix: "FL",
        summary: "ℰ = −dΦ/dt ฟลักซ์เปลี่ยนได้สามทาง ราวเลื่อน แท่งหมุน ขดหมุนในสนาม 4.44 fNΦ ขดเคลื่อนออกจากลวดยาว สนามไฟฟ้าเหนี่ยวนำ ∮E·dl กระแสวน และแล็บเครื่องกำเนิด" },
      { slug: "transformer-integrals", part: "induct", short: "หม้อแปลงไฟฟ้า · Φ = (1/N)∫v dt", title: "หม้อแปลงไฟฟ้าด้วยอินทิกรัล: ฟลักซ์ Φ = (1/N)∫v dt สมการ 4.44 fNΦ กระแสพุ่งเข้า และการสูญเสียในแกน", en: "Transformers through Integrals: Flux, Inrush & Core Loss", sym: "∫v dt", prefix: "TR",
        summary: "ทำไมหม้อแปลงใช้ไฟ DC ไม่ได้ อินทิเกรตแรงดันได้ฟลักซ์ ออกแบบจำนวนรอบ คลื่นสี่เหลี่ยม ค่าคงที่ของการอินทิเกรตกับกระแสพุ่งเข้า วงจรแม่เหล็ก กระแสกระตุ้น การสูญเสียฮิสเทอรีซิส ∮H dB และกระแสวนในแผ่นเหล็ก" },
      { slug: "electric-machines-integrals", part: "induct", short: "เครื่องจักรกลไฟฟ้า · ฟลักซ์ต่อขั้ว · แรงบิด", title: "เครื่องจักรกลไฟฟ้าด้วยอินทิกรัล: ฟลักซ์ต่อขั้ว แรงเคลื่อนเหนี่ยวนำ ตัวประกอบขด โคเอเนอร์ยีและแรงบิด", en: "Electric Machines through Integrals: Flux per Pole, EMF & Torque", sym: "∂W′/∂θ", prefix: "MC",
        summary: "แรงบนตัวนำ ∫I dl × B แรงบิดของขด ฟลักซ์ต่อขั้ว 2B_mℓr ตัวประกอบช่วงขดและตัวประกอบการกระจาย แรงเคลื่อนเครื่องกำเนิด DC และ AC พลังงานกับโคเอเนอร์ยี แรงบิดรีลักแตนซ์ สนามหมุน 3/2 และค่าเฉลี่ยกำลัง" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Reading order (added 2026-12-04). Chapter numbers stay what they are (a topic's place in TOPICS, the number written on
// its Thai pages, share images, videos and notes; English pages number the chapters inside their own course: Chapter 1, 2, …), but readers move through the library in curriculum order: these four tracks
// decide the order of the cards on /learn/ (<!--topic-cards-->) and every "previous / next chapter" link.
// A new Thai topic must be added to one track (the build stops otherwise); English editions follow their Thai twin.
const LEARN_TRACKS = [
  { key: "foundations", name: "คณิตศาสตร์พื้นฐาน", en: "Mathematical foundations", level: "ม.ปลาย – ปี 1",
    lede: "ปูพื้นจากพรีแคลคูลัสถึงแคลคูลัสตัวแปรเดียว ทุกวิชาในสายต่อไปใช้เครื่องมือจากสายนี้",
    slugs: ["precalculus", "functions", "trigonometry", "limits", "differential-calculus", "integral-calculus", "sequences-and-series"] },
  { key: "engineering-math", name: "คณิตศาสตร์วิศวกรรม", en: "Engineering mathematics", level: "ปี 1 – ปี 2",
    lede: "เวกเตอร์ เมทริกซ์ แคลคูลัสหลายตัวแปร แม่เหล็กไฟฟ้า สมการเชิงอนุพันธ์ แล้วจบที่การแปลงลาปลาซและอนุกรมฟูเรียร์ที่ใช้ในทุกวิชาไฟฟ้า",
    slugs: ["vector-algebra", "linear-algebra", "multivariable-calculus", "electromagnetics", "differential-equations", "laplace-transform", "fourier-series"] },
  { key: "circuits-systems", name: "วงจร สัญญาณ และระบบควบคุม", en: "Circuits, signals & control", level: "ปี 2 – ปี 3",
    lede: "เริ่มจากวงจรไฟฟ้ากระแสตรง ไปสู่ผลตอบสนองของระบบอันดับหนึ่ง-สอง สัญญาณ เครื่องมือวัด และระบบควบคุมป้อนกลับ",
    slugs: ["dc-circuits", "first-order-system", "second-order-system", "signals", "function-generator", "control-systems"] },
  { key: "power-applications", name: "ไฟฟ้ากำลังและงานประยุกต์", en: "Power engineering and applications", level: "ปี 3 – ทำงานจริง",
    lede: "อิเล็กทรอนิกส์กำลัง ระบบไฟฟ้ากำลัง มอเตอร์และการควบคุม PLC เซนเซอร์ แล้วนำไปออกแบบโซลาร์เซลล์และระบบชาร์จรถไฟฟ้า",
    slugs: ["power-electronics", "power-systems", "power-factor", "ac-induction-motor", "motor-control", "plc", "sensors-transducers", "solar-pv", "ev-charging"] },
];
{
  const thSlugs = TOPICS.filter((t) => !t.lang).map((t) => t.slug);
  const tracked = LEARN_TRACKS.flatMap((k) => k.slugs);
  const missing = thSlugs.filter((s) => !tracked.includes(s));
  const unknown = tracked.filter((s) => !thSlugs.includes(s));
  const twice = tracked.filter((s, i) => tracked.indexOf(s) !== i);
  if (missing.length || unknown.length || twice.length)
    throw new Error(`LEARN_TRACKS (build.mjs): ${missing.length ? `add ${missing.join(", ")} to a track` : ""}${unknown.length ? ` unknown slug ${unknown.join(", ")}` : ""}${twice.length ? ` listed twice: ${twice.join(", ")}` : ""}`);
}
// short names for the home-page track map (<!--track-map-->); every tracked topic needs one
const TOPIC_SHORT = {
  precalculus: "พรีแคลคูลัส", functions: "ฟังก์ชัน", trigonometry: "ตรีโกณมิติ", limits: "ลิมิตและความต่อเนื่อง",
  "differential-calculus": "อนุพันธ์", "integral-calculus": "อินทิกรัล", "sequences-and-series": "ลำดับและอนุกรม",
  "vector-algebra": "เวกเตอร์", "linear-algebra": "พีชคณิตเชิงเส้น", "multivariable-calculus": "แคลคูลัสหลายตัวแปร", electromagnetics: "แม่เหล็กไฟฟ้า",
  "differential-equations": "สมการเชิงอนุพันธ์", "laplace-transform": "การแปลงลาปลาซ", "fourier-series": "อนุกรมฟูเรียร์",
  "dc-circuits": "วงจรไฟฟ้ากระแสตรง", "first-order-system": "ระบบอันดับหนึ่ง", "second-order-system": "ระบบอันดับสอง",
  signals: "สัญญาณและระบบ", "function-generator": "เครื่องกำเนิดสัญญาณ · สโคป", "control-systems": "ระบบควบคุม",
  "power-electronics": "อิเล็กทรอนิกส์กำลัง", "power-systems": "ระบบไฟฟ้ากำลัง · ป้องกัน", "power-factor": "เพาเวอร์แฟกเตอร์",
  "ac-induction-motor": "มอเตอร์เหนี่ยวนำ", "motor-control": "ควบคุมมอเตอร์", plc: "PLC",
  "sensors-transducers": "เซนเซอร์ · ทรานส์ดิวเซอร์", "solar-pv": "โซลาร์เซลล์", "ev-charging": "ชาร์จรถ EV ที่บ้าน",
};
{
  const noShort = LEARN_TRACKS.flatMap((k) => k.slugs).filter((s) => !TOPIC_SHORT[s]);
  if (noShort.length) throw new Error(`TOPIC_SHORT (build.mjs): add a short name for ${noShort.join(", ")}`);
}
// Pages that cover the same subject at different levels or from different angles (added 2026-12-04). They are not
// duplicates, so none is redirected; instead each page of a group gets a box under its header saying what it is for and
// where the others are, so a reader who landed on the wrong one can switch. The build stops if an anchor is missing.
const PAGE_TWINS = [
  { name: "ฟังก์ชัน", pages: [
    ["/learn/functions/", "ฟังก์ชันฉบับวิศวกรรม", "ภาพรวมทั้งเรื่อง กราฟฟังก์ชันพื้นฐาน แล็บเลื่อน-ยืด-สะท้อน และ u(t) r(t) e^(−t/τ) ที่ใช้ในวงจร"],
    ["/learn/precalculus/functions/", "ฟังก์ชัน ม.4", "วิธีหาโดเมนและเรนจ์ทีละขั้น การบวกลบคูณหารฟังก์ชัน ฟังก์ชันประกอบ และแบบฝึกพร้อมเฉลย"],
    ["/learn/precalculus/graphs/", "การแปลงกราฟ", "เลื่อน ยืด หด สะท้อนกราฟทีละแบบอย่างละเอียด"],
    ["/learn/precalculus/inverse-functions/", "ฟังก์ชันผกผัน", "ฟังก์ชันหนึ่งต่อหนึ่ง วิธีหา f⁻¹ และกราฟสะท้อนเส้น y = x"] ] },
  { name: "ตรีโกณมิติ", pages: [
    ["/learn/trigonometry/", "สูตรตรีโกณมิติทั้งหมด", "รวมสูตรพร้อมชื่อสากลและตาราง sin cos tan 0°–90° สำหรับเปิดดูเร็ว"],
    ["/learn/precalculus/trigonometric-functions/", "ฟังก์ชันตรีโกณมิติ", "บทเรียนตั้งแต่ต้น: วงกลมหนึ่งหน่วย เรเดียน และกราฟ sin cos tan"],
    ["/learn/precalculus/applications-of-trigonometry/", "กฎไซน์ · กฎโคไซน์", "แก้สามเหลี่ยมใด ๆ พร้อมเครื่องแก้สามเหลี่ยม"],
    ["/learn/precalculus/trig-table/", "ตารางตรีโกณมิติ 0°–360°", "ค่าของทั้ง 6 ฟังก์ชันครบทุกจตุภาค"] ] },
  { name: "ลำดับและอนุกรม", pages: [
    ["/learn/sequences-and-series/", "ลำดับและอนุกรมฉบับเต็ม", "ทั้งบทตั้งแต่ลำดับถึงอนุกรมโลรองต์ พร้อมแล็บ เครื่องคิดเลข และแนวข้อสอบ"],
    ["/learn/limits/sequences-series/", "ฉบับสรุปหน้าเดียว", "ทบทวนสูตรหลักทั้งเรื่องในหน้าเดียวก่อนสอบ"],
    ["/learn/precalculus/sequences/", "ลำดับ ม.ปลาย", "ลำดับเลขคณิตและเรขาคณิตตามหลักสูตรมัธยม"],
    ["/learn/precalculus/series/", "อนุกรม ม.ปลาย", "สัญลักษณ์ซิกมา อนุกรมเลขคณิต เรขาคณิต และเงินผ่อน"] ] },
  { name: "ระบบอันดับหนึ่ง", pages: [
    ["/learn/first-order-system/", "ระบบอันดับหนึ่ง (แล็บ)", "มุมมองระบบ: ค่าคงตัวเวลา τ ผลตอบสนอง และการหา τ จากผลการวัด"],
    ["/learn/differential-equations/first-order/", "สมการเชิงอนุพันธ์อันดับหนึ่ง", "มุมมองคณิตศาสตร์: วิธีแก้สมการแบบต่าง ๆ ทีละขั้น"] ] },
  { name: "แบตเตอรี่รถยนต์ไฟฟ้า", pages: [
    ["/learn/ev-charging/battery-charging/", "แบตเตอรี่ · เวลาชาร์จ", "ความจุ kWh กับ Ah, SOC, CC-CV และการคำนวณเวลาชาร์จให้ใกล้ความจริง"],
    ["/learn/ev-charging/battery-health/", "ดูแลแบตให้อายุยืน", "แบตเสื่อมเพราะอะไร ปีละเท่าไรจากข้อมูลรถจริง และวิธีชาร์จที่งานวิจัยรองรับ"],
    ["/blog/ev-battery-myths/", "ความเชื่อผิด ๆ เรื่องแบต EV", "บทความอ่านง่าย 12 ข้อ แต่ละข้อมีหลักฐานจากงานวิจัย"] ] },
  { name: "ระบบอันดับสอง", pages: [
    ["/learn/second-order-system/", "ระบบอันดับสอง (แล็บ)", "มุมมองระบบ: ζ กับ ωn ตำแหน่งขั้ว และสเปกในโดเมนเวลา"],
    ["/learn/differential-equations/second-order/", "สมการเชิงอนุพันธ์อันดับสอง", "มุมมองคณิตศาสตร์: สมการลักษณะเฉพาะ รากสามกรณี และยูเลอร์–โคชี"],
    ["/learn/differential-equations/applications/", "สปริง · RLC · ζ", "นำสมการอันดับสองไปใช้กับระบบสปริงและวงจรจริง"] ] },
];
const TWIN_OF = new Map(PAGE_TWINS.flatMap((g) => g.pages.map(([route]) => [route, g])));
function twinNote(route) {
  const g = TWIN_OF.get(route);
  if (!g) return "";
  const me = g.pages.find((p) => p[0] === route);
  return `<aside class="note twin-note" aria-label="หน้าที่เนื้อหาใกล้เคียงกัน"><p><b>หน้านี้คือ${esc(me[1])}</b> — ${esc(me[2])}</p><p>เรื่อง${esc(g.name)}ยังมีอีก ${g.pages.length - 1} หน้า เลือกตามสิ่งที่ต้องการ:</p><ul>${g.pages
    .filter((p) => p !== me).map(([r, t, d]) => `<li><a href="${r}">${esc(t)}</a> — ${esc(d)}</li>`).join("")}</ul></aside>`;
}

// topics of one language in reading order (English editions sorted by the place of their Thai twin)
const READ_ORDER = LEARN_TRACKS.flatMap((k) => k.slugs);
const readPos = (t) => READ_ORDER.indexOf(t.lang ? t.thSlug : t.slug);
const readingList = (lang) => TOPICS.filter((t) => (t.lang || "th") === lang).sort((a, b) => readPos(a) - readPos(b));

// ---------------------------------------------------------------------------
// Language: a topic with lang: "en" is an English edition (pages under src/pages/learn/en/…, or in the folder of its "at"). Thai topics name their
// English edition with enSlug, English topics their Thai original with thSlug; sub-pages pair up by slug.
const UI = {
  th: { overview: "ภาพรวม", subIn: "หน้าย่อยใน", all: (n) => `ดูครบทุกส่วน · ${n} หน้า`, part: "ส่วนที่", open: "เปิดหน้า →", soon: "เร็วๆ นี้", fx: "สูตร", lab: "แล็บโต้ตอบ",
    opened: "เปิดแล้ว", prev: "← หน้าก่อนหน้า", next: "หน้าถัดไป →", nextT: "บทถัดไป →", back: "← ภาพรวม", more: "ไปต่อ →", lib: "คลังความรู้ทั้งหมด", libUrl: "/learn/",
    toc: "สารบัญ", faq: "คำถามที่พบบ่อย", fxFind: "ค้นหาสูตร", fxTotal: (n) => `ทั้งหมด ${n} สูตร`, fxAll: "ทุกหน้า", fxPages: "กรองตามหน้า",
    fxNone: "ไม่พบสูตรที่ตรงกัน ลองพิมพ์คำอื่น หรือใช้ภาษาอังกฤษ เช่น inverse, determinant, eigenvalue", share: "แชร์ให้เพื่อน", shareL: "แชร์หน้านี้", copy: "คัดลอกลิงก์",
    home: "หน้าแรก", library: "คลังความรู้", chapter: "บทที่", pagerL: "หน้าถัดไป", locale: "th_TH", subs: (n) => `${n} หน้าย่อย →`, read: "อ่านบทเรียน →" },
  en: { overview: "Overview", subIn: "Pages in ", all: (n) => `All parts · ${n} pages`, part: "Part", open: "Open →", soon: "Coming soon", fx: "Formulas", lab: "Interactive lab",
    opened: "Open", prev: "← Previous", next: "Next →", nextT: "Next chapter →", back: "← Overview", more: "Continue →", lib: "All lessons", libUrl: "/learn/en/",
    toc: "Contents", faq: "Frequently asked questions", fxFind: "Find a formula", fxTotal: (n) => `${n} formulas`, fxAll: "All pages", fxPages: "Filter by page",
    fxNone: "No matching formula. Try another word.", share: "Share", shareL: "Share this page", copy: "Copy link",
    home: "Home", library: "Lessons", chapter: "Chapter", pagerL: "Next page", locale: "en_US", subs: (n) => `${n} pages →`, read: "Read →" },
};
const EN_CHROME = [
  // Header strings only: exact text of src/layout.html → its English version (the English footer is footerEn(), the lessons panel
  // navLearnEn(), the switch langBar()). After editing a header line in the layout, update its pair here: the build warns about a
  // pair that no longer matches and about Thai text left in an English header.
  // English pages keep a shorter bar (Lessons · Calculators · Articles · History · More): nothing in it leads to a page in Thai,
  // so the Thai-only solutions and videos are left out. These two must run before the label pairs.
  ['\n      <a href="/solutions/" data-nav="solutions">เฉลยโจทย์</a>', ""],
  ['\n      <a href="/videos/" data-nav="videos">ดูคลิป</a>', ""],
  // the English edition has its own feed (its articles) and its own web app manifest, both written at the end of this file
  [`title="Mod's Engineering Mathematics — อัปเดตล่าสุด" href="/feed.xml"`, `title="Mod's Engineering Math: Articles" href="/en/feed.xml"`],
  ['href="/site.webmanifest"', 'href="/en/site.webmanifest"'],
  [">ข้ามไปที่เนื้อหา<", ">Skip to content<"],
  ["<small>อาจารย์มด · คณิตศาสตร์วิศวกรรม</small>", "<small>Lessons · Labs · Calculators</small>"],
  // the channel is narrated in Thai, so the YouTube button is left out of the English header; the English footer links to it (2026-12-29)
  ['\n      <a class="nav-yt-panel" href="https://www.youtube.com/@modsengineeringmath" target="_blank" rel="noopener">YouTube ↗</a>', ""],
  ['\n    <a class="btn btn-primary btn-sm nav-yt" href="https://www.youtube.com/@modsengineeringmath" target="_blank" rel="noopener">YouTube ↗</a>', ""],
  [`<meta property="og:site_name" content="Mod's Engineering Mathematics">`, `<meta property="og:site_name" content="Mod's Engineering Math">`],
  // the site name and "Home" stay in the English edition (added 2026-12-28)
  [`<a class="brand" href="/" aria-label="Mod's Engineering Mathematics หน้าแรก">`, `<a class="brand" href="/en/" aria-label="Mod's Engineering Math home">`],
  ['<a class="nav-home" href="/" data-nav="home">หน้าแรก<', '<a class="nav-home" href="/en/" data-nav="home">Home<'],
  ["ibm-plex-sans-thai-thai-400-normal.woff2", "ibm-plex-sans-thai-latin-400-normal.woff2"], // font preload
  ['aria-label="เมนูหลัก"', 'aria-label="Main menu"'],
  ['aria-controls="navtools">เครื่องมือ<', 'aria-controls="navtools">Calculators<'],
  ['<a href="/tools/" data-nav="tools">เครื่องมือคำนวณทั้งหมด<', '<a href="/en/tools/" data-nav="tools">All calculators<'],
  ['<span class="nav-h">คณิตศาสตร์</span>\n          <a href="/tools/derivative', '<span class="nav-h">Mathematics</span>\n          <a href="/tools/derivative'],
  ['<span class="nav-h">วิศวกรรมไฟฟ้า</span>\n          <a href="/tools/power', '<span class="nav-h">Electrical engineering</span>\n          <a href="/tools/power'],
  ['<span class="nav-h">งานเขียนและงานสอน</span>', '<span class="nav-h">Writing and teaching</span>'],
  ['<a href="/tools/derivative-calculator/">คำนวณอนุพันธ์ พร้อมวิธีทำ<', '<a href="/en/tools/derivative-calculator/">Derivative calculator<'],
  ['<a href="/tools/integral-calculator/">คำนวณปริพันธ์ (อินทิเกรต)<', '<a href="/en/tools/integral-calculator/">Integral calculator<'],
  ['<a href="/tools/area-calculator/">คำนวณพื้นที่ · ไร่ งาน ตารางวา<', '<a href="/en/tools/area-calculator/">Area calculator<'],
  ['<a href="/tools/laplace-transform-calculator/">การแปลงลาปลาซ<', '<a href="/en/tools/laplace-transform-calculator/">Laplace transform calculator<'],
  ['<a href="/tools/inverse-laplace-transform-calculator/">การแปลงลาปลาซผกผัน<', '<a href="/en/tools/inverse-laplace-transform-calculator/">Inverse Laplace calculator<'],
  ['<a href="/tools/fourier-series-calculator/">อนุกรมฟูเรียร์ a₀ aₙ bₙ<', '<a href="/en/tools/fourier-series-calculator/">Fourier series calculator<'],
  ['<a href="/tools/ode-solver/">แก้สมการเชิงอนุพันธ์ พร้อมวิธีทำ<', '<a href="/en/tools/ode-solver/">Differential equation solver<'],
  ['<a href="/tools/convolution-calculator/">คอนโวลูชันไม่ต่อเนื่อง<', '<a href="/en/tools/convolution-calculator/">Convolution calculator</a>\n          <a href="/en/tools/matrix-calculator/">Matrix calculator with steps<'], // its Thai edition is a lesson page: /learn/linear-algebra/matrix-lab/
  ['<a href="/tools/power-factor-calculator/">คำนวณเพาเวอร์แฟกเตอร์ · คาปาซิเตอร์<', '<a href="/en/tools/power-factor-calculator/">Power factor calculator<'],
  ['<a href="/tools/electricity-bill-calculator/">คำนวณค่าไฟฟ้า กฟน. กฟภ. 2569<', '<a href="/en/tools/electricity-bill-calculator/">Thailand electricity bill calculator<'],
  ['<a href="/tools/root-locus-bode-nyquist/">วาดรูทโลคัส · โบด · ไนควิสต์<', '<a href="/en/tools/root-locus-bode-nyquist/">Root locus, Bode, Nyquist plotter<'],
  ['<a href="/tools/latex-equation-editor/">เขียนสมการ LaTeX → PNG / SVG<', '<a href="/en/tools/latex-equation-editor/">LaTeX equation editor<'],
  ['href="/blog/" data-nav="blog">บทความ<', 'href="/en/blog/" data-nav="blog">Articles<'],
  // the English bar shows History where Thai pages show มีอะไรใหม่; the group of English links in "More" is not needed there
  ['<a class="nav-upd" href="/updates/" data-nav="updates">มีอะไรใหม่</a>', '<a class="nav-upd" href="/en/history/" data-nav="history">History</a>'],
  ['aria-controls="navmore">เพิ่มเติม<', 'aria-controls="navmore">More<'],
  ['<span class="nav-h">ประวัติศาสตร์</span>', '<span class="nav-h">History</span>'],
  ['<span class="nav-h">English</span>\n          <a href="/en/" lang="en">English home page</a>\n          <a href="/learn/en/" data-nav="en" lang="en">English lessons</a>\n          <a href="/en/blog/" lang="en">Articles in English</a>\n          <a href="/en/tools/" lang="en">Calculators in English</a>\n          <a href="/en/history/" lang="en">History in English</a>\n          <span class="nav-h">เว็บไซต์</span>', '<span class="nav-h">Site</span>'],
  ['\n          <a class="nav-upd-more" href="/updates/">มีอะไรใหม่ · บันทึกการปรับปรุง</a>', ""],
  ['<a href="/tools/lesson-editor/">เขียนบทเรียน Markdown + LaTeX<', '<a href="/en/tools/lesson-editor/">Markdown + LaTeX editor<'],
  ['<a href="/about/" data-nav="about">เกี่ยวกับอาจารย์มด</a>', '<a href="/en/about/" data-nav="about">About</a>\n          <a href="/en/about/#contact">Contact</a>\n          <a href="/en/privacy/">Privacy</a>'],
  ['<a href="/history/" data-nav="history">ประวัติศาสตร์คณิตศาสตร์และวิศวกรรม<', '<a href="/en/history/">Overview and timeline<'],
  ['<a href="/history/mathematics/">คณิตศาสตร์ · นักคณิตศาสตร์<', '<a href="/en/history/mathematics/">Mathematics<'],
  ['<a href="/history/electrical-engineering/">วิศวกรรมไฟฟ้า<', '<a href="/en/history/electrical-engineering/">Electrical engineering<'],
  ['<a href="/history/civil-engineering/">วิศวกรรมโยธา<', '<a href="/en/history/civil-engineering/">Civil engineering<'],
  ['<a href="/history/mechanical-engineering/">วิศวกรรมเครื่องกล<', '<a href="/en/history/mechanical-engineering/">Mechanical engineering<'],
  ['<a href="/history/chemical-engineering/">วิศวกรรมเคมี<', '<a href="/en/history/chemical-engineering/">Chemical engineering<'],
  ['<a href="/history/industrial-engineering/">วิศวกรรมอุตสาหการ<', '<a href="/en/history/industrial-engineering/">Industrial engineering<'],
  ['aria-label="สลับโหมดสว่าง/มืด"', 'aria-label="Toggle light/dark mode"'],
  ['aria-label="ค้นหาในเว็บไซต์"', 'aria-label="Search the site"'],
  ['title="ค้นหา (/)"', 'title="Search (/)"'],
  ['placeholder="ค้นหาบทเรียน สูตร บทความ เช่น ลาปลาซ, PID, ratio test"', 'placeholder="Search lessons, formulas and articles, e.g., Laplace"'],
  ['aria-label="คำค้นหา"', 'aria-label="Search terms"'],
  ['aria-label="ปิดการค้นหา"', 'aria-label="Close search"'],
  ['aria-label="ผลการค้นหา"', 'aria-label="Search results"'],
  [">พิมพ์คำที่ต้องการค้นหา ทั้งภาษาไทยและอังกฤษ<", ">Type to search the site<"],
  ['aria-label="เปิดเมนู"', 'aria-label="Open menu"'],
];
const langOf = (t) => (t && t.lang) || "th";
const ui = (t) => UI[langOf(t)];
const tnum = (t) => t.num || TOPICS.filter((x) => !x.lang).indexOf(t) + 1; // the Thai chapter number; not shown on English pages (chNo)
// number of a sub-page: "21.3" in Thai; "3" in English, where a course stands on its own and "21.3" would point at nothing
const chNo = (t, s) => (langOf(t) === "en" ? `${subNo(t, s)}` : `${tnum(t)}.${subNo(t, s)}`);
const enDate = (iso) => new Date(iso + "T00:00:00+07:00").toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" });
// the counterpart topic in the other language (or null)
const twin = (t) => (t ? TOPICS.find((x) => x.slug === (t.lang ? t.thSlug : t.enSlug)) || null : null);
const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const stripTags = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
// the <!--meta {...} --> block is JSON: on a typo, stop with the file name and the line/column inside the block
function parseMeta(text, file) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const pos = Number((e.message.match(/position (\d+)/) || [])[1]);
    const where = Number.isFinite(pos) ? (() => { const before = text.slice(0, pos).split("\n"); return ` (meta line ${before.length}, column ${before.at(-1).length + 1}: "${text.split("\n").at(before.length - 1).trim()}")`; })() : "";
    throw new Error(`Meta block in ${file} is not valid JSON${where}: ${e.message}\n  Check commas between items, double quotes "…", and \\ for every backslash in LaTeX.`);
  }
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : d.name.endsWith(".html") ? [p] : [];
  });
}

function routeFor(rel) {
  // index.html -> /, about.html -> /about/, learn/index.html -> /learn/, learn/x.html -> /learn/x/
  const noExt = rel.replace(/\\/g, "/").replace(/\.html$/, "");
  if (noExt === "index") return "/";
  if (noExt.endsWith("/index")) return "/" + noExt.slice(0, -"index".length);
  return "/" + noExt + "/";
}

// Lecture-note markup inside math: \hlF{} formula used, \hlP{} property used, \hlU{} the u-substitution,
// \hlC{} constant of integration, \rc{} red strike-through (cancel), \carry{} small red value written above a cancel
const KATEX_MACROS = {
  "\\hlF": "\\htmlClass{hl-f}{#1}",
  "\\hlP": "\\htmlClass{hl-p}{#1}",
  "\\hlU": "\\htmlClass{hl-u}{#1}",
  "\\hlC": "\\htmlClass{hl-c}{#1}",
  "\\rc": "\\htmlClass{rc}{\\cancel{#1}}",
  "\\carry": "\\overset{\\htmlClass{carry}{#1}}{\\htmlClass{rc}{\\cancel{#2}}}",
};

// ---- Phone readability for the control-systems library (added 2026-11-18) ----
// KaTeX display equations cannot wrap, so a long line is cut off on a phone. Split a long display equation at its
// top-level separators (\quad, \qquad, "\ \ ", \iff) into one \[ \] line per part, and put each " · " note on its own line.
function splitTopLevel(t) {
  const parts = []; let depth = 0, start = 0, i = 0;
  const flush = (end) => { const piece = t.slice(start, end).replace(/(?:\\[ ,;:!]|[,:]|\s)+$/, "").trim(); if (piece) parts.push(piece); start = end; };
  while (i < t.length) {
    if (t.startsWith("\\left", i)) { depth++; i += 5; continue; }
    if (t.startsWith("\\right", i)) { depth--; i += 6; continue; }
    if (t.startsWith("\\begin{", i)) { const e = t.indexOf("\\end{", i); if (e < 0) return [t]; i = t.indexOf("}", e) + 1; continue; }
    const c = t[i];
    if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === "\\" && depth === 0) {
      let m = /^\\(?:qquad|quad)(?![a-zA-Z])(?:\s*\\(?:qquad|quad)(?![a-zA-Z]))*/.exec(t.slice(i)) || /^\\ \\ (?:\\ )*/.exec(t.slice(i));
      if (m) { flush(i); i += m[0].length; start = i; continue; }
      const ar = /^\\(?:iff|Longrightarrow|Rightarrow)(?![a-zA-Z])/.exec(t.slice(i));
      if (ar) { flush(i); start = i; i += ar[0].length; continue; }
    }
    i++;
  }
  flush(t.length);
  return parts;
}
function splitLongDisplays(html) {
  return html.replace(/\\\[([\s\S]+?)\\\]/g, (all, tex) => {
    const t = tex.trim();
    if (t.length < 70) return all;
    const parts = splitTopLevel(t);
    if (parts.length < 2 || parts.some((x) => x.length < 3)) return all;
    return parts.map((x) => `\\[ ${x} \\]`).join("\n        ");
  });
}
function splitDotNotes(html) {
  const dot = (inner) => inner.split(/(\\\([\s\S]*?\\\))/).map((seg) => (seg.startsWith("\\(") ? seg : seg.replace(/\s·\s/g, "<br>"))).join("");
  return html
    .replace(/(<p class="tf-x">)([\s\S]*?)(<\/p>)/g, (_, a, b, c) => a + dot(b) + c)
    .replace(/(<li>)([\s\S]*?)(<\/li>)/g, (_, a, b, c) => (b.includes(" · ") ? a + dot(b) + c : _));
}
function phoneReadable(html) { return splitDotNotes(splitLongDisplays(html)); }

function renderMath(html, file) {
  const render = (tex, displayMode) => {
    try {
      return katex.renderToString(decode(tex.trim()), { displayMode, throwOnError: true, strict: "ignore", trust: (c) => c.command === "\\htmlClass", macros: KATEX_MACROS });
    } catch (e) {
      throw new Error(`KaTeX error in ${file}: ${e.message}\n  in: ${tex.trim()}`);
    }
  };
  // Render in one pass: KaTeX annotations can contain \\ followed by (,
  // which must not be mistaken for a new inline delimiter in rendered output.
  return html.replace(/\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g,
    (_, display, inline) => render(display ?? inline, display !== undefined));
}

function thaiDate(iso) {
  return new Date(iso + "T00:00:00+07:00").toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Bangkok",
  });
}

// ---------------------------------------------------------------------------
// Generated fragments
// ---------------------------------------------------------------------------
// <!--topic-cards-->: the Thai topics grouped by LEARN_TRACKS, in reading order. Each card shows its step in the track
// and its chapter number (the chapter number never changes, see LEARN_TRACKS).
function topicCards() {
  const thTopics = TOPICS.filter((t) => !t.lang);
  const card = (t, k) => `
  <a class="topic-card" href="/learn/${t.slug}/">
    <span class="tc-top"><span class="tc-sym" aria-hidden="true">${t.sym}</span><span class="tc-num">ขั้น ${k + 1} · บทที่ ${thTopics.indexOf(t) + 1}</span></span>
    <b>${esc(t.title)}</b>
    <span class="tc-en">${esc(t.en)}</span>
    <span class="tc-sum">${esc(t.summary)}</span>
    <span class="tc-foot"><span class="tc-go">${t.sub ? `${live(t).length} หน้าย่อย →` : "อ่านบทเรียน →"}</span>${t.playlist ? '<span class="tc-vid">▶ มีวิดีโอ</span>' : ""}</span>
  </a>`;
  return (
    '<div class="tracks">' +
    LEARN_TRACKS.map(
      (k, i) => `
<div class="track" id="track-${k.key}">
  <div class="track-h"><span class="track-n mono">สายที่ ${i + 1} · ${esc(k.level)}</span><h3>${esc(k.name)} <span class="track-en">${esc(k.en)}</span></h3><p>${esc(k.lede)}</p></div>
  <div class="topic-grid">${k.slugs.map((s, j) => card(thTopics.find((t) => t.slug === s), j)).join("")}
  </div>
</div>`
    ).join("") +
    "\n</div>"
  );
}

// <!--track-map-->: the four tracks side by side, each an ordered list of its topics (home page "เริ่มเรียนตรงไหน")
function trackMap() {
  const thTopics = TOPICS.filter((t) => !t.lang);
  return (
    '<div class="tmap">' +
    LEARN_TRACKS.map(
      (k, i) => `
  <div class="tm-track">
    <p class="tm-n mono">สายที่ ${i + 1} · ${esc(k.level)}</p>
    <h3>${esc(k.name)}</h3>
    <ol class="tm-list">${k.slugs.map((s) => `<li><a href="/learn/${s}/">${esc(TOPIC_SHORT[s])}<span class="tm-ch mono">บท ${thTopics.findIndex((t) => t.slug === s) + 1}</span></a></li>`).join("")}</ol>
    <a class="tm-go" href="/learn/${k.slugs[0]}/">เริ่มที่${esc(TOPIC_SHORT[k.slugs[0]])} →</a>
  </div>`
    ).join("") +
    "\n</div>"
  );
}

// ---------------------------------------------------------------------------
// Header menu "คลังความรู้" (added 2026-12-18): {{navLearn}} in src/layout.html. One panel that mirrors LEARN_TRACKS — the four
// tracks side by side, every chapter in reading order with its number, the same map as the home page — instead of the old
// hand-written menu of 22 subject dropdowns and ~250 links that ran off the screen on PCs. Sub-pages are not listed here: each
// hub lists its own pages (and every page is linked from its hub, checked 2026-12-18). A new topic shows up by itself.
// The current chapter is marked at build time and its track opens in the ☰ drawer. English pages get navLearnEn() (below).
const TOPIC_SHORT_EN = {
  precalculus: "Precalculus", functions: "Functions", trigonometry: "Trigonometry", limits: "Limits and continuity",
  "differential-calculus": "Derivatives", "integral-calculus": "Integrals", "sequences-and-series": "Sequences and series",
  "vector-algebra": "Vectors", "linear-algebra": "Linear algebra", "multivariable-calculus": "Multivariable calculus", electromagnetics: "Electromagnetics",
  "differential-equations": "Differential equations", "laplace-transform": "Laplace transform", "fourier-series": "Fourier series",
  "dc-circuits": "DC circuits", "first-order-system": "First-order systems", "second-order-system": "Second-order systems",
  signals: "Signals and systems", "function-generator": "Function generator and scope", "control-systems": "Control systems",
  "power-electronics": "Power electronics", "power-systems": "Power systems and protection", "power-factor": "Power factor",
  "ac-induction-motor": "Induction motors", "motor-control": "AC motor control", plc: "PLC automation",
  "sensors-transducers": "Sensors and transducers", "solar-pv": "Solar PV", "ev-charging": "Home EV charging",
};
{
  const noShort = LEARN_TRACKS.flatMap((k) => k.slugs).filter((s) => !TOPIC_SHORT_EN[s]);
  if (noShort.length) throw new Error(`TOPIC_SHORT_EN (build.mjs): add an English short name for ${noShort.join(", ")}`);
}
// formula sheets and tables people open most, shown as chips under the tracks (Thai pages; English pages get their own)
const NAV_QUICK = {
  th: { label: "สูตรและตาราง", links: [
    ["/learn/integral-calculus/integral-table/", "ตารางสูตรอินทิเกรต"], ["/learn/differential-calculus/derivative-table/", "สูตรดิฟทั้งหมด"],
    ["/learn/trigonometry/", "สูตรตรีโกณมิติ"], ["/learn/precalculus/trig-table/", "ตารางตรีโกณ 0°–360°"],
    ["/learn/laplace-transform/#table", "ตารางลาปลาซ"], ["/learn/precalculus/statistical-tables/", "ตาราง z t χ² F"]] },
  en: { label: "Tables and formulas", links: [
    ["/learn/en/precalculus/trig-table/", "Trig table 0°–360°"], ["/learn/en/precalculus/statistical-tables/", "z, t, χ² and F tables"],
    ["/en/blog/laplace-transform-table/", "Laplace transform table"], ["/learn/en/precalculus/#formulas", "Precalculus formulas"]] },
};
// the Thai chapter a route belongs to (Thai pages, /learn/en/<topic>/… English editions, /en/learn/<topic>/… English twins)
function navChapter(route) {
  let m = route.match(/^\/learn\/en\/([^/]+)\//);
  if (m) return TOPICS.find((t) => t.slug === "en/" + m[1])?.thSlug || null;
  m = route.match(/^\/(?:en\/)?learn\/([^/]+)\//);
  return m && TOPICS.some((t) => !t.lang && t.slug === m[1]) ? m[1] : null;
}
function navLearn(lang, route) {
  if (lang === "en") return navLearnEn(route);
  const th = TOPICS.filter((t) => !t.lang), cur = navChapter(route);
  const onLearn = /^\/learn\//.test(route);
  const head = `<a class="np-all" href="/learn/" data-nav="learn">คลังความรู้ทั้งหมด <span>${th.length} บท เรียงตามลำดับที่ควรเรียน</span></a>
          <a class="np-alt" href="/learn/en/" lang="en">English lessons</a>`;
  const tracks = LEARN_TRACKS.map((k, i) => {
    const open = k.slugs.includes(cur);
    const n = `สายที่ ${i + 1}`;
    const items = k.slugs.map((s) => {
      const t = th.find((x) => x.slug === s), href = `/learn/${s}/`;
      const mark = s !== cur ? "" : route === href ? ' aria-current="page"' : ' class="np-here"';
      return `<li><a href="${href}"${mark}>${esc(TOPIC_SHORT[s])}<span class="np-ch mono">บท ${th.indexOf(t) + 1}</span></a></li>`;
    }).join("");
    return `
          <div class="np-track"${open ? " data-open" : ""}>
            <p class="np-th"><small class="mono">${n} · ${esc(k.level)}</small><b>${esc(k.name)}</b></p>
            <button class="np-tg" type="button" aria-expanded="${open}"><small class="mono">${n}</small>${esc(k.name)}</button>
            <ol class="np-list">${items}</ol>
          </div>`;
  }).join("");
  const q = NAV_QUICK.th;
  return `<div class="nav-grp nav-mega${onLearn ? " nav-cur" : ""}">
        <button class="nav-tg" type="button" aria-expanded="false" aria-controls="navlearn">คลังความรู้</button>
        <div class="nav-panel" id="navlearn">
          <div class="np-head">
          ${head}
          </div>
          <div class="np-tracks">${tracks}
          </div>
          <p class="np-foot"><span class="np-fl mono">${q.label}</span>${q.links.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join("")}</p>
        </div>
      </div>`;
}

// level badges inside headings: <span class="lv lv-b">…</span> (b = basic, i = intermediate, a = advanced)
const LV_RE = /<span class="lv lv-([bia])"[^>]*>[\s\S]*?<\/span>/g;
function toc(html, lang = "th") {
  const items = [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)];
  if (!items.length) return "";
  const T = UI[lang].toc;
  return (
    `<nav class="toc" aria-label="${T}"><details open><summary>${T}</summary><ol>` +
    items.map(([, id, t]) => {
      const lv = /<span class="lv lv-([bia])"/.exec(t);
      return `<li><a href="#${id}">${stripTags(t.replace(LV_RE, "")).replace(/^\s*\d+\.\s+/, "")}${lv ? `<i class="toc-lv lv-${lv[1]}" aria-hidden="true"></i>` : ""}</a></li>`;
    }).join("") +
    "</ol></details></nav>"
  );
}

// ---------------------------------------------------------------------------
// Series (a topic with sub-pages, e.g. linear algebra)
// ---------------------------------------------------------------------------
// address of a topic's main page: /learn/<slug>/, or its own "at" (English courses under /en/learn/…); its sources lie in the same folder of src/pages
const topicUrl = (t) => t.at || `/learn/${t.slug}/`;
const topicSrc = (t, name) => path.join(ROOT, "src/pages", topicUrl(t), name + ".html");
const seriesUrl = (t, s) => topicUrl(t) + (s ? s.slug + "/" : "");
// a sub-page is live once its source file exists; the rest are shown as "coming soon" and left out of prev/next, sitemap and llms.txt
const subFile = (t, s) => topicSrc(t, s.slug);
const live = (t) => (t.sub || []).filter((s) => fs.existsSync(subFile(t, s)));
const subNo = (t, s) => t.sub.indexOf(s) + 1; // stable number, does not shift when pages are added

function seriesNav(t, cur) {
  const U = ui(t);
  const lv = new Set(live(t));
  const pill = (s) => {
    const sub = s && s.slug ? s : null;
    const here = (cur ? cur.slug : null) === (sub ? sub.slug : null);
    return `<a href="${seriesUrl(t, sub)}"${here ? ' aria-current="page"' : ""}><span class="sn-n">${sub ? subNo(t, sub) : 0}</span>${esc(sub ? sub.short : t.hubLabel || U.overview)}</a>`;
  };
  const head = `<span class="sn-title mono">${esc(t.en)}</span>`;
  if (!t.parts) {
    const items = [null, ...t.sub];
    return `<nav class="series-nav" aria-label="${U.subIn}${esc(t.title)}">${head}<div class="sn-list">${items.map(pill).join("")}</div></nav>`;
  }
  const row = (p) => {
    const subs = t.sub.filter((s) => s.part === p.id && lv.has(s));
    if (!subs.length) return "";
    return `<div class="sn-part"><span class="sn-pt mono">${p.n} · ${esc(p.title)}</span><div class="sn-list">${subs.map(pill).join("")}</div></div>`;
  };
  const curPart = cur ? t.parts.find((p) => p.id === cur.part) : null;
  const inline = [null, ...(curPart ? t.sub.filter((s) => s.part === curPart.id && lv.has(s)) : [])];
  return `<nav class="series-nav" aria-label="${U.subIn}${esc(t.title)}">` +
    (cur ? `${head}<div class="sn-list">${inline.map(pill).join("")}</div>` : "") +
    `<details class="sn-all"${cur ? "" : " open"}><summary>${U.all(lv.size)}</summary>${t.parts.map(row).join("")}</details></nav>`;
}

function seriesCards(t) {
  const U = ui(t);
  const lv = new Set(live(t));
  const card = (s) => {
    const n = chNo(t, s);
    const foot = s.prefix ? `${U.fx} ${s.prefix}1, ${s.prefix}2, …` : s.tag || U.lab;
    const inner = `
    <span class="tc-top"><span class="tc-sym" aria-hidden="true">${esc(s.sym)}</span><span class="tc-num">${n}</span></span>
    <b>${esc(s.title)}</b>
${langOf(t) === "en" ? "" : `    <span class="tc-en">${esc(s.en)}</span>\n`}    <span class="tc-sum">${esc(s.summary)}</span>`;
    return lv.has(s)
      ? `
  <a class="la-card" href="${seriesUrl(t, s)}">${inner}
    <span class="tc-foot"><span class="tc-go">${U.open}</span><span class="mono">${foot}</span></span>
  </a>`
      : `
  <div class="la-card soon" aria-disabled="true">${inner}
    <span class="tc-foot"><span class="tc-go">${U.soon}</span><span class="mono">${foot}</span></span>
  </div>`;
  };
  if (!t.parts) return '<div class="la-cards">' + t.sub.map(card).join("") + "\n</div>";
  return t.parts.map((p) => {
    const subs = t.sub.filter((s) => s.part === p.id);
    if (!subs.length) return "";
    const done = subs.filter((s) => lv.has(s)).length;
    return `<div class="cs-part" id="part-${p.id}">
  <div class="cs-part-h"><span class="cs-part-n mono">${U.part} ${p.n}</span><h3>${esc(p.title)}${p.en !== p.title ? ` <small>${esc(p.en)}</small>` : ""}</h3><p>${esc(p.blurb)}${done < subs.length ? ` <span class="mono cs-part-soon">${U.opened} ${done}/${subs.length}</span>` : ""}</p></div>
  <div class="la-cards">${subs.map(card).join("")}
  </div>
</div>`;
  }).join("\n");
}

function seriesPager(t, s) {
  const U = ui(t);
  const L = live(t);
  const i = L.indexOf(s), prev = L[i - 1], next = L[i + 1];
  const same = readingList(langOf(t)), nextTopic = same[same.indexOf(t) + 1];
  const a = (href, dir, label, title) => `<a class="pager-${dir}" href="${href}"><span class="mono">${label}</span><b>${esc(title)}</b></a>`;
  return `<nav class="pager" aria-label="${U.pagerL}">${
    prev ? a(seriesUrl(t, prev), "prev", U.prev, prev.title) : a(seriesUrl(t), "prev", U.back, t.title)
  }${
    next ? a(seriesUrl(t, next), "next", U.next, next.title) : nextTopic ? a(topicUrl(nextTopic), "next", U.nextT, nextTopic.title) : a(U.libUrl, "next", U.more, U.lib)
  }</nav>`;
}

// number of formula cards (id="X1") or worked examples (class="wx") across a series' sub-pages
function seriesCount(t, kind) {
  // the main page of the course counts too, so the number in its text is the number its formula index shows
  return [...t.sub.map((s) => s.slug), "index"].reduce((n, slug) => {
    const file = topicSrc(t, slug);
    if (!fs.existsSync(file)) return n;
    const src = fs.readFileSync(file, "utf8");
    return n + (src.match(kind === "formula" ? /<div class="tf[^"]*" id="[A-Z]{1,2}\d+[a-z]?"/g : /<div class="wx"/g) || []).length;
  }, 0);
}

// Formula index for a series: every <div class="tf…" id="X1" data-k="…"> card on its sub-pages, with its first display formula.
// Card format: <div class="tf" id="M9" data-k="keywords"><p class="tf-n"><b><span class="fid">M9</span> English</b> ไทย</p> \[ … \]
function formulaIndex(t) {
  const U = ui(t);
  const out = [];
  // topics with hubFx also index the formula cards on the hub page itself (shown as "ภาพรวม")
  const HUB = { slug: "", short: t.hubShort || U.overview, prefix: t.hubPrefix || "", hub: true };
  const pages = (t.hubFx ? [HUB] : []).concat(t.sub);
  pages.forEach((s) => {
    const file = topicSrc(t, s.hub ? "index" : s.slug);
    if (!fs.existsSync(file)) return;
    const src = fs.readFileSync(file, "utf8");
    const re = /<div class="tf[^"]*" id="([A-Z]{1,2}\d+[a-z]?)" data-k="([^"]*)">\s*<p class="tf-n"><b><span class="fid">[^<]*<\/span>\s*([\s\S]*?)<\/b>([\s\S]*?)<\/p>\s*(?:<div class="wtfig">[\s\S]*?<\/div>\s*)?(\\\[[\s\S]*?\\\])?/g;
    let m;
    while ((m = re.exec(src))) {
      const [, id, keys, en, th, tex] = m;
      out.push({ id, keys, en: en.trim(), th: stripTags(th), tex: tex || "", s });
    }
  });
  const hay = (f) => (f.id + " " + f.keys + " " + stripTags(f.en) + " " + f.th + " " + f.s.short + " " + f.tex.replace(/\\[[\]()]/g, " ").replace(/\\([a-zA-Z]+)/g, " $1 ")).toLowerCase().replace(/"/g, "").replace(/\s+/g, " ");
  return `<div class="fx-index" id="fxIndex">
  <div class="tf-filter fx-tools" role="search" aria-label="${stripTags(U.fxFind)}">
    <label for="fxFilter">${U.fxFind}</label>
    <input id="fxFilter" type="search" placeholder="${esc(t.fxHint || "พิมพ์ เช่น inverse, det, eigen, คราเมอร์, ทรานสโพส, rank, 2x2")}" autocomplete="off">
    <span class="tf-count mono" id="fxCount" aria-live="polite">${U.fxTotal(out.length)}</span>
  </div>
  <div class="fx-chips" role="group" aria-label="${U.fxPages}"><button type="button" aria-pressed="true" data-p="">${U.fxAll}</button>${pages.filter((s) => s.prefix || s.hub).map((s) => `<button type="button" aria-pressed="false" data-p="${s.slug || "hub"}">${s.prefix ? s.prefix + " · " : ""}${esc(s.short)}</button>`).join("")}</div>
  <ol class="fx-list">
${out.map((f) => `    <li class="fx" data-p="${f.s.slug || "hub"}" data-k="${esc(hay(f))}"><a class="fx-h" href="${seriesUrl(t, f.s.hub ? null : f.s)}#${f.id}"><span class="fid">${f.id}</span><b>${f.en}</b><span class="fx-th">${esc(f.th)}</span></a>${f.tex ? `<div class="fx-f">${f.tex}</div>` : ""}</li>`).join("\n")}
  </ol>
  <p class="fx-empty" id="fxEmpty" hidden>${U.fxNone}</p>
</div>`;
}

function faqHtml(faq, lang = "th") {
  if (!faq?.length) return "";
  return (
    `<section class="faq" aria-labelledby="faq"><h2 id="faq">${UI[lang].faq}</h2>` +
    faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${f.a}</p></details>`).join("") +
    "</section>"
  );
}

// hub pager: previous / next chapter in reading order (LEARN_TRACKS), same language (Thai hubs never point to an English edition and vice versa)
function pager(slug) {
  const cur = TOPICS.find((t) => t.slug === slug);
  const lang = langOf(cur), U = UI[lang], en = lang === "en";
  const list = readingList(lang);
  const i = list.indexOf(cur);
  const prev = list[i - 1], next = list[i + 1];
  const link = (t, dir) =>
    t
      ? `<a class="pager-${dir}" href="${topicUrl(t)}"><span class="mono">${dir === "prev" ? (en ? "← Previous chapter" : "← บทก่อนหน้า") : en ? "Next chapter →" : "บทถัดไป →"}</span><b>${esc(t.title)}</b></a>`
      : `<a class="pager-${dir}" href="${U.libUrl}"><span class="mono">${dir === "prev" ? (en ? "← Back" : "← กลับ") : en ? "Continue →" : "ไปต่อ →"}</span><b>${U.lib}</b></a>`;
  return `<nav class="pager" aria-label="${en ? "Next lesson" : "บทเรียนถัดไป"}">${link(prev, "prev")}${link(next, "next")}</nav>`;
}

function videoFacade(t) {
  if (!t?.playlist) return "";
  return `
<section class="lesson-video" aria-labelledby="video">
  <h2 id="video">ดูวิดีโอประกอบ</h2>
  <div class="screen" data-yt-list="${t.playlist}" data-yt-title="${esc(t.en)}">
    <div class="facade"><div class="f-eq">${esc(t.sym)}</div><div><h3>${esc(t.en)}</h3><p>${esc(t.title)} · เพลย์ลิสต์บน YouTube</p></div>
    <button class="play" type="button"><i></i>เล่นเพลย์ลิสต์</button></div>
  </div>
  <p class="below-screen mono"><span>สอนโดยอาจารย์มด · ภาษาไทย</span><a href="https://www.youtube.com/playlist?list=${t.playlist}" target="_blank" rel="noopener">เปิดใน YouTube ↗</a></p>
</section>`;
}

// Trig table: sin, cos, tan every 0.05° from 0° to 90° (1,801 rows), grouped one <tbody> per degree
const TRIG_SPECIAL = { 0: "0", 15: "π/12", 18: "π/10", 22.5: "π/8", 30: "π/6", 36: "π/5", 45: "π/4", 54: "3π/10", 60: "π/3", 67.5: "3π/8", 72: "2π/5", 75: "5π/12", 90: "π/2" };
export const trigDegId = (i) => "deg-" + (i % 20 === 0 ? String(i / 20) : (i / 20).toFixed(2));
export const fmtTan = (v) => { const a = Math.abs(v); return v.toFixed(a < 10 ? 6 : a < 100 ? 5 : a < 1000 ? 4 : 3); };
function trigTable() {
  let rows = "";
  for (let d = 0; d <= 90; d++) {
    rows += "<tbody>";
    for (let k = 0; k < 20; k++) {
      const i = d * 20 + k;
      if (i > 1800) break;
      const deg = i / 20, rad = (i * Math.PI) / 3600;
      const sp = TRIG_SPECIAL[deg];
      const tan = i === 1800 ? '<td class="undef">∞<small>ไม่นิยาม</small></td>' : `<td>${fmtTan(Math.tan(rad))}</td>`;
      rows += `<tr id="${trigDegId(i)}"${sp ? ' class="sp"' : ""}><th scope="row">${deg.toFixed(2)}°</th><td>${rad.toFixed(6)}${sp ? `<small>${sp}</small>` : ""}</td><td>${Math.sin(rad).toFixed(6)}</td><td>${(i === 1800 ? 0 : Math.cos(rad)).toFixed(6)}</td>${tan}</tr>`;
    }
    rows += "</tbody>\n";
  }
  return `<table class="tt" id="trigTable">
<caption>ค่า sin, cos และ tan ของมุม 0° ถึง 90° ทุก 0.05° (1,801 แถว) ค่าปัดเป็นทศนิยม 6 ตำแหน่ง tan มีเลขนัยสำคัญ 7 หลัก</caption>
<thead><tr><th scope="col">องศา<small>θ (°)</small></th><th scope="col">เรเดียน<small>θ (rad)</small></th><th scope="col">sin θ</th><th scope="col">cos θ</th><th scope="col">tan θ</th></tr></thead>
${rows}</table>`;
}

function updatesData() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "data/updates.json"), "utf8"));
}

// "now" items may carry an English text ("en") for /en/about/; items without one are left out there
function nowHtml(data, lang = "th") {
  return (data.now || [])
    .flatMap((n) => (lang !== "en" ? [n] : n.en ? [{ ...n, text: n.en }] : []))
    .map((n) => `<li><span class="now-ic" aria-hidden="true">${esc(n.icon || "•")}</span><span>${esc(n.text)}</span></li>`)
    .join("");
}

// optional "links": [{ "href", "text" }] on an update entry → chips under the text (home box, /updates/, about)
function updLinksHtml(u) {
  return Array.isArray(u.links) && u.links.length
    ? `<div class="hu-chips">${u.links.map((l) => `<a href="${esc(l.href)}">${esc(l.text)}</a>`).join("")}</div>`
    : "";
}
// newest entry with a "hero" (short) text, else the newest with a link → the "ใหม่" pill at the top of the home page
function heroNewHtml(data) {
  const items = [...(data.updates || [])].sort((a, b) => b.date.localeCompare(a.date));
  const u = items.find((x) => x.hero && x.link) || items.find((x) => x.link);
  if (!u) return "";
  return `<a class="hero-new" id="heroNew" href="${esc(u.link)}"><b>ใหม่ ${thaiDate(u.date)}</b><span>${esc(u.hero || u.text)}</span> →</a>`;
}
function feedHtml(data) {
  return [...(data.updates || [])]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (u) => `<li class="post" data-tag="${esc(u.tag || "")}">
  <div class="post-meta">${u.tag ? `<span class="tag">${esc(u.tag)}</span>` : ""}<time datetime="${esc(u.date)}">${thaiDate(u.date)}</time></div>
  <p>${esc(u.text)}</p>${updLinksHtml(u)}${u.link ? `<a class="post-link" href="${esc(u.link)}">${esc(u.linkText || "อ่านต่อ")} →</a>` : ""}
</li>`
    )
    .join("");
}

// Home-page "อัปเดตล่าสุด" box (<!--home-updates-->): the newest entries of data/updates.json, pre-rendered for search engines and
// refreshed live by assets/home.js from /data/updates.json, so editing that file alone updates the home page after Cloudflare deploys.
const UPD_ICON = { "บทเรียน": "📘", "บทความ": "✍️", "แล็บ": "🧪", "แนวข้อสอบ": "📝", "เว็บไซต์": "🛠️", "งานสอน": "🎓", "วิดีโอ": "▶️", "งานวิจัย": "🔬" };
function homeUpdatesHtml(data, n = 6) {
  const items = [...(data.updates || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
  return items
    .map((u, i) => {
      const fresh = i === 0; // only the single newest entry gets the "ใหม่" badge
      return `<li class="hu-item${i === 0 ? " hu-top" : ""}" data-tag="${esc(u.tag || "")}">
  <div class="hu-meta"><span class="hu-ic" aria-hidden="true">${UPD_ICON[u.tag] || "•"}</span>${u.tag ? `<span class="tag">${esc(u.tag)}</span>` : ""}<time datetime="${esc(u.date)}">${thaiDate(u.date)}</time>${fresh ? '<span class="hu-new">ใหม่</span>' : ""}</div>
  <p class="hu-text">${esc(u.text)}</p>${updLinksHtml(u)}${u.link ? `<a class="hu-link" href="${esc(u.link)}">${esc(u.linkText || "อ่านต่อ")} →</a>` : ""}
</li>`;
    })
    .join("");
}

// ---------------------------------------------------------------------------
// Structured data
// ---------------------------------------------------------------------------
function lessonSchema(meta, url, topic, ogImageUrl, sub) {
  const U = ui(topic);
  const crumbs = [
    { "@type": "ListItem", position: 1, name: U.home, item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: U.library, item: SITE + U.libUrl },
    { "@type": "ListItem", position: 3, name: topic.title, item: SITE + topicUrl(topic) },
  ];
  if (sub) crumbs.push({ "@type": "ListItem", position: 4, name: sub.title, item: url });
  const graph = [
    {
      "@type": "Article",
      "@id": url + "#article",
      headline: meta.h1 || meta.title,
      description: meta.description,
      inLanguage: langOf(topic),
      url,
      mainEntityOfPage: url,
      datePublished: meta.published || TODAY,
      dateModified: meta.updated || TODAY,
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      about: meta.about || [sub ? sub.en : topic.en],
      isPartOf: sub ? { "@id": SITE + topicUrl(topic) + "#article" } : { "@id": `${SITE}${U.libUrl}#library` },
      ...(!sub && topic.sub ? { hasPart: live(topic).map((s) => ({ "@id": SITE + seriesUrl(topic, s) + "#article" })) } : {}),
      image: [ogImageUrl],
      educationalLevel: meta.level || "Undergraduate",
      ...(topic.playlist || meta.citation ? { citation: [...(topic.playlist ? [`https://www.youtube.com/playlist?list=${topic.playlist}`] : []), ...citations(meta)] } : {}),
    },
    { "@type": "BreadcrumbList", itemListElement: crumbs },
  ];
  if (meta.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: meta.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: stripTags(f.a.replace(/\\\(|\\\)|\\\[|\\\]/g, "").replace(/\\,/g, " ").replace(/\\(\w+)/g, "$1")) },
      })),
    });
  }
  return graph;
}

// TH ⇄ EN switch in the page itself (marker <!--lang-switch-->): on Thai pages that have an English edition. English pages have the
// switch in the header (langBar()) and no second one, so nothing in their text speaks of a Thai edition.
function langSwitch(lang, route, twRoute) {
  if (!twRoute || lang === "en") return "";
  return `<nav class="lang-sw" aria-label="ภาษา"><span aria-current="true" lang="th">TH<small>ภาษาไทย</small></span><a href="${twRoute}" hreflang="en" data-lang="en" lang="en">EN<small>English</small></a></nav>`;
}

// ---------------------------------------------------------------------------
// Share bar (lesson pages), plain-text export for llms-full.txt
// ---------------------------------------------------------------------------
function shareHtml(url, title, lang = "th") {
  const U = UI[lang];
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const to = (href, name) => `\n  <a href="${href}" target="_blank" rel="noopener">${name}</a>`;
  const line = to(`https://social-plugins.line.me/lineit/share?url=${u}`, "LINE"), fb = to(`https://www.facebook.com/sharer/sharer.php?u=${u}`, "Facebook");
  const x = to(`https://twitter.com/intent/tweet?url=${u}&amp;text=${t}`, "X"), li = to(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "LinkedIn");
  return `<div class="share" aria-label="${U.shareL}">
  <span class="mono">${U.share}</span>${lang === "en" ? fb + x + li : line + fb + x}
  <button type="button" data-share-url="${esc(url)}" data-share-title="${esc(title)}">${U.copy}</button>
</div>`;
}

// remove one balanced element that starts at the first match of `open` (e.g. /<div class="trig-lab"/)
function removeBlock(html, open) {
  const m = open.exec(html);
  if (!m) return html;
  const tag = /^<(\w+)/.exec(m[0])[1];
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = m.index;
  let depth = 0, x;
  while ((x = re.exec(html))) {
    depth += x[0][1] === "/" ? -1 : 1;
    if (depth === 0) return html.slice(0, m.index) + html.slice(re.lastIndex);
  }
  return html;
}

// Search index entry: plain text only (math as its LaTeX source without delimiters), headings keep their id for deep links
const plain = (s) => decode(stripTags(s.replace(LV_RE, "").replace(/\\[()[\]]/g, " ")).replace(/\\(?:mathrm|text|operatorname)\{([^{}]*)\}/g, "$1")).replace(/\s+/g, " ").trim();
const SEARCH_STOP = new Set("the and for with from that this are was were has have had not but its into than then them they their there these those which while what when where who why how can will would should could may might also any all each other such only more most some very our your you use used using one two three per via http https www com html".split(" "));
function searchEntry(meta, route, lang, body, topic, sub, isPost) {
  const h = [...body.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)]
    .map(([, , id, t]) => [id, plain(t).replace(/^\d+(\.\d+)*\.?\s+/, "")])
    .filter(([, t]) => t);
  // articles show their category in the results; category names are searchable in both languages
  const bc = blogCat(isPost ? meta.category : meta.blogCat);
  const k = [...(meta.keywords || []), ...(meta.faq || []).map((f) => plain(f.q)), ...(bc ? [bc.th.name, bc.en.name] : [])];
  const c = sub ? topic.title : isPost ? BLOG_UI[lang].tag + (bc ? " · " + bc[lang].name : "") : meta.blogCat ? BLOG_UI[lang].catKind : meta.solution ? "เฉลยโจทย์" : "";
  const e = { u: route, l: lang, t: plain(meta.h1 || meta.title), d: plain(meta.description || ""), ...(c ? { c } : {}), ...(k.length ? { k: k.join(" · ") } : {}), h };
  // w: the other Latin-script terms in the body text (Thai lessons write technical terms in English), so "gain margin" finds the page
  const seen = JSON.stringify(e).toLowerCase();
  const w = [...new Set(htmlToText(body).replace(/\$\$?[\s\S]*?\$\$?/g, " ").toLowerCase().match(/[a-z][a-z0-9-]*[a-z0-9]/g) || [])]
    .filter((x) => x.length > 2 && !SEARCH_STOP.has(x) && !seen.includes(x));
  if (w.length) e.w = w.join(" ");
  searchBody.push(bodyEntry(route, body, seen));
  return e;
}

// search-body.json — the Thai body text of every indexable page, for the "found in the text" results of the header search.
// Loaded only when the title/heading index finds few pages. Per page: "headingId\u0001thai phrases\u0002headingId\u0001…"
// (phrases = runs of Thai letters, each kept once per page, under the h2/h3 it first appears in; "" = before the first heading).
// Phrases already in the title, description, keywords or headings are left out (the main index has them).
const searchBody = [];
function bodyEntry(route, body, seen) {
  const parts = body.split(/(?=<h[23] id="[^"]+")/);
  const kept = new Set();
  const out = [];
  for (const part of parts) {
    const id = (part.match(/^<h[23] id="([^"]+)"/) || [, ""])[1];
    const runs = (htmlToText(part).replace(/\$\$?[\s\S]*?\$\$?/g, " ").match(/[\u0E00-\u0E7F]{3,}/g) || [])
      .filter((r) => !kept.has(r) && !seen.includes(r) && kept.add(r));
    if (runs.length) out.push(id + "\u0001" + runs.join(" "));
  }
  return [route, out.join("\u0002")];
}

function htmlToText(html) {
  let h = html;
  const theory = h.indexOf('id="theory"');
  if (theory > 0) h = h.slice(h.lastIndexOf("<", theory));
  for (const re of [/<div class="trig-lab"/, /<div class="tt-tools"/, /<table class="tt"/, /<div class="tf-filter"/, /<nav class="toc"/, /<nav class="pager"/, /<div class="share"/, /<div class="fx-index"/, /<div class="mx-calc"/, /<div class="la-lab"/, /<div class="mx-prod"/, /<nav class="series-nav"/, /<div class="int-legend"/, /<div class="fgs-bench"/, /<div class="fgs-mini"/, /<div class="fg-calc"/, /<div class="dds-lab"/, /<div class="cs-lab"/, /<div class="rh-calc"/, /<nav class="sn-all"/, /<details class="sn-all"/, /<div class="fs-lab"/, /<ol class="crumbs"/, /<div class="trig-quick"/, /<div class="lesson-meta"/, /<div class="pv-iv"/, /<div class="fg-calc pv-calc"/, /<div class="pe-lab"/, /<div class="vec-lab"/, /<div class="fg-calc ev-calc"/, /<div class="ev-sim"/, /<div class="ev-cp"/, /<div class="fg-calc ps-calc"/, /<div class="ps-tcc"/, /<div class="ps-pd"/, /<div class="pf-sim"/, /<div class="pf-bank"/, /<div class="fg-calc pf-calc"/])
    for (let i = 0; i < 3; i++) h = removeBlock(h, re);
  h = h
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|svg|button|select|textarea|aside)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<input[^>]*>/g, "")
    .replace(/\\carry\{([^{}]*)\}\{/g, "\\cancel{")
    .replace(/\\(hlF|hlP|hlU|hlC)\{/g, "{")
    .replace(/\\rc\{/g, "\\cancel{")
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => "$" + t.trim() + "$")
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => "\n$$" + t.trim() + "$$\n")
    .replace(/<h1[^>]*>/g, "\n# ").replace(/<h2[^>]*>/g, "\n\n## ").replace(/<h3[^>]*>/g, "\n\n### ")
    .replace(/<li[^>]*>/g, "\n- ").replace(/<tr[^>]*>/g, "\n| ").replace(/<\/t[dh]>/g, " | ")
    .replace(/<br\s*\/?>/g, "\n").replace(/<summary[^>]*>/g, "\n").replace(/<\/(p|div|figure|details|summary|h\d|ul|ol|table|section|header|figcaption)>/g, "\n")
    .replace(/<[^>]+>/g, "");
  return decode(h).replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
const layout = fs.readFileSync(path.join(ROOT, "src/layout.html"), "utf8");
// (English pages used to swap in an English precalculus menu group here; since 2026-12-18 the whole "Lessons" panel is
// generated per language by navLearn(), which links the English editions directly.)
const pagesDir = path.join(ROOT, "src/pages");
const sitemap = [];
// real "last changed" dates of every indexable page (data/lastmod.json, see src/lastmod.mjs)
const lastmod = openLedger(path.join(ROOT, "data/lastmod.json"), TODAY);
const updates = updatesData();
const fullText = []; // for llms-full.txt
const searchIndex = []; // for search-index.json (header search dialog in assets/site.js)

// ---------------------------------------------------------------------------
// Blog (/blog/): short search-oriented articles that answer one question each and link into the lesson series.
// A post is src/pages/blog/<slug>.html with "blog": true in its meta block (plus "tag", "series", "published").
// "featured": true pins a post to the top of the hub and the home-page strip.
// "draft": true keeps a post out of the lists, sitemap and llms.txt (the page itself is still built with noindex).
// ---------------------------------------------------------------------------
// English editions live in src/pages/en/blog/<same slug>.html (route /en/blog/<slug>/) and pair with the Thai post of the same slug.
const loadBlog = (dir, lang, base) => {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".html") && f !== "index.html")
    .map((f) => {
      const m = fs.readFileSync(path.join(dir, f), "utf8").match(/^<!--meta\s*([\s\S]*?)-->/);
      if (!m) throw new Error(`Missing <!--meta--> in ${base}/${f}`);
      const meta = parseMeta(m[1], `src/pages/${base.replace(/^\//, "")}${f}`);
      const slug = f.replace(/\.html$/, "");
      return { ...meta, lang, slug, route: `${base}${slug}/`, series: [].concat(meta.series || []), tags: [].concat(meta.tags || []) };
    })
    .filter((p) => !p.draft)
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || postStamp(b).localeCompare(postStamp(a)) || a.slug.localeCompare(b.slug));
};
// publication order: "published" (YYYY-MM-DD) plus the optional "time" (HH:MM, Bangkok) that orders posts published on the same day
const postStamp = (p) => `${p.published || ""}T${p.time || "00:00"}`;
const blogByLang = {
  th: loadBlog(path.join(pagesDir, "blog"), "th", "/blog/"),
  en: loadBlog(path.join(pagesDir, "en", "blog"), "en", "/en/blog/"),
};
const blogPosts = blogByLang.th;
const blogEn = blogByLang.en;
const BLOG_HUB = { th: "/blog/", en: "/en/blog/" };
// the same post (or hub) in the other language, if it is published
const blogTwin = (lang, slug) => {
  const other = blogByLang[lang === "th" ? "en" : "th"];
  return slug ? other.find((p) => p.slug === slug)?.route || null : other.length ? BLOG_HUB[lang === "th" ? "en" : "th"] : null;
};
const BLOG_UI = {
  th: { tag: "บทความ", read: "อ่านบทความ →", date: (d) => thaiDate(d), more: "บทความอื่นที่น่าอ่าน",
    hub: "บทความ", all: "ทั้งหมด", cats: "หมวดบทความ", catKind: "หมวดบทความ", recent: "บทความล่าสุด", byCat: "บทความแยกตามหมวด",
    count: (n) => `${n} เรื่อง`, catPage: "เปิดหน้าหมวด →", catAll: (c, n) => `ดูบทความทั้งหมดในหมวด${c} (${n} เรื่อง) →`, allPosts: "บทความทั้งหมด" },
  en: { tag: "Article", read: "Read the article →", date: (d) => enDate(d), more: "More articles worth reading",
    hub: "Articles", all: "All", cats: "Article categories", catKind: "Article category", recent: "Latest articles", byCat: "Articles by category",
    count: (n) => `${n} article${n === 1 ? "" : "s"}`, catPage: "Open the category →", catAll: (c, n) => n === 1 ? `Open the ${c} category →` : `All ${n} articles in ${c} →`, allPosts: "All articles" },
};
// ---------------------------------------------------------------------------
// Article categories. Every post needs "category": "<key>" in its meta block (the same key in the Thai post and its
// English twin). The build turns this into: the chips and per-category sections on /blog/ and /en/blog/, one page per
// category at /blog/category/<key>/ and /en/blog/category/<key>/ (TH ⇄ EN paired, CollectionPage + BreadcrumbList),
// the category level in every post's breadcrumbs (visible and JSON-LD), BlogPosting.articleSection, "more in this
// category" at the bottom of a post, the category label in search results and the grouped article list in llms.txt.
// To add a category, add an entry here; the order is the order on the hub.
// ---------------------------------------------------------------------------
const BLOG_CATS = [
  {
    key: "sequences-series", sym: "Σ",
    th: {
      name: "ลำดับและอนุกรม", h1: "บทความลำดับและอนุกรม: การลู่เข้า อนุกรมเทย์เลอร์ และอนุกรมโลรองต์",
      title: "บทความลำดับและอนุกรม: ทดสอบการลู่เข้า เทย์เลอร์ โลรองต์ อุปนัย | อาจารย์มด",
      desc: "รวมบทความลำดับและอนุกรมภาษาไทย ผังเลือกวิธีทดสอบการลู่เข้า สูตรอนุกรมเรขาคณิต รัศมีการลู่เข้า อนุกรมเทย์เลอร์ อนุกรมโลรองต์ และอุปนัยเชิงคณิตศาสตร์ พร้อมตัวอย่างที่ตรวจแล้ว",
      lede: "บทความสั้นที่ตอบคำถามเรื่องลำดับและอนุกรมทีละเรื่อง ตั้งแต่สูตรอนุกรมเรขาคณิต ผังเลือกวิธีทดสอบการลู่เข้า จนถึงอนุกรมเทย์เลอร์และโลรองต์ที่ใช้ในงานวิศวกรรม ทุกเรื่องมีตัวอย่างตัวเลขและลิงก์ไปยังบทเรียนเต็ม",
      keywords: ["บทความลำดับและอนุกรม", "ทดสอบการลู่เข้า", "อนุกรมเรขาคณิต", "อนุกรมเทย์เลอร์", "อนุกรมโลรองต์", "รัศมีการลู่เข้า", "อุปนัยเชิงคณิตศาสตร์", "sequences and series"],
    },
    en: {
      name: "Sequences and series", h1: "Articles on Sequences and Series",
      title: "Sequences and Series Articles: Convergence, Taylor, Laurent | Mod's Engineering Math",
      desc: "Short articles on sequences and series: how to choose a convergence test, the geometric series formula, radius of convergence, Taylor and Laurent series.",
      lede: "Each article answers one question about sequences and series, from the geometric series formula and a flowchart for choosing a convergence test to the Taylor and Laurent series used in engineering, with worked numbers and a link to the lesson.",
      keywords: ["sequences and series articles", "convergence tests", "geometric series formula", "Taylor series", "Laurent series", "radius of convergence", "mathematical induction"],
    },
    learn: [
      { href: "/learn/sequences-and-series/", th: "ลำดับและอนุกรม ครบทั้งบท" },
      { href: "/learn/sequences-and-series/calculators/", th: "เครื่องคิดเลขลำดับและอนุกรม พร้อมวิธีทำ" },
      { href: "/learn/sequences-and-series/strong-induction/", th: "อุปนัยแบบเข้ม 17 ตัวอย่าง" },
    ],
    learnEn: [
      { href: "/learn/en/precalculus/series/", en: "Lesson: series and sigma notation" },
      { href: "/learn/en/precalculus/sequences/", en: "Lesson: sequences" },
      { href: "/en/blog/sequences-and-series-roadmap/", en: "The whole chapter on one page" },
    ],
  },
  {
    key: "linear-algebra", sym: "[A]",
    th: {
      name: "เวกเตอร์และพีชคณิตเชิงเส้น", h1: "บทความเวกเตอร์และพีชคณิตเชิงเส้น: เมทริกซ์ ดีเทอร์มิแนนต์ แรงก์ และวิธีเชิงตัวเลข",
      title: "บทความเวกเตอร์และเมทริกซ์: ดีเทอร์มิแนนต์ อินเวอร์ส แรงก์ คราเมอร์ | อาจารย์มด",
      desc: "รวมบทความเวกเตอร์และพีชคณิตเชิงเส้นภาษาไทย dot product cross product ดีเทอร์มิแนนต์ เมทริกซ์ผกผัน แรงก์ กฎของคราเมอร์ และจาโคบีกับเกาส์-ไซเดล พร้อมตัวอย่างคำนวณทีละขั้น",
      lede: "เวกเตอร์และเมทริกซ์คือภาษากลางของวงจร แรง และระบบควบคุม บทความหมวดนี้ตอบคำถามที่ค้นหาบ่อย เช่น หาดีเทอร์มิแนนต์และอินเวอร์สอย่างไร แรงก์บอกอะไร และควรแก้ระบบสมการขนาดใหญ่ด้วยวิธีไหน",
      keywords: ["บทความเมทริกซ์", "เวกเตอร์", "ดีเทอร์มิแนนต์", "เมทริกซ์ผกผัน", "แรงก์ของเมทริกซ์", "กฎของคราเมอร์", "dot product cross product", "พีชคณิตเชิงเส้น"],
    },
    en: {
      name: "Vectors and linear algebra", h1: "Articles on Vectors and Linear Algebra",
      title: "Linear Algebra Articles: Determinants, Inverses, Rank | Mod's Engineering Math",
      desc: "Short articles on vectors and matrices: determinants, inverses, rank, Cramer's rule, the dot and cross products, and numerical methods for linear systems.",
      lede: "Vectors and matrices are the common language of circuits, forces and control systems. These articles explain how to find a determinant and an inverse, what the rank tells you, and which method to use for a large linear system.",
      keywords: ["linear algebra articles", "vectors", "determinant", "inverse matrix", "matrix rank", "Cramer's rule", "dot product cross product", "Jacobi vs. Gauss-Seidel"],
    },
    learn: [
      { href: "/learn/linear-algebra/", th: "พีชคณิตเชิงเส้น 12 หน้า" },
      { href: "/learn/vector-algebra/", th: "เวกเตอร์: แรง สนาม และเฟเซอร์" },
      { href: "/learn/linear-algebra/matrix-lab/", th: "เครื่องคิดเลขเมทริกซ์ทีละขั้น" },
    ],
    learnEn: [
      { href: "/en/tools/matrix-calculator/", en: "Matrix calculator with steps" },
      { href: "/en/learn/electromagnetics/vectors-3d-em/", en: "Lesson: 3D vectors for electromagnetics" },
      { href: "/en/history/mathematics/linear-algebra-vectors/", en: "How matrices and vectors were invented" },
    ],
  },
  {
    key: "laplace-transform", sym: "ℒ",
    th: {
      name: "การแปลงลาปลาซ", h1: "บทความการแปลงลาปลาซ: ความหมาย ตารางสูตร และ Inverse Laplace",
      title: "บทความการแปลงลาปลาซ: Laplace คืออะไร ตารางสูตร Inverse Laplace | อาจารย์มด",
      desc: "รวมบทความการแปลงลาปลาซภาษาไทย Laplace transform คืออะไรและใช้ทำอะไรในวงจรไฟฟ้า ตารางสูตรที่ใช้บ่อย และการหา Inverse Laplace ด้วยเศษส่วนย่อย พร้อมตัวอย่างทีละขั้น",
      lede: "การแปลงลาปลาซเปลี่ยนสมการเชิงอนุพันธ์ของวงจรและระบบควบคุมให้เป็นพีชคณิต บทความหมวดนี้เริ่มจากความหมายและตารางสูตร ไปจนถึงการแปลงกลับด้วยเศษส่วนย่อย",
      keywords: ["บทความการแปลงลาปลาซ", "Laplace transform คืออะไร", "ตารางลาปลาซ", "Inverse Laplace", "เศษส่วนย่อย", "partial fractions"],
    },
    en: {
      name: "Laplace transform", h1: "Articles on the Laplace Transform",
      title: "Laplace Transform Articles: Definition, Table, Inverse | Mod's Engineering Math",
      desc: "What the Laplace transform is and why circuits and control use it, a table of common pairs, and the inverse transform by partial fractions, step by step.",
      lede: "The Laplace transform turns the differential equations of circuits and control systems into algebra. Start with what it means and the table of common pairs, then learn to invert it with partial fractions.",
      keywords: ["Laplace transform articles", "what is the Laplace transform", "Laplace transform table", "inverse Laplace transform", "partial fractions"],
    },
    learn: [
      { href: "/learn/laplace-transform/", th: "การแปลงลาปลาซ ครบชุด" },
      { href: "/learn/laplace-transform/inverse-laplace-transform/", th: "เครื่องคิด Inverse Laplace ทีละขั้น" },
      { href: "/learn/laplace-transform/differential-equations/", th: "แก้สมการเชิงอนุพันธ์ด้วยลาปลาซ" },
    ],
    learnEn: [
      { href: "/en/learn/laplace-transform/why-re-s-positive/", en: "Lesson: why Re{s} > 0" },
      { href: "/en/tools/laplace-transform-calculator/", en: "Laplace transform calculator" },
      { href: "/en/tools/inverse-laplace-transform-calculator/", en: "Inverse Laplace calculator" },
      { href: "/en/tools/ode-solver/", en: "Differential equation solver" },
    ],
  },
  {
    key: "control-systems", sym: "PID",
    th: {
      name: "ระบบควบคุมและ PID", h1: "บทความระบบควบคุมและ PID: หลักการและการจูนตัวควบคุม",
      title: "บทความระบบควบคุมและ PID: PID คืออะไร คู่มือจูน PID | อาจารย์มด",
      desc: "รวมบทความระบบควบคุมภาษาไทย PID controller คืออะไร ทำงานอย่างไร และคู่มือจูน PID ฉบับเต็มตั้งแต่ step test และ Ziegler–Nichols ไปจนถึง anti-windup พร้อมผลจำลองที่ตรวจแล้ว",
      lede: "ตัวควบคุม PID อยู่ในเครื่องจักรแทบทุกเครื่อง บทความหมวดนี้อธิบายว่า P I และ D ทำหน้าที่อะไร และสอนจูนค่าจริงทีละขั้นด้วยแบบจำลองที่ตรวจสอบแล้ว",
      keywords: ["บทความระบบควบคุม", "PID คืออะไร", "จูน PID", "PID tuning", "Ziegler-Nichols", "anti-windup"],
    },
    en: {
      name: "Control systems and PID", h1: "Articles on Control Systems and PID",
      title: "Control Systems Articles: PID Controllers and Tuning | Mod's Engineering Math",
      desc: "How a PID controller works and how to tune it: step tests, Ziegler–Nichols, SIMC, anti-windup and the effect of Kp, Ki and Kd, with checked simulations.",
      lede: "There is a PID controller inside almost every machine. These articles explain what the P, I and D terms do and walk through tuning a real loop step by step on a checked plant model.",
      keywords: ["control systems articles", "what is a PID controller", "PID tuning guide", "Ziegler-Nichols", "anti-windup"],
    },
    learn: [
      { href: "/learn/control-systems/", th: "วิศวกรรมระบบควบคุม 29 หน้า" },
      { href: "/learn/control-systems/pid/", th: "ตัวควบคุม PID" },
      { href: "/learn/control-systems/pid-tuning/", th: "การจูน PID พร้อมแล็บ" },
    ],
    learnEn: [
      { href: "/en/tools/root-locus-bode-nyquist/", en: "Root locus, Bode and Nyquist plotter" },
      { href: "/learn/en/plc/analog-pid-vfd/", en: "Lesson: PID and drives with a PLC" },
      { href: "/en/history/electrical-engineering/communications-control/", en: "The history of feedback control" },
    ],
  },
  {
    key: "power-electronics", sym: "⚡",
    th: {
      name: "อิเล็กทรอนิกส์กำลัง", h1: "บทความอิเล็กทรอนิกส์กำลัง: คอนเวอร์เตอร์ แบบจำลอง และการควบคุม",
      title: "บทความอิเล็กทรอนิกส์กำลัง: บั๊กคอนเวอร์เตอร์ แบบจำลอง การควบคุม | อาจารย์มด",
      desc: "บทความอิเล็กทรอนิกส์กำลังภาษาไทย ตอบทีละคำถามเรื่องแบบจำลองและการควบคุมบั๊กคอนเวอร์เตอร์ เช่น ทำไมโหลดเป็นแหล่งกระแส และอิมพีแดนซ์ขาออก Zo บอกอะไร พร้อมผลจำลองและเอกสารอ้างอิง",
      lede: "คอนเวอร์เตอร์สวิตชิ่งอยู่ในแหล่งจ่ายไฟ เครื่องชาร์จ และชุดขับมอเตอร์ บทความหมวดนี้ตอบคำถามที่มักติดตอนอ่านตำราทีละเรื่อง พร้อมผลจำลองวงจรและลิงก์ไปบทเรียนเต็ม",
      keywords: ["บทความอิเล็กทรอนิกส์กำลัง", "บั๊กคอนเวอร์เตอร์", "แบบจำลองสัญญาณเล็ก", "อิมพีแดนซ์ขาออก", "โหลดสเต็ป", "ควบคุมคอนเวอร์เตอร์", "power electronics"],
    },
    en: {
      name: "Power electronics", h1: "Articles on Power Electronics",
      title: "Power Electronics Articles: Buck Converters and Control | Mod's Engineering Math",
      desc: "Short articles on power electronics: why a buck converter model has a current source at the load, what output impedance tells you and how feedback lowers it.",
      lede: "There is a switching converter in power supplies, chargers and motor drives. Each article answers one question that comes up while reading a textbook, with a circuit simulation and a link to the full lesson.",
      keywords: ["power electronics articles", "buck converter", "output impedance", "small-signal model", "load transient", "converter control"],
    },
    learn: [
      { href: "/learn/power-electronics/", th: "อิเล็กทรอนิกส์กำลัง ครบทั้งบท" },
      { href: "/learn/power-electronics/buck-control-modes/", th: "ควบคุมบั๊กสามวิธี: VMC PCMC ACMC" },
      { href: "/learn/power-electronics/buck-control-lab/", th: "โปรแกรมออกแบบและจำลองลูปบั๊ก" },
    ],
    learnEn: [
      { href: "/en/learn/power-electronics/", en: "Course: closed-loop buck converter control" },
      { href: "/en/learn/power-electronics/buck-control-lab/", en: "Control loop design program" },
      { href: "/en/tools/root-locus-bode-nyquist/", en: "Root locus, Bode and Nyquist plotter" },
    ],
  },
  {
    key: "power-motors", sym: "3φ",
    th: {
      name: "ไฟฟ้ากำลังและมอเตอร์", h1: "บทความไฟฟ้ากำลังและมอเตอร์: Power Factor การต่อเดลต้า และสตาร์-เดลต้า",
      title: "บทความไฟฟ้ากำลังและมอเตอร์: Power Factor คาปาซิเตอร์ สตาร์-เดลต้า | อาจารย์มด",
      desc: "รวมบทความไฟฟ้ากำลังและมอเตอร์ภาษาไทย Power Factor คืออะไร คำนวณคาปาซิเตอร์แก้ PF การต่อมอเตอร์ 3 เฟสแบบเดลต้า และการตั้งไทเมอร์สตาร์-เดลต้าจากงานวิจัย พร้อมตัวเลขจริง",
      lede: "งานไฟฟ้าในโรงงานและอาคาร ตั้งแต่ค่าตัวประกอบกำลัง ค่าปรับในบิลค่าไฟ การเลือกคาปาซิเตอร์ ไปจนถึงการต่อและสตาร์ตมอเตอร์สามเฟส ทุกบทความใช้ตัวเลขของระบบ 230/400 V 50 Hz",
      keywords: ["บทความไฟฟ้ากำลัง", "Power Factor คืออะไร", "คำนวณคาปาซิเตอร์", "มอเตอร์ 3 เฟส", "ต่อเดลต้า", "สตาร์-เดลต้า", "ตั้งไทเมอร์สตาร์เดลต้า"],
    },
    en: {
      name: "Power systems and motors", h1: "Articles on Power Systems and Motors",
      title: "Power and Motor Articles: Power Factor, Star–Delta, EVs | Mod's Engineering Math",
      desc: "Power factor, capacitor sizing, three-phase motor terminals, delta connections, star–delta timers and EV batteries, with worked numbers for 400 V systems.",
      lede: "Electrical work in factories and buildings: power factor and the penalty on the bill, choosing a capacitor, connecting and starting three-phase motors, and looking after an EV battery. The numbers are for a 230/400 V, 50 Hz supply.",
      keywords: ["power systems articles", "what is power factor", "power factor correction capacitor", "three-phase motor", "delta connection", "star-delta starter", "star-delta timer"],
    },
    learn: [
      { href: "/learn/power-factor/", th: "เพาเวอร์แฟกเตอร์ 8 หน้า" },
      { href: "/learn/motor-control/", th: "การควบคุมมอเตอร์" },
      { href: "/learn/ac-induction-motor/", th: "มอเตอร์เหนี่ยวนำ AC ฉบับสมบูรณ์" },
    ],
    learnEn: [
      { href: "/learn/en/motor-control/", en: "Course: AC motor control" },
      { href: "/learn/en/motor-control/motor-lab/", en: "Motor starter simulator" },
      { href: "/en/tools/power-factor-calculator/", en: "Power factor calculator" },
    ],
  },
  {
    key: "programming-ai", sym: "</>",
    th: {
      name: "การเขียนโปรแกรมและ AI", h1: "บทความการเขียนโปรแกรมและ AI สำหรับนักศึกษาและวิศวกร",
      title: "บทความการเขียนโปรแกรมและ AI: เริ่มเรียน Python ยุค AI | อาจารย์มด",
      desc: "รวมบทความการเขียนโปรแกรมสำหรับนักศึกษาและวิศวกรในยุค AI เริ่มต้นด้วย Python เข้าใจแนวคิดแกนกลาง สั่งงาน AI ให้ชัด และตรวจโค้ดด้วยความรู้วิศวกรรม พร้อมตัวอย่างวงจรจริง",
      lede: "ในยุคที่ AI เขียนโค้ดได้ทุกภาษา ทักษะที่ยังสำคัญคือการคิดเป็นขั้นตอน อ่านโค้ดออก และตรวจผลด้วยความรู้ทางวิศวกรรม บทความหมวดนี้เริ่มจาก Python และเชื่อมไปยังงานวงจร การคำนวณเชิงตัวเลข และ PLC",
      keywords: ["บทความเขียนโปรแกรม", "เริ่มเรียนเขียนโปรแกรม", "Python", "เขียนโปรแกรมยุค AI", "ใช้ AI เขียนโค้ด", "programming for engineers"],
    },
    en: {
      name: "Programming and AI", h1: "Articles on Programming and AI for Engineers",
      title: "Programming and AI Articles for Engineers | Mod's Engineering Math",
      desc: "Programming for engineering students in the AI era: why to start with Python, the core concepts to learn, and how to check the code that AI writes for you.",
      lede: "AI can write code in any language, but thinking in steps, reading code and checking the result against engineering knowledge still matter. Start with Python and connect it to circuits, numerical computing and PLCs.",
      keywords: ["programming articles", "learn programming", "Python for engineers", "programming in the AI era", "AI coding", "verify AI code"],
    },
    learn: [
      { href: "/learn/linear-algebra/numerical-methods/", th: "วิธีเชิงตัวเลขพร้อมโค้ด NumPy/SciPy" },
      { href: "/learn/dc-circuits/", th: "วงจรไฟฟ้ากระแสตรงและแล็บจำลอง" },
      { href: "/learn/plc/iec-languages/", th: "ภาษา PLC มาตรฐาน IEC 61131-3" },
    ],
    learnEn: [
      { href: "/learn/en/plc/", en: "Course: PLC automation" },
      { href: "/learn/en/plc/plc-lab/", en: "Ladder logic simulator" },
      { href: "/en/tools/ode-solver/", en: "Differential equation solver, to check your code against" },
    ],
  },
];
const blogCat = (k) => BLOG_CATS.find((c) => c.key === k);
for (const lang of ["th", "en"]) for (const p of blogByLang[lang]) {
  if (!blogCat(p.category)) throw new Error(`${BLOG_HUB[lang]}${p.slug}: "category" must be one of ${BLOG_CATS.map((c) => c.key).join(", ")} (or add a category to BLOG_CATS in build.mjs)`);
  const tw = blogByLang[lang === "th" ? "en" : "th"].find((x) => x.slug === p.slug);
  if (tw && tw.category !== p.category) throw new Error(`${p.slug}: the Thai and English editions must have the same "category"`);
}
const catRoute = (c, lang) => `${BLOG_HUB[lang]}category/${c.key}/`;
const catPosts = (c, lang) => blogByLang[lang].filter((p) => p.category === c.key);
const liveCats = (lang) => BLOG_CATS.filter((c) => catPosts(c, lang).length);
const blogRecent = (lang, n) => [...blogByLang[lang]].sort((a, b) => postStamp(b).localeCompare(postStamp(a)) || a.slug.localeCompare(b.slug)).slice(0, n);
// category chips: "All" (the hub) + one chip per category, the current one marked
const blogChips = (lang, cur) => {
  const B = BLOG_UI[lang];
  const chip = (href, sym, label, n, here) => `<a href="${href}"${here ? ' aria-current="page"' : ""}><span aria-hidden="true">${esc(sym)}</span>${esc(label)} <small>${n}</small></a>`;
  return `<nav class="blog-chips" aria-label="${B.cats}">${chip(BLOG_HUB[lang], "✎", B.all, blogByLang[lang].length, !cur)}${liveCats(lang).map((c) => chip(catRoute(c, lang), c.sym, c[lang].name, catPosts(c, lang).length, c.key === cur)).join("")}</nav>`;
};
// the hub: one section per category with its posts
const blogCatsHtml = (lang) => {
  const B = BLOG_UI[lang];
  return liveCats(lang).map((c) => {
    const list = catPosts(c, lang), href = catRoute(c, lang);
    return `<section class="blog-cat" aria-labelledby="cat-${c.key}">
  <div class="blog-cat-head"><h2 id="cat-${c.key}"><span class="blog-cat-sym" aria-hidden="true">${esc(c.sym)}</span><a href="${href}">${esc(c[lang].name)}</a>${lang === "th" ? ` <small>${esc(c.en.name)}</small>` : ""}</h2><span class="mono">${B.count(list.length)} · <a href="${href}">${B.catPage}</a></span></div>
  <p class="blog-cat-desc">${esc(c[lang].lede)}</p>
  ${blogGrid(list)}
</section>`;
  }).join("\n");
};
// one page per category and language, generated (no source file); rendered by the page loop like any other page
const catRel = (c, lang) => `${lang === "en" ? "en/" : ""}blog/category/${c.key}.html`;
function blogCatPage(c, lang) {
  const L = c[lang], B = BLOG_UI[lang], en = lang === "en", list = catPosts(c, lang), other = en ? "th" : "en";
  const meta = {
    title: L.title, h1: L.h1, description: L.desc, ogTitle: en ? L.title.split(" | ")[0] : `${L.name} — บทความ | อาจารย์มด`,
    keywords: L.keywords, nav: "blog", blogCat: c.key, updated: list.map((p) => p.updated || p.published).sort().pop(),
    ...(en ? { lang: "en" } : {}), ...(catPosts(c, other).length ? { alt: catRoute(c, other) } : {}),
    og: { title: en ? L.h1 : L.name, sub: en ? L.desc : L.keywords.slice(1, 5).join(" · "), eyebrow: B.catKind, sym: c.sym },
  };
  return `<!--meta\n${JSON.stringify(meta, null, 2)}\n-->
<header class="page-head">
  <div class="wrap">
    <ol class="crumbs"><li><a href="/">${en ? "Home" : "หน้าแรก"}</a></li><li><a href="${BLOG_HUB[lang]}">${B.hub}</a></li><li>${esc(L.name)}</li></ol>
    <!--lang-switch-->
    <p class="eyebrow">// ${B.catKind} · ${B.count(list.length)}</p>
    <h1>${esc(L.h1)}</h1>
    <p class="lede">${esc(L.lede)}</p>
    ${blogChips(lang, c.key)}
  </div>
</header>

<section class="block" style="padding-top:8px" aria-labelledby="cat-list">
  <div class="wrap">
    <h2 id="cat-list" class="visually-hidden">${en ? `All articles in ${esc(L.name)}` : `บทความทั้งหมดในหมวด${esc(L.name)}`}</h2>
    ${blogGrid(list)}
  </div>
</section>

<section class="block band" aria-labelledby="cat-learn">
  <div class="wrap">
    <div class="sec-head">
      <p class="eyebrow">// ${en ? "Keep reading" : "อ่านต่อ"}</p>
      <h2 id="cat-learn">${en ? "Go deeper: lessons and calculators" : "เรียนต่อให้ลึกในคลังความรู้"}</h2>
    </div>
    <p>
      ${(en ? c.learnEn : c.learn).map((l, i) => `<a class="btn ${i ? "btn-ghost" : "btn-primary"}" href="${l.href}">${esc(l[lang])}${i ? "" : " →"}</a>`).join("\n      ")}
      <a class="btn btn-ghost" href="${BLOG_HUB[lang]}">${B.allPosts}</a>
    </p>
  </div>
</section>
`;
}
const blogCard = (p) => {
  const B = BLOG_UI[p.lang || "th"];
  return `
  <a class="blog-card" href="${p.route}">
    <span class="bc-tag mono">${esc(p.tag || B.tag)}</span>
    <b>${esc(p.h1 || p.title)}</b>
    <span class="bc-sum">${esc(p.description.length > 150 ? p.description.slice(0, 148).replace(/\s+\S*$/, "") + "…" : p.description)}</span>
    <span class="bc-foot"><time datetime="${p.published}">${B.date(p.published)}</time><span class="bc-go">${B.read}</span></span>
  </a>`;
};
const blogGrid = (list) => `<div class="blog-grid">${list.map(blogCard).join("")}\n</div>`;
// posts that belong to a lesson series, shown at the bottom of every page of that series
const blogForTopic = (t) => {
  if (t.lang === "en") {
    const l = blogEn.filter((p) => p.series.includes(t.thSlug));
    return l.length ? `<aside class="post-box" aria-label="Related articles"><p class="post-box-h">Articles on this topic</p><ul>${l.map((p) => `<li><a href="${p.route}">${esc(p.h1 || p.title)}</a></li>`).join("")}</ul><p><a href="/en/blog/">All articles →</a></p></aside>` : "";
  }
  const list = blogPosts.filter((p) => p.series.includes(t.slug));
  if (!list.length || t.lang) return "";
  return `<aside class="post-box" aria-label="บทความที่เกี่ยวข้อง"><p class="post-box-h">บทความอ่านง่ายเกี่ยวกับหัวข้อนี้</p><ul>${list.map((p) => `<li><a href="${p.route}">${esc(p.h1 || p.title)}</a></li>`).join("")}</ul><p><a href="/blog/">ดูบทความทั้งหมด →</a></p></aside>`;
};
// more posts at the bottom of a post: same category, series or tag first, then the newest; then links to the category and the hub
const blogMore = (cur, lang = "th") => {
  const B = BLOG_UI[lang], c = blogCat(cur.category);
  const score = (p) => (c && p.category === c.key ? 3 : 0) + p.series.filter((s) => cur.series.includes(s)).length * 2 + (p.tag && p.tag === cur.tag ? 1 : 0);
  const list = blogByLang[lang].filter((p) => p.slug !== cur.slug).sort((a, b) => score(b) - score(a)).slice(0, 3);
  const links = c ? `<p class="post-cat-link"><a href="${catRoute(c, lang)}">${esc(B.catAll(c[lang].name, catPosts(c, lang).length))}</a> · <a href="${BLOG_HUB[lang]}">${B.allPosts}</a></p>` : "";
  return list.length || links ? `<section class="post-more" aria-labelledby="more-posts"><h2 id="more-posts">${B.more}</h2>${list.length ? blogGrid(list) : ""}${links}</section>` : "";
};
// "citation" in a meta block: [{name, author, year, journal?, doi?, url?, type?}] → schema.org citation (ScholarlyArticle by default)
function citations(meta) {
  return (meta.citation || []).map((c) => ({
    "@type": c.type || "ScholarlyArticle",
    name: c.name,
    ...(c.author ? { author: c.author } : {}),
    ...(c.year ? { datePublished: String(c.year) } : {}),
    ...(c.journal ? { isPartOf: c.journal } : {}),
    ...(c.doi ? { sameAs: `https://doi.org/${c.doi}`, identifier: `doi:${c.doi}` } : {}),
    ...(c.url || c.doi ? { url: c.url || `https://doi.org/${c.doi}` } : {}),
  }));
}
function postSchema(meta, url, ogImageUrl, lang = "th") {
  const en = lang === "en";
  const cat = blogCat(meta.category);
  const graph = [
    {
      "@type": "BlogPosting",
      "@id": url + "#article",
      headline: meta.h1 || meta.title,
      description: meta.description,
      inLanguage: lang,
      url,
      mainEntityOfPage: url,
      datePublished: meta.published || TODAY,
      dateModified: meta.updated || meta.published || TODAY,
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      about: meta.about || [meta.tag],
      ...(cat ? { articleSection: cat[lang].name } : {}),
      isPartOf: { "@id": SITE + BLOG_HUB[lang] + "#blog" },
      image: [ogImageUrl],
      ...(meta.keywords ? { keywords: meta.keywords.join(", ") } : {}),
      ...(meta.citation ? { citation: citations(meta) } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: en ? "Home" : "หน้าแรก", item: SITE + "/" },
        { name: en ? "Articles" : "บทความ", item: SITE + BLOG_HUB[lang] },
        ...(cat ? [{ name: cat[lang].name, item: SITE + catRoute(cat, lang) }] : []),
        { name: meta.h1 || meta.title, item: url },
      ].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
    },
  ];
  if (meta.faq?.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: meta.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: stripTags(f.a.replace(/\\\(|\\\)|\\\[|\\\]/g, "").replace(/\\,/g, " ").replace(/\\(\w+)/g, "$1")) },
      })),
    });
  return graph;
}

// ---------------------------------------------------------------------------
// Solutions (/solutions/, "เฉลยโจทย์"): one worked problem per page, posted on the Facebook page / groups and linked here.
// A solution is src/pages/solutions/<slug>.html with "solution": true in its meta block (copy src/templates/solution.html).
// Required: "topic" (a key of SOLUTION_TOPICS), "no" (number within the topic, shown as #001 — never reuse or renumber),
//           "name" (short name for cards, image and breadcrumbs), "problem" and "answer" (LaTeX, no delimiters), "published".
// Optional: "statement" (problem text, may contain \( \)), "technique", "level" (1–3), "series" (lesson slugs → reverse
//           links on those lessons), "short" (→ /s/<short>), "fb" (URL of the Facebook post), "hook" (one line on the
//           share image), "draft": true.
// The build adds: the problem box, answer reveal, practice mode and top share bar (<!--solution-head-->), prev/next within
// the topic and more problems (<!--pager-->), hub cards grouped by topic (<!--solution-list-->), JSON-LD, sitemap, llms.txt,
// short links in _redirects and the share images' manifest (python3 scripts/og.py --prefix solutions).
// ---------------------------------------------------------------------------
const SOLUTION_TOPICS = [
  { key: "integral", th: "อินทิเกรต", en: "Integration", sym: "∫", learn: "/learn/integral-calculus/" },
  { key: "derivative", th: "อนุพันธ์", en: "Differentiation", sym: "d/dx", learn: "/learn/differential-calculus/" },
  { key: "limit", th: "ลิมิต", en: "Limits", sym: "lim", learn: "/learn/limits/" },
  { key: "series", th: "ลำดับและอนุกรม", en: "Sequences & series", sym: "Σ", learn: "/learn/sequences-and-series/" },
  { key: "ode", th: "สมการเชิงอนุพันธ์", en: "Differential equations", sym: "y′", learn: "/learn/laplace-transform/differential-equations/" },
  { key: "laplace", th: "การแปลงลาปลาซ", en: "Laplace transform", sym: "ℒ", learn: "/learn/laplace-transform/" },
  { key: "multivariable", th: "แคลคูลัสหลายตัวแปร", en: "Multivariable calculus", sym: "∂", learn: "/learn/multivariable-calculus/" },
  { key: "vector", th: "เวกเตอร์", en: "Vectors", sym: "→", learn: "/learn/vector-algebra/" },
  { key: "matrix", th: "เมทริกซ์", en: "Matrices & linear algebra", sym: "[A]", learn: "/learn/linear-algebra/" },
  { key: "trig", th: "ตรีโกณมิติและจำนวนเชิงซ้อน", en: "Trigonometry & complex numbers", sym: "θ", learn: "/learn/trigonometry/" },
  { key: "circuit", th: "วงจรไฟฟ้า", en: "Circuit analysis", sym: "Ω", learn: "/learn/dc-circuits/" },
];
const SOL_HUB = "/solutions/";
const SOL_LEVEL = { 1: "พื้นฐาน", 2: "ปานกลาง", 3: "ท้าทาย" };
const solTopic = (k) => SOLUTION_TOPICS.find((t) => t.key === k);
const solNo = (s) => "#" + String(s.no).padStart(3, "0");
const solLabel = (s) => `${solTopic(s.topic).th} ${solNo(s)}`;
const solLevel = (s) => { const l = s.level || 2; return `<span class="lv-dots" aria-hidden="true">${"●".repeat(l)}${"○".repeat(3 - l)}</span> ${SOL_LEVEL[l]}`; };
const allSolutions = (() => {
  const dir = path.join(pagesDir, "solutions");
  if (!fs.existsSync(dir)) return [];
  const list = fs.readdirSync(dir).filter((f) => f.endsWith(".html") && f !== "index.html").map((f) => {
    const m = fs.readFileSync(path.join(dir, f), "utf8").match(/^<!--meta\s*([\s\S]*?)-->/);
    if (!m) throw new Error(`Missing <!--meta--> in solutions/${f}`);
    const meta = parseMeta(m[1], `src/pages/solutions/${f}`);
    if (!meta.solution) throw new Error(`solutions/${f}: add "solution": true to the meta block`);
    if (!solTopic(meta.topic)) throw new Error(`solutions/${f}: unknown topic "${meta.topic}" — use one of ${SOLUTION_TOPICS.map((t) => t.key).join(", ")} or add it to SOLUTION_TOPICS in build.mjs`);
    for (const k of ["no", "name", "problem", "answer", "published"]) if (meta[k] == null || meta[k] === "") throw new Error(`solutions/${f}: missing "${k}"`);
    if (meta.short && !/^[a-z0-9-]+$/.test(meta.short)) throw new Error(`solutions/${f}: "short" may only use a-z 0-9 -`);
    const slug = f.replace(/\.html$/, "");
    return { ...meta, slug, route: `${SOL_HUB}${slug}/`, series: [].concat(meta.series || []) };
  });
  // numbers and short links stay unique (drafts included, so a draft never collides when it goes live)
  const seen = new Map();
  for (const s of list) for (const k of [`${s.topic} ${solNo(s)}`, s.short && `/s/${s.short}`].filter(Boolean)) {
    if (seen.has(k)) throw new Error(`Duplicate ${k}: solutions/${seen.get(k)}.html and solutions/${s.slug}.html`);
    seen.set(k, s.slug);
  }
  return list;
})();
const solutions = allSolutions.filter((s) => !s.draft)
  .sort((a, b) => SOLUTION_TOPICS.indexOf(solTopic(a.topic)) - SOLUTION_TOPICS.indexOf(solTopic(b.topic)) || a.no - b.no);
const solNewest = [...solutions].sort((a, b) => b.published.localeCompare(a.published) || b.no - a.no);
const solCard = (s) => `
  <a class="sol-card" href="${s.route}">
    <span class="sc-top"><span class="sc-no mono">${esc(solLabel(s))}</span><span class="sc-lv mono">${solLevel(s)}</span></span>
    <span class="sc-math">\\[ ${s.problem} \\]</span>
    <b>${esc(s.name)}</b>
    ${s.technique ? `<span class="sc-tech mono">${esc(s.technique)}</span>` : ""}
    <span class="sc-foot"><time datetime="${s.published}">${thaiDate(s.published)}</time><span class="sc-go">ดูเฉลยทีละขั้น →</span></span>
  </a>`;
const solGrid = (list) => `<div class="sol-grid">${list.map(solCard).join("")}\n</div>`;
const solTopicsLive = () => SOLUTION_TOPICS.filter((t) => solutions.some((s) => s.topic === t.key));
const solChips = () => `<nav class="sol-chips" aria-label="หมวดโจทย์">${solTopicsLive().map((t) => `<a href="#${t.key}"><span aria-hidden="true">${esc(t.sym)}</span>${esc(t.th)} <small>${solutions.filter((s) => s.topic === t.key).length}</small></a>`).join("")}</nav>`;
const solHub = () => solTopicsLive().map((t) => {
  const list = solutions.filter((s) => s.topic === t.key);
  return `<section class="sol-topic" aria-labelledby="${t.key}">
  <div class="sol-topic-head"><h2 id="${t.key}"><span class="sol-sym" aria-hidden="true">${esc(t.sym)}</span>เฉลยโจทย์${esc(t.th)} <small>${esc(t.en)}</small></h2><span class="mono">${list.length} ข้อ · <a href="${t.learn}">ทบทวนบทเรียน →</a></span></div>
  ${solGrid(list)}
</section>`;
}).join("\n");
// problem box at the top of a solution page: everything a reader arriving from Facebook/LINE needs before scrolling
function solHead(s, url) {
  const t = solTopic(s.topic);
  return `<ol class="crumbs"><li><a href="/">หน้าแรก</a></li><li><a href="${SOL_HUB}">เฉลยโจทย์</a></li><li><a href="${SOL_HUB}#${t.key}">${esc(t.th)}</a></li><li>${solNo(s)}</li></ol>
      <p class="eyebrow">// เฉลยโจทย์${esc(t.th)} ${solNo(s)}${s.technique ? " · " + esc(s.technique) : ""}</p>
      <h1>${esc(s.h1 || s.name)}</h1>
      <div class="sol-problem" id="problem">
        <span class="sp-label mono">โจทย์ · ${esc(solLabel(s))}</span>
        ${s.statement ? `<p class="sp-text">${s.statement}</p>` : ""}
        <div class="sp-math">\\[ ${s.problem} \\]</div>
        <details class="sp-ans"><summary>แตะเพื่อดูคำตอบสุดท้าย <small>(ลองคิดเองก่อนนะ)</small></summary><div>\\[ ${s.answer} \\]</div></details>
        <div class="sp-meta"><span>ระดับ ${solLevel(s)}</span>${s.technique ? `<span>เทคนิค: ${esc(s.technique)}</span>` : ""}<span>เฉลยโดย <a href="/about/">อาจารย์มด</a></span><span>อัปเดต <!--updated--></span></div>
        <div class="sp-actions"><button type="button" class="btn btn-ghost btn-sm" id="practiceBtn" aria-pressed="false">โหมดฝึกทำ: ซ่อนวิธีทำ</button><a class="btn btn-ghost btn-sm" href="#solution">ไปที่วิธีทำ ↓</a>${s.fb ? `<a class="btn btn-ghost btn-sm" href="${esc(s.fb)}" target="_blank" rel="noopener">คุยกันในโพสต์ Facebook ↗</a>` : ""}</div>
      </div>
      ${shareHtml(url, `${solLabel(s)}: ${s.name}`).replace('class="share"', 'class="share share-top"')}`;
}
// bottom of a solution page: share, previous/next in the same topic, the lesson, more problems
function solPager(s, url) {
  const t = solTopic(s.topic);
  const same = solutions.filter((x) => x.topic === s.topic);
  const i = same.findIndex((x) => x.slug === s.slug);
  const link = (x, dir) => x
    ? `<a class="pager-${dir}" href="${x.route}"><span class="mono">${dir === "prev" ? "← ข้อก่อนหน้า" : "ข้อถัดไป →"} ${solNo(x)}</span><b>${esc(x.name)}</b></a>`
    : dir === "prev"
      ? `<a class="pager-prev" href="${SOL_HUB}#${t.key}"><span class="mono">← กลับ</span><b>โจทย์${esc(t.th)}ทั้งหมด</b></a>`
      : `<a class="pager-next" href="https://www.facebook.com/modsengineeringmath" target="_blank" rel="noopener"><span class="mono">ข้อถัดไปกำลังมา</span><b>ติดตามโจทย์ใหม่บน Facebook ↗</b></a>`;
  const more = solNewest.filter((x) => x.slug !== s.slug).sort((a, b) => (b.topic === s.topic) - (a.topic === s.topic)).slice(0, 3);
  return shareHtml(url, `${solLabel(s)}: ${s.name}`) +
    `<nav class="pager" aria-label="โจทย์ข้อถัดไป">${link(same[i - 1], "prev")}${link(same[i + 1], "next")}</nav>` +
    `<aside class="post-box" aria-label="บทเรียนที่เกี่ยวข้อง"><p class="post-box-h">อยากเข้าใจพื้นฐานของโจทย์นี้</p><p>อ่านบทเรียน<a href="${t.learn}">${esc(t.th)} (${esc(t.en)})</a> ในคลังความรู้ มีสูตร ที่มา และตัวอย่างอีกหลายข้อ หรือดู<a href="${SOL_HUB}">เฉลยโจทย์ทั้งหมด</a></p></aside>` +
    (more.length ? `<section class="post-more" aria-label="โจทย์อื่น"><h2 class="sol-more-h">ลองทำโจทย์ข้ออื่นต่อ</h2>${solGrid(more)}</section>` : "");
}
// solutions whose "series" lists a lesson, shown at the bottom of every page of that lesson series
const solutionsForTopic = (t) => {
  const list = solutions.filter((s) => s.series.includes(t.slug));
  if (!list.length || t.lang) return "";
  return `<aside class="post-box sol-box" aria-label="เฉลยโจทย์ที่เกี่ยวข้อง"><p class="post-box-h">เฉลยโจทย์ทีละขั้นในหัวข้อนี้</p><ul>${list.map((s) => `<li><a href="${s.route}">${esc(solLabel(s))}: ${esc(s.name)}</a></li>`).join("")}</ul><p><a href="${SOL_HUB}">ดูเฉลยโจทย์ทั้งหมด →</a></p></aside>`;
};
function solutionSchema(s, url, ogImageUrl) {
  const t = solTopic(s.topic);
  const graph = [
    {
      "@type": ["Article", "LearningResource"],
      "@id": url + "#solution",
      headline: s.h1 || s.name,
      name: `${solLabel(s)}: ${s.name}`,
      description: s.description,
      inLanguage: "th",
      url,
      mainEntityOfPage: url,
      datePublished: s.published,
      dateModified: s.updated || s.published,
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      image: [ogImageUrl],
      learningResourceType: "Worked example",
      educationalLevel: SOL_LEVEL[s.level || 2],
      ...(s.technique ? { teaches: s.technique } : {}),
      about: s.about || [t.en],
      isAccessibleForFree: true,
      isPartOf: { "@id": SITE + SOL_HUB + "#collection" },
      ...(s.keywords ? { keywords: s.keywords.join(", ") } : {}),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "เฉลยโจทย์", item: SITE + SOL_HUB },
        { "@type": "ListItem", position: 3, name: `เฉลยโจทย์${t.th}`, item: SITE + SOL_HUB + "#" + t.key },
        { "@type": "ListItem", position: 4, name: `${solNo(s)} ${s.name}`, item: url },
      ],
    },
  ];
  if (s.faq?.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: s.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: stripTags(f.a.replace(/\\\(|\\\)|\\\[|\\\]/g, "").replace(/\\,/g, " ").replace(/\\(\w+)/g, "$1")) },
      })),
    });
  return graph;
}
// short links (/s/<short>) and hub aliases, kept in a generated block of _redirects
{
  const rp = path.join(ROOT, "_redirects");
  const begin = "# BEGIN generated: solution short links (build.mjs)", end = "# END generated: solution short links";
  let r = fs.readFileSync(rp, "utf8");
  const i = r.indexOf(begin), j = r.indexOf(end);
  if (i >= 0 && j > i) r = r.slice(0, i).replace(/\n+$/, "\n") + r.slice(j + end.length).replace(/^\n+/, "");
  const lines = [["/solution", SOL_HUB], ["/solution/", SOL_HUB], ["/answers", SOL_HUB], ["/answers/", SOL_HUB], ["/s", SOL_HUB], ["/s/", SOL_HUB],
    ...solutions.filter((s) => s.short).flatMap((s) => [[`/s/${s.short}`, s.route], [`/s/${s.short}/`, s.route]])];
  // Rules with a splat or placeholder must come after every static rule (fixed 2026-11-14): Cloudflare Pages counts
  // every rule after the first splat as dynamic, allows only 100 dynamic rules and silently skips the rest of the
  // file, which had disabled ~530 short URLs (/series, /laplace, /s/int1 …) since the tarot splats were added.
  const dynHead = "# Rules with splats or placeholders (moved here by build.mjs; keep them last, see README)";
  const isDyn = (line) => { const t = line.trim(); if (!t || t.startsWith("#")) return false; const src = t.split(/\s+/)[0]; return src.includes("*") || /\/:[A-Za-z]/.test(src); };
  const kept = r.split("\n").filter((l) => l.trim() !== dynHead);
  const dyn = kept.filter(isDyn);
  if (dyn.length > 100) throw new Error(`_redirects: ${dyn.length} rules with splats/placeholders (Cloudflare Pages allows 100)`);
  const stat = kept.filter((l) => !isDyn(l)).join("\n");
  fs.writeFileSync(rp, stat.replace(/\n*$/, "\n\n") + [begin, ...lines.map(([a, b]) => `${a}  ${b}  301`), end].join("\n") + "\n"
    + (dyn.length ? "\n" + [dynHead, ...dyn].join("\n") + "\n" : ""));
}

// ---------------------------------------------------------------------------
// Videos / วิดีโอ (added 2026-11-03): one watch page per YouTube video for Google video indexing.
// src/pages/videos/<slug>.html with "video": { id, name, description, uploadDate, tag, sym, pages, order, duration? }.
// Google only indexes a video on a page whose main content is that one video, embedded with a real <iframe> that loads
// without a click, so a watch page gets: the player straight under the h1 (no facade), VideoObject + WebPage(mainEntity)
// + BreadcrumbList JSON-LD, an entry in video-sitemap.xml with the same thumbnail URL, and links from the lessons in "pages".
// The hub /videos/ lists the watch pages as cards (no player, no third-party images) — it is a list page, not a watch page.
const VID_HUB = "/videos/";
const ytThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; // always exists for every public video (480×360)
const ytEmbed = (id) => `https://www.youtube.com/embed/${id}`;
const ytWatch = (id) => `https://www.youtube.com/watch?v=${id}`;
const ytDate = (d) => (d.includes("T") ? d : `${d}T00:00:00+07:00`);
const xmlEscV = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const isoSeconds = (d) => { const m = d.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/); return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const VID_PERSON = { "@type": "Person", "@id": PERSON_ID, name: "ธีรวุฒิ แสวงบุญ (อาจารย์มด)", alternateName: "Teerawut Savangboon", url: SITE + "/about/" };
const allVideos = (() => {
  const dir = path.join(pagesDir, "videos");
  if (!fs.existsSync(dir)) return [];
  const seen = new Map();
  return fs.readdirSync(dir).filter((f) => f.endsWith(".html") && f !== "index.html").map((f) => {
    const m = fs.readFileSync(path.join(dir, f), "utf8").match(/^<!--meta\s*([\s\S]*?)-->/);
    if (!m) throw new Error(`Missing <!--meta--> in videos/${f}`);
    const meta = parseMeta(m[1], `src/pages/videos/${f}`);
    const v = meta.video;
    if (!v) throw new Error(`videos/${f}: add a "video": {...} object to the meta block`);
    if (!/^[\w-]{11}$/.test(v.id || "")) throw new Error(`videos/${f}: "video.id" must be the 11-character YouTube id`);
    for (const k of ["name", "description", "uploadDate"]) if (!v[k]) throw new Error(`videos/${f}: missing "video.${k}" (Google requires name, thumbnail and uploadDate)`);
    if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z))?$/.test(v.uploadDate)) throw new Error(`videos/${f}: "video.uploadDate" must be YYYY-MM-DD or a full ISO 8601 time with offset`);
    if (v.duration && !/^PT(\d+H)?(\d+M)?(\d+S)?$/.test(v.duration)) throw new Error(`videos/${f}: "video.duration" must be ISO 8601, e.g. PT12M30S`);
    if (v.description.length > 2048) throw new Error(`videos/${f}: "video.description" is longer than 2,048 characters (video sitemap limit)`);
    if (seen.has(v.id)) throw new Error(`YouTube id ${v.id} is on two watch pages: videos/${seen.get(v.id)} and videos/${f}`);
    seen.set(v.id, f);
    const slug = f.replace(/\.html$/, "");
    return { ...meta, ...v, pageTitle: meta.title, slug, route: `${VID_HUB}${slug}/`, pages: [].concat(v.pages || []) };
  }).filter((v) => !v.draft)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || b.uploadDate.localeCompare(a.uploadDate));
})();
const vidCard = (v) => `
  <a class="vid-card" href="${v.route}">
    <span class="vc-thumb"><img src="${ytThumb(v.id)}" alt="" width="480" height="360" loading="lazy" decoding="async"><span class="vc-play" aria-hidden="true"></span></span>
    <span class="vc-body"><b>${esc(v.name)}</b><span class="vc-ch">Mod's Engineering Mathematics</span><span class="vc-meta">เผยแพร่ ${thaiDate(v.uploadDate.slice(0, 10))} · ${esc(v.tag || "วิดีโอ")}</span></span>
  </a>`;
const vidGrid = (list) => `<div class="vid-grid">${list.map(vidCard).join("")}\n</div>`;
// The watch block is laid out like a YouTube watch page: player first, then the title exactly as on YouTube (h1), the channel
// row with a subscribe link, and the description box. The player is a real iframe in the HTML (no click needed), large and
// first in the main content, as Google's video guidelines ask. youtube-nocookie.com is YouTube's privacy-enhanced player:
// no cookies until the visitor presses play.
const YT_CHANNEL = "https://www.youtube.com/@modsengineeringmath";
function videoPlayer(v) {
  const d = v.uploadDate.slice(0, 10);
  return `
<figure class="watch-player">
  <div class="screen watch-screen">
    <iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0" title="${esc(v.name)}" width="1280" height="720" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
  </div>
</figure>
<h1 class="watch-title">${esc(v.name)}</h1>
<div class="watch-channel">
  <a class="wc-ch" href="${YT_CHANNEL}" target="_blank" rel="noopener"><img src="/apple-touch-icon.png" alt="" width="40" height="40"><span><b>Mod's Engineering Mathematics</b><small>อาจารย์มด · ธีรวุฒิ แสวงบุญ</small></span></a>
  <span class="wc-acts"><a class="wc-sub" href="${YT_CHANNEL}?sub_confirmation=1" target="_blank" rel="noopener">ติดตาม</a><a class="wc-yt" href="${ytWatch(v.id)}" target="_blank" rel="noopener">ดูบน YouTube ↗</a></span>
</div>
<div class="watch-desc">
  <p class="wd-meta">เผยแพร่ <time datetime="${d}">${thaiDate(d)}</time> · ภาษาไทย${(v.hashtags || []).map((h) => ` <span>#${esc(h)}</span>`).join("")}</p>
  <p>${esc(v.description)}</p>
</div>`;
}
// "ดูคลิปอธิบายหัวข้อนี้" box on every lesson/article page a video lists in "pages"
const videosForPage = (route) => {
  const list = allVideos.filter((v) => v.pages.includes(route));
  if (!list.length) return "";
  return `<aside class="post-box" aria-label="คลิปวิดีโอที่เกี่ยวข้อง"><p class="post-box-h">ดูคลิปอธิบายหัวข้อนี้</p><ul>${list.map((v) => `<li><a href="${v.route}">▶ ${esc(v.name)}</a></li>`).join("")}</ul><p><a href="${VID_HUB}">ดูวิดีโอทั้งหมด →</a></p></aside>`;
};
const vidPager = (v, url) => {
  const others = allVideos.filter((x) => x.slug !== v.slug).slice(0, 3);
  return shareHtml(url, v.h1 || v.name) +
    (others.length ? `<section class="post-more" aria-labelledby="more-videos"><h2 id="more-videos">วิดีโออื่นที่น่าดู</h2>${vidGrid(others)}<p class="post-cat-link"><a href="${VID_HUB}">ดูวิดีโอทั้งหมด ${allVideos.length} คลิป →</a></p></section>` : "");
};
function videoSchema(v, meta, url) {
  const thumb = ytThumb(v.id);
  const graph = [
    {
      "@type": "VideoObject",
      "@id": url + "#video",
      name: v.name,
      description: v.description,
      thumbnailUrl: [thumb],
      uploadDate: ytDate(v.uploadDate),
      ...(v.duration ? { duration: v.duration } : {}),
      embedUrl: ytEmbed(v.id),
      inLanguage: "th",
      isFamilyFriendly: true,
      isAccessibleForFree: true,
      author: VID_PERSON,
      publisher: VID_PERSON,
      ...(v.about ? { about: v.about } : {}),
      ...(meta.keywords ? { keywords: meta.keywords.join(", ") } : {}),
    },
    {
      "@type": "WebPage",
      "@id": url + "#webpage",
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: "th",
      mainEntity: { "@id": url + "#video" },
      primaryImageOfPage: { "@type": "ImageObject", url: thumb },
      thumbnailUrl: thumb,
      datePublished: meta.published,
      dateModified: meta.updated || meta.published,
      author: { "@id": PERSON_ID },
      isPartOf: { "@id": SITE + VID_HUB + "#collection" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "หน้าแรก", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "วิดีโอ", item: SITE + VID_HUB },
        { "@type": "ListItem", position: 3, name: v.name, item: url },
      ],
    },
  ];
  if (meta.faq?.length)
    graph.push({
      "@type": "FAQPage",
      mainEntity: meta.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: stripTags(f.a.replace(/\\\(|\\\)|\\\[|\\\]/g, "").replace(/\\,/g, " ").replace(/\\(\w+)/g, "$1")) },
      })),
    });
  return graph;
}

// Clean Markdown copies (llmstxt.org convention: <page URL>index.html.md) for every indexable page, plus hand-written guides.
// The /mcp endpoint (functions/mcp.js) serves these copies to AI assistants through its get_page tool.
const MD_GUIDES = [
  { src: "src/md/linear-algebra.md", out: "learn/linear-algebra/guide.md", page: "/learn/linear-algebra/", title: "Linear algebra: matrices, determinants, rank, Cramer's rule & numerical solution of linear systems — complete guide (Thai, Markdown)",
    desc: "13-page structure and reading path, key formulas with IDs (determinant and adjugate shortcuts, rank and Rouché–Capelli, Cramer with a parameter, LU / Cholesky / Thomas, Jacobi / Gauss–Seidel / SOR convergence, condition number), SymPy-verified example numbers, interactive labs, Thai/English articles and FAQ" },
  { src: "src/md/sequences-and-series.md", out: "learn/sequences-and-series/guide.md", page: "/learn/sequences-and-series/", title: "Sequences & series: from sequences to Laurent series — complete guide (Thai, Markdown)",
    desc: "11-page structure, study paths for university entrance / calculus II / engineering mathematics, 122 key formulas with IDs (sequences, infinite series, convergence tests, alternating series, power series, Taylor and Laurent series, residues, Z-transform ROC), convergence-test flowchart, verified example numbers, 12 interactive labs, Thai/English articles and FAQ" },
  { src: "src/md/multivariable-calculus.md", out: "learn/multivariable-calculus/guide.md", page: "/learn/multivariable-calculus/", title: "Multivariable & vector calculus — learning guide & formula summary (Thai, Markdown)", desc: "functions of several variables, partial derivatives, gradient and directional derivative, critical points and Lagrange multipliers, double and triple integrals with Jacobian, vector-valued functions, vector fields, line and surface integrals, Green's, divergence (Gauss) and Stokes' theorems, and applications in electrical, mechanical and civil engineering" },
  { src: "src/md/vector-algebra.md", out: "learn/vector-algebra/guide.md", page: "/learn/vector-algebra/", title: "Vectors: forces, fields & phasors — learning guide & formula summary (Thai, Markdown)", desc: "2D/3D foundations, projections, direction cosines, dot/cross products, resultant forces with the laws of sines and cosines, moments and equilibrium, rotation matrices and Euler angles, robot-arm kinematics and Jacobian, electric/magnetic field vectors and Lorentz force, sinusoids, phasors and AC circuit analysis, labs and reference sources" },
  { src: "src/md/fourier-series.md", out: "learn/fourier-series/guide.md", page: "/learn/fourier-series/", title: "Fourier series & harmonic analysis — complete guide (Thai, Markdown)",
    desc: "structure, learning path, key formulas with IDs, standards (IEEE 519-2022, IEC 61000-3-2, IEC 61000-4-7, PEA/MEA), lab features and presets, field problems, keywords and FAQ" },
  { src: "src/md/solar-pv.md", out: "learn/solar-pv/guide.md", page: "/learn/solar-pv/", title: "Solar PV system design — complete guide (Thai, Markdown)",
    desc: "19-chapter structure, 10-step design workflow, key formulas with IDs (cell, resource, modules, string sizing, wiring, batteries, yield, economics, forecasting, MPPT, inverters, air conditioning, solar farms, pumping), Thai solar data, worked-example numbers, calculators, standards (IEC 61215/61730/62548/62446/62109/62116, IEEE 1547, PEA/MEA) and FAQ" },
  { src: "src/md/precalculus.md", out: "learn/precalculus/guide.md", page: "/learn/precalculus/", title: "Precalculus (grades 10–12): functions, graphs, trigonometry, logarithms, probability & statistics — complete guide (Thai, Markdown)",
    desc: "16-chapter structure, 154 formulas with IDs (algebra, functions, transformations, polynomial, rational, inverse, exponential, logarithmic and trigonometric functions, triangles, sequences, series, counting, probability, statistics, z/t/χ²/F tables), verified example numbers, 21 interactive labs, short links and FAQ" },
  { src: "src/md/precalculus-en.md", out: "learn/en/precalculus/guide.md", page: "/learn/en/precalculus/", title: "Precalculus: functions, graphs, trigonometry, logarithms, probability & statistics — complete guide (English, Markdown)",
    desc: "English edition of chapter 27: 16 chapters, 154 formulas with IDs, verified example numbers, 21 interactive labs, the 0°–360° trig table and z, t, χ² and F tables, short links and FAQ" },
  { src: "src/md/sensors-transducers.md", out: "learn/sensors-transducers/guide.md", page: "/learn/sensors-transducers/", title: "Sensors, transducers & industrial instrumentation — complete guide (Thai, Markdown)",
    desc: "spelling decision (เซนเซอร์/ทรานส์ดิวเซอร์), 20-chapter structure, verified example numbers (Pt100, thermocouple CJC, ISO 5167 orifice, magmeter, radar level, 4–20 mA loop budget, NE 43, HART, Modbus frames and CRC, fieldbus segments, SIL), standards with countries of origin, interactive tools and FAQ" },
];
const toolPages = []; // calculators under /tools/ and /en/tools/ → their own section in llms.txt
const enLessons = []; // stand-alone English lessons under /en/learn/ → own section in llms.txt
const histPages = []; // history of mathematics & engineering (/history/, /en/history/) → own section in llms.txt
const mdFiles = []; // [{ path, canonical }] → generated block in _headers
const ogManifest = []; // for scripts/og.py (social share images)

// source pages + the generated article-category pages (/blog/category/<key>/, /en/blog/category/<key>/)
const pageSources = [
  ...walk(pagesDir).map((file) => ({ rel: path.relative(pagesDir, file), raw: fs.readFileSync(file, "utf8") })),
  ...["th", "en"].flatMap((lang) => liveCats(lang).map((c) => ({ rel: catRel(c, lang), raw: blogCatPage(c, lang) }))),
];
// ---------------------------------------------------------------------------
// English edition (added 2026-12-28): keeps a reader who came for English in English. README "English edition: /en/".
// ---------------------------------------------------------------------------
const metaOfSource = ({ rel, raw }) => { const m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*/); return m ? parseMeta(m[1], `src/pages/${rel}`) : {}; };
const isEnRoute = (p) => /^\/(?:en|learn\/en)(?:\/|$)/.test(p);
// the same page in the other language: meta.alt, else the same sub-page of the topic's other edition, else the post with the same slug
function twinRoute(rel, meta) {
  if (meta.alt) return meta.alt;
  const topic = meta.lesson ? TOPICS.find((t) => t.slug === meta.lesson) : null, tw = twin(topic);
  if (tw) {
    const sub = meta.sub ? topic.sub?.find((s) => s.slug === meta.sub) : null, ts = sub ? tw.sub.find((x) => x.slug === sub.slug) : null;
    if (sub ? ts && fs.existsSync(subFile(tw, ts)) : fs.existsSync(topicSrc(tw, "index"))) return seriesUrl(tw, ts);
  }
  if (meta.blog || /^(en\/)?blog\/index\.html$/.test(rel.replace(/\\/g, "/"))) return blogTwin(meta.lang || langOf(topic), meta.blog ? path.basename(rel, ".html") : "");
  return null;
}
const EN_OF = new Map(); // Thai route → route of its English edition
const EN_RAW = new Map(); // English route → page source (to check that a #section exists there too)
for (const src of pageSources) {
  const meta = metaOfSource(src), route = routeFor(src.rel);
  if (isEnRoute(route)) EN_RAW.set(route, src.raw);
  else if (!meta.draft) { const tw = twinRoute(src.rel, meta); if (tw && isEnRoute(tw)) EN_OF.set(route, tw); }
}

// English lessons grouped by reading track (LEARN_TRACKS): whole courses (topics with an English edition) and single lessons
// (src/pages/en/learn/<topic>/<page>.html, meta "short" = menu label, "blurb" = one line for the home page). The English menu,
// footer, home page and "more lessons" boxes are all built from this list, so a new translation shows up everywhere by itself.
const TRACK_LEVEL_EN = { foundations: "High school to year 1", "engineering-math": "Years 1–2", "circuits-systems": "Years 2–3", "power-applications": "Year 3 to professional" };
const EN_LESSONS = LEARN_TRACKS.map((k) => ({
  key: k.key, name: k.en, level: TRACK_LEVEL_EN[k.key],
  items: k.slugs.flatMap((s) => {
    const t = TOPICS.find((x) => x.slug === s), e = t.enSlug ? TOPICS.find((x) => x.slug === t.enSlug) : null;
    const course = e && EN_RAW.has(topicUrl(e)) ? [{ topic: s, route: topicUrl(e), label: TOPIC_SHORT_EN[s], pages: live(e).length, blurb: e.blurb || e.summary, sym: e.sym }] : [];
    const order = (r) => { const i = (t.sub || []).findIndex((x) => r.endsWith(`/${x.slug}/`)); return i < 0 ? 999 : i; };
    const single = pageSources.filter((p) => routeFor(p.rel).startsWith(`/en/learn/${s}/`)).map((p) => ({ meta: metaOfSource(p), route: routeFor(p.rel) }))
      .filter((p) => !p.meta.draft && !p.meta.noindex && !p.meta.lesson).sort((a, b) => order(a.route) - order(b.route)) // pages of a course are listed under the course
      .map((p) => { const x = (t.sub || []).find((y) => p.route.endsWith(`/${y.slug}/`)); return { topic: s, route: p.route, label: p.meta.short || x?.en || p.meta.h1 || p.meta.title, blurb: p.meta.blurb || p.meta.description, sym: x?.sym || t.sym }; });
    return [...course, ...single];
  }),
})).filter((k) => k.items.length);
const enLessonItems = EN_LESSONS.flatMap((k) => k.items);

// Header menu "Lessons" on English pages: only what is written in English.
function navLearnEn(route) {
  const onLearn = /^\/(?:learn\/en|en\/learn)\//.test(route);
  const tracks = EN_LESSONS.map((k) => {
    const items = k.items.map((x) => {
      const mark = route === x.route ? ' aria-current="page"' : x.pages && route.startsWith(x.route) ? ' class="np-here"' : "";
      return `<li><a href="${x.route}"${mark}>${esc(x.label)}<span class="np-ch mono">${x.pages ? `${x.pages} pages` : "1 lesson"}</span></a></li>`;
    }).join("");
    return `
          <div class="np-track" data-open>
            <p class="np-th"><small class="mono">${esc(k.level)}</small><b>${esc(k.name)}</b></p>
            <button class="np-tg" type="button" aria-expanded="true">${esc(k.name)}</button>
            <ol class="np-list">${items}</ol>
          </div>`;
  }).join("");
  const q = NAV_QUICK.en;
  return `<div class="nav-grp nav-mega${onLearn ? " nav-cur" : ""}">
        <button class="nav-tg" type="button" aria-expanded="false" aria-controls="navlearn">Lessons</button>
        <div class="nav-panel" id="navlearn">
          <div class="np-head">
          <a class="np-all" href="/learn/en/" data-nav="en">All lessons</a>
          </div>
          <div class="np-tracks" style="--np-cols:${EN_LESSONS.length}">${tracks}
          </div>
          <p class="np-foot"><span class="np-fl mono">${q.label}</span>${q.links.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join("")}</p>
        </div>
      </div>`;
}

// TH | EN switch in the header of every page. A page without a twin leads to the same kind of page in the other language
// (a Thai-only lesson → the English lessons, a solution or video → the English home page).
const EN_SECTIONS = [["/learn/", "/learn/en/"], ["/tools/", "/en/tools/"], ["/blog/", "/en/blog/"], ["/history/", "/en/history/"]];
// Pages the EN link of a page without an English edition leads to. #thai-only opens a one-line explanation at the top of them.
const THAI_ONLY = new Set([...EN_SECTIONS.map(([, to]) => to), "/en/"]);
const thaiOnlyNote = `<div class="wrap"><p class="only-th" id="thai-only">The page you came from is only in Thai for now. Here is what you can read in English.</p></div>\n`;
function langBar(lang, route, twRoute) {
  const en = lang === "en";
  const to = twRoute || (en ? "/" : (EN_SECTIONS.find(([p]) => route.startsWith(p))?.[1] || "/en/") + (route.startsWith("/404") ? "" : "#thai-only"));
  const title = en ? (twRoute ? "This page in Thai" : "Thai home page") : twRoute ? "This page in English" : "Not translated yet: go to the English pages";
  const cur = (t, l) => `<span lang="${l}" aria-current="true">${t}</span>`, link = (t, l) => `<a href="${to}" hreflang="${l}" data-lang="${l}" title="${title}">${t}</a>`;
  return `<nav class="nav-lang" aria-label="${en ? "Language" : "ภาษา · Language"}">${en ? link("TH", "th") + cur("EN", "en") : cur("TH", "th") + link("EN", "en")}</nav>`;
}

// Footer of English pages: links to English pages only.
const EN_TOOLS = [["derivative-calculator", "Derivative calculator"], ["integral-calculator", "Integral calculator"], ["area-calculator", "Area calculator"],
  ["matrix-calculator", "Matrix calculator"],
  ["laplace-transform-calculator", "Laplace transform calculator"], ["inverse-laplace-transform-calculator", "Inverse Laplace calculator"],
  ["fourier-series-calculator", "Fourier series calculator"], ["ode-solver", "Differential equation solver"], ["convolution-calculator", "Convolution calculator"],
  ["root-locus-bode-nyquist", "Root locus, Bode, Nyquist"], ["power-factor-calculator", "Power factor calculator"],
  ["electricity-bill-calculator", "Thailand electricity bill"], ["latex-equation-editor", "LaTeX equation editor"], ["lesson-editor", "Lesson editor"]];
for (const p of pageSources) { // a calculator that is not in the list yet still gets its link
  const slug = p.rel.replace(/\\/g, "/").match(/^en\/tools\/([\w-]+)\.html$/)?.[1];
  if (slug && slug !== "index" && !EN_TOOLS.some(([x]) => x === slug)) { const m = metaOfSource(p); if (!m.draft && !m.noindex) EN_TOOLS.push([slug, m.short || m.h1 || m.title]); }
}
const EN_HISTORY = [["mathematics", "Mathematics"], ["electrical-engineering", "Electrical engineering"], ["civil-engineering", "Civil engineering"],
  ["mechanical-engineering", "Mechanical engineering"], ["chemical-engineering", "Chemical engineering"], ["industrial-engineering", "Industrial engineering"]];
function footerEn() {
  const a = ([href, label]) => `\n        <a href="${href}">${esc(label)}</a>`;
  const col = (head, links) => `
      <div class="foot-col">
        <b class="mono">${head}</b>${links.map(a).join("")}`;
  const mark = layout.match(/<a class="brand"[^>]*>(<span class="brand-mark"[\s\S]*?<\/span>)/)[1];
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="foot-brand">
      <a class="brand" href="/en/">${mark}<span>Mod's Engineering Math</span></a>
      <p>Engineering mathematics you truly understand, not formulas you memorize.</p>
      <nav class="foot-follow" aria-label="Follow">
        <b class="mono">Follow</b>
        <a href="https://www.youtube.com/@modsengineeringmath" target="_blank" rel="noopener">YouTube ↗</a>
        <a href="https://www.facebook.com/modsengineeringmath" target="_blank" rel="noopener">Facebook ↗</a>
      </nav>
    </div>
    <nav class="foot-links" aria-label="Site links">${col("Site", [["/en/", "Home"], ["/learn/en/", "Lessons"], ["/en/tools/", "Calculators"], ["/en/blog/", "Articles"], ["/en/history/", "History"], ["/en/about/", "About"], ["/en/about/#contact", "Contact"], ["/en/privacy/", "Privacy"]])}
      </div>${col("Lessons", [...[...enLessonItems].sort((a, b) => !!b.pages - !!a.pages).map((x) => [x.route, x.label]), ["/learn/en/precalculus/trig-table/", "Trig table 0°–360°"], ["/learn/en/precalculus/statistical-tables/", "z, t, χ² and F tables"]])}
      </div>${col("Calculators", EN_TOOLS.map(([s, t]) => [`/en/tools/${s}/`, t]))}
      </div>${col("Articles", liveCats("en").map((c) => [catRoute(c, "en"), c.en.name]))}
      </div>${col("History", [["/en/history/", "Overview and timeline"], ...EN_HISTORY.map(([s, t]) => [`/en/history/${s}/`, t])])}
      </div>
    </nav>
  </div>
  <div class="wrap footer-base">
    <span>© <span id="yr">${TODAY.slice(0, 4)}</span> Teerawut Savangboon · modsengineeringmath.com · <a href="/en/privacy/">Privacy</a></span>
    <a href="#top">Back to top ↑</a>
  </div>
</footer>`;
}

// ---------------------------------------------------------------------------
// No page of the English edition leads to a page in Thai (owner's rule, 2026-12-29: English pages read like an international site).
// The TH | EN switch in the header is the only way over. Page sources may still name the Thai page of a lesson:
//   · a page that has an English edition: the link goes to that edition, and a leftover "(in Thai)" is dropped;
//   · a list item, button or chip whose page has no English edition yet is left out, and appears by itself once the translation is published;
//   · running text: put the sentence between <!--en-if--> and <!--/en-if-->; it is shown when every page it links to exists in English;
//   · anything else loses its link and is reported at the end of the build (and fails scripts/test-en.mjs).
// ---------------------------------------------------------------------------
const THAI_NOTE = /\s*\((?:in )?Thai(?: interface)?\)/i;
// a site link as it has to be on an English page: the English route, "" when that page exists only in Thai, null when nothing has to change
function enHref(href) {
  const [, p, rest] = (href.startsWith(SITE + "/") ? href.slice(SITE.length) : href).match(/^([^?#]*)([\s\S]*)$/);
  if (!/^\/(?!\/)/.test(p) || isEnRoute(p) || /\.\w+$/.test(p)) return null;
  const to = EN_OF.get(p), id = rest.match(/#([^=]+)$/)?.[1]; // "#preset=…" is a setting, not a section
  return to ? to + (id && !["faq", "top"].includes(id) && !EN_RAW.get(to)?.includes(`id="${id}"`) ? rest.replace(/#.*$/, "") : rest) : "";
}
const isSwitch = (attrs) => /\s(?:data-)?lang="th"/.test(attrs); // the TH | EN switch
const thaiOnlyLink = (attrs) => !isSwitch(attrs) && enHref(attrs.match(/\shref="([^"]*)"/)?.[1] ?? "#") === "";
// runs before the contents list, the Markdown copy and the search entry are made, so none of them names something that is not shown
function englishOnly(html, route) {
  const cut = (x) => { enLeftOut.push([route, stripTags(x).slice(0, 80)]); return ""; };
  html = html.replace(/[ \t]*<!--en-if-->([\s\S]*?)<!--\/en-if-->/g, (all, x) =>
    [...x.matchAll(/<a\b([^>]*)>/g)].some((m) => thaiOnlyLink(m[1])) ? cut(x) : all.replace(/<!--\/?en-if-->/g, ""));
  html = html.replace(/\n?[ \t]*<li\b[^>]*>(?:(?!<\/?li\b)[\s\S])*<\/li>/g, (li) => {
    const a = li.match(/^\s*<li\b[^>]*>\s*(?:<(?:p|b|strong|span)\b[^>]*>\s*)*<a\b([^>]*)>/);
    return a && thaiOnlyLink(a[1]) ? cut(li) : li;
  });
  html = html.replace(/\s*<a\b([^>]*\sclass="(?:[^"]*\s)?(?:btn|chip)(?:\s[^"]*)?"[^>]*)>[\s\S]*?<\/a>/g, (all, attrs) => (thaiOnlyLink(attrs) ? cut(all) : all));
  if (/<([ou]l)\b[^>]*>\s*<\/\1>/.test(html)) enWarn.add(`${route}: a list is empty because all its links lead to pages that exist only in Thai: add English ones`);
  return html;
}
function linksEn(html, route) {
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>(\s*\((?:in )?Thai[^)]{0,20}\))?/g, (all, attrs, inner, note = "") => {
    const href = attrs.match(/\shref="([^"]*)"/)?.[1], to = href && !isSwitch(attrs) ? enHref(href) : null;
    if (to === null) return all;
    if (to === "") {
      enWarn.add(`${route}: "${stripTags(inner).slice(0, 60)}" leads to ${href}, which exists only in Thai: shown without the link`);
      return inner.replace(THAI_NOTE, "");
    }
    return `<a${attrs.replace(`href="${href}"`, `href="${to}"`).replace(/\shreflang="th"/, "")}>${inner.replace(THAI_NOTE, "")}</a>`;
  });
}
// English typography (2026-12-29): sources are typed with a straight apostrophe, readers see ’ (Cramer’s rule, don’t). Formulas, code,
// drawings, attributes and primes (f'(x), y'') stay as typed. The search treats both the same (norm() in assets/site.js).
// A number and its unit stay on one line (400 V, 50 Hz), as style guides ask: the space between them does not break.
const apostrophe = (text) => text.replace(/(?<=[\p{L}\p{N}])'(?=\p{L})|^'(?=s\b)|(?<=\p{L}s)'(?=[\s,.;:!?)]|$)/gu, "’")
  .replace(/(?<=\d) (?=(?:[mk]?V|[mkµμ]?A|[kM]?W|k?VA|k?var|[kM]?Hz|[kM]?Ω|[mµμ]?H|[µμnp]F|kWh|N·m|kN|MPa|rpm|hp|°C|°F|mm|cm|km|kg|ms|dB)(?![\p{L}\p{N}]))/gu, "\u00a0");
function curly(html) {
  let out = "", at = 0;
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(script|style|code|pre|textarea|svg|math)\b[\s\S]*?<\/\1>|<\/?[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    out += apostrophe(html.slice(at, m.index)) + m[0];
    at = m.index + m[0].length;
  }
  return out + apostrophe(html.slice(at));
}
// "Home" in the breadcrumbs (JSON-LD) of an English page is the English home page
const crumbsEn = (graph) => graph.map((n) => n?.["@type"] !== "BreadcrumbList" ? n
  : { ...n, itemListElement: n.itemListElement.map((x) => (x.item === SITE + "/" ? { ...x, item: SITE + "/en/" } : x)) });

const enWarn = new Set(), enThai = new Map(); // shown at the end of the build; enThai: Thai text → the English pages that show it
const noPager = []; // lesson pages whose source has no <!--pager--> (reported at the end of the build)
const enLeftOut = []; // [English page, text] of the links left out because their page exists only in Thai (counted at the end of the build)
const thaiText = (html) => html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<code>[\s\S]*?<\/code>/g, " ").match(/[^<>"]*[\u0E01-\u0E7F][^<>"]*/g)?.map((x) => x.trim().slice(0, 60)) || [];
// English home page: courses as cards, single lessons as a second row (<!--en-courses-->, <!--en-singles-->)
const enCards = (items) => `<div class="tk-grid tk-fit">${items.map((x) =>
  `\n      <a class="tk-card" href="${x.route}"><span class="tk-sym" aria-hidden="true">${esc(x.sym)}</span><b>${esc(x.label)}</b><span>${esc(x.blurb)}</span>${x.pages ? `<span class="tk-go">${x.pages} pages →</span>` : ""}</a>`).join("")}
    </div>`;
// box under a single English lesson: the other lessons (same topic first) and the English articles on its topic
function enMore(route) {
  const topic = route.split("/")[3], rest = enLessonItems.filter((x) => x.route !== route);
  const list = [...rest.filter((x) => x.topic === topic), ...rest.filter((x) => x.topic !== topic)];
  const box = (label, items, href, all) => items.length
    ? `<aside class="post-box" aria-label="${label}"><p class="post-box-h">${label}</p><ul>${items.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join("")}</ul><p><a href="${href}">${all} →</a></p></aside>` : "";
  return box("Articles on this topic", blogEn.filter((p) => p.series.includes(topic)).map((p) => [p.route, p.h1 || p.title]), "/en/blog/", "All articles") +
    box("More lessons", list.map((x) => [x.route, x.label + (x.pages ? ` (${x.pages} pages)` : "")]), "/learn/en/", "All lessons");
}

for (const { rel, raw } of pageSources) {
  const m = raw.match(/^<!--meta\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`Missing <!--meta {...} --> block in ${rel}`);
  const meta = parseMeta(m[1], `src/pages/${rel}`);
  if (meta.draft) meta.noindex = true;
  const isPost = !!meta.blog;
  const isSol = !!meta.solution;
  const sol = isSol ? allSolutions.find((s) => s.slug === path.basename(rel, ".html")) : null;
  const vid = meta.video ? allVideos.find((v) => v.slug === path.basename(rel, ".html")) || null : null;
  const isVid = !!vid;
  let body = raw.slice(m[0].length);
  if (meta.lesson === "control-systems") body = phoneReadable(body);
  // a post's breadcrumbs gain its category: Home › Articles › <category> › post
  const postCat = isPost ? blogCat(meta.category) : null;
  if (postCat) {
    const l = meta.lang === "en" ? "en" : "th";
    body = body.replace(`<li><a href="${BLOG_HUB[l]}">${BLOG_UI[l].hub}</a></li>`, (x) => `${x}<li><a href="${catRoute(postCat, l)}">${esc(postCat[l].name)}</a></li>`);
  }
  const route = routeFor(rel);
  const url = SITE + route;
  const topic = meta.lesson ? TOPICS.find((t) => t.slug === meta.lesson) : null;
  if (meta.lesson && !topic) throw new Error(`Unknown lesson slug "${meta.lesson}" in ${rel}`);
  const sub = meta.sub ? topic?.sub?.find((s) => s.slug === meta.sub) : null;
  if (meta.sub && !sub) throw new Error(`Unknown sub-page "${meta.sub}" in ${rel}`);
  const lang = meta.lang || langOf(topic);
  const U = UI[lang];
  const twRoute = twinRoute(rel, meta);
  const key = meta.out ? meta.out.replace(/\.html$/, "") : route === "/" ? "home" : route.replace(/^\/|\/$/g, "").replace(/\//g, "-");
  const ogFile = `/images/og/${key}.jpg`;
  let ogImage = meta.ogImage || (fs.existsSync(path.join(ROOT, ogFile)) ? ogFile : "/images/cover.jpg");
  if (vid && !meta.ogImage) ogImage = ytThumb(vid.id);
  // solution images change when a problem is edited; a content hash in the URL makes Facebook/LINE/X fetch the new one
  if (isSol && ogImage === ogFile) ogImage += "?v=" + crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, ogFile))).digest("hex").slice(0, 8);
  const ogAbs = /^https?:\/\//.test(ogImage) ? ogImage : SITE + ogImage;
  if (isSol && !meta.noindex) {
    const t = solTopic(sol.topic);
    const og = meta.og || {};
    ogManifest.push({
      key,
      kind: "solution",
      title: og.title || sol.name,
      sub: og.sub || meta.description,
      eyebrow: og.eyebrow || `เฉลยโจทย์${t.th} ${solNo(sol)}`,
      sym: og.sym || t.sym,
      label: solLabel(sol),
      technique: sol.technique || "",
      level: SOL_LEVEL[sol.level || 2],
      dots: "●".repeat(sol.level || 2) + "○".repeat(3 - (sol.level || 2)),
      // hook may contain \( \) math; the share images get it pre-rendered (KaTeX fonts, no system-font fallback)
      hook: (sol.hook || "ลองคิดก่อน แล้วเปิดดูวิธีทำทีละขั้น").split(/(\\\([\s\S]+?\\\))/).map((p, i) => i % 2
        ? katex.renderToString(p.slice(2, -2), { throwOnError: true, strict: "ignore", macros: KATEX_MACROS }) : esc(p)).join(""),
      math: katex.renderToString(sol.problem, { displayMode: true, throwOnError: true, strict: "ignore", macros: KATEX_MACROS }),
      short: sol.short ? `modsengineeringmath.com/s/${sol.short}` : "modsengineeringmath.com/solutions",
      post: `images/solutions/${sol.slug}.jpg`,
    });
  } else if (!meta.noindex && !vid) {
    const og = meta.og || {};
    let title = og.title || (sub ? sub.title : topic ? topic.title : meta.h1 || meta.title), line = og.sub || (sub ? sub.summary : topic ? topic.summary : meta.description);
    // a long "Subject: list of details" does not fit the picture as a title: the subject is the title, the details go under it
    const cut = !og.title && title.length > 60 && title.match(/^(.{10,}?):\s+(.+)$/);
    if (cut) { title = cut[1]; if (!og.sub) line = cut[2][0].toUpperCase() + cut[2].slice(1); }
    ogManifest.push({
      key,
      title,
      sub: line,
      eyebrow: og.eyebrow || (sub && lang === "en" ? `${TOPIC_SHORT_EN[topic.thSlug]} · ${U.chapter} ${chNo(topic, sub)}` // the same line as on the page
        : sub ? `${U.chapter} ${chNo(topic, sub)} · ${sub.en === title ? topic.en.split(":")[0] : sub.en}` : topic ? (lang === "en" ? topic.en : `${U.chapter} ${tnum(topic)} · ${topic.en}`) : lang === "en" ? "Mod's Engineering Math" : "Mod's Engineering Mathematics"),
      sym: og.sym || (sub ? sub.sym : topic ? topic.sym : "∿"),
    });
  }

  const fragments = {
    "<!--topic-cards-->": () => topicCards(),
    "<!--track-map-->": () => trackMap(),
    "<!--trig-table-->": () => trigTable(),
    "<!--faq-->": () => faqHtml(meta.faq, lang),
    "<!--lang-switch-->": () => langSwitch(lang, route, twRoute),
    "<!--video-->": () => videoFacade(topic),
    "<!--pager-->": () =>
      topic
        ? shareHtml(url, meta.h1 || meta.title, lang) + (sub ? seriesPager(topic, sub) : pager(topic.slug)) + videosForPage(route) + blogForTopic(topic) + solutionsForTopic(topic)
        : isPost
          ? shareHtml(url, meta.h1 || meta.title, lang) + videosForPage(route) + blogMore(blogByLang[lang].find((p) => p.slug === path.basename(rel, ".html")) || { slug: "", series: [], tag: "" }, lang)
          : isSol
            ? solPager(sol, url)
            : isVid
              ? vidPager(vid, url)
              : /^\/(en\/)?history\//.test(route)
                ? shareHtml(url, meta.h1 || meta.title, lang)
                : /^\/en\/learn\//.test(route)
                  ? shareHtml(url, meta.h1 || meta.title, lang) + enMore(route)
                  : "",
    "<!--video-player-->": () => (isVid ? videoPlayer(vid) : ""),
    "<!--video-list-->": () => vidGrid(allVideos),
    "<!--video-count-->": () => String(allVideos.length),
    "<!--solution-head-->": () => (isSol ? solHead(sol, url) : ""),
    "<!--solution-list-->": () => solHub(),
    "<!--solution-chips-->": () => solChips(),
    "<!--solution-count-->": () => String(solutions.length),
    "<!--solutions-latest-->": () => solGrid(solNewest.slice(0, 3)),
    "<!--blog-list-->": () => blogGrid(blogByLang[lang]),
    "<!--blog-latest-->": () => blogGrid(blogByLang[lang].slice(0, 3)),
    "<!--blog-count-->": () => String(blogByLang[lang].length),
    "<!--blog-chips-->": () => blogChips(lang, meta.blogCat),
    "<!--blog-recent-->": () => blogGrid(blogRecent(lang, 3)),
    "<!--blog-cats-->": () => blogCatsHtml(lang),
    "<!--blog-cat-count-->": () => String(liveCats(lang).length),
    "<!--series-nav-->": () => (topic?.sub ? seriesNav(topic, sub) : ""),
    "<!--now-->": () => nowHtml(updates, lang),
    "<!--en-courses-->": () => enCards(enLessonItems.filter((x) => x.pages)),
    "<!--en-singles-->": () => enCards(enLessonItems.filter((x) => !x.pages)),
    "<!--feed-->": () => feedHtml(updates),
    "<!--home-updates-->": () => homeUpdatesHtml(updates, 6),
    "<!--updates-count-->": () => String((updates.updates || []).length),
    "<!--hero-new-->": () => heroNewHtml(updates),
    "<!--updates-date-->": () => { const d = [...(updates.updates || [])].map((u) => u.date).sort().pop(); return d ? thaiDate(d) : ""; },
  };
  if (topic && !body.includes("<!--pager-->")) noPager.push(route);
  // the main page of a course shows its title first: the open list of its pages follows the lede and the buttons (above the title it filled the whole first screen of a phone)
  if (topic?.parts && !sub && body.includes("<!--series-nav-->")) {
    body = body.replace(/[ \t]*<!--series-nav-->\n?/, "");
    const end = body.indexOf("</header>");
    const intro = body.slice(0, end).match(/<div class="lesson-meta"[^>]*>(?:(?!<div)[\s\S])*?<\/div>(?:\s*<div class="trig-quick"[^>]*>(?:(?!<div)[\s\S])*?<\/div>)?/);
    const at = intro ? intro.index + intro[0].length : end;
    body = body.slice(0, at) + "\n      <!--series-nav-->" + body.slice(at);
  }
  for (const [marker, fn] of Object.entries(fragments)) body = body.split(marker).join(fn());
  // <!--series-cards:slug--> and <!--formula-index:slug--> can be used on any page (hub, home)
  body = body.replace(/<!--series-cards:([\w/-]+)-->/g, (_, s) => seriesCards(TOPICS.find((t) => t.slug === s)));
  body = body.replace(/<!--formula-index:([\w/-]+)-->/g, (_, s) => formulaIndex(TOPICS.find((t) => t.slug === s)));
  body = body.replace(/<!--(formula|example)-count:([\w/-]+)-->/g, (_, kind, s) => String(seriesCount(TOPICS.find((t) => t.slug === s), kind)));
  // <!--chapter:slug--> = the topic's chapter number (its place in TOPICS, the same number as on the topic cards);
  // <!--page-count:slug--> = how many of its sub-pages are live. Use these instead of typing numbers, so they never drift.
  const thTopics = TOPICS.filter((t) => !t.lang); // chapter numbers (the cards are in reading order, see LEARN_TRACKS)
  const topicOf = (s) => { const i = thTopics.findIndex((t) => t.slug === s); if (i < 0) throw new Error(`Unknown topic "${s}" in ${rel}`); return i; };
  body = body.replace(/<!--chapter:([\w-]+)-->/g, (_, s) => String(topicOf(s) + 1));
  body = body.replace(/<!--page-count:([\w-]+)-->/g, (_, s) => String(live(thTopics[topicOf(s)]).length));
  body = body.replace(/<!--page-count:(en\/[\w-]+)-->/g, (_, s) => String(live(TOPICS.find((t) => t.slug === s)).length)); // an English course can have fewer pages than the Thai topic
  if (TWIN_OF.has(route)) {
    const n = twinNote(route);
    const out = body.replace(/(<div class="lesson-meta">[\s\S]*?<\/div>)/, (m) => m + "\n      " + n);
    if (out === body) throw new Error(`PAGE_TWINS: ${rel} has no <div class="lesson-meta"> to put the note under`);
    body = out;
  }
  if (lang === "en") body = englishOnly(body, route);
  // the page's real last-change date: from its content fingerprint (title, description, <main> text) — see src/lastmod.mjs.
  // Everything below (visible date, JSON-LD dateModified, Markdown copy, sitemap) uses this one value.
  if (!meta.noindex)
    meta.updated = lastmod.resolve(route, `<title>${esc(meta.title)}</title>\n<meta name="description" content="${esc(meta.description)}">\n<main id="main">\n${body}\n</main>`, meta.updated);
  const shownDate = meta.updated || (sol ? sol.updated || sol.published : "");
  body = body.split("<!--updated-->").join(shownDate ? `<time datetime="${shownDate}">${lang === "en" ? enDate(shownDate) : thaiDate(shownDate)}</time>` : "");
  const mdExport = !meta.noindex && !meta.noLlms;
  if (!meta.noindex && !meta.noLlms) {
    const text = htmlToText(body);
    fullText.push({ url, title: meta.h1 || meta.title, description: meta.description, updated: meta.updated, text, faq: meta.faq || [] });
    if (mdExport) {
      const faqMd = (meta.faq || []).length
        ? (lang === "en" ? "\n\n## Frequently asked questions\n" : "\n\n## คำถามที่พบบ่อย (FAQ)\n") + meta.faq.map((f) => `\n**${f.q}**\n${f.a.replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => "$" + x.trim() + "$").replace(/<[^>]+>/g, "")}`).join("\n")
        : "";
      const guide = MD_GUIDES.find((g) => g.page === route);
      const md =
        `---\ntitle: "${(meta.h1 || meta.title).replace(/"/g, "'")}"\nurl: ${url}\nsite: "${lang === "en" ? "Mod's Engineering Math" : "Mod's Engineering Mathematics (อาจารย์มด)"}"\nlanguage: ${lang}\n${meta.updated ? `updated: ${meta.updated}\n` : ""}---\n\n` +
        `> ${meta.description}\n\n` +
        (lang === "en" ? `Markdown copy of ${url} for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.`
          : `ฉบับ Markdown ของ ${url} สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ`) +
        (guide ? ` · ${lang === "en" ? "The complete guide to this course" : "คู่มือฉบับสมบูรณ์ของชุดนี้"}: ${SITE}/${guide.out}` : "") + "\n\n" +
        `# ${meta.h1 || meta.title}\n\n` + text.split("\n").filter((l, i, arr) => !(l.startsWith("# ") && arr.findIndex((x) => x.startsWith("# ")) === i)).join("\n").trim() + faqMd + "\n";
      const mdRel = (route === "/" ? "" : route.replace(/^\//, "")) + "index.html.md";
      fs.mkdirSync(path.join(ROOT, path.dirname(mdRel)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, mdRel), md);
      mdFiles.push({ path: "/" + mdRel, canonical: url });
    }
  }
  if (!meta.noindex && !topic && /^\/en\/learn\//.test(route)) enLessons.push({ route, name: meta.h1 || meta.title, description: meta.description });
  if (!meta.noindex && /^\/(en\/)?history\//.test(route)) histPages.push({ route, lang, name: meta.h1 || meta.title, description: meta.description });
  if (!meta.noindex && /^\/(en\/)?tools\/[\w-]+\/$/.test(route)) toolPages.push({ route, lang, name: meta.h1 || meta.title, description: meta.description });
  if (!meta.noindex) searchIndex.push(searchEntry(meta, route, lang, body, topic, sub, isPost));
  const tocHtml = toc(body, lang);
  body = body.split("<!--toc-->").join(tocHtml);
  body = renderMath(body, rel);
  if (lang === "en") body = linksEn(body, route);
  if (THAI_ONLY.has(route)) body = thaiOnlyNote + body; // after the date fingerprint and the Markdown copy: it is not content

  // hand-written or course JSON-LD carries its own dateModified: align it with the real date
  let graph = (meta.jsonld || []).map((n) => (n && n.dateModified && meta.updated ? { ...n, dateModified: meta.updated } : n));
  if (topic) graph = graph.concat(lessonSchema(meta, url, topic, SITE + ogImage, sub));
  else if (isPost) graph = graph.concat(postSchema(meta, url, SITE + ogImage, lang));
  else if (isSol) graph = graph.concat(solutionSchema({ ...sol, updated: meta.updated, description: meta.description }, url, SITE + ogImage));
  else if (isVid) graph = graph.concat(videoSchema(vid, meta, url));
  if (route === VID_HUB)
    graph.push(
      {
        "@type": "CollectionPage",
        "@id": SITE + VID_HUB + "#collection",
        url,
        name: meta.h1 || meta.title,
        description: meta.description,
        inLanguage: "th",
        publisher: { "@id": PERSON_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: allVideos.length,
          itemListElement: allVideos.map((v, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + v.route, name: v.name })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "หน้าแรก", item: SITE + "/" },
          { "@type": "ListItem", position: 2, name: "วิดีโอ", item: url },
        ],
      },
    );
  if (route === SOL_HUB)
    graph.push({
      "@type": "CollectionPage",
      "@id": SITE + SOL_HUB + "#collection",
      url,
      name: "เฉลยโจทย์คณิตศาสตร์วิศวกรรมทีละขั้น — Mod's Engineering Mathematics",
      inLanguage: "th",
      publisher: { "@id": PERSON_ID },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: solutions.length,
        itemListElement: solutions.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + s.route, name: `${solLabel(s)}: ${s.name}` })),
      },
    });
  if (route === "/blog/" || route === "/en/blog/")
    graph.push({
      "@type": "Blog",
      "@id": SITE + route + "#blog",
      url,
      name: lang === "en" ? "Articles — Mod's Engineering Mathematics" : "บทความ — Mod's Engineering Mathematics",
      inLanguage: lang,
      publisher: { "@id": PERSON_ID },
      blogPost: blogByLang[lang].map((p) => ({ "@type": "BlogPosting", "@id": SITE + p.route + "#article", headline: p.h1 || p.title, url: SITE + p.route, datePublished: p.published })),
      hasPart: liveCats(lang).map((c) => ({ "@id": SITE + catRoute(c, lang) + "#collection" })),
    });
  if (meta.blogCat) {
    const c = blogCat(meta.blogCat), list = catPosts(c, lang), en = lang === "en";
    graph.push(
      {
        "@type": "CollectionPage",
        "@id": url + "#collection",
        url,
        name: meta.h1,
        description: meta.description,
        inLanguage: lang,
        isPartOf: { "@id": SITE + BLOG_HUB[lang] + "#blog" },
        publisher: { "@id": PERSON_ID },
        about: c.en.name,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: list.length,
          itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + p.route, name: p.h1 || p.title })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: en ? "Home" : "หน้าแรก", item: SITE + "/" },
          { "@type": "ListItem", position: 2, name: en ? "Articles" : "บทความ", item: SITE + BLOG_HUB[lang] },
          { "@type": "ListItem", position: 3, name: c[lang].name, item: url },
        ],
      },
    );
  }
  // Google wants full ISO 8601 DateTime (with timezone) for dateModified/datePublished/uploadDate —
  // a bare "YYYY-MM-DD" is flagged as "Invalid DateTime value" (e.g. ProfilePage on /about/). Add midnight Bangkok time.
  const DT_KEYS = new Set(["dateModified", "datePublished", "dateCreated", "uploadDate"]);
  const withDateTime = (v, k) =>
    Array.isArray(v) ? v.map((x) => withDateTime(x))
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([kk, vv]) => [kk, withDateTime(vv, kk)]))
    : DT_KEYS.has(k) && typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00+07:00`
    : v;
  if (lang === "en") graph = crumbsEn(graph);
  const jsonld = graph.length
    ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": withDateTime(graph) }).replace(/</g, "\\u003c")}</script>`
    : "";

  const headExtra = [
    meta.katex || /class="katex/.test(body) ? `<link rel="stylesheet" href="${KATEX_CSS}">` : "",
    // page-specific stylesheets ("css": ["/assets/x.css"]) so site.css stays lean for every other page
    ...(meta.css || []).map((h) => `<link rel="stylesheet" href="${h}?v=${ASSET_V}">`),
    meta.noindex ? '<meta name="robots" content="noindex">' : "",
    mdExport ? `<link rel="alternate" type="text/markdown" href="${url}index.html.md" title="Markdown">` : "",
    ...MD_GUIDES.filter((g) => g.page === route).map((g) => `<link rel="alternate" type="text/markdown" href="${SITE}/${g.out}" title="${esc(g.title)}">`),
  ].filter(Boolean).join("\n");

  // solution pages always get lesson.js (step-by-step buttons and practice mode)
  const scripts = [...new Set([...(meta.scripts || []), ...(isSol ? ["/assets/lesson.js"] : [])])].map((s) => `<script src="${s}?v=${ASSET_V}" defer></script>`).join("\n");

  const vars = {
    title: esc(meta.title),
    description: esc(meta.description),
    canonical: url,
    ogTitle: esc(meta.ogTitle || meta.title),
    ogDescription: esc(meta.ogDescription || meta.description),
    ogType: topic || isPost || isSol ? "article" : meta.ogType || "website",
    ogImage: ogAbs,
    ogImageW: vid ? "480" : "1200",
    ogImageH: vid ? "360" : "630",
    ogImageAlt: esc(meta.ogTitle || meta.h1 || meta.title),
    headExtra,
    jsonld,
    content: body,
    scripts,
    navLearn: navLearn(lang, route),
    navLang: langBar(lang, route, twRoute),
    bodyClass: meta.bodyClass || "",
    v: ASSET_V,
    lang,
    ogLocale: U.locale,
    // <meta name="keywords"> only for pages that declare "keywords" in their meta block (Google ignores it; Bing and some others still read it)
    keywords: meta.keywords?.length ? `<meta name="keywords" content="${esc(meta.keywords.join(", "))}">\n` : "",
    // pages that have a twin in the other language advertise it to Open Graph consumers
    ogLocaleAlt: twRoute ? `<meta property="og:locale:alternate" content="${lang === "th" ? UI.en.locale : UI.th.locale}">\n` : "",
    // x-default, the page for a reader whose browser asks for neither Thai nor English: the English one of each pair (2026-12-29). The home
    // page stays "/", because it sends visitors from abroad to /en/ by itself (functions/index.js), the case x-default is made for.
    hreflang: twRoute
      ? [[lang, url], [lang === "th" ? "en" : "th", SITE + twRoute], ["x-default", route === "/" || route === "/en/" ? SITE + "/" : lang === "en" ? url : SITE + twRoute]].map(([h, u]) => `<link rel="alternate" hreflang="${h}" href="${u}">`).join("\n")
      : `<link rel="alternate" hreflang="${lang}" href="${url}">\n<link rel="alternate" hreflang="x-default" href="${url}">`,
  };
  let out = layout.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : `{{${k}}}`));
  // Mark the active nav item
  // English pages: English header strings, English footer
  if (lang === "en") {
    for (const [a, b] of EN_CHROME) {
      if (!out.includes(a)) enWarn.add(`EN_CHROME: no longer in src/layout.html: ${a.trim().slice(0, 90)}`);
      out = out.split(a).join(b);
    }
    out = out.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => footerEn());
    out = out.replace(/\n?[ \t]*<!--(?:(?!-->)[\s\S])*?[\u0E01-\u0E7F][\s\S]*?-->/g, ""); // comments of the layout that quote Thai menu names
    // Thai text left on an English page (the TH/EN switch, <code> samples and the baht sign are fine). A warning, not an error: a typo
    // made on github.com must not stop the site from building. scripts/test-en.mjs fails on the same check.
    for (const t of new Set(thaiText(out))) enThai.set(t, [...(enThai.get(t) || []), route]);
    const at = out.indexOf("<body");
    out = out.slice(0, at) + curly(out.slice(at));
  }
  // current section in the menu: "nav" in the page's meta, otherwise the section it is in; "page" only on the section's own page
  const navKey = meta.nav || route.match(/^\/(?:en\/)?(blog|solutions|videos|tools|history)\//)?.[1];
  out = out.replace(/href="([^"]*)" data-nav="(\w+)"/g, (_, href, k) => `href="${href}"${k === navKey ? ` aria-current="${href === route ? "page" : "true"}"` : ""}`);

  const outPath = meta.out ? path.join(ROOT, meta.out) : route === "/" ? path.join(ROOT, "index.html") : path.join(ROOT, route, "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, out);
  if (!meta.noindex) sitemap.push({ loc: url, lastmod: meta.updated, priority: route === "/" || route === "/en/" ? "1.0" : topic || isPost || isSol || isVid ? "0.8" : "0.9" });
  console.log("built", route);
}

lastmod.save();
for (const [t, on] of enThai) enWarn.add(`Thai text "${t}" on ${on[0]}${on.length > 1 ? ` and ${on.length - 1} more pages` : ""}`);
for (const w of enWarn) console.warn("⚠ English edition — " + w);
for (const r of noPager) console.warn(`⚠ ${r}: add <!--pager--> before </article>, the page has no previous / next links and no share bar`);
if (enLeftOut.length) console.log(`English edition: ${enLeftOut.length} links on ${new Set(enLeftOut.map(([r]) => r)).size} pages are left out until their lesson is translated`);

// sitemap.xml
sitemap.sort((a, b) => a.loc.localeCompare(b.loc));
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemap.map((s) => `  <url>\n    <loc>${s.loc}</loc>\n    <lastmod>${s.lastmod}</lastmod>\n    <priority>${s.priority}</priority>\n  </url>`).join("\n") +
    "\n</urlset>\n"
);

// video-sitemap.xml — one <url> per watch page (Google video sitemap 1.1); listed in robots.txt and submitted in Search Console.
// Thumbnail and title are the same values as the page's VideoObject, as Google asks.
fs.writeFileSync(
  path.join(ROOT, "video-sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n` +
    allVideos.map((v) => [
      "  <url>",
      `    <loc>${SITE}${v.route}</loc>`,
      `    <lastmod>${sitemap.find((s) => s.loc === SITE + v.route)?.lastmod || v.updated || v.published || TODAY}</lastmod>`,
      "    <video:video>",
      `      <video:thumbnail_loc>${ytThumb(v.id)}</video:thumbnail_loc>`,
      `      <video:title>${xmlEscV(v.name)}</video:title>`,
      `      <video:description>${xmlEscV(v.description)}</video:description>`,
      `      <video:player_loc>${ytEmbed(v.id)}</video:player_loc>`,
      ...(v.duration ? [`      <video:duration>${isoSeconds(v.duration)}</video:duration>`] : []),
      `      <video:publication_date>${ytDate(v.uploadDate)}</video:publication_date>`,
      "      <video:family_friendly>yes</video:family_friendly>",
      "      <video:requires_subscription>no</video:requires_subscription>",
      `      <video:uploader info="${SITE}/about/">อาจารย์มด (Teerawut Savangboon)</video:uploader>`,
      "      <video:live>no</video:live>",
      ...(v.keywords || []).slice(0, 12).map((t) => `      <video:tag>${xmlEscV(t)}</video:tag>`),
      "    </video:video>",
      "  </url>",
    ].join("\n")).join("\n") +
    "\n</urlset>\n"
);

// llms.txt (https://llmstxt.org format) — a map of the site for AI assistants
// articles grouped by category: a heading per category, its page, then its posts
const llmsBlog = (lang) => liveCats(lang).map((c) =>
  `### ${c.en.name}${lang === "th" ? ` (${c.th.name})` : ""}\n- [${lang === "th" ? `Category page: ${c.th.name}` : `Category page: ${c.en.name}`}](${SITE}${catRoute(c, lang)}): ${c[lang].desc}\n` +
  catPosts(c, lang).map((p) => `- [${p.h1 || p.title}](${SITE}${p.route}): ${p.description}`).join("\n")).join("\n\n");
const LABS = [
  ["Vector Studio 2D/3D (rotatable)", "vector-algebra/vector-lab", "free browser-based 3D vector tool in Thai: up to 8 vectors, drag to orbit, xy/xz/yz views, perspective, resultant and head-to-tail polygon, component box, direction angles α β γ and direction cosines, projection, dot/cross products, triple product, rotated frame with Z-Y-X Euler angles, pairwise angle table, shareable link (#studio=…), export to GeoGebra commands, MATLAB/Octave quiver3, Python NumPy/Matplotlib and CSV; plus a step-by-step two-vector calculator"],
  ["Vector formula index (forces, fields & phasors)", "vector-algebra#formulas", "every vector formula with a citable ID: F foundations, V operations, P components/projection, K direction cosines, D dot, C cross, R resultant forces (laws of sines/cosines, oblique resolution, Lami), S force systems (moments, couples, equivalent systems, distributed loads, equilibrium), T rotation of axes (rotation matrices, Euler angles, Rodrigues, Clarke/Park), A robot arms (FK/IK, Jacobian, τ = JᵀF), E engineering applications, M electromagnetic fields (Coulomb, superposition, potential, flux, Lorentz force, F = IL×B, parallel conductors, τ = m×B), W sinusoids (phase, lead/lag, RMS), H phasors, Z AC circuits (impedance, complex power, PF correction, resonance, RC filter, three-phase)"],
  ["Virtual mechanics lab (Physics 1)", "vector-algebra/mechanics-lab", "force table with equilibrant and percent error, force triangle with laws of sines and cosines (including the obtuse-angle arcsin trap) and oblique resolution, two-cable equilibrium with Lami's theorem, inclined plane with rotated axes and static/kinetic friction, beam force system (equivalent force-couple, single resultant, support reactions), two-link robot arm with FK/IK (drag the target), Jacobian, tip velocity and joint torques; worksheets with data tables"],
  ["Virtual electric & magnetic field lab (Physics 2)", "vector-algebra/field-lab", "draggable point charges with field vectors, RK4 field lines, equipotentials and potential map, superposition breakdown at a probe point, Coulomb force on a selected charge, zero-field point, parallel plates; long straight wires with B = μ0I/(2πr), field lines as A_z contours and force per meter between wires; charged particle in uniform E and B (circle, velocity selector, cycloid, E×B drift) with a Boris integrator; 3D superposition scene"],
  ["Virtual AC circuit lab (phasors)", "vector-algebra/ac-lab", "rotating phasor with sine/cosine projections and lead/lag, adding sinusoids as vectors (law of cosines) and why different frequencies cannot be added as phasors, series/parallel RLC and RL∥C power-factor correction with phasor diagram (KVL/KCL polygons), waveforms, power triangle, frequency sweep and resonance, complex-number calculator"],
  ["World-class tools for vectors, fields and AC circuits", "vector-algebra/vector-tools", "click-to-load PhET simulations (Vector Addition, Charges and Fields, Faraday's Electromagnetic Lab, Circuit Construction Kit: AC, Trig Tour), Falstad Circuit Simulator, GeoGebra 3D command table, MATLAB/Octave and Python starter code matching the lessons, and a tool-selection table"],
  ["Linear algebra formula index", "linear-algebra#formulas", "every matrix, determinant, linear-system, rank, inverse, Cramer, numerical-method and eigenvalue formula with a citable ID (M1…, D1…, L1…, R1…, I1…, C1…, N1…, E1…, A1…) in one searchable list"],
  ["Matrix lab: matrix calculator with steps", "linear-algebra/matrix-lab", "matrix product visualizer (row × column), determinant by cofactor expansion, inverse by Gauss–Jordan, Cramer's rule and eigenvalues with every step shown; shareable #calc= links"],
  ["Linear algebra engineering applications labs", "linear-algebra/engineering-applications", "nodal and mesh analysis as Ax = b, truss analysis by the method of joints (assembled matrix + Gaussian elimination), 2/3-DOF vibration modes from the eigenvalue problem with animation, balancing reactions, coordinate rotation"],
  ["2×2 transformation & eigenvector lab", "linear-algebra/eigenvalues", "drag a 2×2 matrix's columns: grid and unit circle transform, determinant as signed area, eigen-directions and Av vs v shown live"],
  ["Rank explorer & three-planes 3D lab", "linear-algebra/rank", "type any matrix (up to 6×7, fractions allowed): exact row reduction to REF/RREF with pivots highlighted, rank, nullity, bases of the column and null spaces, Rouché–Capelli test for [A | b] with the parametric solution; rank and det(k) as a parameter k moves; three planes in 3-D (unique point, line, prism, parallel) with draggable rotation"],
  ["Numerical linear systems simulators", "linear-algebra/numerical-methods", "round-off and partial pivoting at 2–10 significant digits, LU / PA = LU / Cholesky factorizer with forward and back substitution, Jacobi vs Gauss–Seidel vs SOR with convergence plot, spectral radius, 2×2 geometric path and optimal-ω scan, condition-number lab with exact Hilbert-matrix κ, and a heat-plate (Laplace equation) relaxation simulator"],
  ["Matrix & determinant exam practice + random drill", "linear-algebra/exam-practice", "45 solved problems in three levels (university entrance / A-Level, undergraduate linear algebra, numerical methods and engineering) plus a random problem generator for determinants, determinant properties, Cramer's rule, rank, parameter k, inverse entries, one Jacobi/Gauss–Seidel step and condition number, with answer checking"],
  ["Integral calculus formulas & worked solutions", "integral-calculus", "every basic and standard integral with international names (power rule, linearity, u-substitution, integration by parts, partial fractions, FTC, definite-integral properties); step-by-step lecture-style solutions with highlighted formulas, red cancellations and polynomial long division; Riemann-sum visualizer"],
  ["Integral calculus engineering applications & beam lab", "integral-calculus/engineering-applications", "RMS/average of waveforms, capacitor charge and energy, work of a spring and pumping, centroid and second moment of area, hydrostatic force on a dam, beam lab (simply supported or cantilever, length slider) integrating w → V → M → θ → y"],
  ["Functions lab", "functions", "type f(x) and g(x): shift, stretch, reflect, compose f∘g, inverse by reflection across y = x; library of basic graphs and the unit step u(t)"],
  ["Limits lab (epsilon–delta)", "limits", "draggable ε–δ band around any typed function with a numeric approach table; 0/0 techniques, limits at infinity, continuity and L'Hôpital"],
  ["Sequences & series lab (12 tools)", "sequences-and-series/series-lab", "free browser-based lab in Thai, works on phones: sequence explorer with ε–N band and cobweb, partial sums Sₙ of any typed series, full-reasoning convergence tester for 14 standard series, integral-test rectangles, alternating-series error bound and Riemann rearrangement to any target, 40-series test-choice game, power-series interval on the real line plus convergence disk and complex singularities, Taylor polynomial vs f(x) with Lagrange bound, how-many-terms calculator, Laurent series by annulus with draggable z, principal part, residue and Z-transform ROC view, unlimited auto-checked drill (9 problem types), engineering approximations (pendulum period, MCU sine in C with Horner, diode small-signal)"],
  ["Sequences & series formula index", "sequences-and-series#formulas", "148 formulas with citable IDs: Q sequences (ε–N, recurrences, Binet, monotone convergence, Cauchy), S infinite series (geometric, telescoping, p-series), T convergence tests (integral, comparison, ratio, root, condensation, Raabe), A alternating series (Leibniz bound, rearrangement, Dirichlet/Abel, Cauchy product), P power series (radius, Cauchy–Hadamard, term-by-term calculus, singularities), Y Taylor/Maclaurin (standard table, Lagrange remainder, Euler), L Laurent (annulus, singularities, residues, Z-transform ROC), E engineering applications, C calculators (arithmetic/geometric, Faulhaber power sums, telescoping, arithmetico-geometric, Newton forward differences, characteristic equation, repeated/complex roots, particular solutions, generating functions, Euler–Maclaurin, harmonic numbers, repeating decimals, annuities), N strong induction (principle, equivalence with well-ordering, number of base cases, Frobenius number, fundamental theorem of arithmetic, Fibonacci bounds and Binet, geometric bounds aₙ ≤ Crⁿ, divide-and-conquer bounds, take-away games)"],
  ["Sequence & series calculators with step-by-step solutions (6 tools)", "sequences-and-series/calculators", "free browser-based calculators in Thai with exact arithmetic (BigInt fractions and surds in Q(√D)), worked steps and a practice mode that generates and checks problems: arithmetic/geometric solver from any 3 of a₁, d or r, n, aₙ, Sₙ, S∞ (or two given terms, with both signs of r), Σ calculator with closed forms (Faulhaber power sums, polynomial × rᵏ by discrete anti-difference, telescoping via partial fractions, infinite sums), formula finder from terms (difference table and Newton's formula, geometric, hypergeometric ratio, Berlekamp–Massey recurrences), linear recurrence solver up to order 3 with forcing P(n)sⁿ (characteristic roots incl. repeated/complex/irrational, resonance, constants, verification table, generating function, auto-written strong-induction proof), Euler–Maclaurin and Cohen–Villegas–Zagier high-precision sums, repeating decimals, inserting means, deposits and loan payments; accepts ?q= links such as ?q=sum k^2, k=1..n"],
  ["Strong induction lab (11 tools)", "sequences-and-series/strong-induction", "interactive proof workbench in Thai, works on phones: which earlier cases each P(n) needs and how many base cases (try removing one), postage stamps with Frobenius number and a generated proof, factor tree for the fundamental theorem of arithmetic, chocolate-bar breaking (mn − 1), take-away game vs computer with W/L table, binary and Zeckendorf representations, all 2×n domino tilings, geometric bound aₙ ≤ Crⁿ with a slider for r, the recurrence solver that writes the proof, proof-line ordering game with a decoy line, and find-the-flaw (aⁿ = 1, Fibonacci all even, too few base cases)"],
  ["Sequences & series exam practice (60 problems)", "sequences-and-series/exam-practice", "60 worked problems in three levels (university entrance, calculus II, engineering mathematics) with hidden step-by-step solutions, an unlimited random problem generator with answer checking, and a list of common mistakes"],
  ["Derivative labs: tangent, Newton–Raphson, optimization", "differential-calculus", "secant → tangent animation with f′ and f″ plots and critical points; Newton–Raphson iteration table; optimization presets (box, power transfer, can, fence, beam)"],
  ["Derivative engineering applications labs", "differential-calculus/engineering-applications", "capacitor/inductor i = C dv/dt and v = L di/dt, maximum power transfer, slider-crank velocity and acceleration, beam deflection maximum, related rates and linearization in electrical, mechanical and civil engineering"],
  ["Trigonometry formulas & table", "trigonometry", "interactive unit circle; 91 identities with English and Thai names; sin/cos/tan table every 0.05° from 0° to 90° in degrees and radians (1,801 rows) with angle and inverse lookup"],
  ["Inverse Laplace transform calculator with steps", "laplace-transform/inverse-laplace-transform#calculator", "type any rational F(s) with optional e^(-Ts) delays: factored denominator, poles with multiplicity, partial fractions by residues (distinct, complex-conjugate and repeated poles, improper fractions), f(t) term by term and a plot; Ogata-level worked examples V1…V17"],
  ["Laplace transform table with ROC", "laplace-transform", "22 Laplace pairs each with its region of convergence, plus the Laplace formula index (L, Z, R, P, Q, V prefixes) across the six-page series"],
  ["Pole-zero & ROC lab", "laplace-transform/pole-zero-roc#lab", "drag poles and zeros on the s-plane, choose a right-sided, left-sided or two-sided ROC, and see x(t), |X(jω)|, causality and stability update live"],
  ["Complex analysis labs (complex numbers, mappings, residues)", "laplace-transform/complex-analysis", "complex arithmetic on the plane, w = f(z) mappings with a Cauchy–Riemann check, |F(s)| surface over the s-plane, residue theorem on a draggable contour"],
  ["Laplace properties lab", "laplace-transform/properties", "every Laplace property with its name (linearity, time shift, frequency shift, scaling, differentiation, integration, convolution, initial and final value, multiplication by t, periodic functions) checked numerically: definition vs inverse transform"],
  ["Laplace ODE solver (first and second order)", "laplace-transform/differential-equations", "solve a y″ + b y′ + c y = K·u(t) with initial conditions by Laplace transform, showing Y(s), partial fractions and y(t) step by step with a plot; RC, RL, RLC and mass-spring-damper presets"],
  ["First-order system lab", "first-order-system", "time-constant simulator: step/impulse/ramp/sine input, RC and RL circuits, log view, s-plane, Bode plot"],
  ["Second-order system lab", "second-order-system", "damping ratio ζ and natural frequency ωn explorer: draggable poles, envelope, %OS, settling time, Bode, RLC mode"],
  ["Signals lab", "signals", "type any x(t) or x[n]; derivative, integral, even/odd parts, energy/power, spectrum, time shift/scale/reversal, convolution with flip-and-slide"],
  ["Function generator + oscilloscope simulator (virtual bench)", "function-generator/simulator", "free browser-based virtual lab bench: 25 MHz function generator (sine, square, ramp, pulse, noise, arbitrary; AM, FM, PWM, sweep, burst; 50 Ω output with High-Z/50 Ω load setting) driving 15 circuits (RC, RL, RLC, half/full-wave rectifier, clipper, clamper, op-amp inverting/non-inverting/integrator/differentiator/comparator/Schmitt with real GBW, slew rate and saturation) into a 2-channel 100 MHz 8-bit digital oscilloscope with edge trigger (auto/normal/single), 1×/10× probes with compensation trimmer, AC/DC coupling, bandwidth limit, aliasing, automatic measurements, cursors, XY Lissajous, math and FFT; 16 guided worksheets; every setup shareable as a link"],
  ["Function generator & oscilloscope formula index", "function-generator", "every waveform, generator, oscilloscope, measurement, RC/RLC, op-amp, oscillator and application formula with a citable ID (W1…, V1…, O1…, B1…, R1…, U1…, K1…, X1…) in one searchable list"],
  ["Op-amp lab", "function-generator/op-amp", "inverting and non-inverting gain, gain-bandwidth product, slew rate and full-power bandwidth, clipping, integrator, differentiator, comparator and Schmitt trigger hysteresis, each with an embedded oscilloscope"],
  ["Control systems lab: root locus, Bode, Nyquist and step response", "control-systems#lab", "type any open-loop L(s) (with time delay): root locus with draggable poles and zeros and every sketching-rule result (real-axis segments, asymptotes and centroid, breakaway points, jω crossings with critical gain, departure/arrival angles), Bode magnitude and phase with straight-line asymptotes, gain and phase margins, Nyquist plot with Z = N + P, closed-loop step response with overshoot, rise and settling time; practice mode hides the answers"],
  ["Routh–Hurwitz calculator with steps", "control-systems/routh-hurwitz", "Routh array for any characteristic polynomial or 1 + K·G(s) written as an expression; entries kept as rational functions of K, epsilon method and auxiliary-polynomial special cases, stable K range, critical gain and oscillation frequency, cross-checked against the actual roots"],
  ["PID simulation lab", "control-systems/pid", "time-domain PID loop around a typed plant (with dead time): log-scaled Kp Ki Kd sliders, derivative filter N, derivative on measurement, actuator saturation with/without anti-windup, load disturbance, overshoot / settling / IAE readouts and a pinned comparison trace"],
  ["Control systems formula index", "control-systems#formulas", "every control-systems formula with a citable ID (F1… modeling M, block diagrams B, time response T, steady-state error E, stability S, Routh R, root locus L/W/J, frequency Q, Bode D, margins G, Nyquist N, compensators C, PID P, tuning Z, state space X, controllability O, state feedback V, digital Y, nonlinear/robust U, mechatronics K, robotics A, power converters H) in one searchable list"],
  ["Harmonic analyzer lab: virtual oscilloscope + power analyzer", "fourier-series/analyzer-lab", "free browser-based power-quality bench in three tabs: (1) Fourier synthesis/analysis of 13 waveforms or any typed x(t) with closed-form coefficients, partial sums, Gibbs and σ-smoothing, amplitude/%/dB/phase spectrum and step-by-step working (symmetry, Euler formulas, coefficient table, Parseval check); (2) periodic waveform into RC/RL/LC/RLC solved harmonic by harmonic and compared with the exact periodic steady state; (3) oscilloscope + power analyzer for 10 loads (resistor, RL motor, SMPS/LED capacitor-input bridge, bridge + choke, TRIAC, active PFC, 6-pulse with α and overlap, 12-pulse, VFD, custom spectrum) reading U, I, I1, CF, P, Q1, S, D, PF, DPF, THD-U, THD-I, TDD, K-factor and neutral current, harmonic bars against IEEE 519-2022 / PEA-MEA / IEC 61000-3-2 limits, source strength Isc/IL and X/R, mitigation (line reactor, DC choke, plain/detuned capacitor, tuned filter, active filter) with automatic diagnosis; 16 worksheets with answers and 6 field case studies; presets via #preset=<name>"],
  ["Fourier series formula index", "fourier-series#formulas", "every Fourier-series and harmonics formula with a citable ID (F basics, T coefficients, S symmetry, C complex/spectrum, P convergence/Parseval, W waveform table, A circuit analysis, H power/THD/PF/IEEE 519, R rectifiers, V inverters/PWM, B DC-DC converters, M mitigation, D DFT/FFT) in one searchable list"],
  ["Fourier series table of 18 waveforms", "fourier-series/waveform-table", "Fourier series, RMS and THD of square, pulse, triangle, sawtooth, half/full-wave rectified sine, 6-pulse line current, TRIAC phase control, clipped sine, SMPS current, quasi-square, six-step, SPWM, trapezoid and inductor-ripple waveforms, each with a thumbnail and a link to its derivation"],
  ["Buck converter control loop designer and simulator", "power-electronics/buck-control-lab", "free browser-based program in Thai and English (English page: /en/learn/power-electronics/buck-control-lab/) for voltage mode, peak current mode and average current mode control of a buck converter: Type II and Type III compensator part values from Vin, Vout, load, fs, L, C and ESR (lesson rules or K factor, E24/E12 rounding), loop gain with phase and gain margin at four corners, output impedance and line response, switching-level load-step and line-step simulation with cycle-by-cycle comparator timing, virtual loop-gain measurement, comparison of the three methods, export of an ngspice/LTspice netlist, Python and MATLAB/Octave scripts and CSV; checked against ngspice 42 (< 3 mV)"],
  ["DC-DC converter simulator lab", "power-electronics/converter-lab", "free browser-based switching-level (cycle-by-cycle) simulator of buck, boost, inverting buck-boost and Cuk converters with Rds(on), diode Vf, inductor DCR and capacitor ESR; sources: battery with internal resistance, 220 V 50 Hz mains through transformer + bridge rectifier + bulk capacitor, or PV panel (single-diode model); loads: resistor, constant current (e-load), step load; control: open loop, digital voltage-mode PI with anti-windup and soft-start, peak current mode with slope compensation, P&O MPPT; 2-channel oscilloscope with min/max envelope, function generator injecting square/sine/triangle into Vref or duty (for Gvd measurement), efficiency/CCM-DCM readouts, L/C design and inductor turns/flux/wire calculator; 10 worksheets with one-click presets via #preset=<name>"],
  ["Buck converter waveform & duty-cycle lab (CCM/DCM)", "power-electronics/buck-ccm-analysis#lab-wave", "free browser lab: choose Vin, D or target Vo, load, L, C, fs and parasitics (Rds(on), DCR, ESR, Vf, synchronous rectifier) and see iL, vsw, vL and output ripple from a switching-level simulation overlaid on the closed-form theory, with a theory-vs-simulation table; derives D = Vo/Vin by volt-second balance, ripple, CCM/DCM boundary K > 1-D and the duty cycle required with parasitics D = (Vo + Vf + IL(rL+Rd))/(Vin + Vf - IL(Ron-Rd)); 5 worksheets"],
  ["Buck duty cycle versus load & DCM conversion ratio", "power-electronics/buck-dcm-analysis#lab-duty", "interactive plot of the duty cycle required to hold Vo as the load changes (flat in CCM, falls as sqrt(Io) in DCM) with the CCM/DCM boundary, and the family M(D,K) = 2/(1+sqrt(1+4K/D^2)); derivation with D1, D2, D3, peak current, RMS currents and ripple in DCM; no-load voltage rise; worked examples (J-1…J-4)"],
  ["Buck state-space averaging builder", "power-electronics/buck-averaged-model#lab-ss", "enter Vin, D, R, L, C and parasitics to get the ON and OFF state matrices A1 B1 A2 B2, the averaged A and B, the DC operating point X = -A^-1 B Vg (checked against the switching simulation), the small-signal matrices Bd Bg Bx C, and the poles (omega0, zeta, Q); step-by-step derivation of state-space averaging, perturbation and linearization"],
  ["Averaged model vs switching simulation (small-signal test)", "power-electronics/buck-averaged-model#lab-avg", "runs the real switching converter, its cycle averages, the nonlinear averaged model and the linear small-signal model side by side for a duty step or sinusoid, with RMS and peak errors; shows when linearization fails (large steps) and when averaging fails (switching frequency close to the LC resonance)"],
  ["Buck transfer function explorer & virtual network analyzer", "power-electronics/buck-transfer-functions#lab-tf", "pick any input (duty d, line vg, load current ix) and output (vo, iL, iC, ig) of a buck converter: numerator/denominator, DC gain, poles, zeros, Bode plot, step response, a table of all 12 transfer functions (Gvd, Gvg, Zout, Zin, GiLd, GiLg …), CCM and first-order DCM models, and a virtual network analyzer that injects a small sine into the switching simulation and overlays the measured gain and phase on the theory"],
  ["Buck converter design lab with programmable load", "power-electronics/buck-design-lab#lab-design", "set Vin (min/nom/max), Vo, Io, fs and ripple; choose from 6 MOSFETs, 10 diodes, 22 inductors (ferrite, powder, toroid, air; hard or soft saturation) and 10 capacitors (electrolytic, polymer, tantalum, MLCC); pass/warn/fail stress checks and loss budget; define a load program (ohms or amperes and Vin per time slot); switching-level simulation with open loop or peak current mode and cycle-by-cycle limit; per-slot table (Vo, ripple, CCM/DCM, efficiency, saturation) and a load-line capability sweep"],
  ["Power electronics formula index", "power-electronics#formulas", "every DC-DC converter formula with a citable ID (B buck, U boost, W buck-boost, K Cuk, S small-signal model, C compensator design, A analog control, Z digital control, O observers, L inductor design, V test sources) in one searchable list"],
  ["Solar PV design calculators", "solar-pv/design-lab", "free browser-based solar PV design tools (Thai): I-V and P-V curve lab of a 580 Wp module with three bypass-diode substrings, irradiance, temperature and partial shading (shows global vs local MPP that P&O gets stuck on); system size from the electricity bill; string sizing (Voc at minimum temperature, Vmp at hot cell temperature, MPPT window, current per MPPT, DC/AC ratio); energy yield with a loss chain and Performance Ratio for Thai sites by month; battery sizing (kWh, Ah, DoD, C-rate, inverter surge); solar for air conditioners (BTU, SEER, kWp); solar water pump sizing (crop water, total dynamic head, kWp); DC/AC voltage drop and cable size; economics (payback, NPV, IRR, LCOE)"],
  ["Solar PV formula index", "solar-pv#formulas", "every solar PV design formula with a citable ID (P cell & I-V, R solar resource, M modules, S system types, D string sizing, W wiring & protection, B batteries, E energy yield, L load sizing, F economics, A forecasting, T MPPT, V inverters, C controllers, H air conditioning, G solar farms, K pumping & agriculture, I installation & O&M) in one searchable list"],
  ["Home energy simulator: solar PV + air conditioning + EV charging", "ev-charging/ev-lab", "free browser-based 24-hour home energy simulator (15-minute steps, Thai tariffs): PV yield shape, base/morning/evening loads, daytime and bedroom air conditioners, EV daily driving with charging strategies (plug-in on arrival, off-peak timer 22:00, solar-surplus only, solar first then off-peak top-up), home battery, normal vs TOU tariff, export price, main-breaker current check; plus calculators for charging time with CC-CV taper, Mode 2 portable charger socket heating (I²R contact resistance) and voltage drop, Control Pilot PWM duty ↔ current with A–F states and Proximity resistor, home load/meter sizing (15(45) vs 30(100) A), EV circuit breaker/cable/voltage drop, monthly cost normal vs TOU and cost per km, solar share of EV charging"],
  ["EV charging formula index", "ev-charging#formulas", "every home EV charging formula with a citable ID (C basics, B battery & charging time, M Mode 2 portable charger, W wallbox & Control Pilot, H home electrical system, P safety/RCD/earthing, T tariffs, S solar + AC + EV energy management)"],
  ["Overcurrent relay coordination (TCC) lab", "power-systems/overcurrent-coordination", "three IDMT relays (IEC 60255 SI/VI/EI/LTI/DT) with pickup, TMS and instantaneous settings on a log-log time-current plot, operating times and CTI at the chosen fault current, automatic TMS grading"],
  ["Power systems & protection calculators", "power-systems/power-lab", "per-unit bases and change of base, transformer regulation, P-δ power transfer, IEC 60909 style LV short-circuit current (source + transformer + cable, κ and peak i_p, MVA method), symmetrical components with phasor diagrams, SLG/LL/DLG fault currents, IDMT relay time, TN/TT automatic disconnection and touch voltage, percentage-bias differential relay"],
  ["Power systems & protection formula index", "power-systems#formulas", "every formula with a citable ID (G overview, A phasors/three-phase, U per-unit, L transformers/lines, F short circuit, S symmetrical components, P protection/CT, R overcurrent coordination, E earthing, D differential/distance)"],
  ["Power factor simulator & virtual capacitor bank", "power-factor/pf-lab", "animated v(t), i(t), p(t) with negative-power shading, rotating phasors, power triangle, PF dial and digital meters for real loads (heater, induction motor with load-dependent PF, magnetic-ballast fluorescent, SMPS/LED without PFC with harmonics, inverter AC with PFC, fridge, custom R-X) and a 6-step capacitor bank; automatic capacitor bank over a factory day with PF controller, C/k, step arrangements, switching count and Thai kvar penalty; calculators for capacitor kvar/µF, PF penalty and payback, true PF with THD, resonance and detuned banks, motor individual compensation, two-wattmeter method; presets via #preset=<name>"],
  ["Power factor formula index", "power-factor#formulas", "every power factor formula with a citable ID (B basics, W waveforms, C correction, K capacitor banks, T billing, H harmonics, M measurement)"],
  ["Build your own signal generator", "function-generator/build", "op-amp relaxation oscillator, 555 astable, Wien-bridge oscillator, XR2206, R-2R DAC and AD9833 DDS with Arduino/ESP32 code, output stage design, DDS phase-accumulator visualizer and calculators"],
  ["Virtual instrumentation & control lab", "sensors-transducers/instrumentation-lab", "real-time tank, VFD pump, valve and heater with LT/FT/PT/TT 4–20 mA transmitters (NAMUR NE 43), two PID loops, alarms and interlocks, live Modbus registers, eight injectable faults and four worksheets"],
  ["4–20 mA loop simulator & HART modem", "sensors-transducers/industrial-signals", "2/3/4-wire loops, loop power budget, NE 43 failure currents, open wire, short, ground loop, HART Bell 202 FSK bits and waveform"],
  ["Modbus RTU/TCP frame builder, CRC-16 & float32 tool", "sensors-transducers/modbus", "request/response frames with a virtual transmitter, exceptions, MBAP header, CRC-16 checker, IEEE 754 word orders ABCD/CDAB, RS-485 poll-time calculator"],
  ["Temperature calculators (Pt100, NIST thermocouples, CJC, NTC)", "sensors-transducers/temperature-sensors", "IEC 60751 Callendar–Van Dusen with 2/3/4-wire error, NIST ITS-90 reference functions for types B E J K N R S T, cold-junction compensation, thermistor divider"],
  ["ISO 5167 orifice, magmeter, ultrasonic & vortex calculators", "sensors-transducers/flow-measurement", "Reader-Harris/Gallagher discharge coefficient with iteration, expansibility, permanent pressure loss, square-root rangeability"],
  ["Sensors & transducers formula index", "sensors-transducers#formulas", "every formula with a citable ID (S overview, H history, T temperature, P pressure, Q flow, L level, R force/position, V current/voltage, A conditioning/ADC, I 4–20 mA, D Modbus, B fieldbus, N IIoT, K calibration)"],
];
// llms-full.txt — the readable text of every indexable page, plus the same text split by section in /llms-full/<part>.txt.
// Cloudflare Pages refuses any single file over 25 MiB (no plan raises it), so the build never writes one: each part is one
// lesson series / article set (well under 1 MiB each in 2026-12) and is cut into numbered pieces if it ever passes PART_MAX;
// /llms-full.txt keeps the whole text at the same URL while it fits under FULL_MAX, and turns into the list of parts above that.
// The parts are listed in llms.txt ("Full text by section"). Checked by scripts/test-llms-full.mjs.
const PAGES_FILE_LIMIT = 25 * 1024 * 1024; // Cloudflare Pages per-file limit
const FULL_MAX = 20 * 1024 * 1024, PART_MAX = 5 * 1024 * 1024;
const order = (u) => (u === SITE + "/" ? 0 : u.includes("/learn/") && u !== SITE + "/learn/" ? 2 : 1);
fullText.sort((a, b) => order(a.url) - order(b.url) || a.url.localeCompare(b.url));
const fullPage = (p) => {
  let t = p.text.replace(/^#[^#].*\n?/, "");
  if (p.url.endsWith("/trigonometry/")) t += `\n\n(The full 1,801-row sin/cos/tan table, 0°–90° every 0.05°, is on the page: ${p.url}#table — it can also be downloaded there as CSV.)`;
  const faq = p.faq.length ? "\n\n## FAQ\n" + p.faq.map((f) => `\n**${f.q}**\n${f.a.replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => "$" + x.trim() + "$").replace(/<[^>]+>/g, "")}`).join("\n") : "";
  return `---\n\n# ${p.title}\n\nURL: ${p.url}\n${p.updated ? `Updated: ${p.updated}\n` : ""}Summary: ${p.description}\n\n${t}${faq}\n`;
};
// which part a page goes in: learn-<topic>, learn-en-<topic>, blog, en-blog, history, en-history, solutions, tools, en-tools, videos, site, en-site
const FULL_SECTIONS = new Set(["blog", "history", "solutions", "tools", "videos"]);
const fullPartKey = (url) => {
  const seg = url.slice(SITE.length).split("/").filter(Boolean);
  if (seg[0] === "learn" && seg[1] === "en") return seg[2] ? "learn-en-" + seg[2] : "site";
  if (seg[0] === "learn") return seg[1] ? "learn-" + seg[1] : "site";
  if (seg[0] === "en" && seg[1] === "learn" && TOPICS.some((t) => t.at === `/en/learn/${seg[2]}/`)) return "learn-en-" + seg[2]; // an English course
  if (seg[0] === "en") return FULL_SECTIONS.has(seg[1]) ? "en-" + seg[1] : "en-site";
  return FULL_SECTIONS.has(seg[0]) ? seg[0] : "site";
};
const FULL_LABELS = {
  site: "Home, about, updates and library pages (Thai)", "en-site": "Home and lists of lessons (English)",
  blog: "Articles (Thai)", "en-blog": "Articles (English)", history: "History of mathematics and engineering (Thai)",
  "en-history": "History of mathematics and engineering (English)", solutions: "Worked solutions (Thai)",
  tools: "Calculators (Thai)", "en-tools": "Calculators (English)", videos: "Video watch pages (Thai)",
};
const fullParts = []; // { key, file, label, pages, text }
{
  const byKey = new Map();
  for (const p of fullText) {
    const k = fullPartKey(p.url);
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(p);
  }
  for (const [key, pages] of byKey) {
    // a lesson series is named by its English topic name in TOPICS (else by its hub page, the first URL of the group)
    const topic = key.startsWith("learn-") && TOPICS.find((t) => t.slug === key.slice(6).replace(/^en-/, "en/"));
    const label = FULL_LABELS[key] || `${topic ? topic.en : pages[0].title} — lessons (${key.startsWith("learn-en-") ? "English" : "Thai"})`;
    const chunks = [[]];
    let size = 0;
    for (const p of pages) {
      const b = Buffer.byteLength(fullPage(p));
      if (size + b > PART_MAX && chunks.at(-1).length) chunks.push([]), (size = 0);
      chunks.at(-1).push(p), (size += b);
    }
    chunks.forEach((c, i) => {
      const k = chunks.length > 1 ? `${key}-${i + 1}` : key;
      const l = chunks.length > 1 ? `${label}, part ${i + 1} of ${chunks.length}` : label;
      fullParts.push({ key: k, file: `llms-full/${k}.txt`, label: l, pages: c });
    });
  }
}
const fullHead = (what, en) => `# Mod's Engineering Mathematics — ${what}\n\n> ${en ? "Engineering mathematics lessons in English" : "Thai engineering mathematics lessons by อาจารย์มด"} (Teerawut Savangboon). Source: ${SITE}/ · Math in LaTeX ($...$ inline, $$...$$ display). Generated ${TODAY}.\n\n`;
const fullPartList = () => fullParts.map((f) => `- [${f.label}](${SITE}/${f.file}): ${f.pages.length} page${f.pages.length > 1 ? "s" : ""}`).join("\n");
const writeLimited = (rel, text) => {
  const bytes = Buffer.byteLength(text);
  if (bytes >= PAGES_FILE_LIMIT) throw new Error(`${rel} is ${(bytes / 1048576).toFixed(1)} MiB; Cloudflare Pages refuses files of 25 MiB or more`);
  fs.mkdirSync(path.dirname(path.join(ROOT, rel)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, rel), text);
  return bytes;
};
fs.rmSync(path.join(ROOT, "llms-full"), { recursive: true, force: true }); // no stale parts after a series is renamed or removed
for (const f of fullParts)
  writeLimited(f.file, fullHead(`full text: ${f.label}`, /^(?:en|learn-en)-/.test(f.key)) + `Part of ${SITE}/llms-full.txt (all parts are listed in ${SITE}/llms.txt under "Full text by section").\n\n` + f.pages.map(fullPage).join("\n"));
{
  const whole = fullHead("full text") + `The same text, split by section: ${SITE}/llms.txt ("Full text by section").\n\n` + fullText.map(fullPage).join("\n");
  const fits = Buffer.byteLength(whole) <= FULL_MAX;
  if (!fits) console.warn(`llms-full.txt would be ${(Buffer.byteLength(whole) / 1048576).toFixed(1)} MiB (> ${FULL_MAX / 1048576} MiB): writing the list of parts instead of the whole text`);
  const bytes = writeLimited("llms-full.txt", fits ? whole
    : fullHead("full text, split by section") + `The whole text is too large for one file, so it is published in ${fullParts.length} parts (${fullText.length} pages). Each part is plain text in the same format.\n\n${fullPartList()}\n`);
  console.log(`built llms-full.txt (${(bytes / 1048576).toFixed(1)} MiB, ${fits ? "whole text" : "list of parts"}) + ${fullParts.length} parts in llms-full/`);
}

fs.writeFileSync(
  path.join(ROOT, "llms.txt"),
  `# Mod's Engineering Mathematics

> Free Thai-language engineering mathematics lessons, interactive labs and reference tables for electrical engineering students, written by Teerawut Savangboon (ธีรวุฒิ แสวงบุญ, "อาจารย์มด", Ajarn Mod), lecturer in Electrical Engineering, Faculty of Science and Technology, Dhonburi Rajabhat University, Samut Prakan campus, Thailand.

The site teaches mathematics the way an electrical engineer uses it: every lesson ends in a real circuit or system (RC/RL circuits, mesh analysis, transfer functions, control systems, power electronics). Content is in Thai with English technical terms. All pages are free to read, link to and cite. Math is written in LaTeX notation in the full-text file.

English edition: ${SITE}/en/ (home page), ${SITE}/learn/en/ (lessons), ${SITE}/en/blog/ (articles), ${SITE}/en/tools/ (calculators), ${SITE}/en/history/ (history), ${SITE}/en/about/ (author).

When citing, please name "Mod's Engineering Mathematics (อาจารย์มด)" and link the page URL.

## Lessons (reading order)
${[...readingList("th"), ...readingList("en")].map((t) => {
  const name = (x) => (t.lang === "en" ? x.title : `${x.en} — ${x.title}`); // an English title already holds the English name
  return `- [${name(t)}](${SITE}${topicUrl(t)}): ${t.summary}` + (t.sub ? "\n" + live(t).map((s) => `  - [${name(s)}](${SITE}${seriesUrl(t, s)}): ${s.summary}`).join("\n") : "");
}).join("\n")}

## Articles (short answers to common search questions, each linking into the lessons; grouped by category)
- [All articles](${SITE}/blog/)
${llmsBlog("th")}

## Articles in English (full translations of the Thai articles above, same formulas and worked examples; grouped by category)
- [All English articles](${SITE}/en/blog/)
${llmsBlog("en")}

## Lessons in English (stand-alone English editions of Thai lessons, paired by hreflang; more English lessons are listed under ${SITE}/learn/en/)
${enLessons.sort((a, b) => a.route.localeCompare(b.route)).map((p) => `- [${p.name}](${SITE}${p.route}): ${p.description}`).join("\n")}

## Worked solutions (one problem per page, full step-by-step solutions in Thai, math in LaTeX)
- [All worked solutions](${SITE}${SOL_HUB})
${solutions.map((s) => `- [${solTopic(s.topic).en} ${solNo(s)}: ${s.name}](${SITE}${s.route}): ${s.description}`).join("\n")}

## Videos (one watch page per YouTube video, Thai, with a written summary and links to the lessons)
- [All videos](${SITE}${VID_HUB})
${allVideos.map((v) => `- [${v.name}](${SITE}${v.route}): ${v.description}`).join("\n")}

## Calculators (free, in the browser; each answer is checked numerically and shown with its steps; Thai and English editions at separate URLs)
- [All calculators (Thai)](${SITE}/tools/) · [All calculators (English)](${SITE}/en/tools/)
${toolPages.sort((a, b) => a.route.replace("/en", "").localeCompare(b.route.replace("/en", "")) || a.lang.localeCompare(b.lang)).reverse().map((t) => `- [${t.name}](${SITE}${t.route}) (${t.lang}): ${t.description}`).join("\n")}
- Calculator inputs can be linked: ${SITE}/en/tools/derivative-calculator/?f=x^3*sin(2x) · ${SITE}/en/tools/integral-calculator/?f=x*cos(x)&a=0&b=pi · ${SITE}/en/tools/laplace-transform-calculator/?f=e^(-2t)*sin(3t) · ${SITE}/en/tools/inverse-laplace-transform-calculator/?f=(s%2B3)/((s%2B1)(s%2B2)^2) · ${SITE}/en/tools/latex-equation-editor/?tex=E%3Dmc^2 · ${SITE}/en/tools/electricity-bill-calculator/?c=1.2&units=350
- Thai electricity tariff used by the bill calculator (MEA/PEA, bills from September 2026; Ft Sep–Dec 2026 = 16.23 satang/unit; residential: first 200 units 3.0000, 201–400 4.1584, 401+ 4.3583 baht/unit) is kept in ${SITE}/assets/thai-tariff.js

## History of mathematics and engineering (Thai and English editions at separate URLs; timelines, biographies and sources)
- [History hub (Thai)](${SITE}/history/) · [History hub (English)](${SITE}/en/history/)
${histPages.filter((h) => h.lang === "en").sort((a, b) => a.route.localeCompare(b.route)).map((h) => `- [${h.name}](${SITE}${h.route}) · [Thai](${SITE}${h.route.replace(/^\/en/, "")}): ${h.description}`).join("\n")}

## Interactive labs and references
${LABS.map(([n, slug, d]) => `- [${n}](${SITE}/learn/${slug.includes("#") ? slug.replace("#", "/#") : slug + "/"}): ${d}`).join("\n")}
- [Lesson editor](${SITE}/tools/lesson-editor/): online Markdown + LaTeX editor for writing math lessons; exports .md, HTML and PDF
- Lab presets can be opened directly, e.g. ${SITE}/learn/function-generator/simulator/#preset=rc-square (RC low-pass with a square wave), #preset=probe-comp, #preset=lissajous, #preset=opamp-slew, #preset=aliasing
- Inverse Laplace calculator links: ${SITE}/learn/laplace-transform/inverse-laplace-transform/#f=(s%2B3)%2F(s%5E2%2B3s%2B2)
- Solar PV design calculators (string sizing, energy yield, battery, air conditioner, solar pump, voltage drop, payback/NPV/IRR/LCOE): ${SITE}/learn/solar-pv/design-lab/ ; MPPT switching-level simulation: ${SITE}/learn/power-electronics/converter-lab/#preset=solar-mppt
- Harmonic lab presets, e.g. ${SITE}/learn/fourier-series/analyzer-lab/#preset=smps (SMPS without PFC), #preset=neutral (hot neutral), #preset=six (6-pulse rectifier), #preset=cap-resonance (PF capacitor resonance), #preset=detuned (7 % detuned bank), #preset=square-gibbs, #preset=lc-buck
- Sensors & instrumentation: virtual plant presets ${SITE}/learn/sensors-transducers/instrumentation-lab/ (level PID, aggressive tuning, density change, open wire, level + temperature); Thai spelling used on this site: เซนเซอร์ (also written เซ็นเซอร์) and ทรานส์ดิวเซอร์ (also ทรานสดิวเซอร์)

## Markdown versions (for AI assistants)
Every page listed above has a clean Markdown copy at its URL followed by \`index.html.md\` (for example ${SITE}/learn/laplace-transform/index.html.md or ${SITE}/blog/cramers-rule/index.html.md), with math as LaTeX. Each HTML page also points to its copy with \`<link rel="alternate" type="text/markdown">\`. Complete series guides:
${MD_GUIDES.map((g) => `- [${g.title}](${SITE}/${g.out}): ${g.desc}`).join("\n")}

## For AI agents (MCP)
- [MCP server](${SITE}/mcp): read-only Model Context Protocol endpoint (Streamable HTTP, no sign-in). Tools: \`search_site\` (Thai or English query → pages and section links), \`get_page\` (Markdown of any page or one section of it), \`list_topics\` (the lesson map) and \`get_updates\` (what is new). In Claude, add it as a custom connector with the URL ${SITE}/mcp

## About
- [Home](${SITE}/): overview, eight separate mathematics subjects in reading order (functions, trigonometry, limits, derivatives, integrals, vectors, linear algebra, Laplace transform) each with engineering applications, learning path from matrices to Laplace transforms, control systems (stability, root locus, Bode, PID, mechatronics, robotics), Fourier series and harmonic analysis (THD, PF, IEEE 519, rectifiers, inverters, filters), power electronics and solar PV system design (string sizing, batteries, energy yield, MPPT, inverters, solar air conditioning, solar farms, solar pumping), home EV charging (Mode 2/Mode 3, Control Pilot, meters, RCD Type B, TOU, solar + AC + EV), power systems & protection fundamentals (per-unit, short circuit, symmetrical components, relay coordination, earthing) and power factor (correction, capacitor banks, kvar penalty, harmonics) with simulators
- [About อาจารย์มด](${SITE}/about/): profile, teaching, current projects and status updates
- [Knowledge library](${SITE}/learn/): index of all lessons, books in progress and video series
- [Updates feed (RSS)](${SITE}/feed.xml)

## Full text by section (plain text, math as LaTeX; the same content as llms-full.txt, one file per lesson series or page group)
${fullPartList()}

## Video playlists (YouTube, Thai)
- [Matrix and Determinant](https://www.youtube.com/playlist?list=PLAJhR5azwWpJkUHNvACZSpBG2C7l7VJTO)
- [Laplace Transforms](https://www.youtube.com/playlist?list=PLAJhR5azwWpLgWalcHsCEE8q_bPJv0Eaa)
- [Feedback Control](https://www.youtube.com/playlist?list=PLAJhR5azwWpK04F2C2Vp6h3v82Wvqn9ka)
- [Power Electronics: Buck Converter](https://www.youtube.com/playlist?list=PLAJhR5azwWpJEprWclikULegqCgddv0PF)

## Optional
- [Full text of every lesson](${SITE}/llms-full.txt): all lesson and lab theory text in one file, math as LaTeX (the same text split by section is listed under "Full text by section")
- [YouTube channel](https://www.youtube.com/@modsengineeringmath)
- [Facebook page](https://www.facebook.com/modsengineeringmath)
- [University profile](https://sci.dru.ac.th/electrical-engineering/teerawutsavangboon.html)
`
);

// hand-written Markdown guides (src/md/*.md → public .md next to the series)
for (const g of MD_GUIDES) {
  const hub = path.join(ROOT, "src/pages", g.page.replace(/^\/|\/$/g, ""), "index.html");
  const hm = fs.existsSync(hub) ? JSON.parse(fs.readFileSync(hub, "utf8").match(/^<!--meta\s*([\s\S]*?)-->/)[1]) : {};
  const md = fs.readFileSync(path.join(ROOT, g.src), "utf8").split("{{updated}}").join(hm.updated || TODAY);
  fs.mkdirSync(path.dirname(path.join(ROOT, g.out)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, g.out), md);
  mdFiles.push({ path: "/" + g.out, canonical: SITE + g.page });
}
// _headers: Markdown copies are served as text/markdown and point to the HTML page as canonical (no duplicate content)
{
  const hp = path.join(ROOT, "_headers");
  const begin = "# BEGIN generated: markdown copies (build.mjs)", end = "# END generated: markdown copies";
  let h = fs.readFileSync(hp, "utf8");
  const i = h.indexOf(begin), j = h.indexOf(end);
  if (i >= 0 && j > i) h = h.slice(0, i).replace(/\n+$/, "\n") + h.slice(j + end.length).replace(/^\n+/, "");
  // Cloudflare Pages applies at most 100 rules from _headers (the rest are ignored), so every Markdown copy shares three
  // splat rules instead of one rule per file. :splat is the page path, so the canonical Link still points to each HTML page.
  for (const f of mdFiles) {
    const want = SITE + "/" + f.path.replace(/^\//, "").replace(/(index\.html|guide)\.md$/, "");
    if (want !== f.canonical) throw new Error(`Markdown copy ${f.path} needs canonical ${f.canonical}, but the splat rule gives ${want}`);
  }
  const block = [begin, `# ${mdFiles.length} Markdown copies (<page URL>index.html.md and the series guide.md files)`,
    "/*.md\n  Content-Type: text/markdown; charset=utf-8\n  Cache-Control: public, max-age=600, must-revalidate\n",
    `/*index.html.md\n  Link: <${SITE}/:splat>; rel="canonical"\n`,
    `/*guide.md\n  Link: <${SITE}/:splat>; rel="canonical"\n`, end].join("\n");
  const out = h.replace(/\n*$/, "\n\n") + block + "\n";
  const rules = out.split("\n").filter((l) => l.startsWith("/")).length;
  if (rules > 100) throw new Error(`_headers has ${rules} rules; Cloudflare Pages applies only the first 100`);
  fs.writeFileSync(hp, out);
}

// search-index.json — titles, descriptions, keywords and h2/h3 headings of every indexable page, fetched by the header search
searchIndex.sort((a, b) => order(SITE + a.u) - order(SITE + b.u) || a.u.localeCompare(b.u));
fs.writeFileSync(path.join(ROOT, "search-index.json"), JSON.stringify(searchIndex) + "\n");
// the header search of English pages reads its own, smaller file: English pages only
const searchEn = searchIndex.filter((e) => e.l === "en").map((e) => (e.k ? { ...e, k: e.k.split(" · ").filter((x) => !/[\u0E01-\u0E7F]/.test(x)).join(" · ") } : e));
fs.writeFileSync(path.join(ROOT, "en/search-index.json"), JSON.stringify(searchEn) + "\n");
console.log(`built search-index.json (${searchIndex.length} pages), en/search-index.json (${searchEn.length} pages)`);
fs.writeFileSync(path.join(ROOT, "search-body.json"), JSON.stringify(searchBody.filter(([, b]) => b).sort((a, b) => a[0].localeCompare(b[0]))) + "\n");
// search-synonyms.json — spelling variants and Thai⇄English terms for the header search (source: data/search-synonyms.json)
{
  const syn = JSON.parse(fs.readFileSync(path.join(ROOT, "data/search-synonyms.json"), "utf8")).groups
    .map((g) => [...new Set(g.map((x) => x.normalize("NFKC").toLowerCase().trim()).filter(Boolean))]).filter((g) => g.length > 1);
  fs.writeFileSync(path.join(ROOT, "search-synonyms.json"), JSON.stringify(syn) + "\n");
  console.log(`built search-body.json, search-synonyms.json (${syn.length} groups)`);
}
// mcp-index.json — the same entries, flattened for the /mcp Pages Function (functions/mcp.js): one array per page
// [route, lang, title, description, category, keywords (lower case), body terms, "id\u0001heading\u0002id\u0001heading…"].
// Few objects to allocate, so a cold Worker parses it in ~1–2 ms (Workers Free allows 10 ms CPU per request).
fs.writeFileSync(
  path.join(ROOT, "mcp-index.json"),
  JSON.stringify(searchIndex.map((e) => [e.u, e.l, e.t, e.d, e.c || "", (e.k || "").toLowerCase(), e.w || "", e.h.map(([id, t]) => id + "\u0001" + t).join("\u0002")])) + "\n",
);

// feed.xml (RSS 2.0) from data/updates.json
const rfc822 = (d) => new Date(d + "T09:00:00+07:00").toUTCString();
const xmlEsc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const items = [...updates.updates].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
fs.writeFileSync(
  path.join(ROOT, "feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Mod's Engineering Mathematics — อัปเดตล่าสุด</title>
  <link>${SITE}/</link>
  <description>บทเรียน แล็บโต้ตอบ และความเคลื่อนไหวล่าสุดจากอาจารย์มด คณิตศาสตร์วิศวกรรมภาษาไทย</description>
  <language>th</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${items
  .map((u) => {
    const link = u.link ? (u.link.startsWith("http") ? u.link : SITE + u.link) : SITE + "/about/#feed";
    const title = u.text.length > 70 ? u.text.slice(0, 68).replace(/\s+\S*$/, "") + "…" : u.text;
    return `  <item>
    <title>${xmlEsc((u.tag ? "[" + u.tag + "] " : "") + title)}</title>
    <link>${xmlEsc(link)}</link>
    <guid isPermaLink="false">${xmlEsc(SITE + "/#update-" + u.date + "-" + crypto.createHash("sha1").update(u.text).digest("hex").slice(0, 8))}</guid>
    <pubDate>${rfc822(u.date)}</pubDate>
    <description>${xmlEsc(u.text)}</description>
  </item>`;
  })
  .join("\n")}
</channel>
</rss>
`
);

// en/feed.xml — the articles of the English edition, newest first (the updates log of feed.xml is written in Thai)
// No build time in it: a file that changes on every build makes .github/workflows/build.yml commit for nothing.
{
  const posts = blogRecent("en", 30);
  fs.writeFileSync(
    path.join(ROOT, "en/feed.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Mod's Engineering Mathematics — Articles</title>
  <link>${SITE}/en/</link>
  <description>Short articles on engineering mathematics, control, power and motors by Teerawut Savangboon: one question at a time, with worked numbers.</description>
  <language>en</language>
  <lastBuildDate>${rfc822(posts[0].published)}</lastBuildDate>
  <atom:link href="${SITE}/en/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map((p) => `  <item>
    <title>${xmlEsc(p.h1 || p.title)}</title>
    <link>${SITE + p.route}</link>
    <guid isPermaLink="true">${SITE + p.route}</guid>
    <pubDate>${rfc822(p.published)}</pubDate>
    <description>${xmlEsc(p.description)}</description>
  </item>`).join("\n")}
</channel>
</rss>
`
  );
  // en/site.webmanifest — the same icons and colours as site.webmanifest, but the installed site opens the English home page
  const app = JSON.parse(fs.readFileSync(path.join(ROOT, "site.webmanifest"), "utf8"));
  fs.writeFileSync(path.join(ROOT, "en/site.webmanifest"), JSON.stringify({
    ...app, description: "Free engineering math lessons, interactive labs and calculators that show every step", lang: "en", start_url: "/en/",
  }, null, 2) + "\n");
}

// social-card manifest for scripts/og.py
fs.writeFileSync(path.join(ROOT, "src/og-manifest.json"), JSON.stringify(ogManifest, null, 2) + "\n");
console.log("built sitemap.xml, llms.txt, llms-full.txt, feed.xml, en/feed.xml, en/site.webmanifest");
