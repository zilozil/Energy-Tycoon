# ⚡ Energy Tycoon

An **infinite** idle tycoon game about every kind of real-life energy — from campfire biomass to a Dyson swarm around the Sun. Plays entirely in the browser, no install, no build step.

## Play

Open `index.html` in any browser (or serve the folder with any static host, e.g. GitHub Pages).

## All 13 real-life energy sources

| Tier | Source | Real-world detail baked in |
|---|---|---|
| 1 | 🪵 Biomass | Humanity's oldest energy source, carbon-neutral when managed |
| 2 | 🏭 Coal | ~35% of world electricity, ~40% thermal efficiency |
| 3 | 🛢️ Oil | Flexible peaking power, expensive per kWh |
| 4 | 🔥 Natural Gas | Combined-cycle turbines reach ~60% efficiency |
| 5 | 💧 Hydroelectric | ~90% conversion — best of any generator; Three Gorges 22.5 GW |
| 6 | 🌋 Geothermal | ~90% capacity factor; ~30% of Iceland's electricity |
| 7 | 🌀 Wind | A modern offshore turbine powers ~10,000 homes |
| 8 | ☀️ Solar | Module costs fell ~90% from 2010–2020 |
| 9 | ⚛️ Nuclear Fission | ~93% capacity factor; 1 kg uranium ≈ 4.1M kg coal |
| 10 | 🌊 Tidal & Wave | Predictable centuries ahead; Rance barrage running since 1966 |
| 11 | 🔋 Hydrogen | An energy *carrier* — stores surplus wind and solar |
| 12 | 🌟 Fusion | ITER aims for 10× energy return; fuel from seawater |
| 13 | 🛰️ Dyson Swarm | The Sun outputs 3.8×10²⁶ W — Kardashev Type II |

## Features

- **Infinite progression** — 12 ownership milestones per generator (up to ×4096 output), then repeatable **Overdrive** levels (+25% each, forever), repeatable Smart Grid upgrades, exponentially scaling prestige perks, and cores that scale with the square root of your run earnings. There is no end.
- **Fair, transparent economy** — every generator uses the same gentle 1.15× cost curve; each card shows exact $/s, total $/s and an estimated **payback time** so you can judge every purchase. No hidden timers, no paywalls, no dead ends.
- **Prestige that respects your time** — Power Cores from lifetime earnings, spendable on 6 permanent perks (production, core gain, offline efficiency, seed capital, discounts, stronger milestones). Unspent cores also give +2% production each, so hoarding vs. spending is a real decision.
- **24 achievements**, each worth +1% global production.
- **Attention to detail** — offline progress with upgradable efficiency (50% base, 24h cap), production breakdown chart per source, buy 1/10/100/Max, export/import saves, autosave every 15s, two number notations, responsive dark UI.
- **Made to be learned from** — every generator card carries a real energy fact.

## How to play

1. **Crank the Turbine** to earn your first dollars and buy a Biomass Plant.
2. Buy more generators; at 10 / 25 / 50 / 100 / 150 / 200... owned, output multiplies.
3. New energy sources unlock as lifetime earnings grow — each is a bigger, better bet.
4. At **$1 T earned in a run**, prestige to convert earnings into Power Cores and permanent perks.
5. Repeat, forever. The grid always rebuilds bigger.

## Tech

Vanilla HTML/CSS/JavaScript. Single save in `localStorage` (`energy-tycoon-save-v1`), versioned and forward-mergeable.
