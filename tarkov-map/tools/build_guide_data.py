"""Builds guide-data.json for guide.html (the mobile Tarkov guide) from tarkov.dev's JSON API.
Run:  python tools/build_guide_data.py      (about 30 MB downloaded, writes a ~1 MB file; run it again whenever you want fresh prices/quests)
"""
import json, os, re, sys, time, urllib.request, gzip, io, datetime, math

BASE = 'https://json.tarkov.dev/regular/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'guide-data.json')


def get(url):
    r = urllib.request.Request(url, headers={'Accept-Encoding': 'gzip', 'User-Agent': 'tarkov-guide-builder'})
    raw = urllib.request.urlopen(r, timeout=120).read()
    try: raw = gzip.decompress(raw)
    except Exception: pass
    return json.loads(raw.decode('utf-8'))


def load(kind):
    d = get(BASE + kind)['data']
    try: en = get(BASE + kind + '_en')['data']
    except Exception: en = {}
    return d, en


def pretty_zone(s):
    s = re.sub(r'^(Zone|zone_?)', '', s or '')
    s = re.sub(r'[_\-]+', ' ', s)
    s = re.sub(r'(?<=[a-z0-9])(?=[A-Z])', ' ', s)
    return s.strip().title() or '?'


def pretty_extract(s, mapkey):
    s = re.sub(r'^ex_', '', s or '')
    s = re.sub(r'^[a-z0-9]+?_', '', s, count=1) if s.split('_')[0] in (mapkey.replace('-', ''), mapkey) else s
    s = re.sub(r'^(pmc|scav|shared|coop|co-op)_', '', s)
    return re.sub(r'[_\-]+', ' ', s).strip().title() or '?'


def r1(v, n=1):
    return None if v is None else round(v, n)


def centroid(z):
    if z.get('position') and z['position'].get('x') is not None: return z['position']
    o = z.get('outline') or []
    if o: return {'x': sum(p['x'] for p in o) / len(o), 'z': sum(p['z'] for p in o) / len(o)}
    return None


