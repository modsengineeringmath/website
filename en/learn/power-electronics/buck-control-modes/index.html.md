---
title: "Buck Converter Control: Voltage, Peak Current and Average Current Mode"
url: https://modsengineeringmath.com/en/learn/power-electronics/buck-control-modes/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Voltage, peak current and average current mode control on one 12 V to 5 V buck: one block diagram, loop gain, output impedance and how to choose.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/buck-control-modes/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Buck Converter Control: Voltage, Peak Current and Average Current Mode

// Power electronics · Chapter 1


The same buck converter can be controlled in several ways. This lesson puts the three most common ones on a single block diagram. It starts by treating the power stage as a voltage divider, then compares the methods with numbers from one converter, so you can pick the right one before you design anything.

In 30 seconds

- Averaged over a cycle, the power stage is a voltage divider: a source $d\,v_{in}$ drives $Z_L = r_L + sL$ in series with $Z_p = R\parallel(r_C + 1/sC)$

- All three methods obey one equation, $\hat d = F_m\,(H_c\,\hat v_c - H_i\,\hat i_L)$. Only $F_m$, $H_c$ and $H_i$ differ

- A strong current loop turns the inductor into a current source, so the LC double pole and the effect of $V_{in}$ vanish from the voltage loop

- In the 12 V to 5 V example, adding 1.5 A of load makes the output dip 80 mV (VMC), 83 mV (PCMC) or 170 mV (ACMC)

## Why a buck converter needs feedback Basic

With a fixed duty cycle a buck converter does step the voltage down (PE1), but it cannot hold the output in place. Three things keep pushing it away:

- The input moves. At the same duty cycle, raising $V_{in}$ from 12 V to 15 V takes the output from 5 V to 6.25 V

- The load moves. A jump from 0.5 A to 2 A pulls the output down by 577 mV. It rings with the LC filter and settles at 4.94 V

- The parts move. Temperature, age and manufacturing tolerance change L, C and ESR

Switching simulation of the converter in this lesson, averaged cycle by cycle. The blue curve uses the voltage mode controller from the next chapter

The duty cycle is the only thing a controller can change. It has to correct the duty cycle before the output has moved far, and it must not correct so hard that the loop oscillates. The three methods differ in what they look at when they decide, once per cycle, how long the switch stays on.

## The converter used throughout Basic

Every number in this course comes from the same power stage, so the methods can be compared directly.

| Item | Value |

| Input voltage | 12 V (10–15 V) |

| Output voltage | 5 V |

| Load current | 0.5–2 A (R 10–2.5 Ω) |

| Switching frequency | 50 kHz ($T_s$ = 20 µs) |

| Inductor | 100 µH, DCR 40 mΩ |

| Output capacitor | 470 µF, ESR 40 mΩ |

| Reference | 2.5 V, $R_1 = R_b$ = 10 kΩ |

| Ramp of VMC and ACMC | $V_M$ = 2.5 V |

These values give a duty cycle $D = (V_o + I_o r_L)/V_{in}$ = (5 + 0.08)/12 = 0.423, a ripple current of 0.586 A peak to peak, an LC corner at 734 Hz and an ESR zero at 8.47 kHz. The converter stays in continuous conduction mode (CCM) over the whole load range.

## The power stage is a voltage divider Intermediate

The switch node sits at $v_{in}$ while the switch is on and close to zero while the diode conducts, so its average over one cycle is $d\,v_{in}$. For changes much slower than the switching frequency, a single source $d\,v_{in}$ can stand in for the switch and the diode. What remains is an ordinary linear circuit.

The averaged source $d\,v_{in}$ drives $Z_L$ in series with $Z_p$, the load in parallel with the capacitor. The source $i_z$ is extra current drawn by the load, not our supply

