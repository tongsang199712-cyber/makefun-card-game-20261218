"use strict";
/* STARHARBOR DUEL — input, scenes and boot. Mouse and keyboard both drive the
   same actions: play a hand card, arm a minion, pick a target, fire the hero
   power, end the turn. ?shot=title|battle|victory|defeat stages the four
   screenshot scenes; ?seed=<text> makes any duel replayable. */

function onHandClick(i) {
  if (!G || G.phase !== "you" || G.busy || G.over) return;
  G.selHand = i; G.kbMode = "hand"; G.pendingPower = false; SFX.click();
  const c = G.you.hand[i]; if (!c) return;
  if (!canPlay(c, G.you)) {
    logLine(c.def.cost > G.you.energy ? `Not enough energy for ${c.def.name} (needs ${c.def.cost}).`
      : c.def.kind === "minion" ? `Your field is full — ${c.def.name} must wait.` : `${c.def.name} cannot be played now.`, "sys");
    render(); return;
  }
  tryPlayHand(i);
}
function tryPlayHand(i) {
  const c = G.you.hand[i]; if (!c || !canPlay(c, G.you)) return;
  if (c.def.kind === "spell" && c.def.target) {
    G.pendingSpell = c; G.armed = null; G.pendingPower = false; G.kbMode = "target"; G.targetCursor = 0; G.arrowTargetUid = null; render(); return;
  }
  playCard(G.you, G.opp, i, null);
  G.selHand = Math.max(0, Math.min(G.selHand, G.you.hand.length - 1));
  render();
}
function usePower() {
  if (!G || G.phase !== "you" || G.busy || G.over || !canUsePower(G.you)) return;
  G.pendingPower = true; G.pendingSpell = null; G.armed = null; G.kbMode = "target"; G.targetCursor = 0; G.arrowTargetUid = null;
  SFX.click(); render();
}
function onFieldClick(m, mine) {
  if (!G || G.phase !== "you" || G.busy || G.over) return;
  if (G.pendingPower) {
    if (validTargets().includes(m)) { G.pendingPower = false; G.kbMode = "hand"; applyHeroPower(G.you, m); }
    return;
  }
  if (G.pendingSpell) {
    if (validTargets().includes(m)) { const idx = G.you.hand.indexOf(G.pendingSpell); G.pendingSpell = null; G.kbMode = "hand"; playCard(G.you, G.opp, idx, m); }
    return;
  }
  if (G.armed) {
    if (validTargets().includes(m)) { attack(G.armed, m); return; }
    if (mine && m.canAttack) { G.armed = m; render(); return; }
    return;
  }
  if (mine && m.canAttack) { G.armed = m; G.kbMode = "target"; G.targetCursor = 0; SFX.click(); render(); }
  else if (mine && m.sick) { logLine(`${m.def.name} just landed — it attacks next turn (Rush minions strike at once).`, "sys"); }
}
function confirmTarget() {
  const ts = validTargets();
  if (G.pendingPower) { if (ts[G.targetCursor]) { G.pendingPower = false; G.kbMode = "hand"; applyHeroPower(G.you, ts[G.targetCursor]); } return; }
  if (isHeroTargetable() && G.targetCursor === ts.length) {
    if (G.pendingSpell) { const idx = G.you.hand.indexOf(G.pendingSpell); G.pendingSpell = null; G.kbMode = "hand"; playCard(G.you, G.opp, idx, null); }
    else if (G.armed) attack(G.armed, "hero");
    return;
  }
  if (!ts[G.targetCursor]) return;
  if (G.pendingSpell) { const idx = G.you.hand.indexOf(G.pendingSpell); G.pendingSpell = null; G.kbMode = "hand"; playCard(G.you, G.opp, idx, ts[G.targetCursor]); }
  else if (G.armed) attack(G.armed, ts[G.targetCursor]);
}

