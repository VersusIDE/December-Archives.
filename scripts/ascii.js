// ============================================================
// ASCII ART ANIMÉ
//
// Comment ajouter une nouvelle animation :
//   1. Appeler ArchiveAscii.register("nom", { cols, rows, draw })
//      - cols / rows : taille de la grille en caractères
//      - draw(g, t)  : appelée ~12 fois par seconde.
//                      g = la grille, t = temps écoulé en millisecondes.
//      - g.put(x, y, "c", "couleur")  pose un caractère
//      - g.text(x, y, "texte", "couleur") pose une chaîne
//      - g.empty(x, y) : vrai si la case est encore vide
//      Couleurs : pink, yel, red, vio, grn, tan, tan2, dim,
//                 blush, rose, lav, plum, gold, cream, white,
//                 leaf, leaf2 (voir ascii.css)
//   2. Dans games.js, dans le contenu du jour voulu, mettre :
//        <div class="ascii-scene" data-ascii="nom"></div>
//      L'animation est lancée automatiquement à l'ouverture.
// ============================================================

(() => {
  "use strict";

  const animations = {};

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const frac = (n) => n - Math.floor(n);
  // Pseudo-hasard stable (même résultat à chaque image)
  const rnd = (i) => frac(Math.sin(i * 12.9898 + 78.233) * 43758.5453);

  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };


  // ------------------------------------------------------------
  // GRILLE DE CARACTÈRES
  // ------------------------------------------------------------

  function createGrid(cols, rows) {

    const ch = [];
    const co = [];

    const inside = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;

    const g = {

      cols,
      rows,

      clear() {
        for (let y = 0; y < rows; y++) {
          ch[y] = Array(cols).fill(" ");
          co[y] = Array(cols).fill("");
        }
      },

      empty(x, y) {
        x = Math.round(x);
        y = Math.round(y);
        return inside(x, y) && ch[y][x] === " ";
      },

      put(x, y, c, color = "") {
        x = Math.round(x);
        y = Math.round(y);

        if (!inside(x, y) || c === " ") {
          return;
        }

        ch[y][x] = c;
        co[y][x] = color;
      },

      text(x, y, str, color = "") {
        for (let i = 0; i < str.length; i++) {
          g.put(x + i, y, str[i], color);
        }
      },

      plain() {
        return ch.map((row) => row.join("")).join("\n");
      },

      html() {
        return ch.map((row, y) => {

          let out = "";
          let run = "";
          let current = null;

          const flush = () => {
            if (!run) {
              return;
            }
            out += current ? `<span class="ac-${current}">${run}</span>` : run;
            run = "";
          };

          for (let x = 0; x < cols; x++) {

            const color = co[y][x];

            if (color !== current) {
              flush();
              current = color;
            }

            run += ESC[row[x]] || row[x];
          }

          flush();
          return out;

        }).join("\n");
      }

    };

    g.clear();
    return g;
  }


  // ------------------------------------------------------------
  // BOUQUET DE FLEURS (haute résolution)
  //   - grille 75 x 39, tiges courbes et feuillues
  //   - fleurs variées : roses, pivoines, tulipes, marguerites,
  //     pavots, lavandes, boutons
  //   - papier d'emballage, ruban, cœur, pétales qui tombent
  //   - un clic sur le bouquet relance la pousse
  // ------------------------------------------------------------

  const BASE_X = 37;          // centre du bouquet / du ruban
  const BASE_Y = 27;          // haut du papier d'emballage
  const STEM_Y = BASE_Y - 1;  // les tiges entrent dans le papier ici

  // Chaque fleur est dessinée avec des rôles de couleur :
  //   P = pétale principal, p = pétale clair, d = pétale sombre
  //   c = cœur, C = cœur lumineux
  const HEADS = {
    rose: [
      "  .---.  ",
      " /pPPPp\\ ",
      "(pPPPPPp)",
      "(PPcPcPP)",
      " \\pPPPp/ ",
      "  `---'  "
    ],
    peony: [
      "  .pPp.  ",
      " /pPPPp\\ ",
      "(pPcCcPp)",
      "(PPPPPpP)",
      " \\pPPPp/ ",
      "  `-P-'  "
    ],
    tulip: [
      "  _P_  ",
      " /PpP\\ ",
      "(PpPpP)",
      " \\PcP/ ",
      "  \\P/  "
    ],
    daisy: [
      "  .P.  ",
      " PpPpP ",
      "PpCcCpP",
      " PpPpP ",
      "  `P'  "
    ],
    poppy: [
      " .PPP. ",
      "(PpPpP)",
      "(PcCcP)",
      " \\PPP/ ",
      "  `-'  "
    ],
    lavender: [
      "  .  ",
      " .p. ",
      "  p  ",
      " .p. ",
      "  p  ",
      " .p. ",
      "  p  "
    ],
    bud: [
      " .P. ",
      "(pPp)",
      " `P' "
    ]
  };

  // x, y : centre et ligne du BAS de la fleur
  // ink  : rôles de couleur (voir ascii.css)
  const FLOWERS = [
    { x: 37, y: 9,  type: "rose",     delay: 800, ink: { P: "red",   p: "blush", d: "rose", c: "gold", C: "cream" } },
    { x: 22, y: 11, type: "peony",    delay: 400, ink: { P: "pink",  p: "blush", d: "rose", c: "gold", C: "cream" } },
    { x: 53, y: 10, type: "tulip",    delay: 650, ink: { P: "vio",   p: "lav",   d: "plum", c: "gold", C: "cream" } },
    { x: 46, y: 7,  type: "daisy",    delay: 900, ink: { P: "cream", p: "white", d: "tan",  c: "gold", C: "cream" } },
    { x: 14, y: 15, type: "daisy",    delay: 250, ink: { P: "cream", p: "white", d: "tan",  c: "gold", C: "cream" } },
    { x: 60, y: 14, type: "poppy",    delay: 1100, ink: { P: "red",   p: "rose",  d: "plum", c: "dim",  C: "gold"  } },
    { x: 28, y: 17, type: "rose",     delay: 1400, ink: { P: "pink",  p: "blush", d: "rose", c: "gold", C: "cream" } },
    { x: 46, y: 16, type: "daisy",    delay: 1250, ink: { P: "cream", p: "white", d: "tan",  c: "gold", C: "cream" } },
    { x: 20, y: 21, type: "lavender", delay: 1800, ink: { P: "vio",   p: "lav",   d: "plum" } },
    { x: 54, y: 20, type: "lavender", delay: 1900, ink: { P: "vio",   p: "lav",   d: "plum" } },
    { x: 33, y: 21, type: "bud",      delay: 1600, ink: { P: "rose",  p: "blush", d: "plum" } },
    { x: 41, y: 22, type: "bud",      delay: 1700, ink: { P: "pink",  p: "blush", d: "rose" } }
  ];

  // Petites touches de gypsophile entre les fleurs
  const FILLERS = [
    { x: 18, y: 12 }, { x: 30, y: 7 },  { x: 40, y: 5 },
    { x: 61, y: 17 }, { x: 24, y: 20 }, { x: 50, y: 20 },
    { x: 37, y: 20 }, { x: 33, y: 13 }, { x: 39, y: 14 },
    { x: 27, y: 24 }, { x: 47, y: 24 }, { x: 33, y: 26 },
    { x: 41, y: 26 }
  ];

  const PETALS = ["*", ".", "'", "`", ","];

  const BOW = [
    "  .-.   .-.  ",
    " (   ) (   ) ",
    "  `-'=@=`-'  ",
    "     / \\     ",
    "    /   \\    "
  ];

  const HEART = [" _ _ ", "( ' )", " \\_/ "];

  const ORDER = [...FLOWERS].sort((a, b) => b.y - a.y);

  function colorOf(ink, role) {
    if (ink[role]) {
      return ink[role];
    }

    // Les traits de contour prennent la nuance sombre de la fleur
    if ("()/\\`'.-_".indexOf(role) >= 0) {
      return ink.d || ink.P || "pink";
    }

    return ink.P || "pink";
  }

  function drawHead(g, f, cx, bloom) {
    const rows = HEADS[f.type];

    if (bloom <= 0) {
      return;
    }

    // Jeune bouton avant l'ouverture
    if (bloom < 0.2) {
      g.put(cx, f.y, "@", colorOf(f.ink, "P"));
      g.put(cx - 1, f.y, "(", colorOf(f.ink, "d"));
      g.put(cx + 1, f.y, ")", colorOf(f.ink, "d"));
      g.put(cx, f.y - 1, ".", colorOf(f.ink, "p"));
      return;
    }

    // La fleur s'ouvre du centre vers l'extérieur
    const keep = Math.max(1, Math.round(rows.length * (0.2 + bloom * 0.8)));
    const cut = rows.length - keep;
    const first = Math.floor(cut / 2);
    const last = rows.length - 1 - Math.ceil(cut / 2);
    const top = f.y - rows.length + 1;

    for (let r = first; r <= last; r++) {
      const row = rows[r];
      const left = Math.round(cx - (row.length - 1) / 2);

      for (let k = 0; k < row.length; k++) {
        const ch = row[k];

        if (ch === " ") {
          continue;
        }

        g.put(left + k, top + r, ch, colorOf(f.ink, ch));
      }
    }
  }

  // Les fleurs basses entrent dans le papier près de leur propre pied ;
  // les fleurs hautes convergent vers le centre du bouquet.
  function stemBaseX(f, len) {
    const spread = clamp(1 - len / 20, 0, 0.85);
    return BASE_X + (f.x - BASE_X) * spread;
  }

  function stemX(startX, tx, yy, headY) {
    const len = STEM_Y - headY;
    const k = clamp((STEM_Y - yy) / len);
    const ctrlX = startX + (tx - startX) * 0.35;

    return (1 - k) * (1 - k) * startX + 2 * (1 - k) * k * ctrlX + k * k * tx;
  }

  function drawStems(g, t) {
    ORDER.forEach((f, i) => {
      const headY = f.y + 1;
      const len = STEM_Y - headY;

      if (len <= 0) {
        return;
      }

      const grow = clamp((t - f.delay) / 1100);
      if (grow <= 0) {
        return;
      }

      const topY = STEM_Y - grow * len;
      const phase = i * 1.7;
      const tx = f.x + Math.sin(t / 1400 + phase) * (0.6 + len * 0.02);
      const startX = stemBaseX(f, len);

      // Tige courbe, du point d'attache jusqu'à la fleur
      for (let yy = STEM_Y; yy >= headY; yy--) {
        if (yy < topY - 0.5) {
          break;
        }

        const xi = Math.round(stemX(startX, tx, yy, headY));
        const xni = Math.round(stemX(startX, tx, yy - 1, headY));
        const ch = xni > xi ? "/" : xni < xi ? "\\" : "|";

        g.put(xi, yy, ch, "leaf");

        for (let xx = Math.min(xi, xni) + 1; xx < Math.max(xi, xni); xx++) {
          g.put(xx, yy, "_", "leaf2");
        }
      }

      // Petites feuilles discrètes le long des tiges extérieures
      if (grow > 0.9 && Math.abs(f.x - BASE_X) >= 10) {
        const side = f.x < BASE_X ? -1 : 1;
        const spots = len >= 12 ? [0.55, 0.8] : [0.75];

        spots.forEach((p, k) => {
          const ly = Math.round(headY + len * p);
          const lx = Math.round(stemX(startX, tx, ly, headY));

          g.put(lx + side, ly, side < 0 ? "'" : ",", "leaf2");
          g.put(lx + side, ly - 1, side < 0 ? "," : "'", "leaf");
        });
      }
    });
  }

  function drawFlowers(g, t) {
    ORDER.forEach((f, i) => {
      const headY = f.y + 1;
      const len = STEM_Y - headY;
      const phase = i * 1.7;
      const tx = f.x + Math.sin(t / 1400 + phase) * (0.6 + len * 0.02);
      const bloom = clamp((t - f.delay - 1100) / 1500);

      drawHead(g, f, Math.round(tx), bloom);
    });
  }

  function drawFillers(g, t) {
    FILLERS.forEach((f, i) => {
      const appear = clamp((t - 2600 - i * 120) / 800);

      if (appear <= 0) {
        return;
      }

      const cx = Math.round(f.x + Math.sin(t / 1300 + i * 1.9) * 0.7);
      const dots = [
        [0, 0, "*", "cream"], [-1, -1, ".", "blush"], [1, -1, ".", "blush"],
        [-2, 0, ".", "cream"], [2, 1, "'", "blush"], [0, 1, ".", "cream"],
        [1, 2, ".", "blush"]
      ];

      dots.forEach((d, k) => {
        if (k / dots.length > appear) {
          return;
        }

        if (Math.sin(t / 700 + i + k * 1.3) < -0.75) {
          return;
        }

        if (g.empty(cx + d[0], f.y + d[1])) {
          g.put(cx + d[0], f.y + d[1], d[2], d[3]);
        }
      });
    });
  }

  function drawWrap(g) {
    const top = BASE_Y;
    const bottom = 37;

    // Cône de papier, texture discrète
    for (let y = top; y <= bottom; y++) {
      const r = y - top;
      const hw = Math.round(21 - r * 1.9);
      const l = BASE_X - hw;
      const rt = BASE_X + hw;

      for (let x = l + 1; x < rt; x++) {
        const d = x * 3 + y * 5;

        if (d % 8 === 0) {
          g.put(x, y, ".", "tan");
        } else if (d % 17 === 0) {
          g.put(x, y, ":", "tan2");
        } else if (d % 29 === 0) {
          g.put(x, y, "'", "tan2");
        }
      }

      g.put(l, y, "\\", "tan");
      g.put(rt, y, "/", "tan");

      if (r >= 1 && r <= 7) {
        g.put(l + 2 + r, y, "/", "tan2");
        g.put(rt - 2 - r, y, "\\", "tan2");
      }
    }

    // Bord supérieur festonné
    for (let x = BASE_X - 21; x <= BASE_X + 21; x++) {
      const c = (x + 40) % 6 < 3 ? "~" : "-";

      g.put(x, top, c, c === "~" ? "leaf" : "leaf2");
    }

    // Ruban vertical (les pans du nœud)
    for (let y = top + 1; y <= bottom; y++) {
      const hw = Math.round(21 - (y - top) * 1.9);

      if (hw < 5) {
        break;
      }

      for (let x = BASE_X - 1; x <= BASE_X + 1; x++) {
        g.put(x, y, x === BASE_X ? "=" : "|", x === BASE_X ? "blush" : "rose");
      }
    }

    // Nœud
    const bx = BASE_X - 6;
    const by = top + 1;

    BOW.forEach((row, r) => {
      for (let k = 0; k < row.length; k++) {
        const ch = row[k];

        if (ch === " ") {
          continue;
        }

        g.put(bx + k, by + r, ch, ch === "@" ? "gold" : ch === "=" ? "blush" : "rose");
      }
    });

    // Petit cœur sur le papier
    HEART.forEach((row, r) => {
      for (let k = 0; k < row.length; k++) {
        const ch = row[k];

        if (ch === " ") {
          continue;
        }

        g.put(43 + k, 29 + r, ch, ch === "_" ? "rose" : "blush");
      }
    });

    // Ombre douce sur la table
    for (let x = 18; x <= 56; x++) {
      const d = Math.abs(x - BASE_X) / 19;

      g.put(x, 38, d < 0.35 ? "_" : d < 0.7 ? "-" : ".", "dim");
    }
  }

  function drawPetals(g, t) {
    if (t < 4200) {
      return;
    }

    // Pétales qui tombent
    for (let i = 0; i < 16; i++) {
      const speed = 0.0005 + rnd(i + 70) * 0.0008;
      const y = 6 + ((t - 4200) * speed + rnd(i + 10) * 22) % 22;
      const x = 8 + rnd(i + 30) * 61 + Math.sin(t / 900 + i * 2.1) * 2;

      if (y < STEM_Y && g.empty(x, y)) {
        g.put(x, y, PETALS[i % PETALS.length],
          i % 3 === 0 ? "blush" : i % 3 === 1 ? "pink" : "cream");
      }
    }

    // Étincelles autour des fleurs
    FLOWERS.forEach((f, i) => {
      if (Math.sin(t / 300 + i * 1.7) > 0.92 && g.empty(f.x + 5, f.y - 3)) {
        g.put(f.x + 5, f.y - 3, "+", "gold");
      }

      if (Math.sin(t / 300 + i * 1.7 + 2.4) > 0.92 && g.empty(f.x - 6, f.y - 2)) {
        g.put(f.x - 6, f.y - 2, "*", "cream");
      }
    });
  }

  function drawBackdrop(g, t) {
    for (let i = 0; i < 14; i++) {
      const x = Math.round(rnd(i + 100) * 74);
      const y = 2 + Math.round(rnd(i + 200) * 20);

      if (Math.sin(t / 1000 + i * 2.3) > 0.55 && g.empty(x, y)) {
        g.put(x, y, i % 3 ? "·" : "+", i % 4 ? "dim" : "cream");
      }
    }
  }

  function drawBouquet(g, t) {
    drawBackdrop(g, t);
    drawStems(g, t);
    drawFlowers(g, t);
    drawFillers(g, t);
    drawWrap(g);
    drawPetals(g, t);
  }


  // ------------------------------------------------------------
  // API
  // ------------------------------------------------------------

  function register(name, definition) {
    animations[name] = definition;
  }

  function mount(container, name) {

    const def = animations[name];

    if (!container || !def) {
      if (container) {
        container.textContent = "ASCII ANIMATION NOT FOUND";
      }
      return () => {};
    }

    container.innerHTML = "";

    const pre = document.createElement("pre");
    pre.className = "ascii-art";
    pre.setAttribute("role", "img");
    pre.setAttribute("aria-label", def.label || name);
    container.appendChild(pre);

    const g = createGrid(def.cols, def.rows);
    const reduceMotion = window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let start = performance.now();
    let last = -Infinity;
    let raf = 0;
    let running = true;

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function frame(now) {

      if (!running) {
        return;
      }

      // La fenêtre a été fermée : on arrête tout
      if (!container.isConnected) {
        stop();
        return;
      }

      if (now - last >= (def.frameMs || 80)) {
        last = now;
        g.clear();
        def.draw(g, reduceMotion ? 1e6 : now - start);
        pre.innerHTML = g.html();
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(frame);
      }

    }

    // Un clic relance l'animation depuis le début
    container.addEventListener("click", () => {
      start = performance.now();
    });

    raf = requestAnimationFrame(frame);

    return stop;
  }

  // Image fixe en texte (pratique pour tester dans la console)
  function snapshot(name, t) {
    const def = animations[name];
    const g = createGrid(def.cols, def.rows);
    def.draw(g, t);
    return g.plain();
  }

  // Image fixe en HTML coloré (pratique pour prévisualiser)
  function snapshotHtml(name, t) {
    const def = animations[name];
    const g = createGrid(def.cols, def.rows);
    def.draw(g, t);
    return g.html();
  }

  register("bouquet", {
    cols: 75,
    rows: 39,
    frameMs: 70,
    label: "Bouquet de fleurs animé en ASCII",
    draw: drawBouquet
  });

  window.ArchiveAscii = { register, mount, snapshot, snapshotHtml };

})();