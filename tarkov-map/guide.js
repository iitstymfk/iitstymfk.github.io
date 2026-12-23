'use strict';
/* Tarkov Guide (mobile). Reads guide-data.json (built by tools/build_guide_data.py from tarkov.dev's JSON API). No libraries. */
const $ = s => document.querySelector(s);
const view = $('#view');
const LS = { get(k, d) { try { const v = localStorage.getItem('tg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('tg_' + k, JSON.stringify(v)); } catch {} } };
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const rub = n => n == null ? '-' : (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n.toLocaleString()) + ' \u20bd';
const mapUrl = (k, x, z) => 'index.html#' + k + (x != null ? `@${Math.round(x)},${Math.round(z)},` : '');
const icon = id => 'https://assets.tarkov.dev/' + id + '-icon.webp';
const TCOL = ['var(--accent)', 'var(--info)', '#ffc857', 'var(--accent2)', '#b58be0', '#e0894a', '#4fc3b0', '#d77fae', '#9aa0a6', '#c6d26a'];
const tcol = i => i < 0 ? 'var(--line)' : TCOL[i % TCOL.length];
let D = null, MAPNAME = {}, QID = {};
/* ---------------- themes ---------------- */
const THEMES = {
  neon: ['Neon Purple', { bg: '#0b0618', bg2: '#140a26', panel: '#1b1033', panel2: '#261745', line: '#3b2a62', fg: '#f6f0ff', mute: '#b9a9d6', accent: '#ff7eb6', accent2: '#3ddc97', info: '#9d8bff', glow1: '#ff4fa338', glow2: '#39ff8822' }],
  mint: ['Mint Night', { bg: '#071410', bg2: '#0c1f1a', panel: '#10261f', panel2: '#173429', line: '#285243', fg: '#eafff4', mute: '#9fcdb8', accent: '#39ff88', accent2: '#39ff88', info: '#5ad7ff', glow1: '#39ff8826', glow2: '#5ad7ff1c' }],
  ocean: ['Midnight Blue', { bg: '#060b18', bg2: '#0a1530', panel: '#0f1a33', panel2: '#17274a', line: '#27407a', fg: '#eaf2ff', mute: '#9db4de', accent: '#5ab0ff', accent2: '#4de3c0', info: '#a78bfa', glow1: '#2f6bff30', glow2: '#00d4ff1c' }],
  ember: ['Ember', { bg: '#0d0907', bg2: '#1a100c', panel: '#1f1511', panel2: '#2b1d17', line: '#4a342b', fg: '#fff3ea', mute: '#cfae9b', accent: '#ff8a3d', accent2: '#7bd88f', info: '#ffc857', glow1: '#ff6a0030', glow2: '#ff2d5522' }],
  field: ['Classic Field', { bg: '#0b0d0a', bg2: '#10130f', panel: '#151a13', panel2: '#1c231a', line: '#2b3527', fg: '#e4e7da', mute: '#8e9884', accent: '#d2a94a', accent2: '#7fb35a', info: '#5aa9d6', glow1: '#1d241855', glow2: '#00000000' }],
};
let themeKey = LS.get('theme', 'neon'); if (!THEMES[themeKey]) themeKey = 'neon';
function applyTheme(k) {
  themeKey = k; LS.set('theme', k);
  const st = document.documentElement.style; for (const [n, v] of Object.entries(THEMES[k][1])) st.setProperty('--' + n, v);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = THEMES[k][1].bg2;
}
applyTheme(themeKey);
function themeCard() {
  return h('div', { class: 'card flat', style: '--c:var(--accent)' }, h('div', { class: 'pad' }, h('b', { text: '\ud83c\udfa8 Theme' }), h('p', { class: 'sum', text: 'Pick a look. It is saved on this device.' }),
    h('div', { class: 'themes' }, Object.entries(THEMES).map(([k, [name, c]]) => h('button', { class: 'theme' + (k === themeKey ? ' on' : ''), onclick: () => { applyTheme(k); render(); }, style: `background:${c.panel};color:${c.fg};border-color:${k === themeKey ? c.accent : c.line}` },
      h('b', { text: name }), h('span', { class: 'sw' }, [c.bg, c.panel2, c.accent, c.accent2, c.info].map(x => h('i', { style: 'background:' + x }))))))));
}
const done = new Set(LS.get('done', []));
const act = new Set(LS.get('act', []));
const saveAct = () => { LS.set('act', [...act]); kitPush(); };
const saveDone = () => { let ch = false; done.forEach(i => { if (act.delete(i)) ch = true; }); if (ch) saveAct(); LS.set('done', [...done]); kitPush(); };
let myLvl = LS.get('lvl', 1);
const lvlBox = $('#myLvl'); lvlBox.value = myLvl;
function setLvl(v) { myLvl = Math.max(1, Math.min(79, Math.round(+v) || 1)); lvlBox.value = myLvl; LS.set('lvl', myLvl); if (D && ['home', 'quests'].includes(tab)) render(); }
lvlBox.addEventListener('change', () => setLvl(lvlBox.value));
$('#lvlDown').addEventListener('click', () => setLvl(myLvl - 1)); $('#lvlUp').addEventListener('click', () => setLvl(myLvl + 1));
const TYPE = { visit: ['go', 'Go to'], shoot: ['kill', 'Kill'], findItem: ['find', 'Find'], giveItem: ['hand', 'Hand over'], plantItem: ['visit', 'Plant'], findQuestItem: ['find', 'Find'], giveQuestItem: ['hand', 'Hand over'], extract: ['visit', 'Extract'], mark: ['visit', 'Mark'], buildWeapon: ['find', 'Build'], plantQuestItem: ['visit', 'Plant'], traderLevel: ['hand', 'Trader'], taskStatus: ['hand', 'Quest'], useItem: ['find', 'Use'], skill: ['find', 'Skill'], sellItem: ['hand', 'Sell'], experience: ['find', 'Condition'], globalVariable: ['hand', 'Rule'], traderStanding: ['hand', 'Reputation'], dialogue: ['go', 'Talk to'] };
const cv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#9d8bff';
const sec = t => h('h2', { class: 'sec', text: t });

/* ---------------- quests ---------------- */
const plan = new Set(LS.get('plan', [])); const savePlan = () => { LS.set('plan', [...plan]); kitPush(); };
let PMAP = '';

function chainOf(id, seen = new Set()) { if (seen.has(id) || !QID[id]) return seen; seen.add(id); QID[id].pre.forEach(p => chainOf(p, seen)); return seen; }
function markMany(ids, on) { ids.forEach(i => on ? done.add(i) : done.delete(i)); saveDone(); render(); }

const QS = { q: '', map: '', tr: -1, avail: false, kappa: false, hideDone: false, n: 30 };
const questAvailable = q => !done.has(q.id) && q.l <= myLvl && q.pre.every(p => done.has(p));
function qStatus(q) {
  if (done.has(q.id)) return ['Done', 'ok'];
  if (q.l > myLvl) return ['Level ' + q.l, 'no'];
  if (!q.pre.every(p => done.has(p))) return ['Locked', 'no'];
  return ['Available', 'ok'];
}
function questCard(q) {
  const tr = D.traders[q.t], c = tcol(q.t);
  const [st, stc] = qStatus(q);
  const qmaps = [...new Set(q.ob.flatMap(o => o.m || []))];
  const obj = q.ob.map(o => {
    const [cls, lab] = TYPE[o.t] || ['', o.t];
    const where = (o.p || []).map(([m, x, z]) => h('a', { class: 'go', href: mapUrl(m, x, z), text: 'Show on ' + (MAPNAME[m] || m) }));
    const maps = (!o.p && o.m || []).map(m => h('a', { class: 'go', href: mapUrl(m), text: 'Open ' + (MAPNAME[m] || m) }));
    return h('li', { class: o.o ? 'opt' : '' }, h('span', { class: 'ty ' + cls, text: lab }), (o.o ? '(optional) ' : '') + (o.d || o.t) + (o.fir ? ' (found in raid)' : ''), h('div', null, where, maps));
  });
  const pre = q.pre.map(p => QID[p]).filter(Boolean).map(p => h('span', { class: 'tag ' + (done.has(p.id) ? 'ok' : 'no'), text: (done.has(p.id) ? '\u2713 ' : '') + p.n }));
  const rw = q.rw, chips = [];
  if (rw.xp) chips.push(h('span', null, rw.xp.toLocaleString() + ' XP'));
  for (const [t, v] of rw.rep) chips.push(h('span', null, (v >= 0 ? '+' : '') + v + ' ' + t + ' rep'));
  for (const [n, cnt, id] of rw.it) chips.push(h('span', null, id ? h('img', { src: icon(id), alt: '', loading: 'lazy' }) : null, (cnt > 1 ? cnt.toLocaleString() + ' \u00d7 ' : '') + n));
  for (const u of rw.un) chips.push(h('span', null, '\ud83d\udd13 ' + u));
  const card = h('div', { class: 'card' + (done.has(q.id) ? ' done' : ''), style: '--c:' + c },
    h('div', { class: 'hd', onclick: e => { if (!e.target.closest('.tick')) card.classList.toggle('open'); } },
      h('div', { class: 'tick', role: 'checkbox', 'aria-label': 'Quest done', onclick: () => { done.has(q.id) ? done.delete(q.id) : done.add(q.id); saveDone(); render(); } }, '\u2713'),
      tr && tr.img ? h('img', { class: 'av', src: tr.img, alt: '', loading: 'lazy' }) : null,
      h('div', { class: 't' }, h('b', { text: q.n }), h('small', { text: (tr ? tr.n : '?') + ' \u00b7 ' + (q.l > 1 ? 'level ' + q.l : 'any level') + (q.fac ? ' \u00b7 ' + q.fac : '') }),
        h('div', null, h('span', { class: 'tag ' + stc, text: st }), q.k ? h('span', { class: 'tag k', text: 'Kappa' }) : null, q.lk ? h('span', { class: 'tag lk', text: 'Lightkeeper' }) : null,
          qmaps.slice(0, 3).map(m => h('span', { class: 'tag map', text: MAPNAME[m] || m })))),
      (tab === 'now' && NMODE === 'add') ? h('button', { class: 'pbtn' + (act.has(q.id) ? ' on' : ''), text: act.has(q.id) ? '\u2713 Doing' : 'I have this', onclick: e => { e.stopPropagation(); act.has(q.id) ? act.delete(q.id) : act.add(q.id); saveAct(); e.target.className = 'pbtn' + (act.has(q.id) ? ' on' : ''); e.target.textContent = act.has(q.id) ? '\u2713 Doing' : 'I have this'; } })
      : h('button', { class: 'pbtn' + (plan.has(q.id) ? ' on' : ''), text: plan.has(q.id) ? '\u2713 Raid' : '+ Raid', onclick: e => { e.stopPropagation(); plan.has(q.id) ? plan.delete(q.id) : plan.add(q.id); savePlan(); e.target.className = 'pbtn' + (plan.has(q.id) ? ' on' : ''); e.target.textContent = plan.has(q.id) ? '\u2713 Raid' : '+ Raid'; planBar(); } }),
      h('span', { class: 'arrow', text: '\u25b8' })),
    h('div', { class: 'bd' },
      h('h4', { text: 'Objectives' }), h('ul', null, obj),
      pre.length ? [h('h4', { text: 'Do these first' }), h('div', null, pre)] : null,
      q.keys.length ? [h('h4', { text: 'Keys that help' }), h('div', null, q.keys.map(k => h('span', { class: 'tag', text: '\ud83d\udddd ' + k })))] : null,
      chips.length ? [h('h4', { text: 'Rewards' }), h('div', { class: 'rwd' }, chips)] : null,
      (() => { const ch = [...chainOf(q.id)], left = ch.filter(i => !done.has(i)).length; return left > 1 ? h('p', null, h('button', { class: 'go', text: 'Catch up: mark this + ' + (left - 1) + ' required before it as done', onclick: () => { if (confirm('Mark ' + left + ' quests as done (this one and everything needed before it)?')) markMany(ch, true); } })) : null; })(),
      q.wiki ? h('p', null, h('a', { class: 'go', href: q.wiki, target: '_blank', rel: 'noopener', text: 'Wiki page' })) : null));
  return card;
}
const chip = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: fn });
function filteredQuests() {
  const f = QS.q.trim().toLowerCase();
  return D.quests.filter(q => (QS.tr < 0 || q.t === QS.tr) && (!QS.map || q.ob.some(o => (o.m || []).includes(QS.map))) && (!f || q.n.toLowerCase().includes(f) || q.ob.some(o => (o.d || '').toLowerCase().includes(f))) &&
    (!QS.kappa || q.k) && (!QS.hideDone || !done.has(q.id)) && (!QS.avail || questAvailable(q))).sort((a, b) => a.l - b.l || a.n.localeCompare(b.n));
}
function renderQuests() {
  view.append(h('div', { class: 'seg' }, h('button', { text: 'Objectives now', onclick: () => go('now') }), h('button', { class: 'on', text: 'All quests' })));
  const nDone = D.quests.filter(q => done.has(q.id)).length;
  const search = h('input', { type: 'search', placeholder: 'Search quests, bosses, items, maps\u2026', value: QS.q, autocomplete: 'off', oninput: e => { QS.q = e.target.value; QS.n = 30; renderList(); } });
  const bar = h('div', { class: 'bar' }, search,
    h('div', { class: 'chips' }, chip('All', QS.tr < 0, () => { QS.tr = -1; QS.n = 30; render(); }),
      D.traders.map((t, i) => D.quests.some(q => q.t === i) ? chip(t.n, QS.tr === i, () => { QS.tr = i; QS.n = 30; render(); }) : null)),
    h('div', { class: 'chips' }, chip('Available to me', QS.avail, () => { QS.avail = !QS.avail; QS.n = 30; render(); }), chip('Kappa', QS.kappa, () => { QS.kappa = !QS.kappa; QS.n = 30; render(); }),
      chip('Hide done', QS.hideDone, () => { QS.hideDone = !QS.hideDone; QS.n = 30; render(); })));
  const msel = h('select', { onchange: e => { QS.map = e.target.value; QS.n = 30; render(); } }, h('option', { value: '', text: 'All maps' }), D.maps.filter(m => m.ex.length).map(m => h('option', { value: m.k, text: m.n, selected: m.k === QS.map })));
  bar.insertBefore(msel, bar.children[1]);
  if (QS.map) {
    const avail = D.quests.filter(q => questAvailable(q) && q.ob.some(o => !o.o && (o.m || []).includes(QS.map))), unf = D.quests.filter(q => !done.has(q.id) && q.ob.some(o => !o.o && (o.m || []).includes(QS.map)));
    bar.append(h('div', { class: 'warn' }, 'Raid on ' + (MAPNAME[QS.map] || QS.map) + ': ', h('button', { class: 'go', text: `Add the ${avail.length} I can do now`, onclick: () => { avail.forEach(q => plan.add(q.id)); savePlan(); PMAP = QS.map; go('plan'); } }),
      h('button', { class: 'go', text: `Add all ${unf.length} unfinished`, onclick: () => { unf.forEach(q => plan.add(q.id)); savePlan(); PMAP = QS.map; go('plan'); } })));
  }
  if (QS.tr >= 0) {
    const t = D.traders[QS.tr], lv = h('input', { type: 'number', inputmode: 'numeric', min: 1, max: 79, value: myLvl, style: 'width:64px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px;text-align:center' });
    bar.append(h('div', { class: 'warn' }, 'Catch up ' + t.n + ': mark every quest up to level ', lv, ' as done (with what they need) ',
      h('button', { class: 'go', text: 'Mark done', onclick: () => { const L = +lv.value || 1, ids = new Set(); D.quests.filter(q => q.t === QS.tr && q.l <= L).forEach(q => chainOf(q.id, ids)); if (confirm('Mark ' + ids.size + ' quests as done?')) markMany([...ids], true); } }),
      h('button', { class: 'go', text: 'Clear all ' + t.n, onclick: () => { const ids = D.quests.filter(q => q.t === QS.tr).map(q => q.id); if (confirm('Untick all ' + ids.length + ' ' + t.n + ' quests?')) markMany(ids, false); } })));
  }
  const box = h('div');
  function renderList() {
    box.textContent = '';
    const list = filteredQuests();
    box.append(h('div', { class: 'sum', text: `${list.length} quest${list.length === 1 ? '' : 's'} \u00b7 ${nDone} of ${D.quests.length} done \u00b7 tick the box when you finish one` }));
    if (!list.length) box.append(h('p', { class: 'empty', text: 'No quests match.' }));
    for (const q of list.slice(0, QS.n)) box.append(questCard(q));
    if (list.length > QS.n) box.append(h('button', { class: 'more', text: `Show more (${list.length - QS.n} left)`, onclick: () => { QS.n += 40; renderList(); } }));
  }
  view.append(bar, box); renderList();
}

/* ---------------- home ---------------- */
function ring(frac) {
  const C = 2 * Math.PI * 38, NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 92 92');
  const mk = (cls, d) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', cls); c.setAttribute('cx', 46); c.setAttribute('cy', 46); c.setAttribute('r', 38); if (d) c.setAttribute('stroke-dasharray', d); return c; };
  s.append(mk('bg'), mk('fg', (Math.max(frac * C, 0.01)).toFixed(2) + ' ' + C.toFixed(1))); return s;
}
const TILE = { maps: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', ammo: 'M9 3h6l1 6v12H8V9zM8 9h8', items: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6', traders: 'M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6', hideout: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-5h4v5', keys: 'M14 10a4 4 0 1 0-3.9 4L4 20v2h3v-2h2v-2h2l1.5-1.5' };
function tile(label, path, fn) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); s.append(p); return h('div', { class: 'tile', onclick: fn }, s, label); }
function renderHome() {
  const nDone = D.quests.filter(q => done.has(q.id)).length, tot = D.quests.length, avail = D.quests.filter(questAvailable), next = avail.sort((a, b) => a.l - b.l || a.n.localeCompare(b.n)).slice(0, 5), nAvail = avail.length;
  view.append(h('div', { class: 'hero' }, h('div', { class: 'ring' }, ring(nDone / tot), h('b', { text: Math.round(100 * nDone / tot) + '%' })),
    h('div', null, h('h1', { text: 'Raid ready?' }), h('p', { text: `${nDone} of ${tot} quests done \u00b7 level ${myLvl}` }), h('p', { text: nAvail ? nAvail + (nAvail === 1 ? ' quest' : ' quests') + ' available to you right now' : 'Tick off quests as you finish them' }),
      h('button', { class: 'btn', style: 'margin-top:8px', text: 'Quest objectives now', onclick: () => go('now') }))));
  // position ping
  const room = LS.get('room', '');
  const pc = h('div', { class: 'card pingcard', style: '--c:var(--bad)' }, h('div', { class: 'pad' }, h('b', null, h('span', { class: 'live' + (ME ? ' on' : '') }), '\ud83d\udccd Position ping'),
    h('p', { class: 'sum', text: ME ? `Last ping: ${MAPNAME[ME.map] || ME.map}, ${Math.max(0, Math.round((Date.now() - ME.t) / 1000))}s ago.` : roomOk(room) ? 'Connected. Press the screenshot key in game and your spot shows up.' : 'On your PC run "Tarkov - Start position ping", then paste the link it shows here. Press the in-game screenshot key and your spot shows on the map.' }),
    h('p', null, h('a', { class: 'go', href: 'tarkov-ping.zip', download: 'tarkov-ping.zip', text: '\u2b07 Download the PC ping program (needs Python)' })),
    h('input', { type: 'text', placeholder: roomOk(room) ? 'Connected \u2713 (paste a new link to change)' : 'Paste your ping link here', autocomplete: 'off', onchange: e => { const m = /(tmap-[a-z0-9]{12})/i.exec(e.target.value); if (m) { LS.set('room', m[1].toLowerCase()); location.reload(); } else e.target.value = ''; } })));
  view.append(pc);
  // 2026-12-19: Kitsune (Discord bot) link
  const kc = h('div', { class: 'card pingcard', style: '--c:var(--accent2)' }, h('div', { class: 'pad' }, h('b', null, h('span', { class: 'live kit' + (kitLive ? ' on' : '') }), '\ud83e\udd8a Kitsune (Discord bot)'),
    h('p', { class: 'sum', text: 'Link once, then ask Kitsune "what quests do I have on Customs?", "what do I bring?" or "take me to ..." and the spot shows here. Works while this page is open.' }),
    roomOk(room) ? h('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px' }, h('code', { text: '-guide ' + room, style: 'user-select:all;padding:4px 8px;border-radius:6px;background:var(--inset)' }),
      h('button', { class: 'go', text: 'Copy', onclick: async e => { try { await navigator.clipboard.writeText('-guide ' + room); e.target.textContent = 'Copied \u2713'; } catch { prompt('Copy this into Discord:', '-guide ' + room); } } }))
    : h('button', { class: 'go', text: 'Make my link code', onclick: () => { const a = new Uint8Array(12); crypto.getRandomValues(a); LS.set('room', 'tmap-' + [...a].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('')); location.reload(); } }),
    roomOk(room) ? h('p', { class: 'sum', text: 'Type that in Discord once (any channel Kitsune is in). Same code as the position ping.' }) : null));
  view.append(kc);
  view.append(syncCard());
  const inst = installCard(); if (inst) view.append(inst);
  if (next.length) { view.append(sec('Up next for you')); for (const q of next) view.append(h('div', { class: 'card', style: '--c:' + tcol(q.t), onclick: () => { QS.q = q.n; QS.avail = false; QS.tr = -1; QS.n = 30; go('quests'); } },
    h('div', { class: 'hd' }, D.traders[q.t] && D.traders[q.t].img ? h('img', { class: 'av', src: D.traders[q.t].img, alt: '', loading: 'lazy' }) : null, h('div', { class: 't' }, h('b', { text: q.n }), h('small', { text: (D.traders[q.t] || {}).n + ' \u00b7 ' + (q.l > 1 ? 'level ' + q.l : 'any level') })), h('span', { class: 'arrow', text: '\u25b8' })))); }
  { const ch = CHAPTERS.find(c => c[0] === scur); view.append(h('div', { class: 'card', style: '--c:var(--info)' }, h('div', { class: 'pad' }, h('b', { text: '\ud83d\udcd6 Story' }),
      h('p', { class: 'sum', text: ch ? 'Current chapter: ' + ch[1] : 'Mark your chapter on the Story page so it shows here.' }),
      ch ? h('a', { class: 'go', href: SB + ch[0], target: '_blank', rel: 'noopener', text: 'Open walkthrough' }) : null, h('button', { class: 'go', text: 'Story chapters', onclick: () => { MORE = 'story'; LS.set('more', 'story'); go('more'); } })))); }
  view.append(sec('Market snapshot'), marketSnapshot());
  view.append(sec('Browse'), h('div', { class: 'tiles' }, tile('Maps', TILE.maps, () => go('maps')), tile('Ammo', TILE.ammo, () => go('ammo')), tile('Prices', TILE.items, () => go('items')),
    tile('Traders', TILE.traders, () => { MORE = 'traders'; go('more'); }), tile('Hideout', TILE.hideout, () => { MORE = 'hideout'; go('more'); }), tile('Keys', TILE.keys, () => { PM = 'key'; LS.set('pmode', 'key'); go('items'); })));
}

