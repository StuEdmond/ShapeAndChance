(() => {
  // cel.js
  var W = 1920;
  var H = 1080;
  var TAU = Math.PI * 2;
  var LWK = { k: 1 };
  function path(pts, closed = true, tension = 1) {
    const p = new Path2D(), n = pts.length;
    if (n < 2) return p;
    const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    p.moveTo(pts[0][0], pts[0][1]);
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const k = tension / 6;
      let c1x = p1[0] + (p2[0] - p0[0]) * k, c1y = p1[1] + (p2[1] - p0[1]) * k;
      let c2x = p2[0] - (p3[0] - p1[0]) * k, c2y = p2[1] - (p3[1] - p1[1]) * k;
      if (p1[2] || !closed && i === 0) {
        c1x = p1[0] + (p2[0] - p1[0]) / 3;
        c1y = p1[1] + (p2[1] - p1[1]) / 3;
      }
      if (p2[2] || !closed && i === segs - 1) {
        c2x = p2[0] - (p2[0] - p1[0]) / 3;
        c2y = p2[1] - (p2[1] - p1[1]) / 3;
      }
      p.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    if (closed) p.closePath();
    return p;
  }
  var poly = (pts, closed = true) => path(pts.map((q) => [q[0], q[1], 1]), closed);
  var crescent = (P, d) => {
    const Q = new Path2D();
    Q.addPath(P);
    Q.addPath(P, new DOMMatrix().translate(d[0], d[1]));
    return Q;
  };
  function cel(g2, pts, o2) {
    const P = pts instanceof Path2D ? pts : path(pts);
    if (o2.f) {
      g2.fillStyle = o2.f;
      g2.fill(P);
    }
    const toP = (x) => x instanceof Path2D ? x : path(x);
    if (o2.so || o2.ho || o2.rim || o2.sh && o2.sh.length || o2.hi && o2.hi.length || o2.clipFn) {
      g2.save();
      g2.clip(P);
      if (o2.so) {
        g2.fillStyle = o2.s;
        g2.fill(crescent(P, o2.so), "evenodd");
      }
      if (o2.sh) {
        g2.fillStyle = o2.s;
        for (const s of o2.sh) g2.fill(toP(s));
      }
      if (o2.s2 && o2.sh2) {
        g2.fillStyle = o2.s2;
        for (const s of o2.sh2) g2.fill(toP(s));
      }
      if (o2.ho) {
        g2.fillStyle = o2.h;
        g2.fill(crescent(P, o2.ho), "evenodd");
      }
      if (o2.hi) {
        g2.fillStyle = o2.h;
        for (const s of o2.hi) g2.fill(toP(s));
      }
      if (o2.rim) {
        g2.fillStyle = o2.rim.c;
        g2.fill(crescent(P, o2.rim.d), "evenodd");
      }
      if (o2.clipFn) o2.clipFn(g2, P);
      g2.restore();
    }
    if (o2.l) {
      g2.strokeStyle = o2.l;
      g2.lineWidth = (o2.lw || 2.2) * LWK.k;
      g2.lineJoin = "round";
      g2.lineCap = "round";
      g2.stroke(P);
    }
    return P;
  }
  function line(g2, pts, col, lw = 2, closed = false) {
    const P = pts instanceof Path2D ? pts : path(pts, closed);
    g2.strokeStyle = col;
    g2.lineWidth = lw * LWK.k;
    g2.lineJoin = "round";
    g2.lineCap = "round";
    g2.stroke(P);
  }
  function ribbon(spine, width) {
    const n = spine.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const d = Math.hypot(dx, dy) || 1;
      dx /= d;
      dy /= d;
      const w = width(i / (n - 1)) / 2;
      L.push([spine[i][0] - dy * w, spine[i][1] + dx * w]);
      R.push([spine[i][0] + dy * w, spine[i][1] - dx * w]);
    }
    return L.concat(R.reverse());
  }
  function flutter(x, y, ang, len, n, amp, waves, phase, droop = 0) {
    const pts = [], ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), s = u * len;
      const off = Math.sin(u * waves * TAU - phase) * amp * Math.pow(u, 0.8) + droop * u * u;
      pts.push([x + ca * s - sa * off, y + sa * s + ca * off]);
    }
    return pts;
  }
  function hex(c) {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = hex(a), B = hex(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  function rgba(c, a) {
    const [r, g2, b] = hex(c);
    return `rgba(${r},${g2},${b},${a})`;
  }
  function rng(seed) {
    return function() {
      seed |= 0;
      seed = seed + 1831565813 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function airbrush(g2, x, y, rx, ry, col, a = 1, soft = 1) {
    g2.save();
    g2.translate(x, y);
    g2.scale(1, ry / rx);
    const gr = g2.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, rgba(col, a));
    gr.addColorStop(Math.max(0, 1 - soft), rgba(col, a));
    gr.addColorStop(1, rgba(col, 0));
    g2.fillStyle = gr;
    g2.beginPath();
    g2.arc(0, 0, rx, 0, TAU);
    g2.fill();
    g2.restore();
  }
  function vgrad(g2, x, y, w, h, stops) {
    const gr = g2.createLinearGradient(0, y, 0, y + h);
    for (const [o2, c] of stops) gr.addColorStop(o2, c);
    g2.fillStyle = gr;
    g2.fillRect(x, y, w, h);
  }

  // pal.js
  var BASE = {
    skin: { f: "#ffd9c4", s: "#e2a395", h: "#fff1e8", l: "#5a2e2e" },
    blush: "#ff9a9a",
    hair: { f: "#4a3472", s: "#2d1e4e", h: "#8f74cc", l: "#2e1850" },
    lash: "#1c0f26",
    jacket: { f: "#2f6fe2", s: "#1d45a2", h: "#86b6ff", l: "#112459" },
    stripe: { f: "#f4f6fb", s: "#b7c0d9", l: "#44506e" },
    scarf: { f: "#ff6b6b", s: "#cf3d5b", h: "#ffb6a2", l: "#761b34" },
    pants: { f: "#363c5c", s: "#20243c", h: "#5b6490", l: "#0d0f1f" },
    boot: { f: "#48424f", s: "#2a2632", h: "#80798f", l: "#121016" },
    glove: { f: "#3e3a4a", s: "#26232f", h: "#7a7690", l: "#100e16" },
    cuff: { f: "#22c3b2", s: "#138578", l: "#0b3d38" },
    strap: { f: "#5a4c66", s: "#3a3044", l: "#16101c" },
    lens: { f: "#86e6ff", s: "#3a9fd0", h: "#ffffff", l: "#1d3a58" },
    phone: { f: "#2a2a34", s: "#16161d", h: "#5c5c70", l: "#08080c" },
    white: { f: "#f3f6fc", s: "#a9b3cd", h: "#ffffff", l: "#39456a" },
    teal: { f: "#1fc4b2", s: "#12857c", h: "#8ff5e8", l: "#0b3e3a" },
    magenta: { f: "#ff4fa8", s: "#b8327a", l: "#5c1238" },
    dark: { f: "#2b2d40", s: "#181a26", h: "#50546e", l: "#08090f" },
    chrome: { f: "#dfe7f3", s: "#646f90", h: "#ffffff", l: "#2b3350" },
    gold: { f: "#e2b24e", s: "#9a6c28", h: "#fff0b0", l: "#4d3210" },
    tire: { f: "#23232f", s: "#15151c", h: "#565873", l: "#07070b" },
    seat: { f: "#2e2a36", s: "#1b1822", h: "#5d5670", l: "#0a090d" },
    eye: { f: "#5b3fb0", s: "#2c1d66", h: "#b69cff", l: "#150a33" },
    white_eye: "#fbf8ff",
    mouth: "#9a3b4a"
  };
  var mul = (c, m) => {
    const v = hex(c);
    return "#" + v.map((x, i) => Math.max(0, Math.min(255, Math.round(x * m[i]))).toString(16).padStart(2, "0")).join("");
  };
  var LIGHTS = {
    day: { lit: [1, 1, 1], shade: [1, 1, 1], line: [1, 1, 1] },
    night: { lit: [0.78, 0.74, 1], shade: [0.58, 0.52, 0.92], line: [0.8, 0.7, 1.1] },
    dawn: { lit: [1.04, 0.9, 0.84], shade: [0.86, 0.66, 0.8], line: [1, 0.8, 0.85] },
    sil: { lit: [0.2, 0.16, 0.32], shade: [0.14, 0.1, 0.24], line: [0.3, 0.2, 0.5] },
    backlit: { lit: [0.42, 0.3, 0.55], shade: [0.24, 0.16, 0.36], line: [0.4, 0.25, 0.5] }
  };
  function palette(name) {
    const L = LIGHTS[name], out = {};
    for (const [k, v] of Object.entries(BASE)) {
      if (typeof v === "string") {
        out[k] = mul(v, L.lit);
        continue;
      }
      out[k] = {};
      for (const [kk, c] of Object.entries(v)) out[k][kk] = mul(c, kk === "s" ? L.shade : kk === "l" ? L.line : L.lit);
    }
    return out;
  }
  var PAL = { day: palette("day"), night: palette("night"), dawn: palette("dawn"), sil: palette("sil"), backlit: palette("backlit") };
  Object.assign(PAL.night.skin, { f: "#e9c9c4", s: "#9b82b4", h: "#fff2f2" });
  PAL.night.blush = "#e0869a";

  // head80.js
  var LW = 1.5;
  var LS = LW * 0.78;
  var LH = LW * 1.05;
  var LP = LW * 1.25;
  var EXPR = {
    neutral: { open: 1, lid: 0, brow: [0, 0, 2], mouth: "closed" },
    determined: { open: 0.95, lid: 0.34, brow: [6, -3, 1], mouth: "set", look: [0.3, 0] },
    panting: { open: 0.55, lid: 0.5, brow: [-6, 5, 1.5], mouth: "pant", look: [0, 0.25], sweat: true, blush: 0.45, shoulders: -10 },
    smile: { open: 0.72, lid: 0.1, brow: [-3, -1, 3], mouth: "smile", smileEyes: true },
    smileopen: { open: 0.74, lid: 0.08, brow: [-4, -2, 3.5], mouth: "smileopen", smileEyes: true },
    surprised: { open: 1.12, lid: -0.25, brow: [-9, -7, 4.5], mouth: "oh", iris: 0.78 },
    talk: { open: 1, lid: 0.1, brow: [0, 0, 2], mouth: "talk" },
    closed: { open: 0, lid: 0, brow: [0, 0, 2], mouth: "closed" }
  };
  function eye(g2, P, cx, cy, w, h, dir, fs, E, detail) {
    if (E.boy) {
      h *= 0.82;
      w *= 0.96;
    }
    const open = Math.max(0, E.open ?? 1), lid = E.lid || 0, W2 = w / 2, lash = P.lash || P.hair.l;
    const X = (u) => cx + dir * u * W2;
    const inY = cy + h * 0.1, outY = cy - h * 0.08 - (E.smileEyes ? h * 0.06 : 0);
    const topY = cy - h * 0.5 * open + lid * h * 0.32;
    const botY = cy + h * 0.47 * Math.min(1, open + 0.25) - (E.smileEyes ? h * 0.3 : 0);
    if (open > 0.08) {
      const WP = path([[X(-1), inY, 1], [X(-0.4), topY + h * 0.05], [X(0.3), topY], [X(1), outY, 1], [X(0.45), botY], [X(-0.4), botY - h * 0.02]], true);
      g2.save();
      g2.clip(WP);
      g2.fillStyle = P.white_eye;
      g2.fill(WP);
      g2.fillStyle = mix(P.white_eye, P.skin.s, 0.55);
      g2.fillRect(cx - w, topY - 6, w * 2, h * 0.22 + 6);
      const sc2 = E.iris || 1, iw = w * 0.25 * sc2 * (fs < 1 ? 0.92 : 1), ih = h * 0.46 * sc2;
      const ix = cx + dir * W2 * 0.04 + (E.look?.[0] || 0) * w * 0.15, iy = cy + h * 0.08 + (E.look?.[1] || 0) * h * 0.14;
      const IR = new Path2D();
      IR.ellipse(ix, iy, iw, ih, 0, 0, TAU);
      g2.fillStyle = P.eye.f;
      g2.fill(IR);
      g2.save();
      g2.clip(IR);
      g2.fillStyle = P.eye.s;
      g2.fillRect(ix - iw, iy - ih, iw * 2, ih * 0.95);
      g2.fillStyle = mix(P.eye.s, lash, 0.5);
      g2.fillRect(ix - iw, iy - ih, iw * 2, ih * 0.38);
      g2.fillStyle = mix(P.eye.l, lash, 0.3);
      g2.beginPath();
      g2.ellipse(ix, iy - ih * 0.02, iw * 0.46, ih * 0.52, 0, 0, TAU);
      g2.fill();
      g2.fillStyle = P.eye.h;
      g2.beginPath();
      g2.ellipse(ix, iy + ih * 0.9, iw * 1.05, ih * 0.52, 0, 0, TAU);
      g2.fill();
      g2.fillStyle = mix(P.eye.h, "#ffffff", 0.45);
      g2.beginPath();
      g2.ellipse(ix, iy + ih * 1.05, iw * 0.7, ih * 0.32, 0, 0, TAU);
      g2.fill();
      if (E.reflect) {
        g2.strokeStyle = rgba(E.reflect, 0.85);
        g2.lineWidth = iw * 0.18;
        g2.beginPath();
        g2.arc(ix, iy, ih * 0.72, 0.3, 1.3);
        g2.stroke();
      }
      g2.restore();
      g2.strokeStyle = mix(P.eye.l, lash, 0.5);
      g2.lineWidth = LW * 0.75 * LWK.k;
      g2.stroke(IR);
      g2.fillStyle = "#ffffff";
      g2.beginPath();
      g2.ellipse(ix - dir * iw * 0.34, iy - ih * 0.34, iw * 0.42, ih * 0.27, -0.5 * dir, 0, TAU);
      g2.fill();
      g2.beginPath();
      g2.arc(ix + dir * iw * 0.42, iy + ih * 0.34, iw * 0.2, 0, TAU);
      g2.fill();
      g2.restore();
      line(g2, [[X(0.95), outY + h * 0.12], [X(0.5), botY + 1], [X(0.05), botY + 1.5]], mix(P.skin.l, P.skin.f, 0.35), LS * 0.8);
    }
    const t = h * (E.boy ? 0.13 : 0.19);
    if (open > 0.08) {
      cel(g2, [
        [X(-1.03), inY + 1, 1],
        [X(-0.4), topY + h * 0.05 - t * 0.6],
        [X(0.3), topY - t * 0.75],
        [X(0.95), outY - t],
        [X(1.25), outY - t * 2.1, 1],
        [X(1.03), outY + t * 0.5],
        [X(0.3), topY + t * 0.45],
        [X(-0.4), topY + h * 0.05 + t * 0.35],
        [X(-0.98), inY + t * 0.6, 1]
      ], { f: lash });
      for (let k = 0; k < (E.boy ? 1 : 3); k++) {
        const u = 0.55 + k * 0.2, bx = X(u), by = topY + (outY - topY) * ((u - 0.3) / 0.7) - t * 0.5;
        cel(g2, [[bx - dir * 2, by, 1], [bx + dir * (4 + k * 3), by - h * (0.16 + k * 0.05), 1], [bx + dir * 3, by + 1, 1]], { f: lash });
      }
      line(g2, [[X(-0.25), topY - h * 0.22], [X(0.45), topY - h * 0.25], [X(1), outY - h * 0.3]], mix(P.skin.l, P.skin.f, 0.3), LS * 0.85);
    } else {
      cel(g2, [[X(-1), inY, 1], [X(0), cy + h * 0.22], [X(1.05), outY + h * 0.04], [X(1.22), outY - t, 1], [X(1), outY + t * 0.8], [X(0), cy + h * 0.22 + t * 0.8], [X(-0.98), inY + t * 0.5, 1]], { f: lash });
    }
  }
  function eyeSide(g2, P, cx, cy, w, h, E) {
    const open = Math.max(0, E.open ?? 1), lid = E.lid || 0, lash = P.lash || P.hair.l;
    const topY = cy - h * 0.5 * open + lid * h * 0.32, front = cx + w * 0.5, back = cx - w * 0.5;
    const botY = cy + h * 0.46 - (E.smileEyes ? h * 0.26 : 0);
    if (open > 0.08) {
      const WP = path([[back, cy - h * 0.12, 1], [cx - w * 0.1, topY], [front, cy + h * 0.06, 1], [cx, botY]], true);
      g2.save();
      g2.clip(WP);
      g2.fillStyle = P.white_eye;
      g2.fill(WP);
      const ix = cx + w * 0.2, iy = cy + h * 0.1, iw = w * 0.24, ih = h * 0.46;
      g2.fillStyle = P.eye.f;
      g2.beginPath();
      g2.ellipse(ix, iy, iw, ih, 0, 0, TAU);
      g2.fill();
      g2.fillStyle = P.eye.s;
      g2.fillRect(ix - iw, iy - ih, iw * 2, ih * 0.95);
      g2.fillStyle = mix(P.eye.s, lash, 0.5);
      g2.fillRect(ix - iw, iy - ih, iw * 2, ih * 0.38);
      g2.fillStyle = P.eye.h;
      g2.beginPath();
      g2.ellipse(ix, iy + ih * 0.9, iw, ih * 0.5, 0, 0, TAU);
      g2.fill();
      g2.fillStyle = "#fff";
      g2.beginPath();
      g2.ellipse(ix - iw * 0.15, iy - ih * 0.32, iw * 0.45, ih * 0.24, 0, 0, TAU);
      g2.fill();
      g2.restore();
      const t = h * 0.17;
      cel(g2, [[back - w * 0.35, cy - h * 0.3 - t, 1], [cx - w * 0.1, topY - t * 0.6], [front + w * 0.04, cy + h * 0.02, 1], [cx - w * 0.1, topY + t * 0.5], [back, cy - h * 0.06, 1]], { f: lash });
      cel(g2, [[back - w * 0.1, cy - h * 0.2, 1], [back - w * 0.5, cy - h * 0.45, 1], [back - w * 0.05, cy - h * 0.12, 1]], { f: lash });
      line(g2, [[cx - w * 0.15, botY], [front - w * 0.1, cy + h * 0.26]], mix(P.skin.l, P.skin.f, 0.3), LS * 0.8);
      line(g2, [[back + w * 0.05, topY - h * 0.12], [cx + w * 0.2, topY - h * 0.2]], mix(P.skin.l, P.skin.f, 0.3), LS * 0.8);
    } else cel(g2, [[back - w * 0.3, cy - h * 0.12, 1], [cx, cy + h * 0.2], [front, cy + h * 0.08, 1], [cx, cy + h * 0.28], [back, cy + h * 0.02, 1]], { f: lash });
  }
  var BROWK = { k: 1 };
  function brow(g2, P, ix, iy, ox, oy, B) {
    const a = [ix, iy + B[0]], c = [ox, oy + B[1]], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - B[2]];
    const col = P.lash || P.hair.l;
    const k = BROWK.k;
    cel(g2, [[a[0], a[1] - 1.4 * k, 1], [m[0], m[1] - 1.6 * k], [c[0], c[1] - 0.2 * k, 1], [m[0], m[1] + 1.2 * k], [a[0], a[1] + 1.4 * k, 1]], { f: col });
  }
  function mouth(g2, P, cx, cy, w, type, fs = 1) {
    const L = cx - w / 2, R = cx + w / 2 * fs;
    const lc = P.skin.l, lip = rgba(P.mouth, 0.22);
    const lowerLip = (y, ww) => {
      line(g2, [[cx - ww * 0.6, y], [cx + ww * 0.5, y]], mix(lc, P.skin.f, 0.5), LS * 0.75);
    };
    if (type === "closed" || type === "set") {
      const dn = type === "set" ? 1.6 : 0;
      line(g2, [[L, cy + dn], [cx - w * 0.12, cy - 0.6], [cx + w * 0.06, cy + 0.2], [R, cy + dn]], lc, LS * 1.05);
      lowerLip(cy + 5.5, w * 0.2);
    } else if (type === "smile") {
      line(g2, [[L - 1, cy - 3], [cx - w * 0.15, cy + 1.6], [cx + w * 0.1, cy + 1.6], [R + 1, cy - 3]], lc, LS * 1.05);
      lowerLip(cy + 6.5, w * 0.16);
    } else {
      let pts, teeth = 0, tongue = 0, bot;
      if (type === "smileopen") {
        pts = [[L - 1, cy - 3, 1], [cx, cy - 2], [R + 1, cy - 3, 1], [cx + w * 0.2, cy + 6], [cx, cy + 10], [cx - w * 0.22, cy + 6]];
        teeth = 1;
        tongue = 1;
        bot = cy + 10;
      } else if (type === "pant") {
        pts = [[L + 1, cy + 1, 1], [cx, cy - 2], [R - 1, cy + 1, 1], [cx + w * 0.2, cy + 14], [cx, cy + 17], [cx - w * 0.22, cy + 14]];
        teeth = 1;
        tongue = 1;
        bot = cy + 17;
      } else if (type === "oh") {
        pts = [[cx - w * 0.24, cy + 3], [cx, cy - 4], [cx + w * 0.22, cy + 3], [cx + w * 0.16, cy + 14], [cx - w * 0.16, cy + 14]];
        bot = cy + 14;
      } else {
        pts = [[L + 3, cy, 1], [cx, cy - 1], [R - 3, cy, 1], [cx + w * 0.08, cy + 7], [cx - w * 0.1, cy + 7]];
        tongue = 0.8;
        bot = cy + 7;
      }
      const MP = path(pts, true);
      g2.save();
      g2.clip(MP);
      g2.fillStyle = "#5a1a2a";
      g2.fill(MP);
      if (tongue) {
        g2.fillStyle = "#e0707a";
        g2.beginPath();
        g2.ellipse(cx, bot + 1, w * 0.28, 6, 0, 0, TAU);
        g2.fill();
      }
      if (teeth) {
        g2.fillStyle = "#ffffff";
        g2.fillRect(cx - w, cy - 8, w * 2, 10.5);
      }
      g2.restore();
      g2.strokeStyle = lc;
      g2.lineWidth = LS * 1.05 * LWK.k;
      g2.lineJoin = "round";
      g2.stroke(MP);
      lowerLip(bot + 4.5, w * 0.14);
    }
  }
  function lock(x0, y0, x1, y1, tx, ty, bend = 0) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = tx - mx, dy = ty - my, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    return [[x0, y0], [x0 + dx * 0.55 + nx * bend, y0 + dy * 0.55 + ny * bend], [tx, ty, 1], [x1 + dx * 0.5 + nx * bend * 0.7, y1 + dy * 0.5 + ny * bend * 0.7], [x1, y1]];
  }
  function halo(g2, P, cx, cy, rx, ry, a0, a1, th, teeth, tilt = 0) {
    const up = [], dn = [];
    for (let i = 0; i <= teeth * 2; i++) {
      const u = i / (teeth * 2), a = a0 + (a1 - a0) * u;
      const env = Math.sin(u * Math.PI) * 0.7 + 0.3;
      up.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + Math.sin(a) * tilt]);
      const depth = th * env * (i % 2 ? 1.9 : 0.55);
      dn.push([cx + Math.cos(a) * (rx - depth * 0.15), cy + Math.sin(a) * ry + depth + Math.sin(a) * tilt]);
    }
    g2.fillStyle = mix(P.hair.h, "#ffffff", 0.3);
    g2.beginPath();
    up.forEach((p, i) => g2[i ? "lineTo" : "moveTo"](p[0], p[1]));
    for (let i = dn.length - 1; i >= 0; i--) g2.lineTo(dn[i][0], dn[i][1]);
    g2.closePath();
    g2.fill();
  }
  var VIEWS = {
    front: {
      face: [[-66, -40], [-67, 4], [-64, 36], [-57, 64], [-44, 88], [-24, 105], [0, 114], [24, 105], [44, 88], [57, 64], [64, 36], [67, 4], [66, -40], [36, -64], [-36, -64]],
      neck: [[-27, 76], [27, 76], [30, 138], [-30, 138]],
      chinShadow: [[-40, 74], [40, 74], [40, 92], [24, 105], [0, 115], [-24, 105], [-40, 92]],
      farShade: [[90, 26], [90, 120], [26, 108], [44, 92], [54, 70], [60, 46], [64, 26]],
      eyes: [{ x: -38, y: 22, w: 40, h: 36, dir: -1, fs: 1 }, { x: 38, y: 22, w: 40, h: 36, dir: 1, fs: 1 }],
      brows: [[-16, -6, -56, -4], [16, -6, 56, -4]],
      nose: (P) => (g2) => {
        g2.fillStyle = P.skin.s;
        g2.beginPath();
        g2.moveTo(3, 40);
        g2.lineTo(7, 53);
        g2.lineTo(1, 55);
        g2.closePath();
        g2.fill();
        line(g2, [[-3, 55], [3, 55.5]], P.skin.l, LS);
      },
      mouth: { x: 0, y: 74, w: 24, fs: 1 },
      blush: [[-42, 48, 13, 4.5], [42, 48, 13, 4.5]],
      cup: [-72, 26]
    },
    q: {
      face: [[-64, -44], [-67, -4], [-66, 30], [-60, 60], [-46, 86], [-24, 104], [4, 114], [24, 108], [38, 94], [46, 78], [48, 64], [53, 46], [55, 30], [50, 16], [53, 0], [54, -40], [18, -64], [-36, -64]],
      neck: [[-36, 66], [12, 90], [16, 138], [-40, 138]],
      chinShadow: [[-46, 64], [20, 64], [20, 96], [4, 115], [-24, 104], [-46, 86]],
      farShade: [[90, 30], [90, 120], [18, 112], [34, 98], [41, 82], [44, 68], [47, 54], [51, 42], [55, 30]],
      eyes: [{ x: -21, y: 22, w: 44, h: 38, dir: -1, fs: 1 }, { x: 35, y: 20, w: 26, h: 35, dir: 1, fs: 0.6 }],
      brows: [[0, -4, -42, -2], [24, -6, 48, -1]],
      nose: (P) => (g2) => {
        g2.fillStyle = P.skin.s;
        g2.beginPath();
        g2.moveTo(42, 42);
        g2.lineTo(45, 51);
        g2.lineTo(39, 55);
        g2.lineTo(39, 49);
        g2.closePath();
        g2.fill();
        line(g2, [[38, 55.5], [44, 53]], P.skin.l, LS);
      },
      mouth: { x: 24, y: 75, w: 22, fs: 0.7 },
      blush: [[-30, 48, 14, 4.5], [44, 46, 6, 3.5]],
      cup: [-60, 26]
    },
    side: {
      face: [[60, -50], [72, -24], [75, -2], [70, 14], [75, 30], [83, 47, 1], [77, 52], [78, 59], [80, 64], [75, 69], [78, 74], [72, 84], [76, 98, 1], [62, 111], [30, 106], [4, 90], [-8, 60], [-10, 20], [18, -52]],
      neck: [[-12, 60], [16, 100], [12, 126], [-36, 126]],
      chinShadow: [[-20, 58], [50, 58], [62, 111], [30, 106], [4, 90]],
      farShade: [[-40, -60], [8, -60], [2, 0], [-4, 40], [0, 70], [-40, 90]],
      eyes: [{ x: 58, y: 22, w: 26, h: 36, side: true }],
      brows: [[52, -4, 72, -3]],
      nose: (P) => (g2) => {
        line(g2, [[72, 49], [76, 50]], P.skin.l, LS);
      },
      mouth: null,
      blush: [[58, 50, 9, 3.5]],
      cup: [-4, 26]
    }
  };
  var HAIR = {
    front: {
      back: [[-80, -20], [-84, 30], [-74, 70], [-40, 84], [40, 84], [74, 70], [84, 30], [80, -20], [0, -60]],
      cap: [[-84, 8], [-90, -40], [-68, -84], [-26, -102], [26, -102], [68, -84], [90, -40], [84, 8], [66, -26], [0, -54], [-66, -26]],
      locks: [[-52, -82, -20, -90, -38, -10, 0], [20, -90, 52, -82, 40, -8, 0], [-90, -52, -52, -72, -76, 6, -5], [-70, -74, -26, -86, -52, -2, -3], [-44, -86, -2, -92, -24, -12, 3], [-16, -92, 20, -90, 0, 14, 0], [4, -90, 44, -86, 22, -14, -3], [28, -82, 70, -70, 50, -2, 3], [52, -70, 90, -52, 78, 6, 5]],
      strays: [[-6, -90, -16, 6, 6], [30, -84, 36, 0, -5]],
      side: [[-76, -40, -58, -54, -70, 104, -8], [76, -40, 58, -54, 70, 104, 8]],
      halo: [0, -8, 74, 58, Math.PI * 1.1, Math.PI * 1.9, 8, 9],
      goggles: [[-22, -96, 20], [22, -96, 20]]
    },
    q: {
      back: [[-78, -30], [-92, 20], [-86, 70], [-56, 88], [-18, 80], [36, 62], [56, 20], [56, -20], [-10, -60]],
      cap: [[-88, 4], [-94, -44], [-70, -88], [-24, -104], [24, -100], [58, -78], [66, -46], [60, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-56, -86, -24, -94, -40, -8, 0], [0, -96, 28, -90, 18, -10, 0], [-96, -50, -60, -72, -84, 10, -6], [-76, -76, -34, -88, -58, -4, -4], [-50, -88, -6, -94, -28, -14, 2], [-20, -94, 18, -94, 8, 12, 2], [4, -94, 42, -86, 26, -12, 4], [26, -86, 62, -70, 46, -2, 5], [46, -72, 70, -52, 60, 4, 5]],
      strays: [[-20, -92, -34, 4, 5], [20, -92, 30, -2, -4]],
      side: [[-78, -44, -58, -58, -76, 106, -10], [56, -40, 62, -30, 58, 72, 8]],
      halo: [-12, -10, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8],
      goggles: [[-12, -100, 20], [30, -96, 13]]
    },
    side: {
      back: [[-20, -60], [-60, -40], [-62, 10], [-46, 36], [-16, 42], [-12, 20], [0, -40]],
      cap: [[-64, 18], [-74, -30], [-58, -78], [-18, -100], [30, -96], [64, -74], [76, -46], [64, -40], [30, -58], [-4, -40], [-12, 0], [-38, 28]],
      locks: [[10, -96, 40, -88, 60, -4, 4], [30, -90, 58, -76, 78, 0, 6], [42, -80, 76, -60, 86, -6, 8], [52, -66, 80, -46, 82, 6, 6]],
      strays: [[40, -86, 70, 10, 6]],
      side: [[2, -60, 22, -50, 16, 64, 10]],
      halo: [0, -10, 66, 58, Math.PI * 1.1, Math.PI * 1.82, 8, 8],
      goggles: [[56, -84, 12]]
    }
  };
  function head80(g2, P, o2 = {}) {
    const view2 = o2.view || "q", V = o2.faceShape ? { ...VIEWS[view2], ...o2.faceShape } : VIEWS[view2], Hh = o2.hair ? { ...HAIR[view2], ...o2.hair } : HAIR[view2];
    const E = { ...EXPR[o2.expr || "neutral"], ...o2.E || {} };
    if (o2.boy) E.boy = true;
    BROWK.k = o2.brow || (o2.boy ? 2 : 1);
    if (o2.reflect) E.reflect = o2.reflect;
    if (o2.look) E.look = o2.look;
    if (o2.open != null) E.open = o2.open;
    if (o2.mouth) E.mouth = o2.mouth;
    if (o2.lid != null) E.lid = o2.lid;
    const ph = o2.ph || 0, wind = o2.wind ?? 0.4, rim = o2.rim;
    const hairSt = { f: P.hair.f, s: P.hair.s, h: P.hair.h, l: P.hair.l, lw: LH, rim };
    const lx = o2.light?.[0] ?? -1, ly = o2.light?.[1] ?? -0.8;
    const SO = (k) => [lx * k, ly * k];
    if (o2.behind) o2.behind(g2, P, SO, E, ph);
    if (o2.ponytail !== false) {
      const px = view2 === "front" ? 0 : view2 === "q" ? -54 : -50, py = view2 === "front" ? -40 : -80;
      for (let k = 0; k < 4; k++) {
        let ang;
        if (view2 === "front") ang = Math.PI / 2 + (k < 2 ? 1 : -1) * (0.28 + k % 2 * 0.16) - Math.sin(ph * TAU + k) * 0.05 * wind;
        else ang = (Math.PI + 0.25 - k * 0.12) * wind + (Math.PI / 2 + 0.45 - k * 0.1) * (1 - wind);
        const len = view2 === "front" ? 200 - k % 2 * 30 : 300 - k * 40;
        const sp = flutter(px + (view2 === "front" ? k < 2 ? -44 : 44 : (k - 1.5) * 6), py + k * 5, ang, len, 14, (10 + k * 5) * wind + 3, 1, ph * TAU + k * 1.9, (view2 === "front" ? 0 : -(10 + k * 20)) * wind);
        cel(g2, ribbon(sp, (u) => Math.pow(1 - u, 0.85) * (view2 === "front" ? 46 : 60 - k * 8) + 1), { ...hairSt, f: k === 2 || k === 1 ? P.hair.s : P.hair.f, so: SO(8) });
      }
    }
    cel(g2, Hh.back, { ...hairSt, f: P.hair.s, so: SO(10), s: mix(P.hair.s, "#000000", 0.25) });
    if (o2.outfit) o2.outfit.under(g2, P, SO, E, ph);
    else if (o2.body !== false) body(g2, P, view2, E);
    if (o2.neck !== false) cel(g2, poly(V.neck.map(([x, y]) => [x, Math.min(y, o2.neckEnd ?? 999)])), { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: LS, sh: [V.chinShadow] });
    if (o2.outfit) {
      if (o2.outfit.over) o2.outfit.over(g2, P, SO, E, ph);
    } else if (o2.body !== false) scarf(g2, P, view2, E);
    cel(g2, V.face, {
      f: P.skin.f,
      s: P.skin.s,
      l: P.skin.l,
      lw: LS,
      h: P.skin.h,
      sh: o2.light ? [] : [V.farShade],
      so: o2.light ? SO(12) : null,
      rim: o2.skinRim ? { c: o2.skinRim, d: [-lx * 2.5, -ly * 2] } : null,
      clipFn: (gg) => {
        gg.fillStyle = mix(P.skin.f, P.skin.s, 0.7);
        for (const L of Hh.locks) {
          const [x0, y0, x1, y1, tx, ty, b] = L;
          gg.fill(path(lock(x0 - 4, y0 + 8, x1 + 6, y1 + 8, tx + 3, ty + 9, b)));
        }
        gg.fillRect(-120, -120, 240, view2 === "side" ? 58 : 62);
      }
    });
    for (const [x, y, rx, ry] of V.blush) {
      g2.fillStyle = rgba(P.blush, o2.blush ?? E.blush ?? 0.2);
      g2.beginPath();
      g2.ellipse(x, y, rx, ry, 0, 0, TAU);
      g2.fill();
    }
    V.nose(P)(g2);
    if (V.mouth) mouth(g2, P, V.mouth.x, V.mouth.y, V.mouth.w, E.mouth, V.mouth.fs);
    else sideMouth(g2, P, E.mouth);
    for (const ey of V.eyes) {
      if (ey.side) eyeSide(g2, P, ey.x, ey.y, ey.w, ey.h, E);
      else eye(g2, P, ey.x, ey.y, ey.w, ey.h, ey.dir, ey.fs, E, o2.detail);
    }
    cel(g2, Hh.cap, { ...hairSt, so: SO(10) });
    if (view2 !== "front" && o2.ponytail !== false) {
      const px = view2 === "q" ? -54 : -50;
      cel(g2, [[px - 14, -92], [px + 6, -96], [px + 12, -72], [px - 8, -66]], { f: o2.tie || P.magenta.f, s: mix(o2.tie || P.magenta.f, "#000000", 0.35), so: SO(3), l: P.magenta.l, lw: LS });
    }
    if (o2.afterCap) o2.afterCap(g2, P, SO, E, ph);
    if (o2.headset !== false) {
      const [cx, cy] = V.cup;
      line(g2, [[cx + 2, cy - 12], [cx + 8, -64], [cx + 34, -100]], P.phone.f, 5);
    }
    for (const L of Hh.side) {
      const [x0, y0, x1, y1, tx, ty, b] = L;
      const sw = Math.sin(ph * TAU) * 4 * wind;
      cel(g2, lock(x0, y0, x1, y1, tx - 10 * wind + sw, ty, b), { ...hairSt, so: SO(7) });
    }
    const lf = Math.sin(ph * TAU) * 2 * wind;
    g2.save();
    g2.fillStyle = P.hair.s;
    for (const L of Hh.locks) {
      const [x0, y0, x1, y1, tx, ty, b] = L;
      g2.fill(path(lock(x0 - 10, y0, x1 + 10, y1, tx, ty + 3 + lf, b)));
    }
    g2.restore();
    const lockSt = { ...hairSt, l: mix(P.hair.l, P.hair.s, 0.45), lw: LH * 0.6 };
    for (const L of Hh.locks) {
      const [x0, y0, x1, y1, tx, ty, b] = L;
      cel(g2, lock(x0, y0, x1, y1, tx, ty + lf, b), { ...lockSt, so: SO(6) });
    }
    for (const [x0, y0, tx, ty, b] of Hh.strays) cel(g2, lock(x0 - 2, y0, x0 + 2, y0, tx, ty + lf, b), { f: P.hair.f, l: mix(P.hair.l, P.hair.s, 0.3), lw: LH * 0.6 });
    const hz = Hh.halo;
    g2.save();
    const HC = new Path2D();
    HC.addPath(path(Hh.cap));
    for (const L of Hh.locks) {
      const [x0, y0, x1, y1, tx, ty, b] = L;
      HC.addPath(path(lock(x0, y0, x1, y1, tx, ty + lf, b)));
    }
    g2.clip(HC);
    halo(g2, P, hz[0], hz[1], hz[2], hz[3], hz[4], hz[5], hz[6], hz[7]);
    g2.restore();
    for (const b of V.brows) brow(g2, P, b[0], b[1], b[2], b[3], E.brow || [0, 0, 2]);
    if (E.sweat) {
      const sx = view2 === "side" ? 40 : view2 === "q" ? -58 : -62;
      cel(g2, [[sx, -16, 1], [sx + 7, 0], [sx, 6], [sx - 7, 0]], { f: "#e8f8ff", l: "#4a6a98", lw: LS, h: "#ffffff", hi: [[[sx - 3, -2], [sx - 1, -6], [sx - 4, 2]]] });
    }
    for (const [x, y, rw] of o2.goggles === false ? [] : Hh.goggles) {
      const L = new Path2D();
      L.ellipse(x, y, rw, rw * 0.66, 0, 0, TAU);
      cel(g2, L, { f: P.lens.f, s: P.lens.s, sh: [[[x - rw, y], [x + rw, y - 4], [x + rw, y + rw], [x - rw, y + rw]]], l: "#141420", lw: LP, h: P.lens.h, hi: [[[x - rw * 0.6, y - rw * 0.35], [x - rw * 0.1, y - rw * 0.5], [x - rw * 0.4, y]]] });
      g2.strokeStyle = P.chrome.s;
      g2.lineWidth = 2.6 * LWK.k;
      g2.beginPath();
      g2.ellipse(x, y, rw + 2.5, rw * 0.66 + 2.5, 0, 0, TAU);
      g2.stroke();
    }
    if (o2.goggles !== false && Hh.goggles.length === 2) {
      const [a, b] = Hh.goggles;
      cel(g2, poly([[a[0] + a[2], a[1] - 4], [b[0] - b[2], b[1] - 4], [b[0] - b[2], b[1] + 4], [a[0] + a[2], a[1] + 4]]), { f: P.strap.f, l: "#141420", lw: LW });
    }
    if (o2.headset !== false) {
      const [cx, cy] = V.cup;
      const cup = new Path2D();
      cup.ellipse(cx, cy, 14, 20, 0, 0, TAU);
      cel(g2, cup, { f: P.phone.f, s: P.phone.s, so: SO(3), h: P.phone.h, ho: [-lx * 2, -ly * 2], l: "#08080c", lw: LP });
      const mx = view2 === "side" ? 70 : view2 === "q" ? 8 : -10, my = view2 === "side" ? 80 : 86;
      line(g2, [[cx + 6, cy + 14], [(cx + mx) / 2, my + 2], [mx, my]], P.phone.f, 3);
      const mic = new Path2D();
      mic.ellipse(mx, my, 6, 4.5, 0, 0, TAU);
      cel(g2, mic, { f: P.phone.h, l: "#08080c", lw: LW * 0.8 });
      g2.fillStyle = "#ff9a3c";
      g2.beginPath();
      g2.arc(cx, cy, 3, 0, TAU);
      g2.fill();
    }
    if (o2.front) o2.front(g2, P, SO, E, ph);
  }
  function sideMouth(g2, P, type) {
    const lc = P.skin.l;
    if (type === "closed" || type === "set") {
      line(g2, [[69, 69], [77, 69]], lc, LS * 1.05);
    } else if (type === "smile") line(g2, [[67, 66], [71, 70], [77, 69]], lc, LS * 1.05);
    else {
      const MP = path([[69, 67, 1], [78, 66], [76, type === "pant" ? 79 : 75], [70, 74]], true);
      g2.fillStyle = "#5a1a2a";
      g2.fill(MP);
      g2.strokeStyle = lc;
      g2.lineWidth = LS * LWK.k;
      g2.stroke(MP);
    }
  }
  function body(g2, P, view2, E) {
    const dx = view2 === "front" ? 0 : view2 === "q" ? -14 : -34, dy = E.shoulders || 0;
    cel(g2, [[-190 + dx, 330], [-182 + dx, 206 + dy], [-140 + dx, 158 + dy], [-60 + dx, 138 + dy * 0.5], [50 + dx, 138 + dy * 0.5], [124 + dx, 156 + dy], [166 + dx, 204 + dy], [176 + dx, 330]], {
      f: P.jacket.f,
      s: P.jacket.s,
      so: [-30, -10],
      h: P.jacket.h,
      ho: [8, 6],
      l: P.jacket.l,
      lw: LW * 1.1,
      clipFn: (gg) => {
        gg.fillStyle = P.stripe.f;
        gg.fill(poly([[-172 + dx, 214 + dy], [-156 + dx, 190 + dy], [-138 + dx, 330], [-160 + dx, 330]]));
        gg.fill(poly([[150 + dx, 190 + dy], [166 + dx, 214 + dy], [158 + dx, 330], [136 + dx, 330]]));
      }
    });
    cel(g2, [[-64 + dx, 146 + dy * 0.5], [-40 + dx, 120 + dy * 0.5], [40 + dx, 120 + dy * 0.5], [62 + dx, 146 + dy * 0.5], [40 + dx, 160], [-40 + dx, 160]], { f: P.jacket.f, s: P.jacket.s, so: [-8, -8], l: P.jacket.l, lw: LW });
    line(g2, [[2 + dx, 158], [6 + dx, 330]], P.jacket.l, LW);
  }
  function scarf(g2, P, view2, E) {
    const dx = view2 === "front" ? 0 : view2 === "q" ? -14 : -34, dy = (E.shoulders || 0) * 0.5;
    cel(g2, [[-44 + dx, 126 + dy], [-20 + dx, 121 + dy], [30 + dx, 123 + dy], [50 + dx, 127 + dy], [51 + dx, 134 + dy], [26 + dx, 137 + dy], [-20 + dx, 135 + dy], [-45 + dx, 133 + dy]], {
      f: P.scarf.f,
      s: P.scarf.s,
      so: [-4, -8],
      h: P.scarf.h,
      ho: [0, 3],
      l: P.scarf.l,
      lw: LW,
      sh: [[[-4 + dx, 120 + dy], [4 + dx, 137 + dy], [-4 + dx, 138 + dy], [-12 + dx, 120 + dy]], [[30 + dx, 122 + dy], [36 + dx, 137 + dy], [30 + dx, 138 + dy], [24 + dx, 122 + dy]]]
    });
    cel(g2, [[12 + dx, 133 + dy], [32 + dx, 135 + dy], [38 + dx, 196], [26 + dx, 210], [16 + dx, 190]], { f: P.scarf.f, s: P.scarf.s, so: [-5, -4], l: P.scarf.l, lw: LW });
    line(g2, [[18 + dx, 152 + dy], [24 + dx, 192]], P.scarf.l, LW * 0.6);
  }

  // fx.js
  function speedLines(g2, drawing, o2) {
    const R = rng(3e3 + drawing * 31 + (o2.seed || 0));
    const col = o2.col || "#ffffff";
    g2.save();
    if (o2.type === "radial") {
      const n = o2.n || 90;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, w = (4e-3 + R() * 0.018) * (o2.wmul || 1), r0 = (o2.r0 || 160) + R() * 260, r1 = 2400;
        g2.fillStyle = rgba(col, (o2.a || 0.8) * (0.4 + R() * 0.6));
        g2.beginPath();
        g2.moveTo(o2.cx + Math.cos(a) * r0, o2.cy + Math.sin(a) * r0);
        g2.lineTo(o2.cx + Math.cos(a - w) * r1, o2.cy + Math.sin(a - w) * r1);
        g2.lineTo(o2.cx + Math.cos(a + w) * r1, o2.cy + Math.sin(a + w) * r1);
        g2.fill();
      }
    } else {
      const n = o2.n || 70;
      for (let i = 0; i < n; i++) {
        const y = R() * H, L = 300 + R() * 1400, x = R() * (W + L) - L, h = 1 + R() * (o2.hmax || 7);
        const gr = g2.createLinearGradient(x, 0, x + L, 0);
        gr.addColorStop(0, rgba(col, 0));
        gr.addColorStop(0.3, rgba(col, (o2.a || 0.7) * (0.4 + R() * 0.6)));
        gr.addColorStop(1, rgba(col, 0));
        g2.fillStyle = gr;
        g2.fillRect(x, y, L, h);
      }
    }
    g2.restore();
  }
  function flare(e2, x, y, s = 1, col = "#bfe6ff", o2 = {}) {
    e2.save();
    e2.globalCompositeOperation = "lighter";
    const core = e2.createRadialGradient(x, y, 0, x, y, 180 * s);
    core.addColorStop(0, rgba("#ffffff", 0.95));
    core.addColorStop(0.12, rgba(col, 0.6));
    core.addColorStop(1, rgba(col, 0));
    e2.fillStyle = core;
    e2.beginPath();
    e2.arc(x, y, 180 * s, 0, TAU);
    e2.fill();
    const L = (o2.streak ?? 900) * s, hh = 5 * s;
    const gr = e2.createLinearGradient(x - L, 0, x + L, 0);
    gr.addColorStop(0, rgba(col, 0));
    gr.addColorStop(0.5, rgba(mix(col, "#ffffff", 0.6), 0.9));
    gr.addColorStop(1, rgba(col, 0));
    e2.fillStyle = gr;
    e2.fillRect(x - L, y - hh, L * 2, hh * 2);
    e2.fillStyle = rgba("#ffffff", 0.8);
    e2.fillRect(x - L * 0.3, y - 1.2 * s, L * 0.6, 2.4 * s);
    const spikes = o2.spikes ?? 6, rot = o2.rot ?? 0.3;
    for (let k = 0; k < spikes; k++) {
      const a = rot + k * TAU / spikes, len = (k % 2 ? 160 : 300) * s;
      e2.save();
      e2.translate(x, y);
      e2.rotate(a);
      const sg = e2.createLinearGradient(0, 0, len, 0);
      sg.addColorStop(0, rgba("#ffffff", 0.8));
      sg.addColorStop(1, rgba(col, 0));
      e2.fillStyle = sg;
      e2.beginPath();
      e2.moveTo(0, -3 * s);
      e2.lineTo(len, 0);
      e2.lineTo(0, 3 * s);
      e2.fill();
      e2.restore();
    }
    if (o2.ghosts !== false) {
      const cx = W / 2, cy = H / 2, dx = cx - x, dy = cy - y;
      const G = [[0.35, 40, "#7fffd4", 0.16], [0.62, 22, "#ff9fe0", 0.22], [1.15, 70, "#8fb0ff", 0.1], [1.4, 30, "#ffe08a", 0.18], [1.75, 110, "#b08aff", 0.07]];
      for (const [k, r, c, a] of G) {
        const gx = x + dx * k * 2, gy = y + dy * k * 2;
        e2.fillStyle = rgba(c, a * (o2.ghostA ?? 1));
        e2.beginPath();
        for (let j = 0; j < 6; j++) {
          const aa = j * TAU / 6 + 0.3;
          e2[j ? "lineTo" : "moveTo"](gx + Math.cos(aa) * r * s, gy + Math.sin(aa) * r * s);
        }
        e2.fill();
      }
    }
    e2.restore();
  }
  function lamp(g2, e2, x, y, r, col, a = 1) {
    if (g2) {
      g2.fillStyle = mix(col, "#ffffff", 0.7);
      g2.beginPath();
      g2.arc(x, y, r * 0.45, 0, TAU);
      g2.fill();
    }
    if (e2) {
      const gr = e2.createRadialGradient(x, y, 0, x, y, r * 3);
      gr.addColorStop(0, rgba(col, a));
      gr.addColorStop(0.3, rgba(col, a * 0.5));
      gr.addColorStop(1, rgba(col, 0));
      e2.fillStyle = gr;
      e2.beginPath();
      e2.arc(x, y, r * 3, 0, TAU);
      e2.fill();
    }
  }

  // post.js
  var VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0,1); }`;
  var PRE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene, glow; uniform vec2 px; uniform float thr, sk;
vec3 tap(vec2 q){ vec3 s = texture(scene,q).rgb; float l = dot(s, vec3(.3,.55,.15)); return texture(glow,q).rgb + s * smoothstep(thr, thr+.25, l) * sk; }
void main(){ vec3 c = tap(uv) * .4 + (tap(uv+px*vec2(1,1)) + tap(uv+px*vec2(-1,1)) + tap(uv+px*vec2(1,-1)) + tap(uv+px*vec2(-1,-1))) * .15; o = vec4(c,1); }`;
  var DOWN = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 px;
