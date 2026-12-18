"use strict";
/* STARHARBOR DUEL — original vector art. Every card face, suit mark and hero
   portrait is an inline SVG scene drawn here: silhouettes against the card's
   gradient sky, so each card reads at thumbnail size by shape and colour. */

const INK = "#0a1a33", INK2 = "#12294d", PAPER = "#ffffff", GOLD = "#ffd76a";

function suitIcon(suit) {
  const paths = {
    star:  `<path d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z" fill="#fff"/>`,
    lance: `<path d="M12 2 L20 20 L12 16.5 L4 20 Z" fill="#fff"/>`,
    hull:  `<path d="M12 3 a9 9 0 1 0 0.01 0 M12 7.5 a4.5 4.5 0 1 0 0.01 0" fill="#fff" fill-rule="evenodd"/><rect x="10.8" y="1.5" width="2.4" height="5" rx="1" fill="#fff"/>`,
    tide:  `<path d="M12 2 L21 12 L12 22 L3 12 Z" fill="#fff"/><path d="M12 7 L16.5 12 L12 17 L7.5 12 Z" fill="rgba(10,26,51,.45)"/>`,
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[suit] || paths.star}</svg>`;
}
function iconSword() { return `<svg viewBox="0 0 24 24"><path d="M4 20 L16.5 7.5 M14 4 l6 6 M17 3 l4 4 -3 1 -2 -2 Z M3 17 l4 4 -1.5 1.5 -4 -4 Z" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`; }
function iconHeart() { return `<svg viewBox="0 0 24 24"><path d="M12 20 C5 15 3 11.5 3 8.6 A4.6 4.6 0 0 1 12 6 a4.6 4.6 0 0 1 9 2.6 C21 11.5 19 15 12 20Z" fill="#fff"/></svg>`; }
function iconShield() { return `<svg viewBox="0 0 24 24"><path d="M12 3 L19 5.5 V11 C19 16 16 19.4 12 21 C8 19.4 5 16 5 11 V5.5 Z" fill="#0a3a5e"/></svg>`; }

function stars(n, seed) {
  let s = "", x = seed || 7;
  for (let i = 0; i < n; i++) { x = (x * 37 + 11) % 97; const y = (x * 13) % 30 + 3; s += `<circle cx="${x + 2}" cy="${y}" r="1.1" fill="#fff" opacity=".75"/>`; }
  return s;
}
function waves(y, color) {
  return `<path d="M0 ${y} Q 12 ${y - 5} 25 ${y} T 50 ${y} T 75 ${y} T 100 ${y} V70 H0 Z" fill="${color}"/>`;
}

const CARD_ART = {
  sprite: () => `${stars(5, 3)}<circle cx="50" cy="26" r="17" fill="${GOLD}" opacity=".35"/><path d="M50 8 L55 22 L69 27 L55 32 L50 46 L45 32 L31 27 L45 22 Z" fill="${GOLD}"/><circle cx="50" cy="27" r="4.5" fill="#fff"/><path d="M18 70 V52 h7 v18 M75 70 V52 h7 v18" fill="${INK}"/><path d="M10 52 H90" stroke="${INK}" stroke-width="4"/>${waves(62, "rgba(10,26,51,.55)")}`,
  pup: () => `${stars(3, 9)}<ellipse cx="50" cy="62" rx="30" ry="7" fill="rgba(10,26,51,.5)"/><circle cx="50" cy="36" r="19" fill="${INK}"/><path d="M33 24 q-9 -12 -13 -2 q-3 10 8 14 Z M67 24 q9 -12 13 -2 q3 10 -8 14 Z" fill="${INK}"/><circle cx="43" cy="34" r="3" fill="#fff"/><circle cx="57" cy="34" r="3" fill="#fff"/><ellipse cx="50" cy="43" rx="5" ry="3.6" fill="#fff"/><path d="M50 47 v3 M44 52 q6 4 12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M38 56 q12 6 24 0 l-2 8 h-20 Z" fill="${GOLD}"/>`,
  runner: () => `${stars(4, 5)}<path d="M8 54 L62 20 L56 34 L84 22 L40 52 L46 40 Z" fill="${GOLD}" opacity=".9"/><circle cx="66" cy="30" r="8" fill="${INK}"/><path d="M60 38 q-16 4 -24 16 M64 40 q10 2 18 10 M58 36 q-8 -8 -18 -10" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 62 h72" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-linecap="round"/>`,
  keeper: () => `${stars(6, 13)}<circle cx="50" cy="30" r="21" fill="${GOLD}" opacity=".3"/><path d="M47 70 V34 M53 70 V34" stroke="${INK}" stroke-width="5"/><path d="M38 34 h24 l-3 -12 h-18 Z" fill="${INK}"/><rect x="41" y="24" width="18" height="10" rx="2" fill="${GOLD}"/><circle cx="50" cy="29" r="3.4" fill="#fff"/><path d="M50 8 v4 M30 14 l3 3 M70 14 l-3 3" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>${waves(64, "rgba(10,26,51,.5)")}`,
  brute: () => `${stars(3, 21)}<rect x="34" y="8" width="32" height="24" rx="3" fill="${INK}"/><path d="M34 20 h32 M50 8 v24" stroke="rgba(255,255,255,.35)" stroke-width="2.4"/><circle cx="50" cy="42" r="9" fill="${INK}"/><path d="M30 70 q2 -22 20 -22 q18 0 20 22 Z" fill="${INK}"/><path d="M32 52 q-12 -8 -10 -20 M68 52 q12 -8 10 -20" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="46" cy="41" r="1.8" fill="#fff"/><circle cx="54" cy="41" r="1.8" fill="#fff"/>`,
  lancer: () => `${stars(5, 17)}<path d="M16 62 L78 12 L84 18 L26 66 Z" fill="#eaf6ff"/><path d="M78 12 L92 6 L86 20 Z" fill="${GOLD}"/><path d="M30 54 L44 40" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="38" cy="38" r="8" fill="${INK}"/><path d="M38 46 q-4 12 -12 20 M40 46 q8 8 8 18" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 30 l8 8 M26 22 l6 6" stroke="#bfe9ff" stroke-width="2.4" stroke-linecap="round"/>`,
  warden: () => `${stars(3, 25)}<circle cx="50" cy="34" r="24" fill="rgba(160,225,255,.28)"/><circle cx="50" cy="34" r="24" fill="none" stroke="#bfe9ff" stroke-width="2.4"/><path d="M50 16 L63 21 V33 C63 42 58 48 50 51 C42 48 37 42 37 33 V21 Z" fill="${INK}"/><path d="M44 33 l5 5 8 -10" stroke="#7dffd4" stroke-width="3.4" fill="none" stroke-linecap="round"/>${waves(58, "rgba(10,26,51,.6)")}<path d="M14 62 q4 -10 10 -6 M84 62 q-4 -10 -10 -6" stroke="#ff9d7a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  diver: () => `${stars(4, 29)}<path d="M30 10 q22 6 26 26 l-8 4 q-6 -16 -22 -22 Z" fill="${INK}"/><circle cx="28" cy="12" r="6.5" fill="${INK}"/><path d="M54 36 q12 2 16 12 M52 40 q10 8 10 18" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 52 q30 -8 60 0" stroke="#bfe9ff" stroke-width="3" fill="none"/>${waves(56, "rgba(10,26,51,.55)")}<circle cx="72" cy="50" r="2.4" fill="#fff"/><circle cx="80" cy="44" r="1.8" fill="#fff"/>`,
  adept: () => `${stars(7, 31)}<path d="M66 8 a16 16 0 1 0 10 26 a13 13 0 1 1 -10 -26Z" fill="${GOLD}"/><circle cx="42" cy="34" r="9" fill="${INK}"/><path d="M30 70 q2 -26 12 -28 q10 2 12 28 Z" fill="${INK}"/><path d="M34 28 q8 -12 16 0 l-3 -9 h-10 Z" fill="${INK2}"/><circle cx="42" cy="50" r="5" fill="#b06bff"/><circle cx="42" cy="50" r="9" fill="#b06bff" opacity=".3"/>`,
  hound: () => `${stars(4, 37)}<path d="M28 52 q-4 -26 22 -30 q24 2 24 22 l10 6 q2 6 -6 6 l-12 -2 q-2 10 -12 12 q-18 2 -26 -14Z" fill="${INK}" stroke="#c99aff" stroke-width="1.8"/><path d="M36 26 q-8 -14 -14 -10 q-4 10 8 16 Z" fill="${INK}" stroke="#c99aff" stroke-width="1.4"/><circle cx="52" cy="36" r="4" fill="#ff5d5d"/><circle cx="52" cy="36" r="7" fill="#ff5d5d" opacity=".3"/><path d="M64 50 l4 8 5 -8 M74 51 l3 6" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M24 62 q26 6 52 0" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/>`,
  tidecaller: () => `${stars(4, 41)}<path d="M50 52 a20 20 0 1 1 20 -20 a14 14 0 1 0 -14 14 a8 8 0 1 1 8 -8" fill="none" stroke="#bff5ff" stroke-width="4.4" stroke-linecap="round"/><circle cx="50" cy="52" r="4" fill="#fff"/><path d="M14 64 q18 -8 36 0 t36 0" stroke="rgba(255,255,255,.6)" stroke-width="3.4" fill="none"/>`,
  golem: () => `${stars(3, 43)}<rect x="36" y="14" width="28" height="22" rx="5" fill="${INK}"/><circle cx="44" cy="24" r="2.6" fill="#ffb52e"/><circle cx="56" cy="24" r="2.6" fill="#ffb52e"/><path d="M30 70 V44 q0 -8 10 -8 h20 q10 0 10 8 v26 Z" fill="${INK}"/><path d="M24 70 V48 q0 -6 6 -6 M76 70 V48 q0 -6 -6 -6" stroke="${INK}" stroke-width="8" fill="none"/><circle cx="50" cy="52" r="6" fill="#ffb52e"/><path d="M50 44 v-6 M42 52 h-6 M58 52 h6" stroke="#ffb52e" stroke-width="2.2"/><path d="M38 40 l6 5 M62 40 l-6 5" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`,
  rider: () => `${stars(6, 47)}<path d="M6 58 Q40 30 74 16 L70 27 Q42 41 14 64 Z" fill="#bff5ff" opacity=".9"/><path d="M74 16 l15 -7 -4 13 Z" fill="${GOLD}"/><circle cx="57" cy="23" r="8" fill="${INK}"/><path d="M52 30 q-12 9 -26 12 M58 31 q7 7 7 16 M54 28 q10 -2 16 3" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M50 19 q-12 -7 -24 -5" stroke="#ff7a6b" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="59" cy="22" r="1.8" fill="#fff"/>`,
  levi: () => `${stars(5, 53)}<circle cx="80" cy="14" r="8" fill="#fff2c4"/><path d="M8 52 Q30 22 58 26 Q84 30 90 44 Q70 40 58 46 Q30 56 8 52Z" fill="${INK}"/><path d="M58 26 q4 -12 14 -16 q-2 12 -8 18Z" fill="${INK}"/><circle cx="76" cy="38" r="2.6" fill="#fff"/><path d="M84 46 q6 2 8 6" stroke="#fff" stroke-width="2" fill="none"/>${waves(56, "rgba(10,26,51,.6)")}<path d="M22 62 q6 -5 12 0 M60 64 q6 -5 12 0" stroke="#bfe9ff" stroke-width="2.6" fill="none"/>`,
  bolt: () => `${stars(3, 59)}<path d="M56 4 L30 40 h14 L38 66 L72 28 H56 Z" fill="${GOLD}"/><path d="M56 4 L30 40 h14 L38 66 L72 28 H56 Z" fill="none" stroke="#fff2c4" stroke-width="2"/><circle cx="50" cy="36" r="26" fill="${GOLD}" opacity=".16"/>`,
  mist: () => `${stars(4, 61)}<path d="M24 46 a14 11 0 1 1 8 -20 a16 13 0 1 1 24 6 a12 10 0 1 1 -6 14 Z" fill="rgba(255,255,255,.88)"/><path d="M50 24 v18 M41 33 h18" stroke="#22b84f" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="56" r="2.2" fill="#7dff9a"/><circle cx="68" cy="58" r="2.6" fill="#7dff9a"/><circle cx="52" cy="62" r="1.8" fill="#7dff9a"/>`,
  supply: () => `${stars(3, 67)}<path d="M24 26 a26 18 0 0 1 52 0 Z" fill="#ff7a6b"/><path d="M24 26 L40 46 M76 26 L60 46 M50 10 V46" stroke="rgba(255,255,255,.8)" stroke-width="2.2"/><rect x="38" y="46" width="24" height="18" rx="3" fill="${INK}"/><path d="M38 55 h24 M50 46 v18" stroke="${GOLD}" stroke-width="2.4"/>`,
  over: () => `${stars(5, 71)}<circle cx="50" cy="36" r="17" fill="#b06bff"/><circle cx="50" cy="36" r="24" fill="#b06bff" opacity=".25"/><path d="M50 24 L42 38 h6 L44 50 L60 34 h-7 Z" fill="#fff"/><path d="M24 18 l6 6 M76 18 l-6 6 M50 8 v8" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>`,
  meteor: () => `${stars(5, 73)}<path d="M70 6 L34 44 l10 6 L78 16 Z" fill="#ffb52e" opacity=".85"/><circle cx="32" cy="50" r="11" fill="${INK}"/><circle cx="32" cy="50" r="16" fill="#ff9d2e" opacity=".3"/><path d="M12 66 q20 -10 40 0 t40 0" stroke="#ff9d2e" stroke-width="3.4" fill="none"/><path d="M22 58 l-4 6 M44 60 l2 7" stroke="${GOLD}" stroke-width="2.4" stroke-linecap="round"/>`,
};

