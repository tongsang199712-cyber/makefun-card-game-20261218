// Self-test for STARHARBOR DUEL: drives the real game in headless Chromium
// over CDP. Captures the four staged screenshots (shots.json) at 1280x800,
// then plays a full duel with real mouse clicks — start, play cards, attack,
// end turn — until victory or defeat, asserting visible state at each step
// and that no console error ever fires. Exits 1 on any failure.
//
// Usage: node serve.ts --port 8080 &  node selftest.mjs

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';

const SHELL = `${homedir()}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const BASE = 'http://127.0.0.1:8080';
const SHOT_DIR = new URL('./screenshots', import.meta.url).pathname;
const SHOTS = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));

const failures = [], notes = [];
function check(name, ok, detail = '') {
  if (ok) notes.push(`ok: ${name}${detail ? ` (${detail})` : ''}`);
  else failures.push(`FAIL: ${name}${detail ? ` (${detail})` : ''}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(SHOT_DIR, { recursive: true });

const chrome = spawn(SHELL, [
  '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--window-size=1280,800', '--remote-debugging-port=9229', '--user-data-dir=/tmp/starharbor-cdp-profile',
  'about:blank',
], { stdio: 'ignore' });

async function getTarget() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch('http://127.0.0.1:9229/json');
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('CDP did not come up');
}

let id = 0; const pending = new Map(); const consoleErrors = [];
let ws;
async function connect(url) {
  ws = new WebSocket(url);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) { pending.get(data.id)(data); pending.delete(data.id); }
    if (data.method === 'Runtime.exceptionThrown') consoleErrors.push('exception: ' + (data.params?.exceptionDetails?.text || ''));
    if (data.method === 'Runtime.consoleAPICalled' && data.params?.type === 'error') consoleErrors.push('console: ' + JSON.stringify(data.params.args?.map(a => a.value ?? a.description)));
    if (data.method === 'Log.entryAdded' && data.params?.entry?.level === 'error') consoleErrors.push('log: ' + data.params.entry.text);
  };
}
function send(method, params = {}) {
  return new Promise((resolve) => { const i = ++id; pending.set(i, resolve); ws.send(JSON.stringify({ id: i, method, params })); });
}
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
}
async function nav(url) {
  await send('Page.navigate', { url });
  await sleep(700);
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
  const buf = Buffer.from(r.result.data, 'base64');
  writeFileSync(`${SHOT_DIR}/${name}`, buf);
  return buf.length;
}
async function clickSel(sel) {
  const pt = await ev(`(()=>{ const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`);
  if (!pt) return false;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(180);
  return true;
}
async function state() { return ev('window.__game && window.__game.state()'); }

