
(() => {
  const W = 320;
  const H = 180;

  const palettes = {
    moon: {
      sky: "#080d18",
      dark: "#111b2c",
      mid: "#26364d",
      light: "#8294a9",
      moon: "#e8e3cf",
      glow: "#aebbd0",
      star: "#f4f0df"
    },
    summer: {
      sky: "#f49b75",
      horizon: "#f6c18c",
      sea: "#397c91",
      deep: "#20566d",
      light: "#f9dfad",
      dark: "#273b4c",
      cloud: "#ffe4c3"
    }
  };

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function text(ctx, value, x, y, color) {
    ctx.fillStyle = color;
    ctx.font = "6px monospace";
    ctx.fillText(value, x, y);
  }

  function seededRandom(seed) {
    let n = seed;
    return () => {
      n = (n * 1664525 + 1013904223) % 4294967296;
      return n / 4294967296;
    };
  }

  // ------------------------------
  // FLY ME TO THE MOON
  // ------------------------------

  function drawMoon(ctx, t) {
    const p = palettes.moon;
    const random = seededRandom(42);

    // Night sky
    rect(ctx, 0, 0, W, H, p.sky);

    // Distant city
    for (let x = 0; x < W; x += 12) {
      const height = 12 + Math.floor(random() * 28);
      rect(ctx, x, 112 - height, 10, height, p.dark);

      if (random() > 0.4) {
        rect(ctx, x + 3, 112 - height + 5, 2, 2, "#66788b");
      }
    }

    // Moon glow
    const moonY = 55 + Math.sin(t * 0.00025) * 2;
    rect(ctx, 202, moonY - 4, 48, 48, "#18283b");
    rect(ctx, 207, moonY, 38, 38, p.glow);
    rect(ctx, 211, moonY + 4, 30, 30, p.moon);

    // Moon details
    rect(ctx, 218, moonY + 9, 5, 4, "#d1d0c0");
    rect(ctx, 231, moonY + 20, 4, 5, "#d1d0c0");
    rect(ctx, 218, moonY + 26, 7, 3, "#d1d0c0");

    // Stars
    const stars = seededRandom(17);
    for (let i = 0; i < 45; i++) {
      const x = Math.floor(stars() * W);
      const y = Math.floor(stars() * 105);
      const twinkle = Math.sin(t * 0.002 + i * 3) > 0.35;

      if (twinkle) {
        rect(ctx, x, y, 1, 1, p.star);
      }
    }

    // Slowly drifting clouds
    for (let i = 0; i < 3; i++) {
      const x = ((i * 125 + t * 0.008) % 390) - 50;
      const y = 72 + i * 12;

      rect(ctx, x, y, 24, 3, "#19283b");
      rect(ctx, x + 7, y - 3, 13, 3, "#19283b");
    }

    // Rooftop
    rect(ctx, 0, 143, W, 37, "#101722");
    rect(ctx, 0, 143, W, 2, "#34445a");

    // Rooftop railing
    rect(ctx, 0, 128, 320, 2, "#526176");
    for (let x = 8; x < 320; x += 22) {
      rect(ctx, x, 128, 2, 15, "#526176");
    }

    // Person silhouette
    rect(ctx, 77, 119, 9, 15, "#05080e");
    rect(ctx, 78, 112, 7, 7, "#05080e");
    rect(ctx, 74, 133, 5, 12, "#05080e");
    rect(ctx, 84, 133, 5, 12, "#05080e");

    // Caption
    text(ctx, "SIGNAL: CONNECTED", 8, 12, "#7d91a8");
    text(ctx, "LOOKING FORWARD...", 8, 22, "#52677f");
  }

  // ------------------------------
  // OTSUKARE SUMMER
  // ------------------------------

  function drawSummer(ctx, t) {
    const p = palettes.summer;

    // Sky gradient simulated with pixel bands
    const bands = [
      "#e98575",
      "#ef9878",
      "#f3ac80",
      "#f6bf8d",
      "#f8d19e"
    ];

    bands.forEach((color, i) => {
      rect(ctx, 0, i * 24, W, 24, color);
    });

    // Sun
    rect(ctx, 222, 35, 38, 38, "#ffe8ae");
    rect(ctx, 226, 39, 30, 30, "#fff0c7");

    // Clouds
    for (let i = 0; i < 3; i++) {
      const x = ((i * 135 + t * 0.012) % 380) - 50;
      const y = 35 + i * 17;

      rect(ctx, x, y, 32, 5, p.cloud);
      rect(ctx, x + 8, y - 5, 17, 5, p.cloud);
      rect(ctx, x + 14, y - 8, 8, 3, p.cloud);
    }

    // Distant mountains
    rect(ctx, 0, 105, W, 15, "#a16d70");
    rect(ctx, 20, 98, 45, 10, "#a16d70");
    rect(ctx, 150, 96, 55, 12, "#a16d70");

    // Sea
    rect(ctx, 0, 112, W, 68, p.sea);

    // Animated waves
    for (let i = 0; i < 8; i++) {
      const y = 119 + i * 8;
      const offset = (t * 0.018 + i * 19) % 40;

      for (let x = -40; x < W; x += 40) {
        const waveX = x + offset;
        rect(ctx, waveX, y, 15, 1, "#7eb2b1");
        rect(ctx, waveX + 19, y + 3, 7, 1, "#a3c8ba");
      }
    }

    // Small seaside station
    rect(ctx, 15, 76, 82, 35, "#f4d4a6");
    rect(ctx, 10, 72, 92, 6, "#715b58");
    rect(ctx, 22, 85, 68, 3, "#d49c7f");

    // Station windows
    rect(ctx, 26, 92, 15, 13, "#456779");
    rect(ctx, 49, 92, 15, 13, "#456779");
    rect(ctx, 72, 92, 15, 13, "#456779");

    // Platform
    rect(ctx, 0, 111, 116, 4, "#d9b88d");

    // Railway sign
    rect(ctx, 105, 78, 2, 34, "#564e50");
    rect(ctx, 98, 76, 16, 8, "#f6e2bb");
    text(ctx, "SEA", 101, 82, "#765b58");

    // Telephone pole
    rect(ctx, 282, 62, 3, 54, "#5a4d50");
    rect(ctx, 270, 67, 27, 2, "#5a4d50");
    rect(ctx, 273, 69, 2, 5, "#5a4d50");
    rect(ctx, 292, 69, 2, 5, "#5a4d50");

    // Tiny ambient particles
    const random = seededRandom(12);
    for (let i = 0; i < 12; i++) {
      const x = (random() * W + t * 0.008) % W;
      const y = 50 + random() * 100;
      const bob = Math.sin(t * 0.002 + i) * 2;

      rect(ctx, x, y + bob, 2, 2, "#fff0c7");
    }

    // Caption
    text(ctx, "SUMMER MEMORY", 8, 12, "#714e56");
    text(ctx, "THE LAST TRAIN IS WAITING", 8, 22, "#714e56");
  }

  // ------------------------------
  // PUBLIC API
  // ------------------------------

  function mount(container, sceneName) {
    if (!container) return () => {};

    container.innerHTML = "";

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    canvas.className = "scene-canvas";
    canvas.setAttribute("aria-label",
      sceneName === "moon"
        ? "Animated pixel-art night rooftop"
        : "Animated pixel-art seaside station"
    );

    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let frame;
    let running = true;

    function animate(time) {
      if (!running) return;

      if (sceneName === "moon") {
        drawMoon(ctx, time);
      } else {
        drawSummer(ctx, time);
      }

      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);

    // Cleanup when the file is closed
    return () => {
      running = false;
      cancelAnimationFrame(frame);
      canvas.remove();
    };
  }

  window.ArchiveScenes = {
    mountMoon: (container) => mount(container, "moon"),
    mountSummer: (container) => mount(container, "summer")
  };
})();