def main():
    t0 = time.time()
    print('downloading...', flush=True)
    TA, TAE = load('tasks'); MA, MAE = load('maps'); TR, TRE = load('traders'); HI, HIE = load('hideout'); IT, ITE = load('items')
    try: rotsrc = get('https://raw.githubusercontent.com/the-hideout/tarkov-dev/main/src/data/maps.json')
    except Exception: rotsrc = []
    rot = {}
    for g in (rotsrc if isinstance(rotsrc, list) else []):
        for m in g.get('maps', []): rot[m.get('normalizedName')] = m.get('coordinateRotation', 0)
    # ---- items ----
    items = IT['items']
    iname = lambda i: ITE.get(i + ' Name', i)
    ishort = lambda i: ITE.get(i + ' ShortName', iname(i))
    tname = {tid: TRE.get(tid + ' Nickname', tid) for tid in TR}
    # ---- maps ----
    mapkey = {}
    maps = []
    for m in MA['maps'].values():
        mapkey[m['id']] = m['normalizedName']
    for m in MA['maps'].values():
        key = m['normalizedName']
        if not (m.get('extracts') or m.get('spawns')): continue
        bosses = []
        for b in m.get('bosses') or []:
            nm = MAE.get(b['mob'], b['mob'])
            where = [pretty_zone(l['name']) for l in (b.get('spawnLocations') or [])][:6]
            bosses.append({'n': nm, 'c': r1(b.get('spawnChance', 0) * 100, 0), 'w': where, 'g': len(b.get('escorts') or []) > 0, 'img': (MA.get('mobs', {}).get(b['mob']) or {}).get('imagePortraitLink')})
        sp = {'pmc': [], 'scav': []}
        for s in m.get('spawns') or []:
            cats, sides, pos = s.get('categories') or [], s.get('sides') or [], s.get('position') or {}
            if 'player' not in cats or pos.get('x') is None: continue
            if 'pmc' in sides or 'all' in sides: sp['pmc'].append([r1(pos['x']), r1(pos['z'])])
            elif 'scav' in sides: sp['scav'].append([r1(pos['x']), r1(pos['z'])])
        ex = []
        for e in m.get('extracts') or []:
            p = e.get('position') or centroid(e) or {}
            ex.append({'n': pretty_extract(e.get('name'), key), 'f': e.get('faction') or 'shared', 'x': r1(p.get('x')), 'z': r1(p.get('z'))})
        tr = []
        for t in m.get('transits') or []:
            p = t.get('position') or {}
            tr.append({'to': mapkey.get(t.get('map'), '?'), 'x': r1(p.get('x')), 'z': r1(p.get('z'))})
        keys = sorted({iname(l['key']) for l in (m.get('locks') or []) if l.get('key')})
        maps.append({'k': key, 'n': MAE.get(m['id'] + ' Name', key.title()), 'wiki': m.get('wiki'), 'players': m.get('players'), 'raid': m.get('raidDuration'),
                     'lvl': [m.get('minPlayerLevel'), m.get('maxPlayerLevel')], 'enemies': sorted({MAE.get(x, x) for x in (m.get('enemies') or [])}),
                     'bosses': bosses, 'ex': ex, 'tr': tr, 'sp': sp, 'keys': keys, 'rot': rot.get(key, m.get('coordinateToCardinalRotation') or 0)})
    maps.sort(key=lambda m: m['n'])
    # ---- traders ----
    tlist = []
    for tid, t in TR.items():
        if not t.get('levels'): continue
        tlist.append({'id': tid, 'n': tname[tid], 'img': t.get('imageLink'), 'reset': t.get('resetTime'), 'cur': t.get('currency'),
                      'lv': [[l['level'], l['requiredPlayerLevel'], l['requiredReputation'], l['requiredCommerce']] for l in t['levels']]})
    tidx = {t['id']: i for i, t in enumerate(tlist)}
    # ---- quests ----
    qs = []
    for t in TA['tasks'].values():
        nm = TAE.get(t['id'] + ' name')
        if not nm: continue
        obj = []
        for o in t.get('objectives') or []:
            d = TAE.get(o['id']) or TAE.get(o['id'] + ' description') or o.get('type')
            ob = {'d': d, 't': o.get('type'), 'o': 1 if o.get('optional') else 0}
            if o.get('count'): ob['c'] = o['count']
            if o.get('maps'): ob['m'] = [mapkey.get(x, x) for x in o['maps']]
            pos = []
            seen = set()
            for z in o.get('zones') or []:
                mk = mapkey.get(z.get('map'))
                c = centroid(z)
                if mk and c and mk not in seen: seen.add(mk); pos.append([mk, r1(c['x'], 0), r1(c['z'], 0)])
            if pos: ob['p'] = pos
            its = o.get('items') or ([o['item']] if o.get('item') else [])
            if its and len(its) <= 4: ob['i'] = [iname(i) for i in its if i in items]
            if o.get('foundInRaid'): ob['fir'] = 1
            if len(its) == 1 and its[0] in items and o.get('type') in ('giveItem', 'plantItem', 'findItem'): ob['ii'] = its[0]
            obj.append(ob)
        fr = t.get('finishRewards') or {}
        rw = {'xp': t.get('experience') or 0,
              'rep': [[tname.get(s['trader'], '?'), s['standing']] for s in fr.get('traderStanding') or []],
              'it': [[iname(i['item']), i['count'], i['item']] for i in (fr.get('items') or []) if i['item'] in items][:6],
              'un': [(tname.get(u.get('trader'), '?') + ' LL' + str(u.get('level', ''))) if isinstance(u, dict) else str(u) for u in fr.get('traderUnlock') or []][:3]}
        lvl = t.get('minPlayerLevel') or 0
        for r in t.get('traderRequirements') or []:
            if r.get('requirementType') == 'level': lvl = max(lvl, r.get('value') or 0)
        qs.append({'id': t['id'], 'n': nm, 't': tidx.get(t['trader'], -1), 'l': lvl, 'k': 1 if t.get('kappaRequired') else 0, 'lk': 1 if t.get('lightkeeperRequired') else 0,
                   'pre': [r['task'] for r in (t.get('taskRequirements') or [])],
                   'ob': obj, 'rw': rw, 'keys': [iname(k) for kl in (t.get('neededKeys') or []) for k in (kl.get('keys') or [])][:6] if t.get('neededKeys') and isinstance(t['neededKeys'][0], dict) else [],
                   'wiki': t.get('wikiLink'), 'fac': t.get('factionName') if t.get('factionName') not in (None, 'Any') else ''})
    # ---- ammo + item price list ----
    ammo = []
    plist = []
    for i, x in items.items():
        p = x.get('properties') or {}
        sells = x.get('sellToTrader') or []
        best = max(sells, key=lambda s: s.get('priceRUB') or 0) if sells else None
        flea = x.get('lastLowPrice') or x.get('avg24hPrice')
        if p.get('propertiesType') == 'ItemPropertiesAmmo' and 'ammoBox' not in (x.get('types') or []):
            ammo.append({'id': i, 'n': iname(i), 's': ishort(i), 'cal': (p.get('caliber') or '').replace('Caliber', ''), 'dmg': p.get('damage'), 'pen': p.get('penetrationPower'), 'ad': p.get('armorDamage'),
                         'fr': r1((p.get('fragmentationChance') or 0) * 100, 0), 'ri': r1((p.get('ricochetChance') or 0) * 100, 0), 'spd': p.get('initialSpeed'), 'rec': p.get('recoilModifier'), 'pc': p.get('projectileCount') or 1,
                         'flea': flea, 'bt': best and tname.get(best['trader'], '?'), 'bp': best and best.get('priceRUB')})
        if flea or best:
            plist.append({'id': i, 'n': iname(i), 's': ishort(i), 'f': flea, 'a': x.get('avg24hPrice'), 'b': best and best.get('priceRUB'), 'bt': best and tname.get(best['trader'], '?'),
                          'sl': (x.get('width') or 1) * (x.get('height') or 1), 'nf': 1 if 'noFlea' in (x.get('types') or []) else 0,
                          'ty': ('key' if 'keys' in (x.get('types') or []) else 'barter' if 'barter' in (x.get('types') or []) else 'gun' if 'gun' in (x.get('types') or []) else 'ammo' if 'ammo' in (x.get('types') or []) or 'ammoBox' in (x.get('types') or []) else 'mod' if 'mods' in (x.get('types') or []) else 'gear' if ('wearable' in (x.get('types') or []) or 'rig' in (x.get('types') or [])) else 'food' if 'provisions' in (x.get('types') or []) else 'other'),
                          'd': x.get('changeLast48hPercent')})
    ammo = [a for a in ammo if a['dmg'] is not None]
    ammo.sort(key=lambda a: (a['cal'], -(a['pen'] or 0)))
    # ---- hideout ----
    hs = []
    for sid, s in HI.items():
        lv = []
        for l in s.get('levels') or []:
            lv.append({'l': l['level'], 'tm': l.get('constructionTime'), 'st': [[HIE.get(HI[r['station']]['name'], '?'), r['level']] for r in (l.get('stationLevelRequirements') or []) if r['station'] in HI],
                       'tr': [[tname.get(r['trader'], '?'), r.get('value')] for r in (l.get('traderRequirements') or [])],
                       'it': [[iname(r['item']), r['count'], 1 if (r.get('attributes') or {}).get('foundInRaid') else 0, r['item']] for r in (l.get('itemRequirements') or []) if r['item'] in items]})
        hs.append({'n': HIE.get(s['name'], s['normalizedName']), 'lv': lv})
    hs.sort(key=lambda s: s['n'])
    out = {'built': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC'), 'maps': maps, 'traders': tlist, 'quests': qs, 'ammo': ammo, 'hideout': hs, 'items': plist}
    with open(OUT, 'w', encoding='utf-8') as f: json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    print('wrote', os.path.abspath(OUT), round(os.path.getsize(OUT) / 1024), 'KB;', len(maps), 'maps,', len(qs), 'quests,', len(ammo), 'ammo,', len(plist), 'items,', len(hs), 'stations;', round(time.time() - t0), 's')


if __name__ == '__main__':
    main()
