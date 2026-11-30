(() => {
  "use strict";

  // V, le gardien de l'archive. Il intervient dans la visite guidée
  // et dans les fichiers avec une réplique adaptée au jour.

  const LINES = {
    2: "La fusée part sans toi. Elle est belle, non ? On continuera de regarder son voyage.",
    3: "Elles ne fanent pas. En échange, elles ne sentent rien.",
    4: "Si tu tournes en rond, je te le dirai. Je vois tout, ici.",
    5: "Cinq coffres. Un jeton. 1 chance sur 5, le développeur sait pas créer de difficulté.",
    6: "Ce poème a déjà été écrit il y a quelques années. Mais il te va bien, alors il est pour toi.",
    7: "Cette galaxie existe vraiment ? Moi aussi je veux connaitre la mienne ! Mais j'ai pas de date de naissance..",
    8: "La Lune ne montre qu'une face. tu crois qu'elle a ses raisons ?",
    9: "Pendant que tu lis ça, tu voyages déjà à 107 000 km/h grâce à la rotation de la Terre.",
    10: "Chaque étoile est une petite chose. Je les compte toutes.",
    11: "Décembre dehors, 34 °C dans la tête. (J'ai 70°C dans le processeur mais c'est pas une compétition).",
    13: "Rien ne se touche jamais. C'est ce qui rend ça beau, non ? On dirait un atome.",
    14: "Dix ans. J'ai connu des guitares qui duraient trois semaines. En fait, j'ai jamais connu de guitares... ça ressemble à quoi une guitare ?",
    16: "Bon poème. Mauvais titre et musique un peu trop dramatique. Ne lui dis pas que j'ai dit ça.",
    19: "Des traits et des points ? Vous avez des manières étranges de communiquer, c'est un dessin ?",
    20: "La Voie lactée tourne aussi. Juste plus lentement.",
    24: "Wow, j'ai changé d'apparence ! Je suis plus beau, non ? A plus !",
  };

  function line(id) {
    return LINES[id] || "";
  }

  function face() {
    return '<span class="v-antenna" aria-hidden="true"></span>' +
      '<span class="v-face" aria-hidden="true"><i></i><i></i></span>';
  }

  function mount(el, text) {
    if (!el || !text) {
      return null;
    }

    const block = document.createElement("div");
    block.className = "v-block";
    block.innerHTML =
      `<span class="v-avatar">${face()}</span>` +
      `<span class="v-copy"><strong>V</strong><span>${text}</span></span>`;
    el.appendChild(block);

    return block;
  }

  let sayNode = null;
  let sayTimer = 0;

  function say(text, duration = 7200) {
    if (!text) {
      return;
    }

    if (!sayNode) {
      sayNode = document.createElement("div");
      sayNode.className = "v-say";
      sayNode.addEventListener("click", (event) => {
        if (event.target.closest("button")) {
          sayNode.remove();
          sayNode = null;
        }
      });
      document.body.appendChild(sayNode);
    }

    sayNode.innerHTML =
      `<span class="v-avatar">${face()}</span>` +
      `<span class="v-copy"><strong>V</strong><span>${text}</span></span>` +
      '<button type="button" class="v-say-close" aria-label="Fermer la réplique de V">×</button>';

    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => {
      sayNode?.remove();
      sayNode = null;
    }, duration);
  }

  let meetNode = null;
  let meetKeyHandler = null;

  function closeMeet() {
    if (meetKeyHandler) {
      document.removeEventListener("keydown", meetKeyHandler);
      meetKeyHandler = null;
    }

    if (meetNode) {
      meetNode.remove();
      meetNode = null;
    }
  }

  // V apparaît au milieu de l'écran et dit ses répliques une par une.
  function meet(lines, options = {}) {
    if (!lines || !lines.length) {
      return null;
    }

    closeMeet();

    const node = document.createElement("div");
    node.className = "v-meet";
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-modal", "true");
    node.setAttribute("aria-label", "V // gardien de l'archive");

    const card = document.createElement("div");
    card.className = "v-meet-card";
    card.innerHTML =
      `<span class="v-avatar v-meet-avatar">${face()}</span>` +
      '<span class="v-meet-name">V // GARDIEN DE L\'ARCHIVE</span>' +
      '<ol class="v-meet-lines" aria-live="polite"></ol>' +
      '<div class="v-meet-actions">' +
        '<span class="v-meet-count"></span>' +
        '<button type="button" class="v-meet-next">SUIVANT →</button>' +
      '</div>';

    node.appendChild(card);
    document.body.appendChild(node);

    meetNode = node;

    const list = card.querySelector(".v-meet-lines");
    const count = card.querySelector(".v-meet-count");
    const next = card.querySelector(".v-meet-next");

    let index = -1;

    const finish = () => {
      closeMeet();
      options.onEnd?.();
    };

    const step = () => {
      index += 1;

      if (index >= lines.length) {
        finish();
        return;
      }

      const line = document.createElement("li");
      line.className = "v-meet-line";
      line.textContent = lines[index];
      list.appendChild(line);
      void line.offsetWidth; // force le style initial avant la transition
      line.classList.add("is-in");

      const last = index === lines.length - 1;

      count.textContent = `${index + 1} / ${lines.length}`;
      next.textContent = last ? "MERCI V" : "SUIVANT →";

      window.ArchiveAudio?.sfx?.(last ? "success" : "click");
    };

    next.addEventListener("click", step);

    node.addEventListener("click", (event) => {
      if (event.target === node) {
        finish();
      }
    });

    meetKeyHandler = (event) => {
      if (event.key === "Escape") {
        finish();
      }
    };

    document.addEventListener("keydown", meetKeyHandler);

    step();
    next.focus({ preventScroll: true });

    return node;
  }

  window.ArchiveV = { line, mount, say, meet, closeMeet, face };
})();
