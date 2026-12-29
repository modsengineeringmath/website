// Topics 21–22 (Thai) and their English editions — imported into TOPICS by build.mjs.
// Thai pages: src/pages/learn/<slug>/…  ·  English pages: src/pages/learn/en/<slug>/… (same sub-page slugs, so the
// TH ⇄ EN language switch and hreflang pairs are generated automatically from `enSlug` / `thSlug`).
// Spelling (whole site): แมกเนติกคอนแทกเตอร์ · คอนแทกเตอร์ · โอเวอร์โหลดรีเลย์ · อินเวอร์เตอร์ (Royal Institute transliteration);
// the variants แมกเนติก คอนแทคเตอร์ / แมคเนติกส์ appear only in descriptions and JSON-LD alternateName so search still matches them.

const MC_PARTS = [
  { id: "motors", n: 1, title: "มอเตอร์และระบบไฟฟ้าแรงต่ำ", en: "Motors & Low-Voltage Supply", blurb: "หลักการมอเตอร์เหนี่ยวนำสามเฟส แผ่นป้าย ระบบไฟ 230/400 V 50 Hz ของประเทศในภูมิภาค และการต่อขั้วสตาร์-เดลต้า" },
  { id: "devices", n: 2, title: "อุปกรณ์ควบคุมและการอ่านแบบวงจร", en: "Control Devices & Diagrams", blurb: "คอนแทกเตอร์ AC-3 โอเวอร์โหลดรีเลย์ MPCB เบรกเกอร์ ไทเมอร์ ปุ่มกด สัญลักษณ์ IEC 60617 และรหัสอุปกรณ์ IEC 81346" },
  { id: "starters", n: 3, title: "วงจรสตาร์ทและควบคุมมอเตอร์", en: "Starter & Control Circuits", blurb: "DOL วงจรกลับทางหมุน สตาร์-เดลต้าแบบละเอียด ซอฟต์สตาร์ทเตอร์ และวงจรประยุกต์ในโรงงานจริง" },
  { id: "vfd", n: 4, title: "อินเวอร์เตอร์ปรับความเร็วรอบ (VFD)", en: "Variable Frequency Drives", blurb: "หลักการ V/f PWM การต่อสาย พารามิเตอร์ การประหยัดพลังงานปั๊ม-พัดลม และงานประยุกต์" },
  { id: "practice", n: 5, title: "ออกแบบ ติดตั้ง และแล็บจำลอง", en: "Design, Installation & Lab", blurb: "เลือกอุปกรณ์ ขนาดสาย การประสานการป้องกัน ตู้ควบคุม ทดสอบ แก้ปัญหา และซิมูเลเตอร์วงจรสตาร์ท" },
];
const MC_PARTS_EN = [
  { id: "motors", n: 1, title: "Motors and low-voltage supply", en: "Motors and low-voltage supply", blurb: "Three-phase induction motor principles, nameplates, the 230/400 V, 50 Hz supply, and star and delta terminal connections" },
  { id: "devices", n: 2, title: "Control devices and diagrams", en: "Control devices and diagrams", blurb: "AC-3 contactors, overload relays, MPCBs, breakers, timers, push buttons, IEC 60617 symbols and IEC 81346 device codes" },
  { id: "starters", n: 3, title: "Starter and control circuits", en: "Starter and control circuits", blurb: "DOL, reversing and star–delta starters, soft starters and applied circuits from real plants" },
  { id: "vfd", n: 4, title: "Variable-frequency drives", en: "Variable-frequency drives", blurb: "V/f and PWM principles, wiring, parameters, pump and fan energy savings, and applications" },
  { id: "practice", n: 5, title: "Design, installation and lab", en: "Design, installation and lab", blurb: "Device selection, cable sizing, protection coordination, panels, testing, troubleshooting and the starter simulator" },
];

