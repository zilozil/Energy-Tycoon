/* ============================================================
   Energy Tycoon — an infinite idle tycoon about real-life energy
   ============================================================ */
"use strict";

/* ---------- Data: real-life energy sources ---------- */
const GENS = [
  { id: "biomass",  icon: "🪵", name: "Biomass Plant",       cost: 15,      out: 0.5,
    desc: "Burns wood, crops and organic waste for heat and power.",
    fact: "Humanity's oldest energy source — sustainably managed, it is carbon-neutral." },
  { id: "coal",     icon: "🏭", name: "Coal Power Plant",    cost: 210,     out: 4,
    desc: "Pulverized coal boiled into steam, spun into electricity.",
    fact: "Still ~35% of world electricity, but typical plants convert only ~40% of coal's energy." },
  { id: "oil",      icon: "🛢️", name: "Oil-Fired Plant",     cost: 2940,    out: 32,
    desc: "Petroleum burned in turbines and large diesel engines.",
    fact: "Mostly used for peak demand and islands — oil power is flexible but pricey per kWh." },
  { id: "gas",      icon: "🔥", name: "Natural Gas Plant",   cost: 41160,   out: 256,
    desc: "Combined-cycle gas turbines chase every fraction of a degree.",
    fact: "Modern combined-cycle plants hit ~60% efficiency — the best of any thermal plant." },
  { id: "hydro",    icon: "💧", name: "Hydroelectric Dam",   cost: 576240,  out: 2048,
    desc: "Falling water drives giant turbines around the clock.",
    fact: "Hydro turbines convert ~90% of the water's energy — the highest of any generator. China's Three Gorges produces 22.5 GW." },
  { id: "geo",      icon: "🌋", name: "Geothermal Plant",    cost: 8.07e6,  out: 16384,
    desc: "Taps Earth's internal heat with steam from deep wells.",
    fact: "Runs ~90% of the year without pause — geothermal has one of the best capacity factors on Earth. Iceland gets ~30% of its electricity from it." },
  { id: "wind",     icon: "🌀", name: "Wind Farm",           cost: 1.13e8,  out: 1.31e5,
    desc: "Offshore and onshore turbines harvesting moving air.",
    fact: "A single modern offshore turbine can power ~10,000 homes; blades sweep an area over 40,000 m²." },
  { id: "solar",    icon: "☀️", name: "Solar Array",         cost: 1.58e9,  out: 1.05e6,
    desc: "Photovoltaic panels turning photons directly into current.",
    fact: "Solar module costs fell ~90% between 2010 and 2020 — the fastest price drop of any energy source." },
  { id: "fission",  icon: "⚛️", name: "Nuclear Fission Plant", cost: 2.21e10, out: 8.39e6,
    desc: "Splits uranium atoms in a controlled chain reaction.",
    fact: "Nuclear plants run at ~93% capacity — the highest in the industry — and 1 kg of uranium yields as much energy as ~4,100,000 kg of coal. No greenhouse gases at the stack." },
  { id: "tidal",    icon: "🌊", name: "Tidal & Wave Farm",   cost: 3.10e11, out: 6.71e7,
    desc: "Barrages and buoys riding the rhythm of the ocean.",
    fact: "Tidal energy is perfectly predictable centuries in advance — the Moon never takes a day off. France's Rance barrage has run since 1966." },
  { id: "hydrogen", icon: "🔋", name: "Hydrogen Fuel Cells", cost: 4.34e12, out: 5.37e8,
    desc: "Green hydrogen recombined in fuel cells — clean, storable energy.",
    fact: "Hydrogen is an energy carrier, not a source: it stores surplus solar and wind for when the grid needs it most." },
  { id: "fusion",   icon: "🌟", name: "Fusion Reactor",      cost: 6.07e13, out: 4.29e9,
    desc: "Fuses hydrogen isotopes at 150 million °C — a star in a bottle.",
    fact: "Fusion fuels from seawater could power civilization for billions of years. ITER's reactor aims to return 10× the energy it consumes." },
  { id: "dyson",    icon: "🛰️", name: "Dyson Swarm",         cost: 8.50e14, out: 3.44e10,
    desc: "Orbital collectors harvesting the Sun's full output.",
    fact: "The Sun radiates ~3.8×10²⁶ W — more energy every second than humanity has used in its entire history. A Kardashev Type II civilization captures all of it." },
];

