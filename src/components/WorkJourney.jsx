import { publicT as t, useLanguage } from "../lib/i18n";
import { memo, useEffect, useRef, useState } from "react";
import "../styles/WorkJourney.css";

/* =========================================================
   DATA
========================================================= */

const journey = [
  {
    year: "2023",
    accent: "#ff4d22",
    label: "FRONTEND",
    title: ["I STARTED", "WITH THE", "SCREEN"],
    text:
      "This is where I learned how structure, spacing, responsiveness and small details can completely change how a website feels.",
    skills: ["HTML", "CSS", "JavaScript", "Responsive UI"],
    side: "BUILDING THE FOUNDATION",
  },
  {
    year: "2024",
    accent: "#315cff",
    label: "INTERACTION",
    title: ["STATIC WAS", "NOT ENOUGH", "ANYMORE"],
    text:
      "I moved deeper into JavaScript, interaction and product-style interfaces — building pages that respond, move and feel intentional.",
    skills: ["JavaScript", "UI Motion", "Components", "UX Thinking"],
    side: "MAKING INTERFACES FEEL ALIVE",
  },
  {
    year: "2025",
    accent: "#72d83c",
    label: "BACKEND",
    title: ["THEN I WENT", "BEHIND THE", "INTERFACE"],
    text:
      "Frontend stopped being enough. I started working with APIs, authentication, databases and the logic that makes an application actually work.",
    skills: [".NET", "REST APIs", "JWT", "SQL", "EF Core"],
    side: "LEARNING WHAT USERS DON'T SEE",
  },
  {
    year: "2026",
    accent: "#df4fa7",
    label: "FULL STACK",
    title: ["NOW I BUILD", "THE WHOLE", "THING"],
    text:
      "Today I connect the interface, application logic, data and deployment into one complete product — while still obsessing over the details people actually see.",
    skills: ["React", ".NET", "SQL", "Deployment", "Production"],
    side: "FROM FIRST PIXEL TO LIVE PRODUCT",
  },
  {
    year: "2027",
    accent: "#087f67",
    label: "Founder of Formic",
    ghost: "FORMIC",
    title: ["Building Formic"],
    text: "I now run Formic, an agency specializing in website design and development. With a dedicated team covering every stage of development, we can handle projects of different sizes, from websites and dashboards to web systems and applications.",
    skills: ["Website Development", "UI/UX Design", "Web Applications", "Software Systems", "Team Collaboration"],
  },
];

/* =========================================================
   CHAOS COUNTER
========================================================= */

function ChaosCounter({ value, suffix = "+", active }) {
  useLanguage();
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
      {t(display)}
      <i>{t(suffix)}</i>
    </span>
  );
}

/* =========================================================
   WORD REVEAL
========================================================= */

const RevealWords = memo(function RevealWords({ children, className = "" }) {
  useLanguage();
  const words = typeof children === "string" ? children.split(" ") : [];

  return (
    <span className={`word-reveal ${className}`}>
      {words.map((word, index) => (
        <span className="word-reveal-mask" key={index}>
          <span style={{ "--word-delay": `${index * 0.05}s` }}>{t(word)}</span>
        </span>
      ))}
    </span>
  );
});

/* =========================================================
   COMPONENT
========================================================= */

