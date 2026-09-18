import { useEffect, useRef, useState } from "react";
import "../styles/ProjectsShowcase.css";

/* =========================================================
   ANIMATED ICONS
========================================================= */

function WebsiteIcon() {
  return (
    <div className="service-icon service-icon-website">
      <svg viewBox="0 0 240 240">
        <rect
          className="web-frame"
          x="32"
          y="45"
          width="176"
          height="142"
          rx="8"
        />

        <line
          className="web-top-line"
          x1="32"
          y1="72"
          x2="208"
          y2="72"
        />

        <circle cx="49" cy="59" r="3" />
        <circle cx="60" cy="59" r="3" />
        <circle cx="71" cy="59" r="3" />

        <rect
          className="web-hero-line web-hero-line-one"
          x="55"
          y="97"
          width="93"
          height="8"
          rx="4"
        />

        <rect
          className="web-hero-line web-hero-line-two"
          x="55"
          y="113"
          width="66"
          height="8"
          rx="4"
        />

        <rect
          className="web-button"
          x="55"
          y="143"
          width="52"
          height="20"
          rx="10"
        />

        <path
          className="web-cursor"
          d="M160 113 L190 146 L174 149 L184 169 L173 175 L163 155 L151 166 Z"
        />
      </svg>

      <span className="icon-orbit orbit-a" />
      <span className="icon-orbit orbit-b" />
    </div>
  );
}

function AppIcon() {
  return (
    <div className="service-icon service-icon-app">
      <div className="app-shape app-shape-one">
        <span>UI</span>
      </div>

      <div className="app-shape app-shape-two">
        <span>LOGIC</span>
      </div>

      <div className="app-shape app-shape-three">
        <span>DATA</span>
      </div>

      <div className="app-core">
        <span>APP</span>
      </div>

      <span className="app-line line-one" />
      <span className="app-line line-two" />
      <span className="app-line line-three" />
    </div>
  );
}

function DashboardIcon() {
  return (
    <div className="service-icon service-icon-dashboard">
      <div className="dash-ring">
        <div className="dash-ring-inner">
          <strong>84</strong>
          <span>%</span>
        </div>
      </div>

      <div className="dash-bars">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="dash-dot dot-one" />
      <div className="dash-dot dot-two" />

      <span className="dash-axis dash-axis-x" />
      <span className="dash-axis dash-axis-y" />
    </div>
  );
}

function BackendIcon() {
  return (
    <div className="service-icon service-icon-backend">
      <div className="backend-server server-one">
        <span />
        <span />
        <span />
      </div>

      <div className="backend-server server-two">
        <span />
        <span />
        <span />
      </div>

      <div className="backend-db">
        <span className="db-top" />
        <span className="db-body" />
        <span className="db-bottom" />
      </div>

      <svg
        className="backend-path"
        viewBox="0 0 300 220"
        preserveAspectRatio="none"
      >
        <path d="M52 62 C110 62 104 110 150 110 C196 110 194 160 248 160" />
      </svg>

      <span className="backend-packet packet-one" />
      <span className="backend-packet packet-two" />
    </div>
  );
}

/* =========================================================
   SERVICES
========================================================= */

