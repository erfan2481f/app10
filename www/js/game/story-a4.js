/* ACT 4 — Mist Harbor. The Guild's trade in light; Master Sepehr; the bridge between rescuing and selling. */
(function (AK) {
  'use strict';
  var ST = AK.story, S = ST.S, C = ST.C, K = ST.K;

  S('a4_open', 'harbor_fog', 0.3, '',
    'بندرِ مه. چراغ‌هایش همه روشن‌اند و هیچ‌کدام گرم نیست: نوری سفید، مصنوعی، مثل نگاهِ فروشنده. ~ مه تا زانو بالا آمده، و هرچه می‌شنوی، با کمی تأخیر به گوشت می‌رسد.',
    'Mist Harbor. Its lamps are all lit and none is warm: a white, artificial light, like a seller\'s glance. ~ The mist is knee-high, and everything you hear arrives a moment late.',
    [C('از میان بازارِ بندر عبور کن', 'Cross the harbor market', 'a4_market', 'd+1'), C('به‌جای آن، از کنار اسکله و در سایه برو', 'Go by the docks, in shadow', 'a4_dock', 'd+1')],
    { jr: ['به بندرِ مه رسیدی.', 'You reached Mist Harbor.'] });

  S('a4_market', 'harbor_dock', 0.4, 'seller',
    'فروشنده‌ها چراغ‌های رام‌شده‌شان را به رخ می‌کشند. بوی ماهی، نمک، و هیچ آتشی. ~ کسی بازویت را می‌گیرد: مردی با نشانِ صنف. «دوست من، فانوسِ طبیعی؟ چه گران!»',
    'Sellers flaunt their tamed lamps. The smell of fish, salt, and no fire. ~ Someone takes your arm: a man with the Guild\'s badge. “Friend, a natural lantern? How precious!”',
    [K('بگذار حرف بزند و پاسخ بده', 'Let him talk and answer him', 'tongue', 8, 'a4_market_ok', 'a4_market_bad', { tag: 'guild' }),
      C('نقاب روباه را بزن', 'Put on the fox mask', 'a4_market_ok', '', 'i:mask', { hide: true }),
      C('اخگر را زیر پتو پنهان کن و بدو', 'Hide the ember and run', 'a4_market_bad', 'fl-3')]);
  S('a4_market_ok', 'harbor_dock', 0.35, '',
    'از میان جمعیت می‌گذری، هر لحظه کمی کوچک‌تر. وقتی دور می‌شوی، مرد هنوز دارد لبخند می‌زند، به جایی که تو نبودی.',
    'You slip through the crowd, a little smaller each moment. When you are away the man is still smiling at the place where you are no longer.',
    'a4_sell_hint', { on: 'c:a4_market' });
  S('a4_market_bad', 'harbor_dock', 0.55, '',
    'مرد صدایش را بالا می‌برد: «این چراغ مالِ صنف است!» دو نفر دیگر پیدا می‌شوند. وقتی ول می‌کنند، بخشی از توشه‌ات را دارند، و همه‌ی دینارهایت را.',
    'The man raises his voice: “That lantern is the Guild\'s!” Two more appear. When they let go, they hold a share of your supplies, and all your dinars.',
    'a4_sell_hint', { on: 'su-2 dn-30 hp-4' });
  S('a4_dock', 'harbor_dock', 0.45, '',
    'اسکله‌ها خلوت‌اند. کشتی‌ها خوابیده‌اند، و مه روی عرشه‌هایشان جمع شده. ~ جایی، کسی بی‌صدا طناب می‌بافد؛ نه به قصد کار، به قصد هیچ.',
    'The docks are empty. Ships sleep, mist gathered on their decks. ~ Somewhere someone weaves rope without a sound; not for work, for nothing.',
    [K('پنهانی بگذر', 'Slip through unseen', 'hands', 7, 'a4_dock_ok', 'a4_dock_bad', { tag: 'guild' }),
      C('با نقاب یا ماهک بی‌سروصدا رد شو', 'Pass quietly, masked or with Mahak', 'a4_dock_ok', '', 'i:mask|p:mahak', { hide: true })]);
  S('a4_dock_ok', 'harbor_dock', 0.35, '',
    'بی‌صدا رد می‌شوی و، پشتِ یک انبار، لنگرِ کهنه‌ای می‌بینی با خطی که زیرش حک شده: «کاپیتان». ~ کسی از میان مه تماشایتان می‌کند؛ و بعد، لبخند می‌زند.',
    'You pass without a sound and behind a warehouse see an old anchor with a word carved under it: “Captain”. ~ Someone watches you through the mist; and then smiles.',
    'a4_sell_hint', { on: 'f+captain_seen' });
  S('a4_dock_bad', 'harbor_dock', 0.55, '',
    'تخته‌ای زیر پایت ناله می‌کند، صدایش در مه بلندتر از آن است که باید. چراغی گرد می‌شود و بر تو می‌افتد. ~ باید دوان دوان بروی.',
    'A board groans under your foot, louder in the mist than it should be. A lamp swings round and falls on you. ~ You have to run.',
    'a4_sell_hint', { on: 'fl-4 hp-4' });

  S('a4_sell_hint', 'harbor_dock', 0.5, 'captain',
    'در انتهای اسکله، زنی با کلاه ملوانی، مثل کسی که منتظر بوده، تکان می‌خورد. «شنیده‌ام اخگر داری. و شنیده‌ام صنف دنبالت است.» ~ نگاهش به فانوس: «من کشتی دارم. و راهی که به برج می‌رسد بی‌آنکه از شهر صنف بگذرد.»',
    'At the end of the dock a woman in a sailor\'s cap stirs, like someone who has been waiting. “I hear you carry an ember. And I hear the Guild is after you.” ~ Her eyes on the lantern: “I have a ship. And a route to the tower that avoids the Guild\'s town.”',
    [C('بپرس: «بهایش چیست؟»', 'Ask: “What does it cost?”', 'a4_captain_price'), C('نپذیر و راه خودت را برو', 'Decline and go your own way', 'a4_guildhall')],
    { on: 'cx:captain' });
  S('a4_captain_price', 'harbor_dock', 0.5, 'captain',
    '«سی دینار. و فقط یک قول: وقتی برگشتی، کسی را از یاد نبری.» ~ لبخند می‌زند. «بیشتر ملوان‌های من چیزی را از یاد برده‌اند که به آن برگشتند.»',
    '“Thirty dinars. And one promise only: when you return, forget no one.” ~ She smiles. “Most of my sailors have forgotten what they came back to.”',
    [C('بپرداز و سوار شو (۳۰ دینار−)', 'Pay and board (−30 dinar)', 'a4_ship', 'dn-30 f+ship', 'dn>=30', { hide: true }),
      C('«قول می‌دهم.» و سوار شو', '“I promise.” and board', 'a4_ship', 'f+ship f+promised_captain hp+3'),
      C('نپذیر', 'Decline', 'a4_guildhall')]);

  S('a4_ship', 'ship_storm', 0.75, 'captain',
    'کشتی از مه بیرون می‌زند و به دریایی که خودش ماه را ندارد. باد سیاه است. ~ ناخدا فرمان را رها نمی‌کند: «از اینجا تا تنگه، هر چه دیدید، حقیقت نیست مگر گوشتش گرم باشد.»',
    'The ship nudges out of the mist into a sea with no moon of its own. The wind is black. ~ The captain does not let go of the wheel: “From here to the strait, whatever you see is not true unless its flesh is warm.”',
    [K('کمکِ خدمه کن و بادبان را نگه دار', 'Help the crew hold the sails', 'hands', 8, 'a4_ship_ok', 'a4_ship_bad', { tag: 'terrain' }),
      K('در مه راه را برایش بخوان', 'Read the way through the mist for her', 'mind', 8, 'a4_ship_ok', 'a4_ship_bad', { tag: 'nav' })],
    { on: 'd+1 c:a4_ship' });
  S('a4_ship_ok', 'ship_storm', 0.45, 'captain',
    'تنگه‌ی سیاه را رد می‌کنید. ناخدا چیزی نمی‌گوید؛ فقط چشمانش پایین می‌افتند به فانوس و برمی‌گردند. ~ «اخگرِ زنده،» زیر لب. «بیست سال است ندیده بودم.»',
    'You pass the black strait. The captain says nothing; only her eyes drop to the lantern and return. ~ “A living ember,” she mutters. “I haven\'t seen one in twenty years.”',
    'a4_deck', { on: 'hp+6 fl+4' });
  S('a4_ship_bad', 'ship_storm', 0.7, 'captain',
    'موجی عرشه را می‌شوید. وقتی می‌گذرد، دو چیز کم داری. ناخدا فقط می‌گوید: «همه‌چیز را می‌شود دوباره ساخت، به‌جز زمان.»',
    'A wave washes the deck. When it passes, two things are gone. The captain only says: “Everything can be rebuilt but time.”',
    'a4_deck', { on: 'su-2 fl-5 hp-4' });

  /* ---------- the Guild hall ---------- */
  S('a4_guildhall', 'guild_hall', 0.55, 'sepehr',
    'تالارِ صنف: ستون‌های سیاه، آینه‌های آویخته، و چراغ‌هایی که نورشان پیش از آنکه به پوست برسد می‌میرد. ~ مردی با ردای سرخ از پشتِ میز بلند می‌شود. «استاد سپهر،» می‌گوید، «و تو باید همان باشی که مرا به یاد استادش می‌اندازد.»',
    'The Guild hall: black columns, hanging mirrors, and lamps whose light dies before it reaches the skin. ~ A man in a red robe rises from behind a desk. “Master Sepehr,” he says, “and you must be the one who reminds me of his own master.”',
    [C('بنشین و گوش کن', 'Sit and listen', 'a4_deck', 'hp-2'), C('پیشنهادش را رد کن و برو', 'Refuse his offer and go', 'a4_deck', 'fl-4 f+guild_enemy', '', { hide: true })],
    { on: 'cx:sepehr_story c:a4_guild' });

  /* ---------- the deck: Sepehr's card game ---------- */
  S('a4_deck', 'guild_hall', 0.7, 'sepehr',
    'سپهر یک دسته کارت پخش می‌کند: «پنج شرط. هرکدام را بپذیری، یک چیز می‌گیری و یک چیز می‌دهی. بازی نیست؛ حسابِ یک دکان است.» ~ نگاهش به فانوس: «و در آخر، من یک پیشنهاد دارم.»',
    'Sepehr fans out a deck of cards: “Five wagers. Accept any, and you take one thing and give one thing. It is no game; it is a shopkeeper\'s accounts.” ~ His gaze on the lantern: “And at the end, I will have an offer.”',
    [K('قمار اول: پیش‌دستی کن', 'Wager one: act first', 'tongue', 7, 'a4_deck2', 'a4_deck2', { tag: 'guild', eok: 'dn+30', eno: 'dn-20 hp-3' }),
      C('رد کن و دوباره بنشین', 'Decline and sit again', 'a4_deck2', 'hp+1')],
    { big: true });
  S('a4_deck2', 'guild_hall', 0.75, 'sepehr',
    '«قمار دوم: آنچه برایت عزیز است و نمی‌دانی…» سپهر دو کارت را برمی‌گرداند: یکی چهره‌ی دخترکی، یکی نقشِ کاروانی که در دشت از میان رفته. ~ «کدام را از یاد می‌بری؟»',
    '“Wager two: what is dear to you and you do not know...” Sepehr turns two cards: one a little girl\'s face, one the map of a caravan lost in the plain. ~ “Which will you forget?”',
    [C('دختر را نگه دار، کاروان را فراموش کن', 'Keep the girl, forget the caravan', 'a4_deck3', 'hp+3 f+kept_girl'), C('کاروان را نگه دار، دختر را فراموش کن', 'Keep the caravan, forget the girl', 'a4_deck3', 'hp-6 dn+30'),
      C('هر دو را در دست بگیر (۱۰ شعله−)', 'Hold both (−10 flame)', 'a4_deck3', 'fl-10 hp+6')]);
  S('a4_deck3', 'guild_hall', 0.8, 'sepehr',
    '«قمار سوم: برای راهِ پیش رو، شعله‌ات را به من بسپار. فقط برای یک شب.» ~ دستش را روی فانوس نمی‌گذارد، فقط نزدیک نگه می‌دارد، مثل کسی که می‌داند نیازی به لمس نیست. «ناگزیر خواهی بود که برگردی.»',
    '“Wager three: lend me your flame for the road ahead. For one night only.” ~ He does not lay his hand on the lantern, only holds it near, like a man who knows touch is unnecessary. “You will have no choice but to return.”',
    [C('نه', 'No', 'a4_deck4', 'hp+3'), C('بله (۲۰ شعله−، ۵۰ دینار+)', 'Yes (−20 flame, +50 dinar)', 'a4_deck4', 'fl-20 dn+50 f+lent_flame'),
      K('وانمود کن بله می‌گویی', 'Pretend to say yes', 'tongue', 9, 'a4_deck4', 'a4_deck4', { tag: 'guild', eok: 'dn+50 hp+3', eno: 'fl-8 hp-4' })]);
  S('a4_deck4', 'guild_hall', 0.85, 'sepehr',
    '«قمار چهارم: همراهانت.» نگاه آرام و مهربانش یکی‌یکی روی آنها می‌گردد. «هر کدام قیمتی دارند. من فقط بالاترین قیمت را می‌پردازم.» ~ آن‌ها را نگاه می‌کنی. بعضی‌شان نگاه نمی‌کنند.',
    '“Wager four: your companions.” His calm, kind gaze turns on each of them. “Each has a price. I only pay the highest.” ~ You look at them. Some do not look back.',
    [C('رد کن: «آنها همراه‌اند، نه کالا.»', 'Refuse: “They are companions, not goods.”', 'a4_deck5', 'hp+5 r:simin+1 r:nasim+1 r:mahak+1 r:bahram+1'),
      C('بپرس چه قیمتی می‌دهد (۳۰۰ دینار برای هر کدام)', 'Ask his price (300 dinar each)', 'a4_sold_comp', 'dn+300', 'pn>=1', { hide: true })]);
  S('a4_sold_comp', 'guild_hall', 0.9, 'sepehr',
    'کسی را که انتخاب می‌کنی، با آرامش دست می‌دهد و می‌رود. ~ و یک لحظه، لبخند سپهر بزرگ می‌شود، مثل پرده‌ای که کنار برود. ^دینارها در کیسه‌ات سنگین‌اند.',
    'The one you choose offers a calm hand and goes. ~ And for a moment Sepehr\'s smile widens, like a curtain drawn aside. ^The dinars in your purse are heavy.',
    'a4_deck5', { on: 'hp-18 f+sold_comp r:simin-2 r:nasim-2 r:mahak-2 r:bahram-2 x:simin',
      tx: [{ r: '!p:simin', fa: '(او را چنان آرام فروخته‌ای که حتی خودت نشنیدی.)', en: '(You sold them so quietly even you did not hear it.)' }],
      jr: ['یکی از همراهانت را به صنف فروختی.', 'You sold one of your companions to the Guild.'] });
  S('a4_deck5', 'guild_hall', 0.9, 'sepehr',
    '«قمار پنجم، و آخر: پیشنهادِ من.» سپهر کارتی سفید برمی‌گرداند. «فانوس را به من بده. من آن را به هزار جا تقسیم می‌کنم و هر هزار، روشن می‌مانند. و تو… آزادی. بی‌بار.» ~ در لحنش چیزی از وفاداری‌ست؛ شاید به استادی که او نیز از دست داده.',
    '“Wager five, and last: my offer.” Sepehr turns a white card. “Give me the lantern. I will divide it into a thousand and all thousand will stay lit. And you... are free. Unburdened.” ~ In his tone there is something like loyalty; perhaps to a master he also lost.',
    [C('رد کن و بایست', 'Refuse and stand', 'a4_deck_win', '', '', {}),
      C('«بگیر.» (فانوس را بفروش)', '“Take it.” (Sell the lantern)', 'a4_sell', ''),
      K('او را با حقیقت بشکن', 'Break him with the truth', 'mind', 9, 'a4_deck_win', 'a4_deck_win', { tag: 'lore', r: 'f:truth|cx:wick', hide: true, eok: 'hp+8 f+sepehr_turned', eno: 'hp-3' })],
    { big: true });
  S('a4_deck_win', 'guild_hall', 0.5, 'sepehr',
    'سپهر سر تکان می‌دهد؛ تأسف نیست، احترامی‌ست که از دشمن می‌گیری. «پس برو. ولی بدان، {n}: آنجا فقط یک نفر بالا می‌رود.» ~ چیزی در آینه‌های آویخته می‌لرزد.',
    'Sepehr nods; not regret, but the respect one gives an enemy. “Then go. But know, {n}: only one person goes up.” ~ Something in the hanging mirrors trembles.',
    'a4_harbor_end', { on: 'c:a4_deck cx:guild_truth' });
  S('a4_sell', 'guild_hall', 0.9, 'sepehr',
    'وقتی فانوس را به دستش می‌دهی، هیچ بی‌رحمی نیست؛ فقط حسابِ دقیق. ~ پس از آن، نه اخگری‌ست، نه بار. ^و تو آزادی؛ از هر چیزی که بود.',
    'When you hand him the lantern there is no cruelty; only careful accounting. ~ After that, there is no ember, no burden. ^And you are free; of everything that was.',
    null, { end: 'sold', on: 'sc+10', jr: ['فانوس را به صنف فروختی.', 'You sold the lantern to the Guild.'] });

  S('a4_harbor_end', 'harbor_fog', 0.3, '',
    'بندر را پشت سر می‌گذاری. هرچه دورتر می‌شوی، چراغ‌های سفید کمتر می‌شوند و مه آرام‌تر. ~ و جایی در تاریکی، برجی با نوری بی‌رحم و بی‌دریغ. ~ پایانِ بندرِ مه.',
    'You leave the harbor behind. The farther you go the fewer white lamps there are, and the calmer the mist. ~ And somewhere in the dark, a tower with a light both merciless and generous. ~ The end of Mist Harbor.',
    'a5_open', { actEnd: 4, on: 'd+1' });
  S('a4_ash', 'harbor_fog', 0.6, '',
    'مه شعله را در آغوش می‌گیرد، مثل کسی که خسته را بخواباند. ~ و چراغ‌های سفیدِ بندر، یکی‌یکی روشن می‌مانند، بی‌اعتنا.',
    'The mist takes the flame in its arms like someone laying down a tired child. ~ And the harbor\'s white lamps stay lit, one by one, indifferent.',
    null, { end: 'ash4' });
})(window.AK = window.AK || {});
