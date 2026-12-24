import { CAMPUS, NAME, PLACES, RIVER_POINTS, SITE } from "./world/plan";

const river = RIVER_POINTS.map(([x, z], i) => {
  if (i === 0) return `M${x} ${z}`;
  const [px, pz] = RIVER_POINTS[i - 1];
  return `Q${px} ${pz} ${(px + x) / 2} ${(pz + z) / 2}`;
}).join(" ") + ` L${RIVER_POINTS[RIVER_POINTS.length - 1].join(" ")}`;

// Plan of the site: shows where the camera is and jumps to any place.
export default function SiteMap({ places, current, onGo }) {
  const { x0, x1, z0, z1, roadsX, roadsZ } = SITE;
  const here = places.find((p) => p.id === current);
  return (
    <nav className="p3d-map" aria-label="Site map">
      <svg viewBox={`${x0 - 2} ${CAMPUS.z0 - 2} ${x1 - x0 + 4} ${z1 - CAMPUS.z0 + 4}`} role="group" aria-label="Places on the site">
        <rect className="p3d-map-base" x={x0} y={z0} width={x1 - x0} height={z1 - z0} rx="5" />
        <rect className="p3d-map-base" x={CAMPUS.x0} y={CAMPUS.z0} width={CAMPUS.x1 - CAMPUS.x0} height={CAMPUS.z1 - CAMPUS.z0} rx="4" />
        <g className="p3d-map-road">
          <path d={`M${CAMPUS.road} ${CAMPUS.z1 - 2}V${z0}`} />
          {roadsZ.map((z) => <path key={z} d={`M${x0} ${z}H${x1}`} />)}
          {roadsX.map((x) => <path key={x} d={`M${x} ${z0}V${z1}`} />)}
        </g>
        <path className="p3d-map-river" d={river} />
        <rect className="p3d-map-name" x={NAME.x} y={NAME.z - 4.4} width={NAME.width} height="4.4" />
        {PLACES.map(({ id, area: [ax, az, bx, bz] }) => {
          const p = places.find((q) => q.id === id);
          return (
            <a
              key={id}
              href={`#${p.section}`}
              className="p3d-map-place"
              style={{ "--sign": `var(--c-${p.color})` }}
              aria-current={current === id ? "location" : undefined}
              aria-label={p.title}
              onClick={(e) => onGo(e, id)}
            >
              <title>{p.title}</title>
              <rect x={ax} y={az} width={bx - ax} height={bz - az} rx="2" />
            </a>
          );
        })}
      </svg>
      <p className="p3d-map-label">{here ? here.sign : "Rohit Rathaur"}</p>
    </nav>
  );
}
