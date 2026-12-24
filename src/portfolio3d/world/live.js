import * as THREE from "three";
import { Kit, seeded } from "./kit";
import { RISE_FUNCTION } from "./materials";

// ─────────────────────────────────────────────────────────────
//  LIVE PARTS: status lights, signal rings and things that move.
// ─────────────────────────────────────────────────────────────

// Blinking status lights for the whole site in one draw call.
export function lightLeds(ctx) {
  const list = ctx.shared.leds;
  if (!list.length) return;
  const geo = new THREE.PlaneGeometry(1, 1);
  const col = new Float32Array(list.length * 3);
  const seed = new Float32Array(list.length);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: ctx.mats.uniforms.uTime, uRise: ctx.mats.uniforms.uRise },
    vertexShader: `
      ${RISE_FUNCTION}
      attribute vec3 aColor;
      attribute float aSeed;
      varying vec3 vColor;
      varying float vSeed;
      void main() {
        vColor = aColor;
        vSeed = aSeed;
        vec4 p = modelMatrix * instanceMatrix * vec4( position, 1.0 );
        p.y = riseHeight( p.xyz );
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vColor;
      varying float vSeed;
      void main() {
        float speed = 0.7 + fract( vSeed * 9.7 ) * 3.0;
        float on = step( 0.28, fract( uTime * speed * 0.45 + vSeed * 7.0 ) );
        gl_FragColor = vec4( vColor * ( 0.35 + 0.65 * on ), 1.0 );
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const c = new THREE.Color();
  list.forEach(([x, y, z, nx, nz, w, h, color], i) => {
    q.setFromAxisAngle(up, Math.atan2(nx, nz));
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(w, h, 1));
    mesh.setMatrixAt(i, m);
    c.set(color).toArray(col, i * 3);
    seed[i] = (i * 0.6180339) % 1;
  });
  geo.setAttribute("aColor", new THREE.InstancedBufferAttribute(col, 3));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 1));
  mesh.frustumCulled = false;
  ctx.scene.add(mesh);
}

// Windows of the whole site in one draw call.
export function glazePanes(ctx) {
  const list = ctx.shared.panes;
  const rnd = seeded(5);
  const geo = new THREE.PlaneGeometry(1, 1);
  const seeds = new Float32Array(list.length);
  const mesh = new THREE.InstancedMesh(geo, ctx.mats.panes, list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  list.forEach(([x, y, z, nx, nz, w, h], i) => {
    q.setFromAxisAngle(up, Math.atan2(nx, nz));
    m.compose(p.set(x, y, z), q, s.set(w, h, 1));
    mesh.setMatrixAt(i, m);
    seeds[i] = rnd();
  });
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  mesh.frustumCulled = false;
  ctx.scene.add(mesh);
}

// Rings that travel outwards, drawn on one flat quad.
export function signalRings(ctx, { x, y, z, radius, color, count = 3, speed = 0.35, width = 0.05, strength = 0.9 }) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: ctx.mats.uniforms.uTime,
      uColor: { value: new THREE.Color(color) },
      uPower: { value: strength },
    },
    vertexShader: `
      varying vec2 vP;
      void main() {
        vP = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
      }`,
    fragmentShader: `
      uniform float uTime, uPower;
      uniform vec3 uColor;
      varying vec2 vP;
      void main() {
        float d = length( vP );
        float f = fract( d * ${count.toFixed(1)} - uTime * ${speed.toFixed(2)} );
        float w = ${(width * count).toFixed(3)};
        float aa = fwidth( d ) * ${count.toFixed(1)};
        float ring = smoothstep( 0.0, aa + 0.01, f ) * ( 1.0 - smoothstep( w, w + aa + 0.01, f ) );
        float a = ring * ( 1.0 - smoothstep( 0.55, 1.0, d ) ) * smoothstep( 0.04, 0.12, d ) * uPower;
        if ( a < 0.01 ) discard;
        gl_FragColor = vec4( uColor, a );
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.PlaneGeometry(radius * 2, radius * 2);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = 4;
  ctx.scene.add(mesh);
  return { mesh, power: mat.uniforms.uPower };
}

// Many copies of one small model (trucks, parcels, pulses) that can be moved every frame.
export class Fleet {
  constructor(ctx, draw, count, o = {}) {
    const kit = new Kit({ feet: [], panes: [], trees: [], leds: [] });
    draw(kit);
    this.count = count;
    this.meshes = [];
    const add = (geo, mat) => {
      const m = new THREE.InstancedMesh(geo, mat, count);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      ctx.scene.add(m);
      this.meshes.push(m);
      return m;
    };
    if (kit.solid.i.length) this.solid = add(kit.solid.geometry(), ctx.mats.clay);
    if (kit.live.i.length) this.live = add(kit.live.geometry(), ctx.mats.live);
    if (o.shade) {
      const [w, d] = o.shade;
      const g = new THREE.CircleGeometry(0.5, 18);
      g.rotateX(-Math.PI / 2);
      g.scale(w, 1, d);
      this.shade = new THREE.InstancedMesh(
        g,
        new THREE.MeshBasicMaterial({ color: "#14304a", transparent: true, opacity: 0.2, depthWrite: false }),
        count
      );
      this.shade.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.shade.frustumCulled = false;
      this.shade.renderOrder = 3;
      ctx.scene.add(this.shade);
    }
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.p = new THREE.Vector3();
    this.s = new THREE.Vector3();
    this.up = new THREE.Vector3(0, 1, 0);
    this.color = new THREE.Color();
  }
  set(i, x, y, z, angle = 0, sx = 1, sy = sx, sz = sx) {
    this.q.setFromAxisAngle(this.up, angle);
    this.m.compose(this.p.set(x, y, z), this.q, this.s.set(sx, sy, sz));
    this.meshes.forEach((mesh) => mesh.setMatrixAt(i, this.m));
    if (this.shade) {
      this.m.compose(this.p.set(x, 0.09, z), this.q, this.s.set(sx, 1, sz));
      this.shade.setMatrixAt(i, this.m);
    }
  }
  paint(i, color) {
    this.meshes.forEach((mesh) => mesh.setColorAt(i, this.color.set(color)));
  }
  done() {
    this.meshes.forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
    if (this.shade) this.shade.instanceMatrix.needsUpdate = true;
  }
}

// A group of parts that moves as one piece (lifting roof, crane arm).
export function movable(ctx, draw, o = {}) {
  const kit = new Kit(o.shared || { feet: [], panes: [], trees: [], leds: [] });
  draw(kit);
  const g = ctx.add(kit, o);
  g.children.forEach((c) => (c.receiveShadow = true));
  if (o.shadow === false) g.children.forEach((c) => (c.castShadow = false));
  return g;
}


