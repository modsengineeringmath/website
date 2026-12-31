// Closed-loop control of the buck converter: part 5 of the Thai topic "power-electronics" and the English course at
// /en/learn/power-electronics/ — imported into TOPICS by build.mjs.
// Thai pages: src/pages/learn/power-electronics/<slug>.html · English pages: src/pages/en/learn/power-electronics/<slug>.html
// (same slugs, so the TH | EN switch and the hreflang pairs come by themselves). The English topic has its own address ("at"),
// because new English sections live under /en/… (README "Site structure rules"); lookups still use its slug "en/power-electronics".
// To translate more pages of the topic: add the slug to PE_EN.sub (and its part to PE_EN.parts) and write the English source.
// Shared by both languages: assets/buck-ctl-core.js (engine), assets/buck-ctl-lab.js (labs), scripts/buck_ctl_figs.mjs (figures),
// scripts/test-buck-ctl.mjs (checks engine, figures and every number printed on the pages).

export const BUCK_LOOP_PART = { id: "buck-loop", n: 5, title: "ควบคุมบั๊กแบบปิดลูป", en: "Closed-Loop Buck Control",
  blurb: "ออกแบบตัวควบคุมสามวิธีบนวงจรกำลังชุดเดียว: โหมดแรงดัน (VMC) โหมดกระแสพีก (PCMC) และโหมดกระแสเฉลี่ย (ACMC) ตั้งแต่ที่มาของสมการ ค่าอุปกรณ์มาตรฐาน จนถึงโปรแกรมออกแบบและจำลองที่ใช้ได้ในเบราว์เซอร์" };
const EN_PART = { id: "buck-loop", n: 1, title: "Closed-loop control of the buck converter", en: "Closed-loop control of the buck converter",
  blurb: "One power stage, three controllers: voltage mode, peak current mode and average current mode, from the equations to standard part values, and a design and simulation program that runs in the browser" };

