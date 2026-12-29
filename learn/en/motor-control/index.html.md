---
title: "AC Motor Control With Contactors and VFDs"
url: https://modsengineeringmath.com/learn/en/motor-control/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-29
---

> A complete course on three-phase motor control for 230/400 V, 50 Hz systems: contactors, DOL, reversing and star–delta starters, soft starters and VFDs.

Markdown copy of https://modsengineeringmath.com/learn/en/motor-control/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# AC Motor Control With Contactors and VFDs

// Course · For electricians, students and engineers


Three-phase induction motors use more than half of industrial electricity. This course goes from how the motor turns, through reading the nameplate, connecting star or delta, choosing contactors and overloads and reading drawings, to designing a star–delta starter and setting up a VFD. The examples use the 230/400 V, 50 Hz supply found in Europe and much of Asia, Africa and Oceania, and the main starters are also drawn the North American way, at 480 V and 60 Hz. There are 108 formulas with citable IDs and 29 worked examples.

In 30 seconds

- An induction motor turns slightly slower than its field: $n_s = 120f/p$ = 1500 rpm (4-pole, 50 Hz), actual ≈ 1470 rpm

- Direct-on-line starting draws 6–8 × rated current, so voltage dip and the starting method matter

- On 400 V: a 400/690 V motor runs in Δ and can be star–delta started · a 230/400 V motor runs in Y only

- Star–delta cuts current and torque to 1/3 · overload at 0.58 In · needs interlocks and a dead time

- A VFD varies f and V together (V/f): soft start, full torque and pump/fan energy savings

## Learning path by level

Level 1 · electrician · vocational

### Wire it right and safely
Nameplates, Y/Δ terminals, panel devices, self-holding circuits, reversing, star–delta
Connections → Devices → DOL → Star–delta

Level 2 · technician · supervisor

### Select devices and troubleshoot
AC-3 contactor size, overload setting, cable size, voltage drop, VFDs and fault tables
Drawings → VFD setup → Design · faults

Level 3 · engineering student · engineer

### Understand it with mathematics
Equivalent circuit, slip, torque $T \propto V^2$, run-up dynamics $J\,d\omega/dt = T_m - T_L$, V/f and the affinity laws
Induction motor → Starting methods compared → VFD principles

## Try it: start a 7.5 kW motor four ways

Pick a tab, press START and watch the plot: blue is line current, green is speed and orange is torque. Start direct-on-line first, then switch to star–delta and notice the starting current falling to about 1/3 and the current peak at the change to delta. Then raise the load until star can no longer accelerate it, and open the full simulator with worksheets.

JavaScript is needed for the simulator

## Key equations used throughout

H1 Synchronous speed and slip

$$n_s = \frac{120 f}{p} \qquad s = \frac{n_s - n}{n_s}$$

H2 Motor rated current

$$I_n = \frac{P_{out}}{\sqrt{3}\, V_L\, \eta\, \cos\varphi}$$

H3 Star–delta reduction

$$I_{L,Y} = \tfrac{1}{3} I_{L,\Delta} \qquad T_Y = \tfrac{1}{3} T_\Delta \qquad I_{r,OL} = \frac{I_n}{\sqrt{3}} \approx 0.58\, I_n$$

H4 V/f and affinity laws

$$\frac{V}{f} = \frac{400}{50} = 8\ \text{V/Hz} \qquad \frac{P_2}{P_1} = \left(\frac{n_2}{n_1}\right)^3$$

## The supply used in this course: 230/400 V 50 Hz

IEC 60038 sets 230/400 V as the nominal value for 50 Hz three-phase four-wire systems, and Europe and much of Asia, Africa and Oceania follow it. On site the line voltage lies between 380 and 415 V, so motor-control gear rated 380–415 V 50 Hz is usable in all of these places. The table gives seven countries in Southeast Asia as examples. What differs is the declared site voltage, the grounding system and the utility's connection rules — details in 230/400 V 50 Hz supply.

| Country | Phase / line voltage found on site | Frequency | Notes for motor work |

| Thailand | 230 / 400 V (formerly 220/380 V) | 50 Hz | MEA/PEA · TN-C-S · EIT wiring code |

| Laos | 230 / 400 V (220/380 V also found) | 50 Hz | Grid interconnected with Thailand, IEC equipment |

| Cambodia | 230 / 400 V (220/380 V also found) | 50 Hz | Measure the real voltage before setting a VFD |

| Vietnam | 220 / 380 V | 50 Hz | 400 V motors work; 5% undervoltage raises current slightly |

| Myanmar | 230 / 400 V | 50 Hz | Voltage varies widely: use voltage and phase relays |

| Malaysia | 230 / 400 V (formerly 240/415 V) | 50 Hz | Much older 415 V-rated equipment still in service |

