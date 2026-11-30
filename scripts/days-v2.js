(() => {
  "use strict";

  // Jours refondus du calendrier : J1 (ouverture avec V) et J15 (faux ASMR).
  // Cette couche remplace uniquement ces deux fichiers ; les autres jours
  // restent servis par scripts/games.js.

  const base = window.ArchiveGames;

  if (!base) {
    return;
  }

  const esc = (value) => {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

  const readName = () => {
    try {
      return (localStorage.getItem("december-user") || "").trim();
    } catch (error) {
      return "";
    }
  };

  const norm = (value) => String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  const MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.",
    G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..",
    M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.",
    S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
    Y: "-.--", Z: "--.."
  };

  const CHEST_COUNT = 5;
  const SIGNAL_WORD = "TELESCOPE";

  // ------------------------------------------------------------
  // JOUR 1 — THE BEGINNING
  // ------------------------------------------------------------

  function renderIntro(file, id) {
    const name = readName();
    const greeting = name
      ? `Surprise, <span class="v-intro-name">${esc(name)}</span> !`
      : "Surprise !";
    const who = name ? esc(name) : "toi qui lis";

    return `<div id="${id}">
      <div class="v-intro">
        <div class="v-intro-avatar" aria-hidden="true">
          <span class="v-antenna"></span>
          <span class="v-face"><i></i><i></i></span>
        </div>
        <div>
          <p class="v-intro-hello">${greeting}</p>
          <p class="v-intro-explain">
            Moi c'est <strong>V</strong>, je garde cette archive. Quelqu'un a passé
            un paquet de nuits à fabriquer ce calendrier pour toi :
            24 fichiers, un par jour, du 1er au 24 décembre. Des souvenirs,
            des jeux, des poèmes, et deux ou trois choses beaucoup trop
            inutiles, mais un peu stylées. Je ne dirai pas qui l'a fait !
            mais en tout cas je sais que c'est pour <span class="v-intro-name">${who}</span>. 
          </p>
        </div>
      </div>

      <p>${esc(file.body)}</p>

      <button type="button" data-intro-enter>ENTER ARCHIVE</button>

      <p class="micro">
        ARCHIVE STATUS: PARTIALLY CORRUPTED // 23 FILES RESTANTS
      </p>
    </div>`;
  }

  function initIntro(el) {
    const button = el.querySelector("[data-intro-enter]");

    if (!button) {
      return;
    }

    button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "ARCHIVE OUVERTE";
      window.ArchiveAudio?.sfx?.("open");
      setTimeout(() => el.closest(".app-window")?.remove(), 300);
    });
  }

  // ------------------------------------------------------------
  // JOUR 15 — ASMR EXPERIMENT
  //   Un seul bouton, aucun son, et V qui regarde bizarrement.
  // ------------------------------------------------------------

  function renderAsmr(file, id) {
    const face = window.ArchiveV?.face?.() || "";

    return `<div id="${id}">
      <p>Expérience sonore expérimentale. Un seul bouton. Rien d'autre.</p>

      <div class="choice-row">
        <button type="button" data-asmr>Lancer l'ASMR</button>
      </div>

      <div class="v-asmr" id="${id}-v" hidden>
        <span class="v-avatar">${face}</span>
        <span class="v-asmr-copy">
          <strong>V</strong>
          <span id="${id}-vline">…</span>
        </span>
      </div>

      <div id="${id}-out"></div>

      <p class="micro">
        Qui fait ça, sérieusement...?
      </p>
    </div>`;
  }

  function initAsmr(el, id) {
    const button = el.querySelector("[data-asmr]");
    const panel = document.getElementById(`${id}-v`);
    const line = document.getElementById(`${id}-vline`);
    const out = document.getElementById(`${id}-out`);

    if (!button) {
      return;
    }

    button.addEventListener("click", () => {
      button.disabled = true;
      button.textContent = "ASMR: SILENCE";

      if (panel) {
        panel.hidden = false;
        requestAnimationFrame(() => panel.classList.add("is-watching"));
      }

      if (out) {
        out.innerHTML = '<div class="result">…</div>';
      }

      setTimeout(() => {
        const text = "Attends... T'as vraiment cru qu'il aurait déposé ça là ?..";

        if (line) {
          line.textContent = text;
        }

        if (out) {
          out.innerHTML = `<div class="result"><span class="v-asmr-line">« ${esc(text)} »</span></div>`;
        }
      }, 1600);
    });
  }

  // ------------------------------------------------------------
  // JOUR 5 — THE FORTNITE TOKEN
  //   Cinq coffres, un seul jeton, qui change de place à chaque erreur.
  // ------------------------------------------------------------

  function renderChests(file, id) {
    const chests = Array.from({ length: CHEST_COUNT }, (_, index) => `
      <button type="button" class="chest" data-chest="${index}" aria-label="Ouvrir le coffre ${index + 1}">
        <span class="chest-glyph" aria-hidden="true">▣</span>
        <span class="chest-label">COFFRE ${String(index + 1).padStart(2, "0")}</span>
      </button>`).join("");

    return `<div id="${id}">
      <p>${esc(file.body)}</p>

      <div class="chest-grid">${chests}</div>

      <div class="game-hud">
        <span id="${id}-count">ESSAIS: 0</span>
        <span id="${id}-state">JETON: NON RÉCUPÉRÉ</span>
      </div>

      <div id="${id}-out"></div>

      <p class="micro">
        CARGAISON // FILE 005 // UN SEUL COFFRE CONTIENT LE JETON.
        IL CHANGE DE PLACE À CHAQUE ERREUR.
      </p>
    </div>`;
  }

  function initChests(el, id) {
    const chests = Array.from(el.querySelectorAll("[data-chest]"));
    const countEl = document.getElementById(`${id}-count`);
    const stateEl = document.getElementById(`${id}-state`);
    const out = document.getElementById(`${id}-out`);

    if (!chests.length) {
      return;
    }

    const MAX_ATTEMPTS = 5;

    let token = Math.floor(Math.random() * chests.length);
    let attempts = 0;
    let found = false;
    let lost = false;
    let busy = false;

    const feedback = (html) => {
      if (out) {
        out.innerHTML = `<div class="result">${html}</div>`;
      }
    };

    const line = (button) => button.querySelector(".chest-label");

    const chestLabel = (index) => `COFFRE ${String(index + 1).padStart(2, "0")}`;

    const react = () => {
      if (attempts === 1) {
        return "token is real.";
      }

      if (attempts <= 3) {
        return "Tu t'acharnes encore à l'avoir ?";
      }

      return "Le prochain coffre est le bon... Si ça l'est pas, alors c'est le suivant.";
    };

    chests.forEach((button, index) => {
      button.addEventListener("click", () => {
        if (found || lost || busy) {
          return;
        }

        busy = true;
        attempts += 1;

        if (countEl) {
          countEl.textContent = `ESSAIS: ${attempts}`;
        }

        if (index === token) {
          found = true;

          chests.forEach((chest) => {
            chest.disabled = true;
          });

          button.classList.add("win");
          button.classList.remove("empty");

          if (line(button)) {
            line(button).textContent = "JETON !";
          }

          if (stateEl) {
            stateEl.textContent = "JETON: RÉCUPÉRÉ";
          }

          feedback("JETON RÉCUPÉRÉ. +1 ARCHIVE.");
          window.ArchiveAudio?.sfx?.("success");
          window.ArchiveV?.say("The token is real. Tu l'as trouvé ! (Attends, y'a pas de boutique..?");
          busy = false;
          return;
        }

        // Coffre vide : on le montre vide un instant, puis on le referme
        // pour que le joueur puisse le rouvrir ; le jeton change de place
        // à chaque essai, ce qui garantit 1 chance sur 5 à chaque fois.
        button.classList.add("empty");

        if (line(button)) {
          line(button).textContent = "VIDE";
        }

        window.ArchiveAudio?.sfx?.("error");
        window.ArchiveV?.say(react());

        setTimeout(() => {
          button.classList.remove("empty");

          if (line(button)) {
            line(button).textContent = chestLabel(index);
          }

          token = Math.floor(Math.random() * chests.length);
          feedback("COFFRE VIDE. LE JETON A CHANGÉ DE PLACE — IL EST DANS UN DES 5 COFFRES.");

          if (attempts >= MAX_ATTEMPTS) {
            lost = true;

            chests.forEach((chest) => {
              chest.disabled = true;
            });

            if (stateEl) {
              stateEl.textContent = "JETON: PERDU";
            }

            feedback("LE JETON A DISPARU. 5 ESSAIS ÉPUISÉS.");
            window.ArchiveV?.say("Le jeton a disparu à jamais...");
          }

          busy = false;
        }, 900);
      });
    });
  }

  // ------------------------------------------------------------
  // JOUR 19 — THE LOST SIGNAL
  //   Un message en morse à décoder, avec indices et validation tolérante.
  // ------------------------------------------------------------

  function renderSignal(file, id) {
    const groups = SIGNAL_WORD
      .split("")
      .filter((char) => MORSE[char])
      .map((char) => `<span class="morse-group">${MORSE[char]}</span>`)
      .join("");

    const letters = SIGNAL_WORD.replace(/\s/g, "").length;

    return `<div id="${id}">
      <p>${esc(file.body)}</p>

      <div class="morse-line" aria-label="Message en morse à décoder">${groups}</div>

      <div class="morse-row">
        <input id="${id}-morse" placeholder="TA TRADUCTION" autocomplete="off" spellcheck="false">
        <button type="button" data-morse-check>DÉCODER</button>
        <button type="button" data-morse-hint>INDICE</button>
      </div>

      <div class="morse-hint" id="${id}-hint"></div>
      <div id="${id}-out"></div>

      <p class="micro">
        MORSE // ${letters} LETTRES // UN GROUPE PAR LETTRE // CASSE ET ACCENTS IGNORÉS
      </p>
    </div>`;
  }

  function initSignal(el, id) {
    const input = document.getElementById(`${id}-morse`);
    const check = el.querySelector("[data-morse-check]");
    const hintButton = el.querySelector("[data-morse-hint]");
    const hintBox = document.getElementById(`${id}-hint`);
    const out = document.getElementById(`${id}-out`);
    const answer = norm(SIGNAL_WORD);
    const hints = [
      "Le message commence par un appareil du quotidien.",
      "Il sert à regarder quelque chose de bien précis."
    ];
    let hintIndex = 0;

    if (!input || !check) {
      return;
    }

    const feedback = (html) => {
      if (out) {
        out.innerHTML = `<div class="result">${html}</div>`;
      }
    };

    const solve = () => {
      const value = norm(input.value);

      if (!value) {
        feedback("Le signal attend une traduction.");
        return;
      }

      if (value === answer) {
        feedback("SIGNAL RESTAURÉ. « TÉLESCOPE. »");
        input.disabled = true;
        check.disabled = true;

        if (hintButton) {
          hintButton.disabled = true;
        }

        window.ArchiveAudio?.sfx?.("success");
        window.ArchiveV?.say("Télescope ! Dang, si t'as vraiment trouvé ça toute seule, chapeau.");
        return;
      }

      feedback("TRADUCTION INSTABLE. CE N'EST PAS ENCORE ÇA.");
      window.ArchiveAudio?.sfx?.("error");
      window.ArchiveV?.say("Il suffit d'une recherche google tu sais ?");
    };

    check.addEventListener("click", solve);

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        solve();
      }
    });

    hintButton?.addEventListener("click", () => {
      if (hintIndex >= hints.length) {
        feedback("Plus d'indices disponibles. Il faut réfléchir un peu.");
        return;
      }

      if (hintBox) {
        hintBox.innerHTML += `<div class="puzzle-hint"><strong>INDICE ${hintIndex + 1}</strong><br>${esc(hints[hintIndex])}</div>`;
      }

      hintIndex += 1;
    });
  }

  // ------------------------------------------------------------
  // BRANCHEMENT
  // ------------------------------------------------------------

  window.ArchiveGames = {
    render(file) {
      const id = `game-${file.id}`;

      if (file.kind === "intro") {
        return renderIntro(file, id);
      }

      if (file.kind === "asmr") {
        return renderAsmr(file, id);
      }

      if (file.kind === "token") {
        return renderChests(file, id);
      }

      if (file.kind === "signal") {
        return renderSignal(file, id);
      }

      return base.render(file);
    },

    init(win, file) {
      const id = `game-${file.id}`;
      const el = win.querySelector(`#${id}`);

      if (!el) {
        return base.init(win, file);
      }

      if (file.kind === "intro") {
        initIntro(el);
        return undefined;
      }

      if (file.kind === "asmr") {
        initAsmr(el, id);
        return undefined;
      }

      if (file.kind === "token") {
        initChests(el, id);
        return undefined;
      }

      if (file.kind === "signal") {
        initSignal(el, id);
        return undefined;
      }

      return base.init(win, file);
    }
  };
})();
