import { Kit, rgb } from "../kit";
import { C } from "../palette";

// ─────────────────────────────────────────────────────────────
//  EDUCATION: one university building. The name of the college and the
//  CGPA stand over the entrance, the certificates hang in frames on the
//  walls of the two wings. All of it comes from data.js.
// ─────────────────────────────────────────────────────────────

const X = -72.9; // centre of the building
const Z = -57.6;
const LAWN = "#bcd9c5";

const BASE = 1.2; // floor above the ground
const HALL = 13.6; // width of the middle part
const WING = 10.9; // width of each wing
const WALL = 7.4; // height of the wings
const FRONT = 5; // front wall of the wings
const COLUMN = 6.6; // height of the columns
const FRIEZE = BASE + COLUMN;
const EAVES = FRIEZE + 2.3;

// Half a sphere standing on y, with thin lines from the foot to the top.
function dome(k, x, y, z, r, h, color) {
  const c = rgb(color);
  const SIDES = 32;
  const ROWS = 8;
  const at = (i, j) => {
    const a = (i / SIDES) * Math.PI * 2;
    const b = (j / ROWS) * (Math.PI / 2);
    return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
  };
  const start = k.solid.p.length / 3;
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= SIDES; i++) {
      const [u, v, w] = at(i, j);
      k.vert(k.solid, x + u * r, y + v * h, z + w * r, u, v, w, c);
    }
  }
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < SIDES; i++) {
      const a = start + j * (SIDES + 1) + i;
      const b = a + SIDES + 1;
      k.solid.i.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  for (let i = 0; i < SIDES; i += 4) {
    k.wire(Array.from({ length: ROWS + 1 }, (_, j) => {
      const [u, v, w] = at(i, j);
      return [x + u * r * 1.004, y + v * h * 1.004, z + w * r * 1.004];
    }));
  }
}

// Roof with four slopes and a short ridge from left to right.
function hipRoof(k, x, y, z, w, d, h, color) {
  const c = rgb(color);
  const [a, b, m] = [w / 2, d / 2, Math.max(0.2, (w - d) / 2)]; // m = half of the ridge
  const l = Math.hypot(b, h);
  const P = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-m, h, 0], [m, h, 0]].map(([u, v, t]) => [x + u, y + v, z + t]);
  k.quad(k.solid, P[0], P[1], P[5], P[4], [0, b / l, h / l], c);
  k.quad(k.solid, P[2], P[3], P[4], P[5], [0, b / l, -h / l], c);
  k.quad(k.solid, P[1], P[2], P[5], P[5], [h / l, b / l, 0], c);
  k.quad(k.solid, P[3], P[0], P[4], P[4], [-h / l, b / l, 0], c);
  [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [3, 4], [1, 5], [2, 5], [4, 5]].forEach(([i, j]) => k.line(...P[i], ...P[j]));
}

// Splits a long name into two lines of about the same length.
function twoLines(text) {
  const words = text.split(" ");
  let best = [text, ""];
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(pair[0].length, pair[1].length) < Math.max(best[0].length, best[1].length)) best = pair;
  }
  return best;
}

// A certificate in its frame on the front wall: x = middle, y = lower edge, w = width.
function certificate(k, c, x, y, w) {
  const u = w / 3;
  const z = FRONT + 0.24;
  k.box(x, y, FRONT + 0.1, w, 4.5 * u, 0.24, C.teal, { foot: false });
  k.box(x, y + 0.2 * u, z, w - 0.4 * u, 4.1 * u, 0.02, "#ffffff", { foot: false, edges: false, live: true });
  k.text(c.sign, x, y + 2.9 * u, z + 0.03, 1.05 * u, C.ink, { mode: "wall", align: "center", max: 2.2 * u, live: true });
  [[2.42, 2.1], [2.08, 2.1], [1.74, 1.3]].forEach(([h, l]) => k.box(x - ((2.1 - l) / 2) * u, y + h * u, z + 0.02, l * u, 0.11 * u, 0.02, "#b9c9d3", { foot: false, edges: false, live: true }));
  const year = (c.date.match(/\d{4}/) || [""])[0];
  if (year) k.text(year, x - 1.05 * u, y + 0.52 * u, z + 0.03, 0.52 * u, C.ink, { mode: "wall", live: true });
  const seal = c.link ? C.yellow : C.teal; // yellow: can be verified online
  k.bar([x + 0.74 * u, y + 0.8 * u, z], [x + 0.74 * u, y + 0.8 * u, z + 0.05], 0.36 * u, seal, { cap: seal, seg: 20, live: true });
}

