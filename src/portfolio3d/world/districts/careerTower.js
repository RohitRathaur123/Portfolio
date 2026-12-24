import * as THREE from "three";
import { Kit } from "../kit";
import { C } from "../palette";
import { movable } from "../live";
import { careerSpans, monthShort } from "../months";

// Experience: a tower with one floor for every month of work. Each job is one
// section of the tower, the newest on top, and the top floor is still being built.

// One storey: slab, core and a ring of windows. The newest one is still columns only.
function floor(k, y, w, d, height, building, ground) {
  k.box(0, y, 0, w + 0.36, 0.13, d + 0.36, C.clay, { foot: ground });
  if (building) {
    [-1, 0, 1].forEach((a) => [-1, 1].forEach((b) => k.box((a * (w - 0.5)) / 2, y + 0.13, (b * (d - 0.5)) / 2, 0.24, height + 0.7, 0.24, C.steel, { foot: false, edges: false })));
    return;
  }
  k.box(0, y + 0.13, 0, w, height - 0.13, d, C.clay2, { edges: false, foot: false });
  const ph = height - 0.19;
  const mid = y + 0.15 + ph / 2;
  const along = (len, fn) => {
    const n = Math.floor(len / 0.95);
    for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * 0.95);
  };
  along(w, (u) => [1, -1].forEach((s) => k.pane(u, mid, s * (d / 2 + 0.02), 0, s, 0.78, ph)));
  along(d, (u) => [1, -1].forEach((s) => k.pane(s * (w / 2 + 0.02), mid, u, s, 0, 0.78, ph)));
}