try {
  const target = await getTarget();
  await connect(target.webSocketDebuggerUrl);
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  // 1) staged screenshots
  for (const s of SHOTS) {
    await nav(BASE + '/' + s.query);
    const st = await state();
    check(`shot ${s.name} loaded`, !!st, JSON.stringify(st).slice(0, 120));
    const bytes = await shot(s.name);
    check(`shot ${s.name} size`, bytes > 8000 && bytes <= 262144, `${bytes} bytes`);
  }
  // battle shot sanity: values visible in DOM
  await nav(BASE + '/?shot=battle&seed=starharbor-1');
  const dom = await ev(`({ hand: document.querySelectorAll('#hand .card').length, youField: document.querySelectorAll('#field-you .card').length, oppField: document.querySelectorAll('#field-opp .card').length, backs: document.querySelectorAll('.cardback').length, lifeYou: document.getElementById('lifenum-you').textContent, lifeOpp: document.getElementById('lifenum-opp').textContent, atk: document.querySelector('#field-you .badge.atk')?.textContent })`);
  check('battle scene: hand+fields+backs rendered', dom.hand === 5 && dom.youField === 4 && dom.oppField === 4 && dom.backs === 4, JSON.stringify(dom));
  check('battle scene: life totals visible', dom.lifeYou.includes('22') && dom.lifeOpp.includes('17'), JSON.stringify(dom));
  const staged = await state();
  check('battle scene: lancer armed, intent shown', staged.armed === true && staged.intent.length > 8, JSON.stringify(staged).slice(0, 200));
  const arrow = await ev(`document.getElementById('arrow-layer').innerHTML.length`);
  check('battle scene: targeting arrow drawn', arrow > 50, `arrow svg ${arrow} chars`);

  // 2) full duel with real clicks, greedy autoplayer
  await nav(BASE + '/?seed=selftest-duel');
  check('title visible', await ev(`document.getElementById('screen-title').style.display !== 'none' && document.querySelector('.logo').textContent.includes('STARHARBOR')`));
  await clickSel('#btn-start');
  let st = await state();
  check('duel started', st.phase === 'you' && st.you.hand.length >= 4, JSON.stringify(st).slice(0, 160));

  let turns = 0, plays = 0, attacks = 0, powers = 0;
  while (turns < 40) {
    st = await state();
    if (st.over) break;
    if (st.phase !== 'you' || st.busy) { await sleep(400); continue; }
    turns++;
    // play every affordable card (re-read state each time; targeted spells aim at best target)
    for (let k = 0; k < 8; k++) {
      st = await state(); if (st.over || st.phase !== 'you') break;
      const idx = await ev(`(()=>{ const s=window.__game.state(); return -1; })()`);
      // find a playable hand card via DOM: not .unplayable
      const playable = await ev(`(()=>{ const cards=[...document.querySelectorAll('#hand .card')]; const i=cards.findIndex(c=>!c.classList.contains('unplayable')); return i; })()`);
      if (playable < 0) break;
      const before = (await state()).you.hand.length;
      await clickSel(`#hand .card:nth-child(${playable + 1})`);
      st = await state();
      if (st.pending) {
        // targeted spell: click first targetable enemy field card, else hero, else own field
        const t = await ev(`(()=>{ const t=document.querySelector('#field-opp .card.targetable'); if(t) return '#field-opp .card.targetable'; const o=document.querySelector('#field-you .card.targetable'); if(o) return '#field-you .card.targetable'; return '#portrait-opp'; })()`);
        await clickSel(t);
        st = await state();
      }
      if (st.you.hand.length < before) plays++;
      else break; // could not play (e.g. field full / no target) — stop trying this turn
      await sleep(150);
    }
    // hero power: Lantern Flare a targetable minion when ready
    st = await state();
    if (!st.over && st.phase === 'you' && st.you.powerReady) {
      await clickSel('#btn-power');
      st = await state();
      if (st.pendingPower) {
        const t = await ev(`(()=>{ const t=document.querySelector('#field-opp .card.targetable'); if(t) return '#field-opp .card.targetable'; const o=document.querySelector('#field-you .card.targetable'); return o ? '#field-you .card.targetable' : null; })()`);
        if (t) { await clickSel(t); powers++; }
      }
    }
    // attack with every ready minion: arm it, then click a target (guard first via .targetable, else hero)
    for (let k = 0; k < 6; k++) {
      st = await state(); if (st.over || st.phase !== 'you') break;
      const readyIdx = st.you.field.findIndex(m => m.canAttack);
      if (readyIdx < 0) break;
      await clickSel(`#field-you .card:nth-child(${readyIdx + 1})`);
      st = await state();
      if (!st.armed) break;
      const t = await ev(`(()=>{ const t=document.querySelector('#field-opp .card.targetable'); return t ? '#field-opp .card.targetable' : '#portrait-opp'; })()`);
      await clickSel(t);
      attacks++;
      await sleep(420);
    }
    st = await state(); if (st.over) break;
    await clickSel('#btn-end');
    await sleep(600);
    // wait for AI to finish
    for (let w = 0; w < 40; w++) { st = await state(); if (st.over || (st.phase === 'you' && !st.busy)) break; await sleep(300); }
  }
  st = await state();
  check('duel reached an ending', st.over === true, `turns=${st.turn} you=${st.you.life} opp=${st.opp.life} plays=${plays} attacks=${attacks}`);
  check('cards were played', plays >= 3, `plays=${plays}`);
  check('attacks happened', attacks >= 1, `attacks=${attacks}`);
  check('hero power used', powers >= 1, `powers=${powers}`);
  const endVisible = await ev(`document.getElementById('screen-end').style.display === 'flex' && document.getElementById('end-title').textContent.length > 3`);
  check('end screen shown', endVisible === true, await ev(`document.getElementById('end-title').textContent`));
  const endBytes = await shot('../proof-end.jpg').catch(() => 0);
  notes.push(`end screen: ${await ev(`document.getElementById('end-title').textContent`)} after ${st.turn} turns, you ${st.you.life} HP vs Vex ${st.opp.life} HP, ${plays} cards played, ${attacks} attacks (proof shot ${endBytes} bytes, removed before submit)`);
  // keyboard path: play again via Enter, then arrows + Enter + E
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(500);
  st = await state();
  check('Enter restarts duel', st.phase === 'you' && !st.over, JSON.stringify(st).slice(0, 120));
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 });
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'e', code: 'KeyE', windowsVirtualKeyCode: 69 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'e', code: 'KeyE', windowsVirtualKeyCode: 69 });
  await sleep(2500);
  st = await state();
  check('keyboard E ends turn (AI replied)', st.turn >= 2 || st.over, `turn=${st.turn}`);

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 300));
} catch (err) {
  failures.push('EXCEPTION: ' + err.message);
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
}
for (const n of notes) console.log(n);
for (const f of failures) console.log(f);
console.log(failures.length ? `SELFTEST FAILED (${failures.length})` : 'SELFTEST PASSED');
process.exit(failures.length ? 1 : 0);
