---
title: "EV Battery Myths: 12 Beliefs That Research Has Already Answered"
url: https://modsengineeringmath.com/en/blog/ev-battery-myths/
site: "Mod's Engineering Mathematics (อาจารย์มด)"
language: en
updated: 2026-12-09
---

> Drain before charging? Does DC fast charging ruin the battery? Is 100 % safe? Does three-phase wear it faster? Twelve EV battery myths checked against real-world fleet data and published research.

Markdown copy of https://modsengineeringmath.com/en/blog/ev-battery-myths/ for AI assistants and search tools. Math is LaTeX ($…$ and $$…$$); interactive labs and figures are only on the web page.

# EV Battery Myths: 12 Beliefs That Research Has Already Answered

THภาษาไทยENEnglish
// Article · Electric vehicle batteries


New EV owners tend to receive battery advice as a package. Some of it is right, some comes from old phone batteries, and some changes nothing except making life harder. This article takes the twelve beliefs heard most often and checks each one against real-world data from tens of thousands of cars and against published experiments, a few paragraphs per myth.

The 30-second version

- Modern EV batteries lose about 2.3 % of capacity per year on average and usually outlast the fears.

- The two factors that matter most in a hot country: heat and long periods parked at a high state of charge.

- DC fast charge when you need to; if you can charge at home, make AC your everyday charging.

- No need to drain before charging, overnight plugging is fine, and single- versus three-phase makes no difference to the battery.

## 1. “Run it flat before you charge, or the battery will remember”

False, and doing it makes things worse. The belief comes from old nickel-cadmium batteries with a pronounced memory effect. Lithium-ion EV batteries do not behave that way; on the contrary, using a wide charge window wears cells faster. A multi-year study of commercial cells at Sandia National Laboratories (Preger et al. 2020) found that a wider state-of-charge range increases the rate of capacity fade.

One small detail is worth knowing. A 2013 paper in Nature Materials (Sasaki, Ukyo and Novák) found a memory-like effect in LFP electrodes after a partial charge, but it is a slight voltage shift that throws off the state-of-charge estimate, not lost capacity. The cure is an occasional full charge as the manual describes, not running the battery empty.

What to do: charge whenever it is convenient, small top-ups are fine; just don't leave the car near 0 % for weeks.

## 2. “DC fast charging will definitely destroy the battery”

The effect is real but much smaller than feared. Idaho National Laboratory drove four 2012 Nissan Leafs on the same route; two were charged only on 50 kW DC and two only on AC, and the packs were tested every 10,000 miles. At 50,000 miles the capacity difference was only about 2.6 %. Recurrent analysed more than 13,000 Teslas and found no statistically significant difference between cars that mostly fast charge and cars that rarely do.

Geotab's larger and newer dataset (22,700 vehicles, 21 models, published January 2026) also separates charger power, and found that cars that DC charge often and regularly above 100 kW lose about 3.0 % per year, against 1.5 % for cars charged mainly at home.

Average remaining capacity by DC fast-charging habit, straight-line projection of Geotab's (2026) average rates

What to do: use DC chargers freely on trips, stop at about 80 % and drive on; if you can charge at home, make everyday charging AC.

## 3. “Never charge to 100 %”

It depends on the chemistry. For high-nickel batteries (NMC/NCA) a high cell voltage speeds up ageing, so makers suggest an 80–90 % limit for daily use; a full charge right before a long trip, followed by driving away, is no problem. For LFP batteries the recommended limit is usually higher and the pack needs to reach the top end from time to time, because the LFP voltage curve is so flat that the state-of-charge estimate needs the top end as a reference. The figure and how often vary by model, so check the recommended charge limit on the car's screen or in its app, as Tesla's Model 3 owner's manual instructs for LFP cars.

What research does identify as a real problem is spending a long time at a high state of charge, especially in heat. Keil et al. (2016) stored cells at 16 charge levels and found that calendar ageing rises in steps and is clearly higher in the upper range.

