"use strict";
/* STARHARBOR DUEL — Captain Vex, the opponent. She plays her curve, holds
   sweepers until they pay, pops wards with cheap attackers, spends her hero
   power to finish wounded minions, and trades or goes face by the same
   targeting rules computeIntent() shows the player. */

async function aiTurn() {
  if (G.over) return;
  G.phase = "opp"; G.turnBannerTick++;
  startTurn(G.opp); render();
  logLine(`— Turn ${G.turn}: Captain Vex moves. —`, "sys");
  await sleep(SHOT ? 10 : 650);

  // hero power first when it kills a ready attacker
  if (canUsePower(G.opp)) {
    const zap = G.you.field.filter(m => m.hp <= 1 && !m.ward && m.atk >= 2).sort((a, b) => b.atk - a.atk)[0];
    if (zap) { applyHeroPower(G.opp, zap); await sleep(SHOT ? 10 : 550); }
  }

  // play cards: biggest first, spells with sensible targets, sweepers held
  let guard = 0;
  while (guard++ < 9 && !G.over) {
    const playable = G.opp.hand.map((c, i) => ({ c, i })).filter(x => canPlay(x.c, G.opp));
    if (!playable.length) break;
    playable.sort((a, b) => b.c.def.cost - a.c.def.cost);
    let pick = playable[0], target = null;
    if (pick.c.def.spell === "bolt2") {
      const dmg = G.opp.played > 0 ? 3 : 2;
      const killable = G.you.field.filter(m => m.hp <= dmg && !m.ward).sort((a, b) => b.atk - a.atk)[0];
      const wardPop = G.you.field.filter(m => m.ward && m.atk >= 4).sort((a, b) => b.atk - a.atk)[0];
      target = killable || wardPop || null; // null = your hero
    } else if (pick.c.def.spell === "buff22") {
      target = [...G.opp.field].sort((a, b) => b.atk - a.atk)[0] || null;
      if (!target) break;
    } else if (pick.c.def.spell === "meteor3" && G.you.field.length < 2) {
      const alt = playable.find(x => x.c.def.spell !== "meteor3"); if (!alt) break;
      playCard(G.opp, G.you, alt.i, null); await sleep(SHOT ? 10 : 600); continue;
    } else if (pick.c.def.spell === "heal4" && G.opp.life > G.opp.maxLife - 6) {
      const alt = playable.find(x => x.c.def.spell !== "heal4"); if (!alt) break;
      playCard(G.opp, G.you, alt.i, null); await sleep(SHOT ? 10 : 600); continue;
    }
    playCard(G.opp, G.you, pick.i, target);
    await sleep(SHOT ? 10 : 620);
  }

  // leftover hero power: soften your biggest threat
  if (!G.over && canUsePower(G.opp) && G.you.field.length) {
    const t = [...G.you.field].sort((a, b) => b.atk - a.atk)[0];
    applyHeroPower(G.opp, t);
    await sleep(SHOT ? 10 : 500);
  }

  // attacks: guards first (pop wards cheaply), profitable trades, else face
  const attackers = [...G.opp.field].sort((a, b) => a.atk - b.atk);
  for (const m of attackers) {
    if (G.over) break;
    if (!m.canAttack || m.hp <= 0) continue;
    const guards = guardsOf(G.you);
    let target;
    if (guards.length) {
      const warded = guards.find(g => g.ward);
      target = (warded && m.atk <= 2) ? warded : [...guards].sort((a, b) => a.hp - b.hp)[0];
    } else {
      const trade = G.you.field.filter(t => m.atk >= t.hp && t.atk >= 3).sort((a, b) => b.atk - a.atk)[0];
      const readyDmg = G.opp.field.filter(x => x.canAttack && x.hp > 0).reduce((s, x) => s + x.atk, 0);
      const lethal = G.you.life <= readyDmg;
      target = lethal ? "hero" : (trade || (rng() < 0.55 ? "hero" : ([...G.you.field].sort((a, b) => b.atk - a.atk)[0] || "hero")));
    }
    await aiAttack(m, target);
    await sleep(SHOT ? 10 : 560);
  }
  if (!G.over) await beginPlayerTurn();
}
