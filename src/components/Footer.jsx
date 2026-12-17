import { useEffect, useRef } from "react";
import "../styles/Footer.css";

import {
  FaInstagram,
  FaGithub,
  FaTiktok,
  FaArrowUp,
} from "react-icons/fa6";

import { FiArrowUpRight } from "react-icons/fi";

/* =========================================================
   SOCIALS
========================================================= */

const socials = [
  {
    name: "INSTAGRAM",
    handle: "@mahmoud",
    href: "#",
    Icon: FaInstagram,
  },

  {
    name: "TIKTOK",
    handle: "@mahmoud",
    href: "#",
    Icon: FaTiktok,
  },

  {
    name: "GITHUB",
    handle: "MAHMOUD AHMED",
    href: "#",
    Icon: FaGithub,
  },
];

/* =========================================================
   FOOTER
========================================================= */

function Footer() {
  const footerRef = useRef(null);
  const revealRefs = useRef([]);

  /* =========================================================
     REVEAL
  ========================================================= */

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle(
            "is-visible",
            entry.isIntersecting
          );
        });
      },
      {
        threshold: 0.12,
        rootMargin: "-5% 0px -5% 0px",
      }
    );

    revealRefs.current.forEach((element) => {
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  /* =========================================================
     SCROLL PROGRESS
  ========================================================= */

  useEffect(() => {
    let frame = null;
    let previous = -1;
    let nearby = true;
    const ghost = footerRef.current.querySelector('.footer-ghost');
    const progressBar = footerRef.current.querySelector('.footer-progress span');

    const update = () => {
      const footer = footerRef.current;

      if (!footer) {
        frame = null;
        return;
      }

      const rect =
        footer.getBoundingClientRect();

      const viewport =
        window.innerHeight;

      const raw =
        (viewport - rect.top) /
        (viewport + rect.height);

      const progress = Math.max(
        0,
        Math.min(1, raw)
      );

      if (progress !== previous) {
        ghost.style.transform = `translate3d(${(progress - .5) * -75}px,0,0)`;
        progressBar.style.transform = `scaleY(${progress})`;
      }
      previous = progress;

      frame = null;
    };

    const onScroll = () => {
      if (!nearby || document.hidden || frame !== null) return;

      frame =
        requestAnimationFrame(update);
    };

    update();
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = true;
      onScroll();
      nearby = entry.isIntersecting;
    }, { rootMargin: '150px 0px' });
    visibility.observe(footerRef.current);

    window.addEventListener(
      "scroll",
      onScroll,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      onScroll
    );

    return () => {
      visibility.disconnect();
      window.removeEventListener(
        "scroll",
        onScroll
      );

      window.removeEventListener(
        "resize",
        onScroll
      );

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  /* =========================================================
     REGISTER REVEAL
  ========================================================= */

  const registerReveal = (element) => {
    if (
      element &&
      !revealRefs.current.includes(element)
    ) {
      revealRefs.current.push(element);
    }
  };

  /* =========================================================
     BACK TO TOP
  ========================================================= */

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer
      ref={footerRef}
      className="site-footer"
    >
      {/* =====================================================
          BACKGROUND NAME
      ====================================================== */}

      <div
        className="footer-ghost"
        aria-hidden="true"
      >
        MAHMOUD
      </div>

      {/* =====================================================
          TOP META
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-meta footer-reveal"
      >
        <span>
          MAHMOUD AHMED
        </span>

        <div className="footer-status">
          <i />

          AVAILABLE FOR SELECT PROJECTS
        </div>

        <span>
          FULL-STACK DEVELOPER
        </span>
      </div>

      {/* =====================================================
          MAIN CTA
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-main footer-reveal"
      >
        <span className="footer-kicker">
          HAVE SOMETHING IN MIND?
        </span>

        <a
          href="#contact"
          className="footer-title"
        >
          <span>
            LET&apos;S BUILD
          </span>

          <span className="footer-title-bottom">
            SOMETHING

            <i>
              <FiArrowUpRight />
            </i>
          </span>
        </a>

        <p>
          A website, web application,
          dashboard or backend system —
          if the idea is worth building,
          let&apos;s talk about it.
        </p>
      </div>

      {/* =====================================================
          SOCIALS
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-socials footer-reveal"
      >
        {socials.map(
          (
            social,
            index
          ) => {
            const Icon =
              social.Icon;

            return (
              <a
                key={social.name}
                href={social.href}
                className="footer-social"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  "--social-index":
                    index,
                }}
              >
                <div className="footer-social-top">
                  <span>
                    0{index + 1}
                  </span>

                  <Icon />
                </div>

                <div className="footer-social-bottom">
                  <div>
                    <strong>
                      {social.name}
                    </strong>

                    <span>
                      {social.handle}
                    </span>
                  </div>

                  <FiArrowUpRight className="footer-social-arrow" />
                </div>

                <span
                  className="footer-social-light"
                  aria-hidden="true"
                />
              </a>
            );
          }
        )}
      </div>

      {/* =====================================================
          BOTTOM
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-bottom footer-reveal"
      >
        <div className="footer-bottom-left">
          <span>
            © 2026
          </span>

          <span>
            MAHMOUD AHMED
          </span>
        </div>

        <div className="footer-bottom-center">
          DESIGNED &amp; BUILT FROM SCRATCH
        </div>

        <button
          type="button"
          className="footer-top-button"
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          <span>
            BACK TO TOP
          </span>

          <i>
            <FaArrowUp />
          </i>
        </button>
      </div>

      {/* =====================================================
          SIDE PROGRESS
      ====================================================== */}

      <div
        className="footer-progress"
        aria-hidden="true"
      >
        <span />
      </div>
    </footer>
  );
}

export default Footer;