export function careerTower(ctx) {
  const X = 27;
  const Z = -13.4;
  const { spans, current, first, total } = careerSpans(ctx.data.experience);
  const FH = Math.min(0.5, 23 / total);

  const k = new Kit(ctx.shared).at(X, Z);
  k.box(0, 0, 0, 15, 0.24, 14.4, C.pad, { foot: false });

  let y = 0.24;
  const bands = [];
  const sizes = [[9.6, 8.6], [8.8, 7.8], [8, 7], [7.2, 6.2]];
  spans.forEach((sp, j) => {
    const [w, d] = sizes[Math.min(j, sizes.length - 1)];
    const y0 = y;
    for (let f = 0; f < sp.months; f++) {
      floor(k, y, w, d, FH, j === spans.length - 1 && f === sp.months - 1, f === 0 && j === 0);
      y += FH;
    }
    bands.push({ y0, y1: y, w, d });
  });
  const top = y;
  k.box(-1.6, top, 0.8, 1.8, 0.5, 1.2, "#c8a878", { foot: false });
  k.box(1.4, top, -1, 1.4, 0.35, 1.6, C.steel, { foot: false });

  // entrance and site fence
  k.box(0, 0.24, 4.9, 3.4, 0.16, 1.6, C.clay, { foot: false });
  k.box(0, 1.7, 4.9, 3.4, 0.14, 1.7, C.yellow, { foot: false });
  [-1.5, 1.5].forEach((x) => k.box(x, 0.24, 5.6, 0.16, 1.5, 0.16, C.steel, { edges: false }));
  for (let i = 0; i < 6; i++) k.box(-7.2, 0.24, -5.8 + i * 2.3, 0.1, 0.9, 2, i % 2 ? C.yellow : C.clay, { edges: false, foot: false });

  // measuring staff: one tick per month, a date every half year. It comes up when the tower is being read.
  const staff = movable(ctx, (r) => {
    const sx = 7;
    r.box(sx, 0, 2.6, 0.22, top + 0.4, 0.22, C.ink, { edges: false, sign: true });
    for (let m = 0; m <= total; m++) {
      const ym = first + m;
      const big = ym % 6 === 0 && ym <= current;
      const yy = m * FH + 0.06;
      r.box(sx + (big ? 0.6 : 0.32), yy - 0.04, 2.6, big ? 1 : 0.45, big ? 0.12 : 0.07, 0.1, C.steel, { edges: false, foot: false, live: !big, sign: big });
      if (big) {
        r.box(sx + 3, yy - 0.62, 2.55, 3.9, 1.3, 0.08, C.clay, { foot: false });
        r.text(monthShort(ym), sx + 3, yy - 0.4, 2.62, 0.9, C.ink, { mode: "wall", align: "center", sign: true });
      }
    }
  }, { shadow: false });
  staff.position.set(X, 0.24, Z);
  let staffUp = 0;

  // crane mast
  const mast = top + 4.6;
  const mx = -6.1;
  const mz = -4.6;
  const s = 0.55;
  [[-s, -s], [s, -s], [s, s], [-s, s]].forEach(([a, b]) => k.box(mx + a, 0.24, mz + b, 0.16, mast, 0.16, C.yellow, { edges: false, foot: false }));
  for (let v = 0; v < mast; v += 1.2) {
    const u = 0.24 + v;
    k.bar([mx - s, u, mz + s], [mx + s, Math.min(mast, u + 1.2), mz + s], 0.05, C.yellow, { seg: 4 });
    k.bar([mx - s, u, mz - s], [mx - s, Math.min(mast, u + 1.2), mz + s], 0.05, C.yellow, { seg: 4 });
    k.bar([mx + s, u, mz + s], [mx + s, Math.min(mast, u + 1.2), mz - s], 0.05, C.yellow, { seg: 4 });
  }
  k.box(mx, 0.24, mz, 2.2, 0.5, 2.2, C.steel);
  ctx.add(k);

  // crane arm
  const arm = movable(ctx, (a) => {
    a.box(0, 0, 0, 1.5, 0.5, 1.5, C.dark, { foot: false });
    a.box(0.1, 0.5, 0.9, 1, 1.2, 0.9, C.clay, { foot: false });
    [[0.9, -0.35], [0.9, 0.35], [1.6, 0]].forEach(([yy, zz]) => a.box(3.6, yy, zz, 15.6, 0.12, 0.12, C.yellow, { edges: false, foot: false }));
    for (let i = 0; i < 13; i++) {
      const x = -4 + i * 1.2;
      a.bar([x, 0.95, -0.35], [x + 0.6, 1.65, 0], 0.045, C.yellow, { seg: 4 });
      a.bar([x + 0.6, 1.65, 0], [x + 1.2, 0.95, 0.35], 0.045, C.yellow, { seg: 4 });
    }
    a.box(0, 0.5, 0, 0.5, 3, 0.5, C.yellow, { foot: false });
    a.box(-3.4, 0.1, 0, 1.6, 1, 0.9, C.steel, { foot: false });
    a.line(0, 3.5, 0, 9.5, 1.65, 0);
    a.line(0, 3.5, 0, -3.8, 1, 0);
    a.line(8.2, 0.9, 0, 8.2, -3.1, 0);
    a.box(8.2, 0.7, 0, 0.7, 0.3, 0.8, C.dark, { foot: false, edges: false });
    a.box(8.2, -3.6, 0, 2.6, 0.22, 1.5, C.clay, { foot: false });
    a.line(8.2, -3.1, 0, 7, -3.4, 0.6);
    a.line(8.2, -3.1, 0, 9.4, -3.4, -0.6);
  }, { shadow: false });
  arm.position.set(X + mx, mast + 0.24, Z + mz);

  // yellow selection frame around the job that is being read
  const frames = bands.map((b) => {
    const h = b.y1 - b.y0;
    const g = new THREE.BoxGeometry(b.w + 0.9, h + 0.1, b.d + 0.9);
    const mat = new THREE.MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: 0, depthWrite: false });
    const box = new THREE.Mesh(g, mat);
    box.position.set(X, (b.y0 + b.y1) / 2, Z);
    box.renderOrder = 5;
    const line = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: "#d99a00", transparent: true, opacity: 0 }));
    line.position.copy(box.position);
    line.renderOrder = 6;
    ctx.scene.add(box, line);
    return { mat, line: line.material, box, lineObj: line, a: 0 };
  });

  ctx.onUpdate((t, dt, here, mode, seen) => {
    arm.rotation.y = 0.5 + Math.sin(t * 0.16) * 0.95;
    const read = (seen || "").startsWith("role-") ? 1 : 0;
    staffUp += (read - staffUp) * (ctx.calm ? 1 : 1 - Math.exp(-dt * 3.4));
    staff.visible = staffUp > 0.01;
    staff.scale.y = Math.max(0.01, staffUp);
    frames.forEach((f, i) => {
      const on = here === `role-${frames.length - 1 - i}` ? 1 : 0;
      f.a += (on - f.a) * (ctx.calm ? 1 : 1 - Math.exp(-dt * 6));
      f.mat.opacity = f.a * 0.42;
      f.line.opacity = f.a;
      f.box.visible = f.lineObj.visible = f.a > 0.01;
    });
  });

  // Tell the camera how high each job sits, newest first.
  [...bands].reverse().forEach((b, i) => (ctx.heights[`role-${i}`] = (b.y0 + b.y1) / 2));
}
