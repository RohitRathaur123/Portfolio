import * as THREE from "three";
import { createMaterials } from "./materials";
import { TIMES } from "./palette";
import { buildSite, finishShared } from "./site";
import { CAMPUS, PLACES, SITE } from "./plan";
import { buildStops, introStop, poseOf, FOV } from "./stops";
import { lightLeds } from "./live";
import { DISTRICTS } from "./districts";

// ─────────────────────────────────────────────────────────────
//  WORLD: renderer, light, camera and input.
//  The page only talks to the object returned by createWorld().
// ─────────────────────────────────────────────────────────────

const RAD = Math.PI / 180;
const TAN = Math.tan((FOV / 2) * RAD);
const KEYS = ["x", "y", "z", "yaw", "pitch", "dist", "ox", "oy"];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

// canvas   the canvas to draw on
// data     the content of data.js
// time     "day" or "night"
// calm     true when the visitor prefers reduced motion: no flights, no moving parts
// pads     (stopId) => { left, top, right, bottom }: pixels covered by text
export function createWorld({ canvas, data, time = "day", calm = false, pads, onPick, onLost }) {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0); // the page colour is the sky
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // nothing that moves throws a shadow, so they are drawn once

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 2, 1200);
  const mats = createMaterials();

  // ── light ──
  const hemi = new THREE.HemisphereLight("#fff", "#fff", 2);
  const sun = new THREE.DirectionalLight("#fff", 2);
  sun.position.set(-92, 118, 58);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(coarse ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -128, right: 104, top: 74, bottom: -74, near: 20, far: 330 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 2.2;
  scene.add(hemi, sun, sun.target);

  // ── build ──
  let shadowsDue = 2;
  const updaters = [];
  const ctx = {
    scene, mats, data, calm,
    shared: { feet: [], panes: [], trees: [], leds: [] },
    textures: [],
    shades: [], // contact shading of each slab
    heights: {}, // camera heights that depend on the data (floors of the tower)
    onUpdate: (fn) => updaters.push(fn),
    add(kit, o = {}) {
      const g = kit.build(mats, o.solid);
      scene.add(g);
      return g;
    },
  };
  buildSite(ctx);
  DISTRICTS.forEach((build) => build(ctx));
  lightLeds(ctx);
  finishShared(ctx);

  const { stops, order } = buildStops(data);
  Object.entries(ctx.heights).forEach(([id, y]) => {
    if (stops[id]) stops[id] = { ...stops[id], at: [stops[id].at[0], y, stops[id].at[2]] };
  });

  // ── day / night ──
  const look = {};
  let timeNow = time;
  let timeFrom = TIMES[time];
  let timeT = 1;
  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const applyLook = (a, b, t) => {
    const color = (target, key) => target.copy(cA.set(a[key])).lerp(cB.set(b[key]), t);
    color(hemi.color, "sky");
    color(hemi.groundColor, "ground");
    color(sun.color, "sun");
    color(mats.ink.color, "ink");
    color(mats.sign.color, "letters");
    ["hemi", "sunPower", "shadow", "inkOpacity", "aoOpacity", "night"].forEach((k) => (look[k] = mix(a[k], b[k], t)));
    hemi.intensity = look.hemi;
    sun.intensity = look.sunPower;
    mats.ink.opacity = look.inkOpacity;
    mats.room.emissiveIntensity = look.night * 0.55;
    ctx.shades.forEach((m) => {
      color(m.color, "ao");
      m.opacity = look.aoOpacity;
    });
    mats.uniforms.uNight.value = look.night;
  };
  applyLook(timeFrom, TIMES[time], 1);

  // ── camera ──
  let W = 1;
  let H = 1;
  let poses = [];
  let overview = null;
  let progress = 0; // 0 = first stop, 1 = second stop, 1.5 = half way to the third
  let mode = "tour"; // "tour" follows the page, "explore" follows the visitor
  let free = null; // camera in explore mode
  let visited = null; // place picked in explore mode
  let flight = null; // direct flight after a click
  const goal = {};
  const now = {};
  const peek = { yaw: 0, pitch: 0 }; // small look-around added by the visitor
  const peekGoal = { yaw: 0, pitch: 0 };

  const between = (a, b, t, out) => {
    KEYS.forEach((k) => (out[k] = mix(a[k], b[k], t)));
    // Rise in the middle of a long flight so the camera never cuts through buildings.
    const hop = Math.sin(t * Math.PI) * clamp((Math.hypot(b.x - a.x, b.z - a.z) - 14) / 60, 0, 1);
    out.dist *= 1 + hop * 0.5;
    out.pitch = mix(out.pitch, 50 * RAD, hop * 0.75);
    return out;
  };
  const poseAt = (p, out) => {
    const i = clamp(Math.floor(p), 0, poses.length - 1);
    const j = Math.min(i + 1, poses.length - 1);
    return between(poses[i], poses[j], ease(clamp(p - i, 0, 1)), out);
  };
  const fly = (target) => {
    peekGoal.yaw = peekGoal.pitch = 0;
    if (calm) {
      flight = null;
      Object.assign(now, target);
      return;
    }
    // take the short way round
    now.yaw -= Math.round((now.yaw - target.yaw) / (2 * Math.PI)) * 2 * Math.PI;
    const far = Math.hypot(target.x - now.x, target.z - now.z);
    flight = { from: { ...now }, to: { ...target }, t: 0, time: clamp(1 + far / 95, 1.1, 2.3) };
  };

  const place = () => {
    const yaw = now.yaw + peek.yaw;
    const pitch = clamp(now.pitch + peek.pitch, 4 * RAD, 89.5 * RAD);
    const c = Math.cos(pitch) * now.dist;
    camera.position.set(now.x + Math.sin(yaw) * c, now.y + Math.sin(pitch) * now.dist, now.z + Math.cos(yaw) * c);
    camera.lookAt(now.x, now.y, now.z);
    camera.setViewOffset(W, H, -now.ox, -now.oy, W, H);
  };

  // ── speed guard: lower the resolution before the animation gets choppy ──
  let ratio = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
  let slow = 0.016;
  let counted = 0;
  const watchSpeed = (dt) => {
    counted++;
    if (counted < 60) return;
    slow = slow * 0.95 + dt * 0.05;
    if (slow > 0.037 && ratio > 0.75) {
      ratio = Math.max(0.75, ratio * 0.8);
      counted = 0;
      slow = 0.016;
      resize();
    }
  };

  const resize = () => {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    camera.aspect = W / H;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    poses = order.map((id) => poseOf(id === "intro" ? introStop(W, H, pads(id)) : stops[id], W, H, pads(id)));
    overview = poseOf(W < H ? stops["overview:tall"] : stops.overview, W, H, pads("overview"));
    if (mode === "explore" && free) Object.assign(free, { ox: overview.ox, oy: overview.oy });
    if (now.dist) {
      poseAt(progress, goal);
      if (mode === "tour" && !flight) Object.assign(now, goal);
      frame(0);
    }
  };

  // ── labels in 3D View ──
  let pins = [];
  const v = new THREE.Vector3();
  const placePins = () => {
    pins.forEach(({ el, at }) => {
      v.set(at[0], at[1], at[2]).project(camera);
      const seen = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      el.style.visibility = seen ? "visible" : "hidden";
      if (seen) el.style.transform = `translate3d(${((v.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * H).toFixed(1)}px,0)`;
    });
  };

  // ── clicking on a place ──
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targets = PLACES.map(({ id, area: [x0, z0, x1, z1], tall }) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, tall, z1 - z0));
    m.position.set((x0 + x1) / 2, tall / 2, (z0 + z1) / 2);
    m.updateMatrixWorld();
    m.userData.id = id;
    return m;
  });
  const placeUnder = (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? hit.object.userData.id : null;
  };

  // ── one frame ──
  const opening = { on: false, t: 0, rise: 0 };
  let clock = 0;

  const frame = (dt) => {
    clock += calm ? 0 : dt;
    mats.uniforms.uTime.value = clock;

    // Opening: the city rises out of its floor plan behind the name.
    if (opening.on) {
      opening.t += dt;
      opening.rise = clamp((opening.t - 0.3) / 2.5, 0, 1);
      if (opening.t > 3) opening.on = false;
    }
    mats.uniforms.uRise.value = opening.rise;
    sun.shadow.intensity = look.shadow * clamp((opening.rise - 0.8) / 0.2, 0, 1);

    if (timeT < 1) {
      timeT = calm ? 1 : Math.min(1, timeT + dt / 0.9);
      applyLook(timeFrom, TIMES[timeNow], ease(timeT));
    }

    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.time);
      between(flight.from, flight.to, ease(flight.t), now);
      if (flight.t >= 1) flight = null;
    } else {
      if (mode === "tour") poseAt(progress, goal);
      else Object.assign(goal, free);
      const k = calm ? 1 : 1 - Math.exp(-dt * (mode === "tour" ? 5.2 : 9));
      KEYS.forEach((key) => (now[key] += (goal[key] - now[key]) * k));
    }
    const kp = calm ? 1 : 1 - Math.exp(-dt * 6);
    peek.yaw += (peekGoal.yaw - peek.yaw) * kp;
    peek.pitch += (peekGoal.pitch - peek.pitch) * kp;
    place();

    const here = order[clamp(Math.round(progress), 0, order.length - 1)];
    updaters.forEach((fn) => fn(clock, calm ? 0 : dt, here, mode, mode === "explore" ? visited : here));

    if (shadowsDue > 0) {
      renderer.shadowMap.needsUpdate = true;
      shadowsDue--;
    }
    renderer.render(scene, camera);
    if (mode === "explore") placePins();
  };

  let last = 0;
  let raf = 0;
  const loop = (ms) => {
    raf = requestAnimationFrame(loop);
    const raw = (ms - last) / 1000;
    last = ms;
    frame(clamp(raw, 0, 0.05));
    if (raw < 0.25) watchSpeed(raw);
  };
  const play = () => {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const onVisible = () => (document.hidden ? cancelAnimationFrame(raf) : play());

  // ── pointer input ──
  const pointers = new Map();
  let drag = null;
  const limit = () => {
    free.pitch = clamp(free.pitch, 7 * RAD, 88 * RAD);
    free.dist = clamp(free.dist, 26, overview.dist * 1.4);
    free.x = clamp(free.x, SITE.x0, SITE.x1);
    free.z = clamp(free.z, CAMPUS.z0, SITE.z1);
  };
  const grab = () => {
    if (flight) {
      flight = null;
      free = { ...now };
    }
  };
  const pan = (dx, dy) => {
    const unit = (2 * TAN * free.dist) / H;
    const s = Math.sin(free.yaw);
    const c = Math.cos(free.yaw);
    const ahead = dy / Math.max(0.35, Math.sin(free.pitch));
    free.x -= (dx * c + ahead * s) * unit;
    free.z -= (-dx * s + ahead * c) * unit;
  };
  const onDown = (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag = { moved: 0, pan: e.button === 2 || e.shiftKey, gap: 0 };
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* the pointer is already gone */
    }
    if (mode === "explore") grab();
  };
  const onMove = (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) {
      if (e.pointerType !== "mouse") return;
      const over = placeUnder(e);
      canvas.style.cursor = over && over !== order[Math.round(progress)] ? "pointer" : "";
      if (mode === "tour" && !calm) {
        peekGoal.yaw = (e.clientX / W - 0.5) * -0.05;
        peekGoal.pitch = (e.clientY / H - 0.5) * 0.03;
      }
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (!drag) return;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 6) canvas.style.cursor = "grabbing";
    if (mode === "tour") {
      peekGoal.yaw = clamp(peekGoal.yaw - dx * 0.005, -0.8, 0.8);
      if (e.pointerType === "mouse") peekGoal.pitch = clamp(peekGoal.pitch + dy * 0.003, -0.2, 0.4);
      return;
    }
    if (pointers.size > 1) {
      const [a, b] = [...pointers.values()];
      const gap = Math.hypot(a.x - b.x, a.y - b.y);
      if (drag.gap) free.dist *= drag.gap / gap;
      drag.gap = gap;
      pan(dx / 2, dy / 2);
    } else if (drag.pan) {
      pan(dx, dy);
    } else {
      free.yaw -= dx * 0.0052;
      free.pitch += dy * 0.0042;
    }
    limit();
  };
  const onUp = (e) => {
    const was = drag;
    pointers.delete(e.pointerId);
    if (pointers.size) {
      drag.gap = 0;
      return;
    }
    drag = null;
    canvas.style.cursor = "";
    if (e.type === "pointerup" && was && was.moved < 7 && !was.pan) {
      const id = placeUnder(e);
      if (id && onPick) onPick(id);
    }
  };
  const onWheel = (e) => {
    if (mode !== "explore") return;
    e.preventDefault();
    grab();
    free.dist *= Math.exp(clamp(e.deltaY, -160, 160) * 0.0016);
    limit();
  };
  const onMenu = (e) => mode === "explore" && e.preventDefault();
  const onContextLost = (e) => {
    e.preventDefault();
    if (onLost) onLost();
  };
  const events = [
    ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onUp],
    ["wheel", onWheel, { passive: false }], ["contextmenu", onMenu], ["webglcontextlost", onContextLost],
  ];
  events.forEach(([name, fn, o]) => canvas.addEventListener(name, fn, o));
  document.addEventListener("visibilitychange", onVisible);
  const watcher = new ResizeObserver(() => {
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
  });

  resize();
  poseAt(0, goal);
  Object.assign(now, goal);
  watcher.observe(canvas);

  return {
    order,
    frame, // draws a single frame, used by tests
    play,
    // Start the opening, or skip it when the page was opened further down.
    open(skip) {
      if (skip || calm) opening.rise = 1;
      else opening.on = true;
    },
    setProgress(p) {
      const next = clamp(p, 0, order.length - 1);
      if (Math.round(next) !== Math.round(progress)) peekGoal.yaw = peekGoal.pitch = 0;
      if (flight && mode === "tour" && Math.abs(next - progress) > 0.3) flight = null;
      progress = next;
    },
    // Direct flight to a stop, without passing everything in between.
    flyTo(p) {
      progress = clamp(p, 0, order.length - 1);
      if (mode === "tour") fly(poseAt(progress, {}));
    },
    settle() {
      flight = null;
      Object.assign(now, mode === "tour" ? poseAt(progress, goal) : free);
    },
    refresh: resize,
    setTime(name) {
      if (name === timeNow) return;
      timeFrom = TIMES[timeNow];
      timeNow = name;
      timeT = 0;
    },
    explore(on) {
      mode = on ? "explore" : "tour";
      if (on) {
        now.yaw += peek.yaw;
        peek.yaw = 0;
        visited = null;
        free = { ...overview };
        fly(free);
      } else fly(poseAt(progress, {}));
    },
    visit(id) {
      visited = id;
      free = poseOf(stops[`view:${id}`] || stops[id] || stops.overview, W, H, pads("place"));
      fly(free);
    },
    showAll() {
      visited = null;
      free = { ...overview };
      fly(free);
    },
    nudge(kind) {
      grab();
      if (kind === "in") free.dist *= 0.76;
      if (kind === "out") free.dist *= 1.3;
      if (kind === "left") free.yaw += 0.4;
      if (kind === "right") free.yaw -= 0.4;
      if (kind === "up") free.pitch += 0.15;
      if (kind === "down") free.pitch -= 0.15;
      limit();
    },
    setPins(list) {
      pins = list.map(({ id, el }) => ({ el, at: PLACES.find((p) => p.id === id).at }));
    },
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, ratio }),
    dispose() {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      events.forEach(([name, fn, o]) => canvas.removeEventListener(name, fn, o));
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      ctx.textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
