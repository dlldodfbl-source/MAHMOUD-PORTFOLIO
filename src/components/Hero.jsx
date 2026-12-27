import { publicT as t, useLanguage } from "../lib/i18n";
import { memo, useEffect, useRef, useState } from "react";
import "../styles/Hero.css";

const HOVER_DELAY = 240;
const LEAVE_DELAY = 420;
const usesTap = () => window.matchMedia("(max-width: 680px), (hover: none)").matches;

const services = [
  {
    key: "websites",
    name: "Websites",
    icon: "website",
    subtitle: "Responsive websites for businesses, brands and individuals.",
    title: ["WEBSITES"],
    description:
      "I design and develop responsive websites for businesses, brands and individuals.",
  },
  {
    key: "dashboards",
    name: "Admin Dashboards",
    icon: "dashboard",
    subtitle: "Dashboards for managing your daily work.",
    title: ["ADMIN", "DASHBOARDS"],
    description:
      "I build dashboards to manage products, orders, users and daily operations.",
  },
];

function Icon({ name, ...props }) {
  useLanguage();
  const paths = {
    website: (
      <>
        <rect x="2.5" y="4" width="19" height="16" rx="3" />
        <path d="M2.5 8.5h19M6 6.3h.01M9 6.3h.01M8.5 12l-3 2.5 3 2.5m7-5 3 2.5-3 2.5m-2-6-3 7" />
      </>
    ),
    dashboard: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <path d="M14 20v-4m3 4v-7m3 7v-5" />
      </>
    ),
    folder: <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
    expand: (
      <>
        <path d="M5 12h14" />
        <path className="hero-plus-vertical" d="M12 5v14" />
      </>
    ),
    projects: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M4 10h16M10 10v10" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    mouse: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="5" />
        <path d="M12 6v4" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {t(paths[name])}
    </svg>
  );
}

const svgAsset = (art) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180"><defs>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#EDF2F4"/><stop offset=".25" stop-color="#8C9DA8"/><stop offset=".56" stop-color="#191F25"/><stop offset=".82" stop-color="#B4D6DC"/><stop offset="1" stop-color="#3B4B55"/></linearGradient>
    <linearGradient id="dark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3B4B55"/><stop offset="1" stop-color="#0B0E11"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#EDF2F4" stop-opacity=".32"/><stop offset=".55" stop-color="#B4D6DC" stop-opacity=".08"/><stop offset="1" stop-color="#EDF2F4" stop-opacity=".2"/></linearGradient>
    </defs>${art}</svg>`
)}`;

const glass = `<path d="M28 98 220 37 373 87 181 150 28 98Z" fill="url(#glass)" stroke="#B4D6DC" stroke-width="1.6"/><path d="M28 98v8l153 52 192-63v-8l-192 63Z" fill="url(#metal)" stroke="#B4D6DC" stroke-opacity=".7"/><path d="m47 98 173-55 136 45" fill="none" stroke="#EDF2F4" stroke-opacity=".5"/>`;

