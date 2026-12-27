/* ACT 2 — The Starless Plain. Thirst, a dead bearer's notebook, the Guild's lamp-seller, a storm, and the Night's Herald. */
(function (AK) {
  'use strict';
  var ST = AK.story, S = ST.S, C = ST.C, K = ST.K;

  S('a2_open', 'dunes', 0.25, '',
    'دشتِ بی‌ستاره. جز شن و باد و آسمانی که انگار کسی ستاره‌هایش را یکی‌یکی چیده و برده، هیچ نیست. ~ شعله‌ی فانوس تنها نقطه‌ی روشن تا افق است، و هر قدمِ بی‌هدف از آن کم می‌کند.',
    'The Starless Plain. Nothing but sand, wind, and a sky from which someone has picked the stars one by one. ~ The lantern\'s flame is the only bright thing to the horizon, and every aimless step takes some of it.',
    [C('رد کاروان‌ها را دنبال کن (دو روز، امن‌تر)', 'Follow the old caravan track (2 days, safer)', 'a2_track', 'd+2'), C('از میان تپه‌ها بزن (یک روز، خطرناک‌تر)', 'Cut across the dunes (1 day, riskier)', 'a2_dunes', 'd+1')],
    { jr: ['وارد دشتِ بی‌ستاره شدی.', 'You entered the Starless Plain.'] });

  /* ---------- the old track ---------- */
  S('a2_track', 'dunes', 0.35, '',
    'ردِ چرخ‌ها در شن هنوز پیداست، انگار کاروانی دیروز از اینجا گذشته. ولی باد، دیروز را سال‌ها پیش خورده. ~ پشتِ یک تپه چیزی می‌درخشد: گاری‌ای چپ‌شده، و کنارش فانوسی خاموش.',
    'Wheel ruts still show in the sand, as if a caravan passed yesterday. But the wind ate yesterday years ago. ~ Behind a dune something gleams: a wagon on its side, and beside it a dead lantern.',
    'a2_wreck');

  S('a2_wreck', 'ruins', 0.5, '',
    'اسکلت‌ها دور فانوسی خاموش حلقه زده‌اند، همه سر به‌سوی برج. هرکدام کیسه‌ای دارند و هیچ‌کدام غذا. ~ کنار فانوس دفترچه‌ای چرمی افتاده. آخرین صفحه‌اش: «فکر می‌کردم می‌دانم بها چیست.»',
    'Skeletons ring a dead lantern, all with their heads turned toward the tower. Each carries a pouch; none carries food. ~ A leather notebook lies by the lantern. Its last page: “I thought I knew the price.”',
    [K('دفترچه را بخوان و رمزش را بگشا', 'Read the notebook and break its cipher', 'mind', 8, 'a2_wreck_lore', 'a2_wreck_dud', { tag: 'lore' }),
      C('کیسه‌ها را بگرد؛ غذا و دینار', 'Search the pouches for food and coin', 'a2_wreck_loot', 'su+3 dn+25 hp-6'),
      C('چوبِ گاری را بسوزان تا شعله سیر شود', 'Burn the wagon timber to feed the flame', 'a2_wreck_burn', 'fl+10'),
      C('چیزی را لمس نکن و بگذر', 'Touch nothing and walk on', 'a2_camp1', 'hp+2')]);

  S('a2_wreck_lore', 'ruins', 0.55, '',
    'هر صفحه به یک نفر می‌رسد: همه‌شان «حامل» بوده‌اند. هرکدام رسیده و هیچ‌کدام برنگشته. ~ تکه‌آینه‌ای در جلد دوخته‌اند. وقتی بیرونش می‌کشی، لحظه‌ای چهره‌ات در آن، چهره‌ی کسِ دیگری‌ست.',
    'Every page leads to a person: all of them were bearers. Each arrived; none returned. ~ A mirror shard is sewn into the cover. When you draw it out, for one instant your face in it is someone else\'s.',
    'a2_camp1', { on: 'i+mirror f+knows_cycle cx:bearers c:a2_wreck hp-4' });
  S('a2_wreck_dud', 'ruins', 0.5, '',
    'حروف در چشمت می‌رقصند. شاید رمزی در کار نیست؛ فقط ناامیدیِ یک نفر است، با خطی که دیگر خوانده نمی‌شود.',
    'The letters dance. Perhaps there is no cipher at all; only one person\'s despair, in a hand that can no longer be read.',
    'a2_camp1', { on: 'hp-4' });
  S('a2_wreck_loot', 'ruins', 0.5, '',
    'کیسه‌ها سبک‌اند. غذایی که پیدا می‌کنی شاید چهل سال پیش نان بوده. ~ بعضی از همراهانت رو برمی‌گردانند، و هیچ‌کس چیزی نمی‌گوید.',
    'The pouches are light. The food you find may have been bread forty years ago. ~ Some of your companions turn away, and nobody says a word.',
    'a2_camp1', { on: 'r:bahram-1 r:nasim-1' });
  S('a2_wreck_burn', 'ruins', 0.5, '',
    'گاری آتش می‌گیرد، سریع و بی‌صدا، انگار از هزار سال انتظار برای این لحظه خسته بود. شعله‌ی فانوس بزرگ می‌شود؛ و جایی در تاریکی، چیزی آه می‌کشد.',
    'The wagon catches fast and silent, as if weary of a thousand years of waiting for this. The lantern\'s flame swells; and somewhere in the dark, something sighs.',
    'a2_camp1', { on: 'f+burned_wagon' });

  /* ---------- the open dunes ---------- */
  S('a2_dunes', 'dunes', 0.45, '',
    'بالای تپه‌ها شن موج‌موج و بی‌پایان است. گرما نیست؛ سرمای خشکی‌ست که نفس را می‌دزدد. ~ و دورتر، چیزی می‌درخشد: آب؟ درخت؟ چراغ؟',
    'Above the dunes the sand rolls on without end. It is not heat; it is a dry cold that steals breath. ~ And farther off, something gleams: water? a tree? a lamp?',
    'a2_mirage');
  S('a2_mirage', 'dunes', 0.5, '',
    'نخلستانی کوچک و آبی که زیر نورِ اخگر موج می‌زند. ~ همه‌ی جان‌ات می‌خواهد بدوی. و یک چیز آرام می‌گوید: «خیلی خوب است که راست باشد.»',
    'A small grove and water shivering in the ember\'s light. ~ Everything in you wants to run. And one quiet thing says: “It is too good to be true.”',
    [K('بیشتر نگاه کن؛ ببین چه چیزی درست نیست', 'Look closer; find what is wrong', 'mind', 7, 'a2_mirage_ok', 'a2_mirage_bad', { tag: 'nav' }),
      C('اخگر را به‌سویش ببر؛ سراب جلوی نور تاب نمی‌آورد', 'Hold the ember toward it; mirages hate light', 'a2_mirage_ok', 'fl-4'),
      C('برو؛ شاید آب باشد', 'Go; it might be water', 'a2_mirage_bad')]);
  S('a2_mirage_ok', 'dunes', 0.4, '',
    'نخلستان مثل بخارِ چای می‌پرد. پشتش، فقط یک تپه‌ی خالی. ~ اما در شن ردِ پایی تازه می‌بینی: کوچک، برهنه، و رو به برج.',
    'The grove lifts away like tea-steam. Behind it, only an empty dune. ~ But in the sand you see a fresh track: small, bare, and pointing at the tower.',
    'a2_camp1', { on: 'c:a2_mirage cx:mirage' });
  S('a2_mirage_bad', 'dunes', 0.55, '',
    'یک ساعت دنبال آب می‌دوی. وقتی سراب می‌پرد، مشک‌ها خالی‌ترند و پاها سنگین‌تر. ~ و تنها صدا، خنده‌ی خشکِ باد است.',
    'For an hour you chase water. When the mirage lifts, the skins are emptier and the legs heavier. ~ The only sound is the wind\'s dry laughter.',
    'a2_camp1', { on: 'su-3 hp-7 fl-3', tx: [{ r: 'p:mahak', fa: 'ماهک آرام می‌گوید: «گفتم.»', en: 'Mahak says quietly: “I told you.”' }] });

  /* ---------- the first night on the plain ---------- */
  S('a2_camp1', 'camp', 0.2, '',
    'اولین شب در دشت. آتش از چند خرده‌چوب است و کوچک. هر کس می‌داند هرچه امشب بگوید، فردا زنده است. ~ با که حرف می‌زنی؟',
    'The first night on the plain. The fire is a few scraps of wood. Everyone knows what is said tonight survives till tomorrow. ~ Whom do you talk to?',
    [C('با بهرام', 'Bahram', 'a2_talk_bahram', 'd+1', 'p:bahram', { hide: true }), C('با نسیم', 'Nasim', 'a2_talk_nasim', 'd+1', 'p:nasim', { hide: true }),
      C('با ماهک', 'Mahak', 'a2_talk_mahak', 'd+1', 'p:mahak', { hide: true }), C('با سیمین', 'Simin', 'a2_talk_simin', 'd+1', 'p:simin', { hide: true }),
      K('دنبال غذا بگرد', 'Forage for food', 'mind', 6, 'a2_oasis', 'a2_oasis', { tag: 'nav', e: 'd+1', eok: 'su+3', eno: 'su+1 hp-2' }),
      C('تنها بمان و آتش را نگه دار', 'Stay alone and tend the fire', 'a2_oasis', 'd+1 fl+3 hp+2')],
    { ck: true, camp: true, tx: [{ r: 'p:zoghal', fa: 'زغال خودش را دور فانوس جمع کرده است، انگار می‌خواهد شعله را نگه دارد.', en: 'Zoghal curls around the lantern as if to hold the flame in place.' }] });
  S('a2_talk_bahram', 'camp', 0.25, 'bahram',
    '«شبی که اولین چراغ مُرد، من دیده‌بانِ برج بودم. رفتم نان بخورم. فقط یک ساعت.» ~ به آتش نگاه می‌کند. «از آن‌شب هیچ چراغی را از چشم نینداخته‌ام.»',
    '“The night the first lamp died, I was on the watchtower. I went to eat. One hour only.” ~ He looks into the fire. “Since then I have not taken my eyes off a single lamp.”',
    'a2_oasis', { on: 'r:bahram+1 f+bahram_story c:a2_bahram hp+3' });
  S('a2_talk_nasim', 'camp', 0.25, 'nasim',
    '«برادرم هشت سال پیش با یک فانوس رفت. نامه‌ای نفرستاد.» ~ دکمه‌ی آستینش را می‌پیچاند. «اگر به برج برسیم… می‌خواهم اسمش را بپرسم.»',
    '“My brother went eight years ago with a lantern. He never sent a letter.” ~ She twists her cuff button. “If we reach the tower... I want to ask for his name.”',
    'a2_oasis', { on: 'r:nasim+1 f+nasim_brother hp+3' });
  S('a2_talk_mahak', 'camp', 0.3, 'mahak',
    'ماهک چشمانش را می‌بندد. «یک نفر آنجا می‌خواند. ترانه‌ای که کلمه ندارد. می‌خواهد من بیایم. ولی نمی‌خواهم تنها بروم.» ~ دستت را می‌گیرد.',
    'Mahak closes her eyes. “Someone is singing up there. A song without words. They want me to come. But I don\'t want to go alone.” ~ She takes your hand.',
    'a2_oasis', { on: 'r:mahak+1 f+mahak_calls hp+2 cx:mahak_voice' });
  S('a2_talk_simin', 'camp', 0.25, 'simin',
    'سیمین نان را بین انگشتانش می‌چرخاند. «بدهکارم. به کسی که اسمش را نمی‌گویم.» ~ لبخند می‌زند، کج. «ولی این‌جا، دارم یاد می‌گیرم چیزی را برای کسی نگه دارم.»',
    'Simin turns the bread between her fingers. “I owe someone. I won\'t say who.” ~ She smiles, crooked. “But here I am learning to hold something for somebody.”',
    'a2_oasis', { on: 'r:simin+1 f+simin_owes hp+3' });

  /* ---------- the lamp-seller ---------- */
  S('a2_oasis', 'oasis', 0.35, 'seller',
    'واحه‌ای کوچک با چند چادر و فانوس‌هایی که همه روشن‌اند، بی‌هیچ‌چیز برای سوختن؛ نوری سرد و سفید. ~ مردی با عبایی براق: «چراغ رام‌شده! بی‌روغن، بی‌ترس، تا ابد!» نشانِ صنف روی سینه‌اش است.',
    'A small oasis with a few tents and lanterns all lit, with nothing burning inside; a cold, white light. ~ A man in a glossy cloak: “Tamed lamps! No oil, no fear, forever!” The Guild badge is on his chest.',
    [C('روغن بخر (بیست‌وپنج دینار)', 'Buy oil (25 dinar)', 'a2_oasis', 'dn-25 i+oil', 'dn>=25', { hide: true }),
      C('نان بخر (ده دینار)', 'Buy bread (10 dinar)', 'a2_oasis', 'dn-10 i+bread', 'dn>=10', { hide: true }),
      C('درباره‌ی چراغ‌هایش بپرس', 'Ask about his lamps', 'a2_seller_talk'), C('بی‌اعتنا بگذر', 'Walk past', 'a2_storm_warn')],
    { tx: [{ r: 'p:simin', fa: 'سیمین پشتِ تو می‌خزد. مرد را می‌شناسد، و نمی‌خواهد دیده شود.', en: 'Simin slips behind you. She knows the man, and does not want to be seen.' }] });
  S('a2_seller_talk', 'oasis', 0.45, 'seller',
    '«رام‌شده‌اند،» مرد می‌گوید. «شعله‌ی طبیعی از خودت می‌خورد. این فقط می‌درخشد. و صنف می‌داند چطور از بیرون نور بخرد.» ~ نگاهش روی فانوس تو می‌ماند؛ نه نگاهِ تجارت، نگاهِ گرسنگی.',
    '“They are tamed,” the man says. “A natural flame eats from you. This only shines. And the Guild knows how to buy light from outside.” ~ His eyes rest on your lantern; not a trader\'s look, a hungry one.',
    [C('«اخگر فروشی نیست.»', '“The ember is not for sale.”', 'a2_storm_warn', 'hp+2 f+refused_seller'), C('بپرس: «تو چه می‌خواهی؟»', 'Ask: “What do you want?”', 'a2_seller_offer')],
    { on: 'c:a2_seller cx:seller' });
  S('a2_seller_offer', 'oasis', 0.6, 'seller',
    '«فقط یک جرقه. از اخگرِ مادر. ما از آن هزار چراغ می‌سازیم، و تو، چراغی که هرگز نمی‌میرد.» ~ می‌خندد، گرم. «و اگر کودکی داری که صدای چراغِ بزرگ را می‌شنود… صنف برایش مدرسه‌ای گرم دارد.»',
    '“Only one spark. From the mother ember. We make a thousand lamps of it, and you get a lamp that never dies.” ~ He laughs, warmly. “And if you have a child who hears the Great Lantern... the Guild has a warm school for her.”',
    [C('رد کن', 'Refuse', 'a2_storm_warn', 'hp+3 f+refused_seller'),
      C('یک جرقه بده (۲۰ شعله−، ۱۰۰ دینار+)', 'Give one spark (−20 flame, +100 dinar)', 'a2_storm_warn', 'fl-20 dn+100 f+gave_spark'),
      C('«ماهک را ببر.»', '“Take Mahak.”', 'a2_sold_mahak', '', 'p:mahak', { hide: true })]);
  S('a2_sold_mahak', 'oasis', 0.75, 'seller',
    'ماهک برنمی‌گردد که نگاه کند. یک‌بار هم دستش را از دست مرد بیرون نمی‌کشد؛ فقط انگار چیزی در او خاموش شده است. ~ آن شب هیچ‌کس با تو حرف نمی‌زند. ^و کیسه‌ات سنگین است.',
    'Mahak does not turn to look. She does not once pull her hand from the man\'s; it is only as if something in her has gone out. ~ That night no one speaks to you. ^And your purse is heavy.',
    'a2_storm_warn', { on: 'p-mahak dn+200 hp-15 f+sold_mahak r:simin-2 r:bahram-2 r:nasim-2', jr: ['ماهک را به صنف دادی. هیچ‌کس نگاهت نمی‌کند.', 'You gave Mahak to the Guild. No one will meet your eyes.'] });

  /* ---------- the storm ---------- */
  S('a2_storm_warn', 'dunes', 0.6, '',
    'آسمان که ستاره نداشت، حالا حتی تاریکیِ ساده هم نیست؛ دیواری سیاه از غرب نزدیک می‌شود، و شن زمزمه می‌کند. ~ هنوز کمی وقت مانده.',
    'The sky that had no stars is no longer even a plain dark; a black wall approaches from the west and the sand begins to whisper. ~ There is still a little time.',
    [C('با طناب یا پتو پناهگاهی بساز', 'Build a shelter with rope or blanket', 'a2_storm', 'f+shelter', 'i:rope|i:blanket', { hide: true }),
      C('پشت یک تپه جمع شوید و شعله را بپوشان (۴ شعله−)', 'Huddle behind a dune and cover the flame (−4 flame)', 'a2_storm', 'fl-4 f+covered'),
      C('جلوتر برو؛ شاید جا بزنی', 'Push on; you might outrun it', 'a2_storm', 'hp-3')], { on: 'd+1' });
  S('a2_storm', 'plain_storm', 0.8, '',
    'طوفان که می‌رسد صدا ندارد؛ فقط وزنِ شن روی سینه‌ات. شعله به خود می‌پیچد و تو فانوس را در آغوش می‌گیری، مثل کسی که کودکی را از سیل نگه دارد.',
    'When the storm arrives it makes no sound; only the weight of sand on your chest. The flame curls in on itself and you hold the lantern like someone holding a child against a flood.',
    [K('با تمام‌قوا فانوس را نگه دار', 'Hold the lantern with everything you have', 'hands', 8, 'a2_storm_ok', 'a2_storm_bad', { tag: 'terrain' }),
      K('در پناهگاه صبر کن', 'Wait it out in your shelter', 'hands', 6, 'a2_storm_ok', 'a2_storm_bad', { tag: 'terrain', r: 'f:shelter', hide: true }),
      C('اخگر را به فریادی از نور تبدیل کن (۱۰ شعله−)', 'Flare the ember into a scream of light (−10 flame)', 'a2_storm_ok', 'fl-10')]);
  S('a2_storm_ok', 'plain_storm', 0.5, '',
    'ساعت‌ها بعد طوفان فروکش می‌کند و تو هنوز شعله را در آغوش داری. اطراف، شن ریخته؛ ولی همه هستند.',
    'Hours later the storm subsides and you still hold the flame. Sand lies heaped all around; but everyone is here.',
    'a2_herald_omen', { on: 'c:a2_storm cx:sandstorm fl-2' });
  S('a2_storm_bad', 'plain_storm', 0.6, '',
    'طوفان چیزی از تو برمی‌دارد: کیسه‌ات، شاید، و بخشی از آرامش. وقتی فروکش می‌کند، دو چیز کم داری و نفس‌هایتان کوتاه‌تر است.',
    'The storm takes something from you: your purse, perhaps, and a share of calm. When it subsides you are two things short and everyone\'s breath is shorter.',
    'a2_herald_omen', { on: 'su-3 hp-8 fl-5 dn-15' });

  /* ---------- the Night's Herald ---------- */
  S('a2_herald_omen', 'plain_storm', 0.85, '',
    'دور، شن بالا می‌آید، آرام و بی‌صدا، مثل قامتی که از زمین برمی‌خیزد. ~ باد می‌خوابد. همه‌چیز می‌ایستد، حتی شعله. ~ «او می‌آید،» کسی زیر لب می‌گوید، شاید خودت: «پیکره‌ی شب.»',
    'Far off the sand rises, slowly and without a sound, like a figure lifting from the ground. ~ The wind dies. Everything stops, even the flame. ~ “He is coming,” someone murmurs, perhaps you: “the Night\'s Herald.”',
    'a2_herald', { tx: [{ r: 'p:mahak', fa: 'ماهک دستت را می‌فشارد. «اسمِ اخگر را می‌خواهد. نده.»', en: 'Mahak squeezes your hand. “He wants the ember\'s name. Don\'t give it.”' }] });
  S('a2_herald', 'plain_storm', 0.95, 'herald',
    'او از تپه‌ها بلندتر است؛ بی‌چهره، با دو چراغِ خاموش به‌جای چشم. وقتی حرف می‌زند، صدا از شن می‌آید: «اسمِ اخگر را به من بده، و شب بی‌درد می‌گذرد.» ~ همراهانت یخ زده‌اند. ^باید جواب بدهی.',
    'He is taller than the dunes; faceless, with two dead lamps for eyes. When he speaks the voice comes out of the sand: “Give me the ember\'s name and the night will pass painlessly.” ~ Your companions have frozen. ^You must answer.',
    [K('رو‌به‌رو شو: «اسمش شعله است.»', 'Face him: “Its name is flame.”', 'heart', 10, 'a2_herald_win', 'a2_herald_hurt', { tag: 'creature' }),
      K('با دانش گیجش کن', 'Confound him with lore', 'mind', 9, 'a2_herald_win', 'a2_herald_hurt', { tag: 'lore', r: 'f:knows_cycle|cx:bearers', hide: true }),
      C('لالاییِ بازار را بخوان', 'Sing the bazaar\'s lullaby', 'a2_herald_calm', '', 't:singer|i:flute', { hide: true }),
      C('همه‌چیز را نشانش بده (۲۰ شعله−)', 'Show him everything (−20 flame)', 'a2_herald_win', 'fl-20'),
      C('زغال را رها کن تا حواسش را پرت کند', 'Let Zoghal go to draw him off', 'a2_herald_dog', 'x:zoghal hp-14', 'p:zoghal', { hide: true })],
    { big: true });
  S('a2_herald_hurt', 'plain_storm', 0.95, 'herald',
    'دست دراز می‌کند و ریشه‌ی چیزی در تو را لمس می‌کند: امیدت را. ~ زانو می‌زنی. باید همین حالا کاری بکنی.',
    'He reaches out and touches the root of something in you: your hope. ~ You sink to your knees. You must act now.',
    [K('بلند شو؛ آخرین نیرویت را بیاور', 'Rise; call up the last of your strength', 'heart', 9, 'a2_herald_win', 'a2_herald_cost', { tag: 'creature' }),
      C('شعله را فدا کن (۲۵ شعله−)', 'Let the lantern burn bright (−25 flame)', 'a2_herald_win', 'fl-25')],
    { on: 'hp-12 fl-6' });
  S('a2_herald_cost', 'plain_storm', 0.95, 'herald',
    'دیگر چیزی برای نگه‌داشتن نمانده، جز آنچه به آن عادت کرده‌ای. ~ پیکره منتظر است؛ و می‌داند که یکی‌تان باید بهایش را بدهد.',
    'There is nothing left to hold but what you have grown used to. ~ The Herald waits; and he knows one of you must pay.',
    [C('شعله را رها کن (۲۵ شعله−)', 'Give the flame (−25 flame)', 'a2_herald_win', 'fl-25'), C('زغال را رها کن', 'Let Zoghal go', 'a2_herald_dog', 'x:zoghal hp-14', 'p:zoghal', { hide: true })]);
  S('a2_herald_dog', 'plain_storm', 0.95, 'herald',
    'زغال، که برای اولین‌بار از تو نگاه برنمی‌دارد، بی‌صدا می‌رود. پیکره او را می‌بلعد و برای یک لحظه، فقط یک لحظه، چشم‌هایش چراغ می‌شوند. ~ ^و بعد هیچ.',
    'Zoghal, who for the first time does not look away from you, goes without a sound. The Herald swallows him and for one moment, only one, its eyes become lamps. ~ ^And then nothing.',
    'a2_herald_win', { jr: ['زغال خودش را فدا کرد تا پیکره‌ی شب برود.', 'Zoghal gave himself so the Herald would leave.'] });
  S('a2_herald_calm', 'plain_storm', 0.4, 'herald',
    'لالایی از گلویت بیرون می‌آید، ناجور و گرم. پیکره سر خم می‌کند؛ چراغ‌های چشمش یکی‌یکی روشن می‌شوند و بعد خاموش، مثل کودکی که خوابش می‌برد. ~ و می‌رود، بی‌آنکه چیزی بخواهد.',
    'The lullaby leaves your throat, rough and warm. The Herald bows; the lamps of his eyes light one by one and then go out, like a child falling asleep. ~ And he leaves without taking anything.',
    'a2_camp2', { on: 'hp+10 c:a2_herald cx:herald r:mahak+1', jr: ['پیکره‌ی شب را با لالایی خواباندی.', 'You sang the Night\'s Herald to sleep.'] });
  S('a2_herald_win', 'plain_storm', 0.5, '',
    'پیکره از هم می‌پاشد، یک‌باره، مثل کوهی از شن که باد برداشته. ~ در سکوتی که می‌ماند، ستاره‌ای نیست؛ ولی تو شعله داری.',
    'The Herald comes apart all at once, like a mountain of sand lifted by the wind. ~ In the silence that remains there are no stars; but you have a flame.',
    'a2_camp2', { on: 'c:a2_herald cx:herald', tx: [{ r: 'x:zoghal', fa: 'جای زغال کنار فانوس خالی است. هیچ‌کس نمی‌نشیند آنجا.', en: 'Zoghal\'s place beside the lantern is empty. No one sits there.' }], jr: ['از پیکره‌ی شب گذشتی.', 'You passed the Night\'s Herald.'] });

  S('a2_camp2', 'camp', 0.15, '',
    'آتشِ دومِ دشت، کوچک‌تر از اولی و گرم‌تر. بعضی‌ها بی‌صدا نان می‌خورند؛ بعضی از حرف زدن فرار می‌کنند. ~ فردا، دشت تمام می‌شود. آنچه پشتِ آن است، سرد است.',
    'The plain\'s second fire, smaller than the first and warmer. Some eat their bread in silence; some run from talking. ~ Tomorrow the plain ends. What lies behind it is cold.',
    [C('با هم‌سفران حرف بزن', 'Talk with your companions', 'a2_end', 'd+1 hp+8 su-1'), C('تنها نگهبانی بده', 'Keep watch alone', 'a2_end', 'd+1 fl+3 hp+2'), C('نان را به آتش تعارف کن', 'Offer bread to the fire for luck', 'a2_end', 'd+1 i-bread fl+3 hp+5', 'i:bread', { hide: true })],
    { ck: true, camp: true });
  S('a2_end', 'dunes', 0.2, '',
    'در انتهای دشت، کوهستان مثل دیواری از سکوت بالا می‌آید. هوا طعم آهن می‌گیرد، و برفی، اولین‌بار، روی فانوس می‌نشیند. ~ پایانِ دشتِ بی‌ستاره.',
    'At the end of the plain the mountains rise like a wall of silence. The air tastes of iron, and for the first time snow settles on the lantern. ~ The end of the Starless Plain.',
    'a3_open', { actEnd: 2 });
  S('a2_ash', 'dunes', 0.6, '',
    'شعله در شن می‌خوابد. دشتی که ستاره نداشت، حالا چراغِ تو را هم ندارد. ~ باد آرام ردِ پاهایتان را پاک می‌کند.',
    'The flame lies down in the sand. The plain that had no stars now has no lantern of yours either. ~ The wind quietly erases your footprints.',
    null, { end: 'ash2' });
})(window.AK = window.AK || {});
