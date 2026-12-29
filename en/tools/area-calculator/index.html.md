---
title: "Area Calculator: Shapes, Curves, Polygons and Land Units"
url: https://modsengineeringmath.com/en/tools/area-calculator/
site: "Mod's Engineering Math"
language: en
updated: 2026-12-29
---

> Find the area of 13 shapes, under or between curves, or of a polygon from its coordinates, and convert land area between m², hectares, acres and rai.

Markdown copy of https://modsengineeringmath.com/en/tools/area-calculator/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Area Calculator: Shapes, Curves, Polygons and Land Units

// Free online calculator


One tool for every area job: pick a shape and enter its dimensions, find the area under a curve or between two curves by integration (crossings are found for you), get the area of a plot from the coordinates of its corners, and convert between square feet, acres, square meters, hectares and Thai rai.

## Calculator

This calculator needs JavaScript.

## Area formulas for common shapes

| Shape | Area |

| Rectangle | $A = ab$ |

| Triangle | $A = \tfrac{1}{2}bh$ |

| Triangle from three sides (Heron) | $A = \sqrt{s(s-a)(s-b)(s-c)}$, $s = \tfrac{a+b+c}{2}$ |

| Triangle from two sides and the included angle | $A = \tfrac{1}{2}ab\sin C$ |

| Circle | $A = \pi r^{2}$ |

| Sector of angle $\theta$ degrees | $A = \dfrac{\theta}{360^{\circ}}\pi r^{2}$ |

| Ellipse | $A = \pi ab$ |

| Trapezoid | $A = \tfrac{1}{2}(a+b)h$ |

| Parallelogram | $A = bh$ |

| Rhombus | $A = \tfrac{1}{2}pq$ |

| Regular $n$-gon | $A = \dfrac{na^{2}}{4\tan(\pi/n)}$ |

| Annulus | $A = \pi(R^{2} - r^{2})$ |

## Area under a curve and between two curves

The area between $y = f(x)$ and $y = g(x)$ from $x = a$ to $x = b$ is

$$A = \int_{a}^{b}\left|f(x) - g(x)\right|dx$$

If the curves cross inside the interval, each part is integrated separately and the absolute values are added. The calculator finds the crossings and splits the interval for you. Example: $y = x$ and $y = x^{2}$ cross at $x = 0$ and $x = 1$.

$$A = \int_{0}^{1}(x - x^{2})\,dx = \left[\frac{x^{2}}{2} - \frac{x^{3}}{3}\right]_{0}^{1} = \frac{1}{6}$$

## Land units: acres, hectares and square feet

| Unit | Equals | Square meters |

| 1 square foot | 144 square inches | 0.0929 m² |

| 1 square yard | 9 square feet | 0.8361 m² |

| 1 acre | 43,560 square feet = 4,840 square yards | 4,046.86 m² |

| 1 hectare | 100 m × 100 m = about 2.471 acres | 10,000 m² |

| 1 square mile | 640 acres = about 259 hectares | 2,589,988 m² |

| 1 rai (Thailand) | 4 ngan = 400 square wa = about 0.395 acre | 1,600 m² |

Example: a plot of 40 m × 65 m has an area of $40 \times 65 = 2{,}600$ m². That is $2{,}600 / 10{,}000 = 0.26$ hectare or $2{,}600 / 4{,}046.86 \approx 0.642$ acre.

## Polygon area from coordinates

With the corner coordinates $(x_i, y_i)$ listed in order around the outline, the shoelace formula gives the area. Surveyors use the same method to compute a plot's area from boundary-marker coordinates.

$$A = \frac{1}{2}\left|\sum_{i=1}^{n}\left(x_i y_{i+1} - x_{i+1} y_i\right)\right|, \qquad (x_{n+1}, y_{n+1}) = (x_1, y_1)$$

Coordinates can be in meters, feet or yards, and the result is also given in square feet, acres and hectares. Treat it as an estimate: the legal area of a plot is the one in the title deed, measured by a licensed surveyor.

## Read more

- Integral calculator

- Triangle area, the law of sines and the law of cosines

- Precalculus: the full course

- The history of surveying, from Roman roads to GPS

## Frequently asked questions

How many square meters are in an acre and a hectare?
1 acre = 43,560 ft² = about 4,047 m². 1 hectare = 10,000 m² = about 2.47 acres.

How is area under a curve different from a definite integral?
A definite integral counts parts below the x-axis as negative; area counts everything as positive. The integral of sin x from 0 to 2π is 0, but the area is 4.

How do I find the area of an irregular plot?
Measure the coordinates of each corner from one reference point and enter them in order in the “Polygon from coordinates” tab. Or split the plot into triangles and apply Heron's formula to the measured sides.

When is Heron's formula used?
When all three sides of a triangle are known but the height is not, which is common in field measurement because sides are easier to measure than heights.

How big is one rai?
The rai is the land unit used in Thailand. 1 rai = 4 ngan = 400 square wa = 1,600 m², or about 0.395 acre.

## More calculators

LaTeX equation editor (PNG / SVG)
Laplace transform calculator
Inverse Laplace transform calculator
Fourier series calculator
Derivative calculator
Integral calculator
Power factor calculator
Thailand electricity bill calculator
All calculators →

## Frequently asked questions

**How many square meters are in an acre and a hectare?**
1 acre = 43,560 ft² = about 4,047 m². 1 hectare = 10,000 m² = about 2.47 acres.

**How is area under a curve different from a definite integral?**
A definite integral counts parts below the x-axis as negative; area counts everything as positive. The integral of sin x from 0 to 2π is 0, but the area is 4.

**How do I find the area of an irregular plot?**
Measure the coordinates of each corner from one reference point and enter them in order in the “Polygon from coordinates” tab. Or split the plot into triangles and apply Heron's formula to the measured sides.

**When is Heron's formula used?**
When all three sides of a triangle are known but the height is not, which is common in field measurement because sides are easier to measure than heights.

**How big is one rai?**
The rai is the land unit used in Thailand. 1 rai = 4 ngan = 400 square wa = 1,600 m², or about 0.395 acre.
