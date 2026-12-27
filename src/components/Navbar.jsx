import { t, useLanguage } from "../lib/i18n";
import { transitionLanguage } from "../lib/languageTransition";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

const navItems = [
  { id: "home", label: "Home", targets: ["home"] },
  { id: "services", label: "Services", targets: ["services"] },
  { id: "about", label: "About", targets: ["about"] },
  { id: "projects", label: "Projects", targets: ["projects"] },
  { id: "contact", label: "Contact", targets: ["contact"], route: "/contact" },
  { id: "ai", label: "AI Assistant", targets: ["ai"], route: "/ai-assistant" },
];

// Module lifetime = one page load. Route remounts must not reset navigation.
let initialNavbarMounted = false;

function NavIcon({ name }) {
  useLanguage();
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h5v-6h4v6h5V9"/></>,
    services: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    about: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></>,
    projects: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 13l-2 2 2 2m8-4 2 2-2 2m-3-5-2 6"/></>,
    ai: <><rect x="4.5" y="7" width="15" height="12" rx="4"/><path d="M12 7V3m-2 0h4M4.5 12H2m17.5 0H22M9 15.5h6"/><circle cx="9" cy="11.5" r=".9"/><circle cx="15" cy="11.5" r=".9"/></>,
    contact: <><path d="M20 14a3 3 0 0 1-3 3H9l-5 4v-5a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z"/><path d="M7 8h9M7 12h6"/></>,
    language: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{t(paths[name])}</svg>;
}

function findTarget(item) {
  for (const id of item.targets) {
    const node = document.getElementById(id);
    if (node) return node;
  }
  return null;
}

function getActiveSection(pathname, bar) {
  if (/^\/projects\/?$/.test(pathname)) return "projects";
  if (/^\/contact\/?$/.test(pathname)) return "contact";
  if (/^\/ai-assistant\/?$/.test(pathname)) return "ai";
  if (pathname !== "/") return null;
  if (window.scrollY < 20 && document.getElementById("home")) return "home";
  const readingLine = Math.max((bar?.getBoundingClientRect().bottom || 72) + 16, window.innerHeight * .32);
  return navItems.filter(item => !item.route)
    .map(item => ({ item, node: findTarget(item) }))
    .filter(({ node }) => node)
    .map(({ item, node }) => ({ id: item.id, rect: node.getBoundingClientRect() }))
    .filter(({ rect }) => rect.height > 0 && rect.top <= readingLine && rect.bottom > readingLine)
    .sort((a, b) => b.rect.top - a.rect.top)[0]?.id || null;
}

function scrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

function scrollToTarget(target) {
  if (!target) return;
  target.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    block: "start",
  });
}

