---
title: "Transformers Through Integrals: Flux, the 4.44 Equation, Inrush Current and Core Loss"
url: https://modsengineeringmath.com/en/learn/integral-calculus/transformer-integrals/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: en
updated: 2026-12-03
---

> Understand the transformer from one sentence: the core flux is the integral of the applied voltage, Φ = (1/N)∫v dt. Why a transformer cannot run on DC, designing the number of turns from V = 4.44 fNBA, square-wave drive V = 4fNBA, the constant of integration behind inrush current and residual flux, magnetizing current from the magnetic circuit, hysteresis loss as the B–H loop area ∮H dB, and eddy-current loss π²f²B²t²/6ρ in laminations, with an interactive saturating-core lab. Follows Chapman and Fitzgerald.

Markdown copy of https://modsengineeringmath.com/en/learn/integral-calculus/transformer-integrals/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Transformers Through Integrals: Flux, the 4.44 Equation, Inrush Current and Core Loss

THภาษาไทยENEnglish
// Lesson 5.21 · Integral calculus · Integrals in electromagnetism ⑨


Most machinery books open the transformer chapter with the equivalent circuit, so students learn to calculate without knowing what is happening inside the iron. This page starts from one sentence instead: the flux in the core is the integral of the applied voltage. From it we answer, one by one, the questions technicians and engineers actually ask. Why does a transformer burn on DC? Where does the number of turns come from? Why does a breaker sometimes trip at switch-on with no load connected? And where does the heat in the core come from?

The 30-second version

- $v_1 = N_1\,d\Phi/dt$ → $\Phi(t) = \Phi(0) + \tfrac{1}{N_1}\int_0^t v_1\,dt$ · the voltage sets the flux, not the load

- Sine: $V_{rms} = 4.44\,fNB_mA$ · square wave: $V = 4fNB_mA$ · DC: the flux grows for ever → saturation

- The constant of integration (switching angle + residual flux) can push the peak flux to $2\Phi_m + \Phi_r$ → inrush current

- Hysteresis = $fV_{core}\oint H\,dB$ · eddy currents $\propto f^2B_m^2t^2$ per volume → thin laminations

## Faraday's law read backwards: flux is the integral of voltage Basic

