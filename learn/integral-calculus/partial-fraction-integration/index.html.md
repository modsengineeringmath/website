---
title: "อินทิเกรตด้วยเศษส่วนย่อย (Integration by Partial Fractions): ทุกรูปแบบพจน์ พร้อมโจทย์จากง่ายไปซับซ้อน"
url: https://modsengineeringmath.com/learn/integral-calculus/partial-fraction-integration/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: th
updated: 2026-12-02
---

> อินทิเกรตเศษส่วนพหุนามทุกแบบด้วยเศษส่วนย่อย: สูตรของแต่ละพจน์ A/(ax+b), A/(x−a)ⁿ, (Bx+C)/(x²+px+q) แยกตัวเศษเป็นอนุพันธ์ของตัวส่วนบวกค่าคงที่ ทำกำลังสองสมบูรณ์ได้ ln กับ arctan กำลังสองซ้ำ ตัวอย่าง 15 ข้อจากง่ายถึง x⁴ + 4 การเปลี่ยนตัวแปรให้เป็นเศษส่วนพหุนาม งานประยุกต์ลอจิสติก แรงต้านอากาศ วงจร RL โจทย์ย้อนกลับ และโจทย์หาจุดผิด

ฉบับ Markdown ของ https://modsengineeringmath.com/learn/integral-calculus/partial-fraction-integration/ สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ

# อินทิเกรตด้วยเศษส่วนย่อย (Integration by Partial Fractions): ทุกรูปแบบพจน์ พร้อมโจทย์จากง่ายไปซับซ้อน

// บทที่ 5.8 · อินทิกรัล · Integration by Partial Fractions


ขั้นสุดท้ายของเส้นทาง: แยกตัวส่วน (5.6) → แยกเศษส่วนย่อย (5.7) → อินทิเกรตทีละพจน์ (หน้านี้) หลังแยกแล้วจะเหลือพจน์แค่สี่หน้าตา หน้านี้ให้สูตรและที่มาของทั้งสี่แบบ แล้วไล่ตัวอย่างจากข้อง่ายจนถึง $\int\tfrac{dx}{x^4+4}$ พร้อมงานประยุกต์และโจทย์ฝึก ทุกคำตอบตรวจด้วยการดิฟกลับและ sympy แล้ว

สรุปใน 30 วินาที

- $\int\tfrac{A}{ax+b}dx = \tfrac{A}{a}\ln|ax+b|$ · $\int\tfrac{A}{(x-a)^n}dx = -\tfrac{A}{(n-1)(x-a)^{n-1}}$ สำหรับ $n \ge 2$

- ก้อน $\tfrac{Bx+C}{x^2+px+q}$: แยกตัวเศษเป็น “อนุพันธ์ของตัวส่วน” + “ค่าคงที่” ได้ ln + arctan

- เศษส่วนพหุนามทุกตัวอินทิเกรตได้ คำตอบประกอบด้วยแค่พหุนาม เศษส่วน ln และ arctan

## ทำไมเศษส่วนพหุนามอินทิเกรตได้ทุกตัว พื้นฐาน

N1 Integrability of rational functions เศษส่วนพหุนามอินทิเกรตได้เสมอ

$$\begin{aligned} \int \frac{N(x)}{D(x)}\,dx &= \text{พหุนาม} + \text{เศษส่วนพหุนาม} \\ &\quad + \sum c_i\ln|\cdot| + \sum d_j\arctan(\cdot) + C \end{aligned}$$

เหตุผล: หารยาวได้พหุนาม (อินทิเกรตง่าย) ส่วนเศษส่วนแท้แยกได้เป็นพจน์สี่แบบ (M1) และทั้งสี่แบบมีสูตรปิด N2–N6 ด้านล่าง

สามขั้นที่ทำทุกข้อ: (1) แยกตัวส่วน (5.6) (2) แยกเศษส่วนย่อยและหาค่าคงที่ (5.7) (3) อินทิเกรตทีละพจน์ด้วยสูตร N2–N6 แล้วบวก C ครั้งเดียว

## สูตรของพจน์ทั้ง 4 แบบ พื้นฐาน

N2 Linear factor ตัวประกอบเชิงเส้น

$$\int \frac{A}{ax+b}\,dx = \frac{A}{a}\ln|ax+b| + C$$

ต้องหารด้วย a เสมอ (ที่มา: ให้ $u = ax + b,\ du = a\,dx$)

N3 Repeated linear factor ตัวประกอบเชิงเส้นซ้ำ

$$\int \frac{A}{(x-a)^n}\,dx = -\frac{A}{(n-1)(x-a)^{n-1}} + C,\quad n \ge 2$$

กฎยกกำลังกับ $(x-a)^{-n}$ ไม่ได้ ln

N4 Irreducible quadratic factor ก้อนกำลังสองที่แยกไม่ได้

$$\begin{aligned} \int \frac{Bx + C}{x^2+px+q}\,dx &= \frac{B}{2}\ln\!\left(x^2+px+q\right) \\ &\quad + \left(C - \frac{Bp}{2}\right)\frac{1}{k}\arctan\frac{x + \frac p2}{k} + C_0 \end{aligned}$$

$k = \sqrt{q - \tfrac{p^2}{4}}$ · อย่าท่องสูตรนี้ ให้ทำตามสองขั้นในหัวข้อถัดไป · ไม่ต้องใส่ค่าสัมบูรณ์ใน ln เพราะ $x^2+px+q \gt 0$ เสมอเมื่อ Δ < 0

N5 Completed square รูป arctan

$$\int \frac{dx}{(x-h)^2 + k^2} = \frac1k\arctan\frac{x-h}{k} + C$$

N6 Repeated quadratic กำลังสองซ้ำ

$$\int \frac{dx}{(x^2+a^2)^2} = \frac{x}{2a^2(x^2+a^2)} + \frac{1}{2a^3}\arctan\frac{x}{a} + C$$

