import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DATA } from "./data";
import { buildStops, nameOnScreen } from "./world/stops";
import { careerSpans, monthName } from "./world/months";
import SiteMap from "./SiteMap";
import Icon from "./icons";
import "./Portfolio3D.css";

// ══════════════════════════════════════════════════════════
//  PAGE
//  The text is normal HTML and works without 3D. Every part of it carries a
//  data-stop id; while you scroll, the camera moves to the stop with that id.
//  Camera stops: world/stops.js · models: world/districts/ · text: data.js
// ══════════════════════════════════════════════════════════

// Same conditions as in Portfolio3D.css
const STACKED = "(max-aspect-ratio: 1/1), (max-width: 640px) and (min-height: 521px)"; // 3D on top, text below
const SIDEWAYS = "(max-height: 520px) and (min-aspect-ratio: 101/100)"; // phone held sideways
const THEME_KEY = "rr-theme-choice"; // written only when a visitor presses Day or Night; read in public/index.html
const layout = () => (window.matchMedia(STACKED).matches ? "stacked" : window.matchMedia(SIDEWAYS).matches ? "sideways" : "wide");
const readingLine = () => window.innerHeight * (window.matchMedia(STACKED).matches ? 0.68 : 0.5);

// Links of the top bar: a section id, or a full address that opens in a new tab.
const NAV = [
  ["projects", "Projects"],
  [DATA.workSamplesHref, "Work samples"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["education", "Education"],
  ["contact", "Contact"],
];

const career = careerSpans(DATA.experience);

// The places of the 3D model, as shown on the site map and in 3D View.
const PLACES = [
  ...DATA.projects.map((p) => ({ id: p.stop, section: `project-${p.stop}`, sign: p.sign, title: p.name, color: p.color, text: p.model, more: "Read about this project" })),
  { id: "role-0", section: "experience", sign: "Experience", title: "Experience", color: "yellow", text: `One floor for every month of work since ${monthName(career.first)}, ${career.total} so far.`, more: "Read about my experience" },
  { id: "skill-0", section: "skills", sign: "Skills", title: "Skills", color: "blue", text: "One container per skill, one stack per area.", more: "See all skills" },
  { id: "education", section: "education", sign: DATA.education.sign, title: `${DATA.education.degree}, ${DATA.education.field}`, color: DATA.education.color, text: `${DATA.education.model} CGPA ${DATA.education.cgpa} out of 10.`, more: "Read about my education" },
  { id: "certificates", section: "certifications", nav: "education", sign: "Certificates", title: "Certificates", color: "pink", text: `${DATA.certifications.length} certificates, one stone for each in the courtyard.`, more: "See the certificates" },
  { id: "contact", section: "contact", sign: "Contact", title: "Contact", color: "red", text: "Work samples, email, phone, LinkedIn and GitHub in one place.", more: "Get in touch" },
];

const placeOf = (stop) => {
  if (stop.startsWith("role-")) return "role-0";
  if (stop.startsWith("skill-")) return "skill-0";
  return PLACES.some((p) => p.id === stop) ? stop : null;
};
const sectionOf = (stop) => {
  const place = PLACES.find((p) => p.id === placeOf(stop));
  if (!place) return null;
  return place.section.startsWith("project-") ? "projects" : place.nav || place.section;
};

// Keeps names like "SQL Server" on one line.
const solid = (text) => text.replace(/ /g, "\u00a0");

const External = ({ href, children, className }) => (
  <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>
);

export default function Portfolio3D() {
  const root = useRef(null);
  const stage = useRef(null);
  const host = useRef(null);
  const main = useRef(null);
  const heading = useRef(null);
  const world = useRef(null);
  const pins = useRef({});
  const opener = useRef(null);
  const leave = useRef(null);
  const anchors = useRef([]);
  const shape = useRef(null); // layout the page was last measured in
  const spot = useRef(null); // what is being read, so it survives turning the phone
  const { order } = useMemo(() => buildStops(DATA), []);

  const [status, setStatus] = useState("loading"); // loading | ready | off
  const [stop, setStop] = useState("intro");
  const [exploring, setExploring] = useState(false);
  const [visited, setVisited] = useState(null);
  const [menu, setMenu] = useState(false);
  // public/index.html has already picked the theme: night, or what the visitor chose last time
  const [theme, setTheme] = useState(() => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"));
  const calm = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const touch = useMemo(() => window.matchMedia("(pointer: coarse)").matches, []);

  // ── day / night ──
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (world.current) world.current.setTime(theme === "dark" ? "night" : "day");
  }, [theme]);

  const switchTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable */
    }
  };

  // ── how much of the canvas is covered by text ──
  const pads = useCallback((id) => {
    const stacked = window.matchMedia(STACKED).matches;
    const head = 64;
    const text = document.querySelector(".p3d-text");
    const edge = text ? text.getBoundingClientRect().right : 480;
    if (window.matchMedia(SIDEWAYS).matches) {
      if (id === "overview") return { left: 16, right: 16, top: 62, bottom: 14 };
      if (id === "place") return { left: 330, right: 16, top: 52, bottom: 58 };
      return { left: edge + 18, right: 14, top: 56, bottom: 12 };
    }
    if (id === "overview") return stacked ? { left: 10, right: 10, top: 90, bottom: 150 } : { left: 60, right: 60, top: 128, bottom: 104 };
    if (id === "place") return stacked ? { left: 10, right: 10, top: 90, bottom: 270 } : { left: 60, right: 60, top: 90, bottom: 210 };
    const intro = document.querySelector(".p3d-intro");
    if (id === "intro") {
      const box = intro.getBoundingClientRect();
      const side = box.left + parseFloat(getComputedStyle(intro).paddingLeft); // the name lines up with the text below it
      return stacked ? { left: side, right: side, top: head, bottom: 36 } : { left: side, right: side, top: head + 20, bottom: intro.offsetHeight + 62 };
    }
    if (stacked) return { left: 10, right: 10, top: head - 4, bottom: 14 };
    return { left: edge + 44, right: 36, top: head + 14, bottom: 34 };
  }, []);

  // ── the heading sits exactly where the 3D name will appear ──
  const placeHeading = useCallback(() => {
    if (!stage.current || !heading.current) return;
    const { clientWidth: W, clientHeight: H } = stage.current;
    const { left, baseline, capWidth, capHeight, tracking } = nameOnScreen(W, H, pads("intro"));
    const size = capWidth / 0.655; // cap height of Sofia Sans
    Object.assign(heading.current.firstChild.style, {
      fontSize: `${size}px`,
      letterSpacing: `${tracking}px`,
      left: `${left}px`,
      top: `${baseline - size * 0.9}px`, // 0.9 = ascent
      transformOrigin: `0 ${size * 0.9}px`,
      transform: `scaleY(${capHeight / capWidth})`, // seen from slightly above
    });
  }, [pads]);

  // ── scroll position to camera stop ──
  const progress = useCallback(() => {
    const line = window.scrollY + readingLine();
    const list = anchors.current;
    for (let i = 0; i < list.length; i++) {
      const { from, to } = list[i];
      if (line <= to) {
        if (line >= from || i === 0) return i;
        const before = list[i - 1].to;
        return i - 1 + (line - before) / Math.max(1, from - before);
      }
    }
    return list.length - 1;
  }, []);

  const measure = useCallback(() => {
    if (!main.current) return;
    const vh = window.innerHeight;
    anchors.current = order.map((id) => {
      const el = main.current.querySelector(`[data-stop="${id}"]`);
      const r = el.getBoundingClientRect();
      const rest = Math.min(vh * 0.24, r.height * 0.36); // travel time at both ends
      return { from: r.top + window.scrollY + rest, to: r.bottom + window.scrollY - rest };
    });
  }, [order]);

  const follow = useCallback(() => {
    const p = progress();
    const index = Math.round(p);
    if (shape.current === layout()) {
      const { from, to } = anchors.current[index];
      const part = (window.scrollY + readingLine() - from) / (to - from);
      spot.current = { index, part: Math.min(1, Math.max(0, part)), top: window.scrollY < 8 };
    }
    if (world.current) world.current.setProgress(p);
    setStop(order[index]);
  }, [order, progress]);

  useLayoutEffect(() => {
    const update = () => {
      const intro = root.current.querySelector(".p3d-intro");
      root.current.style.setProperty("--intro", `${intro.offsetHeight}px`);
      measure();
      const now = layout();
      if (shape.current && shape.current !== now && spot.current) {
        const { index, part, top } = spot.current;
        const { from, to } = anchors.current[index];
        window.scrollTo({ top: top ? 0 : from + part * (to - from) - readingLine(), behavior: "instant" });
      }
      shape.current = now;
      placeHeading();
      follow();
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(main.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", follow, { passive: true });
    if (document.fonts) document.fonts.ready.then(update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", follow);
    };
  }, [follow, measure, placeHeading]);

  // ── jump to a part of the page: the camera flies there directly ──
  const go = useCallback(
    (id, push = true) => {
      const el = document.getElementById(id);
      if (!el) return;
      setMenu(false);
      if (push) window.history.pushState(null, "", `#${id}`);
      const target = el.matches("[data-stop]") ? el : el.querySelector("[data-stop]");
      const index = target ? order.indexOf(target.dataset.stop) : 0;
      const move = () => {
        el.scrollIntoView({ block: "start", behavior: "instant" });
        if (world.current) world.current.flyTo(index);
        setStop(order[index]);
        el.focus({ preventScroll: true });
      };
      if (calm) {
        move();
        return;
      }
      root.current.classList.add("is-jumping");
      window.setTimeout(() => {
        move();
        window.setTimeout(() => root.current && root.current.classList.remove("is-jumping"), 260);
      }, 160);
    },
    [calm, order]
  );
  const onLink = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(id);
  };

  useEffect(() => {
    const onPop = () => go(window.location.hash.slice(1) || "top", false);
    window.addEventListener("popstate", onPop);
    if (window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1));
      if (el) el.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  // ── 3D View ──
  const explore = useCallback((on) => {
    if (!world.current) return;
    setMenu(false);
    setVisited(null);
    setExploring(on);
    document.documentElement.classList.toggle("p3d-lock", on);
    if (on) {
      window.requestAnimationFrame(() => {
        world.current.refresh(); // the canvas may have changed size
        world.current.explore(true);
        if (leave.current) leave.current.focus();
      });
    } else {
      world.current.explore(false);
      if (opener.current) opener.current.focus();
    }
  }, []);

  const readMore = (section) => {
    explore(false);
    window.requestAnimationFrame(() => go(section));
  };

  const visit = useCallback((id) => {
    setVisited(id);
    if (id) world.current.visit(id);
    else world.current.showAll();
  }, []);

  useEffect(() => {
    if (!exploring) return undefined;
    const keys = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", "+": "in", "=": "in", "-": "out" };
    const onKey = (e) => {
      if (e.key === "Escape") explore(false);
      else if (keys[e.key]) {
        e.preventDefault();
        world.current.nudge(keys[e.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exploring, explore]);

  // ── start the 3D world (loaded separately, so the text is there first) ──
  const picked = useRef(() => {});
  picked.current = (id) => {
    if (exploring) visit(id);
    else {
      const p = PLACES.find((q) => q.id === id);
      if (placeOf(stop) !== id) go(p.section);
    }
  };

  useEffect(() => {
    let cancelled = false;
    let made = null;
    const canvas = document.createElement("canvas");
    const holder = host.current;
    const off = () => {
      if (cancelled) return;
      world.current = null;
      document.documentElement.classList.remove("p3d-lock");
      setExploring(false);
      setStatus("off");
    };
    const wait = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([import("./world"), wait])
      .then(([{ createWorld }]) => {
        if (cancelled) return;
        holder.appendChild(canvas);
        made = createWorld({
          canvas,
          data: DATA,
          time: document.documentElement.getAttribute("data-theme") === "dark" ? "night" : "day",
          calm,
          pads,
          onPick: (id) => picked.current(id),
          onLost: off,
        });
        world.current = made;
        made.setPins(PLACES.map(({ id }) => ({ id, el: pins.current[id] })));
        measure();
        made.setProgress(progress());
        made.settle();
        made.frame(0);
        setStatus("ready");
        made.open(window.scrollY > window.innerHeight * 0.3);
        made.play();
      })
      .catch((error) => {
        console.warn("3D view is not available, showing the plain page.", error);
        off();
      });
    return () => {
      cancelled = true;
      world.current = null;
      if (made) made.dispose();
      canvas.remove();
    };
  }, [calm, measure, pads, progress]);

  const active = sectionOf(stop);
  const shown = PLACES.find((p) => p.id === visited);
  const dark = theme === "dark";

  return (
    <div ref={root} id="top" className="p3d" tabIndex={-1} data-status={status} data-stop-now={stop} data-exploring={exploring || undefined}>
      <a className="p3d-skip" href="#projects" onClick={(e) => onLink(e, "projects")}>Skip to projects</a>

      <header className="p3d-head">
        <a className="p3d-brand" href="#top" onClick={(e) => onLink(e, "top")}>{DATA.name}</a>
        <nav className="p3d-nav" aria-label="Main" data-open={menu || undefined} id="p3d-nav">
          {NAV.map(([id, label]) =>
            id.startsWith("http") ? (
              <External key={id} href={id}>{label}<Icon name="out" /></External>
            ) : (
              <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} onClick={(e) => onLink(e, id)}>{label}</a>
            )
          )}
        </nav>
        <div className="p3d-tools">
          <button type="button" className="p3d-tool" onClick={switchTheme} aria-label={dark ? "Switch to day" : "Switch to night"}>
            <Icon name={dark ? "sun" : "moon"} />
            <span className="p3d-tool-text">{dark ? "Day" : "Night"}</span>
          </button>
          {status !== "off" && (
            <button type="button" ref={opener} className="p3d-tool is-solid" onClick={() => explore(true)} disabled={status !== "ready"}>
              <Icon name="cube" />
              <span>3D View</span>
            </button>
          )}
          <button type="button" className="p3d-tool p3d-menu" aria-expanded={menu} aria-controls="p3d-nav" aria-label="Menu" onClick={() => setMenu(!menu)}>
            <Icon name={menu ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <div className="p3d-stage" ref={stage}>
        <div className="p3d-canvas" ref={host} />
        <h1 className="p3d-name" ref={heading}><span>{DATA.name}</span></h1>
        <div className="p3d-veil is-left" />
        <div className="p3d-veil is-bottom" />

        <div className="p3d-explore" hidden={!exploring} role="dialog" aria-label="3D View">
          {PLACES.map((p) => (
            <button
              key={p.id} type="button" className="p3d-pin"
              ref={(el) => (pins.current[p.id] = el)}
              style={{ "--sign": `var(--c-${p.color})` }}
              aria-pressed={visited === p.id}
              onClick={() => visit(p.id)}
            >
              <span>{p.sign}</span>
            </button>
          ))}
          <button type="button" ref={leave} className="p3d-tool is-solid p3d-leave" onClick={() => explore(false)}>
            <Icon name="close" /><span>Close 3D View</span>
          </button>
          <div className="p3d-dock">
            {shown ? (
              <div className="p3d-card" style={{ "--sign": `var(--c-${shown.color})` }}>
                <h2>{shown.title}</h2>
                <p>{shown.text}</p>
                <div className="p3d-actions">
                  <button type="button" className="p3d-button" onClick={() => readMore(shown.section)}>{shown.more}</button>
                </div>
              </div>
            ) : (
              <p className="p3d-hint">
                {touch
                  ? "Drag to turn, pinch to zoom, move with two fingers. Tap a sign to visit it."
                  : "Drag to turn, scroll to zoom, right-drag to move. Click a sign to visit it."}
              </p>
            )}
            <div className="p3d-controls" role="group" aria-label="Camera">
              <button type="button" onClick={() => world.current.nudge("left")} aria-label="Turn left"><Icon name="left" /></button>
              <button type="button" onClick={() => world.current.nudge("right")} aria-label="Turn right"><Icon name="right" /></button>
              <button type="button" onClick={() => world.current.nudge("in")} aria-label="Zoom in"><Icon name="plus" /></button>
              <button type="button" onClick={() => world.current.nudge("out")} aria-label="Zoom out"><Icon name="minus" /></button>
              <button type="button" className="is-wide" onClick={() => visit(null)}><Icon name="whole" /><span>Whole site</span></button>
            </div>
          </div>
        </div>
      </div>

      <main ref={main} className="p3d-main" inert={exploring ? "" : undefined}>
        <section className="p3d-first" data-stop="intro">
          <div className="p3d-intro">
            <div>
              <p className="p3d-role">{DATA.role}</p>
              <p className="p3d-tagline">{DATA.tagline}</p>
              <p className="p3d-place"><span className="p3d-free">Available for work</span>{DATA.location}</p>
            </div>
            <div className="p3d-actions">
              {status !== "off" && (
                <button type="button" className="p3d-button" onClick={() => explore(true)} disabled={status !== "ready"}>Open 3D View</button>
              )}
              <External className="p3d-button is-quiet" href={DATA.workSamplesHref}>Work samples</External>
              <a className="p3d-button is-quiet" href={`mailto:${DATA.email}`}>Get in touch</a>
              <p className="p3d-cue">Scroll to walk through the site</p>
            </div>
          </div>
        </section>

        <section id="about" className="p3d-part" data-stop="about" tabIndex={-1}>
          <div className="p3d-text">
            <h2>About me</h2>
            <p>{DATA.summary}</p>
            <dl className="p3d-facts">
              {DATA.stats.map((s) => (
                <div key={s.label}><dt>{s.label}</dt><dd>{s.val}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section id="projects" tabIndex={-1} aria-labelledby="projects-title">
          <h2 id="projects-title" className="p3d-sr">Key projects</h2>
          {DATA.projects.map((p) => (
            <article key={p.stop} id={`project-${p.stop}`} className="p3d-part" data-stop={p.stop} tabIndex={-1} style={{ "--sign": `var(--c-${p.color})`, "--on-sign": `var(--on-${p.color})` }}>
              <div className="p3d-text">
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <p className="p3d-stack"><span className="p3d-sr">Built with </span>{p.tags.map(solid).join(", ")}</p>
                <p className="p3d-model"><b>{p.sign}</b>{p.model}</p>
                {(p.live || p.github) && (
                  <div className="p3d-actions">
                    {p.live && <External className="p3d-button" href={p.live}>Open live demo</External>}
                    {p.github && <External className="p3d-button is-quiet" href={p.github}>GitHub</External>}
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>

        <section id="experience" tabIndex={-1} aria-labelledby="experience-title">
          {DATA.experience.map((e, i) => (
            <article key={e.from} className="p3d-part is-short" data-stop={`role-${i}`}>
              <div className="p3d-text">
                {i === 0 && (
                  <>
                    <h2 id="experience-title">Experience</h2>
                    <p className="p3d-model is-plain">
                      The tower has one floor for every month of work since {monthName(career.first)}. Floor {career.total} is being built right now.
                    </p>
                  </>
                )}
                <h3 className="is-small">{e.role}</h3>
                <p className="p3d-where"><b>{e.company}</b>, {e.location}</p>
                <p className="p3d-when">{e.period}, {e.kind.toLowerCase()}</p>
                <ul className="p3d-list">
                  {e.bullets.map((b) => <li key={b} dangerouslySetInnerHTML={{ __html: b }} />)}
                </ul>
              </div>
            </article>
          ))}
        </section>

        <section id="skills" tabIndex={-1} aria-labelledby="skills-title">
          {DATA.skills.map((s, i) => (
            <div key={s.cat} className="p3d-part is-row" data-stop={`skill-${i}`} style={{ "--sign": `var(--c-${s.color})` }}>
              <div className="p3d-text">
                {i === 0 && (
                  <>
                    <h2 id="skills-title">Skills</h2>
                    <p className="p3d-model is-plain">One container per skill, one stack per area. The crane follows you down the list.</p>
                  </>
                )}
                <h3 className="is-small has-sign">{s.cat}</h3>
                <p>{s.items.map(solid).join(", ")}</p>
              </div>
            </div>
          ))}
        </section>

        <section id="education" className="p3d-part" data-stop="education" tabIndex={-1} style={{ "--sign": `var(--c-${DATA.education.color})`, "--on-sign": `var(--on-${DATA.education.color})` }}>
          <div className="p3d-text">
            <h2>Education</h2>
            <h3 className="is-small">{DATA.education.degree}, {DATA.education.field}</h3>
            <p className="p3d-where"><b>{DATA.education.college}</b>, {DATA.education.location}</p>
            <p className="p3d-where"><b>CGPA {DATA.education.cgpa}</b> out of 10</p>
            <p className="p3d-when">{DATA.education.year}</p>
            <p className="p3d-model"><b>{DATA.education.sign}</b>{DATA.education.model}</p>
          </div>
        </section>

        <section id="certifications" className="p3d-part is-top" data-stop="certificates" tabIndex={-1}>
          <div className="p3d-text">
            <h2>Certifications</h2>
            <ul className="p3d-certs">
              {DATA.certifications.map((c) => (
                <li key={c.name}>
                  <h3 className="is-small">{c.name}</h3>
                  <p className="p3d-when">{c.issuer}, {c.date.toLowerCase() === "completed" ? "completed" : c.date}</p>
                  <p>{c.desc}</p>
                  {c.link && <p><External className="p3d-link" href={c.link}>Verify certificate</External></p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="contact" className="p3d-part" data-stop="contact" tabIndex={-1}>
          <div className="p3d-text">
            <h2>Get in touch</h2>
            <p>{DATA.contactNote}</p>
            <dl className="p3d-contact">
              <div><dt>Work samples</dt><dd><External href={DATA.workSamplesHref}>{DATA.workSamples}</External></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${DATA.email}`}>{DATA.email}</a></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${DATA.phone.replace(/-/g, "")}`}>{DATA.phone}</a></dd></div>
              <div><dt>LinkedIn</dt><dd><External href={DATA.linkedinHref}>{DATA.linkedin}</External></dd></div>
              <div><dt>GitHub</dt><dd><External href={DATA.githubHref}>{DATA.github}</External></dd></div>
            </dl>
            <footer className="p3d-foot">© {new Date().getFullYear()} {DATA.name}, {DATA.role}, {DATA.location}</footer>
          </div>
        </section>
      </main>

      {status !== "off" && !exploring && (
        <SiteMap places={PLACES} current={placeOf(stop)} onGo={(e, id) => onLink(e, PLACES.find((p) => p.id === id).section)} />
      )}
    </div>
  );
}