$("portrait-opp").addEventListener("click", () => {
  if (!G || G.phase !== "you" || G.busy || G.over) return;
  if (G.pendingSpell && G.pendingSpell.def.target === "any") { const idx = G.you.hand.indexOf(G.pendingSpell); G.pendingSpell = null; G.kbMode = "hand"; playCard(G.you, G.opp, idx, null); return; }
  if (G.armed && guardsOf(G.opp).length === 0) { attack(G.armed, "hero"); return; }
  if (G.armed) logLine("A Guard minion blocks the way — attack it first.", "sys");
});
$("btn-end").addEventListener("click", () => { SFX.click(); endPlayerTurn(); });
$("btn-power").addEventListener("click", usePower);
$("btn-start").addEventListener("click", () => { ac(); SFX.play(); startDuel(SEED, 0); });
$("btn-howto").addEventListener("click", () => { SFX.click(); $("howto").classList.toggle("open"); });
$("btn-again").addEventListener("click", () => { SFX.play(); startDuel(SEED + "-" + Math.floor(Math.random() * 1e9), 0); });
$("btn-rematch").addEventListener("click", () => { SFX.play(); startDuel(SEED + "-" + Math.floor(Math.random() * 1e9), G && G.won ? G.streak + 1 : 0); });
$("mute").addEventListener("click", toggleMute);
$("app").addEventListener("mousemove", (e) => {
  if (!G) return;
  const a = $("app").getBoundingClientRect();
  G.mouse = { x: e.clientX - a.left, y: e.clientY - a.top };
  G.aimMode = "mouse";
  if (!e.target.closest || !e.target.closest(".card.targetable")) G.arrowTargetUid = null;
  if (G.armed || G.pendingSpell || G.pendingPower) drawArrow();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") { toggleMute(); return; }
  if ($("screen-title").style.display !== "none" && $("screen-end").style.display !== "flex") {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ac(); startDuel(SEED, 0); } return;
  }
  if (G && G.over) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); startDuel(SEED + "-" + Math.floor(Math.random() * 1e9), G.won ? G.streak + 1 : 0); } return; }
  if (!G || G.phase !== "you" || G.busy) return;
  const k = e.key;
  if (k === "Escape") { G.armed = null; G.pendingSpell = null; G.pendingPower = false; G.kbMode = "hand"; G.arrowTargetUid = null; render(); return; }
  if (k === "e" || k === "E") { endPlayerTurn(); return; }
  if (k === "h" || k === "H") { usePower(); return; }
  if (k === "Tab") {
    e.preventDefault();
    const ready = G.you.field.filter(m => m.canAttack); if (!ready.length) return;
    const cur = ready.indexOf(G.armed); G.armed = ready[(cur + 1) % ready.length];
    G.pendingSpell = null; G.pendingPower = false; G.kbMode = "target"; G.targetCursor = 0; G.aimMode = "kb"; render(); return;
  }
  if (G.kbMode === "target" && (G.armed || G.pendingSpell || G.pendingPower)) {
    const ts = validTargets(); const total = ts.length + (isHeroTargetable() ? 1 : 0);
    if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); G.aimMode = "kb"; if (total) { G.targetCursor = (G.targetCursor + (k === "ArrowRight" ? 1 : -1) + total) % total; render(); } return; }
    if (k === "Enter" || k === " ") { e.preventDefault(); confirmTarget(); return; }
    return;
  }
  if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); if (G.you.hand.length) { G.selHand = (G.selHand + (k === "ArrowRight" ? 1 : -1) + G.you.hand.length) % G.you.hand.length; SFX.click(); render(); } return; }
  if (k === "Enter" || k === " ") { e.preventDefault(); if (G.you.hand.length) onHandClick(G.selHand); return; }
  const n = parseInt(k, 10); if (n >= 1 && n <= 7 && G.you.hand[n - 1]) onHandClick(n - 1);
});

