---
title: "PLC Automation Course With a Ladder Simulator"
url: https://modsengineeringmath.com/learn/en/plc/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-29
---

> A complete PLC course: scan cycle, I/O wiring, ladder logic, timers, counters, IEC 61131-3 languages, motor control, analog PID and a ladder simulator.

Markdown copy of https://modsengineeringmath.com/learn/en/plc/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# PLC Automation Course With a Ladder Simulator

// Course · For electricians, students and engineers


A PLC (Programmable Logic Controller) replaces panels of hundreds of relays with a program you can edit. This course runs from how a PLC scans, through wiring PNP/NPN sensors correctly, writing ladder logic, timers and counters, to motor control, star–delta, sequential systems, analog and PID, and commanding VFDs. Every example can be tried right away in the simulator on the page. There are 47 formulas with citable IDs and 10 worked examples.

In 30 seconds

- A PLC repeats three things every few milliseconds: read inputs → run the program → write outputs

- Ladder: series = AND · parallel = OR · NC = NOT · a self-holding rung works like a contactor

- A PNP sensor pairs with a sinking input (COM to 0 V) · NPN pairs with sourcing

- STOP and emergency-stop buttons are wired NC, and critical interlocks must stay in hardware

- IEC 61131-3 timers TON, TOF, TP and counters CTU, CTD work on every brand

## Learning path by level

Level 1 · electrician · vocational

### Wire it and write ladder logic
What a PLC is, I/O wiring, ladder, self-holding, timers, counters
Fundamentals → I/O wiring → Ladder → Timers

Level 2 · technician · programmer

### Real factory work
Motor control, sequential control, analog, commanding VFDs, commissioning
Motor control → Sequential control → Analog · PID

Level 3 · engineering student · engineer

### System-level design
Boolean algebra, state machines, SFC, ST, response time, discrete PID, functional safety
IEC 61131-3 → SFC → Safety

## Try it: a star–delta PLC in your browser

Press START (I0.1) and watch the green power flow through the ladder. Timer T1 counts 6 seconds, K2 (star) drops out, there is an 80 ms dead time, then K3 (delta) pulls in. Choose another example from the menu, or open “Edit the program” to write your own. The full simulator with worksheets is at Ladder simulator.

JavaScript is needed for the simulator

## Key equations used throughout

H1 Worst-case response

$$t_{resp,max} \approx t_{in} + 2\,t_{scan} + t_{out}$$

H2 Latch rung

$$Q = \overline{\text{STOP}}\cdot(\text{START} + Q) \;\;\equiv\;\; \text{STOP wired NC → NO contact in the program}$$

H3 On-delay timer

$$Q_{TON} = IN \wedge (ET \ge PT) \qquad ET \le PT$$

H4 Analog scaling

$$y = y_{min} + (x - x_{min})\,\frac{y_{max} - y_{min}}{x_{max} - x_{min}}$$

## Common PLC brands and their address notation

| Brand (example models) | Input | Output | Memory | Software |

| IEC 61131-3 (standard) | %IX0.0 | %QX0.0 | %MX0.0 | CODESYS and others |

| Siemens (S7-1200/1500) | I0.0 | Q0.0 | M0.0 | TIA Portal |

| Mitsubishi (FX5U, iQ-R) | X0 | Y0 | M0 | GX Works3 |

| Omron (CP1, NX/NJ) | 0.00 | 100.00 | W0.00 | CX-Programmer / Sysmac Studio |

| Delta (DVP, AS) | X0 | Y0 | M0 | ISPSoft |

| Rockwell (Micro800, CompactLogix) | _IO_EM_DI_00 / tag | _IO_EM_DO_00 / tag | tag | CCW / Studio 5000 |

This course uses Siemens-style I0.0 / Q0.0 / M0.0 addresses because they are easy to read and translate directly to other brands.

## Every page in this course

Part 1

### PLC basics and hardware
What a PLC is, its architecture, the scan cycle, IEC 61131 and PNP/NPN input and output wiring

CPU1
What Is a PLC? CPU, I/O Modules and the Scan Cycle
PLC fundamentals: power supply, CPU, memory and I/O modules, the scan cycle, scan time, PLCs vs. relays and microcontrollers, and how to choose one.
Open →Formulas F1, F2, …

24V2
PLC I/O Wiring: Sinking, Sourcing, PNP and NPN Sensors
Wire PLC inputs and outputs correctly: sinking and sourcing, PNP and NPN sensors, relay and transistor outputs, flyback diodes and the 24 VDC supply.
Open →Formulas W1, W2, …

Part 2

### Programming
Ladder logic, timers, counters and the five IEC 61131-3 languages, with the same program in several languages

┤├3
Ladder Logic Basics: Contacts, Coils, Latching and Edges
Learn ladder logic from scratch: NO and NC contacts, coils, AND and OR, seal-in circuits, SET and RESET, edge detection and why STOP buttons are wired NC.
Open →Formulas B1, B2, …