ได้จาก $x = a\tan\theta$ · ส่วน $\int\tfrac{x\,dx}{(x^2+a^2)^n}$ ใช้ $u = x^2+a^2$ ตรง ๆ

### ก้อนกำลังสอง ทำสองขั้น: แยกตัวเศษ แล้วทำกำลังสองสมบูรณ์

ตัวอย่าง L7 · ที่มาของ N4 ทีละขั้น

### หา $\displaystyle\int \frac{x + 5}{x^2 + 2x + 5}\,dx$

- ตรวจก่อนว่าแยกไม่ได้: $\Delta = 4 - 20 = -16 \lt 0$ และอนุพันธ์ของตัวส่วนคือ $2x + 2$

- แยกตัวเศษให้มี $2x + 2$ อยู่: ต้องการ x หนึ่งตัว จึงใช้ $\tfrac12(2x + 2) = x + 1$ แล้วดูว่าเหลือค่าคงที่เท่าไร

$$x + 5 = \tfrac12(2x + 2) + (5 - 1) = \tfrac12(2x+2) + 4$$

- แยกอินทิกรัลเป็นสองก้อน

$$\int \frac{x + 5}{x^2 + 2x + 5}\,dx = \frac12\int \frac{2x + 2}{x^2 + 2x + 5}\,dx + 4\int \frac{dx}{x^2 + 2x + 5}$$

- ก้อนแรก ตัวเศษเป็นอนุพันธ์ของตัวส่วนพอดี ได้ ln (ให้ ${u = x^2 + 2x + 5}$, $du = (2x+2)dx$)

$$\frac12\int \frac{du}{u} = \frac12{\ln\left(x^2 + 2x + 5\right)}$$

- ก้อนที่สอง ทำกำลังสองสมบูรณ์: $x^2 + 2x + 5 = (x+1)^2 + 4 = (x+1)^2 + 2^2$ (ตัวอย่าง K-4) แล้วใช้ N5 ที่ $h = -1,\ k = 2$

$$4\int \frac{dx}{(x+1)^2 + 2^2} = 4\cdot\frac12{\arctan\frac{x+1}{2}} = 2\arctan\frac{x+1}{2}$$

$\displaystyle\int \frac{x + 5}{x^2 + 2x + 5}\,dx = \frac12\ln(x^2 + 2x + 5) + 2\arctan\frac{x+1}{2} + C$

ตัวอย่าง L8 · ค่าคงที่ที่เหลือเป็นลบ

### หา $\displaystyle\int \frac{3x + 1}{x^2 + 4x + 13}\,dx$

- $\Delta = 16 - 52 = -36 \lt 0$ อนุพันธ์ตัวส่วนคือ $2x + 4$ ต้องการ $3x$ จึงคูณ $\tfrac32$

$$3x + 1 = \tfrac32(2x + 4) - 6 + 1 = \tfrac32(2x + 4) - 5$$

- ก้อน ln และก้อน arctan ($x^2 + 4x + 13 = (x+2)^2 + 3^2$)

$$\begin{aligned} &\frac32\int\frac{2x+4}{x^2+4x+13}\,dx - 5\int\frac{dx}{(x+2)^2 + 3^2} \\ &= \frac32\ln(x^2+4x+13) - \frac53\arctan\frac{x+2}{3} \end{aligned}$$

$\displaystyle\int \frac{3x+1}{x^2+4x+13}\,dx = \frac32\ln(x^2+4x+13) - \frac53\arctan\frac{x+2}{3} + C$

## ตัวอย่างจากง่ายไปซับซ้อน พื้นฐาน → ขั้นสูง

ทุกข้อใช้ผลการแยกจากหน้า 5.7 (ลิงก์ไปที่ตัวอย่างนั้น) จึงเน้นขั้นอินทิเกรตและการรวม ln

ตัวอย่าง L1 · ข้อพื้นฐานที่สุด

### หา $\displaystyle\int \frac{dx}{x^2 - 1}$

- แยก $\tfrac{1}{(x-1)(x+1)} = \tfrac{1/2}{x-1} - \tfrac{1/2}{x+1}$ (ปิดตัวประกอบ: $\tfrac{1}{1+1}$ และ $\tfrac{1}{-1-1}$)

- อินทิเกรตทีละพจน์ N2 แล้วรวม ln ด้วย $\ln a - \ln b = \ln\tfrac ab$

$$\frac12\ln|x-1| - \frac12\ln|x+1| = \frac12\ln\left|\frac{x-1}{x+1}\right|$$

$\displaystyle\int \frac{dx}{x^2-1} = \frac12\ln\left|\frac{x-1}{x+1}\right| + C$ · ทั่วไป $\int\tfrac{dx}{x^2-a^2} = \tfrac{1}{2a}\ln\left|\tfrac{x-a}{x+a}\right| + C$ คือสูตร S2

ตัวอย่าง L2 · เชิงเส้นไม่ซ้ำสองตัว

### หา $\displaystyle\int \frac{x + 7}{x^2 - x - 6}\,dx$

- แยกได้ $\tfrac{2}{x-3} - \tfrac{1}{x+2}$ (หัวข้อหลักการ) แล้วใช้ N2

$$\int\left(\frac{2}{x-3} - \frac{1}{x+2}\right)dx = 2\ln|x-3| - \ln|x+2|$$

$\displaystyle\int \frac{x+7}{x^2-x-6}\,dx = 2\ln|x-3| - \ln|x+2| + C = \ln\frac{(x-3)^2}{|x+2|} + C$

ตัวอย่าง L3 · ระวังตัวประกอบ 2x − 1

### หา $\displaystyle\int \frac{x^2 + 2x - 1}{2x^3 + 3x^2 - 2x}\,dx$

- ใช้ผลจากตัวอย่าง E2

$$\frac{x^2+2x-1}{x(2x-1)(x+2)} = \frac{1/2}{x} + \frac{1/5}{2x-1} - \frac{1/10}{x+2}$$