/* ---------- scenes ---------- */
function showTitle() {
  $("screen-title").style.display = "flex"; $("screen-battle").style.display = "none"; $("screen-end").style.display = "none";
  const tc = $("title-cards"); tc.innerHTML = "";
  [["levi", -7, 6], ["rider", -3, 0], ["golem", 0, -6], ["warden", 3, 0], ["adept", 7, 6]].forEach(([id, tilt, lift]) => {
    const d = document.createElement("div"); d.className = `card r-${BY_ID[id].rarity}`;
    d.style.setProperty("--tilt", tilt + "deg"); d.style.setProperty("--lift", lift + "px");
    d.innerHTML = cardHTML({ def: BY_ID[id] }); tc.appendChild(d);
  });
}
function startDuel(seed, streak) {
  newGame(seed, streak || 0);
  $("screen-title").style.display = "none"; $("screen-end").style.display = "none"; $("screen-battle").style.display = "block";
  $("log").innerHTML = "";
  logLine(G.streak > 0 ? `Rematch! Vex returns with ${G.opp.maxLife} life. Streak ${G.streak}.` : "The duel begins. Starlight gathers over the docks.", "sys");
  beginPlayerTurn();
}
function stageBattle() {
  newGame("shot-battle", 1);
  $("screen-title").style.display = "none"; $("screen-end").style.display = "none"; $("screen-battle").style.display = "block";
  $("log").innerHTML = "";
  G.turn = 5; G.phase = "you"; G.busy = false;
  G.you.maxEnergy = 5; G.you.energy = 4; G.opp.maxEnergy = 5; G.opp.energy = 2;
  G.you.life = 22; G.opp.life = 17;
  G.you.played = 1;
  const put = (p, id, atk, hp, maxHp, ready, sick, ward) => {
    const m = { uid: "s_" + id + "_" + p.field.length, def: BY_ID[id], atk: atk ?? BY_ID[id].atk, hp: hp ?? BY_ID[id].hp,
                maxHp: maxHp ?? BY_ID[id].hp, canAttack: !!ready, sick: !!sick, ward: !!ward };
    p.field.push(m); return m;
  };
  const warden = put(G.opp, "warden", 2, 5, 6, false, false, true);
  put(G.opp, "hound", 5, 2, 3, false);
  put(G.opp, "brute", 4, 4, 4, false);
  put(G.opp, "sprite", 2, 1, 1, false);
  const golem = put(G.you, "golem", 6, 4, 6, true);
  const lancer = put(G.you, "lancer", 4, 2, 2, true);
  const rider = put(G.you, "rider", 6, 6, 6, true);
  put(G.you, "keeper", 2, 3, 3, false, true);
  G.you.hand = [{ uid: "h1", def: BY_ID.runner }, { uid: "h2", def: BY_ID.bolt }, { uid: "h3", def: BY_ID.adept }, { uid: "h4", def: BY_ID.pup }, { uid: "h5", def: BY_ID.meteor }];
  G.opp.hand = [{ uid: "o1", def: BY_ID.brute }, { uid: "o2", def: BY_ID.mist }, { uid: "o3", def: BY_ID.rider }, { uid: "o4", def: BY_ID.golem }];
  G.you.deck = G.you.deck.slice(0, 13); G.opp.deck = G.opp.deck.slice(0, 14);
  G.selHand = 1; G.kbMode = "hand";
  G.armed = lancer; G.arrowTargetUid = warden.uid; G.aimMode = "kb";
  G.lastDrawnUid = "h2";
  logLine("— Turn 5: your move, Harbor Ace. —", "sys");
  logLine("Vex's Void Hound clashed with your Starforge Golem.", "opp");
  logLine("Reef Warden's ward shatters — no damage.", "sys");
  logLine("Tidecaller's wave: Comet Rider gains +0/+2.", "you");
  logLine("Ion Lancer is ready — the Warden blocks the way.", "sys");
  render();
  floatTextStatic(fieldEl(warden), "WARD!", "ward");
  floatTextStatic(fieldEl(golem), "-2");
  floatTextStatic(fieldEl(rider), "+0/+2", "buff");
}
function stageEnd(won) {
  stageBattle();
  document.querySelectorAll(".floater").forEach(f => f.remove());
  G.turn = 9; G.stats = { dmg: won ? 36 : 19, cards: won ? 15 : 12 };
  G.opp.life = won ? 0 : 14; G.you.life = won ? 15 : 0; G.over = true; G.won = won; G.phase = "over";
  render();
  showEndScreen(won);
  if (won) spawnConfetti();
}

/* ---------- boot ---------- */
$("backdrop").innerHTML = backdropSVG();
$("title-face-you").innerHTML = portraitSVG("you");
$("title-face-opp").innerHTML = portraitSVG("vex");
$("portrait-you").innerHTML = portraitSVG("you");
$("portrait-opp").innerHTML = portraitSVG("vex");
renderSuitLegend();
(function () {
  const s = $("stars"); const r = mulberry32(42);
  for (let i = 0; i < 110; i++) {
    const d = document.createElement("div"); d.className = "star"; const sz = r() < .85 ? 2 : 3;
    d.style.cssText = `left:${r() * 100}%;top:${r() * 100}%;width:${sz}px;height:${sz}px;animation-delay:${(r() * 3).toFixed(1)}s`;
    s.appendChild(d);
  }
})();
if (SHOT === "battle") stageBattle();
else if (SHOT === "victory") stageEnd(true);
else if (SHOT === "defeat") stageEnd(false);
else showTitle();

/* test hooks (read-only state + scripted actions for automated play-testing) */
window.__game = {
  state() {
    if (!G) return { phase: "title" };
    return { phase: G.phase, turn: G.turn, over: G.over, won: G.won, busy: G.busy, streak: G.streak,
      you: { life: G.you.life, energy: G.you.energy, maxEnergy: G.you.maxEnergy, hand: G.you.hand.map(c => c.def.id), field: G.you.field.map(m => ({ id: m.def.id, atk: m.atk, hp: m.hp, canAttack: m.canAttack, ward: !!m.ward })), deck: G.you.deck.length, powerReady: canUsePower(G.you) },
      opp: { life: G.opp.life, maxLife: G.opp.maxLife, hand: G.opp.hand.length, field: G.opp.field.map(m => ({ id: m.def.id, atk: m.atk, hp: m.hp, ward: !!m.ward })), deck: G.opp.deck.length },
      stats: G.stats, armed: !!G.armed, pending: !!G.pendingSpell, pendingPower: !!G.pendingPower, intent: computeIntent().main };
  },
  start(seed) { startDuel(seed || SEED, 0); },
  playHand(i) { onHandClick(i); },
  clickField(side, idx) { const p = side === "you" ? G.you : G.opp; const m = p.field[idx]; if (m) onFieldClick(m, side === "you"); },
  clickHero() { $("portrait-opp").click(); },
  heroPower() { usePower(); },
  endTurn() { endPlayerTurn(); },
};