const MC_SUB = [
  { slug: "induction-motor", part: "motors", sym: "n_s", prefix: "M",
    th: ["มอเตอร์เหนี่ยวนำ", "หลักการมอเตอร์เหนี่ยวนำสามเฟสสำหรับอุตสาหกรรม: สนามแม่เหล็กหมุน สลิป แรงบิด-ความเร็ว กระแสสตาร์ท และแผ่นป้าย", "สนามหมุน n_s = 120f/p สลิป วงจรสมมูล กราฟแรงบิด-ความเร็ว กระแสสตาร์ท 6–8 เท่า ประสิทธิภาพ IE2–IE4 ตาม IEC 60034-30-1 อ่านแผ่นป้าย และคำนวณกระแสพิกัดจาก kW"],
    name: "Three-phase induction motors for industry", // English name shown on the Thai pages
    en: ["Induction motor", "How a Three-Phase Induction Motor Works: Slip, Torque and Nameplate", "How a three-phase induction motor works: the rotating field, slip, the torque–speed curve, starting current, efficiency classes and reading the nameplate."] },
  { slug: "supply-systems", part: "motors", sym: "400 V", prefix: "S",
    th: ["ระบบไฟ 230/400 V 50 Hz", "ระบบไฟฟ้าแรงต่ำ 230/400 V 50 Hz ในไทย ลาว กัมพูชา เวียดนาม เมียนมา มาเลเซีย สิงคโปร์: แรงดันสาย แรงดันเฟส ระบบสายดิน และผลต่อมอเตอร์", "IEC 60038 แรงดันใช้งานจริงแต่ละประเทศ 220/380 ถึง 230/400 V ค่าเผื่อ ±10 % ระบบ TN-C-S และ TT ลำดับเฟส แรงดันไม่สมดุล และมอเตอร์ 60 Hz บนไฟ 50 Hz"],
    name: "Low-voltage 230/400 V 50 Hz supply in Thailand, Laos, Cambodia, Vietnam, Myanmar, Malaysia and Singapore", // English name shown on the Thai pages
    en: ["230/400 V, 50 Hz supply", "The 230/400 V, 50 Hz Low-Voltage Supply for Motors", "The three-phase 230/400 V, 50 Hz supply used in Europe and much of Asia: phase and line voltage, grounding, phase sequence, unbalance and 60 Hz motors."] },
  { slug: "motor-connections", part: "motors", sym: "Y/Δ", prefix: "C",
    th: ["การต่อขั้ว สตาร์ · เดลต้า", "การต่อขั้วมอเตอร์สตาร์และเดลต้า: กล่องขั้ว U1 V1 W1 / W2 U2 V2 มอเตอร์ 230/400 V กับ 400/690 V และการกลับทางหมุน", "แรงดันต่อขดลวด กระแสสายกับกระแสเฟส แผ่นทองแดงเชื่อมในกล่องขั้ว เลือกการต่อจากแผ่นป้าย มอเตอร์ที่สตาร์-เดลต้าได้ การตรวจทางหมุน และข้อผิดพลาดที่ทำให้มอเตอร์ไหม้"],
    name: "Star and delta motor connections", // English name shown on the Thai pages
    en: ["Star and delta connections", "Star and Delta Motor Connections: U1 V1 W1 / W2 U2 V2", "Connect a three-phase motor in star (Y) or delta (Δ): terminal links, winding voltage, 230/400 V vs. 400/690 V nameplates, reversing and costly mistakes."] },
  { slug: "control-devices", part: "devices", sym: "K", prefix: "D",
    th: ["คอนแทกเตอร์ · โอเวอร์โหลด", "แมกเนติกคอนแทกเตอร์ โอเวอร์โหลดรีเลย์ เบรกเกอร์ป้องกันมอเตอร์ และอุปกรณ์ควบคุม: AC-3 คลาสทริป ไทเมอร์ ปุ่มกด และไฟแสดงสถานะ", "โครงสร้างคอนแทกเตอร์ คอยล์ หน้าสัมผัสหลักและช่วย ประเภทการใช้งาน AC-1 AC-3 AC-4 ตาม IEC 60947-4-1 โอเวอร์โหลดคลาส 10/20 MPCB ฟิวส์ aM การประสาน Type 1/2 ไทเมอร์ และสีปุ่มกดตาม IEC 60204-1"],
    name: "Magnetic contactors, overload relays, motor-protection breakers and control devices", // English name shown on the Thai pages
    en: ["Contactors and overloads", "Contactors, Overload Relays and Motor Protection Breakers", "Choose contactors, overload relays, MPCBs, timers and push buttons for a motor panel: utilization category AC-3, trip classes, coordination and colors."] },
  { slug: "diagrams-symbols", part: "devices", sym: "⊣⊢", prefix: "G",
    th: ["สัญลักษณ์ · อ่านแบบวงจร", "อ่านแบบวงจรควบคุมมอเตอร์: สัญลักษณ์ IEC 60617 เทียบ NEMA รหัสอุปกรณ์ IEC 81346 เลขขั้ว เลขสาย และการอ้างอิงข้าม", "วงจรกำลังกับวงจรควบคุม สัญลักษณ์หน้าสัมผัส คอยล์ ไทเมอร์ เลขขั้ว 1/L1–2/T1, A1–A2, 13–14, 21–22 รหัส -Q -K -F -S -H -M การอ้างอิงข้ามหน้า และแบบวงจรระบบยุโรป อเมริกา ญี่ปุ่น"],
    name: "Reading motor-control drawings", // English name shown on the Thai pages
    en: ["Symbols and diagrams", "How to Read Motor Control Diagrams: IEC vs. NEMA Symbols", "Read motor control diagrams in IEC and NEMA style: contact, coil and overload symbols, device designations, terminal and wire numbers and cross-references."] },
  { slug: "dol-starter", part: "starters", sym: "DOL", prefix: "L",
    th: ["สตาร์ทตรง DOL", "วงจรสตาร์ทมอเตอร์โดยตรง (DOL): วงจรกำลัง วงจรควบคุมแบบล็อกตัวเอง ควบคุมสองจุด จ็อก และการเลือกอุปกรณ์ทีละขั้น", "หลักการล็อกตัวเอง (self-holding) ปุ่ม STOP แบบ NC ทำไมต้องต่อสายอนุกรม ควบคุมหลายจุด จ็อก ไฟแสดงสถานะ ตัวอย่างเลือก MPCB คอนแทกเตอร์ สาย สำหรับมอเตอร์ 7.5 kW 400 V"],
    name: "Direct-on-line starter", // English name shown on the Thai pages
    en: ["Direct-on-line (DOL)", "Direct-On-Line (DOL) Motor Starter: Power and Control Circuits", "The direct-on-line starter for 400 V motors: power circuit, seal-in control circuit, why STOP is NC, two-location control, jogging and device selection."] },
  { slug: "forward-reverse", part: "starters", sym: "⇄", prefix: "R",
    th: ["กลับทางหมุน", "วงจรกลับทางหมุนมอเตอร์สามเฟส: สลับสองเฟส อินเตอร์ล็อกทางไฟฟ้า ทางกล และปุ่มกด และการกลับทางอัตโนมัติด้วยลิมิตสวิตช์", "ทำไมสลับ L1 กับ L3 แล้วกลับทาง ป้องกันลัดวงจรด้วยอินเตอร์ล็อกสามชั้น กลับทางผ่าน STOP กับกลับทันที ประตูม้วน รอกไฟฟ้า สายพานลำเลียง และลิมิตสวิตช์"],
    name: "Three-phase motor reversing circuits", // English name shown on the Thai pages
    en: ["Reversing circuit", "Three-Phase Motor Reversing Circuit With Interlocks", "Reverse a three-phase motor by swapping two phases: the two-contactor circuit, electrical, mechanical and push-button interlocks, and limit switches."] },
  { slug: "star-delta", part: "starters", sym: "Y→Δ", prefix: "Y",
    th: ["สตาร์-เดลต้า", "วงจรสตาร์ทสตาร์-เดลต้าแบบละเอียด: วงจรกำลัง วงจรควบคุม ขนาดคอนแทกเตอร์ 0.58 In การตั้งโอเวอร์โหลด ไทเมอร์ และเวลาเปลี่ยนจังหวะ", "กระแสและแรงบิดเหลือ 1/3 คอนแทกเตอร์สามตัว KM1 KM2 KM3 ตั้งโอเวอร์โหลด 0.58 In เวลาตั้งไทเมอร์ ช่วงตายระหว่าง Y กับ Δ กระแสกระชากตอนเปลี่ยนจังหวะ ลำดับเฟสด้านเดลต้า สตาร์-เดลต้าแบบปิดวงจร และการเดินสายหกเส้น"],
    name: "The star–delta starter in detail", // English name shown on the Thai pages
    en: ["Star–delta starter", "Star–Delta Starter: Circuit, Sizing, Timer and Overload", "Design a star–delta starter step by step: power and control circuits, contactor sizing, the 0.58 In overload setting, timer, dead time and faults."] },
  { slug: "star-delta-analysis", part: "starters", sym: "τm", prefix: "E",
    th: ["สตาร์-เดลต้าเชิงลึก · วิจัย", "สตาร์-เดลต้าเชิงลึก: ตั้งไทเมอร์กี่วินาที เลือกเดินสตาร์หรือเดลต้า กระแส พลังงาน และงานวิจัยเชิงตัวเลข", "ตั้งไทเมอร์จากค่าคงตัวเวลาทางกล τm = J·ωs/Tn ช่วงตายกับแรงดันค้าง ลำดับเฟส KM3 แบบตามหลัง สตาร์-เดลต้าแบบปิดวงจร I²t ความร้อนโรเตอร์ แรงดันตก เดินสตาร์ถาวรที่โหลดเบา กรณีศึกษา อดีต ปัจจุบัน อนาคต และแล็บจำลองพลวัต"],
    en: ["Star–delta analysis", "Star–Delta Analysis: Timer, Dead Time, Current and Energy", "How long should a star–delta timer run, and what causes the changeover surge? Dynamic simulations of dead time, phase order, rotor heat and energy."], tag: ["งานวิจัย + แล็บ", "Research + lab"] },
  { slug: "soft-starters", part: "starters", sym: "∠α", prefix: "T",
    th: ["ซอฟต์สตาร์ท · ออโต้ทรานส์", "ซอฟต์สตาร์ทเตอร์ ออโต้ทรานส์ฟอร์เมอร์ และการเปรียบเทียบวิธีสตาร์ทมอเตอร์: กระแส แรงบิด แรงดันตก และราคา", "ไทริสเตอร์ควบคุมมุมจุดชนวน ลดแรงดันแบบ ramp จำกัดกระแส ควบคุมแรงบิด บายพาสคอนแทกเตอร์ หยุดนุ่มสำหรับปั๊ม (water hammer) สตาร์ทด้วยออโต้ทรานส์ และตารางเลือกวิธีสตาร์ท"],
    name: "Soft starters, autotransformer starters and a comparison of motor starting methods", // English name shown on the Thai pages
    en: ["Soft starters", "Soft Starters, Autotransformers and Motor Starting Methods Compared", "How a soft starter works and how it compares with DOL, star–delta, autotransformer and VFD starting: current, torque, voltage dip, water hammer and cost."] },
  { slug: "applied-circuits", part: "starters", sym: "⚙", prefix: "A",
    th: ["วงจรประยุกต์", "วงจรควบคุมมอเตอร์ประยุกต์ในงานจริง: สตาร์ทเรียงลำดับ ปั๊มน้ำลูกลอย สลับปั๊ม ปั๊มลมสวิตช์ความดัน มอเตอร์สองความเร็ว และรีเลย์ป้องกันเฟส", "สตาร์ทเรียงลำดับด้วยไทเมอร์ สายพานหลายตัว ปั๊มน้ำควบคุมด้วยลูกลอยหรืออิเล็กโทรด สลับปั๊มหลัก-สำรอง Hand-Off-Auto ปั๊มลม มอเตอร์ดาห์ลันเดอร์ และรีเลย์ป้องกันเฟสขาด-กลับเฟส"],
    name: "Applied motor-control circuits from real plants", // English name shown on the Thai pages
    en: ["Applied circuits", "Applied Motor Control Circuits: Pumps, Conveyors and Compressors", "Contactor circuits from real plants: sequence starting, float-switch pumps, pump alternation, Hand-Off-Auto, compressors, two-speed motors, phase relays."] },
  { slug: "vfd", part: "vfd", sym: "V/f", prefix: "V",
    th: ["หลักการอินเวอร์เตอร์", "อินเวอร์เตอร์ (VFD) สำหรับมอเตอร์: วงจรเรียงกระแส บัส DC IGBT PWM การควบคุม V/f เวกเตอร์ และการต่อสายที่ถูกต้อง", "บัส DC 540–565 V จากไฟ 400 V PWM V/f คงที่และย่าน field weakening sensorless vector ห้ามมีคอนแทกเตอร์หรือคาปาซิเตอร์ด้านออก สายชีลด์ EMC ความยาวสาย dv/dt RCD Type B ตัวต้านทานเบรก และอินเวอร์เตอร์ 1 เฟสเข้า 3 เฟสออก"],
    name: "Variable frequency drives for motors", // English name shown on the Thai pages
    en: ["How a VFD works", "Variable-Frequency Drives (VFDs): How They Work and How to Wire Them", "Inside a VFD: rectifier, DC bus and IGBT inverter, V/f and vector control, input and output wiring, shielded cable, RCD type, braking and what to avoid."] },
  { slug: "vfd-applications", part: "vfd", sym: "n³", prefix: "P",
    th: ["ตั้งค่า · งานประยุกต์ VFD", "ตั้งค่าและใช้งานอินเวอร์เตอร์: พารามิเตอร์พื้นฐาน ความเร็วหลายสเต็ป 0–10 V / 4–20 mA ปั๊มแรงดันคงที่ PID และการประหยัดพลังงานตามกฎแอฟฟินิตี", "ขั้นตอนตั้งค่า 12 ข้อ เวลาเร่ง-ลด แหล่งคำสั่ง ความเร็วสเต็ป อินพุตแอนะล็อก ปั๊มน้ำแรงดันคงที่ สายพาน พัดลม กฎกำลัง ∝ n³ คำนวณการประหยัดพลังงานและระยะคืนทุน ลดพิกัดตามอุณหภูมิ และบายพาส"],
    name: "Setting up and applying VFDs", // English name shown on the Thai pages
    en: ["VFD setup", "VFD Setup and Applications: Parameters, PID Pumps, Energy Savings", "Set up any VFD in 12 steps: nameplate data, ramps, preset speeds, 0–10 V and 4–20 mA, constant-pressure PID pumps, energy savings and fault codes."] },
  { slug: "design-installation", part: "practice", sym: "✓", prefix: "K",
    th: ["ออกแบบ · ติดตั้ง · แก้ปัญหา", "ออกแบบและติดตั้งวงจรมอเตอร์: เลือกเบรกเกอร์ ขนาดสาย แรงดันตกขณะสตาร์ท ตู้ควบคุม ทดสอบ Megger และตารางแก้ปัญหา", "ขั้นตอนออกแบบ 10 ข้อ ขนาดสายตามกระแสและแรงดันตก มาตรฐานการติดตั้งทางไฟฟ้า วสท. และ IEC 60364 ตู้ IEC 61439 IP ความร้อนในตู้ ทดสอบความเป็นฉนวน ลูปเช็ก และอาการเสียที่พบบ่อยพร้อมสาเหตุ"],
    name: "Designing and installing motor circuits", // English name shown on the Thai pages
    en: ["Design and installation", "Motor Circuit Design and Installation: Devices, Cables and Testing", "Design a 400 V motor circuit in 10 steps: contactor, overload, breaker, cable size, voltage drop, panel and heat, then test, commission and troubleshoot it."] },
  { slug: "motor-lab", part: "practice", sym: "▶",
    th: ["ซิมูเลเตอร์วงจรสตาร์ท", "ซิมูเลเตอร์วงจรสตาร์ทมอเตอร์: DOL กลับทางหมุน สตาร์-เดลต้า ซอฟต์สตาร์ท และอินเวอร์เตอร์ เห็นกระแส แรงบิด ความเร็ว และหน้าสัมผัสทำงานจริง", "กดปุ่ม START STOP เห็นเส้นทางไฟในวงจรควบคุม คอนแทกเตอร์ดูด ไทเมอร์นับ กราฟกระแส แรงบิด ความเร็วรอบแบบเรียลไทม์ ใส่ความผิดพลาด เช่น โอเวอร์โหลด เฟสขาด และเปรียบเทียบวิธีสตาร์ท"],
    name: "Motor starter simulator", // English name shown on the Thai pages
    en: ["Starter simulator", "Motor Starter Simulator: DOL, Star–Delta, Soft Starter, VFD", "A free online motor starting simulator: press START and watch contactors, timers, current, speed and torque for DOL, star–delta, soft starter and VFD."], tag: ["ซิมูเลเตอร์ + ใบงาน", "Simulator + worksheets"] },
];

