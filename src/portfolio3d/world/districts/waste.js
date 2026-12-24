import { Kit, Track, roundPath } from "../kit";
import { C } from "../palette";
import { SITE } from "../plan";
import { Fleet } from "../live";

// Smart waste: a transfer station, bins with fill gauges, and trucks on a tracked route.
// Bins follow the Indian colour code: green for wet waste, blue for dry waste.

const SOUTH = 53;
const TRUCKS = 5;

export function waste(ctx) {
  const k = new Kit(ctx.shared);
  const [xa, xb] = SITE.roadsX;
  const zb = SITE.roadsZ[1];
  const w = SITE.roadW;

  // southern street that closes the loop
  k.at(0, 0);
  k.stripe([[xa + 2, SOUTH], [xb - 2, SOUTH]], w + 2.2, 0.016, C.pad);
  k.stripe([[xa, SOUTH], [xb, SOUTH]], w, 0.036, C.road);
  k.dashes([[xa + 6, SOUTH], [xb - 6, SOUTH]], 0.2, 0.055, C.paint, 1.7, 2.1);

  // the tracked route: trucks keep to the left, as on Indian roads
  const o = 1.35;
  const loop = roundPath([[xa - o, zb - o], [xb + o, zb - o], [xb + o, SOUTH + o], [xa - o, SOUTH + o]], 3.4, true, 7);
  const track = new Track(loop, true);
  k.stripe(loop, 0.34, 0.066, C.green, { closed: true, live: true });

  // yard
  const X = -14;
  const Z = 34;
  k.at(X, Z);
  k.box(-1, 0, 0.5, 45, 0.12, 23, C.pad, { foot: false });
  // transfer station: three bays under a saw-tooth roof
  k.box(-10, 0.12, -7.6, 21, 5, 0.4, C.clay);
  [-20.4, -13.4, -6.4, 0.4].forEach((x) => k.box(x, 0.12, -4.2, 0.4, 5, 6.8, C.clay));
  for (let i = 0; i < 3; i++) {
    const x = -20.4 + i * 6.95;
    k.profile([[x, 5.1], [x + 6.9, 5.1], [x + 6.9, 5.5], [x + 1.2, 8], [x, 8]], -4, 8.4, C.clay, { top: "#e9f0f3" });
    k.box(x + 0.06, 5.7, -4, 0.06, 1.9, 7.4, "#8fb0c4", { edges: false, foot: false });
    k.rect(x + 3.45, 0.14, -3.4, 6, 6.4, "#cfdadf");
  }
  k.cyl(-17, 0.12, -5, 2.4, 2, "#5b8bd0", { r2: 0.2, seg: 9, foot: false });
  k.cyl(-10, 0.12, -5, 2.5, 2.3, "#5aa777", { r2: 0.2, seg: 9, foot: false });
  k.cyl(-3, 0.12, -5, 2.2, 1.6, "#b99b72", { r2: 0.2, seg: 9, foot: false });
  // compactor containers
  [[-18.4, C.green], [-13.4, C.blue], [-8.4, C.green]].forEach(([x, col]) => {
    k.box(x, 0.12, 4.2, 4.2, 1.9, 2, col, { foot: false });
    for (let i = 0; i < 5; i++) k.box(x - 1.6 + i * 0.8, 0.3, 5.24, 0.14, 1.5, 0.1, col, { edges: false, foot: false });
  });
  // weighbridge and gate cabin
  k.box(4.6, 0.12, 4, 3, 0.22, 8.6, C.steel, { foot: false });
  for (let i = 0; i < 8; i++) k.rect(4.6, 0.36, 0.4 + i * 1.03, 2.6, 0.12, C.yellow, { live: true });
  k.building(8.2, 4, 2.6, 3.4, 2.7, C.clay, { floor: 1.4, step: 1.2 });
  // tracking room: office with the live route on its wall screen
  k.building(14.4, -4.6, 9.6, 6, 6.4, C.clay);
  k.box(14.4, 1.1, -1.5, 7, 4, 0.1, C.dark, { foot: false });
  k.box(14.4, 1.25, -1.43, 6.7, 3.7, 0.02, "#e6f3ea", { live: true, edges: false });
  const mini = [[-2.7, 0.7], [2.7, 0.7], [2.7, -0.9], [0.6, -0.9], [0.6, 0], [-0.8, 0], [-0.8, -0.9], [-2.7, -0.9]];
  mini.forEach((p, i) => {
    const q = mini[(i + 1) % mini.length];
    const hor = p[1] === q[1];
    k.box(14.4 + (p[0] + q[0]) / 2, 3 + Math.min(p[1], q[1]) - 0.07, -1.4, hor ? Math.abs(p[0] - q[0]) + 0.14 : 0.14, hor ? 0.14 : Math.abs(p[1] - q[1]) + 0.14, 0.02, C.green, { live: true, edges: false });
  });
  [[-1.4, 0.77], [2.7, 0.1], [-0.1, 0.07]].forEach(([x, y]) => k.box(14.4 + x, 3 + y - 0.17, -1.38, 0.34, 0.34, 0.02, C.red, { live: true, edges: false }));
  k.text("SMART WASTE", -10.6, 0.13, 11.3, 2.7, C.green, { live: true });

  // housing east of the yard, where the bins are collected
  k.at(0, 0);
  // the row next to the square is low, so it stays below the name
  [[15.6, 29, 6, 6, 4.6], [24.6, 28.6, 7, 5.4, 3.9], [34.4, 29, 6.4, 6, 5.2], [16.4, 42.4, 7, 6, 6.8], [26, 43, 6, 5.4, 5], [35, 42.6, 6, 6, 7.6]].forEach(([x, z, a, d, h]) => k.building(x, z, a, d, h, C.clay));
  [[20.6, 33.4], [29.8, 34.4], [31, 46.8], [21.4, 47.2], [38.6, 35.6], [12, 47], [30, 25], [20.4, 25]].forEach(([x, z]) => k.tree(x, z, 0.75));
  k.stripe([[12, 36], [39, 36]], 1.6, 0.03, C.pad);

  // bin points along the route
  const north = zb + w / 2 + 1.7;
  const south = SOUTH - w / 2 - 1.7;
  const points = [
    [-26, north], [-4, north], [18, north], [33, north],
    [33, south], [14, south], [-8, south], [-28, south],
  ];
  const stops = points.map(([x, z], i) => {
    [[-0.85, C.green], [0.55, C.blue]].forEach(([dx, col]) => {
      k.box(x + dx, 0, z, 1.15, 1.35, 1.05, col);
      k.box(x + dx, 1.35, z, 1.25, 0.16, 1.15, C.dark, { foot: false });
    });
    k.box(x + 1.9, 0, z, 0.62, 3, 0.3, C.clay);
    k.box(x + 1.9, 0.28, z + 0.16, 0.36, 2.5, 0.02, C.dark, { live: true, edges: false });
    // closest point of the route
    let best = 0;
    let bd = 1e9;
    for (let s = 0; s < track.length; s += 0.5) {
      const p = track.at(s);
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return { x: x + 1.9, z: z + 0.19, s: best, level: 0.25 + ((i * 0.37) % 0.7) };
  });
  ctx.add(k);

  const gauge = new Fleet(ctx, (f) => f.box(0, 0, 0, 0.36, 1, 0.02, "#ffffff", { live: true, edges: false }), stops.length);
  const trucks = new Fleet(ctx, drawTruck, TRUCKS, { shade: [6.4, 3.4] });
  // tracking pins above the trucks, hidden on the first screen where they would cross the name
  const pins = new Fleet(ctx, (f) => {
    f.cyl(0, 3.5, 0, 0.02, 1, C.green, { live: true, r2: 0.55, seg: 12, edges: false });
    f.cyl(0, 4.5, 0, 0.55, 0.28, C.green, { live: true, r2: 0.3, seg: 12, edges: false });
  }, TRUCKS);
  let pinSize = 0;
  const cars = Array.from({ length: TRUCKS }, (_, i) => ({ s: (track.length / TRUCKS) * i + 9, wait: 0, stop: null }));
  const pose = {};

  ctx.onUpdate((t, dt, here, mode) => {
    drive(cars, stops, track.length, dt);
    const show = here === "intro" && mode === "tour" ? 0 : 1;
    pinSize += (show - pinSize) * (ctx.calm ? 1 : 1 - Math.exp(-dt * 5));
    stops.forEach((b, i) => {
      gauge.set(i, b.x, 0.28, b.z, 0, 1, Math.max(0.02, b.level * 2.5), 1);
      gauge.paint(i, b.level > 0.78 ? C.red : b.level > 0.5 ? C.yellow : "#2fc270");
    });
    gauge.done();
    cars.forEach((c, i) => {
      track.at(c.s, pose);
      trucks.set(i, pose.x, 0.05, pose.z, pose.angle);
      pins.set(i, pose.x - 0.4 * Math.cos(pose.angle), 0.05, pose.z + 0.4 * Math.sin(pose.angle), 0, pinSize);
    });
    trucks.done();
    pins.done();
  });
}

// Moves the trucks along the loop and empties the bins they stop at.
export function drive(cars, stops, length, dt) {
  const ahead = (from, to) => (((to - from) % length) + length) % length;
  stops.forEach((b) => {
    if (!b.busy) b.level = Math.min(1, b.level + dt * 0.032);
  });
  cars.forEach((c) => {
    if (c.wait > 0) {
      c.wait -= dt;
      c.stop.level = Math.max(0.04, c.stop.level - dt * 0.6);
      if (c.wait <= 0) c.stop.busy = false;
      return;
    }
    // Even spacing: hurry a little when the gap ahead is large, slow down when it is small.
    const gap = Math.min(...cars.filter((o) => o !== c).map((o) => ahead(c.s, o.s)));
    if (gap < 9) return;
    const pace = Math.min(1.25, Math.max(0.45, gap / (length / cars.length)));
    const move = dt * 6.2 * pace;
    stops.forEach((b) => {
      const d = ahead(c.s, b.s);
      if (d > 0 && d <= move && b.level > 0.6 && !b.busy) {
        c.wait = 1.8;
        c.stop = b;
        b.busy = true;
      }
    });
    c.s += move;
  });
}

function drawTruck(k) {
  k.box(-0.7, 0.75, 0, 3.7, 2.05, 2.1, C.green, { foot: false, edges: false, top: "#3cba78" });
  k.box(-0.7, 1.15, 1.06, 2.9, 1, 0.03, C.clay, { foot: false, edges: false });
  k.box(-0.7, 1.15, -1.06, 2.9, 1, 0.03, C.clay, { foot: false, edges: false });
  k.box(-2.75, 0.85, 0, 0.5, 1.6, 1.9, C.dark, { foot: false, edges: false });
  k.box(2.05, 0.6, 0, 1.45, 1.75, 2, C.clay, { foot: false, edges: false });
  k.box(2.5, 1.35, 0, 0.62, 0.8, 1.86, C.dark, { foot: false, edges: false });
  [-1.9, -0.9, 2].forEach((x) => [-0.92, 0.92].forEach((z) => k.box(x, 0, z, 0.85, 0.85, 0.36, "#1c2c3d", { edges: false, foot: false })));
  k.box(2.8, 0.75, 0, 0.04, 0.2, 1.7, "#fff0b8", { live: true, edges: false });
}
