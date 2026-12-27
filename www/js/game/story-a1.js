/* ACT 1 — Lamp Bazaar. Chapter 1: the lantern. Chapter 2: the bazaar burns. Chapter 3: the hound at night. */
(function (AK) {
  'use strict';
  var ST = AK.story, S = ST.S, C = ST.C, K = ST.K;

  /* ---------------- chapter 1 ---------------- */
  S('a1_open', 'bazaar', 0.2, 'ostad',
    'غروبِ چراغ‌بازار. یکی‌یکی چراغ‌ها خاموش می‌شوند و هر خاموشی صدایی دارد، شبیه آهی که کسی فروخت. ~ استادِ پیر، پشتِ میزِ کار، فانوسی مسی را به‌سویت می‌گیرد. درونش اخگری می‌سوزد که نباید بمیرد.',
    'Dusk in Lamp Bazaar. One by one the lamps go out, and every darkness has a sound, like a sigh someone sold. ~ At his workbench the old master holds out a copper lantern. Inside it burns an ember that must not die.',
    [C('فانوس را بگیر', 'Take the lantern', 'a1_gift'), C('بپرس: «چرا من؟»', 'Ask: “Why me?”', 'a1_why')]);

  S('a1_why', 'bazaar', 0.25, 'ostad',
    'استاد تلخ لبخند می‌زند. «چون هیچ‌وقت از شعله بیشتر از آنچه دارد نخواسته‌ای.» ~ سرفه‌ای می‌کند و دستش را به میز می‌گیرد. «و چون کسِ دیگری نمانده، {n}.»',
    'The master smiles, bitterly. “Because you never asked a flame for more than it had.” ~ He coughs and steadies himself on the bench. “And because there is no one else left, {n}.”',
    'a1_gift');

  S('a1_gift', 'workshop', 0.2, 'ostad',
    '«سی شب وقت داری،» استاد می‌گوید. «از این قفسه‌ها یک چیز بردار. فقط یکی؛ بارِ سنگین از شعله می‌خورد.»',
    '“You have thirty nights,” says the master. “Take one thing from these shelves. Only one; a heavy pack feeds on the flame.”',
    [C('شیشه‌ی روغن', 'A flask of oil', 'a1_rules', 'i+oil'), C('طنابِ محکم', 'Strong rope', 'a1_rules', 'i+rope'), C('قطب‌نمای برنجی', 'A brass compass', 'a1_rules', 'i+compass'),
      C('نان', 'Bread', 'a1_rules', 'i+bread'),
      C('دفترچه‌ی یادداشتِ استاد', 'The master\'s notebook', 'a1_rules', 'st:mind+1 cx:ember_notes', 't:scholar', { hide: true })]);

  S('a1_rules', 'workshop', 0.25, 'ostad',
    'اخگر را در فانوس می‌نشاند و دریچه را می‌بندد. «سه قانون. یکم: شعله هر شب کم می‌شود. دوم: هرچه بسوزانی سیرش می‌کند، و آنچه سوخت دیگر برنمی‌گردد. سوم…» ~ نگاهش جایی دور می‌ماند. «…سوم را وقتی رسیدی می‌فهمی.»',
    'He seats the ember in the lantern and shuts the little door. “Three rules. One: the flame shrinks every night. Two: whatever you burn feeds it, and what burns never returns. Three...” ~ His gaze drifts somewhere far. “...Three, you will understand when you arrive.”',
    [C('بپرس: «و اگر شعله بمیرد؟»', 'Ask: “And if the flame dies?”', 'a1_dies', 'hp+3'), C('سر تکان بده و برو', 'Nod and go', 'a1_simin')],
    { on: 'c:a1_lamp cx:ember_rules' });

  S('a1_dies', 'workshop', 0.3, 'ostad',
    '«آن‌وقت شب می‌ماند،» می‌گوید، ساده، مثل کسی که حساب را خوانده. «و شب، {n}، خیلی صبور است.»',
    '“Then the night remains,” he says plainly, like a man who has read the accounts. “And the night, {n}, is very patient.”',
    'a1_simin');

  S('a1_simin', 'bazaar', 0.35, 'simin',
    'بیرون، بازار نیمه‌تاریک است. دخترکی لاغر از سایه‌ای به سایه‌ی دیگر می‌دود و چشمش به فانوسِ توست. ~ ناگهان پشتِ توست. دستی به قلاب فانوس می‌خورد.',
    'Outside, the bazaar is half dark. A thin girl runs from shadow to shadow, eyes on your lantern. ~ Suddenly she is behind you. A hand closes on the lantern\'s hook.',
    [K('بگیرش، پیش از اینکه فرار کند', 'Catch her before she bolts', 'hands', 7, 'a1_simin_ok', 'a1_simin_lost', { eok: 'f+simin_caught' }),
      K('با او حرف بزن', 'Talk to her', 'tongue', 7, 'a1_simin_ok', 'a1_simin_lost', { eok: 'r:simin+1 f+simin_trust' }),
      C('فانوس را جلو ببر؛ گرما را نشانش بده', 'Hold the lantern out; let her feel the warmth', 'a1_simin_ok', 'fl-2 r:simin+2 f+simin_trust')]);

  S('a1_simin_ok', 'bazaar', 0.3, 'simin',
    'دیگر فرار نمی‌کند. به فانوس خیره است، انگار برای اولین‌بار گرما را می‌بیند. ~ «سیمین،» می‌گوید، مثل اعتراف به جرمی. «اگر اسمم را بدانی، دیگر نمی‌توانی بگذاری بدزدمت.»',
    'She stops running. She stares at the lantern as if seeing warmth for the first time. ~ “Simin,” she says, like a confession. “If you know my name, you can\'t let me rob you.”',
    'a1_dark1', { on: 'c:a1_simin i+coal' });

  S('a1_simin_lost', 'bazaar', 0.4, 'simin',
    'انگشتانش از چشمِ تو سریع‌ترند. دریچه‌ی فانوس یک لحظه باز می‌شود و جرقه‌ای کوچک، مثل نفسی، می‌پرد بیرون. ~ دخترک در دود گم می‌شود و شعله‌ات کمی سردتر است.',
    'Her fingers are faster than your eyes. The lantern\'s door flicks open and a little spark, like a breath, jumps out. ~ The girl vanishes into the smoke, and your flame is a little colder.',
    'a1_dark1', { on: 'fl-6 r:simin-1 f+simin_stole' });

  S('a1_dark1', 'bazaar', 0.55, 'shade',
    'چراغِ آخرین مغازه‌ی ردیف می‌میرد. از دلِ تاریکی چیزی نجوا می‌کند؛ اسمت را می‌داند. ~ «{n}… بسوزان… خسته‌ای…» نجواگران. دورتر از آنند که بگیرندت، نزدیک‌تر از آنکه نشنوی.',
    'The last shop\'s lamp dies. Out of the dark something whispers; it knows your name. ~ “{n}... burn it... you are tired...” Whisperers. Too far to grab you, too near not to hear.',
    [K('گوش نده؛ ذهنت را سفت نگه دار', 'Do not listen; hold your mind tight', 'mind', 6, 'a1_dark1_ok', 'a1_dark1_bad', { tag: 'fear' }),
      K('بلندتر از آنها حرف بزن یا بخوان', 'Speak or sing louder than they do', 'tongue', 6, 'a1_dark1_ok', 'a1_dark1_bad', { tag: 'fear' }),
      C('اخگر را بالا بگیر و روشنایی بپاش', 'Raise the ember and scatter light', 'a1_dark1_ok', 'fl-3')]);

  S('a1_dark1_ok', 'bazaar', 0.4, 'shade',
    'نجواها پس می‌نشینند، مثل موجی که از ساحل خسته شده. اما آنچه شنیدی در سرت می‌ماند: «نخواهی رسید.»',
    'The whispers ebb like a wave tired of the shore. But what you heard stays in your head: “You will not arrive.”',
    'a1_alarm', { on: 'cx:whisperers hp+2' });

  S('a1_dark1_bad', 'bazaar', 0.5, 'shade',
    'نجواها در شکاف‌های ذهنت می‌خزند. وقتی بیرون می‌آیند، چیزی از امیدت را با خود برده‌اند. ~ «نخواهی رسید»، آخرین چیزی بود که گذاشتند.',
    'The whispers creep into the cracks of your mind. When they leave they take some hope with them. ~ “You will not arrive,” were the last words they left.',
    'a1_alarm', { on: 'hp-8 fl-2 cx:whisperers' });

  /* ---------------- chapter 2: the bazaar burns ---------------- */
  S('a1_alarm', 'bazaar_fire', 0.75, '',
    'بوی دود. جایی، یکی از صنف‌داران فانوسِ «رام‌شده»اش را رها کرده و شعله به چادرها افتاده. بازار یکباره می‌سوزد و از سوختنش، شب‌چیزها بیدار می‌شوند. ~ فریاد از سه طرف: درمانگاهِ نسیم دارد فرو می‌ریزد، دخترکی زیر گاری گم شده، و دروازه‌ای هست که باید پیش از بسته‌شدن به آن برسی.',
    'Smoke. Somewhere a guildsman has dropped his “tamed” lantern and the flame took the tents. The bazaar is burning, and its burning wakes the night-things. ~ Cries from three sides: Nasim\'s clinic is collapsing, a little girl is lost under a cart, and there is a gate you must reach before it shuts.',
    [C('به درمانگاه بدو', 'Run to the clinic', 'a1_nasim'), C('دنبال صدای دختر برو', 'Follow the girl\'s voice', 'a1_mahak'), C('مستقیم به دروازه', 'Straight to the gate', 'a1_bahram')],
    { ck: true, on: 'cx:guild_lamps', jr: ['چراغ‌بازار آتش گرفت؛ صنف‌دارها چراغ رام‌شده‌شان را رها کردند.', 'Lamp Bazaar caught fire; the guildsmen dropped their tamed lanterns.'] });

  S('a1_nasim', 'bazaar_fire', 0.8, 'nasim',
    'درمانگاه نیمه‌فرو‌ریخته. نسیم کنار قفسه‌ی دواها زانو زده و دست‌هایش می‌لرزد. «نمی‌توانم بیرون بروم. تاریک است. من… از تاریکی می‌ترسم.» ~ تیرِ سقف، بالای سرِ هر دو، ترک خورده.',
    'The clinic is half fallen. Nasim kneels by the medicine shelf, her hands shaking. “I can\'t go out. It\'s dark. I... I\'m afraid of the dark.” ~ The roof beam above you both is cracking.',
    [K('تیر را نگه دار و او را بیرون بکش', 'Hold the beam and haul her out', 'hands', 7, 'a1_nasim_ok', 'a1_nasim_hurt', { tag: 'terrain' }),
      K('با آرامی از ترس بیرونش بیاور', 'Talk her gently out of the fear', 'tongue', 6, 'a1_nasim_ok', 'a1_nasim_hurt', { tag: 'fear' }),
      C('اخگر را نشانش بده: «روشنایی با من است.»', 'Show her the ember: “The light is with me.”', 'a1_nasim_ok', 'fl-2 r:nasim+1')]);

  S('a1_nasim_ok', 'bazaar_fire', 0.6, 'nasim',
    'نسیم یک شیشه‌ی دارو برمی‌دارد و دستِ تو را. ~ «تا وقتی نور داری،» می‌گوید، صدایش هنوز می‌لرزد، «من هم هستم.»',
    'Nasim snatches a vial of medicine and your hand. ~ “As long as you carry light,” she says, voice still shaking, “so will I.”',
    'a1_hub', { on: 'p+nasim r:nasim+1 i+med f+did_nasim fl-3 c:a1_clinic' });

  S('a1_nasim_hurt', 'bazaar_fire', 0.7, 'nasim',
    'تیر فرو می‌ریزد و شانه‌ات را می‌سوزاند. با دندان‌های بسته او را بیرون می‌کشی. ~ تا دروازه حرفی نمی‌زند؛ فقط دستت را رها نمی‌کند.',
    'The beam crashes down, burning your shoulder. Teeth gritted, you drag her out. ~ She says nothing until the gate; she just will not let go of your hand.',
    'a1_hub', { on: 'p+nasim i+med f+did_nasim fl-3 hp-6' });

  S('a1_mahak', 'bazaar_fire', 0.6, 'mahak',
    'زیر گاریِ واژگون، دخترکی خودش را جمع کرده. نه گریه می‌کند، نه تکان می‌خورد؛ فقط گوش می‌دهد. ~ «صدایم می‌کنند،» نجوا می‌کند. «از آن بالا… از جایی که چراغ هست.»',
    'Under an overturned cart a little girl has curled into herself. She is not crying or moving; she is only listening. ~ “They\'re calling me,” she whispers. “From up there... where the lantern is.”',
    [C('کنارش بنشین و دستش را بگیر', 'Sit beside her and take her hand', 'a1_mahak_ok', 'r:mahak+1 hp+3'),
      C('با نی یا جعبه‌ی موسیقی آرامش کن', 'Calm her with a flute or music box', 'a1_mahak_ok', 'r:mahak+2', 'i:flute|i:musicbox', { hide: true }),
      C('بلندش کن و بدو', 'Scoop her up and run', 'a1_mahak_ok', 'fl-2')]);

  S('a1_mahak_ok', 'bazaar_fire', 0.5, 'mahak',
    'دستش را در دستت می‌گذارد و دیگر نجوا نمی‌کند. «ماهک،» می‌گوید. «می‌توانم بیایم؟» ~ نمی‌پرسد به کجا.',
    'She puts her hand in yours and stops whispering. “Mahak,” she says. “Can I come?” ~ She does not ask where.',
    'a1_hub', { on: 'p+mahak f+did_mahak fl-3 c:a1_child' });

  S('a1_bahram', 'bazaar_fire', 0.8, 'bahram,hound',
    'کنار دروازه، پیرمردی با شمشیر و فانوسِ نگهبانی سگ‌شبی را عقب می‌زند. چشمانش به چراغی خیره است که دیگر نیست. ~ «برو!» فریاد می‌زند. «تقصیر من است. من پستم را ترک کردم!»',
    'At the gate an old man with a sword and a watch-lantern holds a night-hound back. His eyes are fixed on a lamp that is no longer there. ~ “Go!” he shouts. “It\'s my fault. I left my post!”',
    [K('کنارش بایست و سگ‌شب را عقب بزن', 'Stand beside him and drive the hound back', 'heart', 7, 'a1_bahram_ok', 'a1_bahram_hurt', { tag: 'creature' }),
      K('حواسِ جانور را پرت کن', 'Draw the beast away', 'mind', 6, 'a1_bahram_ok', 'a1_bahram_hurt', { tag: 'creature' }),
      C('سوتِ نقره‌ای را بزن', 'Blow the silver whistle', 'a1_bahram_ok', 'r:bahram+1', 'i:whistle', { hide: true })]);

  S('a1_bahram_ok', 'bazaar_fire', 0.55, 'bahram',
    'جانور عقب می‌نشیند و در دود گم می‌شود. بهرام شمشیر را غلاف می‌کند و فانوسِ نگهبانی‌اش را بالا می‌گیرد: «یک‌بار دیگر.» ~ نمی‌پرسد؛ فقط پشت سرت راه می‌افتد.',
    'The beast backs off and is lost in the smoke. Bahram sheathes his sword and raises his watch-lantern: “One more time.” ~ He does not ask; he simply falls in behind you.',
    'a1_hub', { on: 'p+bahram r:bahram+1 f+did_bahram fl-3 cx:watch i+oil' });

  S('a1_bahram_hurt', 'bazaar_fire', 0.7, 'bahram',
    'پنجه‌ای بازویت را می‌شکافد. بهرام دیوانه‌وار می‌جنگد و جانور را فراری می‌دهد. ~ «این زخم باید مالِ من می‌بود،» زیر لب می‌گوید و کنارت می‌آید.',
    'A claw rakes your arm. Bahram fights like a madman and drives the beast off. ~ “That wound should have been mine,” he mutters, and comes to your side.',
    'a1_hub', { on: 'p+bahram f+did_bahram fl-3 hp-6 cx:watch i+oil' });

  S('a1_hub', 'bazaar_fire', 0.75, '',
    'دود غلیظ‌تر می‌شود و صدای شکستنِ تیرها نزدیک‌تر. شاید برای یک کارِ دیگر وقت مانده باشد. بعد دروازه.',
    'The smoke thickens and the cracking of beams draws near. There may be time for one more thing. Then, the gate.',
    [C('به درمانگاه بدو', 'Run to the clinic', 'a1_nasim', '', '!f:did_nasim pn<3', { hide: true }),
      C('دنبال صدای دختر برو', 'Follow the girl\'s voice', 'a1_mahak', '', '!f:did_mahak pn<3', { hide: true }),
      C('پیش آن پیرمرد، کنار دروازه', 'To the old man at the gate', 'a1_bahram', '', '!f:did_bahram pn<3', { hide: true }),
      C('«سیمین! بیا!»', '“Simin! Come on!”', 'a1_simin_join', '', 'r:simin>=1 !f:did_simin pn<3', { hide: true }),
      C('بیرون برو؛ دیگر وقت نیست', 'Get out; there is no more time', 'a1_ostad')],
    { tm: 20, df: 4 });

  S('a1_simin_join', 'bazaar_fire', 0.55, 'simin',
    'از میان دود بیرون می‌پرد، با گونه‌ی دودآلود و لبخندی که می‌خواهد انکارش کند. «نمی‌خواهم تنها بمانم. فقط همین. و… می‌خواهم ببینم این فانوس به کجا می‌رسد.»',
    'She bursts out of the smoke, cheeks sooty, wearing a smile she tries to deny. “I don\'t want to be left alone. That\'s all. And... I want to see where that lantern goes.”',
    'a1_hub', { on: 'p+simin f+did_simin fl-2' });

  S('a1_ostad', 'bazaar_fire', 0.8, 'ostad',
    'کارگاهِ استاد از پنجره‌هایش شعله بیرون می‌ریزد. او بیرون ایستاده، به عصایش تکیه داده، و از جایش تکان نمی‌خورد. ~ «من با کارگاه می‌مانم. هر کس فقط یک‌بار می‌رود، {n}؛ من چهل سال پیش رفتم.» ~ از جیبش نامه‌ای در می‌آورد، با مهرِ سرخ.',
    'The workshop pours flame from its windows. He stands outside, leaning on his cane, and will not move. ~ “I stay with the workshop. Everyone goes only once, {n}; I went forty years ago.” ~ From his pocket he draws a letter with a red seal.',
    [C('نامه را بگیر', 'Take the letter', 'a1_ostad_end', 'i+letter'),
      C('نامه را نگیر: «خودت آن را به من می‌دهی، وقتی برگشتم.»', 'Refuse it: “You will give it to me yourself when I return.”', 'a1_ostad_end', 'hp+4 f+refused_letter'),
      C('اصرار کن که با تو بیاید', 'Insist he comes with you', 'a1_ostad_end', 'i+letter hp-3 f+insisted')]);

  S('a1_ostad_end', 'bazaar_fire', 0.85, 'ostad',
    'انگشتانت را دورِ فانوس می‌بندد، همان‌طور که پدری دستِ بچه را روی چیزی شکستنی می‌بندد. ~ «شعله هرچه بخورد، دیگر پس نمی‌دهد.» لبخند می‌زند. «و… مرا ببخش.» ~ ^پشت سرش، سقفِ کارگاه فرو می‌ریزد.',
    'He closes your fingers around the lantern the way a father closes a child\'s hand over something breakable. ~ “Whatever the flame eats, it never gives back.” He smiles. “And... forgive me.” ~ ^Behind him the workshop roof falls in.',
    'a1_gate', { on: 'c:a1_ostad cx:ostad hp-6 f+ostad_gone', jr: ['استاد کیومرث در شعله‌ها ماند؛ آخرین حرفش «مرا ببخش» بود.', 'Ostad Keyumars stayed in the flames; his last words were “forgive me.”'] });

  /* ---------------- chapter 3: the road and the hound ---------------- */
  S('a1_gate', 'gate', 0.45, '',
    'دروازه‌ی شرقی. پشت سرتان، بازار مثل بزرگ‌ترین چراغِ شهر می‌سوزد و برای اولین‌بار، زیباست. ~ پیش رویتان دو راه: جاده‌ی کاروان‌ها، امن‌تر و کندتر؛ یا میان‌بُرِ تپه‌ها که یک روز کوتاه‌تر است، ولی شب‌چیزها در آن آزادترند.',
    'The east gate. Behind you the bazaar burns like the city\'s greatest lamp, and for the first time it is beautiful. ~ Ahead, two ways: the caravan road, safer and slower; or the hill shortcut, a day shorter, where the night-things roam freer.',
    [C('جاده‌ی کاروان‌ها (دو روز)', 'The caravan road (2 days)', 'a1_road_a', 'd+2'), C('میان‌بُرِ تپه‌ها (یک روز)', 'The hill shortcut (1 day)', 'a1_road_b', 'd+1')]);

  S('a1_road_a', 'plain_road', 0.5, '',
    'کاروان‌سرای متروک پر از ردپای تازه است. سه مرد بیرون می‌آیند، با چراغ‌هایی خاموش و چشم‌هایی گرسنه. «فانوس را بده،» می‌گویند، «و بروید.»',
    'The abandoned caravanserai is full of fresh footprints. Three men step out, lamps dead, eyes hungry. “Give us the lantern,” they say, “and you can go.”',
    [K('معامله کن', 'Bargain', 'tongue', 7, 'a1_prep', 'a1_road_a_lost', { tag: 'guild' }),
      K('بایست؛ راهزن‌ها هم ترس دارند', 'Stand firm; even bandits have fears', 'heart', 8, 'a1_prep', 'a1_road_a_lost'),
      C('کیسه‌ات را بده (بیست دینار)', 'Hand over a purse (20 dinar)', 'a1_prep', 'dn-20', 'dn>=20', { hide: true })]);

  S('a1_road_a_lost', 'plain_road', 0.55, '',
    'کاردی کنار دریچه‌ی فانوس می‌گذارند؛ نه برای کشتن، برای ترساندن. ~ وقتی می‌روند، دو قرص نان و کیسه‌ی تو هم با آنها رفته‌اند.',
    'They set a knife beside the lantern\'s door; not to kill, only to frighten. ~ When they leave, two loaves and your purse have left with them.',
    'a1_prep', { on: 'su-2 dn-20 hp-4' });

  S('a1_road_b', 'hills', 0.6, '',
    'تپه‌ها. ردِ پنجه‌هایی به‌اندازه‌ی کفِ دستِ آدم، و بوی گوشتِ نیم‌سوخته. ~ دور از دید، چیزی همان‌قدر آهسته می‌آید که شما می‌روید.',
    'The hills. Paw prints as wide as a man\'s hand, and the smell of half-burnt meat. ~ Out of sight, something follows as slowly as you walk.',
    [K('بی‌صدا و با نورِ کم حرکت کن', 'Move quietly, light low', 'hands', 7, 'a1_prep', 'a1_road_b_lost', { tag: 'creature' }),
      K('ردِ پنجه‌ها را بخوان و دور بزن', 'Read the tracks and circle wide', 'mind', 7, 'a1_prep', 'a1_road_b_lost', { tag: 'nav' })]);

  S('a1_road_b_lost', 'hills', 0.65, '',
    'پایت از لبه‌ی سنگی می‌لغزد؛ فانوس تکان می‌خورد، شعله می‌لرزد، و ردِ پنجه‌ها یک قدم نزدیک‌تر است.',
    'Your foot slips off a stone ledge; the lantern jolts, the flame shivers, and the paw prints are one step nearer.',
    'a1_prep', { on: 'fl-5 hp-4' });

  S('a1_prep', 'plain_road', 0.7, '',
    'شب. زمین زیرِ پا می‌لرزد؛ جایی نزدیک، چیزی بزرگ نفس می‌کشد. هنوز فرصتی هست که آماده شوی.',
    'Night. The ground trembles underfoot; somewhere close, something large is breathing. There is still time to prepare.',
    [C('تله‌ای با طناب بگذار', 'Set a rope trap', 'a1_hound', 'f+trap', 'i:rope', { hide: true }),
      C('آتشی بزرگ با زغال روشن کن', 'Build a big fire with coal', 'a1_hound', 'i-coal f+bonfire', 'i:coal', { hide: true }),
      C('استراحت کن و نیرو جمع کن', 'Rest and gather strength', 'a1_hound', 'fl+2 hp+5 f+rested')]);

  S('a1_hound', 'plain_road', 0.9, 'hound',
    'نیمه‌شب. زمین می‌لرزد. سگِ شبِ بزرگ از دلِ تاریکی بیرون می‌آید؛ بزرگ‌تر از گاو، با چشم‌هایی که نورِ اخگر را با اشتیاق می‌بلعند. ~ همراهانت به هم می‌چسبند. ^حالا وقتش است.',
    'Midnight. The ground trembles. The great night-hound steps out of the dark, bigger than an ox, its eyes drinking the ember\'s light with delight. ~ Your companions press close. ^It is time.',
    [K('رو‌به‌رو بایست', 'Stand and face it', 'heart', 9, 'a1_hound_win', 'a1_hound_hurt', { tag: 'creature' }),
      K('به دامِ طناب بکشانش', 'Lure it into the rope trap', 'mind', 7, 'a1_hound_win', 'a1_hound_hurt', { tag: 'gear', r: 'f:trap', hide: true }),
      C('آتشِ بزرگ را به سمتش پرتاب کن', 'Hurl the bonfire at it', 'a1_hound_win', 'fl-8', 'f:bonfire', { hide: true }),
      C('نان به او بده', 'Offer it your bread', 'a1_hound_mercy', 'i-bread', 'i:bread', { hide: true }),
      C('بخوان یا نی بزن', 'Sing or play the flute', 'a1_hound_mercy', '', 'i:flute|t:singer', { hide: true })],
    { big: true });

  S('a1_hound_hurt', 'plain_road', 0.95, 'hound',
    'پنجه‌ای به زمین می‌کوبد و موجش شما را پرت می‌کند. فانوس از دستت می‌افتد، و شعله یک لحظه، فقط یک لحظه، از همیشه کم‌رمق‌تر است. ~ باید همین حالا کاری بکنی.',
    'A paw strikes the ground and the wave throws you all down. The lantern falls from your hand, and for one moment, only one, the flame is dimmer than ever. ~ You have to act now.',
    [K('بلند شو؛ آخرین نیرویت را بیاور', 'Rise; call on the last of your strength', 'heart', 8, 'a1_hound_win', 'a1_hound_cost', { tag: 'creature' }),
      C('شعله را فدا کن؛ نور بپاش', 'Spend the flame; flood it with light', 'a1_hound_win', 'fl-10')],
    { on: 'fl-8 hp-6' });

  S('a1_hound_cost', 'plain_road', 0.95, 'hound',
    'هنوز نمی‌میرد؛ ولی بالاخره تو را می‌بیند. در آخرین لحظه، سنگ و آتش و فریاد، همه‌چیز دور را پر می‌کند. ~ جانور می‌گریزد و تو روی زمین، با فانوسی کوچک‌تر از همیشه، نفس می‌کشی.',
    'It does not die; but at last it sees you. In the final moment, stone and fire and shouting fill everything around. ~ The beast flees, and you lie on the ground, breathing, with a lantern smaller than ever.',
    'a1_hound_win', { on: 'fl-10 hp-8' });

  S('a1_hound_win', 'plain_road', 0.5, 'pup',
    'جانور در تاریکی فرو می‌رود. و در جایی که ایستاده بود، چیزِ کوچکی ناله می‌کند: توله‌ای سیاه، دنده‌هایش پیدا و چشم‌هایش به فانوس. ~ {n}، چه می‌کنی؟',
    'The beast sinks back into the dark. Where it stood, something small whimpers: a black pup, ribs showing, eyes on the lantern. ~ {n}, what will you do?',
    [C('نان بده و ببرش', 'Give it bread and take it along', 'a1_camp', 'p+zoghal i-bread r:zoghal+1 c:a1_pup', 'i:bread', { hide: true }),
      C('ببرش', 'Take it along', 'a1_camp', 'p+zoghal c:a1_pup'),
      C('رهایش کن؛ جایی برای او نیست', 'Leave it; there is no room', 'a1_camp', 'hp-4 f+left_pup')],
    { on: 'cx:hounds', jr: ['سگِ شبِ بزرگ را پشت سر گذاشتی.', 'You passed the great night-hound.'] });

  S('a1_hound_mercy', 'plain_road', 0.3, 'hound,pup',
    'جانور سر را پایین می‌آورد. نمی‌دانی چه دید که تردید کرد؛ شاید چیزی که در این شب همه از یاد برده‌ایم: نرمی. ~ از دستت می‌خورد و بعد دراز می‌کشد. از پشتش توله‌ای سیاه بیرون می‌دود و کنارِ فانوس می‌نشیند.',
    'The beast lowers its head. You do not know what made it hesitate; perhaps something everyone has forgotten in this night: gentleness. ~ It eats from your hand, then lies down. From behind it a black pup scampers out and settles beside the lantern.',
    'a1_camp', { on: 'p+zoghal r:zoghal+2 hp+8 c:a1_pup cx:hounds', jr: ['سگِ شب را با نرمی آرام کردی؛ توله‌اش همراهت شد.', 'You calmed the night-hound with gentleness; its pup came with you.'] });

  S('a1_camp', 'camp', 0.15, '',
    'آتشِ کوچکِ شما تنها نقطه‌ی نور تا افق است. هر کس به شکلی با خودش تنهاست، و همه به فانوس نگاه می‌کنند. ~ شب بلند است. می‌توانی کاری بکنی که فردا را سبک‌تر کند.',
    'Your small fire is the only point of light to the horizon. Each person is alone in their own way, and all of them watch the lantern. ~ The night is long. You can do something to make tomorrow lighter.',
    [C('کنار آتش بنشین و حرف بزن', 'Sit by the fire and talk', 'a1_end', 'hp+7 su-1'), C('تنها نگهبانی بده', 'Keep watch alone', 'a1_end', 'fl+2 hp+2'), C('نان را تقسیم کن', 'Share the bread', 'a1_end', 'i-bread hp+10', 'i:bread', { hide: true })],
    { ck: true, camp: true, tx: [
      { r: 'p:simin', fa: 'سیمین نان‌های بقیه را می‌پاید و وانمود می‌کند نمی‌بیند.', en: 'Simin eyes everyone\'s bread and pretends she is not looking.' },
      { r: 'p:bahram', fa: 'بهرام با فانوس نگهبانی‌اش به تاریکی خیره است؛ هنوز پستش را ترک نکرده.', en: 'Bahram stares into the dark with his watch-lantern; he has not left his post again.' },
      { r: 'p:nasim', fa: 'نسیم پشت به تاریکی می‌نشیند و دوا‌ها را می‌شمارد.', en: 'Nasim sits with her back to the dark, counting her medicines.' },
      { r: 'p:mahak', fa: 'ماهک سرش را روی زانوی تو می‌گذارد و می‌گوید «ساکتند. فقط امشب.»', en: 'Mahak rests her head on your knee and says, “They are quiet. Just tonight.”' },
      { r: 'p:zoghal', fa: 'توله‌ی سیاه کنار فانوس می‌خوابد، تنها کسی که مطمئن است فردایی هست.', en: 'The black pup sleeps beside the lantern, the only one sure there is a tomorrow.' }] });

  S('a1_end', 'dunes', 0.2, '',
    'سپیده نمی‌زند؛ فقط خاکستریِ کمی روشن‌تر از شب است. جایی که تپه‌ها تمام می‌شوند، دشتی بی‌پایان آغاز می‌شود، بی‌ستاره و بی‌چراغ. ~ شعله‌ی تو تنها ستاره‌ی آن است.',
    'No sunrise comes; only a grey a little paler than night. Where the hills end, a boundless plain begins, starless and lampless. ~ Your flame is its only star.',
    'a2_open', { actEnd: 1, on: 'd+1' });

  /* failure ending for act 1 */
  S('a1_ash', 'bazaar_fire', 0.6, '',
    'شعله یک‌بار می‌لرزد، دوبار، و در خاکستر فرو می‌افتد. ~ جایی دور، پشت سرت، آخرین چراغ بازار هم خاموش می‌شود. تو کسی بودی که کوشید؛ و در شب، همین هم چیزی‌ست.',
    'The flame shivers once, twice, and falls into ash. ~ Far behind you the bazaar\'s last lamp goes out. You were the one who tried; in the night, that is something.',
    null, { end: 'ash1' });
})(window.AK = window.AK || {});