What to do: check which chemistry your car uses and the recommended limit on its screen or app, then schedule charging to finish close to departure.

## 4. “Keep it strictly between 20 and 80 % at all times”

A good rule of thumb, but nothing to lose sleep over. Geotab concludes from fleet data that occasional full charges or low states of charge are not a problem; degradation speeds up only for vehicles that sit at the extremes for more than 80 % of the time. Normally used cars rarely meet that condition, except cars charged full and then left parked all week.

## 5. “Leaving it plugged in overnight overcharges the battery until it swells”

False. The car's battery management system (BMS) watches every cell group and stops charging at the set limit. Staying plugged in even helps in two ways: the BMS gets time to balance the cells at the end of the charge (a slow job done with small currents), and the car can cool or warm the battery from the grid instead of from the battery itself.

The cell-balancing section of the full lesson, with a formula for balancing time, is at EV battery health: cell balancing (in Thai).

## 6. “Three-phase 11 kW charging wears the battery faster than single-phase” and “you must balance the phases to protect the battery”

Both false. All AC charging goes through the car's on-board charger first and is converted to DC; the battery never knows how many phases the house has. The difference is power, and divided by battery size both give a very low C-rate.

$$\frac{7.4\ \text{kW}}{60\ \text{kWh}} \approx 0.12C \qquad \frac{11\ \text{kW}}{60\ \text{kWh}} \approx 0.18C \qquad \frac{150\ \text{kW}}{60\ \text{kWh}} = 2.5C\ \ (\text{DC charger})$$

Balancing load across three phases is a matter for the house wiring and the utility: it reduces neutral current and keeps each phase within its rating. It has nothing to do with battery life. The “balance” that does matter for the battery is cell balancing by the BMS, as in myth 5. Choosing single- or three-phase is covered in home wallbox and Control Pilot (in Thai) and meter sizing in home electrical system (in Thai).

## 7. “EV batteries have to be replaced every 5–8 years”

The data says otherwise. The US Department of Energy published Recurrent data (April 2024) on about 15,000 vehicles from model years 2011–2023: only about 1.5 % had a battery replaced because of failure outside recalls, and well under 1 % for model year 2016 onwards, mostly under warranty. Tesla reports an average capacity loss of 12–15 %, depending on model, after 200,000 miles (about 322,000 km).

At Geotab's average of 2.3 % per year, an eight-year-old car keeps about 81.6 % of its capacity, still above the 70 % threshold commonly written into battery warranties.

## 8. “Hard acceleration and regenerative braking wear the battery”

If anything, the opposite. The SLAC–Stanford team reported in Nature Energy (online December 2024) that when 92 automotive cells were cycled with realistic driving profiles, with acceleration, regenerative braking and rest periods, they lasted up to 38 % more cycles than cells discharged at a constant current with the same average. Regenerative braking is a short, controlled charging current and does not harm the battery. Aggressive driving uses more energy and so means more charging, which is a cost issue rather than a battery-life issue.

## 9. “If I hardly drive, the battery doesn't age”

False. Batteries age in two ways: through use, and through time, which happens even while parked and speeds up with temperature and state of charge. Waldmann et al. (2014) found that above about 25 °C ageing accelerates as temperature rises. By the Arrhenius equation, a cell temperature 10 °C higher makes calendar ageing roughly 1.5–2 times faster, and Geotab found vehicles in hot climates degrading about 0.4 % per year faster. For a private car driven a few tens of thousands of kilometres a year, time matters about as much as use.

What to do: park in the shade or indoors, don't charge to full days ahead, and for a break of several weeks leave the battery around mid-range as the manual suggests.

## 10. “Frequent small top-ups each count as a cycle and use the battery up”