- พจน์กลางมี $a = 2$ ต้องหารด้วย 2 ตาม N2: $\tfrac15\cdot\tfrac12 = \tfrac{1}{10}$

$$\frac12\ln|x| + \frac{1}{5}\cdot{\frac12\ln|2x-1|} - \frac{1}{10}\ln|x+2|$$

$\displaystyle\int \frac{x^2+2x-1}{2x^3+3x^2-2x}\,dx = \frac12\ln|x| + \frac{1}{10}\ln|2x-1| - \frac{1}{10}\ln|x+2| + C$

ตัวอย่าง L4 · รวม ln หลายตัวเป็นก้อนเดียว

### หา $\displaystyle\int \frac{x + 3}{x^3 - x}\,dx$

- จากตัวอย่าง E9: $-\tfrac3x + \tfrac{2}{x-1} + \tfrac{1}{x+1}$

$$-3\ln|x| + 2\ln|x-1| + \ln|x+1|$$

- ใช้ $c\ln a = \ln a^c$ แล้วรวม: บวกไปอยู่ตัวเศษ ลบไปอยู่ตัวส่วน

$$= \ln\left|\frac{(x-1)^2(x+1)}{x^3}\right|$$

$\displaystyle\int \frac{x+3}{x^3-x}\,dx = \ln\left|\frac{(x-1)^2(x+1)}{x^3}\right| + C$

ตัวอย่าง L5 · ตัวประกอบซ้ำ: ln + เศษส่วน

### หา $\displaystyle\int \frac{4x}{(x-1)^2(x+1)}\,dx$

- จากตัวอย่าง E3: $\tfrac{1}{x-1} + \tfrac{2}{(x-1)^2} - \tfrac{1}{x+1}$

- พจน์ที่ 2 ใช้ N3 ที่ $n = 2$: $\int 2(x-1)^{-2}dx = 2\cdot\tfrac{(x-1)^{-1}}{-1}$

$$\ln|x-1| - {\frac{2}{x-1}} - \ln|x+1|$$

$\displaystyle\int \frac{4x}{(x-1)^2(x+1)}\,dx = \ln\left|\frac{x-1}{x+1}\right| - \frac{2}{x-1} + C$

ตัวอย่าง L6 · ตัวซ้ำสามชั้น

### หา $\displaystyle\int \frac{x^2 + 3x + 5}{(x+1)^3}\,dx$

- จากตัวอย่าง E5 (เลื่อนตัวแปร): $\tfrac{1}{x+1} + \tfrac{1}{(x+1)^2} + \tfrac{3}{(x+1)^3}$

- N2 กับพจน์แรก และ N3 ที่ $n = 2, 3$

$$\ln|x+1| - \frac{1}{x+1} - \frac{3}{2(x+1)^2}$$

$\displaystyle\int \frac{x^2+3x+5}{(x+1)^3}\,dx = \ln|x+1| - \frac{1}{x+1} - \frac{3}{2(x+1)^2} + C$

ตัวอย่าง L9 · เชิงเส้น + กำลังสอง

### หา $\displaystyle\int \frac{2x^2 - x + 4}{x^3 + 4x}\,dx$

- จากตัวอย่าง E6: $\tfrac1x + \tfrac{x - 1}{x^2+4}$ แยกพจน์ที่สองเป็นสองก้อน

$$\int \frac{dx}{x} + \int \frac{x}{x^2+4}\,dx - \int \frac{dx}{x^2+4}$$

- ก้อน x: ให้ ${u = x^2 + 4},\ du = 2x\,dx$ จึง $x\,dx = \tfrac12du$ · ก้อนค่าคงที่ใช้ N5 ที่ $k = 2$

$$\ln|x| + \frac12\ln(x^2+4) - \frac12\arctan\frac x2$$

$\displaystyle\int \frac{2x^2-x+4}{x^3+4x}\,dx = \ln|x| + \frac12\ln(x^2+4) - \frac12\arctan\frac{x}{2} + C$

ตัวอย่าง L10 · กำลังสองที่ตัวเศษเป็นลบ

### หา $\displaystyle\int \frac{10}{(x-1)(x^2+9)}\,dx$

- จากตัวอย่าง E7: $\tfrac{1}{x-1} - \tfrac{x + 1}{x^2+9}$ ระวังเครื่องหมายลบคลุมทั้งสองก้อน

$$\int\frac{dx}{x-1} - \int\frac{x\,dx}{x^2+9} - \int\frac{dx}{x^2+9}$$

- $\int\tfrac{x\,dx}{x^2+9} = \tfrac12\ln(x^2+9)$ และ $\int\tfrac{dx}{x^2+3^2} = \tfrac13\arctan\tfrac x3$

$\displaystyle\int \frac{10}{(x-1)(x^2+9)}\,dx = \ln|x-1| - \frac12\ln(x^2+9) - \frac13\arctan\frac x3 + C$

ตัวอย่าง L11 · เศษส่วนไม่แท้: หารยาวก่อน

### หา $\displaystyle\int \frac{2x^3 - 4x^2 - x - 3}{x^2 - 2x - 3}\,dx$

- จากตัวอย่าง E10: $2x + \tfrac{3}{x-3} + \tfrac{2}{x+1}$

$$\int\left(2x + \frac{3}{x-3} + \frac{2}{x+1}\right)dx = x^2 + 3\ln|x-3| + 2\ln|x+1|$$

$\displaystyle\int \frac{2x^3-4x^2-x-3}{x^2-2x-3}\,dx = x^2 + 3\ln|x-3| + 2\ln|x+1| + C$

ตัวอย่าง L12 · กำลังสองซ้ำ

### หา $\displaystyle\int \frac{1 - x + 2x^2 - x^3}{x(x^2+1)^2}\,dx$

- จากตัวอย่าง E8: $\tfrac1x - \tfrac{x+1}{x^2+1} + \tfrac{x}{(x^2+1)^2}$ แยกเป็นสี่ก้อน