A basic transformer is a window-shaped iron core with two windings. The flux Φ circulates in the core through both of them. Neglecting winding resistance and leakage flux, the voltage at the primary terminals equals the induced EMF, $v_1 = N_1\,d\Phi/dt$ (Faraday's law, lesson 5.20, in Thai). There we knew the flux and differentiated to get the voltage. In a transformer we know the voltage (the mains) and want the flux, so we integrate.

TR1 Core flux from voltage the flux set by the applied voltage

$$\Phi(t) = \Phi(0) + \frac{1}{N_1}\int_0^t v_1(\tau)\,d\tau,\qquad B(t) = \frac{\Phi(t)}{A}$$

TR2 Ideal transformer one flux links both windings

$$\frac{v_1}{v_2} = \frac{N_1\,d\Phi/dt}{N_2\,d\Phi/dt} = \frac{N_1}{N_2}$$

The key consequence of TR1: the core flux is set by voltage and time (volt-seconds), not by the load current. When the transformer delivers full load, the secondary current produces an opposing flux and the primary current rises to cancel it exactly, so the net flux is unchanged. That is why the core does not saturate as the load grows, but does saturate when the voltage is too high or the frequency too low.

Example TR-1 · integrate a sine and the 4.44 appears

### Apply $v = V_m\sin\omega t$ with the flux already at its steady state. Find Φ(t) and Φ_m.

- TR1: $\Phi(t) = \dfrac{1}{N}\displaystyle\int V_m\sin\omega t\,dt = -\dfrac{V_m}{N\omega}\cos\omega t + C$

- In the steady state the flux is symmetric about zero (no DC average) → $C = 0$ → $\Phi_m = \dfrac{V_m}{N\omega} = \dfrac{\sqrt2\,V_{rms}}{2\pi fN}$

- Rearrange: $V_{rms} = \dfrac{2\pi}{\sqrt2}fN\Phi_m = 4.44\,fN\Phi_m = 4.44\,fNB_mA$

$\Phi(t) = -\Phi_m\cos\omega t$, lagging the voltage by 90° · the same 4.44 as in the generator equation, because it is the same law read in the other direction

TR3 Transformer EMF equation (sinusoidal supply)

$$V_{rms} = 4.44\,f\,N\,B_m\,A$$

## Why a transformer cannot run on DC: the integral of a constant has no bound Basic

Apply a constant voltage V to the primary and TR1 gives $\Phi(t) = Vt/N$, a straight line that never stops rising. Iron, however, can carry only so much flux density (silicon steel saturates at about 1.6–2.0 T). Beyond that point the iron barely helps, the inductance falls to air-core level, and the current climbs until only the few ohms of winding resistance limit it. The winding overheats.

Example TR-2 · how long before the core saturates

### 12 V DC is applied to a 350-turn winding on a 25 cm² core with no residual flux. The core saturates at 1.6 T. How long does that take?

- $B(t) = \dfrac{Vt}{NA} = \dfrac{12\,t}{(350)(0.0025)} = 13.7\,t$ T

- $13.7\,t = 1.6$ → $t = 0.117$ s

About 0.12 s · after that the secondary has no voltage (the flux stops changing) and the primary current is limited only by the winding resistance · with normal AC the flux rises for half a cycle (10 ms) and then the voltage reverses, so nothing accumulates

This generalises into a rule used for every switching circuit, volt-second balance: in the steady state the integral of the winding voltage over one period must be zero, $\oint v\,dt = 0$. Otherwise the flux creeps a little further every cycle until the core saturates. The same rule gives the voltage ratio of a buck converter (in Thai).

## Designing the number of turns: 50 Hz sine and inverter square wave Intermediate

Example TR-3 · a 230/12 V silicon-steel transformer

### Core cross-section 25 cm², chosen B_m = 1.2 T at 50 Hz. Find the turns on both windings.

- TR3: $N_1 = \dfrac{230}{4.44(50)(1.2)(0.0025)} = 345.3$ → round up to 346 turns (rounding up lowers B slightly, the safe side)

- Turns per volt $345.3/230 = 1.50$ · secondary $12\times1.50 = 18.0$ → use 19 turns to allow for the voltage drop under load

N₁ ≈ 346, N₂ ≈ 19 · the lab below uses N = 350, which gives B_m = 1.18 T

Switch-mode supplies and inverters apply a ±V square wave instead of a sine. The integral of a constant over each half-period is a straight line, so the flux is a triangle wave. The half-period at $+V$ carries the flux from $-\Phi_m$ up to $+\Phi_m$:

TR4 Square-wave drive ±V (volt-second balance)

$$2B_mA = \frac{1}{N}\int_0^{T/2}V\,dt = \frac{V}{2fN}\ \Rightarrow\ V = 4\,f\,N\,B_m\,A$$

Example TR-4 · a 20 kHz ferrite transformer

### An inverter gives ±48 V at 20 kHz. Ferrite core of 1 cm², design B_m = 0.3 T (ferrite saturates near 0.4 T). How many turns?

- TR4: $N = \dfrac{48}{4(20\,000)(0.3)(10^{-4})} = 20$ turns

- Compare: the same core at 50 Hz would need 8000 turns. High frequency makes transformers small because each half-period is short and the flux rises only a little.

20 turns · this is why a modern phone charger is many times smaller than a 50 Hz transformer

## Magnetizing current: Ampère's law says what current builds this flux Intermediate

Once B(t) is known from the integral of the voltage, some current must produce it. From the magnetic circuit (Ampère's law, lesson 5.19, in Thai), $H\ell_c = N i_m$, where H is read from the B–H curve of the steel. Cause and effect in a transformer therefore run

voltage v(t) → (integrate) → B(t) → (B–H curve) → H(t) → (Ampère) → magnetizing current $i_m(t) = H\ell_c/N$

TR5 Magnetizing current (no load)

$$i_m(t) = \frac{\ell_c}{N}\,H\big(B(t)\big),\qquad B(t) = \frac{1}{NA}\int v\,dt$$

Because the B–H curve is not a straight line, the magnetizing current is not sinusoidal even when the voltage is a perfect sine. Near the peak of B the steel starts to saturate and H must rise sharply to push B a little higher, so the current has a peaked shape rich in the third harmonic. In the lab, at B_m = 1.18 T the peak magnetizing current is about 0.11 A; raise the voltage by 20% and watch the peak multiply.

## Inrush current: when the constant of integration becomes a real problem Applied

Students often treat the “+C” of an integral as a formality. The transformer is an example where that constant trips breakers. At switch-on (t = 0) the flux starts from whatever is left in the core, the residual flux $\Phi_r$, not from its steady-state value, and the voltage starts at some angle α. The definite integral from 0 gives

TR6 Flux after switch-on at voltage angle α (no damping)

$$\Phi(t) = \Phi_r + \frac{1}{N}\int_0^t V_m\sin(\omega\tau + \alpha)\,d\tau = \Phi_r + \Phi_m\big[\cos\alpha - \cos(\omega t + \alpha)\big]$$

- Switched at a voltage peak (α = 90°): $\cos\alpha = 0$ gives $\Phi = \Phi_r + \Phi_m\sin\omega t$. With no residual flux the flux is symmetric at once; no problem.

- Switched at a voltage zero (α = 0): $\Phi = \Phi_r + \Phi_m(1 - \cos\omega t)$ swings from $\Phi_r$ to $\Phi_r + 2\Phi_m$. The peak flux doubles, plus the residual flux (the doubling effect).

If $B_m$ was designed at 1.2 T, the peak may reach 2.4 T plus another 0.5–0.8 T of residual flux, far beyond saturation. The magnetizing current, normally one or two percent of rated current, jumps to several times rated current. The peaks shrink cycle by cycle as the winding resistance pulls the DC average of the flux back to zero. Transformer protection relays must therefore tell inrush apart from a fault, usually by its large second harmonic, and controlled switching devices choose the closing instant to suit the residual flux. All of it comes from a single constant of integration.

## Lab: integrate the voltage into flux and watch the core saturate

Top plot: the voltage (dashed) and B(t) obtained by integration; the red lines are saturation. Bottom left: the magnetizing current from the B–H curve. Bottom right: the B–H loop of the last cycle; the area inside it is the energy lost per cycle per unit volume. Choose “Switch on at a voltage zero”, then drag the angle towards 90°, and try a residual flux in the same direction as the swing.

## Heat in the core: the two integrals steelmakers fight Advanced

### ① Hysteresis: the area inside the B–H loop

The work the supply does to change the flux is $\int v\,i\,dt$. Substitute $v = NA\,dB/dt$ and $i = H\ell_c/N$: $\int(NA\,\tfrac{dB}{dt})(\tfrac{H\ell_c}{N})dt = A\ell_c\int H\,dB$. The core volume $A\ell_c$ comes out, leaving the integral of H with respect to B. Without hysteresis the rising and falling branches coincide and a full cycle integrates to zero (energy stored and returned). Real steel needs more H on the way up than on the way down, so the loop has an area, and that area becomes heat every cycle.

TR7 Hysteresis loss

$$W_{cycle} = V_{core}\oint H\,dB,\qquad P_h = f\,V_{core}\oint H\,dB\ \ \big(\approx k_hfB_m^{\,n}\ \text{Steinmetz}\big)$$

Example TR-5 · estimating the loop area from the lab

### The lab core has coercive force $H_c = 40$ A/m, runs at $B_m = 1.18$ T, and has volume $25\ \mathrm{cm^2}\times0.4\ \mathrm m = 10^{-3}\ \mathrm{m^3}$. Estimate the hysteresis loss at 50 Hz.

- The lab loop is $2H_c$ wide and $2B_m$ tall, area $\oint H\,dB \approx 4H_cB_m = 4(40)(1.18) = 189$ J/m³ per cycle

- TR7: $P_h = 50\times10^{-3}\times189 = 9.4$ W

≈ 9.4 W (the lab integrates numerically and gets the same 189 J/m³) · the core weighs about 7.7 kg, so about 1.2 W/kg, within the range of ordinary silicon steel

### ② Eddy currents in laminations: why the sheets are paper-thin

The changing flux in a steel sheet induces a circulating electric field (lesson 5.20), and steel conducts, so eddy currents flow. Take a sheet of thickness t, very wide, with its mid-plane at x = 0. The current loop at ±x encloses a flux of width 2x, so the electric field is $E(x) = x\,dB/dt$. The power density is $\sigma E^2$; integrate across the thickness and divide by t for the average per volume.

TR8 Eddy-current loss in a lamination per unit volume (ρ_e = resistivity of the steel)

$$p_e = \frac{1}{t}\int_{-t/2}^{t/2}\frac{1}{\rho_e}\Big(x\frac{dB}{dt}\Big)^2dx = \frac{t^2}{12\rho_e}\Big(\frac{dB}{dt}\Big)^2\ \xrightarrow{\ \text{time average}\ }\ \frac{\pi^2f^2B_m^2t^2}{6\rho_e}$$

Example TR-6 · 0.35 mm laminations against a 10 mm solid block

### Silicon steel $\rho_e \approx 0.5\ \mu\Omega\,\mathrm m$, 50 Hz, $B_m = 1.18$ T, volume $10^{-3}$ m³

- t = 0.35 mm: $p_e = \dfrac{\pi^2(50^2)(1.18^2)(0.35\times10^{-3})^2}{6(0.5\times10^{-6})} = 1.40$ kW/m³ → 1.4 W

- t = 10 mm (solid): $t^2$ is 816 times larger → 1145 W, far too hot to use

- The factor $\tfrac12$ comes from averaging $\cos^2\omega t$ over a period ($\langle\cos^2\rangle = \tfrac12$, the same step as an RMS value)

1.4 W against 1145 W · the loss grows with $t^2$ and $f^2$, so 50 Hz transformers use 0.23–0.35 mm sheets and high frequencies need ferrite, which barely conducts

## Eight practice problems Basic → Advanced

Q1A transformer designed for 230 V 50 Hz is used on 230 V 60 Hz. How does B_m change?
TR3: $B_m \propto V/f$
It falls to 5/6 (safe) · the other way round, 60 → 50 Hz, raises B by 20% and risks saturation

Q2A 10 cm² core with 500 turns on 230 V 50 Hz. Find B_m.
$230/(4.44\cdot50\cdot500\cdot0.001)$
2.07 T, beyond saturation: the design does not work

Q3A triangular voltage of peak $V_p$ and frequency f drives N turns. What shape is the flux?
The integral of a straight line is a parabola
Joined parabolic arcs (close to a sine)

Q4The transformer of Example TR-3 is switched at α = 0 with +0.6 T residual flux. Peak flux?
TR6: $0.6 + 2(1.2)$
3.0 T (with −0.6 T residual it would be 1.8 T, a much smaller problem)

Q5Which switching angle α gives no flux offset at all, with no residual flux?
We need $\cos\alpha = 0$
α = 90° or 270° (a positive or negative voltage peak)

Q6A square-wave inverter has an unequal duty: +V for 55%, −V for 45%. What happens to the transformer?
$\oint v\,dt = V(0.55 - 0.45)T \ne 0$
The flux creeps up every period until the core saturates (volt-second balance is broken)

Q7Laminations go from 0.5 mm to 0.35 mm. By what factor does the eddy-current loss fall?
TR8: $(0.35/0.5)^2$
To 49%

Q8The frequency doubles at the same B_m. How do hysteresis and eddy-current losses change?
$P_h\propto f$, $P_e\propto f^2$
Hysteresis ×2 · eddy currents ×4

## Common mistakes

| Wrong | Right | See |

| Thinking a heavier load means more core flux | The flux is set by $\int v\,dt$ | TR1 |

| Using 4.44 for a square wave | Square waves use 4 (TR4) · 4.44 = $\sqrt2\pi$ belongs to the sine only | TR3, TR4 |

| Dropping the constant of integration at switch-on | The flux starts at $\Phi_r$ and depends on α | TR6 |

| Assuming the magnetizing current is sinusoidal | B–H is non-linear; the current is peaked | TR5 |

| Reducing eddy-current loss by enlarging the core | Thinner sheets (t²) or higher resistivity | TR8 |

Before this page: 3D vectors for electromagnetics (5.14). Next: electric machines through integrals, lesson 5.22 (in Thai), where the iron can rotate and the energy becomes torque.

## Frequently asked questions

Why is the core flux of a transformer the integral of the voltage?
Faraday's law gives v = N dΦ/dt when winding resistance is neglected. Read backwards it says Φ(t) = Φ(0) + (1/N)∫v dt. The applied voltage, not the load or the current, sets the flux, so the core must carry the peak flux set by the supply voltage and frequency.

Why can't a transformer work on DC?
Because the integral of a constant voltage grows without limit: Φ = Vt/N. Once the flux exceeds what the core can carry, the core saturates, the inductance collapses and the current rises until only the winding resistance limits it. A constant flux also induces nothing in the secondary.

How is the 4.44 fNΦ equation used to design a transformer?
From V_rms = 4.44 f N B_max A, choose B_max for the core material (about 1.2–1.5 T for silicon steel) and the core cross-section A, then solve N = V/(4.44 f B A). For example 230 V, 50 Hz, a 25 cm² core and B = 1.2 T need about 346 turns, or 1.5 turns per volt.

What causes transformer inrush current?
The constant of integration. If the transformer is switched on at a voltage zero, the flux Φ = (V_m/Nω)(1 − cos ωt) swings from 0 to 2Φ_m instead of ±Φ_m, plus any residual flux in the core. The flux passes saturation and the magnetizing current rises to several times rated current. Switching at a voltage peak avoids it.

How is hysteresis loss related to an integral?
The energy per unit volume needed to magnetize the core is ∫H dB. Over a full cycle this is the area inside the B–H loop, written ∮H dB. The power lost is core volume × frequency × loop area, which is why materials with a narrow loop (silicon steel, ferrite) lose less.

Mod

Ajarn Mod · Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**Why is the core flux of a transformer the integral of the voltage?**
Faraday's law gives v = N dΦ/dt when winding resistance is neglected. Read backwards it says Φ(t) = Φ(0) + (1/N)∫v dt. The applied voltage, not the load or the current, sets the flux, so the core must carry the peak flux set by the supply voltage and frequency.

**Why can't a transformer work on DC?**
Because the integral of a constant voltage grows without limit: Φ = Vt/N. Once the flux exceeds what the core can carry, the core saturates, the inductance collapses and the current rises until only the winding resistance limits it. A constant flux also induces nothing in the secondary.

**How is the 4.44 fNΦ equation used to design a transformer?**
From V_rms = 4.44 f N B_max A, choose B_max for the core material (about 1.2–1.5 T for silicon steel) and the core cross-section A, then solve N = V/(4.44 f B A). For example 230 V, 50 Hz, a 25 cm² core and B = 1.2 T need about 346 turns, or 1.5 turns per volt.

**What causes transformer inrush current?**
The constant of integration. If the transformer is switched on at a voltage zero, the flux Φ = (V_m/Nω)(1 − cos ωt) swings from 0 to 2Φ_m instead of ±Φ_m, plus any residual flux in the core. The flux passes saturation and the magnetizing current rises to several times rated current. Switching at a voltage peak avoids it.

**How is hysteresis loss related to an integral?**
The energy per unit volume needed to magnetize the core is ∫H dB. Over a full cycle this is the area inside the B–H loop, written ∮H dB. The power lost is core volume × frequency × loop area, which is why materials with a narrow loop (silicon steel, ferrite) lose less.
