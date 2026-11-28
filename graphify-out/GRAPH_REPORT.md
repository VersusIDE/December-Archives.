# Graph Report - the-december-files-v2  (2026-11-28)

## Corpus Check
- Corpus is ~10,517 words - fits in a single context window. You may not need a graph.

## Summary
- 101 nodes · 158 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- ASCII Bouquet Renderer
- Interactive Mini-Games
- Web Audio & SFX Engine
- Local Preview HTTP Server
- Desktop Window & File Manager
- W.I.R.E.D. Archive Desktop UI
- Animated ASCII Scenes
- M101 Pinwheel Galaxy Imagery
- Poems & Literary Themes

## God Nodes (most connected - your core abstractions)
1. `W.I.R.E.D. December Archive Desktop` - 11 edges
2. `initMaze()` - 9 edges
3. `drawBouquet()` - 7 edges
4. `init()` - 7 edges
5. `setEnabled()` - 5 edges
6. `result()` - 5 edges
7. `draw()` - 5 edges
8. `move()` - 5 edges
9. `renderGrid()` - 5 edges
10. `openFile()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `THE DECEMBER FILES — Version 2` --conceptually_related_to--> `W.I.R.E.D. December Archive Desktop`  [INFERRED]
  README.md → index.html
- `Le cœur muet (The Mute Heart)` --semantically_similar_to--> `Fragile Ace of Hearts`  [INFERRED] [semantically similar]
  assets/poems/La nuit des incompris.txt → assets/poems/Love Gamble.txt
- `Preview Mode` --conceptually_related_to--> `Dock Controls (About, Progress, Audio, Preview)`  [INFERRED]
  README.md → index.html
- `Animated ASCII Pieces` --references--> `ascii-magic.com Custom Element Script`  [EXTRACTED]
  README.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **The December Files Client Script Stack** — index_wired_archive_ui, scripts_data, scripts_audio, scripts_ascii, scripts_games, scripts_main, scripts_scenes [EXTRACTED 1.00]

## Communities (10 total, 1 thin omitted)

### Community 0 - "ASCII Bouquet Renderer"
Cohesion: 0.17
Nodes (18): Local ASCII Bouquet Engine (drawBouquet), colorOf(), createGrid(), drawBackdrop(), drawBouquet(), drawFillers(), drawFlowers(), drawHead() (+10 more)

### Community 1 - "Interactive Mini-Games"
Cohesion: 0.23
Nodes (13): init(), syncScroll(), typeNextChar(), initMaze(), cellAt(), draw(), drawSweater(), move() (+5 more)

### Community 2 - "Web Audio & SFX Engine"
Cohesion: 0.27
Nodes (10): ensure(), fallback(), scene(), setEnabled(), sfx(), startAmbient(), stopAmbient(), stopNodes() (+2 more)

### Community 3 - "Local Preview HTTP Server"
Cohesion: 0.20
Nodes (6): fs, http, mime, path, ROOT, server

### Community 4 - "Desktop Window & File Manager"
Cohesion: 0.42
Nodes (8): dateAllowed(), fmtDate(), info(), openFile(), openWindow(), progress(), renderGrid(), toast()

### Community 5 - "W.I.R.E.D. Archive Desktop UI"
Cohesion: 0.22
Nodes (7): ascii-magic.com Custom Element Script, Boot Overlay & Visitor Identification, Dock Controls (About, Progress, Audio, Preview), Desktop File Grid (24 Objects), W.I.R.E.D. December Archive Desktop, Animated ASCII Pieces, THE DECEMBER FILES — Version 2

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
- **8 isolated node(s):** `THE DECEMBER FILES — Version 2`, `Local ASCII Bouquet Engine (drawBouquet)`, `Boot Overlay & Visitor Identification`, `Desktop File Grid (24 Objects)`, `Les âmes sourdes (The Deaf Souls)` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 28 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `W.I.R.E.D. December Archive Desktop` connect `W.I.R.E.D. Archive Desktop UI` to `ASCII Bouquet Renderer`, `Interactive Mini-Games`, `Web Audio & SFX Engine`, `Desktop Window & File Manager`, `Animated ASCII Scenes`?**
  _High betweenness centrality (0.487) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `init()` (e.g. with `games.js` and `typeNextChar()`) actually correct?**
  _`init()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `THE DECEMBER FILES — Version 2`, `Local ASCII Bouquet Engine (drawBouquet)`, `Boot Overlay & Visitor Identification` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._