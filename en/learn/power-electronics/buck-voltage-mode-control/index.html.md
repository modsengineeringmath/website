---
title: "Voltage Mode Control: Type III Compensator Design Step by Step"
url: https://modsengineeringmath.com/en/learn/power-electronics/buck-voltage-mode-control/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Design a Type III compensator for a voltage mode buck: place the zeros and poles, compute R and C, round to standard parts and check the step response.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/buck-voltage-mode-control/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Voltage Mode Control: Type III Compensator Design Step by Step

// Power electronics · Chapter 2


Voltage mode needs the fewest parts: sense the output, compare it with a fixed ramp, done. The price is an LC double pole that the compensator has to handle alone. This lesson goes from the equations to standard resistor and capacitor values, then tests them on a switching circuit.

In 30 seconds

- The duty cycle is $d = v_c/V_M$. The compensator sees $G_{vd}/V_M$, with a double pole at $f_0 = 1/(2\pi\sqrt{LC})$ and an ESR zero at $1/(2\pi r_C C)$

- Placement: zeros at $0.75f_0$ and $f_0$, poles at the ESR zero and $f_s/2$, crossover at $f_s/10$

- For 12 V to 5 V at 2 A: 15 kΩ, 300 Ω, 18 nF, 1.2 nF and 22 nF give $f_c$ = 5.3 kHz with a 69° phase margin

- Load 0.5 → 2 A: 80 mV dip. $V_{in}$ 12 → 15 V: 67 mV rise

## The circuit and how it responds Basic

One op amp and one comparator. R3 and C3 are what a Type III has and a Type II does not

When the load draws more current, things happen in this order:

- The capacitor supplies the missing current first, and $v_o$ starts to fall

- The inverting input of the op amp falls with it, so the output $v_c$ rises

- $v_c$ crosses the ramp later, the switch stays on longer and the duty cycle goes up

- The inductor current climbs above the load current, the capacitor recharges and the voltage returns

The ramp reaches its height $V_M$ in exactly one cycle. With $v_c$ at half the ramp, the switch is on for half the cycle:

VL1 Modulator gain

$$d = \frac{v_c}{V_M}\quad\Rightarrow\quad F_m = \frac{\hat d}{\hat v_c} = \frac{1}{V_M}$$

## What the compensator sees Intermediate

Voltage mode has no current loop. In the block diagram of chapter 1, $T_i$ is zero, which leaves

VL2 Control-to-output function in voltage mode

$$G_{vc} = \frac{G_{vd}}{V_M} = \frac{V_{in}}{V_M}\cdot\frac{Z_p}{Z_L + Z_p}$$

$$G_{vc}(0) \approx \frac{V_{in}}{V_M},\qquad f_0 = \frac{1}{2\pi\sqrt{LC}},\qquad f_{esr} = \frac{1}{2\pi r_C C}$$

The example converter at 2 A. The gain moves up and down with $V_{in}$; the phase does not change

- At low frequency the gain is 12/2.5 = 4.8 (13.5 dB with the DCR included)

- The resonance at 734 Hz has $Q$ = 2.83 at full load, and more at light load

- The phase drops to −158° around 1.9 kHz, then recovers slowly because of the ESR zero at 8.47 kHz

- At 5 kHz, the planned crossover, the gain is 0.121 (−18.4 dB) and the phase −146°

### Why a Type II is not enough

The integrator in the compensator makes the output match the reference in steady state, but it costs 90° of phase from the start. The compensator has to give back

VL3 Phase boost needed

$$\text{Boost} = \mathrm{PM} - \angle G_{vc}(j2\pi f_c) - 90^\circ$$

A phase margin of 67° at 5 kHz takes 67 + 146 − 90 = 123° of boost. The single zero of a Type II gives less than 90°, so we need two zeros.

## The Type III compensator from two impedances Intermediate

The op amp here is a plain inverting amplifier. Its gain is the feedback impedance divided by the input impedance:

$$Z_1 = R_1\,\Big\|\left(R_3 + \frac{1}{sC_3}\right),\quad Z_2 = \left(R_2 + \frac{1}{sC_1}\right)\Big\|\,\frac{1}{sC_2}$$