$$\int\frac{dx}{x} - \int\frac{x\,dx}{x^2+1} - \int\frac{dx}{x^2+1} + \int\frac{x\,dx}{(x^2+1)^2}$$

- ก้อนสุดท้ายให้ ${u = x^2+1},\ x\,dx = \tfrac12du$: $\tfrac12\int u^{-2}du = -\tfrac{1}{2u}$

$$\ln|x| - \frac12\ln(x^2+1) - \arctan x - \frac{1}{2(x^2+1)}$$

$\displaystyle\int \frac{1-x+2x^2-x^3}{x(x^2+1)^2}\,dx = \ln|x| - \frac12\ln(x^2+1) - \arctan x - \frac{1}{2(x^2+1)} + C$ · ถ้าตัวเศษของก้อนซ้ำเป็นค่าคงที่ ใช้ N6

ตัวอย่าง L13 · ผลบวกกำลังสาม: ทุกเทคนิคในข้อเดียว

### หา $\displaystyle\int \frac{dx}{x^3 + 1}$

- แยก $x^3 + 1 = (x+1)(x^2 - x + 1)$ (K-5) และแยกเศษส่วนย่อย (P8)

$$\frac{1}{x^3+1} = \frac{1}{3}\cdot\frac{1}{x+1} + \frac13\cdot\frac{-x + 2}{x^2 - x + 1}$$

- อนุพันธ์ของ $x^2 - x + 1$ คือ $2x - 1$ แยกตัวเศษ $-x + 2$

$$-x + 2 = -\tfrac12(2x - 1) - \tfrac12 + 2 = -\tfrac12(2x-1) + \tfrac32$$

- ทำกำลังสองสมบูรณ์: $x^2 - x + 1 = \left(x - \tfrac12\right)^2 + \tfrac34 = \left(x - \tfrac12\right)^2 + \left(\tfrac{\sqrt3}{2}\right)^2$

- อินทิเกรตทั้งสามก้อน (N2, ln, N5 ที่ $k = \tfrac{\sqrt3}{2}$)

$$\frac13\ln|x+1| + \frac13\left[-\frac12\ln(x^2-x+1) + \frac32\cdot\frac{2}{\sqrt3}\arctan\frac{x - \frac12}{\frac{\sqrt3}{2}}\right]$$

- จัดรูป: $\tfrac13\cdot\tfrac32\cdot\tfrac{2}{\sqrt3} = \tfrac{1}{\sqrt3}$ และ $\tfrac{x - 1/2}{\sqrt3/2} = \tfrac{2x - 1}{\sqrt3}$

$\displaystyle\int \frac{dx}{x^3+1} = \frac13\ln|x+1| - \frac16\ln(x^2 - x + 1) + \frac{1}{\sqrt3}\arctan\frac{2x-1}{\sqrt3} + C$

ตัวอย่าง L14 · อินทิกรัลจำกัดเขต

### หา $\displaystyle\int_2^3 \frac{dx}{x^2 - 1}$

- ตรวจก่อนว่าช่วง [2, 3] ไม่ผ่านราก ±1 ของตัวส่วน (ผ่านไม่ได้ ดูY6) แล้วใช้ผลจาก L1

$$\frac12\Big[\ln\left|\frac{x-1}{x+1}\right|\Big]_2^3 = \frac12\left(\ln\frac24 - \ln\frac13\right)$$

- $\ln\tfrac12 - \ln\tfrac13 = \ln\left(\tfrac12\cdot 3\right) = \ln\tfrac32$

$\displaystyle\int_2^3 \frac{dx}{x^2-1} = \frac12\ln\frac32 \approx 0.2027$

ตัวอย่าง L15 · ข้อท้าทาย: x⁴ + 4

### หา $\displaystyle\int \frac{dx}{x^4 + 4}$

- แยกตัวส่วนด้วยเอกลักษณ์ของโซฟี แฌร์แม็ง (K-7) แล้วตั้งรูปสองก้อน

$$\frac{1}{(x^2+2x+2)(x^2-2x+2)} = \frac{Ax + B}{x^2+2x+2} + \frac{Cx + D}{x^2-2x+2}$$

- ล้างตัวส่วน กระจายแล้วเทียบสัมประสิทธิ์

$$1 = (Ax+B)(x^2-2x+2) + (Cx+D)(x^2+2x+2)$$

$$\begin{aligned} x^3 &: A + C = 0 \\ x^2 &: -2A + B + 2C + D = 0 \\ x &: 2A - 2B + 2C + 2D = 0 \\ \text{ค่าคงที่} &: 2B + 2D = 1 \end{aligned}$$

- แก้ทีละขั้น: $C = -A$ แทนในสมการ $x^2$: $-4A + B + D = 0$ · สมการค่าคงที่: $B + D = \tfrac12$ จึง $4A = \tfrac12 \Rightarrow A = \tfrac18,\ C = -\tfrac18$ · สมการ x: $2A - 2B - 2A + 2D = 0 \Rightarrow D = B = \tfrac14$

$$\frac{1}{x^4+4} = \frac18\cdot\frac{x + 2}{x^2+2x+2} + \frac18\cdot\frac{-x + 2}{x^2-2x+2}$$

- แยกตัวเศษแต่ละก้อน: $x + 2 = \tfrac12(2x+2) + 1$ และ $-x + 2 = -\tfrac12(2x - 2) + 1$ · กำลังสองสมบูรณ์ $(x+1)^2 + 1$ และ $(x-1)^2 + 1$

$$\begin{aligned} &\frac18\left[\frac12\ln(x^2+2x+2) + \arctan(x+1)\right] \\ &+ \frac18\left[-\frac12\ln(x^2-2x+2) + \arctan(x-1)\right] \end{aligned}$$

$\displaystyle\int \frac{dx}{x^4+4} = \frac{1}{16}\ln\frac{x^2+2x+2}{x^2-2x+2} + \frac18\Big(\arctan(x+1) + \arctan(x-1)\Big) + C$

