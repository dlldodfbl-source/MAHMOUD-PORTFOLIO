import { memo, useEffect, useRef, useState } from "react";
import "../styles/WorkJourney.css";

/* =========================================================
   DATA
========================================================= */

const journey = [
  {
    year: "2023",
    number: "01",
    accent: "#ff4d22",
    label: "FRONTEND",
    title: ["I STARTED", "WITH THE", "SCREEN."],
    text:
      "This is where I learned how structure, spacing, responsiveness and small details can completely change how a website feels.",
    skills: ["HTML", "CSS", "JavaScript", "Responsive UI"],
    side: "BUILDING THE FOUNDATION",
  },
  {
    year: "2024",
    number: "02",
    accent: "#315cff",
    label: "INTERACTION",
    title: ["STATIC WAS", "NOT ENOUGH", "ANYMORE."],
    text:
      "I moved deeper into JavaScript, interaction and product-style interfaces — building pages that respond, move and feel intentional.",
    skills: ["JavaScript", "UI Motion", "Components", "UX Thinking"],
    side: "MAKING INTERFACES FEEL ALIVE",
  },
  {
    year: "2025",
    number: "03",
    accent: "#72d83c",
    label: "BACKEND",
    title: ["THEN I WENT", "BEHIND THE", "INTERFACE."],
    text:
      "Frontend stopped being enough. I started working with APIs, authentication, databases and the logic that makes an application actually work.",
    skills: [".NET", "REST APIs", "JWT", "SQL", "EF Core"],
    side: "LEARNING WHAT USERS DON'T SEE",
  },
  {
    year: "2026",
    number: "04",
    accent: "#df4fa7",
    label: "FULL STACK",
    title: ["NOW I BUILD", "THE WHOLE", "THING."],
    text:
      "Today I connect the interface, application logic, data and deployment into one complete product — while still obsessing over the details people actually see.",
    skills: ["React", ".NET", "SQL", "Deployment", "Production"],
    side: "FROM FIRST PIXEL TO LIVE PRODUCT",
  },
];

/* =========================================================
   CHAOS COUNTER
========================================================= */

function ChaosCounter({ value, suffix = "+", active }) {
  const [display, setDisplay] = useState("00");

  useEffect(() => {
    if (!active) return;

    let frame;
    const duration = 1350;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);

      if (progress < 0.64) {
        const random = Math.floor(Math.random() * Math.max(value * 4, 24));
        setDisplay(String(random).padStart(2, "0"));
      } else {
        const local = (progress - 0.64) / 0.36;
        const eased = 1 - Math.pow(1 - local, 4);
        const number = Math.round(value * eased);
        setDisplay(String(number).padStart(2, "0"));
      }

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(String(value).padStart(2, "0"));
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);

  return (
    <span className="journey-counter-number">
      {display}
      <i>{suffix}</i>
    </span>
  );
}

/* =========================================================
   WORD REVEAL
========================================================= */

const RevealWords = memo(function RevealWords({ children, className = "" }) {
  const words = typeof children === "string" ? children.split(" ") : [];

  return (
    <span className={`word-reveal ${className}`}>
      {words.map((word, index) => (
        <span className="word-reveal-mask" key={`${word}-${index}`}>
          <span style={{ "--word-delay": `${index * 0.05}s` }}>{word}</span>
        </span>
      ))}
    </span>
  );
});

/* =========================================================
   COMPONENT
========================================================= */