Rearranged so that every corner frequency shows:

VL4 Type III compensator

$$G_c(s) = \frac{Z_2}{Z_1} = \frac{\omega_i}{s}\cdot\frac{(1 + s/\omega_{z1})(1 + s/\omega_{z2})}{(1 + s/\omega_{p1})(1 + s/\omega_{p2})}$$

$$\omega_i = \frac{1}{R_1(C_1+C_2)}$$

$$\omega_{z1} = \frac{1}{R_2C_1},\qquad \omega_{z2} = \frac{1}{(R_1+R_3)C_3}$$

$$\omega_{p1} = \frac{C_1+C_2}{R_2C_1C_2},\qquad \omega_{p2} = \frac{1}{R_3C_3}$$

The minus sign of the inverting amplifier is already counted as the negative feedback of the loop, so it does not appear in $G_c$.

The parts designed below. Dashed lines are the asymptotes. Between the zeros and the poles the slope is positive and the phase is lifted

The lower resistor $R_b$ does not appear in $G_c$ at all. The inverting input stays at $V_{ref}$, so the current in $R_b$ never changes. It has one job, setting the output voltage:

VL5 Resistor that sets the output voltage

$$R_b = \frac{R_1\,V_{ref}}{V_o - V_{ref}}$$

## Where to put the zeros and poles Intermediate

| Corner | Place it at | Example | Reason |

| Crossover $f_c$ | $f_s/10$ | 5 kHz | Fast enough, while switching ripple on $v_c$ stays far smaller than the ramp |

| Zero 1 | $0.75\,f_0$ | 551 Hz | Starts lifting the phase before the LC double pole pulls it down |

| Zero 2 | $f_0$ | 734 Hz | Cancels the rest of the double pole |

| Pole 1 | The ESR zero, or $f_s/2$ if that is lower | 8.47 kHz | Keeps the loop falling at 20 dB per decade after $f_c$ |

| Pole 2 | $f_s/2$ | 25 kHz | Cuts switching ripple before it reaches the comparator |

With every corner fixed, only the gain is left. Choose it so that $|T(j2\pi f_c)| = 1$, then turn the corners back into parts:

VL6 Design equations for Type III

$$f_i = \frac{f_c}{|G_{vc}(f_c)|}\cdot\frac{\sqrt{1+(f_c/f_{p1})^2}\,\sqrt{1+(f_c/f_{p2})^2}}{\sqrt{1+(f_c/f_{z1})^2}\,\sqrt{1+(f_c/f_{z2})^2}}$$

$$C_1 + C_2 = \frac{1}{2\pi f_i R_1},\qquad C_2 = (C_1+C_2)\frac{f_{z1}}{f_{p1}}$$

$$R_2 = \frac{1}{2\pi f_{z1} C_1},\quad R_3 = \frac{R_1}{f_{p2}/f_{z2} - 1},\quad C_3 = \frac{1}{2\pi f_{p2} R_3}$$

## The design, step by step Intermediate

We use the example converter: 12 V to 5 V, 2 A, 50 kHz, 100 µH with 40 mΩ, 470 µF with 40 mΩ, $V_M$ = 2.5 V, $V_{ref}$ = 2.5 V.

Example VL-1

### Compute the Type III compensator

- Power stage at $f_c$ = 5 kHz: from example CM-1, $G_{vd} = 0.302\angle{-146.4^\circ}$. Divide by 2.5 to get $|G_{vc}|$ = 0.1207

- Factor of each corner at $f_c$: zero at 551 Hz 9.136, zero at 734 Hz 6.884, pole at 8.47 kHz 1.161, pole at 25 kHz 1.020

- Integrator frequency: $f_i = \dfrac{5000}{0.1207}\cdot\dfrac{1.161\times1.020}{9.136\times6.884} = 780$ Hz

- Total capacitance: $C_1 + C_2 = 1/(2\pi\cdot780\cdot10^4)$ = 20.4 nF, split into $C_2 = 20.4\times551/8466$ = 1.33 nF and $C_1$ = 19.1 nF

