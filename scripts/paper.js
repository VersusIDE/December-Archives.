(() => {
  "use strict";

  const PAPER_KEY = "december-paper";
  const body = document.body;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const GLYPHS = "▚▞░▒█▓/#%&@$0123456789WIREDARCHIVE";

  let overlay = null;
  let timers = [];
  let busy = false;
  let onFinish = null;

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function applyTheme(persist) {
    body.classList.add("paper-theme");

    if (persist) {
      try {
        localStorage.setItem(PAPER_KEY, "1");
      } catch (error) {
        /* private mode: the theme just will not stick */
      }
    }

    window.ArchiveStars?.sync?.();
  }

  function restore() {
    let saved = false;

    try {
      saved = localStorage.getItem(PAPER_KEY) === "1";
    } catch (error) {
      saved = false;
    }

    if (saved) {
      applyTheme(false);
    }
  }

  function randomGlyphs(count) {
    let out = "";

    for (let i = 0; i < count; i++) {
      out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }

    return out;
  }

  function build() {
    overlay = document.createElement("div");
    overlay.className = "ritual";
    overlay.setAttribute("role", "presentation");

    const bands = Array.from({ length: 9 }, (_, i) => {
      const top = (i * 11 + Math.random() * 7).toFixed(1);
      const height = (2 + Math.random() * 9).toFixed(1);
      const delay = (Math.random() * 0.9).toFixed(2);
      const shift = (Math.random() * 40 - 20).toFixed(0);

      return `<span class="ritual-band" style="--top:${top}%;--h:${height}px;--d:${delay}s;--shift:${shift}px"></span>`;
    }).join("");

    const tones = ["#0b2a1c", "#7fe0a1", "#123a26", "#d2e8d8"];

    const shards = Array.from({ length: 42 }, (_, i) => {
      const size = 24 + Math.random() * 90;
      const rotation = (Math.random() * 240 - 120).toFixed(0);
      const delay = (Math.random() * 0.55).toFixed(2);

      return `<span class="ritual-shard" style="--x:${(Math.random() * 100).toFixed(2)}%;--y:${(Math.random() * 100).toFixed(2)}%;--w:${size.toFixed(0)}px;--h:${(size * (0.5 + Math.random())).toFixed(0)}px;--r:${rotation}deg;--d:${delay}s;--tone:${tones[i % tones.length]}"></span>`;
    }).join("");

    overlay.innerHTML = `
      <div class="ritual-glitch">
        ${bands}
        <p class="ritual-lost">SIGNAL LOST</p>
        <p class="ritual-code">${randomGlyphs(150)}</p>
      </div>

      <div class="ritual-shards">${shards}</div>

      <div class="ritual-paper">
        <div class="ritual-sheet">
          <span class="ritual-tape ritual-tape-a" aria-hidden="true"></span>
          <span class="ritual-tape ritual-tape-b" aria-hidden="true"></span>

          <svg class="ritual-doodles" viewBox="0 0 320 190" aria-hidden="true">
            <path pathLength="100" class="doodle" d="M56 138c-14-20-38-12-38 6 0 20 38 38 38 38s38-18 38-38c0-18-24-26-38-6Z"/>
            <path pathLength="100" class="doodle" d="M238 26l8 22 24 1-19 15 7 23-20-13-20 13 7-23-19-15 24-1Z"/>
            <path pathLength="100" class="doodle" d="M150 20a24 24 0 1 0 24 34 19 19 0 1 1-24-34Z"/>
            <path pathLength="100" class="doodle doodle-line" d="M70 152h180"/>
            <path pathLength="100" class="doodle doodle-line" d="M96 166h128"/>
          </svg>

          <p class="ritual-hand">dernière page</p>
          <p class="ritual-sub">le décor se casse. quelque chose de plus doux commence.</p>
        </div>
      </div>

      <p class="ritual-skip">clique pour passer</p>
    `;

    overlay.addEventListener("click", () => {
      applyTheme(true);
      finish();
      window.ArchiveAudio?.sfx?.("open");
    });

    body.appendChild(overlay);
  }

  function finish() {
    clearTimers();

    if (overlay) {
      overlay.remove();
      overlay = null;
    }

    body.classList.remove("ritual-on");
    busy = false;

    const done = onFinish;
    onFinish = null;

    if (done) {
      done();
    }
  }

  function ritual(done) {
    if (busy) {
      return;
    }

    if (reduce.matches) {
      applyTheme(true);
      done && done();
      return;
    }

    busy = true;
    onFinish = done || null;
    clearTimers();

    if (overlay) {
      overlay.remove();
      overlay = null;
    }

    build();
    body.classList.add("ritual-on");
    window.ArchiveAudio?.sfx?.("error");

    for (let i = 1; i < 7; i++) {
      later(
        () => window.ArchiveAudio?.sfx?.(i % 2 ? "click" : "error"),
        160 * i
      );
    }

    later(() => {
      overlay?.classList.add("stage-break");
      window.ArchiveAudio?.sfx?.("error");
    }, 1200);

    later(() => {
      overlay?.classList.add("stage-paper");
      applyTheme(true);
      window.ArchiveAudio?.sfx?.("chime");
    }, 2050);

    later(() => {
      overlay?.classList.add("stage-out");
    }, 4050);

    later(finish, 4750);
  }

  function reset() {
    body.classList.remove("paper-theme");

    try {
      localStorage.removeItem(PAPER_KEY);
    } catch (error) {
      /* nothing stored to clear */
    }

    window.ArchiveStars?.sync?.();
  }

  restore();

  window.ArchivePaper = { ritual, applyTheme, restore, reset };
})();
