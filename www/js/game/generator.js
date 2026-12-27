/* Road-tale generator for the Daily Dispatch (6 seeded steps, same for everyone on a date) and the Endless Road (difficulty director).
   Scenes are rebuilt deterministically from run.gen = {kind, seed, n, dir[]} so saves stay tiny. */
(function (AK) {
  'use strict';
  var ST = AK.story, E = AK.engine, G = AK.gen = {};
  var FX = { sandstorm: 'sand', mirage: 'sand', frost: 'snow', avalanche: 'snow', bridge: 'snow', fog: 'rain', enforcers: 'rain', ashwind: 'ash', whisper: 'embers', hound: 'embers', thieves: 'embers', fever: 'embers', famine: 'embers', herald: 'sand' };
  var WHO = { hound: 'hound', herald: 'herald', whisper: 'shade', thieves: 'seller', enforcers: 'seller' };
  var TXT = {
    whisper: ['نجواها از هر سو بالا می‌آیند و اسمت را می‌دانند. ~ فانوس می‌لرزد.', 'Whispers rise from every side and know your name. ~ The lantern trembles.'],
    hound: ['ردِ پنجه‌ها در گِل، و بوی گوشتِ نیم‌سوخته. چیزی بزرگ پشتِ تاریکی نفس می‌کشد.', 'Paw prints in the mud and the smell of half-burnt meat. Something large breathes behind the dark.'],
    sandstorm: ['دیواری از شن از غرب می‌آید. صدایی نیست؛ فقط وزن.', 'A wall of sand comes from the west. No sound; only weight.'],
    mirage: ['آبی در دوردست می‌درخشد، زیادی زیبا برای راست‌بودن.', 'Water gleams in the distance, far too lovely to be true.'],
    thieves: ['سه سایه از پشتِ سنگ بیرون می‌آیند و راه را می‌بندند. ~ «فانوس را بده.»', 'Three shadows step from behind a rock and bar the way. ~ “Give us the lantern.”'],
    frost: ['سرما از زیرِ پوست راه می‌یابد؛ ریش و مژه‌ات یخ بسته است.', 'The cold creeps under the skin; your lashes and beard are crusted with ice.'],
    avalanche: ['بالای سرت برف ترک برمی‌دارد، آرام و شوم. باید زود جایی را رد شوی.', 'Overhead the snow cracks, slow and ominous. You must cross quickly.'],
    fog: ['مه تا زانو بالا آمده؛ هر صدا با کمی تأخیر می‌رسد.', 'Mist knee-high; every sound reaches you a moment late.'],
    enforcers: ['دو قاصدِ صنف با چراغ‌های رام‌شده سد راه شده‌اند. «مجوزِ نور؟»', 'Two Guild enforcers with tamed lamps block the road. “Light permit?”'],
    bridge: ['پلی از طناب و تخته روی شکافی؛ نیمی‌اش ناپدید شده است.', 'A bridge of rope and plank over a gorge; half of it is gone.'],
    fever: ['یکی از شما تب دارد. لب‌هایش خشک و چشمانش دور است.', 'One of you is feverish. Dry lips, far-off eyes.'],
    famine: ['توشه ته کشیده و هیچ ردّی از آبادی نیست. ~ همه به هم نگاه می‌کنند.', 'The supplies are nearly gone and there is no trace of a settlement. ~ Everyone looks at everyone.'],
    herald: ['شن بالا می‌آید و قامتی بی‌چهره می‌شود، با دو چراغِ خاموش به‌جای چشم. ~ «اسمِ اخگر را بده.»', 'Sand rises into a faceless figure with two dead lamps for eyes. ~ “Give me the ember\'s name.”'],
    ashwind: ['گردبادی از خاکستر؛ هر ذره، نامِ کسی است که رفته.', 'A whirl of ash; every mote is the name of someone who went.']
  };
  var LEAD = [['راه ادامه دارد.', 'The road goes on.'], ['شب عمیق‌تر می‌شود.', 'The night deepens.'], ['فانوس هنوز می‌سوزد.', 'The lantern still burns.'], ['هیچ‌کس حرف نمی‌زند.', 'No one speaks.'], ['قدم‌ها سنگین‌اند.', 'Steps are heavy.'], ['باد برگشته است.', 'The wind is back.']];
  var STAT = { heart: ['با دل ایستادگی کن', 'Stand firm with heart'], mind: ['با ذهن بسنج', 'Reckon with your mind'], tongue: ['با زبان چاره کن', 'Talk your way through'], hands: ['با دست‌هایت کار کن', 'Work it out with your hands'] };
  var SAFE = [['راهِ امن‌تر را بگیر (۴ شعله−)', 'Take the safer way (−4 flame)', 'fl-4'], ['دور بزن و توشه خرج کن (۲ توشه−)', 'Go around, spending supplies (−2 supplies)', 'su-2', 'su>=2'], ['صبر کن و امید را نگه دار (۶ امید−)', 'Wait it out, hope bleeding (−6 hope)', 'hp-6']];
  var PEN = { 1: 'fl-4 hp-3', 2: 'fl-6 hp-5', 3: 'fl-8 hp-8' };
  var BOSS = ['herald', 'avalanche', 'ashwind', 'hound'];

  function pid(g, k) { return (g.kind === 'dispatch' ? 'gd' : 'ge') + k; }
  function make(g, k) {
    var r = new AK.RNG(AK.hash('gen:' + g.seed + ':' + k)), last = k > 0 ? g.types[k - 1] : null, type;
    var pool = ST.encList.filter(function (t) { return t !== last && (g.kind === 'dispatch' && k === g.last ? BOSS.indexOf(t) >= 0 : t !== 'herald' || k >= 4); });
    var pi = r.int(0, pool.length - 1);                                   /* always draw, so a cached type never shifts the stream */
    type = g.types[k] || pool[pi]; g.types[k] = type;
    var et = ST.enc[type], dirv = g.dir[k] || 0, base = g.kind === 'dispatch' ? [6, 6, 7, 7, 7, 8, 8][Math.min(k, 6)] : 6 + Math.floor(k / 3);
    var t = Math.max(5, Math.min(12, base + et.sev - 1 + dirv)), stats = et.stats.slice(), id = pid(g, k), nid = (g.kind === 'dispatch' && k >= g.last) ? 'gd_end' : pid(g, k + 1), lead = LEAD[r.int(0, LEAD.length - 1)];
    var sev = et.sev, pen = PEN[sev], reward = 'sc+' + (36 + sev * 23) + (r.chance(0.4) ? ' su+1' : r.chance(0.25) ? ' fl+3' : '');
    var ch = [], i;
    for (i = 0; i < stats.length && i < 2; i++) ch.push(ST.K(STAT[stats[i]][0], STAT[stats[i]][1], stats[i], t - (i ? 1 : 0), nid, nid, { tag: et.tag, eok: reward, eno: pen }));
    var sf = SAFE[r.int(0, SAFE.length - 1)]; ch.push(ST.C(sf[0], sf[1], nid, sf[2], sf[3] || ''));
    var who = WHO[type] ? [WHO[type]] : [];
    ST.scene(id, { bg: et.bgs[r.int(0, et.bgs.length - 1)], tn: Math.min(0.95, 0.3 + sev * 0.17 + k * 0.02), who: who, fa: TXT[type][0] + ' ~ ' + lead[0], en: TXT[type][1] + ' ~ ' + lead[1], ch: ch, fx: FX[type], big: sev >= 3, gen: 1 });
    return id;
  }
  function restScene(g, k) {
    var nid = pid(g, k + 1);
    ST.scene(pid(g, k), { bg: 'camp', tn: 0.15, who: [], fa: 'آتشِ کوچکی روشن می‌کنید. لحظه‌ای برای نفس‌کشیدن؛ بعد دوباره جاده.', en: 'You light a small fire. A moment to breathe; then the road again.', ch: [ST.C('کنار آتش حرف بزن (۱ توشه−)', 'Talk by the fire (−1 supply)', nid, 'su-1 hp+8 fl+2'), ST.C('تنها نگهبانی بده', 'Keep watch alone', nid, 'fl+4 hp+3')], camp: true, gen: 1 });
  }
  /* kind: 'dispatch' | 'endless' */
  G.make = function (kind, seed) {
    var g = { kind: kind, seed: seed >>> 0, n: 0, last: kind === 'dispatch' ? 6 : 0, types: [], dir: [] };
    G.clear(kind);
    if (kind === 'dispatch') G.buildDaily(g); else G.extend(g, 3);
    g.start = pid(g, 0);
    return g;
  };
  G.buildDaily = function (g) { g.last = 6; for (var k = 0; k <= 6; k++) { if (k === 3) restScene(g, k); else make(g, k); } g.n = 7; };
  ST.scene('gd_end', { bg: 'dawn', tn: 0.1, who: [], fa: 'جاده تمام می‌شود. جایی که ایستاده‌ای، کمی روشن‌تر از شب است.', en: 'The road ends. Where you stand is a little brighter than the night.', ch: [], end: 'dispatch', on: 'sc+60', gen: 1 });
  G.extend = function (g, upTo) {
    while (g.n < upTo) {
      var k = g.n;
      if (g.kind === 'endless' && k > 0 && k % 5 === 4) restScene(g, k); else make(g, k);
      g.n++;
    }
  };
  /* resume: rebuild every scene of a generated run from its saved params */
  G.rebuild = function (run) {
    var g = run.gen; if (!g) return;
    G.clear(g.kind);
    if (g.kind === 'dispatch') { var gg = { kind: 'dispatch', seed: g.seed, n: 0, last: 6, types: g.types || [], dir: g.dir || [] }; G.buildDaily(gg); g.types = gg.types; }
    else { var keep = g.n; g.n = 0; g.types = g.types || []; G.extend(g, keep); }
  };
  /* endless: keep three scenes ahead of the run; the director nudges difficulty with the player's state */
  G.ensure = function (run, id) {
    var g = run.gen; if (!g || g.kind !== 'endless') return;
    var cur = id ? parseInt(String(id).replace(/\D/g, ''), 10) : parseInt(String(run.sc).replace(/\D/g, ''), 10);
    if (isNaN(cur)) cur = 0;
    var want = cur + 4;
    while (g.n < want) {
      var k = g.n, strong = run.fl > 70 && run.hp > 55, weak = run.fl < 28 || run.hp < 22;
      g.dir[k] = strong ? 1 : weak ? -1 : 0;
      G.extend(g, k + 1);
    }
  };
  G.clear = function (kind) {
    var p = kind === 'dispatch' ? 'gd' : 'ge';
    Object.keys(ST.scenes).forEach(function (k) { if (k.indexOf(p) === 0 && /^g[de]\d+$/.test(k)) delete ST.scenes[k]; });
  };
  E.onMissing = function (r, id) { if (r && r.gen && /^ge\d+$/.test(id)) G.ensure(r, id); };
})(window.AK = window.AK || {});
