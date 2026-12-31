---
title: "Average Current Mode Control: Designing the Two Loops"
url: https://modsengineeringmath.com/en/learn/power-electronics/buck-average-current-mode-control/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Design average current mode control for a buck: current amplifier, slope limit, 8 kHz inner loop, 2.5 kHz outer loop, current limiting and test results.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/buck-average-current-mode-control/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Average Current Mode Control: Designing the Two Loops

// Power electronics · Chapter 4


Add one more op amp, and the average inductor current follows the command exactly. That suits battery chargers, LED drivers and supplies that work in parallel. This lesson designs the inner loop first, checks it against the slope limit and then wraps the voltage loop around it.

In 30 seconds

- The current amplifier produces $v_{ci} = v_c + G_{ci}(v_c - R_i i_L)$, which meets a fixed ramp. Its integrator makes $\langle i_L\rangle = v_c/R_i$

- The midband gain may not exceed $V_M f_s/S_f$, so the inner loop can cross no higher than $f_s/(2\pi D)$

- Inner loop 8 kHz (71° phase margin), outer loop 2.5 kHz (68°), about a factor of three apart

- Clamping $v_c$ at 1.0 V keeps the average current at 2.50 A even under overload

## The circuit and how it responds Basic

The voltage amplifier commands a current with $v_c$. The current amplifier compares the command with the sensed current and sends $v_{ci}$ to the modulator

- The load draws more current and $v_o$ falls. The voltage amplifier raises $v_c$, which asks for more current

- $R_i i_L$ is still below $v_c$, so the current amplifier pushes $v_{ci}$ up and the duty cycle grows at once

- The current climbs until its average equals the command. The current amplifier then brings $v_{ci}$ back to the steady-state duty cycle

Why the average matters. Compare the command with the current you actually get when the load needs 2.00 A:

| $V_{in}$ | PCMC: $v_c/R_i$ | ACMC: $v_c/R_i$ |

| 10 V | 2.503 A (25% too high) | 2.000 A |

| 12 V | 2.504 A | 2.001 A |

| 15 V | 2.505 A | 2.003 A |

In average current mode you can read $v_c$ directly as a current. Use it to limit the current, to share it between modules or to set a charging current.

## The current amplifier and the inner loop gain Intermediate

The command $v_c$ goes to the non-inverting input and the sensed current to the inverting input through $R_{c1}$. By superposition, the gain from the first is $1 + Z_{c2}/R_{c1}$ and from the second $-Z_{c2}/R_{c1}$. Call $Z_{c2}/R_{c1}$ the current compensator $G_{ci}$:

AV1 Current amplifier

$$v_{ci} = (1 + G_{ci})\,v_c - G_{ci}\,R_i\,i_L$$

$$G_{ci}(s) = \frac{\omega_{ci}}{s}\cdot\frac{1 + s\,R_{c2}C_{c1}}{1 + s\,R_{c2}\frac{C_{c1}C_{c2}}{C_{c1}+C_{c2}}},\quad \omega_{ci} = \frac{1}{R_{c1}(C_{c1}+C_{c2})}$$

The modulator is $d = v_{ci}/V_M$, as in voltage mode. In the terms of CM3, $F_m = 1/V_M$, $H_c = 1 + G_{ci}$ and $H_i = R_iG_{ci}$. The loop gain of the current loop is

AV2 Current-loop gain

$$T_i = \frac{G_{ci}\,R_i\,G_{id}}{V_M},\qquad G_{id} = \frac{V_{in}}{Z_L + Z_p}$$

Well above the LC corner, $Z_p$ is small and $Z_L \approx sL$, so the power stage is a plain integrator, $G_{id} \approx V_{in}/(sL)$. Between its zero and its pole, $G_{ci}$ is flat with a midband gain $G_m = \dfrac{R_{c2}}{R_{c1}}\cdot\dfrac{C_{c1}}{C_{c1}+C_{c2}}$. The inner loop therefore crosses at