void main(){ vec3 c = texture(src,uv).rgb*.25 + (texture(src,uv+px*vec2(1,1)).rgb + texture(src,uv+px*vec2(-1,1)).rgb + texture(src,uv+px*vec2(1,-1)).rgb + texture(src,uv+px*vec2(-1,-1)).rgb)*.1875; o = vec4(c,1); }`;
  var BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D src; uniform vec2 dir;
void main(){ float w[5] = float[](.2270270270, .1945945946, .1216216216, .0540540541, .0162162162);
  vec3 c = texture(src,uv).rgb*w[0]; for(int i=1;i<5;i++){ c += (texture(src,uv+dir*float(i)*1.5).rgb + texture(src,uv-dir*float(i)*1.5).rgb)*w[i]; } o = vec4(c,1); }`;
  var COMP = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D scene, b1, b2, b3, b4, subs; uniform vec2 res; uniform float frame, bloom, halo, soft, sat, lift, contrast, flick, expo, fade;
uniform float scan, grille, bleed, rshift, glow, corner, noiseA, power, track, hasSubs;
uniform vec3 tint, shadowTint;
float h1(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec3 rgb2yc(vec3 c){ float Y = dot(c, vec3(.299,.587,.114)); return vec3(Y, (c.b-Y)*.564, (c.r-Y)*.713); }
vec3 yc2rgb(vec3 y){ return vec3(y.x+1.403*y.z, y.x-.344*y.y-.714*y.z, y.x+1.773*y.y); }
// Videotape signal: luma sharp, chroma smeared horizontally (NTSC/VHS chroma bandwidth is only a fraction of luma's), red shifted slightly right
vec3 samp(vec2 q){
  vec2 s = 1.0/res;
  vec3 c0 = texture(scene, q).rgb;
  vec3 bl = (texture(scene,q+s*vec2(1,0)).rgb + texture(scene,q-s*vec2(1,0)).rgb + texture(scene,q+s*vec2(0,1)).rgb + texture(scene,q-s*vec2(0,1)).rgb)*.25;
  float Y = rgb2yc(mix(c0, bl, soft)).x;
  float cb = 0.0, cr = 0.0; float n = 0.0;
  for (int i = -4; i <= 4; i++) { float fi = float(i); if (abs(fi) > bleed*.5) continue;
    cb += rgb2yc(texture(scene, q + s*vec2(fi, 0)).rgb).y;
    cr += rgb2yc(texture(scene, q + s*vec2(fi - rshift, 0)).rgb).z; n += 1.0; }
  return yc2rgb(vec3(Y, cb/n, cr/n));
}
void main(){
  vec2 q = uv;
  // CRT power-on: a bright dot first stretches horizontally into a line, then opens vertically
  float pw = power, sy = 1.0, sx = 1.0, boost = 0.0;
  if (pw < 1.0) { sx = smoothstep(0.0, .3, pw); sy = max(.003, smoothstep(.3, 1.0, pw)); boost = pow(1.0-sy, 3.0); }
  q = vec2(.5 + (q.x-.5)/max(sx,.001), .5 + (q.y-.5)/sy);
  // Tape tracking noise: per-line horizontal tearing + one rolling noise band + head-switching bar at the bottom
  float band = 0.0;
  if (track > 0.0) {
    float by = fract(h1(floor(frame)) * .7 + .15);
    band = smoothstep(.07, .0, abs(uv.y - by)) ;
    float line = floor(uv.y * res.y / 2.0);
    q.x += (h1(line*.13 + frame*7.1) - .5) * .012 * track * (1.0 + band * 5.0);
    q.x += band * track * .03 * sin(frame * 3.0);
    q.y += (h1(frame*1.3) - .5) * .012 * track;
    if (uv.y < .05) q.x += .03 * track * (h1(floor(uv.y*res.y) + frame) - .3);
  }
  vec3 c = samp(q) * expo;
  vec3 B = texture(b1,q).rgb*.55 + texture(b2,q).rgb*.6 + texture(b3,q).rgb*.5 + texture(b4,q).rgb*.4;
  vec3 Hh = (texture(b3,q).rgb + texture(b4,q).rgb*1.3) * vec3(1.0,.32,.16);
  c += B * bloom + Hh * halo;
  c = clamp(c, 0.0, 1.0);
  float l = dot(c, vec3(.299,.587,.114));
  c = clamp(mix(vec3(l), c, sat), 0.0, 1.0);
  c = mix(c, c*c*(3.0-2.0*c), contrast);
  c = c * tint;
  c = c*(1.0-lift) + lift*shadowTint;
  c = mix(c, vec3(dot(c,vec3(.33))), fade);
  // Subtitles: part of what is recorded on the tape, so they get scanlines and grille too (but not the grade)
  if (hasSubs > 0.5) { vec4 sb = texture(subs, q); c = mix(c, sb.rgb, sb.a); }
  // phosphor glow (bright areas spill into their surroundings)
  vec3 gb = texture(b1,q).rgb*.6 + texture(b2,q).rgb*.4;
  c += glow * max(gb - .15, 0.0);
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) c = vec3(0);
  // signal noise + tracking noise band
  vec2 P = uv*res;
  c += (h2(P + frame*17.0) - .5) * noiseA;
  if (track > 0.0) { float nz = h2(vec2(floor(P.x/3.0), floor(P.y/2.0)) + frame*31.0); c = mix(c, vec3(nz), band * .75 * track); c = mix(c, vec3(dot(c, vec3(.33))), band*.5*track); }
  // scanlines: 3px period, dark gaps narrow in bright areas
  float L = dot(clamp(c,0.,1.), vec3(.3,.59,.11));
  float ph = .5 - .5*cos(6.2831853 * (P.y) / 3.0);
  c *= 1.0 - scan * ph * (1.0 - .6*L);
  // grille: RGB vertical stripes
  int gx = int(mod(floor(P.x), 3.0));
  vec3 m = vec3(1.0 - grille); if (gx == 0) m.r = 1.0 + grille*2.0; else if (gx == 1) m.g = 1.0 + grille*2.0; else m.b = 1.0 + grille*2.0;
  c *= m;
  // corner vignette (no curved black border)
  vec2 u2 = (uv - .5) * 2.0;
  c *= 1.0 - corner * (u2.x*u2.x*u2.y*u2.y*2.0 + .25*(u2.x*u2.x + u2.y*u2.y));
  c *= 1.0 + (h1(frame*.73)-.5)*flick;
  c = c * (1.0 + boost * 1.5) + boost * vec3(.85, .9, 1.0) * smoothstep(.006, 0.0, abs(uv.y-.5)) * step(abs(uv.x-.5), sx*.5);
  o = vec4(clamp(c,0.,1.),1);
}`;
  function makePost(cv) {
    const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false });
    const W2 = cv.width, H2 = cv.height;
    const sh = (t, s) => {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
      return x;
    };
    const prog = (fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, "p");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    };
    const P = { pre: prog(PRE), down: prog(DOWN), blur: prog(BLUR), comp: prog(COMP) };
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (w, h) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
    const fbo = (w, h) => {
      const t = tex(w, h), f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, w, h };
    };
    const tScene = tex(W2, H2), tGlow = tex(W2, H2), tSubs = tex(W2, H2);
    const L = [2, 4, 8, 16].map((d) => ({ a: fbo(Math.ceil(W2 / d), Math.ceil(H2 / d)), b: fbo(Math.ceil(W2 / d), Math.ceil(H2 / d)) }));
    const U = (p, n) => gl.getUniformLocation(p, n);
    const draw = (target) => {
      if (target) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.f);
        gl.viewport(0, 0, target.w, target.h);
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W2, H2);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const bindT = (unit, t) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
    };
    const upload = (t, c) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
    };
    const params = {
      bloom: 0.85,
      halo: 0.22,
      thr: 0.9,
      sk: 0.12,
      soft: 0.2,
      sat: 1.05,
      lift: 0.04,
      contrast: 0.15,
      flick: 0.01,
      expo: 1.06,
      fade: 0.03,
      scan: 0.18,
      grille: 0.06,
      bleed: 7,
      rshift: 2,
      glow: 0.35,
      corner: 0.28,
      noiseA: 0.018,
      power: 1,
      track: 0,
      tint: [1, 0.985, 0.97],
      shadowTint: [0.16, 0.08, 0.22]
    };
    function render2(scene, glow, frame2, subs = null, over = {}) {
      const o2 = Object.assign({}, params, over);
      upload(tScene, scene);
      upload(tGlow, glow);
      if (subs) upload(tSubs, subs);
      gl.useProgram(P.pre);
      bindT(0, tScene);
      bindT(1, tGlow);
      gl.uniform1i(U(P.pre, "scene"), 0);
      gl.uniform1i(U(P.pre, "glow"), 1);
      gl.uniform2f(U(P.pre, "px"), 1 / W2, 1 / H2);
      gl.uniform1f(U(P.pre, "thr"), o2.thr);
      gl.uniform1f(U(P.pre, "sk"), o2.sk);
      draw(L[0].a);
      for (let i = 0; i < L.length; i++) {
        const lv = L[i];
        if (i > 0) {
          gl.useProgram(P.down);
          bindT(0, L[i - 1].a.t);
          gl.uniform1i(U(P.down, "src"), 0);
          gl.uniform2f(U(P.down, "px"), 1 / L[i - 1].a.w, 1 / L[i - 1].a.h);
          draw(lv.a);
        }
        gl.useProgram(P.blur);
        gl.uniform1i(U(P.blur, "src"), 0);
        bindT(0, lv.a.t);
        gl.uniform2f(U(P.blur, "dir"), 1 / lv.a.w, 0);
        draw(lv.b);
        bindT(0, lv.b.t);
        gl.uniform2f(U(P.blur, "dir"), 0, 1 / lv.a.h);
        draw(lv.a);
      }
      const p = P.comp;
      gl.useProgram(p);
      bindT(0, tScene);
      for (let i = 0; i < 4; i++) bindT(i + 1, L[i].a.t);
      bindT(5, tSubs);
      ["scene", "b1", "b2", "b3", "b4", "subs"].forEach((n, i) => gl.uniform1i(U(p, n), i));
      gl.uniform2f(U(p, "res"), W2, H2);
      gl.uniform1f(U(p, "frame"), frame2);
      gl.uniform1f(U(p, "hasSubs"), subs ? 1 : 0);
      for (const k of ["bloom", "halo", "soft", "sat", "lift", "contrast", "flick", "expo", "fade", "scan", "grille", "bleed", "rshift", "glow", "corner", "noiseA", "power", "track"]) gl.uniform1f(U(p, k), o2[k]);
      gl.uniform3fv(U(p, "tint"), o2.tint);
      gl.uniform3fv(U(p, "shadowTint"), o2.shadowTint);
      draw(null);
    }
    return { render: render2, params, gl, P };
  }

  // chars.js
  var LW2 = 1.5;
  var TORSO = [[-204, 330], [-196, 206], [-154, 158], [-74, 138], [36, 138], [110, 156], [152, 204], [162, 330]];
  var BOYFACE = { face: [[-64, -44], [-67, -4], [-66, 30], [-62, 62], [-52, 88], [-30, 106], [4, 114], [28, 108], [42, 94], [50, 78], [52, 64], [55, 46], [57, 30], [52, 16], [55, 0], [56, -40], [18, -64], [-36, -64]] };
  var dk = (c, k = 0.4) => mix(c, "#000000", k);
  var lt = (c, k = 0.4) => mix(c, "#ffffff", k);
  var ST = (c, l) => ({ f: c, s: dk(c, 0.3), h: lt(c, 0.35), l: l || dk(c, 0.75), lw: LW2 * 1.1 });
  function torso(g2, P, col, SO, clipFn) {
    cel(g2, TORSO, { ...ST(col), so: [-30, -10], ho: [8, 6], clipFn });
  }
  function collar(g2, inner, band, SO) {
    cel(g2, poly([[-46, 134], [24, 134], [-12, 222]]), { f: inner, s: dk(inner, 0.15), so: [-4, -2], l: dk(inner, 0.7), lw: LW2 });
    cel(g2, poly([[-50, 132], [-36, 130], [-2, 228], [-14, 236]]), { ...ST(band), lw: LW2 });
    cel(g2, poly([[16, 130], [32, 134], [-22, 268], [-40, 262]]), { ...ST(band), so: [-4, -3], lw: LW2 });
  }
  function grip(g2, x0, y0, x1, y1, w, col, wrap) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2;
    cel(g2, poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]), { f: col, s: dk(col, 0.4), so: [-4, 0], l: "#0a0610", lw: LW2 * 1.2 });
    for (let k = 1; k < 7; k++) {
      const u = k / 7, cx = x0 + dx * u, cy = y0 + dy * u;
      cel(g2, poly([[cx - dx / 22, cy - dy / 22], [cx + nx * 0.8, cy + ny * 0.8], [cx + dx / 22, cy + dy / 22], [cx - nx * 0.8, cy - ny * 0.8]]), { f: wrap, l: dk(wrap, 0.6), lw: LW2 * 0.6 });
    }
    const gd = new Path2D();
    gd.ellipse(x0, y0, w * 1.15, w * 0.45, Math.atan2(dy, dx) + Math.PI / 2, 0, TAU);
    cel(g2, gd, { f: "#c9a227", s: "#7a5a10", so: [-3, -2], h: "#fff0a0", ho: [2, 2], l: "#2a1a05", lw: LW2 });
    const pm = new Path2D();
    pm.ellipse(x1, y1, w * 0.62, w * 0.62, 0, 0, TAU);
    cel(g2, pm, { f: "#c9a227", s: "#7a5a10", so: [-3, -2], l: "#2a1a05", lw: LW2 });
  }
  var HAIR2 = {
    spiky: {
      // Akano: black spikes, sharp bangs
      back: [[-78, -30], [-118, 0, 1], [-90, 30], [-112, 70, 1], [-70, 72], [-50, 96, 1], [-20, 76], [36, 62], [56, 20], [56, -20], [-10, -60]],
      cap: [[-88, 4], [-98, -36], [-136, -66, 1], [-84, -86], [-100, -136, 1], [-44, -108], [-36, -160, 1], [6, -110], [44, -148, 1], [46, -100], [100, -104, 1], [64, -66], [66, -40], [60, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-60, -86, -28, -92, -46, 2, -6], [-34, -92, 0, -94, -14, 16, 4], [-8, -94, 26, -88, 12, 6, 8], [18, -88, 50, -74, 44, 10, 10], [-96, -50, -62, -72, -92, 20, -8], [40, -76, 66, -50, 62, 12, 8]],
      strays: [[-30, -96, -60, -150, -8], [10, -100, 30, -150, 6]],
      side: [[-78, -44, -58, -58, -80, 70, -10]],
      halo: [-12, -14, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    },
    crop: {
      // Riku: short, neat samurai cut with a topknot
      back: [[-72, -30], [-84, 10], [-76, 52], [-50, 70], [-10, 64], [36, 50], [54, 16], [54, -20], [-10, -56]],
      cap: [[-80, 0], [-86, -44], [-64, -84], [-20, -98], [24, -94], [56, -74], [62, -44], [58, -12], [44, -36], [0, -54], [-54, -30]],
      locks: [[-56, -80, -24, -90, -44, -30, -2], [-30, -90, 6, -92, -10, -24, 2], [0, -92, 32, -86, 18, -26, 4], [24, -84, 54, -68, 46, -22, 5], [-86, -40, -62, -66, -80, -4, -4]],
      strays: [],
      side: [[-76, -40, -60, -52, -74, 30, -4]],
      halo: [-12, -12, 70, 56, Math.PI * 1.12, Math.PI * 1.85, 8, 7]
    },
    messy: {
      // Daichi: wild white hair
      back: [[-78, -30], [-112, 10, 1], [-96, 50], [-110, 96, 1], [-64, 84], [-30, 100, 1], [-10, 76], [36, 62], [56, 20], [56, -20], [-10, -60]],
      cap: [[-88, 4], [-110, -30, 1], [-94, -60], [-118, -96, 1], [-60, -100], [-50, -136, 1], [-10, -110], [24, -132, 1], [40, -100], [86, -110, 1], [64, -70], [80, -48, 1], [60, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-56, -86, -24, -94, -48, 0, -10], [-30, -94, 4, -96, -6, 10, 8], [-2, -96, 30, -90, 20, -2, -6], [24, -88, 56, -74, 52, 8, 10], [-96, -50, -60, -72, -98, 14, -10], [-76, -76, -40, -88, -66, -10, 6]],
      strays: [[-40, -98, -76, -134, -8], [20, -96, 60, -128, 8], [-80, -60, -128, -40, -6]],
      side: [[-78, -44, -58, -58, -84, 96, -12], [56, -40, 62, -30, 66, 60, 10]],
      halo: [-12, -10, 74, 60, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    },
    bob: {
      // Hikari: rounded bob to the jaw
      back: [[-80, -30], [-98, 20], [-98, 90], [-74, 118], [-30, 110], [20, 96], [56, 70], [60, 20], [56, -20], [-10, -60]],
      cap: [[-90, 4], [-96, -44], [-70, -90], [-24, -106], [24, -102], [60, -80], [68, -46], [62, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-56, -86, -24, -94, -42, -6, -2], [-28, -94, 6, -96, -10, -2, 2], [0, -96, 32, -90, 16, -6, 4], [24, -88, 58, -72, 44, -2, 6], [-96, -50, -60, -72, -90, 8, -6]],
      strays: [[0, -100, 14, -118, 4]],
      side: [[-86, -40, -62, -56, -78, 116, -6], [54, -40, 64, -28, 62, 104, 6]],
      halo: [-12, -10, 74, 60, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    },
    shaggy: {
      // Kage: dark, shaggy, a long lock over one eye
      back: [[-78, -30], [-104, 20, 1], [-88, 60], [-92, 96, 1], [-52, 84], [-20, 92, 1], [10, 70], [40, 60], [58, 20], [56, -20], [-10, -60]],
      cap: [[-88, 4], [-104, -44, 1], [-80, -70], [-92, -108, 1], [-40, -104], [-20, -126, 1], [16, -104], [56, -110, 1], [56, -78], [70, -50], [60, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-58, -86, -26, -94, -46, -2, -6], [-30, -94, 2, -96, -12, 6, 4], [2, -96, 40, -88, 40, 44, 12], [26, -86, 62, -68, 58, 30, 10], [-96, -50, -60, -72, -96, 18, -8]],
      strays: [[-20, -100, -40, -130, -6], [30, -98, 60, -122, 6]],
      side: [[-78, -44, -58, -58, -82, 80, -10]],
      halo: [-12, -12, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    },
    long: {
      // Mei: long straight hair, blunt "hime" fringe
      back: [[-84, -40], [-112, 40], [-124, 200], [-112, 330], [-40, 330], [40, 330], [76, 210], [68, 60], [58, -20], [-10, -64]],
      cap: [[-92, 4], [-98, -44], [-72, -90], [-24, -108], [24, -104], [62, -82], [70, -46], [64, -8], [48, -30], [0, -54], [-60, -34]],
      locks: [[-62, -84, -30, -94, -48, -16, 0], [-34, -94, -2, -98, -18, -14, 0], [-6, -98, 26, -94, 10, -14, 0], [20, -90, 50, -78, 38, -16, 0], [44, -76, 66, -52, 58, -14, 0], [-98, -50, -62, -74, -88, -12, 0]],
      strays: [],
      side: [[-104, -40, -58, -56, -86, 300, -4], [-82, -10, -60, -20, -110, 260, -8], [52, -40, 70, -26, 72, 250, 4]],
      halo: [-12, -12, 74, 60, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    },
    pony: {
      // Sora: high ponytail, neat side locks
      back: [[-78, -30], [-92, 20], [-86, 70], [-56, 88], [-18, 80], [36, 62], [56, 20], [56, -20], [-10, -60]],
      cap: [[-88, 4], [-94, -44], [-70, -88], [-24, -104], [24, -100], [58, -78], [66, -46], [60, -8], [46, -30], [0, -54], [-58, -34]],
      locks: [[-56, -86, -24, -94, -40, -8, -4], [-26, -94, 8, -96, -6, -2, 4], [4, -96, 38, -88, 28, -10, 6], [30, -86, 62, -70, 54, 0, 6], [-96, -50, -60, -72, -86, 12, -6]],
      strays: [[10, -98, 26, -116, 4]],
      side: [[-80, -44, -58, -58, -78, 108, -8], [56, -40, 62, -30, 60, 80, 6]],
      halo: [-12, -10, 72, 58, Math.PI * 1.12, Math.PI * 1.85, 8, 8]
    }
  };
  var OUT = {
    ninja: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, c.gi, SO, (gg) => {
          gg.fillStyle = dk(c.gi, 0.25);
          gg.fill(poly([[-196, 206], [-154, 158], [-150, 330], [-204, 330]]));
        });
        collar(g2, "#2a2a34", dk(c.gi, 0.35), SO);
        cel(g2, poly([[-60, 290], [130, 270], [140, 310], [-60, 330]]), { ...ST("#3a3a46") });
      },
      over(g2, P, SO, E, ph) {
        cel(g2, [[-56, 112], [-20, 106], [30, 110], [44, 118], [44, 146], [10, 152], [-30, 150], [-60, 144]], { ...ST(c.scarf), so: [-4, -6], ho: [0, 3] });
        line(g2, [[-30, 118], [-24, 148]], dk(c.scarf, 0.5), 1.2);
        line(g2, [[12, 116], [16, 150]], dk(c.scarf, 0.5), 1.2);
      }
    }),
    armour: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, c.plate, SO, (gg) => {
          for (let y = 176; y < 330; y += 30) {
            gg.fillStyle = dk(c.plate, 0.35);
            gg.fillRect(-220, y, 420, 4);
            gg.fillStyle = "#f2f4fa";
            for (let x = -190; x < 170; x += 16) gg.fillRect(x, y + 10, 6, 3);
          }
        });
        collar(g2, "#f2f4fa", "#f2f4fa", SO);
        for (const sd of [[[-214, 168], [-128, 150], [-118, 266], [-210, 290]], [[98, 150], [170, 166], [178, 282], [106, 266]]])
          cel(g2, poly(sd), { ...ST(c.plate), so: [-8, -4], clipFn: (gg) => {
            for (let y = 160; y < 300; y += 24) {
              gg.fillStyle = dk(c.plate, 0.4);
              gg.fillRect(-230, y, 430, 3);
              gg.fillStyle = "#f2f4fa";
              for (let x = -220; x < 190; x += 14) gg.fillRect(x, y + 8, 5, 3);
            }
          } });
        const mon = new Path2D();
        mon.arc(-80, 230, 20, 0, TAU);
        cel(g2, mon, { f: "#f2f4fa", l: dk(c.plate, 0.7), lw: LW2 });
        for (let k = 0; k < 3; k++) {
          const a = -Math.PI / 2 + k * TAU / 3;
          cel(g2, poly([[-80, 230], [-80 + Math.cos(a - 0.5) * 16, 230 + Math.sin(a - 0.5) * 16], [-80 + Math.cos(a + 0.5) * 16, 230 + Math.sin(a + 0.5) * 16]]), { f: c.plate });
        }
      }
    }),
    kimono: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, c.robe, SO, c.pattern ? (gg) => c.pattern(gg) : null);
        collar(g2, c.inner, c.band, SO);
        cel(g2, poly([[-150, 296], [140, 280], [146, 320], [-150, 334]]), { ...ST(c.obi) });
      }
    }),
    vest: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, c.inner, SO);
        collar(g2, "#2a2420", dk(c.inner, 0.2), SO);
        cel(g2, poly([[-204, 330], [-196, 206], [-154, 158], [-74, 138], [-60, 180], [-60, 330]]), { ...ST(c.vest), so: [-10, -6] });
        cel(g2, poly([[30, 140], [36, 138], [110, 156], [152, 204], [162, 330], [50, 330], [56, 200]]), { ...ST(c.vest), so: [-10, -6] });
        line(g2, [[-150, 300], [150, 286]], "#a08050", 6);
      }
    }),
    miko: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, "#f4f2fa", SO, (gg) => {
          gg.fillStyle = c.trim;
          gg.fillRect(-220, 300, 430, 40);
        });
        collar(g2, "#ffffff", c.trim, SO);
        cel(g2, poly([[-160, 300], [150, 290], [154, 334], [-160, 334]]), { ...ST(c.hakama) });
        for (const x of [-40, 60]) cel(g2, poly([[x - 8, 300], [x + 8, 298], [x + 14, 334], [x - 14, 334]]), { f: lt(c.hakama, 0.3), l: dk(c.hakama, 0.7), lw: LW2 });
      }
    }),
    scout: (c) => ({
      under(g2, P, SO) {
        torso(g2, P, c.coat, SO, (gg) => {
          gg.fillStyle = c.trim;
          gg.fill(poly([[-172, 214], [-156, 190], [-138, 330], [-160, 330]]));
          gg.fill(poly([[136, 190], [152, 214], [144, 330], [122, 330]]));
        });
        cel(g2, poly([[-78, 146], [-54, 120], [26, 120], [48, 146], [26, 160], [-54, 160]]), { ...ST(c.coat), so: [-8, -8] });
        cel(g2, poly([[60, 156], [96, 160], [-110, 330], [-150, 330]]), { ...ST("#5a3a22") });
        const mon = new Path2D();
        mon.arc(40, 214, 16, 0, TAU);
        cel(g2, mon, { f: "#e2b24e", s: "#9a6c28", so: [-3, -3], h: "#fff0b0", ho: [2, 2], l: "#4d3210", lw: LW2 });
      },
      over(g2, P, SO) {
        cel(g2, [[-44, 124], [-20, 119], [30, 121], [50, 125], [51, 134], [26, 137], [-20, 135], [-45, 133]], { ...ST(c.scarf), so: [-4, -8] });
        cel(g2, [[12, 133], [32, 135], [38, 196], [26, 210], [16, 190]], { ...ST(c.scarf), so: [-5, -4] });
      }
    })
  };
  function fox(g2, x, y, s, ph, tip = "#ff9a2a") {
    g2.save();
    g2.translate(x, y);
    g2.scale(s, s);
    for (let k = 8; k >= 0; k--) {
      const a = -Math.PI * 0.86 + k * Math.PI * 0.058, tail = flutter(-30, 24, a, 96 - Math.abs(k - 4) * 4, 12, 8, 0.8, ph * TAU + k * 0.7, -12);
      cel(g2, ribbon(tail, (u) => Math.sin(Math.min(1, u * 1.15) * Math.PI) * 30 + 5), { f: k % 2 ? "#f4f0fa" : "#fbf8ff", s: "#c8c0dc", so: [-5, -3], l: "#4a3a6a", lw: LW2, clipFn: (gg) => {
        gg.fillStyle = tip;
        const [tx, ty] = tail[tail.length - 1];
        gg.beginPath();
        gg.arc(tx, ty, 30, 0, TAU);
        gg.fill();
      } });
    }
    const body2 = new Path2D();
    body2.ellipse(0, 20, 50, 36, -0.2, 0, TAU);
    cel(g2, body2, { f: "#fbf8ff", s: "#c8c0dc", so: [-8, -6], l: "#4a3a6a", lw: LW2 * 1.2 });
    cel(g2, [[22, -36], [40, -74, 1], [52, -40], [76, -60, 1], [74, -24], [100, -8, 1], [70, 6], [34, 2]], { f: "#fbf8ff", s: "#c8c0dc", so: [-6, -4], l: "#4a3a6a", lw: LW2 * 1.2 });
    for (const [a, b] of [[[30, -42], [40, -66], [46, -42]], [[60, -44], [72, -56], [70, -34]]]) cel(g2, poly([a, b, [(a[0] + b[0]) / 2 + 4, a[1]]]), { f: "#ff9aa8" });
    line(g2, [[52, -22], [60, -20]], "#2a1a40", 2.4);
    g2.fillStyle = "#2a1a40";
    g2.beginPath();
    g2.arc(98, -8, 3, 0, TAU);
    g2.fill();
    cel(g2, poly([[60, -6], [70, -2], [60, 2]]), { f: "#ff6a3a" });
    g2.restore();
  }
  function flower(g2, x, y, r, col) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5, p = new Path2D();
      p.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.38, a, 0, TAU);
      cel(g2, p, { f: col, s: dk(col, 0.2), so: [-2, -1], l: dk(col, 0.65), lw: LW2 * 0.7 });
    }
    const c = new Path2D();
    c.arc(x, y, r * 0.28, 0, TAU);
    cel(g2, c, { f: "#ffd23f", l: "#8a5a10", lw: LW2 * 0.6 });
  }
  function ofuda(g2, x, y, a, col) {
    g2.save();
    g2.translate(x, y);
    g2.rotate(a);
    cel(g2, poly([[-12, -40], [12, -40], [12, 40], [-12, 40]]), { f: "#fffaf0", s: "#d8d0c0", so: [-3, 0], l: "#5a4a3a", lw: LW2 });
    g2.fillStyle = col;
    for (let k = 0; k < 4; k++) g2.fillRect(-5, -28 + k * 16, 10, 8);
    g2.restore();
  }
  function headband(g2, c, ph) {
    const t1 = flutter(-92, -54, Math.PI + 0.3, 150, 12, 10, 1.1, ph * TAU, 20), t2 = flutter(-92, -48, Math.PI + 0.6, 130, 12, 12, 1.1, ph * TAU + 1.3, 30);
    for (const t of [t2, t1]) cel(g2, ribbon(t, (u) => 16 - u * 6), { ...ST(c) });
    cel(g2, [[-94, -40], [-88, -72], [-36, -86], [20, -82], [64, -66], [68, -46], [20, -60], [-34, -66], [-90, -28]], { ...ST(c), so: [-3, -4] });
    cel(g2, poly([[-24, -80], [26, -76], [28, -54], [-22, -60]]), { f: "#c8d0e0", s: "#7a8098", so: [-4, -3], h: "#ffffff", ho: [2, 2], l: "#2a2a3a", lw: LW2 });
    line(g2, [[-4, -76], [-12, -60], [14, -58]], "#2a2a3a", 2.4);
  }
  function helmetBack(g2, col) {
    cel(g2, [[-60, -70], [-120, -40], [-150, 30, 1], [-120, 54], [-64, 40], [-30, 0]], { ...ST(col), so: [-8, -4], clipFn: (gg) => {
      for (let y = -50; y < 60; y += 20) {
        gg.fillStyle = dk(col, 0.4);
        gg.fillRect(-170, y, 160, 3);
        gg.fillStyle = "#f2f4fa";
        for (let x = -160; x < -20; x += 12) gg.fillRect(x, y + 7, 4, 3);
      }
    } });
  }
  function helmet(g2, col) {
    cel(g2, [[-100, -44], [-104, -92], [-78, -132], [-26, -150], [26, -144], [64, -114], [74, -70], [72, -46], [20, -60], [-40, -62]], { ...ST(col), so: [-10, -6], ho: [6, 4], clipFn: (gg) => {
      gg.fillStyle = dk(col, 0.3);
      for (let x = -90; x < 80; x += 18) gg.fillRect(x, -160, 3, 120);
      gg.fillStyle = "#e2b24e";
      for (let x = -84; x < 72; x += 18) {
        gg.beginPath();
        gg.arc(x, -72, 2.6, 0, TAU);
        gg.fill();
      }
    } });
    cel(g2, [[-106, -50], [-40, -66], [20, -64], [76, -52], [80, -36], [20, -46], [-40, -48], [-108, -34]], { ...ST(dk(col, 0.25)), so: [-2, -3] });
    cel(g2, poly([[-104, -64], [-138, -84], [-150, -50], [-108, -36]]), { ...ST(col), so: [-4, -4] });
    const gold = { f: "#e2b24e", s: "#9a6c28", so: [-3, -2], h: "#fff0b0", ho: [2, 2], l: "#4d3210", lw: LW2 };
    cel(g2, poly([[-18, -62], [-6, -62], [-10, -196]]), gold);
    cel(g2, [[-14, -64], [-40, -120], [-70, -176, 1], [-52, -118], [-24, -62]], gold);
    cel(g2, [[-4, -64], [20, -122], [44, -180, 1], [34, -116], [8, -62]], gold);
    const m = new Path2D();
    m.arc(-12, -66, 10, 0, TAU);
    cel(g2, m, gold);
  }
  function satchel(g2) {
    cel(g2, poly([[-150, 168], [-126, 160], [110, 300], [92, 318]]), { ...ST("#8a5a3a"), lw: LW2 });
    for (let k = 0; k < 4; k++) {
      const x = 70 + k * 14, y = 236 - k * 6;
      cel(g2, [[x, y + 30], [x - 10, y - 4, 1], [x - 2, y - 22], [x + 8, y - 4, 1]], { f: k % 2 ? "#4caf50" : "#7ad07a", s: "#2e7d32", so: [-2, 0], l: "#1b4d1e", lw: LW2 * 0.7 });
    }
    cel(g2, [[40, 250], [156, 238], [166, 326], [50, 334]], { ...ST("#a8744a"), so: [-6, -4] });
    cel(g2, [[36, 248], [158, 236], [160, 276], [100, 292], [40, 286]], { ...ST("#8a5a3a"), so: [-4, -4] });
    const bt = new Path2D();
    bt.arc(100, 286, 7, 0, TAU);
    cel(g2, bt, { f: "#ffd23f", l: "#6a4a10", lw: LW2 * 0.7 });
    flower(g2, 134, 254, 9, "#ff8ab4");
  }
  function bow(g2) {
    const pts = [[70, -190], [150, -60], [196, 100], [206, 330]];
    const p = path(pts, false);
    g2.save();
    g2.lineCap = "round";
    g2.strokeStyle = "#2a1408";
    g2.lineWidth = 14;
    g2.stroke(p);
    g2.strokeStyle = "#8a4a24";
    g2.lineWidth = 9;
    g2.stroke(p);
    g2.strokeStyle = "#c87a44";
    g2.lineWidth = 3;
    g2.stroke(p);
    g2.restore();
    line(g2, [[70, -190], [206, 330]], "#f4ecd8", 1.6);
    for (const [x, y] of [[178, 40], [184, 60]]) cel(g2, poly([[x - 9, y], [x + 9, y - 4], [x + 11, y + 8], [x - 7, y + 12]]), { f: "#18b4b0", l: "#063a38", lw: LW2 * 0.7 });
  }
  var HK = { robe: "#fde6ef", trim: "#f0609a", obi: "#ea5a92", hakama: "#e4558c" };
  function sakura(g2, x, y, r, a = 0) {
    for (let k = 0; k < 5; k++) {
      const t = a + k * TAU / 5, p = new Path2D();
      p.ellipse(x + Math.cos(t) * r * 0.55, y + Math.sin(t) * r * 0.55, r * 0.5, r * 0.34, t, 0, TAU);
      g2.fillStyle = k % 2 ? "#ff9cc0" : "#ff8ab4";
      g2.fill(p);
    }
    g2.fillStyle = "#ffd86a";
    g2.beginPath();
    g2.arc(x, y, r * 0.22, 0, TAU);
    g2.fill();
  }
  var hikariOutfit = {
    // Hikari's design: sakura-print kimono, pink trim, wide pink obi with a bow, pink hakama
    under(g2, P, SO) {
      torso(g2, P, HK.robe, SO, (gg) => {
        [[-170, 200, 16], [-120, 260, 12], [-60, 200, 10], [70, 190, 14], [120, 250, 16], [-150, 300, 12], [40, 236, 9], [140, 300, 10]].forEach(([x, y, r], i) => sakura(gg, x, y, r, i));
        gg.fillStyle = HK.hakama;
        gg.fillRect(-230, 318, 440, 30);
      });
      collar(g2, "#ffffff", HK.trim, SO);
      cel(g2, poly([[-158, 272], [146, 258], [150, 318], [-162, 330]]), { ...ST(HK.obi), so: [-6, -4] });
      line(g2, [[-160, 286], [148, 272]], dk(HK.obi, 0.35), 1.4);
      for (const sd of [-1, 1]) cel(g2, [[-60, 292], [-60 + sd * 46, 266], [-60 + sd * 58, 300], [-60 + sd * 40, 318]], { ...ST(HK.obi), so: [-3, -3] });
      const k = new Path2D();
      k.ellipse(-60, 294, 12, 14, 0, 0, TAU);
      cel(g2, k, { ...ST(dk(HK.obi, 0.1)) });
      cel(g2, poly([[-66, 306], [-54, 306], [-48, 334], [-72, 334]]), { ...ST(HK.obi) });
    }
  };
  var T = (f, s, h, l) => ({ f, s, h, l });
  var CHARS = {
    akane: {
      name: "Akano Ikaro",
      boy: true,
      hairSet: "spiky",
      ponytail: false,
      col: "#e8303a",
      hair: T("#262634", "#121219", "#5a5a80", "#05050a"),
      eye: T("#f2a900", "#a86a00", "#ffe08a", "#4d3210"),
      outfit: OUT.ninja({ gi: "#2a2a36", scarf: "#d6243a" }),
      expr: "determined",
      behind: (g2) => grip(g2, -150, 150, -250, -70, 22, "#1a1a22", "#c8102e"),
      front: (g2, P, SO, E, ph) => {
        cel(g2, [[-69, 34], [-30, 44], [10, 42], [44, 38], [60, 32, 1], [56, 60], [46, 86], [26, 106], [4, 117], [-24, 108], [-48, 90], [-64, 62]], { f: "#24242e", s: "#121218", so: [-10, 0], h: "#4a4a5a", ho: [3, 2], l: "#05050a", lw: LW2 * 1.1 });
        line(g2, [[-40, 70], [-6, 74], [30, 66]], "#3a3a48", 1.4);
        line(g2, [[-69, 34], [-30, 44], [10, 42], [44, 38], [60, 32]], "#c8102e", 2.6);
        headband(g2, "#c8102e", ph);
      }
    },
    riku: {
      name: "Riku Triazaki",
      boy: true,
      hairSet: "crop",
      ponytail: false,
      col: "#2f6fe0",
      hair: T("#1e2238", "#0f1222", "#4a547e", "#05060f"),
      eye: T("#4a86ff", "#1f4fbf", "#b8d8ff", "#0a1840"),
      outfit: OUT.armour({ plate: "#1f4fbf" }),
      expr: "determined",
      behind: (g2) => {
        grip(g2, 110, 160, 230, -150, 26, "#16162a", "#f2f4fa");
        helmetBack(g2, "#1f4fbf");
      },
      front: (g2) => helmet(g2, "#1f4fbf")
    },
    daichi: {
      name: "Daichi",
      boy: true,
      hairSet: "messy",
      ponytail: false,
      col: "#ff8a1f",
      hair: T("#f3f1ec", "#c0b8d0", "#ffffff", "#5a5470"),
      eye: T("#ff8a00", "#b85a00", "#ffd08a", "#4d2a00"),
      outfit: OUT.kimono({ robe: "#ff8a1f", inner: "#fff4e0", band: "#5a2a08", obi: "#3a2a1e" }),
      expr: "smile",
      front: (g2, P, SO, E, ph) => fox(g2, -158, 236, 1.32, ph),
      frontClose: (g2, P, SO, E, ph) => fox(g2, -200, 120, 1.25, ph)
    },
    hikari: {
      name: "Hikari",
      boy: false,
      hairSet: "bob",
      ponytail: false,
      col: "#ffd23f",
      hair: T("#f1df9a", "#c9a85a", "#fff6d0", "#6a4a18"),
      eye: T("#e48a1d", "#a8580a", "#ffd08a", "#4d2a05"),
      outfit: hikariOutfit,
      expr: "smile",
      front: (g2) => {
        satchel(g2);
        flower(g2, -74, -70, 20, "#ff8ab4");
      }
    },
    kage: {
      name: "Kage",
      boy: true,
      hairSet: "shaggy",
      ponytail: false,
      col: "#7a5cff",
      hair: T("#2a2420", "#14100d", "#5a4e44", "#050403"),
      eye: T("#c98a2b", "#8a5a12", "#ffd08a", "#3a2405"),
      outfit: OUT.vest({ inner: "#1e1c22", vest: "#5a3d2b" }),
      expr: "smile",
      E: { lid: 0.3 }
    },
    mei: {
      name: "Mei",
      boy: false,
      hairSet: "long",
      ponytail: false,
      col: "#e0407a",
      hair: T("#6b3fa0", "#45256e", "#a884d8", "#24103e"),
      eye: T("#e0407a", "#9a2050", "#ffb0d0", "#40081e"),
      outfit: OUT.miko({ trim: "#9a6ad8", hakama: "#6b3fa0" }),
      expr: "determined",
      front: (g2) => {
        const b = new Path2D();
        b.arc(-84, -64, 9, 0, TAU);
        cel(g2, b, { f: "#e2b24e", s: "#9a6c28", so: [-2, -2], h: "#fff0b0", ho: [1, 1], l: "#4d3210", lw: LW2 });
        line(g2, [[-84, -56], [-90, -20]], "#e0407a", 3);
        line(g2, [[-80, -56], [-80, -24]], "#e0407a", 3);
        ofuda(g2, 140, 120, 0.2, "#9a2050");
      }
    },
    sora: {
      name: "Sora",
      boy: false,
      hairSet: "pony",
      ponytail: true,
      tie: "#18b4b0",
      col: "#18b4b0",
      hair: T("#2a3644", "#161e28", "#566a80", "#070a0e"),
      eye: T("#2fb8a8", "#1a7a70", "#a8fff0", "#06302c"),
      outfit: OUT.scout({ coat: "#9c5a3c", trim: "#18b4b0", scarf: "#18b4b0" }),
      expr: "determined",
      behind: (g2) => {
        bow(g2);
        cel(g2, poly([[-170, 150], [-140, 140], [-210, -40], [-238, -26]]), { ...ST("#6a3a24") });
        for (const [dx, col] of [[0, "#fff4d6"], [16, "#18b4b0"], [32, "#fff4d6"]]) {
          cel(g2, poly([[-226 + dx, -30], [-212 + dx, -38], [-232 + dx, -90], [-246 + dx, -82]]), { f: col, l: "#2a1a10", lw: LW2 * 0.8 });
        }
      }
    }
  };
  function charOpts(id) {
    const c = CHARS[id];
    if (!c) return null;
    return { boy: c.boy, hair: HAIR2[c.hairSet], faceShape: c.boy ? BOYFACE : null, ponytail: c.ponytail, tie: c.tie, outfit: c.outfit, behind: c.behind, afterCap: c.afterCap, front: c.front, expr: c.expr, E: c.E };
  }
  var FEMALE = /* @__PURE__ */ new Set(["n_stall", "n_trader", "n_mother", "n_customer", "n_owner", "n_attend", "n_maiden", "n_traveller", "n_garden", "n_seer", "n_child", "n_agent", "n_pilgrim"]);
  var BALD = {
    back: [[-60, -40], [-70, 0], [-56, 30], [0, 20], [40, 0], [50, -30], [0, -60]],
    cap: [[-74, -20], [-80, -54], [-60, -86], [-20, -98], [24, -94], [52, -74], [58, -48], [50, -40], [0, -64], [-60, -50]],
    locks: [],
    strays: [],
    side: [],
    halo: [-12, -20, 60, 50, Math.PI * 1.15, Math.PI * 1.7, 6, 5]
  };
  function hatJingasa(g2, col) {
    cel(g2, [[-170, -50], [-20, -132, 1], [130, -60], [110, -44], [-20, -90], [-150, -36]], { ...ST(col), so: [-6, -6], ho: [4, 4] });
    const k = new Path2D();
    k.arc(-20, -112, 8, 0, TAU);
    cel(g2, k, { f: "#e2b24e", l: "#4d3210", lw: LW2 });
  }
  function hatKasa(g2) {
    const c = "#d8b060";
    cel(g2, [[-190, -40], [-30, -150, 1], [150, -50], [120, -34], [-30, -100], [-170, -26]], { ...ST(c), so: [-6, -6], clipFn: (gg) => {
      gg.strokeStyle = dk(c, 0.35);
      gg.lineWidth = 2;
      for (let k = -6; k <= 6; k++) {
        gg.beginPath();
        gg.moveTo(-30, -150);
        gg.lineTo(-30 + k * 28, -30);
        gg.stroke();
      }
    } });
  }
  function hatEboshi(g2, tall) {
    cel(g2, [[-70, -70], [-60, tall ? -200 : -160], [-20, tall ? -214 : -176], [30, tall ? -180 : -150], [50, -80], [0, -96]], { ...ST("#1a1a22"), so: [-6, -4], ho: [4, 2] });
    if (tall) cel(g2, poly([[-26, -200], [-14, -214], [50, -250], [40, -236]]), { f: "#1a1a22", l: "#000", lw: LW2 });
  }
  function hood(g2, col) {
    cel(g2, [[-110, 40], [-118, -40], [-90, -112], [-20, -136], [44, -124], [80, -84], [86, -30], [70, -30], [62, -74], [10, -104], [-56, -92], [-90, -40], [-84, 60]], { ...ST(col), so: [-8, -6] });
  }
  function headscarf(g2, col) {
    cel(g2, [[-96, -40], [-92, -86], [-50, -112], [10, -114], [56, -92], [68, -56], [40, -70], [-20, -80], [-80, -32]], { ...ST(col), so: [-4, -4] });
    cel(g2, poly([[-96, -46], [-130, -30], [-118, -10], [-90, -26]]), { ...ST(col) });
  }
  function bandAcross(g2, col) {
    cel(g2, [[-94, -40], [-88, -70], [-36, -84], [20, -80], [64, -64], [68, -46], [20, -60], [-34, -66], [-90, -28]], { ...ST(col), so: [-3, -4] });
  }
  function beard(g2, col) {
    cel(g2, [[-60, 60], [-40, 92], [-8, 130], [10, 160, 1], [30, 128], [50, 90], [52, 70], [30, 96], [4, 110], [-30, 100]], { ...ST(col), so: [-4, -4] });
  }
  function tache(g2, col) {
    cel(g2, [[-2, 62], [22, 58], [42, 62], [54, 72, 1], [38, 68], [22, 67], [6, 68], [-8, 74, 1]], { f: col, l: dk(col, 0.7), lw: LW2 });
  }
  function glasses(g2) {
    g2.save();
    g2.strokeStyle = "#2a1a10";
    g2.lineWidth = 3;
    for (const [x, w] of [[-21, 26], [35, 16]]) {
      g2.beginPath();
      g2.ellipse(x, 24, w, 20, 0, 0, TAU);
      g2.stroke();
    }
    g2.beginPath();
    g2.moveTo(5, 22);
    g2.lineTo(19, 20);
    g2.stroke();
    g2.restore();
  }
  function wrinkles(g2) {
    line(g2, [[-52, 48], [-40, 52]], "#b07a6a", 1.4);
    line(g2, [[-50, -20], [-20, -24]], "#b07a6a", 1.2);
    line(g2, [[40, 46], [48, 44]], "#b07a6a", 1.2);
  }
  function tear(g2) {
    cel(g2, [[-30, 40, 1], [-24, 56], [-30, 62], [-36, 56]], { f: "#bfe8ff", l: "#4a6a98", lw: LW2 * 0.8 });
  }
  function haloRing(g2) {
    g2.save();
    g2.strokeStyle = "#ffd23f";
    g2.lineWidth = 8;
    g2.shadowColor = "#ffe08a";
    g2.shadowBlur = 20;
    g2.beginPath();
    g2.ellipse(-10, -30, 120, 120, 0, 0, TAU);
    g2.stroke();
    g2.restore();
  }
  function spear(g2) {
    cel(g2, poly([[146, 330], [156, 330], [140, -170], [130, -170]]), { f: "#6a4a2a", l: "#2a1a10", lw: LW2 });
    cel(g2, [[128, -170], [142, -170], [148, -236, 1], [124, -236, 1]], { f: "#d8e0f0", s: "#8a90a8", so: [-3, 0], h: "#ffffff", ho: [2, 0], l: "#2a2a3a", lw: LW2 });
    cel(g2, poly([[118, -176], [152, -176], [148, -166], [122, -166]]), { f: "#c8102e", l: "#3a0a08", lw: LW2 });
  }
  function scroll(g2) {
    cel(g2, poly([[80, 220], [190, 200], [196, 228], [86, 248]]), { ...ST("#f4ecd8") });
    for (const x of [80, 190]) {
      const e2 = new Path2D();
      e2.ellipse(x + 3, 224, 10, 16, -0.2, 0, TAU);
      cel(g2, e2, { f: "#8a5a3a", l: "#2a1a10", lw: LW2 });
    }
    line(g2, [[100, 222], [170, 210]], "#5a4a3a", 1.2);
    line(g2, [[100, 232], [160, 222]], "#5a4a3a", 1.2);
  }
  function brush(g2) {
    cel(g2, poly([[120, 260], [130, 256], [176, 160], [168, 156]]), { f: "#8a5a3a", l: "#2a1a10", lw: LW2 });
    cel(g2, [[164, 160, 1], [184, 150], [190, 128, 1], [176, 144]], { f: "#1a1a22", l: "#000", lw: LW2 });
  }
  function coin(g2, x = 120, y = 250) {
    const c = new Path2D();
    c.arc(x, y, 24, 0, TAU);
    cel(g2, c, { f: "#e2b24e", s: "#9a6c28", so: [-4, -3], h: "#fff0b0", ho: [3, 3], l: "#4d3210", lw: LW2 });
    cel(g2, poly([[x - 7, y - 7], [x + 7, y - 7], [x + 7, y + 7], [x - 7, y + 7]]), { f: "#4d3210" });
  }
  function abacus(g2) {
    cel(g2, poly([[60, 240], [200, 230], [204, 300], [64, 310]]), { ...ST("#6a4a2a") });
    for (let r = 0; r < 3; r++) {
      const y = 254 + r * 18;
      line(g2, [[66, y], [200, y - 8]], "#2a1a10", 2);
      for (let k = 0; k < 5; k++) {
        const b = new Path2D();
        b.ellipse(80 + k * 22, y - k * 1.2, 8, 6, 0, 0, TAU);
        cel(g2, b, { f: k % 2 ? "#c8102e" : "#e2b24e", l: "#2a1a10", lw: 1 });
      }
    }
  }
  function hammer(g2) {
    cel(g2, poly([[120, 300], [132, 300], [150, 150], [138, 150]]), { f: "#8a5a3a", l: "#2a1a10", lw: LW2 });
    cel(g2, poly([[110, 160], [180, 140], [186, 164], [116, 184]]), { ...ST("#6a6a7a") });
  }
  function beads(g2) {
    for (let k = 0; k < 14; k++) {
      const a = Math.PI * 0.15 + k * Math.PI * 0.055, b = new Path2D();
      b.arc(-14 + Math.cos(a) * 90, 150 + Math.sin(a) * 70, 7, 0, TAU);
      cel(g2, b, { f: "#6a3a1a", h: "#b07a4a", ho: [1, 1], l: "#2a1a10", lw: 1 });
    }
  }
  function kesa(g2) {
    cel(g2, poly([[-150, 180], [-110, 160], [140, 320], [100, 334]]), { ...ST("#8a2a1a") });
  }
  function apron(g2, col = "#2f4f8f") {
    cel(g2, poly([[-100, 200], [80, 190], [100, 334], [-110, 334]]), { ...ST(col), so: [-6, 0] });
  }
  function pack(g2) {
    cel(g2, poly([[-150, 168], [-126, 160], [-110, 334], [-134, 334]]), { ...ST("#6a4a2a") });
  }
  function leaves(g2) {
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * 1.1 + k * 0.17, x = -10 + Math.cos(a) * 96, y = -36 + Math.sin(a) * 86;
      cel(g2, [[x, y + 14], [x - 10, y - 2, 1], [x, y - 20], [x + 10, y - 2, 1]], { f: k % 2 ? "#4caf50" : "#7ad07a", s: "#2e7d32", so: [-2, 0], l: "#1b4d1e", lw: LW2 * 0.7 });
    }
  }
  function stars(g2) {
    for (const [x, y, r] of [[-160, -120, 12], [130, -140, 9], [160, 40, 7], [-180, 60, 8]]) {
      cel(g2, [[x, y - r, 1], [x + r * 0.3, y - r * 0.3], [x + r, y, 1], [x + r * 0.3, y + r * 0.3], [x, y + r, 1], [x - r * 0.3, y + r * 0.3], [x - r, y, 1], [x - r * 0.3, y - r * 0.3]], { f: "#fff0a0", l: "#8a6a10", lw: 1 });
    }
  }
  function crest(g2, x = -80, y = 230) {
    const m = new Path2D();
    m.arc(x, y, 18, 0, TAU);
    cel(g2, m, { f: "#e2b24e", l: "#4d3210", lw: LW2 });
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5, p = new Path2D();
      p.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 5, 3.5, a, 0, TAU);
      g2.fillStyle = "#7a4a10";
      g2.fill(p);
    }
  }
  function npcOpts(key, d) {
    const x = new Set(d.x || []), girl = FEMALE.has(key), elder = x.has("wrinkles");
    const set = d.style === "none" ? BALD : HAIR2[{ plain: "crop", long: "long", pony: "pony", bob: "bob", messy: "messy" }[d.style] || "crop"];
    const hairC = d.style === "none" ? "#e8c4a8" : d.hair, eyeC = d.eye || "#5a3d2b";
    const outC = d.outfit || "#5a6b7a";
    let outfit;
    if (x.has("armour")) outfit = OUT.armour({ plate: outC });
    else if (x.has("hakama")) outfit = OUT.miko({ trim: key === "n_maiden" ? "#c8102e" : "#7a5cff", hakama: key === "n_maiden" ? "#c8102e" : "#5b3a8c" });
    else outfit = OUT.kimono({ robe: outC, inner: "#fff8ec", band: dk(outC, 0.45), obi: dk(outC, 0.55) });
    const behind = [], front = [], cap = [];
    if (x.has("halo")) behind.push(haloRing);
    if (x.has("spear")) behind.push(spear);
    if (x.has("pack")) front.push(pack);
    if (x.has("kesa")) front.push(kesa);
    if (x.has("apron")) front.push((g2) => apron(g2));
    if (x.has("beads")) front.push(beads);
    if (x.has("mon")) front.push((g2) => crest(g2));
    if (d.beard && x.has("beard")) front.push((g2) => beard(g2, d.beard));
    if (d.beard && x.has("tache")) front.push((g2) => tache(g2, d.beard));
    if (elder) front.push(wrinkles);
    if (d.acc === "glasses") front.push(glasses);
    if (x.has("tear")) front.push(tear);
    if (d.acc === "band") front.push((g2) => bandAcross(g2, d.accCol || "#ffffff"));
    if (x.has("jingasa")) front.push((g2) => hatJingasa(g2, d.hat || "#2a2a2a"));
    else if (x.has("kasa")) front.push(hatKasa);
    else if (x.has("eboshi") || x.has("tall")) front.push((g2) => hatEboshi(g2, x.has("tall")));
    else if (x.has("hood")) front.push((g2) => hood(g2, dk(outC, 0.2)));
    else if (d.hat) front.push((g2) => headscarf(g2, d.hat));
    if (x.has("leaves")) front.push(leaves);
    if (x.has("stars")) front.push(stars);
    if (x.has("scroll")) front.push(scroll);
    if (x.has("brush")) front.push(brush);
    if (x.has("coin")) front.push((g2) => coin(g2));
    if (x.has("abacus")) front.push(abacus);
    if (x.has("hammer")) front.push(hammer);
    const expr = d.mood === "kind" ? "smile" : x.has("tear") ? "neutral" : x.has("brows") ? "determined" : "neutral";
    return {
      pal: { hair: { f: hairC, s: dk(hairC, 0.3), h: lt(hairC, 0.35), l: dk(hairC, 0.75) }, eye: { f: eyeC, s: dk(eyeC, 0.35), h: lt(eyeC, 0.5), l: dk(eyeC, 0.7) } },
      opts: {
        boy: !girl,
        hair: set,
        faceShape: girl ? null : BOYFACE,
        ponytail: d.style === "pony",
        outfit,
        expr,
        E: elder ? { lid: 0.25 } : void 0,
        behind: behind.length ? (g2, P, SO, E, ph) => behind.forEach((f) => f(g2, P, SO, E, ph)) : void 0,
        front: front.length ? (g2, P, SO, E, ph) => front.forEach((f) => f(g2, P, SO, E, ph)) : void 0
      }
    };
  }
  function oroHeadArt(g2, hx, hy, s, flip, col, dark, motif, glow, hit) {
    g2.save();
    g2.translate(hx, hy);
    g2.scale(flip ? -s : s, s);
    const F = hit ? "#ffffff" : col;
    for (const dx of [-10, 50]) cel(g2, poly([[dx, -100], [dx + 40, -190], [dx + 30, -96]]), { f: dark, l: "#16081f", lw: 3 });
    cel(g2, [[-150, 20, 1], [-110, -70], [20, -110], [90, -60], [110, 10], [40, 70], [-60, 70]], { f: F, s: dark, so: [20, 6], h: lt(col, 0.4), ho: [-6, -4], rim: { c: "#ff6ac8", d: [-5, -2] }, l: "#16081f", lw: 4 });
    cel(g2, poly([[-150, 22], [-40, 40], [-150, 60]]), { f: "#0a0610", l: "#16081f", lw: 2 });
    for (let k = 0; k < 4; k++) cel(g2, poly([[-140 + k * 26, 24], [-128 + k * 26, 46], [-116 + k * 26, 26]]), { f: "#fbf6ff", l: "#16081f", lw: 1.5 });
    cel(g2, poly([[-40, -40], [10, -56], [-10, -26]]), { f: "#ff2a3a", l: "#5a0a10", lw: 2 });
    const M = {
      beads: () => {
        for (let k = 0; k < 3; k++) {
          const b = new Path2D();
          b.arc(10 + k * 24, -76, 9, 0, TAU);
          cel(g2, b, { f: "#ff5a3c", l: "#16081f", lw: 2 });
        }
      },
      brackets: () => {
        g2.save();
        g2.scale(flip ? -1 : 1, 1);
        g2.font = "800 44px Georgia, serif";
        g2.fillStyle = "#c9b8ff";
        g2.strokeStyle = "#16081f";
        g2.lineWidth = 4;
        g2.textAlign = "center";
        const X = flip ? -36 : 36;
        g2.strokeText("(x", X, -64);
        g2.fillText("(x", X, -64);
        g2.restore();
      },
      coin: () => coin(g2, 40, -76),
      tri: () => {
        g2.save();
        g2.strokeStyle = "#ffd23f";
        g2.lineWidth = 6;
        g2.beginPath();
        g2.moveTo(8, -60);
        g2.lineTo(36, -104);
        g2.lineTo(64, -60);
        g2.closePath();
        g2.stroke();
        g2.restore();
      },
      slip: () => {
        ofuda(g2, 20, -86, -0.25, "#9a2050");
        ofuda(g2, 56, -84, 0.2, "#9a2050");
      },
      graph: () => {
        line(g2, [[4, -64], [24, -84], [42, -74], [70, -100]], "#2a1d12", 5);
        const d = new Path2D();
        d.arc(70, -100, 6, 0, TAU);
        g2.fillStyle = "#2a1d12";
        g2.fill(d);
      }
    };
    if (M[motif]) M[motif]();
    g2.restore();
  }

  // app80.js
  var RW = 1280;
  var RH = 720;
  var K = RW / W;
  var LSK = "shapechance-anim";
  var now = () => performance.now() / 1e3;
  var mk = (w = RW, h = RH) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")];
  };
  var mode = "full";
  try {
    mode = localStorage.getItem(LSK) || (matchMedia("(prefers-reduced-motion: reduce)").matches ? "light" : "full");
  } catch (e2) {
  }
  var post = null;
  var glc = null;
  var glOK = null;
  function getPost() {
    if (glOK === false) return null;
    if (post) return post;
    try {
      [glc] = mk();
      post = makePost(glc);
      glOK = true;
    } catch (e2) {
      glOK = false;
      post = null;
    }
    return post;
  }
  var [sc, g] = mk();
  var [ec, e] = mk();
  var [ov, o] = mk();
  var views = /* @__PURE__ */ new Set();
  var raf = 0;
  var frame = 0;
  var lastT = 0;
  var io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => es.forEach((x) => {
    const v = x.target._v;
    if (v) {
      v.vis = x.isIntersecting;
      if (v.vis) v.dirty = true, wake();
    }
  }), { rootMargin: "80px" }) : null;
  function wake() {
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop() {
    raf = 0;
    const t = now(), full = mode === "full";
    const fps = full ? 24 : 12;
    let busy = false;
    if (t - lastT >= 1 / fps - 2e-3) {
      lastT = t;
      frame++;
      for (const v of views) {
        if (!v.vis || !v.cv.isConnected) continue;
        const live = full || t < v.until || v.dirty;
        if (!live) continue;
        v.dirty = false;
        render(v, t);
      }
    }
    for (const v of views) if (v.vis && v.cv.isConnected && (full || t < v.until || v.dirty)) busy = true;
    if (busy) wake();
  }
  function render(v, t) {
    for (const x of [g, e, o]) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalAlpha = 1;
      x.globalCompositeOperation = "source-over";
      x.filter = "none";
    }
    o.clearRect(0, 0, RW, RH);
    e.fillStyle = "#000";
    e.fillRect(0, 0, RW, RH);
    const over = v.draw(t - v.t0, v) || {};
    const P = mode === "full" ? getPost() : null;
    const c = v.ctx;
    if (P) {
      P.render(sc, ec, frame, ov, Object.assign({ power: v.power ? Math.min(1, (t - v.t0) / 0.6) : 1, track: 0 }, over));
      c.drawImage(glc, 0, 0);
    } else {
      c.globalCompositeOperation = "source-over";
      c.drawImage(sc, 0, 0);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.45;
      c.drawImage(ec, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      c.drawImage(ov, 0, 0);
    }
  }
  function view(cv, draw, opt = {}) {
    cv.width = RW;
    cv.height = RH;
    const v = { cv, ctx: cv.getContext("2d"), draw, t0: now(), vis: !io, dirty: true, until: 0, power: !!opt.power, st: {} };
    v.kick = (sec = 0) => {
      v.dirty = true;
      v.until = Math.max(v.until, now() + sec);
      wake();
    };
    v.restart = () => {
      v.t0 = now();
      v.kick(1);
    };
    v.stop = () => {
      views.delete(v);
      if (io) io.unobserve(cv);
    };
    cv._v = v;
    views.add(v);
    if (io) io.observe(cv);
    wake();
    return v;
  }
  function begin() {
    for (const x of [g, e, o]) x.setTransform(K, 0, 0, K, 0, 0);
  }
  var ART = {};
  var IMG = {};
  function img(url) {
    if (!IMG[url]) {
      const im = new Image();
      im.onload = () => {
        lineupCache = null;
        for (const v of views) v.dirty = true;
        wake();
      };
      im.src = url;
      IMG[url] = im;
    }
    return IMG[url];
  }
  function setArt(id, a) {
    ART[id] = a;
    Object.values(a).forEach((u) => typeof u === "string" && img(u));
  }
  function drawFull(ctx, id, pose, cx, bottom, h, flip) {
    const A = ART[id];
    if (!A) return false;
    const im = img(A[pose] || A.ready);
    if (!im.complete || !im.naturalWidth) return true;
    h = h * im.naturalHeight / (A.ref || 945);
    const w = h * im.naturalWidth / im.naturalHeight, lift = A.lift && A.lift[pose] || 0;
    ctx.save();
    ctx.translate(cx, bottom - lift);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  }
  function drawBust(ctx, id, x, y, s, flip, line2) {
    const A = ART[id];
    if (!A || !A.bust) return false;
    const im = img(line2 && A.line || A.bust);
    if (!im.complete || !im.naturalWidth) return true;
    const h = 420 * s, w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.translate(x, 0);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w * 0.5, y - 150 * s, w, h);
    ctx.restore();
    return true;
  }
  var T2 = (f, s, h, l) => ({ f, s, h, l });
  var CAST = {
    akane: { hair: T2("#2a2a38", "#16161f", "#5c5c7e", "#07070c"), eye: T2("#f2a900", "#a86a00", "#ffe08a", "#4d3210"), jacket: T2("#24242e", "#121218", "#55556a", "#050508"), scarf: T2("#e8303a", "#a0141e", "#ff8a80", "#4a0810"), stripe: "#e8303a", pony: true, col: "#e8303a" },
    riku: { hair: T2("#1e2442", "#10142a", "#46507e", "#06081a"), eye: T2("#4a86ff", "#1f4fbf", "#b8d8ff", "#0a1840"), jacket: T2("#2f6fe0", "#1d45a2", "#86b6ff", "#112459"), scarf: T2("#f3f6fc", "#a9b3cd", "#ffffff", "#39456a"), stripe: "#f3f6fc", pony: false, col: "#2f6fe0" },
    daichi: { hair: T2("#f3f1ec", "#c6c0d4", "#ffffff", "#5a5470"), eye: T2("#ff8a00", "#b85a00", "#ffd08a", "#4d2a00"), jacket: T2("#ff8a1f", "#c25a10", "#ffc070", "#5a2a08"), scarf: T2("#3a2a1e", "#22180f", "#6a5440", "#0c0805"), stripe: "#ffe0b0", pony: false, col: "#ff8a1f" },
    hikari: { hair: T2("#f1df9a", "#c9a85a", "#fff6d0", "#6a4a18"), eye: T2("#e48a1d", "#a8580a", "#ffd08a", "#4d2a05"), jacket: T2("#fde4ee", "#d0a8bc", "#ffffff", "#6a3a50"), scarf: T2("#ffd23f", "#b88418", "#fff2a8", "#4d3210"), stripe: "#ffd23f", pony: false, col: "#ffd23f" },
    kage: { hair: T2("#2a2420", "#16120f", "#5a4e44", "#070504"), eye: T2("#c98a2b", "#8a5a12", "#ffd08a", "#3a2405"), jacket: T2("#5a3d2b", "#36231a", "#8a6a50", "#120a06"), scarf: T2("#2b2d40", "#181a26", "#50546e", "#08090f"), stripe: "#7a5cff", pony: false, col: "#7a5cff" },
    mei: { hair: T2("#6b3fa0", "#45256e", "#a884d8", "#24103e"), eye: T2("#e0407a", "#9a2050", "#ffb0d0", "#40081e"), jacket: T2("#b89be6", "#8264b4", "#e4d4ff", "#2e1850"), scarf: T2("#f3f0fb", "#b8aed6", "#ffffff", "#4a3a6a"), stripe: "#f3f0fb", pony: true, col: "#e0407a" },
    sora: { hair: T2("#2a3644", "#161e28", "#566a80", "#070a0e"), eye: T2("#2fb8a8", "#1a7a70", "#a8fff0", "#06302c"), jacket: T2("#9c5a3c", "#6a3a24", "#d08a66", "#2a140a"), scarf: T2("#18b4b0", "#0c7a78", "#8ff5e8", "#063a38"), stripe: "#18b4b0", pony: true, col: "#18b4b0" }
  };
  var ALIAS = { akano: "akane" };
  function palFor(id, light = "night") {
    const c = CAST[ALIAS[id] || id] || CAST.mei, P = JSON.parse(JSON.stringify(PAL[light]));
    const tint = (x) => light === "night" ? { f: mix(x.f, "#5a4a9a", 0.18), s: mix(x.s, "#3a2a6a", 0.25), h: x.h, l: x.l } : x;
    const ch = CHARS[ALIAS[id] || id];
    P.hair = tint(ch ? ch.hair : c.hair);
    P.eye = ch ? ch.eye : c.eye;
    P.jacket = tint(c.jacket);
    P.scarf = tint(c.scarf);
    P.stripe.f = c.stripe;
    P.lash = mix(c.hair.l, "#100818", 0.6);
    return P;
  }
  function champHead(ctx, id, x, y, s, opt = {}) {
    if (ART[ALIAS[id] || id] && drawBust(ctx, ALIAS[id] || id, x, y, s, opt.flip, opt.line)) return;
    const c = CAST[ALIAS[id] || id] || CAST.mei;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(opt.flip ? -s : s, s);
    const co = charOpts(ALIAS[id] || id) || {};
    for (const k in co) if (co[k] === void 0 || co[k] === null) delete co[k];
    const h = Object.assign({}, opt.h || {});
    for (const k in h) if (h[k] === void 0) delete h[k];
    if (co.E && h.E) h.E = { ...co.E, ...h.E };
    head80(ctx, palFor(id, opt.light || "night"), Object.assign({ view: "q", expr: "determined", goggles: false, headset: false, ponytail: c.pony, wind: 0.35, rim: { c: opt.rim || c.col, d: [3, -2] }, skinRim: mix(c.col, "#ffffff", 0.5), light: [0.8, -0.6] }, co, h));
    ctx.restore();
  }
  var SKIES = {
    night: [[0, "#0b0a2a"], [0.35, "#251050"], [0.62, "#6a2470"], [0.78, "#c8466e"], [0.86, "#ff8a6a"], [1, "#2a1238"]],
    dusk: [[0, "#1a1040"], [0.3, "#5a1e6a"], [0.55, "#d0406a"], [0.72, "#ff8a4a"], [0.84, "#ffd08a"], [1, "#2a1238"]],
    dawn: [[0, "#10204a"], [0.35, "#3a4a9a"], [0.6, "#a06ab0"], [0.76, "#ff9ab0"], [0.86, "#ffe0c0"], [1, "#1e1a3a"]]
  };
  var INK = "#1e1036";
  var INK2 = "#2c1748";
  var plates = /* @__PURE__ */ new Map();
  function hashS(s) {
    let h = 7;
    for (const ch of String(s)) h = h * 31 + ch.charCodeAt(0) | 0;
    return Math.abs(h);
  }
  function plate(kind, seed = 1, sky) {
    sky = sky || ["night", "dusk", "dawn"][seed % 3];
    const key = kind + "|" + seed + "|" + sky;
    if (plates.has(key)) return plates.get(key);
    const [c, p] = mk(), [ce, q] = mk(), R = rng(seed * 7 + 3);
    p.scale(K, K);
    q.scale(K, K);
    vgrad(p, 0, 0, W, H, SKIES[sky]);
    q.fillStyle = "#000";
    q.fillRect(0, 0, W, H);
    if (sky !== "dusk") for (let i = 0; i < 140; i++) {
      const x = R() * W, y = R() * 420, r = R() * 1.8 + 0.4;
      p.fillStyle = rgba("#fff6e0", (0.4 + R() * 0.6) * (sky === "dawn" ? 0.5 : 1));
      p.beginPath();
      p.arc(x, y, r, 0, TAU);
      p.fill();
    }
    const mx = 300 + R() * 1320, my = 150 + R() * 80;
    if (sky === "dusk") {
      airbrush(p, mx, 520, 240, 240, "#ffd08a", 0.55, 0.9);
      p.fillStyle = "#fff0c0";
      p.beginPath();
      p.arc(mx, 520, 110, 0, TAU);
      p.fill();
      lamp(null, q, mx, 520, 110, "#ffb060", 0.6);
    } else {
      p.fillStyle = "#fff1d6";
      p.beginPath();
      p.arc(mx, my, 62, 0, TAU);
      p.fill();
      p.fillStyle = "#f2d9b8";
      p.beginPath();
      p.arc(mx - 18, my - 10, 15, 0, TAU);
      p.arc(mx + 26, my + 18, 9, 0, TAU);
      p.fill();
      lamp(null, q, mx, my, 62, "#ffe7c2", 0.5);
    }
    for (let i = 0; i < 5; i++) {
      const x = R() * W, y = 220 + R() * 220, rx = 220 + R() * 220, ry = 30 + R() * 16;
      airbrush(p, x, y, rx, ry, "#3a1a5e", 0.75, 0.7);
      airbrush(p, x + 20, y + ry * 0.55, rx * 0.9, ry * 0.45, sky === "dawn" ? "#ffc0d0" : "#ff8fa8", 0.5, 0.8);
    }
    p.fillStyle = mix(INK, SKIES[sky][2][1], 0.35);
    p.beginPath();
    p.moveTo(0, 720);
    for (let x = 0; x <= W; x += 80) p.lineTo(x, 640 - Math.sin(x * 4e-3 + seed) * 50 - R() * 30);
    p.lineTo(W, 720);
    p.closePath();
    p.fill();
    PROPS[kind] ? PROPS[kind](p, q, R) : PROPS.village(p, q, R);
    vgrad(p, 0, 820, W, 260, [[0, "#2a1640"], [1, "#120a20"]]);
    for (let i = 0; i < 9; i++) {
      p.strokeStyle = rgba("#4a2a6a", 0.7);
      p.lineWidth = 2;
      p.beginPath();
      p.moveTo(0, 836 + i * i * 4);
      p.lineTo(W, 836 + i * i * 4);
      p.stroke();
    }
    if (kind === "harbour" || kind === "bridge" || kind === "onsen") {
      vgrad(p, 0, 820, W, 260, [[0, "#3a2a70"], [1, "#160c2a"]]);
      for (let i = 0; i < 40; i++) {
        const y = 840 + R() * 220;
        p.fillStyle = rgba("#ffd0a0", 0.25 + R() * 0.3);
        p.fillRect(R() * W, y, 40 + R() * 160, 3);
      }
    }
    const out = [c, ce];
    plates.set(key, out);
    return out;
  }
  function roofs(p, q, R, x, y, w, tiers, col = INK2, lit = true) {
    for (let k = 0; k < tiers; k++) {
      const yy = y - k * 44, ww = w * (1 - k * 0.16);
      p.fillStyle = col;
      p.fill(path([[x - ww * 0.6, yy, 1], [x - ww * 0.4, yy - 16], [x, yy - 30, 1], [x + ww * 0.4, yy - 16], [x + ww * 0.6, yy, 1]], true));
      p.fillRect(x - ww * 0.32, yy, ww * 0.64, 30);
      if (lit) for (let j = -1; j <= 1; j++) {
        const wx = x + j * ww * 0.18 - 5;
        p.fillStyle = "#ffcf6a";
        p.fillRect(wx, yy + 10, 10, 12);
        q.fillStyle = rgba("#ffb14a", 0.8);
        q.fillRect(wx - 4, yy + 6, 18, 20);
      }
    }
  }
  function town(p, q, R, y0 = 690) {
    p.fillStyle = "#3a1e5a";
    p.fillRect(0, y0, W, 130);
    for (let x = -40; x < W; x += 150 + R() * 90) {
      const h = 40 + R() * 60;
      p.fillRect(x, y0 - h, 90 + R() * 70, h);
    }
    p.fillStyle = INK;
    p.fillRect(0, y0 + 50, W, 80);
    for (let x = 0; x < W; x += 60 + R() * 40) if (R() < 0.55) {
      p.fillStyle = "#ffcf6a";
      p.fillRect(x, y0 + 70, 12, 14);
      q.fillStyle = rgba("#ffb14a", 0.7);
      q.fillRect(x - 4, y0 + 66, 20, 22);
    }
  }
  function lanterns(p, q, x0, x1, y0, sag, n = 8, col = "#ff4a3a") {
    p.strokeStyle = "#1a0a26";
    p.lineWidth = 3;
    p.beginPath();
    p.moveTo(x0, y0);
    p.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0);
    p.stroke();
    for (let k = 1; k < n; k++) {
      const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + sag * 4 * u * (1 - u) + 14, L = new Path2D();
      L.ellipse(x, y, 16, 20, 0, 0, TAU);
      cel(p, L, { f: col, s: mix(col, "#000000", 0.35), so: [-5, -4], l: "#5a0a14", lw: 2 });
      lamp(null, q, x, y, 16, mix(col, "#ffaa66", 0.3), 0.55);
    }
  }
  function torii(p, x, y, s, col = "#e0402a") {
    const P = (pts) => poly(pts.map(([a, b]) => [x + a * s, y + b * s]));
    cel(p, P([[-70, -150], [70, -150], [82, -164], [-82, -164]]), { f: "#1a0a14", l: "#0a0408", lw: 2 });
    cel(p, P([[-62, -150], [62, -150], [62, -136], [-62, -136]]), { f: col, s: mix(col, "#000", 0.4), so: [0, -4], l: "#3a0a08", lw: 2 });
    cel(p, P([[-56, -112], [56, -112], [56, -102], [-56, -102]]), { f: col, l: "#3a0a08", lw: 2 });
    for (const sx of [-44, 44]) cel(p, P([[sx - 7, -136], [sx + 7, -136], [sx + 9, 0], [sx - 9, 0]]), { f: col, s: mix(col, "#000", 0.4), so: [-4, 0], l: "#3a0a08", lw: 2 });
  }
  function pagoda(p, q, x, y, tiers, w) {
    p.fillStyle = INK2;
    p.fillRect(x - w * 0.18, y - tiers * 64, w * 0.36, tiers * 64);
    for (let k = 0; k < tiers; k++) {
      const yy = y - k * 64, ww = w * (1 - k * 0.12);
      p.fill(path([[x - ww * 0.62, yy - 6, 1], [x - ww * 0.35, yy - 26], [x, yy - 40, 1], [x + ww * 0.35, yy - 26], [x + ww * 0.62, yy - 6, 1]], true));
      p.fillStyle = "#ffcf6a";
      p.fillRect(x - 6, yy - 30, 12, 14);
      q.fillStyle = rgba("#ffb14a", 0.8);
      q.fillRect(x - 10, yy - 34, 20, 22);
      p.fillStyle = INK2;
    }
    p.fillRect(x - 3, y - tiers * 64 - 90, 6, 90);
  }
  var PROPS = {
    village(p, q, R) {
      town(p, q, R);
      roofs(p, q, R, 240, 650, 190, 3);
      roofs(p, q, R, 1720, 640, 220, 3);
      roofs(p, q, R, 1180, 680, 140, 2);
      lanterns(p, q, -40, 760, 560, 90);
      lanterns(p, q, 1180, 1960, 540, 80);
    },
    lantern(p, q, R) {
      town(p, q, R);
      roofs(p, q, R, 300, 660, 200, 2);
      roofs(p, q, R, 1600, 660, 240, 2);
      for (let k = 0; k < 3; k++) lanterns(p, q, -40, 1960, 420 + k * 90, 60 + k * 20, 16, k === 1 ? "#ffb030" : "#ff4a3a");
    },
    tea(p, q, R) {
      town(p, q, R);
      roofs(p, q, R, 520, 680, 420, 2);
      cel(p, poly([[330, 690], [710, 690], [710, 760], [330, 760]]), { f: "#8a1a2a", l: "#2a0610", lw: 3 });
      p.fillStyle = "#fff0d0";
      p.font = '44px "Dela Gothic One"';
      p.textAlign = "center";
      p.fillText("\u8336", 520, 742);
      lanterns(p, q, 300, 760, 640, 30, 5);
      roofs(p, q, R, 1600, 660, 200, 2);
    },
    onsen(p, q, R) {
      roofs(p, q, R, 1500, 640, 340, 3);
      roofs(p, q, R, 380, 660, 200, 2);
      p.fillStyle = INK;
      p.fillRect(0, 700, W, 120);
      for (let i = 0; i < 14; i++) airbrush(p, 200 + R() * 1500, 760 + R() * 80, 120 + R() * 120, 60 + R() * 40, "#f0e0ff", 0.18, 1);
    },
    temple(p, q, R) {
      town(p, q, R, 720);
      pagoda(p, q, 520, 720, 5, 300);
      roofs(p, q, R, 1450, 700, 520, 2);
      for (let k = 0; k < 6; k++) {
        p.fillStyle = mix(INK2, "#4a2a6a", k / 8);
        p.fillRect(1250 - k * 20, 760 + k * 10, 400 + k * 40, 10);
      }
    },
    inari(p, q, R) {
      p.fillStyle = INK;
      p.fillRect(0, 720, W, 100);
      for (let k = 9; k >= 0; k--) torii(p, 980 + k * 34, 850 - k * 16, 3 - k * 0.24, mix("#e0402a", "#5a1a3a", k / 12));
      lanterns(p, q, -40, 600, 520, 60, 5, "#ffb030");
      lanterns(p, q, 1320, 1960, 520, 60, 5, "#ffb030");
    },
    mountain(p, q, R) {
      for (const [col, base, amp, n] of [["#3a2a6a", 720, 360, 5], ["#2c1c50", 760, 260, 7], [INK, 800, 160, 9]]) {
        p.fillStyle = col;
        p.beginPath();
        p.moveTo(0, base);
        for (let i = 0; i <= n; i++) {
          const x = i * W / n;
          p.lineTo(x - W / n / 2, base - amp * (0.5 + R() * 0.5));
          p.lineTo(x, base - amp * (0.2 + R() * 0.3));
        }
        p.lineTo(W, H);
        p.lineTo(0, H);
        p.closePath();
        p.fill();
        for (let k = 0; k < 4; k++) airbrush(p, R() * W, base - 40, 360, 30, "#f0d0ff", 0.14, 1);
      }
      pagoda(p, q, 1500, 640, 2, 120);
    },
    harbour(p, q, R) {
      p.fillStyle = INK;
      p.fillRect(0, 760, 700, 60);
      roofs(p, q, R, 260, 760, 260, 2);
      const lx = 1500;
      cel(p, poly([[lx - 40, 800], [lx + 40, 800], [lx + 26, 470], [lx - 26, 470]]), { f: "#e8e0f0", s: "#9a8ab8", so: [-12, 0], l: "#2a1a40", lw: 3 });
      p.fillStyle = "#c8102e";
      p.fillRect(lx - 30, 560, 60, 30);
      p.fillRect(lx - 34, 680, 68, 30);
      p.fillStyle = "#ffe08a";
      p.fillRect(lx - 22, 440, 44, 30);
      lamp(null, q, lx, 455, 40, "#ffe08a", 0.9);
      q.save();
      q.globalCompositeOperation = "lighter";
      const gr = q.createLinearGradient(lx, 455, lx - 900, 380);
      gr.addColorStop(0, rgba("#ffe08a", 0.5));
      gr.addColorStop(1, rgba("#ffe08a", 0));
      q.fillStyle = gr;
      q.beginPath();
      q.moveTo(lx, 450);
      q.lineTo(lx - 900, 330);
      q.lineTo(lx - 900, 430);
      q.fill();
      q.restore();
      for (const bx of [880, 1120]) {
        p.fillStyle = INK;
        p.beginPath();
        p.moveTo(bx - 80, 800);
        p.lineTo(bx + 80, 800);
        p.lineTo(bx + 60, 830);
        p.lineTo(bx - 60, 830);
        p.fill();
        p.fillRect(bx - 3, 700, 6, 100);
        p.fill(poly([[bx + 6, 705], [bx + 70, 790], [bx + 6, 790]]));
      }
    },
    castle(p, q, R) {
      town(p, q, R, 740);
      const x = 960;
      cel(p, poly([[x - 360, 760], [x + 360, 760], [x + 300, 600], [x - 300, 600]]), { f: "#4a3a6a", s: "#2a1e44", so: [-20, 0], l: "#120818", lw: 3 });
      for (let k = 0; k < 4; k++) {
        const yy = 600 - k * 80, ww = 520 - k * 100;
        cel(p, poly([[x - ww / 2, yy], [x + ww / 2, yy], [x + ww / 2, yy - 60], [x - ww / 2, yy - 60]]), { f: "#e8e0f0", s: "#9a8ab8", so: [-10, 0], l: "#2a1a40", lw: 3 });
        p.fillStyle = INK2;
        p.fill(path([[x - ww * 0.66, yy - 54, 1], [x - ww * 0.4, yy - 70], [x, yy - 86, 1], [x + ww * 0.4, yy - 70], [x + ww * 0.66, yy - 54, 1]], true));
        for (let j = -1; j <= 1; j++) {
          p.fillStyle = "#ffcf6a";
          p.fillRect(x + j * ww * 0.25 - 8, yy - 44, 16, 18);
          q.fillStyle = rgba("#ffb14a", 0.8);
          q.fillRect(x + j * ww * 0.25 - 12, yy - 48, 24, 26);
        }
      }
      cel(p, poly([[x - 30, 280], [x - 10, 250], [x - 22, 296]]), { f: "#ffd23f", l: "#4d3210", lw: 2 });
      cel(p, poly([[x + 30, 280], [x + 10, 250], [x + 22, 296]]), { f: "#ffd23f", l: "#4d3210", lw: 2 });
    },
    bridge(p, q, R) {
      town(p, q, R, 700);
      const x0 = 300, x1 = 1620, y = 760;
      p.strokeStyle = "#c8302a";
      p.lineWidth = 26;
      p.beginPath();
      p.moveTo(x0, y);
      p.quadraticCurveTo(960, 560, x1, y);
      p.stroke();
      p.strokeStyle = "#6a1018";
      p.lineWidth = 6;
      p.stroke();
      for (let k = 0; k <= 12; k++) {
        const u = k / 12, bx = x0 + (x1 - x0) * u, by = y + (560 - y) * 2 * u * (1 - u) * 2 / 2 * 2 * 0.5 * 2 - 0;
        const yy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * 560 + u * u * y;
        p.fillStyle = "#c8302a";
        p.fillRect(bx - 5, yy - 60, 10, 60);
        if (k % 3 === 0) {
          lamp(p, q, bx, yy - 70, 12, "#ffb030", 0.8);
        }
      }
      p.strokeStyle = "#c8302a";
      p.lineWidth = 8;
      p.beginPath();
      p.moveTo(x0, y - 60);
      p.quadraticCurveTo(960, 500, x1, y - 60);
      p.stroke();
    },
    bamboo(p, q, R) {
      for (let k = 0; k < 46; k++) {
        const x = R() * W, w = 14 + R() * 22, dark = R();
        p.fillStyle = mix("#1e4a3a", "#0c1e18", dark);
        p.fillRect(x, 0, w, 860);
        p.fillStyle = mix("#3a8a5a", "#1e4a3a", dark);
        p.fillRect(x + w * 0.2, 0, w * 0.25, 860);
        for (let y = 60 + R() * 80; y < 860; y += 110 + R() * 60) {
          p.fillStyle = mix("#0c1e18", "#000", 0.3);
          p.fillRect(x - 2, y, w + 4, 5);
        }
      }
      for (let i = 0; i < 6; i++) airbrush(p, R() * W, 500 + R() * 300, 300, 80, "#d0f0e0", 0.1, 1);
    }
  };
  var KIND_OF_TOPIC = { geo: ["mountain", 3], num: ["village", 2], alg: ["bridge", 5], rat: ["lantern", 7], pro: ["inari", 11], sta: ["mountain", 13] };
  function kuzure(g2, x, y, ts, hit, s = 1) {
    const bob = Math.round(Math.sin(ts * 2.2) * 6);
    g2.save();
    g2.translate(x, y + bob);
    g2.scale(s, s);
    cel(g2, [[-230, 0, 1], [-200, -260], [-150, -470], [-40, -600], [70, -590], [160, -460], [210, -250], [240, 0, 1]], { f: hit ? "#ffffff" : "#3b1d5e", s: hit ? "#ffd0e8" : "#22103a", so: [40, 10], h: "#5a3290", ho: [-10, -6], rim: { c: "#ff6ac8", d: [-8, -2] }, l: "#16081f", lw: 4 });
    const face = new Path2D();
    face.ellipse(-20, -400, 110, 135, -0.06, 0, TAU);
    cel(g2, face, { f: "#0a0610", l: "#16081f", lw: 3 });
    for (const sd of [-1, 1]) cel(g2, poly([[-20 + sd * 20, -430], [-20 + sd * 90, -470], [-20 + sd * 70, -405]]), { f: "#ff2a3a", l: "#7a0a14", lw: 2 });
    const teeth = [];
    for (let k = 0; k <= 8; k++) teeth.push([-90 + k * 17.5, -330 + (k % 2 ? 22 : 0), 1]);
    cel(g2, poly([[-90, -330], ...teeth.slice(1, -1), [50, -330], [30, -310], [-70, -310]]), { f: "#fbf6ff", l: "#16081f", lw: 2 });
    line(g2, [[-40, -600], [-10, -545], [-40, -525], [-5, -480]], "#ff2a3a", 5);
    g2.restore();
    return [x - 20 * s, y + bob - 400 * s];
  }
  function chrome(ctx, isE, text, x, y, size, maxW = 1700, italic = true) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let fs = size;
    ctx.font = `${italic ? "italic " : ""}900 ${fs}px Kanit`;
    const w = ctx.measureText(text).width;
    if (w > maxW) {
      fs = Math.floor(fs * maxW / w);
      ctx.font = `${italic ? "italic " : ""}900 ${fs}px Kanit`;
    }
    if (!isE) {
      const gr = ctx.createLinearGradient(0, y - fs * 0.5, 0, y + fs * 0.5);
      for (const [p, c] of [[0, "#7fd8ff"], [0.46, "#ffffff"], [0.5, "#3a2a7a"], [0.62, "#b36bff"], [0.8, "#ff6ac8"], [1, "#ffd23f"]]) gr.addColorStop(p, c);
      ctx.lineJoin = "round";
      ctx.lineWidth = fs * 0.095;
      ctx.strokeStyle = "#1a0a3a";
      ctx.strokeText(text, x, y);
      ctx.lineWidth = fs * 0.026;
      ctx.strokeStyle = "#ff3fa4";
      ctx.strokeText(text, x, y);
      ctx.fillStyle = gr;
    } else ctx.fillStyle = rgba("#ff3fa4", 0.5);
    ctx.fillText(text, x, y);
    ctx.restore();
    return fs;
  }
  function sub(name, text, kz, col) {
    o.save();
    o.font = '600 58px "Barlow Semi Condensed", "M PLUS Rounded 1c", sans-serif';
    o.textBaseline = "middle";
    o.lineJoin = "round";
    const y = H - 90;
    let tw = o.measureText(text).width;
    const maxW = W - 160 - (name ? 260 : 0);
    if (tw > maxW) {
      o.font = `600 ${Math.floor(58 * maxW / tw)}px "Barlow Semi Condensed", sans-serif`;
      tw = maxW;
    }
    const tagW = name ? 250 : 0, x = (W - tw - tagW) / 2 + tagW;
    if (name) {
      o.save();
      o.fillStyle = rgba("#14060e", 0.82);
      o.beginPath();
      o.roundRect ? o.roundRect(x - tagW, y - 24, 230, 48, 8) : o.rect(x - tagW, y - 24, 230, 48);
      o.fill();
      o.strokeStyle = col || (kz ? "#ff6ac8" : "#35e7ff");
      o.lineWidth = 2.5;
      o.stroke();
      o.font = '700 26px "Barlow Semi Condensed", sans-serif';
      o.fillStyle = col || (kz ? "#ff6ac8" : "#35e7ff");
      o.textAlign = "center";
      o.fillText(name.toUpperCase(), x - tagW + 115, y + 1);
      o.restore();
    }
    o.shadowColor = "rgba(0,0,0,.55)";
    o.shadowBlur = 10;
    o.shadowOffsetY = 3;
    o.strokeStyle = "#120a1e";
    o.lineWidth = 9;
    o.strokeText(text, x, y);
    o.shadowColor = "transparent";
    o.fillStyle = kz ? "#ff9ad8" : "#fff0a0";
    o.fillText(text, x, y);
    o.restore();
  }
  function impactFrame(ls, cx, cy, sil) {
    const f = Math.floor(ls * 12);
    g.fillStyle = f ? "#ffffff" : "#120818";
    g.fillRect(0, 0, W, H);
    speedLines(g, f, { type: "radial", cx, cy, col: f ? "#120818" : "#ffffff", n: 140, a: 0.9 });
    if (sil) {
      const [t, tg] = TMP;
      tg.setTransform(1, 0, 0, 1, 0, 0);
      tg.clearRect(0, 0, RW, RH);
      tg.globalCompositeOperation = "source-over";
      tg.drawImage(sil, 0, 0);
      tg.globalCompositeOperation = "source-in";
      tg.fillStyle = f ? "#120818" : "#ff2a3a";
      tg.fillRect(0, 0, RW, RH);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(t, 0, 0);
      g.restore();
    }
  }
  var TMP = mk();
  var CL = mk();
  var HEADS = [["riku", 0], ["akane", 0], ["daichi", 0], ["mei", 0], ["sora", 0], ["hikari", 0], ["kage", 0]];
  var lineupCache = null;
  function lineup() {
    if (lineupCache) return lineupCache;
    const [c, x] = mk();
    x.scale(K, K);
    HEADS.forEach(([id], i) => champHead(x, id, 300 + i * 220, 845, 1.05, { line: true, h: { expr: i % 2 ? "smile" : "determined", wind: 0.2, behind: null, front: id === "daichi" || id === "mei" ? null : void 0 }, flip: i >= 4 }));
    lineupCache = c;
    return c;
  }
  function titleScene(cv) {
    return view(cv, (t, v) => {
      begin();
      const [pc, pe] = plate("castle", 4, "night");
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pc, 0, 0);
      g.globalAlpha = 0.7;
      g.fillStyle = "#0b0a2a";
      g.fillRect(0, 0, RW, RH);
      g.restore();
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.globalAlpha = 0.6;
      e.drawImage(pe, 0, 0);
      e.restore();
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(lineup(), 0, 0);
      g.restore();
      const lt2 = t % 7;
      for (const [ctx, isE] of [[g, false], [e, true]]) {
        chrome(ctx, isE, "SHAPE & CHANCE", W / 2, 330, 210);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '60px "Dela Gothic One"';
        ctx.fillStyle = isE ? rgba("#35e7ff", 0.6) : "#35e7ff";
        ctx.fillText("\u5F62\u3068\u904B \u30FB katachi to un", W / 2, 490);
        ctx.font = '700 40px "Barlow Semi Condensed", sans-serif';
        ctx.fillStyle = isE ? rgba("#ffd23f", 0.4) : "#ffd23f";
        ctx.fillText("YEAR 9 MATHS  \xB7  VOL. 1", W / 2, 140);
        ctx.restore();
      }
      if (lt2 > 0.3 && lt2 < 1.6 && mode === "full") flare(e, 420 + (lt2 - 0.3) / 1.3 * 1080, 300, 0.55, "#ffffff", { ghosts: false, streak: 520 });
    }, { power: true });
  }
  function locScene(cv, kind, name, seed, npc) {
    return view(cv, (t) => {
      begin();
      const [pc, pe] = plate(kind, seed);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pc, 0, 0);
      g.restore();
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.drawImage(pe, 0, 0);
      e.restore();
      if (npc && ART[npc.key]) {
        airbrush(g, 1460, 1060, 260, 40, "#000000", 0.35, 1);
        drawFull(g, npc.key, npc.pose || "ready", 1460 + (npc.dx || 0), 1072, 900);
      }
      const a = mode === "light" ? 1 : Math.min(1, t / 0.5);
      o.save();
      o.globalAlpha = a;
      o.fillStyle = rgba("#0b0a2a", 0.7);
      o.fillRect(120, 860, 900, 120);
      o.fillStyle = "#ff3fa4";
      o.fillRect(120, 860, 12, 120);
      o.font = '700 30px "Barlow Semi Condensed", sans-serif';
      o.fillStyle = "#35e7ff";
      o.textBaseline = "middle";
      o.fillText("LOCATION", 160, 892);
      o.font = '60px "Dela Gothic One"';
      o.fillStyle = "#fff0a0";
      let fs = 60;
      while (o.measureText(name).width > 820 && fs > 30) {
        fs -= 4;
        o.font = fs + 'px "Dela Gothic One"';
      }
      o.fillText(name, 160, 945);
      o.restore();
    });
  }
  function epTitleScene(cv, d) {
    const [kind, seed] = KIND_OF_TOPIC[d.t] || ["village", 1];
    return view(cv, (t) => {
      begin();
      const [pc, pe] = plate(kind, seed + 20, "dusk");
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pc, 0, 0);
      g.globalAlpha = 0.45;
      g.fillStyle = "#0b0a2a";
      g.fillRect(0, 0, RW, RH);
      g.restore();
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.globalAlpha = 0.5;
      e.drawImage(pe, 0, 0);
      e.restore();
      const ids = d.champ === "twins" ? ["hikari", "kage"] : [d.champ];
      ids.forEach((id, i) => ART[id] ? drawFull(g, id, "win", 260 + i * 260, 1070, 940) : champHead(g, id, 330 + i * 230 + (id === "daichi" ? 60 : 0) + (ART[ids[0]] && i ? 170 : 0), 760, ids.length > 1 ? 1.9 : 2.4, { h: { front: CHARS[id] && CHARS[id].frontClose, ph: t * 0.5, expr: "determined" } }));
      const x = 1180;
      for (const [ctx, isE] of [[g, false], [e, true]]) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '700 40px "Barlow Semi Condensed", sans-serif';
        ctx.fillStyle = isE ? rgba("#35e7ff", 0.5) : "#35e7ff";
        ctx.fillText(d.kicker.toUpperCase(), x, 200);
        ctx.restore();
        const words = d.name.split(" ");
        let l1 = d.name, l2 = "";
        if (d.name.length > 24) {
          let best = 1;
          for (let i = 1; i < words.length; i++) if (Math.abs(words.slice(0, i).join(" ").length - d.name.length / 2) < Math.abs(words.slice(0, best).join(" ").length - d.name.length / 2)) best = i;
          l1 = words.slice(0, best).join(" ");
          l2 = words.slice(best).join(" ");
        }
        chrome(ctx, isE, l1.toUpperCase(), x, l2 ? 340 : 390, 120, 1250);
        if (l2) chrome(ctx, isE, l2.toUpperCase(), x, 470, 120, 1250);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '84px "Dela Gothic One"';
        ctx.fillStyle = isE ? rgba("#ffd23f", 0.55) : "#ffd23f";
        let fs = 84;
        while (ctx.measureText(d.tech).width > 1200 && fs > 40) {
          fs -= 4;
          ctx.font = fs + 'px "Dela Gothic One"';
        }
        ctx.fillText(d.tech, x, 640);
        ctx.font = '700 38px "Barlow Semi Condensed", sans-serif';
        ctx.fillStyle = isE ? rgba("#ffffff", 0.2) : "#fff4d6";
        ctx.fillText(d.type.toUpperCase() + " TECHNIQUE", x, 730);
        ctx.restore();
      }
      if (t > 0.4 && t < 1.6 && mode === "full") flare(e, 640 + (t - 0.4) * 900, 330, 0.45, "#ffffff", { ghosts: false, streak: 500 });
    }, { power: true });
  }
  function portrait(id, size = 160) {
    if (ART[id] && ART[id].icon) return ART[id].icon;
    const key = id + size;
    if (PORT[key]) return PORT[key];
    const [c, x] = [document.createElement("canvas"), null];
    c.width = c.height = size;
    const p = c.getContext("2d");
    const gr = p.createLinearGradient(0, 0, 0, size);
    gr.addColorStop(0, "#251050");
    gr.addColorStop(0.7, "#c8466e");
    gr.addColorStop(1, "#ff8a6a");
    p.fillStyle = gr;
    p.fillRect(0, 0, size, size);
    const s = size / 300;
    if (id === "kuzure") {
      p.save();
      p.scale(s, s);
      kuzure(p, 172, 400, 0, false, 0.6);
      p.restore();
    } else if (id === "n_kohaku") {
      p.save();
      p.scale(s, s);
      fox(p, 70, 205, 1.6, 0.2);
      p.restore();
    } else {
      p.save();
      p.scale(s, s);
      champHead(p, id, 150, 182, 0.95, { h: { expr: "smile", wind: 0.15, front: id === "daichi" ? null : void 0 } });
      p.restore();
    }
    return PORT[key] = c.toDataURL("image/png");
  }
  var PORT = {};
  function npcPortrait(key, d, size = 240, bg = true) {
    const k2 = "npc" + key + size + bg;
    if (PORT[k2]) return PORT[k2];
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const p = c.getContext("2d");
    if (bg) {
      const gr = p.createLinearGradient(0, 0, 0, size);
      gr.addColorStop(0, "#2a1a58");
      gr.addColorStop(0.7, "#b8506e");
      gr.addColorStop(1, "#ffa070");
      p.fillStyle = gr;
      p.fillRect(0, 0, size, size);
    }
    const s = size / 300;
    p.save();
    p.scale(s, s);
    if (key === "n_kitsune") fox(p, 70, 205, 1.6, 0.2, "#e8303a");
    else if (key === "n_kohaku") fox(p, 70, 205, 1.6, 0.2);
    else {
      const N = npcOpts(key, d), P = JSON.parse(JSON.stringify(PAL.night));
      P.hair = N.pal.hair;
      P.eye = N.pal.eye;
      P.lash = mix(N.pal.hair.l, "#100818", 0.6);
      const o2 = Object.assign({ view: "q", goggles: false, headset: false, wind: 0.15, light: [0.8, -0.6], rim: { c: "#ff9ad8", d: [3, -2] }, skinRim: "#ffd0e0" }, N.opts);
      for (const k in o2) if (o2[k] === void 0) delete o2[k];
      p.translate(150, 176);
      p.scale(0.74, 0.74);
      head80(p, P, o2);
    }
    p.restore();
    return PORT[k2] = c.toDataURL("image/png");
  }
  var ORO = [["#b08d57", "#6e5532", "beads"], ["#4b3f9e", "#2c2463", "brackets"], ["#d9a92b", "#8a6a14", "coin"], ["#c8102e", "#6e0718", "tri"], ["#e8e4f0", "#8f86a3", "slip"], ["#d8cfb8", "#7c7058", "graph"]];
  function oroNeck(g2, x0, y0, x1, y1, bend, col, dark, w0, w1, hit) {
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
      pts.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1]);
    }
    const L = [], Rr = [];
    pts.forEach((q, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(16, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / 16) / 2;
      L.push([q[0] - dy / d * w, q[1] + dx / d * w]);
      Rr.push([q[0] + dy / d * w, q[1] - dx / d * w]);
    });
    cel(g2, L.concat(Rr.reverse()), { f: hit ? "#ffffff" : col, s: dark, so: [22, 0], h: mix(col, "#ffffff", 0.35), ho: [-8, 0], rim: { c: "#ff6ac8", d: [-6, 0] }, l: "#16081f", lw: 4, clipFn: (gg) => {
      gg.fillStyle = rgba(dark, 0.5);
      for (const q of pts) {
        gg.beginPath();
        gg.ellipse(q[0], q[1], w0 * 0.22, w0 * 0.12, 0, 0, TAU);
        gg.fill();
      }
    } });
  }
  var OROPOS = [[300, 360, 1], [560, 250, 1], [820, 190, 1], [1100, 190, 0], [1360, 250, 0], [1620, 360, 0]];
  function orochiScene(cv) {
    return view(cv, (t) => {
      begin();
      const [pc, pe] = plate("castle", 9, "night");
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pc, 0, 0);
      g.globalAlpha = 0.55;
      g.fillStyle = "#0b0a2a";
      g.fillRect(0, 0, RW, RH);
      g.restore();
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.globalAlpha = 0.4;
      e.drawImage(pe, 0, 0);
      e.restore();
      airbrush(g, 960, 1e3, 900, 260, "#ff2a2a", 0.35, 1);
      airbrush(e, 960, 1e3, 700, 200, "#ff2a2a", 0.25, 1);
      const ts = Math.floor(t * 12) / 12;
      OROPOS.forEach(([hx, hy, flip], i) => {
        const [col, dark] = ORO[i];
        const sw = Math.sin(ts * 1.3 + i) * 14;
        oroNeck(g, 760 + i * 80, 1100, hx + (flip ? 60 : -60) + sw, hy + 40, (i - 2.5) * -60, col, dark, 170, 100, false);
      });
      cel(g, [[200, 1080], [420, 900], [760, 850, 1], [960, 820], [1160, 850, 1], [1500, 900], [1720, 1080]], { f: "#3a2050", s: "#22103a", so: [0, -20], h: "#5a3880", ho: [0, 8], l: "#16081f", lw: 4 });
      OROPOS.forEach(([hx, hy, flip], i) => {
        const [col, dark, m] = ORO[i];
        const sw = Math.sin(ts * 1.3 + i) * 14;
        oroHeadArt(g, hx + sw, hy, 1.15, !flip, col, dark, m, false, false);
        const ex = hx + sw + (flip ? 1 : -1) * 1.15 * 12, ey = hy - 1.15 * 40;
        lamp(null, e, ex, ey, 14, "#ff2a3a", 0.9);
      });
    });
  }
  function battleScene(cv) {
    const v = view(cv, (t, v2) => {
      begin();
      const S2 = v2.st, tn = now();
      const [pc, pe] = plate(S2.kind || "village", S2.seed || 2, S2.sky);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(pc, 0, 0);
      g.restore();
      e.save();
      e.setTransform(1, 0, 0, 1, 0, 0);
      e.drawImage(pe, 0, 0);
      e.restore();
      const ts = Math.floor(t * 12) / 12, ls = tn - (S2.strike || -9), lc = tn - (S2.counter || -9), lw = tn - (S2.end || -9);
      const hitK = ls >= 0 && ls < 0.5, impact = ls >= 0 && ls < 2 / 12, kimpact = lc >= 0 && lc < 2 / 12;
      const won = S2.result === "win", lost = S2.result === "lose";
      if (ls >= 2 / 12 && ls < 0.9) speedLines(g, Math.floor(ls * 24), { type: "radial", cx: 1330, cy: 560, col: "#fff3c4", n: 100, a: 0.5 });
      if (lc >= 2 / 12 && lc < 0.8) speedLines(g, Math.floor(lc * 24), { type: "radial", cx: 700, cy: 560, col: "#ff6a7a", n: 100, a: 0.45 });
      const [cl, cg] = CL;
      cg.setTransform(1, 0, 0, 1, 0, 0);
      cg.clearRect(0, 0, RW, RH);
      cg.setTransform(K, 0, 0, K, 0, 0);
      const lunge = lc >= 0 && lc < 0.45 ? Math.sin(lc / 0.45 * Math.PI) * -160 : 0;
      const fade = won ? Math.max(0, 1 - lw / 1.2) : 1;
      let kx, ky;
      cg.save();
      cg.globalAlpha = fade;
      if (won) cg.translate(0, lw * 120);
      if (S2.foe) {
        const O = ORO[S2.foe.k] || ORO[0], col = O[0], dark = O[1], hx = 1300 + lunge + Math.sin(ts * 1.8) * 10, hy = 430 + Math.sin(ts * 1.4) * 12;
        oroNeck(cg, 1560, 1160, hx + 120, hy + 60, 80, col, dark, 220, 130, hitK);
        oroHeadArt(cg, hx, hy, 1.6, false, col, dark, O[2], false, hitK);
        kx = hx - 60;
        ky = hy;
      } else [kx, ky] = kuzure(cg, 1360 + lunge + (hitK ? 30 : 0), 1030, ts, hitK, 0.95);
      cg.restore();
      const ids = S2.champ === "twins" ? ["hikari", "kage"] : [S2.champ || "mei"];
      const step = ls >= 0 && ls < 0.35 ? Math.sin(ls / 0.35 * Math.PI) * 90 : 0, recoil = lc >= 0.15 && lc < 0.6 ? -Math.sin((lc - 0.15) / 0.45 * Math.PI) * 50 : 0;
      const talk = S2.say && tn < S2.sayUntil && !S2.sayKz && Math.floor(t * 8) % 3 !== 2;
      const expr = won ? "smileopen" : lost || lc >= 0 && lc < 1.2 ? "panting" : "determined";
      const pose = won ? "win" : lost || lc >= 0 && lc < 1.2 ? "hit" : ls >= 0 && ls < 0.6 ? "attack" : "ready";
      ids.forEach((id, i) => ART[id] ? drawFull(cg, id, pose, (ids.length > 1 ? 380 + i * 300 : 560) + step + recoil, 1075, 960) : champHead(cg, id, (ids.length > 1 ? ART[ids[0]] && i ? 900 : 470 + i * 270 : 600) + step + recoil, ids.length > 1 ? 640 + i * 30 : 600, ids.length > 1 ? 2.05 : 2.6, { h: { front: CHARS[id] && CHARS[id].frontClose, expr, ph: ts * 0.5, open: t % 3.6 < 1 / 8 ? 0 : void 0, mouth: talk ? Math.floor(t * 8) % 2 ? "talk" : "closed" : void 0 } }));
      const band = t % 5 / 5 * 2600 - 400;
      cg.save();
      cg.globalCompositeOperation = "source-atop";
      const bg = cg.createLinearGradient(band, 0, band + 260, 0);
      bg.addColorStop(0, rgba("#ff6ac8", 0));
      bg.addColorStop(0.5, rgba("#ffb0e0", 0.2));
      bg.addColorStop(1, rgba("#ff6ac8", 0));
      cg.fillStyle = bg;
      cg.fillRect(band, 0, 260, H);
      cg.restore();
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(cl, 0, 0);
      g.restore();
      if (!S2.foe) for (const sd of [-1, 1]) lamp(null, e, kx + sd * 57, ky - 33, 19, "#ff2a3a", 0.9 * fade);
      else lamp(null, e, kx + 40, ky - 64, 18, "#ff2a3a", 0.9 * fade);
      if (ls >= 2 / 12 && ls < 0.7) flare(e, kx - 40, ky + 20, 1.1 - ls, S2.col ? mix(S2.col, "#ffffff", 0.5) : "#ffe7a8");
      if (impact) impactFrame(ls, kx - 40, ky + 20, cl);
      if (kimpact) {
        impactFrame(lc, 700, 560, cl);
        g.save();
        g.globalCompositeOperation = "multiply";
        g.fillStyle = "#ff4a5a";
        g.fillRect(0, 0, W, H);
        g.restore();
      }
      if (lc >= 0 && lc < 0.6) {
        g.save();
        g.globalAlpha = 0.35 * (1 - lc / 0.6);
        g.fillStyle = "#d6243a";
        g.fillRect(0, 0, W, H);
        g.restore();
      }
      if (won && lw > 0.6) for (const [ctx, isE] of [[g, false], [e, true]]) chrome(ctx, isE, "VICTORY!", W / 2 + 200, 330, 200);
      if (lost) {
        g.save();
        g.globalAlpha = 0.4;
        g.fillStyle = "#0b0a2a";
        g.fillRect(0, 0, W, H);
        g.restore();
        for (const [ctx, isE] of [[g, false], [e, true]]) chrome(ctx, isE, "NOT YET\u2026", W / 2, 330, 170);
      }
      if (S2.say && tn < S2.sayUntil) sub(S2.sayWho, S2.say, S2.sayKz, S2.sayKz ? null : S2.col);
      return { track: ls >= 0 && ls < 0.2 ? 0.35 : lc >= 0 && lc < 0.35 ? 0.8 : 0 };
    });
    const S = v.st;
    return Object.assign(v, {
      set(o2) {
        Object.assign(S, o2);
        S.result = null;
        S.strike = S.counter = S.end = -9;
        S.say = "";
        v.kick(1);
      },
      say(who, text, kz, sec = 2.2) {
        S.say = text;
        S.sayWho = who;
        S.sayKz = kz;
        S.sayUntil = now() + sec;
        v.kick(sec);
      },
      strike(tech) {
        S.strike = now();
        if (tech) v.say(S.name, tech, false, 1.8);
        v.kick(1.6);
      },
      counter(taunt) {
        S.counter = now();
        if (taunt) v.say(S.foe ? S.foe.name : "Kuzure", taunt, true, 1.8);
        v.kick(1.6);
      },
      end(win) {
        S.result = win ? "win" : "lose";
        S.end = now();
        v.kick(2.5);
      }
    });
  }
  var S80 = {
    get mode() {
      return mode;
    },
    setMode(m) {
      mode = m === "light" ? "light" : "full";
      try {
        localStorage.setItem(LSK, mode);
      } catch (e2) {
      }
      for (const v of views) v.dirty = true;
      wake();
      document.dispatchEvent(new CustomEvent("s80mode", { detail: mode }));
    },
    title: titleScene,
    battle: battleScene,
    orochi: orochiScene,
    npcPortrait,
    location: locScene,
    epTitle: epTitleScene,
    portrait,
    topicPlate: (t) => KIND_OF_TOPIC[t] || ["village", 1],
    locKind: (k) => PROPS[k] ? k : "village",
    seed: hashS,
    ready: document.fonts && document.fonts.load ? Promise.all(["italic 900 40px Kanit", '600 40px "Barlow Semi Condensed"', '700 40px "Barlow Semi Condensed"', '40px "Dela Gothic One"'].map((f) => document.fonts.load(f).catch(() => 0))).then(() => {
      for (const v of views) v.dirty = true;
      wake();
    }) : Promise.resolve()
  };
  S80.champHead = champHead;
  S80.setArt = setArt;
  S80.drawFull = drawFull;
  S80.ART = ART;
  S80.drawFox = (ctx, x, y, s, tip) => fox(ctx, x, y, s, 0.2, tip);
  S80.drawKuzure = (ctx, x, y, s, hit) => kuzure(ctx, x, y, 0, hit, s);
  S80.drawOro = (ctx, i, x, y, s, flip) => {
    const O = ORO[i];
    oroNeck(ctx, x + (flip ? -1 : 1) * 260 * s / 1.6, y + 760 * s / 1.6, x + (flip ? -1 : 1) * 120 * s / 1.6, y + 60 * s / 1.6, 80 * s / 1.6, O[0], O[1], 220 * s / 1.6, 130 * s / 1.6, false);
    oroHeadArt(ctx, x, y, s, !!flip, O[0], O[1], O[2], false, false);
  };
  S80.CHARS = CHARS;
  window.S80 = S80;
  var app80_default = S80;
})();
