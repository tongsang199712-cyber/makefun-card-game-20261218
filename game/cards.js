"use strict";
/* STARHARBOR DUEL — card pool, suits and deck building.
   19 original cards: Guard / Rush / Warded / Last Light minions, combo and
   wave spells. Every card carries rules text (shown in play) and a flavour
   line (shown in hand and on the title screen). */

const SUITS = {
  star:  { label: "Star",  note: "draw & buff" },
  lance: { label: "Lance", note: "strike fast" },
  hull:  { label: "Hull",  note: "hold the line" },
  tide:  { label: "Tide",  note: "heal & sweep" },
};

const POOL = [
  { id:"sprite",  name:"Dock Sprite",      cost:1, atk:2, hp:1, suit:"star",  rarity:"common",    kind:"minion",
    art:"linear-gradient(135deg,#3a6fd8,#7a4fd0)", lastLight:"spark1",
    text:"<span class='kw'>Last Light:</span> deal 1 to the enemy hero.", flavor:"A spark with somewhere to be." },
  { id:"pup",     name:"Hull Pup",         cost:1, atk:1, hp:3, suit:"hull",  rarity:"common",    kind:"minion",
    art:"linear-gradient(135deg,#2e9b7a,#14532d)", kw:["Guard"], lastLight:"pupbuff",
    text:"<span class='kw'>Guard.</span> <span class='kw'>Last Light:</span> a friendly minion +1/+1.", flavor:"Small. Immovable. Proud." },
  { id:"runner",  name:"Spark Runner",     cost:2, atk:3, hp:2, suit:"lance", rarity:"common",    kind:"minion",
    art:"linear-gradient(135deg,#e08a1e,#b03a5b)", kw:["Rush"],
    text:"<span class='kw'>Rush.</span> Attacks the turn it lands.", flavor:"Already gone. Already hit you." },
  { id:"keeper",  name:"Lantern Keeper",   cost:2, atk:2, hp:3, suit:"star",  rarity:"common",    kind:"minion",
    art:"linear-gradient(135deg,#d8a93a,#7a4a12)", lastLight:"heal2",
    text:"<span class='kw'>Last Light:</span> restore 2 life to your hero.", flavor:"Keeps the channel lit, whatever swims in." },
  { id:"brute",   name:"Cargo Brute",      cost:3, atk:4, hp:4, suit:"hull",  rarity:"common",    kind:"minion",
    art:"linear-gradient(135deg,#5b7a99,#24344d)",
    text:"A wall that lifts crates.", flavor:"Lifts crates. Drops raiders." },
  { id:"lancer",  name:"Ion Lancer",       cost:3, atk:4, hp:2, suit:"lance", rarity:"rare",      kind:"minion",
    art:"linear-gradient(135deg,#4db2ff,#1c3d8f)",
    text:"One bright line, straight through.", flavor:"Aim small. Miss never." },
  { id:"warden",  name:"Reef Warden",      cost:3, atk:2, hp:6, suit:"tide",  rarity:"rare",      kind:"minion",
    art:"linear-gradient(135deg,#1e8fa8,#0b3d5e)", kw:["Guard","Warded"],
    text:"<span class='kw'>Guard.</span> <span class='kw'>Warded:</span> shrugs off the first hit.", flavor:"The reef decides who passes." },
  { id:"diver",   name:"Storm Diver",      cost:3, atk:4, hp:3, suit:"tide",  rarity:"rare",      kind:"minion",
    art:"linear-gradient(135deg,#2e7ad8,#123a6e)", onPlay:"dive1",
    text:"<span class='kw'>Dive:</span> deal 1 to the strongest enemy minion.", flavor:"Dives first. Asks the storm later." },
  { id:"adept",   name:"Nebula Adept",     cost:4, atk:4, hp:4, suit:"star",  rarity:"rare",      kind:"minion",
    art:"linear-gradient(135deg,#8a5fd0,#2a1660)", onPlay:"draw1",
    text:"When played, <span class='kw'>draw a card</span>.", flavor:"Reads tomorrow in the nebula." },
  { id:"hound",   name:"Void Hound",       cost:4, atk:5, hp:3, suit:"lance", rarity:"rare",      kind:"minion",
    art:"linear-gradient(135deg,#7a2e6b,#2e0b33)",
    text:"It hunts by the smell of starlight.", flavor:"You will hear it once." },
  { id:"tidecaller", name:"Tidecaller",    cost:4, atk:3, hp:5, suit:"tide",  rarity:"epic",      kind:"minion",
    art:"linear-gradient(135deg,#1ec8a8,#0b4a5e)", onPlay:"tidebuff",
    text:"When played, your other minions gain <span class='kw'>+0/+2</span>.", flavor:"The tide answers in her voice." },
  { id:"golem",   name:"Starforge Golem",  cost:5, atk:6, hp:6, suit:"hull",  rarity:"epic",      kind:"minion",
    art:"linear-gradient(135deg,#c65b12,#5e2408)", kw:["Guard"],
    text:"<span class='kw'>Guard.</span> Forged where the sky caught fire.", flavor:"The docks shake when it stands." },
  { id:"rider",   name:"Comet Rider",      cost:5, atk:6, hp:4, suit:"lance", rarity:"epic",      kind:"minion",
    art:"linear-gradient(135deg,#2ee6c8,#145a9e)", kw:["Rush"],
    text:"<span class='kw'>Rush.</span> Arrives like weather.", flavor:"Six seconds of sky, all hers." },
  { id:"levi",    name:"Harbor Leviathan", cost:6, atk:8, hp:8, suit:"tide",  rarity:"legendary", kind:"minion",
    art:"linear-gradient(135deg,#ffb52e,#8f4a06)", onPlay:"wave2",
    text:"When played, deal <span class='kw'>2</span> to every enemy minion.", flavor:"The harbor itself, surfacing." },
  { id:"bolt",    name:"Pulse Bolt",       cost:1, suit:"lance", rarity:"common", kind:"spell",
    art:"linear-gradient(135deg,#ff5d5d,#7a1020)", spell:"bolt2", target:"any",
    text:"Deal <span class='kw'>2 damage</span> to any target. <span class='kw'>Combo:</span> +1.", flavor:"A heartbeat, weaponised." },
  { id:"mist",    name:"Repair Mist",      cost:2, suit:"tide",  rarity:"common", kind:"spell",
    art:"linear-gradient(135deg,#5dff8a,#14532d)", spell:"heal4",
    text:"Restore <span class='kw'>4 life</span> to your hero.", flavor:"Smells of rain and rivets." },
  { id:"supply",  name:"Supply Drop",      cost:2, suit:"star",  rarity:"common", kind:"spell",
    art:"linear-gradient(135deg,#ffd76a,#9a6a10)", spell:"draw2",
    text:"<span class='kw'>Draw 2 cards</span>.", flavor:"Parachutes optional. Contents guaranteed." },
  { id:"over",    name:"Overcharge",       cost:2, suit:"star",  rarity:"rare",   kind:"spell",
    art:"linear-gradient(135deg,#b06bff,#3a1660)", spell:"buff22", target:"ownMinion",
    text:"Give a friendly minion <span class='kw'>+2/+2</span>.", flavor:"Safety labels are for other harbors." },
  { id:"meteor",  name:"Meteor Call",      cost:4, suit:"lance", rarity:"epic",   kind:"spell",
    art:"linear-gradient(135deg,#ff9d2e,#6e1a06)", spell:"meteor3",
    text:"Deal <span class='kw'>3 damage</span> to every enemy minion.", flavor:"The sky keeps its appointments." },
];

const BY_ID = Object.fromEntries(POOL.map(c => [c.id, c]));

const DECK_LIST = ["sprite","sprite","pup","pup","runner","runner","keeper","bolt","bolt",
  "brute","brute","lancer","warden","diver","supply","mist","adept","hound","over","meteor",
  "tidecaller","golem","rider","levi"];

function buildDeck(rng) {
  const ids = [...DECK_LIST];
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids.map((id, i) => ({ uid: "c" + i + "_" + id + "_" + Math.floor(rng() * 1e6), def: BY_ID[id] }));
}
