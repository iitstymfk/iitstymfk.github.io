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
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
const rub = n => n == null ? '-' : (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'k' : n.toLocaleString()) + ' \u20bd';
const mapUrl = (k, x, z) => 'index.html#' + k + (x != null ? `@${Math.round(x)},${Math.round(z)},` : '');
let D = null, MAPNAME = {}, QID = {};
const done = new Set(LS.get('done', []));
const saveDone = () => LS.set('done', [...done]);
let myLvl = LS.get('lvl', 1);
const lvlBox = $('#myLvl'); lvlBox.value = myLvl;
lvlBox.addEventListener('change', () => { myLvl = Math.max(1, Math.min(79, +lvlBox.value || 1)); lvlBox.value = myLvl; LS.set('lvl', myLvl); if (tab === 'quests') render(); });
const TYPE = { visit: 'Go to', shoot: 'Kill', findItem: 'Find', giveItem: 'Hand over', plantItem: 'Plant', findQuestItem: 'Find quest item', giveQuestItem: 'Hand over quest item', extract: 'Extract', mark: 'Mark', buildWeapon: 'Build', plantQuestItem: 'Plant quest item', traderLevel: 'Trader level', taskStatus: 'Quest', useItem: 'Use', skill: 'Skill', sellItem: 'Sell' };