const PLC_PARTS = [
  { id: "basics", n: 1, title: "พื้นฐาน PLC และฮาร์ดแวร์", en: "PLC Basics & Hardware", blurb: "PLC คืออะไร โครงสร้าง วงรอบการสแกน มาตรฐาน IEC 61131 และการต่อสายอินพุต-เอาต์พุต PNP/NPN" },
  { id: "programming", n: 2, title: "การเขียนโปรแกรม", en: "Programming", blurb: "แลดเดอร์ ไทเมอร์ เคาน์เตอร์ และภาษา IEC 61131-3 ทั้ง 5 แบบ พร้อมตัวอย่างโค้ดเดียวกันหลายภาษา" },
  { id: "applications", n: 3, title: "งานประยุกต์ในโรงงาน", en: "Industrial Applications", blurb: "ควบคุมมอเตอร์ด้วย PLC การควบคุมแบบลำดับขั้น อนาล็อก PID และสั่งงานอินเวอร์เตอร์" },
  { id: "practice", n: 4, title: "ติดตั้ง ความปลอดภัย และแล็บ", en: "Commissioning, Safety & Lab", blurb: "ขั้นตอนทดสอบระบบ ความปลอดภัยเครื่องจักร การแก้ปัญหา และซิมูเลเตอร์แลดเดอร์ในเบราว์เซอร์" },
];
const PLC_PARTS_EN = [
  { id: "basics", n: 1, title: "PLC basics and hardware", en: "PLC basics and hardware", blurb: "What a PLC is, its architecture, the scan cycle, IEC 61131 and PNP/NPN input and output wiring" },
  { id: "programming", n: 2, title: "Programming", en: "Programming", blurb: "Ladder logic, timers, counters and the five IEC 61131-3 languages, with the same program in several languages" },
  { id: "applications", n: 3, title: "Industrial applications", en: "Industrial applications", blurb: "Motor control with a PLC, sequential control, analog and PID, and commanding a VFD" },
  { id: "practice", n: 4, title: "Commissioning, safety and lab", en: "Commissioning, safety and lab", blurb: "Commissioning procedure, machine safety, troubleshooting and an in-browser ladder simulator" },
];