function Navbar() {
  const language = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("home");
  const [splashVisible, setSplashVisible] = useState(location.pathname === "/");
  const [showLabels, setShowLabels] = useState(false);
  const [languageBusy, setLanguageBusy] = useState(false);
  const barRef = useRef(null);
  const initialHomePending = useRef(!initialNavbarMounted && location.pathname === "/");

  // Disable browser scroll restoration while this global Navbar is mounted.
  useLayoutEffect(() => {
    initialNavbarMounted = true;
    if (!("scrollRestoration" in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = null;
    const stop = () => { if (timer !== null) clearInterval(timer); timer = null; };
    const configure = () => {
      stop();
      if (media.matches) { setShowLabels(true); return; }
      if (document.hidden) return;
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

  // Observers only update UI state and the header offset; never scroll.
  useLayoutEffect(() => {
    let frame = null;
    let offsetDirty = true;
    const sync = () => {
      frame = null;
      const splash = location.pathname === "/" && Boolean(document.querySelector(".splash"));
      setSplashVisible(splash);
      setActiveSection(splash ? null : getActiveSection(location.pathname, barRef.current));
      if (offsetDirty) {
        const offset = splash ? 0 : Math.ceil((barRef.current?.offsetTop || 0) + (barRef.current?.offsetHeight || 72) + 16);
        document.documentElement.style.setProperty("--portfolio-nav-offset", `${offset}px`);
        offsetDirty = false;
      }
    };
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(sync); };
    const root = document.getElementById("root") || document.body;
    const invalidate = () => { offsetDirty = true; schedule(); };
    const observer = new MutationObserver(records => {
      if (records.some(record => record.type === 'attributes' || [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1))) invalidate();
    });
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["id"] });
    const sizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(invalidate) : null;
    if (barRef.current) sizeObserver?.observe(barRef.current);
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", invalidate);
    window.visualViewport?.addEventListener("resize", invalidate);
    return () => {
      observer.disconnect();
      sizeObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", invalidate);
      window.visualViewport?.removeEventListener("resize", invalidate);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [location.pathname]);

  // Retain the existing splash scroll lock; release it when Home is ready.
  useLayoutEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = splashVisible ? "hidden" : "auto";
    return () => { document.body.style.overflow = previous; };
  }, [splashVisible]);

  // The initial page load always opens Hero, even with an old section hash.
  // Later intentional navigation uses the requested section as normal.
  useLayoutEffect(() => {
    if (location.pathname !== "/") {
      initialHomePending.current = false;
      return;
    }
    let frame = null;
    let observer = null;
    let completed = false;
    const root = document.getElementById("root") || document.body;

    const resolveTarget = () => {
      if (completed || frame !== null || document.querySelector(".splash")) return;
      if (!document.getElementById("home")) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (completed || document.querySelector(".splash") || !document.getElementById("home")) return;
        if (initialHomePending.current || !location.hash) {
          completed = true;
          observer?.disconnect();
          initialHomePending.current = false;
          // Unlock before resetting, not after a stale splash state update.
          document.body.style.overflow = "auto";
          scrollToTop();
          setActiveSection("home");
          if (location.hash) navigate("/", { replace: true });
          return;
        }
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch { completed = true; observer?.disconnect(); return; }
        const target = document.getElementById(id);
        if (!target) return;
        completed = true;
        observer?.disconnect();
        scrollToTarget(target);
      });
    };
    observer = new MutationObserver(resolveTarget);
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "id"] });
    resolveTarget();
    return () => {
      completed = true;
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [location.pathname, location.hash, location.key, navigate]);

  const navigateTo = (event, item) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (item.route) {
      if (location.pathname !== item.route) {
        navigate(item.route);
        scrollToTop();
      }
      return;
    }
    const hash = "#" + item.targets[0];
    if (location.pathname === "/" && location.hash === hash) {
      scrollToTarget(findTarget(item));
    } else navigate("/" + hash);
  };

  const activeIndex = navItems.findIndex(item => item.id === activeSection);

  return (
    <header className={`new-navbar floating-nav${splashVisible ? " nav-during-splash" : ""}`} ref={barRef} inert={splashVisible}>
      <nav className={`floating-nav-bar${showLabels ? " show-labels" : ""}`} aria-label={t("Main navigation")}
        style={{
          "--active-shift": `${Math.max(0, activeIndex) * 100}%`,
          gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))`,
        }}>
        <div className={`floating-nav-track${activeIndex < 0 ? " track-hidden" : ""}`} aria-hidden="true">
          <span className="floating-nav-highlight" style={{ width: `${100 / navItems.length}%` }} />
        </div>
        {navItems.map((item, index) => {
          return (
            <a key={item.id} href={item.route || `/#${item.targets[0]}`}
              className={`floating-nav-item${activeSection === item.id ? " is-current" : ""}`}
              aria-label={t(item.label)} aria-current={activeSection === item.id ? (item.route ? "page" : "location") : undefined}
              style={{ "--nav-index": index }} onClick={event => navigateTo(event, item)}>
              <span className="floating-nav-slot" aria-hidden="true">
                <span className="floating-nav-icon"><NavIcon name={item.id} /></span>
                <span className="floating-nav-label" style={item.id === "ai" ? { whiteSpace: "normal", textAlign: "center", lineHeight: 1.05 } : undefined}>{t(item.label)}</span>
              </span>
            </a>
          );
        })}
      </nav>
      <div className="language-toggle" dir="ltr">
        <button type="button" lang={language === 'ar' ? 'en' : 'ar'}
          aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          aria-describedby="language-tooltip" disabled={languageBusy} aria-busy={languageBusy}
          onClick={async event => {
            setLanguageBusy(true);
            try { await transitionLanguage(language === 'ar' ? 'en' : 'ar', event.currentTarget); }
            finally { setLanguageBusy(false); }
          }}>
          <NavIcon name="language" />
        </button>
        <span id="language-tooltip" role="tooltip">{language === 'ar' ? 'English' : 'العربية'}</span>
      </div>
    </header>
  );
}

export default Navbar;
