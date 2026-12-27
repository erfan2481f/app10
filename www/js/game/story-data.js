/* Story data: acts, items (24), companions (5), travelers (8), endings meta, encounter types (14). */
(function (AK) {
  'use strict';
  var ST = AK.story = AK.story || {};
  ST.scenes = ST.scenes || {}; ST.items = ST.items || {}; ST.comps = ST.comps || {}; ST.trav = ST.trav || {}; ST.enc = ST.enc || {}; ST.endings = ST.endings || {}; ST.acts = ST.acts || {};

  ST.acts[1] = { fa: 'چراغ‌بازار', en: 'Lamp Bazaar', days: [1, 3], decay: 0, pal: 'dusk', fx: 'embers' };
  ST.acts[2] = { fa: 'دشتِ بی‌ستاره', en: 'The Starless Plain', days: [4, 10], decay: 1, pal: 'plain', fx: 'sand' };
  ST.acts[3] = { fa: 'گردنه‌ی سکوت', en: 'Pass of Silence', days: [11, 17], decay: 1, pal: 'snow', fx: 'snow' };
  ST.acts[4] = { fa: 'بندرِ مه', en: 'Mist Harbor', days: [18, 24], decay: 1, pal: 'harbor', fx: 'rain' };
  ST.acts[5] = { fa: 'برجِ سپیده', en: 'Tower of Dawn', days: [25, 30], decay: 0, pal: 'tower', fx: 'ash' };

  /* ---- items ---- */
  function I(id, fa, en, dfa, den, o) { var it = { id: id, fa: fa, en: en, dfa: dfa, den: den, ic: 'i_' + id, burn: 4, val: 3 }; for (var k in o) it[k] = o[k]; ST.items[id] = it; }
  I('oil', 'روغنِ چراغ', 'Lamp Oil', 'سوختِ خالص؛ شعله را سیر می‌کند.', 'Pure fuel; it fattens the flame.', { use: 'fl+15', burn: 15, val: 6 });
  I('coal', 'زغال‌سنگ', 'Coal', 'داغ و ارزان.', 'Hot and cheap.', { use: 'fl+8', burn: 8, val: 3 });
  I('compass', 'قطب‌نما', 'Compass', 'در مه و شب جهت را نگه می‌دارد.', 'Holds a heading through fog and night.', { tags: { nav: 2 }, burn: 3, val: 5 });
  I('rope', 'طناب', 'Rope', 'برای دره‌ها و پل‌های لرزان.', 'For chasms and trembling bridges.', { tags: { terrain: 2 }, burn: 4, val: 4 });
  I('letter', 'نامه‌ی استاد', "Ostad's Letter", 'مهرِ سرخِ استاد کیومرث رویش است. هنوز بازش نکرده‌ای.', "Ostad Keyumars' red seal is on it. You have not opened it yet.", { key: true, burn: 6, bd: 'f+burned_letter hp-6', val: 9 });
  I('flute', 'نی‌ی چوبی', 'Wooden Flute', 'آهنگی ساده؛ شب‌چیزها را آرام می‌کند.', 'A plain tune that calms night-things.', { tags: { creature: 1, fear: 1 }, burn: 7, val: 4 });
  I('mirror', 'تکه‌آینه', 'Mirror Shard', 'دروغ را نشان می‌دهد؛ می‌گویند تکه‌ای از آینه‌ی چراغِ بزرگ است.', 'It shows lies; they say it is from the Great Lantern\'s mirror.', { key: true, tags: { lore: 2 }, burn: 2, val: 9 });
  I('whistle', 'سوتِ نقره‌ای', 'Silver Whistle', 'سگ‌ها و گرگ‌ها حرفش را می‌فهمند.', 'Dogs and wolves understand it.', { tags: { creature: 2 }, burn: 3, val: 5 });
  I('mask', 'نقابِ روباه', 'Fox Mask', 'چهره‌ات را در بازار و بارانداز پنهان می‌کند.', 'Hides your face in markets and docks.', { tags: { guild: 2 }, burn: 4, val: 4 });
  I('med', 'دارو', 'Medicine', 'تبِ یک نفر را می‌شکند.', 'Breaks one person\'s fever.', { tags: { sick: 3 }, use: 'hp+10', burn: 2, val: 5 });
  I('blanket', 'پتوی پشمی', 'Wool Blanket', 'سرمای گردنه را نصف می‌کند.', 'Halves the cold of the pass.', { tags: { cold: 2 }, burn: 6, val: 5 });
  I('purse', 'کیسه‌ی دینار', 'Purse of Dinars', 'سنگینیِ دلگرم‌کننده.', 'A comforting weight.', { use: 'dn+30', burn: 4, val: 2 });
  I('key', 'کلیدِ زنگ‌زده', 'Rusted Key', 'قفلِ یک در را باز می‌کند.', 'Opens one lock somewhere.', { key: true, tags: { lock: 2 }, burn: 3, val: 6 });
  I('flint', 'چخماق', 'Flint', 'جرقه همیشه آماده است.', 'A spark is always ready.', { tags: { gear: 1 }, burn: 3, val: 5 });
  I('map', 'نقشه‌ی کهنه', 'Old Map', 'خط‌هایش از خاطره‌ی کسی است که برگشت.', 'Its lines are the memory of someone who came back.', { tags: { nav: 2 }, burn: 5, val: 5 });
  I('knife', 'خنجر', 'Knife', 'سبک و راست.', 'Light and true.', { tags: { creature: 1, gear: 1 }, burn: 3, val: 4 });
  I('honey', 'عسل', 'Honey', 'شیرینی که دلِ آدم را گرم می‌کند.', 'Sweetness that warms the heart.', { use: 'su+3 hp+5', burn: 3, val: 3 });
  I('bread', 'نان', 'Bread', 'نانِ دیروز هم نان است.', 'Yesterday\'s bread is still bread.', { use: 'su+4', burn: 3, val: 2 });
  I('water', 'مشکِ آب', 'Waterskin', 'سنگین، ولی عزیز.', 'Heavy, but precious.', { use: 'su+3', burn: 1, val: 2 });
  I('goggles', 'عینک برفی', 'Snow Goggles', 'برف دیگر کورت نمی‌کند.', 'Snow no longer blinds you.', { tags: { cold: 1, nav: 1 }, burn: 3, val: 4 });
  I('pick', 'کلنگ یخ', 'Ice Pick', 'یخ را می‌شکافد، دست را نگه می‌دارد.', 'Splits ice, holds a hand.', { tags: { terrain: 2, cold: 1 }, burn: 4, val: 5 });
  I('amulet', 'تعویذ', 'Amulet', 'نجواها را دورتر می‌کند.', 'Pushes the whispers further away.', { tags: { fear: 2 }, burn: 3, val: 6 });
  I('musicbox', 'جعبه‌ی موسیقی', 'Music Box', 'آهنگی که بچه‌ها را آرام می‌کند.', 'A tune that settles children.', { use: 'hp+12', burn: 9, bd: 'hp-4', val: 5 });
  I('portrait', 'قاب‌عکس', 'Portrait', 'دخترکی خندان؛ پشتش نوشته: «مهتاب».', 'A laughing girl; on the back: "Mahtab".', { key: true, burn: 25, bd: 'f+burned_portrait hp-10', val: 9 });
  ST.itemDesc = function (id, lang) { var it = ST.items[id]; return it ? (lang === 'en' ? it.den : it.dfa) : ''; };

  /* ---- companions ---- */
  function CO(id, fa, en, tags, bfa, ben) { ST.comps[id] = { id: id, fa: fa, en: en, tags: tags, bfa: bfa, ben: ben, spr: id }; }
  CO('simin', 'سیمین', 'Simin', { guild: 2, lock: 2 }, 'دزدِ جوانِ بازار؛ زبانش تیز است و دلش از آنچه نشان می‌دهد نرم‌تر.', 'A young bazaar thief; sharp-tongued, softer than she shows.');
  CO('bahram', 'بهرام', 'Bahram', { creature: 2, fear: 1 }, 'سروانِ پیرِ چراغ‌بانان. از شبی که اولین چراغ مُرد، شرمنده است.', 'Old captain of the lamp-watch. Ashamed since the night the first lamp died.');
  CO('nasim', 'نسیم', 'Nasim', { sick: 3, cold: 1 }, 'دوا‌فروشِ جوان. از تاریکی می‌ترسد و برادرش را به برج فرستاده است.', 'A young apothecary. Afraid of the dark; her brother went to the Tower.');
  CO('mahak', 'ماهک', 'Mahak', { creature: 1, lore: 1 }, 'دخترکی نه‌ساله. نجوای شب را می‌شنود و چراغِ بزرگ صدایش می‌کند.', 'A nine-year-old who hears the night whisper, and the Great Lantern calls her.');
  CO('zoghal', 'زغال', 'Zoghal', { creature: 2, nav: 1 }, 'سگِ سیاهِ کوچک؛ شب‌چیزها را از دور بو می‌کشد.', 'A small black dog who smells night-things from afar.');

  /* ---- travelers (previous bearers) ---- */
  function TR(id, trait, fa, en, rfa, ren, st, tags, sp, items, spfa, spen, look, price, cur, bfa, ben) {
    ST.trav[id] = { id: id, trait: trait, fa: fa, en: en, rfa: rfa, ren: ren, st: { heart: st[0], mind: st[1], tongue: st[2], hands: st[3] }, tags: tags, sp: sp, items: items, spfa: spfa, spen: spen, look: look, price: price, cur: cur, bfa: bfa, ben: ben };
  }
  TR('ava', 'singer', 'آوا', 'Ava', 'خواننده', 'Singer', [2, 2, 4, 2], { creature: 2, fear: 2 }, '', ['flute'], 'لالایی: در برابر شب‌چیزها و ترس، ۲+', 'Lullaby: +2 against night-things and fear', { coat: 'v', hair: 'B', style: 'long', acc: 'y' }, 0, 'c', 'آوازِ بازار بود تا شب خاموشش کرد.', 'The bazaar\'s voice, until the night went quiet.');
  TR('arzhang', 'soldier', 'ارژنگ', 'Arzhang', 'سرباز', 'Soldier', [4, 2, 2, 2], { creature: 1, guild: 1 }, 'stand', ['knife'], 'ایستادگی: هر پرده یک تاسِ دوباره‌ی رایگان', 'Stand: one free reroll every act', { coat: 'A', hair: 'B', style: 'short', acc: 'r' }, 0, 'c', 'پاسدارِ دروازه‌ای که دیگر وجود ندارد.', 'Guard of a gate that no longer exists.');
  TR('houman', 'scholar', 'هومان', 'Houman', 'دانشور', 'Scholar', [2, 4, 2, 2], { lore: 2, nav: 1 }, '', ['map'], 'دانش: در گره‌های دانش و مسیر‌یابی کمک می‌گیرد', 'Lore: stronger at lore and navigation', { coat: 'T', hair: 'a', style: 'short', acc: 'p' }, 300, 'c', 'می‌خواهد بداند، حتی اگر بهایش سنگین باشد.', 'Wants to know, whatever the price.');
  TR('raha', 'smith', 'رها', 'Raha', 'آهنگر', 'Smith', [2, 2, 2, 4], { terrain: 2, gear: 2 }, '', ['flint'], 'تعمیر: در زمین‌های سخت و ابزار قوی‌تر است', 'Mend: stronger on rough ground and gear', { coat: 'c', hair: 'k', style: 'bun', acc: 'a' }, 450, 'c', 'دستانش هر چیزِ شکسته‌ای را تکان می‌دهد.', 'Her hands can nudge anything broken back to life.');
  TR('parvaneh', 'thief', 'پروانه', 'Parvaneh', 'دزد', 'Thief', [2, 2, 3, 3], { guild: 2, lock: 2 }, 'pick', ['key'], 'دست‌چابک: در صنف‌ها و قفل‌ها بهتر است', 'Light-fingered: better with guilds and locks', { coat: 'n', hair: 'k', style: 'hood', acc: 'm' }, 600, 'c', 'از هر قفلی گذشته، جز قفلِ دلِ خودش.', 'Past every lock but her own.');
  TR('shervin', 'pilgrim', 'شروین', 'Shervin', 'زائر', 'Pilgrim', [3, 3, 2, 2], { fear: 2, sick: 1 }, 'faith', ['amulet'], 'ایمان: افتِ امید ۳۰٪ کمتر', 'Faith: hope losses are 30% smaller', { coat: 'l', hair: 'E', style: 'short', acc: 'b' }, 800, 'c', 'پا برهنه تا برج آمده بود، بارها.', 'Walked barefoot to the Tower, more than once.');
  TR('mandana', 'cartographer', 'ماندانا', 'Mandana', 'نقشه‌کش', 'Cartographer', [2, 3, 2, 3], { nav: 2 }, 'shortcut', ['compass'], 'میان‌بُر: هر پرده، یک سفرِ طولانی یک روز کوتاه‌تر', 'Shortcut: one long trip per act is a day shorter', { coat: 'G', hair: 'B', style: 'bun', acc: 'y' }, 20, 'g', 'نقشه‌هایش از راه‌هایی است که هنوز نیستند.', 'Her maps show roads that do not exist yet.');
  TR('kamyar', 'gambler', 'کامیار', 'Kamyar', 'قمارباز', 'Gambler', [3, 2, 3, 2], { guild: 1 }, 'fortune', ['purse'], 'بخت: ۹ و ۱۰ بحرانیِ خوب، ۱ و ۲ بحرانیِ بد', 'Fortune: 9–10 crit, 1–2 fumble', { coat: 'r', hair: 'k', style: 'cap', acc: 'Y' }, 12, 'g', 'همه‌چیز را یک‌بار، روی یک تاس گذاشت.', 'Put everything on one roll, once.');
  ST.travList = ['ava', 'arzhang', 'houman', 'raha', 'parvaneh', 'shervin', 'mandana', 'kamyar'];
  ST.compList = ['simin', 'bahram', 'nasim', 'mahak', 'zoghal'];

  /* ---- endings meta (epilogue texts live in the act files) ---- */
  function EN(id, fa, en, tone, q, cls) { ST.endings[id] = { id: id, fa: fa, en: en, tone: tone, q: q, cls: cls }; }
  EN('dawn', 'سپیده', 'Dawn', 'bitter', 120, 2); EN('fires', 'هزار آتشِ کوچک', 'A Thousand Small Fires', 'good', 200, 3);
  EN('honest', 'شبِ راستین', 'The Honest Dark', 'bitter', 160, 3); EN('pyre', 'خاکسترِ همراهان', 'Ash of Companions', 'dark', 40, 1);
  EN('lone', 'اخگرِ تنها', 'The Lone Ember', 'dark', 20, 1); EN('road', 'پایانِ جاده', 'End of the Road', 'ash', 0, 0); EN('dispatch', 'رسیدن', 'Arrival', 'good', 100, 2);
  EN('sold', 'نورِ فروخته', 'Light for Sale', 'dark', 10, 1); EN('true', 'تالارِ اخگرها', 'The Hall of Embers', 'good', 300, 3);
  for (var a = 1; a <= 5; a++) EN('ash' + a, 'خاکستر ' + AK.u.toFa(a), 'Ash ' + a, 'ash', 0, 0);
  ST.endList = ['dawn', 'fires', 'honest', 'pyre', 'lone', 'sold', 'ash1', 'ash2', 'ash3', 'ash4', 'ash5', 'true'];

  /* ---- encounter types (flavour, the road-tale generator and the codex) ---- */
  function EC(id, fa, en, stats, tag, sev, bgs) { ST.enc[id] = { id: id, fa: fa, en: en, stats: stats, tag: tag, sev: sev, bgs: bgs }; }
  EC('whisper', 'نجواگران', 'Whisperers', ['mind', 'tongue'], 'fear', 1, ['bazaar', 'camp', 'tower_in']);
  EC('hound', 'سگِ شب', 'Night-hound', ['heart', 'hands'], 'creature', 2, ['plain_road', 'dunes', 'harbor_dock']);
  EC('sandstorm', 'طوفانِ شن', 'Sandstorm', ['hands', 'heart'], 'terrain', 2, ['dunes', 'plain_storm']);
  EC('mirage', 'سراب', 'Mirage', ['mind'], 'nav', 1, ['dunes', 'oasis']);
  EC('thieves', 'راهزنان', 'Thieves', ['tongue', 'heart'], 'guild', 1, ['plain_road', 'harbor_dock']);
  EC('frost', 'یخ‌بندان', 'Frost', ['hands', 'heart'], 'cold', 2, ['snow_pass', 'ice_hall']);
  EC('avalanche', 'بهمن', 'Avalanche', ['hands', 'heart'], 'terrain', 3, ['snow_pass', 'avalanche']);
  EC('fog', 'مه', 'Fog', ['mind'], 'nav', 1, ['harbor_fog', 'harbor_dock']);
  EC('enforcers', 'قاصدانِ صنف', 'Guild Enforcers', ['tongue', 'mind'], 'guild', 2, ['harbor_dock', 'guild_hall']);
  EC('bridge', 'پلِ شکسته', 'Broken Bridge', ['hands'], 'terrain', 2, ['snow_pass', 'plain_road']);
  EC('fever', 'تب', 'Fever', ['mind', 'heart'], 'sick', 2, ['camp', 'ice_hall']);
  EC('famine', 'قحطی', 'Famine', ['tongue', 'heart'], 'nav', 1, ['plain_road', 'harbor_dock']);
  EC('herald', 'پیکره‌ی شب', 'The Night\'s Herald', ['heart', 'mind'], 'creature', 3, ['plain_storm', 'dunes']);
  EC('ashwind', 'گردبادِ خاکستر', 'Ash Whirl', ['hands', 'mind'], 'terrain', 3, ['tower_base', 'tower_in']);
  ST.encList = Object.keys(ST.enc);
})(window.AK = window.AK || {});
