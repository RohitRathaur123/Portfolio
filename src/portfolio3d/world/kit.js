import * as THREE from "three";
import glyphData from "./glyphs.json";

// ─────────────────────────────────────────────────────────────
//  KIT: a small geometry builder.
//  Every box, road, sign and wire of a district is written into shared
//  buffers, so a whole district ends up as a few draw calls:
//    solid (lit surfaces), live (glowing parts), sign (lettering), lines (ink edges).
//  Axes: x = right, y = up, z = towards the viewer. 1 unit is about 1 metre.
// ─────────────────────────────────────────────────────────────

const tmp = new THREE.Color();
const rgbCache = new Map();
export function rgb(hex) {
  let v = rgbCache.get(hex);
  if (!v) {
    tmp.set(hex);
    v = [tmp.r, tmp.g, tmp.b];
    rgbCache.set(hex, v);
  }
  return v;
}

// Repeatable random numbers, so the site looks the same on every visit.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Surface {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.i = [];
  }
  vert(x, y, z, nx, ny, nz, c, k = 1) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.c.push(c[0] * k, c[1] * k, c[2] * k);
    return this.p.length / 3 - 1;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
}

const area2 = (poly) => {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    a += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  }
  return a / 2;
};

// Triangles for a polygon with holes. Points are [a, b] pairs.
// The result is always counter-clockwise in (a, b), whatever the input order was.
function triangulate(outer, holes = []) {
  const o = outer.map(([x, y]) => new THREE.Vector2(x, y));
  const h = holes.map((r) => r.map(([x, y]) => new THREE.Vector2(x, y)));
  const all = [outer, ...holes].flat();
  return THREE.ShapeUtils.triangulateShape(o, h).map(([a, b, c]) => {
    const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c];
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) < 0 ? [a, c, b] : [a, b, c];
  });
}

// ── lettering ────────────────────────────────────────────────
const glyphCache = new Map();
function glyph(face, ch) {
  const key = face + ch;
  let g = glyphCache.get(key);
  if (g !== undefined) return g;
  const src = glyphData[face].glyphs[ch];
  if (!src) {
    glyphCache.set(key, null);
    return null;
  }
  const shapes = src[1].map((rings) => {
    const pts = rings.map((r) => {
      const out = [];
      for (let i = 0; i < r.length; i += 2) out.push([r[i], r[i + 1]]);
      return out;
    });
    return { outer: pts[0], holes: pts.slice(1), tris: triangulate(pts[0], pts.slice(1)) };
  });
  g = { adv: src[0], shapes };
  glyphCache.set(key, g);
  return g;
}

// Letter outlines in world units (used for the buildings that spell the name).
export function letterShapes(text, capHeight, tracking = 0) {
  const face = glyphData.name;
  const s = capHeight / face.cap;
  let x = 0;
  const out = [];
  for (const ch of text) {
    const g = glyph("name", ch);
    if (g) {
      out.push({
        ch,
        x: x * s,
        width: g.adv * s,
        shapes: g.shapes.map((sh) => ({
          outer: sh.outer.map(([a, b]) => [a * s, b * s]),
          holes: sh.holes.map((r) => r.map(([a, b]) => [a * s, b * s])),
        })),
      });
      x += g.adv + tracking / s;
    }
  }
  return { letters: out, width: (x - tracking / s) * s };
}

export function textWidth(text, cap) {
  const face = glyphData.sign;
  let w = 0;
  for (const ch of text) w += (glyph("sign", ch) || { adv: 250 }).adv;
  return (w * cap) / face.cap;
}

// ── paths ────────────────────────────────────────────────────
// Rounds the corners of a polyline.
export function roundPath(pts, r, closed = false, seg = 6) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(p);
      continue;
    }
    const a = pts[(i - 1 + n) % n];
    const b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const rr = Math.min(r, la / 2.01, lb / 2.01);
    const s = [p[0] + ((a[0] - p[0]) / la) * rr, p[1] + ((a[1] - p[1]) / la) * rr];
    const e = [p[0] + ((b[0] - p[0]) / lb) * rr, p[1] + ((b[1] - p[1]) / lb) * rr];
    for (let k = 0; k <= seg; k++) {
      const t = k / seg;
      const u = 1 - t;
      out.push([
        u * u * s[0] + 2 * u * t * p[0] + t * t * e[0],
        u * u * s[1] + 2 * u * t * p[1] + t * t * e[1],
      ]);
    }
  }
  return out;
}

