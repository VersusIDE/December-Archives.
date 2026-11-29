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
          <div class="cosmos-shell">
            <div class="cosmos-sky">
              <canvas class="cosmos-canvas" aria-label="Ciel personnel interactif"></canvas>

              <div class="cosmos-readout">
                <span id="${id}-mode">MODE: NAISSANCE</span>
                <span id="${id}-count">ÉTOILES: 0</span>
                <span id="${id}-deep">NÉBULEUSES: 0 · TROUS NOIRS: 0</span>
              </div>

              <div class="cosmos-legend" aria-hidden="true">
                <span><i class="cosmos-dot is-star"></i> ÉTOILE</span>
                <span><i class="cosmos-dot is-dead"></i> MORT</span>
                <span><i class="cosmos-dot is-nebula"></i> NÉBULEUSE</span>
                <span><i class="cosmos-dot is-hole"></i> TROU NOIR</span>
              </div>

              <div class="cosmos-log" id="${id}-out"></div>
            </div>

            <div class="cosmos-controls">
              <button type="button" data-cosmos-mode="add">＋ NAISSANCE</button>
              <button type="button" data-cosmos-mode="kill">✖ MORT</button>
            </div>

            <p class="cosmos-status" id="${id}-hint">
              CLIQUE DANS LE CIEL POUR FAIRE NAÎTRE UNE ÉTOILE. ELLE RESTE EN MÉMOIRE.
            </p>
          </div>

          <p>${esc(f.body)}</p>

          <p class="micro">
            LES ÉTOILES FORMENT DES CONSTELLATIONS ALÉATOIRES. ELLES SE DISSOLVENT, PUIS SE REFORMENT AILLEURS. CERTAINES S'ÉTEIGNENT SEULES, RAREMENT.
          </p>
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
      // DNA HEART (jour 12)
      //   Adaptation de github.com/chrizzDev06/DNA-HEART
      //   Un cœur de particules qui pulse, dessiné par ses traînées.
      // --------------------------------------------------------

      case "dnaheart":
        return wrap(`
          <div class="dna-heart">
            <div class="game-hud">
              <span>DNA // HEART</span>
              <span>SIGNAL VITAL: STABLE</span>
            </div>

            <canvas
              class="dna-canvas"
              id="${id}-canvas"
              width="760"
              height="426"
              aria-label="Animation : un cœur dessiné par des particules qui pulsent"
            ></canvas>

            <p class="micro dna-caption">
              PARTICULES EN ORBITE // LE CŒUR SE REFORME À CHAQUE PULSATION
            </p>
          </div>

          <p>${esc(f.body)}</p>

          <div id="${id}-out"></div>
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
    // COSMIC ARCHIVE (jour 10) — voir initCosmos()
    // ----------------------------------------------------------

    initCosmos(el, id);


    // ----------------------------------------------------------
    // DNA HEART (jour 12)
    // ----------------------------------------------------------

    initDnaHeart(el, id);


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
  // DNA HEART (jour 12)
  //   Adaptation de github.com/chrizzDev06/DNA-HEART.
  //   Des particules poursuivent les points d'un cœur et laissent
  //   des traînées derrière elles : le cœur se contracte, se
  //   disperse, puis se reforme à chaque pulsation.
  // ============================================================

  function initDnaHeart(el, id) {

    const canvas = document.getElementById(`${id}-canvas`);

    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    const calm = typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const palette = () => {
      if (document.body.classList.contains("paper-theme")) {
        return {
          bg: "#fffdf6",
          fade: "rgba(255, 253, 246, 0.13)",
          hue: 355,
          saturation: 44,
          lightness: 40
        };
      }

      if (document.body.classList.contains("star-theme")) {
        return {
          bg: "#030a16",
          fade: "rgba(3, 10, 22, 0.13)",
          hue: 342,
          saturation: 68,
          lightness: 60
        };
      }

      return {
        bg: "#030805",
        fade: "rgba(3, 8, 5, 0.13)",
        hue: 348,
        saturation: 62,
        lightness: 56
      };
    };

    // équation classique du cœur
    const heartPoint = (rad) => [
      Math.pow(Math.sin(rad), 3),
      -(15 * Math.cos(rad) - 5 * Math.cos(2 * rad) - 2 * Math.cos(3 * rad) - Math.cos(4 * rad))
    ];

    let width = 0;
    let height = 0;
    let origins = [];
    let targets = [];
    let particles = [];
    let traceCount = 38;
    let time = 0;
    let frame = 0;

    const measure = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);

      width = Math.max(220, canvas.clientWidth || 600);
      height = Math.round(width * 0.56);

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.height = `${height}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const build = () => {
      const c = palette();
      const small = width < 440;
      const step = small ? 0.24 : 0.12;

      traceCount = small ? 22 : 38;

      // trois cœurs imbriqués : du plus large au plus serré
      const raw = [];

      [[210, 13], [150, 9], [90, 5]].forEach(([sx, sy]) => {
        for (let angle = 0; angle < Math.PI * 2; angle += step) {
          const point = heartPoint(angle);
          raw.push([point[0] * sx, point[1] * sy]);
        }
      });

      // le cœur est mis à l'échelle puis centré dans le cadre
      let spanX = 0;
      let minY = Infinity;
      let maxY = -Infinity;

      raw.forEach(([x, y]) => {
        spanX = Math.max(spanX, Math.abs(x));
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      });

      const fit = Math.min((width * 0.9) / (spanX * 2), (height * 0.86) / (maxY - minY));
      const midY = (minY + maxY) / 2;

      origins = raw.map(([x, y]) => [x * fit, (y - midY) * fit]);

      targets = origins.map(() => [0, 0]);

      particles = origins.map((origin, index) => {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const particle = {
          vx: 0,
          vy: 0,
          speed: Math.random() + 5,
          q: Math.floor(Math.random() * origins.length),
          direction: 2 * (index % 2) - 1,
          force: 0.2 * Math.random() + 0.7,
          color: `hsla(${c.hue + Math.floor(Math.random() * 36) - 18}, ${c.saturation}%, ${c.lightness + Math.floor(Math.random() * 22)}%, 0.34)`,
          trace: []
        };

        for (let t = 0; t < traceCount; t++) {
          particle.trace[t] = { x: x, y: y };
        }

        return particle;
      });

      time = 0;
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, width, height);
    };

    const pulse = (k) => {
      for (let i = 0; i < origins.length; i++) {
        targets[i][0] = k * origins[i][0] + width / 2;
        targets[i][1] = k * origins[i][1] + height / 2;
      }
    };

    const drawStill = () => {
      const c = palette();

      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, width, height);

      pulse(0.92);
      ctx.fillStyle = `hsla(${c.hue}, ${c.saturation}%, ${c.lightness + 12}%, 0.9)`;

      for (let i = 0; i < targets.length; i++) {
        ctx.fillRect(targets[i][0], targets[i][1], 1.4, 1.4);
      }
    };

    const loop = () => {
      if (!el.isConnected) {
        return;
      }

      const c = palette();
      const n = -Math.cos(time);

      pulse((1 + n) * 0.5);
      time += (Math.sin(time) < 0 ? 9 : n > 0.8 ? 0.2 : 1) * 0.01;

      ctx.fillStyle = c.fade;
      ctx.fillRect(0, 0, width, height);

      for (let i = particles.length; i--;) {
        const particle = particles[i];
        const target = targets[particle.q];
        const head = particle.trace[0];

        const dx = head.x - target[0];
        const dy = head.y - target[1];
        const length = Math.sqrt(dx * dx + dy * dy) || 1;

        if (length < 10) {
          if (Math.random() > 0.95) {
            particle.q = Math.floor(Math.random() * targets.length);
          } else {
            if (Math.random() > 0.99) {
              particle.direction *= -1;
            }

            particle.q = (particle.q + particle.direction + targets.length) % targets.length;
          }
        }

        particle.vx += -dx / length * particle.speed;
        particle.vy += -dy / length * particle.speed;
        head.x += particle.vx;
        head.y += particle.vy;
        particle.vx *= particle.force;
        particle.vy *= particle.force;

        for (let t = 0; t < particle.trace.length - 1; t++) {
          const from = particle.trace[t];
          const to = particle.trace[t + 1];

          to.x -= 0.4 * (to.x - from.x);
          to.y -= 0.4 * (to.y - from.y);
        }

        ctx.fillStyle = particle.color;

        for (let t = 0; t < particle.trace.length; t++) {
          ctx.fillRect(particle.trace[t].x, particle.trace[t].y, 1, 1);
        }
      }

      frame = requestAnimationFrame(loop);
    };

    const restart = () => {
      if (!el.isConnected) {
        window.removeEventListener("resize", restart);
        cancelAnimationFrame(frame);
        return;
      }

      cancelAnimationFrame(frame);
      measure();
      build();

      if (calm) {
        drawStill();
        return;
      }

      loop();
    };

    restart();
    window.addEventListener("resize", restart);
  }


  // ============================================================
  // COSMIC ARCHIVE — PERSONAL SKY (jour 10)
  // ============================================================

  function initCosmos(el, id) {

    const canvas = el.querySelector(".cosmos-canvas");

    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    const counter = document.getElementById(`${id}-count`);
    const deepCounter = document.getElementById(`${id}-deep`);
    const modeLabel = document.getElementById(`${id}-mode`);
    const hint = document.getElementById(`${id}-hint`);
    const buttons = Array.from(el.querySelectorAll("[data-cosmos-mode]"));
    const out = (message) => result(`${id}-out`, message);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.closest(".app-window")?.classList.add("cosmos-window");

    const STAR_KEY = "december-cosmos-v2";
    const LEGACY_KEY = "december-cosmos-stars";
    const HINT_KEY = "december-cosmos-hint";
    const MAX_STARS = 180;
    const HUES = [44, 168, 188, 205, 220, 288];
    const NEBULA_HUES = [188, 205, 278, 322, 174];
    let stars = [];
    let nebulae = [];
    let holes = [];
    let captures = [];
    let fx = [];
    let dust = [];
    let shooting = [];
    let constellations = [];
    let mode = "add";
    let hover = null;
    let w = 0;
    let h = 0;
    let cycleEnd = 0;
    let nextShooting = 0;
    let lastNatural = Date.now() + 45000;
    let uid = 0;
    let saveTimer = 0;
    let frame = 0;
    let naturalTimer = 0;
    let gravityTimer = 0;
    let observer = null;

    const sprites = new Map();

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const rand = (min, max) => min + Math.random() * (max - min);
    const easeOut = (progress) => 1 - Math.pow(1 - clamp(progress, 0, 1), 3);
    const makeId = () => `${Date.now().toString(36)}-${(uid++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const aliveStars = () => stars.filter((star) => !star.died);
    const deadGap = () => clamp(h * 0.18, 58, 118);
    const pointDistance = (a, b) => Math.hypot((a.x - b.x) * w, (a.y - b.y) * h);
    const isPoint = (item) => item && Number.isFinite(Number(item.x)) && Number.isFinite(Number(item.y));

    function shuffle(list) {
      const copy = list.slice();

      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }

      return copy;
    }


    // ----------------------------------------------------------
    // PERSISTENCE
    // ----------------------------------------------------------

    (function loadStars() {
      let data = null;

      try {
        data = JSON.parse(localStorage.getItem(STAR_KEY) || "null");
      } catch (error) {
        data = null;
      }

      if (data && Array.isArray(data.stars)) {
        stars = data.stars
          .filter(isPoint)
          .map((star) => ({
            id: star.id || makeId(),
            x: clamp(Number(star.x), 0.012, 0.988),
            y: clamp(Number(star.y), 0.028, 0.972),
            s: clamp(Number(star.s) || Math.random(), 0.15, 1),
            hue: Number.isFinite(Number(star.hue)) ? Number(star.hue) : HUES[Math.floor(Math.random() * HUES.length)],
            born: Number(star.born) || Date.now() - 60000,
            died: Number(star.died) || 0,
            absorbed: Number(star.absorbed) || 0,
            seed: Number(star.seed) || Math.random() * 1000
          }));

        if (Array.isArray(data.holes)) {
          holes = data.holes
            .filter(isPoint)
            .map((hole) => ({
              id: hole.id || makeId(),
              x: clamp(Number(hole.x), 0.02, 0.98),
              y: clamp(Number(hole.y), 0.02, 0.98),
              radius: clamp(Number(hole.radius) || 44, 26, 110),
              born: Number(hole.born) || Date.now() - 60000,
              fed: Number(hole.fed) || 0
            }));
        }

        return;
      }

      let legacy = [];

      try {
        legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "[]");
      } catch (error) {
        legacy = [];
      }

      if (Array.isArray(legacy)) {
        stars = legacy
          .filter(isPoint)
          .slice(-120)
          .map((star) => ({
            id: makeId(),
            x: clamp(Number(star.x) / 100, 0.012, 0.988),
            y: clamp(Number(star.y) / 100, 0.028, 0.972),
            s: rand(0.35, 1),
            hue: HUES[Math.floor(Math.random() * HUES.length)],
            born: Date.now() - rand(70000, 700000),
            died: 0,
            absorbed: 0,
            seed: Math.random() * 1000
          }));
      }
    })();

    function save() {
      clearTimeout(saveTimer);

      saveTimer = setTimeout(() => {
        if (stars.length > MAX_STARS) {
          stars.sort((a, b) => a.born - b.born);
          stars = stars.slice(stars.length - MAX_STARS);
        }

        try {
          localStorage.setItem(STAR_KEY, JSON.stringify({ version: 3, stars, holes }));
        } catch (error) {
          /* the sky stays for this visit only */
        }
      }, 120);
    }


    // ----------------------------------------------------------
    // READOUT & MODES
    // ----------------------------------------------------------

    function updateReadout() {
      const alive = aliveStars().length;

      if (counter) {
        counter.textContent = `ÉTOILES: ${alive}`;
      }

      if (deepCounter) {
        deepCounter.textContent = `NÉBULEUSES: ${nebulae.length} · TROUS NOIRS: ${holes.length}`;
      }
    }

    function setMode(next) {
      mode = next === "kill" ? "kill" : "add";
      hover = null;

      buttons.forEach((button) => {
        button.classList.toggle("active", button.dataset.cosmosMode === mode);
      });

      if (modeLabel) {
        modeLabel.textContent = mode === "kill" ? "MODE: MORT" : "MODE: NAISSANCE";
      }

      if (hint) {
        hint.textContent = mode === "kill"
          ? "TROIS MORTS PROCHES → NÉBULEUSE. SIX → TROU NOIR. ENSUITE, IL ASPIRE TOUT CE QUI PASSE À SA PORTÉE."
          : "CLIQUE N'IMPORTE OÙ POUR FAIRE NAÎTRE UNE ÉTOILE. ELLE RESTE EN MÉMOIRE.";
      }
    }


    // ----------------------------------------------------------
    // STAR CREATION
    // ----------------------------------------------------------

    function addStar(px, py) {
      const alive = aliveStars();

      if (alive.length >= 120) {
        out("LE CIEL EST PLEIN. Fais mourir quelques étoiles pour libérer de la place.");
        return;
      }

      let x = clamp(px / w, 0.012, 0.988);
      let y = clamp(py / h, 0.028, 0.972);

      if (alive.some((star) => pointDistance(star, { x, y }) < 9)) {
        x = clamp(x + rand(-0.012, 0.012), 0.012, 0.988);
        y = clamp(y + rand(-0.012, 0.012), 0.028, 0.972);
      }

      const star = {
        id: makeId(),
        x,
        y,
        s: rand(0.25, 1),
        hue: HUES[Math.floor(Math.random() * HUES.length)],
        born: Date.now(),
        died: 0,
        absorbed: 0,
        seed: Math.random() * 1000
      };

      stars.push(star);

      fx.push({
        type: "birth",
        x: x * w,
        y: y * h,
        t: Date.now(),
        hue: star.hue,
        particles: Array.from({ length: calm ? 4 : 12 }, () => ({
          angle: Math.random() * Math.PI * 2,
          speed: rand(16, 44)
        }))
      });

      save();
      updateReadout();
      window.ArchiveAudio?.sfx?.("chime");

      // A star born inside a black hole's reach is pulled in immediately.
      applyGravity(true);

      if (star.absorbed) {
        out("CAPTURE GRAVITATIONNELLE // cette étoile est née trop près du trou noir.");
      }

      if (alive.length + 1 === 10 && !localStorage.getItem(HINT_KEY)) {
        localStorage.setItem(HINT_KEY, "1");
        out("L'univers a remarqué. Il ne dit rien, mais il a remarqué.");
      }
    }


    // ----------------------------------------------------------
    // STAR DEATH & COSMIC STRUCTURES
    // ----------------------------------------------------------

    function killStar(star, natural) {
      if (!star || star.died) {
        return;
      }

      const now = Date.now();
      const nebulaCount = nebulae.length;

      star.died = now;
      star.absorbed = 0;

      fx.push({
        type: "death",
        x: star.x * w,
        y: star.y * h,
        t: now,
        hue: star.hue,
        particles: Array.from({ length: calm ? 6 : 20 }, () => ({
          angle: Math.random() * Math.PI * 2,
          speed: rand(26, 92),
          size: rand(0.8, 2),
          hue: Math.random() < 0.7 ? star.hue : rand(12, 46)
        }))
      });

      // Derive first: a nebula that is about to be swallowed must exist so
      // gravity can animate it into the hole.
      deriveStructures();
      const createdHoles = formHoles();
      applyGravity(true);
      deriveStructures();
      save();

      if (createdHoles) {
        out("EFFONDREMENT GRAVITATIONNEL.<br><br>Les étoiles mortes se sont trop rapprochées : un <strong>trou noir</strong> est né. Sa position est désormais fixe ; il aspire étoiles et nébuleuses à sa portée.");
        window.ArchiveAudio?.sfx?.("success");
      } else if (nebulae.length > nebulaCount) {
        out("NÉBULEUSE DÉTECTÉE.<br><br>Plusieurs étoiles sont mortes côte à côte. Leurs cendres forment un nuage qui commence à briller.");
        window.ArchiveAudio?.sfx?.("success");
      } else if (star.absorbed) {
        out("CAPTURE GRAVITATIONNELLE // l'étoile est morte dans la portée du trou noir : il l'a absorbée.");
        window.ArchiveAudio?.sfx?.("error");
      } else if (natural) {
        out("MORT NATURELLE // une étoile s'est éteinte seule. Personne ne sait pourquoi. C'est rare.");
        window.ArchiveAudio?.sfx?.("error");
      } else {
        out("ÉTOILE ÉTEINTE. Le ciel garde sa place.");
        window.ArchiveAudio?.sfx?.("error");
      }
    }

    function clusterDead(gap, avoidHoles) {
      const dead = stars.filter((star) => star.died && !star.absorbed && !(avoidHoles && nearHole(star)));
      const seen = new Set();
      const clusters = [];

      dead.forEach((start) => {
        if (seen.has(start.id)) {
          return;
        }

        const stack = [start];
        const members = [];
        seen.add(start.id);

        while (stack.length) {
          const current = stack.pop();
          members.push(current);

          dead.forEach((other) => {
            if (seen.has(other.id)) {
              return;
            }

            if (pointDistance(current, other) <= gap) {
              seen.add(other.id);
              stack.push(other);
            }
          });
        }

        let cx = 0;
        let cy = 0;
        let spread = 0;

        members.forEach((star) => {
          cx += star.x;
          cy += star.y;
        });

        cx /= members.length;
        cy /= members.length;

        members.forEach((star) => {
          spread = Math.max(spread, pointDistance(star, { x: cx, y: cy }));
        });

        clusters.push({
          members,
          cx,
          cy,
          spread,
          born: Math.max(...members.map((star) => star.died)),
          key: members.map((star) => star.id).sort().join("~")
        });
      });

      return clusters;
    }

    function holeReach(hole) {
      return Math.min(180, Math.max(96, hole.radius * 2.2));
    }

    function nearHole(star) {
      return holes.some((hole) => pointDistance(star, hole) < holeReach(hole));
    }

    function formHoles() {
      if (!h) {
        return 0;
      }

      const clusters = clusterDead(deadGap(), true);
      let created = 0;

      clusters.forEach((cluster) => {
        if (cluster.members.length < 6) {
          return;
        }

        const radius = clamp(cluster.spread + 30, 34, 62);
        const clash = holes.some((hole) => pointDistance({ x: cluster.cx, y: cluster.cy }, hole) < Math.max(holeReach(hole), radius * 2));

        if (clash) {
          return;
        }

        holes.push({
          id: makeId(),
          x: cluster.cx,
          y: cluster.cy,
          radius,
          born: Date.now(),
          fed: cluster.members.length
        });

        cluster.members.forEach((star) => {
          star.absorbed = Date.now();
        });

        created += 1;
      });

      return created;
    }

    function deriveStructures() {
      nebulae = [];

      if (!h) {
        updateReadout();
        return;
      }

      const clusters = clusterDead(deadGap(), true);

      clusters.forEach((cluster) => {
        if (cluster.members.length < 3) {
          return;
        }

        const first = cluster.members[0];

        nebulae.push({
          key: "nebula:" + cluster.key,
          x: cluster.cx,
          y: cluster.cy,
          radius: clamp(cluster.spread + 62, 66, 140),
          born: cluster.born,
          seed: first.seed,
          hue: NEBULA_HUES[Math.floor(first.seed) % NEBULA_HUES.length],
          members: cluster.members.slice()
        });
      });

      updateReadout();
    }

    function applyGravity(silent) {
      if (!holes.length || !w) {
        return;
      }

      const now = Date.now();
      const capturedNebulae = new Set();
      let moves = 0;
      let changed = false;

      holes.forEach((hole) => {
        const reach = holeReach(hole);
        let swallowed = 0;

        // Nebulae are the biggest, most visible meal.
        nebulae.forEach((nebula) => {
          if (capturedNebulae.has(nebula.key)) {
            return;
          }

          if (pointDistance(nebula, hole) > reach * 1.05) {
            return;
          }

          const nx = nebula.x * w;
          const ny = nebula.y * h;

          const members = nebula.members || [];
          let taken = 0;

          members.forEach((star) => {
            if (star.absorbed) {
              return;
            }

            star.died = star.died || now;
            star.absorbed = now;
            swallowed += 1;
            taken += 1;
          });

          if (!taken) {
            return;
          }

          capturedNebulae.add(nebula.key);

          captures.push({
            type: "nebula",
            x: nx,
            y: ny,
            radius: nebula.radius,
            seed: nebula.seed,
            hue: nebula.hue || 200,
            hole: hole.id,
            t: now
          });

          moves += 1;
        });

        // Then everything else the hole can reach.
        stars.forEach((star) => {
          if (star.absorbed) {
            return;
          }

          if (pointDistance(star, hole) > reach) {
            return;
          }

          if (!star.died) {
            star.died = now;
            captures.push({
              type: "star",
              x: star.x * w,
              y: star.y * h,
              hue: star.hue,
              seed: star.seed,
              hole: hole.id,
              t: now
            });
            moves += 1;
          }

          star.absorbed = now;
          swallowed += 1;
        });

        if (swallowed) {
          changed = true;
          hole.fed += swallowed;
          hole.radius = Math.min(96, hole.radius + Math.min(4, swallowed * 0.35));
        }
      });

      if (changed) {
        deriveStructures();
        save();
      }

      if (moves && !silent) {
        out("CAPTURE GRAVITATIONNELLE // le trou noir a absorbé ce qui se trouvait à sa portée.");
        window.ArchiveAudio?.sfx?.("error");
      }
    }

    function resetSky() {
      clearTimeout(saveTimer);

      stars = [];
      holes = [];
      nebulae = [];
      captures = [];
      fx = [];
      hover = null;
      lastNatural = Date.now() + 45000;

      try {
        localStorage.removeItem(STAR_KEY);
        localStorage.removeItem(LEGACY_KEY);
        localStorage.removeItem(HINT_KEY);
      } catch (error) {
        /* the local sky is already gone */
      }

      updateReadout();
      buildConstellationSet(Date.now());
      out("CIEL RÉINITIALISÉ // toutes les étoiles ont été effacées.");
      window.ArchiveAudio?.sfx?.("open");
    }

    function clockNatural() {
      if (!canvas.isConnected) {
        clearInterval(naturalTimer);
        return;
      }

      const now = Date.now();
      const alive = aliveStars();

      if (alive.length < 4 || now - lastNatural < 50000) {
        return;
      }

      if (Math.random() > 0.16) {
        return;
      }

      lastNatural = now;
      killStar(alive[Math.floor(Math.random() * alive.length)], true);
    }


    // ----------------------------------------------------------
    // RANDOM CONSTELLATIONS
    // ----------------------------------------------------------

    function pickConstellationMembers(seed, near) {
      // 4 to 6 stars: the shape is more complex than a simple line.
      const wanted = 4 + Math.floor(Math.random() * 3);
      const members = [seed];

      near.slice(0, wanted + 2).forEach((item, index) => {
        if (members.length < wanted && (index === 0 || Math.random() < 0.82)) {
          members.push(item.star);
        }
      });

      // Guarantee a rich shape (4-6 stars) whenever the neighbourhood allows it.
      const target = Math.min(wanted, Math.max(3, near.length + 1));

      near.forEach((item) => {
        if (members.length >= target || members.includes(item.star)) {
          return;
        }

        members.push(item.star);
      });

      return members;
    }

    function constellationBox(members) {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      members.forEach((star) => {
        minX = Math.min(minX, star.x * w);
        minY = Math.min(minY, star.y * h);
        maxX = Math.max(maxX, star.x * w);
        maxY = Math.max(maxY, star.y * h);
      });

      return { x: minX - 26, y: minY - 26, w: maxX - minX + 52, h: maxY - minY + 52 };
    }

    function constellationState(group, now) {
      const members = group.members.filter((star) => !star.died);

      if (members.length < 3) {
        return null;
      }

      const fadeIn = clamp((now - group.start) / 900, 0, 1);
      const fadeOut = clamp((group.end + 1600 - now) / 1600, 0, 1);
      const alpha = Math.min(fadeIn, fadeOut);

      return alpha > 0.01 ? { members, alpha } : null;
    }

    function buildConstellationSet(now) {
      constellations = [];

      if (w < 40 || h < 40) {
        cycleEnd = now + 2000;
        return;
      }

      const alive = aliveStars();

      if (alive.length < 3) {
        cycleEnd = now + 4000;
        return;
      }

      const order = shuffle(alive);

      const used = new Set();
      const shapes = [];
      const maxGroups = Math.min(3, Math.max(1, Math.floor(alive.length / 5)));
      const reach = Math.min(w, h) * 0.5;
      const startBase = now + 420;

      order.forEach((seed) => {
        if (constellations.length >= maxGroups || used.has(seed.id)) {
          return;
        }

        const near = [];

        alive.forEach((other) => {
          if (other.id === seed.id || used.has(other.id)) {
            return;
          }

          const distance = pointDistance(seed, other);

          if (distance < reach) {
            near.push({ star: other, distance });
          }
        });

        near.sort((a, b) => a.distance - b.distance);

        const members = pickConstellationMembers(seed, near);

        // Sparse sky: complete with the nearest stars anywhere.
        if (members.length < 3) {
          alive
            .filter((star) => star.id !== seed.id && !used.has(star.id) && !members.includes(star))
            .map((star) => ({
              star,
              distance: pointDistance(seed, star)
            }))
            .sort((a, b) => a.distance - b.distance)
            .forEach((item) => {
              if (members.length < 3) {
                members.push(item.star);
              }
            });
        }

        if (members.length < 3) {
          return;
        }

        const box = constellationBox(members);

        if (box.x < 2 || box.y < 30 || box.x + box.w > w - 2 || box.y + box.h > h - 2) {
          return;
        }

        // Two constellations never share stars or screen area.
        if (shapes.some((other) => overlap(box, other))) {
          return;
        }

        members.forEach((star) => used.add(star.id));
        shapes.push(box);

        constellations.push({
          members,
          start: 0,
          end: 0,
          phase: Math.random() * Math.PI * 2
        });
      });

      constellations.forEach((group, index) => {
        group.start = startBase + index * (calm ? 0 : 1000);
        group.end = group.start + 7600 + Math.random() * 2300;
      });

      if (!constellations.length) {
        cycleEnd = now + 5000;
        return;
      }

      cycleEnd = Math.max(...constellations.map((group) => group.end)) + 1600 + 2800;
    }

    function mst(points) {
      const edges = [];
      const used = [0];
      const rest = points.map((_, index) => index).slice(1);

      while (rest.length) {
        let best = null;

        used.forEach((a) => {
          rest.forEach((b) => {
            const distance = Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);

            if (!best || distance < best.distance) {
              best = { a, b, distance };
            }
          });
        });

        edges.push([points[best.a], points[best.b]]);
        used.push(best.b);
        rest.splice(rest.indexOf(best.b), 1);
      }

      return edges;
    }

    function constellationEdges(points) {
      const edges = mst(points);

      if (points.length < 4) {
        return edges;
      }

      const keys = new Set(edges.map((edge) => {
        const a = points.indexOf(edge[0]);
        const b = points.indexOf(edge[1]);
        return a < b ? `${a}-${b}` : `${b}-${a}`;
      }));

      const extras = [];

      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          if (keys.has(`${i}-${j}`)) {
            continue;
          }

          extras.push({
            a: points[i],
            b: points[j],
            distance: Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)
          });
        }
      }

      extras.sort((a, b) => a.distance - b.distance);

      return edges.concat(
        extras.slice(0, points.length >= 6 ? 2 : 1).map((edge) => [edge.a, edge.b])
      );
    }


    // ----------------------------------------------------------
    // RENDERING
    // ----------------------------------------------------------

    function starSprite(hue) {
      let sprite = sprites.get(hue);

      if (sprite) {
        return sprite;
      }

      const size = 128;
      sprite = document.createElement("canvas");
      sprite.width = size;
      sprite.height = size;

      const paint = sprite.getContext("2d");
      const glow = paint.createRadialGradient(64, 64, 0, 64, 64, 64);
      glow.addColorStop(0, "rgba(255,255,255,.98)");
      glow.addColorStop(0.07, `hsla(${hue},100%,90%,.9)`);
      glow.addColorStop(0.22, `hsla(${hue},100%,76%,.36)`);
      glow.addColorStop(0.5, `hsla(${hue},100%,68%,.1)`);
      glow.addColorStop(1, `hsla(${hue},100%,62%,0)`);
      paint.fillStyle = glow;
      paint.fillRect(0, 0, size, size);

      sprites.set(hue, sprite);
      return sprite;
    }

    function buildDust() {
      const count = clamp(Math.round(w * h / 7000), 40, 170);

      dust = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.35, 1.25),
        a: rand(0.12, 0.55),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.0006, 0.0022)
      }));

      nextShooting = Date.now() + rand(2500, 7000);
    }

    function drawBackdrop(now) {
      const sky = ctx.createRadialGradient(w * 0.48, h * 0.44, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      sky.addColorStop(0, "#081c26");
      sky.addColorStop(0.45, "#041018");
      sky.addColorStop(1, "#010509");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const band = ctx.createLinearGradient(0, h * 0.1, w, h * 0.95);
      band.addColorStop(0, "rgba(30,80,110,0)");
      band.addColorStop(0.45, "rgba(45,110,130,.1)");
      band.addColorStop(0.55, "rgba(70,90,140,.1)");
      band.addColorStop(1, "rgba(30,60,100,0)");
      ctx.fillStyle = band;
      ctx.fillRect(0, 0, w, h);

      dust.forEach((star) => {
        const twinkle = calm ? 1 : 0.62 + 0.38 * Math.sin(now * star.speed + star.phase);
        const alpha = star.a * twinkle;

        ctx.fillStyle = `rgba(214, 246, 255, ${alpha})`;
        ctx.fillRect(star.x * w - star.r, star.y * h - star.r, star.r * 2, star.r * 2);

        if (star.r > 1) {
          ctx.fillStyle = `rgba(160, 226, 255, ${alpha * 0.16})`;
          ctx.beginPath();
          ctx.arc(star.x * w, star.y * h, star.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    function drawShooting(now) {
      if (!calm && now > nextShooting) {
        shooting.push({
          x: rand(w * 0.15, w * 0.75),
          y: rand(h * 0.05, h * 0.45),
          vx: rand(160, 280),
          vy: rand(70, 150),
          t: now,
          life: rand(500, 800)
        });

        nextShooting = now + rand(6000, 14000);
      }

      shooting = shooting.filter((star) => now - star.t < star.life);

      shooting.forEach((star) => {
        const progress = (now - star.t) / star.life;
        const x = star.x + star.vx * progress;
        const y = star.y + star.vy * progress;
        const tailX = x - star.vx * 0.12;
        const tailY = y - star.vy * 0.12;
        const trail = ctx.createLinearGradient(tailX, tailY, x, y);
        trail.addColorStop(0, "rgba(170,240,255,0)");
        trail.addColorStop(1, `rgba(220,255,255,${0.7 * (1 - progress)})`);
        ctx.strokeStyle = trail;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
    }

    function drawStar(star, now) {
      const x = star.x * w;
      const y = star.y * h;
      const age = now - star.born;
      const appearance = calm ? 1 : clamp(0.35 + easeOut(age / 1400) * 0.65, 0.35, 1);
      const twinkle = calm ? 1 : 0.86 + 0.14 * Math.sin(now * 0.0016 + star.seed * 7.1);
      const radius = (1.5 + star.s * 2.7) * appearance * twinkle;

      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.globalCompositeOperation = "lighter";

      const glow = radius * 9;
      ctx.drawImage(starSprite(star.hue), x - glow, y - glow, glow * 2, glow * 2);

      if (radius > 2.4 && !calm) {
        ctx.strokeStyle = `hsla(${star.hue}, 100%, 88%, .35)`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x - radius * 5, y);
        ctx.lineTo(x + radius * 5, y);
        ctx.moveTo(x, y - radius * 3.4);
        ctx.lineTo(x, y + radius * 3.4);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = `hsla(${star.hue}, 100%, 82%, 1)`;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.8, radius), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawRemnant(star) {
      if (star.absorbed) {
        return;
      }

      const age = Date.now() - star.died;
      const alpha = clamp(0.26 - age / 60000, 0.06, 0.26);

      ctx.fillStyle = `rgba(150, 180, 190, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawNebulae(now) {
      nebulae.forEach((nebula) => {
        const progress = calm ? 1 : clamp((now - nebula.born) / 2800, 0, 1);
        const alpha = easeOut(progress);

        if (alpha <= 0.01) {
          return;
        }

        const x = nebula.x * w;
        const y = nebula.y * h;
        const radius = nebula.radius * (0.65 + alpha * 0.35);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = 0; i < 6; i++) {
          const angle = nebula.seed * 0.6 + i * 2.39996 + now * 0.00001 * (i % 2 ? 1 : -1);
          const distance = i === 0 ? 0 : radius * 0.34;
          const bx = x + Math.cos(angle) * distance;
          const by = y + Math.sin(angle) * distance * 0.66;
          const br = radius * (0.5 + ((i * 17 + nebula.seed * 7) % 9) / 26);
          const hue = NEBULA_HUES[(Math.floor(nebula.seed * 3) + i) % NEBULA_HUES.length];
          const cloud = ctx.createRadialGradient(bx, by, 0, bx, by, br);
          cloud.addColorStop(0, `hsla(${hue}, 92%, 62%, ${0.17 * alpha})`);
          cloud.addColorStop(0.45, `hsla(${hue + 18}, 95%, 54%, ${0.1 * alpha})`);
          cloud.addColorStop(1, `hsla(${hue}, 90%, 50%, 0)`);
          ctx.fillStyle = cloud;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let i = 0; i < 5; i++) {
          const angle = nebula.seed + i * 1.7;
          const distance = radius * (0.2 + ((i * 13 + nebula.seed * 5) % 7) / 14);
          const sx = x + Math.cos(angle) * distance;
          const sy = y + Math.sin(angle * 1.3) * distance * 0.62;
          const glow = 7 + (i % 3) * 4;
          ctx.globalAlpha = alpha * 0.65;
          ctx.drawImage(starSprite(NEBULA_HUES[i % NEBULA_HUES.length]), sx - glow, sy - glow, glow * 2, glow * 2);
        }

        ctx.globalAlpha = 1;
        ctx.restore();
      });
    }

    function drawHoles(now) {
      holes.forEach((hole) => {
        const progress = calm ? 1 : clamp((now - hole.born) / 2400, 0, 1);
        const grow = easeOut(progress);
        const x = hole.x * w;
        const y = hole.y * h;
        const radius = hole.radius * (0.75 + grow * 0.25);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const aura = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 3.2);
        aura.addColorStop(0, `rgba(255, 190, 120, ${0.22 * grow})`);
        aura.addColorStop(0.4, `rgba(120, 200, 255, ${0.08 * grow})`);
        aura.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.strokeStyle = `hsla(${28 + i * 12}, 96%, ${66 + i * 4}%, ${(0.24 - i * 0.05) * grow})`;
          ctx.lineWidth = 1.4;
          ctx.ellipse(
            x,
            y,
            radius * (1.45 + i * 0.28),
            radius * (0.5 + i * 0.08),
            -0.4 + i * 0.5 + now * 0.00004 * (i % 2 ? -1 : 1),
            0,
            Math.PI * 2
          );
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(255, 236, 205, ${0.8 * grow})`;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = "rgba(255, 210, 150, .9)";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.66, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const core = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.7);
        core.addColorStop(0, "rgba(0,0,0,1)");
        core.addColorStop(0.5, "rgba(0,0,0,1)");
        core.addColorStop(0.86, "rgba(0,0,0,.92)");
        core.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
        ctx.fill();

        if (progress < 1) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = `rgba(255, 220, 180, ${(1 - progress) * 0.55})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(x, y, radius * (0.6 + progress * 3), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    function drawConstellations(now) {
      constellations.forEach((group) => {
        const state = constellationState(group, now);

        if (!state) {
          return;
        }

        const { members: live, alpha } = state;
        const reveal = clamp((now - group.start) / 1400, 0, 1);
        const points = live.map((star) => ({ x: star.x * w, y: star.y * h }));
        const edges = constellationEdges(points);
        const cx = points.reduce((sum, point) => sum + point.x, 0) / points.length;
        const cy = points.reduce((sum, point) => sum + point.y, 0) / points.length;
        const spread = Math.max(...points.map((point) => Math.hypot(point.x - cx, point.y - cy)));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.globalCompositeOperation = "lighter";

        const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, spread + 70);
        aura.addColorStop(0, "rgba(90, 210, 255, .08)");
        aura.addColorStop(0.6, "rgba(110, 225, 255, .04)");
        aura.addColorStop(1, "rgba(90, 210, 255, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, spread + 70, 0, Math.PI * 2);
        ctx.fill();

        edges.forEach((edge, index) => {
          const grow = easeOut((reveal - index * 0.07) / 0.65);

          if (grow <= 0) {
            return;
          }

          const x1 = edge[0].x;
          const y1 = edge[0].y;
          const x2 = edge[0].x + (edge[1].x - edge[0].x) * grow;
          const y2 = edge[0].y + (edge[1].y - edge[0].y) * grow;

          ctx.lineCap = "round";
          ctx.strokeStyle = "rgba(90, 205, 255, .14)";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.setLineDash([7, 5]);
          ctx.lineDashOffset = -now * 0.012;
          ctx.strokeStyle = "rgba(212, 250, 255, .8)";
          ctx.lineWidth = 1.3;
          ctx.shadowColor = "rgba(120, 230, 255, .9)";
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;

          if (grow > 0.9) {
            const travel = (now * 0.00018 + index * 0.37) % 1;
            const sx = edge[0].x + (edge[1].x - edge[0].x) * travel;
            const sy = edge[0].y + (edge[1].y - edge[0].y) * travel;
            ctx.fillStyle = "rgba(236, 255, 255, .92)";
            ctx.shadowColor = "rgba(150, 240, 255, 1)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        });

        ctx.restore();
      });
    }

    function drawConstellationMarks(now) {
      constellations.forEach((group) => {
        const state = constellationState(group, now);

        if (!state) {
          return;
        }

        const { members, alpha } = state;

        members.forEach((star, index) => {
          const x = star.x * w;
          const y = star.y * h;
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.003 + index * 1.4 + group.phase);

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = `rgba(190, 245, 255, ${0.28 + pulse * 0.3})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, 7 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(150, 230, 255, ${0.2 + pulse * 0.22})`;

          for (let tick = 0; tick < 4; tick++) {
            const angle = tick * Math.PI / 2 + 0.3;
            const inner = 9 + pulse * 3;
            const outer = inner + 4;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
            ctx.lineTo(x + Math.cos(angle) * outer, y + Math.sin(angle) * outer);
            ctx.stroke();
          }

          ctx.restore();
        });
      });
    }

    function drawCaptures(now) {
      captures = captures.filter((capture) => now - capture.t < (capture.type === "nebula" ? 2000 : 1500));

      captures.forEach((capture) => {
        const hole = holes.find((item) => item.id === capture.hole);

        if (!hole) {
          return;
        }

        const targetX = hole.x * w;
        const targetY = hole.y * h;

        if (capture.type === "nebula") {
          const progress = clamp((now - capture.t) / 2000, 0, 1);
          const eased = easeOut(progress);
          const alpha = 1 - progress;
          const x = capture.x + (targetX - capture.x) * eased;
          const y = capture.y + (targetY - capture.y) * eased;
          const radius = Math.max(8, capture.radius * (1 - 0.92 * eased));

          ctx.save();
          ctx.globalCompositeOperation = "lighter";

          for (let i = 0; i < 5; i++) {
            const angle = capture.seed + i * 2.4 + progress * 2.2;
            const bx = x + Math.cos(angle) * radius * 0.3;
            const by = y + Math.sin(angle) * radius * 0.2;
            const hue = NEBULA_HUES[(Math.floor(capture.seed) + i) % NEBULA_HUES.length];
            const cloud = ctx.createRadialGradient(bx, by, 0, bx, by, radius);
            cloud.addColorStop(0, `hsla(${hue}, 90%, 65%, ${0.16 * alpha})`);
            cloud.addColorStop(1, `hsla(${hue}, 90%, 50%, 0)`);
            ctx.fillStyle = cloud;
            ctx.beginPath();
            ctx.arc(bx, by, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          return;
        }

        const progress = clamp((now - capture.t) / 1500, 0, 1);
        const dx = capture.x - targetX;
        const dy = capture.y - targetY;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const baseAngle = Math.atan2(dy, dx);
        const alpha = 1 - progress;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let trail = 0; trail < 9; trail++) {
          const point = clamp(progress - trail * 0.04, 0, 1);
          const angle = baseAngle + point * 3.6;
          const radius = distance * (1 - easeOut(point)) * 0.96 + 4;
          const x = targetX + Math.cos(angle) * radius;
          const y = targetY + Math.sin(angle) * radius * 0.75;
          ctx.fillStyle = `hsla(${capture.hue}, 100%, 82%, ${alpha * (1 - trail / 10)})`;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.6, 2.2 * (1 - point)), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });
    }

    function drawFx(now) {
      fx = fx.filter((effect) => now - effect.t < 1800);

      fx.forEach((effect) => {
        const span = effect.type === "birth" ? 1200 : 1600;
        const progress = clamp((now - effect.t) / span, 0, 1);
        const alpha = 1 - progress;

        if (effect.type === "birth") {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";

          const flash = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, 42);
          flash.addColorStop(0, `hsla(${effect.hue}, 100%, 92%, ${0.55 * alpha})`);
          flash.addColorStop(1, `hsla(${effect.hue}, 100%, 80%, 0)`);
          ctx.fillStyle = flash;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 42, 0, Math.PI * 2);
          ctx.fill();

          const ring = 3 + easeOut(progress) * 36;
          ctx.strokeStyle = `hsla(${effect.hue}, 100%, 88%, ${0.7 * alpha})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, ring, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `hsla(${effect.hue}, 100%, 96%, ${0.4 * alpha})`;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 2 + easeOut(progress) * 18, 0, Math.PI * 2);
          ctx.stroke();

          effect.particles.forEach((particle) => {
            const px = effect.x + Math.cos(particle.angle) * particle.speed * progress;
            const py = effect.y + Math.sin(particle.angle) * particle.speed * progress;
            ctx.fillStyle = `hsla(${effect.hue}, 100%, 88%, ${alpha * 0.8})`;
            ctx.fillRect(px, py, 1.3, 1.3);
          });

          ctx.restore();
          return;
        }

        const collapse = 1 - progress;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const core = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, 30);
        core.addColorStop(0, `hsla(${effect.hue}, 100%, 96%, ${0.85 * collapse})`);
        core.addColorStop(0.35, `hsla(${effect.hue}, 100%, 72%, ${0.4 * collapse})`);
        core.addColorStop(1, `hsla(${effect.hue}, 100%, 60%, 0)`);
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `hsla(20, 100%, 78%, ${alpha * 0.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 4 + easeOut(progress) * 52, 0, Math.PI * 2);
        ctx.stroke();

        effect.particles.forEach((particle) => {
          const distance = particle.speed * easeOut(progress);
          const px = effect.x + Math.cos(particle.angle) * distance;
          const py = effect.y + Math.sin(particle.angle) * distance;
          ctx.fillStyle = `hsla(${particle.hue}, 100%, 78%, ${alpha * 0.9})`;
          ctx.fillRect(px, py, particle.size, particle.size);
        });

        ctx.restore();
      });
    }

    function drawHover() {
      if (mode !== "kill" || !hover) {
        return;
      }

      if (!hover.star) {
        ctx.save();
        ctx.strokeStyle = "rgba(180, 220, 230, .18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hover.x - 8, hover.y);
        ctx.lineTo(hover.x + 8, hover.y);
        ctx.moveTo(hover.x, hover.y - 8);
        ctx.lineTo(hover.x, hover.y + 8);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const x = hover.star.x * w;
      const y = hover.star.y * h;
      const pulse = 15 + Math.sin(Date.now() * 0.006) * 2;

      ctx.save();
      ctx.strokeStyle = "rgba(255, 170, 150, .85)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 170, 150, .9)";
      ctx.font = '8px "IBM Plex Mono", monospace';
      ctx.fillText("MORT", x + pulse + 5, y - 3);
      ctx.restore();
    }

    function drawEmptyMessage() {
      if (aliveStars().length) {
        return;
      }

      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(150, 210, 230, .6)";
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(stars.length ? "LE CIEL EST SILENCIEUX" : "LE CIEL EST VIDE", w / 2, h / 2 - 8);
      ctx.fillStyle = "rgba(120, 180, 200, .42)";
      ctx.font = '9px "IBM Plex Mono", monospace';
      ctx.fillText("CLIQUE POUR FAIRE NAÎTRE UNE ÉTOILE", w / 2, h / 2 + 12);
      ctx.restore();
    }

    function draw(now) {
      if (!w || !h) {
        return;
      }

      drawBackdrop(now);
      drawShooting(now);
      drawNebulae(now);
      drawHoles(now);

      stars.forEach((star) => {
        if (star.died) {
          drawRemnant(star);
        }
      });

      drawConstellations(now);

      stars.forEach((star) => {
        if (!star.died) {
          drawStar(star, now);
        }
      });

      drawConstellationMarks(now);
      drawFx(now);
      drawCaptures(now);
      drawHover();
      drawEmptyMessage();

      if (now > cycleEnd) {
        buildConstellationSet(now);
      }
    }


    // ----------------------------------------------------------
    // SIZE & INPUT
    // ----------------------------------------------------------

    function resize() {
      // clientWidth/clientHeight ignore the window-opening transform, so the
      // canvas is never sized from a scaled getBoundingClientRect().
      const nextW = Math.max(1, Math.round(canvas.clientWidth));
      const nextH = Math.max(1, Math.round(canvas.clientHeight));
      const nextDpr = clamp(window.devicePixelRatio || 1, 1, 2);
      const pixelWidth = Math.round(nextW * nextDpr);
      const pixelHeight = Math.round(nextH * nextDpr);

      w = nextW;
      h = nextH;

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ctx.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);

      buildDust();

      const created = formHoles();
      deriveStructures();
      buildConstellationSet(Date.now());

      if (created) {
        save();
      }
    }

    function starAt(px, py) {
      let best = null;
      let bestDistance = Infinity;

      stars.forEach((star) => {
        if (star.died) {
          return;
        }

        const distance = Math.hypot(star.x * w - px, star.y * h - py);
        const hit = 14 + star.s * 10;

        if (distance < hit && distance < bestDistance) {
          best = star;
          bestDistance = distance;
        }
      });

      return best;
    }

    function pointerPosition(event) {
      const rect = canvas.getBoundingClientRect();

      return {
        x: (event.clientX - rect.left) / Math.max(1, rect.width) * w,
        y: (event.clientY - rect.top) / Math.max(1, rect.height) * h,
        inside: event.clientX >= rect.left && event.clientY >= rect.top && event.clientX <= rect.right && event.clientY <= rect.bottom
      };
    }

    function loop() {
      if (!canvas.isConnected) {
        cancelAnimationFrame(frame);
        clearInterval(naturalTimer);
        clearInterval(gravityTimer);
        observer?.disconnect();
        window.removeEventListener("december:cosmos-reset", resetSky);
        return;
      }

      draw(Date.now());
      frame = requestAnimationFrame(loop);
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        setMode(button.dataset.cosmosMode === "kill" ? "kill" : "add");
        window.ArchiveAudio?.sfx?.("click");
      });
    });

    canvas.addEventListener("pointerdown", (event) => {
      const point = pointerPosition(event);

      if (!point.inside) {
        return;
      }

      event.preventDefault();

      if (mode === "kill") {
        const victim = starAt(point.x, point.y);

        if (victim) {
          killStar(victim, false);
        } else {
          out("AUCUNE ÉTOILE À CET ENDROIT. LE VIDE NE MEURT PAS.");
          window.ArchiveAudio?.sfx?.("click");
        }

        return;
      }

      addStar(point.x, point.y);
    });

    canvas.addEventListener("pointermove", (event) => {
      const point = pointerPosition(event);

      hover = {
        x: point.x,
        y: point.y,
        star: mode === "kill" ? starAt(point.x, point.y) : null
      };
    });

    canvas.addEventListener("pointerleave", () => {
      hover = null;
    });

    setMode("add");
    updateReadout();
    resize();
    applyGravity(true);
    buildConstellationSet(Date.now());
    save();

    observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
    window.addEventListener("december:cosmos-reset", resetSky);
    naturalTimer = setInterval(clockNatural, 15000);
    gravityTimer = setInterval(() => {
      if (!canvas.isConnected) {
        clearInterval(gravityTimer);
        return;
      }

      applyGravity(false);
    }, 1600);
    frame = requestAnimationFrame(loop);
  }


  // ============================================================
  // PUBLIC API
  // ============================================================

  window.ArchiveGames = {
    render,
    init
  };

})();