const stackLayers = [
  { key: "base", order: 0, src: svgAsset(`<path d="M24 90 219 29 379 81 184 144 24 90Z" fill="url(#metal)" stroke="#B4D6DC"/><path d="M24 90v23l160 53 195-63V81l-195 63Z" fill="url(#dark)" stroke="#3B4B55"/><path d="m43 102 141 47 173-55" fill="none" stroke="#EDF2F4" stroke-width="2"/>`) },
  { key: "database", order: 1, src: svgAsset(`<g transform="translate(200 0)">${[116,83,50].map(y => `<path d="M-66 ${y}v24a66 23 0 0 0 132 0v-24" fill="url(#metal)" stroke="#8C9DA8"/><ellipse cy="${y}" rx="66" ry="23" fill="url(#dark)" stroke="#EDF2F4" stroke-width="1.4"/>`).join("")}<ellipse cy="50" rx="47" ry="14" fill="none" stroke="#8C9DA8" stroke-opacity=".6"/></g>`) },
  { key: "glass-lower", order: 2, src: svgAsset(glass) },
  { key: "server", order: 3, src: svgAsset(`<path d="M66 53 220 7 339 45 184 93 66 53Z" fill="url(#metal)" stroke="#EDF2F4"/><path d="M66 53v60l118 43V93Z" fill="url(#dark)" stroke="#3B4B55"/><path d="M184 93 339 45v62l-155 49Z" fill="#191F25" stroke="#8C9DA8"/><g stroke="#B4D6DC" stroke-width="3">${[0,1,2].map(i => `<path d="m81 ${72 + i * 13} 86 29"/>`).join("")}</g><path d="m243 96-12 13 12 5m29-27 12 5-12 13m-9-20-9 31" fill="none" stroke="#B4D6DC" stroke-width="3" stroke-linecap="round"/>`) },
  { key: "glass-upper", order: 4, src: svgAsset(glass) },
  { key: "screen", order: 5, src: svgAsset(`<path d="M67 45 310 5q9-2 9 8v111L76 167q-9 1-9-9Z" fill="url(#metal)" stroke="#EDF2F4" stroke-width="2"/><path d="M78 51 308 13v108L78 159Z" fill="#0B0E11" stroke="#3B4B55"/><path d="m78 68 230-38" stroke="#3B4B55"/><g fill="#B4D6DC"><circle cx="88" cy="58" r="2"/><circle cx="96" cy="57" r="2"/><circle cx="104" cy="55" r="2"/></g><path d="m94 82 77-13v64l-77 13Z" fill="#191F25"/><path d="m183 67 109-18v65l-109 18Z" fill="#3B4B55"/><path d="m189 115 27-31 19 12 23-36 27 39Z" fill="#B4D6DC"/><path d="m104 92 51-9m-51 21 39-7m-39 20 47-8" stroke="#EDF2F4" stroke-width="3" stroke-linecap="round"/>`) },
];

const annotations = [
  { key: "ui", title: "UI / UX", detail: "User Experience" },
  { key: "logic", title: "System Logic", detail: "How it works" },
  { key: "data", title: "Database", detail: "Data Management" },
];

