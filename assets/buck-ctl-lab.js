/* Closed-loop buck labs (need buck-ui.js → BuckUI and buck-ctl-core.js → BuckCtl). Text follows <html lang> (Thai / English).
   1) <div class="bk-ctlab" id="…" [data-tabs="vmc,pcmc,acmc,cmp"] [data-mode="vmc"] [data-view="loop|zo|step|pwm|out"] [data-preset="base"]>
      Specification → compensator (schematic, E24/E12 parts) → loop, impedance and line response → switching simulation → export
      (LTspice/ngspice netlist, Python script, CSV). The tab "cmp" designs all three control methods for the same power stage and compares them.
   2) <div class="bk-slope" id="…" [data-preset="d42|d55|ramp"]>   slope compensation of peak current mode, cycle by cycle
   Worksheet buttons: <button data-bk-preset="base" data-bk-target="ID" [data-bk-mode="pcmc"] [data-bk-view="pwm"] [data-bk-set="Vin=10;SeK=0"]>
   In Node the file exports schem() and setup (state → engine parameters) for scripts/buck_ctl_figs.mjs and scripts/test-buck-ctl.mjs. */
(function (root) {
  "use strict";

  // ================================================================================================ compensator schematic
  // o: {type, vin, vref, vout, R1, R2, C1, C2, R3, C3, Rb, names: {R1: "R1", …}, flip, inner}; the values are ready-made strings ("" hides them);
  // flip mirrors it (input on the right), inner returns the drawing without <svg> for use inside a larger figure
  function schem(o) {
    var W = 340, H = 222, fl = !!o.flip, N = Object.assign({ R1: "R1", R2: "R2", R3: "R3", C1: "C1", C2: "C2", C3: "C3", Rb: "Rb" }, o.names || {});
    function X(x) { return fl ? W - x : x; }
    function pth(pts) { return '<path d="M' + pts.map(function (p) { return X(p[0]) + " " + p[1]; }).join("L") + '"/>'; }
    function rh(x, y) { return pth([[x, y], [x + 4, y - 7], [x + 12, y + 7], [x + 20, y - 7], [x + 28, y + 7], [x + 36, y - 7], [x + 40, y]]); }
    function rv(x, y) { return pth([[x, y], [x - 7, y + 4], [x + 7, y + 12], [x - 7, y + 20], [x + 7, y + 28], [x - 7, y + 36], [x, y + 40]]); }
    function ch(x, y) { return pth([[x, y - 9], [x, y + 9]]) + pth([[x + 7, y - 9], [x + 7, y + 9]]); }
    function dot(x, y) { return '<circle cx="' + X(x) + '" cy="' + y + '" r="3" style="fill:currentColor;stroke:none"/>'; }
    function tx(x, y, s, a, c) { var an = a || "middle"; if (fl) an = an === "start" ? "end" : an === "end" ? "start" : an; return '<text class="' + (c || "") + '" x="' + X(x) + '" y="' + y + '" text-anchor="' + an + '">' + sub(s) + "</text>"; }
    function val(k) { return N[k] + (o[k] ? " " + o[k] : ""); }
    var s = "", t3 = o.type === 3;
    // input branch
    s += pth([[8, 130], [54, 130]]) + rh(54, 130) + pth([[94, 130], [200, 130]]) + (o.Rb !== null ? dot(118, 130) : "") + dot(172, 130);
    s += tx(4, 118, o.vin == null ? "v_o" : o.vin, "start", "lbl2");
    s += tx(70, 153, val("R1"));
    if (t3) s += dot(38, 130) + pth([[38, 130], [38, 84], [54, 84]]) + rh(54, 84) + pth([[94, 84], [112, 84]]) + ch(112, 84) + pth([[119, 84], [142, 84], [142, 130]]) + dot(142, 130) + tx(74, 71, val("R3")) + tx(100, 110, val("C3"));
    if (o.Rb !== null) s += pth([[118, 130], [118, 144]]) + rv(118, 144) + pth([[118, 184], [118, 196]]) + pth([[108, 196], [128, 196]]) + pth([[112, 200], [124, 200]]) + pth([[116, 204], [120, 204]]) + tx(106, 172, val("Rb"), "end");
    // op amp
    s += '<path d="M' + X(200) + " 112L" + X(200) + " 180L" + X(262) + ' 146Z" style="fill:var(--card,none)"/>' + tx(209, 135, "−") + tx(209, 167, "+");
    s += pth([[186, 162], [200, 162]]) + tx(182, 166, o.vref == null ? "V_ref" : o.vref, "end", "lbl2");
    s += pth([[262, 146], [304, 146]]) + dot(286, 146) + tx(308, 150, o.vout == null ? "v_c" : o.vout, "start", "lbl");
    // feedback: R2–C1 and C2
    s += pth([[172, 130], [172, 40], [226, 40]]) + ch(226, 40) + pth([[233, 40], [286, 40], [286, 146]]);
    s += dot(172, 84) + pth([[172, 84], [182, 84]]) + rh(182, 84) + pth([[222, 84], [244, 84]]) + ch(244, 84) + pth([[251, 84], [286, 84]]) + dot(286, 84);
    s += tx(207, 71, val("R2")) + tx(250, 109, val("C1")) + tx(230, 25, val("C2"));
    if (o.inner) return s;
    return '<svg class="bk-sch bk-schem" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + (o.label || "Type " + (t3 ? "III" : "II") + " op-amp compensator") + '">' + s + "</svg>";
  }
  function sub(s) { // "v_o" → subscript
    return String(s).replace(/_\{([^}]*)\}|_(ref|[A-Za-z0-9])/g, function (m, a, b) { return '<tspan dy="4" style="font-size:.78em">' + (a || b) + '</tspan><tspan dy="-4">\u200b</tspan>'; });
  }

  // ================================================================================================ lab state → engine (no DOM)
  var B = root ? root.BuckCtl : typeof require === "function" ? require("./buck-ctl-core.cjs") : null;
  if (!B) return;
  var BASE = { Vin: 12, VinHi: 15, Vo: 5, Imax: 2, Imin: 0.5, fs: 50e3, L: 100e-6, rL: 0.04, C: 470e-6, rC: 0.04, Vm: 2.5, Ri: 0.4, SeK: 50, gbw: 0, e24: true, method: "rule", pm: 60, test: "load", loop: "T", load: "max" };
  var CASES = { // ready-made examples: what differs from BASE
    base: {},
    cer: { Vin: 12, VinHi: 14, Vo: 3.3, Imax: 5, Imin: 2, fs: 300e3, L: 5.6e-6, rL: 0.008, C: 200e-6, rC: 0.002, Ri: 0.12, Vm: 2 },
    v24: { Vin: 24, VinHi: 30, Vo: 12, Imax: 3, Imin: 1, fs: 100e3, L: 100e-6, rL: 0.06, C: 330e-6, rC: 0.05, Ri: 0.25 },
    d55: { Vin: 9, VinHi: 12 }
  };
  function vref(st) { return st.Vo > 2.6 ? 2.5 : st.Vo > 0.85 ? 0.8 : 0.5; }
  function params(st, over) { // engine parameters at full load
    return Object.assign({ Vin: st.Vin, Vo: st.Vo, R: st.Vo / st.Imax, L: st.L, rL: st.rL, C: st.C, rC: st.rC, fs: st.fs, Vm: st.Vm, Vref: vref(st), R1: 10e3, Ri: st.Ri, Se: st.SeK / 100 * st.Ri * st.Vo / st.L, gbw: st.gbw, vcMax: Math.max(5, 2 * st.Ri * st.Imax) }, over || {});
  }
  // corner frequencies that the user has not touched (auto[k] !== false) follow the design rules of the lessons
  function follow(st, auto) {
    var q = B.norm(params(st)), s = function (k, v) { if (!auto || auto[k] !== false) st[k] = v; }, r;
    s("vmc_fc", q.fs / 10); r = B.rules(q, "vmc", { fc: st.vmc_fc }); s("vmc_fz1", r.fz1); s("vmc_fz2", r.fz2); s("vmc_fp1", r.fp1); s("vmc_fp2", r.fp2);
    s("pcmc_fc", q.fs / 10); r = B.rules(q, "pcmc", { fc: st.pcmc_fc }); s("pcmc_fz1", r.fz1); s("pcmc_fp1", r.fp1);
    s("acmc_fci", 0.16 * q.fs); r = B.rulesCi(q, { fci: st.acmc_fci }); s("acmc_fciz", r.fz1); s("acmc_fcip", r.fp1);
    s("acmc_fc", q.fs / 20); r = B.rules(q, "acmc", { fc: st.acmc_fc }); s("acmc_fz1", r.fz1); s("acmc_fp1", r.fp1);
    return st;
  }
  function options(st, m, round) {
    var o = { fc: st[m + "_fc"], fz1: st[m + "_fz1"], fp1: st[m + "_fp1"], round: round };
    if (m === "vmc") { o.fz2 = st.vmc_fz2; o.fp2 = st.vmc_fp2; }
    if (m === "acmc") { o.fci = st.acmc_fci; o.fciz = st.acmc_fciz; o.fcip = st.acmc_fcip; }
    if (st.method === "k") { o.pm = st.pm; delete o.fz1; delete o.fz2; delete o.fp1; delete o.fp2; }
    return o;
  }
  function solve(st, m) { var p = params(st); return { p: p, q: B.norm(p), exact: B.design(p, m, options(st, m, false)), comp: B.design(p, m, options(st, m, st.e24)) }; }
  if (typeof module !== "undefined" && module.exports) module.exports = { schem: schem, sub: sub, setup: { BASE: BASE, CASES: CASES, params: params, follow: follow, options: options, solve: solve } };
  if (typeof document === "undefined") return;

  // ================================================================================================ shared
  var U = root.BuckUI;
  if (!U) return;
  var EN = /^en/i.test(document.documentElement.lang || ""), L = function (th, en) { return EN ? en : th; }, PC = EN ? "%" : "\u00a0%";
  var num = U.num, eng = U.eng, esc = U.esc;
  var MODE = {
    vmc: { s: "VMC", n: L("แรงดัน", "Voltage mode"), c: "s1" },
    pcmc: { s: "PCMC", n: L("กระแสพีก", "Peak current"), c: "s2" },
    acmc: { s: "ACMC", n: L("กระแสเฉลี่ย", "Average current"), c: "s5" }
  };
  var ORDER = ["vmc", "pcmc", "acmc"];
  function btn(act, label, extra) { return '<button type="button" class="btn btn-ghost btn-sm" data-act="' + act + '"' + (extra || "") + ">" + label + "</button>"; }
  function dB(z) { return 20 * Math.log10(Math.max(B.cx.abs(z), 1e-12)); }
  function hz(f) { return eng(f, "Hz", 3); }
  function save(name, text) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function plot(box, sel, o) { o.xtick = o.xtick || tick; o.ytick = tick; delete o.ylabel; return U.draw(box.querySelector(sel), o); } // units stand in the titles and in the read-out
  function tick(v) { return num(v, 4); }
  function nb(h) { return String(h).replace(/(\d|∞) (?=[a-zA-ZµΩ°%])/g, "$1\u00a0"); } // keep a number and its unit on one line
  function table(head, rows, cls) { return '<table class="bk-t ' + (cls || "") + '"><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + nb(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }

  // ================================================================================================ 1. design + simulation lab
  var F = {
    Vin: { k: "Vin", label: L("แรงดันอินพุต Vin", "Input voltage Vin"), unit: "V", min: 3, max: 60, step: 0.5 },
    VinHi: { k: "VinHi", label: L("Vin ที่ใช้ทดสอบไลน์", "Vin after the line step"), unit: "V", min: 3, max: 75, step: 0.5 },
    Vo: { k: "Vo", label: L("แรงดันขาออก Vo", "Output voltage Vo"), unit: "V", min: 1, max: 40, step: 0.1 },
    Imax: { k: "Imax", label: L("กระแสโหลดเต็มพิกัด", "Full-load current"), unit: "A", min: 0.2, max: 20, log: true },
    Imin: { k: "Imin", label: L("กระแสโหลดเบา", "Light-load current"), unit: "A", min: 0.02, max: 20, log: true },
    fs: { k: "fs", label: L("ความถี่สวิตช์ fs", "Switching frequency fs"), unit: "kHz", scale: 1e3, min: 20, max: 1000, log: true },
    L: { k: "L", label: L("ตัวเหนี่ยวนำ L", "Inductor L"), unit: "µH", scale: 1e-6, min: 1, max: 1000, log: true },
    rL: { k: "rL", label: L("DCR ของ L", "DCR of L"), unit: "mΩ", scale: 1e-3, min: 0, max: 200, step: 1 },
    C: { k: "C", label: L("ตัวเก็บประจุ C", "Capacitor C"), unit: "µF", scale: 1e-6, min: 10, max: 3000, log: true },
    rC: { k: "rC", label: L("ESR ของ C", "ESR of C"), unit: "mΩ", scale: 1e-3, min: 0, max: 200, step: 1 },
    Vm: { k: "Vm", label: L("ความสูงแรมป์ VM", "Ramp height VM"), unit: "V", min: 0.5, max: 5, step: 0.1 },
    Ri: { k: "Ri", label: L("อัตราขยายวัดกระแส Ri", "Current-sense gain Ri"), unit: "V/A", min: 0.01, max: 2, log: true },
    SeK: { k: "SeK", label: L("ลาดชดเชย Se (% ของ Sf)", "Slope compensation Se (% of Sf)"), unit: "%", min: 0, max: 200, step: 5 },
    pm: { k: "pm", label: L("เฟสมาร์จินที่ต้องการ", "Phase margin wanted"), unit: "°", min: 30, max: 80, step: 1 },
    vmc_fc: { k: "vmc_fc", label: L("ความถี่ครอสโอเวอร์ fc", "Crossover fc"), unit: "kHz", scale: 1e3, min: 0.2, max: 200, log: true },
    vmc_fz1: { k: "vmc_fz1", label: L("ศูนย์ที่ 1", "First zero"), unit: "kHz", scale: 1e3, min: 0.02, max: 200, log: true },
    vmc_fz2: { k: "vmc_fz2", label: L("ศูนย์ที่ 2", "Second zero"), unit: "kHz", scale: 1e3, min: 0.02, max: 200, log: true },
    vmc_fp1: { k: "vmc_fp1", label: L("ขั้วที่ 1", "First pole"), unit: "kHz", scale: 1e3, min: 0.2, max: 1000, log: true },
    vmc_fp2: { k: "vmc_fp2", label: L("ขั้วที่ 2", "Second pole"), unit: "kHz", scale: 1e3, min: 0.2, max: 1000, log: true },
    pcmc_fc: { k: "pcmc_fc", label: L("ความถี่ครอสโอเวอร์ fc", "Crossover fc"), unit: "kHz", scale: 1e3, min: 0.2, max: 200, log: true },
    pcmc_fz1: { k: "pcmc_fz1", label: L("ศูนย์", "Zero"), unit: "kHz", scale: 1e3, min: 0.02, max: 200, log: true },
    pcmc_fp1: { k: "pcmc_fp1", label: L("ขั้ว", "Pole"), unit: "kHz", scale: 1e3, min: 0.2, max: 1000, log: true },
    acmc_fci: { k: "acmc_fci", label: L("ครอสโอเวอร์ของวงกระแส fci", "Current-loop crossover fci"), unit: "kHz", scale: 1e3, min: 0.5, max: 400, log: true },
    acmc_fciz: { k: "acmc_fciz", label: L("ศูนย์ของวงกระแส", "Current-loop zero"), unit: "kHz", scale: 1e3, min: 0.05, max: 200, log: true },
    acmc_fcip: { k: "acmc_fcip", label: L("ขั้วของวงกระแส", "Current-loop pole"), unit: "kHz", scale: 1e3, min: 1, max: 2000, log: true },
    acmc_fc: { k: "acmc_fc", label: L("ครอสโอเวอร์ของวงแรงดัน fcv", "Voltage-loop crossover fcv"), unit: "kHz", scale: 1e3, min: 0.1, max: 200, log: true },
    acmc_fz1: { k: "acmc_fz1", label: L("ศูนย์ของวงแรงดัน", "Voltage-loop zero"), unit: "kHz", scale: 1e3, min: 0.02, max: 200, log: true },
    acmc_fp1: { k: "acmc_fp1", label: L("ขั้วของวงแรงดัน", "Voltage-loop pole"), unit: "kHz", scale: 1e3, min: 0.2, max: 1000, log: true }
  };
  Object.keys(F).forEach(function (k) { var f = F[k]; f.lim = f.log ? [f.min / 5, f.max * 2] : [f.min, f.max]; }); // what may be typed
  var NAMES = { base: L("12 → 5 V · 2 A (ตัวอย่างในบทเรียน)", "12 → 5 V, 2 A (lesson example)"), cer: L("12 → 3.3 V · 5 A · C เซรามิก", "12 → 3.3 V, 5 A, ceramic C"), v24: L("24 → 12 V · 3 A", "24 → 12 V, 3 A"), d55: L("9 → 5 V · 2 A (D > 0.5)", "9 → 5 V, 2 A (D > 0.5)") };
  var VIEWS = [["loop", L("ลูปเกน", "Loop gain")], ["zo", L("Zo และไลน์", "Zo and line")], ["step", L("ทดสอบสเต็ป", "Step tests")], ["pwm", L("คลื่นในคาบ", "PWM waves")], ["out", L("ส่งออก", "Export")]];

  function initLab(el) {
    var tabs = (el.dataset.tabs || "vmc,pcmc,acmc").split(","), mode = el.dataset.mode || tabs[0], view = el.dataset.view || "loop", key = el.dataset.preset || "base", st = { spec: !root.matchMedia || root.matchMedia("(min-width:901px)").matches }, auto = {}, uid = "bkc" + (initLab.n = (initLab.n || 0) + 1), meas = null, job = 0;
    function load(name) {
      if (!CASES[name]) return;
      var keep = { spec: st.spec, moreC: st.moreC };
      Object.keys(st).forEach(function (k) { delete st[k]; }); auto = {}; key = name;
      follow(Object.assign(st, BASE, CASES[name], keep), auto);
    }
    function par(m, over) { return params(st, over); }
    function design(m) { return solve(st, m); }

    // ---------------------------------------------------------------------------------------------- skeleton
    function fl(ks) { return ks.map(function (k) { return U.field(F[k], st); }).join(""); }
    function radio(k, opt) { return '<div class="bk-sw">' + opt.map(function (o) { return '<label><input type="radio" name="' + uid + k + '" data-r="' + k + '" value="' + o[0] + '"' + (String(st[k]) === String(o[0]) ? " checked" : "") + "> " + o[1] + "</label>"; }).join("") + "</div>"; }
    function render() {
      var cmp = mode === "cmp", h = "";
      if (tabs.length > 1) h += '<div class="bk-tabs" role="tablist" aria-label="' + L("วิธีควบคุม", "Control method") + '">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (t === mode) + '" class="bk-tab ' + (t === "cmp" ? "s4" : MODE[t].c) + (t === mode ? " on" : "") + '" data-tab="' + t + '"><b>' + (t === "cmp" ? L("เปรียบเทียบ", "Compare") : MODE[t].s) + "</b><span>" + (t === "cmp" ? L("ทั้งสามวิธี", "all three") : MODE[t].n) + "</span></button>"; }).join("") + "</div>";
      h += '<div class="bk-presets" role="group" aria-label="' + L("ตัวอย่างพร้อมใช้", "Ready-made examples") + '">' + Object.keys(CASES).map(function (n) { return '<button type="button" class="btn btn-ghost btn-sm' + (n === key ? " on" : "") + '" data-pre="' + n + '">' + NAMES[n] + "</button>"; }).join("") + "</div>";
      h += '<div class="bk-grid"><div class="bk-ctl"><details class="bk-spec"' + (st.spec ? " open" : "") + ' data-more="spec"><summary>' + L("① วงจรกำลังและสเปก", "① Power stage and specification") + '<span class="bk-sum"></span></summary>' + fl(["Vin", "VinHi", "Vo", "Imax", "Imin", "fs", "L", "rL", "C", "rC"]) + "</details>";
      h += "<h4>" + L("② มอดูเลเตอร์และตัวชดเชย", "② Modulator and compensator") + "</h4>";
      if (cmp) h += fl(["Vm", "Ri", "SeK"]) + ORDER.map(function (m) { return U.field(Object.assign({}, F[m + "_fc"], { label: MODE[m].s + ": " + (m === "acmc" ? "fcv" : "fc") }), st); }).join("");
      else {
        h += fl(mode === "vmc" ? ["Vm"] : mode === "pcmc" ? ["Ri", "SeK"] : ["Vm", "Ri"]);
        h += radio("method", [["rule", L("วางขั้วและศูนย์ตามกฎในบทเรียน", "Place poles and zeros by the lesson rules")], ["k", L("k-factor: กำหนดเฟสมาร์จิน", "K factor: ask for a phase margin")]]);
        h += (st.method === "k" ? fl(["pm"]) : "") + fl(mode === "acmc" ? ["acmc_fci", "acmc_fc"] : [mode + "_fc"]);
        var man = mode === "vmc" ? ["vmc_fz1", "vmc_fz2", "vmc_fp1", "vmc_fp2"] : mode === "pcmc" ? ["pcmc_fz1", "pcmc_fp1"] : ["acmc_fciz", "acmc_fcip", "acmc_fz1", "acmc_fp1"];
        if (st.method === "k") man = mode === "acmc" ? ["acmc_fciz", "acmc_fcip"] : [];
        if (man.length) h += '<details class="bk-more"' + (st.moreC ? " open" : "") + ' data-more="moreC"><summary>' + L("ปรับขั้วและศูนย์เอง", "Move poles and zeros by hand") + "</summary>" + fl(man) + '<div class="bk-quick">' + btn("auto", L("คืนค่าตามกฎ", "Back to the rules")) + "</div></details>";
        h += '<label class="bk-chk"><input type="checkbox" data-c="e24"' + (st.e24 ? " checked" : "") + "> " + L("ใช้ค่ามาตรฐาน E24 / E12", "Use standard E24 / E12 values") + "</label>";
        h += '<div class="bk-sel"><label for="' + uid + 'g">' + L("GBW ของออปแอมป์ (มีผลในกราฟโบเด)", "Op-amp GBW (acts on the Bode plots)") + '</label><select id="' + uid + 'g" data-s="gbw">' + [[0, L("อุดมคติ", "ideal")], [10e6, "10 MHz"], [3e6, "3 MHz"], [1e6, "1 MHz"], [5e5, "500 kHz"]].map(function (g) { return '<option value="' + g[0] + '"' + (+st.gbw === g[0] ? " selected" : "") + ">" + g[1] + "</option>"; }).join("") + "</select></div>";
      }
      h += "</div>";
      h += '<div class="bk-out"><div class="bk-status" aria-live="polite"></div>' + (cmp ? "" : '<div class="bk-parts"></div>');
      if (!cmp) h += '<div class="bk-seg" role="tablist" aria-label="' + L("ผลที่แสดง", "Results") + '">' + VIEWS.map(function (v) { return '<button type="button" role="tab" aria-selected="' + (v[0] === view) + '" class="' + (v[0] === view ? "on" : "") + '" data-view="' + v[0] + '">' + v[1] + "</button>"; }).join("") + "</div>";
      h += '<div class="bk-view"></div></div></div>';
      el.innerHTML = h; el.classList.add("bk-lab", "bk-ready");
      compute();
    }

    // ---------------------------------------------------------------------------------------------- checks
    function ck(ok, t) { return "<li>" + (ok === true ? '<span class="bk-pass">✓</span> ' : ok === null ? '<span class="bk-warnc">⚠</span> ' : '<span class="bk-fail">✗</span> ') + t + "</li>"; }
    function corners(m, d) {
      var a = [], VV = [st.Vin, st.VinHi], II = [st.Imax, st.Imin];
      VV.forEach(function (V) { II.forEach(function (I) { var q = B.norm(par(m, { Vin: V, R: st.Vo / I })), g = B.margins(q, m, d.comp); a.push({ V: V, I: I, q: q, g: g }); }); });
      return a;
    }
    function status(d) {
      var m = mode, q = d.q, C = corners(m, d), pm = Math.min.apply(null, C.map(function (c) { return c.g.pm; })), gm = Math.min.apply(null, C.map(function (c) { return c.g.gm; })), f1 = Math.min.apply(null, C.map(function (c) { return c.g.fc; })), f2 = Math.max.apply(null, C.map(function (c) { return c.g.fc; })), g0 = C[0].g, li = "", dcm = !C[1].q.ccm, h;
      h = '<b class="bk-mname ' + MODE[m].c + '">' + MODE[m].s + "</b> fc = <b>" + hz(g0.fc) + "</b> · PM = <b>" + num(g0.pm, 3) + "°</b> · GM = <b>" + (isFinite(g0.gm) ? num(g0.gm, 3) + " dB" : "∞") + "</b> " + L("ที่ ", "at ") + num(st.Vin) + " V, " + num(st.Imax) + " A";
      if (!(q.D < 0.9)) li += ck(false, L("ดิวตี้ที่ต้องใช้ ", "The duty cycle needed, ") + num(q.D, 3) + L(" เกินขีดจำกัด 0.9 ของมอดูเลเตอร์", ", is beyond the modulator's limit of 0.9"));
      li += ck(pm >= 45 ? true : pm >= 30 ? null : false, L("เฟสมาร์จินต่ำสุดเมื่อเปลี่ยน Vin และโหลดทั้งสี่มุม ", "Lowest phase margin over the four corners of Vin and load: ") + num(pm, 3) + "° " + L("(ควร ≥ 45°)", "(aim for 45° or more)"));
      li += ck(!isFinite(gm) || gm >= 6 ? true : false, L("เกนมาร์จินต่ำสุด ", "Lowest gain margin: ") + (isFinite(gm) ? num(gm, 3) + " dB" : "∞") + " " + L("(ควร ≥ 6 dB)", "(aim for 6 dB or more)"));
      li += ck(f2 <= q.fs / 5 ? true : null, L("fc อยู่ในช่วง ", "Crossover range: ") + hz(f1) + "–" + hz(f2) + " " + L("(ควร ≤ fs/5 = ", "(keep it below fs/5 = ") + hz(q.fs / 5) + ")");
      if (m === "pcmc") {
        var rr = C.filter(function (c) { return c.I === st.Imax; }).map(function (c) { return (c.q.Sf - c.q.Se) / (c.q.Sn + c.q.Se); }), r = Math.max(Math.abs(rr[0]), Math.abs(rr[1]));
        li += ck(r < 0.85 ? true : r < 1 ? null : false, L("ความคลาดเคลื่อนของกระแสคูณด้วย ", "A current error is multiplied by ") + num(-rr[0], 2) + L(" ทุกคาบ ", " every cycle ") + (r < 1 ? L("จึงหายไปเอง", "and dies out") : L("จึงโตขึ้น เกิดซับฮาร์มอนิก", "and grows: subharmonic oscillation")));
      }
      if (m === "acmc") {
        var gi = B.margins(q, "acmc", d.comp, "Ti"), mid = B.ciGainMid(d.comp.ci), mx = B.ciGainMax(q);
        li += ck(mid <= mx, L("อัตราขยายย่านกลางของตัวขยายกระแส ", "Mid-band gain of the current amplifier: ") + num(mid, 3) + L(" ขีดจำกัดความชัน ", ", slope limit ") + num(mx, 3));
        li += ck(gi.fc / g0.fc >= 2.5 ? true : null, L("วงกระแส fci = ", "Current loop: fci = ") + hz(gi.fc) + ", PM = " + num(gi.pm, 3) + "° · fci/fcv = " + num(gi.fc / g0.fc, 2));
      }
      if (dcm) li += ck(null, L("โหลดเบา ", "At light load, ") + num(st.Imin) + L(" A ทำให้กระแส L ขาดช่วง (DCM) สูตร CCM ใช้ที่จุดนั้นไม่ได้ ให้ดูจากการจำลองสวิตชิ่ง", " A, the inductor current is discontinuous (DCM): the CCM formulas do not hold there, so rely on the switching simulation"));
      el.querySelector(".bk-status").innerHTML = nb(h + '<ul class="bk-cks">' + li + "</ul>");
    }

    // ---------------------------------------------------------------------------------------------- parts
    function parts(d) {
      var c = d.comp, x = d.exact, Rb = 10e3 * vref(st) / (st.Vo - vref(st)), rows = [], box = el.querySelector(".bk-parts");
      function V(n, k) { return n[k] == null ? "" : k.charAt(0) === "C" ? eng(n[k], "F", 3) : eng(n[k], "Ω", 3); }
      function draw(n, o) { return schem(Object.assign({ type: n.type, R1: V(n, "R1"), R2: V(n, "R2"), C1: V(n, "C1"), C2: V(n, "C2"), R3: V(n, "R3"), C3: V(n, "C3") }, o)); }
      function list(n, e, pre) { ["R1", "R2", "C1", "C2", "R3", "C3"].forEach(function (k) { if (n[k] != null) rows.push([pre ? k.charAt(0) + "c" + k.charAt(1) : k, V(e, k), V(n, k)]); }); }
      var figs = "";
      if (mode === "acmc") {
        figs += "<div><p>" + L("ตัวขยายกระแส (วงใน)", "Current amplifier (inner loop)") + "</p>" + draw(c.ci, { vin: "R_i·i_L", vref: "v_c", vout: "v_{ci}", Rb: null, names: { R1: "Rc1", R2: "Rc2", C1: "Cc1", C2: "Cc2" }, label: L("ตัวขยายกระแสแบบ Type II", "Type II current amplifier") }) + "</div>";
        list(c.ci, x.ci, true);
      }
      figs += "<div><p>" + (mode === "acmc" ? L("ตัวขยายแรงดัน (วงนอก)", "Voltage amplifier (outer loop)") : L("ตัวชดเชย Type ", "Type ") + (c.ea.type === 3 ? "III" : "II") + L("", " compensator")) + "</p>" + draw(c.ea, { vin: "v_o", vref: "V_ref", vout: "v_c", Rb: eng(Rb, "Ω", 3), label: L("ตัวชดเชย Type ", "Type ") + (c.ea.type === 3 ? "III" : "II") }) + "</div>";
      list(c.ea, x.ea, false); rows.push(["Rb (Vref " + num(vref(st)) + " V)", eng(Rb, "Ω", 3), "–"]);
      box.innerHTML = '<div class="bk-two bk-schems">' + figs + "</div>" + '<details class="bk-more bk-ptab"><summary>' + L("ค่าที่คำนวณได้และค่ามาตรฐานที่ใช้", "Calculated values and standard parts used") + '</summary><div class="bk-tbl">' + table([L("อุปกรณ์", "Part"), L("คำนวณ", "Calculated"), L("ใช้จริง", "Used")], rows) + "</div></details>";
    }

    // ---------------------------------------------------------------------------------------------- views
    function viewLoop(d, box) {
      var q = d.q, m = mode, inner = m === "acmc" && st.loop === "Ti", k = inner ? "Ti" : "T", g = B.margins(q, m, d.comp, k), f0 = q.fs / 5000, f1 = q.fs / 2, keys = inner ? ["Ti"] : ["T", "Gvc", "Gc"], w = B.sweep(q, m, d.comp, keys, f0, f1, 260), M = meas && meas.k === m + k ? meas.pts : [];
      box.innerHTML = (m === "acmc" ? '<div class="bk-run">' + radio("loop", [["T", L("วงนอก: แรงดัน", "Outer loop: voltage")], ["Ti", L("วงใน: กระแส", "Inner loop: current")]]) + "</div>" : "") +
        '<div class="bk-figs"><div class="bk-fig f-m"></div><div class="bk-fig f-p"></div></div><div class="bk-run">' + btn("meas", L("▶ วัดลูปจากวงจรสวิตชิ่ง", "▶ Measure the loop on the switching circuit")) + '<span class="bk-busy"></span></div><div class="bk-tbl t-m"></div><p class="bk-note">' +
        L("เส้นคือสูตรปิด · จุดคือค่าที่วัดโดยฉีดไซน์เล็กเข้าวงจรสวิตชิ่งแล้วหาสหสัมพันธ์ การวัดไม่ใช้สูตรใดในหน้านี้", "Lines are the closed formulas. Dots are measured by injecting a small sine into the switching circuit and correlating; the measurement uses none of the formulas.") + "</p>";
      var S = [{ x: w.f, y: w[k].mag, cls: MODE[m].c, w: 2.8, name: inner ? "Ti" : "T" }];
      if (!inner) S.push({ x: w.f, y: w.Gvc.mag, cls: "s4", name: L("vo/vc", "vo/vc") }, { x: w.f, y: w.Gc.mag, cls: "s4", dash: true, name: "Gc" });
      var lab = "fc " + hz(g.fc);
      plot(box, ".f-m", { title: L("ขนาด (dB)", "Magnitude (dB)"), xlog: true, xmin: f0, xmax: f1, ylabel: "dB", series: S, hlines: [{ y: 0, cls: "ref" }], vlines: isFinite(g.fc) ? [{ x: g.fc, cls: MODE[m].c, label: lab }] : [], points: M.map(function (p) { return { x: p.f, y: p.mag, cls: "s3", name: L("วัดได้", "measured") }; }), xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 3) + " dB"; } });
      plot(box, ".f-p", { title: L("เฟสของ ", "Phase of ") + (inner ? "Ti" : "T") + " (°)", xlog: true, xmin: f0, xmax: f1, ylabel: "°", xlabel: L("ความถี่ (Hz)", "Frequency (Hz)"), ymin: Math.min(-225, Math.min.apply(null, w[k].ph) - 10), ymax: 0, series: [{ x: w.f, y: w[k].ph, cls: MODE[m].c, w: 2.8, name: L("เฟส", "phase") }], hlines: [{ y: -180, cls: "ref", label: "−180°" }], vlines: isFinite(g.fc) ? [{ x: g.fc, cls: MODE[m].c, label: "PM " + num(g.pm, 3) + "°" }] : [], points: M.map(function (p) { return { x: p.f, y: p.ph, cls: "s3" }; }), xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 4) + "°"; } });
      if (M.length) box.querySelector(".t-m").innerHTML = table(["f", L("วัดได้", "Measured"), L("สูตร", "Formula"), L("ต่าง", "Difference")], M.map(function (p) { return [hz(p.f), num(p.mag, 3) + " dB, " + num(p.ph, 4) + "°", num(p.fm, 3) + " dB, " + num(p.fp, 4) + "°", num(p.mag - p.fm, 2) + " dB, " + num(p.ph - p.fp, 2) + "°"]; }));
    }
    function measureLoop(d) {
      var m = mode, k = m === "acmc" && st.loop === "Ti" ? "Ti" : "T", id = ++job, fs = d.q.fs, div = [200, 100, 50, 30, 20, 14, 10, 7, 5, 4, 3], i = 0, pts = [], busy = el.querySelector(".bk-view .bk-busy"), p = par(m, { gbw: 0 }), q0 = B.norm(p);
      (function next() {
        if (id !== job) return;
        if (i >= div.length) { meas = { k: m + k, pts: pts }; if (busy) busy.textContent = ""; show(d); return; }
        if (busy) busy.textContent = L("กำลังวัดจุดที่ ", "Measuring point ") + (i + 1) + "/" + div.length + " …";
        setTimeout(function () {
          if (id !== job) return;
          var r = B.measure(p, m, d.comp, fs / div[i], k, { nsub: 60 }), a = B.at(q0, m, d.comp, r.f)[k], fm = dB(a), fp = B.cx.arg(a), ph = r.ph;
          fp = B.near(fp, -180); ph = B.near(ph, fp);
          pts.push({ f: r.f, mag: r.mag, ph: ph, fm: fm, fp: fp }); i++; next();
        }, 15);
      })();
    }
    function viewZo(d, box) {
      var q = d.q, m = mode, f0 = q.fs / 5000, f1 = q.fs / 2, w = B.sweep(q, m, d.comp, ["Zo", "ZoOl", "ZoCl", "Gvg", "GvgOl", "GvgCl"], f0, f1, 260), mO = function (a) { return a.map(function (x) { return Math.pow(10, x / 20) * 1e3; }); }, in1 = m === "vmc" ? null : L("ปิดเฉพาะวงกระแส", "current loop only");
      box.innerHTML = '<div class="bk-figs"><div class="bk-fig f-z"></div><div class="bk-fig f-g"></div></div><div class="bk-tbl t-z"></div><p class="bk-note">' + L("Zo ต่ำ = โหลดกระชากแล้วแรงดันตกน้อย · vo/vin ต่ำ = อินพุตแกว่งแล้วแรงดันขาออกนิ่ง", "Low Zo means a small dip when the load jumps. Low vo/vin means the output stays quiet when the input moves.") + "</p>";
      var S = [{ x: w.f, y: mO(w.Zo.mag), cls: "s4", name: L("ไม่ป้อนกลับ", "no feedback") }]; if (in1) S.push({ x: w.f, y: mO(w.ZoOl.mag), cls: "s4", dash: true, name: in1 }); S.push({ x: w.f, y: mO(w.ZoCl.mag), cls: MODE[m].c, w: 2.8, name: L("ปิดลูปครบ", "all loops closed") });
      plot(box, ".f-z", { title: L("อิมพีแดนซ์ขาออก |Zo| (mΩ)", "Output impedance |Zo| (mΩ)"), xlog: true, ylog: true, xmin: f0, xmax: f1, ylabel: "mΩ", series: S, xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 3) + " mΩ"; } });
      var G = [{ x: w.f, y: w.Gvg.mag, cls: "s4", name: L("ไม่ป้อนกลับ", "no feedback") }]; if (in1) G.push({ x: w.f, y: w.GvgOl.mag, cls: "s4", dash: true, name: in1 }); G.push({ x: w.f, y: w.GvgCl.mag, cls: MODE[m].c, w: 2.8, name: L("ปิดลูปครบ", "all loops closed") });
      var lo = Math.max(-140, Math.min.apply(null, w.GvgCl.mag) - 5);
      plot(box, ".f-g", { title: L("ผลจากอินพุต |vo/vin| (dB)", "Input to output |vo/vin| (dB)"), xlog: true, xmin: f0, xmax: f1, ymin: lo, ylabel: "dB", xlabel: L("ความถี่ (Hz)", "Frequency (Hz)"), series: G, xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 3) + " dB"; } });
      var i, zk = 0, zf = 0, zo = 0, zc = mO(w.ZoCl.mag), zz = mO(w.Zo.mag); for (i = 0; i < zc.length; i++) { if (zc[i] > zk) { zk = zc[i]; zf = w.f[i]; } if (zz[i] > zo) zo = zz[i]; }
      var at = function (f) { return B.at(q, m, d.comp, f); }, a100 = at(100);
      box.querySelector(".t-z").innerHTML = table([L("ปริมาณ", "Quantity"), L("ไม่ป้อนกลับ", "No feedback"), L("ปิดลูปครบ", "Loops closed")], [
        [L("|Zo| สูงสุด", "Highest |Zo|"), num(zo, 3) + " mΩ", num(zk, 3) + " mΩ " + L("ที่ ", "at ") + hz(zf)],
        ["|Zo| @ 100 Hz", num(B.cx.abs(a100.g.Zo) * 1e3, 3) + " mΩ", num(B.cx.abs(a100.ZoCl) * 1e3, 3) + " mΩ"],
        ["|vo/vin| @ 100 Hz", num(dB(a100.g.Gvg), 3) + " dB", num(dB(a100.GvgCl), 3) + " dB"],
        [L("Zo สูงสุด × สเต็ปกระแส", "Highest Zo × current step"), "–", num(zk * (st.Imax - st.Imin), 3) + " mV"]
      ]);
    }
    function win(fc) { var t = Math.min(12e-3, 6000 / st.fs, Math.max(40 / st.fs, 11 / fc || 0)), e = Math.pow(10, Math.floor(Math.log10(t))), r = t / e; return (r <= 1 ? 1 : r <= 1.5 ? 1.5 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 3 ? 3 : r <= 4 ? 4 : r <= 5 ? 5 : r <= 6 ? 6 : r <= 8 ? 8 : 10) * e; }
    function scen(m, comp, test, tw, avg) { // light → full → light, or Vin → VinHi → Vin; the disturbance comes at t = 0
      var pre = 0.12 * tw, p = test === "load" ? par(m, { R: st.Vo / st.Imin, gbw: 0 }) : par(m, { gbw: 0 }), Ts = 1 / st.fs, t0 = Math.ceil(pre / Ts) * Ts, ev = test === "load" ? [{ t: t0, R: st.Vo / st.Imax }, { t: t0 + tw, R: st.Vo / st.Imin }] : [{ t: t0, Vin: st.VinHi }, { t: t0 + tw, Vin: st.Vin }];
      var r = (avg ? B.averaged : B.simulate)({ p: p, mode: m, comp: comp, tEnd: t0 + 2 * tw, settle: avg ? 100 : 250, nsub: avg ? 12 : 60, events: ev }), i0 = r.t.findIndex(function (t) { return t > 0; });
      return { t: r.t.slice(i0).map(function (t) { return (t - t0) * 1e3; }), vo: r.vo.slice(i0), iL: r.iL.slice(i0), vc: r.vc.slice(i0), d: r.d.slice(i0), A: B.transient(r, t0, t0 + tw, 0.01 * st.Vo, st.Vo), Z: B.transient(r, t0 + tw, t0 + 2 * tw, 0.01 * st.Vo, st.Vo), rip: (function () { var a = r.vmax.length - 3; return r.vmax[a] - r.vmin[a]; })(), tw: tw, t0: t0 };
    }
    function testSel() { return '<div class="bk-run">' + radio("test", [["load", L("โหลดสเต็ป ", "Load step ") + num(st.Imin) + " → " + num(st.Imax) + " → " + num(st.Imin) + " A"], ["line", L("ไลน์สเต็ป ", "Line step ") + num(st.Vin) + " → " + num(st.VinHi) + " → " + num(st.Vin) + " V"]]) + "</div>"; }
    function ts(a) { return a.ts > 0 ? eng(a.ts, "s", 3) : L("ไม่ออกนอกแถบ", "stays inside"); }
    function viewStep(d, box) {
      var m = mode, g = B.margins(d.q, m, d.comp), tw = win(g.fc || st.fs / 20), a = scen(m, d.comp, st.test, tw, false), b = scen(m, d.comp, st.test, tw, true), xr = { xmin: a.t[0], xmax: a.t[a.t.length - 1], xname: "t", xfmt: function (x) { return num(x, 3) + " ms"; } }, mV = function (v) { return v.map(function (x) { return (x - st.Vo) * 1e3; }); };
      box.innerHTML = testSel() + '<div class="bk-figs"><div class="bk-fig f-1"></div><div class="bk-fig f-2"></div><div class="bk-fig f-3"></div></div><div class="bk-tbl t-s"></div><p class="bk-note">' + L("เส้นทึบ: วงจรสวิตชิ่ง ค่าเฉลี่ยรายคาบ · เส้นประ: แบบจำลองเฉลี่ย ถ้าสองเส้นทับกัน แบบจำลองที่ใช้ออกแบบเชื่อได้ในย่านนี้", "Solid: switching circuit, cycle averages. Dashed: averaged model. Where the two lie on each other, the model used for the design can be trusted.") + "</p>";
      var v1 = mV(a.vo), v2 = mV(b.vo), bd = 10 * st.Vo, hi = Math.max(1.25 * bd, Math.max.apply(null, v1.concat(v2)) * 1.12), lo = Math.min(-1.25 * bd, Math.min.apply(null, v1.concat(v2)) * 1.12);
      plot(box, ".f-1", Object.assign({ title: L("vo − Vo (mV)", "vo − Vo (mV)"), ylabel: "mV", ymin: lo, ymax: hi, series: [{ x: a.t, y: v1, cls: MODE[m].c, w: 2.6, name: L("สวิตชิ่ง", "switching") }, { x: b.t, y: v2, cls: "s4", dash: true, name: L("แบบจำลองเฉลี่ย", "averaged model") }], hlines: [{ y: bd, cls: "ref", label: "+1" + PC }, { y: -bd, cls: "ref", label: "−1" + PC }], yfmt: function (y) { return num(y, 3) + " mV"; } }, xr));
      plot(box, ".f-2", Object.assign({ title: L("กระแสตัวเหนี่ยวนำ เฉลี่ยรายคาบ (A)", "Inductor current, cycle average (A)"), ylabel: "A", series: [{ x: a.t, y: a.iL, cls: MODE[m].c, w: 2.2, name: "iL" }, { x: b.t, y: b.iL, cls: "s4", dash: true, name: L("แบบจำลองเฉลี่ย", "averaged model") }], yfmt: function (y) { return num(y, 3) + " A"; } }, xr));
      plot(box, ".f-3", Object.assign({ title: L("แรงดันควบคุม vc (V)", "Control voltage vc (V)"), ylabel: "V", xlabel: L("เวลา (ms) นับจากสเต็ปแรก", "Time (ms) from the first step"), series: [{ x: a.t, y: a.vc, cls: MODE[m].c, w: 2.2, name: "vc" }], yfmt: function (y) { return num(y, 4) + " V"; } }, xr));
      var up = st.test === "load" ? L("โหลดเพิ่ม", "Load up") : L("Vin เพิ่ม", "Vin up"), dn = st.test === "load" ? L("โหลดลด", "Load down") : L("Vin ลด", "Vin down");
      box.querySelector(".t-s").innerHTML = table([L("ปริมาณ", "Quantity"), up, dn], [
        [L("แรงดันเบี่ยงสูงสุด (เฉลี่ยรายคาบ)", "Largest deviation (cycle average)"), num(a.A.dv * 1e3, 3) + " mV", num(a.Z.dv * 1e3, 3) + " mV"],
        [L("แบบจำลองเฉลี่ย", "Averaged model"), num(b.A.dv * 1e3, 3) + " mV", num(b.Z.dv * 1e3, 3) + " mV"],
        [L("เวลากลับเข้าแถบ ±1", "Time to return within ±1") + PC, ts(a.A), ts(a.Z)],
        [L("แรงดันชั่วขณะ ต่ำสุด / สูงสุด", "Instantaneous low / high"), num(a.A.vmin, 4) + " / " + num(a.A.vmax, 4) + " V", num(a.Z.vmin, 4) + " / " + num(a.Z.vmax, 4) + " V"],
        [L("ริปเปิลขาออก p-p", "Output ripple p-p"), eng(a.rip, "V", 3), ""]
      ]);
      last = { name: m + "-" + st.test, head: ["t_ms", "vo_V", "iL_A", "vc_V", "vo_avg_model_V"], cols: [a.t, a.vo, a.iL, a.vc, b.vo] };
    }
    function viewPwm(d, box) {
      var m = mode, q = d.q, n = 6, Ts = q.Ts, p = par(m, { gbw: 0, R: st.Vo / (st.load === "min" ? st.Imin : st.Imax) }), r = B.simulate({ p: p, mode: m, comp: d.comp, tEnd: 300 * Ts, settle: 200, nsub: 60, capture: [(300 - n) * Ts, 300 * Ts] }), w = r.wave, t0 = (300 - n) * Ts, t = w.t.map(function (x) { return (x - t0) * 1e6; }), bands = [], i, on = null, last6 = r.d.slice(-n), mx = Math.max.apply(null, last6), mn = Math.min.apply(null, last6), shaky = mx - mn > 0.02;
      for (i = 0; i < w.gate.length; i++) { if (w.gate[i] && on == null) on = t[i]; if ((!w.gate[i] || i === w.gate.length - 1) && on != null) { bands.push({ x0: on, x1: t[i], cls: "on" }); on = null; } }
      var xr = { xmin: 0, xmax: n * Ts * 1e6, xname: "t", xfmt: function (x) { return num(x, 3) + " µs"; }, bands: bands }, c = MODE[m].c, sum = w.sense.map(function (s, j) { return s + w.ramp[j]; });
      box.innerHTML = '<div class="bk-run">' + radio("load", [["max", L("โหลด ", "Load ") + num(st.Imax) + " A"], ["min", num(st.Imin) + " A"]]) + '</div><div class="bk-figs"><div class="bk-fig f-1"></div>' + (m === "acmc" ? '<div class="bk-fig f-2"></div>' : "") + '<div class="bk-fig f-3"></div></div><div class="bk-status bk-pw"></div>';
      var S = m === "vmc" ? [{ x: t, y: w.ramp, cls: "s4", name: L("แรมป์", "ramp") }, { x: t, y: w.vc, cls: c, w: 2.6, name: "vc" }] : m === "pcmc" ? [{ x: t, y: sum, cls: "s4", name: "Ri·iL + Se·t" }, { x: t, y: w.sense, cls: "s4", dash: true, name: "Ri·iL" }, { x: t, y: w.vc, cls: c, w: 2.6, name: "vc" }] : [{ x: t, y: w.ramp, cls: "s4", name: L("แรมป์", "ramp") }, { x: t, y: w.vci, cls: c, w: 2.6, name: "vci" }];
      plot(box, ".f-1", Object.assign({ title: L("สัญญาณที่ตัวเปรียบเทียบ (V)", "Signals at the comparator (V)"), ylabel: "V", series: S, yfmt: function (y) { return num(y, 4) + " V"; } }, xr));
      if (m === "acmc") plot(box, ".f-2", Object.assign({ title: L("คำสั่งกระแส vc กับกระแสที่วัดได้ (V)", "Current command vc and sensed current (V)"), ylabel: "V", series: [{ x: t, y: w.sense, cls: "s4", name: "Ri·iL" }, { x: t, y: w.vc, cls: c, w: 2.6, name: "vc" }], yfmt: function (y) { return num(y, 4) + " V"; } }, xr));
      plot(box, ".f-3", Object.assign({ title: L("กระแสตัวเหนี่ยวนำ iL (A)", "Inductor current iL (A)"), ylabel: "A", xlabel: L("เวลา (µs) · แถบสี = สวิตช์นำ", "Time (µs), shaded = switch on"), series: [{ x: t, y: w.iL, cls: c, w: 2.4, name: "iL" }], yfmt: function (y) { return num(y, 4) + " A"; } }, xr));
      box.querySelector(".bk-pw").innerHTML = (shaky ? '<span class="bk-fail">✗</span> ' + L("ดิวตี้ไม่เท่ากันทุกคาบ: ", "The duty cycle differs from cycle to cycle: ") : '<span class="bk-pass">✓</span> ' + L("ดิวตี้เท่ากันทุกคาบ: ", "The duty cycle is the same every cycle: ")) + last6.map(function (x) { return num(x, 3); }).join(", ");
    }
    var last = null;
    function viewOut(d, box) {
      var m = mode, tw = Math.max(win(B.margins(d.q, m, d.comp).fc || st.fs / 20), 40 / st.fs), nl = function (w) { return B.netlist(par(m, w === "load" ? { R: st.Vo / st.Imin } : {}), m, d.comp, { what: w, R2: st.Vo / st.Imax, Vin2: st.VinHi, t0: 2e-3, tw: tw }); };
      box.innerHTML = '<div class="bk-run">' + btn("net-load", L("netlist โหลดสเต็ป (.cir)", "Netlist, load step (.cir)")) + btn("net-line", L("netlist ไลน์สเต็ป (.cir)", "Netlist, line step (.cir)")) + btn("py", L("สคริปต์ Python (.py)", "Python script (.py)")) + btn("m", "MATLAB / Octave (.m)") + btn("csv", L("ข้อมูลกราฟสเต็ป (.csv)", "Step-test data (.csv)")) + '</div><p class="bk-note">' +
        L("netlist คือวงจรสวิตชิ่งทั้งวงจรที่มีค่าอุปกรณ์ตามที่ออกแบบไว้ เขียนด้วยองค์ประกอบพื้นฐานที่ LTspice และ ngspice ใช้ร่วมกัน สคริปต์ Python และ MATLAB คำนวณลูปเดียวกันโดยไม่ใช้ toolbox", "The netlist is the whole switching circuit with the parts of this design, written with the basic elements that LTspice and ngspice share. The Python and MATLAB scripts compute the same loop without extra toolboxes.") + '</p><details class="bk-more" open><summary>' + L("ดูตัวอย่าง netlist", "Preview of the netlist") + '</summary><pre class="code bk-code"></pre></details>';
      box.querySelector(".bk-code").textContent = nl("load");
      out = { load: nl("load"), line: nl("line"), py: B.pyscript(par(m), m, d.comp), m: B.mscript(par(m), m, d.comp) };
    }
    var out = null;

    // ---------------------------------------------------------------------------------------------- comparison of the three methods
    function compare() {
      var id = ++job, box = el.querySelector(".bk-view"), D = {}, R = {}, steps = [], tw, sb = el.querySelector(".bk-status");
      ORDER.forEach(function (m) { D[m] = design(m); D[m].g = B.margins(D[m].q, m, D[m].comp); });
      tw = win(Math.min.apply(null, ORDER.map(function (m) { return D[m].g.fc || st.fs / 20; })));
      sb.innerHTML = L("วงจรกำลังชุดเดียว ออกแบบตัวควบคุมสามแบบด้วยกฎในบทเรียน แล้วทดสอบด้วยเหตุการณ์เดียวกัน", "One power stage, three controllers designed by the lesson rules, tested with the same events.") + ' <span class="bk-busy"></span>';
      ORDER.forEach(function (m) { ["load", "line"].forEach(function (w) { steps.push(function () { R[m + w] = scen(m, D[m].comp, w, tw, false); }); }); });
      var i = 0; (function next() {
        if (id !== job) return;
        var b = sb.querySelector(".bk-busy"); if (b) b.textContent = i < steps.length ? L("กำลังจำลอง ", "Simulating ") + (i + 1) + "/" + steps.length + " …" : "";
        if (i < steps.length) { setTimeout(function () { if (id !== job) return; steps[i++](); next(); }, 10); return; }
        R.D = D; el._cmp = R; drawCmp();
      })();
    }
    function drawCmp() {
      var R = el._cmp, D = R.D, box = el.querySelector(".bk-view"), w = st.test, f0 = st.fs / 5000, f1 = st.fs / 2, Q = {};
      ORDER.forEach(function (m) { Q[m] = B.sweep(D[m].q, m, D[m].comp, ["ZoCl", "GvgCl"], f0, f1, 200); });
      box.innerHTML = testSel() + '<div class="bk-figs"><div class="bk-fig f-1"></div><div class="bk-fig f-2"></div></div><div class="bk-tbl t-c"></div><div class="bk-two"><div class="bk-fig f-3"></div><div class="bk-fig f-4"></div></div>';
      var r0 = R["vmc" + w], xr = { xmin: r0.t[0], xmax: r0.t[r0.t.length - 1], xname: "t", xfmt: function (x) { return num(x, 3) + " ms"; } }, bd = 10 * st.Vo;
      plot(box, ".f-1", Object.assign({ title: "vo − Vo (mV)", ylabel: "mV", series: ORDER.map(function (m) { var r = R[m + w]; return { x: r.t, y: r.vo.map(function (v) { return (v - st.Vo) * 1e3; }), cls: MODE[m].c, w: 2.4, name: MODE[m].s }; }), hlines: [{ y: bd, cls: "ref", label: "+1" + PC }, { y: -bd, cls: "ref", label: "−1" + PC }], yfmt: function (y) { return num(y, 3) + " mV"; } }, xr));
      plot(box, ".f-2", Object.assign({ title: L("กระแสตัวเหนี่ยวนำ เฉลี่ยรายคาบ (A)", "Inductor current, cycle average (A)"), ylabel: "A", xlabel: L("เวลา (ms) นับจากสเต็ปแรก", "Time (ms) from the first step"), series: ORDER.map(function (m) { var r = R[m + w]; return { x: r.t, y: r.iL, cls: MODE[m].c, w: 2, name: MODE[m].s }; }), yfmt: function (y) { return num(y, 3) + " A"; } }, xr));
      plot(box, ".f-3", { title: L("|Zo| ปิดลูป (mΩ)", "Closed-loop |Zo| (mΩ)"), xlog: true, ylog: true, xmin: f0, xmax: f1, ylabel: "mΩ", series: ORDER.map(function (m) { return { x: Q[m].f, y: Q[m].ZoCl.mag.map(function (x) { return Math.pow(10, x / 20) * 1e3; }), cls: MODE[m].c, name: MODE[m].s }; }), xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 3) + " mΩ"; } });
      plot(box, ".f-4", { title: L("|vo/vin| ปิดลูป (dB)", "Closed-loop |vo/vin| (dB)"), xlog: true, xmin: f0, xmax: f1, ymin: -140, ylabel: "dB", series: ORDER.map(function (m) { return { x: Q[m].f, y: Q[m].GvgCl.mag, cls: MODE[m].c, name: MODE[m].s }; }), xname: "f", xfmt: hz, yfmt: function (y) { return num(y, 3) + " dB"; } });
      var row = function (n, f) { return [n].concat(ORDER.map(f)); }, zk = function (m) { return Math.max.apply(null, Q[m].ZoCl.mag.map(function (x) { return Math.pow(10, x / 20) * 1e3; })); };
      box.querySelector(".t-c").innerHTML = table([L("ปริมาณ", "Quantity")].concat(ORDER.map(function (m) { return MODE[m].s; })), [
        row("fc", function (m) { return hz(D[m].g.fc); }), row("PM", function (m) { return num(D[m].g.pm, 3) + "°"; }),
        row(L("โหลดเพิ่ม: เบี่ยง", "Load up: deviation"), function (m) { return num(R[m + "load"].A.dv * 1e3, 3) + " mV"; }), row(L("โหลดเพิ่ม: กลับเข้า ±1", "Load up: back within ±1") + PC, function (m) { return ts(R[m + "load"].A); }),
        row(L("โหลดลด: เบี่ยง", "Load down: deviation"), function (m) { return num(R[m + "load"].Z.dv * 1e3, 3) + " mV"; }), row(L("Vin เพิ่ม: เบี่ยง", "Vin up: deviation"), function (m) { return num(R[m + "line"].A.dv * 1e3, 3) + " mV"; }), row(L("Vin เพิ่ม: กลับเข้า ±1", "Vin up: back within ±1") + PC, function (m) { return ts(R[m + "line"].A); }),
        row(L("Zo สูงสุด", "Highest Zo"), function (m) { return num(zk(m), 3) + " mΩ"; }), row("vo/vin @ 100 Hz", function (m) { return num(dB(B.at(D[m].q, m, D[m].comp, 100).GvgCl), 3) + " dB"; })
      ]);
    }

    // ---------------------------------------------------------------------------------------------- driver
    var cur = null;
    function show(d) { cur = d; var box = el.querySelector(".bk-view"); ({ loop: viewLoop, zo: viewZo, step: viewStep, pwm: viewPwm, out: viewOut })[view](d, box); }
    function compute() {
      el.querySelector(".bk-sum").textContent = num(st.Vin) + " → " + num(st.Vo) + " V · " + num(st.Imin, 3) + "–" + num(st.Imax, 3) + " A · " + eng(st.fs, "Hz") + " · " + eng(st.L, "H") + " · " + eng(st.C, "F") + " / " + eng(st.rC, "Ω");
      if (mode === "cmp") { compare(); return; }
      job++; var d = design(mode); status(d); parts(d); show(d);
    }
    var update = U.debounce(compute, 90);
    U.bind(el, st, F, function (k) {
      meas = null; if (/_f/.test(k)) auto[k] = false;
      follow(st, auto);
      Object.keys(F).forEach(function (n) { if (/_f/.test(n) && n !== k && auto[n] !== false) U.setField(el, n, F[n], st); });
      update();
    });
    el.addEventListener("change", function (e) {
      var t = e.target, r = t.getAttribute("data-r"), c = t.getAttribute("data-c"), s = t.getAttribute("data-s");
      if (r) { st[r] = t.value; if (r === "method") { meas = null; render(); } else if (mode === "cmp") drawCmp(); else show(cur); }
      else if (c) { st[c] = t.checked; meas = null; compute(); } else if (s) { st[s] = parseFloat(t.value); meas = null; compute(); }
    });
    el.addEventListener("toggle", function (e) { var k = e.target.getAttribute && e.target.getAttribute("data-more"); if (k) st[k] = e.target.open; }, true);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !el.contains(b)) return;
      if (b.dataset.tab) { mode = b.dataset.tab; meas = null; render(); }
      else if (b.dataset.pre) { load(b.dataset.pre); meas = null; render(); }
      else if (b.dataset.view) { view = b.dataset.view; job++; Array.prototype.forEach.call(el.querySelectorAll(".bk-seg button"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); }); show(cur); }
      else if (b.dataset.act === "auto") { auto = {}; meas = null; follow(st, auto); render(); }
      else if (b.dataset.act === "meas") measureLoop(cur);
      else if (b.dataset.act === "net-load") save("buck-" + mode + "-load-step.cir", out.load);
      else if (b.dataset.act === "net-line") save("buck-" + mode + "-line-step.cir", out.line);
      else if (b.dataset.act === "py") save("buck-" + mode + "-loop.py", out.py);
      else if (b.dataset.act === "m") save("buck_" + mode + "_loop.m", out.m); // a MATLAB file name takes no hyphen
      else if (b.dataset.act === "csv") {
        var tw = win(B.margins(cur.q, mode, cur.comp).fc || st.fs / 20), a = scen(mode, cur.comp, st.test, tw, false), v = scen(mode, cur.comp, st.test, tw, true);
        save("buck-" + mode + "-" + st.test + "-step.csv", "t_ms,vo_V,iL_A,vc_V,vo_averaged_model_V\n" + a.t.map(function (t, i) { return [t, a.vo[i], a.iL[i], a.vc[i], v.vo[i]].map(function (x) { return +(+x).toPrecision(7); }).join(","); }).join("\n") + "\n");
      }
    });
    el.bkApi = { preset: function (name, ds) {
      load(name || "base"); if (ds && ds.bkMode && tabs.indexOf(ds.bkMode) >= 0) mode = ds.bkMode; if (ds && ds.bkView) view = ds.bkView;
      if (ds && ds.bkSet) { U.applySet(st, ds.bkSet); ds.bkSet.split(";").forEach(function (kv) { var k = kv.split("=")[0].trim(); if (/_f/.test(k)) auto[k] = false; }); follow(st, auto); }
      meas = null; render();
    } };
    load(key); render();
  }

  // ================================================================================================ 2. slope compensation, cycle by cycle
  var SL = { d42: { n: L("Vin 12 V · ไม่มีแรมป์", "Vin 12 V, no ramp"), s: { Vin: 12, SeK: 0 } }, d55: { n: L("Vin 9 V · ไม่มีแรมป์", "Vin 9 V, no ramp"), s: { Vin: 9, SeK: 0 } }, ramp: { n: L("Vin 9 V · Se = 50 % ของ Sf", "Vin 9 V, Se = 50% of Sf"), s: { Vin: 9, SeK: 50 } }, dead: { n: L("Vin 9 V · Se = 100 % ของ Sf", "Vin 9 V, Se = 100% of Sf"), s: { Vin: 9, SeK: 100 } } };
  function initSlope(el) {
    var key = el.dataset.preset || "d55", st = {}, fields = { Vin: { k: "Vin", label: L("แรงดันอินพุต Vin", "Input voltage Vin"), unit: "V", min: 6, max: 24, step: 0.1 }, SeK: { k: "SeK", label: L("ลาดชดเชย Se (% ของ Sf)", "Slope compensation Se (% of Sf)"), unit: "%", min: 0, max: 200, step: 1 }, dev: { k: "dev", label: L("กระแสที่ผลักออกจากจุดเดิม", "Current error put in at the start"), unit: "A", min: 0.02, max: 0.5, step: 0.01 } };
    var Vo = 5, Lk = 100e-6, Ri = 0.4, Ts = 20e-6, Io = 2, n = 8;
    function load(k) { key = k; Object.assign(st, { dev: 0.15 }, SL[k].s); }
    function render() {
      el.innerHTML = '<div class="bk-presets" role="group" aria-label="' + L("ตัวอย่างพร้อมใช้", "Ready-made examples") + '">' + Object.keys(SL).map(function (k) { return '<button type="button" class="btn btn-ghost btn-sm' + (k === key ? " on" : "") + '" data-pre="' + k + '">' + SL[k].n + "</button>"; }).join("") + '</div><div class="bk-grid"><div class="bk-ctl">' + ["Vin", "SeK", "dev"].map(function (k) { return U.field(fields[k], st); }).join("") + '<p class="bk-note">Vo 5 V · L 100 µH · fs 50 kHz · Ri 0.4 V/A · Io 2 A</p></div><div class="bk-out"><div class="bk-status" aria-live="polite"></div><div class="bk-figs"><div class="bk-fig f-1"></div><div class="bk-fig f-2"></div><div class="bk-fig f-3"></div></div></div></div>';
      el.classList.add("bk-lab", "bk-ready"); compute();
    }
    function wave(i0, m1, m2, Se, vc) { // piecewise-linear inductor current with a constant control voltage
      var t = [0], i = [i0], v = [i0], k, x = i0, T = 0;
      for (k = 0; k < n; k++) { var on = Math.min(0.95 * Ts, Math.max(0, (vc - Ri * x) / (Ri * m1 + Se))); t.push((T + on) * 1e6); i.push(x + m1 * on); x = Math.max(0, x + m1 * on - m2 * (Ts - on)); T += Ts; t.push(T * 1e6); i.push(x); v.push(x); }
      return { t: t, i: i, v: v };
    }
    function compute() {
      var D = Vo / st.Vin, m1 = (st.Vin - Vo) / Lk, m2 = Vo / Lk, Sn = Ri * m1, Sf = Ri * m2, Se = st.SeK / 100 * Sf, dI = m1 * D * Ts, vc = Ri * (Io + dI / 2) + Se * D * Ts, r = -(Sf - Se) / (Sn + Se), mc = 1 + Se / Sn, Q = 1 / (Math.PI * (mc * (1 - D) - 0.5)), a = wave(Io - dI / 2, m1, m2, Se, vc), b = wave(Io - dI / 2 + st.dev, m1, m2, Se, vc), tl = [], il = [], k;
      for (k = 0; k < n; k++) { tl.push(k * Ts * 1e6, (k + 1) * Ts * 1e6 - 1e-6, NaN); il.push(vc / Ri, (vc - Se * Ts) / Ri, NaN); }
      var ok = Math.abs(r) < 1, need = Math.max(0, (Sf - Sn) / 2) / Sf * 100;
      el.querySelector(".bk-status").innerHTML = (ok ? '<span class="bk-pass">✓ ' + L("หายไปเอง", "dies out") : '<span class="bk-fail">✗ ' + L("โตขึ้นทุกคาบ", "grows every cycle")) + "</span> · D = <b>" + num(D, 3) + "</b> · " + L("ตัวคูณต่อคาบ ", "factor per cycle ") + "−(Sf − Se)/(Sn + Se) = <b>" + num(r, 3) + "</b> · mc = " + num(mc, 3) + " · Qp = " + (Q > 0 ? num(Q, 3) : L("ติดลบ (ไม่เสถียร)", "negative (unstable)")) + "<br>" + (need > 0 ? L("ที่ Vin นี้ต้องใช้ Se มากกว่า ", "At this Vin, Se must be more than ") + num(need, 3) + PC + L(" ของ Sf จึงจะเสถียร", " of Sf for stability") : L("ที่ Vin นี้เสถียรอยู่แล้วแม้ไม่มีแรมป์ เพราะ D < 0.5", "At this Vin the loop is stable even without a ramp, because D < 0.5"));
      var xr = { xmin: 0, xmax: n * Ts * 1e6, xname: "t", xfmt: function (x) { return num(x, 3) + " µs"; } };
      plot(el, ".f-1", Object.assign({ title: L("กระแสตัวเหนี่ยวนำ (A)", "Inductor current (A)"), ylabel: "A", xlabel: L("เวลา (µs)", "Time (µs)"), series: [{ x: a.t, y: a.i, cls: "s4", name: L("สภาวะคงตัว", "steady state") }, { x: b.t, y: b.i, cls: "s2", w: 2.6, name: L("เมื่อถูกผลัก", "after the push") }, { x: tl, y: il, cls: "s4", dash: true, name: L("เส้นปิดสวิตช์ (vc − Se·t)/Ri", "turn-off line (vc − Se·t)/Ri") }], yfmt: function (y) { return num(y, 3) + " A"; } }, xr));
      var kk = [], dv = []; for (k = 0; k <= n; k++) { kk.push(k); dv.push(b.v[k] - a.v[k]); }
      plot(el, ".f-2", { title: L("ความคลาดเคลื่อนตอนต้นคาบ (A)", "Error at the start of each cycle (A)"), ylabel: "A", xlabel: L("คาบที่", "Cycle number"), xmin: 0, xmax: n, series: [{ x: kk, y: dv, cls: "s2", name: "ΔiL" }], points: kk.map(function (x, j) { return { x: x, y: dv[j], cls: "s2" }; }), hlines: [{ y: 0, cls: "ref" }], legend: false, xname: L("คาบ", "cycle"), yfmt: function (y) { return num(y, 3) + " A"; } });
      // line rejection with only the current loop closed (low frequency), against the ramp
      var X = [], Y = [], j; for (j = 0; j <= 200; j += 2) { var q = B.norm({ Vin: st.Vin, Vo: Vo, R: Vo / Io, rL: 0, L: Lk, Se: j / 100 * Sf, Ri: Ri }); X.push(j); Y.push(Math.max(-90, dB(B.at(q, "pcmc", null, 50).GvgOl))); }
      plot(el, ".f-3", { title: L("vo/vin ที่ 50 Hz เมื่อปิดเฉพาะวงกระแส (dB)", "vo/vin at 50 Hz, current loop only (dB)"), ylabel: "dB", xlabel: L("Se เป็น % ของ Sf", "Se as a percentage of Sf"), series: [{ x: X, y: Y, cls: "s2", w: 2.4, name: "vo/vin" }], vlines: [{ x: st.SeK, cls: "s2", label: "Se = " + num(st.SeK, 3) + PC }], bands: need > 0 ? [{ x0: 0, x1: need, cls: "bad", label: L("ไม่เสถียร", "unstable") }] : [], legend: false, xname: "Se", xfmt: function (x) { return num(x, 3) + PC; }, yfmt: function (y) { return num(y, 3) + " dB"; } });
    }
    U.bind(el, st, fields, U.debounce(compute, 40));
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-pre]"); if (b) { load(b.dataset.pre); render(); } });
    el.bkApi = { preset: function (k, ds) { load(SL[k] ? k : "d55"); U.applySet(st, ds && ds.bkSet); render(); } };
    load(key); render();
  }

  // ================================================================================================ start: build a lab when it comes near the viewport
  function boot(el) { if (el.dataset.booted) return; el.dataset.booted = "1"; if (el.classList.contains("bk-slope")) initSlope(el); else initLab(el); }
  function start() {
    var all = Array.prototype.slice.call(document.querySelectorAll(".bk-ctlab,.bk-slope"));
    if (!("IntersectionObserver" in root)) { all.forEach(boot); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); boot(e.target); } }); }, { rootMargin: "600px 0px" });
    all.forEach(function (el) { io.observe(el); el.bkApi = { preset: function (n, ds) { boot(el); el.bkApi.preset(n, ds); } }; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(typeof window !== "undefined" ? window : null);