const PLC_SUB = [
  { slug: "plc-fundamentals", part: "basics", sym: "CPU", prefix: "F",
    th: ["PLC คืออะไร · สแกน", "PLC คืออะไร: โครงสร้าง CPU หน่วยความจำ I/O วงรอบการสแกน เวลาสแกน มาตรฐาน IEC 61131 และการเลือก PLC", "ประวัติจากรีเลย์สู่ PLC สถาปัตยกรรม การสแกนอินพุต-โปรแกรม-เอาต์พุต เวลาสแกนและเวลาตอบสนอง PLC แบบคอมแพกต์ โมดูลาร์ เซฟตี้ เทียบรีเลย์และไมโครคอนโทรลเลอร์ และยี่ห้อที่ใช้ในภูมิภาค"],
    name: "What a PLC is", // English name shown on the Thai pages
    en: ["What is a PLC?", "What Is a PLC? CPU, I/O Modules and the Scan Cycle", "PLC fundamentals: power supply, CPU, memory and I/O modules, the scan cycle, scan time, PLCs vs. relays and microcontrollers, and how to choose one."] },
  { slug: "io-wiring", part: "basics", sym: "24V", prefix: "W",
    th: ["ต่อสาย I/O · PNP/NPN", "การต่อสายอินพุต-เอาต์พุต PLC: ซิงก์-ซอร์ส เซนเซอร์ PNP/NPN เอาต์พุตรีเลย์-ทรานซิสเตอร์ โหลดเหนี่ยวนำ และแหล่งจ่าย 24 VDC", "อินพุต 24 VDC ตาม IEC 61131-2 ซิงก์กับซอร์ส เซนเซอร์ 3 สาย PNP NPN และ 2 สาย เอาต์พุตรีเลย์ ทรานซิสเตอร์ ไทรแอก ไดโอดและ RC สนับเบอร์ รีเลย์ต่อกลาง อนาล็อก 4–20 mA และการเลือกแหล่งจ่าย"],
    name: "Wiring PLC inputs and outputs", // English name shown on the Thai pages
    en: ["I/O wiring", "PLC I/O Wiring: Sinking, Sourcing, PNP and NPN Sensors", "Wire PLC inputs and outputs correctly: sinking and sourcing, PNP and NPN sensors, relay and transistor outputs, flyback diodes and the 24 VDC supply."] },
  { slug: "ladder-basics", part: "programming", sym: "┤├", prefix: "B",
    th: ["แลดเดอร์พื้นฐาน", "แลดเดอร์ไดอะแกรมพื้นฐาน: หน้าสัมผัส NO NC คอยล์ AND OR ล็อกตัวเอง SET RESET ขอบสัญญาณ และพีชคณิตบูลีน", "อ่านแลดเดอร์เหมือนวงจรรีเลย์ ตารางความจริง ปุ่ม STOP ที่ต่อแบบ NC ใช้หน้าสัมผัส NO ในโปรแกรม ทำไม? คอยล์ซ้ำ ขอบขาขึ้น-ขาลง และรูปแบบแอดเดรส Mitsubishi Omron Siemens IEC"],
    name: "Ladder diagram basics", // English name shown on the Thai pages
    en: ["Ladder basics", "Ladder Logic Basics: Contacts, Coils, Latching and Edges", "Learn ladder logic from scratch: NO and NC contacts, coils, AND and OR, seal-in circuits, SET and RESET, edge detection and why STOP buttons are wired NC."] },
  { slug: "timers-counters", part: "programming", sym: "TON", prefix: "T",
    th: ["ไทเมอร์ · เคาน์เตอร์", "ไทเมอร์และเคาน์เตอร์ตาม IEC 61131-3: TON TOF TP CTU CTD CTUD พร้อมไดอะแกรมเวลาและตัวอย่างงานจริง", "หน่วงเวลาเปิด หน่วงเวลาปิด พัลส์ วงจรไฟกะพริบ นับชิ้นงาน รีเซ็ต เคาน์เตอร์ความเร็วสูง และกับดักเวลาสแกน"],
    name: "IEC 61131-3 timers and counters", // English name shown on the Thai pages
    en: ["Timers and counters", "PLC Timers and Counters: TON, TOF, TP, CTU and CTD", "IEC 61131-3 timers and counters explained with timing diagrams: TON, TOF, TP, CTU, CTD and CTUD, practical circuits and their names in each PLC brand."] },
  { slug: "iec-languages", part: "programming", sym: "ST", prefix: "L",
    th: ["ภาษา IEC 61131-3", "ภาษาโปรแกรม PLC ตาม IEC 61131-3: LD FBD ST SFC และ IL โปรแกรมเดียวกันในหลายภาษา ชนิดข้อมูล และการเลือกใช้", "แลดเดอร์ ฟังก์ชันบล็อก Structured Text Sequential Function Chart ชนิดข้อมูล BOOL INT REAL TIME ฟังก์ชันบล็อกที่สร้างเอง และเมื่อไรควรใช้ภาษาไหน"],
    name: "PLC programming languages in IEC 61131-3", // English name shown on the Thai pages
    en: ["IEC 61131-3 languages", "PLC Programming Languages (IEC 61131-3): LD, FBD, ST, SFC", "The IEC 61131-3 languages compared by writing one motor program in each: ladder, function blocks, structured text and SFC, with data types explained."] },
  { slug: "plc-motor-control", part: "applications", sym: "M", prefix: "M",
    th: ["ควบคุมมอเตอร์ด้วย PLC", "ควบคุมมอเตอร์ด้วย PLC: DOL กลับทางหมุน สตาร์-เดลต้า รายการ I/O การต่อสาย อินเตอร์ล็อกฮาร์ดไวร์ และการตรวจสอบป้อนกลับคอนแทกเตอร์", "แปลงวงจรคอนแทกเตอร์เป็นแลดเดอร์และ ST สิ่งที่ต้องคงไว้ในฮาร์ดแวร์ อินพุตโอเวอร์โหลด ตรวจคอนแทกเตอร์ค้าง และแบบวงจร PLC ควบคุมสตาร์-เดลต้าครบชุด"],
    name: "Motor control with a PLC", // English name shown on the Thai pages
    en: ["Motor control with a PLC", "Motor Control With a PLC: DOL, Reversing and Star–Delta", "Convert contactor circuits to PLC programs safely: I/O lists, wiring, hard-wired interlocks, DOL, reversing and star–delta code, and contactor feedback."] },
  { slug: "sequential-control", part: "applications", sym: "SFC", prefix: "S",
    th: ["ควบคุมแบบลำดับขั้น", "การควบคุมแบบลำดับขั้น: สเตตแมชชีน SFC/GRAFCET สัญญาณไฟจราจร สายพานคัดแยก และถังผสมแบบแบตช์", "ออกแบบด้วยแผนภาพสถานะ ขั้นและเงื่อนไขเปลี่ยนขั้น เขียนเป็นแลดเดอร์แบบ SET/RESET และ ST แบบ CASE โหมดอัตโนมัติ-มือ หยุดฉุกเฉินและการกลับสู่จุดเริ่ม"],
    name: "Sequential control", // English name shown on the Thai pages
    en: ["Sequential control", "Sequential Control With a PLC: State Machines and SFC", "Design sequential PLC programs with state diagrams and SFC, then code them in ladder or Structured Text: traffic lights, batch mixing and tank filling."] },
  { slug: "analog-pid-vfd", part: "applications", sym: "PID", prefix: "P",
    th: ["อนาล็อก · PID · สั่ง VFD", "อนาล็อก PID และการสั่งงานอินเวอร์เตอร์ด้วย PLC: สเกล 4–20 mA บล็อก PID ปั๊มแรงดันคงที่ และ Modbus RTU", "สูตรสเกลค่า raw เป็นหน่วยวิศวกรรม ตรวจสายขาด PID แบบ positional ปรับจูน สั่ง VFD ด้วยดิจิทัล อนาล็อก และ Modbus RTU พร้อมแผนที่รีจิสเตอร์ตัวอย่าง"],
    name: "Analog, PID and commanding VFDs from a PLC", // English name shown on the Thai pages
    en: ["Analog, PID and VFD", "PLC Analog, PID and VFD Control: 4–20 mA and Modbus", "Scale 4–20 mA signals, detect a broken wire, set up the PID block for a constant-pressure pump, and command a VFD by digital, analog or Modbus signals."] },
  { slug: "commissioning-safety", part: "practice", sym: "⚠", prefix: "K",
    th: ["ทดสอบระบบ · ความปลอดภัย", "ทดสอบระบบ PLC ความปลอดภัยเครื่องจักร และการแก้ปัญหา: ลูปเช็ก การ Force หยุดฉุกเฉิน IEC 60204-1 ISO 13849 และเอกสาร", "ขั้นตอนก่อนจ่ายไฟ ทดสอบ I/O ทีละจุด อันตรายของการ Force หมวดหยุด 0/1/2 รีเลย์เซฟตี้ PL และ SIL การสำรองโปรแกรม และผังแก้ปัญหา"],
    name: "PLC commissioning, machine safety and troubleshooting", // English name shown on the Thai pages
    en: ["Commissioning and safety", "PLC Commissioning, Machine Safety and Troubleshooting", "Commission a PLC system step by step: I/O and loop checks, forcing, backups, emergency stop to IEC 60204-1, ISO 13849 levels and troubleshooting."] },
  { slug: "plc-lab", part: "practice", sym: "▶",
    th: ["ซิมูเลเตอร์แลดเดอร์", "ซิมูเลเตอร์ PLC แลดเดอร์ในเบราว์เซอร์: เขียนโปรแกรม เห็นกระแสไหลในแลดเดอร์ ไทเมอร์ เคาน์เตอร์ และตัวอย่างพร้อมใช้", "แก้ไขโปรแกรมแบบข้อความ แสดงเป็นแลดเดอร์อัตโนมัติ กดอินพุตแล้วเห็นการสแกน TON TOF CTU SET RESET ขอบสัญญาณ ตัวอย่าง DOL กลับทาง สตาร์-เดลต้า ไฟจราจร ถังน้ำ และใบงาน"],
    name: "In-browser PLC ladder simulator", // English name shown on the Thai pages
    en: ["Ladder simulator", "Free Online PLC Ladder Simulator", "Write a ladder program in your browser and watch the power flow: timers, counters, edges and ready-made examples, from star–delta to traffic lights."], tag: ["ซิมูเลเตอร์ + ใบงาน", "Simulator + worksheets"] },
];