function cardArtSVG(def) {
  const scene = CARD_ART[def.id] || CARD_ART.sprite;
  const wash = `<rect width="100" height="70" fill="rgba(255,255,255,.10)"/>
    <circle cx="50" cy="34" r="26" fill="rgba(255,246,216,.30)"/>
    <circle cx="50" cy="34" r="17" fill="rgba(255,255,255,.16)"/>
    <path d="M0 52 Q 25 44 50 50 T 100 48 V70 H0 Z" fill="rgba(255,255,255,.10)"/>`;
  const sheen = `<path d="M0 0 H100 L58 70 H0 Z" fill="rgba(255,255,255,.07)"/>`;
  return `<svg viewBox="0 0 100 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${wash}${scene()}${sheen}</svg>`;
}

function portraitSVG(who) {
  if (who === "vex") return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#5e1630"/><circle cx="50" cy="42" r="30" fill="#ffb37a" opacity=".25"/>
    <circle cx="50" cy="46" r="21" fill="#f2b183"/>
    <path d="M22 38 Q50 14 78 38 L84 30 Q50 6 16 30 Z" fill="#2a1a3e"/><path d="M40 20 h20 l-3 8 h-14 Z" fill="#ffd76a"/>
    <path d="M30 40 h40" stroke="#1a0f2e" stroke-width="3"/><circle cx="41" cy="46" r="7.5" fill="#1a0f2e"/>
    <circle cx="60" cy="46" r="2.6" fill="#1a0f2e"/><path d="M40 60 q10 6 20 -1" stroke="#7a2e1e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M28 100 q4 -24 22 -26 q18 2 22 26 Z" fill="#b03a5b"/><path d="M44 76 h12 l-6 10 Z" fill="#ffd76a"/>
    <circle cx="70" cy="58" r="3" fill="#ffd76a"/></svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#123a6e"/><circle cx="50" cy="42" r="30" fill="#7ae0ff" opacity=".22"/>
    <circle cx="50" cy="46" r="20" fill="#f6c79b"/>
    <path d="M28 44 q-2 -26 22 -28 q24 2 22 28 l-6 -4 q-16 -8 -32 0 Z" fill="#1f6fb8"/>
    <circle cx="42" cy="46" r="2.6" fill="#12294d"/><circle cx="58" cy="46" r="2.6" fill="#12294d"/>
    <path d="M42 59 q8 5 16 0" stroke="#8a4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M26 100 q4 -24 24 -26 q20 2 24 26 Z" fill="#1f6fb8"/>
    <rect x="66" y="64" width="13" height="17" rx="3" fill="#2a1a08"/><rect x="69" y="67" width="7" height="11" rx="2" fill="#ffd76a"/>
    <path d="M44 76 h12 l-6 9 Z" fill="#7ae0ff"/></svg>`;
}

function backdropSVG() {
  const windows = [];
  let wx = 60;
  for (let i = 0; i < 26; i++) { wx += 44 + (i * 37) % 30; windows.push(`<rect x="${wx}" y="${676 + (i * 13) % 18}" width="5" height="7" fill="#ffd76a" opacity="${.45 + (i % 4) * .14}"/>`); }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="108" cy="86" r="52" fill="#fff2c4" opacity=".14"/><circle cx="108" cy="86" r="30" fill="#fff6d8"/>
    <circle cx="122" cy="78" r="26" fill="#0b1d3d"/>
    <path d="M1180 60 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z" fill="#fff" opacity=".85"/>
    <path d="M1040 150 l7 14 14 2 -10 10 2 14 -13 -7 -13 7 2 -14 -10 -10 14 -2 Z" fill="#fff" opacity=".8"/>
    <path d="M240 130 l5 10 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1 Z" fill="#fff" opacity=".7"/>
    <path d="M900 90 q60 26 128 10" stroke="rgba(255,255,255,.5)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M0 668 L90 668 L90 640 L150 640 L150 668 L300 668 L300 628 L360 628 L360 668 L520 668 L520 648 L580 648 L580 668 L760 668 L760 634 L820 634 L820 668 L980 668 L980 644 L1040 644 L1040 668 L1190 668 L1190 638 L1280 638 L1280 800 L0 800 Z" fill="rgba(5,13,32,.82)"/>
    ${windows.join("")}
    <path d="M0 700 Q 200 668 420 692 T 840 688 T 1280 696 V800 H0 Z" fill="rgba(6,16,38,.75)"/>
    <path d="M0 724 Q 220 700 460 720 T 900 716 T 1280 722" stroke="rgba(140,210,255,.28)" stroke-width="3" fill="none"/>
    <path d="M0 752 Q 260 730 520 748 T 1040 744 T 1280 750" stroke="rgba(140,210,255,.16)" stroke-width="3" fill="none"/>
    <g fill="rgba(8,20,44,.9)"><path d="M40 700 L300 700 L268 722 L70 722 Z"/><path d="M980 700 L1240 700 L1210 722 L1010 722 Z"/><rect x="120" y="662" width="8" height="42"/><rect x="1152" y="662" width="8" height="42"/></g>
    <g><circle cx="124" cy="654" r="6" fill="#ffd76a"/><circle cx="124" cy="654" r="15" fill="#ffd76a" opacity=".22"/><circle cx="1156" cy="654" r="6" fill="#ffd76a"/><circle cx="1156" cy="654" r="15" fill="#ffd76a" opacity=".22"/><circle cx="640" cy="690" r="5" fill="#ffd76a" opacity=".9"/><circle cx="640" cy="690" r="12" fill="#ffd76a" opacity=".18"/></g>
    <g fill="#bfe9ff" opacity=".55"><circle cx="200" cy="736" r="2"/><circle cx="430" cy="744" r="2"/><circle cx="700" cy="738" r="2"/><circle cx="950" cy="746" r="2"/><circle cx="1150" cy="734" r="2"/></g>
  </svg>`;
}