TON4
PLC Timers and Counters: TON, TOF, TP, CTU and CTD
IEC 61131-3 timers and counters explained with timing diagrams: TON, TOF, TP, CTU, CTD and CTUD, practical circuits and their names in each PLC brand.
Open →Formulas T1, T2, …

ST5
PLC Programming Languages (IEC 61131-3): LD, FBD, ST, SFC
The IEC 61131-3 languages compared by writing one motor program in each: ladder, function blocks, structured text and SFC, with data types explained.
Open →Formulas L1, L2, …

Part 3

### Industrial applications
Motor control with a PLC, sequential control, analog and PID, and commanding a VFD

M6
Motor Control With a PLC: DOL, Reversing and Star–Delta
Convert contactor circuits to PLC programs safely: I/O lists, wiring, hard-wired interlocks, DOL, reversing and star–delta code, and contactor feedback.
Open →Formulas M1, M2, …

SFC7
Sequential Control With a PLC: State Machines and SFC
Design sequential PLC programs with state diagrams and SFC, then code them in ladder or Structured Text: traffic lights, batch mixing and tank filling.
Open →Formulas S1, S2, …

PID8
PLC Analog, PID and VFD Control: 4–20 mA and Modbus
Scale 4–20 mA signals, detect a broken wire, set up the PID block for a constant-pressure pump, and command a VFD by digital, analog or Modbus signals.
Open →Formulas P1, P2, …

Part 4

### Commissioning, safety and lab
Commissioning procedure, machine safety, troubleshooting and an in-browser ladder simulator

⚠9
PLC Commissioning, Machine Safety and Troubleshooting
Commission a PLC system step by step: I/O and loop checks, forcing, backups, emergency stop to IEC 60204-1, ISO 13849 levels and troubleshooting.
Open →Formulas K1, K2, …

▶10
Free Online PLC Ladder Simulator
Write a ladder program in your browser and watch the power flow: timers, counters, edges and ready-made examples, from star–delta to traffic lights.
Open →Simulator + worksheets

## Search every formula in one place

Prefixes: H overview · F fundamentals · W I/O wiring · B ladder · T timers/counters · L languages · M motors · S sequential · P analog/PID · K commissioning/safety

## Related on this site

- AC Motor Control — every contactor circuit that this course rewrites as ladder logic

- What is a PID controller? — the theory behind the PLC's PID block

- PID tuning guide — Ziegler–Nichols, Cohen–Coon and other ways to find Kp, Ti and Td

- Root locus, Bode and Nyquist plotter — check the stability of a loop before you close it

## Standards and references

- IEC 61131-1 (overview) · IEC 61131-2 (hardware, 24 VDC input types) · IEC 61131-3 (programming languages)

- IEC 60204-1 (electrical equipment of machines, stop categories) · ISO 13849-1 / IEC 62061 (functional safety of machinery)

- IEC 60848 (GRAFCET) · Modbus Application Protocol Specification (Modbus Organization)

- F. D. Petruzella, Programmable Logic Controllers · W. Bolton, Programmable Logic Controllers · PLC manufacturers' manuals

## Frequently asked questions

What should I know before learning PLCs?
You should understand contactor control circuits (self-holding, interlocks, timers), because ladder logic is designed to read like a relay circuit, and basic 24 VDC and 230 VAC electrics so you can wire I/O correctly. All of this is covered in the motor-control course on this site.

Which PLC brand should I start with?
The principles are the same for every brand because they follow IEC 61131. Choose a brand used in the factories or schools near you, and one with free software and a simulator. In this region Mitsubishi, Omron, Siemens, Delta, Schneider, Rockwell and Keyence are common.

How is a PLC different from an Arduino or a microcontroller?
A PLC is designed for the factory environment: noise-immune, isolated 24 VDC I/O, a predictable scan, self-diagnostics, standardized languages, modules that can be serviced and replaced in use, and certification to industrial standards. A microcontroller is more flexible and cheaper, but the user has to build all that robustness themselves.

Mod

Teerawut Savangboon
Lecturer in Electrical Engineering, Dhonburi Rajabhat University, Samut Prakan · Profile

## Frequently asked questions

**What should I know before learning PLCs?**
You should understand contactor control circuits (self-holding, interlocks, timers), because ladder logic is designed to read like a relay circuit, and basic 24 VDC and 230 VAC electrics so you can wire I/O correctly. All of this is covered in the motor-control course on this site.

**Which PLC brand should I start with?**
The principles are the same for every brand because they follow IEC 61131. Choose a brand used in the factories or schools near you, and one with free software and a simulator. In this region Mitsubishi, Omron, Siemens, Delta, Schneider, Rockwell and Keyence are common.

**How is a PLC different from an Arduino or a microcontroller?**
A PLC is designed for the factory environment: noise-immune, isolated 24 VDC I/O, a predictable scan, self-diagnostics, standardized languages, modules that can be serviced and replaced in use, and certification to industrial standards. A microcontroller is more flexible and cheaper, but the user has to build all that robustness themselves.
