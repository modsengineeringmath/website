---
title: "เฉลยอินทิเกรต ∫tan x dx ด้วยการเปลี่ยนตัวแปร u = cos x"
url: https://modsengineeringmath.com/solutions/integral-tan-x/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: th
updated: 2026-12-01
---

> ∫tan x dx = −ln|cos x| + C = ln|sec x| + C เฉลยทีละขั้นด้วยการเขียน tan x = sin x / cos x แล้วให้ u = cos x ทำไมต้องมีค่าสัมบูรณ์ ตรวจคำตอบ ∫tan x จาก 0 ถึง π/4 = ½ ln 2 และ ∫tan 2x

ฉบับ Markdown ของ https://modsengineeringmath.com/solutions/integral-tan-x/ สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ

# เฉลยอินทิเกรต ∫tan x dx ด้วยการเปลี่ยนตัวแปร u = cos x

// เฉลยโจทย์อินทิเกรต #009 · u-substitution


โจทย์ · อินทิเกรต #009
จงหาอินทิกรัลไม่จำกัดเขต $\int \tan x\,dx$

$$\int \tan x\,dx$$

แตะเพื่อดูคำตอบสุดท้าย (ลองคิดเองก่อนนะ)

$$\int \tan x\,dx = -\ln|\cos x| + C = \ln|\sec x| + C$$

ระดับ ●○○ พื้นฐานเทคนิค: u-substitutionเฉลยโดย อาจารย์มดอัปเดต 1 ธ.ค. 2569

ไปที่วิธีทำ ↓

แชร์ให้เพื่อน
LINE
Facebook
X

## มองโจทย์ก่อน: tan ไม่มีสูตรตรง แต่ sin/cos มี

ในตารางพื้นฐานมี $\int\sec^2 x\,dx = \tan x$ แต่ $\int\tan x\,dx$ ไม่ได้อยู่ในกลุ่มที่ท่องจากการดิฟกลับ เพราะไม่มีฟังก์ชันตรีโกณตัวไหนดิฟแล้วได้ $\tan x$ พอดี

เมื่อเขียน $\tan x = \dfrac{\sin x}{\cos x}$ จะเห็นว่าตัวเศษ $\sin x$ คืออนุพันธ์ของตัวส่วน $\cos x$ (ติดเครื่องหมายลบ) โจทย์แบบ “ตัวเศษเป็นอนุพันธ์ของตัวส่วน” ได้ $\ln$ เสมอ (H2)

## วิธีทำอย่างละเอียด

วิธีทำ · u-substitution

### หา $\displaystyle \int \tan x\,dx$

- เขียน tan เป็นผลหาร

$$\int\tan x\,dx = \int\frac{\sin x}{\cos x}\,dx$$

- เปลี่ยนตัวแปร T1 ให้ ${u = \cos x}$ จะได้ ${du = -\sin x\,dx}$ หรือ $\sin x\,dx = -du$

$$\int\frac{\sin x\,dx}{\cos x} = \int\frac{-\,du}{{u}} = -\int\frac{du}{u}$$

- ใช้ ${\int\dfrac{du}{u} = \ln|u|}$ F3 แล้วแทน $u = \cos x$ กลับ

$$-\ln|u| + {C} = -\ln|\cos x| + {C}$$

- ใช้สมบัติ ${-\ln a = \ln\tfrac{1}{a}}$ เขียนอีกรูปได้

$$-\ln|\cos x| = \ln\left|\frac{1}{\cos x}\right| = \ln|\sec x|$$

$\displaystyle \int \tan x\,dx = -\ln|\cos x| + {C} = \ln|\sec x| + {C}$

ตรวจคำตอบ: $\dfrac{d}{dx}\big(-\ln|\cos x|\big) = -\dfrac{-\sin x}{\cos x} = \tan x$ ✓

## ตัวอย่างตัวเลข และ ∫tan 2x

ตัวอย่าง 1

