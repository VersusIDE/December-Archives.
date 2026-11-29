(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let overlay = null;

  function build() {
    overlay = document.createElement("div");
    overlay.className = "envelope-stage";
    overlay.innerHTML = `
      <div class="envelope" role="presentation">
        <div class="envelope-body">
          <div class="envelope-letter">
            <span class="envelope-mark">24</span>
            <span class="envelope-line"></span>
            <span class="envelope-line short"></span>
          </div>
        </div>
        <div class="envelope-flap"></div>
        <span class="envelope-seal">W.</span>
      </div>
      <p class="envelope-hint">dernière case</p>
    `;

    document.body.appendChild(overlay);
    return overlay;
  }

  function open(done) {
    if (overlay) {
      overlay.remove();
      overlay = null;
    }

    if (reduce.matches) {
      done && done();
      return;
    }

    const stage = build();
    const envelope = stage.querySelector(".envelope");

    // Added synchronously so the spin starts even if the tab is backgrounded
    // when animation frames are paused.
    envelope.classList.add("is-spinning");

    setTimeout(() => {
      envelope.classList.remove("is-spinning");
      envelope.classList.add("is-open");
      window.ArchiveAudio?.sfx?.("open");
    }, 1250);

    setTimeout(() => {
      window.ArchiveAudio?.sfx?.("chime");
    }, 1600);

    setTimeout(() => {
      stage.classList.add("is-leaving");
    }, 2150);

    setTimeout(() => {
      stage.remove();
      overlay = null;
      done && done();
    }, 2750);
  }

  window.ArchiveEnvelope = { open };
})();
