---
title: "เฉลยดิฟ tan x ได้ sec²x ด้วยกฎผลหาร และดิฟ tan 3x"
url: https://modsengineeringmath.com/solutions/derivative-tan-x-quotient-rule/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: th
updated: 2026-12-01
---

> ดิฟ tan x ได้ sec²x = 1 + tan²x เฉลยทีละขั้นด้วยกฎผลหารของ sin x / cos x และ sin²x + cos²x = 1 ตรวจคำตอบที่ x = π/3 ได้ 4 ต่อยอดดิฟ tan 3x และดิฟ tan²x พร้อมจุดที่มักพลาด

ฉบับ Markdown ของ https://modsengineeringmath.com/solutions/derivative-tan-x-quotient-rule/ สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ

# เฉลยดิฟ tan x ได้ sec²x ด้วยกฎผลหาร และดิฟ tan 3x

// เฉลยโจทย์อนุพันธ์ #003 · Quotient rule


โจทย์ · อนุพันธ์ #003
จงหาอนุพันธ์ $\dfrac{d}{dx}\tan x$ โดยใช้กฎผลหาร แล้วหา $\dfrac{d}{dx}\tan 3x$

$$\frac{d}{dx}\tan x$$

แตะเพื่อดูคำตอบสุดท้าย (ลองคิดเองก่อนนะ)

$$\frac{d}{dx}\tan x = \sec^2 x = 1 + \tan^2 x$$

ระดับ ●○○ พื้นฐานเทคนิค: Quotient ruleเฉลยโดย อาจารย์มดอัปเดต 1 ธ.ค. 2569

ไปที่วิธีทำ ↓

แชร์ให้เพื่อน
LINE
Facebook
X

## มองโจทย์ก่อน: tan คือ sin หาร cos

ถ้ารู้ $(\sin x)' = \cos x$ และ $(\cos x)' = -\sin x$ ก็หาอนุพันธ์ของ $\tan x$ ได้เองเสมอ เพราะ $\tan x = \dfrac{\sin x}{\cos x}$ เป็นผลหาร จุดที่ทำให้คำตอบสวยคือเอกลักษณ์ $\sin^2 x + \cos^2 x = 1$ ซึ่งจะโผล่ออกมาในตัวเศษพอดี

## วิธีทำอย่างละเอียด

วิธีทำ · Quotient rule

### หา $\dfrac{d}{dx}\tan x$

- เขียนเป็นผลหาร ตัวเศษ ${f = \sin x}$ ตัวส่วน ${g = \cos x}$ จะได้ $f' = \cos x$, $g' = -\sin x$

$$\tan x = \frac{{\sin x}}{{\cos x}}$$

