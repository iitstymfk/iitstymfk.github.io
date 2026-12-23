'use strict';
/* Tarkov Map Atlas - static site, no build step.
   Map tiles + layout come from the tarkov.dev community maps (maps.json), game data from the tarkov.dev GraphQL API. */

const MAPS_URL = 'https://raw.githubusercontent.com/the-hideout/tarkov-dev/main/src/data/maps.json';
const API = 'https://api.tarkov.dev/graphql';
const ORDER = ['ground-zero', 'factory', 'customs', 'woods', 'shoreline', 'interchange', 'reserve', 'lighthouse', 'streets-of-tarkov', 'the-lab', 'terminal'];
const NAMES = { 'ground-zero': 'Ground Zero', factory: 'Factory', customs: 'Customs', woods: 'Woods', shoreline: 'Shoreline', interchange: 'Interchange', reserve: 'Reserve', lighthouse: 'Lighthouse', 'streets-of-tarkov': 'Streets of Tarkov', 'the-lab': 'The Lab', terminal: 'Terminal' };
const LOOT_STEPS = [0, 10e3, 20e3, 30e3, 40e3, 50e3, 60e3, 75e3, 100e3, 125e3, 150e3, 200e3, 250e3, 300e3, 400e3, 500e3, 600e3, 750e3, 1e6, 1.5e6, 2e6];
const VALUABLE_CONT = /safe|weapon box|medcase|med case|grenade box|technical supply|ground cache|jacket|cash register|duffle|toolbox|pc block|drawer|medbag|ammo box|bank|lab|cache|stash/i;
const TRADER_COLORS = { prapor: '#c9a13b', therapist: '#d98aa6', fence: '#8d9684', skier: '#c2503f', peacekeeper: '#5aa0c8', mechanic: '#e08a3c', ragman: '#b58be0', jaeger: '#7fa35a', ref: '#4fd0c4', lightkeeper: '#e6e6a0' };
const FACTIONS = [['pmc', 'PMC', '#4fd07a'], ['scav', 'Scav', '#e0a23c'], ['shared', 'Shared', '#3fd0c0']];
const LAYERS = [
  ['extracts', 'Extracts', '#4fd07a'],
  ['transits', 'Transits', '#5aa0c8'],
  ['quests', 'Quest objectives', '#c8a24a'],
  ['loot', 'High-tier loose loot', '#ffc83d'],
  ['containers', 'Containers', '#3fc7d9'],
  ['locks', 'Keys / locked doors', '#e08a3c'],
  ['boss', 'Boss spawns', '#d94f3f'],
  ['pmc', 'PMC spawns', '#9bd36a'],
  ['scav', 'Scav spawns', '#c9a13b'],
  ['pins', 'My pins', '#ff6fb5']
];
// container colours by type (canvas dots); first match wins
const CONT_COLORS = [[/safe/i, '#f2c94c', 'Safe'], [/weapon|crate|rifle/i, '#d9573f', 'Weapon box'], [/med/i, '#ee7aa0', 'Medical'], [/tech|pc block|computer|server/i, '#5aa0c8', 'Tech'],
  [/cash|register/i, '#f0e07a', 'Cash register'], [/grenade|ammo/i, '#e08a3c', 'Ammo / grenades'], [/cache|stash|buried/i, '#b58be0', 'Cache / stash'], [/jacket|duffle|bag|sport/i, '#9bd36a', 'Jackets / bags'],
  [/tool|drawer|filing|cabinet|shelf/i, '#7fc7b0', 'Toolbox / drawers']];
const contColor = name => (CONT_COLORS.find(c => c[0].test(name)) || [0, '#3fc7d9'])[1];
// loose loot colour tiers by the best item's value
const LOOT_TIERS = [[1e6, '#c46bff', '1M+'], [500e3, '#ff5a3c', '500k+'], [250e3, '#ff9b2e', '250k+'], [0, '#ffc83d', 'your minimum']];
const LOOT_CATS = [['tech', 'Tech'], ['valuables', 'Valuables'], ['meds', 'Meds'], ['ammo', 'Ammo'], ['keys', 'Keys'], ['weapons', 'Weapons / mods'], ['gear', 'Gear'], ['barter', 'Barter'], ['food', 'Food'], ['other', 'Other']];
const IT_BASE = 'id name shortName iconLink basePrice avg24hPrice width height';
const IT_RICH = IT_BASE + ' lastLowPrice wikiLink types categories{ name } sellFor{ priceRUB vendor{ name normalizedName } }';
const KEY_RICH = IT_RICH + ' usedInTasks{ id name }';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids) if (c != null) n.append(c.nodeType ? c : document.createTextNode(c));
  return n;
};
const store = {
  get(k, d) { try { const v = localStorage.getItem('tmap.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tmap.' + k, JSON.stringify(v)); } catch { /* storage may be unavailable */ } }
};
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n));
const roubles = n => n ? Math.round(n).toLocaleString('en-US') + ' ₽' : 'n/a';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bestTrader = i => (i && i.sellFor || []).filter(s => s.vendor && s.vendor.normalizedName !== 'flea-market' && s.priceRUB > 0).sort((a, b) => b.priceRUB - a.priceRUB)[0] || null;
const fleaPrice = i => (i && (i.avg24hPrice || i.lastLowPrice)) || 0;
const price = i => i ? (fleaPrice(i) || (bestTrader(i) || {}).priceRUB || i.basePrice || 0) : 0;
function itemCat(i) {
  const t = new Set(i.types || []), c = (i.categories || []).map(x => x.name).join('|');
  if (t.has('keys') || /key/i.test(c)) return 'keys';
  if (t.has('ammo') || t.has('ammoBox')) return 'ammo';
  if (t.has('meds') || t.has('injectors') || /medic|stimul|drug/i.test(c)) return 'meds';
  if (t.has('gun') || t.has('mods') || t.has('suppressor') || t.has('preset') || t.has('grenade')) return 'weapons';
  if (['armor', 'helmet', 'rig', 'backpack', 'armorPlate', 'headphones', 'glasses', 'wearable'].some(x => t.has(x))) return 'gear';
  if (t.has('provisions') || /food|drink/i.test(c)) return 'food';
  if (/jewel|valuable|money/i.test(c)) return 'valuables';
  if (/electron|info|battery|flash|drive/i.test(c)) return 'tech';
  if (t.has('barter') || /barter|building|household|tool|fuel|flammable|medical supplies|other/i.test(c)) return 'barter';
  return 'other';
}
const catOn = k => F.lootCats[k] !== false;

let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 5000); }
function status(msg) { $('#status').textContent = msg || ''; }

/* ---------- persisted settings ---------- */
const D = {
  layers: { extracts: true, transits: true, quests: true, loot: true, containers: true, locks: true, boss: true, pmc: false, scav: false, pins: true },
  fac: { pmc: true, scav: true, shared: true },
  extOff: [], keyOff: [], lootOff: [], hidden: [], cont: {},
  lootMin: 8, perSlot: false, lootSearch: '', mk: 100, op: 100, labels: false, clear: false, lvl: 79, keySort: false, open: {},
  cluster: true, areaLabels: true, floorHide: false, heat: false, lootCats: {}, onlyTracked: false, lkOnly: false
};
const F = Object.assign({}, D, store.get('f', {}));
F.layers = Object.assign({}, D.layers, F.layers); F.fac = Object.assign({}, D.fac, F.fac);
const sets = { extOff: new Set(F.extOff), keyOff: new Set(F.keyOff), lootOff: new Set(F.lootOff), hidden: new Set(F.hidden) };
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { for (const k of Object.keys(sets)) F[k] = [...sets[k]]; store.set('f', F); }, 150);
}

/* ---------- state ---------- */
const S = { maps: [], cur: null, map: null, rot: 0, cache: {}, tasks: null, groups: {}, traders: null, floorLayer: null, canvas: null, base: null, selQuests: new Set(), done: new Set(store.get('done', [])), index: [], locked: false,
  raw: {}, floors: [], floor: -1, track: new Set(store.get('track', [])), qprog: store.get('qprog', {}), pins: store.get('pins', {}), tool: null, allKeys: null };

/* ---------- network ---------- */
async function gql(query) {
  let r;
  try { r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) }); }
  catch (e) { S.apiDown = true; throw e; }  // network/CORS failure (their error pages have no CORS headers)
  let j = null;
  try { j = await r.json(); } catch { /* non-JSON error page */ }
  if (!r.ok) { S.apiDown = true; throw new Error('API ' + r.status + (j && j.errors ? ': ' + j.errors.map(e => e.message || e).join('; ') : '')); }
  if (!j) throw new Error('API returned no JSON');
  if (j.errors && !j.data) throw new Error(j.errors.map(e => e.message || e).join('; '));
  S.apiDown = false;
  return j.data;
}
async function firstOk(queries, pick) {
  let last;
  for (const q of queries) { try { const out = pick(await gql(q)); if (out != null) return out; } catch (e) { last = e; if (S.apiDown) break; } }  // server down: other variants would fail the same way
  if (last) console.warn('query variants failed', last.message);
  if (S.apiDown) apiDownNote();
  return null;
}
let apiNoteT = 0;
function apiDownNote() {
  if (Date.now() - apiNoteT < 8000) return;
  apiNoteT = Date.now();
  toast('The tarkov.dev API is not answering right now (their server is down). Map tiles still work; switch maps or reload later to retry the markers.');
}