AV3 Current-loop crossover

$$f_{ci} \approx \frac{G_m R_i V_{in}}{2\pi L V_M}$$

## The slope limit: how fast can the inner loop be? Intermediate

The current amplifier also amplifies the ripple. While the switch is off, the sensed current falls with slope $S_f$; the amplifier inverts it, and $v_{ci}$ rises with slope $G_m S_f$. If that is steeper than the ramp, $v_{ci}$ catches up with the ramp and crosses it again in the same cycle. Dixon [1] therefore caps the gain at the point where the two lines are parallel:

AV4 Slope limit of the current amplifier

$$G_m S_f \le V_M f_s\quad\Rightarrow\quad G_{m,max} = \frac{V_M f_s}{S_f} = \frac{V_M f_s L}{R_i V_o}$$

Drawn with an amplifier without its high-frequency pole, so the lines stay straight. Top: the gain designed on this page. Bottom: exactly at the limit

Put $G_{m,max}$ into AV3 and almost everything cancels:

AV5 Highest current-loop crossover

$$f_{ci,max} = \frac{f_s}{2\pi D}$$

So if you choose $f_{ci} = 0.16f_s \approx f_s/2\pi$, the gain is automatically $D$ times the limit and can never exceed it.

### How it relates to peak current mode Advanced

Where $G_{ci}$ is flat, take the switching condition $v_{ci} = V_M f_s t$ and divide it by $G_m$. It becomes $R_i i_L + (V_M f_s/G_m)\,t = \text{constant}$, which is peak current mode with a compensation ramp of $V_Mf_s/G_m$:

AV6 Equivalent slope compensation

$$S_{e,eq} = \frac{V_M f_s}{G_m},\qquad \Delta_{k+1} = -\frac{S_f - S_{e,eq}}{S_n + S_{e,eq}}\,\Delta_k$$

The limit AV4 is the same as $S_{e,eq} \ge S_f$. Exactly at the limit an error in the current is gone after one cycle; beyond it the error starts to alternate as in peak current mode. We tested this in the simulation by pushing the current off by 20 mA. After one cycle, a gain of 2.62 leaves 7.1 mA (the formula says 7.3), a gain of 6.15 leaves less than 0.1 mA, and a gain of 12 gives −5.2 mA, all in agreement with the formula.

The gain designed here corresponds to a compensation ramp of 2.35 times $S_f$. It rules out subharmonic oscillation, but the current reacts more slowly than in peak current mode.

## Designing the current loop Intermediate

| Corner | Place it at | Example | Reason |

| Crossover $f_{ci}$ | $0.16\,f_s$ | 8 kHz | Below the slope limit at any duty cycle |

| Zero | $f_{ci}/5$ | 1.6 kHz | High gain at low frequency for only 11° of phase at $f_{ci}$ |

| Pole | $f_s$ | 50 kHz | Filters switching spikes and costs another 9° |

Example AV-1

### Current amplifier for the 12 V to 5 V, 2 A buck

- Current sensor: a 20 mΩ resistor with a gain of 20 gives $R_i$ = 0.4 V/A and $S_f$ = 20.3 mV/µs (DCR included)

- Power stage at 8 kHz: $|G_{id}|$ = 2.41 A, so $R_iG_{id}/V_M$ = 0.4 × 2.41/2.5 = 0.385. The approximation $V_{in}/\omega L$ = 2.39 A is very close

- Integrator frequency: $\dfrac{8000}{0.385}\cdot\dfrac{\sqrt{1+(8/50)^2}}{\sqrt{1+(8/1.6)^2}} = \dfrac{8000}{0.385}\cdot\dfrac{1.013}{5.099}$ = 4.13 kHz

- Parts: $C_{c1}+C_{c2}$ = 3.86 nF, $C_{c2}$ = 3.86 × 1.6/50 = 123 pF, $C_{c1}$ = 3.73 nF, $R_{c2}$ = 26.6 kΩ

