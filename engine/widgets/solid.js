/**
 * Tiny 3D kit for prisms, tanks and nets (orthographic, z up).
 * Faces are drawn back to front with simple shading, so a solid can be turned
 * by dragging, filled with water, or unrolled into its net.
 */

import { S, T, C } from "./kit.js";
import { svgPoint } from "./story.js";

const rad = (d) => (d * Math.PI) / 180;

/** Camera: yaw turns about the vertical axis, pitch tilts the view down. */
export function camera({ yaw = -30, pitch = 22, scale = 10, cx = 300, cy = 200 } = {}) {
  const cam = { yaw, pitch, scale, cx, cy };
  /** World point -> [screenX, screenY, depth] (bigger depth = further away). */
  cam.v = ([x, y, z]) => {
    const a = rad(cam.yaw);
    const b = rad(cam.pitch);
    const x1 = x * Math.cos(a) - y * Math.sin(a);
    const y1 = x * Math.sin(a) + y * Math.cos(a);
    const up = z * Math.cos(b) + y1 * Math.sin(b);
    const depth = y1 * Math.cos(b) - z * Math.sin(b);
    return [cam.cx + cam.scale * x1, cam.cy - cam.scale * up, depth];
  };
  cam.p = (v) => cam.v(v).slice(0, 2);
  /** Direction (world) -> camera space [x, up, depth]. */
  cam.dir = ([x, y, z]) => {
    const a = rad(cam.yaw);
    const b = rad(cam.pitch);
    const x1 = x * Math.cos(a) - y * Math.sin(a);
    const y1 = x * Math.sin(a) + y * Math.cos(a);
    return [x1, z * Math.cos(b) + y1 * Math.sin(b), y1 * Math.cos(b) - z * Math.sin(b)];
  };
  return cam;
}

/** Newell normal of a 3D polygon (not normalised). */
export function normal(P) {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  for (let i = 0; i < P.length; i++) {
    const [x1, y1, z1] = P[i];
    const [x2, y2, z2] = P[(i + 1) % P.length];
    nx += (y1 - y2) * (z1 + z2);
    ny += (z1 - z2) * (x1 + x2);
    nz += (x1 - x2) * (y1 + y2);
  }
  return [nx, ny, nz];
}

