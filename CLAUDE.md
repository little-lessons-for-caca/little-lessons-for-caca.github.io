# Little Lessons — notes for any AI working on this repo

A GitHub Pages site of short, playful lessons for kindergarten children
(K3, about 5 years old). Live at https://little-lessons-for-caca.github.io/

This repo is **public**. Never put personal data in it: no real names of
children, parents, teachers or schools, no photos, no account names.

## Layout

| Path | What |
|---|---|
| `index.html` | Lesson list. One card per lesson; add a card when you add a lesson |
| `<lesson>/index.html` | The built lesson page. **Generated — do not edit by hand** |
| `<lesson>/a/*.mp3` | Voice clips, one per line |
| `tools/<lesson>/template.html` | The lesson's source. Edit this |
| `tools/<lesson>/lines.json` | Every spoken line, key → sentence. Also shown as the caption |
| `tools/<lesson>/voices.json` | First letter of a line's key → character voice |
| `tools/build.py` | template + lines → `<lesson>/index.html` |
| `tools/gen_voice.py` | lines → mp3 clips (Kokoro TTS; setup is in the file's docstring) |
| `tools/shot.py` | Screenshots at desktop, phone-portrait and phone-landscape sizes |

Lessons so far: `day-night/` (why we have day and night), `seasons/` (why Hong Kong
has four seasons). The lessons share the same cast (Mimi the cat lives in Hong Kong,
Sam the bear lives on the far side, the Sun), the same voices and the same look.

`korean/` and `korean-phone/` are separate on purpose: the owner asked for them not to
follow the other lessons' look, cast or play. Shared code is in `korean/shop.js`.
- `korean/` is for a TV or computer. The child must never need to tap, click or answer:
  one press by a grown-up starts an episode and the rest runs by itself. Keep it working
  with a TV remote and old TV browsers. It embeds YouTube (the exception to "no external requests").
  Teaching happens **inside** the episode, not before it: Tori watches along like a tutor. **Whenever Tori talks, the show
  stands still** (the owner asked for that): for a remark or a recall question the picture freezes and Tori talks beside
  it; for a word lesson a shutter comes down over it. Then the show goes on exactly where it was. (The owner rejected a
  shrinking player, slow motion, talking over the show, and any visible YouTube button.) A paused player is clean, but a
  button sits in the middle for 4 seconds after every play or seek. So there are two players, one behind the other: the
  back one runs up silently to the same moment and they change places. See "Stopping the show" in the template. The
  player frame is twice as tall as the picture, so YouTube's title and logo fall outside it.
  No YouTube controls may show. Our own bar lies over the picture and looks like YouTube's (the owner asked for that):
  it shows for 3 seconds after the mouse or a key is used, and while paused. Pause is a plain pause, without the shutter.
  On a remote: OK and the arrows. Some send a key and a click for one press, so `pause()` ignores a second within 0.35 s.
  The show starts behind Tori's greeting until YouTube's title is gone, and the mouse cannot reach the player.
  It starts by itself after 8 seconds. Browsers refuse sound before the first press, so it may start silently with Tori's
  words written out; any press adds the sound. An episode stays locked until the phone game of the one before is passed; the
  phone tells the TV through PeerJS (`korean/peerjs.min.js`, MIT, pairing by the QR code at the end of an episode).
  Voices are ElevenLabs, not `gen_voice.py`: English "Cherry Twinkle" (eleven_v4, tagged [excited, playful, talking to a
  little kid]), Korean "Yooni" (eleven_v4, asked to speak very slowly, then slowed to about 0.7 with rubberband).
  Keep the Korean slow.
  Keep it light: about one short comment a minute. Only teach words that are really said in the episode.
  Cue times are in `EPISODES` in `korean/shop.js`. The player must never move or resize.
  When `shop.js` changes, raise the `?v=` number in both templates so browsers fetch the new one.
  How a word is taught on the TV: hear it slowly (its blocks light up), say it together, "Your turn!" with a silent gap,
  hear it at normal speed, and Tori acts it out. Later a recall cue (`ask`) shows only the picture and waits before
  telling; some recall words from the episode before. After the episode: a quiz that answers itself, then one
  reusable phrase (`주세요`).
  Clips: `k_` slow word, `kf_` normal speed, `ks_<word>_<n>` one block, `kp_` the phrase with the word, `n_` Tori.
- `korean-mic/` is the same page with a microphone: a word lesson only ends when the child has said the word. It is built
  from `tools/korean/` by `build.py korean` (`window.MIC`); never edit it. The browser does the listening (Web Speech API,
  on the device if it can); `close()` and `ALSO` in `korean/listen.js` (shared with the phone) judge kindly. After adding words, check that each new word
  is accepted and the other words are not. A grown-up can go past a word with the right arrow. Headless Chromium's small build crashes on
  `SpeechRecognition.available()`; test with the full one (`channel: 'chromium'`).
- `korean-phone/` is where the child plays. Passing an episode unlocks the next one. Four kinds of round: pick the
  picture, who says it right, build the word from its blocks, give what was asked for. A missed round comes back until
  it is right first time. Nothing may give the
  answer away: only Korean first, the scene and its English line (`BEFORE`, `AFTER`, `n_g_*`) are acted out after the right
  choice. Difficulty follows each word (`STATS`, `choices()`): two choices after a miss, which is first taught again
  (`teach()`), four once it was right twice in a row; such a word is also built without its letters shown. "Today" is spaced review (1, 2, 4, 7, 15, 30 days, kept in localStorage). After it she picks
  one present a day (`PRESENTS`) and drags it where she likes in "My shop"; no streaks, on purpose. "Open!" there brings
  six customers who ask in Korean in ever new combinations (`openShop`, `ask`; clips `say_*`). It does not unlock anything.
  In story and give rounds
  she says the word (`speak()`): a grown-up allows the microphone once (`ask`), two tries, then she taps the bubble and
  says it along, so nobody gets stuck; the same happens without a microphone. 「家長」 on the home screen (`report()`) lists
  remembered and shaky words and one sentence for today (`SAY`). "My words" is the
  word book, with letters and a note (`tip`) meant for adults too.
- Use only original characters, never artwork from the show.

## Changing a lesson

1. Edit `tools/<lesson>/template.html` and/or `lines.json`.
2. If a line's wording changed or is new: `python3 tools/gen_voice.py <lesson> <key>...`
   Keep each character's voice from `voices.json` so the cast sounds the same.
3. `python3 tools/build.py <lesson>`
4. `python3 tools/shot.py <lesson>` and **look at all three screenshots**.
5. Commit and push to `main`; Pages redeploys in about a minute.

## Adding a lesson

Copy the shape of `day-night`: a folder under `tools/` with the three source
files, a built folder at the root, and a card in the root `index.html`.
A lesson is one self-contained page: no frameworks, no build step beyond
`tools/build.py`, no external requests except Google Fonts.

## Commits

Author every commit as `Little Lessons <lessons@users.noreply.github.com>`
(`git -c user.name=... -c user.email=... commit`). The owner does not want a
personal account name in this repo's history or URLs. Do not edit files
through the GitHub web UI for the same reason.

## What makes a lesson work for 5-year-olds (learned on day-night)

- **Check the science before the fun.** State what is simplified in the
  page's Teacher notes. If something moves, verify its direction (the first
  AI-generated globe spun the wrong way).
- **Hands first, words second.** The child does something on every step:
  tap, drag, hold, choose a picture. Most children this age cannot read, so
  every instruction is spoken and every choice has a picture.
- **Vary the action.** The first draft asked "day or night?" four times and
  was boring. Mix tapping characters, moving things and picture questions,
  about nine small steps, a star for each, confetti at the end.
- **Cute, named characters** with big heads and faces that react (hop when
  tapped, sleep at night). Stick figures were rejected.
- **Voice must sound natural.** The browser's built-in speech was rejected as
  robotic; use pre-generated clips. Write lines the way a kind teacher talks:
  short sentences, one idea each.
- **Never fail a child.** A wrong answer gets a gentle hint and another try.
- **Show when to act.** The button the child must press wiggles until pressed.
- **A Start button** opens the lesson; browsers will not play sound before a tap.
- **Phone, tablet and projector.** Everything needed to play fits one screen
  with no scrolling; on phones the caption-and-button bar sticks to the
  bottom. Touch targets are at least 44px.
- A lesson has a guided mode (Adventure) and a free mode (Free play), plus
  collapsed Teacher notes: learning goal, key words, an off-screen activity
  before and after, and what is simplified.