Why $i_z$ is a current source The supply we build is $d\,v_{in}$, a voltage source. On the load side, $i_z$ stands for the current drawn on top of the present load. It has to be a current because $v_o$ is the unknown: force a voltage onto the output and the answer is fixed. With $i_z = 0$ a current source is an open circuit, so the original circuit does not change. The ratio $-\hat v_o/\hat i_z$ is the output impedance in CM2. Chapter 9 of [1] uses the load current as an input in the same way; replacing the switch with an average goes back to [5] and [6]. Read the full article, with a simulation

CM1 Averaged power stage

$$Z_L = r_L + sL,\qquad Z_p = R\,\Big\|\left(r_C + \frac{1}{sC}\right)$$

$$D = \frac{V_o + I_o r_L}{V_{in}}$$

The product $d\,v_{in}$ is not linear. Write each factor as a constant plus a small change, $d = D + \hat d$ and $v_{in} = V_{in} + \hat v_{in}$, and drop the tiny product $\hat d\,\hat v_{in}$:

$$d\,v_{in} \approx D V_{in} + V_{in}\,\hat d + D\,\hat v_{in}$$

The first term is the operating point. The other two drive the voltage and the current away from it. Apply the divider rule and Ohm's law once, and every transfer function follows:

CM2 Six power-stage functions from two impedances

$$G_{vd} = \frac{\hat v_o}{\hat d} = \frac{V_{in} Z_p}{Z_L + Z_p},\qquad G_{id} = \frac{\hat i_L}{\hat d} = \frac{V_{in}}{Z_L + Z_p}$$

$$G_{vg} = \frac{\hat v_o}{\hat v_{in}} = \frac{D Z_p}{Z_L + Z_p},\qquad G_{ig} = \frac{\hat i_L}{\hat v_{in}} = \frac{D}{Z_L + Z_p}$$

$$Z_o = -\frac{\hat v_o}{\hat i_z} = \frac{Z_L Z_p}{Z_L + Z_p},\qquad G_{iz} = \frac{\hat i_L}{\hat i_z} = \frac{Z_p}{Z_L + Z_p}$$

All causes together give $\hat v_o = G_{vd}\,\hat d + G_{vg}\,\hat v_{in} - Z_o\,\hat i_z$. The minus sign says that a load drawing more current pulls the voltage down. Expand $Z_L$ and $Z_p$ and you get the textbook polynomials with an LC double pole and an ESR zero. The impedance form has two advantages: complex arithmetic evaluates it with no polynomials to expand, and you can still see where each part sits.

| Frequency | $|Z_L|$ | $|Z_p|$ | $G_{vd}$ | $Z_o$ | $G_{vg}$ |

| 100 Hz | 74 mΩ | 2.00 Ω | 21.6 dB, −2° | 75 mΩ | −7.5 dB |

| 734 Hz ($f_0$) | 463 mΩ | 448 mΩ | 30.5 dB, −85° | 1.29 Ω | +1.5 dB |

| 5 kHz | 3.14 Ω | 77 mΩ | −10.4 dB, −146° | 79 mΩ | −39.5 dB |

At $f_0$ the two impedances are the same size with nearly opposite phase. Their sum is small, so every function peaks at once. That is the LC resonance, and it is the main obstacle for the controller.

## Three ways to make a duty cycle Basic

All three methods begin with the same error amplifier, which compares the output with a reference and produces the control voltage $v_c$. What differs is the signal that $v_c$ is compared with.

Signals at the comparator at a 2 A load, from the switching simulation. The switch turns on at the start of each cycle and turns off where the two curves cross

- Voltage mode control (VMC) compares $v_c$ with a ramp of fixed height $V_M$. The duty cycle is $v_c/V_M$, and nothing in the circuit knows the current

- Peak current mode control (PCMC) compares $v_c$ with the sensed inductor current $R_i i_L$ plus a compensation ramp. The switch turns off when the current reaches the commanded peak, so $v_c$ is a current command

- Average current mode control (ACMC) adds a second op amp that amplifies the difference between $v_c$ and $R_i i_L$. Its output $v_{ci}$ meets a fixed ramp. The gain is very high at low frequency, so the average current matches the command

