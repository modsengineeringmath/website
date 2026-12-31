/* Closed-loop buck converter engine: voltage mode (vmc), peak current mode (pcmc) and average current mode (acmc).
   window.BuckCtl, or require() in Node (copy to .cjs because package.json is "type":"module"). No DOM, no dependencies.

   Frequency domain. The power stage is read as a voltage divider: the averaged switch node d·vin drives ZL = rL + sL into
   Zp = R ∥ (rC + 1/sC). All six power-stage functions follow from that, and one picture covers the three control laws:
       d̂ = Fm·( Hc·v̂c − Hi·îL + kf·v̂in + kr·v̂o )        Ti = Fm·Hi·Gid        T = Gc·Gvc
     vmc   Hc = 1        Hi = 0            Fm = 1/VM
     pcmc  Hc = 1        Hi = Ri·He(s)     Fm = 1/((Sn+Se)Ts), kf, kr, He: Ridley's sampled model (or model:"ideal" = current source)
     acmc  Hc = 1+Gci    Hi = Ri·Gci       Fm = 1/VM
   Compensators are the real op-amp networks (R1 R2 R3 C1 C2 C3), so rounding to E-series values and a finite gain–bandwidth
   product show up in the loop.

   Time domain. simulate() integrates power stage + op-amp networks with RK4 inside every switch interval; the comparator edge, the end
   of the diode current and the load/line events are located exactly. averaged() is the same circuit with the switch replaced by d·vin.
   measure() is a virtual network analyzer: it injects a small sine into the switching circuit and correlates, so every closed form
   can be checked against a simulation that does not use it (scripts/test-buck-ctl.mjs). */