function WorkJourney() {
  const language = useLanguage();
  const introRef = useRef(null);
  const rowRefs = useRef([]);
  const trackRef = useRef(null);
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
      ([entry]) => { if (entry.isIntersecting) setIntroVisible(true); },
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
            [index]: current[index] || entry.isIntersecting,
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

        // Illuminate progressively as the stage enters the viewport.
        // The same scroll mapping reverses naturally when scrolling upward.
        const revealDistance = Math.max(1, Math.min(rowRect.height * 0.65, viewport * 0.85));
        const fillProgress = Math.max(0, Math.min(1, (viewport - rowRect.top) / revealDistance));
        const illumination = fillProgress * fillProgress * (3 - 2 * fillProgress);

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

    const resizeObserver = new ResizeObserver(requestUpdate);
    rowRefs.current.forEach(row => row && resizeObserver.observe(row));
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      if (raf !== null) cancelAnimationFrame(raf);
    };
  }, []);

  /* Journey rail: measure live viewport geometry, never cached document Y. */
  useEffect(() => {
    const track = trackRef.current;
    const fill = track?.querySelector('.journey-progress-axis-fill');
    const runner = track?.querySelector('.journey-progress-runner');
    if (!track || !fill || !runner) return;

    const root = document.documentElement;
    const viewport = window.visualViewport;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = progressMotionRef.current;
    let frame = null;
    let disposed = false;
    let forceSync = true;
    let lastStart = NaN;
    let lastLength = NaN;
    let lastPercent = -1;
    const clamp = value => Math.max(0, Math.min(1, value));

    function schedule() {
      if (!disposed && frame === null) frame = requestAnimationFrame(update);
    }

    function sync() {
      forceSync = true;
      schedule();
    }

    function update() {
      frame = null;
      if (disposed) return;
      if (root.hasAttribute('data-language-transition')) {
        forceSync = true;
        return;
      }
      const rows = rowRefs.current;
      const trackRect = track.getBoundingClientRect();
      const centers = rows.map(row => {
        const rect = row?.getBoundingClientRect();
        return rect ? rect.top + rect.height / 2 : NaN;
      });
      const first = centers[0];
      const last = centers[journey.length - 1];
      if (!Number.isFinite(first) || !Number.isFinite(last) || last <= first) return;
      const start = first - trackRect.top;
      const length = last - first;
      const anchor = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight) * .48;
      const target = clamp((anchor - first) / length);
      const changed = !Number.isFinite(lastStart) || Math.abs(start - lastStart) > .5 || Math.abs(length - lastLength) > .5;
      if (changed) {
        track.style.setProperty('--journey-rail-start', `${start}px`);
        track.style.setProperty('--journey-rail-length', `${length}px`);
        lastStart = start;
        lastLength = length;
      }
      centers.forEach((center, index) => {
        const node = progressNodeRefs.current[index];
        if (!node || !Number.isFinite(center)) return;
        const value = `${(clamp((center - first) / length) * 100).toFixed(5)}%`;
        if (node.style.getPropertyValue('--node-position') !== value) node.style.setProperty('--node-position', value);
      });
      motion.target = target;
      if (forceSync || changed || reduced.matches) motion.current = target;
      else motion.current += (target - motion.current) * .12;
      forceSync = false;
      if (Math.abs(target - motion.current) < .0003) motion.current = target;
      const progress = clamp(motion.current);
      fill.style.transform = `translateX(-50%) scaleY(${progress.toFixed(5)})`;
      runner.style.transform = `translate3d(-50%, -50%, 0) translateY(${(progress * lastLength).toFixed(2)}px)`;
      const percent = Math.round(progress * 100);
      if (percent !== lastPercent) {
        progressBarRef.current?.setAttribute('aria-valuenow', String(percent));
        lastPercent = percent;
      }
      if (motion.current !== target) schedule();
    }

    const onVisibility = () => { if (!document.hidden) sync(); };
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-language-transition'] });
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    [track, document.body, document.querySelector('.portfolio-content'), ...rowRefs.current].forEach(element => {
      if (element) resizeObserver?.observe(element);
    });
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    window.addEventListener('pageshow', sync);
    viewport?.addEventListener('scroll', schedule, { passive: true });
    viewport?.addEventListener('resize', schedule, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener?.('change', sync);
    document.fonts?.ready.then(() => { if (!disposed) sync(); });
    schedule();
    return () => {
      disposed = true;
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      window.removeEventListener('pageshow', sync);
      viewport?.removeEventListener('scroll', schedule);
      viewport?.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener?.('change', sync);
    };
  }, [language]);

  const activeJourney = journey[activeIndex];

  const goToJourneyYear = (index) => {
    const target = rowRefs.current[index];
    if (!target) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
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


        <div className="journey-opening-main">
          <div className="journey-opening-copy">
            <span className="journey-opening-kicker">{t("MY JOURNEY")}</span>
            <h2 id="journey-title">
              <RevealWords>{language === "ar" ? "رحلتي" : "MY"}</RevealWords>
              <RevealWords>{language === "ar" ? "في تطوير" : "DEVELOPMENT"}</RevealWords>
              <RevealWords className="outline">{language === "ar" ? "الويب" : "JOURNEY"}</RevealWords>
            </h2>
          </div>

          <div className="journey-stats" aria-label={t("Experience statistics")}>
            <div className="journey-stat">
              <ChaosCounter value={5} active={introVisible} />
              <span>{t("YEARS")}<br />{t("BUILDING")}</span>
            </div>

            <div className="journey-stat">
              <ChaosCounter value={15} active={introVisible} />
              <span>{t("PROJECTS")}<br />{t("& COUNTING")}</span>
            </div>

            <div className="journey-stat journey-stat-text">
              <strong>{t("SOFTWARE")}<br />{t("ENGINEERING")}</strong>
            </div>
          </div>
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
          aria-label={t("Journey navigation")}
        >
          <span
            ref={progressBarRef}
            className="journey-progress-semantic"
            role="progressbar"
            aria-label={t("Journey progress")}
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
                    aria-label={t(`Go to ${item.year} ${item.label}`)}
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
                    <span>{t(item.year)}</span>
                  </div>

                  <div className="journey-year-role">
                    <span>{t(item.label)}</span>
                  </div>

                  <div className="journey-year-content">


                    <h3>
                      {item.title.map((line, titleIndex) => (
                        <RevealWords key={titleIndex}>{t(line)}</RevealWords>
                      ))}
                    </h3>

                    <p>{t(item.text)}</p>

                    {!item.ghost && <p className="journey-technologies-note">{t("Some of the technologies I currently work with")}</p>}
                    <div className="journey-skills" lang={item.ghost ? language : "en"} dir={item.ghost && language === "ar" ? "rtl" : "ltr"}>
                      {item.skills.map((skill, skillIndex) => (
                        <span
                          key={skill}
                          style={{ "--skill-delay": `${skillIndex * 0.07}s` }}
                        >

                          {item.ghost ? t(skill) : skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="journey-year-ghost" aria-hidden="true">
                    {t(item.ghost || item.label)}
                  </div>

                  <div className="year-energy" aria-hidden="true">
                    <span />
                    <span />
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
