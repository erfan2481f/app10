/* Memory cards (36) and codex (25). Card art is drawn on demand by the lit scene renderer. */
(function (AK) {
  'use strict';
  var ST = AK.story, L = AK.lore = {}, artCache = {};
  ST.cards = {}; ST.cardList = []; ST.codex = {}; ST.codexList = [];
  /* id, act, bg, who, party, noyou, flame, fa, en, caption fa, caption en, hint fa, hint en */
  var CARDS = [
    ['a1_lamp', 1, 'workshop', ['ostad'], [], 0, 70, 'فانوسِ استاد', "The Master's Lantern", 'یک اخگر، سه قانون.', 'One ember, three rules.', 'در آغازِ سفر', 'At the very start'],
    ['a1_simin', 1, 'bazaar', ['simin'], [], 0, 70, 'دزدِ بازار', 'The Bazaar Thief', 'اسمش را که بدانی، دیگر نمی‌توانی بگذاری بدزدد.', 'Know her name and you cannot let her rob you.', 'دخترِ تیزدستِ بازار را بشناس', 'Meet the quick-fingered girl'],
    ['a1_child', 1, 'bazaar_fire', ['mahak'], [], 0, 60, 'صدایی از بالا', 'A Voice From Above', 'نجوایی که فقط او می‌شنود.', 'A whisper only she can hear.', 'زیرِ گاریِ واژگون', 'Under the overturned cart'],
    ['a1_clinic', 1, 'bazaar_fire', ['nasim'], [], 0, 60, 'درمانگاهِ در حال سقوط', 'The Falling Clinic', 'ترس از تاریکی، دستانی که می‌لرزند.', 'A fear of the dark, hands that shake.', 'در دلِ آتش', 'Inside the fire'],
    ['a1_ostad', 1, 'bazaar_fire', ['ostad'], [], 0, 55, 'مرا ببخش', 'Forgive Me', 'آخرین حرفِ استاد پیش از سقفِ فروریخته.', "The master's last words before the roof fell.", 'در پایانِ شبِ بازار', 'At the end of the bazaar night'],
    ['a1_pup', 1, 'plain_road', ['pup'], [], 0, 60, 'توله‌ی شب', 'Pup of the Night', 'کوچک و سیاه و گرسنه؛ مثل همه‌ی ما.', 'Small, black, hungry; like all of us.', 'پس از سگِ بزرگِ شب', 'After the great night-hound'],
    ['a2_bahram', 2, 'camp', ['bahram'], [], 0, 60, 'پستِ نگهبان', "The Watchman's Post", 'یک ساعت نان خوردن، یک عمر شرمندگی.', 'One hour of eating, a lifetime of shame.', 'شبی کنار آتش با بهرام', 'A night by the fire with Bahram'],
    ['a2_herald', 2, 'plain_storm', ['herald'], [], 1, 60, 'پیکره‌ی شب', "The Night's Herald", 'او اسمِ اخگر را می‌خواست.', "He wanted the ember's name.", 'در دشتِ بی‌ستاره', 'On the starless plain'],
    ['a2_mirage', 2, 'dunes', [], [], 1, 70, 'سراب', 'Mirage', 'خیلی خوب است که راست باشد.', 'Too good to be true.', 'در تپه‌های بی‌پایان', 'Among the endless dunes'],
    ['a2_seller', 2, 'oasis', ['seller'], [], 0, 70, 'چراغ‌فروش', 'The Lamp-Seller', 'نورِ بی‌گرمایِ صنف.', "The Guild's heatless light.", 'در واحه‌ی چراغ‌های رام‌شده', 'At the oasis of tamed lamps'],
    ['a2_storm', 2, 'plain_storm', [], [], 0, 50, 'طوفانِ بی‌صدا', 'The Silent Storm', 'سنگینیِ شن روی سینه.', 'The weight of sand on the chest.', 'از دلِ طوفان', 'Through the storm'],
    ['a2_wreck', 2, 'ruins', [], [], 1, 60, 'گاریِ فراموش‌شده', 'The Forgotten Wagon', 'همه‌شان به سوی برج می‌نگریستند.', 'All of them faced the tower.', 'در ردِ کاروان‌ها', 'On the old caravan track'],
    ['a3_bridge', 3, 'avalanche', [], [], 1, 60, 'پلِ یخ', 'The Ice Bridge', 'لحظه‌ای که برف تصمیم گرفت.', 'The moment the snow decided.', 'روی شکافِ بی‌ته', 'Over the bottomless crack'],
    ['a3_glove', 3, 'camp', ['nasim'], [], 0, 60, 'دستکشِ «ف»', 'The Glove Marked F', 'او اینجا بود و رفت.', 'He was here, and went on.', 'شبِ غارِ یخی', 'The night in the ice cave'],
    ['a3_hermit', 3, 'ice_hall', ['hermit'], [], 0, 60, 'پیرمردِ برفی', 'The Snow Hermit', 'او همیشه خیلی دیر فهمید.', 'He always understood too late.', 'کنار آتشِ آبی', 'By the blue fire'],
    ['a3_letter', 3, 'ice_hall', ['hermit'], [], 0, 55, 'نامه‌ی کیومرث', "Keyumars' Letter", 'حقیقت، با مهرِ سرخ.', 'The truth, under a red seal.', 'نامه‌ی استاد را بخوان', "Read the master's letter"],
    ['a3_silence', 3, 'snow_pass', [], [], 1, 70, 'سکوتِ گردنه', 'The Pass of Silence', 'صدای نفس‌های همه، در جایی که صدا می‌میرد.', 'Everyone breathing where sound dies.', 'در سرما، کنارِ هم', 'In the cold, together'],
    ['a3_statues', 3, 'ice_hall', [], [], 1, 70, 'هشت مجسمه', 'Eight Statues', 'هشت فانوس، هشت چهره.', 'Eight lanterns, eight faces.', 'در تالارِ یخ', 'In the hall of ice'],
    ['a4_deck', 4, 'guild_hall', ['sepehr'], [], 0, 60, 'پنج قمار', 'Five Wagers', 'حسابِ یک دکان.', "A shopkeeper's accounts.", 'روبه‌روی استاد سپهر', 'Facing Master Sepehr'],
    ['a4_guild', 4, 'guild_hall', [], [], 1, 60, 'تالارِ صنف', 'The Guild Hall', 'نوری که پیش از رسیدن به پوست می‌میرد.', 'Light that dies before it touches skin.', 'در دلِ صنف', 'Inside the Guild'],
    ['a4_market', 4, 'harbor_dock', ['seller'], [], 0, 60, 'بازارِ مه', 'The Mist Market', 'فروشنده‌هایی که نور می‌فروشند.', 'Sellers who sell light.', 'میان بازارِ بندر', 'Through the harbor market'],
    ['a4_ship', 4, 'ship_storm', ['captain'], [], 0, 60, 'کشتیِ ناخدا', "The Captain's Ship", 'همه‌چیز را می‌شود دوباره ساخت جز زمان.', 'Everything can be rebuilt but time.', 'سوارِ کشتی شو', 'Board the ship'],
    ['a5_stairs', 5, 'tower_base', ['shade'], [], 0, 60, 'پله‌های هشت نام', 'Stairs of Eight Names', 'نام‌ها، یکی‌یکی.', 'Names, one by one.', 'پای برج', 'At the foot of the tower'],
    ['a5_hall', 5, 'tower_in', [], [], 1, 70, 'تالارِ جای خالی', 'The Hall of the Empty Place', 'یک جا به اندازه‌ی تو.', 'One place, your size.', 'در تالارِ هشت مجسمه', 'In the hall of eight statues'],
    ['a5_keeper', 5, 'tower_top', ['keeper'], [], 0, 70, 'فتیله', 'The Wick', 'او اسمش را بعد از چهل سال شنید.', 'She heard her name after forty years.', 'در بالای برج', 'At the top of the tower'],
    ['e_dawn', 5, 'dawn', [], [], 1, 80, 'سپیده', 'Dawn', 'زیباست، تا وقتی که می‌ماند.', 'Beautiful, for as long as it lasts.', 'پایانِ «سپیده»', 'The ending “Dawn”'],
    ['e_fires', 5, 'dawn', [], ['simin', 'nasim', 'mahak'], 0, 80, 'هزار آتشِ کوچک', 'A Thousand Small Fires', 'شب هنوز هست؛ ولی تنها نیست.', 'The night remains; but it is not alone.', 'پایانِ «هزار آتشِ کوچک»', 'The ending “A Thousand Small Fires”'],
    ['e_honest', 5, 'tower_top', ['keeper'], [], 0, 80, 'شبِ راستین', 'The Honest Dark', 'چراغ، به جای خوردن، گوش داد.', 'The lamp listened instead of eating.', 'پایانِ «شبِ راستین»', 'The ending “The Honest Dark”'],
    ['e_pyre', 5, 'tower_top', ['keeper'], [], 1, 40, 'خاکسترِ همراهان', 'Ash of Companions', 'کسی که ماند، بی‌صدا ماند.', 'The one who stayed, stayed silently.', 'پایانِ «خاکسترِ همراهان»', 'The ending “Ash of Companions”'],
    ['e_lone', 5, 'void', [], [], 0, 30, 'اخگرِ تنها', 'The Lone Ember', 'شب بسیار صبور است.', 'The night is very patient.', 'پایانِ «اخگرِ تنها»', 'The ending “The Lone Ember”'],
    ['e_sold', 4, 'guild_hall', ['sepehr'], [], 1, 40, 'نورِ فروخته', 'Light for Sale', 'حسابِ دقیق، بی‌هیچ بی‌رحمی.', 'Careful accounting, no cruelty.', 'پایانِ «نورِ فروخته»', 'The ending “Light for Sale”'],
    ['e_true', 5, 'dawn', [], ['simin', 'bahram', 'nasim', 'mahak'], 0, 90, 'تالارِ اخگرها', 'The Hall of Embers', 'هیچ‌کس تنها نماند.', 'No one stayed alone.', 'پایانِ پنهان', 'The hidden ending'],
    ['x_dog', 0, 'camp', [], ['zoghal'], 0, 75, 'دمِ تکان‌خورده', 'A Wagging Tail', 'ده بار نوازشش کردی.', 'You petted him ten times.', 'زغال را نوازش کن', 'Pet Zoghal'],
    ['x_yalda', 0, 'camp', [], [], 0, 95, 'شبِ یلدا', 'Yalda Night', 'بلندترین شب، کوچک‌ترین آتش.', 'The longest night, the smallest fire.', 'در شبِ یلدا بازی کن', 'Play on Yalda night'],
    ['x_fire', 0, 'bazaar_fire', [], [], 0, 90, 'پریدن از آتش', 'Leaping the Fire', 'سرخیِ تو از من، زردیِ من از تو.', 'Give me your red, take my yellow.', 'در هفته‌ی چهارشنبه‌سوری بازی کن', 'Play during Fire Wednesday week'],
    ['x_nowruz', 0, 'dawn', [], [], 0, 85, 'سالِ نو', 'A New Year', 'اخگری که با بهار آمد.', 'An ember that came with spring.', 'در نوروز بازی کن', 'Play during Nowruz']
  ];
  CARDS.forEach(function (c) {
    ST.cards[c[0]] = { id: c[0], act: c[1], bg: c[2], who: c[3], party: c[4], noyou: !!c[5], fl: c[6], fa: c[7], en: c[8], cfa: c[9], cen: c[10], hfa: c[11], hen: c[12] };
    ST.cardList.push(c[0]);
  });
  /* id, act, fa, en, text fa, text en */
  var CODEX = [
    ['ember_rules', 1, 'سه قانون', 'The Three Rules', 'شعله هر شب کم می‌شود. آنچه بسوزانی سیرش می‌کند و برنمی‌گردد. و قانونِ سوم را وقتی رسیدی می‌فهمی.', 'The flame shrinks every night. What you burn feeds it and never returns. The third rule you learn when you arrive.'],
    ['ember_notes', 1, 'دفترچه‌ی استاد', "The Master's Notebook", 'یادداشت‌هایی درباره‌ی اخگر: «شعله از دل می‌خورد، نه از هیزم.»', 'Notes on the ember: “The flame eats from the heart, not from the wood.”'],
    ['whisperers', 1, 'نجواگران', 'Whisperers', 'صدای کسانی که به شب سپرده شدند. نزدیک نمی‌شوند؛ فقط اسمت را صدا می‌کنند.', 'Voices of those given to the night. They never come close; they only call your name.'],
    ['guild_lamps', 1, 'چراغ‌های رام‌شده', 'Tamed Lamps', 'نورِ سفیدِ صنف: می‌درخشد و گرم نمی‌کند، چون از بیرون خریده شده.', "The Guild's white light: it shines but does not warm, because it was bought from outside."],
    ['watch', 1, 'چراغ‌بانان', 'The Lamp-Watch', 'نگهبانانِ شب‌های شهر. وقتی اولین چراغ مُرد، نیمی‌شان رفتند.', "Keepers of the city's nights. When the first lamp died, half of them left."],
    ['hounds', 1, 'سگ‌های شب', 'Night-hounds', 'از نور می‌گریزند، مگر نوری که از دلی آمده باشد.', 'They flee from light, unless it comes from a heart.'],
    ['ostad', 1, 'استاد کیومرث', 'Ostad Keyumars', 'چراغ‌سازِ پیر. چهل سال پیش اخگر را برد و بی‌دخترش برگشت.', 'The old lamp-maker. Forty years ago he carried the ember and came back without his daughter.'],
    ['bearers', 2, 'حامل‌ها', 'The Bearers', 'هر کس که اخگر را بالا برده، حامل بوده. هشت نفر. هیچ‌کدام برنگشتند.', 'Everyone who carried the ember up was a bearer. Eight of them. None returned.'],
    ['mirage', 2, 'سراب', 'Mirage', 'در دشتِ بی‌ستاره، امید هم سراب می‌شود.', 'On the starless plain even hope becomes a mirage.'],
    ['sandstorm', 2, 'طوفانِ شن', 'Sandstorm', 'سنگین‌تر از آنچه به نظر می‌رسد؛ شعله را به‌جای باد، با وزن خفه می‌کند.', 'Heavier than it seems; it smothers the flame by weight, not by wind.'],
    ['seller', 2, 'چراغ‌فروش', 'Lamp-Sellers', 'صنف فقط جرقه می‌خواهد؛ و بعد، هزار چراغِ روشن و هیچ دل.', 'The Guild wants only a spark; then a thousand lit lamps and no heart.'],
    ['herald', 2, 'پیکره‌ی شب', "The Night's Herald", 'می‌آید تا اسمِ اخگر را بگیرد. آنکه اسم را بدهد، شب را می‌پذیرد.', "He comes to take the ember's name. Whoever gives it accepts the night."],
    ['mahak_voice', 2, 'ترانه‌ای بی‌کلام', 'A Wordless Song', 'ماهک صدایی را می‌شنود که از برج می‌خواند. چراغِ بزرگ او را می‌خواند.', 'Mahak hears a voice singing from the tower. The Great Lantern is calling her.'],
    ['silence', 3, 'سکوت', 'Silence', 'در گردنه صدا نمی‌ماند. آنچه می‌ماند، تویی و نفس‌های کنارت.', 'In the pass no sound survives. What remains is you and the breathing beside you.'],
    ['statues', 3, 'هشت مجسمه', 'Eight Statues', 'هر مجسمه یک حامل است. چهره‌ها شبیه سفرکننده‌های امروزند.', 'Each statue is a bearer. Their faces resemble today\'s travelers.'],
    ['lantern_hunger', 3, 'گرسنگیِ چراغ', "The Lantern's Hunger", 'چراغِ بزرگ نمی‌میرد؛ گرسنه می‌شود.', 'The Great Lantern does not die; it gets hungry.'],
    ['wick', 3, 'فتیله', 'The Wick', 'چراغ شعله‌ی تازه می‌خواهد و شعله دلی. فتیله‌ی فعلی دخترِ استاد است.', "The lamp wants a new flame, and a flame wants a heart. The present wick is the master's daughter."],
    ['mahtab', 3, 'مهتاب', 'Mahtab', 'دخترِ کیومرث. خندید و بالا رفت.', "Keyumars' daughter. She laughed and went up."],
    ['avalanche', 3, 'بهمن', 'Avalanche', 'برفی که تصمیم گرفته بیفتد. کسی باید لحظه را نگه دارد.', 'Snow that has decided to fall. Someone must hold the moment.'],
    ['captain', 4, 'ناخدا', 'The Captain', 'زنی که کشتی‌اش راهی بی‌صنف به برج دارد، با یک قول.', 'A woman whose ship has a Guild-free route to the tower, for one promise.'],
    ['sepehr_story', 4, 'استاد سپهر', 'Master Sepehr', 'مردی که استادش را از دست داد و حالا همه‌چیز را حساب می‌کند.', 'A man who lost his own master and now counts everything.'],
    ['guild_truth', 4, 'حقیقتِ صنف', "The Guild's Truth", 'صنف نور نمی‌خرد؛ دل می‌خرد، و آن را «نور» می‌نامد.', 'The Guild does not buy light; it buys hearts and calls them “light”.'],
    ['thousand_fires', 5, 'هزار آتشِ کوچک', 'A Thousand Small Fires', 'اگر هر کس بخشی از نور را نگه دارد و هیچ‌کس همه‌اش را، چراغ گرسنه نمی‌ماند.', 'If everyone keeps a part of the light and no one all of it, the lamp does not go hungry.'],
    ['ash_end', 0, 'خاکستر', 'Ash', 'هر که شعله‌اش مُرد، به شب پیوست. این پایان نیست؛ تنها یک شب است.', 'Whoever\'s flame died joined the night. It is not the end; only a night.'],
    ['road_daily', 0, 'پیکِ روزانه', 'The Daily Dispatch', 'هر روز یک جاده‌ی تازه، برای همه یکی؛ شش گام تا خانه.', 'A new road every day, the same for everyone; six steps home.']
  ];
  CODEX.forEach(function (c) { ST.codex[c[0]] = { id: c[0], act: c[1], fa: c[2], en: c[3], tfa: c[4], ten: c[5] }; ST.codexList.push(c[0]); });
  L.artURL = function (id) {
    if (artCache[id]) return artCache[id];
    var c = ST.cards[id]; if (!c) return '';
    var cv = AK.Scene.snapshot({ bg: c.bg, who: c.who, party: c.party, you: 'ava', noyou: c.noyou && !c.party.length && !c.who.length ? true : false, flame: c.fl, tn: 0.3, flameId: AK.S ? AK.S.settings.flame : 'ember' });
    return (artCache[id] = cv.toDataURL());
  };
  L.clearArt = function () { artCache = {}; };
})(window.AK = window.AK || {});