- Standard values: Rc2 27 kΩ, Cc1 3.9 nF, Cc2 120 pF, Rc1 10 kΩ → $f_{ci}$ = 8.10 kHz, phase margin 71.2°

- Check AV4: $G_m = 2.7\times3.9/4.02$ = 2.62. The limit is 2.5 × 50000/20320 = 6.15, so it passes

The current-loop gain stays above 28 dB everywhere below 1 kHz, so the current follows its command tightly

As AV3 says, $f_{ci}$ moves with $V_{in}$: 6.8 kHz at 10 V and 10 kHz at 15 V, with a phase margin of 71° throughout. The loop gain measured on the switching circuit is 1.4 dB below the formula because of the large ripple on $v_{ci}$. When you need more accuracy, use the sampled model of Tang, Lee and Ridley [2].

## Designing the voltage loop Intermediate

The closed current loop is a current source steered by $v_c$. Put $H_c/H_i = (1+G_{ci})/(R_iG_{ci})$ into the result of chapter 1:

AV7 What the voltage loop sees

$$G_{vc} = \frac{(1 + G_{ci})\,G_{vd}/V_M}{1 + T_i}\;\approx\;\frac{Z_p}{R_i}\quad (f \ll f_{ci})$$

The two sides differ by 0.1 dB at 100 Hz and 1.2 dB at 1 kHz. Near $f_{ci}$ you need the full expression. With a single pole of R and C the phase does not go far beyond −90°, so a Type II compensator is enough, and the design equations PK7 apply unchanged.

| Corner | Place it at | Example |

| Crossover $f_{cv}$ | $f_s/20$ (about $f_{ci}/3$) | 2.5 kHz |

| Zero | $f_{cv}/3$ | 833 Hz |

| Pole | The ESR zero or $f_s/2$, whichever is lower | 8.47 kHz |

Example AV-2

### Voltage amplifier

- Power stage at 2.5 kHz (full AV7): $G_{vc}$ = 0.497∠−75.4°

- Integrator frequency: $\dfrac{2500}{0.497}\cdot\dfrac{1.043}{3.162}$ = 1.66 kHz

- Parts: $C_1+C_2$ = 9.59 nF, $C_2$ = 944 pF, $C_1$ = 8.65 nF, $R_2$ = 22.1 kΩ

- Standard values: R2 22 kΩ, C1 8.2 nF, C2 1 nF → $f_{cv}$ = 2.46 kHz, phase margin 67.7°, gain margin 27 dB

Loop gain of the voltage loop with the current loop closed

### How close can the outer loop get to the inner loop?

Inner loop fixed at 8 kHz, outer loop moved from 1 to 8.3 kHz

The phase margin shrinks as the two loops approach each other, and the measured value is lower than the formula. At a ratio of 0.5 the formula says 53° and the measurement 48°; at 0.78 it is 34° against 27°, because the averaged model leaves out the sampling of the inner loop. Meanwhile the dip improves less and less. Going from a ratio of 0.3 to 0.5 saves another 40 mV but costs 19° of phase margin, so 0.3 to 0.4 is the best range.

## Test it on the switching circuit Intermediate

In both tests the averaged model lies almost exactly on top of the switching circuit

- Load step: 170 mV down, 177 mV up, back within ±1% in 420 µs. That is about twice the dip of the other two methods, because the crossover is less than half as high (compare with CM8)

- Line step: 18 mV, inside the ±1% band. The current loop corrects it before the voltage loop notices

- For a smaller dip, add output capacitance or raise the switching frequency. Both work better than pushing the outer loop toward the inner loop

## Limit the current by clamping vc Intermediate

Because $v_c$ is the command for the average current, a ceiling on $v_c$ is a ceiling on the current:

AV8 Average-current limit

$$\langle i_L\rangle_{max} = \frac{v_{c,max}}{R_i}$$

$v_c$ clamped at 1.0 V, with a 1 Ω overload for 3 ms