function WorkJourney() {
  const introRef = useRef(null);
  const rowRefs = useRef([]);
  const trackRef = useRef(null);
  const progressValueRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressNodeRefs = useRef([]);
  const progressMotionRef = useRef({ current: 0, target: 0, raf: null });

  const [introVisible, setIntroVisible] = useState(false);
  const [visibleRows, setVisibleRows] = useState({});
  const [activeIndex, setActiveIndex] = useState(0);

  /* =========================================================
     INTRO OBSERVER
  ========================================================= */

  useEffect(() => {
    const target = introRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIntroVisible(entry.isIntersecting),
      { threshold: 0.26 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  /* =========================================================
     ROW REVEALS
  ========================================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.dataset.index);
          setVisibleRows((current) => ({
            ...current,
            [index]: entry.isIntersecting,
          }));
        });
      },
      {
        rootMargin: "-13% 0px -16% 0px",
        threshold: 0.1,
      }
    );

    rowRefs.current.forEach((row) => row && observer.observe(row));
    return () => observer.disconnect();
  }, []);

  /* =========================================================
     SCROLL ENGINE
     Only active year + row parallax
  ========================================================= */

  useEffect(() => {
    let raf = null;
    let previousActive = 0;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const update = () => {
      const viewport = window.innerHeight;
      let closest = 0;
      let closestDistance = Infinity;

      // Finish all geometry reads before changing any row's styles.
      const measurements = rowRefs.current.map(row => row?.getBoundingClientRect());
      rowRefs.current.forEach((row, index) => {
        if (!row) return;

        const rowRect = measurements[index];
        const travel = `${(rowRect.height - 1) * .22}px`;
        if (row.style.getPropertyValue('--row-travel') !== travel) {
          row.style.setProperty('--row-travel', travel);
        }
        const rowCenter = rowRect.top + rowRect.height / 2;
        const distance = Math.abs(rowCenter - viewport * 0.48);

        if (distance < closestDistance) {
          closestDistance = distance;
          closest = index;
        }

        if (!prefersReducedMotion) {
          const localRaw =
            (viewport * 0.88 - rowRect.top) /
            (rowRect.height + viewport * 0.3);
          const localProgress = Math.max(0, Math.min(1, localRaw));
          const value = localProgress.toFixed(5);
          if (row.style.getPropertyValue("--row-progress") !== value) {
            row.style.setProperty("--row-progress", value);
          }
        }
      });

      if (closest !== previousActive) {
        previousActive = closest;
        setActiveIndex(closest);
      }
      raf = null;
    };

    const requestUpdate = () => {
      if (raf !== null) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  /* =========================================================
     JOURNEY RAIL ENGINE

     MOBILE-SAFE:
     - no sticky viewport box
     - rail spans the REAL 2023 -> 2026 document distance
     - nodes are measured from actual document coordinates
     - visualViewport keeps iPhone/Safari browser chrome from
       throwing the runner out of sync
  ========================================================= */

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const motion = progressMotionRef.current;
    const fill = track.querySelector('.journey-progress-axis-fill');
    const runner = track.querySelector('.journey-progress-runner');
    let lastValue = -1;
    let lastPercent = -1;
    let targetDirty = false;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const clamp = (value) => Math.max(0, Math.min(1, value));

    let geometryRaf = null;
    let cancelled = false;
    let viewportHeight = window.visualViewport?.height || window.innerHeight;
    let viewportOffset = window.visualViewport?.offsetTop || 0;

    const geometry = {
      startDocumentY: 0,
      endDocumentY: 1,
      length: 1,
    };

    const getScrollY = () =>
      window.scrollY || window.pageYOffset || 0;

    const getViewportDocumentAnchor = () => {
      return (
        getScrollY() +
        viewportOffset +
        viewportHeight * 0.48
      );
    };

    const measureRail = () => {
      const rows = rowRefs.current.filter(Boolean);
      if (!rows.length) return;

      const firstRow = rows[0];
      const lastRow = rows[rows.length - 1];

      const scrollY = getScrollY();
      const trackRect = track.getBoundingClientRect();
      const firstRect = firstRow.getBoundingClientRect();
      const lastRect = lastRow.getBoundingClientRect();

      const trackDocumentTop = trackRect.top + scrollY;

      const firstDocumentCenter =
        firstRect.top + scrollY + firstRect.height / 2;

      const lastDocumentCenter =
        lastRect.top + scrollY + lastRect.height / 2;

      const start = firstDocumentCenter - trackDocumentTop;
      const end = lastDocumentCenter - trackDocumentTop;
      const length = Math.max(1, end - start);
      const rowCenters = rowRefs.current.map(row => {
        const rect = row?.getBoundingClientRect();
        return rect ? rect.top + scrollY + rect.height / 2 : null;
      });

      geometry.startDocumentY = firstDocumentCenter;
      geometry.endDocumentY = lastDocumentCenter;
      geometry.length = Math.max(1, lastDocumentCenter - firstDocumentCenter);

      track.style.setProperty("--journey-rail-start", `${start}px`);
      track.style.setProperty("--journey-rail-length", `${length}px`);

      rowRefs.current.forEach((row, index) => {
        const node = progressNodeRefs.current[index];
        if (!row || !node) return;

        const rowDocumentCenter = rowCenters[index];

        const position = clamp(
          (rowDocumentCenter - geometry.startDocumentY) / geometry.length
        );

        node.style.setProperty(
          "--node-position",
          `${position * 100}%`
        );
      });
      lastValue = -1;
      paint(motion.current);
    };

    const requestMeasureRail = () => {
      if (geometryRaf !== null) return;

      geometryRaf = requestAnimationFrame(() => {
        geometryRaf = null;
        measureRail();
      });
    };

    const getTargetProgress = () => {
      if (geometry.length <= 1) return 0;

      const viewportDocumentY = getViewportDocumentAnchor();

      return clamp(
        (viewportDocumentY - geometry.startDocumentY) / geometry.length
      );
    };

    const paint = (value) => {
      const safeValue = clamp(value);

      if (safeValue !== lastValue) {
        // Scope animation state to the two moving elements, not every child
        // in the timeline. Pixel translation preserves the rail's exact path.
        fill.style.transform = `translateX(-50%) scaleY(${safeValue.toFixed(5)})`;
        runner.style.transform = `translate(-50%, -50%) translateY(${(safeValue * geometry.length).toFixed(2)}px)`;
        lastValue = safeValue;
      }

      const percent = Math.round(safeValue * 100);
      if (percent === lastPercent) return;
      lastPercent = percent;

      if (progressValueRef.current) {
        progressValueRef.current.textContent = String(percent).padStart(2, "0");
      }

      if (progressBarRef.current) {
        progressBarRef.current.setAttribute(
          "aria-valuenow",
          String(percent)
        );
      }
    };

    const animate = () => {
      if (targetDirty) {
        motion.target = getTargetProgress();
        targetDirty = false;
      }
      const difference = motion.target - motion.current;

      if (prefersReducedMotion) {
        motion.current = motion.target;
      } else {
        motion.current += difference * 0.12;
      }

      if (Math.abs(difference) < 0.0003) {
        motion.current = motion.target;
        paint(motion.current);
        motion.raf = null;
        return;
      }

      paint(motion.current);
      motion.raf = requestAnimationFrame(animate);
    };

    const requestProgressUpdate = () => {
      // Scroll listeners schedule only; layout-sensitive viewport reads belong
      // in the frame callback, never in the input event's critical path.
      targetDirty = true;

      if (motion.raf === null) {
        motion.raf = requestAnimationFrame(animate);
      }
    };

    const handleResize = () => {
      viewportHeight = window.visualViewport?.height || window.innerHeight;
      viewportOffset = window.visualViewport?.offsetTop || 0;
      requestMeasureRail();
      requestProgressUpdate();
    };

    measureRail();
    motion.target = getTargetProgress();
    motion.current = motion.target;
    paint(motion.current);

    window.addEventListener("scroll", requestProgressUpdate, {
      passive: true,
    });

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    const viewport = window.visualViewport;

    viewport?.addEventListener("resize", handleResize, {
      passive: true,
    });

    viewport?.addEventListener("scroll", handleResize, {
      passive: true,
    });

    let resizeObserver;

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        requestMeasureRail();
        requestProgressUpdate();
      });

      resizeObserver.observe(track);
      rowRefs.current.forEach((row) => {
        if (row) resizeObserver.observe(row);
      });
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          requestMeasureRail();
          requestProgressUpdate();
        }
      });
    }

    return () => {
      cancelled = true;

      window.removeEventListener("scroll", requestProgressUpdate);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);

      viewport?.removeEventListener("resize", handleResize);
      viewport?.removeEventListener("scroll", handleResize);

      resizeObserver?.disconnect();

      if (geometryRaf !== null) {
        cancelAnimationFrame(geometryRaf);
      }

      if (motion.raf !== null) {
        cancelAnimationFrame(motion.raf);
        motion.raf = null;
      }
    };
  }, []);

  const activeJourney = journey[activeIndex];

  const goToJourneyYear = (index) => {
    const target = rowRefs.current[index];
    if (!target) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section
      id="journey"
      className="work-journey"
      aria-labelledby="journey-title"
    >
      {/* =====================================================
          OPENING
      ====================================================== */}

      <header
        ref={introRef}
        className={`journey-opening ${introVisible ? "is-visible" : ""}`}
      >
        <div className="journey-opening-meta">
          <span>03 / MY PATH</span>
          <span>2023 — 2026</span>
        </div>

        <div className="journey-opening-main">
          <div className="journey-opening-copy">
            <span className="journey-opening-kicker">MY JOURNEY</span>
            <h2 id="journey-title">
              <RevealWords>LEARNING.</RevealWords>
              <RevealWords>BUILDING.</RevealWords>
              <RevealWords className="outline">EVOLVING.</RevealWords>
            </h2>
          </div>

          <div className="journey-stats" aria-label="Experience statistics">
            <div className="journey-stat">
              <ChaosCounter value={4} active={introVisible} />
              <span>
                YEARS
                <br />
                BUILDING
              </span>
            </div>

            <div className="journey-stat">
              <ChaosCounter value={15} active={introVisible} />
              <span>
                PROJECTS
                <br />
                & COUNTING
              </span>
            </div>

            <div className="journey-stat journey-stat-text">
              <strong>
                SOFTWARE
                <br />
                ENGINEERING.
              </strong>
            </div>
          </div>
        </div>

        <div className="journey-opening-bottom">
          <span>SCROLL THROUGH THE YEARS</span>
          <div className="journey-opening-arrow" aria-hidden="true">
            ↓
          </div>
        </div>

        <div className="journey-opening-ghost" aria-hidden="true">
          23
        </div>
      </header>

      {/* =====================================================
          TRACK
      ====================================================== */}

      <div ref={trackRef} className="journey-track">
        {/* ===================================================
            NEW DOCUMENT-LENGTH JOURNEY RAIL
        ==================================================== */}

        <aside
          className="journey-progress"
          aria-label="Journey navigation"
        >
          <span
            ref={progressBarRef}
            className="journey-progress-semantic"
            role="progressbar"
            aria-label="Journey progress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="0"
          />

          <div className="journey-progress-rail">
            <span className="journey-progress-rail-shadow" aria-hidden="true" />
            <span className="journey-progress-rail-grid" aria-hidden="true" />
            <span className="journey-progress-axis-base" aria-hidden="true" />
            <span className="journey-progress-axis-fill" aria-hidden="true" style={{ '--active-color': activeJourney.accent }} />

            <div className="journey-progress-nodes">
              {journey.map((item, index) => {
                const active = activeIndex === index;
                const passed = index < activeIndex;

                return (
                  <button
                    key={item.year}
                    ref={(element) => {
                      progressNodeRefs.current[index] = element;
                    }}
                    type="button"
                    aria-label={`Go to ${item.year} ${item.label}`}
                    aria-current={active ? "step" : undefined}
                    onClick={() => goToJourneyYear(index)}
                    className={`journey-progress-node ${
                      active ? "is-active" : ""
                    } ${passed ? "is-passed" : ""}`}
                    style={{
                      "--node-position": `${
                        (index / (journey.length - 1)) * 100
                      }%`,
                      "--node-color": item.accent,
                    }}
                  >
                    <span className="journey-progress-node-energy" />
                    <span className="journey-progress-node-orbit" />
                    <span className="journey-progress-node-core">
                      <i />
                    </span>
                    <span className="journey-progress-node-copy">
                      <b>{item.year}</b>
                      <small>{item.label}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="journey-progress-runner" aria-hidden="true" style={{ '--active-color': activeJourney.accent }}>
              <span className="journey-progress-runner-tail" />
              <span className="journey-progress-runner-scan" />
              <span className="journey-progress-runner-ring ring-one" />
              <span className="journey-progress-runner-ring ring-two" />

              <span className="journey-progress-runner-core">
                <i />
              </span>

              <span className="journey-progress-runner-card">
                <small>{activeJourney.number}</small>
                <strong>{activeJourney.year}</strong>
                <em>{activeJourney.label}</em>
                <b>
                  <i ref={progressValueRef}>00</i>%
                </b>
              </span>
            </div>

            <span className="journey-progress-start-cap" aria-hidden="true" />
            <span className="journey-progress-end-cap" aria-hidden="true" />
          </div>
        </aside>

        {/* ===================================================
            EXISTING CONTENT
        ==================================================== */}

        <div className="journey-track-content">
          <div className="journey-years">
            {journey.map((item, index) => {
              const visible = visibleRows[index];
              const active = activeIndex === index;

              return (
                <article
                  key={item.year}
                  ref={(element) => {
                    rowRefs.current[index] = element;
                  }}
                  data-index={index}
                  className={`journey-year ${visible ? "is-visible" : ""} ${
                    active ? "is-active" : ""
                  }`}
                  style={{
                    "--year-accent": item.accent,
                    "--row-progress": 0,
                  }}
                >
                  <div className="journey-year-number">
                    <span>{item.year}</span>
                    <i>{item.number}</i>
                  </div>

                  <div className="journey-year-role">
                    <span>{item.label}</span>
                    <div>
                      <i />
                      <strong>{item.side}</strong>
                    </div>
                  </div>

                  <div className="journey-year-content">
                    <span className="journey-year-index">{item.number} / 04</span>

                    <h3>
                      {item.title.map((line, titleIndex) => (
                        <RevealWords key={titleIndex}>{line}</RevealWords>
                      ))}
                    </h3>

                    <p>{item.text}</p>

                    <div className="journey-skills">
                      {item.skills.map((skill, skillIndex) => (
                        <span
                          key={skill}
                          style={{ "--skill-delay": `${skillIndex * 0.07}s` }}
                        >
                          <i>0{skillIndex + 1}</i>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="journey-year-ghost" aria-hidden="true">
                    {item.label}
                  </div>

                  <div className="year-energy" aria-hidden="true">
                    <span />
                    <span />
                    <i />
                  </div>
                </article>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}

export default WorkJourney;
