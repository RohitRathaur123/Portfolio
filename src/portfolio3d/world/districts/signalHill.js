import { Kit } from "../kit";
import { C } from "../palette";
import { signalRings } from "../live";

// Contact: a radio mast on a hill made of contour layers.
export function signalHill(ctx) {
  const X = 69;
  const Z = -47.5;
  const k = new Kit(ctx.shared).at(X, Z);
  const layer = (r, sx, sz, dx, dz) =>
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      const wob = 1 + 0.07 * Math.sin(a * 3 + r) + 0.045 * Math.cos(a * 5 - r * 0.6);
      return [dx + Math.cos(a) * r * sx * wob, dz + Math.sin(a) * r * sz * wob];
    });
  const levels = [14.6, 12.2, 9.8, 7.4, 5];
  levels.forEach((r, i) => k.extrude(layer(r, 1.22, 0.92, -i * 0.3, -i * 0.2), i * 0.85, 0.85, i % 2 ? "#d6e6dc" : "#e6efe9", { foot: i === 0 }));
  const y0 = levels.length * 0.85;
  const cx = -1.2;
  const cz = -0.8;

  // lattice mast in red and white sections
  const tall = 25;
  const parts = 8;
  const half = (t) => 1.7 * (1 - t) + 0.34 * t;
  for (let i = 0; i < parts; i++) {
    const a = i / parts;
    const b = (i + 1) / parts;
    const ya = y0 + a * tall;
    const yb = y0 + b * tall;
    const ha = half(a);
    const hb = half(b);
    const col = i % 2 ? C.clay : C.red;
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    c.forEach(([u, v], j) => {
      k.bar([cx + u * ha, ya, cz + v * ha], [cx + u * hb, yb, cz + v * hb], 0.16, col, { seg: 6 });
      const [p, q] = c[(j + 1) % 4];
      k.bar([cx + u * ha, ya, cz + v * ha], [cx + p * hb, yb, cz + q * hb], 0.07, col, { seg: 4 });
      k.bar([cx + p * ha, ya, cz + q * ha], [cx + u * hb, yb, cz + v * hb], 0.07, col, { seg: 4 });
      k.bar([cx + u * hb, yb, cz + v * hb], [cx + p * hb, yb, cz + q * hb], 0.07, col, { seg: 4 });
    });
  }
  const top = y0 + tall;
  k.cyl(cx, top, cz, 0.11, 4, C.clay, { seg: 6, edges: false, foot: false });
  k.cyl(cx, top + 4, cz, 0.36, 0.6, C.red, { live: true, seg: 10, edges: false });
  const dish = (y, ang, size) => {
    const h = half((y - y0) / tall);
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    k.bar([cx + ux * h, y, cz + uz * h], [cx + ux * (h + 0.7), y, cz + uz * (h + 0.7)], 0.1, C.steel);
    k.bar([cx + ux * (h + 0.6), y, cz + uz * (h + 0.6)], [cx + ux * (h + 1.2), y, cz + uz * (h + 1.2)], size * 0.45, C.clay, { r2: size, seg: 18, cap: "#d9e4ea" });
  };
  dish(y0 + 13, 1.9, 1.5);
  dish(y0 + 17, 2.9, 1.2);
  dish(y0 + 19.6, 0.9, 1);
  // hut and steps
  k.at(X, Z, 0, 2.55);
  k.building(4.6, 3.4, 3.6, 3, 2.6, C.clay, { floor: 1.4, step: 1.2 });
  k.at(X, Z);
  k.text("CONTACT", -7.4, 0.08, 17.8, 2.9, C.red, { live: true });
  [[-17, 8], [-19, -3], [16.8, 9.6], [18.6, 0], [11.5, 15], [-14, 14.4]].forEach(([x, z]) => k.tree(x, z, 0.95));
  ctx.add(k);

  signalRings(ctx, { x: X + cx, y: top + 4.2, z: Z + cz, radius: 15, color: C.red, count: 3, speed: 0.42, width: 0.035, strength: 0.85 });
  // when the contact part is open the signal covers the whole site
  const wide = signalRings(ctx, { x: X + cx, y: top + 4.2, z: Z + cz, radius: 120, color: C.red, count: 7, speed: 0.42, width: 0.006, strength: 0 });
  let a = 0;
  ctx.onUpdate((t, dt, here, mode) => {
    const on = here === "contact" && mode === "tour" ? 1 : 0;
    a += (on - a) * (ctx.calm ? 1 : 1 - Math.exp(-dt * 2));
    wide.power.value = a * 0.6;
    wide.mesh.visible = a > 0.01;
  });
}