- กฎผลหาร ${\left(\dfrac{f}{g}\right)' = \dfrac{f'g - fg'}{g^2}}$ D8

$$\frac{d}{dx}\tan x = \frac{\cos x\cdot\cos x - \sin x\cdot(-\sin x)}{\cos^2 x} = \frac{\cos^2 x + \sin^2 x}{\cos^2 x}$$

- ตัวเศษคือ ${\sin^2 x + \cos^2 x = 1}$ (เอกลักษณ์พีทาโกรัส)

$$\frac{d}{dx}\tan x = \frac{1}{\cos^2 x} = \sec^2 x$$

$\dfrac{d}{dx}\tan x = \sec^2 x = 1 + \tan^2 x$

ตรวจด้วยตัวเลข: ที่ $x = \tfrac{\pi}{3}$ มี $\cos\tfrac{\pi}{3} = \tfrac12$ สูตรให้ $\sec^2\tfrac{\pi}{3} = 4$ ส่วนผลต่าง $\dfrac{\tan(1.0482) - \tan(1.0462)}{0.002} \approx 4.000$ ✓ และ $1 + \tan^2\tfrac{\pi}{3} = 1 + 3 = 4$ ✓

อีกรูป $1 + \tan^2 x$ ได้จากการแยกเศษส่วนในขั้นที่ 2 เป็น $\dfrac{\cos^2 x}{\cos^2 x} + \dfrac{\sin^2 x}{\cos^2 x}$ รูปนี้มีประโยชน์เวลาคำตอบต้องเขียนเป็น tan อย่างเดียว เช่นตอนดิฟ arctan (ดูเฉลยดิฟ arctan x)

## ต่อยอดด้วยกฎลูกโซ่: tan 3x และ tan²x

ตัวอย่าง 1

### หา $\dfrac{d}{dx}\tan 3x$

- ให้ ${u = 3x}$, $u' = 3$ แล้ว $(\tan u)' = \sec^2 u\cdot u'$ D9

$$\frac{d}{dx}\tan 3x = 3\sec^2 3x$$

$3\sec^2 3x$

ตัวอย่าง 2

### หา $\dfrac{d}{dx}\tan^2 x$

- $\tan^2 x = (\tan x)^2$ ให้ ${u = \tan x}$ แล้ว $(u^2)' = 2u\,u'$

$$\frac{d}{dx}\tan^2 x = 2\tan x\sec^2 x$$

$2\tan x\sec^2 x$ (S28)

## จุดที่มักพลาด

- ดิฟเศษกับส่วนแยกกัน $\dfrac{(\sin x)'}{(\cos x)'} = \dfrac{\cos x}{-\sin x} = -\cot x$ ผิด อนุพันธ์ของผลหารไม่ใช่ผลหารของอนุพันธ์

- สลับลำดับในตัวเศษของกฎผลหาร เขียน $fg' - f'g$ จะได้ $-\sec^2 x$ จำว่า “ดิฟบนก่อน”

- ตอบ $\sec x\tan x$ นั่นคือ $(\sec x)'$ (ดูเฉลยดิฟ sec x)

- ลืมคูณ 3 ใน $\tan 3x$ ตอบ $\sec^2 3x$ ขาดตัวคูณจากกฎลูกโซ่

ทบทวนสูตรดิฟตรีโกณทั้งหมด และกฎผลคูณ ผลหาร

## คำถามที่พบบ่อย

ดิฟ tan x ได้อะไร?
ได้ $\sec^2 x$ ซึ่งเขียนได้อีกแบบว่า $1 + \tan^2 x$ หรือ $\dfrac{1}{\cos^2 x}$

ดิฟ tan 3x ได้อะไร?
ใช้กฎลูกโซ่ได้ $3\sec^2 3x$

ดิฟ cot x ได้อะไร?
ได้ $-\csc^2 x$ ทำแบบเดียวกันกับ $\dfrac{\cos x}{\sin x}$

## ลองทำโจทย์ข้ออื่นต่อ

อนุพันธ์ #004●●○ ปานกลาง

$$\frac{d}{dx}\,x^x$$

ดิฟ x^x ด้วยอนุพันธ์ลอการิทึม
Logarithmic differentiation
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

อนุพันธ์ #002●○○ พื้นฐาน

$$\frac{d}{dx}\sec x$$

ดิฟ sec x และ sec²x
Chain rule
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

อนุพันธ์ #001●○○ พื้นฐาน

$$\frac{d}{dx}\tan^{-1}x$$

ดิฟ arctan x ด้วยอนุพันธ์โดยปริยาย
Implicit differentiation
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

## คำถามที่พบบ่อย (FAQ)

**ดิฟ tan x ได้อะไร?**
ได้ $\sec^2 x$ ซึ่งเขียนได้อีกแบบว่า $1 + \tan^2 x$ หรือ $\dfrac{1}{\cos^2 x}$

**ดิฟ tan 3x ได้อะไร?**
ใช้กฎลูกโซ่ได้ $3\sec^2 3x$

**ดิฟ cot x ได้อะไร?**
ได้ $-\csc^2 x$ ทำแบบเดียวกันกับ $\dfrac{\cos x}{\sin x}$
