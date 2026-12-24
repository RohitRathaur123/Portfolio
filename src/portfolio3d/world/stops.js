import { NAME } from "./plan";
// ─────────────────────────────────────────────────────────────
//  STOPS: where the camera stands for each part of the page.
//    at     point it looks at [x, y, z]
//    yaw    turn around that point in degrees (0 = from the front)
//    pitch  height angle in degrees (90 = straight down)
//    w, h   how much of the site must fit in the free part of the screen;
//           the distance is worked out from this, so it fits every screen size
//  The page uses the same ids in data-stop="...".
// ─────────────────────────────────────────────────────────────

export const FOV = 28;

const FIXED = {
  // "intro" is worked out from the free space, see introStop()
  about: { at: [5, 8, 3], yaw: 24, pitch: 19, w: 70, h: 40 },

  dcim: { at: [-73, 4.6, -6], yaw: 24, pitch: 35, w: 40, h: 33 },
  city: { at: [-62, 2, 41.5], yaw: 24, pitch: 29, w: 39, h: 27 },
  waste: { at: [-6, 1, 38], yaw: 20, pitch: 34, w: 46, h: 30 },
  devforge: { at: [70, 1.5, 39.5], yaw: -16, pitch: 40, w: 42, h: 36 },
  jobagent: { at: [67.5, 1.5, -4], yaw: 14, pitch: 38, w: 46, h: 34 },

  certificates: { at: [-74, 3, -45.5], yaw: 21, pitch: 24, w: 34, h: 21 },
  education: { at: [-56, 5.4, -98.2], yaw: 14, pitch: 24, w: 41, h: 37.5 },
  contact: { at: [24, 4, -16], yaw: -24, pitch: 27, w: 122, h: 72 },

  // the view that opens with "3D View"
  overview: { at: [0, 0, -2], yaw: -26, pitch: 37, w: 200, h: 112 },
  "overview:tall": { at: [0, 0, -28], yaw: -8, pitch: 50, w: 206, h: 160 }, // portrait screens: all signs fit
  "view:education": { at: [-57, 8.7, -99.4], yaw: 34, pitch: 28, w: 49, h: 37 }, // the whole campus with its sign
  "view:certificates": { at: [-74, 2.5, -47], yaw: 19, pitch: 37, w: 38, h: 25 }, // high enough to look over the lifted roof of the data centre
  // wider views for places that have several stops on the page
  "view:skill-0": { at: [2, 9, -50], yaw: -23, pitch: 22, w: 80, h: 34 },
  "view:role-0": { at: [28, 13, -13], yaw: -20, pitch: 22, w: 40, h: 36 },
  "view:contact": { at: [68, 13, -46], yaw: -16, pitch: 17, w: 48, h: 44 },
};

export const stackX = (i, n) => 2 + (i - (n - 1) / 2) * Math.min(10.1, 72 / n);

// All stops, in the order of the page.
export function buildStops(data) {
  const stops = { ...FIXED };
  const roles = data.experience.length;
  data.experience.forEach((_, i) => {
    // Newest job on top. The lower the floor, the steeper the camera has to look.
    const t = roles > 1 ? i / (roles - 1) : 0;
    stops[`role-${i}`] = { at: [28, 20 * (1 - t) + 4 * t, -13 + t], yaw: -20 + t * 50, pitch: 17 + t * t * 21, w: 24, h: 20 };
  });
  const n = data.skills.length;
  data.skills.forEach((s, i) => {
    // Seen from the left: the tower stands in front of the last stacks, the campus behind the first ones.
    const yaw = n > 1 ? -8 - (i / (n - 1)) * 30 : 0;
    stops[`skill-${i}`] = { at: [stackX(i, n), Math.max(7, s.items.length * 1.13 + 0.6), -49], yaw, pitch: 15, w: 25, h: 21 };
  });
  const order = [
    "intro", "about",
    ...data.projects.map((p) => p.stop),
    ...data.experience.map((_, i) => `role-${i}`),
    ...data.skills.map((_, i) => `skill-${i}`),
    "education", "certificates", "contact",
  ];
  return { stops, order };
}

// Camera pose for a stop on a canvas of W x H, `pad` = part of it covered by text.
export function poseOf(stop, W, H, pad) {
  const rad = Math.PI / 180;
  const freeW = Math.max(120, W - pad.left - pad.right);
  const freeH = Math.max(110, H - pad.top - pad.bottom);
  const perUnit = Math.min(freeW / stop.w, freeH / stop.h);
  return {
    x: stop.at[0], y: stop.at[1], z: stop.at[2],
    yaw: stop.yaw * rad, pitch: stop.pitch * rad,
    dist: H / (2 * Math.tan((FOV / 2) * rad) * perUnit),
    ox: pad.left + freeW / 2 - W / 2,
    oy: pad.top + freeH / 2 - H / 2,
  };
}

// The first view looks straight at the name. Its left edge lines up with the text of the page and
// its foot stands on the lower edge of the free space; above it there is room for the city.
// Tall windows look down more steeply and show more of the ground.
export function introStop(W, H, pad) {
  const freeW = Math.max(120, W - pad.left - pad.right);
  const freeH = Math.max(110, H - pad.top - pad.bottom);
  const unit = Math.min(freeW / NAME.width, freeH / 35); // pixels per unit at the name
  const pitch = Math.min(30, Math.max(15, 15 + (2.2 - freeW / freeH) * 13));
  const sin = Math.sin((pitch * Math.PI) / 180);
  const cos = Math.cos((pitch * Math.PI) / 180);
  const far = H / (2 * Math.tan((FOV * Math.PI) / 360)) / unit; // distance to the name
  const up = freeH / 2 / unit / cos; // the camera aims this much above the foot of the name
  const near = (far - (up - NAME.cap / 2) * sin) / far;
  return {
    at: [NAME.x + 0.7 + freeW / unit / 2, NAME.y + up, NAME.z], // 0.7 = blank space in front of the R
    yaw: 0, pitch, w: (freeW / unit) * near, h: (freeH / unit) * near,
  };
}

// Where the name stands on that view. The page prints it in exactly this place until the 3D is there.
export function nameOnScreen(W, H, pad) {
  const p = poseOf(introStop(W, H, pad), W, H, pad);
  const f = H / (2 * Math.tan((FOV * Math.PI) / 360));
  const s = Math.sin(p.pitch);
  const c = Math.cos(p.pitch);
  const at = (x, y) => {
    const depth = p.dist - (y - p.y) * s;
    return [W / 2 + p.ox + ((x - p.x) / depth) * f, H / 2 + p.oy - (((y - p.y) * c) / depth) * f];
  };
  const [left, foot] = at(NAME.x, NAME.y);
  const [, head] = at(NAME.x, NAME.y + NAME.cap);
  const [l] = at(NAME.x, NAME.y + NAME.cap / 2);
  const [r] = at(NAME.x + NAME.width, NAME.y + NAME.cap / 2);
  const unit = (r - l) / NAME.width;
  return { left: (left + l) / 2, baseline: foot, capWidth: NAME.cap * unit, capHeight: foot - head, tracking: NAME.gap * unit };
}
