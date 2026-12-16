/**
 * Step-by-step animated explanations for the interactive graphics.
 *
 * A story is a list of steps. Each step says one thing (caption), may add one
 * line to the running working, and sets some numbers in the drawing state
 * (opacities, offsets, angles, water levels ...). Moving between steps
 * animates every number smoothly, so a figure can be cut, slid apart, filled,
 * folded or unrolled in front of the class, one tap at a time.
 */

import { H, S, T, C, clear, intro, tex } from "./kit.js";

const CSS = `
.g-story-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0 6px}
.g-story-bar button{font:inherit;font-size:15px;padding:6px 12px;border-radius:9px;border:1px solid #d5d9e2;background:#f2f4f9;color:#1f2a3d;cursor:pointer}
.g-story-bar button.go{background:#163a86;color:#fff;border-color:#163a86;font-weight:700}
.g-story-bar button:disabled{opacity:.4;cursor:default}
.g-story-dots{display:flex;gap:5px;margin:0 6px}
.g-story-dots i{width:11px;height:11px;border-radius:50%;background:#d8dce6;cursor:pointer}
.g-story-dots i.on{background:#163a86}
.g-story-dots i.done{background:#8fa6d6}
.g-story-cap{margin:4px 0;padding:9px 13px;border-radius:10px;background:#fff8e6;border:1px solid #f0d9a0;font-size:17px;line-height:1.55;color:#3a2a00;min-height:28px}
.g-story-cap p{margin:0}
.g-story-work{margin:6px 0;padding:6px 12px;border-radius:10px;background:#fff;border:1px solid #e4dccd;font-size:16px}
.g-story-work:empty{display:none}
.g-story-work div{padding:2px 0;color:#5b6474;transition:color .3s}
.g-story-work div.new{color:#163a86;font-weight:600}
.g-story-tools{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.g-story-tools button{font:inherit;font-size:14px;padding:5px 11px;border-radius:9px;border:1px solid #f0c27a;background:#fff4e0;color:#7a4800;cursor:pointer}
.g-story-tools button.on{background:#f0a030;color:#fff}
.g-svg.g-drag{touch-action:none;cursor:grab}
`;

function injectCss() {
  if (document.getElementById("g-story-css")) return;
  const st = document.createElement("style");
  st.id = "g-story-css";
  st.textContent = CSS;
  document.head.append(st);
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function lerpVal(a, b, t) {
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => lerpVal(v, b[i], t));
  return t < 1 ? a : b;
}

function lerpState(a, b, t) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    out[key] = key in a && key in b ? lerpVal(a[key], b[key], t) : key in b ? b[key] : a[key];
  }
  return out;
}

/**
 * story({ svg, init, steps, draw, dur })
 *  - init: starting state (numbers / arrays / anything)
 *  - steps: [{ say: "caption with $maths$", eq: "latex line" | null, ...stateChanges }]
 *  - draw(svg, state, stepIndex): redraws the whole picture (svg is cleared first)
 * Returns { el, svg, go(i), redraw(), index(), state() }.
 */
