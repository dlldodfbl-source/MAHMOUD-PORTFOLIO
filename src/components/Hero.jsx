import { useEffect, useRef, useState } from "react";
import "../styles/Hero.css";

const websiteModes = {
  frontend: {
    label: "FRONTEND",
    number: "01A",
    title: ["FRONTEND", "WEBSITES"],
    description:
      "Fast, responsive interfaces built around strong visual detail and smooth interaction.",
    stack: "React / JavaScript / Responsive UI",
    cta: "VIEW FRONTEND WORK",
    accent: "#e7dfcf",
    image:
      "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1600&q=85",
  },

  backend: {
    label: "BACKEND",
    number: "01B",
    title: ["BACKEND", "SYSTEMS"],
    description:
      "Reliable APIs, authentication, business logic and data working behind the interface.",
    stack: ".NET / REST API / JWT / SQL",
    cta: "VIEW BACKEND WORK",
    accent: "#bcc7db",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=85",
  },

  fullstack: {
    label: "FULL STACK",
    number: "01C",
    title: ["FULL-STACK", "WEBSITES"],
    description:
      "Complete websites built from the interface through backend, database and deployment.",
    stack: "React / .NET / SQL / Deployment",
    cta: "VIEW FULL-STACK WORK",
    accent: "#d6c2aa",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=85",
  },
};

const services = [
  {
    id: "01",
    key: "websites",
    navTitle: "WEBSITES",
    eyebrow: "WEB DEVELOPMENT",
    title: ["WEBSITES"],
    description:
      "Modern websites designed and engineered to work beautifully across every screen.",
    stack: "Frontend / Backend / Full Stack",
    accent: "#e7dfcf",
    image:
      "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1600&q=85",
    hasModes: true,
  },

  {
    id: "02",
    key: "webapps",
    navTitle: "WEB APPLICATIONS",
    eyebrow: "APPLICATION DEVELOPMENT",
    title: ["WEB", "APPLICATIONS"],
    description:
      "Interactive applications with real functionality, authentication and connected data.",
    stack: "React / .NET / SQL / Authentication",
    accent: "#b7c7db",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=85",
    cta: "VIEW WEB APP WORK",
  },

  {
    id: "03",
    key: "dashboards",
    navTitle: "DASHBOARDS & ADMIN",
    eyebrow: "MANAGEMENT INTERFACES",
    title: ["DASHBOARDS", "& ADMIN"],
    description:
      "Clear management interfaces for analytics, users, content and daily operations.",
    stack: "Analytics / Roles / Data / Management",
    accent: "#c2d2c6",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85",
    cta: "VIEW DASHBOARD WORK",
  },

  {
    id: "04",
    key: "backend",
    navTitle: "BACKEND & APIs",
    eyebrow: "SERVER-SIDE DEVELOPMENT",
    title: ["BACKEND", "& APIs"],
    description:
      "Secure APIs and backend architecture that connect interfaces, users and databases.",
    stack: ".NET / REST / JWT / EF Core / SQL",
    accent: "#c9c2d6",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=85",
    cta: "VIEW BACKEND WORK",
  },
];

