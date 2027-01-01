/* Shared by korean/ (TV and computer) and korean-phone/ (practice game). Hand-written, edit here.
   To add an episode:
   1. Watch it and note when each thing happens. Pick about five words that are clearly SAID in it.
   2. Add the words to WORDS, with a drawing for each in pic(), and clips in korean/a/ (ElevenLabs): k_<word> slow,
      kf_<word> at normal speed, ks_<word>_<n> one per block, and kp_<word> for the two words in `please`.
   3. Add an entry to EPISODES. `heard` is when a word is said. `cues` is what Tori, the tutor, does and when:
      {t: seconds, line}            explain while the show creeps along silently in slow motion; t is when it is back to normal
      {t, line, word}               the same, and teach the word: end just before it is said, or talk in the gap after it
      {t, line, ask}                ask for a word met before (this episode or an earlier one), leave time to think, then say it.
                                    Space these out: the first a minute or more after teaching, later ones further apart
      {t, line, over: true}         talk over the show with its sound turned down, starting at t, for moments without dialogue
      A talk uses up a quarter of its length of the show before t (about 1.5 s for a line, 3 to 4 s with a word), so
      leave that much without dialogue. Slow motion, not pause: YouTube draws its title and buttons over
      the picture for 3 seconds after every pause or seek, and nothing can switch that off. Lines are in tools/korean/lines.json.
   4. Add the words' scenes to tools/korean-phone/template.html.
   Smart-TV browsers can be years old: no optional chaining, no replaceAll, no CSS aspect-ratio. */
