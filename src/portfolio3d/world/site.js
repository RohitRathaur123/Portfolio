import * as THREE from "three";
import { Kit, seeded } from "./kit";
import { C } from "./palette";
import { CAMPUS, RIVER_POINTS, SITE } from "./plan";
import { glazePanes } from "./live";
import { buildSquare } from "./square";

// ─────────────────────────────────────────────────────────────
//  SITE: the base slab, river, roads, trees and the buildings
//  that spell the name. Districts are placed on top of this.
// ─────────────────────────────────────────────────────────────

const RIVER_HALF = 3.7;

function sampleRiver() {
  const curve = new THREE.CatmullRomCurve3(RIVER_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const pts = curve.getPoints(72);
  const left = [];
  const right = [];
  const mid = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b.x - a.x;
    let dz = b.z - a.z;
    if (i === 0 || i === pts.length - 1) dx = 0; // meet the slab edge squarely
    const l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l;
    const nz = dx / l;
    mid.push([p.x, p.z]);
    left.push([p.x + nx * RIVER_HALF, p.z + nz * RIVER_HALF]); // west bank
    right.push([p.x - nx * RIVER_HALF, p.z - nz * RIVER_HALF]); // east bank
  });
  return { mid, west: left, east: right };
}

export const RIVER = sampleRiver();

// Point on the east bank, `t` from 0 (north) to 1 (south), pushed inland by `inset`.
export function eastBank(t, inset = 0) {
  const i = Math.min(RIVER.east.length - 2, Math.max(0, Math.floor(t * (RIVER.east.length - 1))));
  const f = t * (RIVER.east.length - 1) - i;
  const a = RIVER.east[i];
  const b = RIVER.east[i + 1];
  const x = a[0] + (b[0] - a[0]) * f;
  const z = a[1] + (b[1] - a[1]) * f;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { x: x + ((b[1] - a[1]) / l) * inset, z: z - ((b[0] - a[0]) / l) * inset };
}

const riverXAt = (z) => {
  let best = RIVER.mid[0];
  RIVER.mid.forEach((p) => {
    if (Math.abs(p[1] - z) < Math.abs(best[1] - z)) best = p;
  });
  return best[0];
};

const corner = (cx, cz, r, from) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = from + (i / 8) * (Math.PI / 2);
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  });

// Rectangle with round corners.
export const rounded = (x0, z0, x1, z1, r) => [
  ...corner(x1 - r, z0 + r, r, -Math.PI / 2),
  ...corner(x1 - r, z1 - r, r, 0),
  ...corner(x0 + r, z1 - r, r, Math.PI / 2),
  ...corner(x0 + r, z0 + r, r, Math.PI),
];

