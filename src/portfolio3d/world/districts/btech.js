import { Kit, rgb, roundPath } from "../kit";
import { C } from "../palette";
import { CAMPUS } from "../plan";
import { rounded } from "../site";

// ─────────────────────────────────────────────────────────────
//  B.TECH: one simple university building with a lawn and a round
//  drive in front. The name over the columns and the CGPA come from data.js.
// ─────────────────────────────────────────────────────────────

const LAWN = "#bcd9c5";

const BASE = 1.2; // floor above the ground
const HALL = 17; // width of the middle part
const WING = 8.4; // width of each wing
const COLUMN = 6.8; // height of the columns
const FRIEZE = BASE + COLUMN;
const EAVES = FRIEZE + 1.6;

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

function university(ctx, X, Z) {
  const k = new Kit(ctx.shared).at(X, Z);
  const r = new Kit(ctx.shared).at(X, Z); // lit from inside at night

  // wings
  [-1, 1].forEach((s) => {
    const x = s * (HALL / 2 + WING / 2 - 0.2);
    k.box(x, 0, -0.6, WING + 0.6, BASE, 9, C.clay2);
    k.box(x, BASE, -0.6, WING, 7.4, 8.4, C.clay, { foot: false });
    k.box(x + s * 0.1, BASE + 7.4, -0.6, WING + 0.5, 0.5, 9, C.clay2, { foot: false });
    hipRoof(k, x + s * 0.1, BASE + 7.9, -0.6, WING + 0.5, 9, 1.9, C.teal);
    k.box(x, BASE + 3.6, -0.6, WING + 0.16, 0.2, 8.56, C.clay2, { foot: false });
    [1.95, 5.6].forEach((y) => {
      for (let i = 0; i < 4; i++) {
        k.pane(x + (i - 1.5) * 1.9, BASE + y, 3.62, 0, 1, 0.95, 2.1);
        k.pane(x + (i - 1.5) * 1.9, BASE + y, -4.82, 0, -1, 0.95, 2.1);
        k.pane(x + s * (WING / 2 + 0.02), BASE + y, -0.6 + (i - 1.5) * 1.9, s, 0, 0.95, 2.1);
      }
    });
  });

  // middle part with the entrance behind six columns
  k.box(0, 0, 0.6, HALL + 0.6, BASE, 13.4, C.clay2);
  for (let i = 1; i < 5; i++) k.box(0, 0, 7.3 + i * 0.5 - 0.25, HALL - 1, BASE - i * 0.24, 0.5, C.clay2, { foot: false });
  k.box(0, BASE, -1, HALL, COLUMN, 9.8, C.clay, { foot: false });
  r.box(0, BASE, 3.98, HALL - 0.6, COLUMN, 0.16, "#fff4e2", { foot: false });
  r.box(0, BASE, 4.1, 2.5, 4.4, 0.12, "#b98d5f", { foot: false });
  [-1, 1].forEach((s) => [2.9, 5.8].forEach((x) => k.pane(s * x, BASE + 2.9, 4.08, 0, 1, 1.3, 3.6)));
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.95;
    k.box(x, BASE, 6.4, 1.3, 0.3, 1.3, C.clay2, { foot: false });
    k.cyl(x, BASE + 0.3, 6.4, 0.5, COLUMN - 0.6, C.clay, { r2: 0.42, seg: 20, edges: false, foot: false });
    k.box(x, FRIEZE - 0.3, 6.4, 1.04, 0.3, 1.04, C.clay2, { foot: false });
  }
  k.box(0, FRIEZE, 0.6, HALL + 0.3, 1.6, 13, C.clay, { foot: false });
  k.text(ctx.data.education.college.toUpperCase(), 0, FRIEZE + 0.5, 7.14, 0.78, C.ink, { mode: "wall", align: "center", max: HALL - 0.6, sign: true });
  k.profile([[-HALL / 2 - 0.6, EAVES], [HALL / 2 + 0.6, EAVES], [0, EAVES + 3.5]], 0.6, 13.8, C.clay, { top: C.teal });
  k.text(`CGPA ${ctx.data.education.cgpa}`, 0, EAVES + 0.55, 7.54, 1.35, C.ink, { mode: "wall", align: "center", sign: true });

  // dome
  const DY = EAVES + 0.6;
  k.cyl(0, DY, -1, 4.1, 4.4, C.clay, { seg: 32, foot: false });
  k.cyl(0, DY + 4.4, -1, 4.5, 0.4, C.clay2, { seg: 32, foot: false });
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    k.pane(Math.sin(a) * 4.13, DY + 3.1, -1 + Math.cos(a) * 4.13, Math.sin(a), Math.cos(a), 0.8, 1.7);
  }
  dome(k, 0, DY + 4.8, -1, 4.1, 3.9, C.teal);
  k.cyl(0, DY + 8.6, -1, 0.75, 1.2, C.clay, { seg: 12, foot: false });
  k.cyl(0, DY + 9.8, -1, 0.95, 0.9, C.teal, { seg: 12, r2: 0.08, foot: false });

  ctx.add(k);
  ctx.add(r, { solid: ctx.mats.room });
}

export function btech(ctx) {
  const [X, Z] = CAMPUS.hall;
  const { x0, x1, z0, z1, road } = CAMPUS;
  const k = new Kit(ctx.shared);

  // lawn, and on it the paths and the drive from the bridge to the entrance
  const lawn = [x0 + 1.6, z0 + 1.6, x1 - 1.6, z1 - 6.6, 3];
  const ring = Z + 17.4;
  const way = roundPath([[road, z1 + 0.6], [road, ring], [X + 5.6, ring]], 6, false, 12);
  k.plate(rounded(...lawn), 0.03, LAWN);
  k.rect(X, 0.05, Z - 0.6, HALL + WING * 2 + 4, 13, C.pad);
  k.rect(X, 0.05, Z + 9.5, HALL + 2, 9, C.pad);
  k.disc(X, 0.05, ring, 7.8, C.pad, { inner: 3, seg: 72 });
  k.stripe(way, 7.2, 0.05, C.pad);
  k.disc(X, 0.07, ring, 6.9, C.road, { inner: 3.9, seg: 72 });
  k.stripe(way, 5.4, 0.07, C.road);
  k.text("B.TECH CSE", X - 4, 0.05, z1 - 2.5, 3.1, C.teal, { live: true });

  // trees along three edges, the front stays open
  for (let x = -74; x < -30; x += 5.4) k.tree(x, z0 + 3.4, 1);
  for (let z = -113; z < -80; z += 5.4) k.tree(x1 - 3.4, z, 1);
  for (let z = -102; z < -82; z += 5.4) k.tree(x0 + 3.4, z, 1);
  ctx.add(k);

  university(ctx, X, Z);
}