const MILESTONES = [10, 25, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
const OD_UNLOCK = 200;
const OD_COST_MULT = 3, OD_EFFECT = 1.25;
const COST_MULT = 1.15;
const PRESTIGE_REQ = 1e12;

const UPGRADES = [
  { id: "smart", icon: "🧠", name: "Smart Grid",
    desc: "AI-balanced load routing. ×1.5 production of everything, every level.",
    cost: l => 5000 * Math.pow(25, l), max: Infinity },
  { id: "union", icon: "👷", name: "Union Training",
    desc: "Skilled operators crank the turbine harder. ×2 click power per level.",
    cost: l => 250 * Math.pow(40, l), max: Infinity },
];

const PERKS = [
  { id: "output",    icon: "⚙️", name: "Turbine Overhaul",
    desc: "×2 production of everything, every level. Never resets.",
    cost: l => Math.ceil(2 * Math.pow(2.5, l)), max: Infinity },
  { id: "resonance", icon: "📡", name: "Core Resonance",
    desc: "+25% Power Cores gained from prestige, every level.",
    cost: l => Math.ceil(5 * Math.pow(3.5, l)), max: Infinity },
  { id: "offline",   icon: "🌙", name: "Offline Reactors",
    desc: "+15% offline production efficiency per level (base 50%).",
    cost: l => Math.ceil(3 * Math.pow(3, l)), max: 10 },
  { id: "seed",      icon: "💼", name: "Seed Capital",
    desc: "Start every run with $10^(2+level).",
    cost: l => Math.ceil(4 * Math.pow(3, l)), max: 12 },
  { id: "discount",  icon: "📜", name: "Discount Contracts",
    desc: "−4% on all generator and upgrade costs per level.",
    cost: l => Math.ceil(6 * Math.pow(3, l)), max: 12 },
  { id: "keen",      icon: "🔧", name: "Keen Engineers",
    desc: "Ownership milestones grant ×2.25, ×2.5, ×2.75... instead of ×2 per level.",
    cost: l => Math.ceil(8 * Math.pow(3, l)), max: 8 },
];

const ACHIEVEMENTS = [
  { id: "spark",    icon: "✨", name: "First Spark",        desc: "Own your first generator.",
    test: s => totalOwned(s) >= 1 },
  { id: "hungry",   icon: "🔌", name: "Power Hungry",       desc: "Own 25 generators.",
    test: s => totalOwned(s) >= 25 },
  { id: "operator", icon: "🎛️", name: "Grid Operator",      desc: "Own 100 generators.",
    test: s => totalOwned(s) >= 100 },
  { id: "mega",     icon: "🏗️", name: "Megabuilder",        desc: "Own 500 generators.",
    test: s => totalOwned(s) >= 500 },
  { id: "infra",    icon: "🏙️", name: "Infrastructurist",   desc: "Own 2,000 generators.",
    test: s => totalOwned(s) >= 2000 },
  { id: "kardashev",icon: "🌍", name: "Kardashev Rising",   desc: "Own 5,000 generators.",
    test: s => totalOwned(s) >= 5000 },
  { id: "m3",       icon: "💵", name: "Small Business",     desc: "Earn $1 K lifetime.",
    test: s => s.lifetime >= 1e3 },
  { id: "m5",       icon: "💰", name: "Power Broker",       desc: "Earn $100 K lifetime.",
    test: s => s.lifetime >= 1e5 },
  { id: "m7",       icon: "🏦", name: "Utility Giant",      desc: "Earn $10 M lifetime.",
    test: s => s.lifetime >= 1e7 },
  { id: "m9",       icon: "📊", name: "Continental Grid",   desc: "Earn $1 B lifetime.",
    test: s => s.lifetime >= 1e9 },
  { id: "m12",      icon: "🌐", name: "Planetary Supplier", desc: "Earn $1 T lifetime.",
    test: s => s.lifetime >= 1e12 },
  { id: "m15",      icon: "🚀", name: "Solar Sovereign",    desc: "Earn $1 Qa lifetime.",
    test: s => s.lifetime >= 1e15 },
  { id: "m18",      icon: "🪐", name: "Stellar Tycoon",     desc: "Earn $1 Sx lifetime.",
    test: s => s.lifetime >= 1e18 },
  { id: "m21",      icon: "🌌", name: "Galactic Monopoly",  desc: "Earn $1 Sp lifetime.",
    test: s => s.lifetime >= 1e21 },
  { id: "m24",      icon: "🕳️", name: "Beyond the Meter",   desc: "Earn $1 Oc lifetime.",
    test: s => s.lifetime >= 1e24 },
  { id: "pre1",     icon: "🔮", name: "Fresh Start",        desc: "Prestige once.",
    test: s => s.prestiges >= 1 },
  { id: "pre5",     icon: "♻️", name: "Serial Rebuilder",   desc: "Prestige 5 times.",
    test: s => s.prestiges >= 5 },
  { id: "pre25",    icon: "🏛️", name: "Eternal Engineer",   desc: "Prestige 25 times.",
    test: s => s.prestiges >= 25 },
  { id: "click1",   icon: "🖐️", name: "Hands-On Manager",   desc: "Crank the turbine 100 times.",
    test: s => s.clicks >= 100 },
  { id: "click2",   icon: "💪", name: "Turbine Tapper",     desc: "Crank the turbine 1,000 times.",
    test: s => s.clicks >= 1000 },
  { id: "atom",     icon: "☢️", name: "Nuclear Option",     desc: "Own 100 Fission Plants.",
    test: s => count(s, "fission") >= 100 },
  { id: "green",    icon: "🌱", name: "Fully Renewable",    desc: "Own 100 of every renewable source (Biomass, Hydro, Geothermal, Wind, Solar, Tidal).",
    test: s => ["biomass","hydro","geo","wind","solar","tidal"].every(id => count(s, id) >= 100) },
  { id: "finish",   icon: "👑", name: "Completionist",      desc: "Own 200 of every generator.",
    test: s => GENS.every(g => count(s, g.id) >= 200) },
  { id: "speed",    icon: "⏱️", name: "Fast Grid",          desc: "Reach the prestige requirement within 1 hour of a run.",
    test: s => s.run >= PRESTIGE_REQ && (Date.now() - s.runStart) < 3600000 },
];

const RENEWABLE_COLORS = {
  biomass: "#8bc34a", coal: "#78909c", oil: "#a1887f", gas: "#4fc3f7",
  hydro: "#29b6f6", geo: "#ff7043", wind: "#80cbc4", solar: "#ffd54f",
  fission: "#9575cd", tidal: "#26c6da", hydrogen: "#66bb6a",
  fusion: "#ffee58", dyson: "#ffca28",
};

/* ---------- State ---------- */
const SAVE_KEY = "energy-tycoon-save-v1";

function freshState() {
  return {
    v: 1,
    money: 0, lifetime: 0, run: 0, runStart: Date.now(),
    cores: 0, prestiges: 0,
    gens: {}, od: {}, smart: 0, union: 0,
    perks: { output: 0, resonance: 0, offline: 0, seed: 0, discount: 0, keen: 0 },
    ach: [],
    clicks: 0, play: 0, best: 0,
    buy: 1, notation: "suffix",
    last: Date.now(),
  };
}

let s = freshState();
let pps = 0;
let ui = {};          // cached DOM refs for generator cards
let achDirty = true;
let perkDirty = true;
let upgDirty = true;

/* ---------- Helpers ---------- */
const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No",
  "Dc", "UDc", "DDc", "TDc", "QaDc", "QiDc", "SxDc", "SpDc", "OcDc", "NoDc", "Vg"];

