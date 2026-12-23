/* Vice City Nights phone (gta6 theme only) - 2026-12-18
   Home screen + Snapmatic (posts, videos, profiles) + Messages (random texts + job offers) + Jobs + Photos (the original 3 pictures). */
(function(){
const M = 'vcphone/media/';
const $ = id => document.getElementById(id);
const LS = (k, d) => { try{ const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } };
const SV = (k, v) => { try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const pick = a => a[Math.random() * a.length | 0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const on = () => document.body.dataset.theme === 'gta6';

/* ---------------- accounts ---------------- */
const A = {
  liora:  { h: 'liora.vc', n: 'Liora 💜', av: M + 'av_liora.webp', e: '💜', v: 1, bio: 'night drives · silver eyes · don\'t ask where the money came from 🌙', fol: '1.2M', fing: 214 },
  sienna: { h: 'sienna.wildside', n: 'Sienna 🔥', av: M + 'av_sienna.webp', e: '🔥', v: 1, bio: 'gator wrangler (amateur) 🐊 · dirt bikes · Liora\'s bad influence', fol: '986K', fing: 431 },
  tyler:  { h: 'iitstymfk', n: 'Tyler', av: M + 'av_tyler.webp', e: '🧢', v: 1, bio: 'anime 🍥 · 420 🌿 · dogs 🐕 · sports cars 🏎️ · cash 💸 | wanted in 3 counties (clerical error) | Bonnie and Clyde, minus the ending 🚗💨 Liora drives', fol: '88.4K', fing: 302 },
  fman:   { h: 'floridaman305', n: 'Florida Man', av: M + 'av_fman.webp', e: '🐊', bio: 'allegedly', fol: '3.1M', fing: 9 },
  pd:     { h: 'leonida.sheriff', n: 'Leonida County Sheriff', av: M + 'av_pd.webp', e: '🚓', v: 1, bio: 'Official account. Do not DM tips here. Seriously.', fol: '412K', fing: 0 },
  flam:   { h: 'flamingo.watch', n: 'Flamingo Watch', av: M + 'av_flam.webp', e: '🦩', bio: 'tracking every flamingo in Vice City', fol: '77K', fing: 12 },
  mike:   { h: 'musclebeach.mike', n: 'Mike', av: M + 'av_mike.webp', e: '💪', bio: 'leg day is a myth', fol: '240K', fing: 1800 },
  news:   { h: 'vice.news24', n: 'Vice News 24', av: M + 'av_news.webp', e: '📺', v: 1, bio: 'Breaking news from all over Leonida', fol: '2.4M', fing: 3 },
  yacht:  { h: 'yachtlife.vc', n: 'Yacht Life VC', av: M + 'av_yacht.webp', e: '🛥️', bio: 'every night is a party', fol: '154K', fing: 88 },
  // 2026-12-18 Tyler: more random locals, each with their own account
  gran:   { h: 'burnout.betty', n: 'Betty, 81', av: M + 'av_gran.webp', e: '👵', bio: 'retired. not slowing down. grandkids: 9. speeding tickets: 40', fol: '1.9M', fing: 12 },
  gtour:  { h: 'gary.on.vacation', n: 'Gary (on vacation)', av: M + 'av_gtour.webp', e: '🌺', bio: 'first time in Leonida!!! everyone is so friendly', fol: '2.2K', fing: 980 },
  realtor:{ h: 'sold.by.sandra', n: 'Sandra · Vice Realty', av: M + 'av_realtor.webp', e: '🏡', v: 1, bio: 'luxury homes · flood zone? never heard of it · DM for listings', fol: '61K', fing: 4100 },
  dj:     { h: 'dj.neon.nate', n: 'DJ Neon Nate', av: M + 'av_dj.webp', e: '🎧', v: 1, bio: 'Vice Beach every Friday · bookings in bio', fol: '804K', fing: 220 },
  fisher: { h: 'captain.earl', n: 'Captain Earl', av: M + 'av_fisher.webp', e: '🎣', bio: '40 years on the water. the fish are getting bigger. I am not lying', fol: '33K', fing: 7 },
  food:   { h: 'cafecito.truck', n: 'Cafecito Truck', av: M + 'av_food.webp', e: '☕', bio: 'best cubano in Little Cuba · open till 4 AM', fol: '128K', fing: 300 },
  lambo:  { h: 'parked.like.a.king', n: 'Bad Parking VC', av: M + 'av_lambo.webp', e: '🅿️', bio: 'exposing the worst parking in Vice City. send submissions', fol: '540K', fing: 1 },
  weather:{ h: 'leonida.weather', n: 'Leonida Weather', av: M + 'av_weather.webp', e: '🌀', v: 1, bio: 'storms, sun, more storms. stay safe out there', fol: '1.1M', fing: 5 },
  skate:  { h: 'roller.rosa', n: 'Rosa', av: M + 'av_skate.webp', e: '🛼', bio: 'boardwalk queen · sunset sessions · no I will not teach you', fol: '96K', fing: 412 },
  iggy:   { h: 'iggy.the.iguana', n: 'Iggy', av: M + 'av_iggy.webp', e: '🦎', bio: 'just a guy. living my best life. in your pool.', fol: '2.7M', fing: 0 },
  cars:   { h: 'leonida.carmeets', n: 'Leonida Car Meets', av: M + 'av_cars.webp', e: '🏁', v: 1, bio: 'every Friday · parking lots · smoke · send your clips', fol: '1.4M', fing: 60 },
  drama:  { h: 'vicebeach.drama', n: 'Vice Beach Drama', av: M + 'av_drama.webp', e: '🍿', bio: 'we film so you don\'t have to go outside', fol: '880K', fing: 2 },
  wed:    { h: 'beach.weddings.vc', n: 'Vice Beach Weddings', av: M + 'av_wed.webp', e: '💍', bio: 'your perfect day, by the ocean 🌊 (we are not liable)', fol: '18K', fing: 90 },
  // 2026-12-18 batch 3: 26 more NPC accounts
  carl: { h: 'sweettooth.carl', n: 'Sweet Tooth Carl', av: M + 'av_carl.webp', e: '🍬', bio: 'artisanal "sweets" 🍬 doorstep delivery · cash only · no refunds, no questions · not a cop', fol: '312K', fing: 14 },
  herb: { h: 'greenthumb.vc', n: 'Green Thumb Gardens', av: M + 'av_herb.webp', e: '🌿', bio: 'totally legal herb garden 🌱 the smell is basil. it is basil. · greenhouse tours by appointment', fol: '188K', fing: 220 },
  gatos: { h: 'los.gatos.vc', n: 'Los Gatos 🐈‍⬛', av: M + 'av_gatos.webp', e: '🐈‍⬛', bio: 'family business · lowriders · loyalty · we do our own stunts · NOT a gang (legal told us to say that)', fol: '521K', fing: 66 },
  marco: { h: 'marcos.famous.pizza', n: 'Marco\'s Famous Pizza', av: M + 'av_marco.webp', e: '🍕', bio: 'family recipe since 1974 · we are just a pizzeria · the men in suits are regulars', fol: '402K', fing: 12 },
  palm: { h: 'palmstreet.crew', n: 'Palm Street Crew', av: M + 'av_palm.webp', e: '🌴', bio: 'neighborhood watch (the other kind) · Palm St since forever · respect the block', fol: '276K', fing: 31 },
  donut: { h: 'deputy.donut', n: 'Deputy Donut', av: M + 'av_donut.webp', e: '🍩', bio: 'protecting & serving (the last donut) · Leonida County Sheriff\'s Dept (unofficial, kind of)', fol: '911K', fing: 5 },
  reyes: { h: 'detective.reyes', n: 'Det. Reyes', av: M + 'av_reyes.webp', e: '🕵️', bio: 'cold cases. cold coffee. cold stares. tips: 555-0100 (not here)', fol: '167K', fing: 2 },
  mully: { h: 'lt.mulligan', n: 'Lt. Mulligan', av: M + 'av_mully.webp', e: '📛', bio: 'Community Relations 🤝 your concerns matter. (donations to the "benevolent fund" accepted in cash)', fol: '33K', fing: 40 },
  fiona: { h: 'flip.it.fiona', n: 'Fiona Flips', av: M + 'av_fiona.webp', e: '🏚️', bio: 'buy it ugly · flip it pretty · ask about the "character" (mold)', fol: '244K', fing: 190 },
  sal: { h: 'slippery.sal.law', n: 'Slippery Sal · Attorney', av: M + 'av_sal.webp', e: '⚖️', v: 1, bio: 'Arrested? Call 1-800-NOT-GUILTY · 94% of my clients are innocent (of at least something)', fol: '301K', fing: 8 },
  benny: { h: 'bailbonds.benny', n: 'Benny\'s Bail Bonds', av: M + 'av_benny.webp', e: '🔓', bio: 'we know you\'ll be back · 24/7 · discount for repeat customers (everyone)', fol: '98K', fing: 20 },
  nora: { h: 'needle.nora.ink', n: 'Needle Nora', av: M + 'av_nora.webp', e: '🖋️', bio: 'tattoos · piercings · regret-free since 2009 · no names of exes (I will refuse)', fol: '172K', fing: 110 },
  chuy: { h: 'chuys.auto.vc', n: 'Chuy\'s Auto', av: M + 'av_chuy.webp', e: '🔧', bio: 'your car, but different · no questions · new paint, new plates, new you · cash', fol: '129K', fing: 5 },
  pawn: { h: 'vice.pawn.gold', n: 'Vice Pawn & Gold', av: M + 'av_pawn.webp', e: '💍', bio: 'we buy gold · we buy electronics · we buy "my cousin\'s" jewelry · no ID required', fol: '57K', fing: 30 },
  gus: { h: 'gator.bait.gus', n: 'Gus\'s Gator Tours', av: M + 'av_gus.webp', e: '🐊', bio: 'airboat tours · gator wrestling · we only lost 2 tourists this year 🐊 (they were found)', fol: '438K', fing: 15 },
  jimmy: { h: 'jimmys.jetskis', n: 'Jimmy\'s Jet Ski Rentals', av: M + 'av_jimmy.webp', e: '🌊', bio: 'rent a jet ski · deposit: your car · ride at your own risk · we do not know where the last one went', fol: '88K', fing: 40 },
  nia: { h: 'neon.nails.nia', n: 'Nia · Neon Nails', av: M + 'av_nia.webp', e: '💅', bio: 'full sets · gossip included (free) · what happens in the chair is posted on the internet', fol: '226K', fing: 300 },
  mayor: { h: 'mayor.mcbride', n: 'Mayor Ron McBride', av: M + 'av_mayor.webp', e: '🏛️', v: 1, bio: 'Mayor of Vice City · re-elect me · I am begging you · no further comment on the yacht', fol: '392K', fing: 1 },
  karen: { h: 'hoa.karen.vc', n: 'Beach HOA Karen', av: M + 'av_karen.webp', e: '📋', bio: 'enforcing community standards since 2019 · your flamingo is 2 inches too tall · reports filed: 4,812', fol: '71K', fing: 1200 },
  chad: { h: 'crypto.chad.vc', n: 'Chad (full time investor)', av: M + 'av_chad.webp', e: '🚀', bio: 'up 4000% last week. down 4000% this week. DM for signals · not financial advice · I live in a van', fol: '118K', fing: 5100 },
  rob: { h: 'rob.sees.ufos', n: 'Rob Sees UFOs', av: M + 'av_rob.webp', e: '👽', bio: 'they are watching · I have the footage · it is mostly blurry · NOT a cult', fol: '64K', fing: 100 },
  tony: { h: 'tonys.taxi.vc', n: 'Tony\'s Taxi', av: M + 'av_tony.webp', e: '🚕', bio: 'rides all night · meter is broken · price is vibes · no I do not know where that is', fol: '49K', fing: 80 },
  frank: { h: 'flash.frank.paps', n: 'Flash Frank 📸', av: M + 'av_frank.webp', e: '📸', bio: 'celebrity sightings · if they are famous I will find them · telephoto lens: 600mm · I live in the bushes', fol: '512K', fing: 3 },
  fm: { h: 'vicefm.999', n: 'Vice FM 99.9', av: M + 'av_fm.webp', e: '📻', v: 1, bio: 'the best of the 80s, 90s and whatever Randy feels like · call in & get insulted · live 24/7', fol: '1.3M', fing: 2 },
  pete: { h: 'pastor.pete.vc', n: 'Pastor Pete', av: M + 'av_pete.webp', e: '⛪', bio: 'forgiveness is free. bail is not. · Sunday service 10am · Saturday night: I know what you did', fol: '127K', fing: 40 },
  gina: { h: 'getaway.gina', n: 'Getaway Gina', av: M + 'av_gina.webp', e: '🏁', bio: 'wheel woman 🏁 clean escapes · no cargo questions · 100% on-time · refunds if we get caught (we don\'t)', fol: '344K', fing: 25 },
};
const av = k => { const a = A[k]; return `<div class="av" data-acct="${k}">${a.av ? `<img src="${a.av}" alt="" onerror="this.parentNode.textContent='${a.e}'">` : a.e}</div>`; };

/* ---------------- posts (newest first) ---------------- */
const POSTS = [
  { id: 'bank', a: 'liora', vid: 'two_bank', loc: 'Leonida First National Bank', likes: 482113, cap: 'quick errand with @sienna.wildside 💸💸 #notarobbery', cm: [['sienna', 'WE ARE SO BACK'], ['pd', 'Ma\'am this is evidence'], ['fman', 'legend behavior']] },
  { id: 'gator', a: 'sienna', vid: 'two_gator', loc: 'Grassrivers', likes: 391220, cap: 'he started it 🐊 @liora.vc was NO help', cm: [['liora', 'I was documenting!!'], ['fman', 'respect 🐊🤝'], ['flam', 'please leave the wildlife alone']] },
  { id: 'getaway', a: 'liora', vid: 'two_getaway', loc: 'Vice City, Ocean Drive', likes: 356980, cap: 'the getaway is the fun part 🚓💨', cm: [['sienna', 'turn left TURN LEFT'], ['pd', 'We can see your location tag.']] },
  { id: 'news1', a: 'news', img: 'npc_crash', loc: 'Vice Beach Road', likes: 12873, cap: 'BREAKING: sports car meets palm tree. Palm tree wins. Two women seen laughing nearby.', cm: [['sienna', 'wasn\'t us 👀'], ['liora', 'wasn\'t us 💜']] },
  { id: 'bike', a: 'sienna', vid: 'sienna_bike', loc: 'Mount Kalaga dunes', likes: 220145, cap: 'send it 🏍️ (I did not land it)', cm: [['liora', 'she did not land it'], ['mike', 'core strength 💪']] },
  { id: 'jetski', a: 'liora', vid: 'liora_jetski', loc: 'Biscayne Bay', likes: 301877, cap: 'the cops have boats now?? 🌊', cm: [['sienna', 'wait for meeee'], ['yacht', 'pull up to the party 🛥️']] },
  { id: 'cops', a: 'sienna', vid: 'two_cops', loc: 'Little Cuba', likes: 278411, cap: 'cardio day w/ @liora.vc 🏃‍♀️💎', cm: [['pd', 'Stop running.'], ['liora', 'never 💜']] },
  { id: 'fman1', a: 'fman', vid: 'npc_florida_man', loc: 'Kelly County Walmart lot', likes: 902334, cap: 'found my emotional support gator in the parking lot. his name is Kevin', cm: [['sienna', 'KEVIN 😭'], ['flam', 'that is not a flamingo']] },
  { id: 'club', a: 'liora', img: 'liora_club', loc: 'Club Neon, Vice City', likes: 512004, cap: 'out tonight 🌙', cm: [['tyler', 'wow 💜'], ['sienna', 'save me a spot!!']] },
  { id: 'dirt', a: 'sienna', img: 'two_dirtbike', loc: 'Leonida Keys trail', likes: 198223, cap: 'muddy girls club 🏍️🏍️', cm: [['liora', 'my hair will never recover'], ['mike', 'nice']] },
  { id: 'flam1', a: 'flam', img: 'npc_flamingo', loc: 'Vice City Mall', likes: 44120, cap: 'Flamingos #212 to #217 spotted shopping at sunset. Peaceful.', cm: [['fman', 'kevin wants to meet them']] },
  { id: 'gas', a: 'sienna', img: 'two_gas', loc: '24/7 on Route 1', likes: 166009, cap: 'snack run 🍫 (we paid. mostly.)', cm: [['liora', 'I paid for the slushie'], ['pd', 'The cashier says otherwise.']] },
  { id: 'rooftop', a: 'liora', img: 'liora_rooftop', loc: 'Downtown Vice City', likes: 420778, cap: 'they found my good side 🚁', cm: [['sienna', 'ICON'], ['news', 'Live footage now on Vice News 24']] },
  { id: 'mike1', a: 'mike', img: 'npc_gym', loc: 'Muscle Beach', likes: 61022, cap: 'sun out, guns out ☀️💪', cm: [['sienna', 'teach me'], ['liora', 'please put a shirt on']] },
  { id: 'airboat', a: 'sienna', img: 'sienna_airboat', loc: 'Grassrivers', likes: 187331, cap: 'swamp therapy 🐊💨', cm: [['liora', 'you smell like swamp now'], ['fman', 'kevin\'s cousins!!']] },
  { id: 'beach', a: 'liora', img: 'two_beach', loc: 'Vice Beach', likes: 377451, cap: 'beach day with my favorite menace ☀️ @sienna.wildside', cm: [['sienna', '💜🔥'], ['tyler', 'best two']] },
  { id: 'yacht1', a: 'yacht', img: 'npc_party', loc: 'Biscayne Bay', likes: 30554, cap: 'fireworks over the bay 🎆 every night this week', cm: [['liora', 'see you there 🌙']] },
  { id: 'motel', a: 'sienna', img: 'sienna_selfie', loc: 'Pink Palms Motel', likes: 255870, cap: 'hideout hotel ✨ do not tell anyone where we are', cm: [['pd', 'Thank you for the location tag.'], ['sienna', 'DELETE THIS']] },
  { id: 'gran1', a: 'gran', vid: 'npc_grandma', loc: 'Leonida Senior Center lot', likes: 1204556, cap: 'bingo was cancelled so I made my own fun 🔥', cm: [['sienna', 'BETTY IS MY HERO'], ['pd', 'Ma\'am. Again?'], ['liora', 'goals 💜']] },
  { id: 'tour1', a: 'gtour', img: 'npc_tourist', loc: 'Vice City Golf Club', likes: 8890, cap: 'met a local on the golf course!! very friendly guy, great swing. didn\'t get his name', cm: [['fman', 'that\'s kevin\'s uncle'], ['flam', 'Gary that is an alligator'], ['iggy', 'he\'s cool']] },
  { id: 'real1', a: 'realtor', img: 'npc_realtor', loc: 'Star Island', likes: 20411, cap: 'JUST SOLD ✨ 6 bed, 8 bath, 1 alligator (included). Who\'s next?', cm: [['liora', 'how much for the roof'], ['weather', 'Flood zone A.']] },
  { id: 'dj1', a: 'dj', vid: 'npc_dj', loc: 'Vice Beach', likes: 377210, cap: 'last night was INSANE 🔊 who was the girl climbing the speaker', cm: [['sienna', 'no idea 👀'], ['liora', '@sienna.wildside...']] },
  { id: 'fish1', a: 'fisher', vid: 'npc_fisher', loc: 'Port Gellhorn docks', likes: 15022, cap: 'caught this one with my bare hands. took 6 hours. my back is gone', cm: [['mike', 'respect the grind 💪'], ['fman', 'that fish could take me']] },
  { id: 'food1', a: 'food', img: 'npc_foodtruck', loc: 'Little Cuba', likes: 48230, cap: 'open till 4 AM 🥪☕ the line is worth it, trust', cm: [['liora', 'we\'ll be there at 3:59'], ['pd', 'Two cafecitos for the station please']] },
  { id: 'lambo1', a: 'lambo', img: 'npc_lambo', loc: 'Vice City strip mall', likes: 219844, cap: 'four spaces. FOUR. at a nail salon on a tuesday.', cm: [['sienna', 'want me to move it? 😇'], ['fman', 'respect honestly']] },
  { id: 'wed1', a: 'wed', vid: 'npc_wedding', loc: 'Vice Beach', likes: 66501, cap: 'love is in the air 💕 (the groom was in the ocean shortly after)', cm: [['liora', 'this is so sweet'], ['dj', 'I played this wedding lol']] },
  { id: 'storm1', a: 'weather', img: 'npc_storm', loc: 'Vice City', likes: 410920, cap: '⚠️ Storm warning tonight. Stay inside. Do NOT go jet skiing. (looking at you)', cm: [['liora', 'too late 🌊'], ['news', 'Live coverage all night']] },
  { id: 'donut1', a: 'pd', img: 'npc_cop_donut', loc: 'Ocean Drive', likes: 90133, cap: 'Officer Dave on patrol. Very alert. Very focused.', cm: [['sienna', 'a red convertible just went by you dave'], ['liora', 'thanks dave 💜']] },
  { id: 'skate1', a: 'skate', img: 'npc_rollers', loc: 'Vice Beach boardwalk', likes: 132778, cap: 'sunset session 🛼🌅', cm: [['sienna', 'teach me!!'], ['skate', '@sienna.wildside no']] },
  { id: 'iggy1', a: 'iggy', vid: 'npc_iguana', loc: 'somebody\'s pool, Star Island', likes: 2730115, cap: 'they said "private property". I said "relax". 😎', cm: [['realtor', 'GET OUT OF MY LISTING'], ['fman', 'king'], ['liora', 'iconic']] },
  { id: 'donuts', a: 'cars', vid: 'npc_donuts', loc: 'Vice City Mall lot', likes: 688120, cap: 'Friday night donuts 🍩💨 who brought the muscle', cm: [['sienna', 'I NEED this car'], ['pd', 'We are on our way.'], ['lambo', 'parked better than most']] },
  { id: 'drag', a: 'cars', vid: 'npc_drag', loc: 'Ocean Drive', likes: 901455, cap: 'Ocean Drive at 2 AM 🏁 the pink one took it', cm: [['liora', 'pink always wins 💜'], ['pd', 'Noted. License plates noted.'], ['news', 'Street racing on the rise, story at 11']] },
  { id: 'burnout', a: 'cars', vid: 'npc_burnout', loc: 'Route 1 gas station', likes: 255301, cap: 'he paid for gas in tire smoke 🛻💨', cm: [['gran', 'amateur'], ['sienna', 'betty pls teach him']] },
  { id: 'chair', a: 'drama', vid: 'npc_chairfight', loc: 'Vice Beach', likes: 1340221, cap: 'the beach chair war of 2026 🪑⚔️ (nobody won)', cm: [['liora', 'I would have let her have it'], ['sienna', 'I would NOT'], ['fman', 'peak leonida']] },
  { id: 'us1', a: 'tyler', src: 'pics/gta6_us1.webp', loc: 'Ocean Drive', likes: 120334, cap: 'sunset on Ocean Drive with @liora.vc', cm: [['liora', '💜💜💜']] },
  // 2026-12-18 batch 2: more posts for the NPC accounts
  { id: 'b2_wed_post2', a: 'wed', img: 'b2_wed_post2', loc: 'Vice Beach', likes: 9120, cap: 'the getaway 💍🌊 congrats you two', cm: [['liora', 'goals'], ['sienna', 'the dress is SOAKED lmao']] },
  { id: 'b2_gran_post2', a: 'gran', img: 'b2_gran_post2', loc: 'Little Haiti', likes: 211044, cap: 'she\'s warmed up for Friday 😈', cm: [['cars', 'see you at the meet betty']] },
  { id: 'b2_gran_post3', a: 'gran', img: 'b2_gran_post3', loc: 'Downtown Vice City', likes: 388120, cap: 'won again. 81 years young 🏆', cm: [['sienna', 'QUEEN'], ['pd', 'Ma\'am please slow down']] },
  { id: 'b2_food_post2', a: 'food', img: 'b2_food_post2', loc: 'Little Cuba', likes: 30551, cap: 'cubano o\'clock 🥪 open till 4', cm: [['tyler', 'best in the city'], ['mike', 'is this keto']] },
  { id: 'b2_fisher_post2', a: 'fisher', img: 'b2_fisher_post2', loc: 'Biscayne Bay', likes: 51220, cap: 'the one that got away. again.', cm: [['fman', 'I believe you earl']] },
  { id: 'b2_fisher_post3', a: 'fisher', img: 'b2_fisher_post3', loc: 'Port of Vice City', likes: 12004, cap: 'quiet morning. no fish. good morning anyway', cm: [['liora', 'pretty sky 💜']] },
  { id: 'b2_dj_post2', a: 'dj', img: 'b2_dj_post2', loc: 'Vice City Stadium', likes: 640222, cap: 'SOLD OUT 🎧 thank you Leonida', cm: [['liora', 'we were there!!'], ['sienna', 'lost my shoe in the pit']] },
  { id: 'b2_dj_post3', a: 'dj', img: 'b2_dj_post3', loc: 'Club Neon', likes: 301447, cap: 'last night got out of hand', cm: [['drama', 'we have footage']] },
  { id: 'b2_flam_post2', a: 'flam', img: 'b2_flam_post2', loc: 'Ocean Drive café', likes: 18842, cap: 'two spotted at the café. they ordered nothing. #flamingowatch', cm: [['iggy', 'rude']] },
  { id: 'b2_fman_post2', a: 'fman', img: 'b2_fman_post2', loc: 'Route 1', likes: 902113, cap: 'new ride. no license. no problem', cm: [['pd', 'We know where you live'], ['sienna', 'lmaooo']] },
  { id: 'b2_fman_post3', a: 'fman', img: 'b2_fman_post3', loc: 'somebody\'s pool', likes: 1450022, cap: 'he\'s my friend now 🐊', cm: [['iggy', 'that\'s MY pool']] },
  { id: 'b2_gtour_post2', a: 'gtour', img: 'b2_gtour_post2', loc: 'Vice Beach', likes: 1803, cap: 'the birds here are VERY aggressive', cm: [['flam', 'those are gulls gary']] },
  { id: 'b2_gtour_post3', a: 'gtour', img: 'b2_gtour_post3', loc: 'Vice Beach', likes: 2290, cap: 'living the dream!!! 🦩 day 3', cm: [['realtor', 'DM me if you want to stay forever 🏡']] },
  { id: 'b2_iggy_post2', a: 'iggy', img: 'b2_iggy_post2', loc: 'beach bar', likes: 402551, cap: 'who ordered this', cm: [['food', 'not us']] },
  { id: 'b2_iggy_post3', a: 'iggy', img: 'b2_iggy_post3', loc: 'stolen car', likes: 1200400, cap: 'took the car. bye', cm: [['pd', 'Sir'], ['lambo', 'parked better than most']] },
  { id: 'b2_cars_post2', a: 'cars', img: 'b2_cars_post2', loc: 'Downtown Vice City', likes: 233190, cap: 'Friday lineup 🔥 send your clips', cm: [['gran', 'I\'ll be there']] },
  { id: 'b2_cars_post3', a: 'cars', img: 'b2_cars_post3', loc: 'Vice City causeway', likes: 512800, cap: 'SEND IT 🚀', cm: [['pd', 'We have questions']] },
  { id: 'b2_pd_post2', a: 'pd', img: 'b2_pd_post2', loc: 'Vice Beach', likes: 44031, cap: 'Unit 4 responding to a report of a suspicious sandcastle.', cm: [['fman', 'it was me']] },
  { id: 'b2_pd_post3', a: 'pd', img: 'b2_pd_post3', loc: 'Vice Beach', likes: 61007, cap: 'Officer Dave, off duty. Please let him rest.', cm: [['liora', 'thanks dave 💜']] },
  { id: 'b2_weather_post2', a: 'weather', img: 'b2_weather_post2', loc: 'Vice City', likes: 288120, cap: 'stay inside. the carts are flying.', cm: [['gtour', 'is this normal']] },
  { id: 'b2_weather_post3', a: 'weather', img: 'b2_weather_post3', loc: 'Vice Beach', likes: 190044, cap: 'storm\'s over 🌈 for now', cm: [['liora', 'so pretty']] },
  { id: 'b2_mike_post2', a: 'mike', img: 'b2_mike_post2', loc: 'Ocean Drive', likes: 81002, cap: 'NEW PR 💪💪 (car was not mine)', cm: [['lambo', 'parked on the sidewalk mike']] },
  { id: 'b2_mike_post3', a: 'mike', img: 'b2_mike_post3', loc: 'Muscle Beach', likes: 52113, cap: 'rest day with my guy 🐕', cm: [['sienna', 'the dog is cuter']] },
  { id: 'b2_lambo_post2', a: 'lambo', img: 'b2_lambo_post2', loc: 'Vice City strip', likes: 300114, cap: 'the sheriff parked in the fire lane. we see you 👀', cm: [['pd', 'That was an emergency']] },
  { id: 'b2_lambo_post3', a: 'lambo', img: 'b2_lambo_post3', loc: 'Route 1', likes: 177450, cap: 'just parked in the middle of the highway. at sunset. like a king.', cm: [['gran', 'that was me sorry']] },
  { id: 'b2_skate_post2', a: 'skate', img: 'b2_skate_post2', loc: 'Downtown Vice City', likes: 61227, cap: 'night session 🛼', cm: [] },
  { id: 'b2_skate_post3', a: 'skate', img: 'b2_skate_post3', loc: 'Ocean Drive', likes: 74880, cap: 'new wheels who dis', cm: [['lambo', 'nice parking actually']] },
  { id: 'b2_realtor_post2', a: 'realtor', img: 'b2_realtor_post2', loc: 'Star Island', likes: 11440, cap: 'flooded? no, that\'s a water feature 💧', cm: [['weather', 'it is a flood']] },
  { id: 'b2_realtor_post3', a: 'realtor', img: 'b2_realtor_post3', loc: 'Star Island', likes: 15022, cap: 'JUST SOLD 🏡🔑', cm: [['gtour', 'can I afford this']] },
  { id: 'b2_news_post2', a: 'news', img: 'b2_news_post2', loc: 'Downtown Vice City', likes: 230500, cap: 'LIVE: our reporter is fine. the umbrella is not.', cm: [['weather', 'told you']] },
  { id: 'b2_news_post3', a: 'news', img: 'b2_news_post3', loc: 'Vice City causeway', likes: 811234, cap: 'BREAKING: high-speed chase on the causeway, more at 11', cm: [['liora', 'no idea who that is 👀'], ['sienna', 'not us']] },
  { id: 'b2_drama_post2', a: 'drama', img: 'b2_drama_post2', loc: 'Vice Beach pier', likes: 402117, cap: 'round 2 at the pier 👀', cm: [['fman', 'my money\'s on the bald guy']] },
  { id: 'b2_drama_post3', a: 'drama', img: 'b2_drama_post3', loc: 'Vice Beach', likes: 560881, cap: 'they were best friends 5 minutes ago', cm: [['liora', 'this is me and sienna'], ['sienna', 'LOL']] },
  { id: 'b2_yacht_post2', a: 'yacht', img: 'b2_yacht_post2', loc: 'Vice City marina', likes: 40112, cap: 'the line for tonight is already insane 🛥️', cm: [['dj', 'see you there']] },
  { id: 'b2_yacht_post3', a: 'yacht', img: 'b2_yacht_post3', loc: 'Biscayne Bay', likes: 58440, cap: 'send it 🌊', cm: [['liora', 'race me']] },
  // 2026-12-18 batch 3: posts for the new accounts
  { id: 'b3_carl_post1', a: 'carl', img: 'b3_carl_post1', loc: 'Little Haiti', likes: 128440, cap: 'special delivery 🍬 tell them Carl sent you', cm: [['pd', 'Sir what is in the bag'], ['fman', 'is it sweet tho']] },
  { id: 'b3_carl_post2', a: 'carl', img: 'b3_carl_post2', loc: 'Ocean Drive', likes: 94310, cap: 'grand opening!! (the back room is for employees only)', cm: [['pd', 'We have a warrant for the back room'], ['mike', 'is it sugar free']] },
  { id: 'b3_herb_post1', a: 'herb', img: 'b3_herb_post1', loc: 'Everglades road', likes: 76400, cap: 'basil season is booming 🌿🌿🌿 (please do not look at the plants)', cm: [['pd', 'That is not basil'], ['fman', 'smells great']] },
  { id: 'b3_herb_post2', a: 'herb', img: 'b3_herb_post2', loc: 'Little Cuba farmers market', likes: 41200, cap: 'new batch of "tea" 🍵 buy 2 get 1', cm: [['food', 'we are the only ones allowed to sell drinks here'], ['liora', 'asking for a friend 💜']] },
  { id: 'b3_gatos_post1', a: 'gatos', img: 'b3_gatos_post1', loc: 'Little Havana', likes: 233000, cap: 'Sunday cruise. family only 🐈‍⬛', cm: [['pd', 'Please stop cruising in a convoy'], ['cars', 'clean rides']] },
  { id: 'b3_gatos_post2', a: 'gatos', img: 'b3_gatos_post2', loc: 'Downtown Vice City', likes: 310500, cap: 'hydraulics > everything', cm: [['fman', 'teach me'], ['sienna', 'I NEED one']] },
  { id: 'b3_marco_post1', a: 'marco', img: 'b3_marco_post1', loc: 'Marco\'s', likes: 88420, cap: 'quiet night at the shop 🍕 (nobody asked about the basement)', cm: [['pd', 'Marco we have questions'], ['fman', 'best pizza in the state']] },
  { id: 'b3_marco_post2', a: 'marco', img: 'b3_marco_post2', loc: 'Marco\'s', likes: 61030, cap: 'pizza night!! free slice for every witness—I mean customer', cm: [['food', 'respect the craft'], ['tyler', 'the garlic knots 🔥']] },
  { id: 'b3_palm_post1', a: 'palm', img: 'b3_palm_post1', loc: 'Palm Street', likes: 98700, cap: 'block party saturday. bring ice. bring respect', cm: [['pd', 'Do you have a permit'], ['sienna', 'what time']] },
  { id: 'b3_palm_post2', a: 'palm', img: 'b3_palm_post2', loc: 'Palm Street court', likes: 55120, cap: '2 on 2 for the corner store. loser buys snacks', cm: [['mike', 'I will ref'], ['drama', 'we are filming']] },
  { id: 'b3_donut_post1', a: 'donut', img: 'b3_donut_post1', loc: 'Leonida County', likes: 140220, cap: 'on patrol 🍩 (the patrol is the donut shop)', cm: [['pd', 'Dave you are on the clock'], ['fman', 'save me one']] },
  { id: 'b3_donut_post2', a: 'donut', img: 'b3_donut_post2', loc: 'Dixie Donuts', likes: 203000, cap: 'he took the last one. I will find him.', cm: [['iggy', 'it was me'], ['liora', 'no 😭']] },
  { id: 'b3_reyes_post1', a: 'reyes', img: 'b3_reyes_post1', loc: 'Leonida PD HQ', likes: 45200, cap: 'the board does not lie. the board is also very messy', cm: [['pd', 'Please stop posting the board'], ['news', 'we will not be covering this']] },
  { id: 'b3_reyes_post2', a: 'reyes', img: 'b3_reyes_post2', loc: 'Vice Beach', likes: 38110, cap: 'sandcastle vandalism. suspects: 4 kids and one iguana', cm: [['iggy', 'alibi: I was swimming'], ['pd', 'It was Unit 4 again']] },
  { id: 'b3_mully_post1', a: 'mully', img: 'b3_mully_post1', loc: 'Leonida PD', likes: 12800, cap: 'meeting with local business leaders 🤝 (no notes)', cm: [['marco', 'always a pleasure Lieutenant'], ['pd', 'Lt. delete this']] },
  { id: 'b3_mully_post2', a: 'mully', img: 'b3_mully_post2', loc: 'Biscayne Bay', likes: 20110, cap: 'on patrol 🎣 (it is a very nice patrol boat)', cm: [['yacht', 'nice boat lieutenant'], ['news', 'how does a lieutenant afford this']] },
  { id: 'b3_fiona_post1', a: 'fiona', img: 'b3_fiona_post1', loc: 'Little Haiti', likes: 52700, cap: 'demo day!! (the load-bearing wall was a suggestion)', cm: [['realtor', 'so you can list it as open concept'], ['mike', 'core strength']] },
  { id: 'b3_fiona_post2', a: 'fiona', img: 'b3_fiona_post2', loc: 'Star Island', likes: 71900, cap: 'before: swamp. after: "coastal chic" 🏡 SOLD', cm: [['realtor', 'I want my commission'], ['weather', 'that is a flood zone']] },
  { id: 'b3_sal_post1', a: 'sal', img: 'b3_sal_post1', loc: 'Route 1', likes: 76100, cap: 'new billboard! 🏙️ "Sal gets you OUT"', cm: [['fman', 'call him'], ['pd', 'he gets everyone out. every time.']] },
  { id: 'b3_sal_post2', a: 'sal', img: 'b3_sal_post2', loc: 'Leonida Courthouse', likes: 58300, cap: 'won 😎 (the evidence "went missing")', cm: [['mully', 'pleasure doing business'], ['liora', 'saving his number 💜']] },
  { id: 'b3_benny_post1', a: 'benny', img: 'b3_benny_post1', loc: 'Leonida PD', likes: 61200, cap: 'friday night rush 🔓 line starts here', cm: [['sienna', 'I have your card saved'], ['fman', 'see you in an hour']] },
  { id: 'b3_benny_post2', a: 'benny', img: 'b3_benny_post2', loc: 'County Jail', likes: 33540, cap: 'another happy customer 🥹 (he\'ll be back)', cm: [['pd', 'He will']] },
  { id: 'b3_nora_post1', a: 'nora', img: 'b3_nora_post1', loc: 'Ocean Drive', likes: 41200, cap: 'flamingo #4 this week 🦩 you people', cm: [['flam', 'I am so honored'], ['mike', 'next leg day tattoo']] },
  { id: 'b3_nora_post2', a: 'nora', img: 'b3_nora_post2', loc: 'Nora\'s', likes: 28900, cap: 'walk-ins welcome. regrets not accepted 🖤', cm: [['liora', 'booking for friday 💜'], ['sienna', 'matching ones??']] },
  { id: 'b3_chuy_post1', a: 'chuy', img: 'b3_chuy_post1', loc: 'Industrial district', likes: 66300, cap: 'new paint, new plates, same great car 🎨', cm: [['pd', 'Chuy that is my car'], ['lambo', 'the paint job is nicer']] },
  { id: 'b3_chuy_post2', a: 'chuy', img: 'b3_chuy_post2', loc: 'Chuy\'s', likes: 45200, cap: 'sale: gray sedans 🚗 all identical, none stolen', cm: [['fman', 'I will take three']] },
  { id: 'b3_pawn_post1', a: 'pawn', img: 'b3_pawn_post1', loc: 'Little Cuba', likes: 19800, cap: 'new arrivals ✨ (provenance: don\'t ask)', cm: [['pd', 'Are those from the Ocean Dr break-in?'], ['dj', 'need a chain for friday']] },
  { id: 'b3_pawn_post2', a: 'pawn', img: 'b3_pawn_post2', loc: 'Vice Pawn', likes: 14420, cap: 'best prices in the city. no questions 🤐', cm: [['fman', 'how much for my pet gator']] },
  { id: 'b3_gus_post1', a: 'gus', img: 'b3_gus_post1', loc: 'Grassrivers', likes: 150200, cap: 'sunrise tour 🌅 everyone smiling (gator also smiling)', cm: [['sienna', 'kevin the gator says hi'], ['gtour', 'best vacation ever!!!']] },
  { id: 'b3_gus_post2', a: 'gus', img: 'b3_gus_post2', loc: 'Grassrivers', likes: 188800, cap: 'wrestling demo 4pm daily (waiver required)', cm: [['fman', 'I am in'], ['pd', 'There are lawsuits']] },
  { id: 'b3_jimmy_post1', a: 'jimmy', img: 'b3_jimmy_post1', loc: 'Vice Beach', likes: 22100, cap: 'summer rates!! 🌊 first ride free (waiver on the dock)', cm: [['liora', 'we will be there 💜'], ['pd', 'Sir there is one jet ski missing']] },
  { id: 'b3_jimmy_post2', a: 'jimmy', img: 'b3_jimmy_post2', loc: 'Biscayne Bay', likes: 30800, cap: 'customer review: "10/10 would crash again"', cm: [['sienna', 'that was me lol']] },
  { id: 'b3_nia_post1', a: 'nia', img: 'b3_nia_post1', loc: 'Ocean Drive Mall', likes: 54700, cap: 'fully booked 💅 tea is hot today (gossip is free)', cm: [['drama', 'we are listening 👀'], ['liora', 'booked sat 💜']] },
  { id: 'b3_nia_post2', a: 'nia', img: 'b3_nia_post2', loc: 'Nia\'s', likes: 33800, cap: 'new set: "Vice Sunset" 🌅', cm: [['flam', 'pink 🦩'], ['wed', 'book us for the bridal party']] },
  { id: 'b3_mayor_post1', a: 'mayor', img: 'b3_mayor_post1', loc: 'Downtown Vice City', likes: 21800, cap: 'proud to open the new library 📚 (it is a gift shop)', cm: [['news', 'we have questions about the budget'], ['gran', 'where are the books']] },
  { id: 'b3_mayor_post2', a: 'mayor', img: 'b3_mayor_post2', loc: 'Vice Beach', likes: 18900, cap: 'out meeting the people 🤝 (the people are annoyed)', cm: [['karen', 'I have 43 complaints'], ['fman', 'vote Florida Man']] },
  { id: 'b3_karen_post1', a: 'karen', img: 'b3_karen_post1', loc: 'Sunset Shores HOA', likes: 14800, cap: 'violation: lawn flamingo exceeds height limit by 2 in.', cm: [['flam', 'this is personal'], ['iggy', 'I live in your pool btw']] },
  { id: 'b3_karen_post2', a: 'karen', img: 'b3_karen_post2', loc: 'Sunset Shores', likes: 12700, cap: 'illegal parking AGAIN', cm: [['lambo', 'finally someone with standards'], ['cars', 'karen no']] },
  { id: 'b3_chad_post1', a: 'chad', img: 'b3_chad_post1', loc: 'Ocean Drive', likes: 20100, cap: 'new whip 🚀 (rented for 20 minutes)', cm: [['lambo', 'parked illegally though'], ['mike', 'nice']] },
  { id: 'b3_chad_post2', a: 'chad', img: 'b3_chad_post2', loc: 'Parking lot', likes: 16200, cap: 'we are so back 🚀🚀 (the van is fine)', cm: [['sal', 'I accept crypto as payment'], ['liora', 'good luck chad 💜']] },
  { id: 'b3_rob_post1', a: 'rob', img: 'b3_rob_post1', loc: 'Everglades', likes: 31400, cap: 'THIS IS NOT A DRONE. clear footage 👽 (it is a drone)', cm: [['weather', 'that is a weather balloon'], ['fman', 'I saw it too']] },
  { id: 'b3_rob_post2', a: 'rob', img: 'b3_rob_post2', loc: 'Trailer park', likes: 17600, cap: 'watching the skies 🔭 tonight is the night', cm: [['liora', 'pretty stars 💜']] },
  { id: 'b3_tony_post1', a: 'tony', img: 'b3_tony_post1', loc: 'Downtown Vice City', likes: 20100, cap: 'friday traffic. billing by the hour 🚕', cm: [['cars', 'take the causeway'], ['gtour', 'tony is the BEST']] },
  { id: 'b3_tony_post2', a: 'tony', img: 'b3_tony_post2', loc: 'Vice City Airport', likes: 15400, cap: 'airport run! price: vibes ✌️', cm: [['gtour', 'what does vibes cost'], ['pd', 'that is not legal']] },
  { id: 'b3_frank_post1', a: 'frank', img: 'b3_frank_post1', loc: 'Star Island', likes: 61200, cap: 'stakeout day 4 🌿 (I have snacks)', cm: [['liora', 'we see you frank 💜'], ['sienna', 'HI FRANK']] },
  { id: 'b3_frank_post2', a: 'frank', img: 'b3_frank_post2', loc: 'Vice City rooftops', likes: 288400, cap: 'EXCLUSIVE: two mystery women spotted on a rooftop. who are they?? 👀', cm: [['liora', 'no idea 👀'], ['sienna', 'blurry!! great job frank'], ['news', 'we will pay for this photo']] },
  { id: 'b3_fm_post1', a: 'fm', img: 'b3_fm_post1', loc: 'Vice FM studio', likes: 47100, cap: 'LIVE: 4 hours of one song because Randy lost the playlist 📻', cm: [['dj', 'Randy has no taste'], ['liora', 'I like it 💜']] },
  { id: 'b3_fm_post2', a: 'fm', img: 'b3_fm_post2', loc: 'Vice City', likes: 33400, cap: 'tonight: caller who insists he saw a gator in his pool (yes we know Iggy)', cm: [['iggy', 'I live there'], ['fman', 'that was me']] },
  { id: 'b3_pete_post1', a: 'pete', img: 'b3_pete_post1', loc: 'Vice Beach', likes: 41800, cap: 'Sunday service!! the choir goes hard 🙏🎶', cm: [['dj', 'book the choir for friday'], ['benny', 'see you in the pews']] },
  { id: 'b3_pete_post2', a: 'pete', img: 'b3_pete_post2', loc: 'Vice Beach church', likes: 27700, cap: 'confessions open. I will not tell the sheriff. probably.', cm: [['pd', 'Pete.'], ['fman', 'dm me']] },
  { id: 'b3_gina_post1', a: 'gina', img: 'b3_gina_post1', loc: 'Downtown Vice City', likes: 191000, cap: 'on time. as always 🏁', cm: [['liora', 'call her for the next job'], ['pd', 'We are on to you Gina']] },
  { id: 'b3_gina_post2', a: 'gina', img: 'b3_gina_post2', loc: 'Gina\'s garage', likes: 88700, cap: 'maintenance day. tires: new. alibi: also new', cm: [['cars', 'teach me to drift'], ['chuy', 'new plates ready']] },
  { id: 'b3_fman_post4', a: 'fman', img: 'b3_fman_post4', loc: 'Little Haiti', likes: 612000, cap: 'no wake zone? what wake', cm: [['pd', 'Sir that is a stolen cart'], ['gus', 'come work for me']] },
  { id: 'b3_fman_post5', a: 'fman', img: 'b3_fman_post5', loc: 'Motel 6 and a half', likes: 744100, cap: 'it started it', cm: [['flam', 'that is my cousin'], ['karen', 'pool is closed']] },
  { id: 'b3_pd_post4', a: 'pd', img: 'b3_pd_post4', loc: 'Vice Beach', likes: 51200, cap: 'Suspect: unknown. Sandcastle: guilty.', cm: [['donut', 'I did not do it'], ['fman', 'it was me']] },
  { id: 'b3_pd_post5', a: 'pd', img: 'b3_pd_post5', loc: 'Vice Beach', likes: 47800, cap: 'Please stop asking for the tow truck video.', cm: [['liora', 'send it 💜'], ['chuy', 'I can fix that (cash)']] },
  { id: 'b3_flam_post4', a: 'flam', img: 'b3_flam_post4', loc: 'Star Island', likes: 88100, cap: 'pool party. no one invited. 🦩', cm: [['karen', 'this is a violation'], ['realtor', 'that is a feature of the home']] },
  { id: 'b3_flam_post5', a: 'flam', img: 'b3_flam_post5', loc: 'Downtown Vice City', likes: 61200, cap: 'new spotting: flamingo in a fast car 🏎️', cm: [['lambo', 'that is parked wrong'], ['cars', 'respect']] },
  { id: 'b3_mike_post4', a: 'mike', img: 'b3_mike_post4', loc: 'Muscle Beach', likes: 120400, cap: 'chest day (every day is chest day) 💪', cm: [['nora', 'tattoo that on your arm'], ['sienna', 'bro is shiny']] },
  { id: 'b3_mike_post5', a: 'mike', img: 'b3_mike_post5', loc: 'Vice Beach', likes: 77300, cap: 'cardio is just carrying things', cm: [['jimmy', 'rent my jet ski and carry it']] },
  { id: 'b3_news_post4', a: 'news', img: 'b3_news_post4', loc: 'Downtown Vice City', likes: 301000, cap: 'BREAKING: palm tree on fire. fire is also on fire.', cm: [['weather', 'told you'], ['pd', 'no comment']] },
  { id: 'b3_news_post5', a: 'news', img: 'b3_news_post5', loc: 'Little Havana', likes: 188400, cap: 'LIVE from the flood (it is a puddle)', cm: [['fiona', 'is that my house'], ['realtor', 'water feature']] },
  { id: 'b3_yacht_post4', a: 'yacht', img: 'b3_yacht_post4', loc: 'Biscayne Bay', likes: 90100, cap: 'tonight: open bar. tomorrow: open lawsuit 🛥️', cm: [['dj', 'I am on at midnight'], ['mully', 'permits? never heard of them']] },
  { id: 'b3_yacht_post5', a: 'yacht', img: 'b3_yacht_post5', loc: 'Biscayne Bay', likes: 72400, cap: 'weekends hit different', cm: [['chad', 'I own half of this boat (rented)']] },
  { id: 'b3_gran_post4', a: 'gran', img: 'b3_gran_post4', loc: 'Little Haiti', likes: 322000, cap: 'new personal best 🔥 grandkids filmed it', cm: [['gina', 'teach me betty'], ['pd', 'Ma\'am']] },
  { id: 'b3_gran_post5', a: 'gran', img: 'b3_gran_post5', loc: 'Ocean Drive', likes: 289900, cap: 'cruising. no hurry. (I am always in a hurry)', cm: [['cars', 'see you friday'], ['donut', 'please slow down']] },
  { id: 'b3_gtour_post4', a: 'gtour', img: 'b3_gtour_post4', loc: 'Vice Beach', likes: 4120, cap: 'made a new friend!!! he is so friendly 🐊', cm: [['gus', 'that is Kevin'], ['fman', 'welcome to Leonida']] },
  { id: 'b3_gtour_post5', a: 'gtour', img: 'b3_gtour_post5', loc: 'Little Cuba', likes: 3300, cap: 'best lunch of my LIFE!!! 10/10', cm: [['food', 'come back tomorrow Gary'], ['tony', 'I will give you a ride']] },
  { id: 'b3_realtor_post5', a: 'realtor', img: 'b3_realtor_post5', loc: 'Little Havana', likes: 14200, cap: 'congrats on your new home!! 🔑 (as is)', cm: [['gtour', 'can I get a discount'], ['sal', 'I will read the contract']] },
  { id: 'b3_dj_post4', a: 'dj', img: 'b3_dj_post4', loc: 'Vice City rooftop', likes: 410500, cap: 'sunset set 🎧 you were all amazing', cm: [['liora', 'this slapped'], ['fm', 'send me the tape']] },
  { id: 'b3_dj_post5', a: 'dj', img: 'b3_dj_post5', loc: 'Vice Beach festival', likes: 530200, cap: 'neon nights 🌴 see you next week', cm: [['sienna', 'my ears are still ringing'], ['pete', 'the choir wants a feature']] },
  { id: 'b3_fisher_post4', a: 'fisher', img: 'b3_fisher_post4', loc: 'Biscayne Bay', likes: 55400, cap: 'this one is real. I swear. 🎣', cm: [['fman', 'I believe you earl'], ['gus', 'that is a gator earl']] },
  { id: 'b3_fisher_post5', a: 'fisher', img: 'b3_fisher_post5', loc: 'Port of Vice City', likes: 23100, cap: 'Pelican Pete says hi', cm: [['liora', 'cute 💜']] },
  { id: 'b3_food_post4', a: 'food', img: 'b3_food_post4', loc: 'Little Cuba', likes: 48800, cap: 'line is out the door (there is no door) 🥪', cm: [['tony', 'best in town'], ['donut', 'free for cops right']] },
  { id: 'b3_food_post5', a: 'food', img: 'b3_food_post5', loc: 'Little Cuba', likes: 27600, cap: 'tiny cup. huge energy. ☕', cm: [['mike', 'is this keto'], ['liora', 'yes please']] },
  { id: 'b3_lambo_post4', a: 'lambo', img: 'b3_lambo_post4', loc: 'Ocean Drive', likes: 140300, cap: 'three spots. one car. zero shame. 👑', cm: [['karen', 'ticketed'], ['chad', 'that is mine (rented)']] },
  { id: 'b3_lambo_post5', a: 'lambo', img: 'b3_lambo_post5', loc: 'Vice Beach', likes: 98100, cap: 'parking: hard. beach picnic: harder.', cm: [['pd', 'We see you'], ['donut', 'I will write the ticket']] },
  { id: 'b3_weather_post4', a: 'weather', img: 'b3_weather_post4', loc: 'Vice City', likes: 410800, cap: 'storm surge incoming. go home. or don\'t. we are not your mom.', cm: [['rob', 'that is a UFO'], ['gran', 'I will drive through it']] },
  { id: 'b3_weather_post5', a: 'weather', img: 'b3_weather_post5', loc: 'Little Haiti', likes: 251200, cap: 'forecast: sunny with a 100% chance of regret', cm: [['fiona', 'my basement'], ['liora', 'so pretty 💜']] },
  { id: 'b3_skate_post4', a: 'skate', img: 'b3_skate_post4', loc: 'Ocean Drive boardwalk', likes: 88100, cap: 'new trick unlocked 🛼✨', cm: [['mike', 'core strength'], ['nia', 'matching nails??']] },
  { id: 'b3_skate_post5', a: 'skate', img: 'b3_skate_post5', loc: 'Downtown Vice City', likes: 71200, cap: 'friday night laps', cm: [['cars', 'watch out for us'], ['pd', 'Please skate on the sidewalk']] },
  { id: 'b3_iggy_post4', a: 'iggy', img: 'b3_iggy_post4', loc: 'Star Island', likes: 905000, cap: 'rent is free if you do not notice me', cm: [['realtor', 'that is my listing'], ['karen', 'REPORTED']] },
  { id: 'b3_iggy_post5', a: 'iggy', img: 'b3_iggy_post5', loc: 'Downtown Vice City', likes: 1100000, cap: 'got a new ride 🚓', cm: [['pd', 'IGGY'], ['donut', 'not again']] },
  { id: 'b3_cars_post4', a: 'cars', img: 'b3_cars_post4', loc: 'Downtown Vice City', likes: 190400, cap: 'friday lineup 🏁 bring your clips', cm: [['gran', 'betty is here'], ['gina', 'we are ready']] },
  { id: 'b3_cars_post5', a: 'cars', img: 'b3_cars_post5', loc: 'Industrial district', likes: 244700, cap: 'burnout of the night 🔥', cm: [['pd', 'We are on our way'], ['chuy', 'new tires if you need them']] },
  { id: 'b3_drama_post4', a: 'drama', img: 'b3_drama_post4', loc: 'Vice Beach', likes: 330100, cap: 'the chair. the CHAIR.', cm: [['frank', 'I got the angle'], ['sal', 'I represent both']] },
  { id: 'b3_drama_post5', a: 'drama', img: 'b3_drama_post5', loc: 'Vice Beach', likes: 292800, cap: 'umbrella gate day 3 ☂️', cm: [['karen', 'this is a violation'], ['liora', 'we are not involved 💜']] },
  { id: 'b3_wed_post4', a: 'wed', img: 'b3_wed_post4', loc: 'Vice Beach', likes: 31200, cap: 'ceremony at sunset 💍 (the flamingos are extra)', cm: [['flam', 'we RSVP\'d'], ['nia', 'nails ready']] },
  { id: 'b3_wed_post5', a: 'wed', img: 'b3_wed_post5', loc: 'Vice Beach', likes: 41800, cap: 'the cake had a mind of its own', cm: [['iggy', 'it was delicious'], ['fman', 'I ate it']] },
];
const MISSING = {};     // media that isn't on the site yet is hidden
const key = p => p.vid || p.img || p.src;
const mediaSrc = p => p.src || (M + (p.vid || p.img) + '.webp');

/* ---------------- messages ---------------- */
const C = {
  liora:  { n: 'Liora 💜', k: 'liora' },
  sienna: { n: 'Sienna 🔥', k: 'sienna' },
  lucia:  { n: 'Lucia', e: '🌴' },
  jason:  { n: 'Jason', e: '🧢' },
  dave:   { n: 'Dirt Bike Dave', e: '🏍️' },
  unk:    { n: '+1 (305) ███-████', e: '❔' },
  mom:    { n: 'Mom', e: '👩' },
  bank:   { n: 'Leonida Bank Alerts', e: '🏦' },
  gus:    { n: 'Gator Gus', e: '🐊' },
  sal:    { n: 'Slick Sal (lawyer)', e: '⚖️' },
  chuy:   { n: 'Chuy\'s Garage', e: '🔧' },
  tony:   { n: 'Cuban Tony', e: '🚕' },
  fiona:  { n: 'Fiona (flips houses)', e: '🏚️' },
  benny:  { n: 'Benny Bails', e: '🔓' },
  pawn:   { n: 'Pawn Palace', e: '💍' },
  jimmy:  { n: 'Jet Ski Jimmy', e: '🌊' },
  nia:    { n: 'Nia (nails)', e: '💅' },
  karen:  { n: 'Karen (HOA)', e: '📋' },
  rob:    { n: 'Rob (aliens)', e: '👽' },
  pete:   { n: 'Pastor Pete', e: '⛪' },
  gina:   { n: 'Gina (street racer)', e: '🏁' },
  mully:  { n: 'Mully Moves', e: '📦' },
};
const cav = k => C[k].k ? av(C[k].k) : `<div class="av">${C[k].e}</div>`;
const LINES = {
  liora: ['I made us a playlist. it is only sad songs and car chases 🎧', 'I did a thing. do not look at the bridge', 'wanna steal something small? like a boat. a SMALL boat', 'are you awake? 🌙', 'come get me, I\'m at the pier', 'Sienna wants to "borrow" a boat. should I be worried', 'I miss you. also I need a getaway driver', 'look up, the sky is pink tonight 💜', 'saved you a seat on the roof', 'don\'t check the news. it\'s fine. everything is fine', 'did you eat? 🍜'],
  sienna: ['I bought a flamingo. it is in the bathtub. do not tell Liora', 'dare me to jump off the yacht', 'BRO there\'s a gator in the pool', 'dirt bikes at 9? 🏍️', 'liora said no but liora isn\'t here', 'I need bail money. jk. unless?', 'found a bank with REALLY bad security 👀', 'kevin the gator says hi', 'race you to the keys', 'I accidentally joined a yacht party'],
  lucia: ['you still owe me for the last job', 'keep your head down, the heat is up', 'don\'t trust anyone in Port Gellhorn', 'clean car, full tank. that\'s all I ask'],
  jason: ['got a lead on something big', 'meet at the motel, back room', 'the guy with the boat wants cash up front', 'you seen the news? lol'],
  dave: ['new track opened by the dunes 🔥', 'bike\'s fixed. mostly', 'bring helmets this time pls'],
  unk: ['I have your package. it is a pink flamingo', 'we need to talk about the boat', 'u up? this is not a booty call. there is a gator', 'wrong number?', 'I know what you did on Ocean Drive', 'is this the guy selling the jet ski'],
  mom: ['I saw you on the news. you looked good!', 'there is a man in my kitchen. he says he is your friend', 'call me when you can ❤️', 'did you see the news about the bank?? be careful', 'are you eating enough'],
  bank: ['Alert: unusual activity on your account (+$250,000)', 'Your recent deposit is under review 🙂', 'Alert: a very large purchase at a pawn shop. Was this you?', 'Your credit score has changed (it went up?)'],
  gus: ['got a new gator. his name is also Kevin', 'airboat tours are 40% legal now', 'do NOT feed the one by the dock', 'you need a guide? I need a guide to my own business'],
  sal: ['do not say anything. do not say ANYTHING', 'I just got you off. you owe me a boat', 'my retainer is a retainer, call it a day', 'the judge liked you. weird'],
  chuy: ['your car is ready. mostly. there is a new noise', 'paint is dry. do not touch it. DO NOT', 'I put something in the trunk. do not ask', 'need tires? I got tires. do not ask where'],
  tony: ['I am outside. which outside. the other outside', 'free ride if you tell nobody', 'airport run, no questions, 20 bucks', 'meter is broken. meter has always been broken'],
  fiona: ['I flipped a house. it was not mine. it is mine now', 'ocean view! (from the roof)', 'I need a buyer by Friday for reasons', 'flood damage is a "water feature"'],
  benny: ['need a bail? I got a bail', 'you are not in trouble. YET', 'out in 20 min. bring cash', 'call me before you call the cops'],
  pawn: ['we bought a ring yesterday. no questions', 'cash for gold. cash for anything really', 'you left a jet ski here. it is ours now', 'open late. open always. open illegally'],
  jimmy: ['jet ski rental, $50, no ID, no insurance, no regrets', 'there is a boat on my dock. not mine. weird', 'waves are huge today', 'you broke the jet ski. you OWE me'],
  nia: ['neon green or neon pink. choose', 'I did a set for Liora. she tipped in diamonds', 'your nails are a crime scene', 'come before your big job, you need a good manicure for the getaway'],
  karen: ['your lawn is not up to code', 'I have reported your car to the HOA', 'the flamingo on your roof is a violation', 'I am calling the manager. of the neighborhood'],
  rob: ['they are watching. I saw a light', 'a UFO landed in the Everglades. I have photos. they are blurry', 'do you believe in aliens? asking for them', 'I think the president is a lizard. Florida lizard'],
  pete: ['bless you. also you owe the church 40 grand', 'sermon is at 8. bring a getaway car', 'forgive and forget, but mostly forget the cash', 'the choir wants a feature. DJ Nate said yes'],
  gina: ['race tonight at midnight. loser pays for gas', 'I will smoke you. I will smoke you twice', 'you wanna see something fast? look behind you', 'new tires. new attitude. same crash'],
  mully: ['I moved your couch. then I moved it again. then it vanished', 'moving is an art. so is stealing. same truck', 'need 3 guys and a van? I got 3 guys', 'your stuff is in storage. which storage. a storage'],
};
const ME = ['omw 🚗', 'lol', 'say less', 'nope', 'who is this', '💜', 'not again 😭', 'I\'m in', 'send location'];
const BACK = { liora: ['good 💜', 'hurry', 'love you', 'hehe'], sienna: ['LETS GOOO', 'knew you would', 'lmaooo', '🔥🔥'], lucia: ['good.', 'don\'t be late'], jason: ['cool', 'bet'], dave: ['🏍️🏍️'], unk: ['...'], mom: ['❤️'], bank: ['This number does not accept replies.'], gus: ['🐊'], sal: ['I did not hear that'], chuy: ['👍'], tony: ['ok boss'], fiona: ['sold!'], benny: ['bet'], pawn: ['cash only'], jimmy: ['hang ten'], nia: ['💅💅'], karen: ['I will be reporting this'], rob: ['they are listening'], pete: ['amen'], gina: ['see you at the line'], mully: ['we got it'] };
const JOBS = [
  { id: 'heist', from: 'sienna', t: 'The Bank Job', g: 'Liora & Sienna · Leonida First National', p: 'Sienna found a bank with "really bad security". Grab the bags, don\'t trip the alarm, meet Liora in the convertible.', unlock: ['fiona', 'benny'], then: 'benny1', pay: 250000, steps: ['Casing the bank…', 'Masks on…', 'Grabbing the bags…', 'Alarm!! RUN', 'Into the convertible…'] },
  { id: 'gator', from: 'sienna', t: 'Gator Problems', g: 'Sienna · Grassrivers', p: 'Kevin the gator is back and he brought friends. Get the airboat and get Sienna out.', unlock: ['gus'], then: 'gus1', pay: 12000, steps: ['Starting the airboat…', 'Dodging gators…', 'Sienna is wrestling one?!', 'Pulling her on board…'] },
  { id: 'dunes', from: 'dave', t: 'Dune Run', g: 'Dirt Bike Dave · Mount Kalaga', p: 'Race the dunes before sunset. First one to the water wins.', unlock: ['gina', 'jimmy'], pay: 8000, steps: ['Revving up…', 'Big jump!', 'Mud everywhere…', 'Photo finish…'] },
  { id: 'boat', from: 'jason', t: 'Boat Trouble', g: 'Jason · Port Gellhorn', p: 'The guy with the boat wants cash up front. Drop it off, pick up the package, no questions.', unlock: ['sal', 'pawn'], then: 'sal1', pay: 45000, steps: ['Driving to the docks…', 'Counting the cash…', 'Swapping bags…', 'Losing the tail…'] },
  { id: 'jewels', from: 'liora', t: 'Little Cuba Sprint', g: 'Liora · Little Cuba', p: 'Liora wants to "window shop". The windows are made of diamonds. Bring running shoes.', unlock: ['nia', 'pawn'], pay: 90000, steps: ['Walking in casual…', 'Grab and go!', 'Cops on foot…', 'Down the neon alley…'] },
  { id: 'gus1', from: 'gus', t: 'Kevin Escapes', g: 'Gator Gus · Grassrivers', p: 'Kevin got out of the pen again and he is at the gas station. Bring a net and a lot of chicken.', req: 'gator', unlock: ['rob'], then: 'rob1', pay: 15000, steps: ['Driving to the gas station…', 'Kevin is in the freezer aisle…', 'Chicken bait!', 'Loading him into the truck…'] },
  { id: 'sal1', from: 'sal', t: 'Make It Disappear', g: 'Slick Sal · Downtown', p: 'A client has an unfortunate stack of paperwork. Take it to the shredder in Little Havana. Quietly.', req: 'boat', unlock: ['pete'], then: 'pete1', pay: 60000, steps: ['Picking up the box…', 'Tailed by a van…', 'Shredder jam!!', 'Burning the rest…'] },
  { id: 'chuy1', from: 'chuy', t: 'Garage Pickup', g: 'Chuy\'s Garage · Industrial', p: 'Pick up a car Chuy "found" and drive it to the buyer without scratching the paint.', req: 'driver', unlock: ['mully'], then: 'gina1', pay: 38000, steps: ['Hotwiring…', 'Cops spotted!', 'Down the alley…', 'Delivering the car…'] },
  { id: 'tony1', from: 'tony', t: 'Taxi Run', g: 'Cuban Tony · Little Cuba', p: 'Tony needs a second driver. The passenger is nervous and the trunk is heavy.', req: 'driver', pay: 9000, steps: ['Picking up the passenger…', 'He is sweating a lot…', 'Roadblock ahead…', 'Dropping him at the dock…'] },
  { id: 'fiona1', from: 'fiona', t: 'Flip That House', g: 'Fiona · Star Island', p: 'Fiona flipped a house that has a hurricane for a roof. Clear out the iguanas before the buyers arrive.', req: 'heist', unlock: ['mully'], then: 'mully1', pay: 27000, steps: ['Arriving at the house…', 'Iguanas everywhere…', 'Iggy is staring at you…', 'Open house starts…'] },
  { id: 'benny1', from: 'benny', t: 'Bail Out', g: 'Benny Bails · Vice City PD', p: 'Someone needs bailing out. Bring the money in a gym bag and smile at the desk sergeant.', req: 'heist', unlock: ['karen'], pay: 11000, steps: ['Counting the bail…', 'Desk sergeant stares…', 'Signing papers…', 'Walking him out…'] },
  { id: 'pawn1', from: 'pawn', t: 'Pawn Palace Job', g: 'Pawn Palace · Port Gellhorn', p: 'A very expensive ring is not where it should be. Find it. Then find who sold it.', req: 'jewels', pay: 52000, steps: ['Checking the back room…', 'A guy is hiding behind the TV…', 'Chase through the market…', 'Recovered the ring…'] },
  { id: 'jimmy1', from: 'jimmy', t: 'Jet Ski Chase', g: 'Jet Ski Jimmy · Biscayne Bay', p: 'A tourist stole a jet ski. Jimmy wants it back and he wants it dramatic.', req: 'dunes', pay: 14000, steps: ['Hopping on the jet ski…', 'Big wave!', 'The tourist is crying…', 'Towing it home…'] },
  { id: 'nia1', from: 'nia', t: 'Mani for the Job', g: 'Nia · Ocean Drive', p: 'Nia owes a favor to somebody scary. Deliver a "gift basket" to the address and be polite.', req: 'jewels', pay: 7000, steps: ['Picking up the basket…', 'It is very heavy…', 'Delivering politely…', 'Running away politely…'] },
  { id: 'rob1', from: 'rob', t: 'They Are Here', g: 'Rob · Everglades', p: 'Rob says a UFO landed. It is a drone. It is also a very expensive drone with money on it.', req: 'gus1', pay: 33000, steps: ['Hiking into the swamp…', 'There IS a light…', 'Drone is fast!', 'Carrying it back to the truck…'] },
  { id: 'pete1', from: 'pete', t: 'Collection Plate', g: 'Pastor Pete · Little Haiti', p: 'The church needs a "donation" collected from a guy who is in the choir. He refuses to sing.', req: 'sal1', pay: 20000, steps: ['Walking into the church…', 'Choir sings louder…', 'Donation grabbed…', 'Amen. Run.'] },
  { id: 'gina1', from: 'gina', t: 'Midnight Race', g: 'Gina · Downtown', p: 'Gina bet her car against a stranger. You are driving. Do not crash. (Crash a little.)', req: 'chuy1', pay: 48000, steps: ['Warming up the tires…', 'Burnout!', 'Side by side!', 'Photo finish…'] },
  { id: 'mully1', from: 'mully', t: 'Wrong Couch', g: 'Mully Moves · Star Island', p: 'Mully moved the wrong couch. It had a safe inside. Go get it back before they notice.', req: 'fiona1', pay: 41000, steps: ['Sneaking into the mansion…', 'It is a very big couch…', 'Dog barking…', 'Out the window with the couch…'] },
  { id: 'karen1', from: 'karen', t: 'HOA Meeting', g: 'Karen · Star Island', p: 'Karen is holding a hostile HOA meeting. Show up with a donut and distract her while the others sneak in.', req: 'benny1', pay: 6000, steps: ['Walking into the meeting…', 'Karen is yelling…', 'Distraction: donut!', 'The others got away…'] },
  { id: 'driver', from: 'lucia', t: 'Clean Car', g: 'Lucia · Vice City', p: 'Pick Lucia up in a clean car with a full tank. Don\'t ask what\'s in the bag.', unlock: ['chuy', 'tony'], then: 'chuy1', pay: 30000, steps: ['Gassing up…', 'Pickup…', 'Two stars…', 'Lost them under the bridge…'] },
];
const LOCKED = ['gus', 'sal', 'chuy', 'tony', 'fiona', 'benny', 'pawn', 'jimmy', 'nia', 'karen', 'rob', 'pete', 'gina', 'mully'];   // these text you only after a job unlocks them
const jobText = j => '📍 New job: ' + j.t + ' - ' + j.p.split('. ')[0] + '.';
let msgs = LS('vcMsgs', null), cash = LS('vcCash', 0), jobsOn = LS('vcJobs', ['heist']), jobsDone = LS('vcJobsDone', []), unlocked = LS('vcUnlocked', []), liked = LS('vcPostLiked', {}), unread = LS('vcUnread', 2), ord = LS('vcOrder', {});
if(!msgs){ msgs = { liora: [{ f: 'liora', t: 'come find me on Snapmatic 💜', new: 1 }], sienna: [{ f: 'sienna', t: jobText(JOBS[0]), job: 'heist', new: 1 }] }; }
const save = () => { SV('vcUnlocked', unlocked); for(const k in msgs) msgs[k] = msgs[k].slice(-40); SV('vcMsgs', msgs); SV('vcCash', cash); SV('vcJobs', jobsOn); SV('vcJobsDone', jobsDone); SV('vcPostLiked', liked); SV('vcUnread', unread); SV('vcOrder', ord); };

/* ---------------- DOM ---------------- */
document.body.insertAdjacentHTML('beforeend', `
<button id="vcPhoneBtn" aria-label="Open phone" title="Phone">📱<span class="vcDot"></span></button>
<div id="vcToast" role="status"></div>
<div id="vcPhone" aria-hidden="true"><div class="ph">
  <div class="isl"></div><div class="bar"><span class="vcClock">9:41</span><span>5G ▮▮▮ 🔋</span></div>
  <div class="ban" id="vcBan"></div>
  <div class="scr on" id="vcHome">
    <div class="hc"><div class="t vcClock">9:41</div><div class="d" id="vcDate"></div></div>
    <div class="grid">
      <button class="ap" data-go="vcSnap"><i style="background:linear-gradient(45deg,#ffd166,#ff4fb4,#9b5cff)">📸</i>Snapmatic</button>
      <button class="ap" data-go="vcMsg"><i style="background:linear-gradient(#5df27a,#1fbf43)">💬</i>Messages<span class="bd" id="vcMsgBd"></span></button>
      <button class="ap" data-go="vcJob"><i style="background:linear-gradient(#ffd166,#ff9a3c)">💼</i>Jobs<span class="bd" id="vcJobBd"></span></button>
      <button class="ap" data-go="vcPhotos"><i style="background:linear-gradient(#fff,#ddd);color:#000">🌸</i>Photos</button>
      <button class="ap" data-go="vcCam"><i style="background:linear-gradient(#3a3a46,#111);color:#fff">📷</i>Camera</button>
    </div>
    <div class="dock">
      <button class="ap" data-go="vcSnap"><i style="background:linear-gradient(45deg,#ffd166,#ff4fb4,#9b5cff)">📸</i></button>
      <button class="ap" data-go="vcMsg"><i style="background:linear-gradient(#5df27a,#1fbf43)">💬</i></button>
      <button class="ap" data-go="vcJob"><i style="background:linear-gradient(#ffd166,#ff9a3c)">💼</i></button>
      <button class="ap" data-go="vcPhotos"><i style="background:linear-gradient(#fff,#ddd);color:#000">🌸</i></button>
    </div>
  </div>
  <div class="scr" id="vcSnap"><div class="hd"><button class="bk" data-home>‹</button><div class="tt">Snapmatic</div><span style="font-size:18px;opacity:.9">♡ ✈</span></div><div class="body" id="vcFeed"></div></div>
  <div class="scr" id="vcProf"><div class="hd"><button class="bk" data-go="vcSnap">‹</button><div class="tt" id="vcProfH" style="font-size:16px"></div></div><div class="body" id="vcProfB"></div></div>
  <div class="scr" id="vcMsg"><div class="hd"><button class="bk" data-home>‹</button><div class="tt">Messages</div></div><div class="body" id="vcThreads"></div></div>
  <div class="scr" id="vcChat"><div class="hd"><button class="bk" data-go="vcMsg">‹</button><div id="vcChatAv"></div><div class="tt" id="vcChatN" style="font-size:16px"></div></div>
    <div class="chat" id="vcChatB"></div><div class="reply" id="vcReply"></div></div>
  <div class="scr" id="vcJob"><div class="hd"><button class="bk" data-home>‹</button><div class="tt">Jobs</div></div><div class="cash" id="vcCash"></div><div class="body" id="vcJobs"></div></div>
  <div class="scr" id="vcPhotos"><div class="hd"><button class="bk" data-home>‹</button><div class="tt">📸 Photos</div></div>
    <div class="shot"><img id="vcImg" alt=""><div class="heart" id="vcHeart">💜</div><div class="cap" id="vcCap"></div></div>
    <div class="likes" id="vcLikes"></div>
    <div class="nav"><button id="vcPrev" aria-label="Previous">‹</button><div class="dots" id="vcDots"></div><button id="vcNext" aria-label="Next">›</button></div></div>
  <div class="scr" id="vcCam"><div class="hd"><button class="bk" data-home>‹</button><div class="tt">Camera</div><button class="camMo" id="vcGyro" title="Turn the phone to look around">🧭</button></div>
    <div class="pano" id="vcPano"><div class="panoIn" id="vcPanoIn"></div>
      <div class="camTop"><span class="rec">● LIVE · VICE CITY</span><span id="vcCamTip">drag or turn your phone to look around</span></div>
      <div class="camBot"><button id="vcShutter" aria-label="Take a photo"></button></div><div class="flash" id="vcFlash"></div></div></div>
  <div class="passed" id="vcPassed"><div>MISSION PASSED<small id="vcPay"></small></div></div>
  <div class="homebar" data-home></div>
</div></div>`);
const box = $('vcPhone'), btn = $('vcPhoneBtn');
let cur = 'vcHome', chatWith = null;

function clock(){ try{ const d = new Date(), tz = { timeZone: 'America/New_York' };
  document.querySelectorAll('#vcPhone .vcClock').forEach(e => e.textContent = new Intl.DateTimeFormat('en-US', Object.assign({ hour: 'numeric', minute: '2-digit' }, tz)).format(d).replace(/\s?[AP]M/, ''));
  $('vcDate').textContent = new Intl.DateTimeFormat('en-US', Object.assign({ weekday: 'long', month: 'long', day: 'numeric' }, tz)).format(d); }catch(e){} }
function go(id){
  document.querySelectorAll('#vcPhone .scr').forEach(s => s.classList.toggle('on', s.id === id)); cur = id;
  document.querySelectorAll('#vcPhone video').forEach(v => { if(!v.closest('.scr.on')) v.pause(); });
  if(id === 'vcSnap'){ feed(); setTimeout(watchVids, 50); }
  if(id === 'vcMsg') threads(); if(id === 'vcJob') jobs(); if(id === 'vcPhotos') show(pi); if(id === 'vcCam') cam();
}
function badges(){
  const j = jobsOn.filter(x => !jobsDone.includes(x)).length;
  $('vcMsgBd').style.display = unread ? 'block' : 'none'; $('vcMsgBd').textContent = unread;
  $('vcJobBd').style.display = j ? 'block' : 'none'; $('vcJobBd').textContent = j;
  const n = unread + j, d = btn.querySelector('.vcDot'); d.textContent = n; d.style.display = n ? 'block' : 'none';
}
function open(){ clock(); badges(); box.classList.add('on'); box.setAttribute('aria-hidden', 'false'); $('vcToast').classList.remove('on'); if(cur === 'vcSnap' || cur === 'vcProf') setTimeout(watchVids, 50); }
function close(){ box.classList.remove('on'); box.setAttribute('aria-hidden', 'true'); document.querySelectorAll('#vcPhone video').forEach(v => v.pause()); }
btn.addEventListener('click', e => { e.stopPropagation(); open(); });
box.addEventListener('click', e => {
  if(e.target === box) return close();
  e.stopPropagation();
  const g = e.target.closest('[data-go]'); if(g) return go(g.dataset.go);
  if(e.target.closest('[data-home]')) return go('vcHome');
  const ac = e.target.closest('[data-acct]'); if(ac && A[ac.dataset.acct]) return prof(ac.dataset.acct);
});
addEventListener('keydown', e => { if(!box.classList.contains('on')) return;
  if(e.key === 'Escape') close(); if(cur === 'vcPhotos' && e.key === 'ArrowRight') show(pi + 1, 1); if(cur === 'vcPhotos' && e.key === 'ArrowLeft') show(pi - 1, -1); });

/* ---------------- Snapmatic ---------------- */
const tag = s => esc(s).replace(/@([\w.]+)/g, (m, h) => { const k = Object.keys(A).find(x => A[x].h === h); return k ? `<b class="tag" data-acct="${k}">@${h}</b>` : m; }).replace(/#(\w+)/g, '<span class="tag">#$1</span>');
const ago = i => i < 4 ? (i * 7 + 3) + ' minutes ago' : i < 12 ? (i - 2) + ' hours ago' : (i - 10) + ' days ago';
const cmts = LS('vcCmts', {});   // comments you write: only on this device
function postHTML(p, i){
  const a = A[p.a], lk = liked[p.id], src = mediaSrc(p);
  const media = p.vid ? `<video src="${M + p.vid}.mp4" poster="${src}" muted loop playsinline preload="none"></video><button class="snd" aria-label="Sound">🔇</button>` : `<img src="${src}" alt="" loading="lazy">`;
  return `<div class="post" data-id="${p.id}">
    <div class="ph1">${av(p.a)}<div class="who" data-acct="${p.a}"><b>${a.h}</b>${a.v ? ' <span class="vf">✔</span>' : ''}<small>${esc(p.loc)}</small></div><span style="opacity:.6">•••</span></div>
    <div class="media${/^two_|^npc_party/.test(p.vid || p.img || '') ? ' wide' : ''}">${media}<div class="snapf">Snapmatic</div><div class="heart">💜</div></div>
    <div class="acts"><button class="lk ${lk ? 'on' : ''}" aria-label="Like">${lk ? '♥' : '♡'}</button><button class="cmb" aria-label="Comment">💬</button><button class="shb" aria-label="Share">✈</button></div>
    <div class="txt"><div class="lks">${(p.likes + (lk ? 1 : 0)).toLocaleString()} likes</div>
      <div><b data-acct="${p.a}">${a.h}</b> ${tag(p.cap)}</div>
      ${(p.cm || []).map(c => `<div class="cm"><b data-acct="${c[0]}">${A[c[0]].h}</b> ${tag(c[1])}</div>`).join('')}
      ${(cmts[p.id] || []).map(t => `<div class="cm"><b>you</b> ${tag(t)}</div>`).join('')}
      <div class="tm">${ago(i)}</div></div></div>`;
}
// 2026-12-18 Tyler: his own account is @iitstymfk and only the Ocean Drive photo (us1) is posted on it
// a slightly different feed each visit: Liora/Sienna videos stay near the top, the rest shuffles
const visible = () => POSTS.filter(p => !MISSING[key(p)]);
function feedOrder(){
  const day = new Date().toDateString();
  if(ord.day !== day || !ord.ids || POSTS.some(p => !ord.ids.includes(p.id))){ const v = POSTS.filter(p => p.vid), r = POSTS.filter(p => !p.vid).sort(() => Math.random() - .5), out = [];
    v.sort(() => Math.random() - .5); while(v.length || r.length){ if(v.length) out.push(v.shift()); if(r.length) out.push(r.shift()); if(r.length) out.push(r.shift()); }
    ord = { day: day, ids: out.map(p => p.id) }; save(); }
  return ord.ids.map(id => POSTS.find(p => p.id === id)).filter(p => p && !MISSING[key(p)]);
}
function feed(){
  const st = ['liora', 'sienna', 'tyler', 'cars', 'drama', 'iggy', 'gran', 'fman', 'dj', 'pd', 'weather', 'flam', 'skate', 'mike', 'news', 'food', 'lambo', 'yacht', 'realtor', 'fisher', 'gtour', 'wed', 'carl', 'herb', 'gatos', 'marco', 'palm', 'donut', 'reyes', 'mully', 'fiona', 'sal', 'benny', 'nora', 'chuy', 'pawn', 'gus', 'jimmy', 'nia', 'mayor', 'karen', 'chad', 'rob', 'tony', 'frank', 'fm', 'pete', 'gina'];
  $('vcFeed').innerHTML = `<div class="stories">${st.map(k => `<div class="st" data-acct="${k}"><div class="av"><div>${A[k].av ? `<img src="${A[k].av}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.parentNode.textContent='${A[k].e}'">` : A[k].e}</div></div><span>${A[k].h}</span></div>`).join('')}</div>`
    + feedOrder().map(postHTML).join('');
  wire($('vcFeed'));
}
function wire(root){
  root.querySelectorAll('.post').forEach(el => {
    const p = POSTS.find(x => x.id === el.dataset.id), m = el.querySelector('.media'), v = m.querySelector('video'), img = m.querySelector('img');
    const miss = () => { MISSING[key(p)] = 1; el.remove(); };
    if(img){ img.onerror = miss; if(img.complete && !img.naturalWidth && img.src) miss(); }
    if(v){ const t = new Image(); t.onerror = () => { v.removeAttribute('poster'); v.onerror = miss; v.preload = 'metadata'; }; t.src = v.poster;   // no cover picture: still show the clip
      m.querySelector('.snd').onclick = e => { e.stopPropagation(); v.muted = !v.muted; e.target.textContent = v.muted ? '🔇' : '🔊';
        if(!v.muted) document.querySelectorAll('#vcPhone video').forEach(o => { if(o !== v){ o.muted = true; const b = o.parentNode.querySelector('.snd'); if(b) b.textContent = '🔇'; } });
        v.play().catch(() => {}); }; }
    const like = force => { liked[p.id] = force || !liked[p.id]; save(); const b = el.querySelector('.lk'); b.classList.toggle('on', !!liked[p.id]); b.textContent = liked[p.id] ? '♥' : '♡';
      el.querySelector('.lks').textContent = (p.likes + (liked[p.id] ? 1 : 0)).toLocaleString() + ' likes';
      if(liked[p.id]){ const h = m.querySelector('.heart'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } };
    el.querySelector('.lk').onclick = e => { e.stopPropagation(); like(); };
    el.querySelector('.cmb').onclick = e => { e.stopPropagation(); const old = el.querySelector('.addc'); if(old) return old.remove();
      const f = document.createElement('form'); f.className = 'addc'; f.innerHTML = '<input type="text" maxlength="120" placeholder="Add a comment…" aria-label="Add a comment"><button>Post</button>';
      f.onsubmit = ev => { ev.preventDefault(); const t = f.firstChild.value.trim(); if(!t) return; cmts[p.id] = (cmts[p.id] || []).concat(t).slice(-10); SV('vcCmts', cmts);
        const c = document.createElement('div'); c.className = 'cm'; c.innerHTML = '<b>you</b> ' + tag(t); el.querySelector('.txt .tm').before(c); f.remove(); };
      el.querySelector('.acts').after(f); f.firstChild.focus(); };
    el.querySelector('.shb').onclick = async e => { e.stopPropagation(); const url = location.origin + location.pathname, a = A[p.a];
      if(navigator.share && matchMedia('(pointer:coarse)').matches){ try{ await navigator.share({ title: '@' + a.h + ' on Snapmatic', url }); }catch(err){} return; }
      try{ await navigator.clipboard.writeText(url); toast('Link copied', 'Snapmatic', '✈'); }catch(err){ toast(url, 'Snapmatic', '✈'); } };
    let last = 0; m.addEventListener('click', e => { if(e.target.closest('.snd')) return; const t = Date.now(); if(t - last < 320) like(true); last = t; });
  });
}
// plays the video that is most on screen in the open app (checked on scroll; IntersectionObserver was unreliable)
function watchVids(){
  const sc = document.querySelector('#vcPhone .scr.on .body'); if(!sc) return;
  const R = sc.getBoundingClientRect(); let best = null, bestA = 0;
  sc.querySelectorAll('video').forEach(v => { const r = v.getBoundingClientRect(), vis = Math.max(0, Math.min(r.bottom, R.bottom) - Math.max(r.top, R.top)) / (r.height || 1);
    if(vis > .6 && vis > bestA){ best = v; bestA = vis; } });
  sc.querySelectorAll('video').forEach(v => { if(v === best){ if(v.paused){ v.preload = 'auto'; v.play().catch(() => {}); } } else if(!v.paused) v.pause(); });
}
setInterval(() => { if(box.classList.contains('on') && (cur === 'vcSnap' || cur === 'vcProf')) watchVids(); }, 1000);   // backup for browsers that skip scroll events
let wvT = 0; ['vcFeed', 'vcProfB'].forEach(id => $(id).addEventListener('scroll', () => { clearTimeout(wvT); wvT = setTimeout(watchVids, 120); }, { passive: true }));
function prof(k){
  const a = A[k], ps = visible().filter(p => p.a === k);
  $('vcProfH').innerHTML = a.h + (a.v ? ' <span class="vf">✔</span>' : '');
  $('vcProfB').innerHTML = `<div class="prof">${av(k)}<div class="nums"><div><b>${ps.length}</b>posts</div><div><b>${a.fol}</b>followers</div><div><b>${a.fing}</b>following</div></div></div>
    <div class="bio"><b>${esc(a.n)}</b><br>${esc(a.bio)}</div>
    <div class="pgrid">${ps.map(p => `<div data-open="${p.id}" style="background-image:url('${mediaSrc(p)}')">${p.vid ? '<span>▶</span>' : ''}</div>`).join('') || '<p style="grid-column:1/-1;text-align:center;opacity:.6;font-size:12px">No posts yet</p>'}</div>
    <div id="vcProfPost"></div>`;
  $('vcProfB').querySelectorAll('[data-open]').forEach(d => d.onclick = e => { e.stopPropagation();
    const p = POSTS.find(x => x.id === d.dataset.open); $('vcProfPost').innerHTML = postHTML(p, POSTS.indexOf(p)); wire($('vcProfPost'));
    $('vcProfPost').scrollIntoView({ behavior: 'smooth' }); setTimeout(watchVids, 50); });
  go('vcProf'); setTimeout(watchVids, 50);
}

/* ---------------- Messages ---------------- */
const lastAt = k => (msgs[k].slice(-1)[0] || {}).at || 0;
function threads(){
  const ks = Object.keys(msgs).sort((a, b) => lastAt(b) - lastAt(a));
  $('vcThreads').innerHTML = ks.map(k => { const l = msgs[k].slice(-1)[0] || { t: '' };
    return `<div class="th ${msgs[k].some(m => m.new) ? 'un' : ''}" data-chat="${k}">${cav(k)}<div class="mid"><b>${esc(C[k].n)}</b><div>${l.f === 'me' ? 'You: ' : ''}${esc(l.t)}</div></div><div class="tm">${l.at ? new Date(l.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''}</div></div>`; }).join('');
  $('vcThreads').querySelectorAll('[data-chat]').forEach(d => d.onclick = e => { e.stopPropagation(); chat(d.dataset.chat); });
}
function chat(k){
  chatWith = k; let n = 0; msgs[k].forEach(m => { if(m.new){ n++; delete m.new; } }); unread = Math.max(0, unread - n); save(); badges();
  $('vcChatAv').innerHTML = cav(k); $('vcChatN').textContent = C[k].n; go('vcChat'); drawChat();
}
function drawChat(){
  const k = chatWith;
  $('vcChatB').innerHTML = msgs[k].map(m => m.job ? `<div class="bub job">${esc(m.t)}<br><button data-jobgo>💼 Open Jobs</button></div>` : `<div class="bub ${m.f === 'me' ? 'me' : ''}">${esc(m.t)}</div>`).join('') + '<div class="typing" id="vcTyping"><i></i><i></i><i></i></div>';
  $('vcChatB').querySelectorAll('[data-jobgo]').forEach(b => b.onclick = e => { e.stopPropagation(); go('vcJob'); });
  $('vcChatB').scrollTop = 1e6;
  $('vcReply').innerHTML = ME.slice().sort(() => Math.random() - .5).slice(0, 3).map(o => `<button>${esc(o)}</button>`).join('');
  $('vcReply').querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation();
    msgs[k].push({ f: 'me', t: b.textContent, at: Date.now() }); save(); drawChat();
    $('vcTyping').classList.add('on'); $('vcChatB').scrollTop = 1e6;
    setTimeout(() => { msgs[k].push({ f: k, t: pick(BACK[k] || ['ok']), at: Date.now() }); save(); if(cur === 'vcChat' && chatWith === k) drawChat(); }, 1200 + Math.random() * 1500); });
}
function addJobMsg(j){ jobsOn.push(j.id); const m = { f: j.from, t: jobText(j), job: j.id, at: Date.now(), new: 1 }; (msgs[j.from] = msgs[j.from] || []).push(m); return m; }
function incoming(){
  if(!on()) return;
  const k = Math.random() < .55 ? pick(['liora', 'sienna']) : pick(Object.keys(LINES).filter(x => !LOCKED.includes(x) || unlocked.includes(x)));
  const nj = JOBS.find(j => j.from === k && !jobsOn.includes(j.id) && (!j.req || jobsDone.includes(j.req)));
  let m;
  if(nj && Math.random() < .45) m = addJobMsg(nj);
  else { m = { f: k, t: pick(LINES[k]), at: Date.now(), new: 1 }; (msgs[k] = msgs[k] || []).push(m); }
  if(box.classList.contains('on') && cur === 'vcChat' && chatWith === k){ delete m.new; drawChat(); }
  else { unread++; notify(k, m.t); }
  save(); badges(); if(cur === 'vcMsg') threads(); if(cur === 'vcJob') jobs();
}
let banT = 0;
function notify(k, t){
  btn.classList.remove('buzz'); void btn.offsetWidth; btn.classList.add('buzz');
  const html = `<div class="ic" style="background:#1fbf43">💬</div><div><b>${esc(C[k].n)}</b>${esc(t)}</div>`;
  if(box.classList.contains('on')){ const b = $('vcBan'); b.innerHTML = html; b.classList.add('on'); b.onclick = e => { e.stopPropagation(); b.classList.remove('on'); chat(k); };
    clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 4000); }
  else { const ts = $('vcToast'); ts.innerHTML = html; ts.classList.remove('on'); void ts.offsetWidth; ts.classList.add('on'); ts.onclick = e => { e.stopPropagation(); open(); chat(k); };
    clearTimeout(banT); banT = setTimeout(() => ts.classList.remove('on'), 5000); }
}
(function loop(){ setTimeout(() => { if(!document.hidden) incoming(); loop(); }, 25000 + Math.random() * 30000); })();
setTimeout(() => { if(on() && !document.hidden) incoming(); }, 9000);

/* ---------------- Jobs ---------------- */
let running = 0;   // a new text must not redraw the list while a job's progress bar is moving
function jobs(){
  $('vcCash').textContent = '$' + cash.toLocaleString();
  if(running) return;
  $('vcJobs').innerHTML = JOBS.filter(j => jobsOn.includes(j.id)).map(j => { const d = jobsDone.includes(j.id);
    return `<div class="jb ${d ? 'done' : ''}" data-j="${j.id}"><div class="jt">${esc(j.t)}</div><div class="jg">${esc(j.g)} · $${j.pay.toLocaleString()}</div><p>${esc(j.p)}</p>
      <button>${d ? '✓ Replay' : '▶ Start'}</button><div class="prog"><i></i></div><div class="jg st" style="margin-top:4px"></div></div>`; }).join('')
    + `<p style="text-align:center;opacity:.5;font-size:12px;padding:10px">More jobs come in by text 📍</p>`;
  $('vcJobs').querySelectorAll('.jb').forEach(el => el.querySelector('button').onclick = e => { e.stopPropagation(); run(el, JOBS.find(j => j.id === el.dataset.j)); });
}
function run(el, j){
  const b = el.querySelector('button'), pr = el.querySelector('.prog'), bar = pr.firstChild, st = el.querySelector('.st'); b.disabled = true; pr.style.display = 'block'; running++;
  let i = 0; const n = j.steps.length;
  (function step(){ st.textContent = j.steps[i]; bar.style.width = ((i + 1) / n * 100) + '%';
    if(++i < n) return setTimeout(step, 1100);
    setTimeout(() => { running--; const first = !jobsDone.includes(j.id); if(first){ jobsDone.push(j.id); (j.unlock || []).forEach(u => { if(!unlocked.includes(u)){ unlocked.push(u); (msgs[u] = msgs[u] || []).push({ f: u, t: pick(LINES[u] || ['hey']), at: Date.now(), new: 1 }); unread++; notify(u, '📇 New contact: ' + (C[u] ? C[u].n : u)); } }); const nx = JOBS.find(x => x.id === j.then); if(nx && !jobsOn.includes(nx.id)) setTimeout(() => { if(jobsOn.includes(nx.id)) return; const mm = addJobMsg(nx); unread++; notify(nx.from, mm.t); save(); badges(); if(cur === 'vcMsg') threads(); if(cur === 'vcJob') jobs(); }, 20000 + Math.random() * 20000); } const pay = first ? j.pay : Math.round(j.pay / 10); cash += pay; save(); badges();
      $('vcPay').textContent = '+$' + pay.toLocaleString(); const P2 = $('vcPassed'); P2.classList.add('on'); setTimeout(() => { P2.classList.remove('on'); if(cur === 'vcJob') jobs(); }, 2600);
      const nx = JOBS.find(x => !jobsOn.includes(x.id) && x.id !== j.then && (!x.req || jobsDone.includes(x.req)));
      if(nx) setTimeout(() => { if(jobsOn.includes(nx.id)) return; const m = addJobMsg(nx); unread++; save(); badges(); notify(nx.from, m.t); if(cur === 'vcJob') jobs(); }, 6000);
    }, 900); })();
}

/* ---------------- Photos: only Sunset on Ocean Drive (2026-12-18 Tyler) ---------------- */
const P = [
  { src: 'pics/gta6_us1.webp', cap: '<b>Tyler & Liora</b> · sunset on Ocean Drive' },
];
const img = $('vcImg'); let pi = 0, pliked = LS('vcLiked', {});
P.forEach(p => { const im = new Image(); im.src = p.src; });
$('vcDots').innerHTML = P.map(() => '<i></i>').join('');
function show(n, dir){
  pi = (n + P.length) % P.length; img.style.opacity = 0; img.style.transform = `translateX(${(dir||0)*-30}px)`;
  setTimeout(() => { img.src = P[pi].src; img.style.opacity = 1; img.style.transform = 'none'; }, 160);
  $('vcCap').innerHTML = P[pi].cap;
  [...$('vcDots').children].forEach((d, k) => d.classList.toggle('on', k === pi));
  $('vcLikes').textContent = (pliked[pi] ? '💜 You and ' : '♡ ') + (1200 + pi*317 + (pliked[pi] ? 1 : 0)).toLocaleString() + (pliked[pi] ? ' others' : ' likes') + ' · double-tap to like';
}
$('vcPrev').onclick = e => { e.stopPropagation(); show(pi - 1, -1); };
$('vcNext').onclick = e => { e.stopPropagation(); show(pi + 1, 1); };
let plast = 0, sx = null; const shot = document.querySelector('#vcPhotos .shot');
shot.addEventListener('pointerdown', e => { sx = e.clientX; });
shot.addEventListener('pointerup', e => {
  const dx = sx == null ? 0 : e.clientX - sx; sx = null;
  if(Math.abs(dx) > 40){ show(pi + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); return; }
  const t = Date.now(); if(t - plast < 320){ pliked[pi] = !pliked[pi]; SV('vcLiked', pliked); const h = $('vcHeart'); h.classList.remove('pop'); void h.offsetWidth; if(pliked[pi]) h.classList.add('pop'); show(pi); } plast = t;
});
/* ---------------- Camera (2026-12-18, Tyler): stand in Vice City holding the phone up. Drag (PC) or turn the phone (gyro) to look
   around a wide street; the chaos is cut-out stickers on top (closer ones slide a bit faster = depth). Editable in ✏️ Edit → Extras. */
const CAM = { bg: M + 'cam_bg.webp?v=3', stickers: [
  { name: 'boom', src: M + 'cam_boom.webp', x: 76, y: 36, h: 17, d: 1, anim: 'flick' },
  { name: 'cash', src: M + 'cam_cash.webp', x: 44, y: 0, h: 14, d: 1.2 }
] };
let camX = .5, camBuilt = '', gyroOn = false, gyro0 = null, camX0 = .5;
function camLayout(){
  const pin = $('vcPanoIn'), view = $('vcPano'); if(!pin || !view.clientWidth) return;
  const bg = pin.querySelector('.cbg'); if(!bg || !bg.naturalWidth) return;
  const vh = view.clientHeight, bw = bg.naturalWidth * vh / bg.naturalHeight, room = Math.max(0, bw - view.clientWidth);
  bg.style.width = bw + 'px'; bg.style.transform = `translateX(${-camX * room}px)`;
  pin.querySelectorAll('.cst').forEach(el => { const d = +el.dataset.d || 1, x = +el.dataset.x / 100 * bw - camX * room * d;
    el.style.left = x + 'px'; });
}
function cam(){
  const key = JSON.stringify(CAM); if(camBuilt !== key){ camBuilt = key;
    $('vcPanoIn').innerHTML = `<img class="cbg" src="${esc(CAM.bg)}" alt="" draggable="false">` + CAM.stickers.map((t, i) =>
      `<img class="cst ${esc(t.anim || '')}" src="${esc(t.src)}" alt="" draggable="false" data-x="${+t.x || 50}" data-d="${+t.d || 1}" style="bottom:${+t.y || 0}%;height:${+t.h || 40}%;${t.flip ? 'transform:scaleX(-1);' : ''}z-index:${Math.round((+t.d || 1) * 10)};animation-delay:-${i * .7}s">`).join('');
    $('vcPanoIn').querySelector('.cbg').onload = camLayout; }
  setTimeout(camLayout, 30);
}
(() => { const v = $('vcPano'); let px = null, x0 = 0;
  v.addEventListener('pointerdown', e => { if(e.target.closest('button')) return; px = e.clientX; x0 = camX; v.setPointerCapture(e.pointerId); });
  v.addEventListener('pointermove', e => { if(px == null) return; const bg = v.querySelector('.cbg'); const span = bg ? Math.max(200, bg.clientWidth - v.clientWidth) : 600;
    camX = Math.max(0, Math.min(1, x0 - (e.clientX - px) / span)); camLayout(); });
  v.addEventListener('pointerup', () => { px = null; }); v.addEventListener('pointercancel', () => { px = null; });
  v.addEventListener('wheel', e => { e.preventDefault(); camX = Math.max(0, Math.min(1, camX + (e.deltaY + e.deltaX) / 2500)); camLayout(); }, { passive: false });
  addEventListener('resize', camLayout);
  // turn the phone to look around: 70° of turning = the whole street
  const onOri = e => { if(!gyroOn || cur !== 'vcCam' || e.alpha == null) return;
    if(gyro0 == null){ gyro0 = e.alpha; camX0 = camX; }
    let d = e.alpha - gyro0; if(d > 180) d -= 360; if(d < -180) d += 360;
    camX = Math.max(0, Math.min(1, camX0 - d / 70)); camLayout(); };
  $('vcGyro').onclick = async e => { e.stopPropagation();
    if(gyroOn){ gyroOn = false; $('vcGyro').classList.remove('on'); $('vcCamTip').textContent = 'drag to look around'; return; }
    try{ if(window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; }catch(err){ $('vcCamTip').textContent = 'motion not allowed - drag instead'; return; }
    if(!('ondeviceorientation' in window)){ $('vcCamTip').textContent = 'no motion sensor here - drag instead'; return; }
    gyroOn = true; gyro0 = null; $('vcGyro').classList.add('on'); $('vcCamTip').textContent = 'turn around slowly 👀';
    addEventListener('deviceorientation', onOri); };
  // shutter: flash + the shot goes into Photos (this visit only)
  $('vcShutter').onclick = e => { e.stopPropagation(); const f = $('vcFlash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    try{ const vw = v.clientWidth, vh = v.clientHeight, c = document.createElement('canvas'); c.width = vw * 2; c.height = vh * 2; const g = c.getContext('2d'); g.scale(2, 2);
      const vr = v.getBoundingClientRect();
      v.querySelectorAll('.panoIn img').forEach(im => { const r = im.getBoundingClientRect(); if(!im.naturalWidth) return; g.save();
        if(im.classList.contains('cst') && /scaleX\(-1\)/.test(im.style.transform)){ g.translate(r.left - vr.left + r.width, r.top - vr.top); g.scale(-1, 1); g.drawImage(im, 0, 0, r.width, r.height); }
        else g.drawImage(im, r.left - vr.left, r.top - vr.top, r.width, r.height); g.restore(); });
      P.unshift({ src: c.toDataURL('image/jpeg', .85), cap: '<b>📷 Just now</b> · somewhere in Vice City' }); pi = 0;
      $('vcDots').innerHTML = P.map(() => '<i></i>').join(''); toast('Saved to Photos - tap to see it');
    }catch(err){ toast('📸 Snap!'); } };
})();
function toast(t, from, ic){ const b = $('vcBan'); b.innerHTML = `<div class="ic" style="background:#ff4fb4">${ic || '📷'}</div><div><b>${from || 'Camera'}</b>${esc(t)}</div>`; b.onclick = e => { e.stopPropagation(); b.classList.remove('on'); if(!from) go('vcPhotos'); };
  b.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 2200); }

/* ---------------- edits from the theme editor (✏️ Edit → Extras; saved in site.json → themeEdits.gta6.extras.phone) ---------------- */
const BASE = JSON.parse(JSON.stringify({ A, POSTS, C, LINES, ME, JOBS, P, CAM }));
function applyEdits(){
  let ed = {}; try{ const all = typeof EDITS !== 'undefined' ? EDITS : {}; ed = ((all[document.body.dataset.theme] || all.gta6 || {}).extras || {}).phone || {}; }catch(e){}
  const as = x => { try{ return x && typeof asset === 'function' ? asset(x) : x; }catch(e){ return x; } };   // just-uploaded pictures show before GitHub has them
  const B = JSON.parse(JSON.stringify(BASE)), put = (o, b) => { for(const k of Object.keys(o)) delete o[k]; Object.assign(o, b); };
  put(A, B.A); for(const [k, o] of Object.entries(ed.accounts || {})) { A[k] = Object.assign(A[k] || { h: k, n: k, e: '🙂', bio: '', fol: '0', fing: 0 }, o); if(o.av) A[k].av = as(o.av); }
  const pe = ed.posts || {};
  POSTS.length = 0; POSTS.push(...(ed.added || []).filter(p => p && p.id && A[p.a] && !p.hide).map(p => Object.assign({}, p, { src: as(p.src), cm: p.cm || [] })), ...B.POSTS.map(p => Object.assign(p, pe[p.id] || {})).filter(p => !p.hide));
  put(LINES, B.LINES); for(const [k, l] of Object.entries(ed.texts || {})) if(Array.isArray(l) && l.length) LINES[k] = l;
  for(const [k, o] of Object.entries(ed.contacts || {})) if(C[k]) Object.assign(C[k], o);
  ME.length = 0; ME.push(...((ed.replies && ed.replies.length) ? ed.replies : B.ME));
  const je = ed.jobs || {}; JOBS.length = 0; JOBS.push(...B.JOBS.map(j => Object.assign(j, je[j.id] || {})).filter(j => !j.hide));
  P.length = 0; P.push(...((ed.photos && ed.photos.length) ? ed.photos : B.P).map(p => Object.assign({}, p, { src: as(p.src) }))); pi = Math.min(pi, P.length - 1);
  $('vcDots').innerHTML = P.map(() => '<i></i>').join('');
  CAM.bg = as((ed.cam && ed.cam.bg) || B.CAM.bg); CAM.stickers = ((ed.cam && ed.cam.stickers) || B.CAM.stickers).map(t => Object.assign({}, t, { src: as(t.src) }));
  btn.style.visibility = ed.off ? 'hidden' : '';
  if(box.classList.contains('on')) go(cur === 'vcProf' || cur === 'vcChat' ? 'vcHome' : cur);
}
window.vcPhone = { apply: applyEdits, base: BASE, live: { A, POSTS, C, LINES, ME, JOBS, P, CAM }, media: M };
applyEdits();

// splash: one of our photos behind "WELCOME TO LEONIDA"
function splash(){ const sp = $('splash'); if(!sp) return;
  if(on() && !sp.classList.contains('gone')){
    sp.style.backgroundImage = `linear-gradient(rgba(12,3,24,.35),rgba(12,3,24,.7)),url(${P[Math.random()*P.length|0].src})`;
    sp.style.backgroundSize = 'cover'; sp.style.backgroundPosition = 'center 30%'; sp.style.backdropFilter = 'none';
  } else if(!on()){ sp.style.backgroundImage = ''; sp.style.backdropFilter = ''; } }
new MutationObserver(() => { splash(); if(!on()) close(); try{ applyEdits(); }catch(e){} }).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] }); splash();
setInterval(clock, 20000); clock(); badges();
})();