The current rises briefly to 2.75 A and settles at 2.50 A, while the output falls to 2.51 V. The converter has turned from a voltage source into a current source without switching modes. When the load returns to normal, the output is back within ±1% in 1.5 ms and overshoots by only 55 mV. In this simulation the integrator of the voltage amplifier stops while $v_c$ is at the ceiling. A real circuit needs the same feature (anti-windup), or the output will overshoot much more when the overload ends.

This is how a constant-current, constant-voltage (CC/CV) battery charger works. While the battery is low, $v_c$ sits at its ceiling and the current is constant. When the battery reaches the set voltage, the voltage loop takes over by itself.

## Average current mode design program Intermediate

The loop gain tab switches between the outer and the inner loop. The PWM waves tab shows $v_{ci}$ with the ramp, and the command with the sensed current.

JavaScript is needed for the program

Worksheet 1: Raise $f_{ci}$ until the program warns that the gain exceeds the slope limit. Note the frequency and compare it with $f_s/(2\pi D)$. Repeat at $V_{in}$ = 9 V.

Answer
At 12 V the warning comes at 17.8 kHz and the formula gives 18.8 kHz. At 9 V it is 13.9 kHz against 14.1 kHz. The small difference comes from rounding to standard part values

Worksheet 2: Set $f_{cv}$ to 6 kHz without touching the inner loop and measure the loop on the switching circuit. Compare the phase margin of the measured points with the formula, then look for ringing in the load step.

Answer
The formula gives 36° and the measurement about 7° less. The dip improves from 170 to 106 mV, but the response starts to ring

Worksheet 3: Load the 24 V to 12 V, 3 A example and compare the midband gain with its limit. Halve L and look again. Which way did the limit move, and does the new gain still pass? Why?

Answer
The gain is 4.2 against a limit of 8.2. With half the inductance it is 2.1 against 4.1. Both halve together, because $S_f$ and $G_{id}$ both go as $1/L$, so the ratio stays close to $D$, as AV5 says

## Check both loops in Python Intermediate

# Buck converter loop: average current mode control
# modsengineeringmath.com
import numpy as np
import matplotlib.pyplot as plt

Vin, Vo, R, fs = 12, 5, 2.5, 50000
L, rL, C, rC = 0.0001, 0.04, 0.00047, 0.04
R1, R2, C1, C2 = 10000, 22000, 8.2e-9, 1e-9 # error amplifier
VM, Ri = 2.5, 0.4
Rc1, Rc2, Cc1, Cc2 = 10000, 27000, 3.9e-9, 1.2e-10 # current amplifier

f = np.logspace(1, np.log10(fs/2), 4000)
s = 2j*np.pi*f
par = lambda a, b: a*b/(a + b)

# power stage: the averaged switch node drives ZL into Zp
D = Vo*(1 + rL/R)/Vin
ZL = rL + s*L
Zp = par(R, rC + 1/(s*C))
Gvd = Vin*Zp/(ZL + Zp)
Gid = Vin/(ZL + Zp)

# current loop
Gci = par(Rc2 + 1/(s*Cc1), 1/(s*Cc2))/Rc1
Ti = Gci*Ri*Gid/VM
Gvc = (1 + Gci)*Gvd/VM/(1 + Ti)

# error amplifier and loop gain
Z1 = R1
Z2 = par(R2 + 1/(s*C1), 1/(s*C2))
Gc = Z2/Z1
T = Gc*Gvc

def margin(T):
db, ph = 20*np.log10(abs(T)), np.degrees(np.unwrap(np.angle(T)))
k = np.argmax(db < 0)
fc = np.interp(0, [-db[k-1], -db[k]], [f[k-1], f[k]])
return fc, 180 + np.interp(fc, f, ph)

print("current loop: fc = %.0f Hz, PM = %.1f deg" % margin(Ti))
print("voltage loop: fc = %.0f Hz, PM = %.1f deg" % margin(T))

