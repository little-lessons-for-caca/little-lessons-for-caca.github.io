/* Shared by korean/ (TV and computer) and korean-phone/ (practice game). Hand-written, edit here.
   To add an episode: add its words to WORDS, a pose for each in who(), an entry in EPISODES,
   the clips k_<word>.mp3 (ElevenLabs) and n_w_<word>.mp3, and a scene in tools/korean-phone/template.html.
   Smart-TV browsers can be years old: no optional chaining, no replaceAll, no CSS aspect-ratio. */
const WORDS = {
  hi:     {ko:'안녕',   en:'hello',      zh:'你好'},
  cookie: {ko:'쿠키',   en:'cookie',     zh:'曲奇'},
  yum:    {ko:'맛있어', en:'yummy',      zh:'好吃'},
  no:     {ko:'안 돼',  en:'no, don’t',  zh:'不可以'},
  like:   {ko:'좋아',   en:'I like it',  zh:'喜歡'},
  thanks: {ko:'고마워', en:'thank you',  zh:'多謝'},
  sorry:  {ko:'미안해', en:'I’m sorry',  zh:'對不起'},
  pretty: {ko:'예뻐',   en:'pretty',     zh:'好靚'},
  friend: {ko:'친구',   en:'friend',     zh:'朋友'},
  go:     {ko:'가자',   en:'let’s go',   zh:'我們走吧'},
};
/* Videos are on the show's own channel, @teeniepingTV. */
const EPISODES = [
  {video:'pglnkdt-RSk', cover:'cookie', words:['hi', 'cookie', 'yum', 'no', 'like']},          // 1화 엉망진창 쿠키 만들기
  {video:'nFl47Dx1qco', cover:'pretty', words:['thanks', 'sorry', 'pretty', 'friend', 'go']},  // 2화 아잉핑이 너무해!
];
const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---- Drawings (all original) ---- */
const INK = '#4b2431';
const arm = (d, c) => `<path d="${d}" stroke="${INK}" stroke-width="27" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart = (x, y, s, f = '#cf1f5b') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9C-26-9-13-28 0-14 13-28 26-9 0 9Z" fill="${f}" stroke="${INK}" stroke-width="${4 / s}" stroke-linejoin="round"/>`;
const cookie = (x, y, s, bite) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${bite ? 'M30-34C12-50-22-48-38-26-54 0-44 32-14 43 14 52 46 34 46 4 34 8 28-2 32-10 20-14 22-28 30-34Z' : 'M0-46C28-48 47-26 46 0 47 28 26 47 0 46-27 47-47 27-46 0-47-27-27-46 0-46Z'}" fill="#e3a25c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-30-10Q-24-32-4-34" stroke="#f6c98d" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="${INK}"><circle cx="-14" cy="-12" r="7"/><circle cx="10" cy="-20" r="6"/><circle cx="2" cy="10" r="7"/><circle cx="-24" cy="14" r="5"/><circle cx="20" cy="24" r="6"/></g></g>`;
const gift = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-30" y="-18" width="60" height="44" rx="5" fill="#8fc5e8"/><path d="M0-18V26" stroke="#fff" stroke-width="10"/><path d="M0-18C-30-20-30-48-12-44-2-42 0-28 0-18 0-28 2-42 12-44 30-48 30-20 0-18Z" fill="#ffd257"/></g>`;
const bow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#ff7fb0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M0 0C-20-30-54-30-52-2-54 28-20 26 0 0ZM0 0C20-30 54-30 52-2 54 28 20 26 0 0Z"/><circle r="11" fill="#cf1f5b"/></g>`;
const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-15Q3-3 15 0 3 3 0 15-3 3-15 0-3-3 0-15Z"/>`;
const WHO = {
  tori: {body:'#ffe3ac', arm:'#ffe3ac', hat:`<path d="M66 46C44 40 48 12 72 18 80-2 120-2 128 18 152 12 156 40 134 46L131 62H69Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M69 62Q100 70 131 62" stroke="${INK}" stroke-width="5" fill="none"/>`},
  mint: {body:'#8ed8c0', arm:'#8ed8c0', hat:`<path d="M78 48C66 20 72 6 82 8 94 12 94 30 92 46M108 46C106 30 106 12 118 8 128 6 134 20 122 48" fill="#8ed8c0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`},
  bami: {body:'#a9573a', arm:'#a9573a', hat:`<path d="M100 44Q96 24 108 12" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M107 20C120 4 138 8 144 18 132 32 116 32 107 20Z" fill="#5fb878" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, face:'#f7cfa5'},
};
function who(name, pose) {
  const w = WHO[name], c = w.arm;
  const happy = `<path d="M70 104q9-12 18 0M112 104q9-12 18 0" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  const open = `<g fill="${INK}"><ellipse cx="79" cy="102" rx="8" ry="10"/><ellipse cx="121" cy="102" rx="8" ry="10"/></g><g fill="#fff"><circle cx="82" cy="98" r="3"/><circle cx="124" cy="98" r="3"/></g>`;
  const smile = `<path d="M90 118q10 12 20 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const laugh = `<path d="M86 116h28q-2 20-14 20t-14-20Z" fill="#cf1f5b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  const P = {
    idle:{face:open + smile, arms:arm('M46 132Q32 142 36 156', c) + arm('M154 132Q168 142 164 156', c)},
    hi:{face:open + laugh, arms:arm('M46 132Q32 142 36 156', c) + `<g class="wave">${arm('M152 126Q176 110 176 74', c)}</g>`},
    yum:{face:happy + `<path d="M84 115q16 14 32 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M102 121q1 17 11 15t3-20" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/><g fill="#e3a25c" stroke="${INK}" stroke-width="2.5"><circle cx="76" cy="130" r="4"/><circle cx="127" cy="131" r="4"/><circle cx="86" cy="139" r="3"/></g>`, arms:arm('M46 138Q30 128 51 117', c) + `<g class="beat">${cookie(166, 128, .52, 1)}</g>` + arm('M150 148Q160 156 168 148', c)},
    no:{face:`<g fill="${INK}"><circle cx="79" cy="104" r="8"/><circle cx="121" cy="104" r="8"/></g><path d="M66 87l24 8M134 87l-24 8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><ellipse cx="100" cy="122" rx="8" ry="6" fill="#cf1f5b" stroke="${INK}" stroke-width="4"/>`, arms:`<g class="beat">${arm('M50 172Q70 168 132 128', c)}${arm('M150 172Q130 168 68 128', c)}</g>`},
    like:{face:happy + laugh, arms:arm('M48 128Q18 104 42 66', c) + arm('M152 128Q182 104 158 66', c) + `<g class="beat">${heart(28, 44, .9)}${heart(172, 44, .9)}</g>`},
    thanks:{face:happy + smile, arms:`<g class="beat">${gift(100, 158, .9)}</g>` + arm('M48 136Q46 160 66 164', c) + arm('M152 136Q154 160 134 164', c)},
    sorry:{face:`<path d="M66 92l20-7M134 92l-20-7" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g fill="${INK}"><ellipse cx="79" cy="106" rx="8" ry="9"/><ellipse cx="121" cy="106" rx="8" ry="9"/></g><path d="M91 128q9-9 18 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M134 112q-11 17 0 19 11-2 0-19Z" fill="#6cc3f0" stroke="${INK}" stroke-width="3.5"/>`, arms:arm('M48 138Q62 166 94 156', c) + arm('M152 138Q138 166 106 156', c)},
    pretty:{face:happy + laugh, arms:arm('M46 140Q28 128 52 122', c) + arm('M154 140Q172 128 148 122', c), top:bow(100, name === 'tori' ? 58 : 46, 1) + `<g class="beat" fill="#ffd257" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${star(20, 70, 1)}${star(182, 62, 1.2)}${star(178, 160, .8)}</g>`},
    go:{face:open + laugh, arms:arm('M46 132Q26 140 24 122', c) + `<g class="wave"><path d="M172 112V18" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M172 20L222 36 172 54Z" fill="#cf1f5b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${arm('M152 130Q170 128 172 108', c)}</g>`, under:`<path d="M2 120h22M-6 146h28M4 172h22" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`},
  }[pose];
  return `${P.under || ''}<g class="bob"><path d="M76 184v8M124 184v8" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M100 44C146 44 166 82 164 124 163 166 138 186 100 186 62 186 37 166 36 124 34 82 54 44 100 44Z" fill="${w.body}" stroke="${INK}" stroke-width="5"/>${w.face ? `<path d="M100 72C136 70 148 92 146 116 144 140 126 150 100 150 74 150 56 140 54 116 52 92 64 70 100 72Z" fill="${w.face}"/>` : ''}${w.hat}<g fill="#ff8fa3" opacity=".75"><ellipse cx="62" cy="119" rx="9" ry="6"/><ellipse cx="138" cy="119" rx="9" ry="6"/></g>${P.face}${P.arms}${P.top || ''}</g>`;
}
const SPK = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 10v8h5l7 6V4L8 10Z" fill="currentColor"/><path d="M19 9q4 5 0 10M22.500 5.500q7 8.500 0 17" stroke="currentColor" stroke-width="2.600" fill="none" stroke-linecap="round"/></svg>';

