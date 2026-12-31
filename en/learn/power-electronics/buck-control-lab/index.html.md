---
title: "Buck Converter Control Loop Designer and Simulator"
url: https://modsengineeringmath.com/en/learn/power-electronics/buck-control-lab/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> Enter Vin, Vout, L, C and ESR to get Type II or Type III parts, Bode plots, phase margin and switching-level step tests for voltage and current mode.

Markdown copy of https://modsengineeringmath.com/en/learn/power-electronics/buck-control-lab/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Buck Converter Control Loop Designer and Simulator

// Power electronics · Chapter 5


Type in the specification of your converter and get a complete compensator for voltage mode, peak current mode or average current mode: standard part values, Bode plots, output impedance and step tests simulated at the switching level. Everything runs in your browser, with nothing to install.

## How to use it, in four steps Basic

- Pick a control method on the top tabs, or Compare to see all three together

- Enter the power stage and the specification: input and output voltage, load range, switching frequency, L, C and ESR. The corner frequencies of the compensator follow the rules of the lessons until you change them

- Read the check list: the lowest phase margin and gain margin over four corners (two input voltages, two loads). A ✗ means fix this first

- Go through the views: loop gain, Zo and line, step tests, PWM waves, export

The formulas and rules come from the three design lessons: voltage mode, peak current mode and average current mode.

## The program

JavaScript is needed for the program

## Worksheets Intermediate

Each button loads its settings into the program above. Try to answer before you open the solution.

Worksheet 1 · An input step: In the Compare tab, choose the line step 12 → 15 V. Which method moves the most, which the least, and by what factor do they differ?

Answer
VMC 67 mV, ACMC 18 mV, PCMC 0.9 mV, a factor of about 75 between the first and the last. Voltage mode has to wait until the output moves. Peak current mode with a ramp of half $S_f$ corrects the first cycle already

Worksheet 2 · Subharmonic oscillation: Peak current mode at $V_{in}$ = 9 V without a compensation ramp. Read the duty cycle of the last six cycles. Then raise $S_e$ and find the smallest value that makes every cycle equal, and the value that gives 10 dB of gain margin.

Answer
Without a ramp the duty cycle jumps between about 0.2 and 0.9. It settles at an $S_e$ of about 25% of $S_f$, although the current loop alone would need only 12%. For 10 dB of gain margin you need about 47%

Worksheet 3 · How fast is fast enough: Set $f_c$ = 10 kHz in voltage mode and compare the load step with 5 kHz. Then cut the ESR to 10 mΩ. How much does the dip change each time?

Answer
80 mV at 5 kHz, 71 mV at 10 kHz and 51 mV at 10 kHz with 10 mΩ. Doubling the speed saves only 9 mV, because 40 mΩ times 1.5 A is already 60 mV

Worksheet 4 · Outer loop close to the inner loop: Set $f_{cv}$ = 6 kHz in average current mode and measure the loop on the switching circuit. How far apart are the phase margins from the formula and from the measurement?

Answer
The formula gives 36° and the measurement about 7° less. The gap comes from sampling in the inner loop, which the averaged model leaves out. The dip improves from 170 to 106 mV, at the price of ringing that you can see in the step tests

Worksheet 5 · A slow op amp: Set the gain-bandwidth product to 500 kHz in each method. Which one loses the most phase margin?

Answer
VMC falls from 69 to 63°, PCMC from 66 to 62°, the outer loop of ACMC from 68 to 67° and its inner loop from 71 to 68°. A Type III has the highest gain at high frequency, so it asks the most of the op amp

Worksheet 6 · Ceramic capacitors: Load the 12 V to 3.3 V, 5 A, 300 kHz example and compare the three methods. The ESR zero is at 398 kHz. Does it still matter for the design?

Answer
Hardly. It lies above $f_s/2$, so the program puts the pole at $f_s/2$ instead. The dips are 62, 65 and 134 mV (VMC, PCMC, ACMC), and now C and $f_c$ alone decide them

## The three methods on the example converter Basic

12 V to 5 V, 0.5–2 A, 50 kHz, with the standard part values of the three design lessons. Every number comes from the switching simulation or from the loop with those parts.

Load step. VMC and PCMC are close because their crossover is the same. ACMC is slower because its voltage loop leaves room for the inner loop

