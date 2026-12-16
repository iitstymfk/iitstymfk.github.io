# Tarkov Map Atlas

Interactive Escape from Tarkov maps with quests, extracts, transits, spawns, locked doors and keys, containers and high-tier loose loot. Static site, no build step.

Live site: https://iitstymfk.github.io/tarkov-map/

## Features
- Every map with floor overlays and a live x / z coordinate readout
- Quest objectives per map: search, trader filter, level filter, Kappa-only, mark quests done (saved in your browser), click a quest to show only its markers
- High-tier loot: loose loot spawns shown when an item there is worth at least your chosen value (24h flea average), optionally per slot; container types you can toggle
- Extracts, transits, boss spawns and chances, PMC and scav spawns, locked doors with their keys
- Phone-first: bottom-sheet filters, map picker, big touch targets, install to home screen
- Overlay mode: hides the UI, map opacity slider, lock map, transparent background option, keeps the screen awake (open with ?overlay)
- Turn anything off: whole layers, each extract, each key, each container type, ignore single loot items, or "Hide this" on any marker
- Find box: jump to any extract, key, transit or quest on the map
- Floors: Ground plus every upper floor / underground level; markers on other levels fade (or hide)
- Area and building names on the map, dots grouped into clusters when zoomed out (fast on phones)
- Popups with item pictures, flea and best trader price, price per slot
- Quest tracker: track the quests you're doing across all maps, tick objectives, items-needed list, Kappa and Lightkeeper filters
- Key finder: every key on every map, what it opens, price, quest use and a "worth keeping" hint; doors link to their key
- Loot: colour tiers by value, item-type filters (tech, valuables, meds, ammo...), value heatmap
- Tools: measure distance, pins with notes (saved on your device), share a link to any spot (`#customs@x,z,zoom`)
- Boss cards (spawn chance, where, followers, what they carry) and map info (raid time, players, access keys)
- Focus links: `#customs@x,z,zoom&focus=<id>&label=<name>` pulses that spot with a big name banner (used by a Discord bot: "my extract is Crossroads")
- Live mode: when served next to a small local helper (or with `?live=<helper address>`), the map follows spots pushed from the bot; `?live=<name>` follows one person only, `?live=off` turns it off
- Squad mode: open a squad link (`#customs&room=tmap-...`, posted by the bot) once and the map remembers it; friends' callouts fly your map there. The Squad section has Follow on/off, "Only my own callouts", the last 5 callouts and Leave squad, plus a live "On the map now" list (Realtime presence: your Discord name from the "only my own" box, or Guest-xxxx). Uses Supabase Realtime broadcast (nothing is stored); `vendor/supabase` is supabase-js 2.45.4 (MIT)
- Installable app with an offline cache for maps you've opened and the last game data (handy when the API is down)

## Data and credits
Unofficial fan project, not affiliated with Battlestate Games. Game data comes from the [tarkov.dev](https://tarkov.dev) API. Map tiles and map layout data come from the tarkov.dev community maps (credited per map in the app). Please respect tarkov.dev's terms and API rate limits.

## Run locally
Open `index.html` through any static server, for example `python -m http.server`, then visit http://localhost:8000.
