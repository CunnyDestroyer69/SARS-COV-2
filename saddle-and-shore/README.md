# Saddle & Shore

A browser game for learning a Texan accent and a New Zealand accent.

Run it: `python3 -m http.server` in this folder, then open `http://localhost:8000`. The microphone needs `localhost` or HTTPS.

- `index.html`, `css/`, `js/`: the game. No build step.
- `data/`: lessons (`base.js`, `tx.js`, `nz.js`, `missions.js`), clip indexes and the respelling dictionary.
- `audio/`: synthesized speech, one MP3 pack per stop.
- `tools/`: how the audio is made. `extract.js` lists every line in the lessons, `build_audio.py` speaks them with Kokoro using the accent rules in `accent.py`, `pack.py` bundles them, and `build_dict.py` makes the dictionary.

Live chat, dictation and synced progress need the Claude artifact version. Everything else works from this folder.