const HeroStack = memo(function HeroStack() {
  useLanguage();
  return (
    <section className="hero-stage-wrapper hero-scroll-watch" data-reveal aria-label={t("How a web system is built")}>
      <div className="hero-stage">
        <div className="hero-stack-scene">
          <div className="hero-stack-halo" aria-hidden="true" />
          <div className="hero-stack-field" aria-hidden="true">
            <span />
            <span />
          </div>
          <div className="hero-stack-art" aria-hidden="true">
            {stackLayers.map((layer) => (
              <div key={layer.key} className={`hero-layer hero-layer--${layer.key}`} style={{ "--order": layer.order }}>
                <img src={layer.src} alt={t("")} draggable="false" decoding="async" />
              </div>
            ))}
          </div>
          {annotations.map((label, i) => (
            <div key={label.key} className={`hero-annotation hero-annotation--${label.key}`} style={{ "--label-order": i }}>
              <svg viewBox="0 0 90 28" preserveAspectRatio="none" aria-hidden="true">
                <path pathLength="1" d="M3 25H29L52 3H88M82 0L88 3 82 6" />
                <circle cx="3" cy="25" r="2.5" />
              </svg>
              <div>
                <strong>{t(label.title)}</strong>
                <small>{t(label.detail)}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

function Hero() {
  useLanguage();
  const [active, setActive] = useState(null);
  const heroRef = useRef(null);
  const openTimer = useRef(null);
  const closeTimer = useRef(null);
  const keyboardMode = useRef(false);
  const touchMode = useRef(false);
  const serviceButtons = useRef({});
  const suppressFocus = useRef(false);
  const focusFrame = useRef(null);

  const cancelTimers = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
  };

  const close = () => {
    cancelTimers();
    setActive(null);
  };

  const enterService = (event, key) => {
    if (event.pointerType !== "mouse" || usesTap()) return;
    if (keyboardMode.current) return;
    touchMode.current = false;
    cancelTimers();
    if (active !== key) openTimer.current = setTimeout(() => setActive(key), HOVER_DELAY);
  };

  const scheduleClose = (event) => {
    if (event.pointerType !== "mouse" || usesTap() || touchMode.current || keyboardMode.current) return;
    cancelTimers();
    closeTimer.current = setTimeout(() => setActive(null), LEAVE_DELAY);
  };

  const enterDetails = (event) => {
    if (event.pointerType === "mouse") cancelTimers();
  };

  const selectService = (event, key) => {
    cancelTimers();
    const touch = touchMode.current || usesTap();
    if (event.detail === 0) {
      keyboardMode.current = true;
      setActive(key);
      focusFrame.current = requestAnimationFrame(() => {
        focusFrame.current = null;
        document
          .getElementById(`hero-panel-${key}`)
          ?.querySelector(".hero-reveal-cta")
          ?.focus({ preventScroll: true });
      });
      return;
    }
    keyboardMode.current = false;
    setActive((current) => (touch && current === key ? null : key));
  };

  const focusService = (event, key) => {
    if (suppressFocus.current || !event.currentTarget.matches(":focus-visible")) return;
    cancelTimers();
    keyboardMode.current = true;
    setActive(key);
  };

  const dismiss = (returnFocus = false) => {
    if (returnFocus && active) {
      suppressFocus.current = true;
      serviceButtons.current[active]?.focus({ preventScroll: true });
      suppressFocus.current = false;
    }
    keyboardMode.current = false;
    close();
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget) && keyboardMode.current) {
      keyboardMode.current = false;
      close();
    }
  };

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "auto";
    return () => {
      document.body.style.overflow = oldOverflow;
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
      if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = hero.querySelector('.hero-stage-wrapper');
    let frame = null;
    let pointer = null;

    const paint = () => {
      frame = null;
      if (!pointer) return;
      const rect = hero.getBoundingClientRect();
      stage.style.setProperty("--stage-x", `${(((pointer.x - rect.left) / rect.width) - 0.5) * 10}px`);
      stage.style.setProperty("--stage-y", `${(((pointer.y - rect.top) / rect.height) - 0.5) * 7}px`);
    };

    const move = (event) => {
      if (event.pointerType !== "mouse" || usesTap()) return;
      pointer = { x: event.clientX, y: event.clientY };
      if (frame === null) frame = requestAnimationFrame(paint);
    };

    const reset = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      pointer = null;
      stage.style.setProperty("--stage-x", "0px");
      stage.style.setProperty("--stage-y", "0px");
    };

    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, []);

  useEffect(() => {
    const root = heroRef.current;
    if (!root || !window.matchMedia("(max-width: 680px)").matches) return;
    const items = root.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [active]);

  return (
    <section ref={heroRef} id="home" className={`hero hero-ready${active ? " hero-expanded" : ""}`}>
      <div className="hero-background" aria-hidden="true">
        <div className="hero-grain" />
        <div className="hero-background-glow" />
      </div>


      <main
        className="hero-main"
        onPointerLeave={scheduleClose}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === "Escape" && active) {
            event.stopPropagation();
            dismiss(true);
          }
        }}
      >
        <section className="hero-services">
          <div className="hero-services-heading hero-scroll-watch" data-reveal>
            <span className="hero-services-kicker">{t("SOFTWARE ENGINEERING")}</span>
            <h2 className="hero-headline" aria-label={t("BEYOND THE INTERFACE")}>
              <span className="hero-headline-row" aria-hidden="true"><span className="hero-headline-text" style={{ "--text-order": 1 }}>{t("BEYOND")}</span></span>
              <span className="hero-headline-row hero-headline-row--technical" aria-hidden="true">
                <span className="hero-headline-text" style={{ "--text-order": 2 }}>{t("THE")}</span>
                <span className="hero-technical-line" />
              </span>
              <span className="hero-interface" aria-hidden="true">
                <span className="hero-headline-row"><span className="hero-headline-text" style={{ "--text-order": 3 }}>{t("INTERFACE")}</span></span>
                <svg className="hero-selection-border" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <rect x="1" y="1" width="98" height="98" pathLength="1" />
                </svg>
                <span className="hero-selection-handle hero-selection-handle--tl" />
                <span className="hero-selection-handle hero-selection-handle--tr" />
                <span className="hero-selection-handle hero-selection-handle--bl" />
                <span className="hero-selection-handle hero-selection-handle--br" />
              </span>
            </h2>
          </div>

          <div className="hero-service-list">
            <span className="hero-list-caption hero-scroll-watch" data-reveal>{t("EXPLORE MY WORK")}</span>
            {services.map((service) => (
              <button
                type="button"
                key={service.key}
                ref={(el) => {
                  serviceButtons.current[service.key] = el;
                }}
                className={`hero-service hero-scroll-watch${active === service.key ? " is-active" : ""}`}
                data-reveal
                onPointerEnter={(event) => enterService(event, service.key)}
                onPointerLeave={scheduleClose}
                onPointerDown={(event) => {
                  touchMode.current = event.pointerType !== "mouse";
                  keyboardMode.current = false;
                }}
                onFocus={(event) => focusService(event, service.key)}
                onClick={(event) => selectService(event, service.key)}
                aria-expanded={active === service.key}
                aria-controls={`hero-panel-${service.key}`}
              >
                <span className="hero-service-icon"><Icon name={service.icon} /></span>
                <span className="hero-service-copy">
                  <strong>{t(service.name)}</strong>
                  <small>{t(service.subtitle)}</small>
                </span>
                <span className="hero-service-end"><Icon name="expand" /></span>
              </button>
            ))}
          </div>
        </section>

        <div className="hero-reveal" onPointerEnter={enterDetails} onPointerLeave={scheduleClose}>
          <div className="hero-reveal-clip">
            <div className="hero-reveal-panels">
              {services.map((service) => {
                const shown = active === service.key;
                const isSingle = service.title.length === 1;
                return (
                  <section
                    key={service.key}
                    id={`hero-panel-${service.key}`}
                    className={`hero-reveal-panel${shown ? " is-visible" : ""}${isSingle ? " hero-reveal-panel--single" : ""}`}
                    aria-hidden={!shown}
                    aria-label={t(service.name)}
                    data-reveal
                  >
                    <button
                      className="hero-reveal-close"
                      type="button"
                      tabIndex={shown ? 0 : -1}
                      aria-label={t("Close details")}
                      onClick={() => dismiss(true)}
                    >
                      <Icon name="close" />
                    </button>

                    <h2 className={`hero-reveal-title${isSingle ? " hero-reveal-title--single" : ""}`} aria-label={t(service.title.join(" "))}>
                      <span className="hero-reveal-title-mask" aria-hidden="true">
                        {service.title.map((word, i) => (
                          <span className="hero-reveal-word" key={word} style={{ "--reveal": i }}>
                            {t(word)}
                            {t(i < service.title.length - 1 ? " " : "")}
                          </span>
                        ))}
                      </span>
                    </h2>

                    <p className="hero-reveal-description">{t(service.description)}</p>

                    <a href="#projects" className="hero-reveal-cta" tabIndex={shown ? 0 : -1} onClick={close}>
                      <span>{t("View Projects")}</span>
                      <span className="hero-reveal-cta-end"><Icon name="projects" /></span>
                    </a>
                  </section>
                );
              })}
            </div>
          </div>
        </div>

        <HeroStack />
      </main>

      <footer className="hero-footer hero-scroll-watch" data-reveal>
        <div className="hero-footer-location"><span>{t("FULL-STACK DEVELOPER")}</span></div>
        <a className="hero-footer-work" href="#work">{t("EXPLORE WORK")}<Icon name="folder" /></a>
      </footer>
    </section>
  );
}

export default Hero;