const PAGES = [
  { slug: "buck-control-modes", sym: "⟲", prefix: "CM",
    th: ["เลือกวิธีควบคุม", "ควบคุมบั๊กคอนเวอร์เตอร์สามวิธี: โหมดแรงดัน โหมดกระแสพีก และโหมดกระแสเฉลี่ย",
      "ทำไมต้องป้อนกลับ ภาคกำลังมองเป็นตัวแบ่งแรงดัน แผนภาพบล็อกเดียวที่ใช้ได้กับ VMC PCMC และ ACMC ลูปเกน อิมพีแดนซ์ขาออก ผลจากอินพุต และตารางเลือกวิธีควบคุม"],
    name: "Buck Control Methods: VMC, PCMC and ACMC",
    en: ["Control methods", "Buck Converter Control: Voltage, Peak Current and Average Current Mode",
      "Why a buck converter needs feedback, the power stage as a voltage divider, one block diagram for all three methods, loop gain, output impedance, line response and a table for choosing."] },
  { slug: "buck-voltage-mode-control", sym: "Vₘ", prefix: "VL",
    th: ["VMC · Type III", "ควบคุมบั๊กโหมดแรงดัน (Voltage Mode Control): ออกแบบตัวชดเชย Type III ทีละขั้น",
      "จาก G_vd สู่ลูปเกน วางขั้วและศูนย์เทียบกับความถี่ LC และศูนย์ ESR คำนวณ R และ C หกตัว ปัดเป็นค่ามาตรฐาน ตรวจเฟสมาร์จินสี่มุม แล้วทดสอบโหลดสเต็ปและไลน์สเต็ป"],
    name: "Voltage Mode Control with a Type III Compensator",
    en: ["Voltage mode", "Voltage Mode Control: Type III Compensator Design Step by Step",
      "From the control-to-output response to the loop gain: where to put two zeros and two poles, all six part values, standard parts, phase margin at four corners, load and line steps."] },
  { slug: "buck-peak-current-mode-control", sym: "Sₑ", prefix: "PK",
    th: ["PCMC · Type II", "ควบคุมกระแสพีก (Peak Current Mode Control): แรมป์ชดเชย ซับฮาร์มอนิก และตัวชดเชย Type II",
      "เรขาคณิตของการตัดกระแสพีก ทำไม D เกิน 0.5 แล้วแกว่ง ที่มาของ S_e = S_f/2 ที่ทำให้ผลจากอินพุตหายไป แบบจำลองที่รวมผลการสุ่ม ออกแบบ Type II และวิธีวัดกระแส"],
    name: "Peak Current Mode Control and Slope Compensation",
    en: ["Peak current mode", "Peak Current Mode Control: Slope Compensation and Type II Design",
      "The geometry of the peak comparison, why it oscillates above 50% duty cycle, why half the down-slope cancels the line response, a model with sampling, and a Type II design."] },
  { slug: "buck-average-current-mode-control", sym: "⟨i⟩", prefix: "AV",
    th: ["ACMC · สองวง", "ควบคุมกระแสเฉลี่ย (Average Current Mode Control): ออกแบบวงกระแสและวงแรงดัน",
      "ตัวขยายกระแสและขีดจำกัดความชัน ออกแบบวงในให้เร็วแล้ววงนอกให้ช้ากว่า 3 เท่า เทียบกับกระแสพีก การจำกัดกระแสเมื่อโหลดเกิน และผลทดสอบโหลดกับไลน์"],
    name: "Average Current Mode Control: Two-Loop Design",
    en: ["Average current mode", "Average Current Mode Control: Designing the Two Loops",
      "The current amplifier and its slope limit, a fast inner loop and an outer loop three times slower, how it relates to peak current mode, current limiting and test results."] },
  { slug: "buck-control-lab", sym: "▶", tag: ["โปรแกรมออกแบบ + ใบงาน", "Design program + worksheets"],
    th: ["โปรแกรม · เปรียบเทียบ", "โปรแกรมออกแบบและจำลองตัวควบคุมบั๊ก: เทียบ VMC PCMC ACMC บนวงจรเดียวกัน",
      "ใส่สเปกแล้วได้ค่าอุปกรณ์ของตัวชดเชย โบเดของลูป อิมพีแดนซ์ขาออก ผลโหลดสเต็ปและไลน์สเต็ปจากการจำลองสวิตชิ่ง ส่งออก netlist และสคริปต์ Python พร้อมผลเทียบกับ ngspice"],
    name: "Buck Control Loop Designer and Simulator",
    en: ["Design program", "Buck Converter Control Loop Designer and Simulator",
      "Enter a specification and get the compensator parts, Bode plots, output impedance and switching-level step tests for all three methods, checked against ngspice, with a netlist to export."] },
];
const make = (lang) => PAGES.map((p) => {
  const [short, title, summary] = p[lang], o = { slug: p.slug, part: "buck-loop", short, title, en: lang === "th" ? p.name : title, sym: p.sym, summary };
  if (p.prefix) o.prefix = p.prefix;
  if (p.tag) o.tag = p.tag[lang === "th" ? 0 : 1];
  return o;
});
export const BUCK_LOOP_SUB = make("th");

export const PE_EN = {
  slug: "en/power-electronics", at: "/en/learn/power-electronics/",
  lang: "en", num: 15, thSlug: "power-electronics",
  title: "Power Electronics: Closed-Loop Buck Converter Control",
  en: "Power Electronics",
  sym: "⚡",
  blurb: "Voltage mode, peak current mode and average current mode control of a buck converter, with a design and simulation program in the browser.", // card on the English home page
  summary: "Closed-loop control of the buck converter in five lessons: voltage mode, peak current mode and average current mode, with worked designs and a loop simulator.",
  fxHint: "Try loop gain, type iii, slope, subharmonic, output impedance, current amplifier",
  hubFx: true, hubShort: "Basics", hubPrefix: "PE",
  parts: [EN_PART],
  sub: make("en"),
};