## เปลี่ยนตัวแปรก่อน แล้วกลายเป็นเศษส่วนพหุนาม กลาง

โจทย์หลายข้อไม่ใช่เศษส่วนพหุนามตั้งแต่แรก แต่เปลี่ยนตัวแปรแล้วกลายเป็น เทคนิคนี้ทำให้เศษส่วนย่อยใช้ได้กว้างกว่าที่เห็น

ตัวอย่าง S1 · เลขชี้กำลัง

### หา $\displaystyle\int \frac{dx}{e^x + 1}$

- ให้ ${u = e^x}$ จึง $du = e^x\,dx = u\,dx$ หรือ $dx = \tfrac{du}{u}$

$$\int \frac{dx}{e^x+1} = \int \frac{du}{u(u+1)}$$

- แยก $\tfrac{1}{u(u+1)} = \tfrac1u - \tfrac{1}{u+1}$ (ปิดตัวประกอบ: $\tfrac{1}{0+1}$ และ $\tfrac{1}{-1}$)

$$\ln|u| - \ln|u+1| = \ln e^x - \ln(e^x + 1) = x - \ln(e^x+1)$$

$\displaystyle\int \frac{dx}{e^x+1} = x - \ln(e^x + 1) + C$

ตัวอย่าง S2 · ตรีโกณ: ที่มาของ ∫sec x dx

### หา $\displaystyle\int \sec x\,dx$ ด้วยเศษส่วนย่อย

- คูณบนล่างด้วย $\cos x$ แล้วใช้ $\cos^2 x = 1 - \sin^2 x$

$$\int \frac{dx}{\cos x} = \int \frac{\cos x}{\cos^2 x}\,dx = \int \frac{\cos x}{1 - \sin^2 x}\,dx$$

- ให้ ${u = \sin x},\ du = \cos x\,dx$ แล้วแยก $\tfrac{1}{(1-u)(1+u)} = \tfrac{1/2}{1-u} + \tfrac{1/2}{1+u}$

$$\int\frac{du}{1-u^2} = -\frac12\ln|1-u| + \frac12\ln|1+u| = \frac12\ln\left|\frac{1+u}{1-u}\right|$$

(พจน์แรกมี $a = -1$ ตาม N2 จึงได้เครื่องหมายลบ)

- คูณในวงเล็บด้วย $\tfrac{1 + \sin x}{1 + \sin x}$: $\tfrac{(1+\sin x)^2}{1 - \sin^2 x} = \tfrac{(1 + \sin x)^2}{\cos^2 x}$ แล้วรากที่สองหักล้างกับ $\tfrac12$

$$\frac12\ln\frac{(1+\sin x)^2}{\cos^2 x} = \ln\left|\frac{1 + \sin x}{\cos x}\right| = \ln|\sec x + \tan x|$$

$\displaystyle\int \sec x\,dx = \ln|\sec x + \tan x| + C$ · อีกวิธีอยู่ที่เฉลย ∫sec x dx

ตัวอย่าง S3 · รากที่สอง: ได้เศษส่วนไม่แท้

### หา $\displaystyle\int \frac{dx}{1 + \sqrt{x}}$

- ให้ ${t = \sqrt x}$ จึง $x = t^2,\ dx = 2t\,dt$

$$\int \frac{2t\,dt}{1 + t}$$

- ดีกรีบนเท่ากับล่าง หารก่อน: $\tfrac{2t}{1+t} = \tfrac{2(1 + t) - 2}{1 + t} = 2 - \tfrac{2}{1+t}$

$$\int\left(2 - \frac{2}{1+t}\right)dt = 2t - 2\ln|1+t|$$

$\displaystyle\int \frac{dx}{1+\sqrt x} = 2\sqrt x - 2\ln\left(1 + \sqrt x\right) + C$

## โจทย์ประยุกต์ กลาง

ตัวอย่าง A1 · การเติบโตแบบลอจิสติก

### ประชากรโตตาม $\dfrac{dP}{dt} = kP\left(1 - \dfrac{P}{M}\right)$ ให้ $M = 1000,\ k = 0.5$ ต่อปี และ $P(0) = 100$ หา $P(t)$ และเวลาที่ถึง 500

- แยกตัวแปร: $\tfrac{dP}{P(1 - P/M)} = k\,dt$ คูณบนล่างด้วย M ได้ $\tfrac{M}{P(M - P)}$

- แยกเศษส่วนย่อย ปิด P ได้ $\tfrac{M}{M} = 1$ ปิด $(M - P)$ ได้ $\tfrac{M}{M} = 1$

$$\frac{M}{P(M-P)} = \frac1P + \frac{1}{M - P}$$

- อินทิเกรตทั้งสองข้าง (พจน์ $\tfrac{1}{M-P}$ มี $a = -1$ จึงได้ลบ)

$$\ln|P| - \ln|M - P| = kt + c \;\Rightarrow\; \frac{P}{M - P} = Ae^{kt}$$

- จาก $P(0) = 100$: $A = \tfrac{100}{900} = \tfrac19$ แก้หา P: $P = (M - P)\tfrac{e^{kt}}{9} \Rightarrow P\left(1 + \tfrac{e^{kt}}{9}\right) = \tfrac{M e^{kt}}{9}$

$$P(t) = \frac{1000}{1 + 9e^{-0.5t}}$$

- ถึง 500 เมื่อ $1 + 9e^{-0.5t} = 2$ ได้ $e^{-0.5t} = \tfrac19$

$$t = 2\ln 9 \approx 4.39\ \text{ปี}$$

$P(t) = \dfrac{1000}{1 + 9e^{-0.5t}}$ ถึงครึ่งหนึ่งของขีดจำกัดเมื่อ $t \approx 4.39$ ปี · สมการเชิงอนุพันธ์แบบนี้อยู่ในบทสมการเชิงอนุพันธ์

ตัวอย่าง A2 · เครื่องกล: วัตถุตกที่มีแรงต้านอากาศ

