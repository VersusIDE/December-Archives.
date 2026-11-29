(() => {

  // ============================================================
  // UTILITIES
  // ============================================================

  const $ = (selector) => document.querySelector(selector);

  const esc = (value) => {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

  function result(id, message) {
    const element = document.getElementById(id);

    if (element) {
      element.innerHTML = `<div class="result">${message}</div>`;
    }
  }


  // ============================================================
  // FILE CONTENTS
  // ============================================================

  function render(file) {

    const f = file;
    const id = `game-${f.id}`;

    const wrap = (html) => {
      return `<div id="${id}">${html}</div>`;
    };

    switch (f.kind) {

      // --------------------------------------------------------
      // INTRODUCTION
      // --------------------------------------------------------

      case "intro":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="result">
            NOTE : les fichiers sont prévus pour s'ouvrir à une date précise.
            Le mode PREVIEW permet de tout tester.
          </div>

          <p class="micro">
            ARCHIVE STATUS: PARTIALLY CORRUPTED
          </p>
        `);


      // --------------------------------------------------------
      // THE SPACE JOURNEY (ASCII animé via ascii-magic.com)
      //   - le script du custom element est chargé dans index.html
      // --------------------------------------------------------

      case "space":
        return wrap(`
          <div class="ascii-embed">
            <ascii-art
              piece="rocket-launch"
              look="dots"
              dot-size="15"
              density="250"
            >ASCII TRANSMISSION UNAVAILABLE</ascii-art>
          </div>

          <p>
            Une séquence retrouvée dans l'archive, redessinée point par point.
            Regarde la fusée quitter la Terre.
          </p>

          <p class="micro">
            ASCII TRANSMISSION // FILE 002 // SIGNAL STABLE
          </p>
        `);


      // --------------------------------------------------------
      // ASCII BOUQUET (animation : voir scripts/ascii.js)
      // --------------------------------------------------------

      case "bouquet":
        return wrap(`
          <div class="ascii-scene" data-ascii="bouquet"></div>

          <p>
            Des fleurs qui ne fanent pas. Livraison 100 % ASCII,
            aucun arrosage nécessaire.
          </p>

          <p class="micro">
            CLIQUE SUR LE BOUQUET POUR LE FAIRE REPOUSSER.
          </p>

          <p class="micro">
            FLOWERS.TXT // 0 BYTES OF WATER REQUIRED
          </p>
        `);


      // --------------------------------------------------------
      // BACKROOMS MAZE
      // --------------------------------------------------------

      case "backrooms":
        return wrap(`
          <p>
            Tu es dans un couloir plongé dans le noir. Tu ne vois que
            ce qui t'entoure. Il fait un froid glacial dehors :
            la sortie ne s'ouvrira pas tant que tu n'auras pas retrouvé
            ton pull noir. Déplace-toi avec les flèches ou ZQSD.
          </p>

          <div class="game-hud">
            <span id="${id}-steps">STEPS: 0</span>
            <span id="${id}-pull">PULL NOIR: NON</span>
            <span id="${id}-exit">EXIT: LOCKED</span>
          </div>

          <canvas
            class="game-canvas"
            id="${id}-canvas"
            width="480"
            height="352"
            aria-label="Mini jeu de labyrinthe"
          ></canvas>

          <div class="choice-row">
            <button data-move="up">↑</button>
            <button data-move="left">←</button>
            <button data-move="down">↓</button>
            <button data-move="right">→</button>
            <button data-reset="maze">RESET</button>
          </div>

          <div id="${id}-out"></div>
        `);


      // --------------------------------------------------------
      // FORTNITE TOKEN
      // --------------------------------------------------------

      case "token":
        return wrap(`
          <p>${esc(f.body)}</p>

          <canvas
            class="game-canvas"
            id="${id}-canvas"
            width="520"
            height="250"
          ></canvas>

          <div class="game-hud">
            <span id="${id}-count">ESSAIS: 0</span>
            <span id="${id}-state">JETON: NON RÉCUPÉRÉ</span>
          </div>

          <div id="${id}-out"></div>

          <p class="micro">
            CARGAISON // FILE 005 // IL SE DÉPLACE APRÈS CHAQUE ESSAI
          </p>
        `);


      // --------------------------------------------------------
      // LA NUIT DES INCOMPRIS (poème)
      // --------------------------------------------------------

      case "poem":
        return wrap(`
          <div class="poem-container" id="${id}-poem">
            <h2 class="poem-title">La nuit des incompris</h2>
            <div class="poem-body" id="${id}-poem-body"></div>
          </div>

          <p class="micro">
            POÈME // FILE 006 // SIGNAL PERSONNEL
          </p>
        `);


      // --------------------------------------------------------
      // YOUR GALAXY (M101)
      //   - l'image est un fichier externe : f.image (voir data.js)
      //   - le texte est dans f.body (voir data.js)
      // --------------------------------------------------------

      case "galaxy":
        return wrap(`
          <figure class="galaxy-figure">
            <img
              src="${esc(f.image)}"
              alt="La galaxie M101, aussi appelée galaxie du Moulinet"
              loading="lazy"
              onerror="this.closest('figure').classList.add('missing')"
            >
            <figcaption>M101 // 170 000 AL</figcaption>
          </figure>

          <p>${esc(f.body)}</p>

          <p class="micro">
            DEEP SPACE OBJECT // M101 // FILE 007
          </p>
        `);


      // --------------------------------------------------------
      // FLY ME TO THE MOON
      // --------------------------------------------------------

      case "moon":
        return wrap(`
          <div
            class="music-scene"
            id="${id}-scene"
          ></div>

          <div class="lunar-log">
            <p class="micro">JOURNAL LUNAIRE // ENTRÉE 008</p>
            <ul>
              <li>Quelque part, quelqu'un regarde exactement la même lune.</li>
              <li>Elle ne montre qu'une seule face à l'humanité depuis toujours, et personne ne s'en lasse.</li>
              <li>Alors on peut bien s'arrêter un peu. Juste un peu.</li>
            </ul>
          </div>

          <div class="moon-phase">
            <canvas
              class="moon-phase-disc"
              id="${id}-phase"
              width="72"
              height="72"
              aria-label="Phase de la lune aujourd'hui"
            ></canvas>
            <div class="moon-phase-copy">
              <strong id="${id}-phase-name">CALCUL…</strong>
              <span id="${id}-phase-detail">PHASE LUNAIRE DU JOUR</span>
            </div>
          </div>

          <div class="micro">
            TRANSMISSION // LUNAR FREQUENCY
          </div>

          <div class="audio-card">

            <div class="audio-bars">
              ${Array.from({ length: 24 }, (_, i) => `
                <i
                  style="
                    --h:${8 + (i * 13) % 35}px;
                    --h2:${7 + (i * 7) % 18}px;
                    --d:${i * 0.04}s
                  "
                ></i>
              `).join("")}
            </div>

            <p>
              Pense à activer le son en bas de la page avant
              d'activer la musique :).
            </p>

            <button data-scene="moon">
              PLAY Fly Me To The Moon
            </button>

          </div>
        `);


      // --------------------------------------------------------
      // ROTATING EARTH (ASCII animé via ascii-magic.com)
      //   - le script du custom element est chargé dans index.html
      // --------------------------------------------------------

      case "earth":
        return wrap(`
          <div class="ascii-embed">
            <ascii-art
              piece="earth-rotating"
              look="dots"
              dot-size="15"
              density="250"
            >ASCII TRANSMISSION UNAVAILABLE</ascii-art>
          </div>

          <p>
            La Terre tourne sur son axe incliné. Les continents glissent
            de la lumière du jour vers les lumières des villes.
          </p>

          <p class="micro">
            ORBITAL TRANSMISSION // FILE 009 // SIGNAL STABLE
          </p>
        `);


      // --------------------------------------------------------
      // COSMIC ARCHIVE
      // --------------------------------------------------------

      case "cosmos":
        return wrap(`
          <div class="starfield" id="${id}-stars"></div>

          <div class="game-hud">
            <span id="${id}-count">ÉTOILES: 0</span>
            <span>CONSTELLATION: PERSONNELLE</span>
          </div>

          <p>${esc(f.body)}</p>

          <p class="micro">
            CLIQUE SUR LE CIEL POUR AJOUTER UNE ÉTOILE. ELLE RESTE EN MÉMOIRE.
          </p>

          <div id="${id}-out"></div>
        `);


      // --------------------------------------------------------
      // OTSUKARE SUMMER
      // --------------------------------------------------------

      case "summer":
        return wrap(`
          <div
            class="music-scene"
            id="${id}-scene"
          ></div>

          <h2 style="color:#bde9c5">
            OTSUKARE SUMMER
          </h2>

          <p>
            Un signal estival intercepté au milieu de décembre.
            Oui, je larp l'hiver.
          </p>

          <button data-scene="summer">
            PLAY SUMMER SIGNAL
          </button>

          <div id="${id}-out"></div>
        `);


      // --------------------------------------------------------
      // AURA INCIDENT
      // --------------------------------------------------------

      case "aura":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="game-hud">
            <span id="${id}-level">NIVEAU: LATENT</span>
            <span id="${id}-hits">ACTIVATIONS: 0/3</span>
          </div>

          <button data-aura>
            ACTIVATE AURA
          </button>

          <div id="${id}-out"></div>

          <p class="micro">
            RAPPORT // FILE 012 // TÉMOINS: CONFUS
          </p>
        `);


      // --------------------------------------------------------
      // ORBITING PLANETS (ASCII animé via ascii-magic.com)
      //   - le script du custom element est chargé dans index.html
      // --------------------------------------------------------

      case "orbits":
        return wrap(`
          <div class="ascii-embed">
            <ascii-art
              piece="orbiting-planets"
              look="dots"
              dot-size="15"
              density="250"
            >ASCII TRANSMISSION UNAVAILABLE</ascii-art>
          </div>

          <p>
            Un petit système solaire, sept planètes sur des orbites
            elliptiques inclinées autour d'un soleil bouillonnant.
          </p>

          <p class="micro">
            ORBITAL TRANSMISSION // FILE 013 // SIGNAL STABLE
          </p>
        `);


      // --------------------------------------------------------
      // TEN YEARS OF GUITAR
      // --------------------------------------------------------

      case "tenyears":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="candles" id="${id}-candles" aria-label="Dix bougies">
            ${Array.from({ length: 10 }, (_, i) => `
              <button
                type="button"
                class="candle"
                data-candle="${i}"
                aria-label="Allumer la bougie ${i + 1}"
              ><i></i></button>
            `).join("")}
          </div>

          <p class="micro">
            DIX BOUGIES // CLIQUE POUR LES ALLUMER
          </p>

          <div id="${id}-out"></div>
        `);


      // --------------------------------------------------------
      // ASMR EXPERIMENT
      // --------------------------------------------------------

      case "asmr":
        return wrap(`
          <p>
            Expérience sonore expérimentale.
            Baisse un peu le volume avant de commencer.
          </p>

          <div class="choice-row">
            <button data-tone="soft">Soft chime</button>
            <button data-tone="double">Double signal</button>
            <button data-tone="low">Low hum</button>
          </div>

          <div id="${id}-out"></div>

          <p class="micro">
            SYNTHETIC SOUND / NO RECORDING
          </p>
        `);


      // --------------------------------------------------------
      // LOVE GAMBLE (poème - jour 16)
      // --------------------------------------------------------

      case "lovegamble":
        return wrap(`
          <div class="poem-container" id="${id}-poem">
            <h2 class="poem-title">Love Gamble</h2>
            <div class="poem-body" id="${id}-poem-body"></div>
          </div>

          <p class="micro">
            POÈME // FILE 016 // SIGNAL PERSONNEL
          </p>
        `);


      // --------------------------------------------------------
      // QUESTION TO THE UNIVERSE
      // --------------------------------------------------------

      case "question":
        return wrap(`
          <p>${esc(f.body)}</p>

          <textarea
            id="${id}-answer"
            placeholder="Ta question ici…"
          ></textarea>

          <button data-save-question>
            POSER LA QUESTION
          </button>

          <div id="${id}-out"></div>

          <p class="micro">
            La question et sa réponse restent dans ce navigateur.
          </p>
        `);


      // --------------------------------------------------------
      // PERSONAL COMPLIMENT
      // --------------------------------------------------------

      case "compliment":
        return wrap(`
          <p>${esc(f.body)}</p>

          <p class="micro">
            NOTE PERSONNELLE // FILE 018
          </p>
        `);


      // --------------------------------------------------------
      // LOST SIGNAL
      // --------------------------------------------------------

      case "signal":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="cipher-line" id="${id}-line">
            <span class="cipher-empty">…</span>
          </div>

          <div class="choice-row" id="${id}-frags">
            ${["IL ATTENDAIT", "LE SIGNAL", "N'EST PAS PERDU"]
              .map((fragment) => `
                <button type="button" data-frag="${esc(fragment)}">
                  ${esc(fragment)}
                </button>
              `)
              .join("")}
          </div>

          <button type="button" data-cipher-reset>
            RECOMMENCER
          </button>

          <div id="${id}-out"></div>

          <p class="micro">
            TROIS FRAGMENTS // REMETS-LES DANS L'ORDRE
          </p>
        `);


      // --------------------------------------------------------
      // SPIRAL GALAXY (ASCII animé via ascii-magic.com)
      //   - le script du custom element est chargé dans index.html
      // --------------------------------------------------------

      case "milkyway":
        return wrap(`
          <div class="ascii-embed">
            <ascii-art
              piece="spiral-galaxy"
              look="dots"
              dot-size="15"
              density="250"
            >ASCII TRANSMISSION UNAVAILABLE</ascii-art>
          </div>

          <p>
            Une galaxie spirale inclinée tourne lentement : un noyau doré
            nourrit deux bras bleus constellés de nurseries roses.
          </p>

          <p class="micro">
            DEEP SPACE TRANSMISSION // FILE 020 // SIGNAL STABLE
          </p>
        `);


      // --------------------------------------------------------
      // NEW MEMORY
      // --------------------------------------------------------

      case "newmemory":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="memory-form">
            <input
              id="${id}-input"
              maxlength="120"
              placeholder="Un souvenir, une phrase, un moment…"
            >
            <button type="button" data-add-memory>
              ÉPINGLER
            </button>
          </div>

          <div
            class="memory-board"
            id="${id}-board"
            aria-live="polite"
          ></div>

          <div id="${id}-out"></div>

          <p class="micro">
            NEW DATA // STOCKÉE DANS CE NAVIGATEUR
          </p>
        `);


      // --------------------------------------------------------
      // SKATING COORDINATES
      // --------------------------------------------------------

      case "coordinates":
        return wrap(`
          <p>${esc(f.body)}</p>

          <div class="coordinate-card">
            <div class="coordinate-map" aria-hidden="true">
              <span class="coord-route"></span>
              <span class="coord-pin"></span>
            </div>

            <div class="coordinate-copy">
              <span class="coord-label">DESTINATION</span>
              <strong>ICE / SKATES / DECEMBER</strong>
              <span class="coord-label">STATUT</span>
              <span>Sortie en préparation</span>
              <span class="stamp">EN ATTENTE DE CONFIRMATION</span>
            </div>
          </div>

          <p class="micro">
            COORDONNÉES PARTIELLES // L'HEURE N'EST PAS ENCORE FIXÉE
          </p>
        `);


      // --------------------------------------------------------
      // FINAL ACCESS CODE
      // --------------------------------------------------------

      case "finalcode":
        return wrap(`
          <p>
            Dernière vérification avant l'ouverture du fichier final.
            Trois réponses, et le coffre s'ouvre.
          </p>

          <div class="verify-row">
            <label for="${id}-q1">01. Quel objet a permis de sortir du couloir ?</label>
            <input id="${id}-q1" data-q="pull" placeholder="TA RÉPONSE" autocomplete="off">
          </div>

          <div class="verify-row">
            <label for="${id}-q2">02. Quelle galaxie a été photographiée le jour de ta naissance ?</label>
            <input id="${id}-q2" data-q="m101" placeholder="TA RÉPONSE" autocomplete="off">
          </div>

          <div class="verify-row">
            <label for="${id}-q3">03. Quel réseau relie tous les fichiers ?</label>
            <input id="${id}-q3" data-q="wired" placeholder="TA RÉPONSE" autocomplete="off">
          </div>

          <button type="button" data-final>
            VERIFY
          </button>

          <div id="${id}-out"></div>
        `);


      // --------------------------------------------------------
      // FINAL INVITATION
      // --------------------------------------------------------

      case "invitation":
        return wrap(`
          <div class="paper-sheet">
            <span class="paper-tape paper-tape-a" aria-hidden="true"></span>
            <span class="paper-tape paper-tape-b" aria-hidden="true"></span>

            <p class="paper-eyebrow">DOSSIER 024 // DERNIÈRE PAGE</p>

            <h2 class="paper-title">
              Ça te dirait qu'on aille à la patinoire ensemble ?
            </h2>

            <p>
              Bon, après toutes ces archives,
              je pense qu'il serait temps d'en créer une nouvelle.
            </p>

            <p>
              Promis, ce dossier ne contient aucun piège.
              Enfin, normalement.
            </p>

            <div class="paper-doodles" aria-hidden="true">
              <svg viewBox="0 0 40 40" width="42" height="42">
                <path d="M20 32c-7-7-14-4-14 3 0 6 8 10 14 14 6-4 14-8 14-14 0-7-7-10-14-3Z" fill="none" stroke="#b5483f" stroke-width="2.2" stroke-linejoin="round"/>
              </svg>
              <svg viewBox="0 0 40 40" width="42" height="42">
                <path d="M20 4l4 11 12 1-9 8 3 12-10-7-10 7 3-12-9-8 12-1Z" fill="none" stroke="#6b5f4d" stroke-width="2" stroke-linejoin="round"/>
              </svg>
              <svg viewBox="0 0 40 40" width="42" height="42">
                <path d="M26 6a14 14 0 1 0 0 28 11 11 0 0 1 0-28Z" fill="none" stroke="#6b5f4d" stroke-width="2"/>
              </svg>
            </div>

            <p class="paper-sign">fin de l'archive // début de quelque chose</p>
          </div>

          <p class="micro">
            END OF ARCHIVE // BEGINNING OF SOMETHING
          </p>
        `);


      // --------------------------------------------------------
      // DEFAULT
      // --------------------------------------------------------

      default:
        return wrap(`
          <p>
            Fichier en cours de restauration.
          </p>
        `);

    }
  }


  // ============================================================
  // INITIALIZE FILE INTERACTIONS
  // ============================================================

  function init(root, file) {

    const id = `game-${file.id}`;
    const el = document.getElementById(id);

    if (!el) {
      return;
    }

    const out = (message) => {
      result(`${id}-out`, message);
    };


    // ----------------------------------------------------------
    // ASCII ANIMATIONS (voir scripts/ascii.js)
    // ----------------------------------------------------------

    const asciiContainer = el.querySelector("[data-ascii]");

    if (asciiContainer) {

      if (!window.ArchiveAscii) {

        asciiContainer.textContent = "ASCII MODULE NOT FOUND";

      } else {

        // S'arrête tout seul quand la fenêtre est fermée
        window.ArchiveAscii.mount(asciiContainer, asciiContainer.dataset.ascii);

      }

    }


    // ----------------------------------------------------------
    // TYPEWRITER POEMS (jour 6 & jour 16)
    // ----------------------------------------------------------

    const poemBody = el.querySelector(`#${id}-poem-body`);

    if (poemBody) {

      const POEMS = {
        poem: [
          "Dans l'ombre des mots, où se cache la lumière,",
          "Le cœur muet soupire en des nuits sans étoiles.",
          "Sous le poids des silences, il erre, solitaire,",
          "Dans un monde aveugle où nul ne le dévoile.",
          "",
          "Les âmes sourdes dansent, indifférentes,",
          "Aux cris étouffés d'un cœur qui saigne en silence.",
          "Leurs yeux ne voient que l'éclat des apparences,",
          "Ignorant la douleur qui ronge avec constance.",
          "",
          "Dans le tumulte des vies, où se perd l'écho,",
          "Le cœur muet cherche une voix, un émoi.",
          "Mais les âmes sourdes restent loin de ses égards,",
          "Prisonnières d'un monde où règnent les bavards.",
          "",
          "Oh cœur muet, ton chant reste inaudible,",
          "Dans cette mer de bruits où se perd l'essentiel.",
          "Mais garde espoir, car quelque part, invisible,",
          "Une âme sourde t'écoutera, fidèle."
        ],
        lovegamble: [
          "Without knowing why, I sit;",
          "I see the table, I see the prize.",
          "But I can’t confess the flame I lit,",
          "So I play the fool, and mask my eyes.",
          "",
          "The prize is neither held nor seen,",
          "It hides between the deal and chance.",
          "A fleeting shape, a shade serene,",
          "That tempts the hand, yet shuns advance.",
          "",
          "The dealer lays a hand for me,",
          "I take it slow, with trembling care:",
          "The Heart’s Ace beats uncertainly,",
          "A Spade King’s shadow lingers there.",
          "",
          "I guard them close, I play too tight,",
          "Afraid to wager what I own.",
          "I fold at ghosts that haunt the night,",
          "And lose to doubts I face alone.",
          "",
          "The players stare; I sense their eyes,",
          "Though maybe none are truly near.",
          "Their silence hums with hidden ties,",
          "Each whisper stirs imagined fear.",
          "",
          "The crowd’s a storm, its gaze a blade,",
          "A thousand stakes I dare not claim.",
          "I shrink beneath the weight displayed,",
          "And fold again, avoiding shame.",
          "",
          "Round after round, the same refrain:",
          "I play it safe, my hand concealed.",
          "The fragile ace I dare not strain,",
          "Lies unexposed, its fate unsealed.",
          "",
          "And yet; her glance reshapes the game,",
          "Her movement bends the rules I knew.",
          "A queen who deals, yet feels the same,",
          "She governs chance, but hides one too.",
          "",
          "The table waits; the chips are still,",
          "The final deal will not advance.",
          "I cannot play, I have no skill,",
          "One trembling card holds my last chance.",
          "",
          "So as the night surrenders slow,",
          "I guard the card my hand regards.",
          "Unplayed, untouched, it will not show;",
          "The fragile Ace of Hearts."
        ]
      };

      const poemLines = POEMS[file.kind] || [];
      const winContent = el.closest(".window-content");

      let lineIdx = 0;
      let charIdx = 0;
      let currentHtml = "";

      function syncScroll() {
        if (!winContent) return;
        const nearBottom = winContent.scrollHeight - winContent.scrollTop - winContent.clientHeight < 60;
        if (nearBottom) {
          winContent.scrollTop = winContent.scrollHeight;
        }
      }

      function typeNextChar() {
        if (!poemBody.isConnected) return;

        if (lineIdx >= poemLines.length) return;

        const line = poemLines[lineIdx];

        if (line === "") {
          currentHtml += "<br><br>";
          poemBody.innerHTML = currentHtml + '<span class="poem-cursor">▮</span>';
          syncScroll();
          lineIdx++;
          setTimeout(typeNextChar, 300);
          return;
        }

        if (charIdx < line.length) {
          const ch = line[charIdx];
          currentHtml += (ch === "<" ? "&lt;" : ch === "&" ? "&amp;" : ch);
          charIdx++;
          poemBody.innerHTML = currentHtml + '<span class="poem-cursor">▮</span>';
          setTimeout(typeNextChar, 38);
        } else {
          currentHtml += "<br>";
          lineIdx++;
          charIdx = 0;
          poemBody.innerHTML = currentHtml + '<span class="poem-cursor">▮</span>';
          syncScroll();
          setTimeout(typeNextChar, 220);
        }
      }

      setTimeout(typeNextChar, 600);

    }


    // ----------------------------------------------------------
    // MUSIC BUTTONS
    // ----------------------------------------------------------

    el.querySelector("[data-scene]")?.addEventListener("click", () => {

      window.ArchiveAudio.scene(file.kind);

      out(
        "Signal transmis. Le silence spatial est momentanément interrompu."
      );

    });


    // ----------------------------------------------------------
    // COSMIC STARFIELD
    // ----------------------------------------------------------

    const starfield = el.querySelector(".starfield");

    if (starfield) {

      const counter = document.getElementById(`${id}-count`);
      const STAR_KEY = "december-cosmos-stars";
      const HINT_KEY = "december-cosmos-hint";
      let stars = [];

      try {
        stars = JSON.parse(localStorage.getItem(STAR_KEY) || "[]");
      } catch (error) {
        stars = [];
      }

      if (!Array.isArray(stars)) {
        stars = [];
      }

      const paint = (left, top) => {
        const dot = document.createElement("i");
        dot.style.left = left + "%";
        dot.style.top = top + "%";
        dot.style.animationDelay = Math.random() * 2 + "s";
        starfield.appendChild(dot);
      };

      const save = () => {
        try {
          localStorage.setItem(STAR_KEY, JSON.stringify(stars.slice(-120)));
        } catch (error) {
          /* the sky stays for this visit only */
        }
      };

      const syncStats = () => {
        if (counter) {
          counter.textContent = `ÉTOILES: ${stars.length}`;
        }

        if (stars.length >= 10 && !localStorage.getItem(HINT_KEY)) {
          localStorage.setItem(HINT_KEY, "1");
          out("L'univers a remarqué. Il ne dit rien, mais il a remarqué.");
        }
      };

      for (let i = 0; i < 32; i++) {
        const backgroundStar = document.createElement("i");
        backgroundStar.style.left = Math.random() * 98 + "%";
        backgroundStar.style.top = Math.random() * 95 + "%";
        backgroundStar.style.animationDelay = Math.random() * 2 + "s";
        starfield.appendChild(backgroundStar);
      }

      stars.forEach((star) => paint(star.x, star.y));
      syncStats();

      starfield.onclick = (event) => {
        const left = Number((event.offsetX / starfield.clientWidth * 100).toFixed(2));
        const top = Number((event.offsetY / starfield.clientHeight * 100).toFixed(2));

        paint(left, top);
        stars.push({ x: left, y: top });
        save();
        syncStats();

        window.ArchiveAudio.sfx("chime");
      };

    }


    // ----------------------------------------------------------
    // AURA INCIDENT
    // ----------------------------------------------------------

    let auraStage = 0;

    el.querySelector("[data-aura]")?.addEventListener("click", () => {

      auraStage = Math.min(3, auraStage + 1);

      el.classList.add("glitch");

      setTimeout(() => {
        el.classList.remove("glitch");
      }, 800);

      const levels = ["LATENT", "MODÉRÉ", "INEXPLICABLE", "INCONTESTABLE"];
      const reports = [
        "",
        "Aura modérée. Les feuilles bougent un peu trop pour un mois de décembre.",
        "Aura inexpliquée. Le blocus a officiellement perdu son calme.",
        "AURA INCONTESTABLE. TÉMOINS : CONFUS. STYLE : INDÉNIABLE. Rapport classé sans suite, par respect pour la concurrence."
      ];

      const levelEl = document.getElementById(`${id}-level`);
      const hitsEl = document.getElementById(`${id}-hits`);

      if (levelEl) {
        levelEl.textContent = `NIVEAU: ${levels[auraStage]}`;
      }

      if (hitsEl) {
        hitsEl.textContent = `ACTIVATIONS: ${auraStage}/3`;
      }

      out(reports[auraStage]);

      window.ArchiveAudio.sfx(auraStage >= 3 ? "success" : "click");

    });


    // ----------------------------------------------------------
    // ASMR EXPERIMENT
    // ----------------------------------------------------------

    el.querySelectorAll("[data-tone]").forEach((button) => {

      button.onclick = () => {

        window.ArchiveAudio.sfx("chime");

        out(
          "Signal sonore déclenché. (Active AUDIO pour entendre les sons synthétiques.)"
        );

      };

    });


    // ----------------------------------------------------------
    // SAVE QUESTION LOCALLY
    // ----------------------------------------------------------

    el.querySelector("[data-save-question]")?.addEventListener("click", () => {

      const textarea = el.querySelector("textarea");
      const value = textarea.value.trim();
      const answers = [
        "Rien n'est perdu. Certaines choses attendent juste leur date d'ouverture.",
        "Tu regardes déjà dans la bonne direction.",
        "La réponse était dans un des fichiers précédents.",
        "L'univers préfère te laisser décider celle-là.",
        "Demande encore demain, la réponse sera plus gentille.",
        "Oui. Mais pas pour les raisons que tu crois."
      ];

      if (!value) {

        out("Aucune donnée à enregistrer.");

        return;

      }

      const answer = answers[Math.floor(Math.random() * answers.length)];

      localStorage.setItem("december-question", value);
      localStorage.setItem("december-question-answer", answer);

      out(`<strong>QUESTION ENREGISTRÉE.</strong><br><br>L'UNIVERS RÉPOND :<br>« ${answer} »`);

      window.ArchiveAudio.sfx("chime");

    });


    // ----------------------------------------------------------
    // DECODE SIGNAL
    // ----------------------------------------------------------

    const cipherLine = document.getElementById(`${id}-line`);

    if (cipherLine) {

      const fragments = Array.from(el.querySelectorAll("[data-frag]"));
      const target = "LE SIGNAL N'EST PAS PERDU IL ATTENDAIT";
      let picked = [];

      const renderLine = () => {
        if (!picked.length) {
          cipherLine.innerHTML = '<span class="cipher-empty">…</span>';
          return;
        }

        cipherLine.innerHTML = picked
          .map((value) => `<span class="cipher-chip">${esc(value)}</span>`)
          .join("");
      };

      fragments.forEach((button) => {

        button.addEventListener("click", () => {

          if (button.dataset.used === "1") {
            return;
          }

          button.dataset.used = "1";
          picked.push(button.dataset.frag);
          renderLine();

          window.ArchiveAudio.sfx("click");

          if (picked.length === 3) {

            if (picked.join(" ") === target) {

              out("SIGNAL RESTAURÉ. « LE SIGNAL N'EST PAS PERDU. IL ATTENDAIT. »");

              window.ArchiveAudio.sfx("success");

            } else {

              out("ORDRE INSTABLE. LE MESSAGE SE DISLOQUE — RECOMMENCE.");

              window.ArchiveAudio.sfx("error");

            }

          }

        });

      });

      el.querySelector("[data-cipher-reset]")?.addEventListener("click", () => {

        picked = [];

        fragments.forEach((button) => {
          button.dataset.used = "";
        });

        renderLine();
        out("");

      });

    }


    // ----------------------------------------------------------
    // FINAL ACCESS CODE
    // ----------------------------------------------------------

    el.querySelector("[data-final]")?.addEventListener("click", () => {

      const clean = (value) => value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");

      const checks = [
        { input: el.querySelector('[data-q="pull"]'), ok: (value) => /pull/.test(value) },
        { input: el.querySelector('[data-q="m101"]'), ok: (value) => /m101|moulinet/.test(value) },
        { input: el.querySelector('[data-q="wired"]'), ok: (value) => /wired/.test(value) }
      ];

      let allOk = true;

      checks.forEach((check) => {

        if (!check.input) {
          return;
        }

        const value = clean(check.input.value);
        const valid = value.length > 0 && check.ok(value);

        check.input.classList.toggle("ok", valid);
        check.input.classList.toggle("bad", !valid);

        if (!valid) {
          allOk = false;
        }

      });

      if (allOk) {

        out("ACCESS GRANTED. LE COFFRE EST OUVERT. FILE 024 T'ATTEND.");

        window.ArchiveAudio.sfx("success");

      } else {

        out("ACCESS DENIED. UNE RÉPONSE EST INCOMPLÈTE — RELIS LES FICHIERS.");

        window.ArchiveAudio.sfx("error");

      }

    });


    // ----------------------------------------------------------
    // LUNAR PHASE (jour 8)
    // ----------------------------------------------------------

    const phaseCanvas = el.querySelector(".moon-phase-disc");

    if (phaseCanvas) {

      const SYNODIC = 29.530588853;
      const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
      const age = (((Date.now() - KNOWN_NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC;
      const phase = age / SYNODIC;
      const illumination = Math.round((1 - Math.cos(phase * Math.PI * 2)) / 2 * 100);
      const names = [
        "NOUVELLE LUNE",
        "PREMIER CROISSANT",
        "PREMIER QUARTIER",
        "GIBBEUSE CROISSANTE",
        "PLEINE LUNE",
        "GIBBEUSE DÉCROISSANTE",
        "DERNIER QUARTIER",
        "DERNIER CROISSANT"
      ];

      const nameEl = document.getElementById(`${id}-phase-name`);
      const detailEl = document.getElementById(`${id}-phase-detail`);

      if (nameEl) {
        nameEl.textContent = names[Math.round(phase * 8) % 8];
      }

      if (detailEl) {
        detailEl.textContent = `${illumination}% ÉCLAIRÉE // ${Math.round(age)} JOURS`;
      }

      const pctx = phaseCanvas.getContext("2d");
      const size = phaseCanvas.width;
      const center = size / 2;
      const radius = center - 4;
      const light = {
        x: Math.sin(phase * Math.PI * 2),
        z: -Math.cos(phase * Math.PI * 2)
      };

      const image = pctx.createImageData(size, size);
      const data = image.data;

      for (let yPixel = 0; yPixel < size; yPixel++) {
        for (let xPixel = 0; xPixel < size; xPixel++) {
          const nx = (xPixel - center) / radius;
          const ny = (yPixel - center) / radius;
          const d2 = nx * nx + ny * ny;

          if (d2 > 1) {
            continue;
          }

          const nz = Math.sqrt(1 - d2);
          const facing = nx * light.x + nz * light.z;
          const index = (yPixel * size + xPixel) * 4;

          if (facing > 0) {
            const shade = 0.78 + nz * 0.22;
            data[index] = Math.round(233 * shade);
            data[index + 1] = Math.round(238 * shade);
            data[index + 2] = Math.round(247 * shade);
          } else {
            data[index] = 16;
            data[index + 1] = 23;
            data[index + 2] = 38;
          }

          data[index + 3] = 255;
        }
      }

      pctx.putImageData(image, 0, 0);

    }


    // ----------------------------------------------------------
    // TEN CANDLES (jour 14)
    // ----------------------------------------------------------

    const candles = Array.from(el.querySelectorAll("[data-candle]"));

    if (candles.length) {

      const total = candles.length;

      const syncCandles = () => {
        const lit = candles.filter((candle) => candle.classList.contains("lit")).length;

        if (lit === total) {
          out(`
          <div class="ten-stamp">10 ANS</div>
          <p>Dix bougies, dix ans, et une guitare qui n'a pas fini de servir.</p>`);
          window.ArchiveAudio.sfx("success");
        } else if (lit > 0) {
          out(`${lit} / ${total} bougies allumées.`);
        } else {
          out("");
        }
      };

      candles.forEach((candle) => {
        candle.addEventListener("click", () => {
          candle.classList.toggle("lit");
          window.ArchiveAudio.sfx("click");
          syncCandles();
        });
      });

    }


    // ----------------------------------------------------------
    // NEW MEMORIES (jour 21)
    // ----------------------------------------------------------

    const memoryBoard = document.getElementById(`${id}-board`);

    if (memoryBoard) {

      const MEMORY_KEY = "december-memories";
      const input = el.querySelector(".memory-form input");
      let memories = [];

      try {
        memories = JSON.parse(localStorage.getItem(MEMORY_KEY) || "[]");
      } catch (error) {
        memories = [];
      }

      if (!Array.isArray(memories)) {
        memories = [];
      }

      const renderMemories = () => {
        memoryBoard.innerHTML = memories.length
          ? memories
              .map((entry, index) => `
              <article class="memory-card">
                <p>${esc(entry.text)}</p>
                <small>MEMORY_${String(index + 25).padStart(3, "0")}.DAT // ${esc(entry.date)}</small>
              </article>`)
              .join("")
          : "";
      };

      el.querySelector("[data-add-memory]")?.addEventListener("click", () => {

        const text = input.value.trim();

        if (!text) {
          out("Rien à épingler pour l'instant.");
          return;
        }

        memories.push({
          text,
          date: new Date()
            .toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })
            .toUpperCase()
        });

        try {
          localStorage.setItem(MEMORY_KEY, JSON.stringify(memories.slice(-12)));
        } catch (error) {
          /* keep it on screen for this visit */
        }

        input.value = "";
        renderMemories();
        out("Souvenir épinglé. L'archive a grandi d'une ligne.");
        window.ArchiveAudio.sfx("success");

      });

      renderMemories();

    }


    // ----------------------------------------------------------
    // INITIALIZE MINI-GAMES
    // --------------------------------------------------------

    initMaze(el, id);
    initToken(el, id);


    // ========================================================
    // PIXEL-ART MUSIC SCENES
    // ========================================================

    let stopScene = null;

    const sceneContainer = el.querySelector(".music-scene");

    if (sceneContainer) {

      if (!window.ArchiveScenes) {

        sceneContainer.textContent = "SCENE MODULE NOT FOUND";

      } else if (file.kind === "moon") {

        stopScene = window.ArchiveScenes.mountMoon(sceneContainer);

      } else if (file.kind === "summer") {

        stopScene = window.ArchiveScenes.mountSummer(sceneContainer);

      }

    }


    // ========================================================
    // CLEANUP WHEN THE FILE WINDOW CLOSES
    // ========================================================

    function cleanup() {

      if (stopScene) {
        stopScene();
        stopScene = null;
      }

      if (observer) {
        observer.disconnect();
      }

    }

    let observer = null;

    if (sceneContainer) {

      observer = new MutationObserver(() => {

        if (!el.isConnected) {
          cleanup();
        }

      });

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });

    }

    return cleanup;

  }


  // ============================================================
  // BACKROOMS MAZE (version difficile)
  //   - grand labyrinthe, plein de culs-de-sac
  //   - brouillard : seules les cases explorées sont visibles
  //   - il faut récupérer le PULL NOIR avant de pouvoir sortir
  // ============================================================

  function initMaze(el, id) {

    const canvas = el.querySelector("canvas");

    if (!canvas || !id.includes("4")) {
      return;
    }

    const ctx = canvas.getContext("2d");

    // # = mur   S = départ   P = pull noir   E = sortie
    const grid = [
      "###############",
      "#S..#.....#...#",
      "#.#.#.###.#.#.#",
      "#.#...#...#.#.#",
      "#.#####.###.#.#",
      "#.....#.....#.#",
      "#.###.#####.#.#",
      "#...#.....#.#.#",
      "###.#####.#.#.#",
      "#.....#P..#...#",
      "#############E#"
    ];

    const rows = grid.length;
    const cols = grid[0].length;

    const cellWidth = canvas.width / cols;
    const cellHeight = canvas.height / rows;

    // Rayon de vision autour du joueur (en cases)
    const VISION = 1;

    let player;
    let steps;
    let won;
    let hasSweater;
    let seen;      // cases déjà explorées (mémoire)
    let items;     // le pull est retiré une fois ramassé

    function cellAt(x, y) {
      return grid[y]?.[x];
    }

    function reveal() {

      for (let dy = -VISION; dy <= VISION; dy++) {
        for (let dx = -VISION; dx <= VISION; dx++) {

          const x = player.x + dx;
          const y = player.y + dy;

          if (cellAt(x, y)) {
            seen.add(`${x},${y}`);
          }

        }
      }

    }

    function setHud() {

      const counter = document.getElementById(`${id}-steps`);
      const pull = document.getElementById(`${id}-pull`);
      const exit = document.getElementById(`${id}-exit`);

      if (counter) {
        counter.textContent = `STEPS: ${steps}`;
      }

      if (pull) {
        pull.textContent = `PULL NOIR: ${hasSweater ? "OUI" : "NON"}`;
      }

      if (exit) {
        exit.textContent = `EXIT: ${hasSweater ? "OPEN" : "LOCKED"}`;
      }

    }

    function reset() {

      player = { x: 1, y: 1 };
      steps = 0;
      won = false;
      hasSweater = false;
      seen = new Set();
      items = { sweater: true };

      reveal();
      result(`${id}-out`, "");
      draw();

    }

    function drawSweater(cx, cy) {

      const w = cellWidth * 0.62;
      const h = cellHeight * 0.58;
      const x = cx - w / 2;
      const y = cy - h / 2;

      ctx.save();

      ctx.shadowColor = "#8ee5a7";
      ctx.shadowBlur = 10;

      // Corps
      ctx.fillStyle = "#0b0b0b";
      ctx.strokeStyle = "#8de5a5";
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.rect(x + w * 0.22, y + h * 0.12, w * 0.56, h * 0.88);
      ctx.fill();
      ctx.stroke();

      // Manches
      ctx.beginPath();
      ctx.rect(x, y + h * 0.12, w * 0.25, h * 0.55);
      ctx.rect(x + w * 0.75, y + h * 0.12, w * 0.25, h * 0.55);
      ctx.fill();
      ctx.stroke();

      // Col
      ctx.fillStyle = "#8de5a5";
      ctx.fillRect(x + w * 0.38, y + h * 0.05, w * 0.24, h * 0.12);

      ctx.restore();

    }

    function draw() {

      ctx.fillStyle = "#010302";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {

          if (!seen.has(`${x},${y}`)) {
            continue; // case jamais explorée : totalement noire
          }

          const value = grid[y][x];

          const dist = Math.max(
            Math.abs(x - player.x),
            Math.abs(y - player.y)
          );

          // Proche du joueur : visible. Sinon : souvenir très sombre.
          const near = dist <= VISION;

          if (value === "#") {
            ctx.fillStyle = near ? "#1d4029" : "#0b1810";
          } else if (value === "E") {
            ctx.fillStyle = hasSweater
              ? (near ? "#8de5a5" : "#2f6a42")
              : (near ? "#6a2a2a" : "#2a1111");
          } else {
            ctx.fillStyle = near ? "#0d1f14" : "#050b07";
          }

          ctx.fillRect(
            x * cellWidth,
            y * cellHeight,
            cellWidth - 1,
            cellHeight - 1
          );

          if (value === "E") {

            ctx.fillStyle = hasSweater ? "#c4f5d0" : "#d98a8a";
            ctx.font = "11px monospace";

            ctx.fillText(
              hasSweater ? "EXIT" : "LOCK",
              x * cellWidth + 3,
              y * cellHeight + cellHeight / 2 + 4
            );

          }

          if (value === "P" && items.sweater) {
            drawSweater(
              x * cellWidth + cellWidth / 2,
              y * cellHeight + cellHeight / 2
            );
          }

        }
      }


      // Halo de lampe autour du joueur

      const px = player.x * cellWidth + cellWidth / 2;
      const py = player.y * cellHeight + cellHeight / 2;

      const glow = ctx.createRadialGradient(px, py, 2, px, py, cellWidth * 2.2);

      glow.addColorStop(0, "rgba(140, 229, 167, 0.22)");
      glow.addColorStop(1, "rgba(140, 229, 167, 0)");

      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);


      // Joueur

      ctx.fillStyle = "#c8f4d2";
      ctx.shadowColor = "#8ee5a7";
      ctx.shadowBlur = 14;

      ctx.beginPath();

      ctx.arc(
        px,
        py,
        Math.min(cellWidth, cellHeight) * 0.24,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.shadowBlur = 0;

      setHud();

    }


    function move(dx, dy) {

      if (won) {
        return;
      }

      const nextX = player.x + dx;
      const nextY = player.y + dy;
      const target = cellAt(nextX, nextY);

      if (!target || target === "#") {
        return;
      }

      // Sortie verrouillée tant que le pull n'est pas récupéré
      if (target === "E" && !hasSweater) {

        result(
          `${id}-out`,
          "Il fait un froid glacial dehors… Pas question de sortir sans ton pull noir. Il doit bien traîner quelque part dans le couloir."
        );

        window.ArchiveAudio.sfx("click");

        // On révèle quand même la porte pour que le joueur la repère
        seen.add(`${nextX},${nextY}`);
        draw();

        return;

      }

      player = { x: nextX, y: nextY };
      steps++;

      reveal();

      if (target === "P" && items.sweater) {

        items.sweater = false;
        hasSweater = true;

        result(
          `${id}-out`,
          "PULL NOIR RÉCUPÉRÉ. Confort +100, aura +50. La sortie est maintenant déverrouillée… si tu te souviens où elle était."
        );

        window.ArchiveAudio.sfx("success");

      } else if (target === "E") {

        won = true;

        result(
          `${id}-out`,
          `SORTIE TROUVÉE en ${steps} pas, pull noir sur le dos. Tu as survécu au couloir jaune. +1 archive.`
        );

        window.ArchiveAudio.sfx("success");

      } else {

        window.ArchiveAudio.sfx("click");

      }

      draw();

    }


    // Movement buttons

    el.querySelectorAll("[data-move]").forEach((button) => {

      button.onclick = () => {

        const direction = button.dataset.move;

        move(
          direction === "left" ? -1 : direction === "right" ? 1 : 0,
          direction === "up" ? -1 : direction === "down" ? 1 : 0
        );

      };

    });


    // Reset button

    el.querySelector("[data-reset]")?.addEventListener("click", reset);


    // Keyboard controls

    canvas.tabIndex = 0;

    canvas.addEventListener("keydown", (event) => {

      const key = event.key.toLowerCase();

      const directions = {

        arrowup: [0, -1],
        z: [0, -1],
        w: [0, -1],

        arrowdown: [0, 1],
        s: [0, 1],

        arrowleft: [-1, 0],
        q: [-1, 0],
        a: [-1, 0],

        arrowright: [1, 0],
        d: [1, 0]

      };

      const direction = directions[key];

      if (direction) {

        event.preventDefault();

        move(...direction);

      }

    });

    reset();

  }


  // ============================================================
  // FORTNITE TOKEN SEARCH
  // ============================================================

  function initToken(el, id) {

    const canvas = el.querySelector("canvas");

    if (!canvas || !id.includes("5")) {
      return;
    }

    const ctx = canvas.getContext("2d");

    let x = 70 + Math.random() * 380;
    let y = 50 + Math.random() * 130;

    let count = 0;
    let found = false;
    let burst = 0;


    function draw() {

      ctx.fillStyle = "#050c08";
      ctx.fillRect(0, 0, canvas.width, canvas.height);


      // Background details

      for (let i = 0; i < 18; i++) {

        ctx.fillStyle = "#173222";

        ctx.fillRect(
          (i * 71) % canvas.width,
          (i * 43) % canvas.height,
          2,
          2
        );

      }


      // Search area

      ctx.strokeStyle = "#294d35";

      ctx.strokeRect(
        12,
        12,
        canvas.width - 24,
        canvas.height - 24
      );


      ctx.fillStyle = "#4b7457";
      ctx.font = "12px monospace";

      ctx.fillText(
        "ZONE DE RECHERCHE // CLIQUE SUR LE JETON",
        22,
        34
      );


      // Token

      ctx.fillStyle = "#b5edc3";
      ctx.font = "22px monospace";

      ctx.fillText("◈", x - 10, y + 8);


      ctx.fillStyle = "#4c7559";
      ctx.font = "10px monospace";

      ctx.fillText("?", x + 22, y - 12);

      if (burst) {

        const progress = (performance.now() - burst) / 1100;

        if (progress >= 1) {

          burst = 0;

        } else {

          for (let i = 0; i < 26; i++) {

            const angle = (i / 26) * Math.PI * 2;
            const distance = 10 + progress * 90;

            ctx.fillStyle = i % 3 ? "#b5edc3" : "#f4d488";

            ctx.fillRect(
              x + Math.cos(angle) * distance,
              y + Math.sin(angle) * distance - progress * 18,
              3,
              3
            );

          }

          requestAnimationFrame(draw);

        }

      }

    }


    canvas.addEventListener("click", (event) => {

      if (found) {
        return;
      }

      const rect = canvas.getBoundingClientRect();

      const mouseX =
        (event.clientX - rect.left) * canvas.width / rect.width;

      const mouseY =
        (event.clientY - rect.top) * canvas.height / rect.height;

      count++;

      const counter = document.getElementById(`${id}-count`);

      if (counter) {
        counter.textContent = `ESSAIS: ${count}`;
      }


      // Token found

      if (Math.hypot(mouseX - x, mouseY - y) < 27) {

        found = true;

        const stateEl = document.getElementById(`${id}-state`);

        if (stateEl) {
          stateEl.textContent = "JETON: RÉCUPÉRÉ";
        }

        result(
          `${id}-out`,
          "JETON RÉCUPÉRÉ. VICTOIRE ROYALE. +1 ARCHIVE."
        );

        burst = performance.now();

        window.ArchiveAudio.sfx("success");

      } else {

        // Move the token after a failed attempt

        x = 45 + Math.random() * (canvas.width - 90);
        y = 65 + Math.random() * (canvas.height - 100);

        window.ArchiveAudio.sfx("click");

      }

      draw();

    });

    draw();

  }


  // ============================================================
  // PUBLIC API
  // ============================================================

  window.ArchiveGames = {
    render,
    init
  };

})();