fig, ax = plt.subplots(2, 1, sharex=True)
for G, name in ((T, "T"), (Gvc, "vo/vc"), (Gc, "Gc")):
ax[0].semilogx(f, 20*np.log10(abs(G)), label=name)
ax[1].semilogx(f, np.degrees(np.unwrap(np.angle(T))))
ax[0].set_ylabel("dB"); ax[0].legend()
ax[1].set_ylabel("phase of T (deg)"); ax[1].set_xlabel("Hz")
for a in ax: a.grid(True, which="both", alpha=.4)
plt.show()
It prints current loop: fc = 8103 Hz, PM = 71.2 deg and voltage loop: fc = 2458 Hz, PM = 67.7 deg

## Common mistakes

- Designing the outer loop first. $G_{vc}$ depends on the current loop, so finish the inner loop with real part values before you start on the outer one

- Sensing the current only at the switch. Average current mode must see the whole cycle, including the time the diode conducts

- Checking the slope limit at the lowest $V_{in}$. $S_f$ depends on $V_o$, not on $V_{in}$. The critical case is the highest $V_o$ with the lowest L, when the core starts to saturate

- Judging it by the voltage dip alone. If the job is to control the average current, compare the accuracy of the current, not the load step of the voltage

## Next steps and references

- The full program: all three methods and the check against ngspice

- Peak current mode · Voltage mode · The three methods compared

- What is power factor? Active correction circuits use average current mode to shape the input current

- L. Dixon, "Average Current Mode Control of Switching Power Supplies," Unitrode Application Note U-140 (Texas Instruments SLUA079). ti.com

- W. Tang, F. C. Lee, R. B. Ridley, "Small-signal modeling of average current-mode control," IEEE Trans. Power Electron., 8(2), 112–119, 1993. doi:10.1109/63.223961

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020. doi:10.1007/978-3-030-43881-4

## Frequently asked questions

How does average current mode differ from peak current mode?
Peak current mode acts on the peak of the current, so the average depends on the ripple and on the compensation ramp. In this example a 2.50 A command gives 2.00 A on average. Average current mode has an integrator in the current loop: a 2.00 A command gives 2.00 A.

What is the highest gain of the current amplifier?
The midband gain times the sensed down-slope must not exceed the slope of the ramp, Gm ≤ VM·fs/Sf. In this example the limit is 6.15 and the design uses 2.6.

How much slower should the voltage loop be than the current loop?
About three times slower is a good starting point. Here the inner loop crosses at 8 kHz and the outer loop at 2.5 kHz with a 68° phase margin. With the outer loop at half the speed of the inner loop, the measured phase margin falls to about 48°.

Does average current mode need slope compensation?
Not as a separate ramp. The modulator ramp already does the job and is equivalent to a compensation ramp of VM·fs/Gm, which is 2.35 times the down-slope in this example. There is no subharmonic oscillation as long as the gain stays below the slope limit.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**How does average current mode differ from peak current mode?**
Peak current mode acts on the peak of the current, so the average depends on the ripple and on the compensation ramp. In this example a 2.50 A command gives 2.00 A on average. Average current mode has an integrator in the current loop: a 2.00 A command gives 2.00 A.

**What is the highest gain of the current amplifier?**
The midband gain times the sensed down-slope must not exceed the slope of the ramp, Gm ≤ VM·fs/Sf. In this example the limit is 6.15 and the design uses 2.6.

**How much slower should the voltage loop be than the current loop?**
About three times slower is a good starting point. Here the inner loop crosses at 8 kHz and the outer loop at 2.5 kHz with a 68° phase margin. With the outer loop at half the speed of the inner loop, the measured phase margin falls to about 48°.

**Does average current mode need slope compensation?**
Not as a separate ramp. The modulator ramp already does the job and is equivalent to a compensation ramp of VM·fs/Gm, which is 2.35 times the down-slope in this example. There is no subharmonic oscillation as long as the gain stays below the slope limit.