function fmt(n) {
  if (!isFinite(n)) return "∞";
  if (n < 0) return "-" + fmt(-n);
  if (n < 1000) return n < 10 ? (Math.round(n * 100) / 100).toString() : Math.floor(n).toString();
  if (s.notation === "sci") {
    const e = Math.floor(Math.log10(n));
    return (n / Math.pow(10, e)).toFixed(2) + "e" + e;
  }
  const tier = Math.floor(Math.log10(n) / 3);
  if (tier < SUFFIXES.length) {
    const v = n / Math.pow(10, tier * 3);
    return (v >= 100 ? v.toFixed(1) : v.toFixed(2)) + " " + SUFFIXES[tier];
  }
  const e = Math.floor(Math.log10(n));
  return (n / Math.pow(10, e)).toFixed(2) + "e" + e;
}

function fmtTime(sec) {
  if (!isFinite(sec)) return "never";
  if (sec < 1) return "instant";
  if (sec < 60) return Math.ceil(sec) + "s";
  if (sec < 3600) return Math.floor(sec / 60) + "m " + Math.ceil(sec % 60) + "s";
  if (sec < 86400) return Math.floor(sec / 3600) + "h " + Math.floor((sec % 3600) / 60) + "m";
  return Math.floor(sec / 86400) + "d " + Math.floor((sec % 86400) / 3600) + "h";
}

