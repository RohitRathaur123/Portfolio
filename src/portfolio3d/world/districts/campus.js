import { Kit } from "../kit";
import { C } from "../palette";
import { movable } from "../live";

// Certificates: one stone per certificate in the courtyard of the academy.
export function campus(ctx) {
  const X = -74;
  const Z = -49;
  const k = new Kit(ctx.shared).at(X, Z);
  k.box(0, 0, 0.4, 34.5, 0.14, 32, C.pad, { foot: false });

  // main building
  k.building(0, -9.4, 11, 6.6, 7.6, C.clay, { y: 0.14 });
  k.building(-10.6, -9.8, 10.2, 5.4, 5.6, C.clay, { y: 0.14 });
  k.building(10.6, -9.8, 10.2, 5.4, 5.6, C.clay, { y: 0.14 });
  [[-10.6, 10.5], [10.6, 10.5]].forEach(([x, w]) => k.box(x, 5.74, -9.8, w, 0.3, 5.7, C.clay2, { foot: false }));
  // portico
  k.box(0, 0.14, -4.7, 10.4, 0.7, 3.4, C.clay);
  for (let i = 0; i < 4; i++) k.box(0, 0.14, -2.7 + i * 0.42, 9 + i * 0.4, 0.56 - i * 0.14, 0.44, C.clay2, { foot: false });
  for (let i = 0; i < 6; i++) k.cyl(-4.2 + i * 1.68, 0.84, -3.8, 0.34, 4.8, C.clay, { seg: 12, foot: false });
  k.box(0, 5.64, -4.6, 10.2, 0.6, 3, C.clay, { foot: false });
  k.profile([[-5.4, 6.24], [5.4, 6.24], [0, 8.7]], -4.6, 3.2, C.clay, { top: C.pink });
  // clock tower
  k.box(0, 7.74, -10, 3, 3.6, 3, C.clay, { foot: false });
  k.cyl(0, 11.34, -10, 2.2, 2, C.pink, { r2: 0.05, seg: 4, foot: false });
  k.box(0, 9, -8.48, 1.7, 1.7, 0.05, C.clay2, { foot: false });
  k.box(0, 9.85, -8.43, 0.12, 0.6, 0.03, C.ink, { live: true, edges: false });
  k.box(0.22, 9.82, -8.43, 0.44, 0.12, 0.03, C.ink, { live: true, edges: false });

  // lawns with a path between them
  [[-9.6, 13.6], [9.6, 13.6]].forEach(([x, w]) => k.rect(x, 0.16, 5.2, w, 10.6, "#bcd9c5"));

  // certificate stones
  const list = ctx.data.certifications;
  const n = list.length;
  list.forEach((c, i) => {
    const u = i - (n - 1) / 2;
    const x = u * Math.min(5.1, 31 / n);
    const z = 6.4 - Math.abs(u) * 0.9;
    k.at(X + x, Z + z, -u * 0.07);
    k.box(0, 0.14, 0, 4.3, 0.4, 1.5, C.clay2);
    k.box(0, 0.54, 0, 3.8, 4.7, 0.42, c.link ? C.pink : C.clay, { foot: false });
    k.box(0, 0.76, 0.22, 3.36, 4.26, 0.03, "#ffffff", { foot: false, edges: false, live: true });
    k.text(c.sign, 0, 3.5, 0.26, 1.1, C.ink, { mode: "wall", align: "center", max: 2.8, live: true });
    const year = (c.date.match(/\d{4}/) || [""])[0];
    if (year) k.text(year, -1.4, 1.1, 0.26, 0.56, C.ink, { mode: "wall", live: true });
    [2.9, 2.5, 2.1].forEach((y, r) => k.box(-0.35 * (r === 2 ? 1 : 0), y, 0.25, r === 2 ? 2 : 2.7, 0.12, 0.02, "#b9c9d3", { live: true, edges: false }));
    // seal
    k.box(1.05, 1.14, 0.25, 0.5, 0.5, 0.02, c.link ? C.pink : "#8fa6b5", { live: true, edges: false });
    for (let s = 0; s < 14; s++) {
      const a = (s / 14) * Math.PI * 2;
      k.box(1.05 + Math.cos(a) * 0.26, 1.24 + Math.sin(a) * 0.26, 0.25, 0.3, 0.3, 0.02, c.link ? C.pink : "#8fa6b5", { live: true, edges: false });
    }
  });
  k.at(X, Z);
  k.text("CERTIFICATES", -12.4, 0.16, 15.2, 2.7, C.pink, { live: true });
  [[-15.2, 9.8], [-15.4, 2.8], [15.3, 9.8], [15.4, 2.8], [-15.6, -5], [15.6, -5]].forEach(([x, z]) => k.tree(x, z, 0.95));

  // flagpole
  k.cyl(-6.9, 0.14, -2, 0.1, 9.4, C.steel, { seg: 6, edges: false });
  ctx.add(k);
  const flag = movable(ctx, (f) => {
    for (let i = 0; i < 6; i++) f.box(0.28 + i * 0.5, 0, 0, 0.5, 1.7, 0.05, C.pink, { edges: false, foot: false });
  }, { shadow: false });
  flag.position.set(X - 6.85, 7.7, Z - 2);
  ctx.onUpdate((t) => {
    flag.rotation.y = Math.sin(t * 1.1) * 0.22 - 0.12;
  });
}