### $\dfrac{dv}{dt} = g - cv^2$ ที่ $g = 9.81$ m/s², ความเร็วปลาย $a = \sqrt{g/c} = 10$ m/s หาเวลาที่ความเร็วถึง 5 m/s จากหยุดนิ่ง

- $c = g/a^2 = 0.0981$ ต่อเมตร แยกตัวแปร

$$t = \int_0^5 \frac{dv}{g - cv^2} = \frac1c\int_0^5 \frac{dv}{a^2 - v^2}$$

- แยก $\tfrac{1}{(a - v)(a + v)} = \tfrac{1}{2a}\left(\tfrac{1}{a-v} + \tfrac{1}{a+v}\right)$ แล้วอินทิเกรต

$$\frac{1}{c}\cdot\frac{1}{2a}\Big[-\ln(a - v) + \ln(a + v)\Big]_0^5 = \frac{1}{2ac}\ln\frac{a + 5}{a - 5}$$

- แทนค่า: $2ac = 2(10)(0.0981) = 1.962$ และ $\ln\tfrac{15}{5} = \ln 3$

$$t = \frac{\ln 3}{1.962} \approx 0.560\ \text{s}$$

ใช้เวลาราว 0.56 วินาที (ถ้าไม่มีแรงต้านจะใช้ $5/9.81 \approx 0.51$ วินาที)

ตัวอย่าง A3 · ไฟฟ้า: วงจร RL เมื่อจ่ายแรงดันขั้นบันได

### วงจร RL อนุกรม $L = 1$ H, $R = 5\ \Omega$, จ่าย 10 V ที่ $t = 0$ ได้ $I(s) = \dfrac{10}{s(s+5)}$ หา $i(t)$

- แยกเศษส่วนย่อยในตัวแปร s ด้วยการปิดตัวประกอบเหมือนเดิมทุกอย่าง

$$\frac{10}{s(s+5)} = \frac{10/5}{s} + \frac{10/(-5)}{s+5} = \frac{2}{s} - \frac{2}{s+5}$$

- แปลงกลับทีละพจน์: $\mathcal L^{-1}\{\tfrac1s\} = 1$ และ $\mathcal L^{-1}\{\tfrac{1}{s+5}\} = e^{-5t}$

$i(t) = 2\left(1 - e^{-5t}\right)$ A กระแสสุดท้าย $V/R = 2$ A · ดูทุกกรณีของโพลที่การแปลงลาปลาซผกผัน

## โจทย์ถามย้อนกลับ กลาง

V1ถ้า $\int \dfrac{ax+b}{(x-1)(x+2)}\,dx = 2\ln|x-1| + 3\ln|x+2| + C$ จงหา a, b
ดิฟคำตอบได้ $\tfrac{2}{x-1} + \tfrac{3}{x+2}$ รวมกลับ: $2(x+2) + 3(x-1) = 5x + 1$
$a = 5,\ b = 1$

V2ถ้า $\int \dfrac{dx}{x^2 + kx} = \dfrac14\ln\left|\dfrac{x}{x+4}\right| + C$ จงหา k
$\tfrac{1}{x(x+k)} = \tfrac1k\left(\tfrac1x - \tfrac{1}{x+k}\right)$ อินทิเกรตได้ $\tfrac1k\ln\left|\tfrac{x}{x+k}\right|$
$k = 4$

V3$\int_0^1 \dfrac{dx}{(x+1)(x+2)} = \ln\dfrac{m}{n}$ จงหา $\dfrac mn$
$\tfrac{1}{x+1} - \tfrac{1}{x+2}$ อินทิเกรตได้ $\ln\tfrac{x+1}{x+2}$ แทนขอบเขต: $\ln\tfrac23 - \ln\tfrac12 = \ln\tfrac43$
$\tfrac mn = \tfrac43$

V4หาค่า A ที่ทำให้ $\int \dfrac{x + A}{x^2 + 2x + 5}\,dx$ ไม่มีพจน์ arctan
แยกตัวเศษ: $x + A = \tfrac12(2x + 2) + (A - 1)$ พจน์ arctan มาจากค่าคงที่ที่เหลือ $A - 1$
$A = 1$ คำตอบเหลือ $\tfrac12\ln(x^2 + 2x + 5) + C$

V5$F(x) = \ln\left|\dfrac{x-1}{x+1}\right| - \dfrac{2}{x-1}$ เป็นปฏิยานุพันธ์ของฟังก์ชันใด เขียนเป็นเศษส่วนเดียว
ดิฟ: $\tfrac{1}{x-1} - \tfrac{1}{x+1} + \tfrac{2}{(x-1)^2}$ ตัวส่วนร่วม $(x-1)^2(x+1)$
ตัวเศษ: $(x-1)(x+1) - (x-1)^2 + 2(x+1) = x^2 - 1 - x^2 + 2x - 1 + 2x + 2 = 4x$
$\tfrac{4x}{(x-1)^2(x+1)}$ (ตัวอย่าง L5)

## โจทย์ขาด ๆ เกิน ๆ: หาจุดผิดตอนอินทิเกรต กลาง

Y1 · ขาด$\int \dfrac{dx}{5(2x-1)} = \dfrac15\ln|2x-1| + C$ ผิดตรงไหน
ดิฟคำตอบได้ $\tfrac15\cdot\tfrac{2}{2x-1}$ เกิน 2 เท่า ต้องหารด้วยสัมประสิทธิ์ของ x (N2)
$\tfrac{1}{10}\ln|2x-1| + C$

Y2 · ผิดสูตร$\int \dfrac{2}{(x-1)^2}\,dx = 2\ln(x-1)^2 + C$ ผิดตรงไหน
ln ใช้ได้เฉพาะกำลังหนึ่ง กำลัง 2 ขึ้นไปใช้กฎยกกำลัง (N3): $2\cdot\tfrac{(x-1)^{-1}}{-1}$
$-\tfrac{2}{x-1} + C$

