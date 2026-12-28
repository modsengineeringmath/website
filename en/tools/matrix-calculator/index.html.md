---
title: "Matrix Calculator With Steps: Determinant, Inverse, Linear Systems and Eigenvalues"
url: https://modsengineeringmath.com/en/tools/matrix-calculator/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: en
updated: 2026-12-28
---

> Free matrix calculator for 2×2, 3×3 and 4×4 matrices with exact fractions. Solve Ax = b, find the determinant, the inverse by Gauss–Jordan, and eigenvalues with eigenvectors, every step written out. Includes a matrix-product viewer and a draggable 2×2 transformation lab.

Markdown copy of https://modsengineeringmath.com/en/tools/matrix-calculator/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# Matrix Calculator With Steps: Determinant, Inverse, Linear Systems and Eigenvalues

THThaiENEnglish
// Tools · Matrix Calculator


Type a matrix and see the answer together with the full working, in exact fractions, the way it is written on a board. The calculator solves Ax = b, finds the determinant and the inverse, and gives eigenvalues with their eigenvectors for matrices from 2×2 to 4×4. Below it are eight ready-made engineering problems, a viewer that shows how a matrix product is built, and a 2×2 lab you can drag.

## Calculator

Choose what to compute and the size. Whole numbers, decimals and fractions such as -3/4 are accepted, and nothing is rounded along the way.

## Eight engineering problems to load

Press a card and the calculator above takes the problem and solves it.

## What the calculator does

| You want | Method shown in the working | Quick check |

| Solve $A\mathbf x=\mathbf b$ | Gauss–Jordan elimination on $[A\mid\mathbf b]$; Cramer's rule as a second route when $\det A\neq0$ | Put the answer back into every equation |

| $\det A$ | $ad-bc$ for 2×2, cofactors along the row or column with the most zeros for 3×3, row reduction for 4×4 | $\det A=0$ exactly when the rows are dependent |

| $A^{-1}$ | Row-reduce $[A\mid I]$ to $[I\mid A^{-1}]$; the swap rule for 2×2 | $AA^{-1}=I$, tested by the calculator |

| Eigenvalues $\lambda$ | Characteristic polynomial $\det(\lambda I-A)=0$, then $(A-\lambda I)\mathbf v=\mathbf 0$ for each $\lambda$ | Sum of the $\lambda$'s is the trace, their product is $\det A$ |

A system $A\mathbf x=\mathbf b$ with $n$ unknowns has exactly one solution when $\operatorname{rank}A=n$, none when $\operatorname{rank}A

## Worked example

The problem already in the calculator is

$$x+y+z=6,\qquad 2x-y+z=3,\qquad x+2y-z=2$$

Subtract 2 × row 1 from row 2 and row 1 from row 3. That leaves $-3y-z=-9$ and $y-2z=-4$. From the second, $y=2z-4$; in the first, $-6z+12-z=-9$, so $z=3$, $y=2$ and $x=1$.

$(x,y,z)=(1,2,3)$ · check: $1+2+3=6$, $2-2+3=3$, $1+4-3=2$ · $\det A=7\neq0$, so there is no other solution

## See how a matrix product is built

Point at or tap an entry of the product to see which row of A meets which column of B. The inner sizes must match: (m×n) times (n×p) gives m×p.

## 2×2 lab: the determinant is an area, an eigenvector keeps its direction

Drag the two columns of the matrix. The grid and the unit circle follow. In the first lab the area of the parallelogram is $|\det A|$, and the picture flips over when $\det A

## Frequently asked questions

Does the calculator round its answers?
No. Determinants, inverses, linear systems and characteristic polynomials are computed with exact fractions at every step. Rational eigenvalues are exact, and eigenvalues from a quadratic are written with the square root. Only the remaining cases are shown as decimals, accurate to about nine digits.

Can I enter fractions or decimals?
Yes. Type whole numbers, decimals such as 0.25 or fractions such as -3/4. Matrices from 2×2 to 4×4 are supported. You can also paste a whole matrix, for example from a spreadsheet, into the first box.

Which method does it use for the determinant?
The rule ad − bc for 2×2, cofactor expansion along the row or column with the most zeros for 3×3, and row reduction to triangular form for 4×4. The working is shown for each.

What does it do when the determinant is zero?
It says that the matrix has no inverse and shows the row reduction with the zero row. In “Solve Ax = b” it decides between no solution and infinitely many solutions, and writes the infinite case with free parameters.

Can I send a problem to someone else?
Yes. A link of the form …/matrix-calculator/#calc=mode=inv&A=1,2;3,4 opens this page with the problem filled in. Use mode=solve, det, inv or eig; rows are separated by semicolons, and b is added as &b=5,6.

## Read more, and other tools

- How to find the determinant and the inverse by hand

- Cramer's rule, and when not to use it

- What the rank of a matrix tells you about a system

- A seven-step roadmap for matrices and determinants

Differential equation solver
Laplace transform calculator
Derivative calculator
Integral calculator
All tools →

## Frequently asked questions

**Does the calculator round its answers?**
No. Determinants, inverses, linear systems and characteristic polynomials are computed with exact fractions at every step. Rational eigenvalues are exact, and eigenvalues from a quadratic are written with the square root. Only the remaining cases are shown as decimals, accurate to about nine digits.

**Can I enter fractions or decimals?**
Yes. Type whole numbers, decimals such as 0.25 or fractions such as -3/4. Matrices from 2×2 to 4×4 are supported. You can also paste a whole matrix, for example from a spreadsheet, into the first box.

**Which method does it use for the determinant?**
The rule ad − bc for 2×2, cofactor expansion along the row or column with the most zeros for 3×3, and row reduction to triangular form for 4×4. The working is shown for each.

**What does it do when the determinant is zero?**
It says that the matrix has no inverse and shows the row reduction with the zero row. In “Solve Ax = b” it decides between no solution and infinitely many solutions, and writes the infinite case with free parameters.

**Can I send a problem to someone else?**
Yes. A link of the form …/matrix-calculator/#calc=mode=inv&A=1,2;3,4 opens this page with the problem filled in. Use mode=solve, det, inv or eig; rows are separated by semicolons, and b is added as &b=5,6.
