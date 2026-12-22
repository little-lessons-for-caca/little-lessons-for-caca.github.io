# Little Lessons

Short, playful science and maths lessons for young children, published with GitHub Pages.

Each lesson lives in its own folder with an `index.html`. To add a lesson, add a folder and a card in the root `index.html`.

- `day-night/`: Why do we have day and night? (K3, English voice-over)
- `seasons/`: Why does Hong Kong have four seasons? (K3, English voice-over)
- `solid-shapes/`: 立體圖形星球 – roll, turn, compare and count 3D shapes (K3, Cantonese voice-over).

For the Cantonese lesson, edit `tools/solid-shapes/template.html`. To change speech, edit the matching `lines.json`, then run `node tools/solid-shapes/voice.cjs` on Windows with the Tracy Cantonese voice and FFmpeg. This builds the local MP3 sprites, checks each segment and updates the time offsets in the template. Run `python tools/build.py solid-shapes` after any source changes. Serve the site over HTTP for audio playback.