| Singapore | 230 / 400 V | 50 Hz | Installation to SS 638 (based on IEC 60364) |

“The same standard” means the same voltage level and frequency, so equipment is interchangeable — not that every site has the same voltage. Measure the line voltage before setting overloads and drives.

## How to choose a starting method

| Method | Starting current | Starting torque | Speed control | Good for |

| Direct-on-line | 6–8 In | Highest (1.5–2.5 Tn) | No | Small motors, stiff supply, heavy starts |

| Star–delta | ≈ 2–2.7 In | 1/3 of DOL | No | Pumps, fans, compressors starting unloaded |

| Soft starter | 2–4 In (set) | Falls as (I/Is)² | No | Pumps needing a soft stop (water hammer), conveyors |

| VFD | ≤ 1–1.5 In | Up to 1.5 Tn | Yes | Energy-saving pumps and fans, conveyors, process machines |

## Every page in this course

Part 1

### Motors and low-voltage supply
Three-phase induction motor principles, nameplates, the 230/400 V, 50 Hz supply, and star and delta terminal connections

n_s1
How a Three-Phase Induction Motor Works: Slip, Torque and Nameplate
How a three-phase induction motor works: the rotating field, slip, the torque–speed curve, starting current, efficiency classes and reading the nameplate.
Open →Formulas M1, M2, …

400 V2
The 230/400 V, 50 Hz Low-Voltage Supply for Motors
The three-phase 230/400 V, 50 Hz supply used in Europe and much of Asia: phase and line voltage, grounding, phase sequence, unbalance and 60 Hz motors.
Open →Formulas S1, S2, …

Y/Δ3
Star and Delta Motor Connections: U1 V1 W1 / W2 U2 V2
Connect a three-phase motor in star (Y) or delta (Δ): terminal links, winding voltage, 230/400 V vs. 400/690 V nameplates, reversing and costly mistakes.
Open →Formulas C1, C2, …

Part 2

### Control devices and diagrams
AC-3 contactors, overload relays, MPCBs, breakers, timers, push buttons, IEC 60617 symbols and IEC 81346 device codes

K4
Contactors, Overload Relays and Motor Protection Breakers
Choose contactors, overload relays, MPCBs, timers and push buttons for a motor panel: utilization category AC-3, trip classes, coordination and colors.
Open →Formulas D1, D2, …

⊣⊢5
How to Read Motor Control Diagrams: IEC vs. NEMA Symbols
Read motor control diagrams in IEC and NEMA style: contact, coil and overload symbols, device designations, terminal and wire numbers and cross-references.
Open →Formulas G1, G2, …

Part 3

### Starter and control circuits
DOL, reversing and star–delta starters, soft starters and applied circuits from real plants

DOL6
Direct-On-Line (DOL) Motor Starter: Power and Control Circuits
The direct-on-line starter for 400 V motors: power circuit, seal-in control circuit, why STOP is NC, two-location control, jogging and device selection.
Open →Formulas L1, L2, …

⇄7
Three-Phase Motor Reversing Circuit With Interlocks
Reverse a three-phase motor by swapping two phases: the two-contactor circuit, electrical, mechanical and push-button interlocks, and limit switches.
Open →Formulas R1, R2, …

Y→Δ8
Star–Delta Starter: Circuit, Sizing, Timer and Overload
Design a star–delta starter step by step: power and control circuits, contactor sizing, the 0.58 In overload setting, timer, dead time and faults.
Open →Formulas Y1, Y2, …

τm9
Star–Delta Analysis: Timer, Dead Time, Current and Energy
How long should a star–delta timer run, and what causes the changeover surge? Dynamic simulations of dead time, phase order, rotor heat and energy.
Open →Formulas E1, E2, …

∠α10
Soft Starters, Autotransformers and Motor Starting Methods Compared
How a soft starter works and how it compares with DOL, star–delta, autotransformer and VFD starting: current, torque, voltage dip, water hammer and cost.
Open →Formulas T1, T2, …

⚙11
Applied Motor Control Circuits: Pumps, Conveyors and Compressors
Contactor circuits from real plants: sequence starting, float-switch pumps, pump alternation, Hand-Off-Auto, compressors, two-speed motors, phase relays.
Open →Formulas A1, A2, …

Part 4

### Variable-frequency drives
V/f and PWM principles, wiring, parameters, pump and fan energy savings, and applications

V/f12
Variable-Frequency Drives (VFDs): How They Work and How to Wire Them
Inside a VFD: rectifier, DC bus and IGBT inverter, V/f and vector control, input and output wiring, shielded cable, RCD type, braking and what to avoid.
Open →Formulas V1, V2, …

n³13
VFD Setup and Applications: Parameters, PID Pumps, Energy Savings
Set up any VFD in 12 steps: nameplate data, ramps, preset speeds, 0–10 V and 4–20 mA, constant-pressure PID pumps, energy savings and fault codes.
Open →Formulas P1, P2, …

