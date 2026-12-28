---
title: "Root Locus, Bode and Nyquist Plotter With Draggable Poles and Zeros"
url: https://modsengineeringmath.com/en/tools/root-locus-bode-nyquist/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: en
updated: 2026-12-28
---

> Free online root locus, Bode plot, Nyquist plot and closed-loop step response from one transfer function. Type L(s) or drag poles and zeros, change the gain K, and read the closed-loop poles, gain and phase margins, overshoot, settling time and the stable range of K.

Markdown copy of https://modsengineeringmath.com/en/tools/root-locus-bode-nyquist/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Root Locus, Bode and Nyquist Plotter With Draggable Poles and Zeros

THThaiENEnglish
// Tools · Control Systems


Type a loop transfer function, or drag its poles and zeros, and see the root locus, the Bode plot, the Nyquist plot and the closed-loop step response together. Move the gain K and all four answer at once. Under the plots are the closed-loop poles with their damping, the gain and phase margins, the overshoot and settling time, and the hand-sketching rules worked out for your function.

## Plotter

## How to use it

- Type L(s), for example 10/(s(s+5)), and press Enter, or pick one of the eight examples.

- Drag a pole × or a zero ○ on the s-plane, or add one with the buttons. The formula follows.

- Move the K slider. The closed-loop poles travel along the locus, and the margins and the step response change with them.

- Point at the Bode plot to read $|L|$ and $\angle L$ at any frequency.

- To practise sketching, press “Hide the answers”, draw the locus on paper, then show it again.

## What each plot tells you

| Plot | Look for | It means |

| Root locus | Where a branch crosses the $j\omega$ axis | The gain at which stability changes and the frequency at which the loop then oscillates |

| Bode | $|L|=0$ dB, and $\angle L=-180^\circ$ | The phase margin is read at the first, the gain margin at the second |

| Nyquist | Encirclements of $-1$ | $Z=N+P$: closed-loop poles on the right = clockwise encirclements + open-loop poles on the right |

| Step response | First peak, 2 % band | Overshoot and settling time of the closed loop |

## Worked example: $1/(s(s+1)(s+2))$

For $L(s)=\dfrac{1}{s(s+1)(s+2)}$ the closed-loop poles are the roots of $s^3+3s^2+2s+K=0$. The sketching rules give:

- three branches starting at $0,-1,-2$, all going to infinity along asymptotes at $60^\circ,180^\circ,300^\circ$ that meet at $\sigma_a=(0-1-2)/3=-1$;

- a breakaway point where $dK/ds=0$: $3s^2+6s+2=0$, so $s=-0.423$ at $K=0.385$;

- a crossing of the $j\omega$ axis at $\omega=\sqrt2\approx1.414$ rad/s for $K=6$, which agrees with the Routh condition $3\cdot2>K$.

Stable for $0<K<6$. At $K=2$ the gain margin is $20\log_{10}(6/2)=9.54$ dB, the phase margin is 32.6°, and the step response overshoots by 39 %. For $\zeta=0.5$ choose $K=1.037$: the dominant poles are $-0.333\pm j0.577$ and the overshoot falls to 15.5 %.

## Frequently asked questions

What is a root locus?
It is the set of paths that the closed-loop poles follow as the gain K grows from zero. The paths start at the poles of L(s), marked ×, and end at its zeros, marked ○, or run off to infinity along asymptotes. The loop is stable while every path is in the left half-plane.

What are good gain and phase margins?
Common design targets are a phase margin of 45° to 60° and a gain margin of at least 6 dB. A phase margin below about 30° usually means a large overshoot. These are rules of thumb; the step response in the plotter shows what they mean for your loop.

Can I include a time delay?
Yes. Multiply by e^(-Ts), for example e^(-0.5s)/(s+1). The Bode and Nyquist plots use the exact delay. The closed-loop poles and the step response use a third-order Padé approximation, and the root locus shows only the poles and zeros you typed.

Which feedback connection does the plotter assume?
Negative feedback around K·L(s). The closed loop is K·L/(1 + K·L), and its poles are the roots of 1 + K·L(s) = 0. If there is a sensor in the feedback path, include it in L(s).

What can I type for L(s)?
Any proper ratio of polynomials in s up to degree 9, with powers written as s^2 and products as brackets, for example 10(s+2)/(s(s^2+2s+5)). The degree of the denominator must be at least that of the numerator.

## Read more, and other tools

- What is a PID controller?

- PID tuning guide: Ziegler–Nichols, Cohen–Coon, SIMC

- Why the Laplace transform needs Re(s) > 0

Laplace transform calculator
Inverse Laplace transform calculator
Differential equation solver
Matrix calculator
All tools →

## Frequently asked questions

**What is a root locus?**
It is the set of paths that the closed-loop poles follow as the gain K grows from zero. The paths start at the poles of L(s), marked ×, and end at its zeros, marked ○, or run off to infinity along asymptotes. The loop is stable while every path is in the left half-plane.

**What are good gain and phase margins?**
Common design targets are a phase margin of 45° to 60° and a gain margin of at least 6 dB. A phase margin below about 30° usually means a large overshoot. These are rules of thumb; the step response in the plotter shows what they mean for your loop.

**Can I include a time delay?**
Yes. Multiply by e^(-Ts), for example e^(-0.5s)/(s+1). The Bode and Nyquist plots use the exact delay. The closed-loop poles and the step response use a third-order Padé approximation, and the root locus shows only the poles and zeros you typed.

**Which feedback connection does the plotter assume?**
Negative feedback around K·L(s). The closed loop is K·L/(1 + K·L), and its poles are the roots of 1 + K·L(s) = 0. If there is a sensor in the feedback path, include it in L(s).

**What can I type for L(s)?**
Any proper ratio of polynomials in s up to degree 9, with powers written as s^2 and products as brackets, for example 10(s+2)/(s(s^2+2s+5)). The degree of the denominator must be at least that of the numerator.