const services = [
  {
    number: "01",

    label: "WEBSITES",

    type: "WEB DESIGN & DEVELOPMENT",

    hook: (
      <>
        MAKE THE
        <br />
        FIRST VISIT
        <br />
        <em>COUNT.</em>
      </>
    ),

    description:
      "I build websites for businesses, personal brands and services that need to look serious, explain the offer clearly and give visitors an obvious next step.",

    bestFor:
      "PERSONAL BRANDS / BUSINESSES / LANDING PAGES",

    includes: [
      "Responsive development",
      "Smooth interaction & motion",
      "Contact, booking & conversion flows",
      "SEO-ready structure",
    ],

    typical: [
      "Landing or multi-page website",
      "Conversion-focused sections",
      "Booking or contact integration",
      "Responsive production build",
    ],

    action: "TALK ABOUT YOUR WEBSITE",

    bg: "#E9D7C3",
    ink: "#17130F",
    muted: "#6F6255",
    accent: "#E5572F",

    Icon: WebsiteIcon,
  },

  {
    number: "02",

    label: "WEB APPLICATIONS",

    type: "INTERACTIVE WEB PRODUCTS",

    hook: (
      <>
        WHEN A SITE
        <br />
        NEEDS TO
        <br />
        <em>DO SOMETHING.</em>
      </>
    ),

    description:
      "For ideas that need more than pages. I build interfaces with real user flows, forms, authentication, states and functionality that behave like an actual product.",

    bestFor:
      "PORTALS / BOOKING / USER SYSTEMS / CUSTOM TOOLS",

    includes: [
      "Product-style interfaces",
      "Authentication & protected flows",
      "Forms, states & validation",
      "API-ready architecture",
    ],

    typical: [
      "User accounts & authentication",
      "Interactive product workflows",
      "Forms with real application states",
      "Frontend ready for API integration",
    ],

    action: "DISCUSS YOUR WEB APP",

    bg: "#3047D8",
    ink: "#F5F0E8",
    muted: "#BFC8FF",
    accent: "#B9FF68",

    Icon: AppIcon,
  },

  {
    number: "03",

    label: "DASHBOARDS",

    type: "ADMIN PANELS & BUSINESS TOOLS",

    hook: (
      <>
        PUT THE
        <br />
        BUSINESS IN
        <br />
        <em>ONE SCREEN.</em>
      </>
    ),

    description:
      "I design management screens that make dense information easier to read and everyday actions faster to complete — without turning the dashboard into a wall of numbers.",

    bestFor:
      "ADMIN / ANALYTICS / CONTENT / OPERATIONS",

    includes: [
      "Admin & management panels",
      "Tables, filters & search",
      "Analytics and KPI views",
      "Role-based interfaces",
    ],

    typical: [
      "Admin dashboard",
      "Users & permissions",
      "Search, tables and filtering",
      "Business metrics and reporting",
    ],

    action: "PLAN YOUR DASHBOARD",

    bg: "#BFD8C2",
    ink: "#102119",
    muted: "#4C6957",
    accent: "#FF5D43",

    Icon: DashboardIcon,
  },

  {
    number: "04",

    label: "BACKEND & APIs",

    type: "SERVER-SIDE DEVELOPMENT",

    hook: (
      <>
        THE PART
        <br />
        USERS DON'T
        <br />
        <em>SEE.</em>
      </>
    ),

    description:
      "I build the backend that keeps the product dependable — secure endpoints, authentication, business rules and data access organised behind the interface.",

    bestFor:
      "APIs / AUTH / DATABASE LOGIC / INTEGRATIONS",

    includes: [
      ".NET REST APIs",
      "JWT authentication & roles",
      "Validation & business logic",
      "SQL and EF Core integration",
    ],

    typical: [
      "REST API architecture",
      "JWT authentication & roles",
      "Database and EF Core layer",
      "Validation and business rules",
    ],

    action: "DISCUSS YOUR BACKEND",

    bg: "#3A2038",
    ink: "#F4E8DE",
    muted: "#C9AEC4",
    accent: "#FFB65C",

    Icon: BackendIcon,
  },
];

/* =========================================================
   COMPONENT
========================================================= */

