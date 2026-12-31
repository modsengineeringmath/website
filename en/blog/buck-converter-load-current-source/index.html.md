---
title: "Why Is There a Current Source at the Load of a Buck Converter Model?"
url: https://modsengineeringmath.com/en/blog/buck-converter-load-current-source/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-31
---

> The current source at the output of a buck converter model is the load, not the supply. See why it has to be a current and how it gives output impedance.

Markdown copy of https://modsengineeringmath.com/en/blog/buck-converter-load-current-source/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Why Is There a Current Source at the Load of a Buck Converter Model?

// Article · Power electronics


Open a textbook at the model of a buck converter and you often find a current source at the output, although the thing we design is a voltage supply. This article explains what that source stands for, why it has to be a current and where the idea comes from.

The 30-second version

- The current source $i_z$ is extra current drawn by the load. The supply we build is $d\,v_{in}$, and that one is a voltage source.

- It has to be a current because the output voltage is what we want to find. Force a voltage onto the output and the answer is fixed before we start.

- The result is the output impedance $Z_o = -\hat v_o/\hat i_z$. The lower it is, the closer the converter comes to an ideal voltage source.

## Two sources with two different jobs

Average the switch-node voltage over one cycle and you get $d\,v_{in}$, so a single voltage source can stand in for the switch and the diode (derived in the lesson on control methods). That source is the supply we build. It feeds the load through the inductor and the capacitor.

Orange frame: the converter. Blue frame: the load. The current source is on the load side

The load side has two parts. R is the load already connected, and $i_z$ is the current drawn on top of it, or taken away from it. While the load stays constant, $i_z$ is zero.

## The extra current comes out of Kirchhoff's current law

At the output, the inductor current splits between the capacitor and the load, $i_L = i_C + i_{load}$. Suppose the load changes from $R$ to $R'$. The new load current can be written as two terms:

$$i_{load} = \frac{v_o}{R'} = \frac{v_o}{R} + i_z$$

$$i_z = v_o\left(\frac{1}{R'} - \frac{1}{R}\right)$$

The first term is the old load, the second is what was added. In the lesson example the load goes from 10 Ω to 2.5 Ω at 5 V, so $i_z = 5\,(0.4 - 0.1) = 1.5$ A, which is exactly the rise from 0.5 to 2 A.

The new term sits in a current equation, so it is drawn as a current source in parallel with the load. A change in the input voltage sits in the voltage equation of the loop, so it is drawn as a voltage source in series.

## Why a voltage source would not work

At one pair of terminals, the outside world can set only one quantity, the current or the voltage. Our supply sets the voltage, so the load is left to set the current. Compare the two choices:

| Question | Current source | Voltage source |

| What is set at the output? | The current, and $v_o$ moves in response | $v_o$ itself, so there is nothing left to observe |

| What does it become when set to zero? | An open circuit; the original circuit is intact | A short circuit; the output voltage is zero |

| Poles of the system | Unchanged | Changed, because it is now a different circuit |

The middle row matters most. Because the original circuit stays intact, the effects of duty cycle, input voltage and load can be worked out one at a time and then added:

$$\hat v_o = G_{vd}\,\hat d + G_{vg}\,\hat v_{in} - Z_o\,\hat i_z$$

The minus sign says that a load drawing more current pulls the voltage down.

## What you get is the output impedance

Hold the duty cycle and the input voltage constant so that only $i_z$ remains. Looking back into the output, you see the inductor in parallel with the capacitor and the load:

$$Z_o = -\frac{\hat v_o}{\hat i_z} = Z_L \parallel Z_p$$

$$Z_L = r_L + sL,\qquad Z_p = R \parallel \left(r_C + \frac{1}{sC}\right)$$

At DC, $Z_o$ comes down to $r_L \parallel R$, that is 40 mΩ in parallel with 10 Ω, or about 40 mΩ. An extra 1.5 A then lowers the output by 60 mV to 4.94 V. The switching simulation with a fixed duty cycle also settles at 4.94 V.

An ideal voltage source has $Z_o = 0$: its voltage never moves, whatever the load draws. A real converter gets close to that with feedback, which divides $Z_o$ by $1 + T$, where $T$ is the loop gain. In this example at 2 A, the highest $Z_o$ is 1.29 Ω at 734 Hz with a fixed duty cycle and 72 mΩ with the voltage mode loop closed. The dip after the load step shrinks from 577 to 80 mV (see how that loop is designed).

So $i_z$ is the tool that tells you how good a voltage source you have built.

## How well does a current source stand in for a real resistor?

The same switching circuit was simulated twice. The first run changes R from 10 to 2.5 Ω. The second keeps R at 10 Ω and adds a 1.5 A current source.

Gray: the resistor changes. Dashed: a current source is added. Computed with the design program of the course

With the loop closed, the two curves lie almost on top of each other. They dip by 80 and 81 mV and never differ by more than 1.4 mV. With a fixed duty cycle both settle at 4.94 V, but the ringing differs: the dips are 577 and 639 mV, because 2.5 Ω damps the LC filter more than 10 Ω does. When the ringing matters, put the new R into $Z_p$.

On the bench there is a real $i_z$: an electronic load in constant-current (CC) mode. Let it step between two currents and measure the dip with an oscilloscope.

## Where the idea comes from

Feeding in a test current to find an impedance is a standard tool of circuit theory, alongside the theorems of Thévenin and Norton. In power electronics, chapter 9 of the textbook by Erickson and Maksimović [1] gives a converter three independent inputs, the duty cycle, the input voltage and the load current, and writes the output voltage as a sum of three terms like the one above.

Replacing the switch and the diode with an average goes back to Wester and Middlebrook [2] in 1973. In 1976 Middlebrook and Ćuk [3] introduced state-space averaging, which covers dc-to-dc converters of any topology. The symbol $i_z$ on this site comes from the KMITL thesis credited in the lesson on control methods; the textbook [1] writes $i_{load}$.

### References

- R. W. Erickson, D. Maksimović, Fundamentals of Power Electronics, 3rd ed., Springer, 2020, ch. 9. doi:10.1007/978-3-030-43881-4

- G. W. Wester, R. D. Middlebrook, "Low-Frequency Characterization of Switched dc-dc Converters," IEEE Trans. Aerosp. Electron. Syst., AES-9(3), 376–385, 1973. doi:10.1109/TAES.1973.309723

- R. D. Middlebrook, S. Ćuk, "A general unified approach to modelling switching-converter power stages," IEEE Power Electronics Specialists Conf., 1976. doi:10.1109/PESC.1976.7072895

## Keep learning

- Lesson: three control methods, one block diagram and the $Z_o$ of each

- Lesson: voltage mode control and the Type III compensator

- Design program: $Z_o$ and load steps for your own converter

- Root locus, Bode and Nyquist plotter

## Frequently asked questions

Does the current source iz exist in the real circuit?
Not inside the converter. $i_z$ stands for the current the load draws on top of its present value. On the bench you can create it with an electronic load in constant-current (CC) mode.

Does iz have anything to do with current mode control?
No. In current mode the controller commands the inductor current, so the inductor acts like a current source on the converter side. $i_z$ is on the load side, where the controller has no say. A voltage mode model has $i_z$ as well.

Why is there a minus sign in the definition of Zo?
Because $i_z$ flows out of the output into the load. When it rises, the voltage falls, so $\hat v_o/\hat i_z$ is negative. The minus sign makes $Z_o$ positive: an extra 1.5 A that lowers the output by 60 mV means $Z_o$ of about 40 mΩ.

How low should the output impedance of a voltage supply be?
The lower the better, and over the whole frequency range, not only at DC. To set a target, divide the dip you can accept by the current step: 100 mV at 1.5 A gives a target of about 67 mΩ.

## More articles worth reading

Control systems
PID Tuning Guide: From Step Test to Ziegler–Nichols and SIMC
Tune a PID loop from start to finish: run a step test, apply Ziegler–Nichols, Cohen–Coon, SIMC or relay tuning, compare them, then fix windup and…
Oct 16, 2026Read the article →

Control systems
What Is a PID Controller? Kp, Ki and Kd Explained
How a PID controller works: what Kp, Ki and Kd do to the step response, a Ziegler–Nichols tuning example and the problems you will meet in the field.
Oct 16, 2026Read the article →

EV battery
12 EV Battery Myths, Checked Against Research
Does DC fast charging ruin an EV battery? Is charging to 100% safe? Twelve common EV battery myths checked against fleet data and published research.
Dec 9, 2026Read the article →

All 3 articles in Control systems and PID → · All articles

## Frequently asked questions

**Does the current source iz exist in the real circuit?**
Not inside the converter. $i_z$ stands for the current the load draws on top of its present value. On the bench you can create it with an electronic load in constant-current (CC) mode.

**Does iz have anything to do with current mode control?**
No. In current mode the controller commands the inductor current, so the inductor acts like a current source on the converter side. $i_z$ is on the load side, where the controller has no say. A voltage mode model has $i_z$ as well.

**Why is there a minus sign in the definition of Zo?**
Because $i_z$ flows out of the output into the load. When it rises, the voltage falls, so $\hat v_o/\hat i_z$ is negative. The minus sign makes $Z_o$ positive: an extra 1.5 A that lowers the output by 60 mV means $Z_o$ of about 40 mΩ.

**How low should the output impedance of a voltage supply be?**
The lower the better, and over the whole frequency range, not only at DC. To set a target, divide the dip you can accept by the current step: 100 mV at 1.5 A gives a target of about 67 mΩ.
