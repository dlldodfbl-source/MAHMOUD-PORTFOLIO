import { useEffect, useState } from "react";
import "../styles/Navbar.css";

import {
  LuHouse,
  LuPanelsTopLeft,
  LuBot,
  LuCrown,
} from "react-icons/lu";

function Navbar() {
  const [activeSection, setActiveSection] = useState("home");
  const [navOpen, setNavOpen] = useState(true);

  useEffect(() => {
    const sections = ["home", "work", "ai"];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: null,
        threshold: 0.45,
      }
    );

    sections.forEach((id) => {
      const section = document.getElementById(id);

      if (section) {
        observer.observe(section);
      }
    });

    return () => observer.disconnect();
  }, []);

  const navItems = [
    {
      id: "home",
      label: "HOME",
      icon: <LuHouse />,
    },
    {
      id: "work",
      label: "PROJECTS",
      icon: <LuPanelsTopLeft />,
    },
    {
      id: "ai",
      label: "AI ASSISTANT",
      icon: <LuBot />,
    },
  ];

  return (
    <>
      <header
        className={`new-navbar ${
          navOpen ? "nav-expanded" : "nav-collapsed"
        }`}
      >
        {/* =========================
            BRAND
        ========================== */}

        <a href="#home" className="nav-brand">

          <div className="brand-top">
            <span className="brand-ma">MA</span>

            <span className="brand-crown">
              <LuCrown />
            </span>
          </div>

          <span className="brand-role">
            FULL-STACK DEVELOPER
          </span>

        </a>


        {/* =========================
            LINKS
        ========================== */}

        <nav className="nav-items">

          {navItems.map((item, index) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-node ${
                activeSection === item.id
                  ? "nav-active"
                  : ""
              }`}
              onClick={() => setActiveSection(item.id)}
              style={{
                "--delay": `${index * 0.12}s`,
              }}
            >

              <div className="nav-node-icon">

                <span className="icon-aura"></span>

                <span className="icon-orbit"></span>

                <span className="icon-main">
                  {item.icon}
                </span>

              </div>

              <span className="nav-node-label">
                {item.label}
              </span>

              <span className="active-track">
                <span></span>
              </span>

            </a>
          ))}

        </nav>


        {/* =========================
            TOGGLE
        ========================== */}

        <button
          className={`nav-visibility-toggle ${
            navOpen ? "toggle-open" : "toggle-closed"
          }`}
          onClick={() => setNavOpen((prev) => !prev)}
          aria-label={
            navOpen
              ? "Hide navigation"
              : "Show navigation"
          }
        >
          <span className="toggle-ring"></span>

          <span className="toggle-symbol">
            <i></i>
            <i></i>
            <i></i>
          </span>

          <span className="toggle-live"></span>
        </button>

      </header>


      {/* =========================
          CENTER BRAND
      ========================== */}

      <div
        className={`center-brand-reveal ${
          navOpen
            ? "center-brand-hidden"
            : "center-brand-visible"
        }`}
      >

        <div className="center-brand-glow"></div>

        <div className="center-brand-content">

          <div className="center-brand-top">

            <span>MA</span>

            <LuCrown />

          </div>

          <span className="center-brand-role">
            FULL-STACK DEVELOPER
          </span>

          <div className="center-brand-line">
            <span></span>
          </div>

        </div>

      </div>
    </>
  );
}

export default Navbar;