/* ---------------- quests ---------------- */
const QS = { q: '', tr: -1, avail: false, kappa: false, hideDone: false, n: 40 };
function questAvailable(q) {
  if (done.has(q.id) || q.l > myLvl) return false;
  return q.pre.every(p => done.has(p));
}
function questCard(q) {
  const tr = D.traders[q.t];
  const obj = q.ob.map(o => {
    const where = (o.p || []).map(([m, x, z]) => h('a', { class: 'go', href: mapUrl(m, x, z), text: 'Show on ' + (MAPNAME[m] || m) }));
    const maps = (!o.p && o.m || []).map(m => h('a', { class: 'go', href: mapUrl(m), text: MAPNAME[m] || m }));
    return h('li', null, (o.o ? '(optional) ' : '') + (o.d || TYPE[o.t] || o.t) + (o.fir ? ' (found in raid)' : ''), ' ', where, maps);
  });
  const pre = q.pre.map(p => QID[p]).filter(Boolean).map(p => h('span', { class: 'tag ' + (done.has(p.id) ? 'ok' : 'no'), text: p.n }));
  const rw = q.rw, rl = [];
  if (rw.xp) rl.push(rw.xp.toLocaleString() + ' XP');
  for (const [t, v] of rw.rep) rl.push((v >= 0 ? '+' : '') + v + ' ' + t + ' rep');
  for (const [n, c] of rw.it) rl.push(c > 1 ? c.toLocaleString() + ' x ' + n : n);
  for (const u of rw.un) rl.push('Unlocks ' + u);
  const card = h('div', { class: 'card' + (done.has(q.id) ? ' done' : '') },
    h('div', { class: 'hd', onclick: e => { if (!e.target.closest('.tick')) card.classList.toggle('open'); } },
      h('div', { class: 'tick', role: 'checkbox', 'aria-label': 'Quest done', onclick: () => { done.has(q.id) ? done.delete(q.id) : done.add(q.id); saveDone(); render(); } }, '\u2713'),
      h('div', { class: 't' }, h('b', { text: q.n }), h('small', { text: (tr ? tr.n : '?') + ' \u00b7 level ' + q.l + (q.fac ? ' \u00b7 ' + q.fac : '') }),
        q.k ? h('span', { class: 'tag k', text: 'Kappa' }) : null, q.lk ? h('span', { class: 'tag lk', text: 'Lightkeeper' }) : null),
      h('span', { class: 'arrow', text: '\u25b8' })),
    h('div', { class: 'bd' },
      h('h4', { text: 'Objectives' }), h('ul', null, obj),
      pre.length ? [h('h4', { text: 'Do these first' }), h('div', null, pre)] : null,
      q.keys.length ? [h('h4', { text: 'Keys that help' }), h('div', null, q.keys.map(k => h('span', { class: 'tag', text: k })))] : null,
      rl.length ? [h('h4', { text: 'Rewards' }), h('ul', null, rl.map(r => h('li', { text: r })))] : null,
      q.wiki ? h('p', null, h('a', { href: q.wiki, target: '_blank', rel: 'noopener', text: 'Wiki page' })) : null));
  return card;
}
function renderQuests() {
  const f = QS.q.trim().toLowerCase();
  let list = D.quests.filter(q => (QS.tr < 0 || q.t === QS.tr) && (!f || q.n.toLowerCase().includes(f) || q.ob.some(o => (o.d || '').toLowerCase().includes(f))) &&
    (!QS.kappa || q.k) && (!QS.hideDone || !done.has(q.id)) && (!QS.avail || questAvailable(q)));
  list.sort((a, b) => a.l - b.l || a.n.localeCompare(b.n));
  const nDone = D.quests.filter(q => done.has(q.id)).length;
  const search = h('input', { type: 'search', placeholder: 'Search quests or objectives (e.g. Reshala, Customs, key)', value: QS.q, autocomplete: 'off', oninput: e => { QS.q = e.target.value; QS.n = 40; renderList(); } });
  const chip = (label, on, fn) => h('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: fn });
  const bar = h('div', { class: 'bar' }, search,
    h('div', { class: 'chips' },
      chip('All traders', QS.tr < 0, () => { QS.tr = -1; QS.n = 40; render(); }),
      D.traders.map((t, i) => D.quests.some(q => q.t === i) ? chip(t.n, QS.tr === i, () => { QS.tr = i; QS.n = 40; render(); }) : null)),
    h('div', { class: 'chips' },
      chip('Available to me', QS.avail, () => { QS.avail = !QS.avail; QS.n = 40; render(); }),
      chip('Kappa only', QS.kappa, () => { QS.kappa = !QS.kappa; QS.n = 40; render(); }),
      chip('Hide done', QS.hideDone, () => { QS.hideDone = !QS.hideDone; QS.n = 40; render(); })));
  const box = h('div');
  function renderList() {
    box.textContent = '';
    box.append(h('div', { class: 'sum', text: `${list.length} quest${list.length === 1 ? '' : 's'} shown \u00b7 ${nDone} of ${D.quests.length} done \u00b7 tap the box to tick one off, tap a quest for steps` }));
    list = D.quests.filter(q => (QS.tr < 0 || q.t === QS.tr) && (!QS.q.trim() || q.n.toLowerCase().includes(QS.q.trim().toLowerCase()) || q.ob.some(o => (o.d || '').toLowerCase().includes(QS.q.trim().toLowerCase()))) &&
      (!QS.kappa || q.k) && (!QS.hideDone || !done.has(q.id)) && (!QS.avail || questAvailable(q))).sort((a, b) => a.l - b.l || a.n.localeCompare(b.n));
    box.firstChild.textContent = `${list.length} quest${list.length === 1 ? '' : 's'} shown \u00b7 ${nDone} of ${D.quests.length} done \u00b7 tap the box to tick one off, tap a quest for steps`;
    if (!list.length) box.append(h('p', { class: 'empty', text: 'No quests match.' }));
    for (const q of list.slice(0, QS.n)) box.append(questCard(q));
    if (list.length > QS.n) box.append(h('button', { class: 'more', text: `Show more (${list.length - QS.n} left)`, onclick: () => { QS.n += 60; renderList(); } }));
  }
  view.append(marketSnapshot(), bar, box); renderList();
}

/* ---------------- maps ---------------- */
function plot(m) {
  const a = (m.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (x, z) => [x * c - z * s, -(x * s + z * c)];   // same maths as the Atlas (north up), flipped for SVG's y axis
  const pts = [];
  const add = (arr, cls, r, lab) => arr.filter(p => p[0] != null && p[1] != null).map((p, i) => { const q = P(p[0], p[1]); pts.push(q); return { q, cls, r, lab: lab ? lab(i) : null }; });
  const pmc = add(m.sp.pmc, 'pmc', 1), scav = add(m.sp.scav, 'scav', 1);
  const ex = add(m.ex.map(e => [e.x, e.z]), 'ex', 1);
  const me = ME && ME.map === m.k ? add([[ME.x, ME.z]], 'me', 1) : [];
  const all = [...pmc, ...scav, ...ex, ...me];
  if (!all.length) return null;
  const xs = all.map(p => p.q[0]), ys = all.map(p => p.q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = Math.max(x1 - x0, y1 - y0) * 0.06 + 8;
  const W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad, k = Math.max(W, H) / 380;
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `${x0 - pad} ${y0 - pad} ${W} ${H}`); svg.setAttribute('class', 'plot');
  const dot = (p, col, r, stroke) => { const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', p.q[0]); e.setAttribute('cy', p.q[1]); e.setAttribute('r', r * k); e.setAttribute('fill', col); if (stroke) { e.setAttribute('stroke', '#000'); e.setAttribute('stroke-width', k * .7); } e.setAttribute('opacity', stroke ? 1 : .75); svg.append(e); };
  scav.forEach(p => dot(p, '#c8a24a', 2.1)); pmc.forEach(p => dot(p, '#5aa0c8', 2.6));
  ex.forEach((p, i) => {
    dot(p, m.ex[i].f === 'scav' ? '#e0764a' : m.ex[i].f === 'pmc' ? '#7fd35a' : '#c9e07a', 6, true);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', p.q[0]); t.setAttribute('y', p.q[1] + 2.4 * k); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 7 * k); t.setAttribute('font-weight', '700'); t.setAttribute('fill', '#10150c'); t.textContent = i + 1; svg.append(t);
  });
  me.forEach(p => { dot(p, '#ff3b3b', 9, true); const r = document.createElementNS(NS, 'circle'); r.setAttribute('cx', p.q[0]); r.setAttribute('cy', p.q[1]); r.setAttribute('r', 15 * k); r.setAttribute('fill', 'none'); r.setAttribute('stroke', '#ff3b3b'); r.setAttribute('stroke-width', 2 * k); svg.append(r); });
  return svg;
}
function mapCard(m) {
  const bs = m.bosses.map(b => b.n + ' ' + b.c + '%').join(', ');
  const nq = D.quests.filter(q => q.ob.some(o => (o.m || []).includes(m.k))).length;
  const exl = f => m.ex.map((e, i) => [e, i]).filter(([e]) => f.includes(e.f));
  const card = h('div', { class: 'card' },
    h('div', { class: 'hd', onclick: () => card.classList.toggle('open') },
      h('div', { class: 't' }, h('b', { text: m.n }), h('small', { text: [m.players && m.players + ' players', m.raid && m.raid + ' min', bs].filter(Boolean).join(' \u00b7 ') })), h('span', { class: 'arrow', text: '\u25b8' })),
    h('div', { class: 'bd' },
      h('p', null, h('a', { class: 'btn', href: mapUrl(m.k), text: 'Open interactive map' })),
      (() => { const s = plot(m); return s ? [h('h4', { text: 'Spawns and extracts (schematic, north up)' }), s,
        h('div', { class: 'legend' }, h('span', null, h('b', { style: 'background:#5aa0c8' }), 'PMC spawn (' + m.sp.pmc.length + ')'), h('span', null, h('b', { style: 'background:#c8a24a' }), 'Scav spawn (' + m.sp.scav.length + ')'),
          h('span', null, h('b', { style: 'background:#7fd35a' }), 'PMC extract'), h('span', null, h('b', { style: 'background:#e0764a' }), 'Scav extract'), h('span', null, h('b', { style: 'background:#c9e07a' }), 'Shared'), ME && ME.map === m.k ? h('span', null, h('b', { style: 'background:#ff3b3b' }), 'You (last screenshot)') : null)] : null; })(),
      m.lvl[0] || m.lvl[1] ? h('p', { class: 'sum', text: `Level range ${m.lvl[0] || 1}-${m.lvl[1] || '?'} \u00b7 ${nq} quests have objectives here` }) : null,
      m.bosses.length ? [h('h4', { text: 'Bosses' }), ...m.bosses.map(b => h('div', { class: 'row' }, h('span', { text: b.n + (b.g ? ' + guards' : '') }), h('span', { text: b.c + '%' + (b.w.length ? ' \u00b7 ' + b.w.join(', ') : '') })))] : null,
      m.ex.length ? [h('h4', { text: 'Extracts (numbers match the plot)' }),
        ...[['pmc', 'PMC'], ['scav', 'Scav'], ['shared', 'Shared / co-op']].map(([f, lab]) => {
          const l = exl(f === 'shared' ? ['shared', 'coop'] : [f]); if (!l.length) return null;
          return [h('div', { class: 'sum', text: lab }), ...l.map(([e, i]) => h('div', { class: 'row' }, h('span', { text: (i + 1) + '. ' + e.n }), e.x != null ? h('a', { class: 'go', href: mapUrl(m.k, e.x, e.z), text: 'Show' }) : null))];
        })] : null,
      m.tr.length ? [h('h4', { text: 'Transits' }), ...m.tr.map(t => h('div', { class: 'row' }, h('span', { text: 'To ' + (MAPNAME[t.to] || t.to) }), t.x != null ? h('a', { class: 'go', href: mapUrl(m.k, t.x, t.z), text: 'Show' }) : null))] : null,
      m.keys.length ? [h('h4', { text: 'Keys with doors here' }), h('div', null, m.keys.map(k => h('span', { class: 'tag', text: k })))] : null,
      m.enemies.length ? [h('h4', { text: 'Enemies' }), h('div', null, m.enemies.map(k => h('span', { class: 'tag', text: k })))] : null,
      m.wiki ? h('p', null, h('a', { href: m.wiki, target: '_blank', rel: 'noopener', text: 'Wiki page' })) : null));
  return card;
}
function renderMaps() {
  view.append(h('div', { class: 'warn', text: 'The plot is a quick overview built from the game data. Tap "Open interactive map" for exact spots on the real map.' }));
  for (const m of D.maps.filter(m => m.ex.length || m.sp.pmc.length)) { const c = mapCard(m); if (MAPS_OPEN === m.k || (ME && ME.map === m.k)) c.classList.add('open'); view.append(c); }
  MAPS_OPEN = null;
}

/* ---------------- ammo ---------------- */
let AM = { cal: '' };
const penCls = p => 'p' + Math.max(1, Math.min(6, Math.ceil((p || 1) / 10)));
function renderAmmo() {
  const cals = [...new Set(D.ammo.map(a => a.cal))].sort();
  if (!AM.cal) AM.cal = cals.includes('556x45NATO') ? '556x45NATO' : cals[0];
  const sel = h('select', { onchange: e => { AM.cal = e.target.value; render(); } }, cals.map(c => h('option', { value: c, selected: c === AM.cal, text: c.replace(/_/g, ' ') })));
  const rows = D.ammo.filter(a => a.cal === AM.cal).sort((a, b) => (b.pen || 0) - (a.pen || 0));
  view.append(h('div', { class: 'bar' }, sel), h('div', { class: 'sum', text: 'Penetration colour = armor class it beats well (1 grey ... 6 red). Sorted by penetration. Prices are flea or best trader sell.' }),
    h('table', null, h('thead', null, h('tr', null, ['Ammo', 'Dmg', 'Pen', 'Armor', 'Speed', 'Flea'].map(x => h('th', { text: x })))),
      h('tbody', null, rows.map(a => h('tr', null, h('td', { text: a.n }), h('td', { text: (a.dmg || 0) * (a.pc > 1 ? a.pc : 1) }), h('td', null, h('span', { class: 'pen ' + penCls(a.pen), text: a.pen })), h('td', { text: a.ad }), h('td', { text: a.spd }), h('td', { class: 'price', text: rub(a.flea) }))))));
}

/* ---------------- traders ---------------- */
function renderTraders() {
  const rowsOf = t => t.lv.map(([l, pl, rep, com]) => h('div', { class: 'row' }, h('span', { text: 'Loyalty ' + l }), h('span', { text: [pl ? 'level ' + pl : '', rep ? 'rep ' + rep : '', com ? rub(com) + ' spent' : ''].filter(Boolean).join(' \u00b7 ') || 'start' })));
  for (const t of D.traders) {
    const r = t.reset ? new Date(t.reset) : null;
    const left = r ? Math.round((r - Date.now()) / 60000) : null;
    const card = h('div', { class: 'card' }, h('div', { class: 'hd', onclick: () => card.classList.toggle('open') },
      h('div', { class: 't' }, h('b', { text: t.n }), h('small', { text: t.cur + (left != null && left > 0 ? ' \u00b7 stock resets in ~' + (left >= 60 ? Math.floor(left / 60) + 'h ' + (left % 60) + 'm' : left + 'm') : '') })), h('span', { class: 'arrow', text: '\u25b8' })),
      h('div', { class: 'bd' }, h('h4', { text: 'Loyalty levels' }), rowsOf(t),
        h('h4', { text: 'Quests' }), h('p', null, h('button', { class: 'chip', text: 'Show ' + t.n + "'s quests", onclick: () => { QS.tr = D.traders.indexOf(t); QS.n = 40; go('quests'); } }))));
    view.append(card);
  }
  view.append(h('p', { class: 'foot', text: 'Reset times are from when the data was built; they move on every build.' }));
}

/* ---------------- hideout ---------------- */
function renderHideout() {
  const hr = s => s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd';
  for (const st of D.hideout) {
    const card = h('div', { class: 'card' }, h('div', { class: 'hd', onclick: () => card.classList.toggle('open') },
      h('div', { class: 't' }, h('b', { text: st.n }), h('small', { text: st.lv.length + ' level' + (st.lv.length === 1 ? '' : 's') })), h('span', { class: 'arrow', text: '\u25b8' })),
      h('div', { class: 'bd' }, st.lv.map(l => [h('h4', { text: 'Level ' + l.l + (l.tm ? ' \u00b7 ' + hr(l.tm) + ' build' : '') }),
        h('ul', null, l.st.map(([n, lv]) => h('li', { text: n + ' level ' + lv })), l.tr.map(([n, v]) => h('li', { text: n + ' loyalty ' + v })),
          l.it.map(([n, c, fir]) => h('li', { text: (c > 1 ? c.toLocaleString() + ' x ' : '') + n + (fir ? ' (found in raid)' : '') })))])));
    view.append(card);
  }
}

/* ---------------- prices ---------------- */
let PQ = '', PM = LS.get('pmode', 'value');
const icon = i => 'https://assets.tarkov.dev/' + i.id + '-icon.webp';
const isPreset = i => i.ty === 'gun' || /\bDefault\b/.test(i.n);
const MODES = [
  ['value', 'Top value', 'Most valuable items by flea price (guns, attachments and keys left out; keys have their own chip). Great for deciding what to grab.', () => D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i)).sort((a, b) => b.f - a.f)],
  ['slot', 'Best per slot', 'Highest flea value per inventory slot: what is worth the space in your bag.', () => D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i) && i.f >= 20000).sort((a, b) => b.f / b.sl - a.f / a.sl)],
  ['flip', 'Flea flips', 'Items where the best trader pays MORE than the cheapest flea listing (buy on flea, sell to the trader). Prices move fast: check in game.', () => D.items.filter(i => i.f && i.b && i.b > i.f * 1.03 && !isPreset(i) && i.ty !== 'ammo').sort((a, b) => (b.b - b.f) - (a.b - a.f))],
  ['key', 'Keys', 'Most valuable keys and keycards.', () => D.items.filter(i => i.ty === 'key' && (i.f || i.b)).sort((a, b) => (b.f || b.b) - (a.f || a.b))],
  ['barter', 'Barter / loot', 'Valuable loot and barter items (electronics, valuables, medical, tools).', () => D.items.filter(i => (i.ty === 'barter' || i.ty === 'other') && i.f && i.f > 15000 && !isPreset(i)).sort((a, b) => b.f - a.f)],
  ['move', 'Moving now', 'Biggest flea price changes in the last 48 hours (items over 15k).', () => D.items.filter(i => i.f && i.f > 15000 && i.d != null && !isPreset(i) && !['ammo', 'mod'].includes(i.ty)).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))],
];
function itemRow(i) {
  const bits = [i.f ? 'Flea ' + rub(i.f) : (i.nf ? 'not sold on flea' : ''), i.b ? 'Trader ' + rub(i.b) + ' (' + i.bt + ')' : '', i.f && i.sl > 1 ? rub(Math.round(i.f / i.sl)) + '/slot' : '', i.d ? (i.d > 0 ? '+' : '') + i.d + '% 48h' : ''].filter(Boolean);
  return h('div', { class: 'card' }, h('div', { class: 'hd' }, h('img', { src: icon(i), alt: '', loading: 'lazy', class: 'ico' }), h('div', { class: 't' }, h('b', { text: i.n }), h('small', { text: bits.join(' \u00b7 ') }))));
}
function renderItems() {
  const box = h('div');
  const input = h('input', { type: 'search', placeholder: 'Search any item (e.g. LEDX, graphics card, Salewa)', value: PQ, autocomplete: 'off', oninput: e => { PQ = e.target.value; draw(); } });
  const chips = h('div', { class: 'chips' });
  function draw() {
    box.textContent = ''; chips.textContent = '';
    const q = PQ.trim().toLowerCase();
    if (q.length >= 2) {
      const res = D.items.filter(i => i.n.toLowerCase().includes(q) || (i.s || '').toLowerCase() === q).sort((a, b) => (b.f || b.b || 0) - (a.f || a.b || 0)).slice(0, 40);
      if (!res.length) box.append(h('p', { class: 'empty', text: 'Nothing found.' }));
      res.forEach(i => box.append(itemRow(i))); return;
    }
    for (const [k, label] of MODES) chips.append(h('button', { class: 'chip' + (k === PM ? ' on' : ''), text: label, onclick: () => { PM = k; LS.set('pmode', k); draw(); } }));
    const m = MODES.find(x => x[0] === PM) || MODES[0];
    box.append(h('div', { class: 'sum', text: m[2] }));
    m[3]().slice(0, 40).forEach(i => box.append(itemRow(i)));
  }
  view.append(h('div', { class: 'bar' }, input, chips), box); draw();
  view.append(h('p', { class: 'foot', text: 'Prices are from the last data build: ' + D.built + '. Flea prices are the lowest current listing.' }));
}
function marketSnapshot() {
  const top = D.items.filter(i => i.f && !['gun', 'mod', 'ammo', 'key'].includes(i.ty) && !isPreset(i) && i.f >= 20000).sort((a, b) => b.f / b.sl - a.f / a.sl).slice(0, 5);
  return h('div', { class: 'card open' }, h('div', { class: 'hd', onclick: e => e.currentTarget.parentNode.classList.toggle('open') }, h('div', { class: 't' }, h('b', { text: 'Market snapshot: best loot per slot' }), h('small', { text: 'Flea prices as of ' + D.built })), h('span', { class: 'arrow', text: '\u25b8' })),
    h('div', { class: 'bd' }, top.map(i => h('div', { class: 'row' }, h('span', { text: i.n }), h('span', { text: rub(i.f) + (i.sl > 1 ? ' \u00b7 ' + rub(Math.round(i.f / i.sl)) + '/slot' : '') }))),
      h('p', null, h('button', { class: 'chip', text: 'See all prices, flips and movers', onclick: () => go('items') }))));
}