// Walk along a path by distance. Used by trucks, parcels and pulses.
export class Track {
  constructor(pts, closed = false) {
    this.pts = closed ? [...pts, pts[0]] : pts;
    this.closed = closed;
    this.d = [0];
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1];
      const b = this.pts[i];
      this.d.push(this.d[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    this.length = this.d[this.d.length - 1];
  }
  at(dist, out = {}) {
    let s = dist;
    if (this.closed) s = ((s % this.length) + this.length) % this.length;
    else s = Math.max(0, Math.min(this.length, s));
    let lo = 0;
    let hi = this.d.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (this.d[m] <= s) lo = m;
      else hi = m;
    }
    const a = this.pts[lo];
    const b = this.pts[hi];
    const t = (s - this.d[lo]) / (this.d[hi] - this.d[lo] || 1);
    out.x = a[0] + (b[0] - a[0]) * t;
    out.z = a[1] + (b[1] - a[1]) * t;
    out.angle = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    return out;
  }
}

// ── the builder ──────────────────────────────────────────────
export class Kit {
  constructor(shared) {
    this.shared = shared; // trees, windows and footprints are collected for the whole site
    this.solid = new Surface();
    this.live = new Surface();
    this.sign = new Surface();
    this.lines = [];
    this.at(0, 0);
  }

