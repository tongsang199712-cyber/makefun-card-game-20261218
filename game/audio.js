"use strict";
/* STARHARBOR DUEL — procedural WebAudio sound. No audio files: every effect
   is a tiny oscillator sweep, so the game stays silent-file-free offline. */

let AC = null, muted = false;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}
function tone(f0, f1, dur, type, vol, when) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + (when || 0);
  const o = c.createOscillator(), g = c.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(vol || .12, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + .02);
}
const SFX = {
  draw()  { tone(520, 760, .09, "sine", .07); },
  play()  { tone(180, 90, .12, "triangle", .16); tone(660, 880, .08, "sine", .06, .02); },
  hit()   { tone(300, 70, .16, "sawtooth", .12); },
  hurt()  { tone(140, 60, .2, "square", .1); },
  heal()  { tone(523, 784, .18, "sine", .1); tone(784, 1046, .16, "sine", .07, .08); },
  spell() { tone(880, 320, .22, "triangle", .12); },
  ward()  { tone(1046, 1568, .14, "sine", .1); tone(1568, 2093, .12, "sine", .06, .06); },
  death() { tone(220, 55, .28, "triangle", .12); },
  power() { tone(740, 1180, .12, "triangle", .11); },
  turn()  { tone(440, 660, .1, "sine", .07); },
  win()   { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .24, "triangle", .13, i * .11)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, f * .94, .28, "triangle", .12, i * .14)); },
  click() { tone(700, 700, .04, "sine", .05); },
};
function toggleMute() {
  muted = !muted;
  document.getElementById("mute").textContent = muted ? "SOUND OFF" : "SOUND ON";
  if (!muted) SFX.click();
}
