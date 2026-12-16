/**
 * Shared SVG geometry & UI primitives for Angles & Parallel Lines interactive widgets.
 * Uses standard mathematical degrees (0° = right, 90° = up, CCW positive) in polar()/ang().
 */

import { S, T, H, C } from "./kit.js";
import { seg, letter, label, pts, unit, add } from "./story.js";

export const RAD = Math.PI / 180;
export const DEG = 180 / Math.PI;

/** Point at distance r from p in standard math direction deg (0° right, 90° up). */
export function polar(p, deg, r) {
  const rad = deg * RAD;
  return [p[0] + r * Math.cos(rad), p[1] - r * Math.sin(rad)];
}

/** Standard math angle (degrees in [0, 360)) from v toward p. */
export function ang(v, p) {
  let d = Math.atan2(-(p[1] - v[1]), p[0] - v[0]) * DEG;
  if (d < 0) d += 360;
  return d;
}

/** Counter-clockwise sweep in (0, 360] from startDeg to endDeg. */
export function ccwSweep(startDeg, endDeg) {
  let d = (endDeg - startDeg) % 360;
  if (d <= 0) d += 360;
  return d;
}

/** Line intersection of p1-p2 and p3-p4 (returns null if parallel). */
export function meet(p1, p2, p3, p4) {
  const [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3, [x4, y4] = p4;
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(den) < 1e-6) return null;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

/** Point on segment pq at fraction t. */
export function along(p, q, t) {
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
}

/** Draw a soft cream canvas frame for the left diagram area. */
export function canvasBg(svg, w = 680, h = 316) {
  S("rect", { x: 0, y: 0, width: w, height: h, rx: 12, fill: C.paper }, svg);
}

/**
 * Textbook parallel arrowheads (> or >>) placed on segment p->q at fraction t.
 * `dir`: +1 points p->q, -1 points q->p.
 */
export function parArrow(svg, p, q, { count = 1, t = 0.5, dir = 1, color = C.line, size = 6.5, sw = 1.9 } = {}) {
  const u0 = unit(p, q);
  const u = [u0[0] * dir, u0[1] * dir];
  const n = [-u[1], u[0]];
  const center = along(p, q, t);
  const offsets = count === 1 ? [0] : count === 2 ? [-4.2, 4.2] : [-7, 0, 7];
  for (const off of offsets) {
    const tip = add(center, u, off + size * 0.45);
    const back = add(tip, u, -size * 1.15);
    const a = add(back, n, size * 0.72);
    const b = add(back, n, -size * 0.72);
    S("polyline", {
      points: pts([a, tip, b]),
      fill: "none",
      stroke: color,
      "stroke-width": sw,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }, svg);
  }
}

/**
 * Draw a colored translucent angle wedge + arc from startDeg CCW by sweepDeg (0..360).
 * Automatically handles acute, obtuse, and reflex (> 180°) angles!
 */
export function angleWedge(svg, v, startDeg, sweepDeg, {
  r = 26,
  fill = C.blueSoft,
  stroke = C.blue,
  opacity = 0.72,
  sw = 1.8,
  text = "",
  textR = null,
  textColor = null,
  size = 13.5,
  textDx = 0,
  textDy = 0,
  doubleArc = false,
  dashed = false,
} = {}) {
  if (sweepDeg <= 0.4) return;
  const s = Math.min(359.5, sweepDeg);
  const p0 = polar(v, startDeg, r);
  const p1 = polar(v, startDeg + s, r);
  const large = s > 180 ? 1 : 0;
  // SVG y goes down, so CCW in math coordinates is sweep-flag = 0!
  const dSector = `M${v[0].toFixed(2)},${v[1].toFixed(2)} L${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${r},${r} 0 ${large} 0 ${p1[0].toFixed(2)},${p1[1].toFixed(2)} Z`;
  const dArc = `M${p0[0].toFixed(2)},${p0[1].toFixed(2)} A${r},${r} 0 ${large} 0 ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`;
  if (fill && fill !== "none") {
    S("path", { d: dSector, fill, opacity }, svg);
  }
  S("path", {
    d: dArc,
    fill: "none",
    stroke,
    "stroke-width": sw,
    "stroke-dasharray": dashed ? "4 3" : null,
  }, svg);
  if (doubleArc) {
    const r2 = r + 4.5;
    const q0 = polar(v, startDeg, r2);
    const q1 = polar(v, startDeg + s, r2);
    const dArc2 = `M${q0[0].toFixed(2)},${q0[1].toFixed(2)} A${r2},${r2} 0 ${large} 0 ${q1[0].toFixed(2)},${q1[1].toFixed(2)}`;
    S("path", { d: dArc2, fill: "none", stroke, "stroke-width": sw * 0.85 }, svg);
  }
  if (text) {
    const midDeg = startDeg + s / 2;
    const tr = textR ?? (r + 17);
    const pt = polar(v, midDeg, tr);
    label(svg, [pt[0] + textDx, pt[1] + textDy], text, textColor || stroke, size, {
      "paint-order": "stroke",
      stroke: C.paper,
      "stroke-width": 4.5,
      "stroke-linejoin": "round",
    });
  }
}

/**
 * Convenience: draw angle wedge at vertex `v` from ray `p1` toward ray `p2`.
 * By default takes the minor angle (<= 180°); set `reflex: true` for the > 180° side!
 */
export function angleBetween(svg, v, p1, p2, opts = {}) {
  const a1 = ang(v, p1);
  const a2 = ang(v, p2);
  let sweep = ccwSweep(a1, a2);
  let start = a1;
  if (opts.reflex) {
    if (sweep < 180) {
      start = a2;
      sweep = 360 - sweep;
    }
  } else {
    if (sweep > 180) {
      start = a2;
      sweep = 360 - sweep;
    }
  }
  angleWedge(svg, v, start, sweep, opts);
  return { start, sweep };
}

/**
 * Glowing F / Z / C / X pattern highlighter polyline drawn UNDER main geometry lines.
 * `segments`: array of [p, q] pairs, or a continuous polyline if `chain: true`.
 */
export function highlightPattern(svg, segments, color = C.amber, { width = 9, opacity = 0.32 } = {}) {
  const g = S("g", { opacity }, svg);
  for (const [p, q] of segments) {
    S("line", {
      x1: p[0], y1: p[1], x2: q[0], y2: q[1],
      stroke: color,
      "stroke-width": width,
      "stroke-linecap": "round",
    }, g);
  }
  return g;
}

/** Clean vertex letter with cream halo so lines never clash visually. */
export function vLetter(svg, p, s, dx = 0, dy = 0, color = C.ink) {
  return letter(svg, p, s, dx, dy, {
    fill: color,
    "font-size": 17,
    "paint-order": "stroke",
    stroke: C.paper,
    "stroke-width": 4,
    "stroke-linejoin": "round",
  });
}

/** Draw a dashed green/red auxiliary line or ray extension. */
export function auxLine(svg, p, q, color = C.green, sw = 2.2) {
  return seg(svg, p, q, { stroke: color, "stroke-width": sw, "stroke-dasharray": "7 5" });
}

/**
 * Right-hand live Calculation Card (stays strictly inside x..x+w, y..y+h).
 * Each item in `lines` is either:
 *   - string (rendered as dark body text)
 *   - { text, color, bold, size, gap, rule, sub }
 *     - rule: true draws a thin divider line before this line
 * `badge`: optional { text, tone: "ok" | "bad" | "info" | "amber" } pinned cleanly at card bottom.
 */
export function calcCard(svg, {
  x = 428,
  y = 14,
  w = 238,
  h = 288,
  title = "Live Calculation",
  accent = C.ink,
  lines = [],
  badge = null,
} = {}) {
  const g = S("g", {}, svg);
  // Card shell
  S("rect", {
    x, y, width: w, height: h, rx: 12,
    fill: "#ffffff", stroke: "#dfd7c8", "stroke-width": 1.3,
  }, g);
  // Tinted header strip
  S("rect", {
    x: x + 1, y: y + 1, width: w - 2, height: 32, rx: 11,
    fill: accent === C.green ? "#e7f6ec" : accent === C.red ? "#fdeae8" : "#edf3fc",
  }, g);
  // Cover bottom rounded corners of header strip
  S("rect", {
    x: x + 1, y: y + 20, width: w - 2, height: 13,
    fill: accent === C.green ? "#e7f6ec" : accent === C.red ? "#fdeae8" : "#edf3fc",
  }, g);
  S("line", { x1: x + 1, y1: y + 33, x2: x + w - 1, y2: y + 33, stroke: "#e4ddd0", "stroke-width": 1 }, g);

  T(g, x + 14, y + 21, title, {
    "font-size": 13.5, "font-weight": 700, fill: accent, "dominant-baseline": "central",
  });

  let cy = y + 52;
  const maxY = badge ? y + h - 42 : y + h - 12;

  for (const item of lines) {
    const it = typeof item === "string" ? { text: item } : item;
    if (it.rule) {
      S("line", { x1: x + 14, y1: cy - 8, x2: x + w - 14, y2: cy - 8, stroke: "#ebe5d8", "stroke-width": 1 }, g);
      cy += 5;
    }
    if (it.gap) cy += it.gap;
    if (cy > maxY) break;
    const sz = it.size || (it.sub ? 11.5 : 13);
    T(g, x + 14, cy, it.text, {
      "font-size": sz,
      "font-weight": it.bold ? 700 : 500,
      fill: it.color || (it.sub ? "#5f6775" : C.line),
      "dominant-baseline": "central",
    });
    cy += it.sub ? 17 : (sz >= 14.5 ? 23 : 20);
  }

  if (badge) {
    const tones = {
      ok: { bg: C.greenSoft, fg: "#126836", bd: "#9cd9b3" },
      bad: { bg: C.redSoft, fg: "#b42318", bd: "#f3b1aa" },
      amber: { bg: C.amberSoft, fg: "#8a5200", bd: "#f0c882" },
      info: { bg: C.blueSoft, fg: C.ink, bd: "#b4cef5" },
    };
    const st = tones[badge.tone || "info"] || tones.info;
    const bh = 28;
    const by = y + h - bh - 10;
    S("rect", {
      x: x + 12, y: by, width: w - 24, height: bh, rx: 8,
      fill: st.bg, stroke: st.bd, "stroke-width": 1.2,
    }, g);
    T(g, x + w / 2, by + bh / 2 + 0.5, badge.text, {
      "text-anchor": "middle", "dominant-baseline": "central",
      "font-size": 12.5, "font-weight": 700, fill: st.fg,
    });
  }
  return g;
}

/**
 * Mode / pattern selector bar (mutually exclusive toggle pills, plus optional action buttons).
 * `items`: [{ id, label }], returns { el, set(id) }.
 */
export function modeBar(items, activeId, onChange) {
  if (!document.getElementById("g-angles-css")) {
    const st = document.createElement("style");
    st.id = "g-angles-css";
    st.textContent = `.g-story-tools{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.g-story-tools button{font:inherit;font-size:14px;padding:5px 11px;border-radius:9px;border:1px solid #f0c27a;background:#fff4e0;color:#7a4800;cursor:pointer}
.g-story-tools button.on{background:#f0a030;color:#fff;font-weight:700}`;
    document.head.append(st);
  }
  const row = H("div", { class: "g-story-tools" });
  const btns = new Map();
  const set = (id) => {
    for (const [k, b] of btns) b.classList.toggle("on", k === id);
  };
  for (const it of items) {
    const b = H("button", { type: "button", class: it.id === activeId ? "on" : "" }, [it.label]);
    b.addEventListener("click", () => {
      set(it.id);
      onChange(it.id);
    });
    btns.set(it.id, b);
    row.append(b);
  }
  return { el: row, set };
}

/** Small subtle caption hint inside the top-left of the canvas (e.g. "Drag orange dot"). */
export function dragHint(svg, text, x = 14, y = 22) {
  T(svg, x, y, text, {
    "font-size": 12, "font-weight": 600, fill: "#7a5314", "dominant-baseline": "central",
  });
}

/** Snap value `v` to `target` if within `tol`. */
export function snapTo(v, target, tol = 2.5) {
  return Math.abs(v - target) <= tol ? target : v;
}