export function story({ svg, init = {}, steps, draw, dur = 850 }) {
  injectCss();
  const states = [];
  let acc = { ...init };
  for (const step of steps) {
    const { say, eq, ...rest } = step;
    acc = { ...acc, ...rest };
    states.push(acc);
  }
  let k = 0;
  let shown = states[0];
  let raf = 0;
  let timer = 0;

  const cap = H("div", { class: "g-story-cap" });
  const work = H("div", { class: "g-story-work" });
  const dots = H("div", { class: "g-story-dots" });
  steps.forEach((_, i) => dots.append(H("i", { title: `Step ${i + 1}`, onclick: () => { stopAuto(); go(i); } })));
  const prev = H("button", { type: "button", onclick: () => { stopAuto(); go(k - 1); } }, ["◀ Back"]);
  const next = H("button", { type: "button", class: "go", onclick: () => { stopAuto(); go(k + 1); } }, ["Next ▶"]);
  const reset = H("button", { type: "button", title: "Start again", onclick: () => { stopAuto(); go(0, false); } }, ["⟲"]);
  const auto = H("button", { type: "button", title: "Play all steps", onclick: () => (timer ? stopAuto() : startAuto()) }, ["▶▶ Play"]);
  const count = H("span", { style: "font-size:14px;color:#5b6474" });
  const bar = H("div", { class: "g-story-bar" }, [reset, prev, next, dots, count, auto]);
  const el = H("div", { class: "g-story" }, [svg, bar, cap, work]);

  function paint(s) {
    clear(svg);
    draw(svg, s, k);
  }

  function texts() {
    cap.replaceChildren(intro(steps[k].say || ""));
    work.replaceChildren();
    for (let i = 0; i <= k; i++) {
      if (!steps[i].eq) continue;
      const row = H("div", { class: i === k ? "new" : "" }, [tex(steps[i].eq)]);
      work.append(row);
    }
    [...dots.children].forEach((d, i) => { d.className = i === k ? "on" : i < k ? "done" : ""; });
    prev.disabled = k === 0;
    next.disabled = k === steps.length - 1;
    count.textContent = `${k + 1} / ${steps.length}`;
  }

  function go(i, animate = true) {
    if (i < 0 || i >= steps.length) return;
    if (new URLSearchParams(location.search).get("audit") === "1") animate = false;
    cancelAnimationFrame(raf);
    const from = shown;
    const to = states[i];
    k = i;
    texts();
    if (!animate) {
      shown = to;
      paint(to);
      return;
    }
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      shown = lerpState(from, to, ease(t));
      paint(shown);
      if (t < 1) raf = requestAnimationFrame(tick);
      else shown = to;
    };
    raf = requestAnimationFrame(tick);
  }

  function startAuto() {
    auto.textContent = "❚❚ Pause";
    if (k === steps.length - 1) go(0, false);
    timer = setInterval(() => {
      if (!el.isConnected || k >= steps.length - 1) return stopAuto();
      go(k + 1);
    }, dur + 1900);
  }
  function stopAuto() {
    if (!timer) return;
    clearInterval(timer);
    timer = 0;
    auto.textContent = "▶▶ Play";
  }

  // Preview hook: ?step=N opens a story at that step (used for screenshots).
  const want = Number(new URLSearchParams(location.search).get("step"));
  go(Number.isFinite(want) && want > 0 ? Math.min(want - 1, steps.length - 1) : 0, false);

  return {
    el,
    svg,
    go,
    stop: stopAuto,
    index: () => k,
    state: () => shown,
    redraw: () => paint(shown),
  };
}

/** Tabbed sub-parts: names ["(a)", "(b)"], builders [(host) => stop?]. */
export function tabbed(root, names, builders, startIdx = 0) {
  injectCss();
  const qTab = new URLSearchParams(location.search).get("tab");
  const want = qTab != null ? Number(qTab) : startIdx;
  const idx = Math.max(0, Math.min(names.length - 1, Number.isFinite(want) ? want : startIdx));
  const row = H("div", { class: "g-tabs" });
  const host = document.createElement("div");
  let stop = () => {};
  const show = (i) => {
    stop();
    [...row.children].forEach((b, j) => b.classList.toggle("on", j === i));
    host.replaceChildren();
    stop = builders[i](host) || (() => {});
  };
  names.forEach((name, i) => {
    row.append(H("button", { type: "button", class: i === idx ? "on" : "", onclick: () => show(i) }, [name]));
  });
  root.append(row, host);
  show(idx);
  return () => stop();
}

/** A row of toggle / action buttons under a figure: [[label, fn, isToggle?]]. */
export function tools(items) {
  injectCss();
  const row = H("div", { class: "g-story-tools" });
  for (const [label, fn, toggle] of items) {
    const b = H("button", { type: "button" }, [label]);
    b.addEventListener("click", () => {
      if (toggle) b.classList.toggle("on");
      fn(b.classList.contains("on"), b);
    });
    row.append(b);
  }
  return row;
}

/* ------------------------------------------------------------------ drawing helpers */

export const pts = (list) => list.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");

export function poly(svg, list, attrs = {}) {
  return S("polygon", { points: pts(list), "stroke-linejoin": "round", ...attrs }, svg);
}