False. Cycle life is counted in equivalent full cycles, the total energy passed divided by capacity: five charges from 60 to 80 % equal one full cycle, and shallow mid-range cycles are gentler than deep ones. A car driven 20,000 km a year at 15 kWh/100 km with a 60 kWh battery uses only about 50 equivalent full cycles a year, far below laboratory cycle life.

## 11. “LFP batteries survive anything; no care needed”

Tougher, yes, but not immune. In the Sandia study LFP cells had the longest cycle life of LFP, NMC and NCA under the same conditions. Heat is still a key accelerator for every chemistry, and sitting at 100 % in the heat for long periods still speeds up calendar ageing. What LFP needs in addition is reaching the top end at the limit and frequency the maker recommends, for recalibration, which is not the same as keeping it full all the time.

## 12. “The range on the display has dropped, so the battery is worn”

Not necessarily. The range estimate is computed from recent driving, air-conditioning use, speed and temperature. Fast motorway driving or traffic jams with the air-conditioning on can lower it without any battery wear at all. The figure that measures wear is SOH (state of health), and the figures to rely on are the car's own test (a menu or app in some models) or a service-centre report. Don't divide the energy charged from 10 % to 100 % by the full new-car capacity: the two cover different ranges, and energy read from a home meter also includes the losses during charging.

## If you remember only five things

- Park in the shade or indoors as much as you can; heat is the battery's main enemy in a hot climate.

- Set the charge limit for your battery chemistry and schedule charging to finish near departure.

- Charge on AC day to day, use DC on trips, and stop around 80 %.

- No need to drain it, leaving it plugged in is fine, and phases don't matter.

- Judge battery health by the SOH from the car's own test or a service centre, not the range display, and keep the report every year.

To see how much capacity a car like yours might keep under different charging habits, try the SOH estimator in the full lesson (in Thai), which also covers cell chemistry, formulas and worked examples.

### References

- Geotab, EV battery health study (2025 data, published 13 January 2026) — geotab.com

- Recurrent, “Impacts of fast charging” (2023) — recurrentauto.com

- Idaho National Laboratory, “Effects of Electric Vehicle Fast Charging on Battery Life and Vehicle Performance” — OSTI 1236824

- A. Geslin et al., “Dynamic cycling enhances battery lifetime,” Nature Energy 10, 172–180 (2025) — doi:10.1038/s41560-024-01675-8

- T. Sasaki, Y. Ukyo, P. Novák, “Memory effect in a lithium-ion battery,” Nature Materials 12, 569–575 (2013) — doi:10.1038/nmat3623

- T. Waldmann et al., “Temperature dependent ageing mechanisms in Lithium-ion batteries – A Post-Mortem study,” J. Power Sources 262, 129–135 (2014) — doi:10.1016/j.jpowsour.2014.03.112

- P. Keil et al., “Calendar Aging of Lithium-Ion Batteries I,” J. Electrochem. Soc. 163, A1872–A1880 (2016) — doi:10.1149/2.0411609jes

- Y. Preger et al., “Degradation of Commercial Lithium-Ion Cells as a Function of Chemistry and Cycling Conditions,” J. Electrochem. Soc. 167, 120532 (2020) — doi:10.1149/1945-7111/abae37

- U.S. DOE Vehicle Technologies Office, FOTW #1339 (22 April 2024) — energy.gov

- Tesla, Inc., 2023 Impact Report (2024) · Tesla, Model 3 owner's manual (Thai edition), charge limits for LFP vehicles — tesla.com/ownersmanual

## Keep learning

- EV battery health: ageing mechanisms, formulas, SOH estimator and research table (in Thai)

- EV battery and charging time: SOC, CC-CV and why charging slows after 80 % (in Thai)

- Home charging cost: TOU tariffs and scheduled charging (in Thai)

- The complete home EV charging series (in Thai)

## Frequently asked questions

Is it bad to leave an EV plugged in overnight?
No. The battery management system (BMS) stops charging at the limit you set. Staying plugged in also gives the BMS time to balance the cells and lets the car condition the battery from the grid. What to avoid is charging to 100 % and then leaving the car parked full for days in the heat; for NMC batteries set an 80–90 % limit or schedule the charge to finish just before you leave.