Line step. A current loop corrects the input change before the output moves

| Test | VMC | PCMC | ACMC |

| Crossover, phase margin | 5.29 kHz, 69° | 5.01 kHz, 66° | 2.46 kHz, 68° |

| Load 0.5 → 2 A | −80 mV, 100 µs | −83 mV, 120 µs | −170 mV, 420 µs |

| Load 2 → 0.5 A | +84 mV, 100 µs | +94 mV, 120 µs | +177 mV, 420 µs |

| $V_{in}$ 12 → 15 V | +67 mV, 440 µs | +0.9 mV | +18 mV |

| $V_{in}$ 15 → 12 V | −68 mV, 440 µs | −1.1 mV | −18 mV |

| Peak of $|Z_o|$, loops closed | 72 mΩ | 75 mΩ | 145 mΩ |

| $v_o/v_{in}$ at 100 Hz | −40 dB | −116 dB | −78 dB |

The times say how long the cycle-averaged output stays outside ±1% (50 mV). Where no time is given, it never leaves the band.

### When in the cycle the load changes Advanced

The same load step, moved in 1 µs steps across one cycle

The modulator decides once per cycle. If the load rises just after the switch has turned off (around 0.45 of the cycle), the converter must wait more than half a cycle before it can respond, and the dip is deeper. In voltage mode it ranges from 75 to 106 mV. In average current mode it hardly changes, because the dip takes many cycles to build up. When you compare with an oscilloscope, capture several steps. The table above starts every step at the beginning of a cycle.

## How the program was checked Intermediate

A simulation is useful only if you know it is right. We checked it in three ways that share no code.

### 1. Against ngspice

Load step from 0.5 to 2 A. The dots are cycle averages from ngspice 42

| Test | Largest difference | RMS difference | ngspice min / max | This program |

| VMC load | 2.5 mV | 0.30 mV | 4.911 / 5.090 V | 4.911 / 5.090 V |

| PCMC load | 2.4 mV | 0.22 mV | 4.905 / 5.099 V | 4.904 / 5.099 V |

| ACMC load | 2.8 mV | 0.26 mV | 4.817 / 5.188 V | 4.818 / 5.188 V |

| VMC line | 1.0 mV | 0.32 mV | 4.920 / 5.079 V | 4.920 / 5.080 V |

| PCMC line | 0.2 mV | 0.03 mV | 4.986 / 5.013 V | 4.986 / 5.013 V |

| ACMC line | 0.5 mV | 0.07 mV | 4.970 / 5.030 V | 4.970 / 5.030 V |

The first two columns compare the averages of 260 cycles, the last two the instantaneous voltage. Most of the difference falls in the cycle of the load step itself: the ngspice netlist uses a 1 µs edge and a switch resistance of 1 mΩ.

### 2. Against a second program in Python

The circuit equations were written again from scratch for SciPy (solve_ivp with a relative tolerance of 10⁻⁹). In the load step of all three methods, the cycle averages differ from this page by less than 0.002 mV.

### 3. Formulas against the measured loop

The program measures loop gain the way a frequency response analyzer does on the bench: it injects a small sine wave in series with the feedback path and takes the ratio of the signals on both sides [1]. The loop never has to be opened.

| Frequency | VMC: measured − formula | PCMC: measured − formula | ACMC: measured − formula |

| 500 Hz | −0.68 dB, −0.1° | 0.02 dB, 0.1° | −0.03 dB, −0.1° |

| 1 kHz | −0.68 dB, −0.1° | 0.02 dB, −0.1° | 0.03 dB, −0.3° |

| 2.5 kHz | −0.68 dB, −0.3° | 0.00 dB, −0.4° | 0.15 dB, −2.6° |

| 5 kHz | −0.67 dB, −0.7° | −0.06 dB, −0.8° | −0.08 dB, −6.1° |

| 10 kHz | −0.63 dB, −1.4° | −0.28 dB, −0.8° | −0.60 dB, −8.7° |

The peak current mode model is the most accurate because it includes sampling. Voltage mode is a constant 0.7 dB low because of ripple on $v_c$, and average current mode loses more phase than the formula near the crossover of the inner loop. None of this changes a design with 60° or more of phase margin.

## What the program computes Advanced