function buildSlab(ctx) {
  const { x0, x1, z0, z1 } = SITE;
  const r = 5;
  const H = 3.4;
  const kit = new Kit(ctx.shared);

  const west = [
    ...corner(x0 + r, z1 - r, r, Math.PI / 2),
    ...corner(x0 + r, z0 + r, r, Math.PI),
    ...RIVER.west,
  ];
  const east = [
    ...corner(x1 - r, z0 + r, r, -Math.PI / 2),
    ...corner(x1 - r, z1 - r, r, 0),
    ...[...RIVER.east].reverse(),
  ];
  const opt = { top: C.slab, shade: 0.78, foot: false };
  kit.extrude(west, -H, H, C.slabSide, opt);
  kit.extrude(east, -H, H, C.slabSide, opt);
  kit.extrude([...RIVER.west, ...[...RIVER.east].reverse()], -H, 0.9, C.bed, { foot: false, edges: false, shade: 0.8 });

  // Roads
  const w = SITE.roadW;
  const [xa, xb] = SITE.roadsX;
  const [za, zb] = SITE.roadsZ;
  const roads = [
    [[x0 + 0.02, za], [x1 - 0.02, za]],
    [[x0 + 0.02, zb], [x1 - 0.02, zb]],
    [[xa, z0 + 0.02], [xa, z1 - 0.02]],
    [[xb, z0 + 0.02], [xb, z1 - 0.02]],
  ];
  // Bridges first: the road paint then runs across them.
  [za, zb].forEach((z) => {
    const bx = riverXAt(z);
    kit.box(bx, -0.75, z, 13, 0.75, w + 1.6, C.pad, { foot: false });
    [-1, 1].forEach((s) => {
      kit.box(bx, 0, z + s * (w / 2 + 0.65), 13, 0.7, 0.28, C.clay, { foot: false });
      kit.box(bx, -3.2, z + s * 1.6, 1, 2.5, 0.9, C.clay2, { foot: false });
    });
  });
  roads.forEach((p) => kit.stripe(p, w + 2.2, 0.015, C.pad));
  roads.forEach((p) => kit.stripe(p, w, 0.035, C.road));
  const dash = (a, b) => kit.dashes([a, b], 0.2, 0.055, C.paint, 1.7, 2.1);
  const gap = w / 2 + 3;
  [za, zb].forEach((z) => {
    dash([x0 + 1, z], [xa - gap, z]);
    dash([xa + gap, z], [xb - gap, z]);
    dash([xb + gap, z], [x1 - 1, z]);
  });
  [xa, xb].forEach((x) => {
    dash([x, z0 + 1], [x, za - gap]);
    dash([x, za + gap], [x, zb - gap]);
    dash([x, zb + gap], [x, z1 - 1]);
  });
  // Zebra crossings
  [xa, xb].forEach((x) =>
    [za, zb].forEach((z) => {
      for (let i = -2; i <= 2; i++) {
        const o = i * 1.02;
        [-1, 1].forEach((s) => {
          kit.rect(x + s * (w / 2 + 1.4), 0.055, z + o, 1.6, 0.52, C.paint);
          kit.rect(x + o, 0.055, z + s * (w / 2 + 1.4), 0.52, 1.6, C.paint);
        });
      }
    })
  );
  ctx.add(kit);
}

// ── the slab of the B.Tech campus and the bridge to it ───────
function buildCampusSlab(ctx) {
  const { x0, x1, z0, z1, road } = CAMPUS;
  const w = SITE.roadW;
  const kit = new Kit(ctx.shared);
  kit.extrude(rounded(x0, z0, x1, z1, 4), -3.4, 3.4, C.slabSide, { top: C.slab, shade: 0.78, foot: false });

  // bridge
  const from = SITE.z0 + 0.02;
  const to = z1 - 0.02;
  const mid = (from + to) / 2;
  const len = from - to;
  kit.box(road, -0.75, mid, w + 1.6, 0.74, len + 1.4, C.pad, { foot: false });
  [-1, 1].forEach((s) => {
    kit.box(road + s * (w / 2 + 0.65), 0, mid, 0.28, 0.7, len + 1.4, C.clay, { foot: false });
    kit.box(road + s * 1.6, -3.2, mid, 0.9, 2.5, 1, C.clay2, { foot: false });
  });
  ctx.add(kit);
}