function pic(key, name) {
  const art = key === 'cookie' ? cookie(100, 100, 1.75)
    : key === 'friend' ? `<g transform="translate(-14 44) scale(.74)">${who(name || 'tori', 'idle')}</g><g transform="translate(74 44) scale(.74)">${who('mint', 'hi')}</g>${heart(100, 34, .8)}`
    : who(name || 'tori', key);
  return `<svg viewBox="${key === 'go' ? '-10 0 236 200' : '0 0 200 200'}" aria-hidden="true">${art}</svg>`;
}

/* ---- Sound. A new scene bumps `run`, which silences and ends the old one. ---- */
const KO_CLIPS = document.currentScript.src.replace(/[^/]*$/, 'a/');
let run = 0, current = null;
const cache = {};
const clip = k => cache[k] || (cache[k] = Object.assign(new Audio((k[0] === 'k' ? KO_CLIPS : 'a/') + k + '.mp3'), {preload:'auto'}));
function hush() { run++; if (current) { current.pause(); current.done(); } return run; }
function play(k, rate = 1) {
  if (current) { current.pause(); current.done(); }
  return new Promise(res => {
    const a = clip(k); let t;
    a.done = () => { clearTimeout(t); a.onended = a.onerror = null; if (current === a) current = null; res(); };
    a.onended = a.onerror = a.done;
    t = setTimeout(a.done, 12000);
    a.currentTime = 0; a.playbackRate = rate; a.preservesPitch = true; current = a;
    a.play().catch(a.done);
  });
}
async function script(steps) { // runs steps in order until another scene starts
  const me = hush();
  for (const s of steps) { if (run !== me) return; await s(); }
}
const ko = (k, rate) => async () => { await play('k_' + k, rate); await wait(400); };
let actx;
function blip(f = 660) {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .12); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .26); } catch (e) {}
}
