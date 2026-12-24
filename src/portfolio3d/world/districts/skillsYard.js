import { Kit, seeded, textWidth } from "../kit";
import { C } from "../palette";
import { movable } from "../live";
import { stackX } from "../stops";

// Skills: a container yard. One stack per area, one container per skill.
// The crane reaches over the stack that is being read. All its legs are at the
// back, so nothing stands in front of the lettering.
const H = 2.25;
const D = 2.5;
const BACK = [-7, -10.4];

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  return `#${[16, 8, 0].map((s) => Math.round(Math.min(255, ((n >> s) & 255) * f)).toString(16).padStart(2, "0")).join("")}`;
};

function container(k, L, x, y, z, color) {
  k.box(x, y, z, L, H - 0.06, D, color, { foot: y < 0.4, top: shade(color, 1.12) });
  for (let i = 0; i < 9; i++) k.line(x - L / 2 + 0.9 + i * 0.89, y + H - 0.06, z - D / 2, x - L / 2 + 0.9 + i * 0.89, y + H - 0.06, z + D / 2);
}

export function skillsYard(ctx) {
  const Z = -51;
  const { skills } = ctx.data;
  const n = skills.length;
  const k = new Kit(ctx.shared).at(0, Z);
  const rnd = seeded(14);
  const gap = Math.min(10.1, 72 / n);
  const L = gap - 1.2;
  const wide = n * gap + 5;
  k.box(2, 0, 0.6, wide, 0.12, 24, C.pad, { foot: false });
  // rails of the crane
  BACK.forEach((z) => {
    k.box(2, 0.12, z, wide - 1, 0.1, 0.5, C.steel, { foot: false, edges: false });
    k.rect(2, 0.24, z, wide - 1, 0.14, C.dark);
  });

  const tops = [];
  skills.forEach((s, i) => {
    const x = stackX(i, n);
    const col = C[s.color] || C.blue;
    const yellow = s.color === "yellow"; // white is unreadable on yellow: dark lettering by day, pale by night
    s.items.forEach((item, j) => {
      const y = 0.12 + (s.items.length - 1 - j) * H; // first skill of the list is on top
      const dx = (rnd() - 0.5) * 0.24;
      container(k, L, x + dx, y, 0, col);
      const cap = 1.12;
      const max = L - 0.9;
      const w = Math.min(max, textWidth(item, cap));
      k.text(item, x + dx, y + (H - cap) / 2 - 0.02, D / 2 + 0.03, cap, yellow ? C.ink : "#ffffff", { mode: "wall", align: "center", max, sign: yellow, live: !yellow });
      // corrugated steel left and right of the lettering
      for (let g = 0; g < 9; g++) {
        const gx = -L / 2 + 0.42 + g * ((L - 0.84) / 8);
        if (Math.abs(gx) < w / 2 + 0.3) continue;
        k.line(x + dx + gx, y + 0.16, D / 2 + 0.01, x + dx + gx, y + H - 0.22, D / 2 + 0.01);
      }
    });
    tops.push(0.12 + s.items.length * H);
    k.text(s.cat, x, 0.14, 5.4, 1.5, C.ink, { align: "center", max: 9.2, sign: true });
  });

  // plain containers behind the labelled ones
  const plain = [C.clay2, "#c3d2db", C.clay, "#d7e1e6"];
  for (let i = 0; i < n; i++) {
    const x = stackX(i, n);
    const h = 1 + Math.floor(rnd() * 3);
    for (let j = 0; j < h; j++) container(k, L, x + (rnd() - 0.5) * 0.3, 0.12 + j * H, -4.6, plain[Math.floor(rnd() * 4)]);
  }
  ctx.add(k);

  // crane
  const SPAN = gap / 2;
  const TOP = Math.max(...tops) + 4.4;
  const crane = movable(ctx, (g) => {
    [-SPAN, SPAN].forEach((x) => {
      BACK.forEach((z) => {
        g.box(x, 0.5, z, 0.55, TOP, 0.55, C.yellow, { foot: false });
        g.box(x, 0.24, z, 1.7, 0.5, 0.8, C.dark, { foot: false });
      });
      g.bar([x, 1, BACK[0]], [x, TOP * 0.5, BACK[1]], 0.13, C.yellow);
      g.bar([x, TOP * 0.5, BACK[1]], [x, TOP, BACK[0]], 0.13, C.yellow);
      g.box(x, TOP, -5.4, 0.7, 1.1, 17, C.yellow, { foot: false });
    });
    [...BACK, 2.7].forEach((z) => g.box(0, TOP + 0.3, z, SPAN * 2, 0.6, 0.5, C.yellow, { foot: false }));
    g.box(0, TOP - 1.4, -13, SPAN * 2 + 1.2, 2.4, 1.8, C.steel, { foot: false }); // counterweight
    g.box(-SPAN + 1.5, TOP - 2.6, BACK[0] + 1.6, 2, 1.8, 1.8, C.clay, { foot: false });
    g.box(-SPAN + 1.5, TOP - 2.3, BACK[0] + 2.52, 1.7, 1, 0.04, C.dark, { foot: false, edges: false });
  }, { shadow: false });
  const trolley = movable(ctx, (g) => {
    g.box(0, 0, 0, SPAN * 2 - 0.6, 0.6, 2.2, C.dark, { foot: false });
  }, { shadow: false });
  const spreader = movable(ctx, (g) => {
    g.box(0, 0, 0, L - 0.4, 0.34, 1.6, C.yellow, { foot: false });
    [-3, 3].forEach((x) => [-0.6, 0.6].forEach((z) => g.line(x, 0.3, z, x, 40, z)));
  }, { shadow: false });
  // The ropes are cut off by the trolley, so they always look the right length.
  const ropes = spreader.children.find((c) => c.isLineSegments);

  let x = stackX(3, n);
  let drop = TOP - 3;
  ctx.onUpdate((t, dt, here, mode, seen) => {
    const at = here.startsWith("skill-") ? Number(here.slice(6)) : -1;
    const auto = seen === "education" ? n - 1 : Math.floor(t / 7) % n; // parked away from the campus while that is shown
    const i = at >= 0 ? at : auto;
    const e = ctx.calm ? 1 : 1 - Math.exp(-dt * 2.6);
    x += (stackX(i, n) - x) * e;
    const near = Math.abs(stackX(i, n) - x) < 0.6;
    drop += ((near ? tops[i] + 0.08 : TOP - 2.4) - drop) * e;
    crane.position.set(x, 0, Z);
    trolley.position.set(x, TOP + 0.35, Z);
    spreader.position.set(x, drop, Z);
    ropes.scale.y = (TOP + 0.35 - drop) / 40;
  });
}