// ── water ────────────────────────────────────────────────────
function buildRiver(ctx) {
  const n = RIVER.mid.length;
  const pos = [];
  const uv = [];
  const idx = [];
  let len = 0;
  for (let i = 0; i < n; i++) {
    if (i) len += Math.hypot(RIVER.mid[i][0] - RIVER.mid[i - 1][0], RIVER.mid[i][1] - RIVER.mid[i - 1][1]);
    pos.push(RIVER.west[i][0], 0, RIVER.west[i][1], RIVER.east[i][0], 0, RIVER.east[i][1]);
    uv.push(0, len, 1, len);
    if (i < n - 1) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  // Cut face where the river meets the front of the slab.
  const e = pos.length / 3;
  const W = RIVER.west[n - 1];
  const E = RIVER.east[n - 1];
  pos.push(W[0], 0, W[1], E[0], 0, E[1], W[0], -9, W[1], E[0], -9, E[1]);
  uv.push(0, -9, 1, -9, 0, -9, 1, -9);
  idx.push(e, e + 2, e + 1, e + 1, e + 2, e + 3);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: ctx.mats.uniforms.uTime,
      uNight: ctx.mats.uniforms.uNight,
      uA: { value: new THREE.Color("#3d8ee6") },
      uB: { value: new THREE.Color("#8cc4f5") },
      uNA: { value: new THREE.Color("#1c3b96") },
      uNB: { value: new THREE.Color("#5f8df0") },
    },
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 p = modelMatrix * vec4( position, 1.0 );
        p.y = max( p.y, -2.55 ); // the cut face ends at the river bed
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      uniform float uTime, uNight;
      uniform vec3 uA, uB, uNA, uNB;
      varying vec2 vUv;
      void main() {
        vec3 base = mix( uA, uNA, uNight );
        vec3 line = mix( uB, uNB, uNight );
        float lane = vUv.x * 9.0;
        float id = floor( lane );
        float across = abs( fract( lane ) - 0.5 );
        float seed = fract( sin( id * 12.9898 ) * 43758.5453 );
        float run = fract( ( vUv.y - uTime * ( 1.6 + seed * 1.3 ) ) / ( 11.0 + seed * 9.0 ) + seed );
        float dash = smoothstep( 0.0, 0.04, run ) * ( 1.0 - smoothstep( 0.24, 0.42, run ) );
        float stroke = ( 1.0 - smoothstep( 0.05, 0.12, across ) ) * dash * step( 0.0, vUv.y );
        float edge = smoothstep( 0.07, 0.0, min( vUv.x, 1.0 - vUv.x ) ) * step( 0.0, vUv.y );
        vec3 c = mix( base, line, max( stroke * 0.85, edge * 0.5 ) );
        if ( vUv.y < 0.0 ) c = base * 0.82;
        gl_FragColor = vec4( c, 1.0 );
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.y = -1.3;
  ctx.scene.add(mesh);
  ctx.river = mesh;
  ctx.riverLevel = 0;
  ctx.onUpdate((t) => {
    // Slow flood cycle: the smart-city sensors react to this level.
    const s = 0.5 - 0.5 * Math.cos((t / 26) * Math.PI * 2);
    ctx.riverLevel = s * s * (3 - 2 * s);
    mesh.position.y = -1.9 + ctx.riverLevel * 1.35;
  });
}

// ── trees and street life ────────────────────────────────────
function plantTrees(ctx) {
  const kit = new Kit(ctx.shared);
  const rnd = seeded(11);
  const [xa, xb] = SITE.roadsX;
  const [za] = SITE.roadsZ;
  const off = SITE.roadW / 2 + 2.1;
  const row = (from, to, step, fn) => {
    for (let v = from; v <= to; v += step) fn(v + (rnd() - 0.5) * 0.7, 0.85 + rnd() * 0.45);
  };
  // Around the park, but never in front of the name
  row(xa + 7, xb - 6, 5.2, (x, s) => kit.tree(x, za + off, s));
  row(za + 9, -12, 5.4, (z, s) => kit.tree(xa + off, z, s));
  // West bank of the river, facing the data centre
  row(-24, 12, 4.6, (z, s) => kit.tree(riverXAt(z) - RIVER_HALF - 1.9, z, s * 0.9));
  row(-62, -35, 4.4, (z, s) => kit.tree(riverXAt(z) - RIVER_HALF - 2, z, s * 0.9));
}

export function buildSite(ctx) {
  buildSlab(ctx);
  buildCampusSlab(ctx);
  buildRiver(ctx);
  buildSquare(ctx);
  plantTrees(ctx);
}

// Collected for the whole site, drawn in one call each.
export function finishShared(ctx) {
  const { shared, mats, scene } = ctx;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const rnd = seeded(5);

  glazePanes(ctx);

  // trees
  const tk = new Kit({ feet: [], panes: [], trees: [] });
  tk.cyl(0, 0, 0, 0.13, 1.1, C.trunk, { seg: 5, edges: false });
  const canopy = new THREE.IcosahedronGeometry(1, 2);
  const cp = canopy.attributes.position;
  const [r, g, b] = new THREE.Color(C.tree).toArray();
  const base = tk.solid.p.length / 3;
  for (let i = 0; i < cp.count; i++) {
    const nx = cp.getX(i);
    const ny = cp.getY(i);
    const nz = cp.getZ(i);
    const k = 0.86 + ny * 0.14;
    tk.solid.p.push(nx * 1.12, 2.15 + ny * 1.28, nz * 1.12);
    tk.solid.n.push(nx, ny, nz);
    tk.solid.c.push(r * k, g * k, b * k);
    tk.solid.i.push(base + i);
  }
  const trees = new THREE.InstancedMesh(tk.solid.geometry(), mats.clay, shared.trees.length);
  shared.trees.forEach(([x, y, z, k], i) => {
    q.setFromAxisAngle(up, rnd() * 6.28);
    m.compose(p.set(x, y, z), q, s.set(k, k * (0.9 + rnd() * 0.3), k));
    trees.setMatrixAt(i, m);
  });
  trees.castShadow = true;
  trees.receiveShadow = true;
  trees.frustumCulled = false;
  scene.add(trees);

  scene.add(contactShade(ctx, SITE), contactShade(ctx, CAMPUS));
}

// Soft contact shading on the ground of one slab, drawn once into a texture.
function contactShade(ctx, { x0, x1, z0, z1 }) {
  const k = 10;
  const cv = document.createElement("canvas");
  cv.width = (x1 - x0) * k;
  cv.height = (z1 - z0) * k;
  const g = cv.getContext("2d");
  const far = 6000; // only the blurred shadow of each footprint lands on the canvas
  const path = (poly, dx) => {
    g.beginPath();
    poly.forEach(([x, z], i) => (i ? g.lineTo((x - x0) * k + dx, (z - z0) * k) : g.moveTo((x - x0) * k + dx, (z - z0) * k)));
    g.closePath();
  };
  g.shadowOffsetX = far;
  [[34, 0.26], [11, 0.42]].forEach(([blur, alpha]) => {
    g.shadowBlur = blur;
    ctx.shared.feet.forEach(({ poly, strength }) => {
      g.shadowColor = `rgba(255,255,255,${alpha * strength})`;
      g.fillStyle = "#fff";
      path(poly, -far);
      g.fill();
    });
  });
  // small round shade under each tree
  g.shadowColor = "transparent";
  ctx.shared.trees.forEach(([x, , z, s]) => {
    const cx = (x - x0) * k;
    const cz = (z - z0) * k;
    const rad = s * 1.7 * k;
    const gr = g.createRadialGradient(cx, cz, 0, cx, cz, rad);
    gr.addColorStop(0, "rgba(255,255,255,.42)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(cx - rad, cz - rad, rad * 2, rad * 2);
  });
  // nothing over the river
  g.globalCompositeOperation = "destination-out";
  g.fillStyle = "#000";
  path([...RIVER.west, ...[...RIVER.east].reverse()], 0);
  g.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, depthWrite: false });
  // White-on-transparent canvas: use its alpha as coverage.
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uShade = { value: tex };
    sh.vertexShader = "varying vec2 vShadeUv;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvShadeUv = uv;");
    sh.fragmentShader =
      "uniform sampler2D uShade;\nvarying vec2 vShadeUv;\n" +
      sh.fragmentShader.replace("#include <map_fragment>", "diffuseColor.a *= texture2D( uShade, vShadeUv ).a;");
  };
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((x0 + x1) / 2, 0.075, (z0 + z1) / 2);
  mesh.renderOrder = 2;
  ctx.shades.push(mat);
  ctx.textures.push(tex);
  return mesh;
}
