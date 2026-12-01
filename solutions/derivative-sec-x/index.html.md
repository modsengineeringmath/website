---
title: "เฉลยดิฟ sec x ได้ sec x tan x พร้อมที่มา และดิฟ sec²x"
url: https://modsengineeringmath.com/solutions/derivative-sec-x/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: th
updated: 2026-12-01
---

> ดิฟ sec x ได้ sec x tan x เฉลยที่มาทีละขั้นจาก sec x = 1/cos x ด้วยกฎลูกโซ่ (และตรวจด้วยกฎผลหาร) ตรวจคำตอบด้วยตัวเลข ต่อยอดดิฟ sec²x ได้ 2sec²x tan x และจุดที่มักพลาด

ฉบับ Markdown ของ https://modsengineeringmath.com/solutions/derivative-sec-x/ สำหรับผู้ช่วย AI และเครื่องมือค้นหา สูตรเขียนเป็น LaTeX ($…$ และ $$…$$) แล็บโต้ตอบและรูปมีเฉพาะในหน้าเว็บ

# เฉลยดิฟ sec x ได้ sec x tan x พร้อมที่มา และดิฟ sec²x

// เฉลยโจทย์อนุพันธ์ #002 · Chain rule


โจทย์ · อนุพันธ์ #002
จงหาอนุพันธ์ $\dfrac{d}{dx}\sec x$ และ $\dfrac{d}{dx}\sec^2 x$

$$\frac{d}{dx}\sec x$$

แตะเพื่อดูคำตอบสุดท้าย (ลองคิดเองก่อนนะ)

$$\frac{d}{dx}\sec x = \sec x\tan x$$

ระดับ ●○○ พื้นฐานเทคนิค: Chain ruleเฉลยโดย อาจารย์มดอัปเดต 1 ธ.ค. 2569

ไปที่วิธีทำ ↓

แชร์ให้เพื่อน
LINE
Facebook
X

## มองโจทย์ก่อน: sec คือส่วนกลับของ cos

ทุกสูตรดิฟตรีโกณมาจากสองบรรทัดแรก $(\sin x)' = \cos x$ และ $(\cos x)' = -\sin x$ ส่วน $\sec x$ เป็นแค่ $\dfrac{1}{\cos x}$ ถ้าเขียนเป็น $(\cos x)^{-1}$ ก็ใช้กฎยกกำลังกับกฎลูกโซ่ได้ทันที ไม่ต้องท่องเพิ่ม

## วิธีทำอย่างละเอียด

วิธีทำ · Chain rule

### หา $\dfrac{d}{dx}\sec x$

- เขียนใหม่ให้เป็นก้อนยกกำลัง ให้ ${u = \cos x}$

$$\sec x = \frac{1}{\cos x} = {(\cos x)}^{-1}$$

- กฎยกกำลังกับกฎลูกโซ่ ${(u^{-1})' = -u^{-2}\,u'}$ D9 และ $u' = -\sin x$ D14

$$\frac{d}{dx}(\cos x)^{-1} = -(\cos x)^{-2}\cdot(-\sin x) = \frac{\sin x}{\cos^2 x}$$

- แยกเป็นผลคูณของสองตัว ${\dfrac{1}{\cos x}\cdot\dfrac{\sin x}{\cos x}}$

$$\frac{\sin x}{\cos^2 x} = \frac{1}{\cos x}\cdot\frac{\sin x}{\cos x} = \sec x\tan x$$

$\dfrac{d}{dx}\sec x = \sec x\tan x$

ตรวจด้วยตัวเลข: ที่ $x = \tfrac{\pi}{3}$ สูตรให้ $\sec\tfrac{\pi}{3}\tan\tfrac{\pi}{3} = 2\sqrt3 = 3.4641$ ส่วนผลต่าง $\dfrac{\sec(1.0482) - \sec(1.0462)}{0.002} \approx 3.464$ ✓

ตรวจอีกทางด้วยกฎผลหาร D8: $\left(\dfrac{1}{\cos x}\right)' = \dfrac{0\cdot\cos x - 1\cdot(-\sin x)}{\cos^2 x} = \dfrac{\sin x}{\cos^2 x}$ ได้เท่ากัน

## ต่อยอด: ดิฟ sec²x

ตัวอย่าง

### หา $\dfrac{d}{dx}\sec^2 x$