Y3 · ขาด$\int \dfrac{x - 1}{x^2+4}\,dx = \ln(x^2+4) - \arctan\dfrac x2 + C$ ขาดอะไร
ก้อน x: $u = x^2 + 4$ ได้ $du = 2x\,dx$ จึงต้องมี $\tfrac12$ · ก้อนค่าคงที่: $\int\tfrac{dx}{x^2+2^2} = \tfrac12\arctan\tfrac x2$ ต้องมี $\tfrac1k = \tfrac12$
$\tfrac12\ln(x^2+4) - \tfrac12\arctan\tfrac x2 + C$

Y4 · ผิดรูป$\int \dfrac{dx}{x^2 + 2x + 5} = \ln(x^2 + 2x + 5) + C$ ผิดตรงไหน
รูป ln ต้องมีอนุพันธ์ของตัวส่วน $(2x + 2)$ อยู่ข้างบน แต่ข้างบนเป็นแค่ 1 ต้องทำกำลังสองสมบูรณ์ $(x+1)^2 + 2^2$
$\tfrac12\arctan\tfrac{x+1}{2} + C$

Y5 · สลับรูป$\int \dfrac{x}{x^2+4}\,dx = \dfrac12\arctan\dfrac x2 + C$ ผิดตรงไหน
มี x ข้างบนซึ่งเป็นอนุพันธ์ของตัวส่วน (ครึ่งหนึ่ง) จึงเป็นรูป ln ไม่ใช่ arctan
$\tfrac12\ln(x^2+4) + C$ · จำ: ตัวเศษมี x → ln, ตัวเศษเป็นค่าคงที่ → arctan

Y6 · ข้ามโพล$\int_0^2 \dfrac{dx}{x-1} = \Big[\ln|x-1|\Big]_0^2 = \ln 1 - \ln 1 = 0$ ถูกไหม
ช่วง [0, 2] ผ่าน $x = 1$ ซึ่งตัวส่วนเป็นศูนย์ ฟังก์ชันมีเส้นกำกับแนวตั้งในช่วง ทฤษฎีบทหลักมูลใช้ไม่ได้
ต้องแยกเป็นอินทิกรัลไม่ตรงแบบสองก้อน $\int_0^1 + \int_1^2$ และ $\int_1^2\tfrac{dx}{x-1} = \lim_{\varepsilon\to0^+}\big[\ln|x-1|\big]_{1+\varepsilon}^2 = +\infty$
ไม่ถูก อินทิกรัลนี้ลู่ออก · ตรวจรากของตัวส่วนเทียบกับช่วงทุกครั้งก่อนแทนขอบเขต

## แบบฝึก 10 ข้อ พื้นฐาน → กลาง

Q1$\displaystyle\int\frac{dx}{x^2-4}$
$\tfrac14\left(\tfrac{1}{x-2} - \tfrac{1}{x+2}\right)$
$\tfrac14\ln\left|\tfrac{x-2}{x+2}\right| + C$

Q2$\displaystyle\int\frac{5x^2+3x-2}{x^3+2x^2}\,dx$
จาก 5.7 ข้อ P3: $\tfrac2x - \tfrac{1}{x^2} + \tfrac{3}{x+2}$
$2\ln|x| + \tfrac1x + 3\ln|x+2| + C$

Q3$\displaystyle\int\frac{3x+2}{x(x+1)^2}\,dx$
จาก 5.7 ข้อ P4: $\tfrac2x - \tfrac{2}{x+1} + \tfrac{1}{(x+1)^2}$
$2\ln|x| - 2\ln|x+1| - \tfrac{1}{x+1} + C$

Q4$\displaystyle\int\frac{9}{(x-1)^2(x+2)}\,dx$
จาก 5.7 ข้อ P5: $-\tfrac{1}{x-1} + \tfrac{3}{(x-1)^2} + \tfrac{1}{x+2}$
$-\ln|x-1| - \tfrac{3}{x-1} + \ln|x+2| + C$

Q5$\displaystyle\int\frac{dx}{x^2+4x+13}$
$(x+2)^2 + 3^2$ แล้วใช้ N5
$\tfrac13\arctan\tfrac{x+2}{3} + C$

Q6$\displaystyle\int\frac{x^2}{x^4-1}\,dx$
จาก 5.7 ข้อ P7: $\tfrac{1}{4(x-1)} - \tfrac{1}{4(x+1)} + \tfrac{1}{2(x^2+1)}$
$\tfrac14\ln\left|\tfrac{x-1}{x+1}\right| + \tfrac12\arctan x + C$

Q7$\displaystyle\int\frac{x^3+x}{x-1}\,dx$
ไม่แท้ หารสังเคราะห์ (1, 0, 1, 0) ด้วย c = 1 ได้ 1, 1, 2 เศษ 2: $x^2 + x + 2 + \tfrac{2}{x-1}$
$\tfrac{x^3}{3} + \tfrac{x^2}{2} + 2x + 2\ln|x-1| + C$

Q8$\displaystyle\int\frac{x^2+2}{x^2(x-1)}\,dx$
จาก 5.7 ตัวอย่าง E4: $-\tfrac2x - \tfrac{2}{x^2} + \tfrac{3}{x-1}$
$-2\ln|x| + \tfrac2x + 3\ln|x-1| + C$

Q9$\displaystyle\int\frac{x^3}{x^2+1}\,dx$
ไม่แท้: $x^3 = x(x^2 + 1) - x$ จึงได้ $x - \tfrac{x}{x^2+1}$
$\tfrac{x^2}{2} - \tfrac12\ln(x^2+1) + C$

Q10$\displaystyle\int_0^1\frac{x+5}{x^2+2x+5}\,dx$
ใช้ L7: $\Big[\tfrac12\ln(x^2+2x+5) + 2\arctan\tfrac{x+1}{2}\Big]_0^1$
$= \tfrac12\ln\tfrac85 + 2\left(\arctan 1 - \arctan\tfrac12\right)$
$\approx 0.8785$

## ข้อผิดพลาดที่พบบ่อย (Common Mistakes)