(function (root) {
  "use strict";
  var PI2 = 2 * Math.PI, DEG = 180 / Math.PI;

  // ------------------------------------------------------------------------------------------------ complex numbers [re, im]
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function div(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function sc(a, k) { return [a[0] * k, a[1] * k]; }
  function par(a, b) { return div(mul(a, b), add(a, b)); }
  // the angle x (degrees) moved by full turns to within ±180° of ref
  function near(x, ref) { var d = x - ref; return !isFinite(d) ? x : d > 180 ? x - 360 * Math.ceil((d - 180) / 360) : d < -180 ? x + 360 * Math.ceil((-180 - d) / 360) : x; }
  function abs(a) { return Math.hypot(a[0], a[1]); }
  function arg(a) { return Math.atan2(a[1], a[0]) * DEG; }
  var ONE = [1, 0];

  // ------------------------------------------------------------------------------------------------ circuit values
  var DEF = { Vin: 12, Vo: 5, R: 2.5, L: 100e-6, rL: 0.04, C: 470e-6, rC: 0.04, fs: 50e3, Vm: 2.5, Vref: 2.5, R1: 10e3, Ri: 0.4, Se: 10e3,
    Ron: 0, Vf: 0, Rd: 0, sync: false, Dmax: 0.9, vcMax: 5, vcLim: 0, gbw: 0, model: "ridley" }; // vcLim > 0: clamp of the error amplifier = current limit in the current modes
  function norm(p) {
    var q = {}, k;
    for (k in DEF) q[k] = DEF[k];
    for (k in p) if (p[k] !== undefined && !(typeof p[k] === "number" && isNaN(p[k]))) q[k] = p[k];
    if (q.sync) { q.Vf = 0; q.Rd = q.Ron; }
    if (!(q.vcLim > 0)) q.vcLim = q.vcMax;
    q.Ts = 1 / q.fs;
    q.Io = q.Vo / q.R;
    // duty that holds Vo with the resistive drops and the diode (continuous conduction)
    q.D = (q.Vo + q.Vf + q.Io * (q.rL + q.Rd)) / (q.Vin + q.Vf - q.Io * (q.Ron - q.Rd));
    q.Vx = q.Vin + q.Vf - q.Io * (q.Ron - q.Rd);          // swing of the switch node = gain from d to its average
    q.re = q.rL + q.D * q.Ron + (1 - q.D) * q.Rd;         // averaged series resistance
    q.m1 = (q.Vin - q.Vo - q.Io * (q.rL + q.Ron)) / q.L;  // inductor current slopes (A/s), both positive
    q.m2 = (q.Vo + q.Vf + q.Io * (q.rL + q.Rd)) / q.L;
    q.dI = q.m1 * q.D * q.Ts;
    q.Sn = q.Ri * q.m1; q.Sf = q.Ri * q.m2;               // the same slopes at the current-sense output (V/s)
    q.mc = 1 + q.Se / q.Sn;
    q.f0 = 1 / (PI2 * Math.sqrt(q.L * q.C)); q.fesr = q.rC > 0 ? 1 / (PI2 * q.rC * q.C) : Infinity;
    q.fpl = 1 / (PI2 * (q.R + q.rC) * q.C);               // load pole seen when the inductor acts as a current source
    q.ccm = q.sync || q.Io > q.dI / 2;
    return q;
  }

  // ------------------------------------------------------------------------------------------------ power stage at s = jw
  function plant(q, w) {
    var Zc = [q.rC, -1 / (w * q.C)], Zp = par([q.R, 0], Zc), ZL = [q.re, w * q.L], den = add(ZL, Zp), k = div(Zp, den), y = div(ONE, den);
    return { Zp: Zp, ZL: ZL, Gvd: sc(k, q.Vx), Gid: sc(y, q.Vx), Gvg: sc(k, q.D), Gig: sc(y, q.D), Zo: mul(k, ZL), Giz: k };
  }

  // ------------------------------------------------------------------------------------------------ op-amp compensators
  // net: {type: 2|3, R1, R2, C1, C2, R3, C3}   C1 in series with R2, C2 across both, R3–C3 across R1
  function corners(n) {
    var o = { wi: 1 / (n.R1 * (n.C1 + n.C2)), wz1: 1 / (n.R2 * n.C1), wp1: (n.C1 + n.C2) / (n.R2 * n.C1 * n.C2) };
    if (n.type === 3) { o.wz2 = 1 / ((n.R1 + n.R3) * n.C3); o.wp2 = 1 / (n.R3 * n.C3); }
    return o;
  }
  // corner frequencies (Hz) → components, given R1
  function network(c, R1) {
    var wi = PI2 * c.fi, z1 = PI2 * c.fz1, p1 = PI2 * c.fp1, Cs = 1 / (wi * R1), C2 = Cs * z1 / p1, C1 = Cs - C2, n = { type: c.fz2 ? 3 : 2, R1: R1, R2: 1 / (z1 * C1), C1: C1, C2: C2 };
    if (c.fz2) { n.R3 = R1 / (c.fp2 / c.fz2 - 1); n.C3 = 1 / (PI2 * c.fp2 * n.R3); }
    return n;
  }
  // Z2/Z1 of the network at s = jw (sign of the inversion left out); gbw > 0 (Hz) adds the op-amp's finite gain–bandwidth product
  function gc(n, w, gbw, Rb) {
    var s = [0, w], Z2 = par([0, -1 / (w * n.C2)], [n.R2, -1 / (w * n.C1)]), Z1 = [n.R1, 0];
    if (n.type === 3) Z1 = par(Z1, [n.R3, -1 / (w * n.C3)]);
    var g = div(Z2, Z1);
    if (gbw > 0) {
      var Zg = Rb ? par(Z1, [Rb, 0]) : Z1, noise = add(ONE, div(Z2, Zg)), A = div([PI2 * gbw, 0], s);
      g = div(g, add(ONE, div(noise, A)));
    }
    return g;
  }

  // ------------------------------------------------------------------------------------------------ the three control laws
  function He(q, w) { var wn = Math.PI / q.Ts, x = w / wn; return [1 - x * x, -x * Math.PI / 2]; } // 1 + s/(wn·Qz) + s²/wn², Qz = −2/π
  // everything about the loop at one frequency. comp = {ea: net, ci: net (acmc)}
  function at(q, mode, comp, f) {
    var w = PI2 * f, g = plant(q, w), o = { f: f, g: g }, Fm, Hc = ONE, Hi = [0, 0], kf = 0, kr = 0, Gci = null;
    if (mode === "pcmc" && q.model === "ideal") {          // inductor = current source vc/Ri
      o.Ti = [Infinity, 0]; o.Gvc = sc(g.Zp, 1 / q.Ri); o.ZoOl = g.Zp; o.GvgOl = [0, 0];
    } else {
      if (mode === "pcmc") {
        Fm = 1 / ((q.Sn + q.Se) * q.Ts); Hi = sc(He(q, w), q.Ri);
        kf = -(q.D * q.Ts * q.Ri / q.L) * (1 - q.D / 2); kr = q.Ts * q.Ri / (2 * q.L);
      } else {
        Fm = 1 / q.Vm;
        if (mode === "acmc") { Gci = gc(comp.ci, w, q.gbw); Hc = add(ONE, Gci); Hi = sc(Gci, q.Ri); }
      }
      o.Fm = Fm; o.Gci = Gci;
      o.Ti = sc(mul(Hi, g.Gid), Fm);
      // d̂·[1 + Ti − Fm·kr·Gvd] = Fm·[Hc·v̂c + (kf − Hi·Gig + kr·Gvg)·v̂in + (−Hi·Giz − kr·Zo)·îz]
      var den = sub(add(ONE, o.Ti), sc(g.Gvd, Fm * kr)), dvc = div(sc(Hc, Fm), den);
      var dvg = div(sc(add(sub([kf, 0], mul(Hi, g.Gig)), sc(g.Gvg, kr)), Fm), den), diz = div(sc(sub(sc(mul(Hi, g.Giz), -1), sc(g.Zo, kr)), Fm), den);
      o.Gvc = mul(g.Gvd, dvc);
      o.GvgOl = add(g.Gvg, mul(g.Gvd, dvg));
      o.ZoOl = sub(g.Zo, mul(g.Gvd, diz));                 // Zo = −v̂o/îz
    }
    if (comp && comp.ea) {
      o.Gc = gc(comp.ea, w, q.gbw, q.R1 * q.Vref / Math.max(1e-9, q.Vo - q.Vref));
      o.T = mul(o.Gc, o.Gvc);
      var k = add(ONE, o.T);
      o.Tcl = div(o.T, k); o.ZoCl = div(o.ZoOl, k); o.GvgCl = div(o.GvgOl, k); o.S = div(ONE, k);
    }
    return o;
  }
  // Bode data of any quantity of at(): magnitude in dB and unwrapped phase in degrees
  function sweep(q, mode, comp, keys, f0, f1, n) {
    var out = { f: [] }, prev = {}, i;
    keys.forEach(function (k) { out[k] = { mag: [], ph: [] }; });
    for (i = 0; i < n; i++) {
      var f = f0 * Math.pow(f1 / f0, i / (n - 1)), a = at(q, mode, comp, f);
      out.f.push(f);
      keys.forEach(function (k) {
        var v = k === "Gvd" || k === "Zo" || k === "Gvg" || k === "Gid" || k === "Zp" ? a.g[k] : a[k], ph = arg(v);
        if (prev[k] != null) ph = near(ph, prev[k]);
        prev[k] = ph; out[k].mag.push(20 * Math.log10(Math.max(abs(v), 1e-12))); out[k].ph.push(ph);
      });
    }
    return out;
  }
  // crossover, phase margin and gain margin of T (key "T") or of the inner loop (key "Ti"); a negative gain margin means unstable
  function margins(q, mode, comp, key) {
    key = key || "T";
    var F = function (f) { return at(q, mode, comp, f)[key]; }, lo = 20, hi = 0.499 * q.fs, n = 600, i, f, pf = lo, pm = abs(F(lo)), fc = null, res = { fc: NaN, pm: NaN, gm: Infinity, f180: NaN, crossings: 0 };
    for (i = 1; i < n; i++) {
      f = lo * Math.pow(hi / lo, i / (n - 1)); var m = abs(F(f));
      if (pm > 1 && m <= 1) { res.crossings++; var a = pf, b = f; for (var k = 0; k < 50; k++) { var c = Math.sqrt(a * b); if (abs(F(c)) > 1) a = c; else b = c; } fc = Math.sqrt(a * b); }
      pf = f; pm = m;
    }
    if (fc == null) return res;
    res.fc = fc;
    // phase followed from low frequency, so that −190° is not read as +170°
    var ph = null, x, N = 400, last = null, lastF = null, g180 = null;
    for (i = 0; i < N; i++) {
      f = lo * Math.pow(hi / lo, i / (N - 1)); x = arg(F(f));
      if (last != null) x = near(x, last);
      if (last != null && lastF < fc && f >= fc) ph = last + (x - last) * Math.log(fc / lastF) / Math.log(f / lastF);
      if (g180 == null && f > fc && last != null && last > -180 && x <= -180) { var t = (last + 180) / (last - x); g180 = lastF * Math.pow(f / lastF, t); }
      last = x; lastF = f;
    }
    var exact = near(arg(F(fc)), ph);
    res.pm = 180 + exact;
    if (g180) { res.f180 = g180; res.gm = -20 * Math.log10(abs(F(g180))); }
    // peak current mode compares the current once per cycle: at fs/2 the sampled loop gain is real, so |T(fs/2)| must stay below 1 as well
    // (and −∞ when a current error already grows by itself, |Sf − Se| ≥ Sn + Se)
    if (mode === "pcmc" && key === "T" && q.model !== "ideal") { var e = Math.abs(q.Sf - q.Se) >= q.Sn + q.Se ? -Infinity : -20 * Math.log10(abs(F(q.fs / 2))); if (!(res.gm < e)) { res.gm = e; res.f180 = q.fs / 2; } }
    return res;
  }

  // ------------------------------------------------------------------------------------------------ design
  // place poles and zeros, then choose the integrator gain so that |T(j2πfc)| = 1. c: {fc, fz1, fp1, fz2?, fp2?}
  function place(gain, c, R1) { // gain(f) = |plant seen by this compensator| at f
    var one = function (f0) { return [1, c.fc / f0]; };
    var m = 1 / (PI2 * c.fc) * abs(one(c.fz1)) / abs(one(c.fp1)); if (c.fz2) m *= abs(one(c.fz2)) / abs(one(c.fp2));
    var o = { fi: 1 / (m * gain(c.fc)) / PI2, fz1: c.fz1, fp1: c.fp1, fz2: c.fz2, fp2: c.fp2 };
    return network(o, R1);
  }
  // k factor: spread poles and zeros around fc until the boost gives the phase margin asked for
  function kfactor(F, fc, pm, R1, type) { // F(f) → complex gain seen by the compensator
    var v = F(fc), P = arg(v); if (P > 0) P -= 360;
    var boost = pm - P - 90, k, c = { fc: fc };
    if (!type) type = boost > 80 ? 3 : 2;
    boost = Math.min(boost, type === 3 ? 172 : 86); if (boost < 5) boost = 5;
    if (type === 3) { k = Math.pow(Math.tan((boost / 4 + 45) / DEG), 2); c.fz1 = c.fz2 = fc / Math.sqrt(k); c.fp1 = c.fp2 = fc * Math.sqrt(k); }
    else { k = Math.tan((boost / 2 + 45) / DEG); c.fz1 = fc / k; c.fp1 = fc * k; }
    var n = place(function (f) { return abs(F(f)); }, c, R1); n.k = k; n.boost = boost; n.P = P;
    return n;
  }
  // default design rules used on the lesson pages
  function rules(q, mode, o) {
    o = o || {};
    var fc = o.fc || (mode === "acmc" ? q.fs / 20 : q.fs / 10), half = q.fs / 2, z = Math.min(q.fesr, half);
    if (mode === "vmc") return { fc: fc, fz1: o.fz1 || 0.75 * q.f0, fz2: o.fz2 || q.f0, fp1: o.fp1 || z, fp2: o.fp2 || half };
    return { fc: fc, fz1: o.fz1 || fc / (mode === "acmc" ? 3 : 4), fp1: o.fp1 || z };
  }
  function rulesCi(q, o) { o = o || {}; var fc = o.fci || 0.16 * q.fs; return { fc: fc, fz1: o.fciz || fc / 5, fp1: o.fcip || q.fs }; }
  // comp for one mode. o: {fc, fz1, fz2, fp1, fp2, fci, fciz, fcip, pm (k factor when set), round, Rc1}
  function design(p, mode, o) {
    var q = norm(p), comp = {}, G; o = o || {};
    if (mode === "acmc") {
      comp.ci = place(function (f) { var g = plant(q, PI2 * f); return abs(g.Gid) * q.Ri / q.Vm; }, rulesCi(q, o), o.Rc1 || q.R1);
      if (o.round) comp.ci = roundNet(comp.ci);
    }
    G = function (f) { return at(q, mode, comp, f).Gvc; };
    comp.ea = o.pm ? kfactor(G, rules(q, mode, o).fc, o.pm, q.R1, mode === "vmc" ? 3 : 2) : place(function (f) { return abs(G(f)); }, rules(q, mode, o), q.R1);
    if (o.round) comp.ea = roundNet(comp.ea);
    return comp;
  }
  // slope limit of average current mode: the amplified down-slope at the comparator must stay below the ramp (gain of the flat part)
  function ciGainMax(q) { return q.Vm * q.fs / q.Sf; }
  function ciGainMid(ci) { return ci.R2 / ci.R1 * ci.C1 / (ci.C1 + ci.C2); }

  var E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2], E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
  function nearest(x, S) {
    if (!(x > 0) || !isFinite(x)) return x;
    var e = Math.floor(Math.log10(x)), best = null, bd = Infinity, i, d;
    for (d = e - 1; d <= e + 1; d++) for (i = 0; i < S.length; i++) { var v = S[i] * Math.pow(10, d), r = Math.abs(Math.log(v / x)); if (r < bd) { bd = r; best = v; } }
    return +best.toPrecision(3);
  }
  function roundNet(n) {
    var o = { type: n.type, R1: nearest(n.R1, E24), R2: nearest(n.R2, E24), C1: nearest(n.C1, E12), C2: nearest(n.C2, E12) };
    if (n.type === 3) { o.R3 = nearest(n.R3, E24); o.C3 = nearest(n.C3, E12); }
    return o;
  }

  // ------------------------------------------------------------------------------------------------ time domain
  // cfg: {p, mode, comp, tEnd, nsub, events: [{t, R, Iz, Vin}], settle (periods before t = 0), capture: [t0, t1] (fine waveforms),
  //       inject: {what: "v"|"i"|"vc"|"vin"|"iz", amp, f}, freeze (outer loop open: vc held), soft (s)}
  // States: iL, vC | v1 (C1), v2 (C2), v3 (C3) of the error amplifier | u1 (C1), u2 (C2) of the current amplifier
  function simulate(cfg) { return run(cfg, false); }
  function averaged(cfg) { return run(cfg, true); }
  function run(cfg, avgModel) {
    var q = norm(cfg.p), mode = cfg.mode, ea = cfg.comp.ea, ci = cfg.comp.ci || null, Ts = q.Ts, N = cfg.nsub || (avgModel ? 20 : 100), h0 = Ts / N;
    var ib = (q.Vo - q.Vref) / q.R1, isAc = mode === "acmc", isPc = mode === "pcmc", t3 = ea.type === 3;
    var ev = (cfg.events || []).slice().sort(function (a, b) { return a.t - b.t; }), ei = 0;
    var Rl = q.R, Iz = 0, Vin = q.Vin, inj = cfg.inject || null, wi = inj ? PI2 * inj.f : 0, frozen = !!cfg.freeze, Rc = 1 + q.rC / Rl, on = true, open = cfg.duty != null; // open: fixed duty, no control
    var x = new Float64Array(7), k1 = new Float64Array(7), k2 = new Float64Array(7), k3 = new Float64Array(7), k4 = new Float64Array(7), y = new Float64Array(7), i;
    // operating point: average values; the first `settle` periods let the ripple settle around it
    var D = q.D, IL = q.Io, vc0;
    if (isPc) vc0 = q.Ri * (IL + q.dI / 2) + q.Se * D * Ts; else if (isAc) vc0 = q.Ri * IL; else vc0 = D * q.Vm;
    x[0] = avgModel ? IL : IL - q.dI / 2; x[1] = q.Vo; x[3] = x[2] = q.Vref - vc0; x[4] = q.Vo - q.Vref; x[6] = x[5] = isAc ? vc0 - D * q.Vm : 0;
    if (cfg.soft) { x[0] = 0; x[1] = 0; x[2] = x[3] = -0; x[4] = 0; x[5] = x[6] = 0; }
    if (cfg.init) for (i = 0; i < 7; i++) x[i] = cfg.init[i];
    var vref = cfg.soft ? 0 : q.Vref;
    var settle = cfg.settle == null ? 200 : cfg.settle, nPer = Math.ceil(cfg.tEnd / Ts - 1e-9) + settle, t = -settle * Ts, tCyc = t;
    var out = { Ts: Ts, t: [], vo: [], iL: [], vc: [], d: [], vmin: [], vmax: [], imin: [], imax: [], wave: null, final: null, q: q }, cap = cfg.capture, W = null;
    if (cap) W = out.wave = { t: [], vo: [], iL: [], vc: [], vci: [], ramp: [], sense: [], gate: [], vsw: [] };
    // scratch results of f(): output voltage, control voltages
    var vo = 0, vc = 0, vci = 0, jv = 0, jc = 0, ji = 0, jg = 0, jz = 0;
    function sine(tt) { var s = inj.amp * Math.sin(wi * tt); jv = jc = ji = jg = jz = 0; if (inj.what === "v") jv = s; else if (inj.what === "vc") jc = s; else if (inj.what === "i") ji = s; else if (inj.what === "vin") jg = s; else jz = s; }
    function read(z, tt) { // algebraic part: output voltage and controller voltages from the states
      if (inj) sine(tt);
      vo = (z[1] + q.rC * (z[0] - Iz - jz)) / Rc;
      vc = (frozen ? vc0 : vref - z[3]) + jc;
      if (vc > q.vcLim) vc = q.vcLim; else if (vc < 0) vc = 0;
      if (isAc) { vci = vc - z[6]; if (vci > q.vcMax) vci = q.vcMax; else if (vci < 0) vci = 0; }
    }
    // m: 0 switch on, 1 diode (or low side) on, 2 idle; for the averaged model dNow is the duty
    var dNow = 0;
    function duty(z) { // averaged control law
      if (open) return cfg.duty;
      var d;
      if (isPc) d = (vc - q.Ri * z[0]) / (Ts * (q.Se + q.Ri * Math.max(Vin - vo, 0.05 * Vin) / (2 * q.L)));
      else d = (isAc ? vci : vc) / q.Vm;
      return d < 0 ? 0 : d > q.Dmax ? q.Dmax : d;
    }
    function f(z, m, tt, k) {
      read(z, tt);
      var iLn = z[0], vsw;
      if (avgModel) { dNow = duty(z); vsw = dNow * (Vin + jg - q.Ron * iLn) + (1 - dNow) * (-q.Vf - q.Rd * iLn); if (!q.sync && iLn <= 0 && vsw - vo < 0) vsw = vo + q.rL * iLn; }
      else if (m === 0) vsw = Vin + jg - q.Ron * iLn; else if (m === 1) vsw = -q.Vf - q.Rd * iLn; else vsw = vo;
      k[0] = m === 2 ? 0 : (vsw - q.rL * iLn - vo) / q.L;
      k[1] = (iLn - Iz - jz - vo / Rl) / q.C;
      if (open || frozen) { k[2] = k[3] = k[4] = 0; }
      else {
        var vf = vo + jv, i3 = t3 ? (vf - z[4] - vref) / ea.R3 : 0, ir = (z[3] - z[2]) / ea.R2, ifb = (vf - vref) / q.R1 * (q.R1 / ea.R1) + i3 - ib * (q.R1 / ea.R1) * (vref / q.Vref);
        k[2] = ir / ea.C1; k[3] = (ifb - ir) / ea.C2; k[4] = t3 ? i3 / ea.C3 : 0;
        var hi = vref - q.vcLim, lo = vref; // clamp: the output of the error amplifier stays between 0 and vcLim
        if ((z[3] <= hi && k[3] < 0) || (z[3] >= lo && k[3] > 0)) k[3] = 0;
      }
      if (isAc && !open) {
        var ii = (q.Ri * iLn + ji - vc) / ci.R1, ir2 = (z[6] - z[5]) / ci.R2;
        k[5] = ir2 / ci.C1; k[6] = (ii - ir2) / ci.C2;
        if ((vc - z[6] >= q.vcMax && k[6] < 0) || (vc - z[6] <= 0 && k[6] > 0)) k[6] = 0;
      } else k[5] = k[6] = 0;
    }
    function step(m, tt, h, dst) {
      var j;
      f(x, m, tt, k1); for (j = 0; j < 7; j++) y[j] = x[j] + h / 2 * k1[j];
      f(y, m, tt + h / 2, k2); for (j = 0; j < 7; j++) y[j] = x[j] + h / 2 * k2[j];
      f(y, m, tt + h / 2, k3); for (j = 0; j < 7; j++) y[j] = x[j] + h * k3[j];
      f(y, m, tt + h, k4); for (j = 0; j < 7; j++) dst[j] = x[j] + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]);
      if (m === 2) dst[0] = 0;
    }
    var z = new Float64Array(7);
    function cmp(zz, tt) { // comparator input: positive → switch off
      read(zz, tt);
      var tr = tt - tCyc;
      if (open) return tr / Ts - cfg.duty;
      if (isPc) return q.Ri * zz[0] + q.Se * tr - vc;
      return q.Vm * tr / Ts - (isAc ? vci : vc);
    }
    var acc = inj ? { a: [0, 0], b: [0, 0], t0: cfg.meas ? cfg.meas[0] : 0, t1: cfg.meas ? cfg.meas[1] : 0 } : null;
    var sV, sI, mnV, mxV, mnI, mxI, tOn;
    function pick(zz, tt) { // what the analyzer listens to: a = numerator signal, b = denominator signal
      read(zz, tt);
      if (inj.what === "v") return [-vo, vo + jv];                              // T  = −(returned)/(sent)
      if (inj.what === "i") return [-q.Ri * zz[0], q.Ri * zz[0] + ji];          // Ti
      if (inj.what === "vc") return [vo, vc];                                    // Gvc
      if (inj.what === "vin") return [vo, jg];                                   // audio susceptibility
      return [-vo, jz];                                                          // output impedance
    }
    function book(za, ta, zb, tb, m) { // trapezoid bookkeeping of one accepted step
      read(za, ta); var va = vo; read(zb, tb); var vb = vo, h = tb - ta;
      sV += (va + vb) / 2 * h; sI += (za[0] + zb[0]) / 2 * h;
      if (vb < mnV) mnV = vb; if (vb > mxV) mxV = vb; if (zb[0] < mnI) mnI = zb[0]; if (zb[0] > mxI) mxI = zb[0];
      if (acc && ta >= acc.t0 - 1e-12 && tb <= acc.t1 + 1e-12) {
        var A = pick(za, ta), B = pick(zb, tb), ca = Math.cos(wi * ta), sa = Math.sin(wi * ta), cb = Math.cos(wi * tb), sb = Math.sin(wi * tb);
        acc.a[0] += h / 2 * (A[0] * ca + B[0] * cb); acc.a[1] -= h / 2 * (A[0] * sa + B[0] * sb);
        acc.b[0] += h / 2 * (A[1] * ca + B[1] * cb); acc.b[1] -= h / 2 * (A[1] * sa + B[1] * sb);
      }
      if (W && tb >= cap[0] - 1e-12 && tb <= cap[1] + 1e-12) wave(zb, tb, m);
    }
    function wave(zz, tt, m) {
      read(zz, tt); var tr = tt - tCyc;
      W.t.push(tt); W.vo.push(vo); W.iL.push(zz[0]); W.vc.push(vc); W.vci.push(isAc ? vci : 0); W.gate.push(m === 0 ? 1 : 0);
      W.ramp.push(isPc ? q.Se * tr : q.Vm * tr / Ts); W.sense.push(q.Ri * zz[0]); W.vsw.push(m === 0 ? Vin : m === 1 ? -q.Vf : vo);
    }
    function apply(tt) { while (ei < ev.length && ev[ei].t <= tt + 1e-12) { var e = ev[ei++]; if (e.R) { Rl = e.R; Rc = 1 + q.rC / Rl; } if (e.Iz != null) Iz = e.Iz; if (e.Vin) Vin = e.Vin; } }
    function until(m, tTo) { // integrate in mode m up to tTo or up to an event; returns true when the mode ended early
      while (t < tTo - 1e-13) {
        apply(t);
        var h = Math.min(h0, tTo - t); if (ei < ev.length && ev[ei].t < t + h) h = Math.max(ev[ei].t - t, 1e-12);
        step(m, t, h, z);
        var fired = false;
        if (m === 0 && !avgModel) {
          var g1 = cmp(z, t + h);
          if (g1 >= 0) { // locate the comparator edge (false position)
            var g0 = cmp(x, t), a = 0, b = h, r = 0, gr, it;
            if (g0 < 0) for (it = 0; it < 8; it++) { r = a + (b - a) * (-g0) / (g1 - g0); step(0, t, r, z); gr = cmp(z, t + r); if (Math.abs(gr) < 1e-12) break; if (gr > 0) { b = r; g1 = gr; } else { a = r; g0 = gr; } }
            h = r; if (!(h > 0)) z.set(x); // z already holds the state at t + r
            fired = true;
          }
        } else if (m === 1 && !q.sync && z[0] <= 0) { h = h * x[0] / (x[0] - z[0]); step(1, t, h, z); z[0] = 0; fired = true; }
        if (h > 0) { book(x, t, z, t + h, m); x.set(z); t += h; }
        if (fired) return true;
      }
      return false;
    }
    for (i = 0; i < nPer; i++) {
      tCyc = t = (i - settle) * Ts; var tE = tCyc + Ts;
      if (cfg.soft) vref = q.Vref * Math.min(1, Math.max(0, tCyc / cfg.soft));
      sV = sI = 0; mnV = mnI = Infinity; mxV = mxI = -Infinity;
      if (avgModel) { until(3, tE); tOn = dNow * Ts; read(x, t); }
      else {
        apply(t);
        if (!q.sync && x[0] < 0) x[0] = 0;
        on = cmp(x, t) < 0;
        if (W && on && t >= cap[0] - 1e-12 && t <= cap[1]) wave(x, t, 0);
        if (on) until(0, tCyc + (open ? 1 : q.Dmax) * Ts);
        tOn = t - tCyc;
        if (W && on && t >= cap[0] - 1e-12 && t <= cap[1]) wave(x, t, 1);
        if (t < tE - 1e-13) { if (q.sync || x[0] > 0) { if (until(1, tE)) until(2, tE); } else until(2, tE); }
      }
      t = tE;
      read(x, t);
      if (i >= settle - 2) { out.t.push(tCyc + Ts / 2); out.vo.push(sV / Ts); out.iL.push(sI / Ts); out.vc.push(vc); out.d.push(tOn / Ts); out.vmin.push(mnV); out.vmax.push(mxV); out.imin.push(mnI); out.imax.push(mxI); }
    }
    out.final = Array.prototype.slice.call(x);
    if (acc) out.meas = div(acc.a, acc.b);
    return out;
  }

  // ------------------------------------------------------------------------------------------------ virtual network analyzer
  // what: "T" (loop gain, series injection at the divider), "Ti" (acmc, vc held), "Gvc" (outer loop open), "Zo", "Gvg" (outer loop closed)
  function measure(p, mode, comp, f, what, o) {
    var q = norm(p); o = o || {};
    var n = Math.max(3, Math.round(q.fs / f)), fr = q.fs / n, a = at(q, mode, comp, fr), amp, w = { T: "v", Ti: "i", Gvc: "vc", Zo: "iz", Gvg: "vin" }[what], lim = o.dv || 0.004;
    if (what === "T") amp = lim * abs(add(ONE, a.T)) / Math.max(1, abs(a.T));
    else if (what === "Ti") amp = 0.01 * abs(add(ONE, a.Ti)) / Math.max(1, abs(a.Ti));
    else if (what === "Gvc") amp = Math.min(0.02 * q.Ri * q.Io + 0.002, lim / Math.max(1e-6, abs(a.Gvc)));
    else if (what === "Zo") amp = 0.05 * q.Io; else amp = 0.02 * q.Vin;
    var cyc = o.cycles || Math.max(2, Math.ceil(60 / n)), set = Math.max(o.settle || 400, 3 * n), T1 = cyc * n * q.Ts;
    var r = simulate({ p: p, mode: mode, comp: comp, tEnd: T1, settle: set, nsub: o.nsub || 100, inject: { what: w, amp: amp, f: fr }, freeze: what === "Gvc" || what === "Ti", meas: [0, T1] });
    return { f: fr, v: r.meas, mag: 20 * Math.log10(abs(r.meas)), ph: arg(r.meas) };
  }

  // ------------------------------------------------------------------------------------------------ transient figures of merit
  // out: result of simulate/averaged; tEv: time of the disturbance; band: half width (V) of the settled zone
  function transient(out, tEv, tStop, band, Vo) {
    var peak = 0, tPeak = NaN, last = tEv, i, hi = -Infinity, lo = Infinity;
    for (i = 0; i < out.t.length; i++) {
      var t = out.t[i]; if (t < tEv || t > tStop) continue;
      var e = out.vo[i] - Vo; if (Math.abs(e) > Math.abs(peak)) { peak = e; tPeak = t - tEv; }
      if (out.vmax[i] > hi) hi = out.vmax[i]; if (out.vmin[i] < lo) lo = out.vmin[i];
      if (Math.abs(e) > band) last = t + out.Ts / 2;
    }
    return { dv: peak, tPeak: tPeak, ts: last - tEv, vmin: lo, vmax: hi };
  }

  // ------------------------------------------------------------------------------------------------ exports: SPICE netlist, Python script
  function g5(x) { return String(+(+x).toPrecision(5)); }
  function spv(x) { // SPICE number with suffix
    var P = [["MEG", 1e6], ["k", 1e3], ["", 1], ["m", 1e-3], ["u", 1e-6], ["n", 1e-9], ["p", 1e-12]], a = Math.abs(x), i;
    if (!(a > 0)) return "0";
    for (i = 0; i < P.length - 1; i++) if (a >= P[i][1] * 0.99999) break;
    return g5(x / P[i][1]) + P[i][0];
  }
  // switching circuit of the design as a plain netlist: only elements that LTspice and ngspice share (R L C V E G B S D, u(), PULSE)
  // o: {what: "load"|"line", R2 (second load) | Vin2, t0, tw, tEnd}
  function netlist(p, mode, comp, o) {
    var q = norm(p), ea = comp.ea, ci = comp.ci, Ts = q.Ts, n = [], t3 = ea.type === 3, name = { vmc: "voltage mode control", pcmc: "peak current mode control", acmc: "average current mode control" }[mode];
    o = o || {};
    var t0 = o.t0 || 2e-3, tw = o.tw || 2.5e-3, tE = o.tEnd || t0 + 2 * tw, line = o.what === "line", Rb = q.R1 * q.Vref / (q.Vo - q.Vref), pulse = function (a, b) { return "PULSE(" + spv(a) + " " + spv(b) + " " + spv(t0) + " 1u 1u " + spv(tw - 1e-6) + " 1)"; };
    var vc0 = mode === "pcmc" ? q.Ri * (q.Io + q.dI / 2) + q.Se * q.D * Ts : mode === "acmc" ? q.Ri * q.Io : q.D * q.Vm, vci0 = q.D * q.Vm;
    function L() { n.push(Array.prototype.join.call(arguments, "")); }
    L("* Buck converter, ", name, ", switching model");
    L("* ", g5(q.Vin), " V to ", g5(q.Vo), " V, ", g5(q.fs / 1e3), " kHz, ", line ? "line step " + g5(q.Vin) + " V to " + g5(o.Vin2) + " V and back" : "load step " + g5(q.Vo / q.R) + " A to " + g5(q.Vo / o.R2) + " A and back");
    L("* For LTspice (open the file and press Run) and ngspice (ngspice file.cir)");
    L("* modsengineeringmath.com");
    L(""); L("* --- power stage");
    L("Vin  in  0   ", line ? pulse(q.Vin, o.Vin2) : "DC " + g5(q.Vin));
    L("S1   in  sw  g 0 SWP"); L("D1   0   sw  DP");
    L("L1   sw  a   ", spv(q.L), " IC=", g5(q.Io - q.dI / 2)); L("RL   a   b   ", spv(Math.max(q.rL, 1e-6))); L("Vil  b   out 0", "                 ; current sense, i(Vil) = iL");
    L("C1   out c   ", spv(q.C), " IC=", g5(q.Vo)); L("RC   c   0   ", spv(Math.max(q.rC, 1e-6)), "              ; ESR");
    L("R0   out 0   ", spv(q.R));
    if (!line) { var up = o.R2 < q.R; if (up) { L("S2   out d   st 0 SWP"); L("R2   d   0   ", spv(1 / (1 / o.R2 - 1 / q.R))); L("Vst  st  0   ", pulse(0, 1)); } else { L("* R0 is the heavy load; the step removes part of it"); L("I2   0   out ", pulse(0, q.Vo / q.R - q.Vo / o.R2)); } }
    L(""); L("* --- error amplifier: Type ", t3 ? "III" : "II");
    L("Vref ref 0   ", g5(q.Vref)); L("Ra   out fb  ", spv(ea.R1)); L("Rb   fb  0   ", spv(Rb));
    if (t3) { L("Rc3  out e1  ", spv(ea.R3)); L("Cc3  e1  fb  ", spv(ea.C3), " IC=", g5(q.Vo - q.Vref)); }
    L("Rc2  fb  e2  ", spv(ea.R2)); L("Cc1  e2  vc  ", spv(ea.C1), " IC=", g5(q.Vref - vc0)); L("Cc2  fb  vc  ", spv(ea.C2), " IC=", g5(q.Vref - vc0));
    L("Ga   0   x1  ref fb 1m"); L("Rx1  x1  0   100MEG"); L("Cx1  x1  0   ", spv(1e-3 / (PI2 * (q.gbw > 0 ? q.gbw : 30e6))), " IC=", g5(vc0), "   ; op amp, GBW ", g5((q.gbw > 0 ? q.gbw : 30e6) / 1e6), " MHz"); L("Bvc  vc  0   V=min(max(V(x1),0),", g5(q.vcLim), ")");
    if (mode === "acmc") {
      L(""); L("* --- current sense and current amplifier: Type II"); L("Bis  is  0   V=", g5(q.Ri), "*I(Vil)");
      L("Rd1  is  fi  ", spv(ci.R1)); L("Rd2  fi  f2  ", spv(ci.R2)); L("Cd1  f2  vci ", spv(ci.C1), " IC=", g5(vc0 - vci0)); L("Cd2  fi  vci ", spv(ci.C2), " IC=", g5(vc0 - vci0));
      L("Gc   0   x2  vc fi 1m"); L("Rx2  x2  0   100MEG"); L("Cx2  x2  0   ", spv(1e-3 / (PI2 * (q.gbw > 0 ? q.gbw : 30e6))), " IC=", g5(vci0)); L("Bvci vci 0   V=min(max(V(x2),0),", g5(q.vcMax), ")");
    }
    L(""); L("* --- modulator: the clock sets the latch, the comparator resets it");
    L("Vclk clk 0   PULSE(0 1 0 5n 5n 100n ", spv(Ts), ")"); L("Vr   rmp 0   PULSE(0 ", g5(mode === "pcmc" ? q.Se * Ts : q.Vm), " 0 ", spv(Ts - 2e-9), " 1n 1n ", spv(Ts), ")", mode === "pcmc" ? "   ; slope compensation" : "");
    if (mode === "pcmc") L("Bcmp cmp 0   V=", g5(q.Ri), "*I(Vil)+V(rmp)-V(vc)"); else L("Bcmp cmp 0   V=V(rmp)-V(", mode === "acmc" ? "vci" : "vc", ")");
    L("Vdt  dt  0   PULSE(0 1 ", spv(q.Dmax * Ts), " 5n 5n ", spv((1 - q.Dmax) * Ts - 2e-7), " ", spv(Ts), ")   ; maximum duty ", g5(q.Dmax));
    L("Brst r   0   V=max(u(V(cmp)),V(dt))"); L("Vdd  vdd 0   1"); L("Sset vdd g   clk 0 SWL"); L("Srst g   0   r 0 SWL"); L("Cg   g   0   100p IC=0");
    L(""); L(".model SWP SW(Ron=", spv(Math.max(q.Ron, 1e-3)), " Roff=1MEG Vt=0.5 Vh=0)"); L(".model SWL SW(Ron=20 Roff=1G Vt=0.5 Vh=0)");
    L(".model DP D(IS=1e-12 N=", q.Vf > 0 ? g5(q.Vf / 0.0259 / Math.log(Math.max(1, q.Io) / 1e-12)) : "0.01", " RS=", spv(Math.max(q.Rd, 1e-3)), ")");
    L(".tran 100n ", spv(tE), " 0 50n uic");
    L(".meas tran vo_min MIN V(out) FROM=", spv(t0), " TO=", spv(tE)); L(".meas tran vo_max MAX V(out) FROM=", spv(t0), " TO=", spv(tE));
    L(".end");
    return n.join("\n") + "\n";
  }

  // the same loop in Python (numpy + matplotlib), with the formulas of the lessons and the parts of this design
  function pyscript(p, mode, comp) {
    var q = norm(p), ea = comp.ea, ci = comp.ci, t3 = ea.type === 3, n = [], e = function (x) { return String(+(+x).toPrecision(5)).replace("e-0", "e-"); };
    function L() { n.push(Array.prototype.join.call(arguments, "")); }
    L("# Buck converter loop: ", { vmc: "voltage mode control", pcmc: "peak current mode control", acmc: "average current mode control" }[mode]);
    L("# modsengineeringmath.com"); L("import numpy as np"); L("import matplotlib.pyplot as plt"); L("");
    L("Vin, Vo, R, fs = ", e(q.Vin), ", ", e(q.Vo), ", ", e(q.R), ", ", e(q.fs));
    L("L, rL, C, rC = ", e(q.L), ", ", e(q.rL), ", ", e(q.C), ", ", e(q.rC));
    L("R1, R2, C1, C2 = ", e(ea.R1), ", ", e(ea.R2), ", ", e(ea.C1), ", ", e(ea.C2), "      # error amplifier"); if (t3) L("R3, C3 = ", e(ea.R3), ", ", e(ea.C3));
    if (mode === "vmc") L("VM = ", e(q.Vm), "                          # ramp height");
    if (mode === "pcmc") L("Ri, Se = ", e(q.Ri), ", ", e(q.Se), "                  # current sense (V/A), slope compensation (V/s)");
    if (mode === "acmc") { L("VM, Ri = ", e(q.Vm), ", ", e(q.Ri)); L("Rc1, Rc2, Cc1, Cc2 = ", e(ci.R1), ", ", e(ci.R2), ", ", e(ci.C1), ", ", e(ci.C2), "   # current amplifier"); }
    L(""); L("f = np.logspace(1, np.log10(fs/2), 4000)"); L("s = 2j*np.pi*f"); L("par = lambda a, b: a*b/(a + b)"); L("");
    L("# power stage: the averaged switch node drives ZL into Zp"); L("D = Vo*(1 + rL/R)/Vin"); L("ZL = rL + s*L"); L("Zp = par(R, rC + 1/(s*C))"); L("Gvd = Vin*Zp/(ZL + Zp)"); if (mode !== "vmc") L("Gid = Vin/(ZL + Zp)"); L("");
    if (mode === "vmc") { L("Gvc = Gvd/VM                         # control voltage to output"); }
    if (mode === "pcmc") {
      L("# current loop"); L("Ts, wn = 1/fs, np.pi*fs"); L("Sn = Ri*(Vin - Vo - Vo/R*rL)/L       # up-slope of the sensed current"); L("Fm = 1/((Sn + Se)*Ts)"); L("He = 1 - s*Ts/2 + (s/wn)**2          # sampling"); L("kr = Ts*Ri/(2*L)"); L("Gvc = Fm*Gvd/(1 + Fm*Ri*He*Gid - Fm*kr*Gvd)");
    }
    if (mode === "acmc") { L("# current loop"); L("Gci = par(Rc2 + 1/(s*Cc1), 1/(s*Cc2))/Rc1"); L("Ti = Gci*Ri*Gid/VM"); L("Gvc = (1 + Gci)*Gvd/VM/(1 + Ti)"); }
    L(""); L("# error amplifier and loop gain"); L(t3 ? "Z1 = par(R1, R3 + 1/(s*C3))" : "Z1 = R1"); L("Z2 = par(R2 + 1/(s*C1), 1/(s*C2))"); L("Gc = Z2/Z1"); L("T = Gc*Gvc"); L("");
    L("def margin(T):"); L("    db, ph = 20*np.log10(abs(T)), np.degrees(np.unwrap(np.angle(T)))"); L("    k = np.argmax(db < 0)"); L("    fc = np.interp(0, [-db[k-1], -db[k]], [f[k-1], f[k]])"); L("    return fc, 180 + np.interp(fc, f, ph)"); L("");
    if (mode === "acmc") L('print("current loop: fc = %.0f Hz, PM = %.1f deg" % margin(Ti))'); L('print("voltage loop: fc = %.0f Hz, PM = %.1f deg" % margin(T))'); L("");
    L("fig, ax = plt.subplots(2, 1, sharex=True)"); L("for G, name in ((T, \"T\"), (Gvc, \"vo/vc\"), (Gc, \"Gc\")):"); L("    ax[0].semilogx(f, 20*np.log10(abs(G)), label=name)"); L("ax[1].semilogx(f, np.degrees(np.unwrap(np.angle(T))))");
    L('ax[0].set_ylabel("dB"); ax[0].legend()'); L('ax[1].set_ylabel("phase of T (deg)"); ax[1].set_xlabel("Hz")'); L("for a in ax: a.grid(True, which=\"both\", alpha=.4)"); L("plt.show()");
    return n.join("\n") + "\n";
  }

  // and in MATLAB / GNU Octave (no toolbox needed)
  function mscript(p, mode, comp) {
    var q = norm(p), ea = comp.ea, ci = comp.ci, t3 = ea.type === 3, n = [], e = function (x) { return String(+(+x).toPrecision(5)).replace("e-0", "e-"); };
    function L() { n.push(Array.prototype.join.call(arguments, "")); }
    L("% Buck converter loop: ", { vmc: "voltage mode control", pcmc: "peak current mode control", acmc: "average current mode control" }[mode]);
    L("% modsengineeringmath.com");
    L("Vin = ", e(q.Vin), "; Vo = ", e(q.Vo), "; R = ", e(q.R), "; fs = ", e(q.fs), ";"); L("L = ", e(q.L), "; rL = ", e(q.rL), "; C = ", e(q.C), "; rC = ", e(q.rC), ";");
    L("R1 = ", e(ea.R1), "; R2 = ", e(ea.R2), "; C1 = ", e(ea.C1), "; C2 = ", e(ea.C2), ";   % error amplifier"); if (t3) L("R3 = ", e(ea.R3), "; C3 = ", e(ea.C3), ";");
    if (mode === "vmc") L("VM = ", e(q.Vm), ";                          % ramp height");
    if (mode === "pcmc") L("Ri = ", e(q.Ri), "; Se = ", e(q.Se), ";               % current sense (V/A), slope compensation (V/s)");
    if (mode === "acmc") { L("VM = ", e(q.Vm), "; Ri = ", e(q.Ri), ";"); L("Rc1 = ", e(ci.R1), "; Rc2 = ", e(ci.R2), "; Cc1 = ", e(ci.C1), "; Cc2 = ", e(ci.C2), ";   % current amplifier"); }
    L(""); L("f = logspace(1, log10(fs/2), 4000);  s = 2i*pi*f;"); L("par = @(a, b) a.*b./(a + b);"); L("");
    L("% power stage: the averaged switch node drives ZL into Zp"); L("ZL = rL + s*L;  Zp = par(R, rC + 1./(s*C));"); L("Gvd = Vin*Zp./(ZL + Zp);  Gid = Vin./(ZL + Zp);"); L("");
    if (mode === "vmc") L("Gvc = Gvd/VM;                        % control voltage to output");
    if (mode === "pcmc") { L("% current loop"); L("Ts = 1/fs;  wn = pi*fs;"); L("Sn = Ri*(Vin - Vo - Vo/R*rL)/L;      % up-slope of the sensed current"); L("Fm = 1/((Sn + Se)*Ts);  kr = Ts*Ri/(2*L);"); L("He = 1 - s*Ts/2 + (s/wn).^2;         % sampling"); L("Gvc = Fm*Gvd./(1 + Fm*Ri*He.*Gid - Fm*kr*Gvd);"); }
    if (mode === "acmc") { L("% current loop"); L("Gci = par(Rc2 + 1./(s*Cc1), 1./(s*Cc2))/Rc1;"); L("Ti = Gci.*Gid*Ri/VM;"); L("Gvc = (1 + Gci).*Gvd/VM./(1 + Ti);"); }
    L(""); L("% error amplifier and loop gain"); L(t3 ? "Z1 = par(R1, R3 + 1./(s*C3));" : "Z1 = R1;"); L("Z2 = par(R2 + 1./(s*C1), 1./(s*C2));"); L("Gc = Z2./Z1;  T = Gc.*Gvc;"); L("");
    L("db = @(x) 20*log10(abs(x));  ph = @(x) unwrap(angle(x))*180/pi;");
    var line = function (x, name) { L("k = find(db(", x, ") < 0, 1);  fc = interp1(db(", x, "(k-1:k)), f(k-1:k), 0);"); L("fprintf('", name, ": fc = %.0f Hz, PM = %.1f deg\\n', fc, 180 + interp1(f, ph(", x, "), fc));"); };
    if (mode === "acmc") line("Ti", "current loop");
    line("T", "voltage loop"); L("");
    L("subplot(2,1,1); semilogx(f, db(T), f, db(Gvc), f, db(Gc)); grid on; ylabel('dB'); legend('T', 'vo/vc', 'Gc');"); L("subplot(2,1,2); semilogx(f, ph(T)); grid on; ylabel('phase of T (deg)'); xlabel('Hz');");
    return n.join("\n") + "\n";
  }

  var api = { DEF: DEF, near: near, netlist: netlist, pyscript: pyscript, mscript: mscript, norm: norm, plant: plant, corners: corners, network: network, gc: gc, at: at, sweep: sweep, margins: margins, place: place, kfactor: kfactor, rules: rules, rulesCi: rulesCi,
    design: design, roundNet: roundNet, nearest: nearest, E12: E12, E24: E24, ciGainMax: ciGainMax, ciGainMid: ciGainMid, simulate: simulate, averaged: averaged, measure: measure, transient: transient,
    cx: { add: add, sub: sub, mul: mul, div: div, abs: abs, arg: arg, par: par, sc: sc } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.BuckCtl = api;
})(typeof window !== "undefined" ? window : null);