/* ---------- coordinates ---------- */
function ll(p) {
  const a = (S.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return L.latLng(p.x * s + p.z * c, p.x * c - p.z * s);
}
function unll(q) {
  const a = (S.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return { x: q.lng * c + q.lat * s, z: -q.lng * s + q.lat * c };
}
const hasPos = p => p && Number.isFinite(p.x) && Number.isFinite(p.z);
const centroid = pts => pts && pts.length ? { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts[0].y, z: pts.reduce((a, p) => a + p.z, 0) / pts.length } : null;
const ptOf = o => o && (hasPos(o.position) ? o.position : centroid(o.outline) || (hasPos(o.top) && hasPos(o.bottom) ? { x: (o.top.x + o.bottom.x) / 2, y: o.top.y, z: (o.top.z + o.bottom.z) / 2 } : null));
const pid = p => Math.round(p.x) + '_' + Math.round(p.z);

/* ---------- icons and popups ---------- */
function shape(kind, color) {
  const st = `fill="${color}" stroke="#0b0d0a" stroke-width="1.6" stroke-linejoin="round"`;
  switch (kind) {
    case 'diamond': return `<svg viewBox="0 0 22 22"><path d="M11 1 21 11 11 21 1 11Z" ${st}/></svg>`;
    case 'tri': return `<svg viewBox="0 0 22 22"><path d="M11 2 20 19H2Z" ${st}/></svg>`;
    case 'key': return `<svg viewBox="0 0 22 22"><circle cx="7" cy="11" r="5" ${st}/><rect x="10" y="9.5" width="10" height="3" ${st}/><rect x="16" y="11" width="2.5" height="4" ${st}/></svg>`;
    case 'exit': return `<svg viewBox="0 0 22 22"><path d="M2 3h10v4H6v8h6v4H2Z" ${st}/><path d="M12 6l8 5-8 5v-3H8V9h4Z" ${st}/></svg>`;
    case 'skull': return `<svg viewBox="0 0 22 22"><path d="M11 2C6 2 3 5.4 3 9.6c0 2.6 1.2 4.4 3 5.4V19h10v-4c1.8-1 3-2.8 3-5.4C19 5.4 16 2 11 2Z" ${st}/><circle cx="7.8" cy="10" r="2" fill="#0b0d0a"/><circle cx="14.2" cy="10" r="2" fill="#0b0d0a"/><path d="M10 14h2l-1-2Z" fill="#0b0d0a"/></svg>`;
    case 'pin': return `<svg viewBox="0 0 22 22"><path d="M11 21s-7-7.2-7-12a7 7 0 0 1 14 0c0 4.8-7 12-7 12Z" ${st}/><circle cx="11" cy="9" r="2.6" fill="#0b0d0a"/></svg>`;
    case 'transit': return `<svg viewBox="0 0 22 22"><rect x="2" y="2" width="18" height="18" rx="4" ${st}/><path d="M6 8h8l-2.5-2.5M16 14H8l2.5 2.5" fill="none" stroke="#0b0d0a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    case 'spot': return `<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="9" fill="none" stroke="${color}" stroke-width="3"/><circle cx="11" cy="11" r="3.5" ${st}/></svg>`;
    default: return `<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="8" ${st}/></svg>`;
  }
}
function icon(kind, color) {
  const s = 22 * F.mk / 100;
  return L.divIcon({ className: '', iconSize: [s, s], iconAnchor: [s / 2, s / 2], html: `<div class="mk">${shape(kind, color)}</div>` });
}
const rad = r => r * F.mk / 100;
function pop(title, meta, body, hideId, extra) {
  return `<div class="pop"><h5>${esc(title)}</h5>${meta ? `<div class="m">${esc(meta)}</div>` : ''}${body || ''}` +
    `<div class="acts">${hideId ? `<button data-hide="${esc(hideId)}">Hide this</button>` : ''}${extra || ''}</div></div>`;
}
function itemRow(i, sub) {
  if (sub == null) {
    const fl = fleaPrice(i), tr = bestTrader(i), slots = Math.max(1, (i.width || 1) * (i.height || 1));
    const parts = [];
    if (fl) parts.push(`Flea ${fmt(fl)}`);
    if (tr) parts.push(`${esc(tr.vendor.name)} ${fmt(tr.priceRUB)}`);
    if (!parts.length) parts.push(roubles(price(i)));
    if (slots > 1) parts.push(`${fmt(price(i) / slots)}/slot`);
    sub = parts.join(' · ');
  }
  const name = i.wikiLink ? `<a href="${esc(i.wikiLink)}" target="_blank" rel="noopener">${esc(i.name)}</a>` : esc(i.name);
  return `<div class="it">${i.iconLink ? `<img src="${esc(i.iconLink)}" alt="" loading="lazy">` : ''}<span>${name}<br><span class="m">${sub}</span></span></div>`;
}
const shareBtn = p => p ? `<button data-share="${Math.round(p.x)},${Math.round(p.z)}">Share spot</button>` : '';
function bossesAt(d, zone) {
  if (!zone || !d.bosses) return '';
  const z = zone.toLowerCase();
  return d.bosses.filter(b => (b.spawnLocations || []).some(l => (l.name || '').toLowerCase().replace(/\s+/g, '') === z.replace(/^zone/, '').replace(/\s+/g, '') || z.includes((l.name || '').toLowerCase().replace(/\s+/g, ''))))
    .map(b => `<b>${esc(b.boss?.name || 'Boss')}</b> ${Math.round((b.spawnChance || 0) * 100)}%`).join(', ');
}
const hid = (type, id) => `${S.cur.key}:${type}:${id}`;
const isHidden = (type, id) => sets.hidden.has(hid(type, id));

/* ---------- map list ---------- */
async function loadMapDefs() {
  let defs = [];
  try {
    const j = await (await fetch(MAPS_URL)).json();
    defs = j.map(g => {
      const v = (g.maps || []).find(m => m.projection === 'interactive') || (g.maps || [])[0];
      return v ? { key: g.normalizedName, name: NAMES[g.normalizedName] || g.normalizedName.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), def: v } : null;
    }).filter(Boolean).filter(m => m.def.tilePath || m.def.svgPath);
  } catch (e) { toast('Could not load the map list: ' + e.message); }
  const rank = k => { const i = ORDER.indexOf(k); return i < 0 ? 99 : i; };
  defs.sort((a, b) => rank(a.key) - rank(b.key) || a.name.localeCompare(b.name));
  return defs;
}
function buildTabs() {
  const nav = $('#mapTabs'); nav.textContent = '';
  for (const sel of [$('#mapSelect'), $('#ovMap')]) { sel.textContent = ''; sel.onchange = () => { location.hash = sel.value; }; }
  for (const m of S.maps) {
    nav.append(el('button', { 'data-k': m.key, text: m.name, onclick: () => { location.hash = m.key; } }));
    $('#mapSelect').append(el('option', { value: m.key, text: m.name }));
    $('#ovMap').append(el('option', { value: m.key, text: m.name }));
  }
}

/* ---------- API data ---------- */
function loadMapData(entry) {
  if (S.cache[entry.key] && !S.cache[entry.key].failed) return S.cache[entry.key];
  const d = S.cache[entry.key] = { loaded: {}, promises: {} };
  const P = '{x y z}';
  const jobs = {
    extracts: [`extracts{ id name faction position${P} outline${P} }`, `extracts{ id name faction position${P} }`, `extracts{ id name faction outline${P} }`],
    transits: [`transits{ id description conditions map{ normalizedName name } position${P} }`, `transits{ id description position${P} }`, `transits{ id description }`],
    spawns: [`spawns{ zoneName sides categories position${P} }`],
    containers: [`lootContainers{ lootContainer{ id name normalizedName } position${P} }`],
    loose: [`lootLoose{ items{ ${IT_RICH} } position${P} }`, `lootLoose{ items{ ${IT_BASE} } position${P} }`, `lootLoose{ items{ ${IT_BASE} } positions${P} }`],
    locks: [`locks{ lockType needsPower key{ ${KEY_RICH} } position${P} }`, `locks{ lockType key{ ${IT_BASE} } position${P} }`, `locks{ key{ ${IT_BASE} } position${P} }`],
    bosses: [`bosses{ boss{ name normalizedName imagePortraitLink health{ max } items{ ${IT_BASE} } } spawnChance spawnTime spawnTrigger spawnLocations{ name chance } escorts{ boss{ name } amount{ count chance } } }`,
      `bosses{ boss{ name imagePortraitLink } spawnChance spawnLocations{ name chance } escorts{ boss{ name } amount{ count chance } } }`,
      `bosses{ boss{ name } spawnChance spawnLocations{ name chance } }`, `bosses{ boss{ name } spawnChance }`],
    info: [`raidDuration players enemies minPlayerLevel maxPlayerLevel wiki accessKeys{ ${IT_BASE} }`, `raidDuration players enemies`]
  };
  // 2026-12-16: tarkov.dev retired GraphQL; the `jobs` queries above are kept for reference, data now comes from the JSON API (data-json.js)
  const FIELD = { extracts: 'extracts', transits: 'transits', spawns: 'spawns', containers: 'lootContainers', loose: 'lootLoose', locks: 'locks', bosses: 'bosses' };
  for (const name of Object.keys(jobs)) {
    d.promises[name] = TJ.mapPart(name, entry.key).then(list => { S.apiDown = false; return list[0] || null; })
      .catch(e => { console.warn('tarkov.dev JSON', name, e.message); S.apiDown = true; apiDownNote(); return null; }).then(m => {
      d[name] = !m ? null : name === 'info' ? m : m[FIELD[name]];
      d.loaded[name] = !!m;
      if (!m) d.failed = true;  // retry next time this map is opened
      return d[name];
    });
  }
  return d;
}
async function loadTasks() {
  if (S.tasks && !S.tasksFailed) return S.tasks;
  const cached = store.get('tasks', null);
  if (cached && Date.now() - cached.t < 3 * 3600e3 && cached.v === 4) { S.tasks = cached.d; return S.tasks; }
  const Z = 'zones{ map{ normalizedName } position{x y z} outline{x y z} }';
  const head = 'id name wikiLink minPlayerLevel kappaRequired trader{ name normalizedName } map{ normalizedName }';
  const RK = 'requiredKeys{ id name shortName iconLink }', IT = 'items{ id name shortName iconLink } count foundInRaid';
  const rich = `{ tasks{ ${head} lightkeeperRequired experience taskRequirements{ task{ id name } } objectives{ id type description optional maps{ normalizedName }
    ... on TaskObjectiveBasic{ ${Z} ${RK} } ... on TaskObjectiveMark{ ${Z} ${RK} markerItem{ name } } ... on TaskObjectiveShoot{ ${Z} count targetNames }
    ... on TaskObjectiveUseItem{ ${Z} } ... on TaskObjectiveItem{ ${Z} ${IT} }
    ... on TaskObjectiveQuestItem{ ${Z} ${RK} questItem{ name shortName iconLink } count possibleLocations{ map{ normalizedName } positions{x y z} } } } } }`;
  const full = `{ tasks{ ${head} objectives{ id type description optional maps{ normalizedName }
    ... on TaskObjectiveBasic{ ${Z} } ... on TaskObjectiveMark{ ${Z} } ... on TaskObjectiveShoot{ ${Z} } ... on TaskObjectiveUseItem{ ${Z} }
    ... on TaskObjectiveItem{ ${Z} }
    ... on TaskObjectiveQuestItem{ ${Z} possibleLocations{ map{ normalizedName } positions{x y z} } } } } }`;
  const mid = `{ tasks{ ${head} objectives{ id type description optional maps{ normalizedName } ... on TaskObjectiveBasic{ ${Z} } ... on TaskObjectiveQuestItem{ possibleLocations{ map{ normalizedName } positions{x y z} } } } } }`;
  const low = `{ tasks{ ${head} objectives{ id type description optional maps{ normalizedName } } } }`;
  let tasks = null;  // 2026-12-16: JSON API (data-json.js); the GraphQL variants above are kept for reference
  try { tasks = await TJ.tasks(); S.apiDown = false; } catch (e) { console.warn('tarkov.dev JSON tasks', e.message); S.apiDown = true; }
  if (!tasks) {
    S.tasksFailed = true;
    if (cached && cached.d && cached.d.length) { S.tasks = cached.d; toast('Quest data: tarkov.dev API is down, showing your last saved copy.'); return S.tasks; }
    if (!S.apiDown) toast('Quest data could not be loaded from the tarkov.dev API.');
    S.tasks = []; return S.tasks;
  }
  S.tasksFailed = false;
  S.tasks = tasks;
  store.set('tasks', { t: Date.now(), v: 4, d: tasks });
  return tasks;
}

/* ---------- map creation ---------- */
function rotBounds(b) { return b && b.length >= 2 ? L.latLngBounds(ll({ x: b[0][0], z: b[0][1] }), ll({ x: b[1][0], z: b[1][1] })) : null; }
function pickYSign(def, points) {
  const t = def.transform;
  if (!t || !points.length) return -1;
  const score = sgn => points.reduce((n, p) => {
    const q = ll(p), px = t[0] * q.lng + t[1], py = sgn * t[2] * q.lat + t[3];
    return n + (px >= -8 && px <= 264 && py >= -8 && py <= 264 ? 1 : 0);
  }, 0);
  return score(-1) >= score(1) ? -1 : 1;
}
async function svgLayerUrl(def) {
  if (!def.svgLayer) return def.svgPath;
  try {
    const doc = new DOMParser().parseFromString(await (await fetch(def.svgPath)).text(), 'image/svg+xml');
    doc.documentElement.querySelectorAll(':scope > g').forEach(g => {
      const id = g.getAttribute('id') || g.getAttribute('inkscape:label');
      if (id && id !== def.svgLayer) g.setAttribute('style', 'display:none');
    });
    return URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' }));
  } catch { return def.svgPath; }
}
function tileOpts(def, extra) { return Object.assign({ tileSize: def.tileSize || 256, minZoom: def.minZoom ?? 1, maxNativeZoom: def.maxZoom ?? 6, maxZoom: (def.maxZoom ?? 6) + 1, noWrap: true, opacity: F.op / 100 }, extra); }

async function openMap(key, view) {
  const entry = S.maps.find(m => m.key === key) || S.maps[0];
  if (!entry) return;
  S.cur = entry; S.floors = (entry.def.layers || []).filter(l => l.tilePath || l.svgLayer); S.floor = -1; S.mapReady = false;
  $$('#mapTabs button').forEach(b => b.classList.toggle('on', b.dataset.k === entry.key));
  $('#mapSelect').value = entry.key; $('#ovMap').value = entry.key;
  document.title = entry.name + ' - Tarkov Map Atlas';
  store.set('lastMap', entry.key);
  status('Loading ' + entry.name + '...');

  const def = entry.def;
  S.rot = def.coordinateRotation || 0;
  const data = loadMapData(entry);
  await data.promises.extracts;           // used to calibrate the Y axis before the CRS is created
  if (S.cur !== entry) return;
  const pts = (data.extracts || []).map(ptOf).filter(hasPos);
  const ySign = pickYSign(def, pts);

  if (S.map) { S.map.remove(); S.map = null; }
  S.groups = {}; S.floorLayer = null; S.index = []; S.base = null; S.raw = {}; S.heat = null; S.tool = null; S.measure = null;
  const t = def.transform;
  const crs = t ? L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(t[0], t[1], t[2] * ySign, t[3]) }) : L.CRS.Simple;
  const bounds = rotBounds(def.bounds);
  S.map = L.map('map', { crs, minZoom: def.minZoom ?? 1, maxZoom: (def.maxZoom ?? 6) + 1, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90, tapTolerance: 20, bounceAtZoomLimits: false, preferCanvas: true });
  S.canvas = L.canvas({ padding: 0.5, tolerance: 8 });
  S.map.attributionControl.setPrefix(false);

  const inside = bounds && pts.length ? pts.filter(p => bounds.pad(0.05).contains(ll(p))).length / pts.length : 0;
  const author = def.author ? `Map by ${def.author}` : 'Map: tarkov.dev';
  $('#mapCredit').textContent = def.author ? ` (this map by ${def.author})` : '';
  if (def.tilePath) {
    S.base = L.tileLayer(def.tilePath, tileOpts(def, { bounds: inside > 0.6 ? bounds.pad(0.1) : undefined, attribution: author })).addTo(S.map);
  } else if (def.svgPath && bounds) {
    const sb = def.svgBounds ? rotBounds(def.svgBounds) : bounds;
    svgLayerUrl(def).then(url => { if (S.cur === entry && S.map) S.base = L.imageOverlay(url, sb, { attribution: author, opacity: F.op / 100 }).addTo(S.map); });
  }
  if (bounds) { S.map.fitBounds(bounds); S.map.setMaxBounds(bounds.pad(0.6)); } else S.map.setView([0, 0], 2);
  if (S.locked) setLock(true);

  for (const k of Object.keys(counts)) delete counts[k];
  for (const [k] of LAYERS) S.groups[k] = L.layerGroup();
  Object.entries(S.groups).forEach(([k, g]) => { if (F.layers[k]) g.addTo(S.map); });
  S.map.on('mousemove', e => { const p = unll(e.latlng); $('#coords').textContent = `x ${p.x.toFixed(0)}  z ${p.z.toFixed(0)}`; });
  S.map.on('click', e => { if (S.tool) return toolClick(e); if (innerWidth <= 820) document.body.classList.remove('open'); });
  S.map.on('contextmenu', spotMenu);
  let zt; S.map.on('zoomend', () => { clearTimeout(zt); zt = setTimeout(() => { reflushAll(); sizeLabels(); }, 60); });
  S.map.on('moveend', () => { if (S.shareT) clearTimeout(S.shareT); });
  S.labels = L.layerGroup().addTo(S.map); drawAreaLabels(def);
  addTools();
  buildFloors(def);
  buildLayerList();
  $('#bossList').textContent = 'Loading...';
  status('');

  const G = S.groups;
  const after = (k, fn) => data.promises[k].then(() => { if (S.groups === G) fn(data); }).catch(e => console.warn(k, e));
  drawExtracts(data); buildExtractList(data);
  after('transits', drawTransits); after('spawns', drawSpawns);
  after('locks', d => { buildKeyList(d); drawLocks(d); });
  after('containers', d => { buildContainers(d); drawContainers(d); });
  after('loose', d => { prepLoot(d); drawLoot(d); });
  after('bosses', drawBosses);
  after('info', drawMapInfo);
  drawPins();
  if (view) applyView(view);
  S.focusLayer = null;
  if (view && view.focus && !S.pendingFocus) S.pendingFocus = hashFocus(entry.key, view);
  S.mapReady = true;
  if (typeof squadTrack === 'function') squadTrack();
  if (S.pendingFocus && S.pendingFocus.map === entry.key) { const pf = S.pendingFocus; S.pendingFocus = null; showFocus(pf); }
  updateHiddenBox();
  const tasks = await loadTasks();
  if (S.cur !== entry) return;
  buildTraders(tasks);
  renderQuests(); renderTracker();
  if (inside < 0.6 && pts.length) console.warn('marker/bounds calibration looks off for', entry.key, inside);
}
const curData = () => S.cur && S.cache[S.cur.key];

function buildFloors(def) {
  const sec = $('#floorSec'), list = $('#floorList'); list.textContent = '';
  const layers = S.floors;
  sec.hidden = !layers.length;
  if (!layers.length) return;
  const set = (i, btn) => {
    if (S.floorLayer) { S.map.removeLayer(S.floorLayer); S.floorLayer = null; }
    $$('button', list).forEach(b => b.classList.toggle('on', b === btn));
    S.floor = i;
    const l = layers[i];
    if (l && l.tilePath) S.floorLayer = L.tileLayer(l.tilePath, tileOpts(def)).addTo(S.map);
    else if (l && l.svgLayer && def.svgPath) {
      const b = def.svgBounds ? rotBounds(def.svgBounds) : rotBounds(def.bounds), entry = S.cur;
      if (b) svgLayerUrl({ svgPath: def.svgPath, svgLayer: l.svgLayer }).then(url => { if (S.cur === entry && S.floor === i && S.map) S.floorLayer = L.imageOverlay(url, b, { opacity: F.op / 100 }).addTo(S.map); });
    }
    restyleFloors(); reflushAll();
    $('#floorNote').textContent = i < 0 ? 'Markers on upper floors / underground are faded.' : `Showing ${l.name}: markers on other levels are faded.`;
  };
  const base = el('button', { class: 'on', text: 'Ground' }); base.onclick = () => set(-1, base); list.append(base);
  layers.forEach((l, i) => { const b = el('button', { text: l.name }); b.onclick = () => set(i, b); list.append(b); });
}

/* ---------- area labels ---------- */
function drawAreaLabels(def) {
  S.labels.clearLayers(); if (!F.areaLabels) return;
  for (const lb of def.labels || []) {
    if (!lb.position || !lb.text) continue;
    const p = { x: lb.position[0], z: lb.position[1], y: lb.bottom ?? 0 };
    const m = L.marker(ll(p), { interactive: false, keyboard: false, icon: L.divIcon({ className: 'alblw', iconSize: [0, 0], html: `<div class="albl" style="--r:${lb.rotation || 0}deg;--s:${(lb.size || 70) / 100}">${esc(lb.text)}</div>` }) });
    S.labels.addLayer(m);
  }
  sizeLabels();
}
function sizeLabels() {
  if (!S.map || !S.cur) return;
  const z = S.map.getZoom(), z0 = S.cur.def.minZoom ?? 1;
  document.documentElement.style.setProperty('--lz', Math.min(2.6, Math.max(.55, Math.pow(1.45, z - z0 - 1))).toFixed(3));
}

/* ---------- layer switches ---------- */
const counts = {};
function setCount(k, n) {
  counts[k] = n;
  const c = $(`.layer[data-k="${k}"] .n`); if (c) c.textContent = n;
}
function setLayer(k, on) {
  F.layers[k] = on; save();
  $$(`.layer[data-k="${k}"]`).forEach(r => r.classList.toggle('off', !on));
  $$(`#ovLayers button[data-k="${k}"]`).forEach(b => b.classList.toggle('off', !on));
  const g = S.groups[k]; if (g && S.map) { if (on) g.addTo(S.map); else S.map.removeLayer(g); }
}
function buildLayerList() {
  const box = $('#layerList'), ov = $('#ovLayers'); box.textContent = ''; ov.textContent = '';
  for (const [k, name, color] of LAYERS) {
    const row = el('div', { class: 'layer' + (F.layers[k] ? '' : ' off'), 'data-k': k, role: 'switch' },
      el('span', { class: 'dot', style: `background:${color}` }), name, el('span', { class: 'n', text: counts[k] ?? '' }));
    row.onclick = () => setLayer(k, !F.layers[k]);
    box.append(row);
    const b = el('button', { 'data-k': k, class: F.layers[k] ? '' : 'off', title: name, 'aria-label': name, style: `background:${color}` });
    b.onclick = () => setLayer(k, !F.layers[k]);
    ov.append(b);
  }
}
function everything(on) {
  for (const [k] of LAYERS) setLayer(k, on);
  if (on) { sets.extOff.clear(); sets.keyOff.clear(); for (const f of FACTIONS) F.fac[f[0]] = true; }
  save(); redrawAll();
}
function redrawAll() {
  const d = curData(); if (!d || !S.map) return;
  drawExtracts(d); buildExtractList(d);
  if (d.transits) drawTransits(d);
  if (d.spawns) drawSpawns(d);
  if (d.locks) { buildKeyList(d); drawLocks(d); }
  if (d.containers) { buildContainers(d); drawContainers(d); }
  if (d._spawns) drawLoot(d);
  drawPins();
  renderQuests(); renderTracker();
  updateHiddenBox();
}

function addIndex(name, sub, latlng, layer, type) { S.index.push({ name, sub, latlng, layer, type, n: name.toLowerCase() }); }
const isGP = p => p && typeof p.x === 'number' && typeof p.z === 'number';
function put(group, pos, ico, html, tip, label) {
  const latlng = isGP(pos) ? ll(pos) : pos;
  const m = L.marker(latlng, { icon: ico, riseOnHover: true }).bindPopup(html);
  m._fl = isGP(pos) ? floorOf(pos) : -1;
  if (label && F.labels) m.bindTooltip(label, { permanent: true, direction: 'right', offset: [10, 0], className: 'lbl' });
  else if (tip) m.bindTooltip(tip, { direction: 'top', offset: [0, -10] });
  group.addLayer(m); floorStyle(m);
  return m;
}
// canvas dots are collected per layer and added by flush(), which groups them into clusters when zoomed out
function dot(group, pos, r, fill, html, tip) {
  const latlng = isGP(pos) ? ll(pos) : pos;
  const m = L.circleMarker(latlng, { renderer: S.canvas, radius: rad(r), color: '#0b0d0a', weight: 1.5, fillColor: fill, fillOpacity: .95 }).bindPopup(html);
  m._fl = isGP(pos) ? floorOf(pos) : -1; m._fill = fill;
  if (tip) m.bindTooltip(tip);
  const k = Object.keys(S.groups).find(x => S.groups[x] === group);
  (S.raw[k] ||= []).push(m);
  return m;
}
function startLayer(k) { S.raw[k] = []; const g = S.groups[k]; if (g) g.clearLayers(); return g; }
const CLUSTER_LAYERS = ['containers', 'loot', 'pmc', 'scav'];
function clusterOn() { return F.cluster && S.map && S.cur && S.map.getZoom() < (S.cur.def.maxZoom ?? 6) - 2.4; }
function flush(k) {
  const g = S.groups[k], raw = S.raw[k] || []; if (!g || !S.map) return;
  g.clearLayers();
  const vis = raw.filter(m => !(F.floorHide && !onFloor(m)));
  if (!CLUSTER_LAYERS.includes(k) || !clusterOn() || vis.length < 12) { for (const m of vis) { g.addLayer(m); floorStyle(m); } return; }
  const z = S.map.getZoom(), cell = 46, cells = new Map();
  for (const m of vis) {
    const p = S.map.project(m.getLatLng(), z), id = Math.floor(p.x / cell) + ':' + Math.floor(p.y / cell);
    (cells.get(id) || cells.set(id, []).get(id)).push(m);
  }
  const color = (LAYERS.find(l => l[0] === k) || [])[2] || '#888', name = (LAYERS.find(l => l[0] === k) || [])[1] || k;
  for (const arr of cells.values()) {
    if (arr.length < 3) { for (const m of arr) { g.addLayer(m); floorStyle(m); } continue; }
    const lat = arr.reduce((a, m) => a + m.getLatLng().lat, 0) / arr.length, lng = arr.reduce((a, m) => a + m.getLatLng().lng, 0) / arr.length;
    const sz = Math.round(Math.min(44, 22 + Math.sqrt(arr.length) * 3)) * F.mk / 100;
    const c = L.marker([lat, lng], { icon: L.divIcon({ className: '', iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2], html: `<div class="clu" style="--c:${color}">${arr.length}</div>` }) });
    c.bindTooltip(`${arr.length} ${name.toLowerCase()} - tap to zoom in`, { direction: 'top' });
    c.on('click', () => S.map.fitBounds(L.latLngBounds(arr.map(m => m.getLatLng())).pad(0.3), { maxZoom: Math.ceil((S.cur.def.maxZoom ?? 6) - 2) }));
    g.addLayer(c);
  }
}
function reflushAll() { for (const k of CLUSTER_LAYERS) flush(k); if (S.raw.boss) flush('boss'); }

/* ---------- floors ---------- */
function floorOf(p) {
  const ls = S.floors; if (!ls.length || !p || !Number.isFinite(p.y)) return -1;
  for (let i = 0; i < ls.length; i++) for (const ex of ls[i].extents || []) {
    const h = ex.height; if (!h || p.y < h[0] || p.y > h[1]) continue;
    if (!ex.bounds || !ex.bounds.length) return i;
    for (const b of ex.bounds) { const a = b[0], c = b[1]; if (p.x >= Math.min(a[0], c[0]) && p.x <= Math.max(a[0], c[0]) && p.z >= Math.min(a[1], c[1]) && p.z <= Math.max(a[1], c[1])) return i; }
  }
  return -1;
}
const onFloor = m => (m._fl ?? -1) === S.floor;
function floorStyle(m) {
  const on = onFloor(m), o = on ? 1 : (F.floorHide ? 0 : 0.3);
  if (m.setStyle && !m.setIcon) m.setStyle({ opacity: o, fillOpacity: on ? .95 : o * .9, interactive: on || !F.floorHide });
  else if (m.setOpacity) { m.setOpacity(o); const e = m.getElement && m.getElement(); if (e) e.style.pointerEvents = o ? '' : 'none'; }
}
function restyleFloors() {
  for (const g of Object.values(S.groups)) g.eachLayer(m => { if (m._fl !== undefined) floorStyle(m); });
  if (F.floorHide) reflushAll();
}

/* ---------- extracts ---------- */
const extFac = e => { const f = (e.faction || '').toLowerCase(); return f === 'pmc' || f === 'scav' ? f : 'shared'; };
const extId = e => e.id || e.name;
function drawExtracts(d) {
  const g = S.groups.extracts; if (!g) return; g.clearLayers(); let n = 0;
  S.index = S.index.filter(x => x.type !== 'extract');
  for (const e of d.extracts || []) {
    const p = ptOf(e); if (!hasPos(p)) continue;
    const f = extFac(e), id = extId(e);
    if (!F.fac[f] || sets.extOff.has(S.cur.key + ':' + id) || isHidden('ext', id)) continue;
    n++;
    const color = FACTIONS.find(x => x[0] === f)[2];
    const fl = floorOf(p), flName = fl >= 0 ? ` - ${S.floors[fl].name}` : '';
    const m = put(g, p, icon('exit', color), pop(e.name, `${f === 'shared' ? 'Shared (PMC + Scav)' : f.toUpperCase()} extract${flName}`, '', hid('ext', id), shareBtn(p)), e.name, e.name);
    addIndex(e.name, 'Extract', ll(p), m, 'extract');
  }
  setCount('extracts', n);
  $('#extCount').textContent = n ? n + ' shown' : '';
  if (!d.loaded.extracts && !S.apiDown) toast('Extract data unavailable right now.');
}
function buildExtractList(d) {
  const fb = $('#extFaction'); fb.textContent = '';
  for (const [k, name] of FACTIONS) {
    const b = el('button', { class: F.fac[k] ? 'on' : '', text: name });
    b.onclick = () => { F.fac[k] = !F.fac[k]; save(); drawExtracts(d); buildExtractList(d); };
    fb.append(b);
  }
  const box = $('#extList'); box.textContent = '';
  const list = (d.extracts || []).filter(e => hasPos(ptOf(e))).sort((a, b) => extFac(a).localeCompare(extFac(b)) || a.name.localeCompare(b.name));
  if (!list.length) { box.append(el('div', { class: 'li', text: d.loaded.extracts ? 'No extracts listed.' : 'Loading...' })); return; }
  for (const e of list) {
    const id = S.cur.key + ':' + extId(e), on = !sets.extOff.has(id), f = extFac(e);
    const cb = el('input', { type: 'checkbox' }); cb.checked = on;
    const row = el('div', { class: 'li' + (on && F.fac[f] ? '' : ' off') }, cb,
      el('span', { class: 't', onclick: () => flyTo(ll(ptOf(e))) }, e.name, el('small', { text: f === 'shared' ? 'Shared' : f.toUpperCase() })));
    cb.onchange = () => { cb.checked ? sets.extOff.delete(id) : sets.extOff.add(id); save(); row.classList.toggle('off', !cb.checked); drawExtracts(d); };
    box.append(row);
  }
}

/* ---------- transits, spawns ---------- */
function drawTransits(d) {
  const g = S.groups.transits; g.clearLayers(); let n = 0;
  S.index = S.index.filter(x => x.type !== 'transit');
  for (const t of d.transits || []) {
    const p = ptOf(t); if (!hasPos(p)) continue;
    const id = t.id || pid(p); if (isHidden('tr', id)) continue; n++;
    const to = t.map && (t.map.name || t.map.normalizedName);
    const body = `${t.conditions ? `<div class="m">${esc(t.conditions)}</div>` : ''}${t.map && t.map.normalizedName ? `<div class="acts"><button data-goto="${esc(t.map.normalizedName)}">Open ${esc(to)}</button></div>` : ''}`;
    const m = put(g, p, icon('transit', '#5aa0c8'), pop(to ? 'Transit to ' + to : 'Transit', t.description || '', body, hid('tr', id), shareBtn(p)), t.description || 'Transit', t.description);
    addIndex(t.description || 'Transit', 'Transit', ll(p), m, 'transit');
  }
  setCount('transits', n);
}
function drawSpawns(d) {
  for (const k of ['boss', 'pmc', 'scav']) startLayer(k);
  let a = 0, b = 0, c = 0;
  for (const s of d.spawns || []) {
    const p = s.position; if (!hasPos(p)) continue;
    const id = pid(p); if (isHidden('sp', id)) continue;
    const cats = (s.categories || []).map(x => String(x).toLowerCase()), sides = (s.sides || []).map(x => String(x).toLowerCase());
    const all = sides.includes('all');
    const html = t => pop(t, s.zoneName || '', '', hid('sp', id));
    if (cats.includes('boss')) {
      const who = bossesAt(d, s.zoneName);
      put(S.groups.boss, p, icon('skull', '#d94f3f'), pop('Boss spawn', s.zoneName || '', who ? `<div>${who}</div>` : '', hid('sp', id)), who ? 'Boss: ' + who.replace(/<[^>]+>/g, '') : 'Boss spawn'); c++;
    }
    if ((sides.includes('pmc') || all) && cats.includes('player')) { dot(S.groups.pmc, p, 6, '#9bd36a', html('PMC spawn'), 'PMC spawn'); a++; }
    if ((sides.includes('scav') || all) && (cats.includes('bot') || cats.includes('player') || !cats.length)) { dot(S.groups.scav, p, 6, '#c9a13b', html('Scav spawn'), 'Scav spawn'); b++; }
  }
  flush('pmc'); flush('scav');
  setCount('pmc', a); setCount('scav', b); setCount('boss', c);
}

/* ---------- keys / locks ---------- */
function keyGroups(d) {
  const by = new Map();
  for (const l of d.locks || []) {
    if (!hasPos(l.position) || !l.key) continue;
    const k = by.get(l.key.id) || { key: l.key, locks: [] };
    k.locks.push(l); by.set(l.key.id, k);
  }
  return [...by.values()];
}
function drawLocks(d) {
  const g = S.groups.locks; g.clearLayers(); let n = 0;
  S.index = S.index.filter(x => x.type !== 'key');
  for (const { key: k, locks } of keyGroups(d)) {
    if (sets.keyOff.has(k.id)) continue;
    for (const l of locks) {
      const id = k.id + '@' + pid(l.position); if (isHidden('lk', id)) continue; n++;
      const extra = `<button data-keyoff="${esc(k.id)}">Hide this key everywhere</button><button data-kf="${esc(k.id)}">Key finder</button>${shareBtn(l.position)}`;
      const body = itemRow(k) + keyInfoHtml(k, l.position, d) + (l.needsPower ? '<div class="m">Needs power switched on</div>' : '');
      const m = put(g, l.position, icon('key', '#e08a3c'), pop('Locked ' + (l.lockType || 'door'), 'Opened by', body, hid('lk', id), extra), k.shortName || k.name);
      addIndex(k.name, 'Key', ll(l.position), m, 'key');
    }
  }
  setCount('locks', n);
  $('#keyCount').textContent = n ? n + ' shown' : '';
}
function buildKeyList(d) {
  const box = $('#keyList'); box.textContent = '';
  const q = $('#keySearch').value.trim().toLowerCase();
  let list = keyGroups(d);
  if (!list.length) { box.append(el('div', { class: 'li', text: d.loaded.locks ? 'No keyed doors listed.' : 'Loading...' })); return; }
  list = list.filter(x => !q || x.key.name.toLowerCase().includes(q) || (x.key.shortName || '').toLowerCase().includes(q));
  list.sort((a, b) => F.keySort ? price(b.key) - price(a.key) : a.key.name.localeCompare(b.key.name));
  for (const { key: k, locks } of list) {
    const cb = el('input', { type: 'checkbox' }); cb.checked = !sets.keyOff.has(k.id);
    const row = el('div', { class: 'li' + (cb.checked ? '' : ' off') }, cb,
      k.iconLink ? el('img', { src: k.iconLink, alt: '', loading: 'lazy' }) : null,
      el('span', { class: 't', onclick: () => flyTo(ll(locks[0].position)) }, k.name, el('small', { text: `${roubles(price(k))}${locks.length > 1 ? ' - ' + locks.length + ' doors' : ''}` }), el('small', { class: 'kh', text: keyHint(k, locks.map(l => l.position), d).short })));
    cb.onchange = () => { cb.checked ? sets.keyOff.delete(k.id) : sets.keyOff.add(k.id); save(); row.classList.toggle('off', !cb.checked); drawLocks(d); };
    box.append(row);
  }
}

/* ---------- containers ---------- */
function contTypes(d) {
  const by = {};
  for (const c of d.containers || []) if (hasPos(c.position) && c.lootContainer) (by[c.lootContainer.name] ||= []).push(c);
  return by;
}
function contOn(name) { const m = F.cont[S.cur.key]; return m && name in m ? m[name] : VALUABLE_CONT.test(name); }
function setCont(name, on) { (F.cont[S.cur.key] ||= {})[name] = on; save(); }
function buildContainers(d) {
  const by = contTypes(d), box = $('#contList'); box.textContent = '';
  for (const name of Object.keys(by).sort()) {
    const b = el('button', { class: contOn(name) ? 'on' : '', style: `--c:${contColor(name)}` }, el('i', { class: 'cd' }), `${name} (${by[name].length})`);
    b.onclick = () => { setCont(name, !contOn(name)); b.classList.toggle('on'); drawContainers(d); };
    box.append(b);
  }
  if (!Object.keys(by).length) box.textContent = d.loaded.containers ? 'No container data for this map.' : 'Loading...';
}
function drawContainers(d) {
  startLayer('containers'); const g = S.groups.containers; let n = 0;
  for (const [name, arr] of Object.entries(contTypes(d))) {
    if (!contOn(name)) continue;
    for (const c of arr) {
      const id = pid(c.position); if (isHidden('ct', id)) continue; n++;
      dot(g, c.position, 5, contColor(name), pop(name, 'Container', `<div class="m">Height ${Math.round(c.position.y)}</div>`, hid('ct', id), shareBtn(c.position)), name);
    }
  }
  flush('containers');
  setCount('containers', n);
}

/* ---------- high-tier loose loot ---------- */
const lootThreshold = () => LOOT_STEPS[F.lootMin] || 0;
function prepLoot(d) {
  d._spawns = (d.loose || []).map(l => {
    const p = l.position || (l.positions && l.positions[0]);
    return hasPos(p) ? { p, items: l.items || [] } : null;
  }).filter(Boolean);
  if (!d.loaded.loose && !S.apiDown) toast('Loose loot data unavailable right now.');
}
const itemValue = i => { const v = price(i); return F.perSlot ? v / Math.max(1, (i.width || 1) * (i.height || 1)) : v; };
function drawLoot(d) {
  const g = S.groups.loot; if (!g || !d._spawns) return; startLayer('loot'); S.heatPts = [];
  const min = lootThreshold(), q = F.lootSearch.trim().toLowerCase(); let n = 0;
  for (const s of d._spawns) {
    const id = pid(s.p); if (isHidden('lt', id)) continue;
    const items = s.items.filter(i => !sets.lootOff.has(i.id) && catOn(itemCat(i)));
    if (q && !items.some(i => i.name.toLowerCase().includes(q) || (i.shortName || '').toLowerCase().includes(q))) continue;
    const ranked = items.map(i => ({ i, v: itemValue(i) })).sort((a, b) => b.v - a.v);
    const top = ranked[0]; if (!top || top.v <= 0 || top.v < min) continue; n++;
    const tv = price(top.i), tier = LOOT_TIERS.find(t => tv >= t[0] && (t[0] > 0 || true));
    const hot = tier[0] >= 250e3;
    const rows = ranked.slice(0, 6).map(r => itemRow(r.i) +
      `<button class="ign" data-lootoff="${esc(r.i.id)}" data-lootname="${esc(r.i.shortName || r.i.name)}">ignore this item</button>`).join('');
    S.heatPts.push([s.p, tv]);
    dot(g, s.p, hot ? 7 : 5.5, tier[1], pop('Loose loot spawn', `${s.items.length} possible items, height ${Math.round(s.p.y)}${ranked.length > 6 ? ' - top 6 shown' : ''}`, rows, hid('lt', id), shareBtn(s.p)), `${top.i.shortName || top.i.name} ${fmt(tv)}`);
  }
  flush('loot'); drawHeat();
  setCount('loot', n);
  const hb = $('#lootHidden'); hb.textContent = '';
  if (sets.lootOff.size) {
    hb.append(el('span', { class: 'hint', text: 'Ignored items (tap to restore): ' }));
    const names = store.get('lootNames', {});
    for (const iid of sets.lootOff) hb.append(el('button', { class: 'x', text: names[iid] || iid, onclick: () => { sets.lootOff.delete(iid); save(); drawLoot(d); } }));
  }
}
function updateLootLabel() { $('#lootMinOut').textContent = lootThreshold() ? '≥ ' + fmt(lootThreshold()) : 'all'; }

/* ---------- bosses + map info ---------- */
function drawBosses(d) {
  const box = $('#bossList'); box.textContent = '';
  const list = (d.bosses || []).slice().sort((a, b) => (b.spawnChance || 0) - (a.spawnChance || 0));
  if (!list.length) { box.textContent = d.loaded.bosses ? 'No bosses on this map.' : 'Boss data unavailable.'; return; }
  for (const b of list) {
    const m = b.boss || {}, pct = Math.round((b.spawnChance || 0) * 100);
    const card = el('div', { class: 'boss' });
    const hp = (m.health || []).reduce((a, h) => a + (h.max || 0), 0);
    card.append(el('div', { class: 'bh' },
      m.imagePortraitLink ? el('img', { src: m.imagePortraitLink, alt: '', loading: 'lazy' }) : el('span', { class: 'bimg' }),
      el('div', { class: 'bt' }, el('b', { text: m.name || 'Boss' }), el('small', { text: `${pct}% spawn chance${hp ? ' - ' + hp + ' HP' : ''}` })),
      el('span', { class: 'pct', style: `--p:${pct}` })));
    const locs = (b.spawnLocations || []).filter(x => x.name).map(x => `${x.name}${x.chance < 1 ? ' ' + Math.round(x.chance * 100) + '%' : ''}`);
    if (locs.length) card.append(el('div', { class: 'm', text: 'Where: ' + locs.join(', ') }));
    const esc2 = (b.escorts || []).map(e => {
      const am = (e.amount || []).map(a => a.count).filter(n => n != null), lo = Math.min(...am), hi = Math.max(...am);
      return `${e.boss?.name || 'guard'}${am.length ? ' x' + (lo === hi ? lo : lo + '-' + hi) : ''}`;
    });
    if (esc2.length) card.append(el('div', { class: 'm', text: 'Followers: ' + esc2.join(', ') }));
    if (b.spawnTrigger) card.append(el('div', { class: 'm', text: 'Trigger: ' + b.spawnTrigger }));
    if (b.spawnTime > 0) card.append(el('div', { class: 'm', text: `Can spawn after ${Math.round(b.spawnTime / 60)} min` }));
    const loot = (m.items || []).filter(i => price(i) > 0).sort((x, y) => price(y) - price(x)).slice(0, 8);
    if (loot.length) {
      const row = el('div', { class: 'bl' });
      for (const i of loot) row.append(el('img', { src: i.iconLink || '', alt: i.shortName || i.name, title: `${i.name} - ${roubles(price(i))}`, loading: 'lazy' }));
      card.append(el('div', { class: 'm', text: 'Can carry (estimate):' }), row);
    }
    box.append(card);
  }
}
function drawMapInfo(d) {
  const box = $('#mapInfo'); if (!box) return; box.textContent = '';
  const i = d.info, ex = d.extracts || [];
  const kv = (k, v) => v != null && v !== '' ? box.append(el('div', { class: 'kv' }, el('span', { text: k }), el('b', { text: String(v) }))) : null;
  if (!i) { box.textContent = d.loaded.info ? '' : 'Map info unavailable right now.'; }
  else {
    kv('Raid time', i.raidDuration ? i.raidDuration + ' min' : null);
    kv('Players', i.players);
    kv('Enemies', (i.enemies || []).join(', '));
    if (i.minPlayerLevel || (i.maxPlayerLevel && i.maxPlayerLevel < 100)) kv('Player level', `${i.minPlayerLevel || 1}-${i.maxPlayerLevel || 79}`);
    if ((i.accessKeys || []).length) { box.append(el('div', { class: 'm', text: 'Needs to enter:' })); box.insertAdjacentHTML('beforeend', i.accessKeys.map(k => itemRow(k)).join('')); }
  }
  const fc = f => ex.filter(e => extFac(e) === f).length;
  if (ex.length) kv('Extracts', `${fc('pmc')} PMC, ${fc('scav')} Scav, ${fc('shared')} shared`);
  if ((d.transits || []).length) kv('Transits', d.transits.length);
  if (i && i.wiki) box.append(el('div', { class: 'm' }, el('a', { href: i.wiki, target: '_blank', rel: 'noopener', text: 'Wiki page' })));
}

/* ---------- keys: info + hints ---------- */
function nearby(d, pos, r) {
  // valuable containers + best loose loot within r metres of a locked door (rough "what's behind it")
  const close = p => p && Math.hypot(p.x - pos.x, p.z - pos.z) <= r && Math.abs((p.y ?? 0) - (pos.y ?? 0)) < 6;
  const cont = {}; let loot = 0;
  for (const c of d.containers || []) if (c.lootContainer && close(c.position) && VALUABLE_CONT.test(c.lootContainer.name)) cont[c.lootContainer.name] = (cont[c.lootContainer.name] || 0) + 1;
  for (const s of d._spawns || []) if (close(s.p)) loot = Math.max(loot, ...s.items.map(price), 0);
  return { cont, loot };
}
function keyHint(k, positions, d) {
  const q = (k.usedInTasks || []).length, v = price(k);
  let behind = { cont: {}, loot: 0 };
  if (d) for (const p of positions || []) { const n = nearby(d, p, 14); for (const [a, b] of Object.entries(n.cont)) behind.cont[a] = (behind.cont[a] || 0) + b; behind.loot = Math.max(behind.loot, n.loot); }
  const nc = Object.values(behind.cont).reduce((a, b) => a + b, 0);
  let short, cls;
  if (q) { short = `Keep: needed for ${q} quest${q > 1 ? 's' : ''}`; cls = 'keep'; }
  else if (behind.loot >= 150e3 || nc >= 3) { short = 'Keep: good loot behind it'; cls = 'keep'; }
  else if (v >= 150e3) { short = `Sell: worth ${fmt(v)}`; cls = 'sell'; }
  else if (v && v < 25e3 && !nc) { short = 'Low value: sell or skip'; cls = 'low'; }
  else { short = 'Use it if you are nearby'; cls = 'mid'; }
  return { short, cls, behind, nc, q };
}
function keyInfoHtml(k, pos, d) {
  const h = keyHint(k, [pos], d);
  const bits = [`<div class="hintline ${h.cls}">${esc(h.short)}</div>`];
  if (h.nc) bits.push(`<div class="m">Nearby: ${Object.entries(h.behind.cont).map(([a, b]) => `${b} ${esc(a)}`).join(', ')}</div>`);
  if (h.behind.loot) bits.push(`<div class="m">Best loose loot nearby: ${fmt(h.behind.loot)}</div>`);
  if (h.q) bits.push(`<div class="m">Quests: ${(k.usedInTasks || []).slice(0, 5).map(t => esc(t.name)).join(', ')}</div>`);
  return bits.join('');
}

/* ---------- quests ---------- */
const traderColor = t => TRADER_COLORS[(t?.normalizedName || t?.name || '').toLowerCase()] || '#c8a24a';
function objsOnMap(task, key) {
  return (task.objectives || []).filter(o => {
    const ms = (o.maps || []).map(m => m.normalizedName);
    return ms.includes(key) || (!ms.length && task.map?.normalizedName === key) || (o.zones || []).some(z => z.map?.normalizedName === key) || (o.possibleLocations || []).some(z => z.map?.normalizedName === key);
  });
}
function objPoints(o, key) {
  const out = [];
  for (const z of o.zones || []) {
    if (z.map && z.map.normalizedName !== key) continue;
    const p = ptOf(z); if (hasPos(p)) out.push({ p, outline: z.outline && z.outline.length > 2 ? z.outline : null });
  }
  for (const z of o.possibleLocations || []) {
    if (z.map && z.map.normalizedName !== key) continue;
    for (const p of z.positions || []) if (hasPos(p)) out.push({ p });
  }
  return out;
}
function buildTraders(tasks) {
  const names = [...new Set(tasks.map(t => t.trader?.name).filter(Boolean))].sort();
  if (!names.length) { $('#traderList').textContent = ''; return; }  // no quest data yet: don't lock in an empty trader filter
  if (!S.traders) {
    const known = new Set(store.get('tradersKnown', [])), saved = store.get('traders', null);
    S.traders = new Set(saved || names);
    if (saved) for (const n of names) if (!known.has(n) && known.size) S.traders.add(n);  // traders added in a later patch start on
    store.set('tradersKnown', names);
  }
  const box = $('#traderList'); box.textContent = '';
  const setAll = arr => { S.traders = new Set(arr); store.set('traders', arr); buildTraders(tasks); renderQuests(); };
  box.append(el('button', { text: 'All', onclick: () => setAll(names) }), el('button', { text: 'None', onclick: () => setAll([]) }));
  for (const n of names) {
    const b = el('button', { class: S.traders.has(n) ? 'on' : '', text: n });
    b.onclick = () => { S.traders.has(n) ? S.traders.delete(n) : S.traders.add(n); store.set('traders', [...S.traders]); b.classList.toggle('on'); renderQuests(); };
    box.append(b);
  }
}
function filteredTasks() {
  const key = S.cur.key, q = $('#qSearch').value.trim().toLowerCase(), lvl = +$('#myLevel').value || 79;
  const hideDone = $('#hideDone').checked, kappa = $('#kappaOnly').checked;
  return (S.tasks || []).filter(t => {
    if (!objsOnMap(t, key).length) return false;
    if (S.traders && t.trader && !S.traders.has(t.trader.name)) return false;
    if (hideDone && S.done.has(t.id)) return false;
    if (kappa && !t.kappaRequired) return false;
    if (F.lkOnly && !t.lightkeeperRequired) return false;
    if (F.onlyTracked && !S.track.has(t.id)) return false;
    if ((t.minPlayerLevel || 0) > lvl) return false;
    if (q && !(t.name.toLowerCase().includes(q) || objsOnMap(t, key).some(o => (o.description || '').toLowerCase().includes(q)))) return false;
    return true;
  });
}
function renderQuests() {
  if (!S.map || !S.cur || !S.tasks) return;
  const key = S.cur.key, g = S.groups.quests; g.clearLayers();
  S.index = S.index.filter(x => x.type !== 'quest');
  const tasks = filteredTasks();
  const shown = S.selQuests.size ? tasks.filter(t => S.selQuests.has(t.id)) : tasks;
  let n = 0;
  for (const t of shown) {
    const col = traderColor(t.trader);
    for (const o of objsOnMap(t, key)) {
      if (S.qprog[o.id] && $('#hideDone').checked) continue;
      objPoints(o, key).forEach(({ p, outline }, i) => {
        const id = o.id + '#' + i; if (isHidden('q', id)) return; n++;
        if (outline) g.addLayer(L.polygon(outline.map(ll), { color: col, weight: 2, dashArray: '5 4', fillOpacity: .12, interactive: false }));
        const body = `<div>${esc(o.description)}</div>${o.optional ? '<div class="m">Optional</div>' : ''}${objExtra(o)}${t.wikiLink ? `<div class="m"><a href="${esc(t.wikiLink)}" target="_blank" rel="noopener">Wiki</a></div>` : ''}`;
        const extra = `<button data-objdone="${esc(o.id)}">${S.qprog[o.id] ? 'Objective not done' : 'Objective done'}</button><button data-track="${esc(t.id)}">${S.track.has(t.id) ? 'Untrack' : 'Track quest'}</button><button data-done="${esc(t.id)}">Mark quest done</button>`;
        const m = put(g, p, icon('diamond', col), pop(t.name, `${t.trader?.name || ''} - level ${t.minPlayerLevel || '?'}${t.kappaRequired ? ' - Kappa' : ''}${t.lightkeeperRequired ? ' - Lightkeeper' : ''}`, body, hid('q', id), extra), t.name);
        if (S.qprog[o.id] && m.setOpacity) m.setOpacity(.45);
        addIndex(t.name, 'Quest - ' + (t.trader?.name || ''), ll(p), m, 'quest');
      });
    }
  }
  setCount('quests', n);
  $('#qBadge').textContent = tasks.length ? tasks.length + ' on map' : '';
  $('#questCount').textContent = `${tasks.length} quest${tasks.length === 1 ? '' : 's'} with objectives on ${S.cur.name}; ${n} marker${n === 1 ? '' : 's'} shown.${S.selQuests.size ? ' Only selected quests are shown - tap a name again to clear.' : ' Tap a quest name to show only that quest.'}`;
  const list = $('#questList'); list.textContent = '';
  const byTrader = {};
  for (const t of tasks) (byTrader[t.trader?.name || 'Other'] ||= []).push(t);
  for (const tn of Object.keys(byTrader).sort()) {
    list.append(el('div', { class: 'trader', text: tn }));
    for (const t of byTrader[tn].sort((a, b) => (a.minPlayerLevel || 0) - (b.minPlayerLevel || 0) || a.name.localeCompare(b.name))) {
      const objs = objsOnMap(t, key);
      const card = el('div', { class: 'q' + (S.done.has(t.id) ? ' done' : '') + (S.selQuests.has(t.id) ? ' sel' : ''), style: `border-left:4px solid ${traderColor(t.trader)}` });
      const cb = el('input', { type: 'checkbox', title: 'Mark done' }); cb.checked = S.done.has(t.id);
      cb.onchange = () => toggleDone(t.id, cb.checked);
      const nm = el('div', { class: 'qn' }, t.name, el('small', { text: ` lvl ${t.minPlayerLevel || '?'}` }), t.kappaRequired ? el('span', { class: 'tag', text: 'Kappa' }) : null, t.lightkeeperRequired ? el('span', { class: 'tag lk', text: 'LK' }) : null);
      const star = el('button', { class: 'star' + (S.track.has(t.id) ? ' on' : ''), title: S.track.has(t.id) ? 'Stop tracking' : 'Track this quest', text: S.track.has(t.id) ? '★' : '☆' });
      star.onclick = () => toggleTrack(t.id);
      nm.onclick = () => { S.selQuests.has(t.id) ? S.selQuests.delete(t.id) : S.selQuests.add(t.id); renderQuests(); };
      const ul = el('ul');
      for (const o of objs) {
        const pts = objPoints(o, key);
        ul.append(el('li', { class: (pts.length ? 'has' : '') + (S.qprog[o.id] ? ' od' : '') }, o.description, pts.length ? el('span', { class: 'loc', text: ' (show)', style: 'cursor:pointer', onclick: () => flyTo(ll(pts[0].p)) }) : null));
      }
      card.append(el('div', { class: 'qh' }, cb, nm, star), ul);
      list.append(card);
    }
  }
}
function toggleDone(id, on) { on ? S.done.add(id) : S.done.delete(id); store.set('done', [...S.done]); renderQuests(); renderTracker(); }
function toggleTrack(id, on = !S.track.has(id)) { on ? S.track.add(id) : S.track.delete(id); store.set('track', [...S.track]); renderQuests(); renderTracker(); }
function toggleObj(id, on = !S.qprog[id]) { if (on) S.qprog[id] = 1; else delete S.qprog[id]; store.set('qprog', S.qprog); renderQuests(); renderTracker(); }
function objExtra(o) {
  const bits = [];
  if ((o.items || []).length) bits.push(`<div class="m">${o.count ? o.count + 'x ' : ''}${o.items.slice(0, 3).map(i => esc(i.shortName || i.name)).join(' / ')}${o.foundInRaid ? ' (found in raid)' : ''}</div>`);
  if (o.questItem) bits.push(`<div class="it">${o.questItem.iconLink ? `<img src="${esc(o.questItem.iconLink)}" alt="">` : ''}<span>${esc(o.questItem.name)}</span></div>`);
  if (o.markerItem) bits.push(`<div class="m">Use: ${esc(o.markerItem.name)}</div>`);
  if ((o.targetNames || []).length) bits.push(`<div class="m">Targets: ${esc(o.targetNames.join(', '))}${o.count ? ' x' + o.count : ''}</div>`);
  const keys = (o.requiredKeys || []).flat().filter(Boolean);
  if (keys.length) bits.push(`<div class="m">Key: ${keys.map(k => esc(k.shortName || k.name)).join(' or ')}</div>`);
  return bits.join('');
}

/* ---------- quest tracker (all maps) ---------- */
const objMaps = o => [...new Set([...(o.maps || []).map(m => m.normalizedName), ...(o.zones || []).map(z => z.map?.normalizedName), ...(o.possibleLocations || []).map(z => z.map?.normalizedName)].filter(Boolean))];
const mapName = k => (S.maps.find(m => m.key === k) || {}).name || k;
function renderTracker() {
  const box = $('#trkList'); if (!box || !S.tasks) return; box.textContent = '';
  const tracked = S.tasks.filter(t => S.track.has(t.id));
  $('#trkBadge').textContent = tracked.length ? tracked.length + ' tracked' : '';
  if (!tracked.length) box.append(el('div', { class: 'hint', text: 'Search above and tap a quest to track it, or tap ☆ on any quest in the Quests list.' }));
  const need = new Map();
  for (const t of tracked) {
    const objs = t.objectives || [], doneN = objs.filter(o => S.qprog[o.id]).length;
    const card = el('div', { class: 'q trk' + (S.done.has(t.id) ? ' done' : ''), style: `border-left:4px solid ${traderColor(t.trader)}` });
    const head = el('div', { class: 'qh' }, el('div', { class: 'qn' }, t.name, el('small', { text: ` ${t.trader?.name || ''} - lvl ${t.minPlayerLevel || '?'}` }), t.kappaRequired ? el('span', { class: 'tag', text: 'Kappa' }) : null, t.lightkeeperRequired ? el('span', { class: 'tag lk', text: 'LK' }) : null),
      el('button', { class: 'star on', title: 'Stop tracking', text: '★', onclick: () => toggleTrack(t.id, false) }));
    const bar = el('div', { class: 'prog' }, el('span', { style: `width:${objs.length ? Math.round(doneN / objs.length * 100) : 0}%` }));
    const ul = el('ul');
    for (const o of objs) {
      const cb = el('input', { type: 'checkbox' }); cb.checked = !!S.qprog[o.id]; cb.onchange = () => toggleObj(o.id, cb.checked);
      const ms = objMaps(o), here = S.cur && ms.includes(S.cur.key);
      const pts = here ? objPoints(o, S.cur.key) : [];
      ul.append(el('li', { class: 'ob' + (S.qprog[o.id] ? ' od' : '') }, cb, el('span', {}, o.description + (o.optional ? ' (optional)' : ''),
        ms.length ? el('small', { text: ' - ' + ms.map(mapName).join(', ') }) : null,
        pts.length ? el('span', { class: 'loc', text: ' (show)', onclick: () => flyTo(ll(pts[0].p)) }) : (ms.length && !here ? el('span', { class: 'loc', text: ' (open map)', onclick: () => { location.hash = ms[0]; } }) : null))));
      if (!S.qprog[o.id] && !S.done.has(t.id)) {
        for (const i of (o.items || []).slice(0, 1)) { const k = i.id + (o.foundInRaid ? ':fir' : ''); const e = need.get(k) || { i, n: 0, fir: o.foundInRaid }; e.n += o.count || 1; need.set(k, e); }
        if (o.questItem && /give|find|plant/i.test(o.type)) { const k = 'q:' + o.questItem.name; const e = need.get(k) || { i: o.questItem, n: 0, quest: true }; e.n += o.count || 1; need.set(k, e); }
      }
    }
    const done = el('label', { class: 'chk sm' }, el('input', { type: 'checkbox', onchange: e => toggleDone(t.id, e.target.checked) }), 'Quest finished');
    done.querySelector('input').checked = S.done.has(t.id);
    card.append(head, bar, ul, done);
    box.append(card);
  }
  const ib = $('#trkItems'); ib.textContent = '';
  if (!need.size) ib.append(el('div', { class: 'hint', text: tracked.length ? 'No items needed for the open objectives.' : '' }));
  for (const { i, n, fir, quest } of [...need.values()].sort((a, b) => b.n - a.n)) {
    ib.append(el('div', { class: 'li' }, i.iconLink ? el('img', { src: i.iconLink, alt: '', loading: 'lazy' }) : null,
      el('span', { class: 't' }, `${n}x ${i.name}`, el('small', { text: quest ? 'Quest item' : (fir ? 'Found in raid' : 'Any') + (price(i) ? ' - ' + roubles(price(i)) + ' each' : '') }))));
  }
}
function trackerSearch() {
  const q = $('#trkSearch').value.trim().toLowerCase(), box = $('#trkRes'); box.textContent = '';
  if (q.length < 2 || !S.tasks) return;
  const hits = S.tasks.filter(t => t.name.toLowerCase().includes(q) || (t.trader?.name || '').toLowerCase() === q).slice(0, 30);
  if (!hits.length) box.append(el('div', { text: 'No quests found' }));
  for (const t of hits) box.append(el('div', { onclick: () => { toggleTrack(t.id, true); box.textContent = ''; $('#trkSearch').value = ''; } },
    (S.track.has(t.id) ? '★ ' : '☆ ') + t.name, el('small', { text: `${t.trader?.name || ''} lvl ${t.minPlayerLevel || '?'}` })));
}

/* ---------- key finder (all maps) ---------- */
async function loadAllKeys() {
  if (S.allKeys) return S.allKeys;
  const P = '{x y z}';
  const qs = [`{ maps{ normalizedName name locks{ lockType key{ ${KEY_RICH} } position${P} } } }`, `{ maps{ normalizedName name locks{ lockType key{ ${IT_BASE} } position${P} } } }`];
  let maps = null;  // 2026-12-16: JSON API (data-json.js); qs kept for reference
  try { maps = await TJ.mapPart('locks'); } catch (e) { console.warn('tarkov.dev JSON keys', e.message); S.apiDown = true; apiDownNote(); }
  if (!maps) return null;
  const by = new Map();
  for (const m of maps) for (const l of m.locks || []) {
    if (!l.key || !hasPos(l.position)) continue;
    const e = by.get(l.key.id) || { key: l.key, doors: [] };
    e.doors.push({ map: m.normalizedName, mapName: mapName(m.normalizedName), pos: l.position, lockType: l.lockType }); by.set(l.key.id, e);
  }
  S.allKeys = [...by.values()];
  return S.allKeys;
}
async function renderKeyFinder(focusId) {
  const box = $('#kfList'); box.textContent = 'Loading keys from every map...';
  const all = await loadAllKeys();
  if (!all) { box.textContent = 'Key data unavailable right now (tarkov.dev API).'; return; }
  if (focusId) { const k = all.find(x => x.key.id === focusId); if (k) $('#kfSearch').value = k.key.name; }
  const q = $('#kfSearch').value.trim().toLowerCase(), mapOnly = $('#kfHere').checked;
  let list = all.filter(x => (!q || x.key.name.toLowerCase().includes(q) || (x.key.shortName || '').toLowerCase().includes(q)) && (!mapOnly || x.doors.some(dr => dr.map === S.cur.key)));
  const sortBy = $('#kfSort').value;
  list.sort((a, b) => sortBy === 'price' ? price(b.key) - price(a.key) : sortBy === 'quests' ? (b.key.usedInTasks || []).length - (a.key.usedInTasks || []).length : a.key.name.localeCompare(b.key.name));
  box.textContent = '';
  $('#kfCount').textContent = list.length + ' keys';
  const d = curData();
  for (const { key: k, doors } of list.slice(0, 150)) {
    const here = doors.filter(dr => dr.map === S.cur.key);
    const h = keyHint(k, here.map(x => x.pos), here.length ? d : null);
    const maps = [...new Set(doors.map(dr => dr.mapName))].join(', ');
    const row = el('div', { class: 'li kf' }, k.iconLink ? el('img', { src: k.iconLink, alt: '', loading: 'lazy' }) : null,
      el('span', { class: 't' }, k.name, el('small', { text: `${roubles(price(k))} - ${doors.length} door${doors.length > 1 ? 's' : ''}: ${maps}` }),
        (k.usedInTasks || []).length ? el('small', { text: 'Quests: ' + k.usedInTasks.slice(0, 4).map(t => t.name).join(', ') }) : null,
        el('small', { class: 'kh ' + h.cls, text: h.short })));
    row.onclick = () => { const t = here[0] || doors[0]; goSpot(t.map, t.pos); };
    box.append(row);
  }
  if (list.length > 150) box.append(el('div', { class: 'li', text: `${list.length - 150} more - search to narrow down` }));
}
function goSpot(map, p, zoom) {
  if (S.cur && S.cur.key === map) { flyTo(ll(p)); spotMark(p); }
  else location.hash = `${map}@${Math.round(p.x)},${Math.round(p.z)},${zoom || ''}`;
}

/* ---------- tools: measure, pins, share ---------- */
function addTools() {
  const C = L.Control.extend({ options: { position: 'topright' }, onAdd() {
    const box = L.DomUtil.create('div', 'tools leaflet-bar');
    const b = (id, txt, title, fn) => { const x = L.DomUtil.create('a', '', box); x.href = '#'; x.id = id; x.innerHTML = txt; x.title = title; x.setAttribute('role', 'button'); x.setAttribute('aria-label', title);
      L.DomEvent.on(x, 'click', e => { L.DomEvent.stop(e); fn(); }); };
    b('tMeasure', '&#128207;', 'Measure distance (tap points)', () => setTool(S.tool === 'measure' ? null : 'measure'));
    b('tPin', '&#128205;', 'Add a pin with a note', () => setTool(S.tool === 'pin' ? null : 'pin'));
    b('tShare', '&#128279;', 'Copy a link to this view', () => shareLink(unll(S.map.getCenter())));
    L.DomEvent.disableClickPropagation(box);
    return box;
  } });
  S.map.addControl(new C());
}
function setTool(t) {
  S.tool = t;
  $$('.tools a').forEach(a => a.classList.remove('on'));
  if (S.measure) { S.map.removeLayer(S.measure.layer); S.measure = null; }
  if (t === 'measure') { $('#tMeasure').classList.add('on'); S.measure = { pts: [], layer: L.layerGroup().addTo(S.map) }; toast('Measure: tap points on the map. Tap the ruler again to finish.'); }
  if (t === 'pin') { $('#tPin').classList.add('on'); toast('Tap the map where the pin should go.'); }
  S.map.getContainer().classList.toggle('tooling', !!t);
}
function toolClick(e) {
  if (S.tool === 'pin') { addPin(unll(e.latlng)); setTool(null); return; }
  if (S.tool !== 'measure') return;
  const M = S.measure; M.pts.push(e.latlng); M.layer.clearLayers();
  L.polyline(M.pts, { color: '#ffd27a', weight: 3, dashArray: '6 5', interactive: false }).addTo(M.layer);
  let tot = 0;
  M.pts.forEach((q, i) => {
    L.circleMarker(q, { radius: 5, color: '#0b0d0a', weight: 1.5, fillColor: '#ffd27a', fillOpacity: 1, interactive: false }).addTo(M.layer);
    if (i) { const a = unll(M.pts[i - 1]), b = unll(q); tot += Math.hypot(a.x - b.x, a.z - b.z); }
  });
  if (M.pts.length > 1) {
    const last = M.pts[M.pts.length - 1];
    L.marker(last, { interactive: false, icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="meas">${Math.round(tot)} m${M.pts.length > 2 ? ` <small>(${M.pts.length - 1} legs)</small>` : ''}</div>` }) }).addTo(M.layer);
  }
}
function pinsHere() { return (S.pins[S.cur.key] ||= []); }
function savePins() { store.set('pins', S.pins); }
function addPin(p, note) {
  const n = note ?? prompt('Note for this pin (optional):', '');
  if (n === null) return;
  pinsHere().push({ id: Date.now().toString(36), x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, note: n.slice(0, 300) });
  savePins(); setLayer('pins', true); drawPins();
}
function drawPins() {
  const g = S.groups.pins; if (!g) return; g.clearLayers();
  S.index = S.index.filter(x => x.type !== 'pin');
  const list = pinsHere();
  for (const pn of list) {
    const p = { x: pn.x, z: pn.z };
    const m = put(g, ll(p), icon('pin', '#ff6fb5'), pop(pn.note || 'My pin', 'Saved on this device', '', null,
      `<button data-pinedit="${pn.id}">Edit note</button><button data-pindel="${pn.id}">Delete</button>${shareBtn(p)}`), pn.note || 'My pin', pn.note);
    addIndex(pn.note || 'My pin', 'Pin', ll(p), m, 'pin');
  }
  setCount('pins', list.length);
  const box = $('#pinList'); if (!box) return; box.textContent = '';
  if (!list.length) box.append(el('div', { class: 'hint', text: 'No pins on this map. Use the 📍 button on the map (or long-press / right-click a spot).' }));
  for (const pn of list) box.append(el('div', { class: 'li' }, el('span', { class: 't', onclick: () => flyTo(ll({ x: pn.x, z: pn.z })) }, pn.note || 'My pin', el('small', { text: `x ${Math.round(pn.x)}  z ${Math.round(pn.z)}` })),
    el('button', { class: 'go', text: '✕', title: 'Delete pin', onclick: () => { S.pins[S.cur.key] = pinsHere().filter(x => x.id !== pn.id); savePins(); drawPins(); } })));
}
function linkFor(p, zoom) {
  const z = zoom ?? (S.map ? Math.round(S.map.getZoom() * 4) / 4 : '');
  return location.href.split('#')[0].replace(/[?&]overlay\b[^&]*/, '') + `#${S.cur.key}@${Math.round(p.x)},${Math.round(p.z)},${z}`;
}
async function shareLink(p) {
  const url = linkFor(p);
  try { if (navigator.share && innerWidth <= 820) { await navigator.share({ title: 'Tarkov Map Atlas - ' + S.cur.name, url }); return; } } catch { /* cancelled */ }
  try { await navigator.clipboard.writeText(url); toast('Link copied: ' + url); } catch { prompt('Copy this link:', url); }
}
function spotMenu(e) {
  const p = unll(e.latlng);
  L.popup().setLatLng(e.latlng).setContent(`<div class="pop"><h5>This spot</h5><div class="m">x ${Math.round(p.x)}  z ${Math.round(p.z)}</div><div class="acts">
    <button data-pinat="${p.x},${p.z}">Pin here</button><button data-share="${Math.round(p.x)},${Math.round(p.z)}">Share spot</button><button data-measat="1">Measure from here</button></div></div>`).openOn(S.map);
  S.lastSpot = e.latlng;
}
function spotMark(p) {
  if (!S.map) return;
  if (S.spot) S.map.removeLayer(S.spot);
  S.spot = L.marker(ll(p), { icon: icon('spot', '#ffd27a'), interactive: false, zIndexOffset: 1000 }).addTo(S.map);
  clearTimeout(S.spotT); S.spotT = setTimeout(() => { if (S.spot && S.map) S.map.removeLayer(S.spot); S.spot = null; }, 20000);
}
const KEY_ALIAS = { 'night-factory': 'factory', 'ground-zero-21': 'ground-zero', 'ground-zero-tutorial': 'ground-zero', 'the-lab-dark': 'the-lab' };  // same map, other name in the quest data
function parseHash() {
  // 2026-12-16: optional "&focus=<id>&label=<name>" after the view (links from the Discord bot) highlight that spot
  const dec = s => { try { return decodeURIComponent(s); } catch { return s; } };
  const [main, ...ps] = location.hash.slice(1).split('&'), [key0, rest] = dec(main).split('@'), key = KEY_ALIAS[key0] || key0;
  const prm = {}; for (const q of ps) { const i = q.indexOf('='); if (i > 0) prm[dec(q.slice(0, i))] = dec(q.slice(i + 1)); }
  const v = rest ? rest.split(',').map(Number) : null;
  const view = v && Number.isFinite(v[0]) && Number.isFinite(v[1]) ? { x: v[0], z: v[1], zoom: Number.isFinite(v[2]) && v[2] ? v[2] : null } : null;
  if (view && (prm.focus || prm.label)) { view.focus = String(prm.focus || prm.label).slice(0, 120); view.label = String(prm.label || '').slice(0, 120); }
  return { key, view, prm };
}
function applyView(v) {
  if (!S.map || !v) return;
  S.map.setView(ll(v), v.zoom || Math.max(S.map.getZoom(), (S.cur.def.maxZoom ?? 6) - 2), { animate: false });
  if (!v.focus) spotMark(v);
}

/* ---------- loot value heatmap (own canvas layer) ---------- */
const HeatLayer = L.Layer.extend({
  onAdd(map) { this._c = L.DomUtil.create('canvas', 'heat leaflet-zoom-hide'); map.getPanes().overlayPane.appendChild(this._c); map.on('moveend zoomend resize', this._draw, this); this._draw(); },
  onRemove(map) { this._c.remove(); map.off('moveend zoomend resize', this._draw, this); },
  _draw() {
    const map = this._map, c = this._c, sz = map.getSize(), tl = map.containerPointToLayerPoint([0, 0]);
    L.DomUtil.setPosition(c, tl); c.width = sz.x; c.height = sz.y;
    const x = c.getContext('2d'), pts = S.heatPts || []; if (!pts.length) return;
    const r = Math.max(18, Math.min(70, 26 * Math.pow(1.5, map.getZoom() - (S.cur.def.minZoom ?? 1) - 1)));
    const mx = Math.max(...pts.map(q => q[1]));
    for (const [p, v] of pts) {
      const q = map.latLngToContainerPoint(ll(p)); if (q.x < -r || q.y < -r || q.x > sz.x + r || q.y > sz.y + r) continue;
      const g = x.createRadialGradient(q.x, q.y, 0, q.x, q.y, r), a = Math.min(1, .15 + .85 * Math.sqrt(v / mx));
      g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(q.x - r, q.y - r, r * 2, r * 2);
    }
    const img = x.getImageData(0, 0, sz.x, sz.y), dd = img.data;
    for (let i = 0; i < dd.length; i += 4) {
      const a = dd[i + 3] / 255; if (!a) continue;
      const t = Math.min(1, a * 1.4); // blue -> green -> yellow -> red
      dd[i] = Math.round(255 * Math.min(1, t * 2)); dd[i + 1] = Math.round(255 * (t < .5 ? t * 2 : 2 - t * 2) * .9 + 40 * (1 - t)); dd[i + 2] = Math.round(255 * Math.max(0, 1 - t * 2.2));
      dd[i + 3] = Math.round(Math.min(.72, a * 1.1) * 255);
    }
    x.putImageData(img, 0, 0);
  }
});
function drawHeat() {
  if (!S.map) return;
  if (!F.heat) { if (S.heat) { S.map.removeLayer(S.heat); S.heat = null; } return; }
  if (!S.heat) S.heat = new HeatLayer().addTo(S.map); else S.heat._draw();
}

/* ---------- offline cache (service worker) ---------- */
function registerSW() {
  if (!('serviceWorker' in navigator) || !isSecureContext) { const b = $('#swInfo'); if (b) b.textContent = 'Offline cache needs https or localhost (not available on this address).'; return; }
  navigator.serviceWorker.register('sw.js').then(() => swInfo()).catch(e => { console.warn('service worker', e.message); const b = $('#swInfo'); if (b) b.textContent = 'Offline cache is not available in this browser.'; });
}
async function swInfo() {
  const b = $('#swInfo'); if (!b || !window.caches) return;
  try {
    let n = 0; for (const k of await caches.keys()) if (k.startsWith('tmap-')) n += (await (await caches.open(k)).keys()).length;
    b.textContent = `Offline cache: ${n} files (map tiles you have looked at, icons and the last game data). Works when tarkov.dev is down.`;
  } catch { b.textContent = ''; }
}

/* ---------- find, fly, hide ---------- */
function flyTo(latlng, marker) {
  if (!S.map) return;
  if (innerWidth <= 820) document.body.classList.remove('open');
  S.map.flyTo(latlng, Math.max(S.map.getZoom(), (S.cur.def.maxZoom ?? 6) - 1), { duration: .6 });
  if (marker) setTimeout(() => { if (S.map.hasLayer(marker)) marker.openPopup(); }, 700);
}
function runFind() {
  const q = $('#find').value.trim().toLowerCase(), box = $('#findRes'); box.textContent = '';
  if (q.length < 2) return;
  const hits = S.index.filter(x => x.n.includes(q)).slice(0, 25);
  if (!hits.length) { box.append(el('div', { text: 'No matches on this map' })); return; }
  for (const h of hits) box.append(el('div', { onclick: () => { box.textContent = ''; $('#find').value = ''; flyTo(h.latlng, h.layer); } }, h.name, el('small', { text: h.sub })));
}
function updateHiddenBox() {
  const box = $('#hiddenBox'); box.textContent = '';
  const n = sets.hidden.size; if (!n) { box.textContent = 'No individually hidden markers.'; return; }
  const here = [...sets.hidden].filter(h => S.cur && h.startsWith(S.cur.key + ':')).length;
  box.append(`${n} hidden marker${n === 1 ? '' : 's'} (${here} on this map). `);
  box.append(el('button', { class: 'ib', text: 'Show this map’s again', onclick: () => { for (const h of [...sets.hidden]) if (h.startsWith(S.cur.key + ':')) sets.hidden.delete(h); save(); redrawAll(); } }));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hide],[data-keyoff],[data-lootoff],[data-done],[data-track],[data-objdone],[data-share],[data-pinat],[data-pinedit],[data-pindel],[data-measat],[data-kf],[data-goto]'); if (!b) return;
  S.map && S.map.closePopup();
  const d = curData();
  if (b.dataset.hide) { sets.hidden.add(b.dataset.hide); save(); redrawAll(); toast('Marker hidden. Display → Show again brings it back.'); }
  else if (b.dataset.keyoff) { sets.keyOff.add(b.dataset.keyoff); save(); buildKeyList(d); drawLocks(d); }
  else if (b.dataset.lootoff) { sets.lootOff.add(b.dataset.lootoff); const nm = store.get('lootNames', {}); nm[b.dataset.lootoff] = b.dataset.lootname; store.set('lootNames', nm); save(); drawLoot(d); }
  else if (b.dataset.done) toggleDone(b.dataset.done, true);
  else if (b.dataset.track) toggleTrack(b.dataset.track);
  else if (b.dataset.objdone) toggleObj(b.dataset.objdone);
  else if (b.dataset.share) { const [x, z] = b.dataset.share.split(',').map(Number); shareLink({ x, z }); }
  else if (b.dataset.pinat) { const [x, z] = b.dataset.pinat.split(',').map(Number); addPin({ x, z }); }
  else if (b.dataset.pinedit) { const pn = pinsHere().find(x => x.id === b.dataset.pinedit); const n = pn && prompt('Note for this pin:', pn.note || ''); if (pn && n !== null) { pn.note = n.slice(0, 300); savePins(); drawPins(); } }
  else if (b.dataset.pindel) { S.pins[S.cur.key] = pinsHere().filter(x => x.id !== b.dataset.pindel); savePins(); drawPins(); }
  else if (b.dataset.measat) { const at = S.lastSpot; setTool('measure'); if (at) toolClick({ latlng: at }); }
  else if (b.dataset.kf) { const dt = $('details[data-s="keyfinder"]'); dt.open = true; document.body.classList.add('open'); renderKeyFinder(b.dataset.kf); dt.scrollIntoView({ block: 'start' }); }
  else if (b.dataset.goto) location.hash = b.dataset.goto;
});
function bulk(kind, on) {
  const d = curData(); if (!d) return;
  if (kind === 'ext') { for (const e of d.extracts || []) { const id = S.cur.key + ':' + extId(e); on ? sets.extOff.delete(id) : sets.extOff.add(id); } save(); drawExtracts(d); buildExtractList(d); }
  if (kind === 'key') { for (const { key } of keyGroups(d)) on ? sets.keyOff.delete(key.id) : sets.keyOff.add(key.id); save(); buildKeyList(d); drawLocks(d); }
  if (kind === 'cont') { for (const name of Object.keys(contTypes(d))) setCont(name, on); buildContainers(d); drawContainers(d); }
}

/* ---------- display + overlay ---------- */
function applyOpacity() {
  const o = F.op / 100;
  if (S.base && S.base.setOpacity) S.base.setOpacity(o);
  if (S.floorLayer) S.floorLayer.setOpacity(o);
  $('#opOut').textContent = F.op + '%'; $('#tileOp').value = F.op; $('#ovOp').value = F.op;
}
function setLock(on) {
  S.locked = on; document.body.classList.toggle('locked', on);
  $('#ovLock').innerHTML = on ? '&#128274;' : '&#128275;';
  $('#ovLock').title = on ? 'Unlock map' : 'Lock map (stops accidental panning)';
  if (!S.map) return;
  for (const h of ['dragging', 'touchZoom', 'doubleClickZoom', 'scrollWheelZoom', 'boxZoom', 'keyboard']) if (S.map[h]) on ? S.map[h].disable() : S.map[h].enable();
}
let wake = null, dimT;
async function setOverlay(on) {
  document.body.classList.toggle('overlay', on);
  document.body.classList.remove('open');
  $('#ovBar').hidden = !on;
  store.set('overlay', on);
  if (on) {
    try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; }
    try { if (innerWidth <= 820 && document.fullscreenEnabled && !document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch { /* optional */ }
    dimBar();
  } else {
    try { wake && wake.release(); } catch { /* ignore */ }
    wake = null;
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* ignore */ }
    setLock(false);
  }
  setTimeout(() => S.map && S.map.invalidateSize(), 80);
}
function dimBar() { const b = $('#ovBar'); b.classList.remove('dim'); clearTimeout(dimT); dimT = setTimeout(() => b.classList.add('dim'), 4000); }
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && document.body.classList.contains('overlay')) { try { wake = await navigator.wakeLock?.request('screen'); } catch { /* ignore */ } }
});

