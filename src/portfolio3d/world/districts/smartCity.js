import { Kit, seeded } from "../kit";
import { C } from "../palette";
import { eastBank } from "../site";
import { Fleet, movable, signalRings } from "../live";

// Smart city: the seven monitored device types along the river, plus the bus depot
// on the other bank. The flood sensor and the message display follow the river level.

// Bank position for a given z.
function bank(z, inset) {
  let t = 0;
  let best = 1e9;
  for (let i = 0; i <= 400; i++) {
    const p = eastBank(i / 400, 0);
    const d = Math.abs(p.z - z);
    if (d < best) {
      best = d;
      t = i / 400;
    }
  }
  return eastBank(t, inset);
}

export function smartCity(ctx) {
  const k = new Kit(ctx.shared);
  const rnd = seeded(8);
  const label = (text, x, z) => k.text(text, x, 0.09, z, 1.02, C.ink, { align: "center", sign: true });

  // promenade
  const edge = [];
  const mid = [];
  for (let z = 22.6; z <= 57.2; z += 1.4) {
    const a = bank(z, 0.5);
    const b = bank(z, 4.1);
    edge.push([a.x, a.z]);
    mid.push([b.x, b.z]);
  }
  k.at(0, 0);
  k.stripe(mid, 7.4, 0.02, C.pad);
  k.stripe(edge, 0.7, 0.05, "#c4d3da");
  edge.forEach(([x, z], i) => {
    if (i % 2 === 0) k.cyl(x, 0, z, 0.07, 1, C.steel, { seg: 6, edges: false, foot: false });
    if (i) {
      k.line(edge[i - 1][0], 1, edge[i - 1][1], x, 1, z);
      k.line(edge[i - 1][0], 0.55, edge[i - 1][1], x, 0.55, z);
    }
  });

  const spots = [24.4, 28.8, 33, 37.2, 41.8].map((z) => bank(z, 4.3));

  // 1. smart pole
  {
    const { x, z } = spots[0];
    k.at(x, z);
    k.box(0, 0, 0, 0.9, 0.5, 0.9, C.clay2);
    k.cyl(0, 0.5, 0, 0.17, 8.4, C.dark, { r2: 0.11, seg: 8, edges: false });
    k.bar([0, 8.6, 0], [-2.2, 9.1, 0], 0.09, C.dark);
    k.box(-2.5, 8.95, 0, 1.3, 0.18, 0.5, C.dark, { foot: false });
    k.box(-2.5, 8.88, 0, 1.1, 0.07, 0.4, "#ffe08a", { live: true, edges: false });
    k.cyl(0.5, 6.6, 0, 0.26, 0.4, C.clay, { seg: 10, foot: false });
    k.cyl(0.5, 6.35, 0, 0.2, 0.25, C.ink, { seg: 10, r2: 0.26, foot: false, edges: false });
    k.bar([0, 6.9, 0], [0.5, 6.9, 0], 0.06, C.dark);
    k.box(0.05, 3.2, 0.26, 1, 2, 0.14, C.dark, { foot: false });
    k.box(0.05, 3.3, 0.34, 0.86, 1.8, 0.02, "#57b1ff", { live: true, edges: false });
    k.box(0, 8.9, 0, 0.5, 0.5, 0.5, C.clay, { foot: false });
    k.cyl(0, 9.4, 0, 0.12, 0.22, C.red, { live: true, seg: 8, edges: false });
    label("Smart pole", 0.9, 2.5);
  }
  // 2. environment station
  const env = spots[1];
  k.at(env.x, env.z);
  k.cyl(0, 0, 0, 0.75, 0.3, C.clay2, { seg: 12 });
  k.cyl(0, 0.3, 0, 0.11, 4.6, C.steel, { seg: 8, edges: false });
  for (let i = 0; i < 5; i++) k.cyl(0, 2.5 + i * 0.27, 0, 0.55, 0.13, C.clay, { seg: 14, foot: false });
  k.box(0.75, 3.55, 0, 1.1, 0.1, 0.9, "#3c78c6", { foot: false });
  k.bar([0, 3.6, 0], [0.8, 3.6, 0], 0.05, C.steel);
  k.box(-0.5, 1.2, 0, 0.55, 0.8, 0.4, C.clay, { foot: false });
  k.box(-0.5, 1.5, 0.21, 0.36, 0.26, 0.02, "#46e08a", { live: true, edges: false });
  label("Environment", 0.6, 2.5);
  // 3. emergency call box
  {
    const { x, z } = spots[2];
    k.at(x, z);
    k.box(0, 0, 0, 1.5, 0.25, 1.5, C.clay2);
    k.box(0, 0.25, 0, 0.95, 2.9, 0.75, C.red, { foot: false });
    k.box(0, 1.35, 0.39, 0.66, 0.95, 0.04, C.clay, { foot: false, edges: false });
    k.cyl(0, 3.15, 0, 0.2, 0.34, "#5cb6ff", { live: true, seg: 10, edges: false });
    k.text("SOS", 0, 2.45, 0.4, 0.42, "#ffffff", { mode: "wall", align: "center", live: true });
    k.led(0, 1.7, 0.43, 0, 1, 0.24, 0.24, "#ff5a45");
    label("ECB", 0.4, 2.5);
  }
  // 4. public addressing speakers
  const pas = spots[3];
  k.at(pas.x, pas.z);
  k.box(0, 0, 0, 0.8, 0.4, 0.8, C.clay2);
  k.cyl(0, 0.4, 0, 0.13, 5.4, C.steel, { seg: 8, edges: false });
  k.box(0, 1.5, 0.2, 0.6, 0.9, 0.3, C.clay, { foot: false });
  [-1, 1].forEach((s) => {
    k.bar([s * 0.1, 5.4, 0], [s * 0.5, 5.4, 0.1], 0.22, C.dark, { seg: 10 });
    k.bar([s * 0.45, 5.4, 0.1], [s * 1.55, 5.35, 0.5], 0.16, C.clay, { r2: 0.72, seg: 16, cap: C.dark });
  });
  label("PAS", 0.4, 2.5);
  // 5. kiosk
  {
    const { x, z } = spots[4];
    k.at(x, z);
    k.box(0, 0, 0, 2.4, 0.2, 2, C.clay2);
    k.box(0, 0.2, 0, 1.6, 2.9, 0.5, C.dark, { foot: false });
    k.box(0, 1.2, 0.26, 1.3, 1.55, 0.03, "#dff1ff", { live: true, edges: false });
    [0.55, 0.25, -0.05].forEach((o, i) => k.box(i === 2 ? -0.2 : 0, 1.95 + o, 0.29, i === 2 ? 0.6 : 1, 0.14, 0.02, i ? C.blue : C.red, { live: true, edges: false }));
    k.box(0, 3.1, 0.35, 2.5, 0.14, 1.6, C.clay, { foot: false });
    label("Kiosk", 0.4, 2.5);
  }
  // 6. variable message display
  const vmd = { x: -49.2, z: 49 };
  k.at(vmd.x, vmd.z);
  [-2.7, 2.7].forEach((x) => k.box(x, 0, 0, 0.4, 3.2, 0.4, C.steel));
  k.box(0, 2.6, 0, 6.6, 3, 0.5, C.dark, { foot: false });
  k.box(0, 2.78, 0.27, 6.2, 2.64, 0.02, "#0d1826", { live: true, edges: false });
  k.text("WATER LEVEL", 0, 4.3, 0.31, 0.78, "#ffb52e", { mode: "wall", align: "center", live: true });
  label("VMD", 0, 2.2);
  // 7. flood sensor, standing in the water
  const fz = 53.4;
  const f = bank(fz, -1.5);
  k.at(f.x, f.z);
  k.cyl(0, -3, 0, 0.2, 6.6, C.clay, { seg: 8, foot: false, edges: false });
  for (let i = 0; i < 10; i++) k.box(0, -2.4 + i * 0.44, 0.2, 0.52, 0.22, 0.05, i % 2 ? C.red : C.ink, { live: true, edges: false });
  k.box(0, 3.4, 0, 1.2, 0.75, 0.9, C.clay, { foot: false });
  k.box(0, 4.15, 0, 1.5, 0.08, 1.1, "#3c78c6", { foot: false });
  k.bar([0, 3.2, 0], [2.4, 0.9, -0.6], 0.07, C.steel);
  k.at(0, 0);
  const lab = bank(51.6, 3.9);
  label("Flood sensor", lab.x, lab.z + 0.9);

  // trees towards the road
  k.at(0, 0);
  [[-45.8, 37.4], [-45.4, 42], [-45.6, 55]].forEach(([x, z]) => k.tree(x, z, 0.6 + rnd() * 0.4));
  k.text("SMART CITY", -65, 0.08, 56.9, 2.5, C.red, { live: true });
  ctx.add(k);

  // spinning wind cups
  const cups = movable(ctx, (m) => {
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * Math.PI * 2;
      m.bar([0, 0, 0], [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], 0.04, C.dark);
      m.cyl(Math.cos(a) * 0.74, -0.14, Math.sin(a) * 0.74, 0.18, 0.28, C.red, { seg: 8, foot: false, edges: false });
    });
  }, { shadow: false });
  cups.position.set(env.x, 5, env.z);

  // messages on the display and the sensor lamp
  const message = (text, color) =>
    movable(ctx, (m) => {
      m.at(vmd.x, vmd.z);
      m.text(text, 0, 3.12, 0.31, 0.78, color, { mode: "wall", align: "center", live: true });
    });
  const calmText = message("NORMAL", "#5df09a");
  const alertText = message("HIGH", "#ff6a4d");
  const lamp = (color) => movable(ctx, (m) => m.at(f.x, f.z).cyl(0, 4.23, 0, 0.26, 0.42, color, { live: true, seg: 10, edges: false }));
  const lampOk = lamp("#25c26e");
  const lampHigh = lamp("#ff3f28");
  const alarm = signalRings(ctx, { x: f.x, y: 0.12, z: f.z, radius: 7.5, color: C.red, count: 2, speed: 0.7, width: 0.07 });
  signalRings(ctx, { x: pas.x, y: 5.4, z: pas.z, radius: 4.2, color: C.red, count: 3, speed: 0.55, width: 0.05, strength: 0.75 });

  busDepot(ctx);

  ctx.onUpdate((t) => {
    cups.rotation.y = t * 3.4;
    const high = ctx.riverLevel > 0.62;
    calmText.visible = lampOk.visible = !high;
    alertText.visible = lampHigh.visible = high;
    alarm.mesh.visible = high;
  });
}

