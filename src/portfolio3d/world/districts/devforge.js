import { Kit } from "../kit";
import { C } from "../palette";
import { Fleet, signalRings } from "../live";

// DevForge AI: eight agent workshops around one orchestrator.
// Work goes to the centre after every step and out again to the next workshop.
export function devforge(ctx) {
  const X = 70;
  const Z = 37.4;
  const R = 13;
  const k = new Kit(ctx.shared).at(X, Z);
  const angle = (i) => Math.PI / 8 + (i / 8) * Math.PI * 2;
  const ring = (r) => Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * Math.PI * 2) * r, Math.sin((i / 8) * Math.PI * 2) * r]);

  k.extrude(ring(18.2), 0, 0.14, C.pad, { foot: false });
  k.stripe(ring(8.4), 0.26, 0.16, C.purple, { closed: true, live: true });

  // orchestrator
  k.extrude(ring(4.6), 0.14, 0.7, C.clay2);
  k.extrude(ring(3.6), 0.84, 3.6, C.clay);
  k.extrude(ring(3.72), 2.3, 0.5, C.purple, { live: true, edges: false });
  k.extrude(ring(2.8), 4.44, 3, C.clay);
  k.extrude(ring(2.92), 5.7, 0.45, C.purple, { live: true, edges: false });
  k.extrude(ring(1.9), 7.44, 2.2, C.clay);
  k.extrude(ring(2.02), 8.3, 0.4, C.purple, { live: true, edges: false });
  k.cyl(0, 9.64, 0, 0.1, 2.6, C.dark, { seg: 6, edges: false, foot: false });
  k.cyl(0, 12.2, 0, 0.32, 0.5, C.purple, { live: true, seg: 10, edges: false });

  // workshops, numbered in the order the work goes through them
  for (let i = 0; i < 8; i++) {
    const a = angle(i) - Math.PI / 2 - Math.PI / 8;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    k.at(X, Z);
    k.stripe([[Math.cos(a) * 4.4, Math.sin(a) * 4.4], [Math.cos(a) * (R - 2.2), Math.sin(a) * (R - 2.2)]], 0.5, 0.17, C.purple, { live: true });
    k.at(X + x, Z + z);
    k.box(0, 0.14, 0, 4.6, 2.9, 4.2, C.clay, { top: "#f4f7f9" });
    k.box(0, 3.04, 0, 4.9, 0.22, 4.5, C.clay2, { foot: false });
    k.text(String(i + 1), 0, 3.3, 1.35, 2.7, C.purple, { live: true, align: "center" });
    k.box(-1.1, 0.14, 2.12, 1.1, 1.9, 0.06, C.dark, { edges: false, foot: false });
    k.box(0.9, 1, 2.12, 1.9, 1.15, 0.06, C.dark, { edges: false, foot: false });
    for (let r = 0; r < 4; r++) k.box(0.42 + (r % 2) * 0.16, 1.92 - r * 0.24, 2.17, 0.62 + ((i + r * 3) % 3) * 0.28, 0.09, 0.02, r % 2 ? "#b79cff" : "#6fe0a4", { live: true, edges: false });
  }

  // Docker sandbox: an actual sand pit with containers in it
  k.at(X, Z);
  k.box(16.6, 0, 15.6, 8.6, 0.5, 7.4, C.clay);
  k.rect(16.6, 0.52, 15.6, 7.8, 6.6, C.sand);
  [[14.9, 0.52, 15.2, 0.2], [18, 0.52, 14.8, -0.15], [16.2, 1.72, 15, 0.05]].forEach(([x, y, z, r]) => {
    k.at(X + x, Z + z, r, y);
    k.box(0, 0, 0, 2.9, 1.2, 1.3, C.blue, { foot: false });
    for (let i = 0; i < 6; i++) k.box(-1.15 + i * 0.46, 0.12, 0.67, 0.09, 0.96, 0.05, "#8fc1ff", { edges: false, foot: false });
  });
  k.at(X, Z);
  k.text("DEVFORGE AI", -21.4, 0.08, 19.6, 2.7, C.purple, { live: true });
  [[-19.8, -13], [-20.4, -4], [-19.6, 6], [18.6, -13.4], [20, -5], [19.8, 5.6], [-14.6, -15.4], [13.8, -15.6]].forEach(([x, z]) => k.tree(x, z, 0.85));
  ctx.add(k);

  const rings = signalRings(ctx, { x: X, y: 0.24, z: Z, radius: 10, color: C.purple, count: 2, speed: 0.4, width: 0.03, strength: 0.5 });
  rings.mesh.renderOrder = 3;

  // work items: out to a workshop, back to the orchestrator, on to the next one
  const items = new Fleet(ctx, (f) => {
    f.box(0, 0, 0, 0.9, 0.9, 0.9, C.purple, { live: true, edges: false });
    f.box(0, 0.9, 0, 0.92, 0.12, 0.92, "#d9caff", { live: true, edges: false });
  }, 3);
  ctx.onUpdate((t) => {
    for (let i = 0; i < 3; i++) {
      const f = t * 0.36 + (i * 8) / 3;
      const step = Math.floor(f) % 8;
      const p = f % 1;
      const a = angle(step) - Math.PI / 2 - Math.PI / 8;
      const out = p < 0.5 ? p * 2 : 2 - p * 2;
      const e = out * out * (3 - 2 * out);
      const r = 4.2 + e * (R - 2.4 - 4.2);
      items.set(i, X + Math.cos(a) * r, 0.45 + Math.sin(out * Math.PI) * 0.5, Z + Math.sin(a) * r, -a);
    }
    items.done();
  });
}