How many years does an EV battery last?
Geotab's data from more than 22,700 vehicles shows an average capacity loss of 2.3 % per year, about 81.6 % remaining after eight years. Recurrent data published by the US Department of Energy found that well under 1 % of 2016-and-newer EVs needed a battery replaced because of failure, so most packs last the life of the car.

Can I charge an LFP battery to 100 % every day?
Check the recommended charge limit shown on the car's screen or in its app, because it differs by make and model. Tesla's Model 3 owner's manual, for example, says LFP cars have different charge limits and points owners to the touchscreen or mobile app for the recommended daily and trip limits. LFP packs do need to reach the top end from time to time so the BMS can recalibrate the state of charge, because their voltage curve is very flat. Sitting at 100 % in the heat for long periods still speeds up ageing, so scheduling the charge to end near departure is best.

Does three-phase charging wear the battery faster than single-phase?
No. The battery receives DC from the on-board charger whatever the number of phases. The only difference is power: 7.4 kW and 11 kW on a 60 kWh battery are 0.12C and 0.18C, both very low.

## More articles worth reading

3-phase motors
Motor Terminals U1 V1 W1 U2 V2 W2: Meaning, Star and Delta Wiring, Wire Colours and Identifying Leads
U1 V1 W1 U2 V2 W2 name the 3-phase motor windings (IEC 60034-8): letter = phase, 1 = start, 2 = end. Star and delta box layouts, wire colours,…
14 Nov 2026Read the article →

Motors · research
How Many Seconds Should a Star–Delta Timer Be Set To? Numerical Experiments on a Squirrel-Cage Induction Motor: Changeover Time, Dead Time, Current and Energy
How many seconds for a star–delta timer? Research simulating a 7.5 kW squirrel-cage motor: t = c·τm, a c table by load, dead time, KM3 phase order,…
19 Oct 2026Read the article →

3-phase motors
3-Phase Motor Delta (Δ) Connection: Remember U1–W2, V1–U2, W1–V2 and Choose from the Nameplate
What U1 V1 W1 U2 V2 W2 mean on a 3-phase motor (IEC 60034-8), which wire colours go where, and how to link U1-W2, V1-U2, W1-V2 for delta, with line…
17 Oct 2026Read the article →

All 6 articles in Power Systems & Motors → · All articles

## Frequently asked questions

**Is it bad to leave an EV plugged in overnight?**
No. The battery management system (BMS) stops charging at the limit you set. Staying plugged in also gives the BMS time to balance the cells and lets the car condition the battery from the grid. What to avoid is charging to 100 % and then leaving the car parked full for days in the heat; for NMC batteries set an 80–90 % limit or schedule the charge to finish just before you leave.

**How many years does an EV battery last?**
Geotab's data from more than 22,700 vehicles shows an average capacity loss of 2.3 % per year, about 81.6 % remaining after eight years. Recurrent data published by the US Department of Energy found that well under 1 % of 2016-and-newer EVs needed a battery replaced because of failure, so most packs last the life of the car.

**Can I charge an LFP battery to 100 % every day?**
Check the recommended charge limit shown on the car's screen or in its app, because it differs by make and model. Tesla's Model 3 owner's manual, for example, says LFP cars have different charge limits and points owners to the touchscreen or mobile app for the recommended daily and trip limits. LFP packs do need to reach the top end from time to time so the BMS can recalibrate the state of charge, because their voltage curve is very flat. Sitting at 100 % in the heat for long periods still speeds up ageing, so scheduling the charge to end near departure is best.

**Does three-phase charging wear the battery faster than single-phase?**
No. The battery receives DC from the on-board charger whatever the number of phases. The only difference is power: 7.4 kW and 11 kW on a 60 kWh battery are 0.12C and 0.18C, both very low.