- Feedback resistor: $R_2 = 1/(2\pi\cdot551\cdot19.1\text{ nF})$ = 15.2 kΩ

- The R3, C3 branch: $R_3 = 10^4/(25000/734 - 1)$ = 303 Ω and $C_3 = 1/(2\pi\cdot25000\cdot303)$ = 21.0 nF

- Standard values: R2 15 kΩ, R3 300 Ω, C1 18 nF, C2 1.2 nF, C3 22 nF, $R_1 = R_b$ = 10 kΩ

- Check with the rounded parts: $f_c$ = 5.29 kHz and a phase margin of 69.3°, close to the calculated 5.00 kHz and 67.1°

$T = G_c\,G_{vc}$ with the standard parts. The LC peak is still visible, but the phase keeps clear of −180° all the way to crossover

### Check every corner of the operating range

| $V_{in}$ | 2 A load | 0.5 A load |

| 10 V | 4.47 kHz, 68.9° | 4.52 kHz, 67.7° |

| 12 V | 5.29 kHz, 69.3° | 5.36 kHz, 68.2° |

| 15 V | 6.53 kHz, 68.8° | 6.60 kHz, 67.9° |

Let L and C vary by ±20% while the ESR goes from half to twice its value, and the worst case still has 44° of phase margin, with a crossover anywhere from 3.1 to 13.8 kHz. The ESR matters most (half: 55°, twice: 87°), so check its range in the datasheet at the lowest temperature and at end of life.

## Test it on the switching circuit Intermediate

Solid: switching circuit, averaged cycle by cycle. Dashed: the averaged model used in the design. Horizontal dashed lines mark ±1%

- Load step: 80 mV down, 84 mV up, back within ±1% in 100 µs, or five cycles

- Line step: 67 mV for 440 µs. This is the weak spot of voltage mode: the controller does not know that $V_{in}$ has changed until the output moves

- Loop gain measured on the switching circuit: 0.7 dB below the formula from 500 Hz to 5 kHz, with less than 1° of phase difference. The gap comes from ripple on $v_c$ (151 mV p-p), which the averaged model ignores. With $f_c$ at 1.5 kHz the ripple is 27 mV and the gap 0.13 dB

## What each choice buys you Advanced

Moving the crossover (calculated parts, not rounded)

| $f_c$ | Phase margin | Dip, load up | Rise, $V_{in}$ up |

| 2.5 kHz | 62° | 140 mV | 158 mV |

| 5 kHz | 67° | 84 mV | 70 mV |

| 8 kHz | 65° | 71 mV | 43 mV |

| 10 kHz | 62° | 71 mV | 34 mV |

From 8 to 10 kHz the dip no longer shrinks. The current step through the ESR (40 mΩ × 1.5 A = 60 mV) is a floor that no controller can lower.

Moving the zeros. Higher zeros mean more gain at low frequency and a quicker recovery, but less phase margin.

| Zero 1 | Phase margin | Line step | Back within ±1% |

| $0.5f_0$ | 69° | 80 mV | 660 µs |

| $0.75f_0$ | 67° | 70 mV | 460 µs |

| $f_0$ | 65° | 63 mV | 340 µs |

| $1.5f_0$ (both zeros) | 57° | 47 mV | Never leaves the band |

The K factor method [2] puts both zeros at one frequency and both poles at another, spaced to give exactly the phase margin you ask for. For 60° at 5 kHz the double zero lands at 1.42 kHz and the double pole at 17.6 kHz. The line step is better (43 mV), but around 1 kHz the phase of the loop falls to −171° at full load and −180° at light load while the gain is still above 20 dB. Such a loop is stable only because of its high gain: if the gain drops during startup or while the op amp is saturated, it can oscillate. The placement on this page keeps the phase above −138° at every frequency below crossover.

Gain-bandwidth product of the op amp. This compensator reaches a gain of 13.6 around 15 kHz. A 3 MHz op amp leaves 68° of phase margin, a 1 MHz op amp 66° and a 500 kHz op amp 63°.

