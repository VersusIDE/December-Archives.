(() => {
  "use strict";

  // A tiny window in the archive: two recurring characters, one hand-made
  // animation per day. HD-2D pixel art: layered depth, blurred far planes,
  // warm light against cool shadow, dither where the light falls off.
  // 128 x 80 px, figures 36 px tall, shown at 3x.

  const W = 128;
  const H = 80;
  const GROUND = 66;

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
  // LIGHT: every scene declares a small environment. The characters keep
  // their own palette and pick up the scene's rim colour, so they sit in the
  // light instead of on top of it.
  // -------------------------------------------------------------------------
  const BASE_ENV = {
    sky: ["#070d1c", "#0f1e36", "#1e3348"],
    far: "#0a1322",
    mid: "#081020",
    ground: "#0a1018",
    floor: "#131c2b",
    rim: "#ffd3a0",
    glow: "#ffae63",
    accent: "#e2543e",
    ink: "#04060c"
  };
  let ENV = BASE_ENV;

  function open(o) {
    ENV = Object.assign({}, BASE_ENV, o);
    grad3(ENV.sky[0], ENV.sky[1], ENV.sky[2], 0, H);
  }

  // -------------------------------------------------------------------------
  // PRIMITIVES
  // -------------------------------------------------------------------------
  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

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

  // A banded sky with dithering across the seams: cheap, crisp, and closer to
  // a painted backdrop than a flat fill.
  function grad3(c0, c1, c2, y0 = 0, y1 = H) {
    const n = Math.max(1, y1 - y0);
    for (let y = y0; y < y1; y++) {
      const u = (y - y0) / n;
      const lo = u < 0.5 ? c0 : c1;
      const hi = u < 0.5 ? c1 : c2;
      const f = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      rect(0, y, W, 1, lo);
      if (f > 0.5) {
        const step = f > 0.8 ? 1 : 2;
        for (let x = (y % step); x < W; x += step) px(x, y, hi);
      }
    }
  }

  function glow(cx, cy, r, color, alpha) {
    if (r <= 0) return;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(0.45, rgba(color, alpha * 0.42));
    g.addColorStop(1, rgba(color, 0));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(cx - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 2));
    ctx.restore();
  }

  function blur(amount, fn) {
    ctx.save();
    ctx.filter = `blur(${amount}px)`;
    fn();
    ctx.restore();
  }

  function vignette(a = 0.45) {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, H * 0.92);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, rgba(ENV.ink, a));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function beam(cx, y0, w0, y1, w1, color, a) {
    const rows = Math.max(1, y1 - y0);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < rows; i++) {
      const f = i / rows;
      const w = w0 + (w1 - w0) * f;
      ctx.fillStyle = rgba(color, a * (1 - f * 0.55));
      ctx.fillRect(Math.round(cx - w / 2), y0 + i, Math.round(w), 1);
    }
    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // BACKDROPS
  // -------------------------------------------------------------------------
  function stars(t, n = 30, maxY = 50) {
    for (let i = 0; i < n; i++) {
      const x = (i * 47 + 13) % W;
      const y = (i * 31 + 5) % maxY;
      const tw = (t + i * 5) % 13;
      if (tw > 2) px(x, y, tw < 5 ? "#f2ead6" : (i % 11 === 0 ? ENV.rim : "#5c708c"));
    }
  }

  function snow(t, n = 24) {
    const s = Math.floor(t / 2);
    for (let i = 0; i < n; i++) {
      const x = (i * 23 + s * (1 + (i % 3))) % W;
      const y = (i * 29 + s * (2 + (i % 2))) % (H - 2);
      px(x, y, i % 9 === 0 ? "#f8f2e4" : "#aebfd2");
    }
  }

  function rain(t, n = 34) {
    for (let i = 0; i < n; i++) {
      const x = (i * 31 + t * 4) % W;
      const y = (i * 17 + t * 9) % (GROUND + 6);
      line(x, y, x - 1, y + 4, i % 6 === 0 ? "#dfe9f4" : "#7f9ab4");
    }
  }

  function hill(baseY, amp, color, phase = 0) {
    for (let x = 0; x < W; x++) {
      const y = baseY - Math.round(Math.sin((x + phase) * 0.055) * amp + Math.sin((x + phase) * 0.13) * amp * 0.35);
      rect(x, y, 1, H - y, color);
    }
  }

  function city(baseY, color, t = 0, lit = null) {
    let x = -4;
    let i = 0;
    while (x < W + 4) {
      const w = 6 + Math.floor(((i * 73) % 13) / 2);
      const h = 7 + Math.floor(((i * 41) % 23));
      rect(x, baseY - h, w, h + 26, color);
      if (lit) {
        for (let k = 0; k < 4; k++) {
          const wx = x + 1 + ((i * 17 + k * 7) % Math.max(1, w - 2));
          const wy = baseY - h + 2 + ((i * 11 + k * 5) % Math.max(1, h - 3));
          if (((t >> 3) + k + i) % 5 < 2) px(wx, wy, lit);
        }
      }
      x += w + 1 + (i % 3);
      i += 5;
    }
  }

  function floorPlane(top, base, edge) {
    rect(-2, top, W + 4, H - top + 2, base);
    rect(-2, top, W + 4, 1, edge || "rgba(0,0,0,0.25)");
  }

  function motes(t, n, color, y0 = 20, y1 = 64) {
    for (let i = 0; i < n; i++) {
      const x = (i * 37 + Math.round(Math.sin((t + i * 9) * 0.05) * 4) + 7) % W;
      const y = y0 + ((i * 23 + t * 0.6) % (y1 - y0));
      px(x, y, color);
    }
  }

  function groundShadow(cx, cy, rx, ry) {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.6)) ** 2)));
      for (let x = -w; x <= w; x++) {
        if (((x + y) & 1) === 0) px(cx + x, cy + y, "rgba(0,0,0,0.45)");
      }
    }
  }

  // 3x5 numeric glyphs, for countdowns, stamps and sizes.
  const DIGITS = {
    0: ["111", "101", "101", "101", "111"],
    1: ["010", "110", "010", "010", "111"],
    2: ["111", "001", "111", "100", "111"],
    3: ["111", "001", "111", "001", "111"],
    4: ["101", "101", "111", "001", "001"],
    5: ["111", "100", "111", "001", "111"],
    6: ["111", "100", "111", "101", "111"],
    7: ["111", "001", "001", "010", "010"],
    8: ["111", "101", "111", "101", "111"],
    9: ["111", "101", "111", "001", "111"]
  };

  function glyph(ch, x, y, scale, color) {
    const rows = DIGITS[ch];
    if (!rows) return;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (rows[r][c] === "1") rect(x + c * scale, y + r * scale, scale, scale, color);
      }
    }
  }

  // -------------------------------------------------------------------------
  // SPRITES - 18 x 36 each, no arms: the arms are drawn so they can move.
  // o outline / h hair / H hair light / j hair shine / s skin / S skin shade
  // c garment / C garment light / d garment shade / t trousers / b boot
  // r red / R red light / w cloth (boy trousers) / W cloth shade
  // -------------------------------------------------------------------------
  const GIRL = [
    "       oooo       ",
    "     ooHHHHoo     ",
    "    oHHHHHHHHo    ",
    "   oHHjjjHHHHHo   ",
    "   ohhsssssshho   ",
    "   ohhsssssshho   ",
    "   ohssssssssho   ",
    "   ohSssssssSho   ",
    "    ohssssssho    ",
    "     oossssoo     ",
    "       oSSo       ",
    "    oRRRRRRRRo    ",
    "   oRrrrrrrrrRo   ",
    "  oCCccccccccddo  ",
    "  oCccrrrccccddo  ",
    "  oCccrrccccccdo  ",
    "  oCcccrccccccdo  ",
    "  oCcccccccccddo  ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "  oCcccccccccddo  ",
    "  oCcccccccccddo  ",
    "  oddddddddddddo  ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "     otttottto    ",
    "    obbbbobbbbo   ",
    "    oBBBBoBBBBo   ",
    "    obbbbobbbbo   ",
    "    ooooooooooo   "
  ];

  const BOY = [
    "      oooooo      ",
    "    ooHHHHHHoo    ",
    "   oHHHjjjHHHHo   ",
    "  oHHhhhhhhhhHHo  ",
    "  ohhhsssssshhho  ",
    "  ohhhsssssshhho  ",
    "  ohhhsssssshhho  ",
    "  ohhhsssssshhho  ",
    "  ohhhsssssshhho  ",
    "   ohhsssssshho   ",
    "    ohssssssho    ",
    "       oSSo       ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "   oCccccccccdo   ",
    "    oCccccccdo    ",
    "    oCccccccdo    ",
    "    oCccccccdo    ",
    "    oCccccccdo    ",
    "    oddddddddo    ",
    "  owwwwwwwwwwwwo  ",
    "  owwwwwwwwwwwwo  ",
    "  owwwwwddwwwwwo  ",
    "  owwwwwddwwwwwo  ",
    "  owwwwwddwwwwwo  ",
    "  owwwwwddwwwwwo  ",
    " owwwwwwddwwwwwwo ",
    " owwwwwwddwwwwwwo ",
    " oWWWWWWWWWWWWWWo ",
    "  obbbbboobbbbbo  ",
    "  oBBBBBoBBBBBo   ",
    "   ooooooooooooo  "
  ];

  const GPAL = {
    o: "#0a0910", h: "#161320", H: "#2a2438", j: "#4d4468",
    s: "#f8dec4", S: "#d2a184", l: "#fff4e4",
    r: "#c22f3b", R: "#ef5b4c",
    c: "#2f4a68", C: "#4c6d93", d: "#16222f",
    t: "#242430", b: "#40281e", B: "#6e4a34"
  };

  const BPAL = {
    o: "#08070b", h: "#100e15", H: "#24202c", j: "#3f384c",
    s: "#b9744b", S: "#8b4c2f", l: "#dd9f6c",
    r: "#c8323c", R: "#ef5b4c",
    c: "#47684f", C: "#6d9370", d: "#243b2c",
    w: "#333c5a", W: "#1c2237",
    b: "#e3d8bd", B: "#fdf6e4"
  };

  function stamp(grid, ox, oy, pal, maxRow) {
    const rows = Math.min(grid.length, maxRow === undefined ? grid.length : maxRow);
    for (let r = 0; r < rows; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === "." || ch === " " || !pal[ch]) continue;
        px(ox + c, oy + r, pal[ch]);
      }
    }
  }

  // Warm edge light from the scene's key light, picked out of the silhouette.
  function rimOf(grid, ox, oy, maxRow, color, side) {
    const rows = Math.min(grid.length, maxRow === undefined ? grid.length : maxRow);
    const dir = side || 1;
    const lit = rgba(color, 0.6);
    for (let r = 1; r < Math.min(rows, 16); r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === "." || ch === " ") continue;
        const nc = c + dir;
        const neighbour = nc >= 0 && nc < row.length ? row[nc] : ".";
        if (neighbour === "." || neighbour === " ") px(ox + c, oy + r, lit);
      }
    }
  }

  function seg(x0, y0, x1, y1, base, light) {
    let x = Math.round(x0), y = Math.round(y0);
    const ex = Math.round(x1), ey = Math.round(y1);
    const dx = Math.abs(ex - x), dy = Math.abs(ey - y);
    const sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx - dy;
    for (let guard = 0; guard < 80; guard++) {
      rect(x, y, 2, 2, base);
      px(x, y, light);
      if (x === ex && y === ey) return;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }

  const POSES = {
    down: { l: [[-1, 6], [0, 11]], r: [[1, 6], [0, 11]] },
    bend: { l: [[-1, 5], [3, 7]], r: [[1, 5], [-3, 7]] },
    up: { l: [[-2, -3], [-1, -9]], r: [[2, -3], [1, -9]] },
    wave: { l: [[-1, 6], [0, 11]], r: [[2, -2], [3, -8]] },
    waveL: { l: [[-2, -2], [-3, -8]], r: [[1, 6], [0, 11]] },
    pointR: { l: [[-1, 6], [0, 11]], r: [[3, 1], [8, 1]] },
    pointL: { l: [[-3, 1], [-8, 1]], r: [[1, 6], [0, 11]] },
    reachR: { l: [[-1, 5], [2, 7]], r: [[3, 1], [8, 2]] },
    reachL: { l: [[-3, 1], [-8, 2]], r: [[1, 5], [-2, 7]] },
    ears: { l: [[-2, -1], [-1, -5]], r: [[2, -1], [1, -5]] },
    chest: { l: [[0, 4], [2, 6]], r: [[0, 4], [-2, 6]] }
  };

  function drawArm(sx, sy, pts, pal) {
    const [e, h] = pts;
    const ex = sx + e[0], ey = sy + e[1];
    const hx = sx + h[0], hy = sy + h[1];
    seg(sx, sy, ex, ey, pal.c, pal.C);
    seg(ex, ey, hx, hy, pal.c, pal.C);
    rect(hx - 1, hy - 1, 3, 2, pal.s);
    px(hx - 1, hy, pal.S);
    px(hx, hy - 1, pal.l);
  }

  function eyesOf(x0, y0, who, o) {
    const girl = who === "girl";
    const ey = y0 + (girl ? 5 : 6);
    if (o.shades) {
      rect(x0 + 6, ey, 6, 2, "#141018");
      px(x0 + 6, ey, "#8faed0");
      px(x0 + 10, ey, "#8faed0");
      return;
    }
    if (o.eyes === "none") return;
    if (o.eyes === "shut" || o.blink) {
      rect(x0 + 6, ey + 1, 2, 1, "#3d2b2c");
      rect(x0 + 10, ey + 1, 2, 1, "#3d2b2c");
      return;
    }
    const look = o.look || "front";
    const dx = look === "left" ? 0 : 1;
    for (const ex of [x0 + 6, x0 + 10]) {
      rect(ex, ey, 2, 2, girl ? "#33253f" : "#241610");
      px(ex + dx, ey + (look === "up" ? 0 : 1), "#120c14");
      px(ex, ey, "#fff6e6");
    }
  }

  function faceOf(x0, y0, who, o) {
    eyesOf(x0, y0, who, o);
    const girl = who === "girl";
    const my = y0 + (girl ? 8 : 9);
    px(x0 + 9, my - 1, girl ? "#dfb497" : "#9a5a37");
    px(x0 + 12, my, girl ? "#dfb497" : "#9a5a37");
    if (o.talk) rect(x0 + 7, my, 3, 1, "#6d3138");
    else px(x0 + 8, my, girl ? "#a05a54" : "#6a3327");
  }

  function hairOf(x0, y0, who, o) {
    if (who !== "girl") return;
    const sway = o.wind ? Math.round(Math.sin((o.t || 0) * 0.14) * 1) : 0;
    rect(x0 + 4, y0 + 9, 1, 6, GPAL.h);
    rect(x0 + 5, y0 + 13, 1, 2 + sway, GPAL.h);
    rect(x0 + 13, y0 + 9, 1, 6, GPAL.H);
    rect(x0 + 12, y0 + 13, 1, 2 - sway, GPAL.h);
    px(x0 + 5, y0 + 15 + sway, GPAL.S);
  }

  function scarfTail(x0, y0, o) {
    const t = o.t || 0;
    const k = o.wind ? 2 : 1;
    const s = Math.round(Math.sin(t * 0.12) * k);
    rect(x0 + 10, y0 + 12, 3, 2, GPAL.r);
    rect(x0 + 12, y0 + 13 + s, 3, 2, GPAL.r);
    px(x0 + 14, y0 + 14 + s, GPAL.R);
    if (o.wind) rect(x0 + 14, y0 + 12 + s, 2, 1, GPAL.r);
  }

  function sitLegs(x0, y0, pal, feetY) {
    const hy = y0 + 26;
    rect(x0 + 3, hy, 12, 3, pal.t);
    rect(x0 + 3, hy, 12, 1, pal.d);
    rect(x0 + 13, hy + 1, 4, Math.max(2, feetY - hy - 2), pal.t);
    rect(x0 + 12, feetY - 2, 6, 2, pal.b);
  }

  function figure(who, cx, gy, o = {}) {
    const pal = who === "girl" ? GPAL : BPAL;
    const grid = who === "girl" ? GIRL : BOY;
    const sit = o.pose === "sit";
    const x0 = Math.round(cx) - 9;
    const y0 = Math.round(gy) - (sit ? 27 : 36) - (o.lift || 0) + (o.dip || 0) + (o.bob || 0);
    const sy = y0 + (sit ? 12 : (who === "girl" ? 16 : 15));
    const pose = POSES[o.arms || "down"] || POSES.down;
    if (o.shadow !== false) groundShadow(Math.round(cx), Math.round(gy) + 1, sit ? 10 : 8, 3);

    drawArm(x0 + 2, sy, pose.l, pal);
    stamp(grid, x0, y0, pal, sit ? 26 : undefined);
    if (sit) sitLegs(x0, y0, pal, o.feet === undefined ? Math.round(gy) + 12 : o.feet);
    faceOf(x0, y0, who, o);
    drawArm(x0 + 15, sy, pose.r, pal);
    if (who === "girl") scarfTail(x0, y0, o);
    hairOf(x0, y0, who, o);
    if (o.rim !== false) rimOf(grid, x0, y0, 21, ENV.rim, o.rimSide || 1);
  }

  const girl = (cx, gy, o) => figure("girl", cx, gy, o);
  const boy = (cx, gy, o) => figure("boy", cx, gy, o);

  // Supine, head to the left, one knee up.
  function lying(who, x, gy, t) {
    const pal = who === "girl" ? GPAL : BPAL;
    const girl = who === "girl";
    groundShadow(x + 13, gy + 1, 16, 2);
    const y = gy - 1;
    // legs, feet crossed
    rect(x + 14, y - 4, 12, 4, pal.t);
    rect(x + 14, y - 4, 12, 1, pal.c);
    rect(x + 25, y - 5, 4, 4, pal.b);
    rect(x + 25, y - 5, 4, 1, pal.B);
    rect(x + 24, y - 2, 5, 2, pal.b);
    // torso
    rect(x + 6, y - 6, 9, 5, pal.c);
    rect(x + 6, y - 6, 9, 1, pal.C);
    rect(x + 6, y - 1, 9, 1, pal.d);
    // head, resting to the side
    rect(x, y - 8, 7, 6, pal.s);
    rect(x, y - 9, 8, 2, pal.h);
    rect(x - 1, y - 7, 1, 5, pal.h);
    rect(x + 6, y - 8, 2, 4, pal.h);
    px(x + 3, y - 6, "#3d2b2c"); px(x + 4, y - 6, "#3d2b2c");
    px(x + 5, y - 4, girl ? "#a05a54" : "#6a3327");
    // arm under the head
    rect(x + 1, y - 2, 4, 2, pal.c);
    rect(x + 1, y - 2, 4, 1, pal.C);
    // scarf, if any, bunched at the shoulder
    if (girl) { rect(x + 7, y - 6, 3, 2, pal.r); rect(x + 9, y - 5, 2, 2, pal.R); }
    else px(x + 8, y - 4, pal.r);
    if (t % 44 < 3) { px(x + 3, y - 6, pal.s); px(x + 4, y - 6, pal.s); }
  }

  // -------------------------------------------------------------------------
  // THE 25 SCENES
  // -------------------------------------------------------------------------
  const GX = 34;
  const BX = 94;

  const SCENES = {
    // 0 - before December: snow, a street lamp, a clock that will not hurry.
    0(t) {
      open({
        sky: ["#04060f", "#081226", "#122135"],
        far: "#081120", ground: "#070c14", floor: "#101927",
        rim: "#ffd7a6", glow: "#ffb066"
      });
      stars(t, 28, 44);
      disc(108, 13, 6, "#dbe4f0");
      disc(105, 12, 5, ENV.sky[1]);
      glow(108, 13, 20, "#9cc0f0", 0.16);
      blur(0.6, () => city(52, ENV.far, t, "#3d5574"));
      rect(10, 30, 16, 33, "#0a1424");
      rect(10, 30, 16, 1, "#2a3d55");
      rect(12, 33, 12, 1, "#1a2a3d");
      disc(18, 24, 7, "#0b1626");
      ring(18, 24, 6, "#4d6a86");
      px(18, 19, "#c8d6e6");
      const a = t * 0.07;
      line(18, 24, 18 + Math.cos(a) * 4, 24 + Math.sin(a) * 4, "#e6eef8");
      line(18, 24, 18, 20, "#9db2c9");
      floorPlane(54, "#0b1420", "#22334a");
      // lamp
      rect(116, 26, 2, 40, "#0a121e");
      rect(112, 24, 10, 3, "#16233a");
      glow(117, 27, 24, ENV.glow, 0.32);
      rect(115, 27, 4, 2, "#ffe9c4");
      glow(117, 66, 24, ENV.glow, 0.18);
      // crate
      rect(18, 52, 20, 14, "#1a2130");
      rect(18, 52, 20, 2, "#2d3a4f");
      rect(18, 60, 20, 1, "#0f1622");
      snow(t, 20);
      girl(GX, GROUND, { t, arms: "bend", look: t % 140 < 80 ? "up" : "right", wind: true });
      boy(88, 52, { pose: "sit", feet: 66, t, arms: "bend", look: "up" });
      if (t % 34 < 11) {
        for (let i = 0; i < 4; i++) px(90 + i, 33 - i - (t % 4), "#b7c8da");
      }
      if (t % 70 < 3) rect(112, 24, 10, 3, "#243349");
      vignette(0.48);
    },

    // 1 - the archive draws itself, one line at a time.
    1(t) {
      open({
        sky: ["#efe5c8", "#e6d7b4", "#d3c096"],
        far: "#b9a67e", ground: "#d8c8a4", floor: "#c6b28a",
        rim: "#fff8e6", glow: "#ffe4a8", accent: "#a8352a", ink: "#3a2c1c"
      });
      for (let i = 0; i < 300; i++) {
        px((i * 53 + 11) % W, (i * 29 + 7) % H, i % 5 ? "#ddcfae" : "#f6eeda");
      }
      rect(0, 0, 9, H, "rgba(80,60,30,0.10)");
      rect(9, 0, 1, H, "rgba(80,60,30,0.18)");
      const cyc = t % 250;
      const p = Math.min(1, cyc / 120);
      const penX = 10 + Math.round(p * (W - 18));
      rect(10, 56, penX - 10, 1, "#3a2c1c");
      for (let x = 22; x < Math.min(penX, 86); x++) {
        const d = (x - 54) / 26;
        const hh = Math.round(Math.sqrt(Math.max(0, 1 - d * d)) * 10);
        rect(x, 56 - hh, 1, hh, "#8d7752");
      }
      if (penX > 116) disc(112, 24, 5, "#c08a3e");
      const step = Math.floor(t / 3) % 2;
      if (penX > GX) girl(GX, 66, { t, arms: cyc > 150 ? "wave" : "down", look: "right", bob: step, rim: false });
      if (penX > BX) boy(BX, 66, { t, arms: cyc > 170 ? "waveL" : "down", look: "left", bob: step, rim: false });
      if (cyc > 190) {
        glyph("0", 100, 12, 2, "#a8352a");
        glyph("1", 108, 12, 2, "#a8352a");
      }
      // the nib
      rect(penX, 54, 3, 3, "#3a2c1c");
      px(penX + 1, 53, "#3a2c1c");
      px(penX + 2, 52, "#a8352a");
      vignette(0.22);
    },

    // 2 - launch: ignition shake, dust, a countdown nobody asked for.
    2(t) {
      open({
        sky: ["#050a18", "#0c1830", "#1d3149"],
        far: "#091120", ground: "#080d16", floor: "#111a28",
        rim: "#ffd2a2", glow: "#ff9b4e"
      });
      stars(t, 26, 48);
      const cyc = t % 160;
      const ignite = cyc > 70;
      const lift = ignite ? Math.min(40, (cyc - 70) * 0.7) : 0;
      const sh = ignite && cyc < 110 ? (cyc % 2 ? 1 : -1) : 0;
      blur(0.8, () => city(56, ENV.far, t, "#33496a"));
      ctx.save();
      ctx.translate(sh, sh ? 1 : 0);
      // gantry
      rect(104, 18, 2, 34, "#20303f");
      rect(96, 18, 10, 2, "#20303f");
      // rocket
      const rx = 100, ry = 34 - lift;
      rect(rx, ry, 7, 18, "#d8dbe4");
      rect(rx + 5, ry, 2, 18, "#9aa3b2");
      rect(rx + 1, ry - 3, 5, 3, "#c23a34");
      rect(rx, ry, 1, 18, "#f2f2f6");
      rect(rx - 1, ry + 14, 2, 5, "#c23a34");
      rect(rx + 7, ry + 14, 2, 5, "#c23a34");
      rect(rx + 2, ry + 6, 3, 2, "#31455c");
      if (!ignite) rect(rx + 2, ry + 18, 3, 3, "#5b6471");
      else {
        const fl = 4 + ((t * 3) % 5);
        rect(rx + 1, ry + 18, 5, fl, "#ffb45c");
        rect(rx + 2, ry + 18, 3, fl + 3, "#ffe6a8");
        glow(rx + 4, ry + 22, 26, "#ffa24e", 0.5);
      }
      ctx.restore();
      floorPlane(58, "#0a111d", "#26374c");
      if (ignite && cyc < 120) {
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7;
          px(104 - 10 - Math.cos(a) * (cyc - 70) * 0.4, 60 - Math.sin(a) * 6, "#8fa2b8");
        }
      }
      // countdown
      for (let i = 0; i < 3; i++) {
        const k = 3 - i;
        if (cyc < 20 + i * 20) { glyph(String(k + 1), 52, 10, 2, i === 2 ? "#e2543e" : "#7d93ad"); break; }
      }
      girl(22, GROUND, { t, arms: "ears", look: "right", wind: true, dip: ignite ? 1 : 0 });
      boy(66, GROUND, { t, arms: "ears", look: "right", dip: ignite ? 1 : 0 });
      if (ignite) glow(100, 56, 40, "#ff9b4e", 0.22);
      vignette(0.5);
    },

    // 3 - a flower grows on the archive floor and bonks her on the head.
    3(t) {
      open({
        sky: ["#20203c", "#4a3450", "#a5625c"],
        far: "#3a2c42", ground: "#2b2438", floor: "#3b3046",
        rim: "#ffd0a8", glow: "#ff9e64"
      });
      disc(104, 20, 9, "#f0a267");
      glow(104, 20, 28, "#ffb070", 0.28);
      hill(52, 6, "#2d2540", 20);
      hill(58, 4, "#231d34", 70);
      floorPlane(62, "#241d31", "#3b3046");
      for (let i = 0; i < 26; i++) {
        const x = (i * 19 + 3) % W;
        const h = 3 + ((i * 7) % 6);
        rect(x, 66 - h, 1, h, "#171226");
      }
      const cyc = t % 260;
      const grow = Math.min(1, cyc / 90);
      const bonk = cyc > 116 && cyc < 176;
      const bx = 50;
      const stemH = Math.round(3 + grow * 37);
      const sway = Math.round(Math.sin(t * 0.1) * 1);
      const hx = bx + sway - (bonk ? 10 : 1);
      const hy = 66 - stemH;
      line(bx, 66, bx + sway, hy + 6, "#6b8a5a");
      line(bx + sway, hy + 6, hx, hy, "#6b8a5a");
      if (grow > 0.3) {
        px(bx + 2, 66 - Math.round(stemH * 0.35), "#7fa06a");
        px(bx + 3, 66 - Math.round(stemH * 0.35) - 1, "#7fa06a");
        px(bx - 2, 66 - Math.round(stemH * 0.55), "#5d7a4f");
      }
      if (grow > 0.85) {
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + t * 0.04;
          disc(hx + Math.cos(a) * 4, hy + Math.sin(a) * 3, 2, i % 2 ? "#e8d9c0" : "#d9c6a8");
        }
        disc(hx, hy, 2, "#e2543e");
      }
      girl(GX, GROUND, {
        t, arms: bonk ? "ears" : "down", eyes: bonk ? "shut" : "open",
        look: "right", dip: bonk ? 1 : 0, wind: true
      });
      boy(BX, GROUND, {
        t, arms: bonk ? "pointL" : "down", look: "left", talk: bonk
      });
      if (bonk && cyc < 132) {
        for (let i = 0; i < 3; i++) px(35 + i * 5, 30 - (i % 2) * 3, "#e2543e");
        px(44, 27, "#f7e4c0");
      }
      motes(t, 14, "#f5c98a", 30, 64);
      vignette(0.4);
    },

    // 4 - corridor test: wallpaper scrolling, then the lights die.
    4(t) {
      open({
        sky: ["#0a1216", "#0d161b", "#101a20"],
        far: "#0a1216", ground: "#0c1418", floor: "#152026",
        rim: "#cfe6c9", glow: "#d9f0c4"
      });
      const scroll = Math.floor(t * 1.4);
      const drop = t % 170;
      const blackout = drop > 132 && drop < 148;
      const flick = drop > 122 && drop <= 132 && (t % 4 < 2);
      // walls
      rect(0, 8, W, 48, "#17231f");
      for (let i = 0; i < 16; i++) {
        const x = ((i * 12 - scroll) % (W + 40) + (W + 40)) % (W + 40) - 12;
        rect(x, 8, 4, 34, "#1d2b26");
        rect(x + 6, 8, 1, 34, "#131d19");
      }
      rect(0, 42, W, 2, "#0f1814");
      rect(0, 44, W, 14, "#101a16");
      // ceiling tubes
      const on = !blackout && !flick && (t % 44 < 26 || (t % 44 > 30 && t % 44 < 36));
      for (let i = 0; i < 2; i++) {
        rect(18 + i * 58, 12, 20, 2, on ? "#e8f6d8" : "#20302a");
        if (on) glow(28 + i * 58, 13, 26, "#d9f0c4", 0.24);
      }
      // door at the end
      rect(54, 22, 20, 40, "#0d1714");
      rect(56, 24, 16, 38, "#16241d");
      rect(62, 30, 4, 10, "#0b1310");
      rect(58, 8, 12, 3, "#2c4436");
      // floor seams
      rect(0, 58, W, 1, "#1b2a22");
      for (let i = 0; i < 6; i++) {
        const x = ((i * 22 - scroll * 2) % 132 + 132) % 132 - 4;
        line(x, 58, x - 3, H, "#182620");
      }
      if (blackout) {
        rect(0, 0, W, H, "#060a08");
        px(26, 40, "#e9f5d8"); px(31, 40, "#e9f5d8");
        px(88, 40, "#e9f5d8"); px(93, 40, "#e9f5d8");
        rect(96, 26, 8, 5, "#c8323c");
        px(98, 29, "#ff8a7a");
        rect(0, 0, W, H, "rgba(6,10,8,0.35)");
      } else {
        const bob = Math.floor(t / 2) % 2;
        girl(34, GROUND, { t, arms: "down", bob: bob, look: "right", wind: true, rimSide: -1 });
        boy(90, GROUND, { t, arms: "down", bob: 1 - bob, look: "right", rimSide: -1 });
      }
      vignette(0.55);
    },

    // 5 - the token hovers, and dodges every hand that reaches for it.
    5(t) {
      open({
        sky: ["#0b0c14", "#131426", "#1c2032"],
        far: "#0d0e18", ground: "#0c0d15", floor: "#151726",
        rim: "#ffe0ae", glow: "#ffc46e"
      });
      rect(0, 0, W, H, "#0b0c14");
      // vault wall
      for (let i = 0; i < 7; i++) rect(8 + i * 18, 6, 1, 58, "#161828");
      rect(4, 6, 120, 2, "#20233a");
      floorPlane(60, "#101322", "#232840");
      beam(64, 4, 7, 56, 34, ENV.glow, 0.13);
      glow(64, 48, 30, ENV.glow, 0.18);
      // plinth
      rect(48, 46, 32, 16, "#1d2136");
      rect(48, 46, 32, 2, "#313753");
      rect(52, 50, 24, 2, "#141728");
      const cyc = t % 120;
      const hide = cyc > 62 && cyc < 92;
      const bob = Math.round(Math.sin(t * 0.16));
      const tx = 64, ty = 34 + bob;
      if (!hide) {
        const spin = Math.abs(Math.cos(t * 0.14));
        const hw = Math.max(1, Math.round(5 * spin));
        for (let dy = -5; dy <= 5; dy++) {
          const wdt = Math.round(hw * (1 - Math.abs(dy) / 7));
          rect(tx - wdt, ty + dy, wdt * 2 + 1, 1, dy % 3 ? "#d8a848" : "#f4d488");
        }
        rect(tx - 1, ty - 3, 2, 6, "#c23a34");
        if (spin > 0.7) px(tx - 3, ty - 3, "#fff0c4");
        glow(tx, ty, 14, "#ffd27a", 0.3);
      } else {
        px(tx + 4, 42, "#f4d488");
        px(tx + 5, 41, "#f4d488");
      }
      girl(28, GROUND, { t, arms: "pointR", look: "right", wind: true });
      boy(88, GROUND, { t, arms: hide ? "bend" : "down", look: "left" });
      motes(t, 12, "#6f7690", 20, 58);
      vignette(0.55);
    },

    // 6 - a poem typed on a pinned sheet, one line crossed out.
    6(t) {
      open({
        sky: ["#1a1410", "#2a1d15", "#3a2a1c"],
        far: "#241a13", ground: "#1a120e", floor: "#2b1f16",
        rim: "#ffdba4", glow: "#ffb263"
      });
      rect(0, 0, W, H, "#1d1510");
      for (let i = 0; i < 5; i++) rect(0, 8 + i * 15, W, 1, "#241a13");
      floorPlane(58, "#1a120d", "#33251a");
      // sheet
      rect(40, 8, 50, 50, "#e6dcc2");
      rect(40, 8, 50, 1, "#fff8e4");
      rect(88, 8, 2, 50, "#b9ab8c");
      rect(40, 56, 50, 2, "#8c7f63");
      px(64, 6, "#c23a34");
      px(65, 6, "#c23a34");
      const typed = Math.min(8, Math.floor((t % 180) / 6) + 1);
      let lastW = 0;
      for (let i = 0; i < typed; i++) {
        const w = 30 - (i % 4) * 6;
        lastW = w;
        rect(45, 14 + i * 5, w, 1, "#3a2e20");
      }
      if (t % 4 < 2) px(45 + lastW, 14 + (typed - 1) * 5, "#a8352a");
      if (typed >= 6 && t % 90 > 40) {
        rect(45, 19, 26, 1, "#a8352a");
        px(43, 19, "#a8352a");
        px(72, 19, "#a8352a");
      }
      // lamp
      rect(108, 20, 2, 30, "#3a2a1c");
      rect(100, 18, 16, 3, "#4a3524");
      glow(108, 22, 26, ENV.glow, 0.36);
      // paper plane
      const px1 = 12 + ((t * 1.6) % 150);
      const py1 = 30 - Math.sin(t * 0.08) * 6;
      if (px1 < 46) {
        rect(px1, py1, 6, 2, "#efe6ce");
        px(px1 + 5, py1 + 2, "#c9b998");
      }
      girl(28, 66, { t, arms: "bend", sit: false, dip: 1, look: "right", wind: true, rimSide: -1 });
      boy(78, 66, { t, arms: "bend", look: "left", rimSide: -1 });
      motes(t, 10, "#e8c08a", 24, 60);
      vignette(0.5);
    },

    // 7 - zero gravity, and a galaxy turning very slowly behind them.
    7(t) {
      open({
        sky: ["#04050f", "#0a0d24", "#151a3a"],
        far: "#0b0f26", ground: "#060814", floor: "#0b0f22",
        rim: "#c9b6ff", glow: "#8f7bff"
      });
      rect(0, 0, W, H, "#04050f");
      for (let i = 0; i < 150; i++) {
        const u = i / 150;
        const a = u * 9 + t * 0.006;
        const r = 3 + u * 30;
        const x = 66 + Math.cos(a) * r * 1.35;
        const y = 30 + Math.sin(a) * r * 0.5;
        px(x, y, i % 17 === 0 ? "#ffd9a0" : (i % 5 ? "#8f8fc8" : "#3d3f70"));
      }
      disc(66, 30, 4, "#f4e3c2");
      disc(66, 30, 2, "#fff8e6");
      glow(66, 30, 26, "#d9c2ff", 0.22);
      blur(0.8, () => {
        for (let i = 0; i < 40; i++) {
          px((i * 53) % W, (i * 31) % 52, "#2a2d55");
        }
      });
      const drift = Math.sin(t * 0.07) * 2;
      girl(30, GROUND, { t, arms: "up", lift: 16 + drift, look: "right", wind: true, shadow: false });
      boy(94, GROUND, { t, arms: "up", lift: 12 - drift, look: "left", eyes: "shut", shadow: false });
      // tethers
      line(30, 46 + drift, 26, 78, "#5c4f8f");
      line(94, 50 - drift, 98, 78, "#5c4f8f");
      if (t % 120 < 6) glow(66, 30, 40, "#fff0d0", 0.22);
      vignette(0.42);
    },

    // 8 - rooftop: the telescope follows the moon, a satellite crosses.
    8(t) {
      open({
        sky: ["#050a18", "#0a1730", "#17304c"],
        far: "#08101f", ground: "#0b1119", floor: "#151d29",
        rim: "#ffe0b0", glow: "#ffbe78"
      });
      stars(t, 34, 52);
      // city far below
      blur(1.1, () => city(48, "#0a1220", t, "#3f5a7c"));
      disc(92, 14, 8, "#e8ecf4");
      px(89, 12, "#c8cfe0"); px(95, 16, "#c8cfdd"); px(93, 9, "#d8dfea");
      glow(92, 14, 26, "#bcd4f0", 0.2);
      const sat = (t * 2.2) % 150 - 10;
      if (sat < 90) {
        px(sat, 20 + Math.sin(t * 0.05) * 3, "#ffd9a0");
        if (t % 20 < 10) glow(sat, 20, 6, "#ffd9a0", 0.5);
      }
      // roof
      rect(-2, 58, W + 4, 24, "#131a23");
      rect(-2, 58, W + 4, 1, "#39465a");
      for (let i = 0; i < 12; i++) rect(2 + i * 11, 60, 1, 20, "#1b2430");
      // railing
      rect(-2, 54, W + 4, 1, "#2b3748");
      for (let i = 0; i < 7; i++) rect(6 + i * 20, 54, 1, 5, "#2b3748");
      // telescope
      const mx = 92, my = 14;
      const px0 = 48, py0 = 50;
      const ang = Math.atan2(my - py0, mx - px0);
      const ex = px0 + Math.cos(ang) * 18, ey = py0 + Math.sin(ang) * 18;
      line(px0, py0, ex, ey, "#8a97a8");
      line(px0 - 1, py0 + 1, ex, ey + 1, "#5a6676");
      rect(ex - 2, ey - 2, 5, 4, "#c9d2e0");
      line(px0, py0, px0 - 7, 58, "#39465a");
      line(px0, py0, px0 + 7, 58, "#39465a");
      line(px0, py0, px0, 58, "#39465a");
      girl(30, 58, { t, arms: "reachR", dip: 1, look: "up", wind: true, rimSide: -1 });
      boy(110, 58, { t, arms: "pointL", look: "up", rimSide: -1 });
      vignette(0.46);
    },

    // 9 - the planet turns; the dark side slowly lights up.
    9(t) {
      open({
        sky: ["#030611", "#071022", "#0e1c33"],
        far: "#060d1b", ground: "#050a12", floor: "#0a1420",
        rim: "#a8c8ff", glow: "#6f9fe0"
      });
      rect(0, 0, W, H, "#030611");
      stars(t, 46, 60);
      const cx = 26, cy = 112, r = 68;
      disc(cx, cy, r + 3, "#2a4a6e");
      disc(cx, cy, r, "#1b3556");
      disc(cx - 6, cy - 8, r - 5, "#26507c");
      disc(cx - 12, cy - 16, r - 16, "#2f6193");
      glow(cx - 18, cy - 44, 62, "#8fc0f0", 0.22);
      for (let a = -2.5; a < -0.55; a += 0.012) {
        px(cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), "#9ccaf4");
        px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#cfe6ff");
      }
      // continents
      rect(cx - 26, 52, 24, 7, "#3f7767");
      rect(cx + 2, 50, 20, 6, "#386c5e");
      rect(cx + 16, 60, 22, 8, "#33635a");
      rect(cx - 14, 64, 18, 6, "#3a6f60");
      rect(cx - 4, 56, 10, 4, "#437e6c");
      // city lights on the night side
      for (let i = 0; i < 46; i++) {
        const lx = cx + 16 + ((i * 13) % 44);
        const ly = 52 + ((i * 7) % 22);
        if (((t >> 3) + i) % 11 < 8) px(lx, ly, "#ffd08a");
      }
      // foreground ledge
      rect(70, 56, 54, 3, "#1a2434");
      rect(70, 56, 54, 1, "#3d5372");
      rect(70, 59, 54, 1, "rgba(0,0,0,0.55)");
      rect(76, 60, 3, 6, "#141c28");
      rect(114, 60, 3, 6, "#141c28");
      girl(84, 56, { t, arms: "down", look: "left", wind: true, rimSide: -1 });
      boy(110, 56, { t, arms: "bend", look: "left", rimSide: -1 });
      motes(t, 10, "#7f9cc0", 30, 60);
      vignette(0.4);
    },

    // 10 - a rock adrift in the archive's nebula, and a question overhead.
    10(t) {
      open({
        sky: ["#070a1a", "#111634", "#232a4e"],
        far: "#0b1026", ground: "#0a0e1e", floor: "#141a30",
        rim: "#ffd8a8", glow: "#8f7bd8"
      });
      rect(0, 0, W, H, "#070a1a");
      stars(t, 46, 66);
      glow(24, 18, 40, "#5a4a9a", 0.3);
      glow(104, 30, 34, "#2f6a8a", 0.2);
      blur(0.8, () => {
        for (let i = 0; i < 30; i++) px((i * 41) % W, (i * 27) % 58, "#2a2f58");
      });
      // floating rock
      const rx = 64, top = 52;
      for (let i = -34; i <= 34; i++) {
        const k = 1 - (i / 34) ** 2;
        const yTop = top - Math.round(4 + 5 * k);
        const yBot = top + Math.round(6 + 16 * k);
        rect(rx + i, yTop, 1, yBot - yTop, "#2b2d44");
        if (i % 3 === 0) px(rx + i, yTop + 2, "#353851");
        if (i % 5 === 0) px(rx + i, yTop + 4 + (i % 7), "#232538");
      }
      for (let i = -28; i <= 28; i++) {
        const k = 1 - (i / 28) ** 2;
        rect(rx + i, top - Math.round(5 + 4 * k), 1, 2, "#565a7e");
      }
      for (let i = 0; i < 15; i++) px(rx - 24 + i * 3, top - Math.round(7 + (i % 2)), "#4d7060");
      glow(rx, top + 18, 34, ENV.glow, 0.14);
      // question mark: it breathes, and changes its mind about the colour
      const bob = Math.round(Math.sin(t * 0.1) * 2);
      const qx = 57, qy = 8 + bob;
      rect(qx, qy, 9, 2, t % 40 < 20 ? "#f0d2a8" : "#e2543e");
      rect(qx + 7, qy + 2, 2, 4, t % 40 < 20 ? "#f0d2a8" : "#e2543e");
      rect(qx + 5, qy + 5, 4, 2, t % 40 < 20 ? "#f0d2a8" : "#e2543e");
      rect(qx + 4, qy + 6, 2, 4, t % 40 < 20 ? "#f0d2a8" : "#e2543e");
      rect(qx + 4, qy + 13, 2, 2, "#e2543e");
      girl(38, 46, { t, pose: "sit", feet: 60, arms: "bend", look: "up", wind: true });
      boy(90, 46, { t, pose: "sit", feet: 60, arms: "bend", look: "up" });
      motes(t, 12, "#8f9ac4", 26, 58);
      vignette(0.44);
    },

    // 11 - otsukare summer: heat shimmer, then an absurd cloudburst.
    11(t) {
      open({
        sky: ["#f3d9a4", "#f0c184", "#e8a06e"],
        far: "#c98a62", ground: "#c98a62", floor: "#b8805c",
        rim: "#fff0cc", glow: "#ffd28a", accent: "#c23a34", ink: "#4a2a1e"
      });
      disc(104, 18, 11, "#fff2ce");
      glow(104, 18, 40, "#ffe6a8", 0.4);
      for (let i = 0; i < 26; i++) {
        const y = 26 + i * 2;
        const x = (Math.sin(t * 0.05 + i) * 4 + i * 13) % W;
        rect(x, y, 7, 1, "rgba(255,240,200,0.5)");
      }
      // sea
      rect(0, 46, W, 20, "#7f9c9a");
      rect(0, 46, W, 1, "#a8c2ba");
      for (let i = 0; i < 12; i++) {
        const y = 48 + i * 2;
        rect((i * 13 + Math.round(t * 0.4)) % W, y, 9, 1, "#93b0aa");
      }
      // sand
      floorPlane(62, "#d8a878", "#b98356");
      // parasol
      rect(61, 30, 2, 36, "#8a6a48");
      for (let x = -14; x <= 14; x++) {
        const h = Math.round(Math.sqrt(Math.max(0, 196 - x * x)) * 0.55);
        rect(62 + x, 30 - h, 1, h, (Math.abs(x) % 6 < 3) ? "#e8e0c8" : "#c8443c");
      }
      rect(48, 29, 28, 1, "#a83a30");
      // drinks
      rect(46, 56, 4, 6, "#e8e4d0");
      rect(47, 55, 1, 2, "#c8443c");
      rect(52, 57, 4, 5, "#e8e4d0");
      px(53, 55, "#c8443c");
      const cyc = t % 240;
      const shower = cyc > 150 && cyc < 210;
      if (shower) {
        rain(t, 50);
        rect(0, 0, W, H, "rgba(60,70,80,0.18)");
      }
      girl(20, GROUND, {
        t, arms: shower ? "ears" : "pointR", shades: !shower, look: "right", wind: true, rim: false
      });
      boy(78, GROUND, {
        t, arms: shower ? "ears" : "down", shades: !shower, look: "left",
        lift: !shower && t % 28 < 14 ? 1 : 0, rim: false
      });
      if (shower && cyc > 214) motes(t, 14, "#f0e8d0", 40, 62);
      vignette(0.3);
    },

    // 12 - the aura incident. At its peak the whole print flips.
    12(t) {
      open({
        sky: ["#0a0d1c", "#131a30", "#1e2a44"],
        far: "#0c1322", ground: "#0a1018", floor: "#141c2a",
        rim: "#ffe0b0", glow: "#ffcf8a"
      });
      stars(t, 18, 40);
      // schoolyard fence
      rect(-2, 40, W + 4, 1, "#39465a");
      for (let i = 0; i < 17; i++) rect(2 + i * 8, 40, 1, 26, "#2a3546");
      rect(-2, 50, W + 4, 1, "#2a3546");
      floorPlane(64, "#0e1622", "#26344a");
      rect(-2, 64, W + 4, 1, "#2c3a50");
      const pulse = (Math.sin(t * 0.18) + 1) / 2;
      for (let i = 0; i < 3; i++) {
        const r = 10 + ((t * 0.8 + i * 12) % 34);
        const a = 0.5 - r / 70;
        ring(GX, 44, r, `rgba(255,224,176,${Math.max(0, a)})`);
        ring(BX, 44, r, `rgba(255,224,176,${Math.max(0, a)})`);
      }
      for (let i = 0; i < 14; i++) {
        const y = 66 - ((t * 0.8 + i * 6) % 54);
        px(GX + Math.sin(i + t * 0.08) * 7, y, "#ffd2a0");
        px(BX + Math.cos(i + t * 0.07) * 7, y, "#ffd2a0");
      }
      girl(GX, GROUND, { t, arms: "down", eyes: "shut", wind: true, lift: pulse > 0.9 ? 1 : 0 });
      boy(BX, GROUND, { t, arms: "down", eyes: "shut", lift: pulse > 0.9 ? 1 : 0 });
      motes(t, 10, "#c9a878", 26, 62);
      if (pulse > 0.975) {
        ctx.globalCompositeOperation = "difference";
        rect(-2, -2, W + 4, H + 4, "#ffffff");
        ctx.globalCompositeOperation = "source-over";
      }
      vignette(0.5);
    },

    // 13 - the orrery: two little platforms, one star, a lot of track.
    13(t) {
      open({
        sky: ["#050711", "#0a0d20", "#141a30"],
        far: "#0a0e20", ground: "#070a14", floor: "#0c1120",
        rim: "#ffe0b8", glow: "#ffbf76"
      });
      rect(0, 0, W, H, "#050711");
      stars(t, 34, 64);
      // orbit tracks
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        px(64 + Math.cos(a) * 46, 44 + Math.sin(a) * 16, "#2c3350");
        px(64 + Math.cos(a) * 30, 44 + Math.sin(a) * 10, "#242a44");
      }
      const starX = 64, starY = 42;
      glow(starX, starY, 30, ENV.glow, 0.35);
      disc(starX, starY, 5, "#ffd9a0");
      disc(starX, starY, 3, "#fff6e0");
      const orbit = (phase, who) => {
        const a = t * 0.05 + phase;
        const x = 64 + Math.cos(a) * 46;
        const y = 44 + Math.sin(a) * 16;
        const behind = Math.sin(a) < 0;
        if (behind) return;
        rect(x - 8, y, 17, 3, "#2a3048");
        rect(x - 8, y, 17, 1, "#6f7c9c");
        glow(x, y + 2, 10, ENV.glow, 0.22);
        figure(who, x, y, { t, arms: "down", look: "down", shadow: false, rimSide: 1 });
      };
      // behind the star first
      const a1 = t * 0.05, a2 = t * 0.05 + Math.PI;
      [["girl", a1], ["boy", a2]].forEach(([who, a]) => {
        if (Math.sin(a) < 0) {
          const x = 64 + Math.cos(a) * 46, y = 44 + Math.sin(a) * 16;
          rect(x - 8, y, 17, 3, "#232940");
          rect(x - 8, y, 17, 1, "#4a5470");
          figure(who, x, y, { t, arms: "down", look: "up", shadow: false, rimSide: 1 });
        }
      });
      orbit(0, "girl");
      orbit(Math.PI, "boy");
      motes(t, 8, "#5a6488", 20, 64);
      vignette(0.46);
    },

    // 14 - ten years, ten candles, one gust of wind.
    14(t) {
      open({
        sky: ["#1b1109", "#2c1a0e", "#3d2414"],
        far: "#241509", ground: "#1a1009", floor: "#2b1a10",
        rim: "#ffd8a0", glow: "#ffae5c"
      });
      rect(0, 0, W, H, "#1e1209");
      for (let i = 0; i < 4; i++) rect(0, 12 + i * 14, W, 1, "#2a1a0e");
      floorPlane(60, "#1a1009", "#3a2416");
      // bunting
      for (let i = 0; i < 14; i++) {
        const x = 4 + i * 9;
        const y = 8 + Math.round(Math.sin(i * 0.7) * 3);
        rect(x, y, 6, 1, "#3d2a18");
        rect(x + 1, y + 1, 4, 3, i % 3 === 0 ? "#c23a34" : "#8a6a3a");
      }
      // table
      rect(28, 56, 72, 4, "#4a3320");
      rect(28, 60, 72, 1, "#241708");
      rect(34, 60, 4, 6, "#33220f");
      rect(90, 60, 4, 6, "#33220f");
      // cake
      const cx = 64;
      rect(cx - 15, 44, 30, 12, "#e8dcc0");
      rect(cx - 15, 44, 30, 2, "#fff4dc");
      rect(cx - 15, 50, 30, 2, "#c23a34");
      rect(cx - 15, 52, 30, 1, "#a02c28");
      rect(cx - 15, 51, 30, 1, "#8f5a3a");
      const cyc = t % 240;
      const lit = cyc < 150;
      for (let i = 0; i < 10; i++) {
        const x = cx - 13 + i * 3;
        rect(x, 39, 1, 5, i % 2 ? "#f0e4c8" : "#d8c8a8");
        if (lit) {
          px(x, 37, "#ffd27a");
          if (i % 2 === t % 2) px(x, 36, "#ff9a4e");
        }
      }
      if (lit) glow(cx, 38, 26, "#ffbe6a", 0.3);
      if (cyc >= 150 && cyc < 180) {
        for (let i = 0; i < 6; i++) {
          px(cx - 10 + i * 4, 34 - ((cyc - 150) >> 1), "#a89884");
          px(cx - 9 + i * 4, 33 - ((cyc - 150) >> 1), "#8a7a68");
        }
      }
      // stamped 10
      if (cyc > 180) {
        glyph("1", 102, 16, 2, "#c23a34");
        glyph("0", 110, 16, 2, "#c23a34");
        ring(108, 24, 11, "rgba(194,58,52,0.6)");
      }
      girl(24, GROUND, { t, arms: lit ? "bend" : "up", look: "right", wind: true });
      boy(104, GROUND, { t, arms: lit ? "bend" : "up", look: "left", eyes: lit ? "open" : "shut" });
      motes(t, 12, "#ffce8a", 30, 60);
      vignette(0.44);
    },

    // 15 - ASMR: a microphone the size of the frame, one perfect ring.
    15(t) {
      open({
        sky: ["#100c18", "#1a1428", "#241c36"],
        far: "#160f22", ground: "#120c1a", floor: "#1e1629",
        rim: "#e0c8ff", glow: "#b48aff"
      });
      rect(0, 0, W, H, "#120c18");
      for (let i = 0; i < 4; i++) rect(0, 16 + i * 14, W, 1, "#1a1324");
      // big microphone
      rect(74, 14, 22, 26, "#2a2136");
      rect(74, 14, 22, 2, "#463a58");
      for (let y = 17; y < 38; y += 3) for (let x = 76; x < 94; x += 3) px(x, y, "#191225");
      rect(82, 40, 5, 16, "#241c32");
      rect(74, 54, 21, 3, "#3a2e4c");
      // rings
      for (let i = 0; i < 4; i++) {
        const r = 6 + ((t * 1.1 + i * 9) % 34);
        ring(52, 40, r, `rgba(224,200,255,${Math.max(0, 0.5 - r / 80)})`);
      }
      const ping = t % 180;
      if (ping < 40) {
        const r = 4 + ping * 2;
        ring(52, 40, r, `rgba(255,230,200,${Math.max(0, 0.6 - ping / 60)})`);
      }
      floorPlane(62, "#150f1e", "#2a2038");
      girl(28, GROUND, { t, arms: "down", eyes: "shut", wind: true, rimSide: -1 });
      boy(94, GROUND, { t, arms: "down", eyes: "shut", rimSide: -1 });
      // headphones
      rect(27, 25, 3, 3, "#c9b8e8");
      rect(41, 25, 3, 3, "#c9b8e8");
      for (let i = 0; i < 3; i++) px(31 + i * 3, 23, "#c9b8e8");
      motes(t, 10, "#7a6a9a", 20, 60);
      vignette(0.55);
    },

    // 16 - the second poem is a shell game. The token cheats.
    16(t) {
      open({
        sky: ["#0c1018", "#141a24", "#1e2634"],
        far: "#0e131c", ground: "#0a0f15", floor: "#141b24",
        rim: "#ffe0b0", glow: "#ffbe78"
      });
      rect(0, 0, W, H, "#0d121a");
      rect(0, 8, W, 44, "#131a24");
      rect(0, 52, W, 28, "#0c1117");
      rect(0, 52, W, 1, "#2b3644");
      // hanging bulb
      rect(64, 0, 1, 14, "#2b3644");
      rect(61, 14, 7, 5, "#3a4353");
      glow(64, 18, 26, ENV.glow, 0.4);
      disc(64, 19, 2, "#ffe8bc");
      // barrel table
      rect(38, 48, 52, 18, "#4a3626");
      rect(38, 48, 52, 2, "#6a5038");
      for (let i = 0; i < 2; i++) rect(38, 54 + i * 8, 52, 1, "#2e2116");
      const cyc = t % 230;
      const shuffling = cyc > 70 && cyc < 160;
      const off = shuffling ? Math.round(Math.sin((cyc - 70) * 0.17) * 10) : 0;
      const xs = [50 + off, 64, 78 - off];
      const lift = cyc > 180 && cyc < 205;
      xs.forEach((x, i) => {
        const l = lift && i === 1 ? 4 : 0;
        rect(x - 6, 40 - l, 13, 2, "#3a4a5e");
        rect(x - 5, 42 - l, 11, 2, "#2c3a4c");
        rect(x - 4, 44 - l, 9, 2, "#243040");
        rect(x - 3, 46 - l, 7, 2, "#1c2634");
      });
      if (cyc < 65 || (lift)) px(64, 47, "#f4d488");
      if (lift) {
        px(64, 45, "#f4d488");
        glow(64, 45, 8, "#ffd27a", 0.4);
      }
      girl(20, GROUND, { t, arms: "bend", dip: 1, look: "right", wind: true });
      boy(108, GROUND, { t, arms: "bend", dip: 1, look: "left" });
      if (cyc > 205) {
        // the token makes a break for it
        const ex = 64 + (cyc - 205) * 0.6;
        const ey = 44 - Math.round(Math.abs(Math.sin((cyc - 205) * 0.3)) * 5);
        rect(ex, ey, 3, 3, "#f4d488");
        px(ex + 1, ey - 1, "#ffe8bc");
      }
      motes(t, 8, "#a08a62", 20, 50);
      vignette(0.5);
    },

    // 17 - the question mark gets up and leaves.
    17(t) {
      open({
        sky: ["#e9dec0", "#ded0ad", "#cbb990"],
        far: "#c2ae84", ground: "#d6c6a2", floor: "#c3b088",
        rim: "#fff8e4", glow: "#ffe6b4", accent: "#a8352a", ink: "#3a2c1c"
      });
      for (let i = 0; i < 220; i++) {
        px((i * 61 + 7) % W, (i * 37 + 11) % H, i % 4 ? "#ddcfae" : "#f4ecd8");
      }
      floorPlane(58, "#d2c19c", "#b5a37c");
      const cyc = t % 250;
      const crawl = cyc > 130;
      const qx = crawl ? 22 + Math.round((cyc - 130) * 0.34) : 52;
      const qy = 14 + (crawl ? Math.round(Math.abs(Math.sin(cyc * 0.4)) * -3) : Math.round(Math.sin(t * 0.1) * 2));
      const col = crawl && cyc % 22 < 11 ? "#a8352a" : "#3a2c1c";
      rect(qx, qy, 11, 3, col);
      rect(qx + 8, qy + 3, 3, 5, col);
      rect(qx + 5, qy + 7, 5, 2, col);
      rect(qx + 4, qy + 8, 2, 5, col);
      rect(qx + 4, qy + 16, 2, 2, col);
      if (crawl) {
        // little legs
        for (let i = 0; i < 4; i++) {
          const step = (Math.floor(cyc / 5) + i) % 2;
          rect(qx + 3 + i * 3, qy + 18 + step, 1, 3, col);
        }
        for (let i = 0; i < 3; i++) px(qx - 6 - i * 3, qy + 12 + (i % 2), "#a08c66");
      }
      if (!crawl) {
        for (let i = 0; i < 3; i++) px(48 + i * 5, 44, "#b8a480");
      }
      girl(36, GROUND, { t, arms: "pointR", look: "right", wind: true, rim: false });
      boy(96, GROUND, { t, arms: crawl ? "wave" : "bend", look: "left", rim: false });
      motes(t, 10, "#a89570", 30, 60);
      vignette(0.24);
    },

    // 18 - something enormous opens an eye behind the weather.
    18(t) {
      open({
        sky: ["#0a1020", "#152036", "#2a3a50"],
        far: "#101a2c", ground: "#0c1320", floor: "#161f2e",
        rim: "#ffe2b4", glow: "#ffca86"
      });
      stars(t, 14, 24);
      // clouds
      blur(1.2, () => {
        for (let i = 0; i < 7; i++) {
          const x = (i * 27 + t * 0.15) % 150 - 10;
          disc(x, 22 + (i % 3) * 5, 8 + (i % 2) * 4, "#1b2740");
        }
      });
      const cyc = t % 190;
      const closed = cyc > 160;
      const open01 = closed ? 0.06 : 0.62 + Math.sin(t * 0.08) * 0.1;
      const cx = 64, cy = 26;
      const look = Math.round(Math.sin(t * 0.045) * 5);
      for (let i = -24; i <= 24; i++) {
        const v = 1 - (i / 25) ** 2;
        const h = Math.round(10 * v * (open01 / 0.62));
        px(cx + i, cy - h, "#d8c8b0");
        px(cx + i, cy + h, "#8a7458");
        if (h > 2) rect(cx + i, cy - h, 1, h * 2, i % 3 ? "#c9b698" : "#dccdb4");
      }
      if (!closed) {
        disc(cx + look, cy, 8, "#2a3446");
        disc(cx + look, cy, 5, "#5a7890");
        disc(cx + look, cy, 3, "#0c1220");
        px(cx + look - 2, cy - 2, "#f4f8ff");
        px(cx + look + 2, cy + 2, "#e2543e");
      }
      hill(64, 5, "#131c2b", 30);
      girl(30, 70, { t, arms: closed ? "wave" : "down", look: "up", wind: true, rimSide: -1 });
      boy(98, 70, { t, arms: "down", look: "up", rimSide: -1 });
      motes(t, 10, "#f0c88a", 40, 68);
      vignette(0.5);
    },

    // 19 - the lost signal: tower, morse lamp, then a pulse down the wire.
    19(t) {
      open({
        sky: ["#050a12", "#0a1526", "#122238"],
        far: "#08111e", ground: "#070d16", floor: "#101a26",
        rim: "#ffd8a8", glow: "#ffb86e"
      });
      stars(t, 22, 34);
      hill(66, 7, "#0b1320", 10);
      // tower
      line(88, 16, 76, 66, "#3a4a5e");
      line(88, 16, 100, 66, "#2a3648");
      for (let i = 0; i < 7; i++) {
        const w = 2 + i * 2;
        rect(88 - w, 23 + i * 6, w * 2, 1, "#33445a");
      }
      const code = [1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1];
      const on = code[Math.floor(t / 5) % code.length];
      if (on) { px(88, 14, "#ff8a7a"); glow(88, 14, 10, "#ff8a7a", 0.5); }
      for (let i = 0; i < 3; i++) {
        const r = 7 + i * 5 + (t % 5);
        ring(88, 16, r, `rgba(255,216,168,${Math.max(0, 0.35 - i * 0.1)})`);
      }
      // wire down the hill to a radio
      line(88, 66, 50, 72, "#2a3648");
      rect(40, 64, 14, 10, "#1c2634");
      rect(40, 64, 14, 1, "#384a60");
      rect(43, 66, 8, 4, "#0c121c");
      const wave = t % 90 > 40;
      if (wave) {
        for (let x = 43; x < 51; x++) px(x, 68 + Math.round(Math.sin((x + t) * 0.9) * 1), "#7fd8b0");
      }
      if (t % 30 < 4) {
        for (let i = 0; i < 3; i++) rect(0, 10 + i * 3, W, 1, "rgba(255,255,255,0.05)");
      }
      girl(22, 70, { t, arms: "ears", look: "right", wind: true, rimSide: -1 });
      boy(66, 70, { t, arms: "bend", look: "right", rimSide: -1 });
      motes(t, 8, "#5f7a94", 30, 66);
      vignette(0.52);
    },

    // 20 - on their backs, and a star that comes all the way down.
    20(t) {
      open({
        sky: ["#03050e", "#080d1e", "#111a32"],
        far: "#070c18", ground: "#0a0e18", floor: "#111827",
        rim: "#c8d8ff", glow: "#9fbcff"
      });
      rect(0, 0, W, H, "#03050e");
      // galaxy band
      for (let i = 0; i < 220; i++) {
        const u = i / 220;
        const x = -10 + u * (W + 20);
        const y = 34 - u * 16 + Math.sin(u * 7 + t * 0.015) * 4;
        const j = ((i * 37) % 11) - 5;
        if ((t + i) % 9 < 7) {
          px(x, y + j * 0.5, i % 19 === 0 ? "#ffd9a0" : (i % 4 ? "#b8c4e8" : "#3f4a72"));
        }
      }
      glow(64, 26, 46, "#6f7fd0", 0.15);
      const s = (t * 3.2) % 230;
      if (s < 60) {
        const sx = 120 - s * 1.7, sy = 3 + s * 0.24;
        line(sx, sy, sx - 7, sy + 3, "#eef4ff");
      }
      // hill
      hill(64, 3, "#0c1220", 0);
      rect(-2, 66, W + 4, 16, "#080d16");
      rect(-2, 66, W + 4, 1, "#1d2a3e");
      lying("girl", 16, 66, t);
      lying("boy", 62, 66, t + 9);
      // fallen star landing between them
      const land = t % 260;
      if (land > 200) {
        const k = Math.min(1, (land - 200) / 20);
        const sx = 60, sy = 40 + k * 22;
        glow(sx, sy, 12 + (1 - k) * 10, "#ffe0a8", 0.5 * (1 - k * 0.4));
        px(sx, sy, "#fff8e4");
      }
      vignette(0.44);
    },

    // 21 - a flash, then the print develops and there they are.
    21(t) {
      open({
        sky: ["#0f0d14", "#181522", "#241f30"],
        far: "#14111c", ground: "#0d0b12", floor: "#1a1624",
        rim: "#ffe0b0", glow: "#ffc88a"
      });
      rect(0, 0, W, H, "#0f0d14");
      for (let i = 0; i < 4; i++) rect(0, 12 + i * 16, W, 1, "#171320");
      floorPlane(60, "#0d0b12", "#241f30");
      const cyc = t % 240;
      // camera on tripod
      rect(58, 30, 18, 12, "#1f2230");
      rect(58, 30, 18, 1, "#3a4056");
      disc(67, 36, 4, "#0a0d14");
      disc(67, 36, 3, "#2a3346");
      px(70, 34, "#8fb0d8");
      rect(64, 26, 6, 4, "#2a3040");
      px(72, 31, "#e2543e");
      line(62, 42, 56, 56, "#2a3040");
      line(72, 42, 78, 56, "#2a3040");
      line(67, 42, 67, 56, "#2a3040");
      girl(30, GROUND, { t, arms: "bend", look: "right", wind: true });
      boy(94, GROUND, { t, arms: "bend", look: "left" });
      if (cyc > 70 && cyc < 78) {
        ctx.globalCompositeOperation = "difference";
        rect(-2, -2, W + 4, H + 4, "#ffffff");
        ctx.globalCompositeOperation = "source-over";
        glow(67, 36, 40, "#ffffff", 0.5);
      }
      if (cyc > 82) {
        const dy = Math.min(12, cyc - 82);
        const x = 76, y = 44 + dy;
        rect(x, y, 16, 20, "#e2d7bc");
        rect(x + 2, y + 2, 12, 13, "#101018");
        const dev = Math.min(1, (cyc - 92) / 40);
        if (dev > 0.15) {
          // two tiny figures in the photo
          rect(x + 5, y + 8, 2, 5, "#c9b8a0");
          rect(x + 5, y + 6, 2, 2, "#e8d8c0");
          rect(x + 9, y + 9, 2, 4, "#8a6a52");
          rect(x + 9, y + 7, 2, 2, "#b08060");
          rect(x + 3, y + 12, 10, 1, "#40465c");
        }
        if (dev > 0.55) rect(x + 2, y + 2, 12, 13 * (1 - dev), "#e2d7bc");
      }
      vignette(0.5);
    },

    // 22 - coordinates: a map, a compass, and a pin that has opinions.
    22(t) {
      open({
        sky: ["#e6d9b8", "#dbc9a2", "#c8b48a"],
        far: "#c0aa80", ground: "#cdbb94", floor: "#b9a47c",
        rim: "#fff8e2", glow: "#ffe4ac", accent: "#a8352a", ink: "#3a2c1c"
      });
      for (let i = 0; i < 240; i++) {
        px((i * 47 + 3) % W, (i * 31 + 9) % H, i % 4 ? "#ddcfae" : "#f4ecd8");
      }
      // map
      const mx = 26, my = 10, mw = 78, mh = 52;
      rect(mx, my, mw, mh, "#eee2c4");
      rect(mx, my, mw, 1, "#fff8e6");
      rect(mx, my + mh, mw, 1, "#b5a077");
      rect(mx + mw, my, 1, mh, "#b5a077");
      // grid
      for (let x = mx + 6; x < mx + mw; x += 10) rect(x, my, 1, mh, "rgba(120,100,60,0.15)");
      for (let y = my + 6; y < my + mh; y += 10) rect(mx, y, mw, 1, "rgba(120,100,60,0.15)");
      // coastline
      for (let x = 0; x < mw; x++) {
        const y = my + 22 + Math.round(Math.sin((x + 20) * 0.08) * 7 + Math.sin(x * 0.19) * 2);
        rect(mx + x, y, 1, mh - (y - my), "rgba(90,120,110,0.25)");
        rect(mx + x, y, 1, 1, "#6a7e6a");
      }
      // dotted route
      const pts = [[34, 48], [46, 40], [58, 44], [70, 32], [84, 36], [94, 26]];
      const prog = Math.min(1, (t % 220) / 120);
      for (let k = 0; k < 50 * prog; k++) {
        const u = (k / 50) * (pts.length - 1);
        const i = Math.min(pts.length - 2, Math.floor(u));
        const f = u - i;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
        const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
        px(x, y, k % 5 === 0 ? "#a8352a" : "#5a4a30");
      }
      // pin
      if (t % 220 > 90) {
        const px1 = 94, py1 = 26;
        rect(px1 - 1, py1 - 3, 3, 3, "#a8352a");
        px(px1, py1, "#7c241c");
        line(px1, py1, px1, py1 - 6, "#7c241c");
      }
      // compass
      ring(16, 16, 8, "#5a4a30");
      ring(16, 16, 7, "#8a7450");
      const na = (t * 0.09) % 6.28;
      line(16, 16, 16 + Math.cos(na) * 6, 16 + Math.sin(na) * 6, "#a8352a");
      px(16, 16, "#3a2c1c");
      // characters leaning over the map
      girl(32, 72, { t, arms: "bend", look: "right", dip: 1, rim: false });
      boy(102, 72, { t, arms: "bend", look: "left", dip: 1, rim: false });
      vignette(0.22);
    },

    // 23 - final access: the vault gives up the light.
    23(t) {
      open({
        sky: ["#0a0c14", "#121620", "#1c2230"],
        far: "#0d1018", ground: "#0a0c12", floor: "#141924",
        rim: "#ffe0b4", glow: "#ffcf8e"
      });
      rect(0, 0, W, H, "#0b0d14");
      for (let i = 0; i < 8; i++) rect(6 + i * 16, 4, 1, 62, "#151926");
      floorPlane(60, "#0e1017", "#232a38");
      const cyc = t % 250;
      const open01 = cyc > 130 ? Math.min(1, (cyc - 130) / 40) : 0;
      // vault housing
      rect(34, 8, 60, 54, "#20242f");
      rect(34, 8, 60, 1, "#3d4456");
      rect(38, 12, 52, 46, "#0a0c12");
      // door slides left
      const dx = 38 - Math.round(open01 * 46);
      rect(dx, 12, 46, 46, "#2b3140");
      rect(dx, 12, 46, 2, "#434c60");
      ring(dx + 23, 35, 11, "#5a6478");
      ring(dx + 23, 35, 7, "#4a5468");
      rect(dx + 22, 28, 3, 8, "#5a6478");
      rect(dx + 22, 33, 3, 4, "#5a6478");
      for (let i = 0; i < 4; i++) px(dx + 8 + i * 10, 18, "#3d4658");
      px(dx + 38, 50, "#c23a34");
      if (open01 > 0.4) {
        const revealX = Math.max(38, dx + 46);
        beam(64, 12, 8, 62, 40, ENV.glow, 0.16 * open01);
        glow(64, 36, 30, ENV.glow, 0.3 * open01);
        for (let i = 0; i < 8; i++) {
          px(revealX + (i * 7) % 44, 14 + (i * 11) % 40, "#ffe8bc");
        }
      }
      // keypad
      rect(100, 38, 8, 14, "#1a1f2b");
      rect(100, 38, 8, 1, "#38414f");
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        const press = r === 1 && c === 1 && t % 12 < 4;
        px(101 + c * 3, 40 + r * 4, press ? "#e2543e" : "#5a6478");
      }
      girl(22, GROUND, { t, arms: open01 > 0.5 ? "pointR" : "down", look: "right", wind: true });
      boy(92, GROUND, { t, arms: "down", look: "right", rimSide: -1 });
      motes(t, 14, "#f0c88a", 20, 62);
      vignette(0.55);
    },

    // 24 - the last file. Snow, a moon, and the page folding shut.
    24(t) {
      open({
        sky: ["#050a16", "#0b1528", "#15243a"],
        far: "#08111c", ground: "#0a111c", floor: "#131c2c",
        rim: "#dce8ff", glow: "#ffd6a0"
      });
      stars(t, 24, 36);
      disc(94, 14, 8, "#e6ecf6");
      px(91, 11, "#c2cbdc"); px(97, 16, "#c2cbdc"); px(95, 10, "#d2dae8");
      glow(94, 14, 26, "#b8d0f0", 0.18);
      // pines
      blur(0.7, () => {
        for (let i = 0; i < 5; i++) {
          const x = 10 + i * 26;
          const h = 14 + (i % 3) * 5;
          for (let r = 0; r < h; r++) {
            const w = Math.round(r * 0.5);
            rect(x - w, 66 - h + r, w * 2 + 1, 1, "#0d1a24");
          }
        }
      });
      snow(t, 26);
      floorPlane(62, "#101a26", "#25344a");
      const cyc = t % 320;
      const fold = cyc > 240 ? Math.min(1, (cyc - 240) / 60) : 0;
      const s = (t * 2) % 220;
      if (s < 40) line(24 + s, 6 + s * 0.16, 17 + s, 9 + s * 0.16, "#dfeaf8");
      girl(34, GROUND, { t, arms: "down", eyes: "shut", wind: true });
      boy(84, GROUND, { t, arms: "up", look: "up", lift: t % 44 < 22 ? 0 : 1 });
      if (fold > 0) {
        const fw = Math.round(W * fold);
        rect(W - fw, -2, fw + 2, H + 4, ENV.sky[0]);
        rect(W - fw, -2, 2, H + 4, "#c9b998");
        rect(W - fw - 5, -2, 5, H + 4, "rgba(0,0,0,0.35)");
        for (let i = 0; i < 3; i++) {
          rect(W - fw + 6, 18 + i * 16, 28, 1, "#8a7d62");
        }
      }
      vignette(0.46);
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

  let tick = 36;

  function renderFrame() {
    const day = activeDay();
    updateHud(day);
    (SCENES[day] || SCENES[0])(tick);

    // Click reaction: paper scraps and a red rubber stamp.
    if (Date.now() < reactionUntil) {
      const ph = Math.min(1, (Date.now() - reactionStart) / 1800);
      for (let i = 0; i < 20; i++) {
        const x = (i * 31 + 7) % W;
        const y = -6 + ph * (H + 10) + (i % 5) * 3;
        rect(x, y, 2, 1, i % 4 === 0 ? ENV.accent : "#efe6ce");
      }
      ring(104, 14, 9, "rgba(194,58,52,0.8)");
      ring(104, 14, 7, "rgba(194,58,52,0.5)");
      px(100, 14, "rgba(194,58,52,0.8)");
      px(101, 15, "rgba(194,58,52,0.8)");
      px(102, 16, "rgba(194,58,52,0.8)");
      px(104, 14, "rgba(194,58,52,0.8)");
      px(105, 13, "rgba(194,58,52,0.8)");
      px(106, 12, "rgba(194,58,52,0.8)");
    }
  }

  let lastTime = 0;
  function loop(now) {
    if (now - lastTime >= 260) {
      lastTime = now;
      tick = (tick + 1) % 620;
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