Suppose the input voltage jumps while $v_c$ stays put. In both current modes the current climbs faster and the switch turns off sooner within the same cycle, before the voltage loop has done anything. In voltage mode nothing happens until the output has already moved.

## One block diagram for all three methods Intermediate

For small signals, the rule at the comparator takes the same form in every method:

CM3 One control law

$$\hat d = F_m\left(H_c\,\hat v_c - H_i\,\hat i_L\right)$$

| Method | $F_m$ | $H_c$ | $H_i$ |

| VMC | $\dfrac{1}{V_M}$ | 1 | 0 |

| PCMC | $\dfrac{1}{(S_n + S_e)\,T_s}$ | 1 | $R_i$, plus small corrections (see the sampled model) |

| ACMC | $\dfrac{1}{V_M}$ | $1 + G_{ci}(s)$ | $R_i\,G_{ci}(s)$ |

$R_i$ is the gain of the current sensor in V/A, $S_n$ the up-slope of the sensed current, $S_e$ the slope of the compensation ramp and $G_{ci}$ the compensator of the current loop. Connect the equation to the power stage and you get this diagram:

The inner loop senses $\hat i_L$ and the outer loop senses $\hat v_o$. In VMC, $H_i$ is zero and the inner loop is gone. Disturbances enter at the two summing points on the right

## Loop gain: the inner loop, then the outer loop Intermediate

Solve the inner loop first. With no disturbances, put $\hat i_L = G_{id}\,\hat d$ into CM3 to get $\hat d\,(1 + F_m H_i G_{id}) = F_m H_c\,\hat v_c$. The term added to 1 is the loop gain of the current loop:

CM4 Current-loop gain and control-to-output function

$$T_i = F_m H_i G_{id},\qquad G_{vc} = \frac{\hat v_o}{\hat v_c} = \frac{H_c F_m G_{vd}}{1 + T_i}$$

The outer loop sees nothing but $G_{vc}$, so the voltage compensator $G_c$ is designed from this loop gain:

CM5 Voltage-loop gain and its margins

$$T = G_c\,G_{vc},\qquad |T(j2\pi f_c)| = 1$$

$$\mathrm{PM} = 180^\circ + \angle T(j2\pi f_c)$$

This course aims for a phase margin of at least 45° (60–70° gives a response with almost no ringing), a gain margin of at least 6 dB and a crossover frequency $f_c$ of at most one fifth of the switching frequency, because the averaged model starts to fail near $f_s/2$. To practice reading margins, try the Bode and Nyquist plotter.

What a strong inner loop does. When $|T_i| \gg 1$, the 1 in the denominator no longer matters and $F_m$ cancels. Because $G_{vd}/G_{id} = Z_p$, what is left is

$$G_{vc} \approx \frac{H_c}{H_i}\,Z_p$$

The inductor impedance $Z_L$ has dropped out. The LC double pole becomes a single pole of R and C, and the inductor behaves like a current source steered by $v_c$. That is why current mode gets by with a Type II compensator while voltage mode needs a Type III.

## Output impedance and line response Advanced

Treat the disturbances the same way. Hold $\hat v_c = 0$ and let the current loop react on its own. The current has three causes, $\hat i_L = G_{id}\hat d + G_{ig}\hat v_{in} + G_{iz}\hat i_z$, and the loop answers with $\hat d = -F_m H_i\,\hat i_L$. Solve for $\hat d$ and substitute it into $\hat v_o$.

For the input voltage, use $Z_p G_{ig} = G_{vg}$ and $F_m H_i G_{vd} = T_i Z_p$:

$$\frac{\hat v_o}{\hat v_{in}} = G_{vg} - \frac{T_i\,Z_p\,G_{ig}}{1 + T_i} = \frac{G_{vg}}{1 + T_i}$$