export function university(ctx) {
  const { college, cgpa } = ctx.data.education;
  const k = new Kit(ctx.shared).at(X, Z);
  const r = new Kit(ctx.shared).at(X, Z); // lit from inside at night

  // paving, two lawns and a path from the road to the steps
  k.rect(-0.1, 0.03, 8.7, 36.4, 32, C.pad);
  [-1, 1].forEach((s) => k.rect(s * 10.4, 0.05, 15, 13.2, 9, LAWN));
  k.text("B.TECH CSE", -9.1, 0.05, 23.4, 3, C.teal, { live: true });

  // wings with the certificates
  const list = ctx.data.certifications;
  const half = Math.ceil(list.length / 2);
  const deep = FRONT + 4.8;
  const mid = FRONT - deep / 2;
  [-1, 1].forEach((s) => {
    const x = s * (HALL / 2 + WING / 2 - 0.2);
    k.box(x, 0, mid, WING + 0.6, BASE, deep + 0.6, C.clay2);
    k.box(x, BASE, mid, WING, WALL, deep, C.clay, { foot: false });
    k.box(x + s * 0.1, BASE + WALL, mid, WING + 0.5, 0.5, deep + 0.6, C.clay2, { foot: false });
    hipRoof(k, x + s * 0.1, BASE + WALL + 0.5, mid, WING + 0.5, deep + 0.6, 1.9, C.teal);
    const own = s < 0 ? list.slice(0, half) : list.slice(half);
    const step = Math.min(3.35, (WING - 0.8) / own.length);
    own.forEach((c, i) => certificate(k, c, x + s * 0.1 + (i - (own.length - 1) / 2) * step, BASE + 1.4, step - 0.35));
    [1.95, 5.4].forEach((y) => {
      for (let i = 0; i < 4; i++) {
        k.pane(x + (i - 1.5) * 2.3, BASE + y, -4.82, 0, -1, 1, 2.1);
        k.pane(x + s * (WING / 2 + 0.02), BASE + y, mid + (i - 1.5) * 2.2, s, 0, 1, 2.1);
      }
    });
  });

  // middle part with the entrance behind six columns
  k.box(0, 0, 0.6, HALL + 0.6, BASE, 13.4, C.clay2);
  for (let i = 1; i < 5; i++) k.box(0, 0, 7.3 + i * 0.5 - 0.25, HALL - 1, BASE - i * 0.24, 0.5, C.clay2, { foot: false });
  k.box(0, BASE, -1, HALL, COLUMN, 9.8, C.clay, { foot: false });
  r.box(0, BASE, 3.98, HALL - 0.4, COLUMN, 0.16, "#fff4e2", { foot: false });
  r.box(0, BASE, 4.1, 2.1, 4.3, 0.12, "#b98d5f", { foot: false });
  [-1, 1].forEach((s) => [2.32, 4.64].forEach((x) => k.pane(s * x, BASE + 2.9, 4.08, 0, 1, 1.1, 3.6)));
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.36;
    k.box(x, BASE, 6.4, 1.15, 0.3, 1.15, C.clay2, { foot: false });
    k.cyl(x, BASE + 0.3, 6.4, 0.45, COLUMN - 0.6, C.clay, { r2: 0.38, seg: 20, edges: false, foot: false });
    k.box(x, FRIEZE - 0.3, 6.4, 0.96, 0.3, 0.96, C.clay2, { foot: false });
  }
  k.box(0, FRIEZE, 0.6, HALL + 0.3, EAVES - FRIEZE, 13, C.clay, { foot: false });
  twoLines(college.toUpperCase()).forEach((line, i) =>
    k.text(line, 0, FRIEZE + 1.32 - i * 1.02, 7.14, 0.72, C.ink, { mode: "wall", align: "center", max: HALL - 0.6, sign: true })
  );
  k.profile([[-HALL / 2 - 0.6, EAVES], [HALL / 2 + 0.6, EAVES], [0, EAVES + 3.1]], 0.6, 13.8, C.clay, { top: C.teal });
  k.text(`CGPA ${cgpa}`, 0, EAVES + 0.5, 7.54, 1.2, C.ink, { mode: "wall", align: "center", sign: true });

  // dome
  const y = EAVES + 0.4;
  k.cyl(0, y, -1, 3.8, 4.1, C.clay, { seg: 32, foot: false });
  k.cyl(0, y + 4.1, -1, 4.2, 0.4, C.clay2, { seg: 32, foot: false });
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    k.pane(Math.sin(a) * 3.83, y + 2.9, -1 + Math.cos(a) * 3.83, Math.sin(a), Math.cos(a), 0.75, 1.6);
  }
  dome(k, 0, y + 4.5, -1, 3.8, 3.6, C.teal);
  k.cyl(0, y + 8, -1, 0.7, 1.1, C.clay, { seg: 12, foot: false });
  k.cyl(0, y + 9.1, -1, 0.9, 0.85, C.teal, { seg: 12, r2: 0.08, foot: false });

  ctx.add(k);
  ctx.add(r, { solid: ctx.mats.room });
}