  // Everything after this call is placed relative to (x, z), turned by `rot`.
  at(x, z, rot = 0, y = 0) {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.cs = Math.cos(rot);
    this.sn = Math.sin(rot);
    return this;
  }
  // solid = lit clay, live = glowing colour, sign = lettering that is dark by day and pale by night
  layer(o) {
    return o.sign ? this.sign : o.live ? this.live : this.solid;
  }
  px(x, z) {
    return this.ox + x * this.cs + z * this.sn;
  }
  pz(x, z) {
    return this.oz - x * this.sn + z * this.cs;
  }
  vert(s, x, y, z, nx, ny, nz, c, k) {
    return s.vert(
      this.px(x, z), this.oy + y, this.pz(x, z),
      nx * this.cs + nz * this.sn, ny, -nx * this.sn + nz * this.cs, c, k
    );
  }
  quad(s, a, b, c, d, n, col, kBottom = 1) {
    const i0 = this.vert(s, ...a, ...n, col, kBottom);
    this.vert(s, ...b, ...n, col, kBottom);
    this.vert(s, ...c, ...n, col);
    this.vert(s, ...d, ...n, col);
    s.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  line(x1, y1, z1, x2, y2, z2) {
    this.lines.push(
      this.px(x1, z1), this.oy + y1, this.pz(x1, z1),
      this.px(x2, z2), this.oy + y2, this.pz(x2, z2)
    );
  }
  wire(pts) {
    for (let i = 1; i < pts.length; i++) this.line(...pts[i - 1], ...pts[i]);
  }
  foot(poly, strength = 1) {
    this.shared.feet.push({ poly: poly.map(([x, z]) => [this.px(x, z), this.pz(x, z)]), strength });
  }

  // Box standing on y, centred on x/z.
  box(x, y, z, w, h, d, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const top = o.top ? rgb(o.top) : c;
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
    const ground = y + this.oy < 0.3 && !o.live && !o.sign;
    const k = ground ? 0.84 : 1; // darker at the foot, like a real model
    this.quad(s, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], c, k);
    this.quad(s, [x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], c, k);
    this.quad(s, [x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], c, k);
    this.quad(s, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], c, k);
    this.quad(s, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], top);
    if (!ground || o.bottom) {
      this.quad(s, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], c, 0.8);
    }
    if (o.edges !== false) {
      this.line(x0, y1, z0, x1, y1, z0);
      this.line(x1, y1, z0, x1, y1, z1);
      this.line(x1, y1, z1, x0, y1, z1);
      this.line(x0, y1, z1, x0, y1, z0);
      this.line(x0, y, z0, x0, y1, z0);
      this.line(x1, y, z0, x1, y1, z0);
      this.line(x1, y, z1, x1, y1, z1);
      this.line(x0, y, z1, x0, y1, z1);
      this.line(x0, y, z0, x1, y, z0);
      this.line(x1, y, z0, x1, y, z1);
      this.line(x1, y, z1, x0, y, z1);
      this.line(x0, y, z1, x0, y, z0);
    }
    if (ground && h > 0.4 && o.foot !== false) {
      this.foot([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], Math.min(1, 0.45 + h / 12));
    }
    return this;
  }

  // Cylinder or cone.
  cyl(x, y, z, r, h, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const top = o.top ? rgb(o.top) : c;
    const n = o.seg || 14;
    const r2 = o.r2 === undefined ? r : o.r2;
    const ground = y + this.oy < 0.3 && !o.live && !o.sign;
    const k = ground ? 0.84 : 1;
    const start = s.p.length / 3;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      this.vert(s, x + ca * r, y, z + sa * r, ca, 0, sa, c, k);
      this.vert(s, x + ca * r2, y + h, z + sa * r2, ca, 0, sa, c);
    }
    for (let i = 0; i < n; i++) {
      const a = start + i * 2;
      s.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    if (r2 > 0.01) {
      const m = this.vert(s, x, y + h, z, 0, 1, 0, top);
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.vert(s, x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2, 0, 1, 0, top);
      }
      for (let i = 0; i < n; i++) s.i.push(m, m + i + 2, m + i + 1);
    }
    if (o.edges !== false) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const b = ((i + 1) / n) * Math.PI * 2;
        if (r2 > 0.05) this.line(x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2, x + Math.cos(b) * r2, y + h, z + Math.sin(b) * r2);
        this.line(x + Math.cos(a) * r, y, z + Math.sin(a) * r, x + Math.cos(b) * r, y, z + Math.sin(b) * r);
      }
    }
    if (ground && h > 0.4 && o.foot !== false) {
      const p = [];
      for (let i = 0; i < 10; i++) p.push([x + Math.cos((i / 10) * 6.283) * r, z + Math.sin((i / 10) * 6.283) * r]);
      this.foot(p, Math.min(1, 0.45 + h / 12));
    }
    return this;
  }

  // Straight round bar between two points (pipes, struts). r2 makes it a horn.
  bar(a, b, r, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const n = o.seg || 6;
    const re = o.r2 === undefined ? r : o.r2;
    const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const u = new THREE.Vector3(0, 1, 0);
    if (Math.abs(dir.y) > 0.9) u.set(1, 0, 0);
    const v = new THREE.Vector3().crossVectors(dir, u).normalize();
    u.crossVectors(v, dir).normalize();
    const start = s.p.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2;
      const nx = v.x * Math.cos(t) + u.x * Math.sin(t);
      const ny = v.y * Math.cos(t) + u.y * Math.sin(t);
      const nz = v.z * Math.cos(t) + u.z * Math.sin(t);
      this.vert(s, a[0] + nx * r, a[1] + ny * r, a[2] + nz * r, nx, ny, nz, c);
      this.vert(s, b[0] + nx * re, b[1] + ny * re, b[2] + nz * re, nx, ny, nz, c);
    }
    for (let i = 0; i < n; i++) {
      const q = start + i * 2;
      s.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
    if (o.cap) {
      const e = rgb(o.cap);
      const m = this.vert(s, b[0], b[1], b[2], dir.x, dir.y, dir.z, e);
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2;
        this.vert(s, b[0] + (v.x * Math.cos(t) + u.x * Math.sin(t)) * re, b[1] + (v.y * Math.cos(t) + u.y * Math.sin(t)) * re, b[2] + (v.z * Math.cos(t) + u.z * Math.sin(t)) * re, dir.x, dir.y, dir.z, e);
      }
      for (let i = 0; i < n; i++) s.i.push(m, m + i + 2, m + i + 1);
    }
    return this;
  }

  // Polygon pushed upwards. Points are [x, z].
  extrude(outer, y, h, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const holes = o.holes || [];
    const k = o.shade === undefined ? (y + this.oy < 0.3 ? 0.84 : 1) : o.shade;
    const wall = (ring, sign) => {
      const flip = area2(ring) > 0 ? sign : -sign;
      const m = ring.length;
      for (let i = 0; i < m; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % m];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = ((b[1] - a[1]) / l) * flip;
        const nz = (-(b[0] - a[0]) / l) * flip;
        const p = flip > 0 ? [b, a] : [a, b];
        this.quad(s, [p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[1][0], y + h, p[1][1]], [p[0][0], y + h, p[0][1]], [nx, 0, nz], c, k);
        if (o.edges !== false) {
          this.line(a[0], y + h, a[1], b[0], y + h, b[1]);
          this.line(a[0], y, a[1], b[0], y, b[1]);
          const q = ring[(i + 2) % m];
          const l2 = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1;
          const dot = ((b[0] - a[0]) * (q[0] - b[0]) + (b[1] - a[1]) * (q[1] - b[1])) / (l * l2);
          if (dot < 0.86) this.line(b[0], y, b[1], b[0], y + h, b[1]);
        }
      }
    };
    wall(outer, 1);
    holes.forEach((r) => wall(r, -1));
    if (o.cap !== false) this.plate(outer, y + h, o.top || color, { holes, live: o.live });
    if (o.foot !== false && y + this.oy < 0.3 && h > 0.4) this.foot(outer, Math.min(1, 0.45 + h / 12));
    return this;
  }

  // Profile in the x/y plane pushed along z (gable roofs, ramps, shelters).
  profile(poly, z, d, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const z0 = z - d / 2;
    const z1 = z + d / 2;
    const ring = area2(poly) > 0 ? poly : [...poly].reverse();
    const tris = triangulate(ring);
    const f = s.p.length / 3;
    ring.forEach(([x, y]) => this.vert(s, x, y, z1, 0, 0, 1, c));
    tris.forEach(([a, b, e]) => s.i.push(f + a, f + b, f + e));
    const b0 = s.p.length / 3;
    ring.forEach(([x, y]) => this.vert(s, x, y, z0, 0, 0, -1, c));
    tris.forEach(([a, b, e]) => s.i.push(b0 + a, b0 + e, b0 + b));
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = (q[1] - p[1]) / l;
      const ny = -(q[0] - p[0]) / l;
      this.quad(s, [p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [nx, ny, 0], o.top && ny > 0.3 ? rgb(o.top) : c);
      if (o.edges !== false) {
        this.line(p[0], p[1], z1, q[0], q[1], z1);
        this.line(p[0], p[1], z0, q[0], q[1], z0);
        this.line(p[0], p[1], z0, p[0], p[1], z1);
      }
    });
    return this;
  }

  // Small status light on a wall. Lights of the whole site share one draw call.
  led(x, y, z, nx, nz, w, h, color) {
    this.shared.leds.push([
      this.px(x, z), this.oy + y, this.pz(x, z),
      nx * this.cs + nz * this.sn, -nx * this.sn + nz * this.cs, w, h, color,
    ]);
  }

  // Flat polygon facing up (paint, pads, water).
  plate(outer, y, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const holes = o.holes || [];
    const tris = triangulate(outer, holes);
    const all = [outer, ...holes].flat();
    const start = s.p.length / 3;
    all.forEach(([x, z]) => this.vert(s, x, y, z, 0, 1, 0, c));
    // Points are [x, z]; seen from above that plane is mirrored, so the winding is flipped.
    tris.forEach(([a, b, d]) => s.i.push(start + a, start + d, start + b));
    return this;
  }
  rect(x, y, z, w, d, color, o) {
    return this.plate([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], y, color, o);
  }
  disc(x, y, z, r, color, o = {}) {
    const n = o.seg || 24;
    const ring = (rad) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.28319) * rad, z + Math.sin((i / n) * 6.28319) * rad]);
    return this.plate(ring(r), y, color, { ...o, holes: o.inner ? [ring(o.inner)] : [] });
  }

  // Painted stripe / road along a path of [x, z] points.
  stripe(pts, width, y, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const n = pts.length;
    const closed = !!o.closed;
    const start = s.p.length / 3;
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const p = pts[i];
      const norm = (u, v) => {
        const dx = v[0] - u[0], dz = v[1] - u[1];
        const l = Math.hypot(dx, dz) || 1;
        return [-dz / l, dx / l];
      };
      const n1 = a === p ? norm(p, b) : norm(a, p);
      const n2 = b === p ? norm(a, p) : norm(p, b);
      let mx = n1[0] + n2[0], mz = n1[1] + n2[1];
      const ml = Math.hypot(mx, mz) || 1;
      mx /= ml;
      mz /= ml;
      const w = width / 2 / Math.max(0.45, mx * n1[0] + mz * n1[1]);
      this.vert(s, p[0] + mx * w, y, p[1] + mz * w, 0, 1, 0, c);
      this.vert(s, p[0] - mx * w, y, p[1] - mz * w, 0, 1, 0, c);
    }
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = start + i * 2;
      const b = start + ((i + 1) % n) * 2;
      s.i.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return this;
  }
  dashes(pts, width, y, color, on, off, o = {}) {
    const t = new Track(pts, o.closed);
    for (let d = off / 2; d + on <= t.length; d += on + off) {
      const a = t.at(d);
      const p = [a.x, a.z];
      const b = t.at(d + on);
      this.stripe([p, [b.x, b.z]], width, y, color, o);
    }
    return this;
  }

  // Lettering. mode "ground" is painted on the floor, "wall" stands upright facing the viewer.
  text(str, x, y, z, cap, color, o = {}) {
    const s = this.layer(o);
    const c = rgb(color);
    const face = glyphData.sign;
    let size = cap;
    let w = textWidth(str, size);
    if (o.max && w > o.max) {
      size *= o.max / w;
      w = o.max;
    }
    const k = size / face.cap;
    const x0 = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
    const wall = o.mode === "wall";
    let pen = 0;
    for (const ch of str) {
      const g = glyph("sign", ch);
      if (!g) {
        pen += 250;
        continue;
      }
      const left = x0 + pen * k;
      for (const sh of g.shapes) {
        const start = s.p.length / 3;
        [sh.outer, ...sh.holes].flat().forEach(([gx, gy]) => {
          const u = left + gx * k;
          const v = gy * k;
          if (wall) this.vert(s, u, y + v, z, 0, 0, 1, c);
          else this.vert(s, u, y, z - v, 0, 1, 0, c);
        });
        sh.tris.forEach(([a, b, d]) => s.i.push(start + a, start + b, start + d));
      }
      pen += g.adv;
    }
    return size;
  }

  // A window pane (drawn for the whole site in one instanced call).
  pane(x, y, z, nx, nz, w, h) {
    this.shared.panes.push([
      this.px(x, z), this.oy + y, this.pz(x, z),
      nx * this.cs + nz * this.sn, -nx * this.sn + nz * this.cs, w, h,
    ]);
  }
  tree(x, z, size = 1) {
    this.shared.trees.push([this.px(x, z), this.oy, this.pz(x, z), size]);
    return this;
  }

  // Simple building: a box with rows of windows and a parapet.
  building(x, z, w, d, h, color, o = {}) {
    const y = o.y || 0;
    this.box(x, y, z, w, h, d, color, o);
    const fh = o.floor || 1.5;
    const step = o.step || 1.5;
    const rows = Math.floor((h - 0.7) / fh);
    const side = (len, fn) => {
      const n = Math.max(1, Math.floor((len - 0.6) / step));
      for (let r = 0; r < rows; r++) {
        for (let i = 0; i < n; i++) fn((i - (n - 1) / 2) * step, y + 0.7 + r * fh);
      }
    };
    const pw = o.pw || 0.8;
    const ph = o.ph || 0.8;
    side(w, (u, v) => {
      this.pane(x + u, v + ph / 2, z + d / 2 + 0.02, 0, 1, pw, ph);
      this.pane(x + u, v + ph / 2, z - d / 2 - 0.02, 0, -1, pw, ph);
    });
    side(d, (u, v) => {
      this.pane(x + w / 2 + 0.02, v + ph / 2, z + u, 1, 0, pw, ph);
      this.pane(x - w / 2 - 0.02, v + ph / 2, z + u, -1, 0, pw, ph);
    });
    return this;
  }

  build(mats, solidMaterial) {
    const g = new THREE.Group();
    if (this.solid.i.length) {
      const m = new THREE.Mesh(this.solid.geometry(), solidMaterial || mats.clay);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    if (this.live.i.length) g.add(new THREE.Mesh(this.live.geometry(), mats.live));
    if (this.sign.i.length) g.add(new THREE.Mesh(this.sign.geometry(), mats.sign));
    if (this.lines.length) {
      const lg = new THREE.BufferGeometry();
      lg.setAttribute("position", new THREE.Float32BufferAttribute(this.lines, 3));
      g.add(new THREE.LineSegments(lg, mats.ink));
    }
    return g;
  }
}
