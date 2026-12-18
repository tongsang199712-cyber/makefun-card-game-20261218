# makefun-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tongsang199712-cyber/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tongsang199712-cyber/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**STARHARBOR DUEL** — an original card battler. You are the Harbor Ace, keeper of the Lantern Docks, dueling Captain Vex across a starlit harbor table. Energy grows from 1 to 6 each turn; spend it on 17 original cards — Guard minions that must be attacked first, Rush minions that strike the turn they land, a Nebula Adept that draws, a Harbor Leviathan whose arrival sends a wave through the enemy line, and five spells from Pulse Bolt to Meteor Call. Bring Vex from 30 life to zero before she sinks you; an empty deck burns.

- **Readable table:** both heroes' life bars, energy orbs, deck counts, Vex's face-down hand, and big ATK/HP badges with cost gems and suit marks (✦ ▲ ● ◆) on every card.
- **Real duel loop:** draw → play cards for energy → click a glowing minion, then its target → Vex answers with her own plays and attacks. Victory and defeat screens tally turns, damage dealt, cards played and life left.
- **Feel:** fanned hand with hover lift, damage floaters, hit shake, a running battle log, starfield table and procedural WebAudio sound (draw, play, clash, heal, win/lose jingles; M mutes).
- **Controls:** mouse throughout; keyboard ←/→ choose a card, Enter plays or confirms a target, Tab picks an attacker, E ends the turn, Esc cancels, 1–7 plays a hand card.
- **Deterministic:** every duel is seeded (`?seed=<text>`); screenshot scenes at `?shot=title|battle|victory|defeat`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: the game is one static file under `game/`.

Hand the entry in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Tests: `node selftest.mjs` (headless-Chrome click-through + screenshots; needs `node serve.ts --port 8080` running).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3gwxxc2m&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
