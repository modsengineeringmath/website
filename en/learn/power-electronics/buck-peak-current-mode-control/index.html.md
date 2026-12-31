---
title: "Peak Current Mode Control: Slope Compensation and Type II Design"
url: https://modsengineeringmath.com/en/learn/power-electronics/buck-peak-current-mode-control/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Why peak current mode control oscillates above 50% duty cycle, how much slope compensation to add, and a complete Type II compensator design for a buck.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/buck-peak-current-mode-control/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Peak Current Mode Control: Slope Compensation and Type II Design

// Power electronics · Chapter 3


Let the control voltage command the peak of the inductor current instead of the duty cycle. The input voltage then hardly affects the output, and every cycle has a current limit. This lesson starts with a few straight lines in one switching cycle and ends with real part values and test results.

In 30 seconds

- The switch turns off when $R_i i_L + S_e t = v_c$, so the control voltage is a current command

- An error in the current is multiplied by $-(S_f - S_e)/(S_n + S_e)$ every cycle. The size of this factor must stay below 1

- With $S_e = S_f/2$ the average current does not depend on $V_{in}$, and the current loop is stable at any duty cycle

- In the example, a Type II with 68 kΩ, 1.8 nF and 330 pF gives $f_c$ = 5.0 kHz and a 66° phase margin. Raising $V_{in}$ from 12 to 15 V moves the output by less than 1 mV

## One cycle, step by step Basic

The clock sets the latch and turns the switch on. The comparator resets it when the sensed current plus the compensation ramp reaches $v_c$

- The clock turns the switch on, and the inductor current rises with slope $(V_{in} - V_o)/L$

- The sensor voltage $R_i i_L$ plus the ramp $S_e t$ rises with it. When the sum reaches $v_c$, the comparator resets the latch and the switch turns off

- The current continues through the diode and falls with slope $V_o/L$ until the next clock pulse

The latch allows one pulse per cycle, so noise after the switch has turned off cannot turn it on again.

## The geometry of the peak comparison Intermediate

Work with the signal the comparator sees, the current times $R_i$. Its slopes are in V/s:

PK1 Slopes of the sensed current

$$S_n = R_i\,\frac{V_{in} - V_o}{L}\ \ (\text{up}),\qquad S_f = R_i\,\frac{V_o}{L}\ \ (\text{down})$$

The example at 2 A: average 0.80 V, peak 0.917 V and $v_c$ = 1.002 V. Half the ripple plus the compensation ramp separates $v_c$ from the average

At time $dT_s$ the current is at its peak and touches the line $v_c - S_e t$. The average lies half the ripple below the peak. Writing the ripple with the down-slope gives

PK2 Average current set by the control voltage

$$R_i\,\langle i_L\rangle = v_c - S_e\,dT_s - \tfrac12 S_f\,(1-d)\,T_s$$

The last two terms are why the average current differs from the command. In the example $v_c/R_i$ is 2.50 A while the average is 2.00 A. The voltage loop makes up the difference on its own. If the job itself is an accurate average current, as in battery charging, use average current mode.

## Why it oscillates above 50% duty cycle Intermediate

Hold $v_c$ constant and let the current at the start of a cycle be off by $\Delta_k$. The on-time follows from $R_i i + S_n t = v_c - S_e t$, so it changes by $\Delta t = -R_i\Delta_k/(S_n + S_e)$. During $\Delta t$ the current rises instead of falling, which changes the end of the cycle by $(S_n + S_f)\Delta t/R_i$. Add the original error:

PK3 Error propagation from cycle to cycle

$$\Delta_{k+1} = -\,\frac{S_f - S_e}{S_n + S_e}\,\Delta_k,\qquad \text{stable if}\quad S_e > \frac{S_f - S_n}{2}$$

Without a ramp ($S_e = 0$) the factor is $-S_f/S_n = -D/(1-D)$, larger than 1 in size when $D > 0.5$. The minus sign makes wide and narrow pulses alternate. The pattern repeats every two cycles, at half the switching frequency, hence the name subharmonic oscillation.

$V_{in}$ = 9 V, duty cycle 0.556, with the current pushed 0.1 A off at the start. The gray line is the steady state

### Lab: slope compensation, cycle by cycle

Move $V_{in}$ and the ramp slope $S_e$ and see whether the disturbed current finds its way back. The bottom plot shows how $S_e$ affects the path from input to output, the subject of the next section.

