// Small line icons, drawn on a 20 x 20 grid.
const PATHS = {
  moon: "M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z",
  sun: "M10 6.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2ZM10 1.6v2M10 16.4v2M1.6 10h2M16.4 10h2M4.1 4.1l1.4 1.4M14.5 14.5l1.4 1.4M4.1 15.9l1.4-1.4M14.5 5.5l1.4-1.4",
  close: "M4.5 4.5l11 11M15.5 4.5l-11 11",
  plus: "M10 4v12M4 10h12",
  minus: "M4 10h12",
  left: "M4.2 7.2A6.8 6.8 0 1 1 3.4 12M4 3v4.4h4.4",
  right: "M15.8 7.2A6.8 6.8 0 1 0 16.6 12M16 3v4.4h-4.4",
  cube: "M10 2.2 16.8 6v8L10 17.8 3.2 14V6L10 2.2ZM3.2 6 10 9.8 16.8 6M10 9.8v8",
  menu: "M3 6h14M3 10h14M3 14h14",
  out: "M7 5h8v8M15 5 5 15",
  whole: "M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4",
};

export default function Icon({ name }) {
  return (
    <svg className="p3d-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
