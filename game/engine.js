"use strict";
/* STARHARBOR DUEL — game engine: state, turns, combat, spells, hero powers,
   Warded shields, Last Light deathrattles, combos and Vex's telegraphed intent.
   Rendering lives in render.js; this file only changes state and asks the
   renderer to show it. */

function hashSeed(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const params = new URLSearchParams(location.search);
const SEED = params.get("seed") || "starharbor-1";
const SHOT = params.get("shot") || "";
let rng = mulberry32(hashSeed(SEED));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const MAXLIFE = 30, MAXFIELD = 4, MAXHAND = 7, MAXENERGY = 6, POWER_COST = 2;
let G = null;

function vexMaxLife(streak) { return MAXLIFE + 5 * Math.min(streak || 0, 3); }
function newGame(seed, streak) {
  rng = mulberry32(hashSeed(seed));
  const mk = (name, maxLife) => ({ name, life: maxLife, maxLife, energy: 0, maxEnergy: 0, deck: buildDeck(rng), hand: [], field: [], fatigue: 0, played: 0, powerUsed: false });
  G = { turn: 0, phase: "title", you: mk("you", MAXLIFE), opp: mk("opp", vexMaxLife(streak)),
        selHand: 0, armed: null, pendingSpell: null, pendingPower: false, targetCursor: 0, kbMode: "hand",
        stats: { dmg: 0, cards: 0 }, busy: false, over: false, won: false,
        streak: streak || 0, seed, mouse: null, arrowTargetUid: null,
        lastSummonedUid: null, lastDrawnUid: null, turnBannerTick: 0 };
  for (let i = 0; i < 4; i++) { drawCard(G.you, true); drawCard(G.opp, true); }
  return G;
}
function foeOf(p) { return p === G.you ? G.opp : G.you; }
function sideName(p) { return p === G.you ? "you" : "opp"; }

function drawCard(p, silent) {
  if (p.deck.length === 0) {
    p.fatigue++; hurtHero(p, p.fatigue);
    logLine(`${p === G.you ? "Your" : "Vex's"} empty deck burns for ${p.fatigue}!`, "sys");
    return null;
  }
  const c = p.deck.pop();
  if (p.hand.length >= MAXHAND) { logLine(`${p === G.you ? "Your" : "Vex's"} hand is full — ${c.def.name} drifts away.`, "sys"); return null; }
  p.hand.push(c);
  if (p === G.you) G.lastDrawnUid = c.uid;
  if (!silent) SFX.draw();
  return c;
}
function hurtHero(p, n) {
  p.life -= n;
  if (p === G.opp) G.stats.dmg += n;
  const el = p === G.opp ? document.getElementById("portrait-opp") : document.getElementById("portrait-you");
  floatText(el, "-" + n); shakeEl(el);
}
function damageMinion(m, n) {
  if (!m || n <= 0 || m.hp <= 0) return;
  const el = fieldEl(m);
  if (m.ward) {
    m.ward = false; SFX.ward();
    floatText(el, "WARD!", "ward");
    logLine(`${m.def.name}'s ward shatters — no damage.`, "sys");
    return;
  }
  m.hp -= n;
  floatText(el, "-" + n); shakeEl(el); hitFlash(el);
}
function guardsOf(p) { return p.field.filter(m => (m.def.kw || []).includes("Guard")); }
function isHeroTargetable() {
  if (!G || G.over) return false;
  if (G.pendingSpell && G.pendingSpell.def.target === "any") return true;
  if (G.armed && guardsOf(G.opp).length === 0) return true;
  return false;
}
function validTargets() {
  if (!G || G.over) return [];
  if (G.pendingPower) return [...G.opp.field, ...G.you.field];
  if (G.pendingSpell) {
    const t = G.pendingSpell.def.target;
    if (t === "any") return [...G.opp.field, ...G.you.field];
    if (t === "ownMinion") return [...G.you.field];
    return [];
  }
  if (G.armed) { const g = guardsOf(G.opp); return g.length ? g : [...G.opp.field]; }
  return [];
}
function canPlay(c, p) {
  if (c.def.cost > p.energy) return false;
  if (c.def.kind === "minion" && p.field.length >= MAXFIELD) return false;
  if (c.def.spell === "buff22" && p.field.length === 0) return false;
  return true;
}
function canUsePower(p) {
  return !p.powerUsed && p.energy >= POWER_COST && (G.you.field.length + G.opp.field.length) > 0;
}
function summon(p, card) {
  const m = { uid: card.uid + "_f", def: card.def, atk: card.def.atk, hp: card.def.hp, maxHp: card.def.hp,
              canAttack: (card.def.kw || []).includes("Rush"), sick: !(card.def.kw || []).includes("Rush"),
              ward: (card.def.kw || []).includes("Warded") };
  p.field.push(m);
  G.lastSummonedUid = m.uid;
  return m;
}
function runLastLight(owner, m) {
  const foe = foeOf(owner), kind = m.def.lastLight;
  if (kind === "spark1") { logLine(`${m.def.name}'s Last Light sparks ${foe === G.opp ? "Captain Vex" : "you"} for 1.`, sideName(owner)); hurtHero(foe, 1); SFX.spell(); }
  else if (kind === "heal2") { owner.life = Math.min(owner.maxLife, owner.life + 2); floatText(owner === G.you ? document.getElementById("portrait-you") : document.getElementById("portrait-opp"), "+2", "heal"); logLine(`${m.def.name}'s Last Light restores 2 life.`, sideName(owner)); SFX.heal(); }
  else if (kind === "pupbuff") {
    const others = owner.field.filter(x => x.hp > 0);
    if (others.length) { const t = others[Math.floor(rng() * others.length)]; t.atk += 1; t.hp += 1; t.maxHp += 1; floatText(fieldEl(t), "+1/+1", "buff"); logLine(`${m.def.name}'s Last Light: ${t.def.name} gains +1/+1.`, sideName(owner)); SFX.heal(); }
  }
}
function killCheck() {
  let again = true;
  while (again && !G.over) {
    again = false;
    for (const p of [G.you, G.opp]) {
      const dead = p.field.filter(m => m.hp <= 0);
      if (!dead.length) continue;
      again = true;
      dead.forEach(m => { const el = fieldEl(m); burst(el); floatText(el, "SUNK", "buff"); logLine(`${m.def.name} sinks beneath the harbor lights.`, sideName(p)); });
      SFX.death();
      p.field = p.field.filter(m => m.hp > 0);
      dead.forEach(m => { if (m.def.lastLight) runLastLight(p, m); });
    }
  }
  if (G.opp.life <= 0 && !G.over) endGame(true);
  else if (G.you.life <= 0 && !G.over) endGame(false);
}
function applySpell(p, foe, card, target) {
  const s = card.def.spell, side = sideName(p);
  if (s === "bolt2") {
    const combo = p.played > 0, dmg = combo ? 3 : 2;
    if (target && target.def) { logLine(`${card.def.name} strikes ${target.def.name} for ${dmg}${combo ? " (combo!)" : ""}.`, side); damageMinion(target, dmg); }
    else { logLine(`${card.def.name} strikes ${foe === G.opp ? "Captain Vex" : "you"} for ${dmg}${combo ? " (combo!)" : ""}.`, side); hurtHero(foe, dmg); }
    SFX.spell();
  } else if (s === "heal4") { p.life = Math.min(p.maxLife, p.life + 4); floatText(p === G.you ? document.getElementById("portrait-you") : document.getElementById("portrait-opp"), "+4", "heal"); logLine(`${card.def.name} restores 4 life.`, side); SFX.heal(); }
  else if (s === "draw2") { drawCard(p); drawCard(p); logLine(`${card.def.name}: two cards drawn.`, side); }
  else if (s === "buff22" && target) { target.atk += 2; target.hp += 2; target.maxHp += 2; floatText(fieldEl(target), "+2/+2", "buff"); logLine(`${target.def.name} is overcharged: +2/+2.`, side); SFX.heal(); }
  else if (s === "meteor3") { logLine(`${card.def.name} rains fire on every enemy minion for 3.`, side); [...foe.field].forEach(m => damageMinion(m, 3)); SFX.spell(); }
}
function playCard(p, foe, idx, target) {
  const card = p.hand[idx]; if (!card) return false;
  p.hand.splice(idx, 1); p.energy -= card.def.cost;
  if (p === G.you) G.stats.cards++;
  SFX.play();
  if (card.def.kind === "minion") {
    const m = summon(p, card);
    logLine(`${p === G.you ? "You play" : "Vex plays"} ${card.def.name} (${card.def.atk}/${card.def.hp}).`, sideName(p));
    if (card.def.onPlay === "draw1") { drawCard(p); logLine(`${card.def.name} glimpses the nebula: draw 1.`, sideName(p)); }
    if (card.def.onPlay === "wave2") { logLine(`${card.def.name} sends a harbor wave: 2 to every enemy minion.`, sideName(p)); [...foe.field].forEach(m2 => damageMinion(m2, 2)); SFX.spell(); }
    if (card.def.onPlay === "dive1") {
      const t = [...foe.field].sort((a, b) => b.atk - a.atk || b.hp - a.hp)[0];
      if (t) { logLine(`${card.def.name} dives at ${t.def.name} for 1.`, sideName(p)); damageMinion(t, 1); }
    }
    if (card.def.onPlay === "tidebuff") {
      p.field.filter(x => x !== m).forEach(x => { x.hp += 2; x.maxHp += 2; floatText(fieldEl(x), "+0/+2", "buff"); });
      logLine(`${card.def.name} calls the tide: friendly minions gain +0/+2.`, sideName(p)); SFX.heal();
    }
  } else {
    logLine(`${p === G.you ? "You cast" : "Vex casts"} ${card.def.name}.`, sideName(p));
    applySpell(p, foe, card, target);
  }
  p.played++;
  killCheck(); render(); return true;
}
function applyHeroPower(p, target) {
  if (!target) return;
  p.energy -= POWER_COST; p.powerUsed = true;
  SFX.power();
  logLine(`${p === G.you ? "Your Lantern Flare" : "Vex's Raider's Shot"} hits ${target.def.name} for 1.`, sideName(p));
  damageMinion(target, 1);
  killCheck(); render();
}
async function lungeToward(attacker, targetEl) {
  const el = fieldEl(attacker);
  if (!el || !targetEl || SHOT) return;
  const a = el.getBoundingClientRect(), b = targetEl.getBoundingClientRect();
  el.style.setProperty("--lx", Math.round((b.left - a.left) * .45) + "px");
  el.style.setProperty("--ly", Math.round((b.top - a.top) * .45) + "px");
  el.classList.add("lunge");
  await sleep(190);
  el.classList.remove("lunge");
}
async function attack(attacker, target) {
  if (G.busy || G.over) return;
  G.busy = true; G.armed = null; G.kbMode = "hand"; G.arrowTargetUid = null;
  const targetEl = target === "hero" ? document.getElementById("portrait-opp") : fieldEl(target);
  render();
  await lungeToward(attacker, targetEl);
  attacker.canAttack = false; attacker.sick = false;
  SFX.hit();
  if (target === "hero") {
    logLine(`${attacker.def.name} strikes Captain Vex for ${attacker.atk}!`, "you");
    hurtHero(G.opp, attacker.atk); SFX.hurt();
  } else {
    logLine(`${attacker.def.name} clashes with ${target.def.name} (${attacker.atk} vs ${target.atk}).`, "you");
    damageMinion(target, attacker.atk);
    damageMinion(attacker, target.atk);
  }
  G.busy = false;
  killCheck(); render();
}
async function aiAttack(attacker, target) {
  const targetEl = target === "hero" ? document.getElementById("portrait-you") : fieldEl(target);
  await lungeToward(attacker, targetEl);
  attacker.canAttack = false; attacker.sick = false;
  SFX.hit();
  if (target === "hero") {
    logLine(`${attacker.def.name} strikes you for ${attacker.atk}!`, "opp");
    hurtHero(G.you, attacker.atk); SFX.hurt();
  } else {
    logLine(`${attacker.def.name} clashes with your ${target.def.name} (${attacker.atk} vs ${target.atk}).`, "opp");
    damageMinion(target, attacker.atk);
    damageMinion(attacker, target.atk);
  }
  killCheck(); render();
}

/* Vex's telegraphed intent: what her board will do on her next turn, computed
   from the same targeting rules her AI uses, so the player can counter it. */
function computeIntent() {
  if (!G || G.over) return { main: "The duel is decided.", sub: "", danger: false, dmg: 0 };
  const vex = G.opp, you = G.you;
  const boardDmg = vex.field.reduce((s, m) => s + m.atk, 0);
  const nextEnergy = Math.min(MAXENERGY, vex.maxEnergy + 1);
  const big = vex.hand.filter(c => c.def.kind === "minion" && c.def.cost >= 5 && c.def.cost <= nextEnergy)
    .sort((a, b) => b.def.cost - a.def.cost)[0];
  const bigNote = big ? ` A ${big.def.cost}-cost minion is coming.` : "";
  if (!vex.field.length) return { main: "She is building her hand.", sub: "Play your curve and pressure her life." + bigNote, danger: false, dmg: 0 };
  const guards = guardsOf(you);
  if (!guards.length && boardDmg >= you.life) return { main: `LETHAL next turn — her board deals ${boardDmg}!`, sub: "Clear her minions or raise a Guard, now." + bigNote, danger: true, dmg: boardDmg };
  if (guards.length) {
    const g = [...guards].sort((a, b) => a.hp - b.hp)[0];
    return { main: `Her minions must strike your ${g.def.name}.`, sub: `Her board deals ${boardDmg} total. Trade up while she is stuck on the wall.` + bigNote, danger: boardDmg >= 9, dmg: boardDmg };
  }
  const trade = vex.field.map(a => ({ a, t: you.field.filter(t => a.atk >= t.hp && t.atk >= 3).sort((x, y) => y.atk - x.atk)[0] })).find(x => x.t);
  if (trade) return { main: `Her ${trade.a.def.name} will trade into your ${trade.t.def.name}.`, sub: "Buff it, ward it, or strike first." + bigNote, danger: false, dmg: boardDmg };
  return { main: `She'll strike your hero for ${boardDmg}.`, sub: "Race her down, or put a Guard in the way." + bigNote, danger: boardDmg >= 8, dmg: boardDmg };
}

function startTurn(p) {
  p.maxEnergy = Math.min(MAXENERGY, p.maxEnergy + 1); p.energy = p.maxEnergy;
  p.played = 0; p.powerUsed = false;
  p.field.forEach(m => { m.canAttack = true; m.sick = false; });
  drawCard(p);
}
async function beginPlayerTurn() {
  G.turn++; G.phase = "you"; G.busy = false; G.armed = null; G.pendingSpell = null; G.pendingPower = false; G.kbMode = "hand"; G.arrowTargetUid = null;
  G.turnBannerTick++;
  startTurn(G.you); SFX.turn();
  logLine(`— Turn ${G.turn}: your move, Harbor Ace. —`, "sys");
  if (G.you.hand.length) G.selHand = Math.min(G.selHand, G.you.hand.length - 1);
  render(); killCheck();
}
async function endPlayerTurn() {
  if (G.phase !== "you" || G.busy || G.over) return;
  G.busy = true; G.armed = null; G.pendingSpell = null; G.pendingPower = false; G.arrowTargetUid = null; render();
  await sleep(SHOT ? 10 : 350);
  await aiTurn();
}
function endGame(won) {
  G.over = true; G.won = won; G.phase = "over";
  render();
  showEndScreen(won);
  if (won) { SFX.win(); spawnConfetti(); } else SFX.lose();
}