For the load, use $Z_o + Z_p G_{iz} = Z_p$, which follows from CM2. The two results are

CM6 Disturbances with only the current loop closed

$$Z_{o}' = \frac{Z_o + T_i\,Z_p}{1 + T_i},\qquad G_{vg}' = \frac{G_{vg}}{1 + T_i}$$

With a large $T_i$, $G_{vg}'$ goes to zero and input ripple never reaches the load. $Z_o'$ goes the other way, toward $Z_p$, which at low frequency is the whole load resistance, because a current source does not adjust itself to the load. At 100 Hz our example rises from 75 mΩ to almost 2 Ω. The voltage loop has to finish the job:

CM7 Closed-loop functions

$$Z_{o,cl} = \frac{Z_{o}'}{1 + T},\qquad G_{vg,cl} = \frac{G_{vg}'}{1 + T}$$

$$\frac{\hat v_o}{\hat v_{ref}} = \left(1 + \frac{R_1}{R_b}\right)\frac{T}{1 + T}$$

Top: before the voltage loop is closed, VMC shows the LC peak while PCMC and ACMC start near 2 Ω. Bottom: with the voltage loop closed, all three stay below 150 mΩ. ACMC is highest because its voltage loop is half as fast

Below crossover, $1+T$ pushes $Z_o$ down. Above crossover only the capacitor still holds the voltage. The peak of $Z_{o,cl}$ is therefore close to the impedance of the capacitor at $f_c$, and that gives an estimate of the dip before any simulation:

CM8 Load-step dip estimate

$$|\Delta v_o| \lesssim \Delta I_o\,\sqrt{r_C^2 + \left(\frac{1}{2\pi f_c C}\right)^2}$$

For 12 designs in the program (four converters, three methods), the square root came within 12% of the true peak of $|Z_{o,cl}|$. It also shows where a faster loop stops helping: once the ESR dominates, only a better capacitor reduces the dip. In our converter, 40 mΩ times 1.5 A is already 60 mV.

## The three methods side by side Basic

The numbers come from the example converter, designed with the rules of the next three chapters and built from standard E24 and E12 values.

| | VMC | PCMC | ACMC |

| $v_c$ is compared with | A fixed ramp | Peak current + compensation ramp | Average current, through a current amplifier |

| Signals to sense | $v_o$ | $v_o$ and the current while the switch is on | $v_o$ and $i_L$ for the whole cycle |

| The voltage loop sees | LC double pole | Single pole | Single pole |

| Compensator | Type III | Type II | Two Type II |

| Crossover, phase margin | 5.3 kHz, 69° | 5.0 kHz, 66° | 2.5 kHz, 68° |

| $f_c$ when $V_{in}$ goes 10 → 15 V | 4.5 → 6.5 kHz | 5.0 → 5.0 kHz | 2.5 → 2.4 kHz |

| Dip, load 0.5 → 2 A | 80 mV | 83 mV | 170 mV |

| Back within ±1% in | 100 µs | 120 µs | 420 µs |

| Rise, $V_{in}$ 12 → 15 V | 67 mV | 0.9 mV | 18 mV |

| Current limit | Needs extra parts | Built in, every cycle | Built in, average current |

| Duty cycle above 50% | No problem | Needs a compensation ramp | No problem below the slope limit |

| Switching noise | Tolerant: 2.5 V ramp | Most sensitive: the current signal swings only 0.23 V | Tolerant: 2.5 V ramp |

### How to choose

- Start with PCMC for a general-purpose supply with a wide input range that needs a current limit in every cycle. There are many controller ICs for it

- Use VMC when the input is steady, when the current is too high to sense easily or when the duty cycle is so narrow that the current signal drowns in switching noise. If the input varies as well, make the ramp follow $V_{in}$ (feedforward)

- Use ACMC when the average current is what you need to control: battery chargers, LED drivers, power factor correction and supplies that share a load

## Try it: watch the inner loop at work Intermediate