There are seven state variables: the inductor current and the capacitor voltage of the power stage, three capacitor voltages in the voltage compensator and two in the current amplifier. Within each switching interval the equations are linear:

$$L\frac{di_L}{dt} = v_{sw} - r_L i_L - v_o,\qquad C\frac{dv_C}{dt} = i_L - i_z - \frac{v_o}{R}$$

$$v_o = \frac{v_C + r_C(i_L - i_z)}{1 + r_C/R}$$

$v_{sw}$ equals $V_{in}$ while the switch is on, zero while the diode conducts and $v_o$ once the current has run out. The program uses fourth-order Runge–Kutta with 60 steps per cycle and then refines the instant of the comparator crossing until the two signals agree within $10^{-12}$ V, so the time step adds no jitter. If a light load pushes the converter into discontinuous conduction mode (DCM), the simulation is still right, although the Bode plots, which assume CCM, no longer apply.

| Included | Not included |

| DCR and ESR | $R_{DS(on)}$, diode forward drop and switching times |

| Every op amp circuit, with outputs limited to 0–5 V | Op amp gain-bandwidth product (Bode plots only) |

| One pulse per cycle and a maximum duty cycle of 0.9 | Delay of the comparator and the gate driver |

| DCM when the current reaches zero before the cycle ends | Core saturation and capacitance lost to DC bias |

| The moment of the step within the cycle | Noise and layout effects |

## Take the design with you Intermediate

- Netlist (.cir): the whole switching circuit with your part values, tested in ngspice 42 and written with basic elements that LTspice shares. Use it as a base and add $R_{DS(on)}$, a real diode model or stray inductance

- Python (.py) and MATLAB/Octave (.m) scripts: loop gain, crossover, phase margin and Bode plot, with no extra toolbox

- Plot data (.csv): time, output voltage, inductor current, control voltage and the averaged model, ready for a spreadsheet

One line runs the netlist in ngspice. It prints the lowest and highest output voltage, which you can compare with the table above:

ngspice -b buck-pcmc-load-step.cir

vo_min = 4.904930e+00 at= 2.040004e-03
vo_max = 5.099327e+00 at= 4.544558e-03

## Next steps and references

- The three methods compared, and how to choose

- Root locus, Bode and Nyquist plotter for any L(s)

- All calculators

- R. D. Middlebrook, "Measurement of loop gain in feedback systems," Int. J. Electronics, 38(4), 485–512, 1975. doi:10.1080/00207217508920421

- ngspice, ngspice.sourceforge.io (the circuit simulator used for the check)

## Frequently asked questions

How does the simulator work?
It solves the power stage and the op amp circuits together in every switching interval with fourth-order Runge-Kutta steps, and it locates the comparator crossing and the moment the diode current reaches zero precisely. It uses no transfer functions, so it can be used to check them.

How accurate are the results?
The same circuits were run in ngspice from the exported netlists. Over six tests the cycle-averaged output differs by less than 3 mV out of 5 V. A separate Python program agrees within 0.002 mV. Switch resistance, switching times, core saturation and noise are not included.

Can I build a circuit with the part values from this program?
They are a good starting point, but measure the loop gain of the real board. Capacitor ESR, stray inductance, layout and op amp speed all move the result away from the model.

Does the netlist open in LTspice?
It is written with basic elements that LTspice and ngspice share, and it was tested in ngspice. In LTspice, open the .cir file and press Run.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan, Thailand · Profile

## Frequently asked questions

**How does the simulator work?**
It solves the power stage and the op amp circuits together in every switching interval with fourth-order Runge-Kutta steps, and it locates the comparator crossing and the moment the diode current reaches zero precisely. It uses no transfer functions, so it can be used to check them.

**How accurate are the results?**
The same circuits were run in ngspice from the exported netlists. Over six tests the cycle-averaged output differs by less than 3 mV out of 5 V. A separate Python program agrees within 0.002 mV. Switch resistance, switching times, core saturation and noise are not included.

**Can I build a circuit with the part values from this program?**
They are a good starting point, but measure the loop gain of the real board. Capacitor ESR, stray inductance, layout and op amp speed all move the result away from the model.

**Does the netlist open in LTspice?**
It is written with basic elements that LTspice and ngspice share, and it was tested in ngspice. In LTspice, open the .cir file and press Run.