function count(st, ref) {
  const i = typeof ref === "number" ? ref : GENS.findIndex(g => g.id === ref);
  return (i >= 0 && st.gens[i]) || 0;
}
function totalOwned(st) { return GENS.reduce((a, g) => a + count(st, g.id), 0); }

function milestonesPassed(st, i) {
  const c = count(st, i);
  let p = 0;
  for (const m of MILESTONES) if (c >= m) p++;
  return p;
}
function milestoneMult(st, i) {
  const per = 2 + 0.25 * st.perks.keen;
  return Math.pow(per, milestonesPassed(st, i));
}
function discountMult(st) { return Math.pow(0.96, st.perks.discount); }

function genRawProd(st, i) {
  return count(st, i) * GENS[i].out * milestoneMult(st, i) * Math.pow(OD_EFFECT, st.od[i] || 0);
}
function globalMult(st) {
  return (1 + 0.02 * st.cores)
    * Math.pow(2, st.perks.output)
    * Math.pow(1.5, st.smart)
    * (1 + 0.01 * st.ach.length);
}
function totalPps(st) {
  let sum = 0;
  for (let i = 0; i < GENS.length; i++) sum += genRawProd(st, i);
  return sum * globalMult(st);
}
function offlineEff(st) { return Math.min(2, 0.5 + 0.15 * st.perks.offline); }

function genCost(st, i, n) {
  const owned = count(st, i);
  const base = GENS[i].cost * Math.pow(COST_MULT, owned);
  return base * (Math.pow(COST_MULT, n) - 1) / (COST_MULT - 1) * discountMult(st);
}
function maxAffordable(st, i) {
  const owned = count(st, i);
  const base = GENS[i].cost * Math.pow(COST_MULT, owned) * discountMult(st);
  const val = 1 + (st.money * (COST_MULT - 1)) / base;
  return Math.max(0, Math.floor(Math.log(val) / Math.log(COST_MULT)));
}
function odCost(st, i) {
  return GENS[i].cost * 1000 * Math.pow(OD_COST_MULT, st.od[i] || 0) * discountMult(st);
}
function buyAmount(st, i) {
  if (st.buy === "max") return Math.max(1, maxAffordable(st, i));
  return st.buy;
}
function coresGain(st) {
  if (st.run < PRESTIGE_REQ) return 0;
  return Math.floor(Math.sqrt(st.run / PRESTIGE_REQ) * (1 + 0.25 * st.perks.resonance));
}

/* ---------- Achievements ---------- */
function checkAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!s.ach.includes(a.id) && a.test(s)) {
      s.ach.push(a.id);
      achDirty = true;
      toast(`${a.icon} Achievement: ${a.name} (+1% production)`);
    }
  }
}

/* ---------- Buying ---------- */
function buyGen(i) {
  const n = buyAmount(s, i);
  const cost = genCost(s, i, n);
  if (s.money < cost || n <= 0) return;
  s.money -= cost;
  s.gens[i] = count(s, i) + n;
}

function buyOd(i) {
  if (count(s, i) < OD_UNLOCK) return;
  const cost = odCost(s, i);
  if (s.money < cost) return;
  s.money -= cost;
  s.od[i] = (s.od[i] || 0) + 1;
}

function buyUpgrade(u) {
  const lvl = s[u.id];
  const cost = u.cost(lvl);
  if (s.money < cost) return;
  s.money -= cost;
  s[u.id]++;
  upgDirty = true;
}

function buyPerk(p) {
  const lvl = s.perks[p.id];
  if (lvl >= p.max) return;
  const cost = p.cost(lvl);
  if (s.cores < cost) return;
  s.cores -= cost;
  s.perks[p.id]++;
  perkDirty = true;
}

function doPrestige() {
  const gain = coresGain(s);
  if (gain < 1) return;
  const seedLvl = s.perks.seed;
  const keep = {
    cores: s.cores + gain, prestiges: s.prestiges + 1,
    perks: s.perks, ach: s.ach, clicks: s.clicks, play: s.play,
    best: s.best, buy: s.buy, notation: s.notation, v: 1,
  };
  s = Object.assign(freshState(), keep);
  s.money = seedLvl > 0 ? Math.pow(10, 2 + seedLvl) : 0;
  if (s.money > 0) { s.lifetime = s.money; s.run = s.money; }
  upgDirty = true; perkDirty = true; achDirty = true;
  rebuildGenCards();
  toast(`🔮 Rebuilt the grid! Gained ${fmt(gain)} Power Cores.`);
  save();
}

/* ---------- Main loop ---------- */
let lastTick = Date.now();