- $\sec^2 x = (\sec x)^2$ ให้ ${u = \sec x}$ แล้วใช้ $(u^2)' = 2u\,u'$

$$\frac{d}{dx}\sec^2 x = 2\sec x\cdot\sec x\tan x = 2\sec^2 x\tan x$$

$\dfrac{d}{dx}\sec^2 x = 2\sec^2 x\tan x$ (S29)

ผลนี้ใช้หาอนุพันธ์อันดับสองของ $\tan x$ ได้ด้วย เพราะ $(\tan x)' = \sec^2 x$ จึงได้ $(\tan x)'' = 2\sec^2 x\tan x$ ดูที่มาของ $(\tan x)' = \sec^2 x$ ในเฉลยดิฟ tan x

## กลับด้าน: สูตรอินทิเกรตที่ได้ฟรี

เพราะ $(\sec x)' = \sec x\tan x$ จึงได้ $\displaystyle\int\sec x\tan x\,dx = \sec x + C$ (F8) ส่วน $\int\sec x\,dx$ ยากกว่ามาก ดูวิธีคิดในเฉลย ∫sec x dx

## จุดที่มักพลาด

- ตอบ $\tan x$ หรือ $\sec^2 x$ สองตัวนี้คือ $\int\sec^2 x\,dx$ และ $(\tan x)'$ ไม่ใช่ $(\sec x)'$

- ดิฟ $\dfrac{1}{\cos x}$ เป็น $\dfrac{1}{-\sin x}$ ดิฟส่วนกลับไม่ได้ทำแบบนั้น ต้องใช้กฎลูกโซ่หรือกฎผลหาร

- ลืมเครื่องหมายลบของ $(\cos x)'$ ลบสองตัวคูณกันจึงได้บวก ถ้าลืมตัวใดตัวหนึ่งจะได้ $-\sec x\tan x$ ซึ่งเป็นรูปของ csc ไม่ใช่ sec

สูตรตรีโกณครบทั้ง 6 ตัวอยู่ที่สูตรดิฟตรีโกณ และที่มาแบบละเอียดที่อนุพันธ์ตรีโกณมิติ

## คำถามที่พบบ่อย

ดิฟ sec x ได้อะไร?
ได้ $\sec x\tan x$ ซึ่งเท่ากับ $\dfrac{\sin x}{\cos^2 x}$

ดิฟ sec²x ได้อะไร?
ได้ $2\sec^2 x\tan x$ จากกฎลูกโซ่ $2\sec x\cdot(\sec x\tan x)$

ดิฟ csc x ได้อะไร?
ได้ $-\csc x\cot x$ ทำแบบเดียวกันจาก $\csc x = (\sin x)^{-1}$ ฟังก์ชันที่ขึ้นต้นด้วย co ได้เครื่องหมายลบทุกตัว

## ลองทำโจทย์ข้ออื่นต่อ

อนุพันธ์ #004●●○ ปานกลาง

$$\frac{d}{dx}\,x^x$$

ดิฟ x^x ด้วยอนุพันธ์ลอการิทึม
Logarithmic differentiation
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

อนุพันธ์ #003●○○ พื้นฐาน

$$\frac{d}{dx}\tan x$$

ดิฟ tan x ด้วยกฎผลหาร
Quotient rule
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

อนุพันธ์ #001●○○ พื้นฐาน

$$\frac{d}{dx}\tan^{-1}x$$

ดิฟ arctan x ด้วยอนุพันธ์โดยปริยาย
Implicit differentiation
1 ธ.ค. 2569ดูเฉลยทีละขั้น →

## คำถามที่พบบ่อย (FAQ)

**ดิฟ sec x ได้อะไร?**
ได้ $\sec x\tan x$ ซึ่งเท่ากับ $\dfrac{\sin x}{\cos^2 x}$

**ดิฟ sec²x ได้อะไร?**
ได้ $2\sec^2 x\tan x$ จากกฎลูกโซ่ $2\sec x\cdot(\sec x\tan x)$

**ดิฟ csc x ได้อะไร?**
ได้ $-\csc x\cot x$ ทำแบบเดียวกันจาก $\csc x = (\sin x)^{-1}$ ฟังก์ชันที่ขึ้นต้นด้วย co ได้เครื่องหมายลบทุกตัว