Part 5

### Design, installation and lab
Device selection, cable sizing, protection coordination, panels, testing, troubleshooting and the starter simulator

✓14
Motor Circuit Design and Installation: Devices, Cables and Testing
Design a 400 V motor circuit in 10 steps: contactor, overload, breaker, cable size, voltage drop, panel and heat, then test, commission and troubleshoot it.
Open →Formulas K1, K2, …

▶15
Motor Starter Simulator: DOL, Star–Delta, Soft Starter, VFD
A free online motor starting simulator: press START and watch contactors, timers, current, speed and torque for DOL, star–delta, soft starter and VFD.
Open →Simulator + worksheets

## Search every formula in one place

Prefixes: H overview · M motor · S supply · C connections · D devices · G drawings · L DOL · R reversing · Y star–delta · T soft starters · A applied circuits · V VFD · P VFD applications · K design

## Related on this site

- PLC automation — every contactor circuit in this course rewritten as ladder logic

- Transformers through integrals — flux, inrush current and core loss of the machine that feeds the motor

- What is power factor? and the power factor calculator — why motors need capacitors and how to size them

- Motor terminal markings U1 V1 W1 and setting the star–delta timer — short answers to two everyday questions

## Standards and references

- IEC 60034-1 (motor ratings) · IEC 60034-8 (terminal markings and rotation) · IEC 60034-30-1 (IE efficiency classes)

- IEC 60947-4-1 (contactors and starters, AC-3, Type 1/2 coordination) · IEC 60947-4-2 (soft starters) · IEC 60947-2 (circuit-breakers)

- IEC 60204-1 (electrical equipment of machines) · IEC 60617 (symbols) · IEC 81346 (reference designations)

- IEC 61800 (adjustable-speed drives) · IEC 60364 / Thai EIT wiring code · IEC 61439 (low-voltage assemblies)

- S. J. Chapman, Electric Machinery Fundamentals · B. K. Bose, Modern Power Electronics and AC Drives · manufacturers' starter selection guides

## Frequently asked questions

Which motors can be star–delta started?
Only motors whose delta voltage on the nameplate equals the supply line voltage. On a 400 V system that is a motor marked 400/690 V Δ/Y (usually 4 kW and above). A 230/400 V Δ/Y motor must run in star on 400 V and cannot be star–delta started.

Can the same equipment be used in other countries?
In most countries with a 50 Hz supply, yes. Europe and much of Asia, Africa and Oceania use three-phase four-wire systems with line voltages of 380–415 V (IEC 60038 nominal 230/400 V), and equipment rated 380–415 V 50 Hz fits all of them. North America has 60 Hz and other voltages, such as 208 V and 480 V, so choose motors, coils and overload settings for that supply. Always measure the actual site voltage and check the local utility's rules.

What is the overload setting for a star–delta starter?
When the overload relay sits after the main contactor in the phase-current path (the most common arrangement) set it to 0.58 × the motor In, e.g. 8.5 A for a 14.6 A motor. If it sits in the line-current path before the split, set it to In.

When should I use a VFD instead of star–delta?
When you need variable speed, a soft start with high torque, energy savings on pumps and fans that often run below full flow (P ∝ n³), or when the starting voltage dip is a problem. If you only need to reduce the starting current of a light load at fixed speed, star–delta or a soft starter is cheaper.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan · Profile

## Frequently asked questions

**Which motors can be star–delta started?**
Only motors whose delta voltage on the nameplate equals the supply line voltage. On a 400 V system that is a motor marked 400/690 V Δ/Y (usually 4 kW and above). A 230/400 V Δ/Y motor must run in star on 400 V and cannot be star–delta started.

**Can the same equipment be used in other countries?**
In most countries with a 50 Hz supply, yes. Europe and much of Asia, Africa and Oceania use three-phase four-wire systems with line voltages of 380–415 V (IEC 60038 nominal 230/400 V), and equipment rated 380–415 V 50 Hz fits all of them. North America has 60 Hz and other voltages, such as 208 V and 480 V, so choose motors, coils and overload settings for that supply. Always measure the actual site voltage and check the local utility's rules.

**What is the overload setting for a star–delta starter?**
When the overload relay sits after the main contactor in the phase-current path (the most common arrangement) set it to 0.58 × the motor In, e.g. 8.5 A for a 14.6 A motor. If it sits in the line-current path before the split, set it to In.

**When should I use a VFD instead of star–delta?**
When you need variable speed, a soft start with high torque, energy savings on pumps and fans that often run below full flow (P ∝ n³), or when the starting voltage dip is a problem. If you only need to reduce the starting current of a light load at fixed speed, star–delta or a soft starter is cheaper.