function ProjectsShowcase() {
  const shellRefs = useRef([]);
  const markerRefs = useRef([]);

  const [activeIndex, setActiveIndex] = useState(-1);
  const [inspectIndex, setInspectIndex] = useState(null);

  /* =========================================================
     ACTIVE CARD — REAL SCROLL POSITION
  ========================================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          )[0];

        if (!visibleEntry) return;

        const index = Number(
          visibleEntry.target.dataset.index
        );

        setActiveIndex(index);

        setInspectIndex((current) =>
          current === index ? current : null
        );
      },
      {
        root: null,

        /*
          منطقة صغيرة في منتصف الشاشة.
          الأنيميشن يبدأ لما الكارت يدخل قدامك فعلاً.
        */
        rootMargin: "-34% 0px -48% 0px",

        threshold: 0,
      }
    );

    markerRefs.current.forEach((marker) => {
      if (marker) {
        observer.observe(marker);
      }
    });

    return () => observer.disconnect();
  }, []);

  /* =========================================================
     CLOSE INSPECT WHEN CLICKING OUTSIDE
  ========================================================= */

  useEffect(() => {
    const closeInspect = (event) => {
      if (
        !event.target.closest(".service-card")
      ) {
        setInspectIndex(null);
      }
    };

    window.addEventListener(
      "pointerdown",
      closeInspect
    );

    return () =>
      window.removeEventListener(
        "pointerdown",
        closeInspect
      );
  }, []);

  /* =========================================================
     INSPECT
  ========================================================= */

  const toggleInspect = (index) => {
    setInspectIndex((current) =>
      current === index ? null : index
    );
  };

  return (
    <section
      id="services"
      className="projects-showcase"
    >
      {/* =====================================================
          INTRO
      ====================================================== */}

      <div className="services-intro">
        <div className="services-intro-top">
          <span>
            02 / WHAT I DO
          </span>

          <span>
            FOUR WAYS I CAN HELP
          </span>
        </div>

        <div className="services-intro-content">
          <h2>
            PICK WHAT
            <br />
            YOU NEED.
          </h2>

          <div>
            <p>
              Not a list of technologies.
              <br />
              The actual work you can hire me for.
            </p>

            <span className="services-intro-scroll">
              KEEP SCROLLING
              <i>↓</i>
            </span>
          </div>
        </div>

        <div className="services-intro-number">
          04
        </div>
      </div>

      {/* =====================================================
          STACK
      ====================================================== */}

      <div className="services-stack">
        {services.map((service, index) => {
          const Icon = service.Icon;

          const isActive =
            activeIndex === index;

          const isPast =
            activeIndex > index;

          const isNext =
            activeIndex < index;

          const isInspecting =
            inspectIndex === index;

          return (
            <div
              key={service.number}
              ref={(element) => {
                shellRefs.current[index] =
                  element;
              }}
              className={[
                "service-shell",
                isActive
                  ? "is-active"
                  : "",
                isPast
                  ? "is-past"
                  : "",
                isNext
                  ? "is-next"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                "--index": index,

                "--card-bg":
                  service.bg,

                "--card-ink":
                  service.ink,

                "--card-muted":
                  service.muted,

                "--card-accent":
                  service.accent,
              }}
            >
              {/* SCROLL ACTIVATION POINT */}

              <span
                ref={(element) => {
                  markerRefs.current[index] =
                    element;
                }}
                data-index={index}
                className="service-scroll-marker"
                aria-hidden="true"
              />

              <article
                className={`service-card ${
                  isInspecting
                    ? "is-inspecting"
                    : ""
                }`}
              >
                {/* ===========================================
                    TOP
                ============================================ */}

                <div className="service-card-top">
                  <span className="service-number">
                    {service.number}
                  </span>

                  <span className="service-type">
                    {service.type}
                  </span>

                  <span className="service-count">
                    {service.number} / 04
                  </span>
                </div>

                {/* ===========================================
                    MAIN
                ============================================ */}

                <div className="service-card-main">
                  {/* COPY */}

                  <div className="service-copy">
                    <span className="service-label">
                      {service.label}
                    </span>

                    <button
                      type="button"
                      className="service-title-button"
                      onClick={() =>
                        toggleInspect(index)
                      }
                    >
                      <h3>
                        {service.hook}
                      </h3>
                    </button>

                    <p className="service-description">
                      {service.description}
                    </p>

                    <div className="service-best">
                      <span>
                        BEST FOR
                      </span>

                      <strong>
                        {service.bestFor}
                      </strong>
                    </div>
                  </div>

                  {/* ===========================================
                      VISUAL
                  ============================================ */}

                  <button
                    type="button"
                    className="service-visual-button"
                    onClick={() =>
                      toggleInspect(index)
                    }
                    aria-label={`Inspect ${service.label}`}
                  >
                    <div className="service-visual">
                      <div className="service-visual-ring ring-outer" />

                      <div className="service-visual-ring ring-inner" />

                      <span className="visual-label visual-label-top">
                        CLICK TO INSPECT
                      </span>

                      <span className="visual-label visual-label-bottom">
                        {service.number}
                      </span>

                      <Icon />

                      <span className="visual-click-indicator">
                        <i />
                        INSPECT
                      </span>
                    </div>
                  </button>
                </div>

                {/* ===========================================
                    BOTTOM
                ============================================ */}

                <div className="service-card-bottom">
                  <div className="service-includes">
                    <span className="service-includes-title">
                      INCLUDED
                    </span>

                    <div className="service-includes-list">
                      {service.includes.map(
                        (
                          item,
                          itemIndex
                        ) => (
                          <span
                            key={item}
                          >
                            <i>
                              0
                              {itemIndex +
                                1}
                            </i>

                            {item}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <a
                    href="/booking"
                    className="service-action"
                  >
                    <span>
                      {service.action}
                    </span>

                    <strong>
                      ↗
                    </strong>
                  </a>
                </div>

                {/* ===========================================
                    INSPECT MODE
                ============================================ */}

                <div
                  className="service-inspect"
                  aria-hidden={
                    !isInspecting
                  }
                >
                  <div className="service-inspect-head">
                    <div>
                      <span>
                        EXAMPLE SETUP
                      </span>

                      <strong>
                        WHAT THIS CAN INCLUDE
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setInspectIndex(
                          null
                        )
                      }
                      aria-label="Close details"
                    >
                      ×
                    </button>
                  </div>

                  <div className="service-inspect-grid">
                    {service.typical.map(
                      (
                        item,
                        itemIndex
                      ) => (
                        <div
                          key={item}
                          className="inspect-item"
                        >
                          <span>
                            0
                            {itemIndex +
                              1}
                          </span>

                          <strong>
                            {item}
                          </strong>
                        </div>
                      )
                    )}
                  </div>

                  <div className="service-inspect-foot">
                    <span>
                      SERVICE /{" "}
                      {service.number}
                    </span>

                    <a href="/booking">
                      START WITH THIS
                      <strong>
                        ↗
                      </strong>
                    </a>
                  </div>
                </div>

                {/* ===========================================
                    CORNERS
                ============================================ */}

                <span className="service-corner service-corner-a" />
                <span className="service-corner service-corner-b" />

                {/* ===========================================
                    SCROLL REVEAL
                ============================================ */}

                <div
                  className="service-reveal-curtain"
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {/* =====================================================
          OUTRO
      ====================================================== */}

      <div className="services-outro">
        <span>
          HAVE SOMETHING ELSE IN MIND?
        </span>

        <a href="/booking">
          TELL ME ABOUT IT
          <strong>↗</strong>
        </a>
      </div>
    </section>
  );
}

export default ProjectsShowcase;