JavaScript is needed for the lab

## How much slope compensation to add Intermediate

For the average current to depend on $v_c$ alone, the terms with $d$ in PK2 must cancel. Expand and collect them:

$$R_i\langle i_L\rangle = v_c - \tfrac12 S_f T_s + \left(\tfrac12 S_f - S_e\right) d\,T_s$$

The bracket is zero when $S_e$ is half of $S_f$:

PK4 Ramp that removes the input voltage

$$S_e = \frac{S_f}{2} = \frac{R_i V_o}{2L}\quad\Rightarrow\quad R_i\langle i_L\rangle = v_c - \tfrac12 S_f T_s$$

When $V_{in}$ changes, the duty cycle changes but the average current does not, so the output never notices. The same choice makes the factor in PK3 $\frac12 S_f/(S_n + \frac12 S_f)$ in size, below 1 at any duty cycle. And because $S_f$ of a buck depends only on the constant $V_o$, one ramp works for the whole input range.

| $v_c$ held constant, $V_{in}$ 12 → 15 V | Average current |

| $S_e = 0$ | 2.000 → 1.957 A |

| $S_e = 0.5\,S_f$ | 2.000 → 1.999 A |

| $S_e = S_f$ | 2.000 → 2.042 A |

Effect of the ramp on $v_o/v_{in}$ with both loops closed. The points measured on the switching circuit are lowest around 40–50%, close to the prediction

### Leave room for the voltage loop

PK3 describes the current loop alone. With the voltage loop closed, its gain $T$ peaks at $f_s/2$ and uses up gain margin, so the ramp must be larger than the minimum. This table uses the compensator designed on this page ($f_c = f_s/10$):

| $V_{in}$ | Duty cycle | Current loop alone | 6 dB gain margin | 10 dB gain margin |

| 15 V | 0.34 | No ramp needed | No ramp needed | 11% |

| 12 V | 0.42 | No ramp needed | 11% | 29% |

| 10 V | 0.51 | 2% | 27% | 41% |

| 9 V | 0.56 | 12% | 34% | 47% |

| 8 V | 0.64 | 22% | 42% | 53% |

| 7 V | 0.73 | 32% | 49% | 60% |

The percentages are the smallest $S_e/S_f$ that works. A 50% ramp therefore leaves about 10 dB up to a duty cycle of 0.6. We checked this criterion against the switching simulation at 117 points ($V_{in}$ 8–16 V, $S_e$ 0–60%): formula and simulation agreed on stable or unstable at 115 of them, and the other two had less than 1 dB of gain margin.

Too much ramp hurts too. When the ramp is much larger than the current signal, the circuit turns back into voltage mode: the LC double pole returns, $V_{in}$ shows up at the output, and the peak current limit drops as the duty cycle rises.

## A small-signal model with sampling Advanced

The current is compared once per cycle. If it drifts off, the error stays until the next comparison, as if the current were sampled and held. Ridley [1] showed that a second-order polynomial $H_e(s)$ in the current path captures this effect, together with two small terms for slopes that change with $v_{in}$ and $v_o$:

PK5 Modulator with sampling

$$\hat d = F_m\left[\hat v_c - R_i H_e(s)\,\hat i_L + k_f\,\hat v_{in} + k_r\,\hat v_o\right]$$

$$F_m = \frac{1}{(S_n+S_e)T_s},\qquad H_e(s) = 1 - \frac{sT_s}{2} + \frac{s^2T_s^2}{\pi^2}$$

$$k_f = -\frac{D T_s R_i}{L}\left(1 - \frac D2\right),\qquad k_r = \frac{T_s R_i}{2L}$$

Put this into the power stage (CM2), keep the dominant terms, and the shape of what the voltage loop has to deal with becomes clear:

PK6 Control-to-output function in peak current mode

$$G_{vc}(s) \approx G_0\cdot\frac{1 + s\,r_C C}{1 + s/\omega_p}\cdot\frac{1}{1 + \dfrac{s}{\omega_n Q_p} + \dfrac{s^2}{\omega_n^2}}$$

