"use strict";
/* STARHARBOR DUEL — rendering: cards, fields, heroes, the targeting arrow,
   damage floaters, Vex's intent panel and the end screens. Reads state from
   engine.js, draws it, and never changes the rules. */

const $ = (id) => document.getElementById(id);
let lastBannerTick = -1;

function logLine(msg, cls) {
  const el = $("log"); if (!el) return;
  const d = document.createElement("div"); if (cls) d.className = "lg-" + cls; d.textContent = msg;
  el.appendChild(d); while (el.children.length > 9) el.removeChild(el.firstChild);
}
function centerOf(el) {
  const app = $("app"), r = el.getBoundingClientRect(), a = app.getBoundingClientRect();
  return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 };
}
function floaterTop(anchorEl) {
  const r = anchorEl.getBoundingClientRect(), a = $("app").getBoundingClientRect();
  const top = anchorEl.classList.contains("card") ? r.top - a.top - 16 : r.top - a.top - 26;
  return Math.max(4, Math.round(top));
}
function floatText(anchorEl, txt, cls) {
  if (!anchorEl) return;
  const c = centerOf(anchorEl);
  const f = document.createElement("div"); f.className = "floater " + (cls || ""); f.textContent = txt;
  f.style.left = Math.round(c.x) + "px"; f.style.top = floaterTop(anchorEl) + "px";
  $("app").appendChild(f);
  setTimeout(() => f.remove(), 1100);
}
function floatTextStatic(anchorEl, txt, cls) {
  if (!anchorEl) return;
  const c = centerOf(anchorEl);
  const f = document.createElement("div"); f.className = "floater " + (cls || ""); f.textContent = txt;
  f.style.left = Math.round(c.x + 18) + "px"; f.style.top = floaterTop(anchorEl) + "px";
  f.style.animation = "none"; f.style.opacity = "1";
  $("app").appendChild(f);
}
function burst(anchorEl) {
  if (!anchorEl) return;
  const c = centerOf(anchorEl), colors = ["#ffd76a", "#ff7a6b", "#7ae0ff", "#ffffff"];
  for (let i = 0; i < 9; i++) {
    const s = document.createElement("div"); s.className = "spark";
    s.style.left = c.x + "px"; s.style.top = c.y + "px";
    s.style.background = colors[i % colors.length];
    s.style.setProperty("--sx", Math.round(Math.cos(i * 2.4) * 44) + "px");
    s.style.setProperty("--sy", Math.round(Math.sin(i * 2.4) * 36 - 12) + "px");
    $("app").appendChild(s);
    setTimeout(() => s.remove(), 600);
  }
}
function shakeEl(el) { if (!el) return; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
function hitFlash(el) { if (!el) return; el.classList.remove("hitflash"); void el.offsetWidth; el.classList.add("hitflash"); setTimeout(() => el.classList.remove("hitflash"), 340); }
function fieldEl(m) { return m ? document.querySelector(`.field .card[data-uid="${m.uid}"]`) : null; }

function kwPills(c, opts) {
  const d = c.def, pills = [];
  (d.kw || []).forEach(k => {
    if (k === "Warded") { if (opts.field ? c.ward : true) pills.push(`<span class="kwpill ward">WARDED</span>`); }
    else pills.push(`<span class="kwpill">${k.toUpperCase()}</span>`);
  });
  if (d.lastLight) pills.push(`<span class="kwpill">LAST LIGHT</span>`);
  if (!opts.field && d.spell === "bolt2" && G && G.phase === "you" && G.you.played > 0) pills.push(`<span class="kwpill combo">COMBO +1</span>`);
  return pills.length ? `<div class="kwrow">${pills.join("")}</div>` : `<div class="kwrow"></div>`;
}
function cardHTML(c, opts) {
  opts = opts || {}; const d = c.def;
  const atk = c.atk !== undefined ? c.atk : d.atk, hp = c.hp !== undefined ? c.hp : d.hp;
  const hurt = c.maxHp !== undefined && c.hp < c.maxHp;
  let h = `<div class="cost">${d.cost}</div><div class="suit-ic suit-${d.suit}">${suitIcon(d.suit)}</div>`;
  h += `<div class="art" style="background:${d.art}">${cardArtSVG(d)}${opts.field && c.ward ? `<div class="ward-bubble">${iconShield()}</div>` : ""}</div>`;
  h += `<div class="name">${d.name}</div>`;
  h += kwPills(c, opts);
  h += `<div class="text">${d.text}</div>`;
  if (!opts.field && d.flavor) h += `<div class="flavor">“${d.flavor}”</div>`;
  if (d.kind === "minion") {
    if (opts.field) { const pct = Math.max(0, Math.round(hp / c.maxHp * 100)); h += `<div class="hpbar"><i class="${pct <= 40 ? "low" : ""}" style="width:${pct}%"></i></div>`; }
    h += `<div class="stats"><div class="badge atk">${iconSword()}${atk}</div><div class="badge hp${hurt ? " hurt" : ""}">${iconHeart()}${hp}</div></div>`;
  } else h += `<div class="spell-tag">SPELL</div>`;
  if (opts.sick) h += `<div class="sick-tag">SUMMONING</div>`;
  return h;
}
function renderField(el, p, mine) {
  el.innerHTML = "";
  const targets = validTargets();
  p.field.forEach((m) => {
    const d = document.createElement("div");
    d.className = `card r-${m.def.rarity}`; d.dataset.uid = m.uid;
    const ready = mine && G.phase === "you" && !G.busy && m.canAttack;
    if (ready) d.classList.add("ready");
    if (mine && !m.canAttack && G.phase === "you") d.classList.add("exhausted");
    if (G.armed === m) d.classList.add("armed");
    if (targets.includes(m)) d.classList.add("targetable");
    if (G.kbMode === "target" && targets[G.targetCursor] === m) d.classList.add("kbcursor");
    if (m.uid === G.lastSummonedUid) d.classList.add("summon-pop");
    d.innerHTML = cardHTML(m, { sick: m.sick, field: true });
    d.addEventListener("click", () => onFieldClick(m, mine));
    d.addEventListener("mouseenter", () => { G.arrowTargetUid = targets.includes(m) ? m.uid : G.arrowTargetUid; drawArrow(); });
    el.appendChild(d);
  });
  for (let i = p.field.length; i < MAXFIELD; i++) { const s = document.createElement("div"); s.className = "field-slot"; el.appendChild(s); }
}
function renderOrbs(el, p) {
  el.innerHTML = "";
  for (let i = 0; i < MAXENERGY; i++) { const o = document.createElement("div"); o.className = "orb" + (i < p.energy ? " full" : ""); el.appendChild(o); }
}
function render() {
  if (!G) return;
  const you = G.you, opp = G.opp;
  $("life-you").style.width = Math.max(0, you.life / you.maxLife * 100) + "%";
  $("life-opp").style.width = Math.max(0, opp.life / opp.maxLife * 100) + "%";
  $("life-you").className = "lifefill" + (you.life <= 10 ? " low" : "");
  $("life-opp").className = "lifefill" + (opp.life <= 10 ? " low" : "");
  $("lifenum-you").textContent = Math.max(0, you.life);
  $("lifenum-opp").textContent = Math.max(0, opp.life);
  document.querySelector("#bar-you .lifebadge small").textContent = "/" + you.maxLife;
  document.querySelector("#bar-opp .lifebadge small").textContent = "/" + opp.maxLife;
  $("energy-you").textContent = `${you.energy}/${you.maxEnergy}`;
  $("energy-opp").textContent = `${opp.energy}/${opp.maxEnergy}`;
  renderOrbs($("orbs-you"), you); renderOrbs($("orbs-opp"), opp);
  $("deck-you").textContent = you.deck.length; $("deck-opp").textContent = opp.deck.length;
  $("turn-num").textContent = Math.max(1, G.turn);
  $("streak-num").textContent = G.streak;
  $("vex-cap").textContent = opp.maxLife;
  const oh = $("opp-hand"); oh.innerHTML = "";
  opp.hand.forEach(() => { const b = document.createElement("div"); b.className = "cardback"; b.textContent = "✦"; oh.appendChild(b); });
  const hc = document.createElement("span"); hc.className = "chip"; hc.innerHTML = `HAND <b>${opp.hand.length}</b>`; oh.appendChild(hc);

  renderField($("field-opp"), opp, false);
  renderField($("field-you"), you, true);

  const hand = $("hand"); hand.innerHTML = "";
  you.hand.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = `card r-${c.def.rarity}${c.def.kind === "spell" ? " spell" : ""}`;
    d.dataset.uid = c.uid; d.dataset.hand = i;
    if (G.phase === "you" && !G.busy) { if (i === G.selHand && G.kbMode === "hand") d.classList.add("sel"); if (!canPlay(c, you)) d.classList.add("unplayable"); }
    else if (c.def.cost > you.energy) d.classList.add("unplayable");
    if (c.uid === G.lastDrawnUid) d.classList.add("deal-in");
    d.innerHTML = cardHTML(c);
    d.title = `${c.def.name} — ${c.def.cost} energy`;
    d.addEventListener("click", () => onHandClick(i));
    hand.appendChild(d);
  });

  const banner = $("turn-banner");
  if (G.over) banner.innerHTML = `DUEL OVER<small>STARHARBOR DUEL</small>`;
  else if (G.phase === "you") banner.innerHTML = `YOUR TURN<small>TURN ${G.turn} · STARHARBOR DUEL</small>`;
  else banner.innerHTML = `VEX'S TURN<small>TURN ${G.turn} · HOLD THE DOCKS</small>`;
  if (G.turnBannerTick !== lastBannerTick) { lastBannerTick = G.turnBannerTick; banner.classList.remove("slide"); void banner.offsetWidth; banner.classList.add("slide"); }

  $("btn-end").disabled = !(G.phase === "you" && !G.busy && !G.over);
  const power = $("btn-power");
  const powerReady = G.phase === "you" && !G.busy && !G.over && canUsePower(you);
  power.disabled = !powerReady;
  power.classList.toggle("ready", powerReady);
  power.textContent = you.powerUsed ? "FLARE SPENT" : "LANTERN FLARE · 2";

  const hint = $("hint");
  if (G.pendingPower) { hint.style.display = "block"; hint.textContent = "Lantern Flare — click a minion. Esc cancels."; }
  else if (G.pendingSpell) { hint.style.display = "block"; hint.textContent = `Target for ${G.pendingSpell.def.name} — click it. Esc cancels.`; }
  else if (G.armed) { hint.style.display = "block"; hint.textContent = `${G.armed.def.name} ready — click a target. Esc cancels.`; }
  else hint.style.display = "none";

  $("portrait-opp").classList.toggle("targetable", isHeroTargetable());

  const intent = computeIntent();
  $("intent-dmg").innerHTML = `${intent.dmg || 0}<small>BOARD DMG</small>`;
  $("intent-main").textContent = intent.main;
  $("intent-sub").textContent = intent.sub;
  $("intent-panel").classList.toggle("danger", !!intent.danger);
  drawArrow();
}
function drawArrow() {
  const svg = $("arrow-layer"); if (!svg || !G) return;
  let from = null, color = "#ff9d2e";
  if (G.armed) { const el = fieldEl(G.armed); if (el) { const c = centerOf(el), r = el.getBoundingClientRect(), a = $("app").getBoundingClientRect(); from = { x: c.x, y: r.top - a.top + 30 }; } }
  else if (G.pendingSpell) { const el = document.querySelector(`#hand .card[data-uid="${G.pendingSpell.uid}"]`); if (el) from = centerOf(el); color = "#7dffd4"; }
  else if (G.pendingPower) { from = centerOf($("btn-power")); color = "#7dffd4"; }
  if (!from) { svg.innerHTML = ""; return; }
  let to = null;
  if (G.arrowTargetUid) { const t = [...G.opp.field, ...G.you.field].find(m => m.uid === G.arrowTargetUid); const el = fieldEl(t); if (el) to = centerOf(el); }
  if (!to && G.aimMode === "kb" && G.kbMode === "target") {
    const ts = validTargets();
    if (isHeroTargetable() && G.targetCursor === ts.length) to = centerOf($("portrait-opp"));
    else if (ts[G.targetCursor]) { const el = fieldEl(ts[G.targetCursor]); if (el) to = centerOf(el); }
  }
  if (!to) to = G.mouse || { x: from.x, y: from.y - 120 };
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const hx = to.x - Math.cos(ang) * 40, hy = to.y - Math.sin(ang) * 40;
  const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2);
  svg.innerHTML =
    `<line x1="${from.x}" y1="${from.y}" x2="${hx}" y2="${hy}" stroke="${color}" stroke-width="9" stroke-linecap="round" opacity=".35"/>` +
    `<line x1="${from.x}" y1="${from.y}" x2="${hx}" y2="${hy}" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>` +
    `<polygon points="${to.x},${to.y} ${hx + px * 11},${hy + py * 11} ${hx - px * 11},${hy - py * 11}" fill="${color}"/>` +
    `<circle cx="${from.x}" cy="${from.y}" r="7" fill="${color}"/>`;
}
function renderSuitLegend() {
  $("suit-legend").innerHTML = Object.entries(SUITS).map(([k, v]) =>
    `<div class="suit-row"><span class="suit-ic suit-${k}" style="position:static">${suitIcon(k)}</span>${v.label} <small>· ${v.note}</small></div>`).join("");
}
function showEndScreen(won) {
  $("screen-battle").style.display = "none";
  const end = $("screen-end"); end.style.display = "flex";
  end.className = won ? "win" : "lose";
  $("end-face").innerHTML = portraitSVG(won ? "you" : "vex");
  $("end-face").className = "portrait " + (won ? "you" : "opp");
  const t = $("end-title"); t.textContent = won ? "VICTORY!" : "DEFEAT"; t.className = "end-title " + (won ? "win" : "lose");
  $("end-sub").textContent = won ? "Captain Vex strikes her colors. The harbor lights burn on."
    : "The lanterns gutter out… but the tide always returns. Duel again?";
  $("end-score").innerHTML = `FINAL — YOU <b>${Math.max(0, G.you.life)}</b> · VEX <b>${Math.max(0, G.opp.life)}</b>`;
  const ec = $("end-cards"); ec.innerHTML = "";
  (won ? [["levi", -5], ["rider", 0], ["golem", 5]] : [["warden", -5], ["hound", 0], ["brute", 5]]).forEach(([id, tilt]) => {
    const d = document.createElement("div"); d.className = `card r-${BY_ID[id].rarity}`;
    d.style.setProperty("--tilt", tilt + "deg");
    d.innerHTML = cardHTML({ def: BY_ID[id] }); ec.appendChild(d);
  });
  $("st-turns").textContent = G.turn; $("st-dmg").textContent = G.stats.dmg;
  $("st-cards").textContent = G.stats.cards; $("st-life").textContent = Math.max(0, G.you.life);
  $("end-streak").textContent = won
    ? `WIN STREAK ${G.streak + 1} · REMATCH: VEX AT ${vexMaxLife(G.streak + 1)} LIFE`
    : `STREAK RESET · REMATCH VEX AT ${vexMaxLife(0)} LIFE`;
  $("btn-rematch").textContent = won ? `REMATCH — VEX ${vexMaxLife(G.streak + 1)} LIFE` : "REMATCH";
}
function spawnConfetti() {
  const end = $("screen-end"), colors = ["#ffd76a", "#7dffd4", "#7ae0ff", "#ff9d7a", "#ffffff"];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement("div"); c.className = "confetti";
    c.style.left = (Math.random() * 100) + "%";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (2.2 + Math.random() * 1.6) + "s";
    c.style.animationDelay = (Math.random() * .5) + "s";
    c.style.transform = `rotate(${Math.random() * 180}deg)`;
    end.appendChild(c);
    setTimeout(() => c.remove(), 4500);
  }
}