Pick a method and look at $Z_o$ and the line response in three states: no feedback, current loop only and both loops closed. Change the specification and the compensator is redesigned for you. The Compare tab simulates all three methods at once.

JavaScript is needed for the program

Worksheet 1: Look at $Z_o$ of PCMC at low frequency. How many times higher is the dashed curve (current loop only) than the curve without feedback, and why did it get worse?

Answer
At 100 Hz the curve without feedback is at 75 mΩ and the dashed curve at 1.8 Ω, about 25 times higher. The current loop holds $i_L$ constant, so any extra load current has to come out of R and C (CM6). Closing the voltage loop as well brings it down to 5.4 mΩ

Worksheet 2: Open the Compare tab, choose the line step and note how far each output moves. Does the ranking agree with $v_o/v_{in}$ at 100 Hz in the table?

Answer
VMC moves 67 mV, ACMC 18 mV and PCMC 0.9 mV. The ranking agrees with $v_o/v_{in}$ at 100 Hz: −40, −78 and −116 dB

## Worked examples

Example CM-1

### Gvd at 5 kHz from the voltage divider

- $\omega = 2\pi(5000) = 31416$ rad/s, so $Z_L = 0.04 + j(31416)(100\times10^{-6}) = 0.04 + j3.142\ \Omega$

- Capacitor: $1/(\omega C) = 0.0677\ \Omega$. With its ESR the branch is $0.04 - j0.0677\ \Omega$, and in parallel with 2.5 Ω it gives $Z_p = 0.0774\angle{-57.9^\circ}\ \Omega$

- Sum: $Z_L + Z_p = 3.077\angle 88.5^\circ\ \Omega$

- $G_{vd} = 12\times\dfrac{0.0774}{3.077}\angle(-57.9^\circ - 88.5^\circ) = 0.302\angle{-146.4^\circ}$, or −10.4 dB, as in the table above

Example CM-2

### Estimate the dip of VMC and ACMC before simulating

- VMC: $f_c$ = 5.29 kHz → $1/(2\pi f_c C)$ = 64.0 mΩ → $\sqrt{40^2 + 64.0^2}$ = 75.4 mΩ → times 1.5 A = 113 mV

- ACMC: $f_c$ = 2.46 kHz → 137.7 mΩ → $\sqrt{40^2 + 137.7^2}$ = 143.4 mΩ → 215 mV

- The switching simulation gives 80 mV and 170 mV as cycle averages. Both estimates are on the high side, which is the safe side when you choose $f_c$ and the capacitor

Example CM-3

### The input carries 1 V p-p of 100 Hz ripple from a rectifier. How much reaches the output?

- Fixed duty cycle: $G_{vg}$ at 100 Hz is −7.45 dB = 0.424 → 424 mV p-p

- VMC: the loop gain at 100 Hz is 32.2 dB (a factor of 41) → 10.3 mV p-p

- ACMC: the current loop brings it down to −39.2 dB and the voltage loop takes off another 38.7 dB → 0.13 mV p-p

- PCMC with a compensation ramp of half the down-slope: below 0.01 mV p-p in the model. On a real board, ramp tolerance and layout decide what is left

## Common misconceptions