// Bus depot on the west bank: canopy, parked buses, washing bay.
function busDepot(ctx) {
  const k = new Kit(ctx.shared).at(-83.4, 39.5);
  k.box(0, 0, 0, 15.4, 0.12, 33, C.pad, { foot: false });
  for (let i = 0; i <= 8; i++) k.rect(1.2, 0.14, -13.4 + i * 3.1, 10.4, 0.16, C.paint);
  // canopy with a curved roof
  const arc = [];
  for (let i = 0; i <= 10; i++) arc.push([-5.2 + i * 1.3, 4.3 + Math.sin((i / 10) * Math.PI) * 1.5]);
  const under = [...arc].reverse().map(([x, y]) => [x, y - 0.26]);
  k.profile([...arc, ...under].reverse(), -5.6, 13, C.clay);
  [-11.5, 0.3].forEach((z) => [-4.4, 7].forEach((x) => k.box(x, 0.12, z, 0.4, 4.1, 0.4, C.steel)));
  k.building(-4, 14, 6, 4.4, 4.6, C.clay);
  k.text("BUS DEPOT", -7, 0.14, 11.2, 1.7, C.ink, { sign: true });
  ctx.add(k);

  const bus = new Fleet(ctx, drawBus, 8, {});
  for (let i = 0; i < 8; i++) if (i !== 5) bus.set(i, -82.6, 0.12, 39.5 - 11.85 + i * 3.1, i % 3 === 0 ? Math.PI : 0);
  bus.set(5, -78.4, 0.12, 39.5 + 14.4, 0.5);
  bus.done();
  bus.meshes.forEach((m) => (m.castShadow = true));
}

function drawBus(k) {
  k.box(0, 0.35, 0, 8.6, 2.5, 2.3, C.red, { top: "#f6f8f9", foot: false });
  k.box(0.1, 1.45, 0, 8.5, 0.95, 2.36, C.dark, { edges: false, foot: false });
  [-2.7, 2.6].forEach((x) => [-0.95, 0.95].forEach((z) => k.box(x, 0, z, 0.95, 0.9, 0.42, "#1c2c3d", { edges: false, foot: false })));
  k.box(4.32, 0.75, 0, 0.04, 0.24, 1.9, "#ffe9a8", { live: true, edges: false });
  k.box(-1.5, 2.85, 0, 2.4, 0.3, 1.4, C.clay2, { foot: false });
}