function Hero() {
  const heroRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [websiteMode, setWebsiteMode] = useState("fullstack");
  const [introDone, setIntroDone] = useState(false);

  const name = "MAHMOUD";
  const lastName = "AHMED";

  const activeService = services[activeIndex];

  const activeContent =
    activeService.key === "websites"
      ? {
          ...activeService,
          ...websiteModes[websiteMode],
        }
      : activeService;

  /* =========================================================
     INTRO
  ========================================================= */

  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroDone(true);
    }, 1450);

    return () => clearTimeout(timer);
  }, []);

  /* =========================================================
     RESTORE SCROLL AFTER SPLASH
  ========================================================= */

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;

    document.body.style.overflow = "auto";

    return () => {
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  /* =========================================================
     KEYBOARD NAVIGATION
  ========================================================= */

  useEffect(() => {
    const handleKeyboard = (event) => {
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();

        setActiveIndex(
          (current) => (current + 1) % services.length
        );
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();

        setActiveIndex(
          (current) =>
            (current - 1 + services.length) %
            services.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyboard);

    return () =>
      window.removeEventListener(
        "keydown",
        handleKeyboard
      );
  }, []);

  /* =========================================================
     SUBTLE STAGE PARALLAX
  ========================================================= */

  useEffect(() => {
    const hero = heroRef.current;

    if (!hero) return;

    const move = (event) => {
      const rect = hero.getBoundingClientRect();

      const x =
        (event.clientX - rect.left) / rect.width;

      const y =
        (event.clientY - rect.top) / rect.height;

      hero.style.setProperty(
        "--stage-x",
        `${(x - 0.5) * 12}px`
      );

      hero.style.setProperty(
        "--stage-y",
        `${(y - 0.5) * 9}px`
      );

      hero.style.setProperty(
        "--image-x",
        `${50 + (x - 0.5) * 2.8}%`
      );

      hero.style.setProperty(
        "--image-y",
        `${50 + (y - 0.5) * 2.2}%`
      );
    };

    const leave = () => {
      hero.style.setProperty("--stage-x", "0px");
      hero.style.setProperty("--stage-y", "0px");
      hero.style.setProperty("--image-x", "50%");
      hero.style.setProperty("--image-y", "50%");
    };

    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);

    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  /* =========================================================
     NAME LETTERS
  ========================================================= */

  const renderLetters = (word, offset = 0) =>
    word.split("").map((letter, index) => (
      <span
        key={`${letter}-${index}`}
        className="hero-letter"
        style={{
          "--i": index + offset,
        }}
      >
        {letter}
      </span>
    ));

  return (
    <section
      ref={heroRef}
      id="home"
      className={`hero ${
        introDone ? "hero-ready" : ""
      }`}
      style={{
        "--service-accent": activeContent.accent,
      }}
    >
      {/* =====================================================
          BACKGROUND
      ====================================================== */}

      <div
        className="hero-background"
        aria-hidden="true"
      >
        <div className="hero-grain" />

        <div className="hero-background-glow" />
      </div>

      {/* =====================================================
          HEADER
      ====================================================== */}

      <header className="hero-header">
        <a
          href="#home"
          className="hero-brand"
        >
          MAHMOUD AHMED
        </a>

        <nav className="hero-nav">
          <a href="#work">WORK</a>

          <a href="#about">ABOUT</a>

          <a href="#contact">CONTACT</a>
          <a href="#contact">Ai Assistant </a>
        </nav>

        <a
          href="/booking"
          className="hero-book"
        >
          <span>BOOK A CALL</span>

          <span className="hero-book-arrow">
            ↗
          </span>
        </a>
      </header>

      {/* =====================================================
          INTRO NAME
      ====================================================== */}

      <div className="hero-intro">
        <h1 className="hero-intro-name">
          <span className="hero-name-row">
            {renderLetters(name)}
          </span>

          <span className="hero-name-row hero-name-row-two">
            {renderLetters(
              lastName,
              name.length
            )}

            <span
              className="hero-letter hero-name-dot"
              style={{
                "--i":
                  name.length +
                  lastName.length,
              }}
            >
              .
            </span>
          </span>
        </h1>

        <span className="hero-intro-role">
          FULL-STACK SOFTWARE ENGINEER
        </span>
      </div>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <main className="hero-main">
        {/* ===================================================
            LEFT / SERVICES
        ==================================================== */}

        <section className="hero-services">
          <div className="hero-services-heading">
            <span className="hero-services-kicker">
              WHAT I BUILD
            </span>

            <h2>
              BUILDING
              <br />
              FOR THE
              <br />
              <span>WEB.</span>
            </h2>
          </div>

          <div className="hero-service-list">
            {services.map(
              (service, index) => {
                const selected =
                  activeIndex === index;

                return (
                  <button
                    type="button"
                    key={service.key}
                    className={`hero-service ${
                      selected
                        ? "is-active"
                        : ""
                    }`}
                    onMouseEnter={() =>
                      setActiveIndex(index)
                    }
                    onFocus={() =>
                      setActiveIndex(index)
                    }
                    onClick={() =>
                      setActiveIndex(index)
                    }
                    aria-pressed={selected}
                  >
                    <span className="hero-service-number">
                      {service.id}
                    </span>

                    <span className="hero-service-name">
                      {service.navTitle}
                    </span>

                    <span className="hero-service-arrow">
                      ↗
                    </span>
                  </button>
                );
              }
            )}
          </div>
        </section>

        {/* ===================================================
            DETAILS
        ==================================================== */}

        <section className="hero-details">
          <div
            key={`${activeService.key}-${websiteMode}`}
            className="hero-details-inner"
          >
            <div className="hero-details-top">
              <span>
                {activeContent.number ||
                  activeContent.id}
              </span>

              <span>
                {activeContent.eyebrow}
              </span>
            </div>

            <h2 className="hero-active-title">
              {activeContent.title.map(
                (line, index) => (
                  <span key={index}>
                    {line}
                  </span>
                )
              )}
            </h2>

            {/* WEBSITE MODES */}

            {activeService.hasModes && (
              <div className="hero-mode-selector">
                {Object.entries(
                  websiteModes
                ).map(
                  ([key, mode], index) => (
                    <button
                      type="button"
                      key={key}
                      className={`hero-mode ${
                        websiteMode === key
                          ? "is-active"
                          : ""
                      }`}
                      onMouseEnter={() =>
                        setWebsiteMode(key)
                      }
                      onFocus={() =>
                        setWebsiteMode(key)
                      }
                      onClick={() =>
                        setWebsiteMode(key)
                      }
                    >
                      <span>
                        0{index + 1}
                      </span>

                      <strong>
                        {mode.label}
                      </strong>
                    </button>
                  )
                )}
              </div>
            )}

            <div className="hero-description">
              <p>
                {activeContent.description}
              </p>

              <span className="hero-stack">
                {activeContent.stack}
              </span>
            </div>

            <a
              href="#work"
              className="hero-view"
            >
              <span>
                {activeContent.cta ||
                  "VIEW RELATED WORK"}
              </span>

              <span>↗</span>
            </a>
          </div>
        </section>

        {/* ===================================================
            VISUAL STAGE
        ==================================================== */}

        <section className="hero-stage-wrapper">
          <div
            key={`${activeService.key}-${websiteMode}`}
            className="hero-stage"
          >
            <img
              src={activeContent.image}
              alt=""
              className="hero-stage-image"
            />

            <div className="hero-stage-shade" />

            <div className="hero-stage-grid" />

            {/* TOP */}

            <div className="hero-stage-top">
              <span>
                SELECTED CAPABILITY
              </span>

              <span>
                {activeContent.number ||
                  activeContent.id}
              </span>
            </div>

            {/* MASSIVE TYPE */}

            <div className="hero-stage-word">
              {activeService.key ===
              "websites"
                ? websiteModes[
                    websiteMode
                  ].label
                : activeService.navTitle}
            </div>

            {/* INFO */}

            <div className="hero-stage-info">
              <span>
                {activeContent.eyebrow}
              </span>

              <strong>
                {activeContent.title.join(
                  " "
                )}
              </strong>
            </div>

            {/* STATUS */}

            <div className="hero-stage-status">
              <span className="hero-stage-status-dot" />

              <span>
                AVAILABLE FOR NEW PROJECTS
              </span>
            </div>

            {/* SLICE TRANSITION */}

            <div
              className="hero-slices"
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="hero-stage-outline" />
        </section>
      </main>

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <footer className="hero-footer">
        <div className="hero-footer-location">
          <span>FULL-STACK DEVELOPER</span>

          <strong>CAIRO / EGYPT</strong>
        </div>

        <div className="hero-footer-navigation">
          <span>USE</span>

          <strong>↑ ↓</strong>

          <span>TO EXPLORE</span>
        </div>

        <a href="#work">
          EXPLORE WORK

          <span>↓</span>
        </a>
      </footer>
    </section>
  );
}

export default Hero;