- "Current mode has only one loop." Every method needs a voltage loop. A current loop alone lets the output drift with the load (see $Z_o'$ in CM6)

- "The loop gain always includes the divider ratio." When $R_1$ runs from $v_o$ straight to the inverting input of the op amp, the lower resistor $R_b$ has no small-signal effect, because that input sits at a constant voltage. The loop gain is exactly CM5. The ratio counts only when a buffer follows the divider or when the error amplifier is a transconductance type

- "Compare the methods at the same $f_c$." ACMC has to leave room for its inner loop, so its $f_c$ is lower by nature. The table above uses what each method can really do

- "The model covers every load." It assumes CCM. At a load so light that the current reaches zero, trust the switching simulation, not the Bode plot

## Next steps and references

- Voltage mode: Type III compensator design

- Peak current mode: slope compensation and Type II

- Average current mode: designing two loops

- The full design program, checked against ngspice

Comparing the three methods on a single power stage follows the approach of a thesis from King Mongkut's Institute of Technology Ladkrabang (KMITL), Thailand, which is also the source of the symbol $i_z$. The derivations, the example converter, the figures and the program on this page were made for this site.

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020. doi:10.1007/978-3-030-43881-4

- R. B. Ridley, "A new, continuous-time model for current-mode control," IEEE Trans. Power Electron., 6(2), 271–280, 1991. doi:10.1109/63.76813

- W. Tang, F. C. Lee, R. B. Ridley, "Small-signal modeling of average current-mode control," IEEE Trans. Power Electron., 8(2), 112–119, 1993. doi:10.1109/63.223961

- S. Trakuldit, C. Bunlaksananusorn, "Compensator design for a peak current mode controlled buck converter," ECTI-CON 2019, 341–344. doi:10.1109/ECTI-CON47248.2019.8955232

- G. W. Wester, R. D. Middlebrook, "Low-Frequency Characterization of Switched dc-dc Converters," IEEE Trans. Aerosp. Electron. Syst., AES-9(3), 376–385, 1973. doi:10.1109/TAES.1973.309723

- R. D. Middlebrook, S. Ćuk, "A general unified approach to modelling switching-converter power stages," IEEE Power Electronics Specialists Conf., 1976. doi:10.1109/PESC.1976.7072895

## Frequently asked questions

What is the difference between voltage mode and current mode control?
Voltage mode compares the control voltage with a fixed ramp to make the duty cycle, so it senses only the output voltage. Current mode adds an inner loop that forces the inductor current to follow a command. The LC double pole then disappears from the voltage loop, a simpler compensator is enough, and changes in the input voltage have much less effect on the output.

What is the difference between peak and average current mode control?
Peak current mode turns the switch off when the current reaches the commanded peak. The average is lower than the command, and a compensation ramp is needed at high duty cycle. Average current mode uses a second op amp to regulate the average current itself, at the cost of a second compensator and a slower voltage loop.

How do I estimate the output voltage dip of a load step?
Multiply the current step by the magnitude of rC + 1/(jωC) at the crossover frequency. With 470 µF, 40 mΩ ESR and a 5.3 kHz crossover the impedance is 75 mΩ, so a 1.5 A step gives about 113 mV at most. The switching simulation gives 80 mV as a cycle average.

Which control method is best for a buck converter?
No method wins everywhere. General-purpose supplies with a wide input range usually use peak current mode. Chargers and LED drivers, which must regulate the average current, use average current mode. Voltage mode suits a steady input or a noisy current signal.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**What is the difference between voltage mode and current mode control?**
Voltage mode compares the control voltage with a fixed ramp to make the duty cycle, so it senses only the output voltage. Current mode adds an inner loop that forces the inductor current to follow a command. The LC double pole then disappears from the voltage loop, a simpler compensator is enough, and changes in the input voltage have much less effect on the output.

**What is the difference between peak and average current mode control?**
Peak current mode turns the switch off when the current reaches the commanded peak. The average is lower than the command, and a compensation ramp is needed at high duty cycle. Average current mode uses a second op amp to regulate the average current itself, at the cost of a second compensator and a slower voltage loop.

**How do I estimate the output voltage dip of a load step?**
Multiply the current step by the magnitude of rC + 1/(jωC) at the crossover frequency. With 470 µF, 40 mΩ ESR and a 5.3 kHz crossover the impedance is 75 mΩ, so a 1.5 A step gives about 113 mV at most. The switching simulation gives 80 mV as a cycle average.

**Which control method is best for a buck converter?**
No method wins everywhere. General-purpose supplies with a wide input range usually use peak current mode. Chargers and LED drivers, which must regulate the average current, use average current mode. Voltage mode suits a steady input or a noisy current signal.