### Input-voltage feedforward

The weakness against $V_{in}$ can be fixed at the modulator. Make the height of the ramp follow the input, $V_M = k\,v_{in}$:

VL7 Input-voltage feedforward

$$d\,v_{in} = \frac{v_c}{k\,v_{in}}\,v_{in} = \frac{v_c}{k}$$

The averaged source no longer depends on $v_{in}$. Input variation drops out of the equation, and $f_c$ stays at 5.29 kHz from 10 to 15 V. Many controller ICs do this by charging the ramp capacitor through a resistor from $V_{in}$.

## Voltage mode design program Intermediate

Enter your own specification. The program computes the parts, checks four corners of input voltage and load, runs the switching simulation and measures the loop gain on it. Export the result as a netlist, Python or MATLAB.

JavaScript is needed for the program

Worksheet 1: Set $V_{in}$ to 10 V and then to 15 V without touching the compensator. Note $f_c$ and compare it with the table above. Is the ratio of the two crossovers close to the ratio of the input voltages? Why?

Answer
4.47, 5.29 and 6.53 kHz. From 10 to 15 V the crossover rises by a factor of 1.46, close to 1.5, because the gain is proportional to $V_{in}$ and the loop falls at about 20 dB per decade around crossover

Worksheet 2: Cut the ESR to 5 mΩ, as with ceramic capacitors. The ESR zero moves to 67.7 kHz. How much phase margin is left? Then ask the K factor method for 65° and see where the poles have to go.

Answer
59°, down from 69°. The K factor method does deliver 65°, but its double pole has to sit near 37 kHz, above $f_s/2$, so more switching ripple reaches the comparator

Worksheet 3: Set $f_c$ to 10 kHz and look at the load step. Then cut the ESR to 10 mΩ. How many millivolts did each change save, and which one came from the loop?

Answer
The dip is 80 mV at 5 kHz, 71 mV at 10 kHz and 51 mV at 10 kHz with 10 mΩ. Doubling the speed of the loop saved 9 mV; the better capacitor saved 20 mV

## Check the loop in Python Intermediate

This script needs only numpy and matplotlib. It evaluates the impedances of CM1 and VL4 directly. The program above exports the same script with the values of your own design.

# Buck converter loop: voltage mode control
# modsengineeringmath.com
import numpy as np
import matplotlib.pyplot as plt

Vin, Vo, R, fs = 12, 5, 2.5, 50000
L, rL, C, rC = 0.0001, 0.04, 0.00047, 0.04
R1, R2, C1, C2 = 10000, 15000, 1.8e-8, 1.2e-9 # error amplifier
R3, C3 = 300, 2.2e-8
VM = 2.5 # ramp height

f = np.logspace(1, np.log10(fs/2), 4000)
s = 2j*np.pi*f
par = lambda a, b: a*b/(a + b)

# power stage: the averaged switch node drives ZL into Zp
D = Vo*(1 + rL/R)/Vin
ZL = rL + s*L
Zp = par(R, rC + 1/(s*C))
Gvd = Vin*Zp/(ZL + Zp)

Gvc = Gvd/VM # control voltage to output

# error amplifier and loop gain
Z1 = par(R1, R3 + 1/(s*C3))
Z2 = par(R2 + 1/(s*C1), 1/(s*C2))
Gc = Z2/Z1
T = Gc*Gvc

def margin(T):
db, ph = 20*np.log10(abs(T)), np.degrees(np.unwrap(np.angle(T)))
k = np.argmax(db < 0)
fc = np.interp(0, [-db[k-1], -db[k]], [f[k-1], f[k]])
return fc, 180 + np.interp(fc, f, ph)

print("voltage loop: fc = %.0f Hz, PM = %.1f deg" % margin(T))

