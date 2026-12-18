# makefun-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tongsang199712-cyber/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tongsang199712-cyber/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**STARHARBOR DUEL** — an original card battler. You are the Harbor Ace, keeper of the Lantern Docks, dueling Captain Vex across a starlit harbor table. Energy grows from 1 to 6 each turn; spend it on 19 original cards — Guard minions that must be attacked first, Rush minions that strike the turn they land, Warded minions that shrug off the first hit, Last Light effects that fire as minions sink, a Tidecaller that toughens your whole line, a Harbor Leviathan whose arrival sends a wave through the enemy line, and five spells from a combo-charged Pulse Bolt to Meteor Call. Your Lantern Flare hero power (2 energy, once a turn) pings a minion, and Vex telegraphs her next strike in the Intent panel — read it and counter it. Bring Vex from 30 life to zero before she sinks you; win, then rematch her at 35, 40 and 45 life up the streak ladder. An empty deck burns.

- **Readable table:** both heroes' portraits, life bars and big life badges, energy orbs, deck counts, Vex's face-down hand, a full 4×4 field, and big ATK/HP badges with cost gems and suit marks (Star ✦, Lance ▲, Hull ●, Tide ◆ — told apart by colour and shape) on every card. Every card face is an original SVG scene: the Leviathan breaching, the Golem's forge-heart, the Warden's ward bubble.
- **Real duel loop:** draw → play cards for energy → click a glowing minion and aim the targeting arrow → Vex answers with her own plays, hero power and attacks. Victory and defeat screens tally turns, damage dealt, cards played and life left, and offer the rematch ladder.
- **Feel:** attack lunges, ward pops, damage floaters and spark bursts, summon pops, a dealt hand with weight, confetti on victory, a running battle log, a moonlit harbor backdrop and procedural WebAudio sound (draw, play, clash, ward, heal, win/lose jingles; M mutes).
- **Controls:** mouse throughout; keyboard ←/→ choose a card, Enter plays or confirms a target, Tab picks an attacker, H fires the hero power, E ends the turn, Esc cancels, 1–7 plays a hand card.
- **Deterministic:** every duel is seeded (`?seed=<text>`); screenshot scenes at `?shot=battle|title|victory|defeat`.
- **Structure:** `game/` splits into one-job files — `cards.js` (pool & decks), `art.js` (SVG card scenes & portraits), `audio.js` (synth SFX), `engine.js` (rules, combat, intent), `ai.js` (Captain Vex), `render.js` (table, arrow, floaters), `main.js` (input & scenes), `style.css`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: the game is static files under `game/`.

Hand the entry in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests: `node selftest.mjs` (headless-Chrome click-through + screenshots; needs `node serve.ts --port 8080` running).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3gwxxc2m&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
