(() => {
  const W = 96;
  const H = 54;
  const FLOOR_Y = 45;
  const PREVIEW_KEY = "december-preview";
  const USER_KEY = "december-user";
  const ADMIN_USER = "admin_user";

  const canvas = document.getElementById("companionCanvas");
  const widget = document.getElementById("companionWidget");
  const dayLabelEl = document.getElementById("companionDayLabel");
  const navEl = document.getElementById("companionNav");
  const prevBtn = document.getElementById("companionPrev");
  const nextBtn = document.getElementById("companionNext");
  if (!canvas || !widget) return;

  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function px(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function isPreviewActive() {
    return localStorage.getItem(USER_KEY) === ADMIN_USER && localStorage.getItem(PREVIEW_KEY) === "1";
  }

  function getCalendarDay(now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    if (y === 2026 && m === 11) {
      return Math.min(24, Math.max(1, d));
    }
    if (y > 2026) return 24;
    return 0;
  }

  let overrideDay = null;
  let reactionUntil = 0;

  function activeDay() {
    if (isPreviewActive() && overrideDay !== null) return overrideDay;
    return getCalendarDay();
  }

  // ---------------------------------------------------------------------------
  // CHARACTER DEFINITIONS
  // Girl: light skin, shoulder-length black hair, red scarf
  // Boy: mixed-race skin, voluminous afro
  // ---------------------------------------------------------------------------
  const PAL = {
    girl: {
      hair: "#121622",
      hairHi: "#283047",
      skin: "#f5ceb4",
      skinSh: "#dca98a",
      eye: "#141824",
      blush: "#e58888",
      scarf: "#e23d3d",
      scarfSh: "#a82424",
      top: "#28523f",
      topSh: "#1c3b2d",
      pants: "#1a222d",
      shoe: "#0f141b"
    },
    boy: {
      hair: "#17141d",
      hairHi: "#2d2638",
      skin: "#b67950",
      skinSh: "#8f5a38",
      eye: "#111218",
      top: "#386782",
      topSh: "#274a5e",
      pants: "#1b222e",
      shoe: "#d8e2dc"
    }
  };

  function drawGirl(x, y, opts = {}) {
    const c = PAL.girl;
    const f = opts.facing || 1; // 1 = right, -1 = left
    const step = opts.step || 0; // 0 or 1
    const bob = opts.bob || 0;
    const sit = !!opts.sit;
    const wave = !!opts.wave;
    const blink = !!opts.blink;
    const scarfWave = opts.scarfWave || 0;
    const sunglasses = !!opts.sunglasses;
    const blush = !!opts.blush;
    const by = y + bob + (sit ? 3 : 0);

    // Shoulder-length black hair (back layer)
    rect(x + 2, by + 2, 7, 10, c.hair);
    px(x + 2, by + 3, c.hairHi);
    px(x + 8, by + 3, c.hairHi);
    // Top hair crown
    rect(x + 3, by + 1, 5, 2, c.hair);
    px(x + 4, by + 1, c.hairHi);

    // Face
    rect(x + 3, by + 3, 5, 5, c.skin);
    // Bangs / side hair framing face to shoulders
    px(x + 3, by + 3, c.hair);
    px(x + 7, by + 3, c.hair);
    rect(x + 2, by + 4, 1, 8, c.hair);
    rect(x + 8, by + 4, 1, 8, c.hair);
    // Slight shoulder-length flare
    px(x + 1, by + 10, c.hair);
    px(x + 9, by + 10, c.hair);

    // Eyes
    if (sunglasses) {
      rect(x + 3, by + 5, 5, 1, "#0b0e14");
      px(x + 4, by + 5, "#6fc58c");
      px(x + 6, by + 5, "#6fc58c");
    } else if (!blink) {
      const ex1 = f > 0 ? x + 4 : x + 3;
      const ex2 = f > 0 ? x + 6 : x + 5;
      px(ex1, by + 5, c.eye);
      px(ex2, by + 5, c.eye);
    } else {
      rect(x + 4, by + 6, 1, 1, c.skinSh);
      rect(x + 6, by + 6, 1, 1, c.skinSh);
    }
    if (blush) {
      px(x + 3, by + 6, c.blush);
      px(x + 7, by + 6, c.blush);
    }

    // Red scarf around neck + animated tail
    rect(x + 2, by + 8, 7, 2, c.scarf);
    px(x + 4, by + 9, c.scarfSh);
    px(x + 6, by + 9, c.scarfSh);
    const tailX = f > 0 ? x + 2 - scarfWave : x + 8 + scarfWave;
    rect(tailX, by + 9, 2, 3, c.scarf);
    px(tailX, by + 12, c.scarfSh);

    // Torso
    rect(x + 3, by + 10, 5, 5, c.top);
    rect(x + 3, by + 14, 5, 1, c.topSh);

    // Arms
    if (wave) {
      const armX = f > 0 ? x + 8 : x + 1;
      rect(armX, by + 7, 2, 3, c.top);
      px(armX, by + 6, c.skin);
      px(f > 0 ? x + 2 : x + 8, by + 11, c.top);
      px(f > 0 ? x + 2 : x + 8, by + 13, c.skin);
    } else if (opts.holdRight) {
      px(x + 2, by + 11, c.top);
      rect(x + 8, by + 10, 2, 2, c.top);
      px(x + 10, by + 10, c.skin);
    } else {
      rect(x + 2, by + 10, 1, 4, c.top);
      px(x + 2, by + 14, c.skin);
      rect(x + 8, by + 10, 1, 4, c.top);
      px(x + 8, by + 14, c.skin);
    }

    // Legs
    if (sit) {
      rect(x + 3, by + 15, 5, 2, c.pants);
      rect(x + 4 + f * 2, by + 16, 3, 2, c.shoe);
    } else {
      const lOff = step ? -1 : 0;
      const rOff = step ? 1 : 0;
      rect(x + 3, by + 15, 2, 4 + lOff, c.pants);
      rect(x + 6, by + 15, 2, 4 + rOff, c.pants);
      rect(x + 3, by + 19 + lOff, 2, 1, c.shoe);
      rect(x + 6, by + 19 + rOff, 2, 1, c.shoe);
    }
  }

  function drawBoy(x, y, opts = {}) {
    const c = PAL.boy;
    const f = opts.facing || -1;
    const step = opts.step || 0;
    const bob = opts.bob || 0;
    const sit = !!opts.sit;
    const wave = !!opts.wave;
    const blink = !!opts.blink;
    const sunglasses = !!opts.sunglasses;
    const by = y + bob + (sit ? 3 : 0);

    // Voluminous afro
    rect(x + 2, by + 0, 7, 2, c.hair);
    rect(x + 1, by + 1, 9, 5, c.hair);
    rect(x + 2, by + 6, 7, 2, c.hair);
    px(x + 3, by + 1, c.hairHi);
    px(x + 6, by + 1, c.hairHi);
    px(x + 2, by + 3, c.hairHi);

    // Face
    rect(x + 3, by + 4, 5, 5, c.skin);
    px(x + 3, by + 8, c.skinSh);
    px(x + 7, by + 8, c.skinSh);

    // Eyes
    if (sunglasses) {
      rect(x + 3, by + 6, 5, 1, "#0b0e14");
      px(x + 4, by + 6, "#82dca4");
      px(x + 6, by + 6, "#82dca4");
    } else if (!blink) {
      const ex1 = f > 0 ? x + 4 : x + 3;
      const ex2 = f > 0 ? x + 6 : x + 5;
      px(ex1, by + 6, c.eye);
      px(ex2, by + 6, c.eye);
    } else {
      px(x + 4, by + 7, c.skinSh);
      px(x + 6, by + 7, c.skinSh);
    }

    // Hoodie torso
    rect(x + 3, by + 9, 5, 6, c.top);
    rect(x + 3, by + 14, 5, 1, c.topSh);
    px(x + 5, by + 10, c.topSh);

    // Arms
    if (wave) {
      const armX = f > 0 ? x + 8 : x + 1;
      rect(armX, by + 7, 2, 3, c.top);
      px(armX, by + 6, c.skin);
      px(f > 0 ? x + 2 : x + 8, by + 11, c.top);
      px(f > 0 ? x + 2 : x + 8, by + 13, c.skin);
    } else if (opts.holdLeft) {
      px(x + 8, by + 11, c.top);
      rect(x + 1, by + 10, 2, 2, c.top);
      px(x, by + 10, c.skin);
    } else {
      rect(x + 2, by + 10, 1, 4, c.top);
      px(x + 2, by + 14, c.skin);
      rect(x + 8, by + 10, 1, 4, c.top);
      px(x + 8, by + 14, c.skin);
    }

    // Legs
    if (sit) {
      rect(x + 3, by + 15, 5, 2, c.pants);
      rect(x + 4 + f * 2, by + 16, 3, 2, c.shoe);
    } else {
      const lOff = step ? -1 : 0;
      const rOff = step ? 1 : 0;
      rect(x + 3, by + 15, 2, 4 + lOff, c.pants);
      rect(x + 6, by + 15, 2, 4 + rOff, c.pants);
      rect(x + 3, by + 19 + lOff, 2, 1, c.shoe);
      rect(x + 6, by + 19 + rOff, 2, 1, c.shoe);
    }
  }

  // ---------------------------------------------------------------------------
  // SHARED SCENE PROPS & HELPERS
  // ---------------------------------------------------------------------------
  function drawSky(bg = "#060e0a", stars = true, tick = 0) {
    rect(0, 0, W, H, bg);
    if (stars) {
      const pts = [[8, 6], [22, 12], [38, 5], [55, 9], [71, 6], [86, 13], [14, 20], [80, 21]];
      pts.forEach(([sx, sy], i) => {
        if ((tick + i) % 7 !== 0) px(sx, sy, i % 2 === 0 ? "#82dca4" : "#d9f6e0");
      });
    }
    rect(0, FLOOR_Y, W, H - FLOOR_Y, "#0b1a12");
    rect(0, FLOOR_Y, W, 1, "#234a33");
  }

  function drawHeart(x, y, color = "#e25555") {
    px(x, y, color); px(x + 2, y, color);
    rect(x - 1, y + 1, 5, 1, color);
    rect(x, y + 2, 3, 1, color);
    px(x + 1, y + 3, color);
  }

  function drawTree(x, y, tick) {
    rect(x + 3, y + 11, 2, 3, "#5a3d28");
    rect(x, y + 9, 8, 2, "#1e5235");
    rect(x + 1, y + 6, 6, 3, "#276944");
    rect(x + 2, y + 3, 4, 3, "#318254");
    px(x + 3, y + 1, "#f2d16b");
    px(x + 4, y + 1, "#f2d16b");
    if (tick % 2 === 0) {
      px(x + 2, y + 7, "#e23d3d");
      px(x + 5, y + 9, "#7eb4f0");
    } else {
      px(x + 4, y + 5, "#f2d16b");
      px(x + 2, y + 10, "#e23d3d");
    }
  }

  function drawSnow(tick, count = 14) {
    for (let i = 0; i < count; i++) {
      const sx = (i * 19 + tick * (i % 2 === 0 ? 1 : 2)) % W;
      const sy = (i * 11 + tick * 2) % FLOOR_Y;
      px(sx, sy, "#d9f6e0");
    }
  }

  // ---------------------------------------------------------------------------
  // 25 DAILY SCENES (0 = pre-December waiting, 1..24 = December 1..24)
  // ---------------------------------------------------------------------------
  const SCENES = {
    0(t) {
      drawSky("#050c09", true, t);
      drawTree(74, FLOOR_Y - 14, t);
      // Small terminal box
      rect(43, FLOOR_Y - 8, 10, 7, "#162e20");
      rect(44, FLOOR_Y - 7, 8, 4, t % 2 === 0 ? "#4fb874" : "#28613d");
      drawGirl(26, FLOOR_Y - 20, { facing: 1, sit: true, blink: t % 9 === 0, scarfWave: t % 2 });
      drawBoy(58, FLOOR_Y - 20, { facing: -1, sit: true, blink: t % 11 === 0 });
    },
    1(t) {
      drawSky("#060e0a", true, t);
      drawGirl(30, FLOOR_Y - 20, { facing: 1, wave: t % 2 === 0, bob: t % 2 === 0 ? -1 : 0, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, wave: t % 2 === 1, bob: t % 2 === 1 ? -1 : 0 });
    },
    2(t) {
      drawSky("#040914", true, t);
      const ry = FLOOR_Y - 10 - ((t * 3) % 42);
      rect(46, ry, 4, 7, "#d9f6e0");
      rect(47, ry - 2, 2, 2, "#e23d3d");
      rect(46, ry + 7, 4, 3, t % 2 === 0 ? "#f2a649" : "#e23d3d");
      drawGirl(24, FLOOR_Y - 20, { facing: 1, scarfWave: 1 });
      drawBoy(62, FLOOR_Y - 20, { facing: -1 });
    },
    3(t) {
      drawSky("#060f0b", true, t);
      const hop = t % 4 === 0 ? -2 : 0;
      drawGirl(30, FLOOR_Y - 20, { facing: 1, bob: hop, blush: true, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, holdLeft: true });
      // Pixel flower between them
      rect(47, FLOOR_Y - 12, 1, 5, "#4fb874");
      px(46, FLOOR_Y - 13, "#e23d3d");
      px(48, FLOOR_Y - 13, "#f2d16b");
      px(47, FLOOR_Y - 14, "#e23d3d");
    },
    4(t) {
      rect(0, 0, W, H, "#0a0a06");
      rect(0, FLOOR_Y, W, H - FLOOR_Y, "#19180d");
      const walkX = 24 + (t % 4) * 2;
      // Flashlight cone
      if (t % 5 !== 0) {
        rect(walkX + 28, FLOOR_Y - 13, 18, 6, "rgba(242, 228, 140, 0.18)");
      }
      drawGirl(walkX, FLOOR_Y - 20, { facing: 1, step: t % 2, scarfWave: t % 2 });
      drawBoy(walkX + 16, FLOOR_Y - 20, { facing: 1, step: (t + 1) % 2, holdLeft: true });
    },
    5(t) {
      drawSky("#060e0a", true, t);
      const glow = t % 2 === 0 ? "#7eb4f0" : "#d9f6e0";
      rect(46, FLOOR_Y - 4, 4, 4, glow);
      px(47, FLOOR_Y - 6, "#f2d16b");
      drawGirl(28, FLOOR_Y - 20, { facing: 1, bob: t % 2, scarfWave: 1 });
      drawBoy(58, FLOOR_Y - 20, { facing: -1, bob: (t + 1) % 2 });
    },
    6(t) {
      drawSky("#07100c", true, t);
      drawGirl(32, FLOOR_Y - 20, { facing: 1, sit: true, blink: t % 8 === 0 });
      drawBoy(52, FLOOR_Y - 20, { facing: -1, sit: true });
      rect(44, FLOOR_Y - 7, 7, 4, "#d9f6e0");
      if (t % 2 === 0) px(46, FLOOR_Y - 13, "#82dca4");
      else px(50, FLOOR_Y - 15, "#f2d16b");
    },
    7(t) {
      drawSky("#030812", true, t);
      // Mini spiral galaxy
      rect(44, 10, 8, 5, "#3b6da8");
      rect(46, 11, 4, 3, "#a8d1ff");
      if (t % 2 === 0) { px(42, 12, "#7eb4f0"); px(53, 13, "#7eb4f0"); }
      drawGirl(28, FLOOR_Y - 20, { facing: 1, sit: true, scarfWave: t % 2 });
      drawBoy(56, FLOOR_Y - 20, { facing: -1, sit: true });
    },
    8(t) {
      drawSky("#080d18", true, t);
      // Big moon
      rect(66, 7, 14, 14, "#e8e3cf");
      rect(69, 10, 3, 2, "#c8c2ad");
      rect(74, 15, 3, 3, "#c8c2ad");
      // Rooftop railing
      rect(0, FLOOR_Y - 6, W, 1, "#526176");
      for (let rx = 6; rx < W; rx += 14) rect(rx, FLOOR_Y - 6, 1, 6, "#526176");
      drawGirl(26, FLOOR_Y - 20, { facing: 1, scarfWave: t % 2 });
      drawBoy(42, FLOOR_Y - 20, { facing: 1 });
    },
    9(t) {
      drawSky("#030812", true, t);
      // Rotating mini Earth
      rect(43, 8, 10, 10, "#2468a8");
      const cx = 44 + (t % 4) * 2;
      rect(cx, 10, 3, 4, "#4fb874");
      rect(46, 8, 4, 1, "#e8f4f8");
      drawGirl(26, FLOOR_Y - 20, { facing: 1, scarfWave: t % 2 });
      drawBoy(58, FLOOR_Y - 20, { facing: -1 });
    },
    10(t) {
      drawSky("#040a16", true, t);
      const pxPos = (t * 6) % 90;
      const pyPos = 22 - Math.floor((t % 8) * 1.5);
      rect(pxPos, pyPos, 5, 2, "#d9f6e0");
      px(pxPos + 4, pyPos + 1, "#7eb4f0");
      drawGirl(24, FLOOR_Y - 20, { facing: 1, wave: t % 3 === 0, scarfWave: 1 });
      drawBoy(40, FLOOR_Y - 20, { facing: 1 });
    },
    11(t) {
      // Otsukare summer sunset
      rect(0, 0, W, 16, "#e98575");
      rect(0, 16, W, 16, "#f3ac80");
      rect(0, 32, W, 13, "#397c91");
      rect(72, 6, 12, 12, "#fff0c7");
      rect(0, FLOOR_Y, W, H - FLOOR_Y, "#d8b480");
      drawGirl(28, FLOOR_Y - 20, { facing: 1, sunglasses: true, bob: t % 2, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, sunglasses: true, bob: (t + 1) % 2 });
    },
    12(t) {
      drawSky("#060e0a", true, t);
      if (t % 2 === 0) {
        rect(26, FLOOR_Y - 22, 42, 22, "rgba(130, 220, 164, 0.14)");
      }
      drawGirl(30, FLOOR_Y - 20, { facing: 1, bob: t % 2 === 0 ? -1 : 0, blush: true, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, bob: t % 2 === 1 ? -1 : 0 });
    },
    13(t) {
      drawSky("#030812", true, t);
      // Orbiting mini planets
      const ox1 = 48 + Math.round(Math.cos(t * 0.8) * 18);
      const oy1 = 12 + Math.round(Math.sin(t * 0.8) * 5);
      const ox2 = 48 + Math.round(Math.cos(t * 0.8 + 3.1) * 12);
      const oy2 = 12 + Math.round(Math.sin(t * 0.8 + 3.1) * 4);
      rect(46, 10, 4, 4, "#f2d16b");
      rect(ox1, oy1, 3, 3, "#7eb4f0");
      rect(ox2, oy2, 2, 2, "#e26868");
      drawGirl(28, FLOOR_Y - 20, { facing: 1, scarfWave: 1 });
      drawBoy(56, FLOOR_Y - 20, { facing: -1 });
    },
    14(t) {
      drawSky("#07110c", true, t);
      drawGirl(31, FLOOR_Y - 20, { facing: 1, holdRight: true, scarfWave: t % 2 });
      drawBoy(53, FLOOR_Y - 20, { facing: -1, holdRight: true });
      // Steaming mugs
      rect(43, FLOOR_Y - 11, 3, 3, "#d9f6e0");
      rect(49, FLOOR_Y - 11, 3, 3, "#d9f6e0");
      px(44, FLOOR_Y - 13 - (t % 2), "#82dca4");
      px(50, FLOOR_Y - 14 + (t % 2), "#82dca4");
    },
    15(t) {
      drawSky("#050c09", true, t);
      drawGirl(28, FLOOR_Y - 20, { facing: 1, bob: t % 2, scarfWave: t % 2 });
      drawBoy(56, FLOOR_Y - 20, { facing: -1, bob: t % 2 });
      // Floating music / wave bars
      const h1 = 2 + (t % 4);
      const h2 = 5 - (t % 3);
      rect(44, 18 - h1, 2, h1, "#82dca4");
      rect(47, 18 - h2, 2, h2, "#82dca4");
      rect(50, 18 - h1, 2, h1, "#82dca4");
    },
    16(t) {
      drawSky("#070f0b", true, t);
      drawGirl(28, FLOOR_Y - 20, { facing: 1, sit: true });
      drawBoy(56, FLOOR_Y - 20, { facing: -1, sit: true });
      // Pixel die bouncing
      const dy = FLOOR_Y - 5 - (t % 3 === 0 ? 4 : 0);
      rect(46, dy, 4, 4, "#e8e3cf");
      px(47, dy + 1, "#e23d3d");
      px(48, dy + 2, "#e23d3d");
    },
    17(t) {
      drawSky("#050c09", true, t);
      drawGirl(30, FLOOR_Y - 20, { facing: 1, blink: t % 6 === 0, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, blink: t % 7 === 0 });
      // Floating "?"
      const qy = 12 + (t % 2);
      rect(46, qy, 3, 1, "#82dca4");
      px(48, qy + 1, "#82dca4");
      px(47, qy + 2, "#82dca4");
      px(47, qy + 4, "#82dca4");
    },
    18(t) {
      drawSky("#060f0b", true, t);
      drawGirl(30, FLOOR_Y - 20, { facing: 1, blush: true, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1, wave: t % 2 === 0 });
      drawHeart(46, 16 - (t % 3), "#e25555");
    },
    19(t) {
      drawSky("#050c09", true, t);
      // Radio antenna
      rect(47, FLOOR_Y - 16, 2, 16, "#71947c");
      px(47, FLOOR_Y - 17, t % 2 === 0 ? "#82dca4" : "#234a33");
      if (t % 2 === 0) {
        rect(43, FLOOR_Y - 19, 2, 1, "#82dca4");
        rect(51, FLOOR_Y - 19, 2, 1, "#82dca4");
      }
      drawGirl(26, FLOOR_Y - 20, { facing: 1, holdRight: true, scarfWave: t % 2 });
      drawBoy(58, FLOOR_Y - 20, { facing: -1 });
    },
    20(t) {
      drawSky("#030812", true, t);
      const sx = (t * 8) % 90;
      const sy = 5 + ((t * 3) % 16);
      rect(sx, sy, 5, 1, "#a8d1ff");
      px(sx + 5, sy, "#ffffff");
      drawGirl(30, FLOOR_Y - 20, { facing: 1, scarfWave: t % 2 });
      drawBoy(54, FLOOR_Y - 20, { facing: -1 });
    },
    21(t) {
      drawSky("#060e0a", true, t);
      drawGirl(33, FLOOR_Y - 20, { facing: 1, wave: true, blush: true, scarfWave: 1 });
      drawBoy(50, FLOOR_Y - 20, { facing: -1, wave: true });
      if (t % 8 === 0) {
        rect(0, 0, W, H, "rgba(255, 255, 255, 0.55)");
      }
    },
    22(t) {
      drawSky("#050c09", true, t);
      drawGirl(28, FLOOR_Y - 20, { facing: 1, scarfWave: t % 2 });
      drawBoy(56, FLOOR_Y - 20, { facing: -1, holdLeft: true });
      // Blinking map / compass
      rect(44, FLOOR_Y - 12, 8, 6, "#163322");
      px(47, FLOOR_Y - 10, t % 2 === 0 ? "#e23d3d" : "#82dca4");
    },
    23(t) {
      drawSky("#050c09", true, t);
      rect(42, FLOOR_Y - 11, 12, 8, "#162e20");
      rect(43, FLOOR_Y - 10, 10, 5, t % 2 === 0 ? "#82dca4" : "#2d6641");
      drawGirl(26, FLOOR_Y - 20, { facing: 1, bob: t % 2, scarfWave: t % 2 });
      drawBoy(58, FLOOR_Y - 20, { facing: -1, bob: (t + 1) % 2 });
    },
    24(t) {
      drawSky("#050d0a", true, t);
      drawSnow(t, 16);
      drawTree(10, FLOOR_Y - 14, t);
      drawTree(78, FLOOR_Y - 14, t + 1);
      drawGirl(34, FLOOR_Y - 20, { facing: 1, blush: true, bob: t % 2 === 0 ? -1 : 0, scarfWave: t % 2 });
      drawBoy(50, FLOOR_Y - 20, { facing: -1, bob: t % 2 === 0 ? -1 : 0 });
      drawHeart(46, 15 - (t % 2), "#e23d3d");
    }
  };

  function updateHud(day) {
    const preview = isPreviewActive();
    if (navEl) navEl.hidden = !preview;
    if (dayLabelEl) {
      dayLabelEl.textContent = day === 0 ? "WAIT // DEC" : `DEC ${String(day).padStart(2, "0")}`;
    }
  }

  let tick = 0;
  function renderFrame() {
    const day = activeDay();
    updateHud(day);
    const sceneFn = SCENES[day] || SCENES[0];
    sceneFn(tick);

    if (Date.now() < reactionUntil) {
      drawHeart(46, 12 - (tick % 3), "#e25555");
    }
  }

  let lastTime = 0;
  function loop(now) {
    if (!reducedMotion.matches) {
      if (now - lastTime >= 260) {
        lastTime = now;
        tick = (tick + 1) % 240;
        renderFrame();
      }
      requestAnimationFrame(loop);
    }
  }

  widget.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    reactionUntil = Date.now() + 1800;
    if (window.ArchiveAudio?.enabled) {
      window.ArchiveAudio.sfx("ping");
    }
    renderFrame();
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      const cur = activeDay();
      overrideDay = (cur + 24) % 25;
      renderFrame();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const cur = activeDay();
      overrideDay = (cur + 1) % 25;
      renderFrame();
    });
  }

  window.ArchiveCompanions = {
    refresh() {
      if (!isPreviewActive()) overrideDay = null;
      renderFrame();
    }
  };

  renderFrame();
  if (!reducedMotion.matches) {
    requestAnimationFrame(loop);
  }
})();
