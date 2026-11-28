# The calendar countdown — Version 2

A retro desktop advent calendar built with HTML, CSS and vanilla JavaScript. No build tools or Python server required.

## Run it
1. Extract the folder.
2. Open it in VS Code.
3. Use the Live Server extension, or open `index.html` directly.
4. Press **ENTER ARCHIVE**.
5. Use **PREVIEW: ON** to test all 24 files before December.

## What's new
- Responsive desktop interface with draggable windows.
- 24 daily files with mixed narrative, personal notes and interactive surprises.
- Canvas maze (Backrooms) and clickable hidden-token search.
- Small choices, logic puzzle, signal decoding and starfield interaction.
- Audio controls with generated ambient sound and short synthesized UI sounds.
- Progress saved locally in the browser.

## Audio: adding actual songs
The current audio engine creates a quiet synthetic ambient bed and UI tones with the Web Audio API. It intentionally does not bundle copyrighted recordings.

To add music you have permission to use:
1. Put your audio file in `assets/music/`.
2. Add your authorized MP3 files using these exact filenames: `fly-me-to-the-moon.mp3` and `otsukare-summer.mp3`.
3. Files 8 and 11 will automatically play those local tracks when AUDIO is enabled. If a file is absent or blocked, the project falls back to its synthesized motif. Use files you created, licensed tracks, or an authorized embed/player. Some services restrict direct playback or downloading.
4. Browsers require a user interaction before audio can start, so keep the AUDIO button.

## Animated ASCII (files 2, 9, 13 and 20)
Files 2, 9, 13 and 20 use animated ASCII pieces from [ascii-magic.com](https://www.ascii-magic.com/ascii), drawn with dots: `rocket-launch` for "The Space Journey", `earth-rotating` for "Rotating Earth", `orbiting-planets` for "Orbiting Planets" and `spiral-galaxy` for "Spiral Galaxy". The custom element script is loaded once in `index.html`, and the elements themselves live in `scripts/games.js`. They play only while their window is visible and fall back to the first frame when the visitor prefers reduced motion. No local video or GIF file is needed; if the CDN is unreachable, the window shows "ASCII TRANSMISSION UNAVAILABLE".

File 3 ("A Bouquet For You") uses the local ASCII engine in `scripts/ascii.js` (`drawBouquet`): a 75 × 39 grid with curved stems, seven flower species, baby's breath, wrapping paper, a ribbon and falling petals. It also respects reduced motion and restarts on click.

## Personalize before sharing
- `scripts/data.js`: dates, titles, French texts and the 24 file types.
- `scripts/games.js`: mini-game behavior and content.
- `scripts/audio.js`: ambient audio, sound effects and per-file motifs.
- Replace the bracketed text in file 18 with a genuine, specific observation.
- Adjust the final invitation if you want it to sound more like you.

## Notes
- The calendar uses dates from December 1–24, 2026.
- Preview mode unlocks every file for testing.
- Opened files are stored in `localStorage` on the visitor's browser. They are not sent to you or synchronized between devices.
- The project is deliberately dependency-free. Phaser or GSAP can be added later if you decide to build larger games or more elaborate animation sequences.