function hexRgb(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** Darken (f < 1) or lighten (f > 1) a hex colour. */
export function tint(hex, f) {
  const rgb = hexRgb(hex).map((c) => (f <= 1 ? c * f : c + (255 - c) * (f - 1)));
  return `rgb(${rgb.map((c) => Math.round(Math.max(0, Math.min(255, c)))).join(",")})`;
}

function shade(cam, P, fill) {
  const n = cam.dir(normal(P));
  const len = Math.hypot(...n) || 1;
  // light from upper left, towards the viewer
  const L = [-0.35, 0.8, -0.5];
  const d = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / len / Math.hypot(...L);
  return tint(fill, 0.8 + 0.28 * Math.abs(d) + (d > 0 ? 0.06 : 0));
}

/**
 * Draws faces back to front. Face: { pts: [[x,y,z]...], fill, op, stroke, sw,
 * dash, flat (no shading), text, textColor, textSize }.
 */
export function drawFaces(svg, cam, faces) {
  const list = faces
    .filter((f) => f && (f.op ?? 1) > 0.005)
    .map((f) => {
      const V = f.pts.map(cam.v);
      const depth = V.reduce((a, v) => a + v[2], 0) / V.length + (f.bias || 0);
      return { f, V, depth };
    })
    .sort((a, b) => b.depth - a.depth);
  for (const { f, V } of list) {
    const fill = f.fill === "none" ? "none" : f.flat ? f.fill : shade(cam, f.pts, f.fill || "#dddddd");
    S("polygon", {
      points: V.map((v) => `${v[0].toFixed(2)},${v[1].toFixed(2)}`).join(" "),
      fill,
      "fill-opacity": f.op ?? 1,
      stroke: f.stroke || C.line,
      "stroke-opacity": f.sop ?? Math.min(1, (f.op ?? 1) * 1.6),
      "stroke-width": f.sw ?? 1.5,
      "stroke-linejoin": "round",
      "stroke-dasharray": f.dash || null,
    }, svg);
    if (f.text) {
      const c = [V.reduce((a, v) => a + v[0], 0) / V.length, V.reduce((a, v) => a + v[1], 0) / V.length];
      T(svg, c[0], c[1], f.text, { "text-anchor": "middle", "dominant-baseline": "central", "font-size": f.textSize || 14, "font-weight": 700, fill: f.textColor || C.ink });
    }
  }
}

/** Makes a 2D polygon counter-clockwise. */
export function ccw(base) {
  let a = 0;
  for (let i = 0; i < base.length; i++) {
    const [x1, y1] = base[i];
    const [x2, y2] = base[(i + 1) % base.length];
    a += x1 * y2 - x2 * y1;
  }
  return a < 0 ? [...base].reverse() : base;
}

/**
 * Faces of a right prism standing on the xy-plane: base polygon (2D), height h.
 * opts: { z0, fill, top, bottom, side (fill or fn(i)), op, sw, stroke }
 */
export function prism(base, h, opts = {}) {
  const B = ccw(base);
  const z0 = opts.z0 || 0;
  const common = { op: opts.op, sw: opts.sw, stroke: opts.stroke, dash: opts.dash, flat: opts.flat };
  const fill = opts.fill || "#cfd8e8";
  const faces = [
    { ...common, role: "bottom", pts: [...B].reverse().map(([x, y]) => [x, y, z0]), fill: opts.bottom || fill },
    { ...common, role: "top", pts: B.map(([x, y]) => [x, y, z0 + h]), fill: opts.top || fill },
  ];
  B.forEach((p, i) => {
    const q = B[(i + 1) % B.length];
    const sf = typeof opts.side === "function" ? opts.side(i) : opts.side || fill;
    faces.push({ ...common, role: `side${i}`, pts: [[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z0 + h], [p[0], p[1], z0 + h]], fill: sf });
  });
  return faces;
}

/** Axis-aligned box from corner (x, y, z) with sizes (a, b, c). */
export function box(x, y, z, a, b, c, opts = {}) {
  return prism([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], c, { ...opts, z0: z });
}

/**
 * Edges of a convex solid: visible edges solid, hidden edges dashed.
 * faces must have outward normals (as prism() makes them).
 */
export function wire(svg, cam, faces, { color = C.line, sw = 1.8, hidden = true, op = 1 } = {}) {
  const front = faces.map((f) => cam.dir(normal(f.pts))[2] < 0);
  const edges = new Map();
  const key = (v) => v.map((n) => n.toFixed(4)).join(",");
  faces.forEach((f, fi) => {
    f.pts.forEach((p, i) => {
      const q = f.pts[(i + 1) % f.pts.length];
      const k = [key(p), key(q)].sort().join("|");
      const e = edges.get(k) || { p, q, vis: false };
      e.vis = e.vis || front[fi];
      edges.set(k, e);
    });
  });
  for (const e of edges.values()) {
    if (!e.vis && !hidden) continue;
    const a = cam.p(e.p);
    const b = cam.p(e.q);
    S("line", {
      x1: a[0], y1: a[1], x2: b[0], y2: b[1],
      stroke: color, "stroke-opacity": op * (e.vis ? 1 : 0.55), "stroke-width": e.vis ? sw : sw * 0.75,
      "stroke-dasharray": e.vis ? null : "5 4", "stroke-linecap": "round",
    }, svg);
  }
}

/**
 * Net of a right prism, unrolled. t: 0 = folded prism, 1 = lateral faces in
 * one straight strip. tb: 0 = bases in place, 1 = bases flat beside side 0.
 * Returns faces (side i, top, bottom) with roles. Use netYaw(base) to face it.
 */
export function unroll(base, h, t, tb, opts = {}) {
  const B = ccw(base);
  const n = B.length;
  const lens = [];
  const dirs = [];
  for (let i = 0; i < n; i++) {
    const p = B[i];
    const q = B[(i + 1) % n];
    lens.push(Math.hypot(q[0] - p[0], q[1] - p[1]));
    dirs.push(Math.atan2(q[1] - p[1], q[0] - p[0]));
  }
  const faces = [];
  let pos = B[0];
  let d = dirs[0];
  const color = (i) => (typeof opts.side === "function" ? opts.side(i) : opts.side || "#9fd3f5");
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      let turn = dirs[i] - dirs[i - 1];
      while (turn > Math.PI) turn -= 2 * Math.PI;
      while (turn < -Math.PI) turn += 2 * Math.PI;
      d += turn * (1 - t);
    }
    const q = [pos[0] + lens[i] * Math.cos(d), pos[1] + lens[i] * Math.sin(d)];
    faces.push({ role: `side${i}`, i, pts: [[pos[0], pos[1], 0], [q[0], q[1], 0], [q[0], q[1], h], [pos[0], pos[1], h]], fill: color(i), op: opts.op, text: opts.sideText?.(i) });
    pos = q;
  }
  // Bases hinge on edge 0 (B0 -> B1), top upwards and bottom downwards.
  const e0 = B[0];
  const u = [Math.cos(dirs[0]), Math.sin(dirs[0])];
  const inward = [-u[1], u[0]];
  const phi = (Math.PI / 2) * tb;
  const place = (z, sgn) => B.map(([x, y]) => {
    const rel = [x - e0[0], y - e0[1]];
    const along = rel[0] * u[0] + rel[1] * u[1];
    const r = rel[0] * inward[0] + rel[1] * inward[1];
    const hor = r * Math.cos(phi);
    return [e0[0] + u[0] * along + inward[0] * hor, e0[1] + u[1] * along + inward[1] * hor, z + sgn * r * Math.sin(phi)];
  });
  faces.push({ role: "top", pts: place(h, 1), fill: opts.base || "#f08a8a", op: opts.op, text: opts.baseText });
  faces.push({ role: "bottom", pts: place(0, -1).reverse(), fill: opts.base || "#f08a8a", op: opts.op, text: opts.baseText });
  return faces;
}