### หา $\displaystyle\int_0^{\pi/4}\tan x\,dx$

- $\cos\tfrac{\pi}{4} = \tfrac{1}{\sqrt2}$ และ $\cos 0 = 1$

$$\Big[-\ln|\cos x|\Big]_0^{\pi/4} = -\ln\frac{1}{\sqrt2} + \ln 1 = \ln\sqrt2 = \tfrac12\ln 2 \approx 0.3466$$

$\displaystyle\int_0^{\pi/4}\tan x\,dx = \tfrac12\ln 2 \approx 0.3466$

ตรวจขนาด: $\tan x$ ขึ้นจาก 0 ถึง 1 บนช่วงยาว $\pi/4 \approx 0.785$ ถ้าเป็นเส้นตรงพื้นที่จะเป็น 0.39 แต่กราฟโค้งหงายอยู่ใต้เส้นตรงนั้น ได้ 0.35 จึงสมเหตุสมผล

ตัวอย่าง 2

### หา $\displaystyle\int\tan 2x\,dx$

- ให้ ${u = \cos 2x}$, $du = -2\sin 2x\,dx$ จึงเกิดตัวคูณ $\tfrac12$

$$\int\frac{\sin 2x}{\cos 2x}\,dx = -\frac12\int\frac{du}{u} = -\frac12\ln|\cos 2x| + C$$

$-\tfrac12\ln|\cos 2x| + C$

## จุดที่มักพลาด

- ตอบ $\sec^2 x + C$ นั่นคืออนุพันธ์ของ $\tan x$ (ดูเฉลยดิฟ tan x) ไม่ใช่อินทิกรัล

- ตอบ $\ln|\cos x|$ (ไม่มีลบ) ลืมเครื่องหมายลบจาก $du = -\sin x\,dx$ ดิฟกลับจะได้ $-\tan x$

- ตอบ $\tfrac{\tan^2 x}{2}$ ใช้สูตรยกกำลังโดยไม่มี $du = \sec^2 x\,dx$

- ไม่ใส่ค่าสัมบูรณ์ ใช้ได้เฉพาะช่วงที่ $\cos x > 0$ เท่านั้น

สูตรของ tan cot sec csc อยู่รวมกันที่F9–F10 ข้อต่อยอดที่ยากกว่าคือ∫sec x dx

## คำถามที่พบบ่อย

อินทิเกรต tan x ได้อะไร?
ได้ $-\ln|\cos x| + C$ ซึ่งเท่ากับ $\ln|\sec x| + C$

อินทิเกรต cot x ได้อะไร?
ได้ $\ln|\sin x| + C$ ทำแบบเดียวกันโดยให้ $u = \sin x$

ทำไมคำตอบต้องมีค่าสัมบูรณ์?
เพราะ $\cos x$ ติดลบได้ เช่นเมื่อ $\tfrac{\pi}{2}

## ลองทำโจทย์ข้ออื่นต่อ

อินทิเกรต #008●○○ พื้นฐาน

$$\int \sin^2 x\,dx$$

∫sin²x dx ด้วยสูตรลดกำลัง
Power-reduction identity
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

**อินทิเกรต tan x ได้อะไร?**
ได้ $-\ln|\cos x| + C$ ซึ่งเท่ากับ $\ln|\sec x| + C$

**อินทิเกรต cot x ได้อะไร?**
ได้ $\ln|\sin x| + C$ ทำแบบเดียวกันโดยให้ $u = \sin x$

**ทำไมคำตอบต้องมีค่าสัมบูรณ์?**
เพราะ $\cos x$ ติดลบได้ เช่นเมื่อ $\tfrac{\pi}{2} < x < \tfrac{3\pi}{2}$ แต่ $\ln$ รับเฉพาะค่าบวก สูตร $\int\tfrac{du}{u} = \ln|u|$ ใช้ได้ทั้ง $u$ บวกและลบ
