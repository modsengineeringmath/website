/* Integrals in electromagnetism — labs for /learn/integral-calculus/ 5.13–5.22 (physics 2 → EM fields → transformers → machines).
   Needs mathkit.js (window.MK) + KaTeX. The 3D scenes also need vec3d.js (loaded before this file).
   <div class="emi-qi" [data-preset="const|ramp|exp|sine|tri"]>            i(t) → q(t) = ∫ i dt and the capacitor voltage q/C
   <div class="emi-slice" [data-preset="…"] [data-only="ring,disk"]>          slice → approximate → sum → limit for E, V and B
        presets: rod-axis rod-perp rod-gen ring disk arc · rod-v ring-v disk-v · wire-b loop-b sol-b
   <div class="emi-gen" [data-mode="coil|wire"]>                            rotating-coil generator / loop moving away from a long wire
   <div class="emi-xfmr" [data-preset="sine|inrush|square|dc|sat"]>        v → Φ = (1/N)∫v dt → B → magnetising current, B–H loop area
   <div class="emi-gap" [data-mode="pitch|rmf"]>                            air-gap flux, coil pitch, induced EMF / three-phase rotating field
   3D scenes (vec3d.js): <div class="v3d" data-scene="emR|emCoord|emSrc|emGauss" data-p='{…}'>
   Engine (no DOM) is module.exports / window.EMI for scripts/test-em-int.mjs. */
