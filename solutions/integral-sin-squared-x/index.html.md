---
title: "เฉลยอินทิเกรต ∫sin²x dx ด้วยสูตรลดกำลัง (power-reduction)"
url: https://modsengineeringmath.com/solutions/integral-sin-squared-x/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: th
updated: 2026-12-01
---

> ∫sin²x dx = x/2 − sin 2x/4 + C เฉลยทีละขั้นด้วยสูตรลดกำลัง sin²x = (1 − cos 2x)/2 ตรวจคำตอบด้วยการดิฟ ∫sin²x จาก 0 ถึง π = π/2 ∫cos²x และที่มาของค่า RMS = A/√2 ของไฟ AC

ฉบับ Markdown ของ https://modsengineeringmath.com/solutions/integral-sin-squared-x/ สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ

# เฉลยอินทิเกรต ∫sin²x dx ด้วยสูตรลดกำลัง (power-reduction)

// เฉลยโจทย์อินทิเกรต #008 · Power-reduction identity


โจทย์ · อินทิเกรต #008
จงหาอินทิกรัลไม่จำกัดเขต $\int \sin^2 x\,dx$

$$\int \sin^2 x\,dx$$

แตะเพื่อดูคำตอบสุดท้าย (ลองคิดเองก่อนนะ)

$$\int \sin^2 x\,dx = \frac{x}{2} - \frac{\sin 2x}{4} + C$$

ระดับ ●○○ พื้นฐานเทคนิค: Power-reduction identityเฉลยโดย อาจารย์มดอัปเดต 1 ธ.ค. 2569

ไปที่วิธีทำ ↓

แชร์ให้เพื่อน
LINE
Facebook
X

## มองโจทย์ก่อน: กับดักของกำลังสอง

ข้อนี้ดูง่ายจนหลายคนตอบ $\tfrac{\sin^3 x}{3}$ หรือ $-\tfrac{\cos^3 x}{3}$ ทันที ทั้งสองผิด เพราะสูตรยกกำลัง $\int u^n du$ ต้องมี $du$ ครบ ถ้าให้ $u = \sin x$ ต้องมี $\cos x\,dx$ อยู่ในโจทย์ ซึ่งไม่มี

ทางที่ถูกคือลดกำลัง สูตรมุมสองเท่า $\cos 2x = 1 - 2\sin^2 x$ จัดใหม่ได้ $\sin^2 x = \tfrac{1 - \cos 2x}{2}$ เปลี่ยนกำลังสองเป็นค่าคงที่บวกโคไซน์กำลังหนึ่ง ซึ่งอินทิเกรตได้ตรง ๆ (ดูสูตรลดกำลังในหน้าตรีโกณมิติ)

## วิธีทำอย่างละเอียด

วิธีทำ · Power-reduction identity

### หา $\displaystyle \int \sin^2 x\,dx$

- ใช้สูตรลดกำลัง ${\sin^2 x = \dfrac{1 - \cos 2x}{2}}$

$$\int \sin^2 x\,dx = \int {\frac{1 - \cos 2x}{2}}\,dx = \frac12\int dx - \frac12\int\cos 2x\,dx$$

- แยกทีละพจน์ P2 พจน์แรกเป็นค่าคงที่ F1 พจน์ที่สองใช้ ${\int\cos ax\,dx = \tfrac{1}{a}\sin ax}$ F6

$$\frac12\int dx = \frac{x}{2}, \qquad \frac12\int\cos 2x\,dx = \frac12\cdot\frac{\sin 2x}{2} = \frac{\sin 2x}{4}$$

- รวมผล

$$\int \sin^2 x\,dx = \frac{x}{2} - \frac{\sin 2x}{4} + {C}$$

$\displaystyle \int \sin^2 x\,dx = \frac{x}{2} - \frac{\sin 2x}{4} + {C}$

ตรวจคำตอบ: $\dfrac{d}{dx}\left(\dfrac{x}{2} - \dfrac{\sin 2x}{4}\right) = \dfrac12 - \dfrac{2\cos 2x}{4} = \dfrac{1 - \cos 2x}{2} = \sin^2 x$ ✓

ถ้าใช้ $\sin 2x = 2\sin x\cos x$ จะได้อีกรูปที่เท่ากัน $\dfrac{x - \sin x\cos x}{2} + C$ ตำราบางเล่มตอบแบบนี้

## ตัวอย่างตัวเลข และ ∫cos²x

ตัวอย่าง

### หา $\displaystyle\int_0^{\pi}\sin^2 x\,dx$

- แทนขอบเขต ใช้ $\sin 2\pi = \sin 0 = 0$

$$\left[\frac{x}{2} - \frac{\sin 2x}{4}\right]_0^{\pi} = \frac{\pi}{2} - 0 = \frac{\pi}{2} \approx 1.5708$$

$\displaystyle\int_0^{\pi}\sin^2 x\,dx = \frac{\pi}{2}$

ตรวจขนาด: $\sin^2 x$ แกว่งระหว่าง 0 ถึง 1 ค่าเฉลี่ยครึ่งหนึ่ง บนช่วงยาว $\pi$ จึงได้ $\pi/2$ สมเหตุสมผล

