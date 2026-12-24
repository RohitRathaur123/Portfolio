import * as THREE from "three";
import { Kit, letterShapes } from "./kit";
import { C } from "./palette";
import { NAME } from "./plan";

// ─────────────────────────────────────────────────────────────
//  SQUARE: the middle of the site. The name stands at the front as
//  plain solid letters of one height; behind it is a quiet lawn, so
//  nothing busy is seen through the letters.
// ─────────────────────────────────────────────────────────────

const BEVEL = 0.12;

// Collects triangles for a letter that stands upright and looks to the south (+z).
class Solid {
  constructor() {
    this.p = [];
    this.n = [];
    this.i = [];
  }
  vert(x, y, z, nx, ny, nz) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    return this.p.length / 3 - 1;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setIndex(this.i);
    return g;
  }
}

// Outline with, for every corner, the normals of both sides (joined on curves) and the way inwards.
function outline(ring) {
  const n = ring.length;
  const side = ring.map((p, i) => {
    const q = ring[(i + 1) % n];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
  });
  return ring.map((p, i) => {
    const a = side[(i - 1 + n) % n];
    const b = side[i];
    const dot = a[0] * b[0] + a[1] * b[1];
    const m = [(a[0] + b[0]) / (1 + dot), (a[1] + b[1]) / (1 + dot)];
    const l = Math.hypot(m[0], m[1]) || 1;
    const round = dot > 0.8;
    return { p, inner: [p[0] - m[0] * BEVEL, p[1] - m[1] * BEVEL], before: round ? [m[0] / l, m[1] / l] : a, after: round ? [m[0] / l, m[1] / l] : b };
  });
}

function letter(face, body, { outer, holes }, x, y, z, depth) {
  const rings = [outer, ...holes].map(outline);
  const back = z - depth;
  const s = Math.SQRT1_2;
  const quad = (a, b, c, d) => body.i.push(a, b, c, a, c, d);
  rings.forEach((r) =>
    r.forEach((u, i) => {
      const v = r[(i + 1) % r.length];
      const nu = u.after;
      const nv = v.before;
      // side
      quad(
        body.vert(x + u.p[0], y + u.p[1], z - BEVEL, nu[0], nu[1], 0),
        body.vert(x + u.p[0], y + u.p[1], back, nu[0], nu[1], 0),
        body.vert(x + v.p[0], y + v.p[1], back, nv[0], nv[1], 0),
        body.vert(x + v.p[0], y + v.p[1], z - BEVEL, nv[0], nv[1], 0)
      );
      // chamfer
      quad(
        body.vert(x + u.inner[0], y + u.inner[1], z, nu[0] * s, nu[1] * s, s),
        body.vert(x + u.p[0], y + u.p[1], z - BEVEL, nu[0] * s, nu[1] * s, s),
        body.vert(x + v.p[0], y + v.p[1], z - BEVEL, nv[0] * s, nv[1] * s, s),
        body.vert(x + v.inner[0], y + v.inner[1], z, nv[0] * s, nv[1] * s, s)
      );
    })
  );
  const flat = (to, key, at, nz) => {
    const lists = rings.map((r) => r.map((u) => new THREE.Vector2(u[key][0], u[key][1])));
    const start = to.p.length / 3;
    lists.flat().forEach((q) => to.vert(x + q.x, y + q.y, at, 0, 0, nz));
    THREE.ShapeUtils.triangulateShape(lists[0], lists.slice(1)).forEach(([a, b, c]) => {
      if (nz > 0) to.i.push(start + a, start + b, start + c);
      else to.i.push(start + a, start + c, start + b);
    });
  };
  flat(face, "inner", z, 1);
  flat(body, "p", back, -1);
}

function buildName(ctx) {
  // Without the opening effect of the other materials: the name stands there from the start.
  const front = new THREE.MeshBasicMaterial();
  front.color = ctx.mats.sign.color; // dark by day, pale by night, like all lettering
  const side = new THREE.MeshLambertMaterial({ color: C.clay });
  const { text, cap, gap, depth, x, y, z } = NAME;
  const face = new Solid();
  const body = new Solid();
  letterShapes(text, cap, gap).letters.forEach((L) => L.shapes.forEach((sh) => letter(face, body, sh, x + L.x, y, z, depth)));
  const a = new THREE.Mesh(face.geometry(), front);
  const b = new THREE.Mesh(body.geometry(), side);
  a.castShadow = b.castShadow = b.receiveShadow = true;
  ctx.scene.add(a, b);
}

function buildPark(ctx) {
  const k = new Kit(ctx.shared);
  const [x0, x1, z0, z1, r] = [-35, 39, -22.4, 9, 3];
  const arc = (cx, cz, from) => Array.from({ length: 7 }, (_, i) => [cx + Math.cos(from + (i * Math.PI) / 12) * r, cz + Math.sin(from + (i * Math.PI) / 12) * r]);
  k.plate([...arc(x1 - r, z0 + r, -Math.PI / 2), ...arc(x1 - r, z1 - r, 0), ...arc(x0 + r, z1 - r, Math.PI / 2), ...arc(x0 + r, z0 + r, Math.PI)], 0.03, "#bcd9c5");
  // promenade at the far end, between two rows of trees
  k.stripe([[x0, -19.6], [19, -19.6]], 2.4, 0.045, C.pad);
  // two steps under the name
  const mid = NAME.x + NAME.width / 2;
  const deep = NAME.z - NAME.depth / 2;
  k.box(mid, 0, deep, NAME.width + 4.8, NAME.y / 2, NAME.depth + 3, C.clay2);
  k.box(mid, NAME.y / 2, deep, NAME.width + 3, NAME.y / 2, NAME.depth + 1.6, C.clay, { foot: false });
  ctx.add(k);
}

export function buildSquare(ctx) {
  buildPark(ctx);
  buildName(ctx);
}