| เขียนผิด | ที่ถูก | เหตุผล |

| $\int\tfrac{dx}{2x-1} = \ln|2x-1|$ | $\tfrac12\ln|2x-1|$ | หารด้วยสัมประสิทธิ์ของ x (N2) |

| $\int\tfrac{dx}{(x-1)^2} = \ln(x-1)^2$ | $-\tfrac{1}{x-1}$ | กำลัง ≥ 2 ใช้กฎยกกำลัง (N3) |

| $\int\tfrac{dx}{x^2+4} = \ln(x^2+4)$ | $\tfrac12\arctan\tfrac x2$ | ตัวเศษไม่ใช่อนุพันธ์ของตัวส่วน (N5) |

| $\int\tfrac{x\,dx}{x^2+4} = \tfrac12\arctan\tfrac x2$ | $\tfrac12\ln(x^2+4)$ | มี x ข้างบน เป็นรูป ln |

| $\int\tfrac{dx}{1-u} = \ln|1-u|$ | $-\ln|1-u|$ | สัมประสิทธิ์ของ u เป็น −1 |

| แทนขอบเขตข้ามรากของตัวส่วน | ตรวจโพลในช่วงก่อน | อินทิกรัลไม่ตรงแบบ (Y6) |

| ลืมหารยาวก่อนแยก | แยกส่วนพหุนามออกก่อน | L11, Q7, Q9 |

ทวนทั้งเส้นทาง: แยกตัวส่วน (5.6) → แยกเศษส่วนย่อย (5.7) → อินทิเกรต (หน้านี้) · ฝึกเพิ่มที่โจทย์อินทิเกรตพร้อมเฉลย ชุด B และเฉลย ∫(5x−1)/(x²−x−2) dx · ตรวจคำตอบด้วยเครื่องคิดอินทิกรัล

## คำถามที่พบบ่อย

อินทิเกรตเศษส่วนพหุนามได้ทุกข้อไหม?
ได้ทุกข้อในทางทฤษฎี หลังแยกเศษส่วนย่อยแล้ว ทุกพจน์อินทิเกรตได้เป็นพหุนาม เศษส่วนพหุนาม ln และ arctan เท่านั้น ข้อจำกัดในทางปฏิบัติคือต้องแยกตัวประกอบตัวส่วนให้ได้ก่อน

∫(Bx + C)/(x² + px + q) dx ทำอย่างไร?
แยกตัวเศษเป็นอนุพันธ์ของตัวส่วนคูณค่าคงที่ บวกค่าคงที่ที่เหลือ: $Bx + C = \tfrac{B}{2}(2x + p) + (C - \tfrac{Bp}{2})$ ส่วนแรกได้ $\tfrac{B}{2}\ln(x^2+px+q)$ ส่วนที่สองทำกำลังสองสมบูรณ์ $(x + \tfrac p2)^2 + k^2$ แล้วได้ arctan

ทำไม ∫1/(2x−1) dx ได้ ½ ln|2x−1| ไม่ใช่ ln|2x−1|?
เพราะอนุพันธ์ของ $\ln|2x-1|$ คือ $\tfrac{2}{2x-1}$ มี 2 เกินมา ต้องหารด้วยสัมประสิทธิ์ของ x ทุกครั้ง: $\int \tfrac{dx}{ax+b} = \tfrac1a\ln|ax+b| + C$

อินทิกรัลจำกัดเขตของเศษส่วนพหุนามต้องระวังอะไร?
ต้องตรวจว่าช่วงอินทิเกรตไม่ผ่านรากของตัวส่วน ถ้าผ่าน ฟังก์ชันมีเส้นกำกับแนวตั้งในช่วงนั้น อินทิกรัลเป็นอินทิกรัลไม่ตรงแบบและมักลู่ออก แทนขอบเขตเข้าไปใน ln ตรง ๆ จะได้คำตอบผิด

## คำถามที่พบบ่อย (FAQ)

**อินทิเกรตเศษส่วนพหุนามได้ทุกข้อไหม?**
ได้ทุกข้อในทางทฤษฎี หลังแยกเศษส่วนย่อยแล้ว ทุกพจน์อินทิเกรตได้เป็นพหุนาม เศษส่วนพหุนาม ln และ arctan เท่านั้น ข้อจำกัดในทางปฏิบัติคือต้องแยกตัวประกอบตัวส่วนให้ได้ก่อน

**∫(Bx + C)/(x² + px + q) dx ทำอย่างไร?**
แยกตัวเศษเป็นอนุพันธ์ของตัวส่วนคูณค่าคงที่ บวกค่าคงที่ที่เหลือ: $Bx + C = \tfrac{B}{2}(2x + p) + (C - \tfrac{Bp}{2})$ ส่วนแรกได้ $\tfrac{B}{2}\ln(x^2+px+q)$ ส่วนที่สองทำกำลังสองสมบูรณ์ $(x + \tfrac p2)^2 + k^2$ แล้วได้ arctan

**ทำไม ∫1/(2x−1) dx ได้ ½ ln|2x−1| ไม่ใช่ ln|2x−1|?**
เพราะอนุพันธ์ของ $\ln|2x-1|$ คือ $\tfrac{2}{2x-1}$ มี 2 เกินมา ต้องหารด้วยสัมประสิทธิ์ของ x ทุกครั้ง: $\int \tfrac{dx}{ax+b} = \tfrac1a\ln|ax+b| + C$

**อินทิกรัลจำกัดเขตของเศษส่วนพหุนามต้องระวังอะไร?**
ต้องตรวจว่าช่วงอินทิเกรตไม่ผ่านรากของตัวส่วน ถ้าผ่าน ฟังก์ชันมีเส้นกำกับแนวตั้งในช่วงนั้น อินทิกรัลเป็นอินทิกรัลไม่ตรงแบบและมักลู่ออก แทนขอบเขตเข้าไปใน ln ตรง ๆ จะได้คำตอบผิด