คู่ของมันคือ $\cos^2 x = \tfrac{1 + \cos 2x}{2}$ จึงได้ $\displaystyle\int\cos^2 x\,dx = \frac{x}{2} + \frac{\sin 2x}{4} + C$ ต่างกันแค่เครื่องหมายพจน์ที่สอง

## ใช้จริง: ทำไมค่า RMS ของไฟ AC คือ A/√2

ค่า RMS ของแรงดัน $v = A\sin\omega t$ คือรากของค่าเฉลี่ยของ $v^2$ ตลอดหนึ่งคาบ เมื่อให้ $\theta = \omega t$ ค่าเฉลี่ยของ $\sin^2\theta$ บนช่วง $0$ ถึง $2\pi$ คือ

$$\frac{1}{2\pi}\int_0^{2\pi}\sin^2\theta\,d\theta = \frac{1}{2\pi}\cdot\pi = \frac12 \quad\Rightarrow\quad V_{rms} = \sqrt{A^2\cdot\tfrac12} = \frac{A}{\sqrt2}$$

ไฟบ้าน 230 V RMS จึงมียอด $230\sqrt2 \approx 325$ V อินทิกรัลเดียวกันนี้อยู่เบื้องหลังสูตรกำลังของฮาร์มอนิก $A_n^2/2$ ในอนุกรมฟูเรียร์ และค่า RMS ในเรื่องตัวประกอบกำลัง

## จุดที่มักพลาด

- ตอบ $\tfrac{\sin^3 x}{3}$ หรือ $-\tfrac{\cos^3 x}{3}$ ไม่มี $du$ ให้ใช้สูตรยกกำลัง

- ลืมหาร 2 จาก $\cos 2x$ ตอบ $\tfrac{x}{2} - \tfrac{\sin 2x}{2}$ ดิฟกลับแล้วจะไม่ได้ $\sin^2 x$

- จำสูตรลดกำลังสลับเครื่องหมาย sin² คู่กับ “1 ลบ” ส่วน cos² คู่กับ “1 บวก” ตรวจง่าย ๆ ที่ $x = 0$: $\sin^2 0 = 0 = \tfrac{1-1}{2}$

ทบทวนการอินทิเกรตตรีโกณ และตารางสูตรอินทิเกรต ข้อคล้ายกันคือ∫tan x dx

## คำถามที่พบบ่อย

อินทิเกรต sin²x ได้อะไร?
ได้ $\dfrac{x}{2} - \dfrac{\sin 2x}{4} + C$ หรือเขียนเป็น $\dfrac{x - \sin x\cos x}{2} + C$

อินทิเกรต cos²x ได้อะไร?
ได้ $\dfrac{x}{2} + \dfrac{\sin 2x}{4} + C$ จาก $\cos^2 x = \tfrac{1 + \cos 2x}{2}$

ทำไม ∫sin²x dx ไม่เท่ากับ sin³x/3?
สูตร $\int u^n\,du = \tfrac{u^{n+1}}{n+1}$ ต้องมี $du = \cos x\,dx$ อยู่ในโจทย์ด้วย แต่ $\int\sin^2 x\,dx$ ไม่มี $\cos x$ ถ้าดิฟ $\sin^3 x/3$ จะได้ $\sin^2 x\cos x$ ไม่ใช่ $\sin^2 x$

## ลองทำโจทย์ข้ออื่นต่อ

อินทิเกรต #009●○○ พื้นฐาน

$$\int \tan x\,dx$$

∫tan x dx ด้วย u = cos x
u-substitution
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

อินทิเกรต #007●●○ ปานกลาง

$$\int e^{x}\sin x\,dx$$

∫eˣ sin x dx ด้วยทีละส่วนแบบวนกลับ
Cyclic integration by parts
14 พ.ย. 2569ดูเฉลยทีละขั้น →

อินทิเกรต #006●●○ ปานกลาง

$$\int \sqrt{a^2-x^2}\,dx$$

∫√(a² − x²) dx ด้วยการแทนค่าตรีโกณ
Trigonometric substitution
14 พ.ย. 2569ดูเฉลยทีละขั้น →

## คำถามที่พบบ่อย (FAQ)

**อินทิเกรต sin²x ได้อะไร?**
ได้ $\dfrac{x}{2} - \dfrac{\sin 2x}{4} + C$ หรือเขียนเป็น $\dfrac{x - \sin x\cos x}{2} + C$

**อินทิเกรต cos²x ได้อะไร?**
ได้ $\dfrac{x}{2} + \dfrac{\sin 2x}{4} + C$ จาก $\cos^2 x = \tfrac{1 + \cos 2x}{2}$

**ทำไม ∫sin²x dx ไม่เท่ากับ sin³x/3?**
สูตร $\int u^n\,du = \tfrac{u^{n+1}}{n+1}$ ต้องมี $du = \cos x\,dx$ อยู่ในโจทย์ด้วย แต่ $\int\sin^2 x\,dx$ ไม่มี $\cos x$ ถ้าดิฟ $\sin^3 x/3$ จะได้ $\sin^2 x\cos x$ ไม่ใช่ $\sin^2 x$
