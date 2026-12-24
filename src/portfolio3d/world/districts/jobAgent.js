import { Kit, Track, roundPath, seeded } from "../kit";
import { C } from "../palette";
import { Fleet } from "../live";

// JobAgent: 15 sources drop job openings on one belt, 10 agents check them,
// duplicates and bad matches leave the belt, the best ones are ranked at the end.
const SOURCES = 15;
const AGENTS = 10;
const PARCELS = 46;

export function jobAgent(ctx) {
  const X = 69;
  const Z = -6;
  const k = new Kit(ctx.shared).at(X, Z);
  const rnd = seeded(33);
  k.box(0, 0, 0.4, 44, 0.14, 38, C.pad, { foot: false });

  const path = roundPath([[-18.6, -9.6], [18, -9.6], [18, 1.4], [-15.4, 1.4]], 3, false, 8);
  const belt = new Track(path);
  k.stripe(path, 2.6, 1.0, C.dark);
  k.stripe(path, 2.1, 1.03, "#40586f");
  // sides and legs of the belt
  for (let s = 1; s < belt.length; s += 4) {
    const p = belt.at(s);
    k.at(X + p.x, Z + p.z, p.angle);
    k.box(0, 0.14, 0, 0.3, 0.8, 2.2, C.steel, { edges: false });
  }
  k.at(X, Z);
  const side = (o) =>
    path.map((p, i) => {
      const a = path[Math.max(0, i - 1)];
      const b = path[Math.min(path.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - ((b[1] - a[1]) / l) * o, p[1] + ((b[0] - a[0]) / l) * o];
    });
  k.extrude([...side(1.42), ...side(-1.42).reverse()], 0.66, 0.33, C.clay2, { foot: false, cap: false });

  // sources: small hoppers with a chute
  const drops = [];
  for (let i = 0; i < SOURCES; i++) {
    const x = -17.4 + i * 2.34;
    drops.push(x + 18.6);
    k.box(x, 0.14, -15.2, 1.75, 2.9, 2.4, C.clay);
    k.box(x, 3.04, -15.2, 1.95, 0.7, 2.6, i % 2 ? "#ffd3a1" : "#ffb566", { foot: false });
    k.profile([[-0.6, 0], [0.6, 0], [0.6, 0.12], [-0.6, 0.12]].map(([a, b]) => [x + a, b + 1.55]), -12.5, 3, C.steel);
    k.led(x, 1.9, -13.97, 0, 1, 0.5, 0.5, i % 4 === 3 ? "#ffc23d" : "#46e08a");
  }

  // agents: gates over the belt
  const gates = [];
  for (let i = 0; i < AGENTS; i++) {
    const x = 13.4 - i * 2.72;
    gates.push(belt.length - (x + 15.4));
    k.box(x, 0.14, -0.4, 0.42, 4, 0.42, C.clay);
    k.box(x, 0.14, 3.2, 0.42, 4, 0.42, C.clay);
    k.box(x, 4.14, 1.4, 0.75, 0.8, 4.4, C.orange, { foot: false, live: true });
    k.box(x, 4.14, 1.4, 0.77, 0.82, 4.42, C.orange, { foot: false });
    k.box(x, 1.2, 1.4, 0.05, 2.9, 0.06, "#ffd9a8", { live: true, edges: false });
  }

  // ranking: the best five openings
  const heights = [5.4, 4.4, 3.5, 2.7, 2];
  heights.forEach((h, i) => {
    const x = -13.6 + i * 3.7;
    k.box(x, 0.14, 11.4, 3, h, 3, i === 0 ? C.orange : C.clay, { top: i === 0 ? "#ffa647" : "#ffffff" });
    k.text(String(i + 1), x, h * 0.5 - 0.5, 12.93, Math.min(1.7, h * 0.5), i === 0 ? "#ffffff" : C.ink, { mode: "wall", align: "center", live: i === 0, sign: i > 0 });
    k.box(x, h + 0.14, 11.4, 1.2, 1.2, 1.2, C.orange, { foot: false });
    k.box(x, h + 0.7, 11.4, 1.23, 0.18, 1.23, "#ffe2bd", { foot: false, edges: false });
  });
  k.stripe(roundPath([[-15.4, 1.4], [-18.6, 1.4], [-18.6, 11.4], [-15.4, 11.4]], 2.4, false, 6), 0.4, 0.17, C.orange, { live: true });
  // resume that everything is compared with
  k.box(12.6, 0.14, 10.6, 6, 0.4, 7.6, C.clay2);
  k.box(12.6, 0.54, 10.6, 5.2, 0.12, 6.8, C.clay, { foot: false });
  k.rect(11.1, 0.68, 8.4, 1.3, 1.5, C.orange, { live: true });
  [[13.6, 7.9, 2.2], [13.3, 8.8, 1.6]].forEach(([x, z, w]) => k.rect(x, 0.68, z, w, 0.32, C.ink, { live: true }));
  for (let i = 0; i < 6; i++) k.rect(12.6 - (i % 3) * 0.25, 0.68, 10.2 + i * 0.6, 4.1 - (i % 3) * 0.5, 0.2, "#9db3c2", { live: true });
  k.text("JOBAGENT", -20.6, 0.15, 18.4, 3.1, C.orange, { live: true });
  [[21, -15], [21.4, -4], [21, 8], [21, 16]].forEach(([x, z]) => k.tree(x, z, 0.8));
  ctx.add(k);

  // parcels on the belt
  const box = new Fleet(ctx, (f) => {
    f.box(0, 0, 0, 1.05, 0.95, 1.05, "#ffffff", { edges: false, foot: false });
    f.box(0, 0.4, 0, 1.07, 0.16, 1.07, "#cfd9df", { edges: false, foot: false });
  }, PARCELS);
  const fresh = (p, spread) => {
    p.from = drops[Math.floor(rnd() * SOURCES)];
    p.s = p.from + (spread ? rnd() * (belt.length - p.from) : 0);
    // about one in six openings gets through all ten checks
    p.gate = rnd() < 0.17 ? -1 : Math.floor(rnd() * AGENTS);
    p.fall = spread ? 0 : 1;
    p.out = 0;
    return p;
  };
  const parcels = Array.from({ length: PARCELS }, () => fresh({}, true));
  parcels.forEach((p) => {
    if (p.gate >= 0 && p.s > gates[p.gate]) p.gate = -1;
  });
  const pose = {};
  ctx.onUpdate((t, dt) => {
    parcels.forEach((p, i) => {
      p.fall = Math.max(0, p.fall - dt * 1.6);
      if (p.fall === 0) p.s += dt * 3.1;
      if (p.gate >= 0 && p.s > gates[p.gate]) p.out += dt * 1.5;
      if (p.out >= 1 || p.s >= belt.length) fresh(p, false);
      belt.at(p.s, pose);
      const size = 1 - p.out;
      const slide = p.fall * p.fall;
      box.set(i, X + pose.x, 1.06 + slide * 0.9 + p.out * 0.2, Z + pose.z - slide * 3.4 + p.out * 2.2, pose.angle, Math.max(0.001, size));
      box.paint(i, p.out > 0 ? "#8d9ca8" : p.gate < 0 ? "#ff9a33" : "#ffe3c2");
    });
    box.done();
  });
}
