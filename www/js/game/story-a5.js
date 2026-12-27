/* ACT 5 — Tower of Dawn. The Keeper, the final choice, and the endings. */
(function (AK) {
  'use strict';
  var ST = AK.story, S = ST.S, C = ST.C, K = ST.K;

  S('a5_open', 'tower_base', 0.3, '',
    'برجِ سپیده. از دور کوچک بود؛ از این‌جا، آسمان را سقف نکرده، فقط تکیه داده است. ~ پله‌هایش از خاکستری‌اند که سفت شده. و بالا، لرزان، نوری که دلش می‌خواهد دعوتت کند و نمی‌داند چطور.',
    'Tower of Dawn. From afar it was small; from here it does not roof the sky, it only leans on it. ~ Its stairs are made of hardened ash. And far above, wavering, a light that wants to welcome you and does not know how.',
    [C('بالا برو', 'Climb', 'a5_stairs', 'd+1')], { jr: ['به برجِ سپیده رسیدی.', 'You reached the Tower of Dawn.'] });

  S('a5_stairs', 'tower_base', 0.5, 'shade',
    'هر پله یک نجوا دارد: اسمِ کسی که رفت. «کیومرث… آوا… ارژنگ…» هشت اسم. ~ و آخرین پله، چیزی دارد که قبلی‌ها ندارند: اسمِ تو، هنوز ننوشته.',
    'Each step has a whisper: the name of someone who went up. “Keyumars... Ava... Arzhang...” Eight names. ~ And the last step holds something the others do not: your name, not yet written.',
    [K('ذهنت را بسپار، بالا برو', 'Brace your mind and climb', 'mind', 8, 'a5_hall', 'a5_stairs_bad', { tag: 'fear' }),
      C('با دوستانت دست‌به‌دست بالا برو', 'Climb hand in hand with your friends', 'a5_hall', 'hp+3', 'pn>=2', { hide: true })],
    { ck: true, on: 'c:a5_stairs' });
  S('a5_stairs_bad', 'tower_base', 0.6, 'shade',
    'نجواها در سرت می‌خزند. وقتی به پله‌ی آخر می‌رسی، چیزی از آرامشت را جا گذاشته‌ای.',
    'The whispers creep into your head. By the last step you have left a share of your calm behind.',
    'a5_hall', { on: 'hp-8 fl-3' });

  S('a5_hall', 'tower_in', 0.55, '',
    'تالارِ هشت مجسمه، دقیقاً مثل گردنه: هشت چهره، هشت فانوس خاموش. فقط یک جای خالی هست، با مکانی که اندازه‌ی تو است. ~ و پیش‌رویتان، پلکانی مارپیچ به سوی نور.',
    'The hall of eight statues, just as in the pass: eight faces, eight dead lanterns. Only one place is empty, a place your size. ~ And ahead, a spiral stair up toward the light.',
    [C('به‌سوی نور برو', 'Go up toward the light', 'a5_keeper', '', '', {})], { on: 'c:a5_hall' });

  S('a5_keeper', 'tower_top', 0.7, 'keeper',
    'بالای برج، دایره‌ای از نورِ سپید. در مرکزش، زنی نشسته، ساکت، شبیه کسی که خواب می‌بیند. صورتش جوان است و چشم‌هایش، پیر. ~ «مهتاب،» زیر لب می‌گویی؛ و او لبخند می‌زند، مثل کسی که اسمش را بعد از چهل سال شنیده.',
    'At the top of the tower, a circle of white light. At its center a woman sits, still, like one who dreams. Her face is young and her eyes are old. ~ “Mahtab,” you whisper; and she smiles, like someone hearing her name after forty years.',
    'a5_keeper2', { ck: true, big: true, on: 'c:a5_keeper' });
  S('a5_keeper2', 'tower_top', 0.75, 'keeper',
    '«من نگهبان نیستم. من فتیله‌ام.» می‌گوید. «چراغِ بزرگ از چهل سال پیش گرسنه است، و هر حامل، سیرش می‌کند و برای مدتی خاموش می‌شود. اگر تو سیرش کنی، سی سال دیگر روشن است.» ~ نگاهش به همراهانت می‌افتد؛ آهسته، مهربان. «اگر یکی از این‌ها جایم را بگیرد، دیگر چراغ را نیازی نیست… خودم آزاد می‌شوم.»',
    '“I am not the keeper. I am the wick.” she says. “The Great Lantern has been hungry for forty years, and each bearer feeds it and it goes quiet for a while. If you feed it, it burns thirty years more.” ~ Her eyes rest on your companions, slow and kind. “If one of these takes my place, the lantern needs no more... and I am free.”',
    [C('بپرس: «راه دیگری هست؟»', 'Ask: “Is there another way?”', 'a5_other', ''),
      C('«خودم می‌مانم.»', '“I will stay.”', 'a5_choice', ''), C('«فانوس را بده و من برگردم.»', '“Give me the lantern and let me go back.”', 'a5_choice', '', '', { hide: true })]);
  S('a5_other', 'tower_top', 0.7, 'keeper',
    '«نمی‌دانم.» مهتاب می‌گوید، صادقانه. «اگر هزار آتشِ کوچک بود… اگر هر کس بخشی از نور را نگه می‌داشت و هیچ‌کس همه‌اش را…» ~ سرش را تکان می‌دهد. «ولی یک نفر باید چراغ را روشن کند.»',
    '“I do not know.” Mahtab says honestly. “If there were a thousand small fires... if everyone kept a part of the light and no one all of it...” ~ She shakes her head. “But one person has to light the lamp.”',
    'a5_choice', { on: 'cx:thousand_fires' });
  S('a5_choice', 'tower_top', 0.9, 'keeper',
    'دایره‌ی نور تمام فضا را می‌گیرد. هرچه تا اینجا دیده‌ای: نان، خاکستر، چشمانِ بهرام، آوازِ ماهک، دستانِ نسیم. ~ ^و اکنون، باید انتخاب کنی.',
    'The circle of light fills everything. All you have seen so far: bread, ash, Bahram\'s eyes, Mahak\'s song, Nasim\'s hands. ~ ^And now, you must choose.',
    [C('فانوس را به چراغِ بزرگ بده؛ خودت را هم', 'Give the lantern to the Great Lamp; and yourself', 'a5_pyre', '', ''),
      C('هیچ‌کس نماند؛ اخگر را به هزار آتشِ کوچک بسپار', 'Let no one stay; scatter the ember into a thousand small fires', 'a5_fires', '', 'pn>=2 r:simin>=1|r:nasim>=1|r:mahak>=1|r:bahram>=1 f:truth|cx:thousand_fires', { hide: true }),
      C('حقیقت را بگو و با هم روبه‌رو شوید', 'Speak the truth and face it together', 'a5_honest', '', 'f:truth pn>=1 hp>=30', { hide: true }),
      C('بگذار مهتاب آزاد شود؛ یکی از همراهانت بماند', 'Let Mahtab go; one of your companions stays', 'a5_pyre_comp', '', 'pn>=1 hp<=60', { hide: true }),
      C('بی‌هیچ‌کس برگرد؛ شعله را برای خودت نگه دار', 'Return alone; keep the flame for yourself', 'a5_lone', ''),
      C('هشت مجسمه را بیدار کن؛ هیچ‌کس تنها نماند', 'Wake all eight statues; let no one stay alone', 'a5_true', '', 'f:all_endings f:truth pn>=3 hp>=50 fl>=30', { hide: true })],
    { big: true });

  S('a5_dawn', 'dawn', 0.1, '',
    'تو می‌مانی. مهتاب، وقتی بیرون می‌رود، بیش از یک نفس صبح را می‌بوید. ~ سپیده‌ای که بالا می‌آید، تازه است و کوتاه‌عمر؛ و بی‌هیچ ضمانتی. ~ ولی تا لحظه‌ای که می‌ماند، قشنگ است.',
    'You stay. When Mahtab steps out she breathes in more than one morning. ~ The dawn that rises is new and brief, and guaranteed by nothing. ~ But for as long as it lasts, it is beautiful.',
    null, { end: 'dawn', on: 'sc+20' });
  S('a5_pyre', 'tower_top', 0.5, 'keeper',
    'می‌مانی؛ و وقتی هر دو، تو و مهتاب، به چراغ می‌رسید، چراغ خاموش‌تر از همیشه است. ~ ولی گرسنگی‌اش را سیر می‌کنی. سپیده می‌آید، دیرتر از وعده، نه به‌اندازه‌ی کسی که امیدش را داشت.',
    'You stay; and when both of you, you and Mahtab, reach the lamp it is dimmer than ever. ~ But you feed its hunger. Dawn comes, later than promised, not as much as anyone had hoped.',
    'a5_dawn');
  S('a5_pyre_comp', 'tower_top', 0.8, 'keeper',
    'کسی که می‌ماند، بی‌صدا دستش را در دستِ مهتاب می‌گذارد. ~ مهتاب بیرون می‌رود و زیر نورِ سپیده‌ی دروغین، دیرتر از آنچه فکر می‌کرد، گریه می‌کند. ^و تو، که زنده‌ای، ایستاده‌ای.',
    'The one who stays silently puts their hand in Mahtab\'s. ~ Mahtab walks out and under a false dawn cries, later than she thought she would. ^And you, who are alive, are standing.',
    null, { end: 'pyre', on: 'sc+5 hp-30' });
  S('a5_lone', 'tower_top', 0.7, 'keeper',
    'مهتاب سر تکان می‌دهد و بی‌هیچ سرزنشی کنار می‌رود. ~ پایین که می‌آیی، فانوس هنوز در دستت است. ولی شب، {n}، خیلی صبور است.',
    'Mahtab nods and steps aside without reproach. ~ When you come down the lantern is still in your hand. But the night, {n}, is very patient.',
    null, { end: 'lone', on: 'sc+10' });
  S('a5_honest', 'tower_top', 0.4, 'keeper',
    'می‌گویی؛ هرچه می‌دانی: استاد، دختر، نامه، فروخته‌ها. و همراهانت، بی‌صدا، دست‌هایشان را به دست تو می‌دهند. ~ دایره‌ی نور تنگ می‌شود؛ مهتاب لبخند می‌زند، و چراغ، به جای خوردن، گوش می‌دهد.',
    'You tell everything you know: the master, the daughter, the letter, the sold. And your companions, without a word, give you their hands. ~ The circle of light tightens; Mahtab smiles, and the lamp, instead of eating, listens.',
    null, { end: 'honest', on: 'sc+15' });
  S('a5_fires', 'dawn', 0.1, '',
    'اخگر را بین هر کس که همراهت بود تقسیم می‌کنی؛ هر کدام جرقه‌ای در فانوسِ کوچکِ خود می‌برند. ~ و پایین، از سوی بازار، از سوی دشت، از بندر، دانه‌دانه چراغ‌هایی که هیچ‌کس نیست روشن کند، روشن می‌شوند. ~ شب هنوز هست؛ ولی دیگر تنها نیست.',
    'You divide the ember among everyone who walked beside you; each carries a spark in a small lantern of their own. ~ And down below, from the bazaar, from the plain, from the harbor, lamps no one lit begin to burn, one by one. ~ The night is still there; but it is no longer alone.',
    null, { end: 'fires', on: 'sc+30' });
  S('a5_true', 'dawn', 0.05, '',
    'همه‌ی هشت مجسمه بیدار می‌شوند، با فانوس‌هایی که یکی‌یکی روشن می‌گردند. ~ تالارِ اخگرها: آنان که قبل از تو رفتند، و تو، که اجازه دادی هیچ‌کدام تنها نمانند.',
    'All eight statues wake, their lanterns lighting one by one. ~ The Hall of Embers: those who went before you, and you, who let none of them stay alone.',
    null, { end: 'true', on: 'sc+50' });
  S('a5_ash', 'tower_top', 0.9, '',
    'شعله در پله‌ی آخر می‌میرد. ~ دایره‌ی نور هنوز هست، بی‌اعتنا، و در تالار، جایی خالی که اندازه‌ی توست، منتظر.',
    'The flame dies on the last step. ~ The circle of light is still there, indifferent, and in the hall a place your size stays empty, waiting.',
    null, { end: 'ash5' });
  S('ash_any', 'void', 0.8, '',
    'شعله خاموش می‌شود و شب، آرام و کامل، بالا می‌آید.', 'The flame goes out and the night rises, calm and complete.', null, { end: 'road' });
  S('dsp_ash', 'void', 0.8, '',
    'شعله در راه خاموش می‌شود. جاده بدون تو ادامه پیدا می‌کند.', 'The flame goes out on the road. The road goes on without you.', null, { end: 'road' });
})(window.AK = window.AK || {});
