// ─────────────────────────────────────────────────────────────
//  PLAN: the layout of the site in plain numbers. The page (site map, labels)
//  and the 3D code both read it, so this file must not import three.js.
//
//             B.Tech campus (own slab, joined by a bridge)
//                       |
//        x: -92 ........ -40 ........ 44 ........ 92
//   z -66  certificates |   skills yard  |  signal hill
//   z -29  ------------+----------------+------------
//           data centre|  tower + NAME  |  job agent
//   z  18  ------------+----------------+------------
//   z  58   smart city |   waste + VTS  |  devforge
// ─────────────────────────────────────────────────────────────

export const SITE = { x0: -92, x1: 92, z0: -66, z1: 58, roadsX: [-40, 44], roadsZ: [-29, 18], roadW: 5.4 };

// The B.Tech campus stands on its own slab north of the city. The road at x = -40
// runs over a bridge to its gate. `hall` is the centre of the university building.
export const CAMPUS = { x0: -78, x1: -28, z0: -122, z1: -75, road: -40, hall: [-59.5, -108.5] };

// Centre line of the river, from the north edge to the south edge.
export const RIVER_POINTS = [
  [-49, -66], [-47.5, -48], [-50.5, -29], [-51, -12], [-48.5, 4], [-51, 18],
  [-60, 28], [-68.5, 37], [-72, 47], [-71, 58],
];

// The name at the front of the square: capital height, space between letters, thickness,
// left edge and width; `y` is the foot of the letters, `z` their front.
export const NAME = { text: "Rohit Rathaur", cap: 7, gap: 0.1, depth: 1.7, x: -31.2, y: 2.3, z: 12.4, width: 66.4 };

// Everything that can be clicked.
//   at    where the label stands   [x, height, z]
//   area  ground area              [x0, z0, x1, z1]
//   tall  height of the click area
export const PLACES = [
  { id: "dcim", at: [-76, 9, -9], area: [-91, -24, -57, 11], tall: 8 },
  { id: "city", at: [-58, 9, 38], area: [-70, 22, -44, 57.5], tall: 8 },
  { id: "waste", at: [4, 6, 41], area: [-37, 21.5, 41, 50], tall: 7 },
  { id: "devforge", at: [70, 14, 37.4], area: [51, 20.5, 89, 57], tall: 9 },
  { id: "jobagent", at: [69, 7, -8], area: [47, -26, 91.5, 13.5], tall: 5 },
  { id: "role-0", at: [27, 26, -13.4], area: [19.4, -20.6, 36.5, -6.2], tall: 24 },
  { id: "skill-0", at: [2, 24, -51], area: [-35, -56, 39, -47], tall: 18 },
  { id: "certificates", at: [-74, 14, -58], area: [-91, -65, -57, -33], tall: 8 },
  { id: "education", at: [-59.5, 24, -110], area: [-77, -121, -29, -76], tall: 18 },
  { id: "contact", at: [68, 35, -48], area: [51, -62, 88, -34], tall: 14 },
];
