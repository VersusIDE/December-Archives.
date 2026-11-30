# Graph Report - the-december-files-v2  (2026-11-30)

## Corpus Check
- 20 files · ~39,994 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 271 nodes · 673 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 53 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2fe41197`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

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
- Calendar Content Data
- scenes.js
- days-v2.js
- M101 Pinwheel Galaxy Astronomical Image
- Le cœur muet (The Mute Heart)
- envelope.js
- data.js
- starfield.js

## God Nodes (most connected - your core abstractions)
1. `px()` - 44 edges
2. `initCosmos()` - 42 edges
3. `rect()` - 41 edges
4. `vignette()` - 27 edges
5. `glow()` - 21 edges
6. `motes()` - 17 edges
7. `floorPlane()` - 15 edges
8. `draw()` - 15 edges
9. `disc()` - 14 edges
10. `line()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `save()` --indirect_call--> `stars()`  [INFERRED]
  scripts/games.js → scripts/companions.js
- `Le cœur muet (The Mute Heart)` --semantically_similar_to--> `Fragile Ace of Hearts`  [INFERRED] [semantically similar]
  assets/poems/La nuit des incompris.txt → assets/poems/Love Gamble.txt
- `Dependency-Free Architecture` --rationale_for--> `Vanilla JS Script Bundle`  [INFERRED]
  README.md → index.html
- `Local Authorized MP3 Tracks` --shares_data_with--> `Archive Track Audio Element`  [INFERRED]
  README.md → index.html
- `Interactive Mini-Games and Surprises` --references--> `Vanilla JS Script Bundle`  [EXTRACTED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **W.I.R.E.D. Desktop Shell** — index_wired_archive_ui, index_boot_overlay, index_file_grid, index_dock_controls, index_window_layer [EXTRACTED 1.00]
- **ASCII Rendering System** — readme_animated_ascii, readme_local_ascii_bouquet, index_ascii_magic_cdn, index_client_scripts [INFERRED 0.85]
- **Audio Playback and Fallback Pipeline** — readme_web_audio_engine, readme_local_tracks, index_audio_element, index_dock_controls [INFERRED 0.85]

## Communities (18 total, 2 thin omitted)

### Community 0 - "ASCII Bouquet Renderer"
Cohesion: 0.15
Nodes (64): 0(), 1(), 10(), 11(), 12(), 13(), 14(), 15() (+56 more)

### Community 1 - "W.I.R.E.D. Archive Desktop UI"
Cohesion: 0.11
Nodes (37): initCosmos(), addStar(), applyGravity(), buildConstellationSet(), buildDust(), clockNatural(), clusterDead(), constellationBox() (+29 more)

### Community 2 - "Interactive Mini-Games"
Cohesion: 0.35
Nodes (13): build(), clearHighlight(), dock(), enterArchive(), finish(), hasSeen(), init(), markSeen() (+5 more)

### Community 3 - "Web Audio & SFX Engine"
Cohesion: 0.19
Nodes (17): colorOf(), createGrid(), drawBackdrop(), drawBouquet(), drawFillers(), drawFlowers(), drawHead(), drawPetals() (+9 more)

### Community 4 - "Desktop Window & File Manager"
Cohesion: 0.15
Nodes (17): ASCII Magic CDN Script, Archive Track Audio Element, Boot Overlay and Visitor Identification, Vanilla JS Script Bundle, Footer Dock Controls, Desktop File Grid, Stylesheets and Retro Fonts, Window Layer and Toast Notifications (+9 more)

### Community 5 - "Local Preview HTTP Server"
Cohesion: 0.23
Nodes (14): init(), syncScroll(), typeNextChar(), initDnaHeart(), initMaze(), cellAt(), commentBacktrack(), draw() (+6 more)

### Community 6 - "Animated ASCII Scenes"
Cohesion: 0.28
Nodes (15): animateCountdownToZero(), clock(), dateAllowed(), fmtDate(), getDaysUntilChristmas(), info(), openFile(), openWindow() (+7 more)

### Community 7 - "M101 Pinwheel Galaxy Imagery"
Cohesion: 0.31
Nodes (10): ensure(), fallback(), scene(), setEnabled(), sfx(), startAmbient(), stopAmbient(), stopNodes() (+2 more)

### Community 8 - "Poems & Literary Themes"
Cohesion: 0.20
Nodes (6): fs, http, mime, path, ROOT, server

### Community 9 - "Calendar Content Data"
Cohesion: 0.42
Nodes (8): applyTheme(), build(), clearTimers(), finish(), later(), randomGlyphs(), restore(), ritual()

### Community 10 - "scenes.js"
Cohesion: 0.54
Nodes (7): drawMoon(), drawSummer(), mount(), animate(), rect(), seededRandom(), text()

### Community 11 - "days-v2.js"
Cohesion: 0.33
Nodes (10): init(), initAsmr(), initChests(), initIntro(), initSignal(), render(), renderAsmr(), renderChests() (+2 more)

### Community 12 - "M101 Pinwheel Galaxy Astronomical Image"
Cohesion: 0.47
Nodes (6): Galactic Core, M101 Pinwheel Galaxy Astronomical Image, False-Color Infrared and Optical Composite, Pinwheel Galaxy (Messier 101), Spiral Arms (Dust and Star-Forming Regions), Background and Foreground Starfield

### Community 13 - "Le cœur muet (The Mute Heart)"
Cohesion: 0.33
Nodes (6): Les âmes sourdes (The Deaf Souls), Le cœur muet (The Mute Heart), La nuit des incompris, Fragile Ace of Hearts, Love Gamble, The Queen Who Deals

### Community 14 - "envelope.js"
Cohesion: 0.60
Nodes (3): face(), mount(), say()

### Community 17 - "starfield.js"
Cohesion: 0.47
Nodes (8): colorOf(), frame(), makeStars(), render(), resize(), start(), stop(), sync()

## Knowledge Gaps
- **10 isolated node(s):** `False-Color Infrared and Optical Composite`, `Background and Foreground Starfield`, `Les âmes sourdes (The Deaf Souls)`, `The Queen Who Deals`, `Archive Track Audio Element` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 30 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `initCosmos()` connect `W.I.R.E.D. Archive Desktop UI` to `Local Preview HTTP Server`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `initCosmos()` (e.g. with `clockNatural()` and `loop()`) actually correct?**
  _`initCosmos()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `False-Color Infrared and Optical Composite`, `Background and Foreground Starfield`, `Les âmes sourdes (The Deaf Souls)` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ASCII Bouquet Renderer` be split into smaller, more focused modules?**
  _Cohesion score 0.14807692307692308 - nodes in this community are weakly interconnected._
- **Why does `stars()` connect `ASCII Bouquet Renderer` to `W.I.R.E.D. Archive Desktop UI`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Should `W.I.R.E.D. Archive Desktop UI` be split into smaller, more focused modules?**
  _Cohesion score 0.11153846153846154 - nodes in this community are weakly interconnected._
- **Why does `save()` connect `W.I.R.E.D. Archive Desktop UI` to `ASCII Bouquet Renderer`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._