function tick() {
  const now = Date.now();
  const dt = Math.min(1, (now - lastTick) / 1000);
  lastTick = now;
  pps = totalPps(s);
  if (pps > s.best) s.best = pps;
  const gain = pps * dt;
  s.money += gain;
  s.lifetime += gain;
  s.run += gain;
  s.play += dt;
  checkAchievements();
}

/* ---------- Offline progress ---------- */
function applyOffline() {
  const elapsed = Math.min(86400, (Date.now() - s.last) / 1000);
  if (elapsed < 60) return;
  const p = totalPps(s);
  if (p <= 0) return;
  const eff = offlineEff(s);
  const earned = p * elapsed * eff;
  s.money += earned; s.lifetime += earned; s.run += earned;
  showModal("🌙 Welcome back",
    `You were away for <b>${fmtTime(elapsed)}</b>.<br>Your grid ran at <b>${Math.round(eff * 100)}%</b> efficiency and earned:<br><br>` +
    `<span style="color:var(--amber);font-size:1.4rem">$${fmt(earned)}</span>`);
}

/* ---------- Save / load ---------- */
function save() { s.last = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} }
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    const f = freshState();
    s = Object.assign(f, d);
    s.perks = Object.assign(freshState().perks, d.perks || {});
    if (!Array.isArray(s.ach)) s.ach = [];
  } catch (e) { s = freshState(); }
}
function exportSave() {
  showModal("📤 Export save", "Copy this string somewhere safe:", true, btoa(unescape(encodeURIComponent(JSON.stringify(s)))));
}
function importSave(str) {
  try {
    const d = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
    if (typeof d.money !== "number") throw new Error("bad");
    s = Object.assign(freshState(), d);
    s.perks = Object.assign(freshState().perks, d.perks || {});
    if (!Array.isArray(s.ach)) s.ach = [];
    rebuildGenCards(); upgDirty = perkDirty = achDirty = true;
    toast("📥 Save imported.");
    save();
  } catch (e) { showModal("❌ Import failed", "That doesn't look like a valid Energy Tycoon save string."); }
}

/* ---------- UI: modal & toasts ---------- */
const modal = document.getElementById("modal");
let modalOkFn = null;

function showModal(title, html, withText, textVal, onOk) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  const ta = document.getElementById("modalText");
  ta.classList.toggle("hidden", !withText);
  if (withText) { ta.value = textVal || ""; }
  document.getElementById("modalCancel").classList.toggle("hidden", !onOk);
  modalOkFn = onOk || null;
  modal.classList.remove("hidden");
  if (withText) { ta.focus(); ta.select(); }
}
function closeModal() { modal.classList.add("hidden"); modalOkFn = null; }

