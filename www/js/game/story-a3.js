/* ACT 3 — The Pass of Silence. The truth arrives here: the statues, the hermit, the letter, and a bridge that will not hold everyone. */
(function (AK) {
  'use strict';
  var ST = AK.story, S = ST.S, C = ST.C, K = ST.K;

  S('a3_open', 'snow_pass', 0.3, '',
    'گردنه‌ی سکوت. اینجا صدا می‌میرد: فریادت را برف می‌خورد، پیش از آنکه به گوشِ خودت برسد. ~ سرما از زیرِ پوست راه می‌یابد، و شعله، هر روز، دو برابرِ شهر می‌خورد.',
    'The Pass of Silence. Sound dies here: the snow eats your shout before it reaches your own ear. ~ The cold finds its way under the skin, and the flame eats twice as much as in the city, every day.',
    [C('آرام و پیوسته بالا برو', 'Climb slowly and steadily', 'a3_cold', 'd+1'), C('پتو یا عینک برفی را بپوش و آماده شو', 'Gear up first', 'a3_cold', 'd+1 hp+2', 'i:blanket|i:goggles', { hide: true })],
    { jr: ['به گردنه‌ی سکوت رسیدی.', 'You reached the Pass of Silence.'] });

  S('a3_cold', 'snow_pass', 0.5, '',
    'سرما آدم را از انگشتانش می‌خورد. اولی لب‌هایش را حس نمی‌کند، بعد تو. ~ باید کاری بکنی پیش از آنکه لرز جای ترس را بگیرد.',
    'The cold eats a person from the fingers inward. The first can no longer feel their lips, then you. ~ You must act before shivering takes the place of fear.',
    [K('با حرکت و ایستادگی سرما را بشکن', 'Break the cold with movement', 'hands', 8, 'a3_cold_ok', 'a3_cold_bad', { tag: 'cold' }),
      C('همه را دور اخگر جمع کن (۶ شعله−)', 'Gather everyone around the ember (−6 flame)', 'a3_cold_ok', 'fl-6 hp+3')]);
  S('a3_cold_ok', 'snow_pass', 0.35, '',
    'ایستاده‌اید، کنار هم، و برای مدتی کوتاه سرما حرفی ندارد. ~ در سکوتی که هیچ صدایی در آن نیست، نفس‌های همه را می‌شنوی؛ و این، عجیب، آرامش است.',
    'You stand together, and for a short while the cold has nothing to say. ~ In a silence with no sound in it you hear everyone\'s breathing; and that, strangely, is peace.',
    'a3_shrine', { on: 'c:a3_silence cx:silence hp+3' });
  S('a3_cold_bad', 'snow_pass', 0.55, '',
    'انگشتانِ یکی از شما سیاه می‌شود. ~ بدن بهایی می‌دهد که حساب نشده بود.',
    'One of you has black fingertips. ~ The body pays a price nobody budgeted for.',
    'a3_shrine', { on: 'hp-8 fl-4 su-1' });

  S('a3_shrine', 'ice_hall', 0.5, '',
    'تالاری از یخ، با هشت مجسمه که رو به برج ایستاده‌اند. هر یک فانوسی به دست دارد؛ همه خاموش. ~ سکوت اینجا تقریباً جسم است: می‌شود به آن تکیه داد.',
    'A hall of ice with eight statues facing the tower. Each holds a lantern; all of them dark. ~ Here silence is almost a solid thing: you could lean on it.',
    [K('کتیبه‌ها را بخوان', 'Read the inscriptions', 'mind', 7, 'a3_statues_lore', 'a3_statues_dud', { tag: 'lore' }),
      C('فانوسِ مجسمه‌ها را روشن کن (۵ شعله−)', 'Light the statues\' lanterns (−5 flame)', 'a3_statues_light', 'fl-5'), C('بی‌توجه بگذر', 'Walk on', 'a3_hermit')]);
  S('a3_statues_lore', 'ice_hall', 0.6, '',
    'کتیبه‌ها یک جمله‌اند، هشت‌بار: «او رسید و سیر کرد.» ~ هشت مجسمه، هشت چهره. و یکی‌شان، با دستانی که فانوس را دقیقاً مثل تو می‌گیرد، چهره‌ی توست.',
    'The inscriptions are a single sentence, eight times: “He arrived, and fed it.” ~ Eight statues, eight faces. And one of them, holding the lantern exactly as you do, has your face.',
    'a3_hermit', { on: 'cx:statues c:a3_statues f+knows_cycle hp-5' });
  S('a3_statues_dud', 'ice_hall', 0.45, '',
    'یخ روی کتیبه‌ها را پوشانده و ناخن‌هایت فقط خط می‌اندازند. ~ هر چه نوشته، برای کسی‌ست که صبر بیشتری دارد.',
    'Ice covers the inscriptions and your nails only scratch it. ~ Whatever is written is for someone with more patience.',
    'a3_hermit');
  S('a3_statues_light', 'ice_hall', 0.4, '',
    'فانوسِ مجسمه‌ها، یکی‌یکی، از شعله‌ی تو آبی می‌گیرد. تالار، کوتاه، از نورِ سردی پر می‌شود، و برای لحظه‌ای هشت چهره با هم لبخند می‌زنند. ~ بعد همه خاموش.',
    'The statues\' lanterns take a pale blue from your flame, one by one. The hall fills briefly with cold light, and for a moment eight faces smile together. ~ Then all go dark.',
    'a3_hermit', { on: 'c:a3_statues hp+4' });

  S('a3_hermit', 'ice_hall', 0.4, 'hermit',
    'کنار آتشی کوچکِ آبی، پیرمردی با ریشی از برف نشسته. ~ نمی‌پرسد کیستی. فقط می‌گوید: «کیومرث؟ می‌شناختمش. او همیشه خیلی دیر فهمید.»',
    'Beside a small blue fire sits an old man with a beard of snow. ~ He does not ask who you are. He only says: “Keyumars? I knew him. He always understood too late.”',
    [C('نان و گرما را با او قسمت کن (۲ توشه−)', 'Share bread and warmth with him (−2 supplies)', 'a3_hermit_trust', 'su-2'),
      C('نامه‌ی استاد را نشانش بده', 'Show him the master\'s letter', 'a3_letter', '', 'i:letter', { hide: true }),
      K('حقیقت را از او بیرون بکش', 'Coax the truth out of him', 'tongue', 9, 'a3_hermit_truth', 'a3_hermit_closed'),
      C('بی‌حرف بگذر', 'Pass without a word', 'a3_blizzard')],
    { on: 'd+1 c:a3_hermit' });
  S('a3_hermit_trust', 'ice_hall', 0.3, 'hermit',
    'می‌خورد و دیر می‌گوید: «چراغِ بزرگ نمی‌میرد. گرسنه می‌شود.» ~ از زیر ردایش تکه‌آینه‌ای در می‌آورد. «بگیر. تا آن را نگاه می‌کنی، دروغ زیر لب‌ها جا ندارد.»',
    'He eats, and says late: “The Great Lantern does not die. It gets hungry.” ~ From under his robe he draws a mirror shard. “Take it. While you look into it, lies have no room under the lips.”',
    [C('تکه‌آینه را بگیر', 'Take the mirror shard', 'a3_blizzard', 'i+mirror hp+3', '!i:mirror', { hide: true }), C('تشکر کن و راهت را برو', 'Thank him and go on your way', 'a3_blizzard', 'hp+5')],
    { on: 'f+hermit_trust cx:lantern_hunger fl+8 su+3' });
  S('a3_hermit_truth', 'ice_hall', 0.7, 'hermit',
    'پیرمرد لبخند می‌زند. «بسیار خب. چراغ خودش را نمی‌خورد؛ ما را می‌خورد. هر حامل، یک فتیله. و فتیله‌ی فعلی، دختری‌ست که چهل سال پیش بالا رفت.» ~ چشم‌هایش بسته می‌شود. «اسمش مهتاب بود.»',
    'The old man smiles. “Very well. The lantern does not eat itself; it eats us. Every bearer, a wick. And the wick it burns now is a girl who climbed forty years ago.” ~ His eyes close. “Her name was Mahtab.”',
    'a3_blizzard', { on: 'f+truth cx:wick cx:mahtab hp-8' });
  S('a3_hermit_closed', 'ice_hall', 0.45, 'hermit',
    'پیرمرد روی برمی‌گرداند. «وقتی بخواهی بدانی، نه وقتی بخواهی بفهمی.» ~ آتشش آبی‌تر می‌شود، و شما، با دست خالی، ایستاده‌اید.',
    'The old man turns his face away. “When you want to know, not when you want to understand.” ~ His fire turns bluer, and you stand there empty-handed.',
    'a3_blizzard', { on: 'hp-2' });

  S('a3_letter', 'ice_hall', 0.6, 'hermit',
    '«به آنکه این را می‌خواند: چهل سال پیش من اخگر را بردم. در برج، نگهبان گفت چراغ شعله‌ی تازه می‌خواهد، و شعله، دلی. من دخترم مهتاب را بالا بردم، چون ترسیدم. او خندید و رفت بالا. من برگشتم. ~ اگر راه دیگری هست، پیدایش کن. اگر نیست، مرا ببخش. — کیومرث»',
    '“To whoever reads this: forty years ago I carried the ember. At the tower the keeper said the lantern wants a new flame, and a flame wants a heart. I took my daughter Mahtab up, because I was afraid. She laughed and went up. I came back. ~ If there is another way, find it. If there is not, forgive me. — Keyumars”',
    [C('نامه را نگه دار', 'Keep the letter', 'a3_blizzard', 'f+truth f+truth_letter cx:mahtab c:a3_letter hp-8'),
      C('در خشم نامه را بسوزان', 'Burn it in anger', 'a3_blizzard', 'i-letter fl+6 f+truth f+burned_letter cx:mahtab c:a3_letter hp-14')],
    { jr: ['نامه‌ی استاد: او دخترش مهتاب را به برج برد.', 'The master\'s letter: he took his daughter Mahtab to the tower.'] });

  S('a3_blizzard', 'snow_pass', 0.75, 'shade',
    'ناگهان همه‌چیز سفید است: برف از هر سو، بی‌صدا، و زمین از آسمان جدا نمی‌شود. ~ اگر گم شوید، گردنه شما را برای همیشه نگه می‌دارد.',
    'Suddenly everything is white: snow from every side, soundless, and ground cannot be told from sky. ~ If you get lost, the pass will keep you forever.',
    [K('با ذهن و قطب‌نما مسیر را نگه دار', 'Hold the route with mind and compass', 'mind', 8, 'a3_blizzard_ok', 'a3_blizzard_bad', { tag: 'nav' }),
      K('همه را با طناب به هم ببند', 'Rope everyone together', 'hands', 7, 'a3_blizzard_ok', 'a3_blizzard_bad', { tag: 'terrain' }),
      C('بگذار زغال راه را نشان بدهد', 'Let Zoghal lead the way', 'a3_blizzard_ok', '', 'p:zoghal', { hide: true })],
    { on: 'd+1' });
  S('a3_blizzard_ok', 'snow_pass', 0.45, '',
    'یک نقطه‌ی تیره در سفیدی: صخره. بعد دیگری. مسیر پیدا می‌شود، مثل خاطره‌ای که برمی‌گردد.',
    'A dark dot in the white: a rock. Then another. The route emerges, like a memory coming back.',
    'a3_cave', { on: 'fl-2' });
  S('a3_blizzard_bad', 'snow_pass', 0.6, '',
    'ساعت‌ها در دایره راه می‌روید. وقتی صخره‌ی درست پیدا می‌شود، پیدا شدنش دیر است.',
    'For hours you walk in a circle. When the right rock turns up, it turns up too late.',
    'a3_cave', { on: 'd+1 fl-6 hp-6 su-1' });

  S('a3_cave', 'camp', 0.15, '',
    'غاری کوچک با دیوارهایی از یخ سبز. آتشِ شما تنها صداست، و حتی آن هم خفه است. ~ امشب هر کس دلش می‌خواهد چیزی بگوید؛ و هیچ‌کس نمی‌خواهد اول باشد.',
    'A small cave with walls of green ice. Your fire is the only sound, and even that is muffled. ~ Tonight everyone wants to say something; and nobody wants to go first.',
    [C('کنار بهرام بنشین', 'Sit with Bahram', 'a3_bahram_talk', 'd+1', 'p:bahram', { hide: true }), C('پیش نسیم برو', 'Go to Nasim', 'a3_nasim_glove', 'd+1', 'p:nasim', { hide: true }),
      C('ماهک تب دارد؛ مراقبش باش', 'Mahak is feverish; tend to her', 'a3_mahak_fever', 'd+1', 'p:mahak', { hide: true }), C('تنها بنشین', 'Sit alone', 'a3_bridge_omen', 'd+1 fl+3 hp+2')],
    { ck: true, camp: true });
  S('a3_bahram_talk', 'camp', 0.25, 'bahram',
    'بهرام دستکش را در می‌آورد و کفِ دستش را نشانت می‌دهد: داغِ یک چراغ‌بان. «اگر مُردم، نگذار فکر کنند ترسیدم. بگو سر پستم بودم.» ~ خنده‌ای کوچک. «این بار.»',
    'Bahram takes off his glove and shows his palm: the brand of a lamp-watcher. “If I die, don\'t let them think I was afraid. Say I was at my post.” ~ A small laugh. “This time.”',
    'a3_bridge_omen', { on: 'r:bahram+2 f+bahram_vow hp+4' });
  S('a3_nasim_glove', 'camp', 0.3, 'nasim',
    'نسیم دستکشی از برف بیرون می‌کشد، کوچک و قدیمی، با حرفِ «ف» دوخته. ~ «برادرم… فریدون.» نفسش بند می‌آید. «اینجا بوده. و رفته.» ~ آن را به سینه می‌فشارد؛ و نمی‌گرید.',
    'Nasim pulls a glove out of the snow, small and old, with an “F” stitched on it. ~ “My brother... Fereydun.” Her breath catches. “He was here. And he went on.” ~ She presses it to her chest; and does not cry.',
    'a3_bridge_omen', { on: 'r:nasim+2 f+nasim_glove c:a3_glove hp+2' });
  S('a3_mahak_fever', 'camp', 0.4, 'mahak',
    'ماهک زیر پتو می‌لرزد، چشمانش باز، و به سقف نگاه می‌کند. «اینجا ساکت‌ترند. ولی دارند می‌شمارند.» ~ پیشانی‌اش آتش است.',
    'Mahak shivers under the blanket, eyes open, looking at the ceiling. “They are quieter here. But they are counting.” ~ Her forehead is burning.',
    [C('دارو را به او بده', 'Give her the medicine', 'a3_bridge_omen', 'i-med r:mahak+2 hp+6', 'i:med', { hide: true }),
      K('با آرامی تبش را بشکن', 'Break her fever gently', 'mind', 7, 'a3_bridge_omen', 'a3_bridge_omen', { tag: 'sick', eok: 'r:mahak+2 hp+4', eno: 'r:mahak-1 hp-5 fl-2' })]);

  S('a3_bridge_omen', 'avalanche', 0.85, '',
    'پل، یک بندِ یخ است روی شکافی که ته ندارد. ~ بالای سر صدایی برخلاف سکوت: ترکِ نرم و شومِ برفی که تصمیم گرفته بیفتد.',
    'The bridge is a single span of ice across a crack with no bottom. ~ Overhead, a sound against the silence: the soft, ominous crack of snow that has decided to fall.',
    'a3_bridge');
  S('a3_bridge', 'avalanche', 0.98, 'shade',
    'اولین تکه‌ی برف می‌افتد؛ آرام، مثل پرده‌ای که کنار می‌رود. ~ همه‌چیز در یک نفس رخ می‌دهد. ^کسی باید لحظه را نگه دارد، و بقیه رد شوند.',
    'The first slab of snow falls, slowly, like a curtain drawing aside. ~ Everything happens in a single breath. ^Someone must hold the moment while the rest cross.',
    [K('اول بگذر و طناب را ببند', 'Cross first and anchor the rope', 'hands', 9, 'a3_bridge_ok', 'a3_bridge_hurt', { tag: 'terrain' }),
      K('با کلنگ یخ مسیر بساز', 'Cut a path with the ice pick', 'hands', 8, 'a3_bridge_ok', 'a3_bridge_hurt', { tag: 'terrain', r: 'i:pick', hide: true }),
      C('«من نگهش می‌دارم.» — بهرام', 'Bahram: “I\'ll hold it.”', 'a3_bahram_hold', '', 'p:bahram r:bahram>=2', { hide: true }),
      C('اخگر را به برف بتابان تا نرم شود (۱۵ شعله−)', 'Pour the ember\'s heat on the snow (−15 flame)', 'a3_bridge_ok', 'fl-15')],
    { big: true });
  S('a3_bridge_ok', 'avalanche', 0.6, '',
    'پل دوام می‌آورد، و آخرین نفر، پشت سرش، بهمن را می‌بیند که جایی را که ایستاده بود می‌بلعد. ~ ایستاده‌اید. هنوز.',
    'The bridge holds, and the last one across sees the avalanche swallow the place where they stood. ~ You are standing. Still.',
    'a3_after', { on: 'c:a3_bridge cx:avalanche' });
  S('a3_bridge_hurt', 'avalanche', 0.85, '',
    'پل می‌شکند؛ طناب از دستت می‌سوزد. همه رد می‌شوند، به قیمتِ یک نفس، و تنها چیزی که پشت سر می‌ماند طناب است.',
    'The bridge cracks; the rope burns through your hands. Everyone crosses, at the cost of one breath, and the only thing left behind is the rope.',
    'a3_after', { on: 'i-rope fl-8 hp-8 cx:avalanche' });
  S('a3_bahram_hold', 'avalanche', 0.95, 'bahram',
    'بهرام سرِ طناب را می‌گیرد و پشتش را به برف می‌دهد. «برو.» ~ نگاهش را به تو نمی‌دهد؛ به فانوس. «این بار، سرِ پستم.» ~ ^وقتی برمی‌گردی، بهمن جایی را که بود پر کرده است.',
    'Bahram takes the end of the rope and turns his back to the snow. “Go.” ~ He does not look at you; he looks at the lantern. “This time, at my post.” ~ ^When you turn back, the avalanche has filled the place where he was.',
    'a3_after', { on: 'x:bahram hp-15 f+bahram_redeemed c:a3_bridge cx:avalanche r:nasim+1 r:mahak+1',
      tx: [{ r: 'f:saved_bahram', fa: 'ولی بهمن او را روی لبه‌ی پل می‌اندازد، زنده، یخ‌زده، و خندان.', en: 'But the avalanche tosses him onto the far ledge, alive, frozen, and grinning.' }],
      jr: ['بهرام سرِ پستش ماند.', 'Bahram stayed at his post.'] });

  S('a3_after', 'snow_pass', 0.25, '',
    'آن‌سوی پل، برف نرم‌تر است و آسمان کمی دورتر. پایین، در دوردست، نقطه‌های زرد: چراغ‌های بندر. هرکدام تندتر از چراغِ شما می‌سوزد. ~ قدمِ بعدی پایین رفتن است.',
    'Beyond the bridge the snow is softer and the sky a little farther. Far below, yellow points: the harbor\'s lamps. Each burns faster than yours. ~ The next step is down.',
    'a3_end', { ck: true, tx: [{ r: 'x:bahram', fa: 'کسی فانوسِ نگهبانیِ بهرام را از برف بیرون کشیده و به دست تو می‌دهد. هنوز گرم است.', en: 'Someone digs Bahram\'s watch-lantern from the snow and hands it to you. It is still warm.' }] });
  S('a3_end', 'snow_pass', 0.2, '',
    'از گردنه پایین می‌آیید. وقتی سکوت پشت سر می‌ماند، صدای خودتان، ناگهان، دردناک بلند است. ~ پایانِ گردنه‌ی سکوت.',
    'You descend from the pass. When the silence is left behind, your own voices are suddenly painfully loud. ~ The end of the Pass of Silence.',
    'a4_open', { actEnd: 3, on: 'd+1' });
  S('a3_ash', 'snow_pass', 0.6, '',
    'سرما، آرام، فانوس را از دستت می‌گیرد. برف روی شعله می‌نشیند و شعله، بی‌اعتراض، می‌خوابد. ~ در سکوت، هیچ‌کس نمی‌شنود.',
    'The cold quietly takes the lantern from your hands. Snow settles on the flame and the flame sleeps without protest. ~ In the silence, no one hears.',
    null, { end: 'ash3' });
})(window.AK = window.AK || {});