fig, ax = plt.subplots(2, 1, sharex=True)
for G, name in ((T, "T"), (Gvc, "vo/vc"), (Gc, "Gc")):
ax[0].semilogx(f, 20*np.log10(abs(G)), label=name)
ax[1].semilogx(f, np.degrees(np.unwrap(np.angle(T))))
ax[0].set_ylabel("dB"); ax[0].legend()
ax[1].set_ylabel("phase of T (deg)"); ax[1].set_xlabel("Hz")
for a in ax: a.grid(True, which="both", alpha=.4)
plt.show()
It prints voltage loop: fc = 5293 Hz, PM = 69.3 deg

## Common mistakes

- Designing at one input voltage. $f_c$ moves with $V_{in}$. Always check the highest $V_{in}$, where the loop is fastest

- Using the capacitance printed on a ceramic capacitor. At its working voltage it can lose half of its value or more. $f_0$ then rises and both zeros end up in the wrong place

- Raising $f_c$ without looking at the ripple on $v_c$. At 5 kHz the ripple is about 6% of the ramp, at 20 kHz it is 28%. The real loop gain drifts away from the formula and noise reaches the comparator more easily. Look at the PWM waves tab

- Forgetting the current limit. Voltage mode knows nothing about the current. A shorted output needs a separate protection circuit, and the reference should rise slowly at startup (soft start)

## Next steps and references

- Peak current mode: take the LC double pole out of the voltage loop

- Average current mode: make the current match the command

- The full program and the comparison of all three methods

- Bode and Nyquist plotter for any loop gain

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020. doi:10.1007/978-3-030-43881-4

- H. D. Venable, "Optimum feedback amplifier design for control systems," Venable Technical Paper #3 (the source of the K factor method)

- R. D. Middlebrook, "Measurement of loop gain in feedback systems," Int. J. Electronics, 38(4), 485–512, 1975. doi:10.1080/00207217508920421 (how the program measures loop gain)

## Frequently asked questions

Why does a voltage mode buck need a Type III compensator?
The LC double pole takes almost 180° of phase before crossover. In this example the phase of the power stage at 5 kHz is −146°. A phase margin of 67° needs 123° of boost, and the single zero of a Type II can give less than 90°, so two zeros are needed.

Can I use a Type II compensator with voltage mode control?
Yes, when the ESR zero lies well below crossover. With 1000 µF and 80 mΩ the zero is at 2 kHz, the phase at 5 kHz is only −109°, and a 60° phase margin needs just 79° of boost. Low-ESR capacitors such as ceramics do not allow this.

Why does the crossover frequency change with the input voltage?
The gain of the power stage is proportional to Vin. In this example the crossover moves from 4.5 to 6.5 kHz as Vin goes from 10 to 15 V. A ramp whose height follows Vin, called input-voltage feedforward, keeps Vin/VM constant and removes the change.

Does the lower feedback resistor affect stability?
No, as long as R1 runs from the output straight to the inverting input of the op amp. That input sits at the constant reference voltage, so the current in the lower resistor does not change with the signal. It sets the output voltage only, and the divider ratio does not appear in the loop gain.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**Why does a voltage mode buck need a Type III compensator?**
The LC double pole takes almost 180° of phase before crossover. In this example the phase of the power stage at 5 kHz is −146°. A phase margin of 67° needs 123° of boost, and the single zero of a Type II can give less than 90°, so two zeros are needed.

**Can I use a Type II compensator with voltage mode control?**
Yes, when the ESR zero lies well below crossover. With 1000 µF and 80 mΩ the zero is at 2 kHz, the phase at 5 kHz is only −109°, and a 60° phase margin needs just 79° of boost. Low-ESR capacitors such as ceramics do not allow this.

**Why does the crossover frequency change with the input voltage?**
The gain of the power stage is proportional to Vin. In this example the crossover moves from 4.5 to 6.5 kHz as Vin goes from 10 to 15 V. A ramp whose height follows Vin, called input-voltage feedforward, keeps Vin/VM constant and removes the change.

**Does the lower feedback resistor affect stability?**
No, as long as R1 runs from the output straight to the inverting input of the op amp. That input sits at the constant reference voltage, so the current in the lower resistor does not change with the signal. It sets the output voltage only, and the divider ratio does not appear in the loop gain.
