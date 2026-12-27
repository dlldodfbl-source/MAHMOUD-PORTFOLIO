import { publicT as t, useLanguage } from "../lib/i18n";
import { useEffect, useRef } from "react";
import "../styles/Footer.css";

import { FaInstagram, FaTiktok } from "react-icons/fa6";

import { FiArrowUpRight } from "react-icons/fi";

/* =========================================================
   SOCIALS
========================================================= */

const socials = [
  {
    name: "INSTAGRAM",
    handle: "@mahmoudahmad446",
    href: "https://www.instagram.com/mahmoudahmad446/",
    Icon: FaInstagram,
  },

  {
    name: "TIKTOK",
    handle: "@.ma7moud_a7med_446",
    href: "https://www.tiktok.com/@.ma7moud_a7med_446",
    Icon: FaTiktok,
  },

];

/* =========================================================
   FOOTER
========================================================= */

function Footer() {
  useLanguage();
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
      >{t("MAHMOUD")}</div>

      {/* =====================================================
          TOP META
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-meta footer-reveal"
      >
        <span>{t("MAHMOUD AHMED")}</span>


        <span>{t("FULL-STACK DEVELOPER")}</span>
      </div>

      {/* =====================================================
          MAIN CTA
      ====================================================== */}

      <div
        ref={registerReveal}
        className="footer-main footer-reveal"
      >
        <span className="footer-kicker">{t("HAVE SOMETHING IN MIND?")}</span>

        <a
          href="/contact"
          className="footer-title"
        >
          <span>{t("LET'S BUILD")}</span>

          <span className="footer-title-bottom">{t("SOMETHING")}<i>
              <FiArrowUpRight />
            </i>
          </span>
        </a>

        <p>{t("Tell me about your website, application or dashboard")}</p>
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


                  <Icon />
                </div>

                <div className="footer-social-bottom">
                  <div>
                    <strong>
                      {t(social.name)}
                    </strong>

                    <span>
                      {t(social.handle)}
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