function toast(msg) {
  const box = document.getElementById("toasts");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

/* ---------- UI: rendering ---------- */
function unlockThreshold(i) { return GENS[i].cost * 0.35; }
function isUnlocked(i) {
  return i === 0 || s.lifetime >= unlockThreshold(i);
}

function buildGenCard(i) {
  const g = GENS[i];
  const card = document.createElement("div");
  card.className = "gen-card";
  card.style.borderLeft = "3px solid " + (RENEWABLE_COLORS[g.id] || "#4fc3f7");
  card.innerHTML = `
    <div class="gen-icon">${g.icon}</div>
    <div class="gen-main">
      <div class="gen-name"><span>${g.name}</span><span class="owned"></span></div>
      <div class="gen-desc">${g.desc}</div>
      <div class="gen-fact">💡 ${g.fact}</div>
      <div class="gen-prod"></div>
      <div class="gen-payback"></div>
      <div class="bar"><div></div></div>
    </div>
    <div class="gen-side">
      <button class="buy-btn"></button>
      <button class="od-btn hidden"></button>
    </div>`;
  card.querySelector(".buy-btn").addEventListener("click", () => buyGen(i));
  card.querySelector(".od-btn").addEventListener("click", () => buyOd(i));
  document.getElementById("tab-gens").appendChild(card);
  return {
    card,
    owned: card.querySelector(".owned"),
    prod: card.querySelector(".gen-prod"),
    payback: card.querySelector(".gen-payback"),
    bar: card.querySelector(".bar > div"),
    buyBtn: card.querySelector(".buy-btn"),
    odBtn: card.querySelector(".od-btn"),
  };
}

function rebuildGenCards() {
  const tab = document.getElementById("tab-gens");
  tab.innerHTML = "";
  ui = [];
  for (let i = 0; i < GENS.length; i++) ui.push(buildGenCard(i));
  updateGens(true);
}

function nextMilestone(i) {
  const c = count(s, i);
  for (const m of MILESTONES) if (c < m) return m;
  return null;
}

function updateGens(force) {
  for (let i = 0; i < GENS.length; i++) {
    const r = ui[i];
    const g = GENS[i];
    const unlocked = isUnlocked(i);
    if (unlocked && r.card.classList.contains("locked")) r.card.classList.remove("locked");
    if (!unlocked) {
      if (!r.card.classList.contains("locked")) r.card.classList.add("locked");
      r.owned.textContent = "";
      r.prod.textContent = "Locked";
      r.payback.textContent = `Unlocks near $${fmt(unlockThreshold(i))} lifetime earnings`;
      r.bar.style.width = Math.min(100, (s.lifetime / unlockThreshold(i)) * 100) + "%";
      r.buyBtn.disabled = true;
      r.buyBtn.textContent = "🔒 ???";
      r.odBtn.classList.add("hidden");
      continue;
    }
    const c = count(s, i);
    const each = g.out * milestoneMult(s, i) * Math.pow(OD_EFFECT, s.od[i] || 0) * globalMult(s);
    r.owned.textContent = c > 0 ? `× ${fmt(c)}` : "";
    r.prod.textContent = c > 0
      ? `$${fmt(each)}/s each · $${fmt(each * c)}/s total`
      : `Produces $${fmt(each)}/s each`;
    const n = buyAmount(s, i);
    const cost = genCost(s, i, n);
    r.buyBtn.disabled = s.money < cost;
    r.buyBtn.textContent = s.buy === "max"
      ? `Buy Max (${fmt(n)}) — $${fmt(cost)}`
      : `Buy ${fmt(n)} — $${fmt(cost)}`;
    const pb = cost / Math.max(1e-9, n * each);
    r.payback.textContent = c > 0 || s.money > 0 ? `Payback: ~${fmtTime(pb)}` : "";
    const nm = nextMilestone(i);
    if (nm) {
      const prev = MILESTONES[MILESTONES.indexOf(nm) - 1] || 0;
      r.bar.style.width = Math.min(100, ((c - prev) / (nm - prev)) * 100) + "%";
      r.payback.title = `Next milestone: ${nm} owned → ×${(2 + 0.25 * s.perks.keen).toFixed(2)} output`;
    } else {
      r.bar.style.width = "100%";
    }
    if (c >= OD_UNLOCK) {
      r.odBtn.classList.remove("hidden");
      const oc = odCost(s, i);
      const lvl = s.od[i] || 0;
      r.odBtn.disabled = s.money < oc;
      r.odBtn.textContent = `⚡ Overdrive Lv.${lvl} — $${fmt(oc)}`;
      r.odBtn.title = `Permanent +25% output for this generator. Resets on prestige.`;
    } else {
      r.odBtn.classList.add("hidden");
    }
  }
}

/* ---------- UI: upgrades / perks / achievements / stats ---------- */
function buildUpgrade(u) {
  const el = document.createElement("div");
  el.className = "upg-card";
  el.innerHTML = `
    <div class="upg-icon">${u.icon}</div>
    <div class="upg-main">
      <div class="upg-name">${u.name} <span class="upg-level"></span></div>
      <div class="upg-desc">${u.desc}</div>
    </div>
    <button class="buy-btn"></button>`;
  el.querySelector("button").addEventListener("click", () => buyUpgrade(u));
  u._el = el;
  u._level = el.querySelector(".upg-level");
  u._btn = el.querySelector("button");
  document.getElementById("upgradeList").appendChild(el);
}
function updateUpgrades() {
  for (const u of UPGRADES) {
    const lvl = s[u.id];
    u._level.textContent = lvl > 0 ? `Lv. ${fmt(lvl)}` : "";
    const cost = u.cost(lvl);
    u._btn.disabled = s.money < cost;
    u._btn.textContent = `Upgrade — $${fmt(cost)}`;
  }
}
function ensureUpgrades() {
  if (upgDirty) {
    const list = document.getElementById("upgradeList");
    list.innerHTML = "";
    UPGRADES.forEach(buildUpgrade);
    upgDirty = false;
  }
  updateUpgrades();
}

function buildPerk(p) {
  const el = document.createElement("div");
  el.className = "perk-card";
  el.innerHTML = `
    <div class="perk-icon">${p.icon}</div>
    <div class="perk-main">
      <div class="perk-name">${p.name} <span class="perk-level"></span></div>
      <div class="perk-desc">${p.desc}</div>
    </div>
    <button class="buy-btn"></button>`;
  el.querySelector("button").addEventListener("click", () => buyPerk(p));
  p._el = el; p._level = el.querySelector(".perk-level"); p._btn = el.querySelector("button");
  document.getElementById("perkList").appendChild(el);
}
function updatePerks() {
  for (const p of PERKS) {
    const lvl = s.perks[p.id];
    const maxed = lvl >= p.max;
    p._level.textContent = lvl > 0 ? `Lv. ${fmt(lvl)}${p.max !== Infinity ? " / " + p.max : ""}` : "";
    if (maxed) { p._btn.disabled = true; p._btn.textContent = "MAXED"; }
    else {
      const cost = p.cost(lvl);
      p._btn.disabled = s.cores < cost;
      p._btn.textContent = `Buy — ${fmt(cost)} 🔮`;
    }
  }
}
function ensurePerks() {
  if (perkDirty) {
    const list = document.getElementById("perkList");
    list.innerHTML = "";
    PERKS.forEach(buildPerk);
    perkDirty = false;
  }
  updatePerks();
}

function buildAch(a) {
  const el = document.createElement("div");
  el.className = "ach";
  el.innerHTML = `<div class="a-icon">${a.icon}</div><div><div class="a-name">${a.name}</div><div class="a-desc">${a.desc}</div></div>`;
  a._el = el;
  document.getElementById("achList").appendChild(el);
}
function ensureAch() {
  if (achDirty) {
    const list = document.getElementById("achList");
    list.innerHTML = "";
    ACHIEVEMENTS.forEach(buildAch);
    const done = s.ach.length;
    document.getElementById("achSummary").textContent =
      `${done} / ${ACHIEVEMENTS.length} unlocked — global production bonus: +${done}%`;
    achDirty = false;
  }
  for (const a of ACHIEVEMENTS) {
    const done = s.ach.includes(a.id);
    a._el.classList.toggle("done", done);
    a._el.classList.toggle("locked", !done);
  }
}

function updateStats() {
  const rows = [
    ["Money", "$" + fmt(s.money)],
    ["Production", "$" + fmt(pps) + "/s"],
    ["Best production", "$" + fmt(s.best) + "/s"],
    ["Lifetime earnings", "$" + fmt(s.lifetime)],
    ["Earned this run", "$" + fmt(s.run)],
    ["Power Cores (unspent)", fmt(s.cores) + " 🔮"],
    ["Global multiplier", "×" + fmt(globalMult(s))],
    ["Offline efficiency", Math.round(offlineEff(s) * 100) + "%"],
    ["Prestiges", fmt(s.prestiges)],
    ["Achievements", s.ach.length + " / " + ACHIEVEMENTS.length],
    ["Total generators", fmt(totalOwned(s))],
    ["Turbine cranks", fmt(s.clicks)],
    ["Play time", fmtTime(s.play)],
    ["Run time", fmtTime((Date.now() - s.runStart) / 1000)],
  ];
  const grid = document.getElementById("statsList");
  if (grid.childElementCount !== rows.length) {
    grid.innerHTML = rows.map(r => `<div class="stat"><span>${r[0]}</span><b></b></div>`).join("");
  }
  [...grid.children].forEach((el, i) => { el.querySelector("b").textContent = rows[i][1]; });

  const raw = GENS.map((g, i) => ({ g, p: genRawProd(s, i) })).filter(x => x.p > 0);
  const total = raw.reduce((a, x) => a + x.p, 0) || 1;
  const box = document.getElementById("prodBreakdown");
  if (raw.length === 0) {
    box.innerHTML = `<p class="hint">Build your first generator to see the breakdown.</p>`;
  } else if (box.childElementCount !== raw.length) {
    box.innerHTML = raw.map(x => `
      <div class="pb-row">
        <span class="pb-name">${x.g.icon} ${x.g.name}</span>
        <span class="pb-bar"><div style="background:${RENEWABLE_COLORS[x.g.id] || "#4fc3f7"}"></div></span>
        <span class="pb-val"></span>
      </div>`).join("");
  }
  const rowsEl = box.querySelectorAll(".pb-row");
  raw.forEach((x, i) => {
    const el = rowsEl[i];
    el.querySelector(".pb-bar > div").style.width = (x.p / total * 100).toFixed(1) + "%";
    el.querySelector(".pb-val").textContent =
      "$" + fmt(x.p * globalMult(s)) + "/s (" + (x.p / total * 100).toFixed(1) + "%)";
  });
}

function updateTopbar() {
  document.getElementById("money").textContent = "$" + fmt(s.money);
  document.getElementById("pps").textContent = "$" + fmt(pps) + "/sec";
  document.getElementById("cores").textContent = fmt(s.cores);
  document.getElementById("coresBox").style.display = s.prestiges > 0 || s.cores > 0 ? "" : "none";
  const gain = coresGain(s);
  const btn = document.getElementById("prestigeBtn");
  const can = gain >= 1;
  btn.disabled = !can;
  document.getElementById("prestigeTabBtn").classList.toggle("glow", can);
  document.getElementById("preRun").textContent = "$" + fmt(s.run);
  document.getElementById("preGain").textContent = fmt(gain);
  document.getElementById("preCount").textContent = fmt(s.prestiges);
}

/* ---------- Tabs ---------- */
const TAB_NAMES = ["gens", "upgrades", "prestige", "achievements", "stats", "settings"];
function switchTab(name) {
  TAB_NAMES.forEach(t => {
    document.getElementById("tab-" + t).classList.toggle("on", t === name);
  });
  document.querySelectorAll("#tabs button").forEach(b =>
    b.classList.toggle("on", b.dataset.tab === name));
}

/* ---------- Wire up ---------- */
function init() {
  load();
  rebuildGenCards();
  applyOffline();

  document.querySelectorAll("#tabs button").forEach(b =>
    b.addEventListener("click", () => switchTab(b.dataset.tab)));

  document.getElementById("buySeg").querySelectorAll("button").forEach(b => {
    b.classList.toggle("on", String(s.buy) === b.dataset.buy);
    b.addEventListener("click", () => {
      s.buy = b.dataset.buy === "max" ? "max" : parseInt(b.dataset.buy, 10);
      document.querySelectorAll("#buySeg button").forEach(x => x.classList.toggle("on", x === b));
    });
  });

  document.getElementById("clickBtn").addEventListener("click", () => {
    s.clicks++;
    const gain = (1 + pps * 5) * Math.pow(2, s.union);
    s.money += gain; s.lifetime += gain; s.run += gain;
    checkAchievements();
  });

  document.getElementById("prestigeBtn").addEventListener("click", () => {
    const gain = coresGain(s);
    showModal("🔮 Rebuild the Grid?",
      `You will gain <b style="color:var(--purple)">${fmt(gain)} Power Cores</b>.<br><br>` +
      `Resets: money, generators, Overdrive and global upgrades.<br>` +
      `Keeps: Power Cores, perks, achievements, statistics.`,
      false, null, doPrestige);
  });

  document.getElementById("modalOk").addEventListener("click", () => {
    const ta = document.getElementById("modalText");
    const fn = modalOkFn;
    closeModal();
    if (fn && !ta.classList.contains("hidden")) fn(ta.value);
    else if (fn) fn();
  });
  document.getElementById("modalCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  document.getElementById("notationSel").value = s.notation;
  document.getElementById("notationSel").addEventListener("change", e => { s.notation = e.target.value; });

  document.getElementById("saveBtn").addEventListener("click", () => { save(); toast("💾 Saved."); });
  document.getElementById("exportBtn").addEventListener("click", exportSave);
  document.getElementById("importBtn").addEventListener("click", () => {
    showModal("📥 Import save", "Paste your save string below:", true, "", importSave);
  });
  document.getElementById("resetBtn").addEventListener("click", () => {
    showModal("🗑️ Hard reset", "Delete <b>everything</b> — money, cores, perks and achievements? There is no undo.", false, null, () => {
      localStorage.removeItem(SAVE_KEY);
      s = freshState();
      rebuildGenCards(); upgDirty = perkDirty = achDirty = true;
      toast("🗑️ Save wiped. Fresh grid!");
    });
  });

  setInterval(tick, 100);
  setInterval(save, 15000);
  window.addEventListener("beforeunload", save);

  requestAnimationFrame(frame);
}

function frame() {
  updateGens();
  updateTopbar();
  if (document.getElementById("tab-upgrades").classList.contains("on")) ensureUpgrades();
  if (document.getElementById("tab-prestige").classList.contains("on")) ensurePerks();
  if (document.getElementById("tab-achievements").classList.contains("on")) ensureAch();
  if (document.getElementById("tab-stats").classList.contains("on")) updateStats();
  requestAnimationFrame(frame);
}

init();