/** Yaw that looks straight at side 0 of a prism from outside (pitch 0). */
export function netYaw(base) {
  const B = ccw(base);
  const dx = B[1][0] - B[0][0];
  const dy = B[1][1] - B[0][1];
  const nrm = [dy, -dx];
  return -90 - (Math.atan2(nrm[1], nrm[0]) * 180) / Math.PI;
}

/** Drag on the picture to turn the camera. Ignores presses that `skip(p)` claims. */
export function orbit(svg, cam, redraw, { skip, minPitch = -10, maxPitch = 80 } = {}) {
  svg.classList.add("g-drag");
  svg.addEventListener("pointerdown", (e) => {
    if (skip && skip(svgPoint(svg, e))) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    let last = [e.clientX, e.clientY];
    const move = (ev) => {
      cam.yaw += (ev.clientX - last[0]) * 0.5;
      cam.pitch = Math.max(minPitch, Math.min(maxPitch, cam.pitch + (ev.clientY - last[1]) * 0.4));
      last = [ev.clientX, ev.clientY];
      redraw();
    };
    const up = () => {
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", up);
      svg.removeEventListener("pointercancel", up);
    };
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
  });
}

/** Text label at a 3D point. */
export function label3(svg, cam, v, s, { color = C.ink, size = 14, dx = 0, dy = 0, italic = false, op = 1 } = {}) {
  if (op <= 0.01) return;
  const p = cam.p(v);
  T(svg, p[0] + dx, p[1] + dy, s, {
    "text-anchor": "middle", "dominant-baseline": "central", "font-size": size, "font-weight": italic ? 400 : 700,
    "font-style": italic ? "italic" : null, "font-family": italic ? "Times New Roman, serif" : null, fill: color, opacity: op,
    "paint-order": "stroke", stroke: "#fbf8f2", "stroke-width": 4, "stroke-linejoin": "round",
  });
}

/**
 * Seam-free, occlusion-exact hollow square prism (outer side A, inner square hole B, height H).
 * Uses back-face culling + split-at-H ordering so an optional lifted inner core never glitches
 * at any rotation angle (yaw, pitch > 0).
 */
