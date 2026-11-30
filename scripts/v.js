(() => {
  "use strict";

  // V, le gardien de l'archive. Il intervient dans la visite guidée
  // et dans les fichiers avec une réplique adaptée au jour.

  const LINES = {
    2: "La fusée part sans toi. C'est normal, elle a un planning.",
    3: "Elles ne fanent pas. En échange, elles ne sentent rien.",
    4: "Si tu tournes en rond, je te le dirai. Je vois tout, ici.",
    5: "Cinq coffres. Un jeton. Le genre de cargaison qui n'arrive jamais intacte.",
    6: "Lis doucement. Le poème attend que tu arrives au bout.",
    7: "Cette galaxie existe vraiment. Le jour de ta naissance aussi.",
    8: "La Lune ne montre qu'une face. Elle a ses raisons.",
    9: "Pendant que tu lis ça, tu voyages déjà à 107 000 km/h.",
    10: "Chaque étoile est une petite chose. Je les compte toutes.",
    11: "Décembre dehors, 34 °C dans la tête. Ça marche.",
    13: "Rien ne se touche jamais. C'est ce qui rend ça beau.",
    14: "Dix ans. J'ai connu des guitares qui duraient trois semaines.",
    16: "Bon poème. Mauvais titre. Ne lui dis pas.",
    19: "Onze lettres. Écoute le rythme, pas les lettres.",
    20: "La Voie lactée tourne aussi. Juste plus lentement.",
    24: "Dernière page. Pas dernière chose."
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

  window.ArchiveV = { line, mount, say, face };
})();
