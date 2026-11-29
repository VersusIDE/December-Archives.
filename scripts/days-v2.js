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
            un paquet de nuits à fabriquer ce calendrier pour ${who} :
            24 fichiers, un par jour, du 1er au 24 décembre. Des souvenirs,
            des jeux, des poèmes, et deux ou trois choses beaucoup trop
            classifiées. Je ne dirai pas qui c'est. Disons juste que cette
            personne te connaît bien.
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
        SYNTHETIC SOUND / NO RECORDING / NO SOUND AT ALL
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

      return base.init(win, file);
    }
  };
})();