const WORDS = { // syl: blocks, as the ks_ clips. do: what Tori acts out with the word. tip: for the word book
  hi:     {ko:'안녕하세요', en:'hello',          zh:'你好',       syl:['안녕', '하세요'],  do:'hi',    tip:'對大人或初次見面的人說。朋友之間說「안녕」就可以。'},
  cookie: {ko:'쿠키',       en:'cookie',         zh:'曲奇',       syl:['쿠', '키'],        do:'yum',   tip:'來自英文 cookie。ㅋ 要送氣，把手放在嘴前會感到風。'},
  snow:   {ko:'눈',         en:'snow',           zh:'雪',         syl:['눈'],              do:'like',  tip:'「눈」也是「眼睛」，要聽整句話才知道是哪一個。'},
  what:   {ko:'뭐야?',      en:'what’s that?',   zh:'甚麼來的？', syl:['뭐', '야?'],       do:'what',  tip:'對朋友或自己說的輕鬆講法。對大人要說「뭐예요?」。'},
  cat:    {ko:'고양이',     en:'cat',            zh:'貓',         syl:['고', '양', '이'],  do:'like',  tip:'韓國的貓不叫 meow，叫「야옹」。'},
  gift:   {ko:'선물',       en:'present',        zh:'禮物',       syl:['선', '물'],        do:'like',  tip:'來自漢字「膳物」。韓文有很多詞來自漢字，懂中文的人很佔便宜。'},
  oppa:   {ko:'오빠',       en:'big brother',    zh:'哥哥',       syl:['오', '빠'],        do:'hi',    tip:'只有女孩這樣叫哥哥或較年長的男性朋友，男孩要叫「형」。ㅃ 是緊音，不送氣。'},
  hurry:  {ko:'빨리',       en:'hurry up',       zh:'快點',       syl:['빨', '리'],        do:'hurry', tip:'韓國人常常連說兩次：「빨리빨리！」'},
  bite:   {ko:'한 입만',    en:'just one bite',  zh:'一口就好',   syl:['한', '입', '만'],  do:'bite',  tip:'한（一）＋입（口）＋만（只）。「입만」連起來讀成「임만」。'},
  rain:   {ko:'비',         en:'rain',           zh:'雨',         syl:['비'],              do:'sorry', tip:'「下雨了」是「비가 와요」，意思是「雨來了」。'},
};
/* One pattern for many words: ___ 주세요, please give me ___. Clips kp is the whole phrase. */
const PLEASE = '주세요', PHRASE = {cookie:'쿠키 주세요', cat:'고양이 주세요', gift:'선물 주세요', bite:'한 입만 주세요'};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/* A word as blocks that light up one by one while it is spoken */
const blocks = k => WORDS[k].syl.map(x => `<i>${x}</i>`).join(k === 'bite' ? '<u> </u>' : '');
const spell = (box, k, rate) => async () => {
  const el = $(box).querySelectorAll('i'), a = clip('k_' + k), len = (a.duration || 1.4) / (rate || 1) * 850, me = run;
  [].forEach.call(el, (x, n) => setTimeout(() => { if (run === me) x.className = 'lit'; }, len * n / el.length));
  await play('k_' + k, rate); [].forEach.call(el, x => { x.className = ''; }); await wait(400);
};
/* Videos are on the show's own channel, @teeniepingTV. Times are for these exact uploads. */
const EPISODES = [
  {video:'pglnkdt-RSk', cover:'cookie', words:['hi', 'cookie', 'snow', 'cat', 'what'], please:['cookie', 'cat'], hello:'n_hi1', // 1화 엉망진창 쿠키 만들기
    heard:[[154.9, 'hi'], [158.4, 'hi'], [266.5, 'hi'], [275.2, 'cookie'], [279.9, 'snow'], [301.3, 'what'], [429.2, 'cat'], [646.5, 'what']],
    cues:[
      {t:43.6,  line:'n_1a', pose:'what'},
      {t:154.6, line:'n_1c', word:'hi'},
      {t:211.5, line:'n_1d', over:true},
      {t:247.0, line:'n_r1', ask:'hi'},
      {t:265.4, line:'n_1f', word:'cookie'},
      {t:286.2, line:'n_1g', word:'snow'},
      {t:300.9, line:'n_1h', word:'what'},
      {t:332.8, line:'n_r2', ask:'cookie'},
      {t:362.8, line:'n_1i', pose:'yum'},
      {t:402.8, line:'n_1j', over:true},
      {t:422.2, line:'n_1k', word:'cat'},
      {t:477.2, line:'n_1l', pose:'what'},
      {t:512.0, line:'n_r3', ask:'snow'},
      {t:547.5, line:'n_r1', ask:'cat'},
      {t:582.0, line:'n_1m', over:true},
      {t:614.5, line:'n_1n', over:true},
      {t:646.4, line:'n_1o', word:'what'},
      {t:676.5, line:'n_1p', pose:'yum'},
    ]},
  {video:'nFl47Dx1qco', cover:'gift', words:['gift', 'oppa', 'hurry', 'bite', 'rain'], please:['gift', 'bite'], hello:'n_hi2', // 2화 아잉핑이 너무해!
    heard:[[39.1, 'gift'], [109.0, 'oppa'], [186.2, 'hurry'], [492.6, 'bite'], [675.6, 'rain']],
    cues:[
      {t:36.7,  line:'n_2a', word:'gift'},
      {t:73.1,  line:'n_2b', pose:'like'},
      {t:114.6, line:'n_2c', word:'oppa'},
      {t:150.2, line:'n_2d', over:true},
      {t:197.0, line:'n_2e', word:'hurry'},
      {t:262.5, line:'n_r1', ask:'gift'},
      {t:321.3, line:'n_2g', pose:'yum'},
      {t:355.0, line:'n_r2', ask:'cat'},
      {t:397.8, line:'n_r3', ask:'oppa'},
      {t:431.6, line:'n_2h', pose:'sorry'},
      {t:491.3, line:'n_2i', word:'bite'},
      {t:572.9, line:'n_2j', over:true},
      {t:596.5, line:'n_r2', ask:'hurry'},
      {t:624.6, line:'n_2k', over:true},
      {t:638.3, line:'n_2l', pose:'sorry'},
      {t:681.0, line:'n_2m', word:'rain'},
    ]},
];
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---- Drawings (all original) ---- */
const INK = '#4b2431';
const limb = (d, c) => `<path d="${d}" stroke="${INK}" stroke-width="32" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round"/>`;
const mitt = (x, y, a, c) => `<ellipse transform="translate(${x} ${y}) rotate(${a})" rx="13" ry="10.500" fill="${c}" stroke="${INK}" stroke-width="5"/>`;
const heart = (x, y, s, f = '#cf1f5b') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-26-9-13-28 0-14 13-28 26-9 0 9Z" fill="${f}" stroke="${INK}" stroke-width="${4 / s}" stroke-linejoin="round"/>`;
const cookie = (x, y, s, bite) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${bite ? 'M30-34C12-50-22-48-38-26-54 0-44 32-14 43 14 52 46 34 46 4 34 8 28-2 32-10 20-14 22-28 30-34Z' : 'M0-46C28-48 47-26 46 0 47 28 26 47 0 46-27 47-47 27-46 0-47-27-27-46 0-46Z'}" fill="#e3a25c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-30-10Q-24-32-4-34" stroke="#f6c98d" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="${INK}"><circle cx="-14" cy="-12" r="7"/><circle cx="10" cy="-20" r="6"/><circle cx="2" cy="10" r="7"/><circle cx="-24" cy="14" r="5"/><circle cx="20" cy="24" r="6"/></g></g>`;
const gift = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-30" y="-18" width="60" height="44" rx="5" fill="#8fc5e8"/><path d="M0-18V26" stroke="#fff" stroke-width="10"/><path d="M0-18C-30-20-30-48-12-44-2-42 0-28 0-18 0-28 2-42 12-44 30-48 30-20 0-18Z" fill="#ffd257"/></g>`;
const WHO = {
  tori: {body:'#ffe3ac', arm:'#ffe3ac', hat:`<path d="M66 46C44 40 48 12 72 18 80-2 120-2 128 18 152 12 156 40 134 46L131 62H69Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M69 62Q100 70 131 62" stroke="${INK}" stroke-width="5" fill="none"/>`},
  bro: {body:'#8a5bb0', arm:'#8a5bb0', face:'#f7cfa5', hat:`<path d="M58 52Q62 16 102 16T142 52Z" fill="#4aa8dd" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M54 54Q100 40 172 56" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/>`},
  bami: {body:'#a9573a', arm:'#a9573a', hat:`<path d="M100 44Q96 24 108 12" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M107 20C120 4 138 8 144 18 132 32 116 32 107 20Z" fill="#5fb878" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, face:'#f7cfa5'},
};
function who(name, pose) {
  const w = WHO[name], c = w.arm;
  const happy = `<path d="M70 104q9-12 18 0M112 104q9-12 18 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const open = `<g fill="${INK}"><ellipse cx="79" cy="102" rx="8" ry="10"/><ellipse cx="121" cy="102" rx="8" ry="10"/></g><g fill="#fff"><circle cx="82" cy="98" r="3"/><circle cx="124" cy="98" r="3"/></g>`;
  const smile = `<path d="M90 118q10 12 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const laugh = `<path d="M86 116h28q-2 20-14 20t-14-20Z" fill="#cf1f5b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  // back: limbs drawn behind the body. arms: drawn in front of it
  const L = limb('M52 132L29 148', c), R = limb('M148 132L171 148', c);
  const P = {
    idle:{face:open + smile, back:L + R},
    hi:{face:open + laugh, back:L + `<g class="wave">${limb('M146 126L180 92', c)}</g>`},
    yum:{face:happy + `<path d="M84 115q16 14 32 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M102 121q1 17 11 15t3-20" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/><g fill="#e3a25c" stroke="${INK}" stroke-width="2.5"><circle cx="76" cy="130" r="4"/><circle cx="127" cy="131" r="4"/><circle cx="86" cy="139" r="3"/></g>`, back:L, arms:`<g class="beat">${cookie(168, 132, .52, 1)}</g>` + mitt(150, 146, -30, c)},
    like:{face:happy + laugh, back:limb('M54 116L24 86', c) + limb('M146 116L176 86', c) + `<g class="beat">${heart(20, 50, .9)}${heart(180, 50, .9)}</g>`},
    sorry:{face:`<path d="M66 92l20-7M134 92l-20-7" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g fill="${INK}"><ellipse cx="79" cy="106" rx="8" ry="9"/><ellipse cx="121" cy="106" rx="8" ry="9"/></g><path d="M91 128q9-9 18 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M134 112q-11 17 0 19 11-2 0-19Z" fill="#6cc3f0" stroke="${INK}" stroke-width="3.5"/>`, arms:mitt(88, 158, 20, c) + mitt(112, 158, -20, c)},
    what:{face:`<g fill="${INK}"><circle cx="79" cy="104" r="9"/><circle cx="121" cy="104" r="9"/></g><g fill="#fff"><circle cx="82" cy="100" r="3"/><circle cx="124" cy="100" r="3"/></g><path d="M68 84q10-8 20-3M134 78l-20 4" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="125" rx="7" ry="8" fill="#cf1f5b" stroke="${INK}" stroke-width="4"/>`, back:limb('M52 136L22 124', c) + limb('M148 136L178 124', c), top:`<g class="beat"><path d="M168 42Q166 20 184 20T200 38Q200 50 186 56V66" stroke="${INK}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M168 42Q166 20 184 20T200 38Q200 50 186 56V66" stroke="#ffd257" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="186" cy="88" r="8" fill="#ffd257" stroke="${INK}" stroke-width="4.5"/></g>`},
    hurry:{face:open + laugh, back:limb('M52 128L24 112', c) + limb('M148 134L176 150', c), under:`<path d="M-10 92h26M-22 122h30M-16 152h30" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><g fill="#6cc3f0" stroke="${INK}" stroke-width="3.5"><path d="M34 46q-15 3-12 14 11 4 12-14ZM22 74q-13 0-12 10 9 5 12-10Z"/></g>`},
    bite:{face:happy + `<path d="M82 114h36q0 26-18 26t-18-26Z" fill="#cf1f5b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, back:L, arms:`<path d="M176 176V112" stroke="#fff" stroke-width="9"/><path d="M171 176V112M181 176V112" stroke="${INK}" stroke-width="3.5"/><g class="beat"><path d="M150 108C130 104 132 80 148 78 148 58 176 52 186 66 208 62 218 86 204 98 202 116 170 120 150 108Z" fill="#ffb0cd" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>` + mitt(170, 150, -10, c)},
  }[pose];
  return `${P.under || ''}<g class="bob">${P.back || ''}<path d="M76 184v8M124 184v8" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M100 44C146 44 166 82 164 124 163 166 138 186 100 186 62 186 37 166 36 124 34 82 54 44 100 44Z" fill="${w.body}" stroke="${INK}" stroke-width="5"/>${w.face ? `<path d="M100 72C136 70 148 92 146 116 144 140 126 150 100 150 74 150 56 140 54 116 52 92 64 70 100 72Z" fill="${w.face}"/>` : ''}${w.hat}<g fill="#ff8fa3" opacity=".75"><ellipse cx="62" cy="119" rx="9" ry="6"/><ellipse cx="138" cy="119" rx="9" ry="6"/></g>${P.face}${P.arms || ''}${P.top || ''}</g>`;
}
const SPK = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 10v8h5l7 6V4L8 10Z" fill="currentColor"/><path d="M19 9q4 5 0 10M22.500 5.500q7 8.500 0 17" stroke="currentColor" stroke-width="2.600" fill="none" stroke-linecap="round"/></svg>';

const sky = drops => `<g stroke="#4aa8dd" stroke-width="7" stroke-linecap="round">${drops.map(d => `<path d="M${d[0]} ${d[1]}l-5 15"/>`).join('')}</g>`;
const ART = {
  cookie:() => cookie(100, 100, 1.75),
  gift:() => gift(100, 114, 2.5),
  snow:() => `<g fill="#6cc3f0"><circle cx="22" cy="40" r="8"/><circle cx="176" cy="30" r="7"/><circle cx="34" cy="106" r="6"/><circle cx="182" cy="92" r="8"/><circle cx="52" cy="12" r="6"/><circle cx="14" cy="164" r="7"/></g><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><circle cx="100" cy="142" r="50" fill="#fff"/><circle cx="100" cy="70" r="36" fill="#fff"/><path d="M66 92q34 22 68 0l4 14q-38 22-76 0Z" fill="#cf1f5b"/><path d="M100 72l30 7-30 7Z" fill="#ff9d3c"/></g><g fill="${INK}"><circle cx="88" cy="62" r="5"/><circle cx="112" cy="62" r="5"/><circle cx="100" cy="130" r="5"/><circle cx="100" cy="154" r="5"/></g><path d="M52 136L22 116M148 136l30-20" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  cat:() => `<path d="M150 168q40-4 34-44-3-14 10-16" stroke="${INK}" stroke-width="25" fill="none" stroke-linecap="round"/><path d="M150 168q40-4 34-44-3-14 10-16" stroke="#ffb45e" stroke-width="15" fill="none" stroke-linecap="round"/><g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M56 190Q44 120 100 118T144 190Z" fill="#ffb45e"/><path d="M42 74L36 18 74 38Q100 30 126 38L164 18 158 74Q166 132 100 132T42 74Z" fill="#ffb45e"/><path d="M84 190q-4-30 16-32 20 2 16 32Z" fill="#fff"/></g><path d="M100 38v18M84 40l3 13M116 40l-3 13" stroke="#d9772b" stroke-width="6" stroke-linecap="round"/><g fill="${INK}"><ellipse cx="76" cy="80" rx="8" ry="10"/><ellipse cx="124" cy="80" rx="8" ry="10"/><path d="M93 94h14l-7 8Z"/></g><g fill="#fff"><circle cx="79" cy="76" r="3"/><circle cx="127" cy="76" r="3"/></g><path d="M86 108q7 8 14-3 7 11 14 3M28 88l26 4M26 106l28-4M172 88l-26 4M174 106l-28-4" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  oppa:n => `<g transform="translate(58 0) scale(.98)">${who('bro', 'idle')}</g><g transform="translate(-16 72) scale(.62)">${who(n, 'like')}</g>`,
  rain:n => `${sky([[16, 60], [30, 120], [184, 70], [176, 130], [8, 170], [190, 176]])}<g transform="translate(32 74) scale(.62)">${who(n, 'idle')}</g><path d="M136 176V40" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M14 78Q24 10 100 8T186 78Q172 64 157 78 143 62 128 78 114 62 100 78 86 62 72 78 57 62 43 78 28 64 14 78Z" fill="#cf1f5b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
};
function pic(key, name) {
  name = name || 'tori';
  return `<svg viewBox="${key === 'hurry' ? '-22 0 222 200' : '0 0 200 200'}" aria-hidden="true">${ART[key] ? ART[key](name) : who(name, key)}</svg>`;
}

/* ---- Sound. A new scene bumps `run`, which silences and ends the old one. ---- */
const KO_CLIPS = document.currentScript.src.replace(/[^/]*$/, 'a/');
let run = 0, current = null;
const cache = {};
const clip = k => cache[k] || (cache[k] = Object.assign(new Audio((k[0] === 'k' ? KO_CLIPS : 'a/') + k + '.mp3'), {preload:'auto'}));
let volume = 1; // 0 to 1, set by the TV page
function hush() { run++; if (current) { current.pause(); current.done(); } return run; }
function play(k, rate = 1) {
  if (current) { current.pause(); current.done(); }
  return new Promise(res => {
    const a = clip(k); let t, again = true;
    a.done = () => { clearTimeout(t); a.onended = a.onerror = null; if (current === a) current = null; res(); };
    a.onended = a.done;
    a.onerror = () => { if (!again) return a.done(); again = false; a.load(); go(); }; // a dropped connection: fetch the clip once more
    t = setTimeout(a.done, a.duration ? a.duration / rate * 1000 + 1500 : 12000); // in case the browser never says it ended
    const go = () => { a.currentTime = 0; a.volume = volume; a.playbackRate = rate; a.preservesPitch = true; a.play().catch(() => { if (!a.error && again) a.done(); }); };
    current = a; go();
  });
}
async function script(steps) { // runs steps in order until another scene starts
  const me = hush();
  for (const s of steps) { if (run !== me) return; await s(); }
}
const ko = (k, rate) => async () => { await play('k_' + k, rate); await wait(400); };

/* ---- Progress, and the link between the TV and the phone ----
   Progress is the number of episodes whose game is passed; it opens the next episode. If game and TV page run in the
   same browser they share it. Otherwise the phone scans the TV's QR code, which carries the TV's random id, and sends
   the number straight to the TV page (WebRTC). PeerJS's free public server only introduces the two; no names, no
   accounts. Both pages must be open at the same time; the phone tries again whenever its page is opened. */
const PASSED = 'korean-cookie-shop-passed', TV_ID = 'korean-cookie-shop-tv', LINK = 'korean-cookie-shop-link', mem = {};
const get = k => { try { return localStorage.getItem(k) || mem[k]; } catch (e) { return mem[k]; } };
const put = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} };
const passed = () => Math.min(EPISODES.length, +get(PASSED) || 0);
let peerLib;
const withPeer = () => peerLib || (peerLib = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = '../korean/peerjs.min.js';
  s.onload = () => window.Peer ? ok(window.Peer) : no(); s.onerror = no; document.head.appendChild(s);
}));
const LOCK = `<svg viewBox="0 0 44 44"><path d="M13 20V14a9 9 0 0 1 18 0v6" stroke="${INK}" stroke-width="5" fill="none"/><rect x="7" y="19" width="30" height="21" rx="6" fill="${INK}"/><circle cx="22" cy="29" r="3.500" fill="#fff"/></svg>`;
let actx;
function blip(f = 660) {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .26); } catch (e) {}
}
