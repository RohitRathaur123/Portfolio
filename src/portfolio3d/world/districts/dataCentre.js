import * as THREE from "three";
import { Kit, seeded } from "../kit";
import { C } from "../palette";
import { Fleet, movable } from "../live";

// Data centre: racks between cold and hot aisles, coolers outside, a roof that lifts.
export function dataCentre(ctx) {
  const X = -74;
  const Z = -7;
  const FLOOR = 0.3;
  const k = new Kit(ctx.shared);
  const rnd = seeded(21);

  k.at(X, Z);
  k.box(-0.5, 0, 1, 33.5, FLOOR, 34, C.pad, { foot: false });

  k.at(X, Z, 0, FLOOR);
  // hall
  k.rect(-3, 0.02, -3, 25, 16.4, "#d3e0e7");
  k.box(-3, 0, -11.2, 25.4, 5, 0.4, C.clay);
  k.box(-15.5, 0, -3, 0.4, 5, 16.4, C.clay);
  k.box(9.5, 0, -3, 0.4, 1.1, 16.4, C.clay);
  k.box(-10.2, 0, 5.2, 11, 1.1, 0.4, C.clay);
  k.box(4.2, 0, 5.2, 11, 1.1, 0.4, C.clay);
  [[-4.6, 5.2], [-1.4, 5.2], [9.5, 5.2], [9.5, -3]].forEach(([x, z]) => k.box(x, 0, z, 0.45, 5, 0.45, C.clay));

  // aisles and racks
  const rows = [-8.4, -5.1, -1.8, 1.5];
  k.rect(-3, 0.05, -6.75, 21, 1.9, "#7fbdf7");
  k.rect(-3, 0.05, -3.45, 21, 1.9, "#f79a86");
  k.rect(-3, 0.05, -0.15, 21, 1.9, "#7fbdf7");
  rows.forEach((z) => {
    for (let i = 0; i < 9; i++) {
      const x = -12.2 + i * 2.3;
      k.box(x, 0, z, 2, 3.1, 1.35, C.dark, { top: "#46627e" });
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 3; c++) {
          if (rnd() < 0.25) continue;
          const p = rnd();
          const col = p < 0.62 ? "#46e08a" : p < 0.86 ? "#5cb6ff" : p < 0.96 ? "#ffc23d" : "#ff5a45";
          k.led(x - 0.55 + c * 0.55, 0.5 + r * 0.45, z + 0.69, 0, 1, 0.36, 0.13, col);
        }
      }
    }
  });
  // cable trays
  [-6.75, -0.15].forEach((z) => k.box(-3, 3.85, z, 22, 0.16, 0.55, C.yellow, { foot: false }));
  k.box(-13.6, 3.85, -3.45, 0.55, 0.16, 7.2, C.yellow, { foot: false });

  // coolers with pipes into the hall
  const fans = [];
  [-9, -3.6, 1.8].forEach((z) => {
    k.box(13.2, 0, z, 3.6, 2.1, 4.4, C.clay);
    for (let i = 0; i < 6; i++) k.box(11.36, 0.35, z - 1.7 + i * 0.68, 0.06, 1.4, 0.4, C.steel, { edges: false });
    [-1.05, 1.05].forEach((o) => {
      k.cyl(13.2, 2.1, z + o, 0.92, 0.22, C.steel, { top: C.dark, seg: 18 });
      fans.push([X + 13.2, FLOOR + 2.34, Z + z + o]);
    });
    k.bar([11.4, 0.9, z + 0.5], [9.6, 0.9, z + 0.5], 0.17, C.blue);
    k.bar([11.4, 0.9, z - 0.5], [9.6, 0.9, z - 0.5], 0.17, C.red);
  });
  k.bar([10.5, 0.9, -8.5], [10.5, 0.9, 2.3], 0.2, C.blue);
  k.bar([10.1, 1.35, -9.5], [10.1, 1.35, 1.3], 0.2, C.red);

  // power feed: transformers and generators
  [[-13, 9.2], [-9.4, 9.2]].forEach(([x, z]) => {
    k.box(x, 0, z, 2.3, 1.9, 1.8, C.clay2);
    for (let i = 0; i < 5; i++) k.box(x - 0.8 + i * 0.4, 0.2, z + 1.05, 0.12, 1.3, 0.3, C.steel, { edges: false });
    [-0.65, 0, 0.65].forEach((o) => {
      k.cyl(x + o, 1.9, z, 0.16, 0.85, C.clay3, { seg: 8 });
      k.cyl(x + o, 2.75, z, 0.1, 0.16, C.red, { live: true, seg: 8, edges: false });
    });
  });
  k.stripe([[-13, 7.9], [-13, 6.6], [-6.5, 6.6], [-6.5, 5.5]], 0.3, 0.04, C.red, { live: true });
  k.stripe([[-9.4, 7.9], [-9.4, 6.6]], 0.3, 0.04, C.red, { live: true });
  // feed from the transmission line, around the hall to the transformers
  k.stripe([[-16.1, -14.6], [-16.6, -13], [-16.6, 9.2], [-14.2, 9.2]], 0.3, 0.04, C.red, { live: true });
  [[2.4, 9.4], [7.6, 9.4]].forEach(([x, z]) => {
    k.box(x, 0, z, 4.4, 2.2, 1.9, C.clay);
    k.box(x + 1.5, 2.2, z, 0.5, 0.8, 0.5, C.steel);
    k.box(x - 0.7, 0.5, z + 0.98, 2, 1.1, 0.06, C.clay3, { edges: false });
  });
  // control room
  k.building(13, 9, 5, 5, 3.4, C.clay, { floor: 1.5, step: 1.3 });
  k.text("DCIM", -16, 0.03, 16.6, 4.4, C.blue, { live: true });
  ctx.add(k);

  // fans
  const blades = new Fleet(ctx, (f) => {
    for (let i = 0; i < 3; i++) {
      f.at(0, 0, (i * Math.PI) / 3);
      f.box(0, 0, 0, 1.6, 0.05, 0.2, "#dfe9ee", { edges: false, foot: false });
    }
  }, fans.length);

  // lifting roof with solar panels, plus guide lines
  const roof = movable(ctx, (r) => {
    r.at(X, Z, 0, FLOOR);
    r.box(-3, 5, -3, 26.6, 0.5, 17.6, C.clay, { foot: false });
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) r.box(-13 + i * 3.4, 5.5, -8.3 + j * 4.2, 2.9, 0.18, 3, "#2f63a8", { top: "#3c78c6", foot: false });
    }
    [[7.3, -8], [7.3, -3.4], [7.3, 1.2]].forEach(([x, z]) => r.box(x, 5.5, z, 1.7, 0.9, 1.7, C.clay2, { foot: false }));
  }, { shared: { feet: [], panes: [], trees: [], leds: [] }, shadow: false });

  const guide = new THREE.BufferGeometry();
  const gp = [];
  [[-16.1, 5.6], [-16.1, -11.6], [10.1, -11.6], [10.1, 5.6]].forEach(([x, z]) => gp.push(X + x, 0, Z + z, X + x, 1, Z + z));
  guide.setAttribute("position", new THREE.Float32BufferAttribute(gp, 3));
  const guides = new THREE.LineSegments(guide, ctx.mats.ink);
  guides.position.y = FLOOR + 5;
  guides.frustumCulled = false;
  ctx.scene.add(guides);

  let lift = 0;
  ctx.onUpdate((t, dt, here, mode) => {
    const open = here === "dcim" || mode === "explore" ? 1 : 0;
    lift += (open - lift) * (ctx.calm ? 1 : 1 - Math.exp(-dt * 2.4));
    roof.position.y = lift * 8.5;
    guides.scale.y = Math.max(0.001, lift * 8.5);
    fans.forEach(([x, y, z], i) => blades.set(i, x, y, z, t * 5 + i));
    blades.done();
  });
}
