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
  tyler:  { h: 'iitstymfk', n: 'Tyler', av: M + 'av_tyler.webp', e: '🧢', v: 1, bio: 'Leonida · with my girl 💜', fol: '88.4K', fing: 302 },
  fman:   { h: 'floridaman305', n: 'Florida Man', av: M + 'av_fman.webp', e: '🐊', bio: 'allegedly', fol: '3.1M', fing: 9 },
  pd:     { h: 'leonida.sheriff', n: 'Leonida County Sheriff', av: M + 'av_pd.webp', e: '🚓', v: 1, bio: 'Official account. Do not DM tips here. Seriously.', fol: '412K', fing: 0 },
  flam:   { h: 'flamingo.watch', n: 'Flamingo Watch', av: M + 'av_flam.webp', e: '🦩', bio: 'tracking every flamingo in Vice City', fol: '77K', fing: 12 },
  mike:   { h: 'musclebeach.mike', n: 'Mike', av: M + 'av_mike.webp', e: '💪', bio: 'leg day is a myth', fol: '240K', fing: 1800 },
  news:   { h: 'vice.news24', n: 'Vice News 24', e: '📺', v: 1, bio: 'Breaking news from all over Leonida', fol: '2.4M', fing: 3 },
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
};
const cav = k => C[k].k ? av(C[k].k) : `<div class="av">${C[k].e}</div>`;
const LINES = {
  liora: ['are you awake? 🌙', 'come get me, I\'m at the pier', 'Sienna wants to "borrow" a boat. should I be worried', 'I miss you. also I need a getaway driver', 'look up, the sky is pink tonight 💜', 'saved you a seat on the roof', 'don\'t check the news. it\'s fine. everything is fine', 'did you eat? 🍜'],
  sienna: ['BRO there\'s a gator in the pool', 'dirt bikes at 9? 🏍️', 'liora said no but liora isn\'t here', 'I need bail money. jk. unless?', 'found a bank with REALLY bad security 👀', 'kevin the gator says hi', 'race you to the keys', 'I accidentally joined a yacht party'],
  lucia: ['you still owe me for the last job', 'keep your head down, the heat is up', 'don\'t trust anyone in Port Gellhorn', 'clean car, full tank. that\'s all I ask'],
  jason: ['got a lead on something big', 'meet at the motel, back room', 'the guy with the boat wants cash up front', 'you seen the news? lol'],
  dave: ['new track opened by the dunes 🔥', 'bike\'s fixed. mostly', 'bring helmets this time pls'],
  unk: ['wrong number?', 'I know what you did on Ocean Drive', 'is this the guy selling the jet ski'],
  mom: ['call me when you can ❤️', 'did you see the news about the bank?? be careful', 'are you eating enough'],
  bank: ['Alert: unusual activity on your account (+$250,000)', 'Your recent deposit is under review 🙂'],
};
const ME = ['omw 🚗', 'lol', 'say less', 'nope', 'who is this', '💜', 'not again 😭', 'I\'m in', 'send location'];
const BACK = { liora: ['good 💜', 'hurry', 'love you', 'hehe'], sienna: ['LETS GOOO', 'knew you would', 'lmaooo', '🔥🔥'], lucia: ['good.', 'don\'t be late'], jason: ['cool', 'bet'], dave: ['🏍️🏍️'], unk: ['...'], mom: ['❤️'], bank: ['This number does not accept replies.'] };
const JOBS = [
  { id: 'heist', from: 'sienna', t: 'The Bank Job', g: 'Liora & Sienna · Leonida First National', p: 'Sienna found a bank with "really bad security". Grab the bags, don\'t trip the alarm, meet Liora in the convertible.', pay: 250000, steps: ['Casing the bank…', 'Masks on…', 'Grabbing the bags…', 'Alarm!! RUN', 'Into the convertible…'] },
  { id: 'gator', from: 'sienna', t: 'Gator Problems', g: 'Sienna · Grassrivers', p: 'Kevin the gator is back and he brought friends. Get the airboat and get Sienna out.', pay: 12000, steps: ['Starting the airboat…', 'Dodging gators…', 'Sienna is wrestling one?!', 'Pulling her on board…'] },
  { id: 'dunes', from: 'dave', t: 'Dune Run', g: 'Dirt Bike Dave · Mount Kalaga', p: 'Race the dunes before sunset. First one to the water wins.', pay: 8000, steps: ['Revving up…', 'Big jump!', 'Mud everywhere…', 'Photo finish…'] },
  { id: 'boat', from: 'jason', t: 'Boat Trouble', g: 'Jason · Port Gellhorn', p: 'The guy with the boat wants cash up front. Drop it off, pick up the package, no questions.', pay: 45000, steps: ['Driving to the docks…', 'Counting the cash…', 'Swapping bags…', 'Losing the tail…'] },
  { id: 'jewels', from: 'liora', t: 'Little Cuba Sprint', g: 'Liora · Little Cuba', p: 'Liora wants to "window shop". The windows are made of diamonds. Bring running shoes.', pay: 90000, steps: ['Walking in casual…', 'Grab and go!', 'Cops on foot…', 'Down the neon alley…'] },
  { id: 'driver', from: 'lucia', t: 'Clean Car', g: 'Lucia · Vice City', p: 'Pick Lucia up in a clean car with a full tank. Don\'t ask what\'s in the bag.', pay: 30000, steps: ['Gassing up…', 'Pickup…', 'Two stars…', 'Lost them under the bridge…'] },
];
const jobText = j => '📍 New job: ' + j.t + ' - ' + j.p.split('. ')[0] + '.';
let msgs = LS('vcMsgs', null), cash = LS('vcCash', 0), jobsOn = LS('vcJobs', ['heist']), jobsDone = LS('vcJobsDone', []), liked = LS('vcPostLiked', {}), unread = LS('vcUnread', 2), ord = LS('vcOrder', {});
if(!msgs){ msgs = { liora: [{ f: 'liora', t: 'come find me on Snapmatic 💜', new: 1 }], sienna: [{ f: 'sienna', t: jobText(JOBS[0]), job: 'heist', new: 1 }] }; }
const save = () => { for(const k in msgs) msgs[k] = msgs[k].slice(-40); SV('vcMsgs', msgs); SV('vcCash', cash); SV('vcJobs', jobsOn); SV('vcJobsDone', jobsDone); SV('vcPostLiked', liked); SV('vcUnread', unread); SV('vcOrder', ord); };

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
function postHTML(p, i){
  const a = A[p.a], lk = liked[p.id], src = mediaSrc(p);
  const media = p.vid ? `<video src="${M + p.vid}.mp4" poster="${src}" muted loop playsinline preload="none"></video><button class="snd" aria-label="Sound">🔇</button>` : `<img src="${src}" alt="" loading="lazy">`;
  return `<div class="post" data-id="${p.id}">
    <div class="ph1">${av(p.a)}<div class="who" data-acct="${p.a}"><b>${a.h}</b>${a.v ? ' <span class="vf">✔</span>' : ''}<small>${esc(p.loc)}</small></div><span style="opacity:.6">•••</span></div>
    <div class="media${/^two_|^npc_party/.test(p.vid || p.img || '') ? ' wide' : ''}">${media}<div class="snapf">Snapmatic</div><div class="heart">💜</div></div>
    <div class="acts"><button class="lk ${lk ? 'on' : ''}" aria-label="Like">${lk ? '♥' : '♡'}</button><button aria-label="Comment">💬</button><button aria-label="Share">✈</button></div>
    <div class="txt"><div class="lks">${(p.likes + (lk ? 1 : 0)).toLocaleString()} likes</div>
      <div><b data-acct="${p.a}">${a.h}</b> ${tag(p.cap)}</div>
      ${(p.cm || []).map(c => `<div class="cm"><b data-acct="${c[0]}">${A[c[0]].h}</b> ${tag(c[1])}</div>`).join('')}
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
  const st = ['liora', 'sienna', 'tyler', 'cars', 'drama', 'iggy', 'gran', 'fman', 'dj', 'pd', 'weather', 'flam', 'skate', 'mike', 'news', 'food', 'lambo', 'yacht', 'realtor', 'fisher', 'gtour', 'wed'];
  $('vcFeed').innerHTML = `<div class="stories">${st.map(k => `<div class="st" data-acct="${k}"><div class="av"><div>${A[k].av ? `<img src="${A[k].av}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.parentNode.textContent='${A[k].e}'">` : A[k].e}</div></div><span>${A[k].h}</span></div>`).join('')}</div>`
    + feedOrder().map(postHTML).join('');
  wire($('vcFeed'));
}
function wire(root){
  root.querySelectorAll('.post').forEach(el => {
    const p = POSTS.find(x => x.id === el.dataset.id), m = el.querySelector('.media'), v = m.querySelector('video'), img = m.querySelector('img');
    const miss = () => { MISSING[key(p)] = 1; el.remove(); };
    if(img){ img.onerror = miss; if(img.complete && !img.naturalWidth && img.src) miss(); }
    if(v){ const t = new Image(); t.onerror = miss; t.src = v.poster;
      m.querySelector('.snd').onclick = e => { e.stopPropagation(); v.muted = !v.muted; e.target.textContent = v.muted ? '🔇' : '🔊';
        if(!v.muted) document.querySelectorAll('#vcPhone video').forEach(o => { if(o !== v){ o.muted = true; const b = o.parentNode.querySelector('.snd'); if(b) b.textContent = '🔇'; } });
        v.play().catch(() => {}); }; }
    const like = force => { liked[p.id] = force || !liked[p.id]; save(); const b = el.querySelector('.lk'); b.classList.toggle('on', !!liked[p.id]); b.textContent = liked[p.id] ? '♥' : '♡';
      el.querySelector('.lks').textContent = (p.likes + (liked[p.id] ? 1 : 0)).toLocaleString() + ' likes';
      if(liked[p.id]){ const h = m.querySelector('.heart'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } };
    el.querySelector('.lk').onclick = e => { e.stopPropagation(); like(); };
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
  const k = Math.random() < .55 ? pick(['liora', 'sienna']) : pick(Object.keys(LINES));
  const nj = JOBS.find(j => j.from === k && !jobsOn.includes(j.id));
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
function jobs(){
  $('vcCash').textContent = '$' + cash.toLocaleString();
  $('vcJobs').innerHTML = JOBS.filter(j => jobsOn.includes(j.id)).map(j => { const d = jobsDone.includes(j.id);
    return `<div class="jb ${d ? 'done' : ''}" data-j="${j.id}"><div class="jt">${esc(j.t)}</div><div class="jg">${esc(j.g)} · $${j.pay.toLocaleString()}</div><p>${esc(j.p)}</p>
      <button>${d ? '✓ Replay' : '▶ Start'}</button><div class="prog"><i></i></div><div class="jg st" style="margin-top:4px"></div></div>`; }).join('')
    + `<p style="text-align:center;opacity:.5;font-size:12px;padding:10px">More jobs come in by text 📍</p>`;
  $('vcJobs').querySelectorAll('.jb').forEach(el => el.querySelector('button').onclick = e => { e.stopPropagation(); run(el, JOBS.find(j => j.id === el.dataset.j)); });
}
function run(el, j){
  const b = el.querySelector('button'), pr = el.querySelector('.prog'), bar = pr.firstChild, st = el.querySelector('.st'); b.disabled = true; pr.style.display = 'block';
  let i = 0; const n = j.steps.length;
  (function step(){ st.textContent = j.steps[i]; bar.style.width = ((i + 1) / n * 100) + '%';
    if(++i < n) return setTimeout(step, 1100);
    setTimeout(() => { const first = !jobsDone.includes(j.id); if(first) jobsDone.push(j.id); const pay = first ? j.pay : Math.round(j.pay / 10); cash += pay; save(); badges();
      $('vcPay').textContent = '+$' + pay.toLocaleString(); const P2 = $('vcPassed'); P2.classList.add('on'); setTimeout(() => { P2.classList.remove('on'); if(cur === 'vcJob') jobs(); }, 2600);
      const nx = JOBS.find(x => !jobsOn.includes(x.id));
      if(nx) setTimeout(() => { const m = addJobMsg(nx); unread++; save(); badges(); notify(nx.from, m.t); if(cur === 'vcJob') jobs(); }, 6000);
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
const CAM = { bg: M + 'cam_bg.webp', stickers: [
  { name: 'heli', src: M + 'cam_heli.webp', x: 30, y: 64, h: 22, d: 0.8, anim: 'hover' },
  { name: 'boom', src: M + 'cam_boom.webp', x: 72, y: 34, h: 30, d: 0.85, anim: 'flick' },
  { name: 'armored', src: M + 'cam_armored.webp', x: 11, y: 4, h: 30, d: 0.9 },
  { name: 'cash', src: M + 'cam_cash.webp', x: 19, y: 0, h: 18, d: 1.15 },
  { name: 'bankL', src: M + 'cam_bankL.webp', x: 25, y: 0, h: 50, d: 1.2, anim: 'bob' },
  { name: 'bankS', src: M + 'cam_bankS.webp', x: 34, y: 0, h: 50, d: 1.25, anim: 'bob' },
  { name: 'cops', src: M + 'cam_cops.webp', x: 44, y: 2, h: 42, d: 1.05 },
  { name: 'tyler', src: M + 'cam_tyler.webp', x: 54, y: 0, h: 54, d: 1.3, anim: 'bob' },
  { name: 'carjack', src: M + 'cam_carjack.webp', x: 65, y: 5, h: 40, d: 1.0 },
  { name: 'copcar', src: M + 'cam_copcar.webp', x: 79, y: 0, h: 50, d: 1.15 },
  { name: 'dirtbike', src: M + 'cam_dirtbike.webp', x: 88, y: 0, h: 44, d: 1.25, anim: 'shake' },
  { name: 'gator', src: M + 'cam_gator.webp', x: 97, y: 0, h: 30, d: 1.1 }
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
function toast(t){ const b = $('vcBan'); b.innerHTML = `<div class="ic" style="background:#ff4fb4">📷</div><div><b>Camera</b>${esc(t)}</div>`; b.onclick = e => { e.stopPropagation(); b.classList.remove('on'); go('vcPhotos'); };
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