export function drawHollowSquarePrism(svg, cam, A, B, H, opts = {}) {
  const a = A / 2, b = B / 2;
  const op = opts.op ?? 1;
  const outFill = opts.outer || "#a9d9bd";
  const inFill = opts.inner || outFill;
  const topFill = opts.top || "#73c697";
  const stroke = opts.stroke || C.line;
  const inStroke = opts.innerStroke || stroke;
  const sw = opts.sw ?? 1.5;

  // 4 outer walls (CCW outward normals)
  const outerWalls = [
    { pts: [[-a, -a, 0], [a, -a, 0], [a, -a, H], [-a, -a, H]], n: [0, -1, 0], fill: outFill, op, stroke, sw },
    { pts: [[a, -a, 0], [a, a, 0], [a, a, H], [a, -a, H]], n: [1, 0, 0], fill: outFill, op, stroke, sw },
    { pts: [[a, a, 0], [-a, a, 0], [-a, a, H], [a, a, H]], n: [0, 1, 0], fill: outFill, op, stroke, sw },
    { pts: [[-a, a, 0], [-a, -a, 0], [-a, -a, H], [-a, a, H]], n: [-1, 0, 0], fill: outFill, op, stroke, sw },
  ];
  // 4 inner hole walls (inward normals pointing into the cavity!)
  const innerWalls = [
    { pts: [[-b, -b, 0], [-b, -b, H], [b, -b, H], [b, -b, 0]], n: [0, 1, 0], fill: inFill, op: opts.innerOp ?? op, stroke: inStroke, sw },
    { pts: [[b, -b, 0], [b, -b, H], [b, b, H], [b, b, 0]], n: [-1, 0, 0], fill: inFill, op: opts.innerOp ?? op, stroke: inStroke, sw },
    { pts: [[b, b, 0], [b, b, H], [-b, b, H], [-b, b, 0]], n: [0, -1, 0], fill: inFill, op: opts.innerOp ?? op, stroke: inStroke, sw },
    { pts: [[-b, b, 0], [-b, b, H], [-b, -b, H], [-b, -b, 0]], n: [1, 0, 0], fill: inFill, op: opts.innerOp ?? op, stroke: inStroke, sw },
  ];

  const isFront = (f) => cam.dir(f.n)[2] < 0;
  const visOut = outerWalls.filter(isFront);
  const visIn = innerWalls.filter(isFront);

  // When X-ray (translucent), draw back outer walls first so the whole solid reads as glass
  if (op < 0.95) drawFaces(svg, cam, outerWalls.filter((f) => !isFront(f)));

  // 1. Visible inner hole walls (far side of the cavity)
  drawFaces(svg, cam, visIn);

  // 2. Optional inner core — LOWER part inside the cavity (z <= H)
  const core = opts.core; // { z0, h, fill, top, stroke, op }
  if (core && core.z0 < H - 0.01) {
    const hLow = Math.min(core.z0 + core.h, H) - core.z0;
    if (hLow > 0.01) {
      const cFaces = box(-b, -b, core.z0, B, B, hLow, { fill: core.fill, top: core.top, stroke: core.stroke, op: core.op ?? 0.92 })
        .filter((f) => cam.dir(normal(f.pts))[2] < 0);
      drawFaces(svg, cam, cFaces);
    }
  }

  // 3. Visible outer walls (strictly in front of the cavity)
  drawFaces(svg, cam, visOut);

  // 4. Seam-free top ring (evenodd SVG path: outer square minus inner hole)
  const outTop = [[-a, -a, H], [a, -a, H], [a, a, H], [-a, a, H]].map(cam.p);
  const inTop = [[-b, -b, H], [-b, b, H], [b, b, H], [b, -b, H]].map(cam.p);
  const ringPath = (pts) => `M${pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join("L")}Z`;
  S("path", {
    d: `${ringPath(outTop)} ${ringPath(inTop)}`,
    "fill-rule": "evenodd",
    fill: topFill,
    "fill-opacity": op,
    stroke,
    "stroke-width": sw,
    "stroke-linejoin": "round",
  }, svg);

  // 5. Optional inner core — UPPER part sticking out above the top ring (z >= H)
  if (core && core.z0 + core.h > H + 0.01) {
    const zBot = Math.max(core.z0, H);
    const hHi = core.z0 + core.h - zBot;
    if (hHi > 0.01) {
      const cFaces = box(-b, -b, zBot, B, B, hHi, { fill: core.fill, top: core.top, stroke: core.stroke, op: core.op ?? 0.92 })
        .filter((f) => cam.dir(normal(f.pts))[2] < 0);
      drawFaces(svg, cam, cFaces);
    }
  }
}

/** Line between two 3D points. */
export function line3(svg, cam, a, b, attrs = {}) {
  const p = cam.p(a);
  const q = cam.p(b);
  return S("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C.line, "stroke-width": 1.6, "stroke-linecap": "round", ...attrs }, svg);
}
