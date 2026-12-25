import { Kit } from "../kit";
import { C } from "../palette";

// Transmission line: pylons along the north edge, down to a small substation behind the skills yard.
const LINE = [[90, -63.8], [61, -63.8], [33, -63.8], [5, -63.8], [-20, -63.8], [-33.6, -63.6]];

export function powerLine(ctx) {
  const k = new Kit(ctx.shared);
  const arms = [];
  LINE.forEach(([x, z], i) => {
    const a = LINE[Math.max(0, i - 1)];
    const b = LINE[Math.min(LINE.length - 1, i + 1)];
    const rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); // arms stand across the line
    const last = i === LINE.length - 1;
    const tall = last ? 7.4 : 13.4;
    k.at(x, z, rot);
    const base = 1.05;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], j, c) => {
      const [p, q] = c[(j + 1) % 4];
      k.bar([u * base, 0, v * base], [u * 0.22, tall, v * 0.22], 0.075, C.steel, { seg: 4 });
      for (let s = 0; s < 4; s++) {
        const t0 = s / 4;
        const t1 = (s + 1) / 4;
        const r0 = base + (0.22 - base) * t0;
        const r1 = base + (0.22 - base) * t1;
        k.bar([u * r0, tall * t0, v * r0], [p * r1, tall * t1, q * r1], 0.04, C.steel, { seg: 4 });
      }
    });
    const list = [];
    (last ? [tall - 0.6] : [tall - 0.5, tall - 3]).forEach((y, r) => {
      const w = r ? 3.2 : 2.5;
      k.bar([0, y, -w], [0, y, w], 0.075, C.steel, { seg: 4 });
      [-w, w].forEach((s) => {
        k.bar([0, y, s], [0, y - 0.7, s], 0.09, C.red, { seg: 5, live: true });
        list.push([k.px(0, s), y - 0.7, k.pz(0, s)]);
      });
    });
    arms.push(list);
  });
  // hanging wires
  k.at(0, 0);
  for (let i = 0; i < arms.length - 1; i++) {
    arms[i].forEach((p, j) => {
      const q = arms[i + 1][Math.min(j, arms[i + 1].length - 1)] || arms[i + 1][0];
      const e = arms[i + 1][j % arms[i + 1].length] || q;
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        pts.push([p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t - Math.sin(t * Math.PI) * 1.5, p[2] + (e[2] - p[2]) * t]);
      }
      k.wire(pts);
    });
  }
  // transformers
  [-60.4, -57.6].forEach((z) => {
    k.box(-33.6, 0, z, 2.6, 1.9, 1.7, C.clay2);
    [-0.7, 0, 0.7].forEach((o) => {
      k.cyl(-33.6 + o, 1.9, z, 0.16, 0.85, C.clay3, { seg: 8 });
      k.cyl(-33.6 + o, 2.75, z, 0.1, 0.16, C.red, { live: true, seg: 8, edges: false });
    });
  });
  ctx.add(k);
}
