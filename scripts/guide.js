(() => {
  "use strict";

  // V, le gardien de l'archive. Un personnage volontairement très simple
  // qui accompagne la première visite : il se place à côté de chaque zone et
  // explique le concept, qui il est et comment fonctionne le calendrier.
  // Son apparence suit les CSS du site (.star-theme, .paper-theme).

  const SEEN_KEY = "december-guide-seen";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const STEPS = [
    {
      target: ".welcome-copy",
      name: "V // GARDIEN DE L'ARCHIVE",
      text:
        "Salut, moi c'est V. Je vis dans cette archive et j'en garde les fichiers. " +
        "Ce site est un calendrier de l'avent personnel : 24 fichiers, comme 24 petites cases, " +
        "à ouvrir du 1er au 24 décembre. Le concept est simple : un vieux bureau connecté, " +
        "des petits jeux, animations et plus !"
    },
    {
      target: "#countdownTitle",
      name: "LE COMPTE À REBOURS",
      text:
        "Ici, le compte à rebours te dit combien de jours il reste avant Noël. " +
        "Il se met à jour tout seul. L'archive, elle, couvre les 24 jours de décembre : " +
        "chaque date a son fichier."
    },
    {
      target: "#fileGrid .file-icon",
      name: "LE CALENDRIER",
      text:
        "Chaque jour débloque un seul fichier. Un fichier verrouillé affiche sa date : reviens ce jour-là. " +
        "Une fois ouvert, il est marqué ✓ READ et reste consultable. Tu peux en ouvrir plusieurs à la fois. " +
        "Certains contiennent des jeux, d'autres des sons, des poèmes ou des messages."
    },
    {
      target: "#companionWidget",
      name: "PERSONNAGES",
      text:
        "Dans cette petite fenêtre vivent deux personnages. Ils font quelque chose de différent chaque jour " +
        "et changent d'ambiance avec les fichiers. Clique dessus pour leur dire bonjour." +
        "(L'animation pour leur dire bonjour marche pas trop... Le développeur a pas vraiment eu le temps de la finir.)"
    },
    {
      target: "#aboutButton",
      name: "LES BOUTONS DU BUREAU",
      text:
        "En bas : ABOUT pour l'idée générale, PROGRESS pour ton avancement (tout reste sur cet appareil) " +
        "et AUDIO pour le son." +
        "Tu peux me recliquer dans le coin si tu veux refaire le tour."
    }
  ];

  let root = null;
  let actor = null;
  let bubble = null;
  let nameEl = null;
  let textEl = null;
  let countEl = null;
  let nextBtn = null;
  let skipBtn = null;

  let stepIndex = 0;
  let active = false;
  let docked = false;
  let booted = false;
  let target = null;
  let frame = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function hasSeen() {
    try {
      return localStorage.getItem(SEEN_KEY) === "1";
    } catch (error) {
      return false;
    }
  }

  function markSeen() {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch (error) {
      /* navigation privée : la visite reviendra une prochaine fois */
    }
  }

  function build() {
    if (root) return;

    root = document.createElement("div");
    root.className = "guide";
    root.hidden = true;
    root.innerHTML = `
      <button type="button" class="guide-actor" aria-label="Revoir la visite guidée de V" title="Revoir la visite guidée">
        <span class="guide-antenna" aria-hidden="true"></span>
        <span class="guide-face" aria-hidden="true"><i></i><i></i></span>
      </button>
      <div class="guide-bubble" role="dialog" aria-label="Visite guidée de l'archive">
        <p class="guide-name"></p>
        <p class="guide-text" aria-live="polite"></p>
        <div class="guide-actions">
          <span class="guide-count"></span>
          <button type="button" class="guide-skip">PASSER</button>
          <button type="button" class="guide-next">SUIVANT →</button>
        </div>
      </div>`;

    document.body.appendChild(root);

    actor = root.querySelector(".guide-actor");
    bubble = root.querySelector(".guide-bubble");
    nameEl = root.querySelector(".guide-name");
    textEl = root.querySelector(".guide-text");
    countEl = root.querySelector(".guide-count");
    nextBtn = root.querySelector(".guide-next");
    skipBtn = root.querySelector(".guide-skip");

    actor.addEventListener("click", () => {
      if (docked) start();
    });
    skipBtn.addEventListener("click", finish);
    nextBtn.addEventListener("click", () => {
      if (stepIndex >= STEPS.length - 1) finish();
      else show(stepIndex + 1);
    });
  }

  function clearHighlight() {
    if (target) target.classList.remove("guide-target");
    target = null;
  }

  function show(index) {
    if (!active) return;

    stepIndex = index;
    const step = STEPS[index];

    clearHighlight();
    nameEl.textContent = step.name;
    textEl.textContent = step.text;
    countEl.textContent = `${index + 1} / ${STEPS.length}`;
    nextBtn.textContent = index === STEPS.length - 1 ? "C'EST PARTI" : "SUIVANT →";

    const el = document.querySelector(step.target);
    target = el || null;

    if (el) {
      el.classList.add("guide-target");
      try {
        el.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: reduce.matches ? "auto" : "smooth"
        });
      } catch (error) {
        /* navigateur ancien : on reste en place */
      }
    }

    placeNow();
    requestAnimationFrame(placeNow);
    setTimeout(placeNow, 340);

    if (index > 0) window.ArchiveAudio?.sfx?.("click");
  }

  function placeNow() {
    if (!active || !root) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 14;

    bubble.style.width = "";

    const aw = actor.offsetWidth || 44;
    const ah = actor.offsetHeight || 44;
    const bw = bubble.offsetWidth || 340;
    const bh = bubble.offsetHeight || 200;

    let ax;
    let ay;
    let bx;
    let by;

    if (!target) {
      bx = clamp(vw / 2 - bw / 2, margin, vw - bw - margin);
      by = clamp(vh / 2 - bh / 2, margin, vh - bh - margin);
      ax = bx + bw - aw - 8;
      ay = by - ah + 8;
    } else {
      const r = target.getBoundingClientRect();
      const right = r.right + gap;
      const left = r.left - gap - aw;
      const fitsRight = right + aw + 8 + bw <= vw - margin;
      const fitsLeft = left - 8 - bw >= margin;

      if (fitsRight || fitsLeft) {
        // à côté de l'endroit expliqué
        ax = fitsRight ? right : left;
        bx = fitsRight ? ax + aw + 8 : ax - bw - 8;
        const cy = r.top + r.height / 2;
        ay = clamp(cy - ah / 2, margin, vh - ah - margin);
        by = clamp(cy - bh / 2, margin, vh - bh - margin);
      } else {
        // pas de place sur les côtés : bulle en bas (ou au-dessus)
        bx = clamp(r.left + r.width / 2 - bw / 2, margin, vw - bw - margin);
        by = vh - bh - margin;
        const covers = by < r.bottom + gap && by + bh > r.top - gap;

        if (covers && r.top - bh - ah - gap > margin) {
          by = Math.max(margin, r.top - bh - ah - gap);
          ay = by + bh + 4;
        } else {
          ay = by - ah + 8;
        }

        ax = clamp(bx + bw - aw - 8, margin, vw - aw - margin);
      }
    }

    actor.style.left = `${Math.round(ax)}px`;
    actor.style.top = `${Math.round(ay)}px`;
    bubble.style.left = `${Math.round(bx)}px`;
    bubble.style.top = `${Math.round(by)}px`;
  }

  function onViewport() {
    if (!active) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(placeNow);
  }

  function onKey(event) {
    if (event.key === "Escape") finish();
  }

  function start() {
    build();

    root.hidden = false;
    root.classList.remove("is-docked");
    bubble.hidden = false;

    active = true;
    docked = false;
    stepIndex = 0;

    window.addEventListener("resize", onViewport);
    window.addEventListener("scroll", onViewport, { passive: true });
    document.addEventListener("keydown", onKey);

    show(0);
  }

  function finish() {
    if (!active) return;

    markSeen();
    clearHighlight();

    active = false;
    docked = true;

    window.removeEventListener("resize", onViewport);
    window.removeEventListener("scroll", onViewport, { passive: true });
    document.removeEventListener("keydown", onKey);
    cancelAnimationFrame(frame);

    actor.style.left = "";
    actor.style.top = "";
    bubble.hidden = true;
    root.classList.add("is-docked");
  }

  function dock() {
    build();

    docked = true;
    root.hidden = false;
    bubble.hidden = true;
    root.classList.add("is-docked");
  }

  function enterArchive() {
    if (booted) return;
    booted = true;

    // Laisse le fondu de l'écran d'entrée se terminer avant de parler.
    setTimeout(() => {
      if (hasSeen()) dock();
      else start();
    }, 420);
  }

  function init() {
    build();

    const boot = document.getElementById("bootOverlay");

    if (!boot) {
      setTimeout(enterArchive, 700);
      return;
    }

    if (boot.classList.contains("hidden")) {
      enterArchive();
      return;
    }

    const observer = new MutationObserver(() => {
      if (boot.classList.contains("hidden")) {
        observer.disconnect();
        enterArchive();
      }
    });

    observer.observe(boot, { attributes: true, attributeFilter: ["class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
