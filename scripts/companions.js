(() => {
  "use strict";

  // A tiny window in the archive: two recurring characters, one hand-made
  // animation per day. The look is a linocut print: ink, paper, a single red
  // accent, no gradients. 112 x 72 px, figures 21 px tall, shown at 3x.

  const W = 112;
  const H = 72;
  const GROUND = 54;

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

  // -------------------------------------------------------------------------
  // FIELDS: the print only has two inks, so a scene is either dark-on-paper
  // or paper-on-ink. Swapping the field changes the whole mood for free.
  // -------------------------------------------------------------------------
  const FIELD_LIGHT = {
    bg: "#efe6d2", body: "#1b1a16", carve: "#efe6d2",
    red: "#b23a2e", deep: "#7d241c", faint: "#d7c9ab"
  };
  const FIELD_DARK = {
    bg: "#15181a", body: "#f2e9d5", carve: "#15181a",
    red: "#d75e4c", deep: "#a4392c", faint: "#333a3c"
  };
  let F = FIELD_LIGHT;

  // -------------------------------------------------------------------------
  // PRIMITIVES
  // -------------------------------------------------------------------------
  function px(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function rect(x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function line(x0, y0, x1, y1, color) {
    let x = Math.round(x0), y = Math.round(y0);
    const ex = Math.round(x1), ey = Math.round(y1);
    const dx = Math.abs(ex - x), dy = Math.abs(ey - y);
    const sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx - dy;
    for (let guard = 0; guard < 400; guard++) {
      px(x, y, color);
      if (x === ex && y === ey) return;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  function disc(cx, cy, r, color) {
    for (let y = -r; y <= r; y++) {
      const span = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)));
      rect(cx - span, cy + y, span * 2 + 1, 1, color);
    }
  }

  function ring(cx, cy, r, color) {
    if (r < 1) { px(cx, cy, color); return; }
    let x = r, y = 0, err = 1 - r;
    while (x >= y) {
      px(cx + x, cy + y, color); px(cx + y, cy + x, color);
      px(cx - y, cy + x, color); px(cx - x, cy + y, color);
      px(cx - x, cy - y, color); px(cx - y, cy - x, color);
      px(cx + y, cy - x, color); px(cx + x, cy - y, color);
      y++;
      if (err < 0) err += 2 * y + 1;
      else { x--; err += 2 * (y - x) + 1; }
    }
  }

  // Print textures: a dotted screen and a diagonal ruling.
  function halftone(x, y, w, h, color, step = 4) {
    for (let j = 0; j < h; j += step) {
      for (let i = 0; i < w; i += step) {
        px(x + i + ((j / step) % 2 ? (step >> 1) : 0), y + j, color);
      }
    }
  }

  function hatch(x, y, w, h, color, gap = 4) {
    for (let i = 0; i < w + h; i += gap) {
      const sx = x + i;
      const sy = y + Math.max(0, i - w);
      const ex = x + i - Math.min(i, h);
      line(sx, sy, ex, y + Math.min(i, h), color);
    }
  }

  // Whole-frame inversion, used for two shock beats (aura, camera flash).
  function invert() {
    ctx.globalCompositeOperation = "difference";
    rect(-3, -3, W + 6, H + 6, "#ffffff");
    ctx.globalCompositeOperation = "source-over";
  }

  function field(dark) {
    F = dark ? FIELD_DARK : FIELD_LIGHT;
    rect(-3, -3, W + 6, H + 6, F.bg);
  }

  function floorBand(color) {
    const band = color || F.faint;
    rect(-3, GROUND, W + 6, H - GROUND + 4, band);
    rect(-3, GROUND, W + 6, 1, F.body);
  }

  function stars(t, n = 22) {
    for (let i = 0; i < n; i++) {
      const x = (i * 37 + 5) % W;
      const y = (i * 19 + 3) % (GROUND - 10);
      const tw = (t + i * 3) % 11;
      if (tw > 2) px(x, y, tw < 5 ? F.body : F.faint);
    }
  }

  function snow(t, n = 20) {
    const s = Math.floor(t / 2);
    for (let i = 0; i < n; i++) {
      const x = (i * 23 + s * (1 + (i % 3))) % W;
      const y = (i * 31 + s * (2 + (i % 2))) % (H - 4);
      px(x, y, i % 7 === 0 ? F.red : (i % 3 ? F.body : F.faint));
    }
  }

  function rain(t, n = 46) {
    for (let i = 0; i < n; i++) {
      const x = (i * 29 + t * 5) % W;
      const y = (i * 17 + t * 11) % (GROUND + 8);
      line(x, y, x - 1, y + 4, i % 5 === 0 ? F.red : F.body);
    }
  }

  function bigQ(x, y, color) {
    rect(x, y, 8, 2, color);
    rect(x + 6, y + 2, 2, 3, color);
    rect(x + 4, y + 4, 4, 2, color);
    rect(x + 3, y + 5, 2, 4, color);
    rect(x + 3, y + 12, 2, 2, color);
  }

  // -------------------------------------------------------------------------
  // FIGURES — 21 px tall: 6 head, 8 torso, 7 legs.
  // K = printed body, W = carved highlight (the paper showing through),
  // R / D = the red accent.
  // -------------------------------------------------------------------------
  // Head 6, torso 8, legs 7: a 21 px figure with classical proportions.
  // Each figure is a single printed tone with its features carved out of the
  // block, so it reads the same whether it is ink on paper or paper on ink.
  const HEAD = {
    girl: [
      "..KKKKKKK..",
      "..KKKKKKK..",
      "..KKKKKKK..",
      "..KKKKKKK..",
      "..KKKKKKK..",
      "...KKKKK..."
    ],
    boy: [
      ".KKKKKKKKK.",
      "KKKKKKKKKKK",
      "KKKKKKKKKKK",
      ".KKKKKKKKK.",
      ".KKKKKKKKK.",
      "..KKKKKKK.."
    ]
  };

  const TORSO = {
    girl: [
      ".KKKKKKKKK.",
      "KKKKKKKKKKK",
      "KKKKKKKKKKK",
      "KKKKKKKKKKK",
      ".KKKKKKKKK.",
      ".KKKKKKKKK.",
      ".KKKKKKKKK.",
      "KKKKKKKKKKK"
    ],
    boy: [
      ".KKKKKKKKK.",
      "KKKKKKKKKKK",
      "KKKKKKKKKKK",
      "KKKKKKKKKKK",
      ".KKKKKKKKK.",
      ".KKKKKKKKK.",
      ".KKKKKKKKK.",
      ".KKKKKKKKK."
    ]
  };

  function stamp(rows, ox, oy) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === "K") px(ox + c, oy + r, F.body);
      }
    }
  }

  function drawLegs(x0, top, feet, sit, o) {
    const K = F.body;
    if (sit) {
      rect(x0 + 2, feet - 5, 3, 3, K);
      rect(x0 + 6, feet - 5, 3, 3, K);
      rect(x0, feet - 2, 5, 2, K);
      rect(x0 + 6, feet - 2, 5, 2, K);
      return;
    }
    const hy = top + 14;
    const step = o.step || 0;
    const lLen = step ? 3 : 5;
    const rLen = step ? 5 : 3;
    rect(x0 + 2, hy, 3, lLen, K);
    rect(x0 + 6, hy, 3, rLen, K);
    rect(x0 + 1, hy + lLen, 4, 2, K);
    rect(x0 + 6, hy + rLen, 4, 2, K);
    px(x0 + 3, hy + 2, F.carve);
    px(x0 + 7, hy + 2, F.carve);
  }

  function drawArms(x0, top, o, who) {
    const K = F.body;
    const sh = top + 7;
    const lx = x0 - 1;
    const rx = x0 + 10;
    const mode = o.arms || "down";

    const straight = (x) => rect(x, sh, 2, 6, K);
    const raised = (x, d) => {
      rect(x, sh - 2, 2, 3, K);
      rect(x + d, sh - 5, 2, 3, K);
      rect(x + d * 2, sh - 8, 2, 3, K);
    };
    const bend = (x, d) => {
      rect(x, sh + 1, 2, 4, K);
      rect(x + d, sh + 5, 3, 2, K);
    };

    switch (mode) {
      case "up":
        raised(lx, -1);
        raised(rx, 1);
        break;
      case "wave":
        straight(lx);
        raised(rx, o.wave ? 2 : 1);
        break;
      case "waveL":
        raised(lx, o.wave ? -2 : -1);
        straight(rx);
        break;
      case "pointRight":
        straight(lx);
        rect(rx, sh + 2, 6, 2, K);
        break;
      case "pointLeft":
        rect(lx - 4, sh + 2, 6, 2, K);
        straight(rx);
        break;
      case "reachRight":
        bend(lx, 1);
        rect(rx, sh + 1, 5, 2, K);
        rect(rx + 4, sh + 2, 3, 2, K);
        break;
      case "reachLeft":
        rect(lx - 4, sh + 1, 5, 2, K);
        rect(lx - 6, sh + 2, 3, 2, K);
        bend(rx, -1);
        break;
      case "bend":
        bend(lx, 1);
        bend(rx, -1);
        break;
      default:
        straight(lx);
        straight(rx);
    }

    if ((o.arms || "down") === "down") {
      const cuff = who === "boy" ? F.red : F.carve;
      rect(lx, sh + 5, 2, 1, cuff);
      rect(rx, sh + 5, 2, 1, cuff);
    }
  }

  function drawFace(x0, top, o) {
    if (o.shades) {
      rect(x0 + 3, top + 3, 5, 1, F.carve);
      rect(x0 + 4, top + 2, 1, 1, F.carve);
      return;
    }
    if (o.eyes === "shut") {
      px(x0 + 4, top + 3, F.carve);
      px(x0 + 6, top + 3, F.carve);
      px(x0 + 4, top + 4, F.carve);
      px(x0 + 6, top + 4, F.carve);
    } else if (o.eyes !== "none") {
      px(x0 + 4, top + 3, F.carve);
      px(x0 + 6, top + 3, F.carve);
    }
    if (o.talk) rect(x0 + 4, top + 5, 3, 1, F.carve);
  }

  function figure(who, cx, gy, o = {}) {
    const x0 = cx - 5;
    const sit = o.pose === "sit";
    const feet = gy - (o.lift || 0) + (o.dip || 0);
    const top = feet - (sit ? 17 : 21);
    const T = top + 6;

    drawLegs(x0, top, feet, sit, o);
    stamp(TORSO[who], x0, T);

    // Garments, carved out of the printed block.
    rect(x0 + 1, T + 6, 9, 1, F.carve);
    if (who === "girl") {
      const ph = Math.floor((o.t || 0) / 2) % 2;
      rect(x0 + 3, T + 1, 5, 1, F.red);
      rect(x0 + 3, T + 2, 2, 2, F.red);
      rect(x0 + 3, T + 3, 1, 2, F.red);
      px(x0 + 3 + ph, T + 5, F.deep);
      rect(x0 + 5, T + 3, 1, 2, F.carve);
    } else {
      rect(x0 + 5, T + 2, 1, 3, F.carve);
      rect(x0 + 7, T + 2, 2, 2, F.red);
    }

    drawArms(x0, top, o, who);
    stamp(HEAD[who], x0, top);

    if (who === "girl") {
      // Bob strands falling over the shoulders.
      rect(x0 + 2, top + 6, 1, 2, F.body);
      rect(x0 + 8, top + 6, 1, 2, F.body);
    }

    drawFace(x0, top, o);

    if (o.headphones) {
      rect(x0 + 2, top - 1, 7, 1, F.body);
      rect(x0, top + 1, 2, 5, F.body);
      rect(x0 + 9, top + 1, 2, 5, F.body);
    }
    if (o.sheet) {
      rect(x0 - 3, top - 3, 17, 1, F.body);
      rect(x0 - 2, top - 2, 15, 2, F.body);
      px(x0 + 5, top - 2, F.carve);
    }
  }

  const girl = (cx, gy, o) => figure("girl", cx, gy, o);
  const boy = (cx, gy, o) => figure("boy", cx, gy, o);

  // Lying flat on the ground, head to the left, one knee up.
  function lying(who, x, gy, t) {
    const K = F.body;
    // Head, torso, hips, one leg with the knee raised.
    rect(x, gy - 7, 6, 6, K);
    rect(x + 6, gy - 5, 2, 3, K);
    rect(x + 8, gy - 5, 9, 4, K);
    rect(x + 17, gy - 5, 5, 3, K);
    rect(x + 19, gy - 5, 4, 4, K);
    rect(x + 22, gy - 11, 3, 7, K);
    rect(x + 24, gy - 5, 4, 2, K);
    if (who === "girl") {
      rect(x - 1, gy - 9, 7, 2, K);
      rect(x - 1, gy - 8, 1, 6, K);
      rect(x + 5, gy - 8, 4, 3, F.red);
    } else {
      rect(x - 1, gy - 10, 8, 3, K);
      rect(x + 6, gy - 7, 3, 2, K);
      px(x + 21, gy - 6, F.red);
      px(x + 22, gy - 6, F.red);
    }
    px(x + 3, gy - 4, F.carve);
    if (t % 40 < 3) px(x + 4, gy - 4, F.carve);
  }

  // -------------------------------------------------------------------------
  // THE 25 SCENES
  // -------------------------------------------------------------------------
  const GX = 30;
  const BX = 78;

  const SCENES = {
    // 0 — before December: waiting under a street lamp, a clock ticking.
    0(t) {
      field(true);
      stars(t, 14);
      disc(94, 20, 12, F.faint);
      floorBand();
      snow(t, 14);
      rect(96, 12, 1, 42, F.body);
      rect(91, 10, 11, 2, F.body);
      rect(95, 14, 3, 2, F.body);
      if (t % 17 < 13) {
        rect(96, 16, 1, 5, F.red);
        halftone(84, 18, 26, 34, F.faint, 4);
      }
      // wall clock, hand sweeping
      ring(15, 20, 6, F.body);
      px(15, 15, F.body);
      const a = t * 0.14;
      line(15, 20, 15 + Math.cos(a) * 4, 20 + Math.sin(a) * 4, F.red);
      girl(GX, GROUND, { eyes: t % 23 < 2 ? "shut" : "open", t });
      boy(BX, GROUND, { eyes: "open" });
      // snow settling at their feet
      rect(23, GROUND - 1, 13, 1, F.body);
      rect(71, GROUND - 1, 13, 1, F.body);
    },

    // 1 — the scene draws itself with an ink nib.
    1(t) {
      field(false);
      const cyc = t % 210;
      const p = Math.min(1, cyc / 90);
      const penX = 3 + Math.round(p * (W - 8));
      hatch(3, GROUND + 4, W - 6, 12, F.faint, 5);
      rect(3, GROUND, penX - 3, 1, F.body);
      // hills appear behind the nib
      if (penX > 14) {
        for (let i = 0; i < 12; i++) {
          const x = 12 + i;
          px(x, GROUND - 1 - Math.round(Math.sqrt(Math.max(0, 36 - (i - 6) * (i - 6)))), F.body);
        }
      }
      if (penX > GX) girl(GX, GROUND, { arms: cyc > 140 ? "wave" : "down", eyes: "open", t });
      if (penX > BX) boy(BX, GROUND, { arms: cyc > 160 ? "waveL" : "down", eyes: "open" });
      if (penX >= GX && penX < GX + 3) {
        px(GX - 4, GROUND - 3, F.body); px(GX + 5, GROUND - 2, F.body);
      }
      // the nib
      rect(penX, GROUND - 1, 2, 2, F.body);
      px(penX + 1, GROUND - 3, F.body);
      px(penX, GROUND - 4, F.red);
    },

    // 2 — launch: ignition shake, dust, both looking up.
    2(t) {
      field(true);
      stars(t, 24);
      disc(94, 13, 7, F.body);
      px(91, 11, F.faint);
      px(96, 16, F.faint);
      floorBand();
      const cyc = t % 130;
      const lift = Math.min(34, cyc * 0.62);
      const jolt = cyc < 12 ? (cyc % 2 ? 1 : -1) : 0;
      ctx.save();
      ctx.translate(jolt, jolt ? 1 : 0);
      const rx = 54 + Math.round(Math.sin(t * 0.08) * 3);
      const ry = GROUND - 16 - lift;
      rect(rx, ry, 5, 11, F.body);
      rect(rx + 2, ry - 2, 1, 2, F.red);
      rect(rx - 1, ry + 9, 7, 2, F.red);
      rect(rx + 1, ry + 11, 3, 2 + (t % 4 < 2 ? 2 : 0), F.red);
      px(rx + 2, ry + 13 + (t % 4 < 2 ? 2 : 0), F.body);
      ctx.restore();
      if (lift < 10) {
        for (let i = 0; i < 5; i++) px(50 + i * 3, GROUND - 1 - ((t * 2 + i) % 4), F.body);
      }
      girl(26, GROUND, { arms: "up", eyes: "open", t });
      boy(84, GROUND, { arms: "up", eyes: "shut" });
    },

    // 3 — a flower grows out of the archive floor and bonks her on the head.
    3(t) {
      field(false);
      floorBand();
      const cyc = t % 240;
      const grow = Math.min(1, cyc / 80);
      const bonk = cyc > 104 && cyc < 160;
      const sway = Math.round(Math.sin(t * 0.12) * 2) - (bonk ? 3 : 0);
      const stemH = Math.round(4 + grow * 27);
      const bx = 55;
      const hx = bx + sway;
      const hy = GROUND - stemH;
      line(bx, GROUND, hx, hy, F.body);
      if (grow > 0.3) {
        px(bx + 2, GROUND - Math.round(stemH * 0.35), F.body);
        px(bx + 3, GROUND - Math.round(stemH * 0.35) - 1, F.body);
        px(bx - 2, GROUND - Math.round(stemH * 0.55), F.body);
      }
      if (grow > 0.82) {
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + t * 0.05;
          disc(hx + Math.cos(a) * 4, hy + Math.sin(a) * 3, 2, F.body);
        }
        disc(hx, hy, 2, F.red);
      }
      girl(GX, GROUND, {
        eyes: bonk ? "shut" : "open",
        dip: bonk ? 1 : 0,
        t
      });
      boy(BX, GROUND, { arms: bonk ? "pointLeft" : "down", talk: bonk });
      if (bonk && cyc < 120) {
        px(GX + 2, GROUND - 25, F.red);
        px(GX + 4, GROUND - 27, F.red);
        px(GX + 6, GROUND - 25, F.red);
      }
    },

    // 4 — corridor test: parallax wallpaper, then the lights die.
    4(t) {
      field(true);
      const scroll = Math.floor(t * 1.7);
      const blackout = t % 150 > 118 && t % 150 < 132;
      rect(0, 8, 44, 46, F.faint);
      rect(68, 8, 44, 46, F.faint);
      rect(44, 8, 24, 46, F.faint);
      for (let i = 0; i < 7; i++) {
        const off = (i * 8 + scroll) % 44;
        rect(off, 9, 2, 45, F.bg);
        rect(W - off - 2, 9, 2, 45, F.bg);
      }
      rect(49, 22, 14, 32, F.bg);
      rect(49, 22, 14, 1, F.body);
      rect(48, 21, 1, 33, F.body);
      rect(63, 21, 1, 33, F.body);
      rect(-3, GROUND, W + 6, H - GROUND + 4, F.faint);
      for (let i = 0; i < 4; i++) {
        const y = GROUND + 2 + ((scroll * 0.6 + i * 7) % 18);
        rect(-3, y, W + 6, 1, F.bg);
      }
      line(46, GROUND, 0, H, F.bg);
      line(66, GROUND, W, H, F.bg);
      // ceiling tubes, flickering
      const tubeOn = t % 40 < 22 || (t % 40 > 26 && t % 40 < 32);
      rect(22, 9, 16, 2, tubeOn ? F.body : F.bg);
      rect(74, 9, 16, 2, tubeOn ? F.body : F.bg);
      if (blackout) {
        rect(-3, -3, W + 6, H + 6, F.bg);
        px(26, 30, F.body); px(34, 30, F.body);
        px(74, 30, F.body); px(82, 30, F.body);
        px(30, 31, F.red);
      } else {
        const bob = Math.floor(t / 2) % 2;
        girl(30, GROUND, { step: bob, eyes: "open", t });
        boy(80, GROUND, { step: 1 - bob, eyes: "open" });
      }
    },

    // 5 — the token hovers; it dodges the hand reaching for it.
    5(t) {
      field(true);
      stars(t, 16);
      floorBand();
      rect(52, GROUND - 11, 16, 11, F.body);
      rect(54, GROUND - 9, 12, 7, F.bg);
      rect(52, GROUND - 7, 16, 1, F.bg);
      const cyc = t % 110;
      const hide = cyc > 55 && cyc < 85;
      const bob = Math.round(Math.sin(t * 0.17));
      const tx = 60;
      const ty = 33 + bob;
      if (!hide) {
        const spin = Math.abs(Math.cos(t * 0.16));
        const hw = Math.max(1, Math.round(4 * spin));
        for (let dy = -4; dy <= 4; dy++) {
          const wdt = Math.round(hw * (1 - Math.abs(dy) / 5));
          rect(tx - wdt, ty + dy, wdt * 2 + 1, 1, F.body);
        }
        px(tx, ty - 1, F.red);
        px(tx, ty, F.red);
      } else {
        px(tx, GROUND - 9, F.red);
        px(tx + 6, 28, F.faint);
      }
      girl(30, GROUND, { arms: "pointRight", eyes: "open", t });
      boy(90, GROUND, { arms: "down", eyes: "open" });
    },

    // 6 — a poem typed out on a pinned sheet, one line crossed out.
    6(t) {
      field(false);
      floorBand();
      rect(36, 10, 40, 38, F.bg);
      rect(36, 10, 40, 1, F.body);
      rect(36, 47, 40, 1, F.body);
      rect(36, 10, 1, 38, F.body);
      rect(75, 10, 1, 38, F.body);
      px(55, 8, F.red);
      px(56, 8, F.red);
      const typed = Math.min(7, Math.floor((t % 150) / 6) + 1);
      let lastW = 0;
      for (let i = 0; i < typed; i++) {
        const w = 24 - (i % 3) * 5;
        lastW = w;
        rect(41, 15 + i * 4, w, 1, F.body);
      }
      if (t % 4 < 2) px(41 + lastW, 15 + (typed - 1) * 4, F.red);
      if (typed >= 7 && t % 60 > 24) rect(41, 19, 20, 1, F.red);
      girl(28, GROUND, { eyes: "open", dip: 1, arms: "bend", t });
      boy(84, GROUND, { eyes: "open", arms: "bend" });
      line(89, 44, 92, 39, F.red);
    },

    // 7 — zero gravity: both drift up while the galaxy turns.
    7(t) {
      field(true);
      for (let i = 0; i < 96; i++) {
        const arm = i % 2 ? 0 : Math.PI;
        const r = 2 + i * 0.26;
        const a = arm + r * 0.4 - t * 0.03;
        const x = 56 + Math.cos(a) * r * 1.5;
        const y = 30 + Math.sin(a) * r * 0.72;
        px(x, y, i % 9 === 0 ? F.red : (i % 3 ? F.body : F.faint));
      }
      disc(56, 30, 3, F.body);
      px(56, 30, F.red);
      girl(28, GROUND, {
        arms: "up",
        lift: 11 + Math.round(Math.sin(t * 0.13) * 3),
        eyes: "open",
        t
      });
      boy(82, GROUND, {
        arms: "up",
        lift: 8 + Math.round(Math.cos(t * 0.11) * 3),
        eyes: "shut"
      });
    },

    // 8 — rooftop: the telescope tracks the moon across the sky.
    8(t) {
      field(true);
      stars(t, 26);
      rect(-3, 58, W + 6, 20, F.faint);
      rect(-3, 58, W + 6, 1, F.body);
      rect(-3, 47, W + 6, 1, F.body);
      for (let i = 0; i < 11; i++) rect(3 + i * 11, 48, 1, 10, F.body);
      const a = 0.2 + ((t % 260) / 260) * 2.3;
      const mx = 16 + (Math.cos(a) * 0.5 + 0.5) * 78;
      const my = 32 - Math.sin(a) * 22;
      disc(mx, my, 6, F.body);
      px(mx - 2, my - 1, F.faint);
      px(mx + 2, my + 2, F.faint);
      const px0 = 38, py0 = 44;
      const ang = Math.atan2(my - py0, mx - px0);
      line(px0, py0, px0 + Math.cos(ang) * 15, py0 + Math.sin(ang) * 15, F.body);
      rect(px0 + Math.cos(ang) * 16 - 1, py0 + Math.sin(ang) * 16 - 1, 3, 3, F.body);
      line(px0, py0, px0 - 6, 58, F.body);
      line(px0, py0, px0 + 6, 58, F.body);
      line(px0, py0, px0, 58, F.body);
      girl(24, 58, { arms: "bend", dip: 1, eyes: "shut", t });
      boy(90, 58, { arms: "pointLeft", eyes: "open" });
    },

    // 9 — a globe on a stand, spun faster and faster, then wobbling.
    9(t) {
      field(true);
      stars(t, 12);
      floorBand();
      const wob = Math.round(Math.sin(t * 0.28) * 1);
      const cx = 56 + wob;
      disc(cx, 30, 14, F.body);
      rect(cx - 8, 22, 6, 5, F.carve);
      rect(cx + 4, 27, 8, 6, F.carve);
      rect(cx - 4, 36, 6, 4, F.carve);
      for (let k = 0; k < 4; k++) {
        const u = Math.cos(t * 0.1 + k * Math.PI / 4);
        const x = cx + u * 14;
        const hh = Math.sqrt(Math.max(0, 1 - u * u)) * 14;
        line(x, 30 - hh, x, 30 + hh, F.faint);
      }
      line(cx - 14, 30, cx + 14, 30, F.faint);
      line(cx, 44, cx, 50, F.body);
      rect(cx - 6, 50, 13, 2, F.body);
      girl(26, GROUND, { arms: "reachRight", eyes: "open", t });
      boy(84, GROUND, { arms: "reachLeft", eyes: "open" });
      if (t % 40 < 6) px(cx + 18, 18, F.red);
    },

    // 10 — sitting on the rim of a ringed planet, a question above.
    10(t) {
      field(true);
      stars(t, 30);
      for (let a = 0; a < Math.PI; a += 0.035) {
        px(56 + Math.cos(a) * 76, 62 + Math.sin(a) * 15, F.faint);
      }
      disc(56, 112, 72, F.body);
      rect(-3, 44, W + 6, 4, F.carve);
      rect(-3, 52, W + 6, 2, F.carve);
      bigQ(52, 12 - (t % 2), t % 30 < 15 ? F.red : F.body);
      const bob = t % 40 < 20 ? 0 : 1;
      girl(30, 46 - bob, { pose: "sit", eyes: "open", t });
      boy(82, 46 - bob, { pose: "sit", eyes: "open" });
    },

    // 11 — summer signal, then an absurd little shower.
    11(t) {
      field(false);
      disc(14, 12, 4, F.red);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + t * 0.02;
        px(14 + Math.cos(a) * 7, 12 + Math.sin(a) * 7, F.body);
        px(14 + Math.cos(a) * 8, 12 + Math.sin(a) * 8, F.body);
      }
      floorBand();
      for (let i = 0; i < 5; i++) {
        const x = ((t * 2 + i * 17) % (W + 40)) - 20;
        rect(x, 42 + i * 2, 22, 1, F.bg);
      }
      const shower = t % 200 > 148;
      if (shower) rain(t, 40);
      const lift = shower ? 0 : 0;
      girl(26, GROUND, { shades: !shower, sheet: shower, lift, eyes: "open", t });
      boy(84, GROUND, { shades: !shower, sheet: shower, lift: t % 24 < 12 ? 0 : 1, eyes: "open" });
      // two glasses, each with its own straw
      rect(50, GROUND - 5, 4, 5, F.body);
      rect(51, GROUND - 7, 1, 2, F.red);
      rect(58, GROUND - 4, 4, 4, F.body);
      px(59, GROUND - 6, F.red);
    },

    // 12 — the aura pulses; at its peak the print inverts.
    12(t) {
      field(true);
      stars(t, 10);
      const pulse = (Math.sin(t * 0.2) + 1) / 2;
      ring(GX, GROUND - 12, Math.round(13 + pulse * 7), F.faint);
      ring(BX, GROUND - 12, Math.round(13 + pulse * 7), F.faint);
      ring(GX, GROUND - 12, Math.round(10 + pulse * 5), F.faint);
      ring(BX, GROUND - 12, Math.round(10 + pulse * 5), F.faint);
      for (let i = 0; i < 12; i++) {
        const y = GROUND - ((t * 0.7 + i * 9) % 46);
        px(GX + Math.sin(i + t * 0.08) * 5, y, F.red);
        px(BX + Math.cos(i + t * 0.07) * 5, y, F.red);
      }
      girl(GX, GROUND, { eyes: "shut", arms: "down", t });
      boy(BX, GROUND, { eyes: "shut", arms: "down" });
      if (pulse > 0.985) invert();
    },

    // 13 — two little platforms orbiting the same sun.
    13(t) {
      field(true);
      stars(t, 14);
      const orbiters = [
        { a: t * 0.045, who: "girl" },
        { a: t * 0.045 + Math.PI, who: "boy" }
      ].map((o) => ({
        ...o,
        x: 56 + Math.cos(o.a) * 33,
        y: 42 + Math.sin(o.a) * 12,
        back: Math.sin(o.a) < 0
      }));
      const platform = (p) => {
        rect(p.x - 5, p.y - 1, 11, 2, F.body);
        rect(p.x - 3, p.y + 1, 7, 1, F.faint);
        girlOrBoy(p.who, p.x, p.y - 1, t);
      };
      const girlOrBoy = (who, x, y, tick) => {
        if (who === "girl") girl(x, y, { eyes: "open", t: tick });
        else boy(x, y, { eyes: "open" });
      };
      orbiters.filter((o) => o.back).forEach(platform);
      disc(56, 34, 5, F.body);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + t * 0.02;
        px(56 + Math.cos(a) * 8, 34 + Math.sin(a) * 8, F.red);
      }
      px(56, 34, F.red);
      orbiters.filter((o) => !o.back).forEach(platform);
      for (let a = 0; a < Math.PI * 2; a += 0.07) {
        px(56 + Math.cos(a) * 33, 42 + Math.sin(a) * 12, F.faint);
      }
    },

    // 14 — ten candles, one gust, one numeral.
    14(t) {
      field(false);
      floorBand();
      const cx = 56;
      rect(cx - 12, GROUND - 9, 24, 9, F.body);
      rect(cx - 12, GROUND - 9, 24, 2, F.bg);
      rect(cx - 12, GROUND - 9, 24, 1, F.body);
      const cyc = t % 200;
      const lit = cyc < 128;
      for (let i = 0; i < 10; i++) {
        const x = cx - 9 + i * 2;
        rect(x, GROUND - 13, 1, 4, F.body);
        if (lit) {
          px(x, GROUND - 14, F.red);
          if (i % 2 === (t % 2)) px(x, GROUND - 15, F.red);
        }
      }
      if (cyc >= 128 && cyc < 150) {
        for (let i = 0; i < 5; i++) px(cx - 8 + i * 4, GROUND - 16 - ((cyc - 128) >> 1), F.faint);
      }
      // stamped 10
      rect(84, 12, 2, 9, F.body);
      rect(84, 20, 4, 2, F.body);
      rect(91, 11, 6, 2, F.body);
      rect(91, 19, 6, 2, F.body);
      rect(90, 12, 2, 8, F.body);
      rect(96, 12, 2, 8, F.body);
      girl(26, GROUND, { arms: cyc < 128 ? "down" : "up", eyes: "open", t });
      boy(80, GROUND, { arms: cyc < 128 ? "down" : "up", eyes: "shut" });
    },

    // 15 — ASMR: a huge microphone, ripples, headphones, closed eyes.
    15(t) {
      field(true);
      for (let i = 0; i < 4; i++) {
        const r = 4 + ((t * 0.9 + i * 8) % 30);
        for (let a = 0; a < Math.PI * 2; a += 0.22) {
          px(78 + Math.cos(a) * r, 36 + Math.sin(a) * r * 0.85, F.faint);
        }
      }
      rect(72, 18, 12, 16, F.body);
      halftone(73, 19, 10, 13, F.bg, 2);
      rect(77, 34, 2, 14, F.body);
      rect(70, 48, 16, 2, F.body);
      const ph = t % 24;
      for (let i = 0; i < 3; i++) {
        if (ph < 8 + i * 5) px(66 - i * 4 - (ph % 4), 24 + i * 5, F.red);
      }
      girl(28, GROUND, { headphones: true, eyes: "shut", arms: "down", t });
      boy(48, GROUND, { headphones: true, eyes: "shut", arms: "down" });
    },

    // 16 — shell game: three cups, one token, a fair amount of cheating.
    16(t) {
      field(false);
      floorBand();
      const cyc = t % 210;
      const shuffling = cyc > 60 && cyc < 145;
      const off = shuffling ? Math.round(Math.sin((cyc - 60) * 0.19) * 9) : 0;
      const xs = [42 + off, 56, 70 - off];
      xs.forEach((x, i) => {
        const lift = (cyc > 165 && cyc < 190 && i === 1) ? 4 : 0;
        rect(x - 5, GROUND - 8 - lift, 11, 2, F.body);
        rect(x - 4, GROUND - 6 - lift, 9, 2, F.body);
        rect(x - 3, GROUND - 4 - lift, 7, 2, F.body);
        rect(x - 2, GROUND - 2 - lift, 5, 2, F.body);
      });
      if (cyc < 55 || (cyc > 165 && cyc < 190)) px(56, GROUND - 1, F.red);
      if (cyc > 165 && cyc < 190) px(56, GROUND - 3, F.red);
      girl(22, GROUND, { arms: "bend", dip: 1, eyes: "open", t });
      boy(90, GROUND, { arms: "bend", dip: 1, eyes: "open" });
    },

    // 17 — the question mark gets up and crawls away.
    17(t) {
      field(false);
      floorBand();
      const cyc = t % 230;
      const crawl = cyc > 120;
      const qx = crawl ? 26 + Math.round((cyc - 120) * 0.28) : 52;
      const qy = 16 + (crawl ? Math.round(Math.sin(cyc * 0.5)) : 0);
      bigQ(qx, qy, crawl && cyc % 20 < 10 ? F.red : F.body);
      if (crawl) {
        for (let i = 0; i < 4; i++) {
          const back = (Math.floor(cyc / 6) + i) % 2;
          px(qx + 1 + i * 3, qy + 18 + back, F.body);
        }
      }
      girl(38, GROUND, { arms: "pointRight", eyes: "open", t });
      boy(84, GROUND, { arms: crawl ? "pointLeft" : "down", eyes: "open" });
      if (!crawl) {
        for (let i = 0; i < 3; i++) px(50 + i * 4, 40, F.faint);
      }
    },

    // 18 — an enormous eye opens behind them; they all stare at each other.
    18(t) {
      field(true);
      const cyc = t % 170;
      const closed = cyc > 148;
      const open01 = closed ? 0.08 : 0.55 + Math.sin(t * 0.09) * 0.12;
      const cx = 56, cy = 24;
      const look = Math.round(Math.sin(t * 0.05) * 4);
      for (let i = -22; i <= 22; i++) {
        const v = 1 - (i / 23) * (i / 23);
        const h = Math.round(9 * v * (open01 / 0.5));
        px(cx + i, cy - h, F.body);
        px(cx + i, cy + h, F.body);
      }
      if (!closed) {
        disc(cx + look, cy, 6, F.body);
        disc(cx + look, cy, 3, F.carve);
        px(cx + look, cy, F.red);
        px(cx + look + 2, cy - 2, F.body);
      }
      floorBand();
      girl(28, GROUND, { eyes: closed ? "shut" : "open", arms: closed ? "wave" : "down", t });
      boy(84, GROUND, { eyes: "open", arms: "down" });
    },

    // 19 — the lost signal: tower, morse lamp, a burst of static.
    19(t) {
      field(true);
      line(56, 18, 45, GROUND, F.body);
      line(56, 18, 67, GROUND, F.body);
      for (let i = 0; i < 6; i++) {
        const w = 2 + i * 2;
        rect(56 - w, 26 + i * 5, w * 2, 1, F.body);
      }
      const code = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1];
      if (code[Math.floor(t / 4) % code.length]) px(56, 16, F.red);
      for (let i = 0; i < 3; i++) {
        const r = 6 + i * 5 + (t % 4);
        for (let a = -1.2; a < 1.2; a += 0.14) {
          px(56 + Math.cos(a - Math.PI / 2) * r, 18 + Math.sin(a - Math.PI / 2) * r, F.faint);
        }
      }
      if (t % 53 < 3) {
        for (let y = 0; y < H; y += 3) rect(0, y, W, 1, F.faint);
      }
      girl(24, GROUND, { headphones: true, eyes: "shut", arms: "bend", t });
      boy(86, GROUND, { headphones: true, eyes: "open" });
      rect(84, 44, 6, 5, F.body);
      px(86, 46, F.red);
    },

    // 20 — on their backs, the galaxy turning overhead.
    20(t) {
      field(true);
      for (let i = 0; i < 140; i++) {
        const u = i / 140;
        const x = -8 + u * (W + 16);
        const y = 36 - u * 18 + Math.sin(u * 6 + t * 0.02) * 3;
        const j = ((i * 37) % 9) - 4;
        if ((t + i) % 7 < 5) px(x, y + j * 0.6, i % 13 === 0 ? F.red : (i % 4 ? F.body : F.faint));
      }
      const s = (t * 3) % 170;
      if (s < 46) line(W - s * 2, 8 + s * 0.35, W - s * 2 - 9, 11 + s * 0.35, F.body);
      rect(-3, 58, W + 6, 20, F.faint);
      rect(-3, 58, W + 6, 1, F.body);
      lying("girl", 22, 58, t);
      lying("boy", 66, 58, t + 7);
      if (t % 60 < 4) px(58, 50 - (t % 8), F.red);
    },

    // 21 — a blink of flash, then the photo develops.
    21(t) {
      field(false);
      floorBand();
      const cyc = t % 210;
      rect(58, 28, 15, 11, F.body);
      disc(67, 34, 3, F.bg);
      rect(64, 25, 5, 3, F.body);
      px(71, 29, F.red);
      line(62, 39, 58, 54, F.body);
      line(74, 39, 78, 54, F.body);
      girl(30, GROUND, { arms: "bend", eyes: "open", t });
      boy(88, GROUND, { arms: "bend", eyes: "open" });
      if (cyc > 60 && cyc < 66) invert();
      if (cyc > 70) {
        const dy = Math.min(10, cyc - 70);
        const x = 74, y = 44 + dy;
        rect(x, y, 14, 18, F.body);
        rect(x + 2, y + 2, 10, 12, F.bg);
        const dev = Math.min(1, (cyc - 80) / 40);
        if (dev > 0.2) {
          rect(x + 4, y + 9, 3, 4, F.body);
          rect(x + 10, y + 8, 2, 5, F.body);
        }
        if (dev > 0.6) {
          rect(x + 2, y + 2 + Math.round(12 * (1 - dev)), 10, 1, F.faint);
        }
      }
    },

    // 22 — graph paper, a path of dots, a compass that finally agrees.
    22(t) {
      field(false);
      for (let x = 4; x < W; x += 8) rect(x, 0, 1, H, F.faint);
      for (let y = 4; y < H; y += 8) rect(0, y, W, 1, F.faint);
      floorBand();
      const pts = [[18, 44], [32, 36], [48, 42], [64, 30], [82, 34], [96, 24]];
      const prog = Math.min(1, (t % 190) / 100);
      const segs = pts.length - 1;
      for (let k = 0; k < 40 * prog; k++) {
        const u = (k / 40) * segs;
        const i = Math.min(segs - 1, Math.floor(u));
        const f = u - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
        const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
        px(x, y, k % 6 === 0 ? F.red : F.body);
      }
      pts.forEach(([x, y], i) => {
        if (i === 0 || i === pts.length - 1) {
          rect(x - 1, y - 1, 3, 3, F.body);
          px(x, y, F.red);
        }
      });
      // compass
      ring(12, 12, 6, F.body);
      const na = Math.floor((t % 190) / 26) * 1.05 + t * 0.02;
      line(12, 12, 12 + Math.cos(na) * 5, 12 + Math.sin(na) * 5, F.red);
      girl(28, GROUND, { arms: "pointRight", eyes: "open", t });
      boy(92, GROUND, { arms: "pointLeft", eyes: "open" });
    },

    // 23 — final access: the vault opens, the light comes out.
    23(t) {
      field(false);
      floorBand();
      const cyc = t % 220;
      const open = cyc > 120 ? Math.min(1, (cyc - 120) / 26) : 0;
      rect(36, 12, 40, 42, F.body);
      rect(38, 14, 36, 38, F.bg);
      const dx = 38 - Math.round(open * 34);
      rect(dx, 14, 36, 38, F.body);
      rect(dx + 2, 16, 32, 34, F.bg);
      ring(dx + 18, 33, 9, F.body);
      ring(dx + 18, 33, 5, F.body);
      rect(dx + 17, 26, 3, 7, F.body);
      rect(dx + 17, 31, 3, 3, F.body);
      px(dx + 26, 20, F.red);
      px(dx + 26, 46, F.red);
      if (open > 0.6) {
        const revealX = Math.max(38, dx + 38);
        halftone(revealX, 14, 74 - revealX, 38, F.red, 5);
      }
      girl(22, GROUND, { arms: open > 0.6 ? "pointRight" : "down", eyes: "open", t });
      boy(90, GROUND, { arms: "down", eyes: "open" });
      // keypad
      rect(82, 40, 6, 8, F.body);
      const press = t % 8 < 2;
      px(84, 42 + (press ? 0 : 2), press ? F.red : F.carve);
      px(84, 46, F.carve);
    },

    // 24 — last file: snow, a moon, and the page folding shut.
    24(t) {
      field(true);
      snow(t, 26);
      disc(86, 16, 9, F.body);
      px(82, 13, F.faint);
      px(90, 18, F.faint);
      px(88, 12, F.faint);
      floorBand();
      const cyc = t % 280;
      const fold = cyc > 226 ? Math.min(1, (cyc - 226) / 46) : 0;
      const s = (t * 2) % 200;
      if (s < 34) line(20 + s, 6 + s * 0.2, 13 + s, 9 + s * 0.2, F.body);
      girl(32, GROUND, { eyes: "shut", arms: "down", t });
      boy(80, GROUND, { eyes: "open", arms: "up", lift: t % 40 < 20 ? 0 : 1 });
      if (fold > 0) rect(W - W * fold, -3, W * fold + 3, H + 6, F.bg);
    }
  };

  const NAMES = [
    "WAITING", "BEGINNING", "LAUNCH", "BOUQUET", "BACKROOMS", "TOKEN",
    "POEM", "GALAXY", "MOON", "EARTH", "COSMOS", "SUMMER", "AURA",
    "ORBITS", "TEN YEARS", "ASMR", "GAMBLE", "QUESTION", "OBSERVATION",
    "SIGNAL", "MILKY WAY", "MEMORY", "COORDINATES", "ACCESS", "THE END"
  ];

  // -------------------------------------------------------------------------
  // STATE
  // -------------------------------------------------------------------------
  function isPreviewActive() {
    return localStorage.getItem(USER_KEY) === ADMIN_USER
      && localStorage.getItem(PREVIEW_KEY) === "1";
  }

  function getCalendarDay(now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    if (y === 2026 && m === 11) return Math.min(24, Math.max(1, d));
    if (y > 2026) return 24;
    return 0;
  }

  let overrideDay = null;
  let reactionUntil = 0;
  let reactionStart = 0;

  function activeDay() {
    if (isPreviewActive() && overrideDay !== null) return overrideDay;
    return getCalendarDay();
  }

  function updateHud(day) {
    const preview = isPreviewActive();
    if (navEl) navEl.hidden = !preview;
    if (dayLabelEl) {
      dayLabelEl.textContent = day === 0
        ? "WAIT // DEC"
        : `DEC ${String(day).padStart(2, "0")} // ${NAMES[day]}`;
    }
    canvas.setAttribute("aria-label", `Daily animation: ${NAMES[day]}`);
  }

  let tick = 0;

  function renderFrame() {
    const day = activeDay();
    updateHud(day);
    (SCENES[day] || SCENES[0])(tick);

    // Click reaction: a confetti of paper scraps and a red rubber stamp.
    if (Date.now() < reactionUntil) {
      const ph = Math.min(1, (Date.now() - reactionStart) / 1800);
      for (let i = 0; i < 20; i++) {
        const x = (i * 31 + 7) % W;
        const y = -6 + ph * (H + 10) + (i % 5) * 3;
        rect(x, y, 2, 1, i % 4 === 0 ? F.red : F.body);
      }
      ring(96, 13, 8, F.red);
      ring(96, 13, 6, F.red);
      px(92, 13, F.red);
      px(93, 14, F.red);
      px(94, 15, F.red);
      px(96, 13, F.red);
      px(97, 12, F.red);
      px(98, 11, F.red);
    }
  }

  let lastTime = 0;
  function loop(now) {
    if (now - lastTime >= 260) {
      lastTime = now;
      tick = (tick + 1) % 480;
      renderFrame();
    }
    requestAnimationFrame(loop);
  }

  widget.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    reactionStart = Date.now();
    reactionUntil = reactionStart + 1800;
    if (window.ArchiveAudio?.enabled) window.ArchiveAudio.sfx("ping");
    renderFrame();
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      overrideDay = (activeDay() + 24) % 25;
      renderFrame();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      overrideDay = (activeDay() + 1) % 25;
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
  if (!reducedMotion.matches) requestAnimationFrame(loop);
})();
