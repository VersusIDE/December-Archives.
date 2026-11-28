# Graph Report - the-december-files-v2  (2026-11-28)

## Corpus Check
- 3 files · ~10,558 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 110 nodes · 169 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- ASCII Bouquet Renderer
- W.I.R.E.D. Archive Desktop UI
- Interactive Mini-Games
- Web Audio & SFX Engine
- Desktop Window & File Manager
- Local Preview HTTP Server
- Animated ASCII Scenes
- M101 Pinwheel Galaxy Imagery
- Poems & Literary Themes

## God Nodes (most connected - your core abstractions)
1. `initMaze()` - 9 edges
2. `W.I.R.E.D. Desktop Archive UI` - 8 edges
3. `Vanilla JS Script Bundle` - 8 edges
4. `drawBouquet()` - 7 edges
5. `init()` - 7 edges
6. `draw()` - 5 edges
7. `move()` - 5 edges
8. `result()` - 5 edges
9. `setEnabled()` - 5 edges
10. `drawMoon()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Le cœur muet (The Mute Heart)` --semantically_similar_to--> `Fragile Ace of Hearts`  [INFERRED] [semantically similar]
  assets/poems/La nuit des incompris.txt → assets/poems/Love Gamble.txt
- `Dependency-Free Architecture` --rationale_for--> `Vanilla JS Script Bundle`  [INFERRED]
  README.md → index.html
- `W.I.R.E.D. Desktop Archive UI` --implements--> `The Calendar Countdown (Version 2)`  [EXTRACTED]
  index.html → README.md
- `Web Audio Engine` --references--> `Footer Dock Controls`  [INFERRED]
  README.md → index.html
- `Local Authorized MP3 Tracks` --shares_data_with--> `Archive Track Audio Element`  [INFERRED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **W.I.R.E.D. Desktop Shell** — index_wired_archive_ui, index_boot_overlay, index_file_grid, index_dock_controls, index_window_layer [EXTRACTED 1.00]
- **Audio Playback and Fallback Pipeline** — readme_web_audio_engine, readme_local_tracks, index_audio_element, index_dock_controls [INFERRED 0.85]
- **ASCII Rendering System** — readme_animated_ascii, readme_local_ascii_bouquet, index_ascii_magic_cdn, index_client_scripts [INFERRED 0.85]

## Communities (10 total, 1 thin omitted)

### Community 0 - "ASCII Bouquet Renderer"
Cohesion: 0.19
Nodes (17): colorOf(), createGrid(), drawBackdrop(), drawBouquet(), drawFillers(), drawFlowers(), drawHead(), drawPetals() (+9 more)

### Community 1 - "W.I.R.E.D. Archive Desktop UI"
Cohesion: 0.15
Nodes (17): ASCII Magic CDN Script, Archive Track Audio Element, Boot Overlay and Visitor Identification, Vanilla JS Script Bundle, Footer Dock Controls, Desktop File Grid, Stylesheets and Retro Fonts, Window Layer and Toast Notifications (+9 more)

### Community 2 - "Interactive Mini-Games"
Cohesion: 0.23
Nodes (13): init(), syncScroll(), typeNextChar(), initMaze(), cellAt(), draw(), drawSweater(), move() (+5 more)

### Community 3 - "Web Audio & SFX Engine"
Cohesion: 0.31
Nodes (10): ensure(), fallback(), scene(), setEnabled(), sfx(), startAmbient(), stopAmbient(), stopNodes() (+2 more)

### Community 4 - "Desktop Window & File Manager"
Cohesion: 0.35
Nodes (11): clock(), dateAllowed(), fmtDate(), getDaysUntilChristmas(), info(), openFile(), openWindow(), progress() (+3 more)

### Community 5 - "Local Preview HTTP Server"
Cohesion: 0.20
Nodes (6): fs, http, mime, path, ROOT, server

### Community 6 - "Animated ASCII Scenes"
Cohesion: 0.54
Nodes (7): drawMoon(), drawSummer(), mount(), animate(), rect(), seededRandom(), text()

### Community 7 - "M101 Pinwheel Galaxy Imagery"
Cohesion: 0.47
Nodes (6): Galactic Core, M101 Pinwheel Galaxy Astronomical Image, False-Color Infrared and Optical Composite, Pinwheel Galaxy (Messier 101), Spiral Arms (Dust and Star-Forming Regions), Background and Foreground Starfield

### Community 8 - "Poems & Literary Themes"
Cohesion: 0.33
Nodes (6): Les âmes sourdes (The Deaf Souls), Le cœur muet (The Mute Heart), La nuit des incompris, Fragile Ace of Hearts, Love Gamble, The Queen Who Deals

## Knowledge Gaps
- **10 isolated node(s):** `False-Color Infrared and Optical Composite`, `Background and Foreground Starfield`, `Les âmes sourdes (The Deaf Souls)`, `The Queen Who Deals`, `Preview Mode` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 26 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Are the 3 inferred relationships involving `Vanilla JS Script Bundle` (e.g. with `Desktop File Grid` and `Window Layer and Toast Notifications`) actually correct?**
  _`Vanilla JS Script Bundle` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `False-Color Infrared and Optical Composite`, `Background and Foreground Starfield`, `Les âmes sourdes (The Deaf Souls)` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Are the 2 inferred relationships involving `init()` (e.g. with `games.js` and `typeNextChar()`) actually correct?**
  _`init()` has 2 INFERRED edges - model-reasoned connections that need verification._