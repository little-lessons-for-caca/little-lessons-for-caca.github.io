# Little Lessons

Short, playful science and maths lessons for young children, published with GitHub Pages.

Each lesson lives in its own folder with an `index.html`. To add a lesson, add a folder and a card in the root `index.html`.

- `day-night/`: Why do we have day and night? (K3, English voice-over)
- `seasons/`: Why does Hong Kong have four seasons? (K3, English voice-over)
- `solid-shapes/`: 立體圖形星球 – roll, turn, compare and count 3D shapes (K3, Cantonese voice-over).
- `korean/`: Korean Cookie Shop – five Korean words around one embedded YouTube episode (age 5, English voice-over, Korean words).

For the Cantonese lesson, edit `tools/solid-shapes/template.html`. To change speech, edit the matching `lines.json`, then run `node tools/solid-shapes/voice.cjs` on Windows with the Tracy Cantonese voice and FFmpeg. This builds the local MP3 sprites, checks each segment and updates the time offsets in the template. Run `python tools/build.py solid-shapes` after any source changes. Serve the site over HTTP for audio playback.

For the Korean lesson, the video id, words and rounds are at the top of the script in `tools/korean/template.html`. English lines use `tools/gen_voice.py korean`. The Korean word clips (`korean/a/k_*.mp3`) were made with ElevenLabs (voice "Yooni", Multilingual v2), because Kokoro has no Korean voice; `gen_voice.py` does not touch them. Add `?v=<YouTube id>` to the page address to try another video.