$$m_c = 1 + \frac{S_e}{S_n},\qquad G_0 = \frac{R/R_i}{1 + \frac{RT_s}{L}\left(m_cD' - \frac12\right)}$$

$$\omega_p = \frac{1}{RC} + \frac{T_s}{LC}\left(m_cD' - \tfrac12\right)$$

$$\omega_n = \frac{\pi}{T_s},\qquad Q_p = \frac{1}{\pi\left(m_cD' - \frac12\right)}$$

- A single low-frequency pole (155 Hz in the example) replaces the LC double pole, and it hardly moves with $V_{in}$

- The ESR zero stays at 8.47 kHz

- The double pole at $f_s/2$ comes from sampling. $Q_p$ turns negative when the current loop is unstable; a 50% ramp gives $Q_p$ = 1.12 in the example

At $V_{in}$ = 10 V. A small ramp lets a peak build up near 25 kHz; a large ramp flattens it but costs phase. The dots were measured by injecting a sine wave into the switching circuit

The short form PK6 is within about 0.2 dB of PK5 in this example. The program and every table use the full PK5.

## Type II compensator design, step by step Intermediate

The phase of the power stage at 5 kHz is −68°. A 67° phase margin needs 67 + 68 − 90 = 45° of boost, which one zero can give. Take the R3, C3 branch out of the Type III and you have a Type II.

PK7 Type II compensator and its design equations

$$G_c(s) = \frac{\omega_i}{s}\cdot\frac{1 + s/\omega_z}{1 + s/\omega_p},\quad f_i = \frac{f_c}{|G_{vc}(f_c)|}\sqrt{\frac{1 + (f_c/f_p)^2}{1 + (f_c/f_z)^2}}$$

$$C_1 + C_2 = \frac{1}{2\pi f_i R_1},\qquad C_2 = (C_1 + C_2)\frac{f_z}{f_p}$$

$$R_2 = \frac{1}{2\pi f_z C_1}$$

| Corner | Place it at | Example | Reason |

| Crossover | $f_s/10$ | 5 kHz | Above this, the gain margin at $f_s/2$ shrinks quickly |

| Zero | $f_c/4$ | 1.25 kHz | Quick recovery with 67° of phase margin left |

| Pole | The ESR zero or $f_s/2$, whichever is lower | 8.47 kHz | Cancels the ESR zero so the loop gain does not level off before $f_s/2$ |

Example PK-1

### Compensation ramp and Type II for the 12 V to 5 V, 2 A buck

- Current sensor: a 1:100 current transformer with a 40 Ω burden resistor gives $R_i$ = 40/100 = 0.4 V/A

- Slopes: $S_f = 0.4\times5/100\,\mu$ = 20 mV/µs → $S_e$ = 10 mV/µs, a ramp of 200 mV per cycle

- Check PK3 at the lowest $V_{in}$, 10 V: $S_n = 0.4\times5/100\,\mu$ = 20 mV/µs. The factor is $-(20-10)/(20+10)$ = −0.33, so an error dies out in 3 to 4 cycles

- Power stage at 5 kHz (from PK5): $G_{vc}$ = 0.1965∠−68.2°

- Integrator frequency: $f_i = \dfrac{5000}{0.1965}\cdot\dfrac{1.161}{4.123}$ = 7.17 kHz

- Parts: $C_1+C_2$ = 2.22 nF, $C_2$ = 2.22 × 1.25/8.47 = 328 pF, $C_1$ = 1.89 nF, $R_2$ = 67.3 kΩ

- Standard values: R2 68 kΩ, C1 1.8 nF, C2 330 pF → $f_c$ = 5.01 kHz, phase margin 66.5°, gain margin 13.1 dB

No LC peak. The loop gain falls smoothly from 51 dB at 100 Hz

| $V_{in}$ | 2 A load | 0.5 A load | Gain margin |

| 10 V | 5.04 kHz, 68.0° | 5.10 kHz, 66.7° | 11.8 dB |

| 12 V | 5.01 kHz, 66.5° | 5.07 kHz, 65.2° | 13.1 dB |

| 15 V | 4.98 kHz, 65.0° | 5.04 kHz, 63.7° | 14.3 dB |

The crossover moves by less than 3% while $V_{in}$ changes by 50%. In voltage mode it went from 4.5 to 6.6 kHz.

Moving the zero to $f_c/10$ raises the phase margin to 76° but stretches the recovery to 240 µs. At $f_c/2$ you get 55° and 80 µs.

## Test it on the switching circuit Intermediate

Look at the vertical axis of the lower plot: the line step is drawn on a scale of only ±4 mV

- Load step: 83 mV down, 94 mV up, back within ±1% in 120 µs. That is close to voltage mode, because the crossover and the capacitor are the same

- Line step: less than 1.2 mV in either direction, against 67 mV in voltage mode

- When the load rises, the averaged model predicts 95 mV but the switching circuit gives 83 mV, because the comparator reacts within the same cycle. The averaged model cannot see that timing (see when in the cycle the load changes)

## Current sensing and current limit Intermediate

Peak current mode uses the current only while the switch is on, so sensing it at the switch is enough.

| Method | $R_i$ | Good | Watch out for |

| Series resistor + amplifier | $R_s A$, such as 20 mΩ × 20 = 0.4 V/A | Accurate and linear | Loss $I^2R_s$ (80 mW at 2 A); the amplifier must be fast enough |

| 1:N current transformer | $R_b/N$ | Low loss, isolated, large signal | The core must reset every cycle, which limits the duty cycle |

| $R_{DS(on)}$ of the switch | $R_{DS(on)}$ × gain | No extra parts | Strong temperature drift: fine for a current limit, poor for an accurate $R_i$ |

| DCR of the inductor | $r_L$ × gain | No extra loss | Needs $R_xC_x = L/r_L$ (2.5 ms in the example) and compensation for the drift of copper |

At turn-on, diode recovery charge and stray capacitance put a narrow spike on the current signal. Blank the comparator for about 100–200 ns (leading-edge blanking) or use an RC filter with a similar time constant. Otherwise the comparator ends the pulse as soon as it begins.

PK8 Cycle-by-cycle current limit

$$I_{pk,max} = \frac{v_{c,max} - S_e\,dT_s}{R_i}$$

Clamping $v_c$ is all it takes. With $v_{c,max}$ = 1.2 V and an overload of 1 Ω in the simulation, the peak current stops at 2.88 A, the average at 2.67 A and the output falls to 2.67 V, with no overshoot of the current in any cycle.

## Peak current mode design program Intermediate

Adjust $R_i$, $S_e$ and $f_c$, and look at the gain margin at $f_s/2$ before any other plot. The PWM waves tab tells you at once whether every cycle has the same duty cycle.

JavaScript is needed for the program

Worksheet 1: $V_{in}$ = 9 V and $S_e$ = 20%. PK3 gives a factor of −0.83, so the current loop alone is stable, yet the duty cycle in the plot changes from cycle to cycle. Find the reason in the gain margin, then raise $S_e$ until the duty cycle settles.

Answer
The gain margin is −2.3 dB: the voltage loop lifts $T$ above 0 dB at $f_s/2$, and the duty cycle alternates between 0.87 and 0.26. It settles at about $S_e$ = 25%, where the gain margin is 1.7 dB

Worksheet 2: Run the line step with $S_e$ at 25, 50, 75 and 100%. Note the sign and the size of the output change. Where does the sign flip, and does that agree with PK4?

Answer
−1.2, +0.9, +1.9 and +3.1 mV. The sign flips around 35–40%, close to the 50% that PK4 predicts from the steady state. Every value is a small fraction of the 67 mV of voltage mode

Worksheet 3: Raise $f_c$ to 8 kHz and then to 10 kHz. What is left of the gain margin? If you really need 10 kHz, is it better to add ramp or to raise the switching frequency?

Answer
9.2 dB at 8 kHz and 7.5 dB at 10 kHz. A 75% ramp brings back 9.7 dB, but the phase margin falls from 54° to 47°. Switching at 100 kHz gives 13.8 dB and 64°. The second option is better if you can afford the switching loss

## Check the loop in Python Intermediate

The full model PK5 in about 50 lines. Change the values at the top to check your own design.

# Buck converter loop: peak current mode control
# modsengineeringmath.com
import numpy as np
import matplotlib.pyplot as plt

Vin, Vo, R, fs = 12, 5, 2.5, 50000
L, rL, C, rC = 0.0001, 0.04, 0.00047, 0.04
R1, R2, C1, C2 = 10000, 68000, 1.8e-9, 3.3e-10 # error amplifier
Ri, Se = 0.4, 10000 # current sense (V/A), slope compensation (V/s)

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
Ts, wn = 1/fs, np.pi*fs
Sn = Ri*(Vin - Vo - Vo/R*rL)/L # up-slope of the sensed current
Fm = 1/((Sn + Se)*Ts)
He = 1 - s*Ts/2 + (s/wn)**2 # sampling
kr = Ts*Ri/(2*L)
Gvc = Fm*Gvd/(1 + Fm*Ri*He*Gid - Fm*kr*Gvd)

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

print("voltage loop: fc = %.0f Hz, PM = %.1f deg" % margin(T))

fig, ax = plt.subplots(2, 1, sharex=True)
for G, name in ((T, "T"), (Gvc, "vo/vc"), (Gc, "Gc")):
ax[0].semilogx(f, 20*np.log10(abs(G)), label=name)
ax[1].semilogx(f, np.degrees(np.unwrap(np.angle(T))))
ax[0].set_ylabel("dB"); ax[0].legend()
ax[1].set_ylabel("phase of T (deg)"); ax[1].set_xlabel("Hz")
for a in ax: a.grid(True, which="both", alpha=.4)
plt.show()
It prints voltage loop: fc = 5013 Hz, PM = 66.5 deg

## Common mistakes

- Checking only whether the duty cycle exceeds 50%. A fast voltage loop can start the oscillation below that. Check the gain margin at $f_s/2$ instead

- Comparing amperes per second with a ramp in volts. Multiply the current slopes by $R_i$ first; then both are in V/s

- Choosing the ramp at the nominal input voltage. The hard case is the highest duty cycle, at the lowest $V_{in}$ and full load

- Forgetting that the ramp uses up part of $v_c$. The peak current limit falls as the duty cycle rises (PK8). Make sure full load is still available at the lowest $V_{in}$

## Next steps and references

- Average current mode: the same ramp in disguise

- Voltage mode: compare the design steps

- The full program and the comparison of all three methods

- R. B. Ridley, "A new, continuous-time model for current-mode control," IEEE Trans. Power Electron., 6(2), 271–280, 1991. doi:10.1109/63.76813

- S. Trakuldit, C. Bunlaksananusorn, "Compensator design for a peak current mode controlled buck converter," ECTI-CON 2019, 341–344. doi:10.1109/ECTI-CON47248.2019.8955232

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020. doi:10.1007/978-3-030-43881-4

## Frequently asked questions

What causes subharmonic oscillation?
The current is compared only once per cycle. An error in the current at the start of a cycle is multiplied by −(Sf − Se)/(Sn + Se) by the end of it. If that factor is larger than 1 in size, the error grows and changes sign every cycle, which shows up as alternating wide and narrow pulses at half the switching frequency. Without a compensation ramp this happens above 50% duty cycle.

How much slope compensation do I need?
Half of the sensed down-slope (Se = Sf/2) is a good starting point for a buck. It is stable at any duty cycle, makes the average current independent of the input voltage and, in this example, leaves about 10 dB of gain margin up to a duty cycle near 60%.

Can I skip slope compensation below 50% duty cycle?
The current loop alone is stable, but once the voltage loop is closed its gain peaks at fs/2 and uses up gain margin. In this example, with a 42% duty cycle and no ramp, only 2 dB is left. A ramp of half the down-slope gives 13 dB, so it is worth adding in every design.

Why does peak current mode need only a Type II compensator?
The current loop makes the inductor behave like a current source, so the voltage loop sees a single pole from the load and the output capacitor instead of the LC double pole. The phase at crossover is only −68° in this example, and the single zero of a Type II is enough.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**What causes subharmonic oscillation?**
The current is compared only once per cycle. An error in the current at the start of a cycle is multiplied by −(Sf − Se)/(Sn + Se) by the end of it. If that factor is larger than 1 in size, the error grows and changes sign every cycle, which shows up as alternating wide and narrow pulses at half the switching frequency. Without a compensation ramp this happens above 50% duty cycle.

**How much slope compensation do I need?**
Half of the sensed down-slope (Se = Sf/2) is a good starting point for a buck. It is stable at any duty cycle, makes the average current independent of the input voltage and, in this example, leaves about 10 dB of gain margin up to a duty cycle near 60%.

**Can I skip slope compensation below 50% duty cycle?**
The current loop alone is stable, but once the voltage loop is closed its gain peaks at fs/2 and uses up gain margin. In this example, with a 42% duty cycle and no ramp, only 2 dB is left. A ramp of half the down-slope gives 13 dB, so it is worth adding in every design.

**Why does peak current mode need only a Type II compensator?**
The current loop makes the inductor behave like a current source, so the voltage loop sees a single pole from the load and the output capacitor instead of the LC double pole. The phase at crossover is only −68° in this example, and the single zero of a Type II is enough.
