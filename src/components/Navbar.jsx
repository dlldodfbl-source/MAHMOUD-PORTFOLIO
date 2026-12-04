import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

// These are the existing home-page sections. Keep the projects destination
// separate from #work, which belongs to the Services introduction.
const navItems = [
  { id: "home", label: "Home", targets: ["home"] },
  { id: "services", label: "Services", targets: ["services"] },
  { id: "about", label: "About", targets: ["about"] },
  { id: "projects", label: "Projects", targets: ["projects"] },
  { id: "contact", label: "Contact", targets: ["contact"], route: "/contact" },
];

function NavIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h5v-6h4v6h5V9"/></>,
    services: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    about: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></>,
    projects: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 13l-2 2 2 2m8-4 2 2-2 2m-3-5-2 6"/></>,
    contact: <><path d="M20 14a3 3 0 0 1-3 3H9l-5 4v-5a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z"/><path d="M7 8h9M7 12h6"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function findTarget(item) {
  for (const id of item.targets) {
    const node = document.getElementById(id);
    if (node) return node;
  }
  return null;
}

function getActiveSection(pathname, bar) {
  if (/^\/contact\/?$/.test(pathname)) return "contact";
  const readingLine = Math.max((bar?.getBoundingClientRect().bottom || 72) + 16, window.innerHeight * .32);
  return navItems.filter(item => !item.route).map(item => ({ item, node: findTarget(item) }))
    .filter(({ node }) => node)
    .map(({ item, node }) => ({ id: item.id, rect: node.getBoundingClientRect() }))
    .filter(({ rect }) => rect.height > 0 && rect.top <= readingLine && rect.bottom > readingLine)
    .sort((a, b) => b.rect.top - a.rect.top)[0]?.id || null;
}

function Navbar() {
  const [activeSection, setActiveSection] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();
  const [projectsAvailable, setProjectsAvailable] = useState(false);
  const [splashVisible, setSplashVisible] = useState(location.pathname === "/");
  const [showLabels, setShowLabels] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = null;
    const stop = () => { if (timer !== null) clearInterval(timer); timer = null; };
    const configure = () => {
      stop();
      if (media.matches) { setShowLabels(true); return; }
      if (document.hidden) return;
      // Give the entrance room to finish before the first icon-to-label flip.
      setShowLabels(false);
      timer = window.setInterval(() => setShowLabels(previous => !previous), 3200);
    };
    configure();
    media.addEventListener?.("change", configure);
    document.addEventListener("visibilitychange", configure);
    return () => {
      stop();
      media.removeEventListener?.("change", configure);
      document.removeEventListener("visibilitychange", configure);
    };
  }, []);

  useLayoutEffect(() => {
    let frame = null;
    const sync = () => {
      frame = null;
      const splash = Boolean(document.querySelector(".splash"));
      setSplashVisible(splash);
      setProjectsAvailable(Boolean(document.getElementById("projects")));
      const offset = splash ? 0 : Math.ceil(((barRef.current?.offsetTop || 0) + (barRef.current?.offsetHeight || 72)) + 16);
      document.documentElement.style.setProperty("--portfolio-nav-offset", offset + "px");
      setActiveSection(splash ? null : getActiveSection(location.pathname, barRef.current));

    };
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(sync); };
    const selector = ".splash, #home, #services, #about, #projects";
    const observer = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
        node.nodeType === 1 && (node.matches(selector) || node.querySelector(selector))
      ))) schedule();
    });
    observer.observe(document.getElementById("root"), { childList: true, subtree: true });
    // Measure the fixed bar without its entrance transform changing the offset.
    const sizeObserver = new ResizeObserver(schedule);
    if (barRef.current) sizeObserver.observe(barRef.current);
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      sizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  // Only a route/hash change can request navigation. Scroll/resize observers
  // above update the indicator and header offset without scrolling the document.
  useLayoutEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    let frame = null;
    let observer;
    const resolveTarget = () => {
      if (document.querySelector(".splash")) return;
      const target = document.getElementById(id);
      if (!target) return;
      observer?.disconnect();
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
      });
    };
    // Direct links must wait for Home's splash to finish mounting its sections.
    observer = new MutationObserver(resolveTarget);
    observer.observe(document.getElementById("root"), { childList: true, subtree: true, attributes: true, attributeFilter: ["id"] });
    resolveTarget();
    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [location.pathname, location.hash, location.key]);

  useEffect(() => {
    // The splash and Hero previously owned body scrolling; keep it correct on route changes.
    document.body.style.overflow = splashVisible ? "hidden" : "auto";
  }, [splashVisible, location.pathname]);

  const navigateTo = (event, item) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (item.id === "projects" && !projectsAvailable) return;
    if (item.route) {
      if (location.pathname !== item.route) {
        navigate(item.route);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }
    const hash = "#" + item.targets[0];
    if (location.pathname === "/" && location.hash === hash) {
      findTarget(item)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    } else navigate("/" + hash);
  };

  const activeIndex = navItems.findIndex(item => item.id === activeSection);

  return (
    <header className={`new-navbar floating-nav${splashVisible ? " nav-during-splash" : ""}`} ref={barRef} inert={splashVisible}>
      <nav className={`floating-nav-bar${showLabels ? " show-labels" : ""}`} aria-label="Main navigation"
        style={{ "--active-shift": `${Math.max(0, activeIndex) * 100}%` }}>
        <div className={`floating-nav-track${activeIndex < 0 ? " track-hidden" : ""}`} aria-hidden="true">
          <span className="floating-nav-highlight" />
        </div>
        {navItems.map((item, index) => (
          <a key={item.id} href={item.id === "projects" && !projectsAvailable ? undefined : item.route || `/#${item.targets[0]}`}
            role={item.id === "projects" && !projectsAvailable ? "link" : undefined}
            aria-disabled={item.id === "projects" && !projectsAvailable ? true : undefined}
            tabIndex={item.id === "projects" && !projectsAvailable ? -1 : undefined} className={`floating-nav-item${activeSection === item.id ? " is-current" : ""}`}
            aria-label={item.label} aria-current={activeSection === item.id ? (item.id === "contact" ? "page" : "location") : undefined}
            style={{ "--nav-index": index }}
            onClick={event => navigateTo(event, item)}>
            <span className="floating-nav-slot" aria-hidden="true">
              <span className="floating-nav-icon"><NavIcon name={item.id} /></span>
              <span className="floating-nav-label">{item.label}</span>
            </span>
          </a>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
