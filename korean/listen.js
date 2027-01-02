/* Listening for a Korean word. Shared by korean-mic/ and korean-phone/; load it after shop.js. Hand-written, edit here.
   The browser does the work (Web Speech API): on the device where it can, otherwise the browser's maker does it on its
   servers. Nothing is recorded here. */
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIKE = '<span class="mic"><svg viewBox="0 0 40 40"><rect x="14" y="3" width="12" height="21" rx="6" fill="currentColor"/><path d="M8 18a12 12 0 0 0 24 0M20 30v7M13 37h14" stroke="currentColor" stroke-width="3.500" fill="none" stroke-linecap="round"/></svg></span>';
const TROUBLE = {'not-allowed':'請按網址列旁邊的圖示，允許使用咪高風', 'service-not-allowed':'這個瀏覽器不准辨認語音，請改用 Chrome', 'audio-capture':'找不到咪高風，請檢查有沒有接好', 'network':'辨認語音要上網，請檢查網絡', 'language-not-supported':'這個瀏覽器聽不懂韓文，請改用 Chrome'};
let local = false;
function listenHere() { // listen on the device itself if this browser can learn Korean
  const o = {langs:['ko-KR'], processLocally:true};
  if (Rec.available) Rec.available(o).then(a => a === 'available' ? true : a === 'unavailable' ? false : Rec.install(o)).then(ok => { local = !!ok; }).catch(() => {});
}
/* Korean as plain sounds: what small children (and the listening computer) mix up counts as the same */
const same = (from, to) => { const m = {}; from.split('').forEach((c, i) => { m[c] = to[i]; }); return c => m[c] || c; };
const LEADS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', TAILS = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const s1 = same('ㄲㅋㄸㅌㅃㅍㅆㅉㅊ', 'ㄱㄱㄷㄷㅂㅂㅅㅈㅈ'), s2 = same('ㅐㅒㅖㅑㅕㅛㅠㅝㅗㅙㅚ', 'ㅔㅔㅔㅏㅓㅓㅜㅓㅓㅞㅞ'), s3 = same('ㄲㅋㅌㅅㅆㅈㅊㅍ', 'ㄱㄱㄷㄷㄷㄷㄷㅂ');
const sounds = t => t.replace(/[^가-힣]/g, '').split('').map(c => { const n = c.charCodeAt(0) - 44032, l = LEADS[n / 588 | 0], e = TAILS[n % 28]; return (l === 'ㅇ' ? '-' : s1(l)) + s2(VOWELS[(n % 588) / 28 | 0]) + (e === ' ' ? '' : s3(e)); }).join('');
function close(word, said) { // 0 to 1: how much of the word's sounds are somewhere in what was said
  const a = sounds(word), b = sounds(said); if (!b) return 0;
  let row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return 1 - Math.min.apply(null, row) / a.length;
}
const ALSO = {rain:/^(b|be|bee|p|pea|pee)$/i, cookie:/cookie|^(투키|두키|쿡)/i, hi:/안녕/, cat:/고양/, snow:/^(는|누|운|문|누운|noon)$/i, what:/^(무야|뭐|모|머|뭐요|뭐예요)[?]?$/, oppa:/^(옵바|업빠)/};
// a short word has to be all there, a longer one two thirds; a little less after three tries
const matches = (k, said, tries) => close(WORDS[k].ko, said) >= (sounds(WORDS[k].ko).length < 5 ? 1 : tries < 3 ? .66 : .6) || !!ALSO[k] && ALSO[k].test(said.trim());
function hear(k, tries, ms) { // listen once. ok: the word was said. any: something was said. bad: why it cannot listen
  const me = run;
  return new Promise(res => {
    const r = new Rec(), out = {ok:false, any:false, said:''}; let t, w;
    const end = () => { clearTimeout(t); clearInterval(w); r.onend = r.onresult = r.onerror = null; try { r.abort(); } catch (e) {} res(out); };
    r.lang = 'ko-KR'; r.interimResults = true; r.maxAlternatives = 8;
    if (local) { r.processLocally = true; try { r.phrases = [new SpeechRecognitionPhrase(WORDS[k].ko.replace('?', ''), 3)]; } catch (e) {} }
    r.onresult = e => { for (let i = 0; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) { const said = e.results[i][j].transcript; if (!said.trim()) continue; out.any = true; if (!j) out.said = said; if (matches(k, said, tries)) { out.ok = true; out.said = said; return end(); } } };
    r.onerror = e => { if (local && e.error !== 'no-speech' && e.error !== 'aborted') local = false; else if (TROUBLE[e.error]) out.bad = e.error; };
    r.onend = end; t = setTimeout(end, ms || 9000); w = setInterval(() => { if (run !== me) end(); }, 100);
    try { r.start(); } catch (e) { end(); }
  });
}
