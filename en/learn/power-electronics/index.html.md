---
title: "Power Electronics: Closed-Loop Buck Converter Control"
url: https://modsengineeringmath.com/en/learn/power-electronics/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Free course on closed-loop buck converter control: voltage mode, peak current mode and average current mode design with a loop simulator in your browser.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Power Electronics: Closed-Loop Buck Converter Control

// Course · For electrical engineering students and power supply designers


One 12 V to 5 V buck converter, three ways to control it. The course goes from a voltage divider to a finished compensator with standard resistor and capacitor values, then tests every design on a switching simulation. There are 35 numbered formulas, 7 worked examples and a design program that runs in your browser.

In 30 seconds

- Voltage mode senses only the output voltage. It needs the fewest parts, but the compensator has to deal with the LC resonance and with input voltage changes

- Peak current mode turns the switch off at a commanded current. The LC resonance disappears, the input voltage hardly matters, and a compensation ramp keeps it stable

- Average current mode adds a second amplifier so that the average inductor current follows the command exactly, which suits chargers, LED drivers and parallel supplies

- On the same converter, a 0.5 A → 2 A load step makes the output dip by 80 mV, 83 mV and 170 mV

## Learning path

Step 1 · one model for all

### See the converter as a voltage divider
Averaging, one block diagram for three methods, loop gain, output impedance and line response
Compare the three methods

Step 2 · design by hand

### Compute every resistor and capacitor
Place zeros and poles, solve for the parts, round them and check four corners
Voltage mode → Peak current mode → Average current mode

Step 3 · test your own design

### Simulate it at the switching level
Load and line steps, loop measurement, worksheets with answers, netlist and script export
Design program

## The buck converter in four formulas

A buck converter connects its switch node to the input for a fraction $D$ of each cycle and to ground for the rest. The inductor and the output capacitor average the result. In continuous conduction mode, where the inductor current never reaches zero, four formulas describe the steady state.

PE1 Duty cycle

$$D = \frac{V_o + I_o r_L}{V_{in}} \approx \frac{V_o}{V_{in}}$$

PE2 Inductor ripple current

$$\Delta i_L = \frac{(V_{in} - V_o)\,D}{L f_s}$$

PE3 Output ripple voltage (upper bound)

$$\Delta v_o \lesssim \Delta i_L\left(r_C + \frac{1}{8 f_s C}\right)$$

PE4 LC corner and ESR zero

$$f_0 = \frac{1}{2\pi\sqrt{LC}},\qquad f_{esr} = \frac{1}{2\pi r_C C}$$

Here $r_L$ is the resistance of the inductor winding (DCR) and $r_C$ is the series resistance of the capacitor (ESR). For the converter below: $D$ = 0.42, $\Delta i_L$ = 0.59 A, $\Delta v_o$ ≤ 27 mV, $f_0$ = 734 Hz and $f_{esr}$ = 8.47 kHz.

## The converter used in every lesson

| Item | Value |

| Input voltage | 12 V (10–15 V) |

| Output voltage | 5 V |

| Load current | 0.5–2 A |

| Switching frequency | 50 kHz |

| Inductor | 100 µH, DCR 40 mΩ |

| Output capacitor | 470 µF, ESR 40 mΩ |

The program also has a 3.3 V, 5 A converter at 300 kHz with ceramic capacitors, a 24 V to 12 V converter and one with a duty cycle above 50%.

## The same load step with three controllers

Switching simulation, averaged cycle by cycle. Voltage mode and peak current mode have the same crossover frequency; average current mode is slower because its voltage loop must stay below the current loop

All results in one table

## How to choose a control method

| Your supply | Start with | Why |

| General purpose, wide input range, needs a fast current limit | Peak current mode | Line rejection and a current limit in every cycle come built in |

| Steady input, very high current or a very narrow duty cycle | Voltage mode | No current signal to corrupt; a tall ramp tolerates switching noise |

| Battery charger, LED driver, power factor correction, supplies in parallel | Average current mode | The control voltage is the average current |

## Every page in this course

Part 1