/* ---------- boot ---------- */
function bindUI() {
  const togglePanel = () => document.body.classList.toggle('open');
  $('#menuBtn').onclick = togglePanel; $('#fab').onclick = togglePanel; $('#grip').onclick = () => document.body.classList.remove('open');
  $('#ovPanel').onclick = togglePanel;
  $('#overlayBtn').onclick = () => setOverlay(true); $('#ovExit').onclick = () => setOverlay(false);
  $('#ovLock').onclick = () => setLock(!S.locked);
  $('#ovBar').addEventListener('pointerdown', dimBar);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('overlay')) setOverlay(false); });

  let sy = null; // swipe the sheet down to close (mobile)
  $('#grip').addEventListener('touchstart', e => { sy = e.touches[0].clientY; }, { passive: true });
  $('#grip').addEventListener('touchend', e => { if (sy != null && e.changedTouches[0].clientY - sy > 40) document.body.classList.remove('open'); sy = null; });

  $('#allOn').onclick = () => everything(true); $('#allOff').onclick = () => everything(false);
  $$('[data-all]').forEach(b => { b.onclick = () => bulk(b.dataset.all, true); });
  $$('[data-none]').forEach(b => { b.onclick = () => bulk(b.dataset.none, false); });
  $('#contValuable').onclick = () => { const d = curData(); if (!d) return; for (const n of Object.keys(contTypes(d))) setCont(n, VALUABLE_CONT.test(n)); buildContainers(d); drawContainers(d); };

  let ft; $('#find').oninput = () => { clearTimeout(ft); ft = setTimeout(runFind, 120); };
  document.addEventListener('click', e => { if (!e.target.closest('.find')) $('#findRes').textContent = ''; });

  $('#lootMin').value = F.lootMin; $('#perSlot').checked = F.perSlot; $('#lootSearch').value = F.lootSearch;
  updateLootLabel();
  let lt;
  const relootSoon = () => { clearTimeout(lt); lt = setTimeout(() => { const d = curData(); if (d) drawLoot(d); }, 140); };
  $('#lootMin').oninput = () => { F.lootMin = +$('#lootMin').value; updateLootLabel(); save(); relootSoon(); };
  $('#perSlot').onchange = () => { F.perSlot = $('#perSlot').checked; save(); relootSoon(); };
  $('#lootSearch').oninput = () => { F.lootSearch = $('#lootSearch').value; save(); relootSoon(); };

  let kt; $('#keySearch').oninput = () => { clearTimeout(kt); kt = setTimeout(() => { const d = curData(); if (d) buildKeyList(d); }, 120); };
  $('#keyValSort').checked = F.keySort; $('#keyValSort').onchange = () => { F.keySort = $('#keyValSort').checked; save(); const d = curData(); if (d) buildKeyList(d); };

  let qt; $('#qSearch').oninput = () => { clearTimeout(qt); qt = setTimeout(renderQuests, 150); };
  $('#myLevel').value = F.lvl; $('#myLevel').onchange = () => { F.lvl = +$('#myLevel').value; save(); renderQuests(); };
  $('#hideDone').checked = F.hideDone !== false; $('#hideDone').onchange = () => { F.hideDone = $('#hideDone').checked; save(); renderQuests(); renderTracker(); };
  $('#kappaOnly').checked = !!F.kappaOnly; $('#kappaOnly').onchange = () => { F.kappaOnly = $('#kappaOnly').checked; save(); renderQuests(); };
  $('#lkOnly').checked = F.lkOnly; $('#lkOnly').onchange = () => { F.lkOnly = $('#lkOnly').checked; save(); renderQuests(); };
  $('#onlyTracked').checked = F.onlyTracked; $('#onlyTracked').onchange = () => { F.onlyTracked = $('#onlyTracked').checked; save(); renderQuests(); };
  let tt; $('#trkSearch').oninput = () => { clearTimeout(tt); tt = setTimeout(trackerSearch, 120); };
  document.addEventListener('click', e => { if (!e.target.closest('.trkfind')) $('#trkRes').textContent = ''; });
  $('#trkClear').onclick = () => { if (confirm('Stop tracking all quests? (Objective progress is kept.)')) { S.track.clear(); store.set('track', []); renderQuests(); renderTracker(); } };

  const kfd = $('details[data-s="keyfinder"]');
  kfd.addEventListener('toggle', () => { if (kfd.open) renderKeyFinder(); });
  let kft; $('#kfSearch').oninput = () => { clearTimeout(kft); kft = setTimeout(() => renderKeyFinder(), 150); };
  $('#kfHere').onchange = () => renderKeyFinder(); $('#kfSort').onchange = () => renderKeyFinder();

  const cats = $('#lootCats');
  for (const [k, name] of LOOT_CATS) {
    const b = el('button', { class: catOn(k) ? 'on' : '', text: name });
    b.onclick = () => { F.lootCats[k] = !catOn(k); b.classList.toggle('on', catOn(k)); save(); relootSoon(); };
    cats.append(b);
  }
  $('#heat').checked = F.heat; $('#heat').onchange = () => { F.heat = $('#heat').checked; save(); drawHeat(); };
  $('#lootLegend').innerHTML = LOOT_TIERS.map(t => `<span><i style="background:${t[1]}"></i>${t[2]}</span>`).join('');

  $('#cluster').checked = F.cluster; $('#cluster').onchange = () => { F.cluster = $('#cluster').checked; save(); reflushAll(); };
  $('#areaLabels').checked = F.areaLabels; $('#areaLabels').onchange = () => { F.areaLabels = $('#areaLabels').checked; save(); if (S.cur) drawAreaLabels(S.cur.def); };
  $('#floorHide').checked = F.floorHide; $('#floorHide').onchange = () => { F.floorHide = $('#floorHide').checked; save(); restyleFloors(); reflushAll(); };
  $('#swClear').onclick = async () => { if (!window.caches) return; for (const k of await caches.keys()) if (k.startsWith('tmap-')) await caches.delete(k); swInfo(); toast('Offline cache cleared.'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.tool) setTool(null); });

  const mk = $('#mkSize'); mk.value = F.mk; $('#sizeOut').textContent = F.mk + '%';
  document.documentElement.style.setProperty('--mk', 1);
  let mt; mk.oninput = () => { F.mk = +mk.value; $('#sizeOut').textContent = F.mk + '%'; save(); clearTimeout(mt); mt = setTimeout(redrawAll, 200); };
  const op = v => { F.op = +v; save(); applyOpacity(); };
  $('#tileOp').oninput = e => op(e.target.value); $('#ovOp').oninput = e => op(e.target.value);
  applyOpacity();
  $('#labels').checked = F.labels; $('#labels').onchange = () => { F.labels = $('#labels').checked; save(); redrawAll(); };
  $('#clearBg').checked = F.clear; document.body.classList.toggle('clear', F.clear);
  $('#clearBg').onchange = () => { F.clear = $('#clearBg').checked; save(); document.body.classList.toggle('clear', F.clear); };

  $$('#panel details[data-s]').forEach(dt => { // remember which sections are open
    const k = dt.dataset.s; if (k in F.open) dt.open = F.open[k];
    dt.addEventListener('toggle', () => { F.open[k] = dt.open; save(); });
  });
}