/* ---------------- maps ---------------- */
function plot(m, extra = []) {
  const a = (m.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (x, z) => [x * c - z * s, -(x * s + z * c)];
  const add = (arr, cls) => arr.filter(p => p[0] != null && p[1] != null).map(p => ({ q: P(p[0], p[1]), cls }));
  const pmc = add(m.sp.pmc, 'pmc'), scav = add(m.sp.scav, 'scav'), ex = add(m.ex.map(e => [e.x, e.z]), 'ex'), me = ME && ME.map === m.k ? add([[ME.x, ME.z]], 'me') : [];
  const exq = extra.map(e => ({ q: P(e.x, e.z), n: e.n }));
  const all = [...pmc, ...scav, ...ex, ...me, ...exq];
  if (!all.length) return null;
  const xs = all.map(p => p.q[0]), ys = all.map(p => p.q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = Math.max(x1 - x0, y1 - y0) * 0.07 + 10;
  const W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad, k = Math.max(W, H) / 380;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${W} ${H}`); svg.setAttribute('class', 'plot');
  const dot = (p, col, r, stroke) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', p.q[0]); e.setAttribute('cy', p.q[1]); e.setAttribute('r', r * k); e.setAttribute('fill', col); if (stroke) { e.setAttribute('stroke', '#000'); e.setAttribute('stroke-width', k * .7); } e.setAttribute('opacity', stroke ? 1 : .8); svg.append(e); };
  scav.forEach(p => dot(p, '#ffc857', 2.2)); pmc.forEach(p => dot(p, cv('--info'), 2.8));
  ex.forEach((p, i) => {
    dot(p, m.ex[i].f === 'scav' ? '#e0764a' : m.ex[i].f === 'pmc' ? '#7fd35a' : '#c9e07a', 6.5, true);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', p.q[0]); t.setAttribute('y', p.q[1] + 2.5 * k); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 7.5 * k); t.setAttribute('font-weight', '800'); t.setAttribute('fill', '#10150c'); t.textContent = i + 1; svg.append(t);
  });
  exq.forEach(p => { dot(p, cv('--accent'), 8.5, true); const t = document.createElementNS(NS, 'text'); t.setAttribute('x', p.q[0]); t.setAttribute('y', p.q[1] + 3 * k); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 8.5 * k); t.setAttribute('font-weight', '800'); t.setAttribute('fill', '#12081f'); t.textContent = p.n; svg.append(t); });
  me.forEach(p => { dot(p, '#ff3b3b', 9, true); const r = document.createElementNS(NS, 'circle'); r.setAttribute('cx', p.q[0]); r.setAttribute('cy', p.q[1]); r.setAttribute('r', 16 * k); r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#ff3b3b'); r.setAttribute('stroke-width', 2 * k); svg.append(r); });
  return svg;
}
function mapCard(m) {
  const nq = D.quests.filter(q => q.ob.some(o => (o.m || []).includes(m.k))).length;
  const exl = f => m.ex.map((e, i) => [e, i]).filter(([e]) => f.includes(e.f));
  const imgs = m.bosses.filter(b => b.img).slice(0, 4);
  const card = h('div', { class: 'card', style: '--c:var(--accent2)' },
    h('div', { class: 'hd', onclick: () => card.classList.toggle('open') },
      h('div', { class: 't' }, h('b', { text: m.n }), h('small', { text: [m.players && m.players + ' players', m.raid && m.raid + ' min'].filter(Boolean).join(' \u00b7 ') }),
        h('div', null, m.bosses.slice(0, 3).map(b => h('span', { class: 'tag', text: b.n + ' ' + b.c + '%' })))),
      imgs.length ? h('div', { class: 'avs' }, imgs.map(b => h('img', { class: 'av', src: b.img, alt: b.n, loading: 'lazy' }))) : null, h('span', { class: 'arrow', text: '\u25b8' })),
    h('div', { class: 'bd' },
      h('p', null, h('a', { class: 'btn', href: mapUrl(m.k), text: 'Open interactive map' })),
      (() => { const s = plot(m); return s ? [h('h4', { text: 'Spawns and extracts (overview, north up)' }), s,
        h('div', { class: 'legend' }, h('span', null, h('b', { style: 'background:var(--info)' }), 'PMC spawn (' + m.sp.pmc.length + ')'), h('span', null, h('b', { style: 'background:#ffc857' }), 'Scav spawn (' + m.sp.scav.length + ')'),
          h('span', null, h('b', { style: 'background:#7fd35a' }), 'PMC extract'), h('span', null, h('b', { style: 'background:#e0764a' }), 'Scav extract'), h('span', null, h('b', { style: 'background:#c9e07a' }), 'Shared'), ME && ME.map === m.k ? h('span', null, h('b', { style: 'background:#ff3b3b' }), 'You') : null)] : null; })(),
      m.lvl[0] || m.lvl[1] ? h('p', { class: 'sum', text: `Level range ${m.lvl[0] || 1}-${m.lvl[1] || '?'} \u00b7 ${nq} quests have objectives here` }) : null,
      m.bosses.length ? [h('h4', { text: 'Bosses' }), ...m.bosses.map(b => h('div', { class: 'boss' }, b.img ? h('img', { class: 'av', src: b.img, alt: '', loading: 'lazy' }) : null,
        h('div', { class: 't' }, h('b', { text: b.n + (b.g ? ' + guards' : '') }), h('small', { text: b.w.length ? b.w.join(', ') : 'varies' })), h('span', { class: 'pct', text: b.c + '%' })))] : null,
      m.ex.length ? [h('h4', { text: 'Extracts (numbers match the overview)' }),
        ...[['pmc', 'PMC'], ['scav', 'Scav'], ['shared', 'Shared / co-op']].map(([f, lab]) => {
          const l = exl(f === 'shared' ? ['shared', 'coop'] : [f]); if (!l.length) return null;
          return [h('div', { class: 'sum', text: lab }), ...l.map(([e, i]) => h('div', { class: 'row' }, h('span', { text: (i + 1) + '. ' + e.n }), e.x != null ? h('a', { class: 'go', href: mapUrl(m.k, e.x, e.z), text: 'Show' }) : null))];
        })] : null,
      m.tr.length ? [h('h4', { text: 'Transits' }), ...m.tr.map(t => h('div', { class: 'row' }, h('span', { text: 'To ' + (MAPNAME[t.to] || t.to) }), t.x != null ? h('a', { class: 'go', href: mapUrl(m.k, t.x, t.z), text: 'Show' }) : null))] : null,
      m.keys.length ? [h('h4', { text: 'Keys with doors here' }), h('div', null, m.keys.map(k => h('span', { class: 'tag', text: '\ud83d\udddd ' + k })))] : null,
      m.enemies.length ? [h('h4', { text: 'Enemies' }), h('div', null, m.enemies.map(k => h('span', { class: 'tag', text: k })))] : null,
      m.wiki ? h('p', null, h('a', { class: 'go', href: m.wiki, target: '_blank', rel: 'noopener', text: 'Wiki page' })) : null));
  return card;
}
let MAPS_OPEN = null;
function renderMaps() {
  view.append(h('div', { class: 'warn', text: 'The overview is built from the game data. Tap "Open interactive map" for exact spots on the real map.' }));
  for (const m of D.maps.filter(m => m.ex.length || m.sp.pmc.length)) { const c = mapCard(m); if (MAPS_OPEN === m.k || (ME && ME.map === m.k)) c.classList.add('open'); view.append(c); }
  MAPS_OPEN = null;
}

/* ---------------- ammo ---------------- */
let AM = { cal: '' };
const penCls = p => 'p' + Math.max(1, Math.min(6, Math.ceil((p || 1) / 10)));
function renderAmmo() {
  const cals = [...new Set(D.ammo.map(a => a.cal))].sort();
  if (!AM.cal) AM.cal = cals.includes('556x45NATO') ? '556x45NATO' : cals[0];
  const rows = D.ammo.filter(a => a.cal === AM.cal).sort((a, b) => (b.pen || 0) - (a.pen || 0));
  view.append(h('div', { class: 'bar' }, h('div', { class: 'chips' }, cals.map(c => chip(c.replace(/_/g, ' '), c === AM.cal, () => { AM.cal = c; render(); })))),
    h('div', { class: 'sum', text: 'Sorted by penetration. The colour shows the armor class it beats well (1 grey \u2026 6 red).' }),
    ...rows.map(a => h('div', { class: 'card ammo', style: '--c:' + ['#b8b8b8', '#9bd16b', '#d6d35a', '#e3a64a', '#e0764a', '#e5544f'][Math.max(1, Math.min(6, Math.ceil((a.pen || 1) / 10))) - 1] },
      h('div', { class: 'hd' }, h('img', { class: 'ico', src: icon(a.id), alt: '', loading: 'lazy' }), h('div', { class: 't' }, h('b', { text: a.n }),
        h('div', { class: 'stats' }, h('span', { class: 'pill' }, 'Dmg ', h('b', { text: (a.dmg || 0) * (a.pc > 1 ? a.pc : 1) })), h('span', { class: 'pill' }, 'Pen ', h('span', { class: 'pen ' + penCls(a.pen), text: a.pen })),
          h('span', { class: 'pill' }, 'Armor dmg ', h('b', { text: a.ad })), h('span', { class: 'pill' }, a.spd + ' m/s'), a.rec ? h('span', { class: 'pill' }, 'Recoil ' + (a.rec > 0 ? '+' : '') + Math.round(a.rec * 100) + '%') : null)),
        h('div', { class: 'price', text: rub(a.flea || a.bp) })))));
}


/* ---------------- story chapters (links to TarkovForge's walkthrough pages) ---------------- */
const SB = 'https://tarkovforge.com/story-guide/';
const CHAPTERS = [['tour', 'Tour', 'Tutorial: unlocks the traders and maps.'], ['falling-skies', 'Falling Skies', 'The crashed plane in the nature reserve.'], ['the-ticket', 'The Ticket', 'The main storyline that leads to the endings.'],
  ['batya', 'Batya', 'The BEAR Bogatyr squad and what happened to them.'], ['accidental-witness', 'Accidental Witness', "A debt collector's victim and a conspiracy."], ['blue-fire', 'Blue Fire', 'The EMP blast that knocked out electronics.'],
  ['boreas', 'Boreas', 'A distress signal from the frozen icebreaker.'], ['the-labyrinth', 'The Labyrinth', 'The underground TerraGroup facility under the Health Resort.'], ['the-unheard', 'The Unheard', 'A mysterious group tied to TerraGroup.'],
  ['they-are-already-here', 'They Are Already Here', 'The Cultists and the ARRS station network.']];
const sdone = new Set(LS.get('sdone', [])); let scur = LS.get('scur', '');
function renderStory() {
  view.append(h('div', { class: 'warn', text: 'Story missions are not in the quest data, so each chapter links to TarkovForge\'s step by step walkthrough (their pages, not mine). Recommended order: Tour, Falling Skies, The Ticket, then the rest.' }));
  CHAPTERS.forEach(([k, n, d], i) => {
    const on = scur === k, dn = sdone.has(k);
    view.append(h('div', { class: 'card' + (dn ? ' done' : ''), style: '--c:' + (on ? 'var(--accent)' : 'var(--line)') },
      h('div', { class: 'hd' }, h('div', { class: 'tick', role: 'checkbox', 'aria-label': 'Chapter done', onclick: () => { dn ? sdone.delete(k) : sdone.add(k); LS.set('sdone', [...sdone]); render(); } }, '\u2713'),
        h('div', { class: 't' }, h('b', { text: (i + 1) + '. ' + n }), h('small', { text: d }), h('div', null, on ? h('span', { class: 'tag k', text: 'I am here' }) : null)),
      ),
      h('div', { style: 'padding:0 12px 12px' }, h('a', { class: 'go', href: SB + k, target: '_blank', rel: 'noopener', text: 'Open walkthrough' }), h('button', { class: 'go', text: on ? 'Clear marker' : 'I am on this chapter', onclick: () => { scur = on ? '' : k; LS.set('scur', scur); render(); } }))));
  });
  view.append(h('div', { class: 'card flat' }, h('div', { class: 'pad' }, h('b', { text: 'Endings' }), h('p', { class: 'sum', text: 'Four endings: Fallen, Debtor, Survivor and Savior. Your choices in the chapters decide which you can get.' }), h('a', { class: 'go', href: SB + 'endings', target: '_blank', rel: 'noopener', text: 'Open endings guide' }))));
}
/* ---------------- more: traders + hideout ---------------- */
let MORE = LS.get('more', 'needs');
const hdone = new Set(LS.get('hdone', []));
let NS = { src: 'all', fir: false, done: false, q: '' };
function renderMore() {
  view.append(themeCard());
  view.append(h('div', { class: 'seg' }, ['story', 'needs', 'traders', 'hideout'].map(k => h('button', { class: k === MORE ? 'on' : '', text: { story: 'Story', needs: 'Items', traders: 'Traders', hideout: 'Hideout' }[k], onclick: () => { MORE = k; LS.set('more', k); render(); } }))));
  if (MORE === 'story') renderStory(); else if (MORE === 'needs') renderNeeds(); else if (MORE === 'traders') renderTraders(); else renderHideout();
}

const CURRENCY = new Set(['5449016a4bdc2d6f028b456f', '5696686a4bdc2da3298b456a', '569668774bdc2da2298b4568']);
function renderNeeds() {
  const IT = Object.fromEntries(D.items.map(i => [i.id, i])), need = {};
  const add = (id, name, c, fir, src, kind) => { const e = need[id] || (need[id] = { id, n: name, tot: 0, fir: 0, q: 0, hd: 0, srcs: [] }); e.tot += c; if (fir) e.fir += c; e[kind] += c; e.srcs.push([src, c, fir, kind]); };
  for (const q of D.quests) {
    if (!NS.done && done.has(q.id)) continue;
    const handed = new Set(q.ob.filter(o => o.ii && o.t !== 'findItem').map(o => o.ii));
    for (const o of q.ob) { if (!o.ii || o.o || CURRENCY.has(o.ii)) continue; if (o.t === 'findItem' && handed.has(o.ii)) continue; add(o.ii, (IT[o.ii] || {}).n || (o.i || ['?'])[0], o.c || 1, o.fir, q.n + ' (lvl ' + q.l + ')', 'q'); }
  }
  for (const st of D.hideout) for (const l of st.lv) { if (hdone.has(st.n + ':' + l.l)) continue; for (const [n, c, fir, id] of l.it) if (id && !CURRENCY.has(id)) add(id, n, c, fir, st.n + ' lvl ' + l.l, 'hd'); }
  let list = Object.values(need).filter(e => (NS.src === 'all' || e[NS.src] > 0) && (!NS.fir || e.fir > 0));
  list.sort((a, b) => b.tot - a.tot || a.n.localeCompare(b.n));
  const box = h('div');
  const search = h('input', { type: 'search', placeholder: 'Search the list\u2026', value: NS.q, autocomplete: 'off', oninput: e => { NS.q = e.target.value; draw(); } });
  const chips = h('div', { class: 'chips' }, chip('Everything', NS.src === 'all', () => { NS.src = 'all'; render(); }), chip('Quests only', NS.src === 'q', () => { NS.src = 'q'; render(); }), chip('Hideout only', NS.src === 'hd', () => { NS.src = 'hd'; render(); }),
    chip('Found in raid only', NS.fir, () => { NS.fir = !NS.fir; render(); }), chip('Include finished quests', NS.done, () => { NS.done = !NS.done; render(); }));
  view.append(h('div', { class: 'bar' }, search, chips), box);
  function draw() {
    box.textContent = '';
    const l = list.filter(e => !NS.q || e.n.toLowerCase().includes(NS.q.toLowerCase()));
    box.append(h('div', { class: 'sum', text: `${l.length} different items. Counts are for ALL quests you have not finished (any level) and hideout levels not marked built. Tap an item to see what needs it.` }));
    for (const e of l.slice(0, 120)) {
      const card = h('div', { class: 'card flat' }, h('div', { class: 'hd', onclick: () => card.classList.toggle('open') }, h('img', { class: 'ico', src: icon(e.id), alt: '', loading: 'lazy' }),
        h('div', { class: 't' }, h('b', { text: e.n }), h('small', { text: [e.q ? e.q + ' for quests' : '', e.hd ? e.hd + ' for hideout' : '', e.fir ? e.fir + ' must be found in raid' : ''].filter(Boolean).join(' \u00b7 ') })), h('span', { class: 'pill' }, h('b', { text: '\u00d7' + e.tot }))),
        h('div', { class: 'bd' }, e.srcs.map(([src, c, fir, kind]) => h('div', { class: 'row' }, h('span', { text: src }), h('span', { text: '\u00d7' + c + (fir ? ' FIR' : '') })))));
      box.append(card);
    }
    if (l.length > 120) box.append(h('p', { class: 'foot', text: 'Showing the top 120. Use search to find the rest.' }));
  }
  draw();
  view.append(h('p', { class: 'foot', text: 'Only counts items named exactly in a quest. "Any weapon", "any of these items" and similar are not totalled. Tick quests done on the Quests tab and mark hideout levels built to shrink this list.' }));
}
function renderTraders() {
  const rowsOf = t => t.lv.map(([l, pl, rep, com]) => h('div', { class: 'row' }, h('span', { text: 'Loyalty ' + l }), h('span', { text: [pl ? 'level ' + pl : '', rep ? 'rep ' + rep : '', com ? rub(com) + ' spent' : ''].filter(Boolean).join(' \u00b7 ') || 'start' })));
  D.traders.forEach((t, i) => {
    const r = t.reset ? new Date(t.reset) : null, left = r ? Math.round((r - Date.now()) / 60000) : null, nq = D.quests.filter(q => q.t === i).length;
    const card = h('div', { class: 'card', style: '--c:' + tcol(i) }, h('div', { class: 'hd', onclick: () => card.classList.toggle('open') }, t.img ? h('img', { class: 'av', src: t.img, alt: '', loading: 'lazy' }) : null,
      h('div', { class: 't' }, h('b', { text: t.n }), h('small', { text: t.cur + (nq ? ' \u00b7 ' + nq + ' quests' : '') + (left != null && left > 0 ? ' \u00b7 restock in ~' + (left >= 60 ? Math.floor(left / 60) + 'h ' + (left % 60) + 'm' : left + 'm') : '') })), h('span', { class: 'arrow', text: '\u25b8' })),
      h('div', { class: 'bd' }, h('h4', { text: 'Loyalty levels' }), rowsOf(t), nq ? h('p', null, h('button', { class: 'go', text: 'Show ' + t.n + "'s quests", onclick: () => { QS.tr = i; QS.n = 30; go('quests'); } })) : null));
    view.append(card);
  });
  view.append(h('p', { class: 'foot', text: 'Restock times are from when the data was built.' }));
}
const HOPEN = new Set();   // stations left open, so ticking a level does not close the card
function renderHideout() {
  const hr = s => s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd';
  for (const st of D.hideout) {
    const card = h('div', { class: 'card' + (HOPEN.has(st.n) ? ' open' : ''), style: '--c:var(--info)' }, h('div', { class: 'hd', onclick: () => { card.classList.toggle('open') ? HOPEN.add(st.n) : HOPEN.delete(st.n); } },
      h('div', { class: 't' }, h('b', { text: st.n }), h('small', { text: st.lv.length + ' level' + (st.lv.length === 1 ? '' : 's') })), h('span', { class: 'arrow', text: '\u25b8' })),
      h('div', { class: 'bd' }, st.lv.map(l => [h('h4', { text: 'Level ' + l.l + (l.tm ? ' \u00b7 ' + hr(l.tm) + ' build' : '') }), (() => { const k = st.n + ':' + l.l; return h('button', { class: 'go', text: hdone.has(k) ? '\u2713 Built (tap to undo)' : 'Mark as built', onclick: () => { hdone.has(k) ? hdone.delete(k) : hdone.add(k); LS.set('hdone', [...hdone]); render(); } }); })(),
        l.st.length || l.tr.length ? h('div', null, l.st.map(([n, lv]) => h('span', { class: 'tag', text: n + ' lvl ' + lv })), l.tr.map(([n, v]) => h('span', { class: 'tag', text: n + ' loyalty ' + v }))) : null,
        h('div', { class: 'rwd', style: 'margin-top:6px' }, l.it.map(([n, c, fir, id]) => h('span', null, id ? h('img', { src: icon(id), alt: '', loading: 'lazy' }) : null, (c > 1 ? c.toLocaleString() + ' \u00d7 ' : '') + n + (fir ? ' (FIR)' : ''))))])));
    view.append(card);
  }
}

/* ---------------- prices ---------------- */
let PQ = '', PM = LS.get('pmode', 'value');
const isPreset = i => i.ty === 'gun' || /\bDefault\b/.test(i.n);
const MODES = [
  ['value', 'Top value', 'Most valuable items by flea price (guns, attachments and keys left out; keys have their own chip).', () => D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i)).sort((a, b) => b.f - a.f)],
  ['slot', 'Best per slot', 'Highest flea value per inventory slot: what is worth the space in your bag.', () => D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i) && i.f >= 20000).sort((a, b) => b.f / b.sl - a.f / a.sl)],
  ['flip', 'Flea flips', 'Items where the best trader pays MORE than the cheapest flea listing (buy on flea, sell to the trader). Prices move fast: check in game.', () => D.items.filter(i => i.f && i.b && i.b > i.f * 1.03 && !isPreset(i) && i.ty !== 'ammo').sort((a, b) => (b.b - b.f) - (a.b - a.f))],
  ['key', 'Keys', 'Most valuable keys and keycards.', () => D.items.filter(i => i.ty === 'key' && (i.f || i.b)).sort((a, b) => (b.f || b.b) - (a.f || a.b))],
  ['barter', 'Barter / loot', 'Valuable loot and barter items (electronics, valuables, medical, tools).', () => D.items.filter(i => (i.ty === 'barter' || i.ty === 'other') && i.f && i.f > 15000 && !isPreset(i)).sort((a, b) => b.f - a.f)],
  ['move', 'Moving now', 'Biggest flea price changes in the last 48 hours (items over 15k).', () => D.items.filter(i => i.f && i.f > 15000 && i.d != null && !isPreset(i) && !['ammo', 'mod'].includes(i.ty)).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))],
];
function itemRow(i, n) {
  const bits = [i.f ? 'Flea ' + rub(i.f) : (i.nf ? 'not sold on flea' : ''), i.b ? 'Trader ' + rub(i.b) + ' (' + i.bt + ')' : '', i.f && i.sl > 1 ? rub(Math.round(i.f / i.sl)) + '/slot' : ''].filter(Boolean);
  return h('div', { class: 'card', style: '--c:' + (i.d > 0 ? 'var(--accent2)' : i.d < 0 ? 'var(--bad)' : 'var(--line)') }, h('div', { class: 'hd' }, h('img', { src: icon(i.id), alt: '', loading: 'lazy', class: 'ico' }), h('div', { class: 't' }, h('b', { text: i.n }), h('small', { text: bits.join(' \u00b7 ') })),
    i.d ? h('span', { class: 'tag ' + (i.d > 0 ? 'ok' : 'no'), text: (i.d > 0 ? '+' : '') + i.d + '%' }) : null));
}
function renderItems() {
  const box = h('div'), chips = h('div', { class: 'chips' });
  const input = h('input', { type: 'search', placeholder: 'Search any item (LEDX, graphics card, Salewa)\u2026', value: PQ, autocomplete: 'off', oninput: e => { PQ = e.target.value; draw(); } });
  function draw() {
    box.textContent = ''; chips.textContent = '';
    const q = PQ.trim().toLowerCase();
    if (q.length >= 2) {
      const res = D.items.filter(i => i.n.toLowerCase().includes(q) || (i.s || '').toLowerCase() === q).sort((a, b) => (b.f || b.b || 0) - (a.f || a.b || 0)).slice(0, 40);
      if (!res.length) box.append(h('p', { class: 'empty', text: 'Nothing found.' }));
      res.forEach(i => box.append(itemRow(i))); return;
    }
    for (const [k, label] of MODES) chips.append(chip(label, k === PM, () => { PM = k; LS.set('pmode', k); draw(); }));
    const m = MODES.find(x => x[0] === PM) || MODES[0];
    box.append(h('div', { class: 'sum', text: m[2] }));
    m[3]().slice(0, 40).forEach(i => box.append(itemRow(i)));
  }
  view.append(h('div', { class: 'bar' }, input, chips), box); draw();
  view.append(h('p', { class: 'foot', text: 'Prices from the last data build: ' + D.built + '. Flea = lowest current listing.' }));
}
function marketSnapshot() {
  const top = D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i) && i.f >= 20000).sort((a, b) => b.f / b.sl - a.f / a.sl).slice(0, 5);
  return h('div', { class: 'card', style: '--c:var(--accent)' }, h('div', { class: 'pad' }, h('b', { text: 'Best loot per slot' }), h('small', { class: 'sum', text: ' flea prices, ' + D.built }),
    top.map(i => h('div', { class: 'row' }, h('span', null, h('img', { src: icon(i.id), alt: '', loading: 'lazy', style: 'width:26px;height:26px;object-fit:contain;vertical-align:middle;margin-right:7px' }), i.n), h('span', { text: rub(i.f) + (i.sl > 1 ? ' \u00b7 ' + rub(Math.round(i.f / i.sl)) + '/slot' : '') }))),
    h('p', null, h('button', { class: 'go', text: 'All prices, flips and movers', onclick: () => go('items') }))));
}

/* ---------------- live "you are here" (screenshot ping) ---------------- */
let ME = null;
const SB_URL = 'https://nbqifpnkdwjzvapyztqh.supabase.co', SB_KEY = 'sb_publishable_dPkzVxWoTvXLkaIYwy9xQw_X6G49pGS';   // public project address + publishable key (same as the Atlas)
const roomOk = r => /^tmap-[a-z0-9]{12}$/.test(r || '');
let pingCh = null;
function pingBar() {
  let b = $('#pingBar');
  if (!ME) { if (b) b.remove(); return; }
  if (!b) { b = h('div', { id: 'pingBar' }); $('#top').after(b); }
  const secs = Math.max(0, Math.round((Date.now() - ME.t) / 1000)), ago = secs < 90 ? secs + 's ago' : Math.round(secs / 60) + ' min ago';
  b.textContent = '';
  b.append(h('span', null, '\ud83d\udccd ', h('b', { text: (MAPNAME[ME.map] || ME.map) }), ' \u00b7 ' + ago), h('a', { class: 'go', href: mapUrl(ME.map, ME.x, ME.z), text: 'Show on map' }),
    h('button', { class: 'go', text: 'Spawns + extracts', onclick: () => { MAPS_OPEN = ME.map; go('maps'); } }));
}
async function pingInit() {
  const m = /room=([a-z0-9-]+)/i.exec(location.hash);
  if (m && roomOk(m[1].toLowerCase())) { LS.set('room', m[1].toLowerCase()); history.replaceState(null, '', location.pathname + location.search); }
  const room = LS.get('room', '');
  if (!roomOk(room)) return;
  try {
    if (!window.supabase) await new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = 'vendor/supabase/supabase.js'; sc.onload = ok; sc.onerror = () => bad(new Error('load')); document.head.append(sc); });
    const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    pingCh = sb.channel(room, { config: { broadcast: { self: false }, presence: { key: 'guide-' + Math.random().toString(36).slice(2, 8) } } });
    pingCh.on('broadcast', { event: 'kitsune' }, msg => {      // 2026-12-19: "hey Kitsune, take me to ..." shows here too
      const p = msg && msg.payload; if (!p || typeof p !== 'object') return;
      if (p.clear === true) { KIT = null; kitBar(); return; }
      const x = +p.x, z = +p.z, mk = typeof p.map === 'string' ? p.map.slice(0, 40) : '';
      if (!Number.isFinite(x) || !Number.isFinite(z) || !MAPNAME[mk]) return;
      KIT = { map: mk, x, z, t: Date.now(), label: String(p.label || '').slice(0, 80), sub: String(p.sub || '').slice(0, 120) };
      kitBar(); if (tab === 'home') render();
    });
    pingCh.on('broadcast', { event: 'callout' }, msg => {
      const p = msg && msg.payload; if (!p || typeof p !== 'object' || p.clear === true) return;
      const x = +p.x, z = +p.z, mk = typeof p.map === 'string' ? p.map.slice(0, 40) : '';
      if (!Number.isFinite(x) || !Number.isFinite(z) || !MAPNAME[mk]) return;
      ME = { map: mk, x, z, y: +p.y || 0, t: Date.now(), who: typeof p.who === 'string' ? p.who.slice(0, 40) : '' };
      pingBar(); kitPush(); if (tab === 'maps' || tab === 'home') render();
    });
    pingCh.subscribe(st => { if (st === 'SUBSCRIBED') { kitLive = true; kitPush(true); } else kitLive = false;
      document.querySelectorAll('.live.kit').forEach(e => e.classList.toggle('on', kitLive)); });
    setInterval(pingBar, 15000);
  } catch (e) { console.warn('ping', e.message); }
}

/* ---------------- Kitsune (Discord bot) link, 2026-12-19 ----------------
   While this page is open it shares (Realtime presence on your own ping room, nothing stored on a server) your active quests and
   raid-plan bag list, so Kitsune can answer "what quests do I have here?" / "what do I bring?". Kitsune's "take me to" spots show in a bar. */
let KIT = null, kitLive = false, kitT = 0;
function kitBar() {
  let b = $('#kitBar');
  if (!KIT) { if (b) b.remove(); return; }
  if (!b) { b = h('div', { id: 'kitBar' }); ($('#pingBar') || $('#top')).after(b); }
  b.textContent = '';
  b.append(h('span', null, '\ud83e\udd8a Kitsune: ', h('b', { text: KIT.label || 'spot' }), ' \u00b7 ' + (MAPNAME[KIT.map] || KIT.map) + (KIT.sub ? ' \u00b7 ' + KIT.sub : '')),
    h('a', { class: 'go', href: mapUrl(KIT.map, KIT.x, KIT.z), text: 'Show on map' }),
    h('button', { class: 'go', text: '\u2715', title: 'Hide', onclick: () => { KIT = null; kitBar(); } }));
}
function kitState() {
  const nm = q => q.n, mapsOf = q => [...new Set(q.ob.filter(o => !o.o).flatMap(o => o.m || []))];
  const actQ = [...act].map(i => QID[i]).filter(q => q && !done.has(q.id)).slice(0, 40)
    .map(q => ({ n: nm(q), t: (D.traders[q.t] || {}).n || '', m: mapsOf(q), o: q.ob.filter(o => !o.o).slice(0, 3).map(o => String(o.d || o.t).slice(0, 90)) }));
  const IT = Object.fromEntries(D.items.map(i => [i.id, i])), bring = {}, find = {}, keys = new Set();
  const planQ = [...plan].map(i => QID[i]).filter(q => q && !done.has(q.id));
  const add = (box, o) => { const e = box[o.ii] || (box[o.ii] = { n: (IT[o.ii] || {}).n || (o.i || ['?'])[0], c: 0, m: new Set() }); e.c += o.c || 1; (o.m || []).forEach(m => e.m.add(m)); };
  planQ.forEach(q => { q.keys.forEach(k => keys.add(k)); const handed = new Set(q.ob.filter(o => o.ii && o.t !== 'findItem').map(o => o.ii));
    q.ob.forEach(o => { if (!o.ii || o.o || (o.t === 'findItem' && handed.has(o.ii))) return; if (o.fir || o.t === 'findItem') add(find, o); else add(bring, o); }); });
  const out = box => Object.values(box).slice(0, 40).map(e => ({ n: e.n, c: e.c, m: [...e.m] }));
  return { kit: 1, name: 'guide', lvl: myLvl, map: ME ? ME.map : (PMAP && PMAP !== '*' ? PMAP : ''), act: actQ,
    plan: planQ.slice(0, 40).map(q => ({ n: nm(q), m: mapsOf(q) })), bring: out(bring), find: out(find), keys: [...keys].slice(0, 20), at: Date.now() };
}
function kitPush(now) {
  if (!pingCh || !kitLive || !D) return;
  clearTimeout(kitT); kitT = setTimeout(() => { try { pingCh.track(kitState()); } catch (e) { console.warn('kitsune', e.message); } }, now ? 0 : 800);
}

/* ---------------- sync progress between devices (link, nothing stored on a server) ---------------- */
// v2 (2026-12-23): 8 characters per quest. v1 used 6, and many quests share those, so a sync ticked quests you had not done.
const enc = () => 'v2.' + myLvl + '.' + [...done].map(i => i.slice(0, 8)).join('');
function importSync(str) {
  const m = /^v([12])\.(\d+)\.([0-9a-f]*)$/.exec((str || '').trim()), w = m && m[1] === '1' ? 6 : 8; if (!m || m[3].length % w) return false;
  const pre = {}, all = {}; let n = 0;
  (m[3].match(new RegExp('.{' + w + '}', 'g')) || []).forEach(p => { pre[p] = (pre[p] || 0) + 1; });
  D.quests.forEach(q => { const p = q.id.slice(0, w); all[p] = (all[p] || 0) + 1; });
  // a short code that fits several quests only counts when all of them were done on the other device
  for (const q of D.quests) { const p = q.id.slice(0, w); if (pre[p] >= all[p] && !done.has(q.id)) { done.add(q.id); n++; } }
  saveDone(); setLvl(Math.max(myLvl, +m[2])); return n;
}
function syncCard() {
  const link = () => location.origin + location.pathname + '#sync=' + enc();
  const msg = h('p', { class: 'sum', text: 'Moves your level and ticked quests to another device. Open the link there, or paste a code. Nothing is stored online.' });
  const inp = h('input', { type: 'text', placeholder: 'Paste a sync link or code here', autocomplete: 'off', onchange: e => { const v = e.target.value.replace(/^.*#sync=/, ''); const n = importSync(v); msg.textContent = n === false ? 'That code did not work.' : 'Added ' + n + ' done quests.'; e.target.value = ''; if (n !== false) render(); } });
  const copy = (t, label) => h('button', { class: 'go', text: label, onclick: async e => { try { await navigator.clipboard.writeText(t()); e.target.textContent = 'Copied \u2713'; } catch { prompt('Copy this:', t()); } } });
  return h('div', { class: 'card pingcard', style: '--c:var(--info)' }, h('div', { class: 'pad' }, h('b', { text: '\ud83d\udd04 Sync PC and phone' }), msg, copy(link, 'Copy sync link'), copy(enc, 'Copy code'), inp));
}
function syncFromHash() {
  const m = /#sync=(v[12]\.[0-9.a-f]+)/.exec(location.hash); if (!m) return;
  const n = importSync(m[1]); history.replaceState(null, '', location.pathname + location.search);
  if (n !== false) { render(); const b = h('div', { class: 'warn', text: 'Synced: ' + n + ' quests added, level ' + myLvl + '.' }); view.prepend(b); setTimeout(() => b.remove(), 6000); }
}

// a sync or room link opened while the guide is already open
window.addEventListener('hashchange', () => { if (/room=tmap-/i.test(location.hash)) location.reload(); else if (D) syncFromHash(); });

/* ---------------- install as an app ---------------- */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (D && tab === 'home') render(); });
window.addEventListener('appinstalled', () => { deferredInstall = null; if (D) render(); });
function installCard() {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return h('div', { class: 'card', style: '--c:var(--accent)' }, h('div', { class: 'pad' }, h('b', { text: '\ud83d\udcf2 Install as an app' }),
    h('p', { class: 'sum', text: ios ? 'Tap the Share button, then "Add to Home Screen". You get an icon that opens full screen and works offline.' : deferredInstall ? 'Get a home screen icon that opens full screen and works offline.' : /OPR\//.test(navigator.userAgent) ? 'Opera GX does not support installing web apps. Open this page in Google Chrome and install from there.' : /FBAN|FBAV|Instagram|Discord|Line\/|Snapchat|; wv\)/i.test(navigator.userAgent) ? 'You opened this inside another app (Discord, Facebook, etc). Tap the menu and choose "Open in Chrome" (or Safari), then come back to this card.' : 'No install button from your browser yet. In Chrome: tap the \u22ee menu, then "Add to Home screen" (or "Install app"). Open the page in Chrome itself, not inside another app, and reload once if the option is missing.' }),
    deferredInstall ? h('button', { class: 'btn', text: 'Install Tarkov Guide', onclick: async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); } }) : null));
}

/* ---------------- quest objectives now (only the quests you marked as active) ---------------- */
let NM = '', NN = 25, NMODE = LS.get('nmode', 'active'), NT = -1;
function renderNow() {
  const mine = D.quests.filter(q => act.has(q.id) && !done.has(q.id));
  if (NMODE === 'active' && !mine.length && !LS.get('nseen', 0)) NMODE = 'add';
  view.append(h('div', { class: 'seg' }, h('button', { class: NMODE === 'active' ? 'on' : '', text: 'My active quests (' + mine.length + ')', onclick: () => { NMODE = 'active'; LS.set('nmode', 'active'); render(); } }),
    h('button', { class: NMODE === 'add' ? 'on' : '', text: 'Pick my quests', onclick: () => { NMODE = 'add'; LS.set('nmode', 'add'); render(); } })));
  if (NMODE === 'add') {
    LS.set('nseen', 1);
    const avail = D.quests.filter(q => questAvailable(q) && (NT < 0 || q.t === NT)).sort((a, b) => a.l - b.l || a.n.localeCompare(b.n));
    view.append(h('div', { class: 'sum', text: 'Tap "I have this" on the quests you have actually accepted from the traders. Only quests your level and finished quests allow are shown. Pick a trader to shorten the list.' }));
    view.append(h('div', { class: 'chips' }, chip('All traders', NT < 0, () => { NT = -1; NN = 25; render(); }), D.traders.map((t, i) => D.quests.some(q => q.t === i && questAvailable(q)) ? chip(t.n, NT === i, () => { NT = i; NN = 25; render(); }) : null)));
    if (!avail.length) view.append(h('p', { class: 'empty', text: 'Nothing here. Check your level or tick finished quests.' }));
    for (const q of avail.slice(0, NN)) view.append(questCard(q));
    if (avail.length > NN) view.append(h('button', { class: 'more', text: `Show more (${avail.length - NN} left)`, onclick: () => { NN += 25; render(); } }));
    return;
  }
  const cnt = {}; mine.forEach(q => [...new Set(q.ob.filter(o => !o.o).flatMap(o => o.m || []))].forEach(m => { cnt[m] = (cnt[m] || 0) + 1; }));
  if (NM && !cnt[NM]) NM = '';
  const list = NM ? mine.filter(q => q.ob.some(o => !o.o && (o.m || []).includes(NM))) : mine;
  if (!mine.length) { view.append(h('p', { class: 'empty', text: 'No active quests yet. Open "Pick my quests" and tap "I have this" on the ones you have.' })); return; }
  view.append(h('div', { class: 'sum', text: `${mine.length} quests you are doing. Pick a map to see just those, then plan the run.` }));
  view.append(h('div', { class: 'chips' }, chip('All (' + mine.length + ')', !NM, () => { NM = ''; render(); }), Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).map(m => chip((MAPNAME[m] || m) + ' (' + cnt[m] + ')', NM === m, () => { NM = m; render(); }))));
  if (NM) view.append(h('p', null, h('button', { class: 'btn', text: `Plan a run on ${MAPNAME[NM] || NM} (${list.length} quests)`, onclick: () => { plan.clear(); list.forEach(q => plan.add(q.id)); savePlan(); PMAP = NM; go('plan'); } })));
  for (const q of list) { const c = questCard(q); c.classList.add('open'); view.append(c); }
}

/* ---------------- raid plan ---------------- */
function planBar() {
  let b = $('#planBar');
  if (!plan.size || tab === 'plan') { if (b) b.remove(); return; }
  if (!b) { b = h('button', { id: 'planBar', onclick: () => go('plan') }); document.body.append(b); }
  b.textContent = '\ud83c\udfaf Raid plan: ' + plan.size + ' quest' + (plan.size === 1 ? '' : 's') + ' \u00b7 open';
}
function renderPlan() {
  const qs = [...plan].map(i => QID[i]).filter(Boolean);
  if (!qs.length) { view.append(h('p', { class: 'empty', text: 'Your raid plan is empty. On the Quests tab press "+ Raid" on a quest, or pick a map and add all your quests for it.' }), h('button', { class: 'btn', text: 'Go to quests', onclick: () => go('quests') })); return; }
  const mapsIn = {}; qs.forEach(q => q.ob.forEach(o => (o.m || []).forEach(m => { mapsIn[m] = (mapsIn[m] || 0) + 1; })));
  if (PMAP !== '*' && !(PMAP in mapsIn)) PMAP = Object.keys(mapsIn).sort((a, b) => mapsIn[b] - mapsIn[a])[0] || '*';
  const rel = q => q.ob.filter(o => !done.has(q.id) && (PMAP === '*' || !(o.m || []).length || o.m.includes(PMAP)));
  const here = qs.filter(q => rel(q).length);
  view.append(h('div', { class: 'chips' }, Object.keys(mapsIn).sort((a, b) => mapsIn[b] - mapsIn[a]).map(m => chip((MAPNAME[m] || m) + ' (' + mapsIn[m] + ')', PMAP === m, () => { PMAP = m; render(); })), chip('Everything', PMAP === '*', () => { PMAP = '*'; render(); })));
  view.append(h('div', { class: 'sum', text: `${qs.length} quests in your plan \u00b7 ${here.length} have something to do on ${PMAP === '*' ? 'any map' : MAPNAME[PMAP] || PMAP}` }));
  // bring (from your stash) vs find in raid
  const bring = {}, find = {}, keys = new Set(), IT = Object.fromEntries(D.items.map(i => [i.id, i]));
  const addTo = (box, o) => { const e = box[o.ii] || (box[o.ii] = { n: (IT[o.ii] || {}).n || (o.i || ['?'])[0], c: 0, id: o.ii }); e.c += o.c || 1; };
  here.forEach(q => { q.keys.forEach(k => keys.add(k)); const handed = new Set(q.ob.filter(o => o.ii && o.t !== 'findItem').map(o => o.ii)); rel(q).forEach(o => { if (!o.ii || o.o || (o.t === 'findItem' && handed.has(o.ii))) return; if (o.fir || o.t === 'findItem') addTo(find, o); else addTo(bring, o); }); });
  const list = box => Object.values(box).map(e => h('div', { class: 'row' }, h('span', null, h('img', { src: icon(e.id), alt: '', loading: 'lazy', style: 'width:24px;height:24px;object-fit:contain;vertical-align:middle;margin-right:6px' }), e.n), h('span', { text: '\u00d7' + e.c })));
  if (Object.keys(bring).length || Object.keys(find).length || keys.size) view.append(h('div', { class: 'card flat' }, h('div', { class: 'pad' },
    Object.keys(bring).length ? [h('b', { text: '\ud83c\udf92 Put in your bag / stash before the raid' }), h('p', { class: 'sum', text: 'Not found-in-raid: bring these from your stash to hand in or plant.' }), list(bring)] : null,
    Object.keys(find).length ? [h('h4', { class: 'ph', text: 'Find (or pick up) in the raid' }), list(find)] : null,
    keys.size ? [h('h4', { class: 'ph', text: 'Keys that help' }), h('div', null, [...keys].map(k => h('span', { class: 'tag', text: '\ud83d\udddd ' + k })))] : null)));
  // map of only the selected quests' spots
  if (PMAP !== '*' && D.maps.find(m => m.k === PMAP)) {
    const pts = [], leg = [];
    here.forEach(q => rel(q).forEach(o => (o.p || []).filter(x => x[0] === PMAP).forEach(([m, x, z]) => { pts.push({ x, z, n: pts.length + 1 }); leg.push([pts.length, q.n, o.d || o.t, x, z]); })));
    const svg = plot(D.maps.find(m => m.k === PMAP), pts);
    if (svg && pts.length) view.append(h('div', { class: 'card flat' }, h('div', { class: 'pad' }, h('b', { text: '\ud83d\uddfa\ufe0f Only your selected quests on ' + (MAPNAME[PMAP] || PMAP) }), h('p', { class: 'sum', text: 'Numbered spots are the objectives of the quests in your plan (overview, north up). Blue and gold dots are spawns, green are extracts.' }), svg,
      leg.map(([n, qn, d, x, z]) => h('div', { class: 'row' }, h('span', { text: n + '. ' + qn + ': ' + d }), h('a', { class: 'go', href: mapUrl(PMAP, x, z), text: 'Exact spot' }))))));
  }
  for (const q of here) {
    const c = h('div', { class: 'card', style: '--c:' + tcol(q.t) }, h('div', { class: 'hd', onclick: () => c.classList.toggle('open') },
      h('div', { class: 't' }, h('b', { text: q.n }), h('small', { text: (D.traders[q.t] || {}).n + ' \u00b7 ' + rel(q).length + ' objective' + (rel(q).length === 1 ? '' : 's') + ' here' })),
      h('button', { class: 'pbtn', text: 'Remove', onclick: e => { e.stopPropagation(); plan.delete(q.id); savePlan(); render(); } })),
      h('div', { class: 'bd', style: 'display:block' }, h('ul', null, rel(q).map(o => { const [cls, lab] = TYPE[o.t] || ['', o.t]; return h('li', { class: o.o ? 'opt' : '' }, h('span', { class: 'ty ' + cls, text: lab }), (o.o ? '(optional) ' : '') + (o.d || o.t) + (o.fir ? ' (found in raid)' : ''), (o.p || []).filter(x => PMAP === '*' || x[0] === PMAP).length ? h('div', null, o.p.filter(x => PMAP === '*' || x[0] === PMAP).map(([m, x, z]) => h('a', { class: 'go', href: mapUrl(m, x, z), text: 'Show on ' + (MAPNAME[m] || m) }))) : null); })),
        h('button', { class: 'go', text: '\u2713 Finished this quest', onclick: () => { done.add(q.id); saveDone(); plan.delete(q.id); savePlan(); render(); } })));
    view.append(c);
  }
  const rest = qs.filter(q => !here.includes(q));
  if (rest.length) view.append(h('p', { class: 'foot', text: rest.length + ' more in your plan have nothing on this map: ' + rest.map(q => q.n).join(', ') }));
  view.append(h('p', null, h('button', { class: 'go', text: 'Clear the whole plan', onclick: () => { if (confirm('Remove all quests from the raid plan?')) { plan.clear(); savePlan(); render(); } } }), PMAP !== '*' ? h('a', { class: 'go', href: mapUrl(PMAP), text: 'Open ' + (MAPNAME[PMAP] || PMAP) + ' map' }) : null));
}

/* ---------------- shell ---------------- */
let tab = LS.get('tab', 'home');
const TABS = { now: renderNow, plan: renderPlan, home: renderHome, quests: renderQuests, maps: renderMaps, ammo: renderAmmo, items: renderItems, more: renderMore };
if (!TABS[tab]) tab = 'home';
function render() {
  const y = window.scrollY;
  view.textContent = '';
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab || (b.dataset.t === 'quests' && (tab === 'now' || tab === 'plan'))));
  TABS[tab]();
  planBar();
  if (tab !== 'items') view.append(h('p', { class: 'foot' }, 'Data: tarkov.dev \u00b7 built ' + D.built + ' \u00b7 ', h('a', { href: 'index.html', text: 'Map Atlas' })));
  window.scrollTo(0, y);
}
function go(t) { tab = t; LS.set('tab', t); render(); window.scrollTo(0, 0); }
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => go(b.dataset.t)));
fetch('guide-data.json?v=' + Date.now().toString(36).slice(0, -3)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
  D = d; MAPNAME = Object.fromEntries(d.maps.map(m => [m.k, m.n])); QID = Object.fromEntries(d.quests.map(q => [q.id, q]));
  render(); syncFromHash(); pingInit();
}).catch(e => { view.textContent = ''; view.append(h('p', { class: 'empty', text: 'Could not load the guide data (' + e.message + '). Check your connection and reload.' })); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