export function seg(svg, p, q, attrs = {}) {
  return S("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C.line, "stroke-width": 2, "stroke-linecap": "round", ...attrs }, svg);
}

/** Italic serif point label. */
export function letter(svg, p, s, dx = 0, dy = 0, attrs = {}) {
  return T(svg, p[0] + dx, p[1] + dy, s, { "text-anchor": "middle", "dominant-baseline": "central", "font-size": 18, "font-style": "italic", "font-family": "Times New Roman, serif", fill: C.ink, ...attrs });
}

/** Bold label, centred on p. */
export function label(svg, p, s, color = C.line, size = 15, attrs = {}) {
  return T(svg, p[0], p[1], s, { "text-anchor": "middle", "dominant-baseline": "central", "font-size": size, "font-weight": 700, fill: color, ...attrs });
}

/** Label on a white pill so it stays readable over fills. */
export function tag(svg, p, s, color = C.ink, size = 15, op = 1) {
  if (op <= 0.01) return;
  const w = s.length * size * 0.56 + 12;
  const g = S("g", { opacity: op }, svg);
  S("rect", { x: p[0] - w / 2, y: p[1] - size * 0.75, width: w, height: size * 1.5, rx: size * 0.75, fill: "#fff", stroke: color, "stroke-width": 1.4 }, g);
  T(g, p[0], p[1] + 1, s, { "text-anchor": "middle", "dominant-baseline": "central", "font-size": size, "font-weight": 700, fill: color });
}

export const mid = (...ps) => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
export const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
export const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Polygon area (shoelace), any units. */
export function area(list) {
  let a = 0;
  for (let i = 0; i < list.length; i++) {
    const [x1, y1] = list[i];
    const [x2, y2] = list[(i + 1) % list.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

/** Right-angle mark at P towards points A and B. */
export function rightMark(svg, P, A, B, s = 10, attrs = {}) {
  const u = unit(P, A);
  const v = unit(P, B);
  const p1 = add(P, u, s);
  const p3 = add(P, v, s);
  const p2 = add(p1, v, s);
  S("polyline", { points: pts([p1, p2, p3]), fill: "none", stroke: C.line, "stroke-width": 1.4, ...attrs }, svg);
}

export function unit(p, q) {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const n = Math.hypot(dx, dy) || 1;
  return [dx / n, dy / n];
}

/** Dimension line between p and q, pushed `off` px to the side, with text placed cleanly outside. */
export function dim(svg, p, q, text, { off = 16, color = C.line, size = 14, op = 1 } = {}) {
  if (op <= 0.01) return;
  const u = unit(p, q);
  const n = [-u[1], u[0]];
  const sgn = off < 0 ? -1 : 1;
  const out = [n[0] * sgn, n[1] * sgn];
  const a = add(p, n, off);
  const b = add(q, n, off);
  const g = S("g", { opacity: op }, svg);
  seg(g, a, b, { stroke: color, "stroke-width": 1.3 });
  seg(g, add(a, out, -5), add(a, out, 5), { stroke: color, "stroke-width": 1.3 });
  seg(g, add(b, out, -5), add(b, out, 5), { stroke: color, "stroke-width": 1.3 });
  const horizOut = Math.abs(out[0]) > 0.55;
  const pad = horizOut ? 8 : 14;
  const m = add(mid(a, b), out, pad);
  const anchor = horizOut ? (out[0] > 0 ? "start" : "end") : "middle";
  T(g, m[0], m[1], text, {
    "text-anchor": anchor, "dominant-baseline": "central", "font-size": size, "font-weight": 700, fill: color,
    "paint-order": "stroke", stroke: "#fbf8f2", "stroke-width": 4, "stroke-linejoin": "round",
  });
}

/** Maps figure units (y up) to SVG pixels. */
export function frame(k, ox, oy) {
  return ([x, y]) => [ox + x * k, oy - y * k];
}

/** Cross-hatch pattern id for "filled-in / imaginary" parts. */
export function hatch(svg, color = C.red) {
  const id = `h${svg.dataset.uid}${color.replace("#", "")}`;
  if (!svg.querySelector(`#${id}`)) {
    const defs = svg.querySelector("defs");
    const p = S("pattern", { id, width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    S("rect", { width: 8, height: 8, fill: "#fff", "fill-opacity": 0.6 }, p);
    S("line", { x1: 0, y1: 0, x2: 0, y2: 8, stroke: color, "stroke-width": 2.2 }, p);
  }
  return `url(#${id})`;
}

/** SVG coordinates of a pointer event. */
export function svgPoint(svg, ev) {
  const r = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  return [((ev.clientX - r.left) / r.width) * vb.width, ((ev.clientY - r.top) / r.height) * vb.height];
}

/**
 * Drag a point that is redrawn on every move. The listener sits on the svg
 * itself (which survives redraws). getPos() returns the point's current pixel
 * position; a press within `reach` px of it starts the drag.
 */
export function dragPoint(svg, getPos, onMove, reach = 34) {
  svg.classList.add("g-drag");
  svg.addEventListener("pointerdown", (e) => {
    const p = svgPoint(svg, e);
    const q = getPos();
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > reach) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    const move = (ev) => onMove(svgPoint(svg, ev));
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

/**
 * Declarative figure: draws a list of items in figure units through M (y up).
 * Every item may carry `op` (number, state key, or [key, ...] multiplied) and
 * `move` (state key of a [dx, dy] offset in figure units, or a fixed array).
 *   { poly: pts, fill, stroke, sw, dash, fop (fill opacity), hatch: color }
 *   { line: [p, q], stroke, sw, dash }
 *   { L: "A", at: p, d: [dx, dy] }               point letter (px offset)
 *   { text: "8 cm", at: p, color, size, d }      bold text
 *   { tag: "81", at: p, color, size }            text on a white pill
 *   { right: [P, A, B], s }                      right-angle mark
 *   { dim: [p, q], text, off, color }             dimension line
 *   { dot: p, r, fill }
 */
export function render(svg, M, items, s = {}) {
  const val = (op) => {
    if (op == null) return 1;
    if (typeof op === "number") return op;
    if (Array.isArray(op)) return op.reduce((a, k) => a * val(k), 1);
    if (op.startsWith("!")) return 1 - (s[op.slice(1)] ?? 0);
    return s[op] ?? 0;
  };
  for (const it of items) {
    const op = val(it.op);
    if (op <= 0.01) continue;
    const mv = it.move ? (Array.isArray(it.move) ? it.move : s[it.move] || [0, 0]) : [0, 0];
    const P = (p) => M([p[0] + mv[0], p[1] + mv[1]]);
    const g = S("g", { opacity: op < 0.999 ? op : null }, svg);
    if (it.poly) {
      const fill = it.hatch ? hatch(svg, it.hatch) : it.fill || "none";
      poly(g, it.poly.map(P), { fill, "fill-opacity": it.fop ?? 1, stroke: it.stroke || "none", "stroke-width": it.sw ?? 2, "stroke-dasharray": it.dash || null });
    } else if (it.path) {
      const d = it.path.map((ring) => `M${ring.map(P).map((q) => q.map((n) => n.toFixed(2)).join(",")).join("L")}Z`).join("");
      S("path", { d, "fill-rule": "evenodd", fill: it.fill || "none", "fill-opacity": it.fop ?? 1, stroke: it.stroke || "none", "stroke-width": it.sw ?? 2, "stroke-linejoin": "round" }, g);
    } else if (it.line) {
      seg(g, P(it.line[0]), P(it.line[1]), { stroke: it.stroke || C.line, "stroke-width": it.sw ?? 2, "stroke-dasharray": it.dash || null });
    } else if (it.L) {
      const d = it.d || [0, 0];
      letter(g, P(it.at), it.L, d[0], d[1], it.color ? { fill: it.color } : {});
    } else if (it.text != null && it.at) {
      const d = it.d || [0, 0];
      const p = P(it.at);
      label(g, [p[0] + d[0], p[1] + d[1]], it.text, it.color || C.line, it.size || 14, { "paint-order": "stroke", stroke: "#fbf8f2", "stroke-width": 4, "stroke-linejoin": "round", ...(it.anchor ? { "text-anchor": it.anchor } : {}) });
    } else if (it.tag != null) {
      tag(g, P(it.at), it.tag, it.color || C.ink, it.size || 15);
    } else if (it.right) {
      const [a, b, c] = it.right.map(P);
      rightMark(g, a, b, c, it.s || 9);
    } else if (it.dim) {
      dim(g, P(it.dim[0]), P(it.dim[1]), it.text, { off: it.off ?? 16, color: it.color || C.line, size: it.size || 14 });
    } else if (it.dot) {
      const p = P(it.dot);
      S("circle", { cx: p[0], cy: p[1], r: it.r || 4, fill: it.fill || C.ink }, g);
    }
  }
}

/** A round drag handle. */
export function knob(svg, p, color = C.amber) {
  S("circle", { cx: p[0], cy: p[1], r: 15, fill: color, "fill-opacity": 0.18 }, svg);
  return S("circle", { cx: p[0], cy: p[1], r: 8, fill: color, stroke: "#fff", "stroke-width": 2.5 }, svg);
}