/* ---------- focus + live (2026-12-16) ----------
   "hey bot, my extract is Crossroads" -> the Discord bot posts the spot to the PC Dashboard (/api/tarkov/focus).
   Pages served by the dashboard (/tarkov/, also through the phone door) poll it every 1.5 s while visible and fly there.
   ?live=<name> only follows that Discord name, ?live=off turns it off. A copy on another site (GitHub Pages) can't reach
   the PC, so it only polls when given ?live=<dashboard address> (it then only reads that one JSON, nothing else). */
const finite = v => typeof v === 'number' && Number.isFinite(v);
function hashFocus(key, v) {
  return { map: key, x: v.x, z: v.z, zoom: v.zoom, id: v.focus, label: v.label || '', points: [{ x: v.x, z: v.z, label: v.label || '', id: v.focus }] };
}
function cleanFocus(f) {  // only known shapes go further (in ?live=<url> mode the JSON comes from another address)
  if (!f || typeof f !== 'object') return null;
  const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = v => v != null && v !== '' && finite(+v) ? +v : undefined;
  const pt = p => p && typeof p === 'object' && num(p.x) !== undefined && num(p.z) !== undefined ? { x: num(p.x), z: num(p.z), y: num(p.y), label: s(p.label, 120), sub: s(p.sub, 200), id: s(p.id, 120) } : null;
  const out = { map: KEY_ALIAS[s(f.map, 40)] || s(f.map, 40), clear: f.clear === true, label: s(f.label, 120), sub: s(f.sub, 200), user: s(f.user, 60), uname: s(f.uname, 60), id: s(f.id, 120), kind: s(f.kind, 20), zoom: num(f.zoom) };
  out.points = Array.isArray(f.points) ? f.points.slice(0, 40).map(pt).filter(Boolean) : [];
  const main = pt(f);
  if (main && !out.points.length) out.points = [Object.assign(main, { label: main.label || out.label, sub: main.sub || out.sub, id: main.id || out.id })];
  if (out.clear) return out;
  if (!out.points.length || !S.maps.some(m => m.key === out.map)) return null;
  return out;
}
function focusBanner(title, sub, who) {
  let b = $('#focusBanner');
  if (!b) { b = el('div', { id: 'focusBanner', role: 'status', 'aria-live': 'polite' }); document.body.append(b); }
  b.textContent = '';
  b.append(el('b', { text: title }));
  if (sub) b.append(el('span', { text: sub }));
  if (who) b.append(el('small', { text: 'from ' + who }));
  b.hidden = false; b.classList.remove('out');
  clearTimeout(S.bannerT); S.bannerT = setTimeout(() => { b.classList.add('out'); S.bannerT = setTimeout(() => { b.hidden = true; }, 600); }, 8000);
}
function clearFocus() {
  if (S.focusLayer && S.map) S.map.removeLayer(S.focusLayer);
  S.focusLayer = null; clearTimeout(S.focusT);
  const b = $('#focusBanner'); if (b) { clearTimeout(S.bannerT); b.hidden = true; }
}
function nearMarker(p) {  // the normal marker at this spot (if the game data loaded), to open its full popup
  const q = ll(p); let best = null, bd = 6;
  for (const h of S.index) {
    if (!h.layer || !S.map.hasLayer(h.layer) || !h.layer.openPopup) continue;
    const d = Math.hypot(h.latlng.lat - q.lat, h.latlng.lng - q.lng) - (p.label && h.name === p.label ? 3 : 0);
    if (d < bd) { bd = d; best = h.layer; }
  }
  return best;
}
function showFocus(f) {
  if (!S.map || !S.cur || !f.points.length) return;
  const pts = f.points, first = pts[0], maxZ = S.cur.def.maxZoom ?? 6;
  if (first.y !== undefined) {  // switch to the floor the spot is on
    const fl = floorOf(first);
    if (fl !== S.floor) { const btn = $$('#floorList button')[fl + 1]; if (btn) btn.click(); }
  }
  if (S.focusLayer) S.map.removeLayer(S.focusLayer);
  const g = S.focusLayer = L.layerGroup().addTo(S.map);
  for (const p of pts) {
    const m = L.marker(ll(p), { icon: L.divIcon({ className: 'fpulsew', iconSize: [0, 0], html: '<div class="fpulse"><i></i><i></i><b></b></div>' }), zIndexOffset: 2000, keyboard: false });
    if (p.label) m.bindTooltip(p.label, { permanent: pts.length > 1, direction: 'top', offset: [0, -14], className: 'lbl flbl' });
    m.bindPopup(`<div class="pop"><h5>${esc(p.label || 'Here')}</h5>${p.sub ? `<div class="m">${esc(p.sub)}</div>` : ''}<div class="acts">${shareBtn(p)}</div></div>`);
    g.addLayer(m); p._m = m;
  }
  if (pts.length > 1) S.map.flyToBounds(L.latLngBounds(pts.map(p => ll(p))).pad(0.25), { duration: .8, maxZoom: maxZ - 1 });
  else S.map.flyTo(ll(first), Math.min(maxZ + 1, f.zoom || Math.max(S.map.getZoom(), maxZ - 1)), { duration: .8 });
  focusBanner(f.label || first.label || 'Here', f.sub || (pts.length > 1 ? pts.length + ' spots' : first.sub || ''), f.user);
  if (pts.length === 1) setTimeout(() => { if (S.focusLayer !== g || !S.map) return; const m = nearMarker(first) || first._m; if (m) m.openPopup(); }, 950);
  clearTimeout(S.focusT); S.focusT = setTimeout(() => { $$('.fpulse', S.map.getContainer()).forEach(e => e.classList.add('calm')); }, 30000);
}
function goFocus(raw) {
  const f = cleanFocus(raw); if (!f) return;
  if (f.clear) { clearFocus(); return; }
  S.pendingFocus = null;
  if (S.cur && S.cur.key === f.map) { if (S.mapReady && S.map) showFocus(f); else S.pendingFocus = f; return; }
  S.pendingFocus = f;
  history.replaceState(null, '', location.pathname + location.search + '#' + f.map);  // no hashchange, so no second openMap
  openMap(f.map);
}
const LIVE = (() => {
  const qs = new URLSearchParams(location.search), v = (qs.get('live') || '').trim(), onDash = /^\/tarkov\//.test(location.pathname);
  if (/^(off|0|no|false)$/i.test(v)) return null;
  let url = null, user = (qs.get('liveuser') || '').trim();
  if (/^https?:\/\//i.test(v)) { try { const u = new URL(v); url = u.origin + u.pathname.replace(/\/+$/, '') + '/api/tarkov/focus'; } catch { return null; } }
  else if (onDash) { url = location.origin + '/api/tarkov/focus'; if (v && !/^(1|on|yes|true|all)$/i.test(v)) user = v; }
  else return null;
  return { url, same: new URL(url).origin === location.origin, user: user.toLowerCase(), seq: null, t: null, busy: false, fails: 0 };
})();
function liveBadge(ok) {
  let b = $('#liveBadge');
  if (!b) { b = el('div', { id: 'liveBadge' }); document.body.append(b); }
  b.textContent = ok ? '● live' + (LIVE.user ? ' · ' + LIVE.user : '') : '● live (no answer)';
  b.title = ok ? 'Follows "hey bot, my extract is ..." from the Discord bot' : 'Live mode: the PC Dashboard is not answering';
  b.classList.toggle('bad', !ok);
}
async function livePoll() {
  const lv = LIVE; if (!lv || lv.busy) return;
  clearTimeout(lv.t); lv.t = null;
  if (document.visibilityState !== 'visible') return;
  lv.busy = true; let wait = 1500;
  try {
    const r = await fetch(lv.url + '?since=' + (lv.seq || 0), { cache: 'no-store', credentials: lv.same ? 'same-origin' : 'omit', headers: lv.same ? { 'X-Dash': '1' } : {} });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json(); lv.fails = 0; liveBadge(true);
    const seq = finite(+j.seq) ? +j.seq : 0, ev = j.event && typeof j.event === 'object' ? j.event : null, first = lv.seq === null;
    if (!first && seq < lv.seq) { lv.seq = 0; wait = 0; }  // the dashboard restarted: its numbers start again
    else {
      if (ev && (+ev.seq || 0) > (lv.seq || 0)) {
        const mine = !lv.user || [ev.user, ev.uname].some(n => typeof n === 'string' && n.toLowerCase() === lv.user);
        const fresh = !first || (finite(+j.now) && finite(+ev.ts) && j.now - ev.ts < 20000);
        const dup = first && S.hashFocusId && ev.id === S.hashFocusId;
        if (mine && fresh && !dup) goFocus(ev);
      }
      lv.seq = seq;
    }
  } catch { lv.fails++; wait = lv.fails > 3 ? 6000 : 2500; liveBadge(false); }
  lv.busy = false;
  if (document.visibilityState === 'visible') lv.t = setTimeout(livePoll, wait);
}
document.addEventListener('visibilitychange', () => {
  if (!LIVE) return;
  if (document.visibilityState === 'visible') { if (!LIVE.t) livePoll(); }
  else { clearTimeout(LIVE.t); LIVE.t = null; }
});

/* ---------- squad mode (2026-12-16) ----------
   Friends share one secret room code (link from the Discord bot: "-squad link" -> ...#customs&room=tmap-xxxx).
   The bot broadcasts callouts ("my extract is Crossroads") on that Supabase Realtime channel; every open map flies there.
   Broadcast only: nothing is stored on the server. supabase-js is vendored (vendor/supabase) and only loaded when a room is set. */
const SB_URL = 'https://nbqifpnkdwjzvapyztqh.supabase.co', SB_KEY = 'sb_publishable_dPkzVxWoTvXLkaIYwy9xQw_X6G49pGS';  // public project URL + publishable (anon) key, same as the main site
const SQ = Object.assign({ room: '', follow: true, only: false, me: '', log: [], guest: '' }, store.get('squad', {}));
if (!/^Guest-[a-z0-9]{4}$/.test(SQ.guest || '')) SQ.guest = 'Guest-' + Math.random().toString(36).slice(2, 6).padEnd(4, '0');
const squadSave = () => store.set('squad', { room: SQ.room, follow: SQ.follow, only: SQ.only, me: SQ.me, log: SQ.log.slice(0, 5), guest: SQ.guest });
const squadName = () => (SQ.me || SQ.guest).slice(0, 40);
/* live roster (Realtime presence on the same channel): who has the squad map open; the bot reads it for "-squad" */
function squadTrack() {
  const ch = S.sqCh; if (!ch || S.sqState !== 'SUBSCRIBED') return;
  ch.track({ name: squadName(), map: (S.cur && S.cur.key) || '', since: S.sqSince || (S.sqSince = Date.now()) }).catch(() => {});
}
function squadRoster() {
  const ch = S.sqCh, out = [];
  if (!ch) return out;
  let st = {}; try { st = ch.presenceState() || {}; } catch { /* ignore */ }
  for (const [key, metas] of Object.entries(st)) {
    const m = (Array.isArray(metas) && metas[metas.length - 1]) || {};
    const name = typeof m.name === 'string' && m.name.trim() ? m.name.trim().slice(0, 40) : 'Guest';
    out.push({ key, name, map: typeof m.map === 'string' ? m.map.slice(0, 30) : '', me: key === S.sqKey });
  }
  return out.sort((a, b) => (b.me - a.me) || a.name.localeCompare(b.name));
}
const roomOk = r => typeof r === 'string' && /^tmap-[a-z0-9]{8,32}$/.test(r);
function loadScript(src) { return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('load ' + src)); document.head.append(s); }); }
async function squadConnect() {
  if (S.sqCh) { try { await S.sqCh.unsubscribe(); } catch { /* ignore */ } S.sqCh = null; }
  squadUI();
  if (!roomOk(SQ.room)) return;
  try {
    if (!window.supabase) await loadScript('vendor/supabase/supabase.js');
    S.sb = S.sb || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    S.sqKey = S.sqKey || SQ.guest + '-' + Math.random().toString(36).slice(2, 6);  // one presence entry per open tab
    const room = SQ.room, ch = S.sqCh = S.sb.channel(room, { config: { broadcast: { self: false }, presence: { key: S.sqKey } } });
    ch.on('broadcast', { event: 'callout' }, msg => { if (S.sqCh === ch) squadCallout(msg && msg.payload); });
    ch.on('presence', { event: 'sync' }, () => { if (S.sqCh === ch) squadUI(); });
    ch.subscribe(st => { if (S.sqCh !== ch) return; S.sqState = st; if (st === 'SUBSCRIBED') squadTrack(); squadUI(); });
  } catch (e) { S.sqState = 'error'; squadUI(); console.warn('squad', e.message); }
}
function squadCallout(pl) {
  if (!pl || typeof pl !== 'object') return;
  const who = typeof pl.who === 'string' ? pl.who.slice(0, 60) : '', uname = typeof pl.uname === 'string' ? pl.uname.slice(0, 60) : '';
  const f = cleanFocus(Object.assign({}, pl, { user: who, uname, clear: pl.clear === true }));
  if (!f) return;  // malformed or unknown map: ignored
  if (SQ.only && SQ.me && ![who, uname].some(n => n.toLowerCase() === SQ.me.toLowerCase())) return;
  if (!f.clear) {
    const p = f.points[0];
    SQ.log.unshift({ who, map: f.map, x: p.x, z: p.z, y: p.y, label: f.label || p.label || 'Spot', sub: f.sub || '', id: f.id, t: Date.now() });
    SQ.log = SQ.log.slice(0, 5); squadSave(); squadUI();
  }
  if (!SQ.follow) return;
  const go = () => { S.sqLast = Date.now(); goFocus(Object.assign({}, f, { user: '', label: (who ? who + ': ' : '') + (f.label || 'Spot') })); };
  const wait = 2000 - (Date.now() - (S.sqLast || 0));  // at most one jump every 2 s; the newest callout wins
  clearTimeout(S.sqT);
  if (wait > 0) S.sqT = setTimeout(go, wait); else go();
}
function squadUI() {
  const box = $('#squadBox'); if (!box) return;
  box.textContent = '';
  if (!roomOk(SQ.room)) {
    box.append(el('div', { class: 'hint', text: 'Not in a squad. Open the squad link from the Discord bot (-squad link) to follow your friends\u2019 callouts ("hey bot, my extract is Crossroads").' }));
    return;
  }
  const st = S.sqState === 'SUBSCRIBED' ? 'connected' : S.sqState === 'error' || S.sqState === 'CHANNEL_ERROR' || S.sqState === 'TIMED_OUT' ? 'not connected (retrying)' : 'connecting...';
  box.append(el('div', { class: 'hint', text: `Squad room ${SQ.room.slice(0, 9)}\u2026 \u00b7 ${st}` }));
  const fol = el('input', { type: 'checkbox' }); fol.checked = SQ.follow; fol.onchange = () => { SQ.follow = fol.checked; squadSave(); };
  box.append(el('label', { class: 'chk' }, fol, ' Follow squad callouts (fly to them)'));
  const only = el('input', { type: 'checkbox' }); only.checked = SQ.only;
  const me = el('input', { type: 'search', placeholder: 'My Discord name', value: SQ.me, autocomplete: 'off' });
  only.onchange = () => { SQ.only = only.checked; squadSave(); if (SQ.only && !SQ.me) me.focus(); };
  me.onchange = () => { SQ.me = me.value.trim().slice(0, 60); squadSave(); squadTrack(); };
  box.append(el('label', { class: 'chk' }, only, ' Only my own callouts'), me);
  const ppl = squadRoster();
  if (S.sqState === 'SUBSCRIBED') {
    box.append(el('h4', { text: `On the map now (${ppl.length})` }));
    const r = el('div', { class: 'sqRoster' });
    for (const p of ppl) r.append(el('div', { class: 'sqP' + (p.me ? ' me' : '') }, el('span', { class: 'dot' }), p.name + (p.me ? ' (you)' : ''),
      p.map ? el('small', { text: ' ' + ((S.maps.find(m => m.key === p.map) || { name: p.map }).name) }) : ''));
    box.append(r);
  }
  if (SQ.log.length) {
    box.append(el('h4', { text: 'Last callouts' }));
    const list = el('div', { class: 'list' });
    for (const c of SQ.log) list.append(el('div', { class: 'li' }, el('span', { class: 't', onclick: () => goFocus({ map: c.map, x: c.x, y: c.y, z: c.z, label: (c.who ? c.who + ': ' : '') + c.label, sub: c.sub, id: c.id }) },
      (c.who ? c.who + ': ' : '') + c.label, el('small', { text: (S.maps.find(m => m.key === c.map) || { name: c.map }).name + ' \u00b7 ' + new Date(c.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }))));
    box.append(list);
  }
  box.append(el('div', { class: 'btnrow sm' }, el('button', { text: 'Leave squad', onclick: () => { if (!confirm('Leave this squad? You can rejoin with the link.')) return; SQ.room = ''; SQ.log = []; squadSave(); squadConnect(); toast('Left the squad.'); } })));
}
function squadFromUrl(prm) {
  const qs = new URLSearchParams(location.search), r = String((prm && prm.room) || qs.get('room') || '').trim().toLowerCase();
  if (roomOk(r) && r !== SQ.room) { SQ.room = r; SQ.log = []; squadSave(); toast('Joined the squad: callouts from the Discord bot now show up on your map.'); return true; }
  return false;
}

async function boot() {
  bindUI();
  S.maps = await loadMapDefs();
  if (!S.maps.length) { toast('No maps found. Check your connection and reload.'); return; }
  buildTabs();
  window.addEventListener('hashchange', () => {
    const h = parseHash();
    if (squadFromUrl(h.prm)) squadConnect();
    if (S.cur && h.key === S.cur.key && S.map) { if (h.view) { applyView(h.view); if (h.view.focus) showFocus(hashFocus(h.key, h.view)); } return; }
    openMap(h.key, h.view);
  });
  const qs = new URLSearchParams(location.search);
  if (qs.has('overlay') || store.get('overlay', false)) setOverlay(true);
  const h = parseHash();
  S.hashFocusId = h.view && h.view.focus;
  await openMap(h.key || qs.get('map') || store.get('lastMap', 'customs'), h.view);
  registerSW();
  if (LIVE) livePoll();
  squadFromUrl(h.prm); squadConnect();
}
boot();
