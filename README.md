# Little Lessons

Short, playful science and maths lessons for young children, published with GitHub Pages.

Each lesson lives in its own folder with an `index.html`. To add a lesson, add a folder and a card in the root `index.html`.

- `day-night/`: Why do we have day and night? (K3, English voice-over)
- `seasons/`: Why does Hong Kong have four seasons? (K3, English voice-over)
- `solid-shapes/`: 立體圖形星球 – roll, turn, compare and count 3D shapes (K3, Cantonese voice-over).
- `korean/`: Korean Cookie Shop – TV and computer page. It starts by itself and runs with no input: the YouTube episode plays while Tori, a tutor, comments on the story and stops it now and then to teach five Korean words (age 5, English voice-over).
- `korean-mic/`: the same page with a microphone; the episode goes on once the child has said the word. Built together with `korean/`.
- `korean-phone/`: Cookie Shop Game – phone practice for the same words. Passing one episode unlocks the next.

For the Cantonese lesson, edit `tools/solid-shapes/template.html`. To change speech, edit the matching `lines.json`, then run `node tools/solid-shapes/voice.cjs` on Windows with the Tracy Cantonese voice and FFmpeg. This builds the local MP3 sprites, checks each segment and updates the time offsets in the template. Run `python tools/build.py solid-shapes` after any source changes. Serve the site over HTTP for audio playback.

The two Korean pages share `korean/shop.js` (hand-written: words, episodes, drawings, sound), and the header of that file says how to add an episode. Build with `tools/build.py korean` and `tools/build.py korean-phone`. All voices on these two pages were made with ElevenLabs (see CLAUDE.md); `gen_voice.py` is not used for them. Passing a phone game opens the next episode on the TV through [PeerJS](https://peerjs.com) (MIT, `korean/peerjs.min.js`).
