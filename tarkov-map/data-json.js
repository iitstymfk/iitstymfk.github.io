/* data-json.js (2026-12-16): tarkov.dev retired its GraphQL API ("GraphQL server retired. Use JSON API instead").
   This reads the new JSON API (https://json.tarkov.dev/<gameMode>/<kind> + <kind>_en translations) and rebuilds the same
   shapes the old GraphQL queries returned, so the rest of app.js works unchanged.
   Data is referenced by id in the JSON (items, traders, mobs, maps); everything is resolved here, then translated. */
'use strict';
const TJ = (() => {
  const BASE = 'https://json.tarkov.dev/regular/';
  const raw = {};                 // kind -> Promise<{ data, en }>
  const built = {};               // memo for shaped results

  function load(kind) {
    if (!raw[kind]) {
      raw[kind] = Promise.all([fetch(BASE + kind), fetch(BASE + kind + '_en')]).then(async ([a, b]) => {
        if (!a.ok) throw new Error('tarkov.dev ' + kind + ' ' + a.status);
        const d = await a.json(), en = b.ok ? await b.json() : { data: {} };
        return { data: d.data || {}, en: en.data || {} };
      }).catch(e => { delete raw[kind]; throw e; });   // retry next time
    }
    return raw[kind];
  }
  const T = (en, s) => (s != null && Object.prototype.hasOwnProperty.call(en, s)) ? en[s] : s;
  const vals = o => Array.isArray(o) ? o : Object.values(o || {});

  // ---------- items ----------
  async function itemsCtx() {
    if (built.items) return built.items;
    return built.items = (async () => {
      const [I, TR] = await Promise.all([load('items'), load('traders')]);
      const traders = traderMap(TR);
      const cats = I.data.itemCategories || {};
      const cache = new Map();
      const usedIn = new Map();   // filled by tasks (keys -> quests)
      function item(id) {
        if (id == null) return null;
        if (typeof id === 'object') id = id.id || id.item;
        if (cache.has(id)) return cache.get(id);
        const r = (I.data.items || {})[id];
        if (!r) { cache.set(id, null); return null; }
        const sellFor = (r.sellToTrader || []).map(s => ({ priceRUB: s.priceRUB, vendor: traders.get(s.trader) || { name: s.trader, normalizedName: s.trader } }));
        const flea = r.lastLowPrice || r.avg24hPrice;
        if (flea && !(r.types || []).includes('noFlea')) sellFor.push({ priceRUB: flea, vendor: { name: 'Flea Market', normalizedName: 'flea-market' } });
        const it = {
          id: r.id, name: T(I.en, r.name), shortName: T(I.en, r.shortName), iconLink: r.iconLink, basePrice: r.basePrice,
          avg24hPrice: r.avg24hPrice || null, lastLowPrice: r.lastLowPrice || null, width: r.width, height: r.height,
          wikiLink: r.wikiLink, types: r.types || [], categories: (r.categories || []).map(c => ({ name: T(I.en, (cats[c] || {}).name) || c })),
          sellFor, get usedInTasks() { return usedIn.get(r.id) || []; }
        };
        cache.set(id, it); return it;
      }
      return { item, usedIn };
    })().catch(e => { delete built.items; throw e; });
  }
  function traderMap(TR) {
    const m = new Map();
    for (const t of vals(TR.data.traders || TR.data)) if (t && t.id) m.set(t.id, { name: T(TR.en, t.name), normalizedName: t.normalizedName });
    return m;
  }

  // ---------- maps ----------
  async function mapsRaw() { return load('maps'); }
  function mapRef(M, id) {
    const m = (M.data.maps || {})[id] || vals(M.data.maps).find(x => x.id === id);
    return m ? { normalizedName: m.normalizedName, name: T(M.en, m.name) } : null;
  }
  // part: extracts|transits|spawns|containers|loose|locks|bosses|info  -> [{ normalizedName, <field> }] like the old query
  async function mapPart(part, onlyKey) {
    const M = await mapsRaw();
    const needItems = part === 'loose' || part === 'locks' || part === 'bosses' || part === 'info';
    const IC = needItems ? await itemsCtx() : null;
    const out = [];
    for (const m of vals(M.data.maps)) {
      if (onlyKey && m.normalizedName !== onlyKey) continue;
      const o = { normalizedName: m.normalizedName, name: T(M.en, m.name) };
      if (part === 'extracts') o.extracts = (m.extracts || []).map(e => ({ id: e.id, name: T(M.en, e.name), faction: e.faction, position: e.position, outline: e.outline }));
      else if (part === 'transits') o.transits = (m.transits || []).map(t => ({ id: t.id, description: T(M.en, t.description), conditions: t.conditions, map: mapRef(M, t.map), position: t.position, outline: t.outline }));
      else if (part === 'spawns') o.spawns = (m.spawns || []).map(s => ({ zoneName: s.zoneName, sides: s.sides, categories: s.categories, position: s.position }));
      else if (part === 'containers') o.lootContainers = (m.lootContainers || []).map(c => {
        const lc = (M.data.lootContainers || {})[c.lootContainer] || { id: c.lootContainer, name: c.lootContainer, normalizedName: '' };
        return { lootContainer: { id: lc.id, name: T(M.en, lc.name), normalizedName: lc.normalizedName }, position: c.position };
      });
      else if (part === 'loose') o.lootLoose = (m.lootLoose || []).map(l => ({ items: (l.items || []).map(IC.item).filter(Boolean), position: l.position }));
      else if (part === 'locks') o.locks = (m.locks || []).map(l => ({ lockType: l.lockType, needsPower: l.needsPower, key: IC.item(l.key), position: l.position }));
      else if (part === 'bosses') o.bosses = (m.bosses || []).map(b => {
        const mob = (M.data.mobs || {})[b.mob] || { name: b.mob, normalizedName: b.mob };
        return {
          boss: { name: T(M.en, mob.name), normalizedName: mob.normalizedName, imagePortraitLink: mob.imagePortraitLink,
                  health: (mob.health || []).map(h => ({ max: h.max })), items: (mob.items || []).map(IC.item).filter(Boolean) },
          spawnChance: b.spawnChance, spawnTime: b.spawnTime, spawnTrigger: b.spawnTrigger,
          spawnLocations: (b.spawnLocations || []).map(s => ({ name: T(M.en, s.name), chance: s.chance })),
          escorts: (b.escorts || []).map(e => ({ boss: { name: T(M.en, ((M.data.mobs || {})[e.mob] || {}).name || e.mob) }, amount: e.amount || [] }))
        };
      });
      else if (part === 'info') Object.assign(o, {
        raidDuration: m.raidDuration, players: m.players, enemies: (m.enemies || []).map(e => T(M.en, e)), minPlayerLevel: m.minPlayerLevel,
        maxPlayerLevel: m.maxPlayerLevel, wiki: m.wiki, accessKeys: (m.accessKeys || []).map(IC.item).filter(Boolean)
      });
      out.push(o);
    }
    if (part === 'locks') tasksForKeys().catch(() => {});  // fills key -> quests in the background
    return out;
  }

  // ---------- tasks ----------
  async function tasks() {
    if (built.tasks) return built.tasks;
    return built.tasks = (async () => {
      const [Tk, M, TR, IC] = await Promise.all([load('tasks'), mapsRaw(), load('traders'), itemsCtx()]);
      const traders = traderMap(TR), tr = s => T(Tk.en, s);
      const q = Tk.data.questItems || {};
      const mref = id => { const r = id && mapRef(M, id); return r ? { normalizedName: r.normalizedName } : null; };
      const lite = id => { const i = IC.item(id); return i ? { id: i.id, name: i.name, shortName: i.shortName, iconLink: i.iconLink } : null; };
      const all = vals(Tk.data.tasks);
      const names = new Map(all.map(t => [t.id, tr(t.name)]));
      const list = all.map(t => ({
        id: t.id, name: tr(t.name), wikiLink: t.wikiLink, minPlayerLevel: t.minPlayerLevel, kappaRequired: !!t.kappaRequired,
        lightkeeperRequired: !!t.lightkeeperRequired, experience: t.experience, trader: traders.get(t.trader) || null, map: mref(t.map),
        taskRequirements: (t.taskRequirements || []).map(r => ({ task: { id: r.task, name: names.get(r.task) || r.task } })),
        objectives: (t.objectives || []).map(o => {
          const x = { id: o.id, type: o.type, description: tr(o.description), optional: !!o.optional, maps: (o.maps || []).map(mref).filter(Boolean) };
          if (o.zones) x.zones = o.zones.map(z => ({ map: mref(z.map), position: z.position, outline: z.outline }));
          if (o.requiredKeys) x.requiredKeys = o.requiredKeys.map(alt => (Array.isArray(alt) ? alt : [alt]).map(lite).filter(Boolean));
          if (o.count != null) x.count = o.count;
          if (o.targetNames) x.targetNames = o.targetNames.map(tr);
          if (o.items) { x.items = o.items.map(lite).filter(Boolean); x.foundInRaid = !!o.foundInRaid; }
          if (o.markerItem) { const mi = IC.item(o.markerItem); x.markerItem = { name: mi ? mi.name : o.markerItem }; }
          if (o.questItem) { const qi = q[o.questItem] || {}; x.questItem = { name: tr(qi.name) || o.questItem, shortName: tr(qi.shortName), iconLink: qi.iconLink }; }
          if (o.possibleLocations) x.possibleLocations = o.possibleLocations.map(p => ({ map: mref(p.map), positions: p.positions || [] }));
          return x;
        })
      }));
      // key -> quests that need it (old usedInTasks)
      IC.usedIn.clear();
      for (const t of all) {
        const keys = new Set();
        for (const nk of t.neededKeys || []) for (const k of (nk.keys || [])) keys.add(typeof k === 'object' ? k.id : k);
        for (const o of t.objectives || []) for (const alt of o.requiredKeys || []) for (const k of (Array.isArray(alt) ? alt : [alt])) keys.add(k);
        for (const k of keys) { const a = IC.usedIn.get(k) || []; a.push({ id: t.id, name: names.get(t.id) }); IC.usedIn.set(k, a); }
      }
      return list;
    })().catch(e => { delete built.tasks; throw e; });
  }
  const tasksForKeys = () => tasks();

  return { load, mapPart, tasks, itemsCtx };
})();