(function (root) {
  "use strict";
  var EN_T = {"ไซน์ 230 V ปกติ": "Normal 230 V sine", "สับสวิตช์ตอนแรงดันผ่านศูนย์": "Switch on at a voltage zero", "แรงดันสูงเกิน / ความถี่ต่ำ": "Overvoltage / low frequency", "คลื่นสี่เหลี่ยมจากอินเวอร์เตอร์ (แกนเฟอร์ไรต์)": "Inverter square wave (ferrite core)", "จ่ายไฟ DC เข้าหม้อแปลง": "DC applied to a transformer", "แรงดัน V (rms)": "Voltage V (rms)", "แรงดัน DC": "DC voltage", "แอมพลิจูด ±V": "Amplitude ±V", "ความถี่ f": "Frequency f", "จำนวนรอบขดปฐมภูมิ N": "Primary turns N", "พื้นที่หน้าตัดแกน A": "Core cross-section A", "มุมแรงดันตอนสับสวิตช์": "Voltage angle at switch-on", "ฟลักซ์ค้าง B_r ตอนเริ่ม": "Residual flux B_r at start", "B(t) = (1/NA)∫v dt (T) · v(t) ประ (สเกลย่อ)": "B(t) = (1/NA)∫v dt (T) · v(t) dashed (scaled)", "แรงดันและความหนาแน่นฟลักซ์ในแกนเหล็ก": "Voltage and core flux density", "กระแสกระตุ้น i_m (A)": "Magnetizing current i_m (A)", "กระแสกระตุ้น": "Magnetizing current", "B (T) · วงฮิสเทอรีซิส": "B (T) · hysteresis loop", "วง B-H ของรอบสุดท้าย": "B-H loop of the last cycle", "\\\\Phi(t)=\\\\frac1N\\\\int_0^t V\\\\,dt=\\\\frac{Vt}{N}\\\\ \\\\text{โตไม่หยุด}": "\\\\Phi(t)=\\\\frac1N\\\\int_0^t V\\\\,dt=\\\\frac{Vt}{N}\\\\ \\\\text{grows without limit}", "B_m แบบสภาวะคงตัว": "Steady-state B_m", "B สูงสุดที่เกิดจริง": "Actual peak B", "กระแสกระตุ้นสูงสุด": "Peak magnetizing current", " (พุ่งสูงเพราะแกนอิ่มตัว)": " (spikes because the core saturates)", "พลังงานสูญเสียฮิสเทอรีซิสต่อรอบ": "Hysteresis energy per cycle", "เวลาที่แกนอิ่มตัว": "Time to saturation", "ค่าเฉลี่ยของ B (DC offset)": "Average B (DC offset)", "เวกเตอร์ระยะทาง R = r − r′ จากจุดประจุไปยังจุดที่วัดสนาม": "Distance vector R = r − r′ from the charge to the field point", "ประจุ q": "Charge q", "ประจุ x′": "Charge x′", "ประจุ y′": "Charge y′", "ประจุ z′": "Charge z′", "จุด P x": "Point P x", "จุด P y": "Point P y", "จุด P z": "Point P z", "แสดงองค์ประกอบ ΔX ΔY ΔZ ของ R": "Show the components ΔX ΔY ΔZ of R", "P ทับตำแหน่งประจุ R = 0 สนามไม่นิยาม": "P sits on the charge: R = 0, the field is undefined", "r′ (ตำแหน่งประจุ)": "r′ (charge position)", "r (ตำแหน่ง P)": "r (position of P)", "ลูกศร R เริ่มที่ประจุ (จุดต้นเหตุ) และชี้ไปที่ P (จุดที่ถามหาสนาม) เสมอ ลูกศร E วาดยาวคงที่เพื่อบอกทิศ": "R always starts at the charge (the source point) and points at P (the field point). The E arrow has a fixed length; it shows direction only.", "ระบบพิกัดทรงกระบอกและทรงกลม: เวกเตอร์หน่วยและชิ้นปริมาตร dV": "Cylindrical and spherical coordinates: unit vectors and the volume element dV", "ระบบพิกัด": "Coordinate system", "ทรงกระบอก (ρ, φ, z)": "Cylindrical (ρ, φ, z)", "ทรงกลม (r, θ, φ)": "Spherical (r, θ, φ)", "ρ หรือ r": "ρ or r", "มุม φ (วัดจากแกน x ในระนาบ xy)": "Angle φ (from the x axis in the xy plane)", "z (ทรงกระบอก)": "z (cylindrical)", "มุม θ (วัดจากแกน +z, ทรงกลม)": "Angle θ (from the +z axis, spherical)", "ขนาดชิ้นเล็ก (Δ)": "Element size (Δ)", "แสดงชิ้นปริมาตร dV": "Show the volume element dV", "ขอบทั้งสาม": "The three edges", "ปริมาตรจริงของชิ้นโค้ง": "True volume of the curved element", " m³ (ต่างกัน ": " m³ (difference ", " (ตั้งฉากกันทุกจุด)": " (perpendicular everywhere)", "เวกเตอร์หน่วยของพิกัดโค้งเปลี่ยนทิศตามตำแหน่ง P ลองเปลี่ยน φ แล้วดู a_ρ หมุนตาม ส่วน a_x a_y a_z ของพิกัดฉากชี้ทิศเดิมทุกจุด": "Curvilinear unit vectors change direction with the position of P. Change φ and watch a_ρ turn with it, while a_x a_y a_z of the Cartesian system point the same way everywhere.", "ชิ้นเล็กของประจุหรือกระแส → เวกเตอร์ R → สนามย่อยที่ P": "A small piece of charge or current → vector R → its field at P", "แหล่งกำเนิด": "Source", "วงแหวนประจุ → dE": "Ring of charge → dE", "เส้นประจุตรง → dE": "Straight line charge → dE", "ขดลวดวงกลม → dB": "Circular loop → dB", "ลวดตรงมีกระแส → dB": "Straight current → dB", "ตำแหน่งชิ้นที่เลือก (φ′ หรือ z′)": "Position of the chosen piece (φ′ or z′)", "ระยะจุด P (บนแกน z หรือห่างจากเส้น)": "Distance of P (on the z axis or from the line)", "จำนวนชิ้นเมื่อแสดงทั้งหมด": "Number of pieces when all are shown", "แสดงสนามย่อยจากทุกชิ้น": "Show the field of every piece", "ตามแกน": "axial", "ตั้งฉาก": "transverse", "รวม": "total", "ตำแหน่งชิ้น r′": "Piece position r′", "ทิศ dB ∝ dl × R̂": "Direction dB ∝ dl × R̂", "ทิศ dE ∝ R̂": "Direction dE ∝ R̂", "องค์ประกอบตามแกน / ตั้งฉาก": "Axial / transverse component", "รวม ": "Sum of ", " ชิ้น: ทิศของผลรวม": " pieces: direction of the total", "ส่วนที่ตั้งฉากกับแกนของชิ้นตรงข้ามกันหักล้างกันหมด เหลือแต่ส่วนตามแกน z ลองเปิด ‘แสดงสนามย่อยจากทุกชิ้น’": "The transverse parts of opposite pieces cancel; only the part along the z axis is left. Try ‘Show the field of every piece’.", "ลวดยาวสมมาตรรอบ P ส่วนประกอบตามแนวลวดของชิ้นบนกับชิ้นล่างหักล้างกัน": "The long line is symmetric about P: the components along the line from pieces above and below cancel.", "เกิน B_sat = ": "above B_sat = ", " T แกนอิ่มตัว": " T: the core saturates"};
  var EN = typeof document !== "undefined" && document.documentElement && document.documentElement.lang === "en";
  function L(t) { return EN && EN_T[t] != null ? EN_T[t] : t; }
  var PC = EN ? "%" : " %"; // English pages write 50%, Thai pages 50 %
  var K = 8.99e9, EPS0 = 8.85e-12, MU0 = 4 * Math.PI * 1e-7, PI = Math.PI, D2R = PI / 180;

  // =========================================================================== engine (pure functions)
  function hyp(a, b) { return Math.sqrt(a * a + b * b); }
  // one-dimensional current → charge
  var QI = {
    const: { n: "กระแสคงที่ i = 2 A", f: function (t) { return 2; }, F: function (t) { return 2 * t; }, T: 5, C: 2000, tex: "i(t)=2", qtex: "q(t)=2t" },
    ramp: { n: "เพิ่มเชิงเส้น i = 4t", f: function (t) { return 4 * t; }, F: function (t) { return 2 * t * t; }, T: 3, C: 2000, tex: "i(t)=4t", qtex: "q(t)=2t^2" },
    exp: { n: "ลดลงแบบเอกซ์โพเนนเชียล i = 5e^(−2t)", f: function (t) { return 5 * Math.exp(-2 * t); }, F: function (t) { return 2.5 * (1 - Math.exp(-2 * t)); }, T: 3, C: 500, tex: "i(t)=5e^{-2t}", qtex: "q(t)=2.5\\left(1-e^{-2t}\\right)" },
    sine: { n: "ไซน์ i = 10 sin(100πt)", f: function (t) { return 10 * Math.sin(100 * PI * t); }, F: function (t) { return (1 - Math.cos(100 * PI * t)) / (10 * PI); }, T: 0.04, C: 20, tex: "i(t)=10\\sin(100\\pi t)", qtex: "q(t)=\\tfrac{1-\\cos(100\\pi t)}{10\\pi}" },
    tri: { n: "สามเหลี่ยม (ชาร์จแล้วคาย)", f: function (t) { var u = t % 2; return u < 1 ? 3 * u : 3 * (u - 2); }, F: null, T: 4, C: 1000, tex: "i(t)=\\text{สามเหลี่ยม}", qtex: "q(t)=\\int_0^t i\\,d\\tau" }
  };
  function integ(f, a, b, n) { n = n || 800; if (n % 2) n++; var h = (b - a) / n, s = f(a) + f(b); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }

  // ---------------------------------------------------------------- slicing presets: every piece returns a 3D contribution
  // p values are in SI except where the label says otherwise (Q in nC, I in A). Geometry: x to the right, y up, z toward the viewer.
  var SL = {
    "rod-axis": {
      n: "แท่งประจุ · จุดบนแนวแท่ง", kind: "E",
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 8, "nC"], ["L", "ความยาวแท่ง L", 0.1, 1, 0.05, 0.4, "m"], ["d", "ระยะจากปลายแท่งถึง P", 0.05, 0.6, 0.01, 0.1, "m"]],
      P: function (p) { return [p.L + p.d, 0, 0]; },
      src: function (p) { return [{ t: "seg", a: [0, 0, 0], b: [p.L, 0, 0] }]; },
      pieces: function (p, n) { var q = p.Q * 1e-9, out = []; for (var i = 0; i < n; i++) { var x = (i + 0.5) * p.L / n; out.push({ s: [x, 0, 0], w: q / n, ds: p.L / n }); } return out; },
      exact: function (p) { return [K * p.Q * 1e-9 / (p.d * (p.L + p.d)), 0, 0]; },
      tex: "dE = \\frac{k\\,\\lambda\\,dx}{(L+d-x)^2}\\quad\\Rightarrow\\quad E=\\int_0^L\\frac{k\\lambda\\,dx}{(L+d-x)^2}=\\frac{kQ}{d\\,(L+d)}"
    },
    "rod-perp": {
      n: "แท่งประจุ · จุดบนเส้นแบ่งครึ่งตั้งฉาก", kind: "E",
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 8, "nC"], ["L", "ความยาวแท่ง L", 0.1, 1.2, 0.05, 0.6, "m"], ["y", "ระยะตั้งฉาก y", 0.03, 0.6, 0.01, 0.2, "m"]],
      P: function (p) { return [0, p.y, 0]; },
      src: function (p) { return [{ t: "seg", a: [-p.L / 2, 0, 0], b: [p.L / 2, 0, 0] }]; },
      pieces: function (p, n) { var q = p.Q * 1e-9, out = []; for (var i = 0; i < n; i++) out.push({ s: [-p.L / 2 + (i + 0.5) * p.L / n, 0, 0], w: q / n, ds: p.L / n }); return out; },
      exact: function (p) { return [0, K * p.Q * 1e-9 / (p.y * Math.sqrt(p.y * p.y + p.L * p.L / 4)), 0]; },
      tex: "E_y=\\int_{-L/2}^{L/2}\\frac{k\\lambda\\,y\\,dx}{(x^2+y^2)^{3/2}}=\\frac{kQ}{y\\sqrt{y^2+L^2/4}},\\qquad E_x=0\\ \\text{(สมมาตร)}"
    },
    "rod-gen": {
      n: "แท่งประจุ · จุดใดก็ได้", kind: "E",
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 8, "nC"], ["L", "ความยาวแท่ง L", 0.1, 1, 0.05, 0.5, "m"], ["x0", "P ตำแหน่ง x", -0.4, 1, 0.01, 0.65, "m"], ["y0", "P ตำแหน่ง y", 0.03, 0.6, 0.01, 0.25, "m"]],
      P: function (p) { return [p.x0, p.y0, 0]; },
      src: function (p) { return [{ t: "seg", a: [0, 0, 0], b: [p.L, 0, 0] }]; },
      pieces: function (p, n) { var q = p.Q * 1e-9, out = []; for (var i = 0; i < n; i++) out.push({ s: [(i + 0.5) * p.L / n, 0, 0], w: q / n, ds: p.L / n }); return out; },
      exact: function (p) {
        var lam = p.Q * 1e-9 / p.L, y = p.y0, u1 = p.x0, u2 = p.x0 - p.L;
        return [K * lam * (1 / hyp(u2, y) - 1 / hyp(u1, y)), (K * lam / y) * (u1 / hyp(u1, y) - u2 / hyp(u2, y)), 0];
      },
      tex: "E_x=k\\lambda\\Big[\\tfrac{1}{r_2}-\\tfrac{1}{r_1}\\Big],\\quad E_y=\\frac{k\\lambda}{y}\\Big[\\tfrac{x_0}{r_1}-\\tfrac{x_0-L}{r_2}\\Big],\\quad r_1=\\sqrt{x_0^2+y^2},\\ r_2=\\sqrt{(x_0-L)^2+y^2}"
    },
    ring: {
      n: "วงแหวนประจุ · จุดบนแกน", kind: "E", ring: true,
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 10, "nC"], ["a", "รัศมีวงแหวน a", 0.05, 0.5, 0.01, 0.2, "m"], ["x", "ระยะบนแกน x", 0, 0.8, 0.01, 0.3, "m"]],
      P: function (p) { return [p.x, 0, 0]; },
      src: function (p) { return [{ t: "ring", c: [0, 0, 0], r: p.a }]; },
      pieces: function (p, n) { var q = p.Q * 1e-9, out = []; for (var i = 0; i < n; i++) { var f = 2 * PI * (i + 0.5) / n; out.push({ s: [0, p.a * Math.cos(f), p.a * Math.sin(f)], w: q / n, ds: 2 * PI * p.a / n }); } return out; },
      exact: function (p) { return [K * p.Q * 1e-9 * p.x / Math.pow(p.x * p.x + p.a * p.a, 1.5), 0, 0]; },
      tex: "E_x=\\oint\\frac{k\\,dq}{x^2+a^2}\\cdot\\frac{x}{\\sqrt{x^2+a^2}}=\\frac{kQx}{(x^2+a^2)^{3/2}},\\qquad E_\\perp=0"
    },
    disk: {
      n: "แผ่นจานประจุ · รวมวงแหวน", kind: "E", rings: true,
      ctl: [["Q", "ประจุรวม Q", 1, 40, 1, 20, "nC"], ["R", "รัศมีจาน R", 0.05, 0.5, 0.01, 0.2, "m"], ["x", "ระยะบนแกน x", 0.01, 0.8, 0.01, 0.1, "m"]],
      P: function (p) { return [p.x, 0, 0]; },
      src: function (p) { return [{ t: "disk", c: [0, 0, 0], r: p.R }]; },
      pieces: function (p, n) {
        var sig = p.Q * 1e-9 / (PI * p.R * p.R), out = [], dr = p.R / n;
        for (var i = 0; i < n; i++) { var r = (i + 0.5) * dr, dq = sig * 2 * PI * r * dr; out.push({ s: [0, r, 0], w: dq, ring: r, ds: dr }); }
        return out;
      },
      field: function (pc, P, p) { var x = P[0]; return [K * pc.w * x / Math.pow(x * x + pc.ring * pc.ring, 1.5), 0, 0]; },
      exact: function (p) { var sig = p.Q * 1e-9 / (PI * p.R * p.R); return [2 * PI * K * sig * (1 - p.x / hyp(p.x, p.R)), 0, 0]; },
      tex: "E_x=\\int_0^R\\frac{k\\,x\\,\\sigma\\,2\\pi r\\,dr}{(x^2+r^2)^{3/2}}=2\\pi k\\sigma\\Big[1-\\frac{x}{\\sqrt{x^2+R^2}}\\Big]"
    },
    arc: {
      n: "ส่วนโค้งประจุ · จุดศูนย์กลาง", kind: "E",
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 6, "nC"], ["R", "รัศมี R", 0.05, 0.5, 0.01, 0.2, "m"], ["th", "มุมที่ส่วนโค้งกาง θ₀", 10, 360, 5, 180, "°"]],
      P: function () { return [0, 0, 0]; },
      src: function (p) { return [{ t: "arc", r: p.R, a0: PI - p.th * D2R / 2, a1: PI + p.th * D2R / 2 }]; },
      pieces: function (p, n) { var q = p.Q * 1e-9, t0 = p.th * D2R, out = []; for (var i = 0; i < n; i++) { var f = PI - t0 / 2 + t0 * (i + 0.5) / n; out.push({ s: [p.R * Math.cos(f), p.R * Math.sin(f), 0], w: q / n, ds: p.R * t0 / n }); } return out; },
      exact: function (p) { var t0 = p.th * D2R, lam = p.Q * 1e-9 / (p.R * t0); return [2 * K * lam / p.R * Math.sin(t0 / 2), 0, 0]; },
      tex: "E_x=\\int_{-\\theta_0/2}^{\\theta_0/2}\\frac{k\\lambda R\\,d\\theta}{R^2}\\cos\\theta=\\frac{2k\\lambda}{R}\\sin\\frac{\\theta_0}{2}"
    },
    "rod-v": {
      n: "ศักย์จากแท่งประจุ (สเกลาร์)", kind: "V",
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 8, "nC"], ["L", "ความยาวแท่ง L", 0.1, 1.2, 0.05, 0.6, "m"], ["y", "ระยะตั้งฉาก y", 0.03, 0.6, 0.01, 0.2, "m"]],
      P: function (p) { return [0, p.y, 0]; },
      src: function (p) { return [{ t: "seg", a: [-p.L / 2, 0, 0], b: [p.L / 2, 0, 0] }]; },
      pieces: function (p, n) { return SL["rod-perp"].pieces(p, n); },
      exact: function (p) { var lam = p.Q * 1e-9 / p.L, h = p.L / 2, s = hyp(h, p.y); return K * lam * Math.log((s + h) / (s - h)); },
      tex: "V=\\int_{-L/2}^{L/2}\\frac{k\\lambda\\,dx}{\\sqrt{x^2+y^2}}=k\\lambda\\ln\\frac{\\sqrt{L^2/4+y^2}+L/2}{\\sqrt{L^2/4+y^2}-L/2}"
    },
    "ring-v": {
      n: "ศักย์จากวงแหวน (สเกลาร์)", kind: "V", ring: true,
      ctl: [["Q", "ประจุรวม Q", 1, 20, 1, 10, "nC"], ["a", "รัศมีวงแหวน a", 0.05, 0.5, 0.01, 0.2, "m"], ["x", "ระยะบนแกน x", 0, 0.8, 0.01, 0.3, "m"]],
      P: function (p) { return [p.x, 0, 0]; },
      src: function (p) { return SL.ring.src(p); },
      pieces: function (p, n) { return SL.ring.pieces(p, n); },
      exact: function (p) { return K * p.Q * 1e-9 / hyp(p.x, p.a); },
      tex: "V=\\oint\\frac{k\\,dq}{\\sqrt{x^2+a^2}}=\\frac{kQ}{\\sqrt{x^2+a^2}}"
    },
    "disk-v": {
      n: "ศักย์จากแผ่นจาน (สเกลาร์)", kind: "V", rings: true,
      ctl: [["Q", "ประจุรวม Q", 1, 40, 1, 20, "nC"], ["R", "รัศมีจาน R", 0.05, 0.5, 0.01, 0.2, "m"], ["x", "ระยะบนแกน x", 0, 0.8, 0.01, 0.1, "m"]],
      P: function (p) { return [p.x, 0, 0]; },
      src: function (p) { return SL.disk.src(p); },
      pieces: function (p, n) { return SL.disk.pieces(p, n); },
      vfield: function (pc, P) { return K * pc.w / hyp(P[0], pc.ring); },
      exact: function (p) { var sig = p.Q * 1e-9 / (PI * p.R * p.R); return 2 * PI * K * sig * (hyp(p.x, p.R) - p.x); },
      tex: "V=\\int_0^R\\frac{k\\,\\sigma\\,2\\pi r\\,dr}{\\sqrt{x^2+r^2}}=2\\pi k\\sigma\\Big[\\sqrt{x^2+R^2}-x\\Big]"
    },
    "wire-b": {
      n: "ลวดตรงยาวจำกัด (บิโอต์–ซาวาร์ต)", kind: "B",
      ctl: [["I", "กระแส I", 1, 50, 1, 10, "A"], ["L", "ความยาวลวด L", 0.1, 2, 0.05, 0.8, "m"], ["x0", "P ตำแหน่ง x", -0.6, 0.6, 0.01, 0, "m"], ["y0", "P ระยะตั้งฉาก a", 0.02, 0.5, 0.01, 0.1, "m"]],
      P: function (p) { return [p.x0, p.y0, 0]; },
      src: function (p) { return [{ t: "seg", a: [-p.L / 2, 0, 0], b: [p.L / 2, 0, 0], cur: true }]; },
      pieces: function (p, n) { var out = []; for (var i = 0; i < n; i++) out.push({ s: [-p.L / 2 + (i + 0.5) * p.L / n, 0, 0], dl: [p.L / n, 0, 0], w: p.I, ds: p.L / n }); return out; },
      exact: function (p) { var a = p.y0, u1 = p.L / 2 - p.x0, u2 = -p.L / 2 - p.x0; return [0, 0, MU0 * p.I / (4 * PI * a) * (u1 / hyp(u1, a) - u2 / hyp(u2, a))]; },
      tex: "B=\\int\\frac{\\mu_0 I}{4\\pi}\\frac{a\\,dx}{(x^2+a^2)^{3/2}}=\\frac{\\mu_0 I}{4\\pi a}\\big(\\sin\\theta_2-\\sin\\theta_1\\big)\\ \\xrightarrow{L\\to\\infty}\\ \\frac{\\mu_0 I}{2\\pi a}"
    },
    "loop-b": {
      n: "ขดลวดวงกลม · จุดบนแกน", kind: "B", ring: true,
      ctl: [["I", "กระแส I", 1, 50, 1, 10, "A"], ["a", "รัศมีขดลวด a", 0.02, 0.4, 0.01, 0.1, "m"], ["x", "ระยะบนแกน x", 0, 0.6, 0.01, 0.1, "m"]],
      P: function (p) { return [p.x, 0, 0]; },
      src: function (p) { return [{ t: "ring", c: [0, 0, 0], r: p.a, cur: true }]; },
      pieces: function (p, n) { var out = []; for (var i = 0; i < n; i++) { var f = 2 * PI * (i + 0.5) / n, dlen = 2 * PI * p.a / n; out.push({ s: [0, p.a * Math.cos(f), p.a * Math.sin(f)], dl: [0, -dlen * Math.sin(f), dlen * Math.cos(f)], w: p.I, ds: dlen }); } return out; },
      exact: function (p) { return [MU0 * p.I * p.a * p.a / (2 * Math.pow(p.x * p.x + p.a * p.a, 1.5)), 0, 0]; },
      tex: "B_x=\\oint\\frac{\\mu_0 I}{4\\pi}\\frac{dl}{x^2+a^2}\\cdot\\frac{a}{\\sqrt{x^2+a^2}}=\\frac{\\mu_0 I a^2}{2(x^2+a^2)^{3/2}}"
    },
    "sol-b": {
      n: "โซลินอยด์ · รวมขดวงกลม", kind: "B", rings: true, sol: true,
      ctl: [["I", "กระแส I", 0.5, 10, 0.5, 2, "A"], ["N", "จำนวนรอบ N", 50, 1000, 10, 400], ["l", "ความยาว ℓ", 0.05, 0.6, 0.01, 0.2, "m"], ["a", "รัศมี a", 0.01, 0.15, 0.005, 0.03, "m"], ["x0", "P ห่างจากกึ่งกลาง", -0.4, 0.4, 0.005, 0, "m"]],
      P: function (p) { return [p.x0, 0, 0]; },
      src: function (p) { return [{ t: "sol", a: p.a, l: p.l }]; },
      pieces: function (p, n) { var out = []; for (var i = 0; i < n; i++) out.push({ s: [-p.l / 2 + (i + 0.5) * p.l / n, p.a, 0], w: p.I * p.N / n, ring: p.a, ds: p.l / n }); return out; },
      field: function (pc, P, p) { var x = P[0] - pc.s[0]; return [MU0 * pc.w * p.a * p.a / (2 * Math.pow(x * x + p.a * p.a, 1.5)), 0, 0]; },
      exact: function (p) { var n = p.N / p.l, u1 = p.x0 + p.l / 2, u2 = p.x0 - p.l / 2; return [MU0 * n * p.I / 2 * (u1 / hyp(u1, p.a) - u2 / hyp(u2, p.a)), 0, 0]; },
      tex: "B_x=\\int_{-\\ell/2}^{\\ell/2}\\frac{\\mu_0 (nI\\,dx')\\,a^2}{2\\big((x_0-x')^2+a^2\\big)^{3/2}}=\\frac{\\mu_0 nI}{2}\\big(\\cos\\alpha_2-\\cos\\alpha_1\\big)\\ \\xrightarrow{\\ell\\gg a}\\ \\mu_0 nI"
    }
  };
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
  // contribution of one piece at P (vector for E/B, scalar for V)
  function contrib(S, pc, P, p) {
    if (S.kind === "V") { if (S.vfield) return S.vfield(pc, P, p); return K * pc.w / norm(sub(P, pc.s)); }
    if (S.field) return S.field(pc, P, p);
    var R = sub(P, pc.s), r = norm(R);
    if (S.kind === "E") return sc(R, K * pc.w / (r * r * r));
    return sc(cross(pc.dl, R), MU0 * pc.w / (4 * PI * r * r * r));
  }
  function sliceSum(key, p, n) {
    var S = SL[key], P = S.P(p), list = S.pieces(p, n), tot = S.kind === "V" ? 0 : [0, 0, 0];
    var parts = list.map(function (pc) { var c = contrib(S, pc, P, p); tot = S.kind === "V" ? tot + c : add(tot, c); return c; });
    return { P: P, list: list, parts: parts, sum: tot, exact: S.exact(p) };
  }
  function defaults(S) { var p = {}; S.ctl.forEach(function (c) { p[c[0]] = c[5]; }); return p; }

  // ---------------------------------------------------------------- generator, moving loop
  function gen(p) { var w = 2 * PI * p.rpm / 60, f = w / (2 * PI), Pm = p.B * p.A, Em = p.N * Pm * w; return { w: w, f: f, Phim: Pm, Em: Em, Erms: Em / Math.SQRT2, e444: 4.44 * f * p.N * Pm }; }
  function wireLoop(p, x) { var c = MU0 * p.I * p.b / (2 * PI); return { Phi: c * Math.log((x + p.a) / x), emf: c * p.v * p.a / (x * (x + p.a)) }; }

  // ---------------------------------------------------------------- transformer core: B(H') = Bs tanh(H'/H0) + μ0 H', hysteresis shift ±Hc
  function hOfB(B, c) {
    var lo = -1e7, hi = 1e7;
    for (var i = 0; i < 90; i++) { var m = (lo + hi) / 2, b = c.Bs * Math.tanh(m / c.H0) + MU0 * m; if (b > B) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }
  function xfmr(p) {
    // p: wave ("sine"|"square"|"dc"), V (rms for sine, amplitude for square, value for dc), f, N, A (m²), lc (m), ang (switch angle °),
    //    Br (residual flux density at switch-on, T), Bs, Hc, H0, cycles. No winding resistance: a DC offset of the flux stays.
    var w = 2 * PI * p.f, T0 = p.wave === "dc" ? 0.02 : 1 / p.f, cyc = p.cycles || 3, M = 360 * cyc, dt = T0 / 360, v = [], phi = [], B = [], H = [], im = [], t = [];
    var Vm = p.wave === "sine" ? p.V * Math.SQRT2 : p.V, a0 = (p.ang || 0) * D2R, core = { Bs: p.Bs, H0: p.H0 };
    var vf = function (tt) { if (p.wave === "sine") return Vm * Math.sin(w * tt + a0); if (p.wave === "dc") return p.V; return (((tt * p.f) % 1) < 0.5 ? 1 : -1) * Vm; };
    // square wave: start at the steady-state negative peak (−V/4f) so the flux is symmetrical
    var lam = p.wave === "square" ? -Vm / (4 * p.f) : (p.Br || 0) * p.N * p.A, prev = vf(0);
    for (var i = 0; i <= M; i++) {
      var tt = i * dt, vv = vf(tt);
      if (i > 0) lam += (prev + vv) / 2 * dt;
      prev = vv; t.push(tt); v.push(vv); phi.push(lam / p.N);
    }
    var avg = 0;
    for (var j = M - 360; j < M; j++) avg += phi[j]; avg /= 360;
    var Bpk = 0, ipk = 0, loop = 0;
    for (var k = 0; k <= M; k++) {
      var b = phi[k] / p.A, db = k ? b - phi[k - 1] / p.A : (phi[1] - phi[0]), sgn = db > 0 ? 1 : db < 0 ? -1 : 1;
      var h = hOfB(b, core) + p.Hc * sgn;
      B.push(b); H.push(h); im.push(h * p.lc / p.N);
      if (Math.abs(b) > Bpk) Bpk = Math.abs(b);
      if (Math.abs(im[k]) > ipk) ipk = Math.abs(im[k]);
      if (k > M - 360) loop += (H[k] + H[k - 1]) / 2 * (B[k] - B[k - 1]);
    }
    var Bm = p.wave === "sine" ? Vm / (w * p.N * p.A) : p.wave === "square" ? Vm / (4 * p.f * p.N * p.A) : NaN;
    return { t: t, v: v, phi: phi, B: B, H: H, i: im, Bpk: Bpk, ipk: ipk, Bm: Bm, loopE: loop, offset: avg / p.A };
  }

  // ---------------------------------------------------------------- air gap: flux linkage of a coil of span β in B(θ) = Bm cos θ (or square)
  function gap(p, thr) {
    // p: Bm, l, r, N, beta (deg), shape ("sin"|"sq"), rpm, poles (2)
    var b = p.beta * D2R, lo = thr - b / 2, hi = thr + b / 2, lr = p.l * p.r, lam;
    if (p.shape === "sin") lam = p.N * p.Bm * lr * (Math.sin(hi) - Math.sin(lo));
    else lam = p.N * lr * integ(function (q) { var u = ((q % (2 * PI)) + 2 * PI) % (2 * PI); return (u < PI / 2 || u > 3 * PI / 2) ? p.Bm : -p.Bm; }, lo, hi, 720);
    return lam;
  }
  function gapEmf(p) { var w = 2 * PI * p.rpm / 60 * (p.poles || 2) / 2, f = w / (2 * PI), phiP = 2 * p.Bm * p.l * p.r, kp = Math.sin(p.beta * D2R / 2); return { w: w, f: f, phiP: phiP, kp: kp, Em: w * p.N * phiP * kp, Erms: 4.44 * f * p.N * phiP * kp }; }

  var EMI = { K: K, EPS0: EPS0, MU0: MU0, QI: QI, SL: SL, sliceSum: sliceSum, defaults: defaults, contrib: contrib, gen: gen, wireLoop: wireLoop, xfmr: xfmr, hOfB: hOfB, gap: gap, gapEmf: gapEmf, integ: integ };
  root.EMI = EMI;
  if (typeof module === "object" && module.exports) module.exports = EMI;
  if (typeof document === "undefined") return;

  // =========================================================================== UI helpers
  var MK = root.MK;
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var T = function (s, d) { return MK ? MK.texStr(s, d) : s; };
  var SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  function sci(x, s) {
    if (x === null || x === undefined || !isFinite(x)) return "—";
    if (x === 0) return "0";
    var a = Math.abs(x); s = s || 4;
    if (a >= 1e-2 && a < 1e5) return (+x.toPrecision(s)).toString().replace("-", "−");
    var e = Math.floor(Math.log10(a)), m = x / Math.pow(10, e);
    return (+m.toPrecision(s)).toString().replace("-", "−") + "×10" + String(e).split("").map(function (c) { return SUP[c] || c; }).join("");
  }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function narrow(box) { return (box.clientWidth || window.innerWidth) < 560; }
  function onWidth(box, draw) { var was = narrow(box); window.addEventListener("resize", function () { if (narrow(box) !== was) { was = !was; draw(); } }); }
  function chips(list, key, cur) { return '<div class="lap-chips" role="group">' + list.map(function (q) { return '<button type="button" class="lap-chip' + (q[0] === cur ? " on" : "") + '" data-' + key + '="' + q[0] + '">' + esc(q[1]) + "</button>"; }).join("") + "</div>"; }
  function slider(k, label, min, max, step, val, unit) {
    return '<label class="lap-row cl-sl emi-sl"><span class="lap-lbl">' + esc(label) + (unit ? " (" + esc(unit) + ")" : "") + '</span><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(label) + '"><output></output></label>';
  }
  function bindSliders(box, st, draw) {
    $$("input[data-k]", box).forEach(function (r) {
      var o = r.parentNode.querySelector("output"); o.textContent = r.value;
      r.addEventListener("input", function () { st[r.getAttribute("data-k")] = +r.value; o.textContent = r.value; draw(); });
    });
  }
  function setSlider(box, k, v) { var r = box.querySelector('input[data-k="' + k + '"]'); if (r) { r.value = v; r.parentNode.querySelector("output").textContent = v; } }
  function setOn(box, key, val) { $$("[data-" + key + "]", box).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-" + key) === val); }); }
  function row(l, v, cls) { return '<div class="emi-r' + (cls ? " " + cls : "") + '"><b>' + l + "</b><span>" + v + "</span></div>"; }
  function arrowSvg(x1, y1, x2, y2, cls, w) {
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (L < 1.5) return "";
    var ux = dx / L, uy = dy / L, h = Math.min(11, Math.max(5, L * 0.35)) * (w || 1), hw = h * 0.45, bx = x2 - ux * h, by = y2 - uy * h;
    return '<g class="emi-ar ' + cls + '"><line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (x2 - ux * h * 0.6).toFixed(1) + '" y2="' + (y2 - uy * h * 0.6).toFixed(1) + '" style="stroke-width:' + (2 * (w || 1)).toFixed(1) + 'px"/><polygon points="' + x2.toFixed(1) + "," + y2.toFixed(1) + " " + (bx - uy * hw).toFixed(1) + "," + (by + ux * hw).toFixed(1) + " " + (bx + uy * hw).toFixed(1) + "," + (by - ux * hw).toFixed(1) + '"/></g>';
  }

  // =========================================================================== 1. i(t) → q(t)
  function initQI(box) {
    var st = { p: QI[box.dataset.preset] ? box.dataset.preset : "ramp", t: 0.6 };
    st.C = QI[st.p].C;
    box.innerHTML = chips(Object.keys(QI).map(function (k) { return [k, QI[k].n]; }), "p", st.p) +
      slider("t", "เวลาที่อินทิเกรตถึง (สัดส่วนของช่วงกราฟ)", 0.02, 1, 0.01, st.t) + slider("C", "ตัวเก็บประจุ C", 1, 5000, 1, st.C, "mF") +
      '<div class="emi-p1"></div><div class="emi-p2"></div><div class="emi-info"></div>';
    var p1 = box.querySelector(".emi-p1"), p2 = box.querySelector(".emi-p2"), info = box.querySelector(".emi-info");
    function draw() {
      var P = QI[st.p], te = st.t * P.T, nw = narrow(box), W = nw ? 420 : 700;
      var F = P.F || function (tt) { return integ(P.f, 0, tt, 600); };
      var cur = MK.sample(P.f, 0, P.T, 600), area = MK.sample(P.f, 0, te, 300), q = MK.sample(F, 0, P.T, 300), qv = F(te);
      p1.innerHTML = MK.plot({ w: W, h: nw ? 210 : 190, xmin: 0, xmax: P.T, series: [{ pts: area, color: "var(--accent)", fill: 0.25, width: 0.1 }, { pts: cur, color: "var(--accent)" }], vlines: [{ x: te, label: "t = " + sci(te, 3) + " s" }], xlabel: "t (s)", ylabel: "i(t) (A) · พื้นที่แรเงา = ประจุที่ไหลผ่าน", id: MK.uid("qi1"), label: "กราฟกระแส i(t) พื้นที่ใต้กราฟคือประจุ" });
      p2.innerHTML = MK.plot({ w: W, h: nw ? 190 : 170, xmin: 0, xmax: P.T, series: [{ pts: q, color: "var(--signal)" }], marks: [{ x: te, y: qv, color: "var(--signal)" }], vlines: [{ x: te }], xlabel: "t (s)", ylabel: "q(t) = ∫ i dt (C)", id: MK.uid("qi2"), label: "กราฟประจุสะสม q(t)" });
      var Cf = st.C * 1e-3;
      info.innerHTML = '<div class="lap-eq">' + T(P.tex + "\\quad\\Rightarrow\\quad " + P.qtex, true) + "</div>" +
        '<div class="emi-grid">' + row("ประจุที่ผ่านถึง t", "<b>q = " + sci(qv, 4) + " C</b>", "emi-key") + row("กระแสเฉลี่ย q/t", sci(qv / te, 4) + " A") +
        row("ถ้าประจุนี้เข้า C = " + st.C + " mF", "v_C = q/C = " + sci(qv / Cf, 4) + " V") + row("พลังงานใน C", "½ q²/C = " + sci(qv * qv / (2 * Cf), 4) + " J") + "</div>" +
        '<p class="lap-help">พื้นที่ส่วนที่ i ติดลบหักออกจากประจุสะสม (ประจุไหลกลับ) ลองเลือกกราฟไซน์แล้วลากให้ครบหนึ่งคาบ ประจุสุทธิจะกลับเป็นศูนย์</p>';
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (!b) return; st.p = b.getAttribute("data-p"); st.C = QI[st.p].C; setSlider(box, "C", st.C); setOn(box, "p", st.p); draw(); });
    bindSliders(box, st, draw); onWidth(box, draw); draw();
  }

  // =========================================================================== 2. slicing lab
  function isBzOut(S, res) { return S.kind === "B" && Math.abs(res.sum[2]) > 0.95 * norm(res.sum); }
  function proj(v) { return [v[0] + 0.42 * v[2], v[1] + 0.26 * v[2]]; } // oblique view: z toward viewer goes right-up
  function initSlice(box) {
    var only = (box.dataset.only || "").split(",").filter(function (k) { return SL[k]; });
    var keys = only.length ? only : Object.keys(SL);
    var st = { key: SL[box.dataset.preset] ? box.dataset.preset : keys[0], n: +(box.dataset.n || 8), stack: false, comp: true, p: {} };
    st.stack = !!SL[st.key].rings;
    keys.forEach(function (k) { st.p[k] = defaults(SL[k]); });
    function shell() {
      var S = SL[st.key];
      box.innerHTML = (keys.length > 1 ? chips(keys.map(function (k) { return [k, SL[k].n]; }), "key", st.key) : '<p class="emi-title"><b>' + esc(S.n) + "</b></p>") +
        slider("n", "จำนวนชิ้นที่หั่น n", 1, 120, 1, st.n) +
        S.ctl.map(function (c) { return slider(c[0], c[1], c[2], c[3], c[4], st.p[st.key][c[0]], c[6]); }).join("") +
        '<div class="lap-row emi-tg"><label><input type="checkbox" data-o="stack"' + (st.stack ? " checked" : "") + '> ต่อลูกศรหัวต่อหาง (เห็นการรวม)</label>' + (S.kind === "V" ? "" : '<label><input type="checkbox" data-o="comp"' + (st.comp ? " checked" : "") + "> แสดงองค์ประกอบที่หักล้างกัน</label>") + "</div>" +
        '<div class="emi-geo"></div><div class="emi-info"></div>';
      $$("input[data-k]", box).forEach(function (r) {
        var o = r.parentNode.querySelector("output"), k = r.getAttribute("data-k"); o.textContent = r.value;
        r.addEventListener("input", function () { if (k === "n") st.n = +r.value; else st.p[st.key][k] = +r.value; o.textContent = r.value; draw(); });
      });
      draw();
    }
    function draw() {
      var S = SL[st.key], p = st.p[st.key], n = st.n, res = sliceSum(st.key, p, n), nw = narrow(box), W = nw ? 420 : 700, H = nw ? 330 : 360, isB = S.kind === "B";
      // tiny round-off components (e.g. 1e-14 of a cancelled sum) print as 0
      var snap = function (v) { var m = norm(v); return v.map(function (c) { return Math.abs(c) < 1e-9 * m ? 0 : c; }); };
      if (S.kind !== "V") { res.sum = snap(res.sum); res.exact = snap(res.exact); }
      var geo = box.querySelector(".emi-geo"), info = box.querySelector(".emi-info");
      // bounding box in projected coords
      var pts = [proj(res.P)];
      S.src(p).forEach(function (s) {
        if (s.t === "seg") pts.push(proj(s.a), proj(s.b));
        else if (s.t === "ring" || s.t === "disk") pts.push(proj([0, s.r, 0]), proj([0, -s.r, 0]), proj([0, 0, s.r]), proj([0, 0, -s.r]));
        else if (s.t === "arc") pts.push([-s.r, -s.r], [s.r, s.r]);
        else if (s.t === "sol") pts.push(proj([-s.l / 2, s.a, 0]), proj([s.l / 2, -s.a, 0]), proj([s.l / 2, 0, s.a]), proj([-s.l / 2, 0, -s.a]));
      });
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      var bound = function () { x0 = Infinity; x1 = -Infinity; y0 = Infinity; y1 = -Infinity; pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); };
      bound();
      var span = Math.max(x1 - x0, y1 - y0, 0.05);
      // arrow scale: the resultant is about half the size of the drawing; its tip (and the stacked chain) must stay in view
      var sumV0 = S.kind === "V" ? res.sum : norm(res.sum), Lr = span * 0.5, kArrow = sumV0 > 0 ? Lr / sumV0 : 0;
      if (S.kind !== "V" && !(isBzOut(S, res))) {
        var tipP = res.P.slice(); pts.push(proj(add(tipP, sc(res.sum, kArrow))));
        if (st.stack) res.parts.forEach(function (c) { tipP = add(tipP, sc(c, kArrow)); pts.push(proj(tipP)); });
        bound();
      }
      span = Math.max(x1 - x0, y1 - y0, 0.05);
      var pad = span * 0.16;
      x0 -= pad; x1 += pad; y0 -= pad * 0.8; y1 += pad * 0.8;
      if (S.kind === "V" || isBzOut(S, res)) y1 += span * 0.35; // room for the stacked bar at the top
      var s = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - s * (x1 - x0)) / 2, oy = (H - s * (y1 - y0)) / 2;
      var X = function (q) { return ox + (q[0] - x0) * s; }, Y = function (q) { return H - oy - (q[1] - y0) * s; };
      var g = ['<rect class="emi-bg" x="0" y="0" width="' + W + '" height="' + H + '" rx="8"/>'];
      // axis through P / source
      g.push('<line class="emi-axis" x1="0" y1="' + Y([0, 0]).toFixed(1) + '" x2="' + W + '" y2="' + Y([0, 0]).toFixed(1) + '"/>');
      var srcCls = isB ? "emi-cur" : "emi-chg";
      S.src(p).forEach(function (sh) {
        if (sh.t === "seg") { var a = proj(sh.a), b = proj(sh.b); g.push('<line class="' + srcCls + '" x1="' + X(a).toFixed(1) + '" y1="' + Y(a).toFixed(1) + '" x2="' + X(b).toFixed(1) + '" y2="' + Y(b).toFixed(1) + '"/>'); if (sh.cur) g.push(arrowSvg(X(a) + (X(b) - X(a)) * 0.82, Y(a), X(a) + (X(b) - X(a)) * 0.95, Y(b), "emi-ia", 1.1)); }
        else if (sh.t === "ring" || sh.t === "disk") {
          var d = "", N = 72; for (var i = 0; i <= N; i++) { var f = 2 * PI * i / N, q = proj([0, sh.r * Math.cos(f), sh.r * Math.sin(f)]); d += (i ? "L" : "M") + X(q).toFixed(1) + " " + Y(q).toFixed(1); }
          g.push('<path class="' + (sh.t === "disk" ? "emi-disk" : srcCls + " emi-ring") + '" d="' + d + 'Z"/>');
        } else if (sh.t === "arc") {
          var d2 = "", M = 60; for (var j = 0; j <= M; j++) { var f2 = sh.a0 + (sh.a1 - sh.a0) * j / M, q2 = [sh.r * Math.cos(f2), sh.r * Math.sin(f2)]; d2 += (j ? "L" : "M") + X(q2).toFixed(1) + " " + Y(q2).toFixed(1); }
          g.push('<path class="' + srcCls + ' emi-ring" d="' + d2 + '"/>');
        } else if (sh.t === "sol") {
          for (var c = 0; c < 14; c++) { var xc = -sh.l / 2 + sh.l * (c + 0.5) / 14, dd = ""; for (var u = 0; u <= 40; u++) { var fu = 2 * PI * u / 40, qq = proj([xc, sh.a * Math.cos(fu), sh.a * Math.sin(fu)]); dd += (u ? "L" : "M") + X(qq).toFixed(1) + " " + Y(qq).toFixed(1); } g.push('<path class="emi-cur emi-ring emi-thin" d="' + dd + '"/>'); }
        }
      });
      // pieces
      var P = res.P, Pp = proj(P), maxC = 0, sumV = S.kind === "V" ? res.sum : norm(res.sum);
      res.parts.forEach(function (c) { maxC = Math.max(maxC, S.kind === "V" ? Math.abs(c) : norm(c)); });
      var showEach = n <= 40, kPiece = kArrow;
      if (!st.stack && maxC > 0 && kPiece * maxC < Lr * 0.35) kPiece = Math.min(Lr * 0.35 / maxC, kArrow * n); // keep single pieces visible
      var outZ = isB && Math.abs(res.sum[2]) > 0.95 * norm(res.sum);
      res.list.forEach(function (pc, i) {
        var q = proj(pc.s);
        if (pc.ring != null && S.rings) {
          if (n <= 30 || i % Math.ceil(n / 30) === 0) {
            var cx = S.sol ? pc.s[0] : 0, dd = ""; for (var u = 0; u <= 48; u++) { var fu = 2 * PI * u / 48, qq = proj([cx, pc.ring * Math.cos(fu), pc.ring * Math.sin(fu)]); dd += (u ? "L" : "M") + X(qq).toFixed(1) + " " + Y(qq).toFixed(1); }
            g.push('<path class="emi-piece-ring" d="' + dd + '"/>');
          }
        } else g.push('<circle class="emi-piece ' + (isB ? "b" : "e") + '" cx="' + X(q).toFixed(1) + '" cy="' + Y(q).toFixed(1) + '" r="' + (n > 60 ? 2 : 3.2) + '"/>');
        if (showEach && i < 40 && !pc.ring) g.push('<line class="emi-rline" x1="' + X(q).toFixed(1) + '" y1="' + Y(q).toFixed(1) + '" x2="' + X(Pp).toFixed(1) + '" y2="' + Y(Pp).toFixed(1) + '"/>');
      });
      if (S.kind === "V") {
        // stacked bars: each piece adds a little scalar
        var bw = Math.min(W * 0.5, 260), bx = W - bw - 14, by = 18, bh = 16, acc = 0, tot = Math.max(res.sum, res.exact) || 1;
        g.push('<text class="emi-tx" x="' + bx + '" y="' + (by - 4) + '">V = Σ k dq / r (สเกลาร์ ต่อกันเป็นแถบ)</text>');
        res.parts.forEach(function (c, i) { var w0 = bw * acc / tot, w1 = bw * c / tot; g.push('<rect class="emi-bar ' + (i % 2 ? "o" : "e") + '" x="' + (bx + w0).toFixed(1) + '" y="' + by + '" width="' + Math.max(0.6, w1).toFixed(1) + '" height="' + bh + '"/>'); acc += c; });
        g.push('<line class="emi-exl" x1="' + (bx + bw * res.exact / tot).toFixed(1) + '" y1="' + (by - 3) + '" x2="' + (bx + bw * res.exact / tot).toFixed(1) + '" y2="' + (by + bh + 3) + '"/>');
        g.push('<circle class="emi-P" cx="' + X(Pp).toFixed(1) + '" cy="' + Y(Pp).toFixed(1) + '" r="5"/><text class="emi-tx b" x="' + (X(Pp) + 8).toFixed(1) + '" y="' + (Y(Pp) - 8).toFixed(1) + '">P</text>');
      } else {
        var start = [P[0], P[1], P[2]];
        res.parts.forEach(function (c, i) {
          if (!st.stack && !showEach) return;
          if (outZ) return;
          var kk = st.stack ? kArrow : kPiece, a = st.stack ? start : P, b = add(a, sc(c, kk)), A = proj(a), B = proj(b);
          g.push(arrowSvg(X(A), Y(A), X(B), Y(B), "emi-d", 0.7));
          if (st.comp && !st.stack && i < 40) {
            var along = sc(res.sum, norm(res.sum) > 0 ? (c[0] * res.sum[0] + c[1] * res.sum[1] + c[2] * res.sum[2]) / Math.pow(norm(res.sum), 2) : 0), perp = sub(c, along);
            if (norm(perp) > 1e-3 * norm(c)) { var Q2 = proj(add(P, sc(perp, kk))); g.push(arrowSvg(X(proj(P)), Y(proj(P)), X(Q2), Y(Q2), "emi-perp", 0.5)); }
          }
          if (st.stack) start = b;
        });
        if (outZ) {
          // B out of the page: show ⊙ and a stacked bar of contributions
          var bw2 = Math.min(W * 0.5, 260), bx2 = W - bw2 - 14, acc2 = 0, tot2 = Math.max(Math.abs(res.sum[2]), Math.abs(res.exact[2])) || 1;
          g.push('<text class="emi-tx" x="' + bx2 + '" y="14">B = Σ dB (ทุกชิ้นชี้ออกจากจอ ⊙ บวกกันตรง ๆ)</text>');
          res.parts.forEach(function (c, i) { var w1 = bw2 * Math.abs(c[2]) / tot2; g.push('<rect class="emi-bar ' + (i % 2 ? "o" : "e") + '" x="' + (bx2 + bw2 * acc2 / tot2).toFixed(1) + '" y="18" width="' + Math.max(0.6, w1).toFixed(1) + '" height="16"/>'); acc2 += Math.abs(c[2]); });
          g.push('<line class="emi-exl" x1="' + (bx2 + bw2 * Math.abs(res.exact[2]) / tot2).toFixed(1) + '" y1="15" x2="' + (bx2 + bw2 * Math.abs(res.exact[2]) / tot2).toFixed(1) + '" y2="37"/>');
          g.push('<circle class="emi-dotout" cx="' + X(Pp).toFixed(1) + '" cy="' + Y(Pp).toFixed(1) + '" r="9"/><circle class="emi-dotin" cx="' + X(Pp).toFixed(1) + '" cy="' + Y(Pp).toFixed(1) + '" r="2.6"/>');
        } else {
          var E = proj(add(P, sc(res.sum, kArrow)));
          g.push(arrowSvg(X(Pp), Y(Pp), X(E), Y(E), "emi-res", 1.35));
        }
        g.push('<circle class="emi-P" cx="' + X(Pp).toFixed(1) + '" cy="' + Y(Pp).toFixed(1) + '" r="4.5"/><text class="emi-tx b" x="' + (X(Pp) + 9).toFixed(1) + '" y="' + (Y(Pp) + 16).toFixed(1) + '">P</text>');
      }
      geo.innerHTML = '<svg class="emi-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(S.n) + ' หั่นเป็น ' + n + ' ชิ้นแล้วรวมผลที่จุด P">' + g.join("") + "</svg>";
      // read-outs
      var unit = S.kind === "E" ? "N/C" : S.kind === "V" ? "V" : "T", val, ex, err;
      if (S.kind === "V") { val = res.sum; ex = res.exact; }
      else { val = norm(res.sum); ex = norm(res.exact); }
      err = ex ? (val - ex) / ex * 100 : 0;
      var tbl = "";
      if (S.kind !== "V") {
        tbl = '<div class="table-wrap"><table class="lap-pt"><thead><tr><th>ชิ้น</th><th>ตำแหน่งชิ้น</th><th>' + (isB ? "I·dl" : "dq") + "</th><th>r ถึง P</th><th>" + (isB ? "dB" : "dE") + " (x, y, z)</th></tr></thead><tbody>" +
          res.list.slice(0, Math.min(5, n)).map(function (pc, i) { var c = res.parts[i]; return "<tr><td>" + (i + 1) + "</td><td>(" + pc.s.map(function (v) { return sci(v, 3); }).join(", ") + ")</td><td>" + sci(isB && !S.sol ? pc.w * (pc.ds || 0) : pc.w, 3) + "</td><td>" + sci(pc.ring != null && S.rings ? hyp(P[0] - (S.sol ? pc.s[0] : 0), pc.ring) : norm(sub(P, pc.s)), 3) + "</td><td>(" + c.map(function (v) { return sci(v, 3); }).join(", ") + ")</td></tr>"; }).join("") +
          (n > 5 ? '<tr><td colspan="5">… อีก ' + (n - 5) + " ชิ้น</td></tr>" : "") + "</tbody></table></div>";
      }
      info.innerHTML = '<div class="lap-eq">' + T(S.tex, true) + "</div>" +
        '<div class="emi-grid">' + row("รวม " + n + " ชิ้น (ผลบวกรีมันน์)", (S.kind === "V" ? sci(val, 5) : "(" + res.sum.map(function (v) { return sci(v, 4); }).join(", ") + ")") + " " + unit) +
        row("ค่าจากอินทิกรัล (n → ∞)", "<b>" + (S.kind === "V" ? sci(ex, 5) : "(" + res.exact.map(function (v) { return sci(v, 4); }).join(", ") + ")") + " " + unit + "</b>", "emi-key") +
        row("ขนาด: ผลรวม / ค่าจริง", sci(val, 5) + " / " + sci(ex, 5) + " " + unit) + row("ผิดไป", (Math.abs(err) < 1e-6 ? "0" : sci(err, 3)) + PC) + "</div>" + tbl +
        '<p class="lap-help">' + (n < 6 ? "ลองลากจำนวนชิ้นให้มากขึ้น ผลรวมจะเข้าใกล้ค่าจากอินทิกรัล นี่คือนิยามของอินทิกรัลจำกัดเขต" : S.kind === "V" ? "ศักย์เป็นสเกลาร์ แต่ละชิ้นบวกกันได้เลย ไม่ต้องแยกองค์ประกอบ จึงมักง่ายกว่าหาสนามโดยตรง" : "เส้นประสีเทาคือเวกเตอร์ R จากชิ้นประจุไปยัง P ลูกศรเส้นประสีม่วงคือองค์ประกอบที่ตั้งฉากกับผลรวม ซึ่งหักล้างกันเป็นคู่ ๆ") + "</p>";
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-key]"); if (b) { st.key = b.getAttribute("data-key"); st.stack = !!SL[st.key].rings; shell(); } });
    box.addEventListener("change", function (e) { var o = e.target.getAttribute && e.target.getAttribute("data-o"); if (o) { st[o] = e.target.checked; draw(); } });
    onWidth(box, draw); shell();
  }

  // =========================================================================== 3. generator / moving loop
  function initGen(box) {
    var st = { mode: box.dataset.mode === "wire" ? "wire" : "coil", N: 100, B: 0.5, A: 0.02, rpm: 3000, t: 0, run: false, I: 100, a: 0.1, b: 0.2, v: 2, x: 0.05 };
    function shell() {
      box.innerHTML = chips([["coil", "ขดลวดหมุนในสนาม (เครื่องกำเนิด)"], ["wire", "ขดสี่เหลี่ยมเคลื่อนออกจากลวดยาว"]], "mode", st.mode) +
        (st.mode === "coil" ? slider("N", "จำนวนรอบ N", 1, 300, 1, st.N) + slider("B", "ความหนาแน่นฟลักซ์ B", 0.05, 1.5, 0.05, st.B, "T") + slider("A", "พื้นที่ขด A", 0.002, 0.05, 0.001, st.A, "m²") + slider("rpm", "ความเร็วรอบ", 300, 3600, 30, st.rpm, "rpm") + slider("t", "เวลา (องศาไฟฟ้า)", 0, 720, 1, st.t, "°") :
          slider("I", "กระแสในลวดยาว I", 10, 500, 10, st.I, "A") + slider("a", "ความกว้างขด (ตามแนวรัศมี) a", 0.02, 0.3, 0.01, st.a, "m") + slider("b", "ความยาวขด (ขนานลวด) b", 0.05, 0.5, 0.01, st.b, "m") + slider("v", "ความเร็วเคลื่อนออก v", 0.5, 10, 0.5, st.v, "m/s") + slider("x", "ระยะขอบใกล้ x", 0.01, 0.5, 0.005, st.x, "m")) +
        (st.mode === "coil" ? '<div class="lap-row"><button type="button" class="btn btn-ghost btn-sm" data-act="run">▶ เล่น / หยุด</button></div>' : "") +
        '<div class="emi-gen-top"><div class="emi-geo"></div><div class="emi-p1"></div></div><div class="emi-info"></div>';
      bindSliders(box, st, draw); draw();
    }
    var raf = null;
    function tick() { if (!st.run) { raf = null; return; } st.t = (st.t + 2) % 720; setSlider(box, "t", st.t); draw(); raf = requestAnimationFrame(tick); }
    function draw() {
      var geo = box.querySelector(".emi-geo"), p1 = box.querySelector(".emi-p1"), info = box.querySelector(".emi-info"), nw = narrow(box), W = nw ? 420 : 470;
      if (st.mode === "coil") {
        var g = gen(st), th = st.t * D2R, cx = 120, cy = 110, R = 70;
        var s = '<svg class="emi-svg" viewBox="0 0 240 220" role="img" aria-label="ขดลวดหมุนระหว่างขั้วแม่เหล็ก มุม ' + Math.round(st.t % 360) + ' องศา">' +
          '<rect class="emi-bg" x="0" y="0" width="240" height="220" rx="8"/><rect class="emi-pole n" x="6" y="40" width="34" height="140" rx="4"/><rect class="emi-pole s" x="200" y="40" width="34" height="140" rx="4"/>' +
          '<text class="emi-tx b" x="23" y="115" text-anchor="middle">N</text><text class="emi-tx b" x="217" y="115" text-anchor="middle">S</text>';
        for (var k = 0; k < 4; k++) s += arrowSvg(46, 62 + k * 32, 194, 62 + k * 32, "emi-bfield", 0.6);
        var ux = Math.sin(th), uy = Math.cos(th); // coil plane edge-on, normal at angle θ from B (x-axis)
        s += '<line class="emi-coil" x1="' + (cx - R * ux).toFixed(1) + '" y1="' + (cy - R * uy).toFixed(1) + '" x2="' + (cx + R * ux).toFixed(1) + '" y2="' + (cy + R * uy).toFixed(1) + '"/>';
        s += arrowSvg(cx, cy, cx + 55 * Math.cos(th), cy - 55 * Math.sin(th), "emi-normal", 0.9) + '<text class="emi-tx" x="' + (cx + 64 * Math.cos(th)).toFixed(1) + '" y="' + (cy - 64 * Math.sin(th) + 4).toFixed(1) + '" text-anchor="middle">n̂</text>';
        s += '<text class="emi-tx" x="120" y="212" text-anchor="middle">θ = ωt = ' + Math.round(st.t % 360) + "°</text></svg>";
        geo.innerHTML = s;
        var T0 = 1 / g.f, tt = st.t / 360 * T0;
        var ph = MK.sample(function (u) { return g.Phim * Math.cos(g.w * u); }, 0, 2 * T0, 400), e = MK.sample(function (u) { return g.Em * Math.sin(g.w * u); }, 0, 2 * T0, 400);
        var sP = g.Em / g.Phim / 1.1;
        p1.innerHTML = MK.plot({ w: W, h: 220, xmin: 0, xmax: 2 * T0, ymin: -g.Em * 1.15, ymax: g.Em * 1.15, series: [{ pts: ph.map(function (q) { return [q[0], q[1] * sP]; }), color: "var(--signal)", dash: "6 4" }, { pts: e, color: "var(--accent)" }], vlines: [{ x: tt }], marks: [{ x: tt, y: g.Em * Math.sin(g.w * tt), color: "var(--accent)" }, { x: tt, y: g.Phim * Math.cos(g.w * tt) * sP, color: "var(--signal)", open: true }], xlabel: "t (s)", ylabel: "e(t) (V) · Φ(t) ประ (สเกลย่อ)", id: MK.uid("gn"), label: "ฟลักซ์ผ่านขดและแรงเคลื่อนไฟฟ้าเหนี่ยวนำตามเวลา" });
        info.innerHTML = '<div class="lap-eq">' + T("\\Phi(t)=BA\\cos\\omega t\\quad\\Rightarrow\\quad e=-N\\frac{d\\Phi}{dt}=NBA\\omega\\sin\\omega t", true) + "</div>" +
          '<div class="emi-grid">' + row("ω = 2π·rpm/60", sci(g.w, 4) + " rad/s · f = " + sci(g.f, 4) + " Hz") + row("Φ_max = BA", sci(g.Phim, 4) + " Wb") + row("E_max = NBAω", "<b>" + sci(g.Em, 4) + " V</b>", "emi-key") +
          row("E_rms = E_max/√2", sci(g.Erms, 4) + " V") + row("สูตรหม้อแปลง 4.44 f N Φ_max", sci(g.e444, 4) + " V") + row("ตอนนี้", "Φ = " + sci(g.Phim * Math.cos(g.w * tt), 3) + " Wb · e = " + sci(g.Em * Math.sin(g.w * tt), 4) + " V") + "</div>" +
          '<p class="lap-help">สังเกต: ตอนที่ระนาบขดตั้งฉากกับ B (θ = 0°) ฟลักซ์มากที่สุดแต่ e = 0 เพราะฟลักซ์กำลังจะหยุดเพิ่ม ตอนที่ θ = 90° ฟลักซ์เป็นศูนย์แต่เปลี่ยนเร็วที่สุด e จึงสูงสุด</p>';
      } else {
        var wl = wireLoop(st, st.x), xs = MK.sample(function (x) { return wireLoop(st, x).emf; }, 0.005, 0.5, 300), fs = MK.sample(function (x) { return wireLoop(st, x).Phi; }, 0.005, 0.5, 300);
        var gs = '<svg class="emi-svg" viewBox="0 0 240 220" role="img" aria-label="ลวดยาวมีกระแส และขดสี่เหลี่ยมห่างออกไป x"><rect class="emi-bg" x="0" y="0" width="240" height="220" rx="8"/>' +
          '<line class="emi-cur" x1="20" y1="10" x2="20" y2="210"/>' + arrowSvg(20, 150, 20, 60, "emi-ia", 1) + '<text class="emi-tx" x="28" y="30">I</text>';
        var sx = 180 / 0.8, lx = 20 + st.x * sx, lw = st.a * sx, lh = Math.min(170, st.b * sx * 1.2);
        for (var q = 0; q < 7; q++) { var xx = 34 + q * 28; gs += '<text class="emi-tx emi-x" x="' + xx + '" y="' + (40 + (q % 2) * 130) + '" text-anchor="middle">⊗</text>'; }
        gs += '<rect class="emi-loop" x="' + lx.toFixed(1) + '" y="' + (110 - lh / 2).toFixed(1) + '" width="' + lw.toFixed(1) + '" height="' + lh.toFixed(1) + '"/>' + arrowSvg(lx + lw + 4, 110, lx + lw + 34, 110, "emi-normal", 0.8) + '<text class="emi-tx" x="' + (lx + lw + 18).toFixed(1) + '" y="104" text-anchor="middle">v</text>' +
          '<text class="emi-tx" x="' + (lx + lw / 2).toFixed(1) + '" y="' + (110 + lh / 2 + 14).toFixed(1) + '" text-anchor="middle">a</text><text class="emi-tx" x="' + ((20 + lx) / 2).toFixed(1) + '" y="125" text-anchor="middle">x</text></svg>';
        geo.innerHTML = gs;
        var big = Math.max.apply(null, xs.map(function (q) { return q[1]; }));
        p1.innerHTML = MK.plot({ w: W, h: 220, xmin: 0, xmax: 0.5, ymin: 0, ymax: Math.min(big, wireLoop(st, 0.01).emf) * 1.1, series: [{ pts: xs, color: "var(--accent)" }], vlines: [{ x: st.x, label: "x = " + st.x + " m" }], marks: [{ x: st.x, y: wl.emf, color: "var(--accent)" }], xlabel: "x (m)", ylabel: "ℰ (V) ขณะเคลื่อนที่ด้วยความเร็ว v", id: MK.uid("wl"), label: "แรงเคลื่อนไฟฟ้าเหนี่ยวนำเทียบกับระยะห่าง" });
        info.innerHTML = '<div class="lap-eq">' + T("\\Phi=\\int_x^{x+a}\\frac{\\mu_0 I}{2\\pi r}\\,b\\,dr=\\frac{\\mu_0 I b}{2\\pi}\\ln\\frac{x+a}{x},\\qquad \\mathcal{E}=-\\frac{d\\Phi}{dt}=\\frac{\\mu_0 I b}{2\\pi}\\cdot\\frac{a\\,v}{x(x+a)}", true) + "</div>" +
          '<div class="emi-grid">' + row("ฟลักซ์ผ่านขดตอนนี้", sci(wl.Phi, 4) + " Wb") + row("ℰ ตอนนี้", "<b>" + sci(wl.emf, 4) + " V</b>", "emi-key") + row("ทิศกระแสเหนี่ยวนำ", "ตามเข็มนาฬิกา (สร้าง B ⊗ ชดเชยฟลักซ์ที่ลดลง ตามกฎของเลนซ์)") + "</div>";
        void fs;
      }
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mode]"); if (b) { st.mode = b.getAttribute("data-mode"); st.run = false; shell(); return; }
      var r = e.target.closest('[data-act="run"]'); if (r) { st.run = !st.run; if (st.run && !raf) raf = requestAnimationFrame(tick); }
    });
    onWidth(box, draw); shell();
  }

  // =========================================================================== 4. transformer core lab
  var XP = {
    sine: { n: L("ไซน์ 230 V ปกติ"), wave: "sine", V: 230, f: 50, N: 350, A: 25, ang: 90, Br: 0, tau: 0 },
    inrush: { n: L("สับสวิตช์ตอนแรงดันผ่านศูนย์"), wave: "sine", V: 230, f: 50, N: 350, A: 25, ang: 0, Br: 0, tau: 0 },
    sat: { n: L("แรงดันสูงเกิน / ความถี่ต่ำ"), wave: "sine", V: 300, f: 40, N: 350, A: 25, ang: 90, Br: 0, tau: 0 },
    square: { n: L("คลื่นสี่เหลี่ยมจากอินเวอร์เตอร์ (แกนเฟอร์ไรต์)"), wave: "square", V: 48, f: 20000, N: 20, A: 1.0, ang: 0, Br: 0, tau: 0, Bs: 0.4, Hc: 15, lc: 0.08 },
    dc: { n: L("จ่ายไฟ DC เข้าหม้อแปลง"), wave: "dc", V: 12, f: 50, N: 350, A: 25, ang: 0, Br: 0, tau: 0 }
  };
  function initXfmr(box) {
    var st = { k: XP[box.dataset.preset] ? box.dataset.preset : "sine", Bs: 1.6, Hc: 40, lc: 0.4 };
    function load(k) { var x = XP[k]; st.k = k; ["wave", "V", "f", "N", "A", "ang", "Br"].forEach(function (q) { st[q] = x[q]; }); st.Bs = x.Bs || 1.6; st.Hc = x.Hc || 40; st.lc = x.lc || 0.4; }
    load(st.k);
    function shell() {
      box.innerHTML = chips(Object.keys(XP).map(function (k) { return [k, XP[k].n]; }), "k", st.k) +
        slider("V", st.wave === "sine" ? L("แรงดัน V (rms)") : st.wave === "dc" ? L("แรงดัน DC") : L("แอมพลิจูด ±V"), 1, st.wave === "square" ? 400 : 400, 1, st.V, "V") +
        (st.wave === "dc" ? "" : slider("f", L("ความถี่ f"), st.wave === "square" ? 1000 : 10, st.wave === "square" ? 100000 : 400, st.wave === "square" ? 1000 : 1, st.f, "Hz")) +
        slider("N", L("จำนวนรอบขดปฐมภูมิ N"), 2, 1000, 1, st.N) + slider("A", L("พื้นที่หน้าตัดแกน A"), 0.2, 60, 0.1, st.A, "cm²") +
        (st.wave === "sine" ? slider("ang", L("มุมแรงดันตอนสับสวิตช์"), 0, 180, 5, st.ang, "°") + slider("Br", L("ฟลักซ์ค้าง B_r ตอนเริ่ม"), -1.2, 1.2, 0.05, st.Br, "T") : "") +
        '<div class="emi-p1"></div><div class="emi-xrow"><div class="emi-p2"></div><div class="emi-p3"></div></div><div class="emi-info"></div>';
      bindSliders(box, st, draw); draw();
    }
    function draw() {
      var nw = narrow(box), W = nw ? 420 : 700, W2 = nw ? 420 : 345;
      var cyc = st.wave === "dc" ? 10 : 3;
      var r = xfmr({ wave: st.wave, V: st.V, f: st.wave === "dc" ? 50 : st.f, N: st.N, A: st.A * 1e-4, lc: st.lc, ang: st.ang, Br: st.Br || 0, Bs: st.Bs, Hc: st.Hc, H0: 60, tau: 0, cycles: cyc });
      var t = r.t, ms = st.wave === "square" ? 1e6 : 1e3, tu = st.wave === "square" ? "μs" : "ms";
      var p1 = box.querySelector(".emi-p1");
      var vmax = Math.max.apply(null, r.v.map(Math.abs)) || 1, Bmx = Math.max(r.Bpk, st.Bs * 1.1);
      var vs = t.map(function (x, i) { return [x * ms, r.v[i] / vmax * Bmx]; }), bs = t.map(function (x, i) { return [x * ms, Math.max(-4, Math.min(4, r.B[i]))]; });
      p1.innerHTML = MK.plot({ w: W, h: 200, xmin: 0, xmax: t[t.length - 1] * ms, ymin: -Math.min(4, Bmx) * 1.15, ymax: Math.min(4, Bmx) * 1.15, series: [{ pts: vs, color: "var(--ink-3)", width: 1.4, dash: "5 4" }, { pts: bs, color: "var(--accent)", width: 2.4 }],
        hlines: [{ y: st.Bs, color: "var(--signal)", label: "B_sat" }, { y: -st.Bs, color: "var(--signal)" }], xlabel: "t (" + tu + ")", ylabel: L("B(t) = (1/NA)∫v dt (T) · v(t) ประ (สเกลย่อ)"), id: MK.uid("x1"), label: L("แรงดันและความหนาแน่นฟลักซ์ในแกนเหล็ก") });
      var imax = Math.min(r.ipk, 1e4), is = t.map(function (x, i) { return [x * ms, r.i[i]]; });
      box.querySelector(".emi-p2").innerHTML = MK.plot({ w: W2, h: 200, xmin: 0, xmax: t[t.length - 1] * ms, ymin: -imax * 1.1 - 1e-6, ymax: imax * 1.1 + 1e-6, series: [{ pts: is, color: "var(--signal)" }], xlabel: "t (" + tu + ")", ylabel: L("กระแสกระตุ้น i_m (A)"), id: MK.uid("x2"), label: L("กระแสกระตุ้น") });
      var last = Math.max(0, t.length - 361), hb = []; for (var i = last; i < t.length; i++) hb.push([r.H[i], r.B[i]]);
      var hmax = Math.max.apply(null, hb.map(function (q) { return Math.abs(q[0]); })) || 1;
      box.querySelector(".emi-p3").innerHTML = MK.plot({ w: W2, h: 200, xmin: -hmax * 1.1, xmax: hmax * 1.1, ymin: -Math.min(4, Bmx) * 1.1, ymax: Math.min(4, Bmx) * 1.1, series: [{ pts: hb, color: "var(--ok)", width: 2.2 }], xlabel: "H (A/m)", ylabel: L("B (T) · วงฮิสเทอรีซิส"), xticks: 4, id: MK.uid("x3"), label: L("วง B-H ของรอบสุดท้าย") });
      var sat = r.Bpk > st.Bs, info = box.querySelector(".emi-info"), Ac = st.A * 1e-4, vol = Ac * st.lc;
      var tex = st.wave === "sine" ? "\\Phi(t)=\\frac1N\\int v\\,dt=\\frac{V_m}{N\\omega}\\big[\\cos\\alpha-\\cos(\\omega t+\\alpha)\\big]+\\Phi_r,\\qquad B_m=\\frac{V_{rms}}{4.44\\,fNA}" :
        st.wave === "square" ? "\\Delta B=\\frac{1}{NA}\\int_0^{T/2}V\\,dt=\\frac{V}{2fNA}\\quad\\Rightarrow\\quad B_m=\\frac{V}{4fNA}" : (EN ? "\\Phi(t)=\\frac1N\\int_0^t V\\,dt=\\frac{Vt}{N}\\ \\text{grows without limit}" : "\\Phi(t)=\\frac1N\\int_0^t V\\,dt=\\frac{Vt}{N}\\ \\text{โตไม่หยุด}");
      info.innerHTML = '<div class="lap-eq">' + T(tex, true) + "</div>" + '<div class="emi-grid">' +
        (isFinite(r.Bm) ? row(L("B_m แบบสภาวะคงตัว"), sci(r.Bm, 4) + " T") : "") + row(L("B สูงสุดที่เกิดจริง"), "<b>" + sci(r.Bpk, 4) + " T</b>" + (sat ? " · <span class=\"emi-bad\">" + L("เกิน B_sat = ") + st.Bs + L(" T แกนอิ่มตัว") + "</span>" : ""), "emi-key") +
        row(L("กระแสกระตุ้นสูงสุด"), sci(r.ipk, 4) + " A" + (sat ? L(" (พุ่งสูงเพราะแกนอิ่มตัว)") : "")) +
        (st.wave !== "dc" ? row(L("พลังงานสูญเสียฮิสเทอรีซิสต่อรอบ"), "V_core·∮H dB = " + sci(vol * r.loopE, 3) + " J → " + sci(vol * r.loopE * st.f, 3) + " W") : row(L("เวลาที่แกนอิ่มตัว"), sci(st.Bs * st.N * Ac / st.V * 1000, 3) + " ms")) +
        (st.wave === "sine" ? row(L("ค่าเฉลี่ยของ B (DC offset)"), sci(Math.abs(r.offset) < 1e-6 ? 0 : r.offset, 3) + " T") : "") + "</div>" +
        '<p class="lap-help">' + (EN ? "Model core: B_sat ≈ " + st.Bs + " T, magnetic path " + st.lc + " m, coercive force H_c = " + st.Hc + " A/m. Winding resistance and leakage reactance are ignored, so the inrush current here is higher than in reality and does not decay (a real one is limited and dies away over tens of cycles)." : "แกนจำลอง: เหล็กซิลิคอน B_sat ≈ " + st.Bs + " T ความยาวเส้นทางแม่เหล็ก " + st.lc + " m แรงบังคับ H_c = " + st.Hc + " A/m ไม่คิดความต้านทานขดลวดและรีแอกแตนซ์รั่ว ค่ากระแสพุ่งในแล็บจึงสูงเกินจริง และไม่ลดลงตามเวลา (ของจริงถูกจำกัดและค่อย ๆ ลดลงในหลายสิบรอบ)") + "</p>";
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b && b.tagName === "BUTTON") { load(b.getAttribute("data-k")); shell(); } });
    onWidth(box, draw); shell();
  }

  // =========================================================================== 5. air gap: pitch and rotating field
  function initGap(box) {
    var st = { mode: box.dataset.mode === "rmf" ? "rmf" : "pitch", Bm: 0.8, l: 0.2, r: 0.08, N: 20, beta: 180, th: 30, shape: "sin", rpm: 3000, wt: 0 };
    function shell() {
      box.innerHTML = chips([["pitch", "ฟลักซ์ผ่านขดและช่วงขด (pitch)"], ["rmf", "สนามหมุนจากไฟสามเฟส"]], "mode", st.mode) +
        (st.mode === "pitch" ? chips([["sin", "B กระจายแบบไซน์"], ["sq", "B แบบขั้วยื่น (สี่เหลี่ยม)"]], "shape", st.shape) +
          slider("beta", "ช่วงขด β (180° = เต็มช่วงขั้ว)", 60, 180, 5, st.beta, "°") + slider("th", "มุมโรเตอร์ θ (องศาไฟฟ้า)", 0, 360, 1, st.th, "°") + slider("Bm", "B สูงสุดในช่องอากาศ", 0.2, 1.2, 0.05, st.Bm, "T") + slider("N", "จำนวนรอบต่อขด", 1, 100, 1, st.N) :
          slider("wt", "เวลา ωt", 0, 360, 1, st.wt, "°")) +
        '<div class="emi-p1"></div><div class="emi-p2"></div><div class="emi-info"></div>';
      bindSliders(box, st, draw); draw();
    }
    function bfun(q) { if (st.shape === "sin") return st.Bm * Math.cos(q); var u = ((q % (2 * PI)) + 2 * PI) % (2 * PI); return (u < PI / 2 || u > 3 * PI / 2) ? st.Bm : -st.Bm; }
    function draw() {
      var nw = narrow(box), W = nw ? 420 : 700, p1 = box.querySelector(".emi-p1"), p2 = box.querySelector(".emi-p2"), info = box.querySelector(".emi-info");
      if (st.mode === "pitch") {
        var th = st.th * D2R, b = st.beta * D2R, lo = -b / 2, hi = b / 2;
        // B(θ − θr): the rotor field moves; the coil sits from −β/2 to β/2
        var Bd = function (q) { return bfun(q - th); };
        var curve = MK.sample(function (d) { return Bd(d * D2R); }, -180, 180, 720), shade = MK.sample(function (d) { return Bd(d * D2R); }, -st.beta / 2, st.beta / 2, 300);
        p1.innerHTML = MK.plot({ w: W, h: 200, xmin: -180, xmax: 180, ymin: -st.Bm * 1.25, ymax: st.Bm * 1.25, series: [{ pts: shade, color: "var(--accent)", fill: 0.28, width: 0.1 }, { pts: curve, color: "var(--accent)" }], vlines: [{ x: -st.beta / 2, label: "ด้านขด" }, { x: st.beta / 2 }], xlabel: "ตำแหน่งรอบช่องอากาศ (องศาไฟฟ้า)", ylabel: "B(θ) (T) · แรเงา = ฟลักซ์ที่ขดคล้อง", id: MK.uid("gp1"), label: "การกระจายความหนาแน่นฟลักซ์ในช่องอากาศและช่วงขด" });
        var pp = { Bm: st.Bm, l: st.l, r: st.r, N: st.N, beta: st.beta, shape: st.shape };
        var lam = MK.sample(function (d) { return gap(pp, -d * D2R); }, 0, 720, 360);
        var lmax = Math.max.apply(null, lam.map(function (q) { return Math.abs(q[1]); })) || 1, w = 2 * PI * 50;
        var emf = []; for (var i = 1; i < lam.length - 1; i++) emf.push([lam[i][0], -(lam[i + 1][1] - lam[i - 1][1]) / ((lam[i + 1][0] - lam[i - 1][0]) * D2R) * w]);
        var emax = Math.max.apply(null, emf.map(function (q) { return Math.abs(q[1]); })) || 1;
        p2.innerHTML = MK.plot({ w: W, h: 190, xmin: 0, xmax: 720, ymin: -1.2, ymax: 1.2, series: [{ pts: lam.map(function (q) { return [q[0], q[1] / lmax]; }), color: "var(--signal)", dash: "6 4" }, { pts: emf.map(function (q) { return [q[0], q[1] / emax]; }), color: "var(--ok)" }], vlines: [{ x: st.th }], xlabel: "มุมโรเตอร์ ωt (องศา)", ylabel: "λ (ประ) · e = −dλ/dt (ทึบ) ปรับสเกล", id: MK.uid("gp2"), label: "ฟลักซ์คล้องและแรงเคลื่อนไฟฟ้าตามมุมโรเตอร์" });
        var ge = gapEmf({ Bm: st.Bm, l: st.l, r: st.r, N: st.N, beta: st.beta, rpm: 3000, poles: 2 });
        info.innerHTML = '<div class="lap-eq">' + T("\\lambda(\\theta_r)=N\\int_{-\\beta/2}^{\\beta/2}B(\\theta-\\theta_r)\\,\\ell r\\,d\\theta" + (st.shape === "sin" ? "=2NB_m\\ell r\\,\\sin\\tfrac{\\beta}{2}\\cos\\theta_r" : ""), true) + "</div>" + '<div class="emi-grid">' +
          row("ฟลักซ์ต่อขั้ว Φ_p = 2B_mℓr", sci(ge.phiP, 4) + " Wb (ℓ = " + st.l + " m, r = " + st.r + " m)") + row("ตัวประกอบช่วงขด k_p = sin(β/2)", "<b>" + sci(ge.kp, 4) + "</b>", "emi-key") +
          row("λ ตอนนี้", sci(gap(pp, -th), 4) + " Wb-turn") + row("E_rms ที่ 50 Hz = 4.44 f N k_p Φ_p", sci(4.44 * 50 * st.N * ge.kp * ge.phiP, 4) + " V") + "</div>" +
          '<p class="lap-help">' + (st.shape === "sq" ? "B แบบสี่เหลี่ยมทำให้ e เป็นคลื่นสี่เหลี่ยม/คางหมูที่มีฮาร์มอนิก ลองลด β ให้เหลือ 120° แล้วดูว่าคลื่นเรียบขึ้นอย่างไร" : "ขดย่อช่วง (β < 180°) คล้องฟลักซ์น้อยลงตามตัวประกอบ sin(β/2) แต่ช่วยลดฮาร์มอนิกเมื่อ B ไม่เป็นไซน์บริสุทธิ์") + "</p>";
      } else {
        var wt = st.wt * D2R, tot = [], ph = [[], [], []], cols = ["var(--accent)", "var(--signal)", "var(--ok)"];
        for (var d = -180; d <= 180; d += 1) {
          var q = d * D2R, s = 0;
          for (var k = 0; k < 3; k++) { var sh = k * 2 * PI / 3, v = Math.cos(wt - sh) * Math.cos(q - sh); ph[k].push([d, v]); s += v; }
          tot.push([d, s]);
        }
        p1.innerHTML = MK.plot({ w: W, h: 230, xmin: -180, xmax: 180, ymin: -1.7, ymax: 1.7, series: ph.map(function (pts, k) { return { pts: pts, color: cols[k], width: 1.5, dash: "5 4" }; }).concat([{ pts: tot, color: "var(--ink)", width: 2.8 }]),
          vlines: [{ x: st.wt > 180 ? st.wt - 360 : st.wt, label: "ยอด = 3/2" }], hlines: [{ y: 1.5 }], xlabel: "ตำแหน่งรอบช่องอากาศ θ (องศาไฟฟ้า)", ylabel: "MMF ของเฟส a b c (ประ) และผลรวม (ทึบ)", id: MK.uid("rm"), label: "สนามหมุนจากขดสามเฟส" });
        p2.innerHTML = "";
        info.innerHTML = '<div class="lap-eq">' + T("\\sum_{k=0}^{2}\\cos\\!\\Big(\\omega t-\\tfrac{2\\pi k}{3}\\Big)\\cos\\!\\Big(\\theta-\\tfrac{2\\pi k}{3}\\Big)=\\frac32\\cos(\\theta-\\omega t)", true) + "</div>" +
          '<p class="lap-help">แต่ละเฟสเป็นคลื่นนิ่งที่แค่ขยายและหดอยู่กับที่ ผลรวมเป็นคลื่นขนาดคงที่ 3/2 เท่า ที่เคลื่อนไปรอบช่องอากาศด้วยความเร็ว ω ลากเวลาแล้วดูยอดเส้นทึบวิ่งตาม (ใช้เอกลักษณ์ผลคูณเป็นผลบวกของ cos)</p>';
      }
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mode]"); if (b) { st.mode = b.getAttribute("data-mode"); shell(); return; }
      var s = e.target.closest("button[data-shape]"); if (s) { st.shape = s.getAttribute("data-shape"); setOn(box, "shape", st.shape); draw(); }
    });
    onWidth(box, draw); shell();
  }

  // =========================================================================== 6. 3D scenes for vec3d.js
  function sceneDefs(V) {
    var m = V.m, num = V.num;
    function C(k, l, min, max, step, v, u) { return { k: k, l: l, min: min, max: max, step: step, v: v, u: u }; }
    function vec(a, s) { return "(" + a.map(function (x) { return num(x, s || 4); }).join(", ") + ")"; }
    function r3(l, v, c) { return '<div class="v3-r' + (c ? " " + c : "") + '"><b>' + l + "</b><span>" + v + "</span></div>"; }
    function circle(c, u, w, r, n, a0, a1) { var out = []; a0 = a0 || 0; a1 = a1 == null ? 2 * PI : a1; for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n; out.push(m.add(c, m.add(m.sc(u, r * Math.cos(t)), m.sc(w, r * Math.sin(t))))); } return out; }
    return {
      emR: {
        t: L("เวกเตอร์ระยะทาง R = r − r′ จากจุดประจุไปยังจุดที่วัดสนาม"),
        ctl: [C("q", L("ประจุ q"), -10, 10, 0.5, 5, "nC"), C("sx", L("ประจุ x′"), -3, 3, 0.5, 1, "m"), C("sy", L("ประจุ y′"), -3, 3, 0.5, 2, "m"), C("sz", L("ประจุ z′"), -3, 3, 0.5, -1, "m"),
          C("px", L("จุด P x"), -4, 4, 0.5, 3, "m"), C("py", L("จุด P y"), -4, 4, 0.5, -1, "m"), C("pz", L("จุด P z"), -4, 4, 0.5, 5, "m"), { k: "comp", l: L("แสดงองค์ประกอบ ΔX ΔY ΔZ ของ R"), type: "chk", v: true }],
        f: function (p) {
          var S = [p.sx, p.sy, p.sz], P = [p.px, p.py, p.pz], R = m.sub(P, S), d = m.norm(R), items = [];
          items.push({ t: "arrow", a: [0, 0, 0], b: S, c: "c7", label: "r′", thin: 1, dash: 1 }, { t: "arrow", a: [0, 0, 0], b: P, c: "c7", label: "r", thin: 1 },
            { t: "pt", p: S, c: p.q >= 0 ? "c6" : "c1", r: 7, label: "q" + (p.q >= 0 ? "+" : "−") }, { t: "pt", p: P, c: "c2", label: "P" });
          if (d < 1e-9) return { items: items, range: 5, out: r3("⚠", L("P ทับตำแหน่งประจุ R = 0 สนามไม่นิยาม"), "v3-bad") };
          items.push({ t: "arrow", a: S, b: P, c: "c1", label: "R = r − r′", w: 1.2, lpos: 0.55 });
          var u = m.unit(R), E = m.sc(u, K * p.q * 1e-9 / (d * d));
          items.push({ t: "arrow", a: P, b: m.add(P, m.sc(u, 1.4 * (p.q >= 0 ? 1 : -1))), c: "c2", label: "E", w: 1.3 });
          if (p.comp) {
            var A = m.add(S, [R[0], 0, 0]), B = m.add(A, [0, R[1], 0]);
            items.push({ t: "line", a: S, b: A, c: "c4", dash: 1 }, { t: "line", a: A, b: B, c: "c3", dash: 1 }, { t: "line", a: B, b: P, c: "c5", dash: 1 },
              { t: "text", p: m.sc(m.add(S, A), 0.5), txt: "ΔX=" + num(R[0], 3), c: "c4", small: 1, dy: 14 }, { t: "text", p: m.sc(m.add(A, B), 0.5), txt: "ΔY=" + num(R[1], 3), c: "c3", small: 1, dy: 14 }, { t: "text", p: m.sc(m.add(B, P), 0.5), txt: "ΔZ=" + num(R[2], 3), c: "c5", small: 1, dx: 8 });
          }
          var range = Math.max(4, Math.abs(p.sx), Math.abs(p.sy), Math.abs(p.sz), Math.abs(p.px), Math.abs(p.py), Math.abs(p.pz)) + 0.5;
          var out = r3(L("r′ (ตำแหน่งประจุ)"), vec(S)) + r3(L("r (ตำแหน่ง P)"), vec(P)) + r3("R = r − r′", "<b>" + vec(R) + " m</b>", "v3-key") +
            r3("|R| = √(ΔX² + ΔY² + ΔZ²)", "√(" + num(R[0] * R[0], 4) + " + " + num(R[1] * R[1], 4) + " + " + num(R[2] * R[2], 4) + ") = " + num(d, 5) + " m") +
            r3("R̂ = R / |R|", vec(u, 4)) + r3("E = k q R̂ / |R|²", "<b>" + vec(E, 4) + " N/C</b>", "v3-key") + r3("|E|", num(m.norm(E), 4) + " N/C");
          return { items: items, range: range, out: out, note: L("ลูกศร R เริ่มที่ประจุ (จุดต้นเหตุ) และชี้ไปที่ P (จุดที่ถามหาสนาม) เสมอ ลูกศร E วาดยาวคงที่เพื่อบอกทิศ") };
        }
      },
      emCoord: {
        t: L("ระบบพิกัดทรงกระบอกและทรงกลม: เวกเตอร์หน่วยและชิ้นปริมาตร dV"),
        ctl: [{ k: "sys", l: L("ระบบพิกัด"), type: "sel", o: [["cyl", L("ทรงกระบอก (ρ, φ, z)")], ["sph", L("ทรงกลม (r, θ, φ)")]], v: "cyl" },
          C("r", L("ρ หรือ r"), 0.3, 2.5, 0.05, 1.5, "m"), C("phi", L("มุม φ (วัดจากแกน x ในระนาบ xy)"), 0, 360, 5, 40, "°"), C("z", L("z (ทรงกระบอก)"), -1.5, 1.5, 0.05, 0.8, "m"), C("th", L("มุม θ (วัดจากแกน +z, ทรงกลม)"), 5, 175, 5, 55, "°"),
          C("d", L("ขนาดชิ้นเล็ก (Δ)"), 0.05, 0.5, 0.01, 0.3), { k: "box", l: L("แสดงชิ้นปริมาตร dV"), type: "chk", v: true }],
        show: function (p) { return p.sys === "cyl" ? ["r", "phi", "z", "d"] : ["r", "phi", "th", "d"]; },
        f: function (p) {
          var f = p.phi * D2R, items = [], P, U, out, d = p.d, dphi = d / Math.max(p.r, 0.3), eR, eF, eZ;
          if (p.sys === "cyl") {
            P = [p.r * Math.cos(f), p.r * Math.sin(f), p.z];
            eR = [Math.cos(f), Math.sin(f), 0]; eF = [-Math.sin(f), Math.cos(f), 0]; eZ = [0, 0, 1];
            var foot = [P[0], P[1], 0];
            items.push({ t: "line", a: [0, 0, 0], b: foot, c: "c7", dash: 1 }, { t: "line", a: foot, b: P, c: "c7", dash: 1 }, { t: "arc", u: [1, 0, 0], v: eR, r: 0.5, c: "c4", label: "φ" },
              { t: "path", pts: circle([0, 0, p.z], [1, 0, 0], [0, 1, 0], p.r, 72), c: "c7", thin: 1, dash: 1 });
            U = [["a_ρ", eR, "c1"], ["a_φ", eF, "c3"], ["a_z", eZ, "c4"]];
            if (p.box) {
              var corner = function (a, b, c) { var rr = p.r + a * d, ff = f + b * dphi, zz = p.z + c * d; return [rr * Math.cos(ff), rr * Math.sin(ff), zz]; };
              [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) {
                var pts = []; for (var i = 0; i <= 12; i++) pts.push(corner(q[0], i / 12, q[1])); items.push({ t: "path", pts: pts, c: "c5" });
              });
              [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) { items.push({ t: "line", a: corner(0, q[0], q[1]), b: corner(1, q[0], q[1]), c: "c5" }); items.push({ t: "line", a: corner(q[0], q[1], 0), b: corner(q[0], q[1], 1), c: "c5" }); });
              items.push({ t: "text", p: corner(0.5, 0, 0), txt: "dρ", c: "c1", small: 1, dy: 14 }, { t: "text", p: corner(1, 0.5, 0), txt: "ρ dφ", c: "c3", small: 1, dy: 14 }, { t: "text", p: corner(1, 1, 0.5), txt: "dz", c: "c4", small: 1, dx: 6 });
            }
            var exactV = ((p.r + d) * (p.r + d) - p.r * p.r) / 2 * dphi * d, approx = p.r * d * dphi * d;
            out = r3("(x, y, z)", vec(P, 4)) + r3("x = ρ cos φ, y = ρ sin φ", num(p.r, 3) + "·cos " + p.phi + "° , " + num(p.r, 3) + "·sin " + p.phi + "°") +
              r3(L("ขอบทั้งสาม"), "dρ = " + num(d, 3) + " · ρ dφ = " + num(p.r * dphi, 3) + " · dz = " + num(d, 3)) + r3("dV ≈ ρ dρ dφ dz", "<b>" + num(approx, 4) + " m³</b>", "v3-key") +
              r3(L("ปริมาตรจริงของชิ้นโค้ง"), num(exactV, 4) + L(" m³ (ต่างกัน ") + num((approx - exactV) / exactV * 100, 3) + PC + ")") + r3("a_ρ · a_φ", num(m.dot(eR, eF), 3) + L(" (ตั้งฉากกันทุกจุด)"));
          } else {
            var t = p.th * D2R; P = [p.r * Math.sin(t) * Math.cos(f), p.r * Math.sin(t) * Math.sin(f), p.r * Math.cos(t)];
            eR = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; var eT = [Math.cos(t) * Math.cos(f), Math.cos(t) * Math.sin(f), -Math.sin(t)]; eF = [-Math.sin(f), Math.cos(f), 0];
            var foot2 = [P[0], P[1], 0];
            items.push({ t: "line", a: [0, 0, 0], b: P, c: "c7", dash: 1 }, { t: "line", a: [0, 0, 0], b: foot2, c: "c7", dash: 1, thin: 1 }, { t: "line", a: foot2, b: P, c: "c7", dash: 1, thin: 1 },
              { t: "arc", u: [0, 0, 1], v: P, r: 0.6, c: "c3", label: "θ" }, { t: "arc", u: [1, 0, 0], v: foot2, r: 0.45, c: "c4", label: "φ" },
              { t: "path", pts: circle([0, 0, 0], [Math.cos(f), Math.sin(f), 0], [0, 0, 1], p.r, 72), c: "c7", thin: 1, dash: 1 });
            U = [["a_r", eR, "c1"], ["a_θ", eT, "c3"], ["a_φ", eF, "c4"]];
            var dth = d / p.r, dph = d / Math.max(p.r * Math.sin(t), 0.2);
            if (p.box) {
              var cs = function (a, b, c) { var rr = p.r + a * d, tt = t + b * dth, ff = f + c * dph; return [rr * Math.sin(tt) * Math.cos(ff), rr * Math.sin(tt) * Math.sin(ff), rr * Math.cos(tt)]; };
              [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) {
                var a1 = [], a2 = []; for (var i = 0; i <= 12; i++) { a1.push(cs(q[0], i / 12, q[1])); a2.push(cs(q[0], q[1], i / 12)); }
                items.push({ t: "path", pts: a1, c: "c5" }, { t: "path", pts: a2, c: "c5" }, { t: "line", a: cs(0, q[0], q[1]), b: cs(1, q[0], q[1]), c: "c5" });
              });
              items.push({ t: "text", p: cs(0.5, 0, 0), txt: "dr", c: "c1", small: 1, dy: 14 }, { t: "text", p: cs(1, 0.5, 0), txt: "r dθ", c: "c3", small: 1, dx: 6 }, { t: "text", p: cs(1, 1, 0.5), txt: "r sinθ dφ", c: "c4", small: 1, dy: -6 });
            }
            var ex2 = (Math.pow(p.r + d, 3) - Math.pow(p.r, 3)) / 3 * (Math.cos(t) - Math.cos(t + dth)) * dph, ap2 = p.r * p.r * Math.sin(t) * d * dth * dph;
            out = r3("(x, y, z)", vec(P, 4)) + r3("x = r sinθ cosφ, y = r sinθ sinφ, z = r cosθ", "θ = " + p.th + "°, φ = " + p.phi + "°") +
              r3(L("ขอบทั้งสาม"), "dr = " + num(d, 3) + " · r dθ = " + num(p.r * dth, 3) + " · r sinθ dφ = " + num(p.r * Math.sin(t) * dph, 3)) + r3("dV ≈ r² sinθ dr dθ dφ", "<b>" + num(ap2, 4) + " m³</b>", "v3-key") +
              r3(L("ปริมาตรจริงของชิ้นโค้ง"), num(ex2, 4) + L(" m³ (ต่างกัน ") + num((ap2 - ex2) / ex2 * 100, 3) + PC + ")") + r3("a_r · a_θ, a_θ · a_φ", num(m.dot(eR, eT), 3) + ", " + num(m.dot(eT, eF), 3));
          }
          items.push({ t: "pt", p: P, c: "c2", label: "P" });
          U.forEach(function (u) { items.push({ t: "arrow", a: P, b: m.add(P, m.sc(u[1], 0.75)), c: u[2], label: u[0], w: 1.05 }); });
          return { items: items, range: 2.6, out: out, note: L("เวกเตอร์หน่วยของพิกัดโค้งเปลี่ยนทิศตามตำแหน่ง P ลองเปลี่ยน φ แล้วดู a_ρ หมุนตาม ส่วน a_x a_y a_z ของพิกัดฉากชี้ทิศเดิมทุกจุด") };
        }
      },
      emSrc: {
        t: L("ชิ้นเล็กของประจุหรือกระแส → เวกเตอร์ R → สนามย่อยที่ P"),
        ctl: [{ k: "shape", l: L("แหล่งกำเนิด"), type: "sel", o: [["ring", L("วงแหวนประจุ → dE")], ["line", L("เส้นประจุตรง → dE")], ["loop", L("ขดลวดวงกลม → dB")], ["wire", L("ลวดตรงมีกระแส → dB")]], v: "ring" },
          C("s", L("ตำแหน่งชิ้นที่เลือก (φ′ หรือ z′)"), 0, 360, 5, 30), C("h", L("ระยะจุด P (บนแกน z หรือห่างจากเส้น)"), 0.2, 2.5, 0.05, 1.2, "m"), C("n", L("จำนวนชิ้นเมื่อแสดงทั้งหมด"), 4, 36, 1, 12), { k: "all", l: L("แสดงสนามย่อยจากทุกชิ้น"), type: "chk", v: false }],
        f: function (p) {
          var a = 1, items = [], P, pieces = [], isB = p.shape === "loop" || p.shape === "wire", out;
          if (p.shape === "ring" || p.shape === "loop") {
            P = [0, 0, p.h];
            items.push({ t: "path", pts: circle([0, 0, 0], [1, 0, 0], [0, 1, 0], a, 72), c: isB ? "c2" : "c6" });
            for (var i = 0; i < p.n; i++) { var f = 2 * PI * i / p.n; pieces.push({ s: [a * Math.cos(f), a * Math.sin(f), 0], dl: [-Math.sin(f), Math.cos(f), 0] }); }
            var fs = p.s * D2R; pieces.sel = { s: [a * Math.cos(fs), a * Math.sin(fs), 0], dl: [-Math.sin(fs), Math.cos(fs), 0] };
          } else {
            P = [p.h, 0, 0];
            items.push({ t: "line", a: [0, 0, -2], b: [0, 0, 2], c: isB ? "c2" : "c6" });
            for (var j = 0; j < p.n; j++) { var z = -2 + 4 * (j + 0.5) / p.n; pieces.push({ s: [0, 0, z], dl: [0, 0, 1] }); }
            var zs = -2 + 4 * p.s / 360; pieces.sel = { s: [0, 0, zs], dl: [0, 0, 1] };
          }
          function field(pc) { var R = m.sub(P, pc.s), r = m.norm(R), u = m.sc(R, 1 / r); return isB ? m.sc(m.cross(pc.dl, u), 1 / (r * r)) : m.sc(u, 1 / (r * r)); }
          var sel = pieces.sel, R = m.sub(P, sel.s), dF = field(sel), axis = p.shape === "ring" || p.shape === "loop" ? [0, 0, 1] : [1, 0, 0];
          var scale = 0.9 / Math.max(m.norm(dF), 1e-9) * Math.min(1, 0.9);
          items.push({ t: "pt", p: sel.s, c: isB ? "c2" : "c6", r: 6, label: isB ? "I dl" : "dq" }, { t: "arrow", a: sel.s, b: P, c: "c1", label: "R", w: 0.9, lpos: 0.5 }, { t: "pt", p: P, c: "c7", label: "P" });
          if (isB) items.push({ t: "arrow", a: sel.s, b: m.add(sel.s, m.sc(sel.dl, 0.6)), c: "c2", label: "dl", w: 0.9 });
          var dFv = m.sc(m.unit(dF), 0.9), ax = m.sc(axis, m.dot(dFv, axis)), tr = m.sub(dFv, ax);
          items.push({ t: "arrow", a: P, b: m.add(P, dFv), c: "c4", label: isB ? "dB" : "dE", w: 1.1 });
          if (m.norm(tr) > 1e-6) items.push({ t: "arrow", a: P, b: m.add(P, ax), c: "c3", label: L("ตามแกน"), thin: 1, w: 0.8 }, { t: "arrow", a: m.add(P, ax), b: m.add(P, dFv), c: "c5", label: L("ตั้งฉาก"), thin: 1, w: 0.7, dash: 1 });
          var sum = [0, 0, 0];
          pieces.forEach(function (pc) { sum = m.add(sum, field(pc)); });
          if (p.all) {
            var big = 0; pieces.forEach(function (pc) { big = Math.max(big, m.norm(field(pc))); });
            pieces.forEach(function (pc) { var fv = field(pc); items.push({ t: "pt", p: pc.s, c: "c7", r: 2.5 }, { t: "arrow", a: P, b: m.add(P, m.sc(fv, 0.7 / big)), c: "c7", thin: 1, w: 0.6 }); });
            items.push({ t: "arrow", a: P, b: m.add(P, m.sc(m.unit(sum), 1.3)), c: "c2", label: L("รวม"), w: 1.4 });
          }
          out = r3(L("ตำแหน่งชิ้น r′"), vec(sel.s, 3)) + r3("R = r − r′", vec(R, 3) + " · |R| = " + num(m.norm(R), 4)) +
            r3(isB ? L("ทิศ dB ∝ dl × R̂") : L("ทิศ dE ∝ R̂"), vec(m.unit(dF), 3)) + r3(L("องค์ประกอบตามแกน / ตั้งฉาก"), num(m.dot(m.unit(dF), axis), 3) + " / " + num(m.norm(m.sub(m.unit(dF), m.sc(axis, m.dot(m.unit(dF), axis)))), 3)) +
            r3(L("รวม ") + p.n + L(" ชิ้น: ทิศของผลรวม"), "<b>" + vec(m.unit(sum), 3) + "</b>", "v3-key");
          return { items: items, range: 2.2, out: out, note: (p.shape === "ring" || p.shape === "loop") ? L("ส่วนที่ตั้งฉากกับแกนของชิ้นตรงข้ามกันหักล้างกันหมด เหลือแต่ส่วนตามแกน z ลองเปิด ‘แสดงสนามย่อยจากทุกชิ้น’") : L("ลวดยาวสมมาตรรอบ P ส่วนประกอบตามแนวลวดของชิ้นบนกับชิ้นล่างหักล้างกัน") };
        }
      },
      emGauss: {
        t: "ผิวเกาส์เซียน: E · n̂ dA บนแต่ละชิ้นของผิว",
        ctl: [{ k: "g", l: "รูปทรง", type: "sel", o: [["sph", "ทรงกลมรอบประจุจุด"], ["off", "ทรงกลม ประจุไม่อยู่ตรงกลาง"], ["cyl", "ทรงกระบอกรอบเส้นประจุยาว"], ["box", "กล่องตัดผ่านแผ่นประจุ"]], v: "sph" },
          C("R", "ขนาดผิว (รัศมี)", 0.5, 2, 0.05, 1.2, "m"), C("q", "ประจุ q (nC) / λ (nC/m) / σ (nC/m²)", 1, 20, 1, 5), C("off", "ระยะประจุเลื่อนจากศูนย์กลาง", 0, 0.9, 0.05, 0.5, "× R")],
        show: function (p) { return p.g === "off" ? ["R", "q", "off"] : ["R", "q"]; },
        f: function (p) {
          var items = [], out, R = p.R, q = p.q * 1e-9, flux = 0, samples = [];
          if (p.g === "sph" || p.g === "off") {
            var c = p.g === "off" ? [0, 0, p.off * R] : [0, 0, 0];
            for (var la = 1; la < 6; la++) { var th = PI * la / 6; items.push({ t: "path", pts: circle([0, 0, R * Math.cos(th)], [1, 0, 0], [0, 1, 0], R * Math.sin(th), 48), c: "c7", thin: 1 }); }
            for (var lo = 0; lo < 6; lo++) { var ph = PI * lo / 6; items.push({ t: "path", pts: circle([0, 0, 0], [Math.cos(ph), Math.sin(ph), 0], [0, 0, 1], R, 48), c: "c7", thin: 1 }); }
            items.push({ t: "pt", p: c, c: "c6", r: 7, label: "q" });
            var nt = 60, np = 120;
            for (var i = 0; i < nt; i++) for (var j = 0; j < np; j++) {
              var t = PI * (i + 0.5) / nt, f = 2 * PI * (j + 0.5) / np, n = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)], X = m.sc(n, R), Rv = m.sub(X, c), r = m.norm(Rv);
              var E = m.sc(Rv, K * q / (r * r * r)), dA = R * R * Math.sin(t) * (PI / nt) * (2 * PI / np); flux += m.dot(E, n) * dA;
              if (i % 15 === 7 && j % 20 === 5) samples.push([X, n, E]);
            }
            var bigE = Math.max.apply(null, samples.map(function (s) { return m.norm(s[2]); }));
            samples.forEach(function (s) { items.push({ t: "arrow", a: s[0], b: m.add(s[0], m.sc(s[1], 0.45)), c: "c4", thin: 1, w: 0.6 }, { t: "arrow", a: s[0], b: m.add(s[0], m.sc(s[2], 0.7 / bigE)), c: "c2", w: 0.8 }); });
            out = r3("Φ = ∮ E·n̂ dA (หั่น 60×120 ชิ้น)", "<b>" + num(flux, 5) + " N·m²/C</b>", "v3-key") + r3("q/ε₀", num(q / EPS0, 5) + " N·m²/C") +
              (p.g === "sph" ? r3("E บนผิว (เท่ากันทุกจุด)", num(K * q / (R * R), 4) + " N/C → Φ = E·4πR² = " + num(K * q / (R * R) * 4 * PI * R * R, 5)) : r3("ข้อสังเกต", "E·n̂ ไม่เท่ากันทุกจุด แต่ฟลักซ์รวมยังเท่า q/ε₀ เพียงแต่ดึง E ออกจากอินทิกรัลไม่ได้"));
            return { items: items, range: R * 1.4, out: out, note: "ลูกศรสีม่วงคือ n̂ ของชิ้นผิว ลูกศรสีส้มคือ E ที่ชิ้นนั้น" };
          }
          if (p.g === "cyl") {
            var Lc = 1.6, lam = q;
            [-Lc / 2, 0, Lc / 2].forEach(function (z) { items.push({ t: "path", pts: circle([0, 0, z], [1, 0, 0], [0, 1, 0], R, 48), c: "c7", thin: 1 }); });
            for (var s = 0; s < 8; s++) { var a = PI * s / 4, u = [Math.cos(a), Math.sin(a), 0]; items.push({ t: "line", a: m.add(m.sc(u, R), [0, 0, -Lc / 2]), b: m.add(m.sc(u, R), [0, 0, Lc / 2]), c: "c7", thin: 1 }); if (s % 2 === 0) { var X2 = m.sc(u, R); items.push({ t: "arrow", a: X2, b: m.add(X2, m.sc(u, 0.5)), c: "c2", w: 0.8 }); } }
            items.push({ t: "line", a: [0, 0, -1.6], b: [0, 0, 1.6], c: "c6" }, { t: "arrow", a: [0, 0, Lc / 2], b: [0, 0, Lc / 2 + 0.45], c: "c4", thin: 1, label: "n̂ ฝา", w: 0.6 });
            var E2 = 2 * K * lam / R;
            out = r3("ผนังข้าง: E ∥ n̂", "E·2πR·L = " + num(E2 * 2 * PI * R * Lc, 5)) + r3("ฝาบน-ล่าง: E ⟂ n̂", "0") + r3("λL/ε₀", num(lam * Lc / EPS0, 5) + " → E = λ/(2πε₀R) = <b>" + num(E2, 4) + " N/C</b>", "v3-key");
            return { items: items, range: 1.8, out: out, note: "ทรงกระบอกยาว L = " + Lc + " m ฟลักซ์ผ่านฝาเป็นศูนย์เพราะ E ขนานกับฝา" };
          }
          var sg = q, h = 0.6, wbox = R;
          var sq = function (z) { return [[-wbox / 2, -wbox / 2, z], [wbox / 2, -wbox / 2, z], [wbox / 2, wbox / 2, z], [-wbox / 2, wbox / 2, z], [-wbox / 2, -wbox / 2, z]]; };
          items.push({ t: "poly", pts: [[-1.5, -1.5, 0], [1.5, -1.5, 0], [1.5, 1.5, 0], [-1.5, 1.5, 0]], c: "c6" }, { t: "path", pts: sq(h), c: "c7" }, { t: "path", pts: sq(-h), c: "c7" });
          sq(0).slice(0, 4).forEach(function (c4) { items.push({ t: "line", a: [c4[0], c4[1], -h], b: [c4[0], c4[1], h], c: "c7", thin: 1 }); });
          items.push({ t: "arrow", a: [0, 0, h], b: [0, 0, h + 0.6], c: "c2", label: "E", w: 0.9 }, { t: "arrow", a: [0, 0, -h], b: [0, 0, -h - 0.6], c: "c2", label: "E", w: 0.9 });
          var E3 = sg / (2 * EPS0);
          out = r3("ฝาบน + ฝาล่าง", "2·E·A") + r3("ผนังข้าง", "0 (E ขนานผิว)") + r3("σA/ε₀ → E = σ/(2ε₀)", "<b>" + num(E3, 4) + " N/C</b> (ไม่ขึ้นกับระยะ)", "v3-key");
          return { items: items, range: 1.6, out: out, note: "แผ่นประจุกว้างไม่สิ้นสุด สนามตั้งฉากกับแผ่นทั้งสองด้าน" };
        }
      }
    };
  }
  function boot3D() {
    var V = root.Vec3D; if (!V || !V.SCENES) return;
    var defs = sceneDefs(V);
    Object.keys(defs).forEach(function (k) { V.SCENES[k] = defs[k]; });
    $$(".v3d[data-scene]").forEach(function (el) { if (defs[el.getAttribute("data-scene")] && !(el._v3 && el._emi)) { V.mountScene(el); el._emi = true; } });
  }

  var INIT = { "emi-qi": initQI, "emi-slice": initSlice, "emi-gen": initGen, "emi-xfmr": initXfmr, "emi-gap": initGap };
  function boot() {
    if (MK) Object.keys(INIT).forEach(function (cls) {
      $$("div." + cls).forEach(function (box) {
        if (box.__emi) return; box.__emi = true; box.classList.add("cl-lab", "emi-lab");
        try { INIT[cls](box); } catch (e) { box.innerHTML = '<p class="lap-err">แล็บโหลดไม่สำเร็จ: ' + esc(e.message) + "</p>"; if (window.console) console.error(e); }
      });
    });
    boot3D();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(typeof window !== "undefined" ? window : globalThis);
