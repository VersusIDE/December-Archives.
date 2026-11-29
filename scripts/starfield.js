(() => {
  "use strict";

  const canvas = document.getElementById("starCanvas");

  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  let dpr = 1;
  let width = 0;
  let height = 0;
  let stars = [];
  let streaks = [];
  let raf = null;
  let running = false;
  let lastFrame = 0;
  let nextStreak = 0;

  // -------------------------------------------------------------------------
  // The sky: three depths of stars, drifting very slowly.
  // -------------------------------------------------------------------------
  function makeStars() {
    const count = Math.min(260, Math.max(80, Math.round((width * height) / 8200)));
    const next = [];

    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      const tintRoll = Math.random();

      next.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.35 + depth * 1.2,
        base: 0.25 + Math.random() * 0.55,
        amp: 0.12 + Math.random() * 0.42,
        speed: 0.0006 + Math.random() * 0.0024,
        phase: Math.random() * Math.PI * 2,
        drift: (0.004 + depth * 0.014) * (Math.random() > 0.5 ? 1 : -1),
        tint: tintRoll > 0.86 ? "warm" : tintRoll > 0.7 ? "blue" : "white"
      });
    }

    stars = next;
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
    nextStreak = 0;
    streaks = [];

    if (running && reduce.matches) {
      render(0, true);
    }
  }

  function colorOf(tint, alpha) {
    if (tint === "warm") {
      return `rgba(255, 226, 178, ${alpha})`;
    }

    if (tint === "blue") {
      return `rgba(196, 222, 255, ${alpha})`;
    }

    return `rgba(255, 255, 255, ${alpha})`;
  }

  function render(ts, still, dt = 16) {
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      const twinkle = still
        ? 1
        : 0.55 + Math.sin(ts * star.speed + star.phase) * 0.45;
      const alpha = Math.min(0.95, Math.max(0.08, star.base * (0.55 + twinkle * 0.7)));

      let x = star.x;

      if (!still) {
        x += star.drift * (dt / 16);
        x = ((x % width) + width) % width;
      }

      ctx.beginPath();
      ctx.fillStyle = colorOf(star.tint, alpha);
      ctx.arc(x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();

      if (star.r > 1.15) {
        ctx.beginPath();
        ctx.fillStyle = colorOf(star.tint, alpha * 0.16);
        ctx.arc(x, star.y, star.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (still) {
      return;
    }

    if (ts > nextStreak) {
      nextStreak = ts + 4200 + Math.random() * 5200;
      streaks.push({
        x: Math.random() * width * 0.7,
        y: Math.random() * height * 0.42,
        vx: 0.32 + Math.random() * 0.22,
        vy: 0.12 + Math.random() * 0.12,
        life: 0,
        max: 780 + Math.random() * 420
      });
    }

    streaks = streaks.filter((streak) => {
      streak.x += streak.vx * (dt / 16) * 6;
      streak.y += streak.vy * (dt / 16) * 6;
      streak.life += dt;

      if (
        streak.life >= streak.max ||
        streak.x > width + 120 ||
        streak.y > height + 60
      ) {
        return false;
      }

      const fade = 1 - streak.life / streak.max;

      ctx.beginPath();
      ctx.strokeStyle = `rgba(236, 244, 255, ${Math.max(0, fade) * 0.9})`;
      ctx.lineWidth = 1.4;
      ctx.moveTo(streak.x, streak.y);
      ctx.lineTo(streak.x - 74, streak.y - 30);
      ctx.stroke();

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, fade)})`;
      ctx.arc(streak.x, streak.y, 1.8, 0, Math.PI * 2);
      ctx.fill();

      return true;
    });
  }

  function frame(ts) {
    raf = null;

    if (!running) {
      return;
    }

    const dt = Math.min(48, ts - (lastFrame || ts));
    lastFrame = ts;

    render(ts, false, dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) {
      return;
    }

    resize();
    running = true;
    lastFrame = 0;

    if (reduce.matches || document.hidden) {
      // No animation frames while the tab is hidden: draw one still sky so
      // the canvas is never blank when the archive comes back to the front.
      render(0, true);
      return;
    }

    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;

    if (raf) {
      cancelAnimationFrame(raf);
    }

    raf = null;
    ctx.clearRect(0, 0, width, height);
  }

  function sync() {
    if (document.body.classList.contains("star-theme")) {
      start();
    } else {
      stop();
    }
  }

  let resizeTimer = 0;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (running) {
        resize();
      }
    }, 180);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = null;
      return;
    }

    if (running && !reduce.matches) {
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    }
  });

  if (reduce.addEventListener) {
    reduce.addEventListener("change", () => {
      if (!running) {
        return;
      }

      cancelAnimationFrame(raf);
      raf = null;

      if (reduce.matches) {
        render(0, true);
      } else {
        lastFrame = 0;
        raf = requestAnimationFrame(frame);
      }
    });
  }

  new MutationObserver(sync).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
  });

  sync();

  window.ArchiveStars = { sync };
})();