/* ---------------- live "you are here" (screenshot ping) ---------------- */
let ME = null;          // last ping: { map, x, y, z, t, who }
const SB_URL = 'https://nbqifpnkdwjzvapyztqh.supabase.co', SB_KEY = 'sb_publishable_dPkzVxWoTvXLkaIYwy9xQw_X6G49pGS';   // public project address + publishable key (same as the Atlas)
const roomOk = r => /^tmap-[a-z0-9]{12}$/.test(r || '');
let pingCh = null;
function pingBar() {
  let b = $('#pingBar');
  if (!ME) { if (b) b.remove(); return; }
  if (!b) { b = h('div', { id: 'pingBar' }); $('#top').after(b); }
  const secs = Math.max(0, Math.round((Date.now() - ME.t) / 1000));
  const ago = secs < 90 ? secs + 's ago' : Math.round(secs / 60) + ' min ago';
  b.textContent = '';
  b.append(h('span', null, '\ud83d\udccd ', h('b', { text: (MAPNAME[ME.map] || ME.map) }), ' \u00b7 ' + ago), h('a', { class: 'go', href: mapUrl(ME.map, ME.x, ME.z), text: 'Show on map' }),
    h('button', { class: 'go', text: 'Spawns + extracts', onclick: () => { MAPS_OPEN = ME.map; go('maps'); } }));
}
let MAPS_OPEN = null;
async function pingInit() {
  const m = /room=([a-z0-9-]+)/i.exec(location.hash);
  if (m && roomOk(m[1].toLowerCase())) { LS.set('room', m[1].toLowerCase()); history.replaceState(null, '', location.pathname + location.search); }
  const room = LS.get('room', '');
  if (!roomOk(room)) return;
  try {
    if (!window.supabase) await new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = 'vendor/supabase/supabase.js'; sc.onload = ok; sc.onerror = () => bad(new Error('load')); document.head.append(sc); });
    const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    pingCh = sb.channel(room, { config: { broadcast: { self: false } } });
    pingCh.on('broadcast', { event: 'callout' }, msg => {
      const p = msg && msg.payload; if (!p || typeof p !== 'object' || p.clear === true) return;
      const x = +p.x, z = +p.z, mk = typeof p.map === 'string' ? p.map.slice(0, 40) : '';
      if (!Number.isFinite(x) || !Number.isFinite(z) || !MAPNAME[mk]) return;
      ME = { map: mk, x, z, y: +p.y || 0, t: Date.now(), who: typeof p.who === 'string' ? p.who.slice(0, 40) : '' };
      pingBar(); if (tab === 'maps') render();
    });
    pingCh.subscribe();
    setInterval(pingBar, 15000);
  } catch (e) { console.warn('ping', e.message); }
}

/* ---------------- shell ---------------- */
let tab = LS.get('tab', 'quests');
const TABS = { quests: renderQuests, maps: renderMaps, ammo: renderAmmo, traders: renderTraders, hideout: renderHideout, items: renderItems };
function render() {
  const y = window.scrollY;
  view.textContent = '';
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  (TABS[tab] || renderQuests)();
  if (tab !== 'items') view.append(h('p', { class: 'foot' }, 'Data: tarkov.dev \u00b7 built ' + D.built + ' \u00b7 ', h('a', { href: 'index.html', text: 'Map Atlas' })));
  window.scrollTo(0, y);
}
function go(t) { tab = t; LS.set('tab', t); render(); window.scrollTo(0, 0); }
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => go(b.dataset.t)));
fetch('guide-data.json?v=' + Date.now().toString(36).slice(0, -3)).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
  D = d; MAPNAME = Object.fromEntries(d.maps.map(m => [m.k, m.n])); QID = Object.fromEntries(d.quests.map(q => [q.id, q]));
  render(); pingInit();
}).catch(e => { view.textContent = ''; view.append(h('p', { class: 'empty', text: 'Could not load the guide data (' + e.message + '). Check your connection and reload.' })); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
