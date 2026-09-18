import { useEffect, useRef } from "react";
import "../styles/AboutMe.css";
import MahmoudAboutImage from "../assets/mahmoud-about.jpeg";

/* =========================================================
   DATA
========================================================= */

const skillGroups = [
  {
    title: "FRONTEND",
    short: "UI / EXPERIENCE",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React",
      "Next.js",
      "Responsive UI",
    ],
  },

  {
    title: "BACKEND",
    short: "LOGIC / APIs",
    skills: [
      "C#",
      "ASP.NET Core",
      "Node.js",
      "REST APIs",
      "JWT",
      "Authentication",
    ],
  },

  {
    title: "DATABASE",
    short: "DATA / STRUCTURE",
    skills: [
      "SQL",
      "SQL Server",
      "Entity Framework Core",
       "Mongo Db"
     , "Relational Design",
    ],
  },

  {
    title: "TOOLS",
    short: "BUILD / SHIP",
    skills: [
      "Git",
      "GitHub",
      "Vercel",
      "Docker",
      "VS Code",
      "Deployment",
    ],
  },
];

/* =========================================================
   COMPONENT
========================================================= */

function AboutMe() {
  const sectionRef = useRef(null);
  const revealRefs = useRef([]);

  /* =========================================================
     SCROLL REVEAL
  ========================================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(
              "is-revealed"
            );
          } else {
            /*
              نخلي الأنيميشن يشتغل تاني
              لو طلعت ورجعت للقسم.
            */
            entry.target.classList.remove(
              "is-revealed"
            );
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin:
          "-5% 0px -10% 0px",
      }
    );

    revealRefs.current.forEach(
      (element) => {
        if (element) {
          observer.observe(element);
        }
      }
    );

    return () => {
      observer.disconnect();
    };
  }, []);

  /* =========================================================
     SCROLL PROGRESS
  ========================================================= */

  useEffect(() => {
    let frame = null;

    const update = () => {
      const section =
        sectionRef.current;

      if (!section) {
        frame = null;
        return;
      }

      const rect =
        section.getBoundingClientRect();

      const viewport =
        window.innerHeight;

      const raw =
        (viewport - rect.top) /
        (viewport + rect.height);

      const progress =
        Math.max(
          0,
          Math.min(1, raw)
        );

      section.style.setProperty(
        "--about-scroll",
        progress
      );

      frame = null;
    };

    const requestUpdate = () => {
      if (frame !== null) return;

      frame =
        requestAnimationFrame(
          update
        );
    };

    update();

    window.addEventListener(
      "scroll",
      requestUpdate,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      requestUpdate
    );

    return () => {
      window.removeEventListener(
        "scroll",
        requestUpdate
      );

      window.removeEventListener(
        "resize",
        requestUpdate
      );

      if (frame !== null) {
        cancelAnimationFrame(
          frame
        );
      }
    };
  }, []);

  /* =========================================================
     REF HELPER
  ========================================================= */

  const registerReveal = (
    element
  ) => {
    if (
      element &&
      !revealRefs.current.includes(
        element
      )
    ) {
      revealRefs.current.push(
        element
      );
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-me"
      aria-labelledby="about-title"
    >
      {/* =====================================================
          TOP
      ====================================================== */}

      <div
        ref={registerReveal}
        className="about-top reveal-item"
      >
        <span>
          ABOUT ME
        </span>

        <span className="about-top-center">
          FULL-STACK DEVELOPER
        </span>

        <span>
          CAIRO / EGYPT
        </span>
      </div>

      {/* =====================================================
          BACKGROUND NAME
      ====================================================== */}

      <div
        className="about-background-name"
        aria-hidden="true"
      >
        <span>
          MAHMOUD
        </span>

        <span>
          AHMED
        </span>
      </div>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <div className="about-main">

        {/* ===================================================
            PHOTO
        ==================================================== */}

        <div
          ref={registerReveal}
          className="about-photo-column reveal-item"
        >
          <div className="about-photo-index">
            <span>
              MA
            </span>

            <i />
          </div>

          <figure className="about-photo">
            <img
              src={MahmoudAboutImage}
              alt="Mahmoud Ahmed working on his laptop"
              loading="lazy"
              decoding="async"
              width="1080"
              height="1920"
            />

            <div
              className="about-photo-filter"
              aria-hidden="true"
            />

            <div
              className="about-photo-grid"
              aria-hidden="true"
            />

            <div
              className="about-photo-scan"
              aria-hidden="true"
            />

            <div className="about-photo-meta">
              <span>
                MAHMOUD AHMED
              </span>

              <span>
                FULL-STACK
              </span>
            </div>

            <span
              className="about-photo-corner about-photo-corner-a"
              aria-hidden="true"
            />

            <span
              className="about-photo-corner about-photo-corner-b"
              aria-hidden="true"
            />
          </figure>

          <div className="about-photo-caption">
            <span>
              BUILDING DIGITAL PRODUCTS
            </span>

            <span>
              SINCE 2023
            </span>
          </div>
        </div>

        {/* ===================================================
            RIGHT
        ==================================================== */}

        <div className="about-content">

          {/* =================================================
              HEADING
          ================================================== */}

          <div
            ref={registerReveal}
            className="about-heading reveal-item"
          >
            <span className="about-kicker">
              THE PERSON BEHIND THE CODE
            </span>

            <h2 id="about-title">
              I BUILD
              <br />

              BOTH SIDES
              <br />

              <em>
                OF THE PRODUCT.
              </em>
            </h2>
          </div>

          {/* =================================================
              DESCRIPTION
          ================================================== */}

          <div
            ref={registerReveal}
            className="about-description reveal-item"
          >
            <p>
              I'm Mahmoud Ahmed, a
              full-stack developer who
              likes understanding the
              complete product — from the
              interface people interact
              with to the logic, APIs and
              data working behind it.
            </p>

            <p>
              I care about responsive
              interfaces, clean structure
              and the details that make
              software feel finished. My
              goal isn't only to make
              something work — it's to
              make it feel intentional.
            </p>
          </div>

          {/* =================================================
              PRINCIPLE
          ================================================== */}

          <div
            ref={registerReveal}
            className="about-principle reveal-item"
          >
            <span>
              HOW I WORK
            </span>

            <strong>
              DESIGN
              <i />

              BUILD
              <i />

              CONNECT
              <i />

              SHIP
            </strong>
          </div>

          {/* =================================================
              COMPACT STACK
          ================================================== */}

          <div
            ref={registerReveal}
            className="about-stack reveal-item"
          >
            <div className="about-stack-head">
              <span>
                MY STACK
              </span>

              <span>
                FULL-STACK TOOLKIT
              </span>
            </div>

            <div className="about-stack-grid">
              {skillGroups.map(
                (
                  group,
                  groupIndex
                ) => (
                  <article
                    className="about-stack-card"
                    key={group.title}
                    style={{
                      "--group-index":
                        groupIndex,
                    }}
                  >
                    <div className="about-stack-card-head">
                      <div>
                        <h3>
                          {group.title}
                        </h3>

                        <span>
                          {
                            group.short
                          }
                        </span>
                      </div>

                      <strong>
                        0
                        {groupIndex +
                          1}
                      </strong>
                    </div>

                    <div className="about-stack-skills">
                      {group.skills.map(
                        (
                          skill,
                          skillIndex
                        ) => (
                          <span
                            key={
                              skill
                            }
                            style={{
                              "--skill-index":
                                skillIndex,
                            }}
                          >
                            {skill}
                          </span>
                        )
                      )}
                    </div>

                    <span
                      className="about-stack-light"
                      aria-hidden="true"
                    />
                  </article>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================
          BOTTOM
      ====================================================== */}

      <div
        ref={registerReveal}
        className="about-bottom reveal-item"
      >
        <div className="about-bottom-statement">
          <span>
            CURRENT DIRECTION
          </span>

          <strong>
            BUILD BETTER.
            <br />
            GO DEEPER.
          </strong>
        </div>

        <p>
          Still learning. Still building.
          Still looking for harder
          problems and better ways to
          solve them.
        </p>

        <a href="#contact">
          LET'S BUILD SOMETHING

          <span>
            ↗
          </span>
        </a>
      </div>

      {/* =====================================================
          SCROLL ENERGY
      ====================================================== */}

      <div
        className="about-scroll-energy"
        aria-hidden="true"
      >
        <span className="about-scroll-energy-base" />

        <span className="about-scroll-energy-fill" />

        <span className="about-scroll-energy-core">
          <i />
        </span>
      </div>
    </section>
  );
}

export default AboutMe;