### Closed-loop control of the buck converter
One power stage, three controllers: voltage mode, peak current mode and average current mode, from the equations to standard part values, and a design and simulation program that runs in the browser

⟲1
Buck Converter Control: Voltage, Peak Current and Average Current Mode
Why a buck converter needs feedback, the power stage as a voltage divider, one block diagram for all three methods, loop gain, output impedance, line response and a table for choosing.
Open →Formulas CM1, CM2, …

Vₘ2
Voltage Mode Control: Type III Compensator Design Step by Step
From the control-to-output response to the loop gain: where to put two zeros and two poles, all six part values, standard parts, phase margin at four corners, load and line steps.
Open →Formulas VL1, VL2, …

Sₑ3
Peak Current Mode Control: Slope Compensation and Type II Design
The geometry of the peak comparison, why it oscillates above 50% duty cycle, why half the down-slope cancels the line response, a model with sampling, and a Type II design.
Open →Formulas PK1, PK2, …

⟨i⟩4
Average Current Mode Control: Designing the Two Loops
The current amplifier and its slope limit, a fast inner loop and an outer loop three times slower, how it relates to peak current mode, current limiting and test results.
Open →Formulas AV1, AV2, …

▶5
Buck Converter Control Loop Designer and Simulator
Enter a specification and get the compensator parts, Bode plots, output impedance and switching-level step tests for all three methods, checked against ngspice, with a netlist to export.
Open →Design program + worksheets

## Search every formula in one place

Prefixes: PE basics · CM comparison · VL voltage mode · PK peak current mode · AV average current mode

## Related on this site

- Root locus, Bode and Nyquist plotter: enter any loop gain and read its margins

- What is a PID controller? and the PID tuning guide: the same integrator and zeros in another form

- What is the Laplace transform?: where $s$ comes from

- Transformers through integrals: flux as volt-seconds, the rule that also sets the duty cycle of a buck

- Variable-frequency drives: pulse-width modulation at a few kilowatts

## References

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020. doi:10.1007/978-3-030-43881-4

- R. B. Ridley, "A new, continuous-time model for current-mode control," IEEE Trans. Power Electron., 6(2), 271–280, 1991. doi:10.1109/63.76813

- L. Dixon, "Average Current Mode Control of Switching Power Supplies," Unitrode Application Note U-140 (Texas Instruments SLUA079). ti.com

## Frequently asked questions

What do I need to know before starting?
Basic circuit analysis with complex impedance and the idea of a Bode plot. The four formulas on this page cover the steady state of a buck converter, and the first lesson builds the small-signal model from a voltage divider, so you do not need state-space averaging.

Which control method should I learn first?
Read the comparison first, then voltage mode. Its single loop shows how zeros, poles and phase margin work together. Peak current mode and average current mode reuse the same steps and add an inner current loop.

Do the designs work for other voltages and power levels?
The equations and the placement rules do. Enter your own input voltage, output voltage, load, switching frequency and filter in the design program, and it computes new part values and checks the margins at the corners of the input and load range.

Can I use the results in LTspice or MATLAB?
Yes. The program exports a switching netlist written with elements that LTspice and ngspice share, plus Python and MATLAB/Octave scripts of the loop gain. The netlists were tested in ngspice 42.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**What do I need to know before starting?**
Basic circuit analysis with complex impedance and the idea of a Bode plot. The four formulas on this page cover the steady state of a buck converter, and the first lesson builds the small-signal model from a voltage divider, so you do not need state-space averaging.

**Which control method should I learn first?**
Read the comparison first, then voltage mode. Its single loop shows how zeros, poles and phase margin work together. Peak current mode and average current mode reuse the same steps and add an inner current loop.

**Do the designs work for other voltages and power levels?**
The equations and the placement rules do. Enter your own input voltage, output voltage, load, switching frequency and filter in the design program, and it computes new part values and checks the margins at the corners of the input and load range.

**Can I use the results in LTspice or MATLAB?**
Yes. The program exports a switching netlist written with elements that LTspice and ngspice share, plus Python and MATLAB/Octave scripts of the loop gain. The netlists were tested in ngspice 42.