const mkSub = (list, lang) => list.map((s) => {
  const [short, title, summary] = s[lang];
  const o = { slug: s.slug, part: s.part, short, title, en: s.name || s.en[1].split(":")[0], sym: s.sym, summary };
  if (s.prefix) o.prefix = s.prefix;
  if (s.tag) o.tag = s.tag[lang === "th" ? 0 : 1];
  return o;
});

export const MC_PLC_TOPICS = [
  {
    // Topic 21: AC motor control with magnetic contactors, star-delta, soft starters and VFDs (5 parts × 15 pages).
    // Tools: assets/mc-calc.js (EEKit calculators data-mc=…), assets/mc-lab.js (starter simulator .mc-lab), figures from scripts/mc_figs.py.
    slug: "motor-control",
    enSlug: "en/motor-control",
    title: "การควบคุมมอเตอร์ไฟฟ้ากระแสสลับด้วยแมกเนติกคอนแทกเตอร์และอินเวอร์เตอร์",
    en: "AC Motor Control: Contactors, Star–Delta & VFDs",
    sym: "M3~",
    hubFx: true, hubShort: "ภาพรวม", hubPrefix: "H",
    summary: "มอเตอร์เหนี่ยวนำสามเฟสสำหรับอุตสาหกรรมบนระบบ 230/400 V 50 Hz ของไทยและเพื่อนบ้าน การต่อสตาร์-เดลต้า แมกเนติกคอนแทกเตอร์ โอเวอร์โหลด สัญลักษณ์และแบบวงจร IEC วงจร DOL กลับทางหมุน สตาร์-เดลต้าแบบละเอียด ซอฟต์สตาร์ท อินเวอร์เตอร์ VFD การออกแบบติดตั้ง และซิมูเลเตอร์",
    fxHint: "พิมพ์ เช่น slip, rpm, สตาร์, เดลต้า, 0.58, ac-3, overload, กระแสสตาร์ท, v/f, n³, แรงดันตก, สาย",
    parts: MC_PARTS,
    sub: mkSub(MC_SUB, "th"),
  },
  {
    // Topic 22: PLC automation (4 parts × 10 pages). Tool: assets/plc-sim.js (ladder simulator .plc-sim), figures from scripts/mc_figs.py.
    slug: "plc",
    enSlug: "en/plc",
    title: "การควบคุมอัตโนมัติด้วย PLC",
    en: "PLC Automation",
    sym: "PLC",
    hubFx: true, hubShort: "ภาพรวม", hubPrefix: "H",
    summary: "PLC ตั้งแต่โครงสร้างและวงรอบการสแกน การต่อสาย I/O PNP/NPN แลดเดอร์ ไทเมอร์ เคาน์เตอร์ ภาษา IEC 61131-3 ควบคุมมอเตอร์ DOL กลับทาง สตาร์-เดลต้า การควบคุมแบบลำดับขั้น อนาล็อก PID สั่งอินเวอร์เตอร์ ทดสอบระบบและความปลอดภัย พร้อมซิมูเลเตอร์แลดเดอร์ในเบราว์เซอร์",
    fxHint: "พิมพ์ เช่น scan, pnp, npn, ton, ctu, set, edge, scaling, 4-20, pid, modbus, sfc",
    parts: PLC_PARTS,
    sub: mkSub(PLC_SUB, "th"),
  },
  {
    slug: "en/motor-control",
    blurb: "Contactors, overload relays, DOL, reversing and star–delta starters, soft starters and VFDs on a 400 V, 50 Hz supply, with a starting simulator.", // card on the English home page
    lang: "en", num: 21, thSlug: "motor-control",
    title: "AC Motor Control With Contactors and VFDs",
    en: "AC Motor Control",
    sym: "M3~",
    hubFx: true, hubShort: "Overview", hubPrefix: "H",
    summary: "A complete course on three-phase motor control for 230/400 V, 50 Hz systems: contactors, DOL, reversing and star–delta starters, soft starters and VFDs.",
    fxHint: "Try slip, rpm, star, delta, 0.58, ac-3, overload, starting current, v/f, n³, voltage drop, cable",
    parts: MC_PARTS_EN,
    sub: mkSub(MC_SUB, "en"),
  },
  {
    slug: "en/plc",
    blurb: "Scan cycle, sink and source wiring, ladder logic, timers and counters, sequential control and analog PID, with a ladder simulator in the browser.", // card on the English home page
    lang: "en", num: 22, thSlug: "plc",
    title: "PLC Automation Course With a Ladder Simulator",
    en: "PLC Automation",
    sym: "PLC",
    hubFx: true, hubShort: "Overview", hubPrefix: "H",
    summary: "A complete PLC course: scan cycle, I/O wiring, ladder logic, timers, counters, IEC 61131-3 languages, motor control, analog PID and a ladder simulator.",
    fxHint: "Try scan, pnp, npn, ton, ctu, set, edge, scaling, 4-20, pid, modbus, sfc",
    parts: PLC_PARTS_EN,
    sub: mkSub(PLC_SUB, "en"),
  },
];
