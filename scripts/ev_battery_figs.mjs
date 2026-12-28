// Figures for /learn/ev-charging/battery-health/ and the article ev-battery-myths (TH + EN).
// Fills every <!--FIG:evb-…--> … <!--/FIG--> block with an SVG drawn by EEKit.chart (same classes as the calculators,
// so the theme colours follow light/dark). Run: node scripts/ev_battery_figs.mjs   then   node build.mjs
// Numbers: Geotab EV battery health study (2025 data, Jan 2026): 1.5 / 2.2 / 3.0 %/yr by DC fast-charging habit, +0.4 %/yr hot climate.
// Arrhenius curves use Ea = 30 and 50 kJ/mol as illustrative values (cell-specific in reality). The V-shape is qualitative only.
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
fs.copyFileSync("assets/ee-kit.js", "/tmp/ee-kit-fig.cjs");
const K = require("/tmp/ee-kit-fig.cjs");

const geotab = (en) => {
  const rows = [[1.5, "s1", "f1"], [2.2, "s3", "f3"], [3.0, "s2", "f2"]];
  const series = rows.map(([r, s]) => ({ cls: s, pts: Array.from({ length: 21 }, (_, i) => [i / 2, 100 - r * i / 2]) }));
  return K.chart({
    w: 680, h: 280, L: 66, xs: [0, 10], ys: [60, 100], xt: [0, 2, 4, 6, 8, 10], yt: [60, 70, 80, 90, 100],
    xl: en ? "Vehicle age (years)" : "อายุรถ (ปี)", yl: en ? "State of health, SOH (%)" : "ความจุที่เหลือ SOH (%)",
    label: en ? "Average battery state of health by DC fast-charging habit" : "ความจุแบตที่เหลือเฉลี่ยตามพฤติกรรมการชาร์จ DC",
    series,
    legend: en
      ? [["f1", "DC < 12 %: 1.5 %/yr"], ["f3", "DC ≥ 12 %, ≤ 100 kW: 2.2 %/yr"], ["f2", "DC ≥ 12 %, high power: 3.0 %/yr"]]
      : [["f1", "ชาร์จ DC < 12 %: 1.5 %/ปี"], ["f3", "DC ≥ 12 % ไม่เกิน 100 kW: 2.2 %/ปี"], ["f2", "DC ≥ 12 % กำลังสูง: 3.0 %/ปี"]],
    hlines: [{ y: 70, cls: "hl red", left: true, label: en ? "typical warranty threshold 70 %" : "เกณฑ์รับประกันที่พบบ่อย 70 %" }],
    marks: [{ x: 8, y: 88, label: "88.0 %", cls: "dot" }, { x: 8, y: 76, label: "76.0 %", dx: -10, dy: 4, anchor: "end", cls: "dot red" }],
  });
};

const arrhenius = () => {
  const R = 8.314, f = (Ea, T) => Math.exp((Ea / R) * (1 / 298.15 - 1 / (T + 273.15)));
  const pts = (Ea) => Array.from({ length: 36 }, (_, i) => [15 + i, f(Ea, 15 + i)]);
  return K.chart({
    w: 680, h: 270, L: 66, xs: [15, 50], ys: [0, 4], xt: [15, 20, 25, 30, 35, 40, 45, 50], yt: [0, 1, 2, 3, 4], yf: (t) => t + "×",
    xl: "อุณหภูมิเซลล์ (°C)", yl: "อัตราการเสื่อมเทียบกับที่ 25 °C", label: "อัตราการเสื่อมตามสมการอาร์เรเนียส",
    series: [{ cls: "s1", pts: pts(30e3) }, { cls: "s2", pts: pts(50e3) }],
    legend: [["f1", "Ea = 30 kJ/mol"], ["f2", "Ea = 50 kJ/mol"]],
    hlines: [{ y: 1, cls: "hl dsh" }],
    marks: [{ x: 35, y: f(50e3, 35), label: "35 °C ≈ " + f(50e3, 35).toFixed(2) + "×", dx: -10, anchor: "end" }, { x: 35, y: f(30e3, 35), label: f(30e3, 35).toFixed(2) + "×", dy: 18 }],
  });
};

const vshape = () => {
  // qualitative: lithium plating branch (falls with temperature) + SEI/cathode branch (rises with temperature)
  const pl = (T) => 0.15 * Math.exp(-(T - 25) / 18), sei = (T) => 0.15 * Math.exp((T - 25) / 15);
  const all = Array.from({ length: 81 }, (_, i) => -20 + i);
  return K.chart({
    w: 680, h: 270, xs: [-20, 60], ys: [0, 2], xt: [-20, -10, 0, 10, 20, 25, 30, 40, 50, 60], yt: [],
    xl: "อุณหภูมิเซลล์ขณะใช้งาน (°C)", yl: "อัตราการเสื่อม (เชิงคุณภาพ)", label: "รูปตัว V ของอัตราการเสื่อมตามอุณหภูมิ",
    series: [{ cls: "s3 dsh", pts: all.map((T) => [T, Math.min(2, pl(T))]) }, { cls: "s2 dsh", pts: all.map((T) => [T, Math.min(2, sei(T))]) }, { cls: "s1", pts: all.map((T) => [T, Math.min(2, pl(T) + sei(T))]) }],
    legend: [["f3", "ลิเทียมเคลือบขั้วลบ (เย็น + ชาร์จเร็ว)"], ["f2", "SEI โต · ขั้วบวกเสื่อม (ร้อน)"], ["f1", "รวม"]],
    vlines: [{ x: 25, cls: "hl dsh", label: "≈ 25 °C" }],
  });
};

const FIGS = {
  "evb-geotab": () => geotab(false),
  "evb-geotab-en": () => geotab(true),
  "evb-arrhenius": arrhenius,
  "evb-vshape": vshape,
};
const files = ["src/pages/learn/ev-charging/battery-health.html", "src/pages/blog/ev-battery-myths.html", "src/pages/en/blog/ev-battery-myths.html"];
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let src = fs.readFileSync(file, "utf8"), n = 0;
  src = src.replace(/<!--FIG:(evb-[a-z0-9-]+)-->[\s\S]*?<!--\/FIG-->/g, (m, key) => {
    if (!FIGS[key]) throw new Error(`${file}: unknown figure ${key}`);
    n++;
    return `<!--FIG:${key}-->${FIGS[key]()}<!--/FIG-->`;
  });
  fs.writeFileSync(file, src);
  console.log(`${file}: ${n} figure(s)`);
}
