import { useState } from "react";

import "../styles/Hero.css";
import MahmoudImage from "../assets/mahmoud.png";

import {
  FaReact,
  FaHtml5,
  FaCss3Alt,
  FaJava,
  FaServer,
  FaDatabase,
  FaCode,
  FaLeaf,
} from "react-icons/fa";

import { HiOutlineArrowDown } from "react-icons/hi2";

function Hero() {
  const [photoUp, setPhotoUp] = useState(false);

  const outerTech = [
    {
      icon: <FaReact />,
      name: "REACT",
    },
    {
      icon: <FaHtml5 />,
      name: "HTML",
    },
    {
      icon: <FaCss3Alt />,
      name: "CSS",
    },
    {
      icon: <FaJava />,
      name: "JAVA",
    },
  ];

  const innerTech = [
    {
      icon: <FaCode />,
      name: "C#",
    },
    {
      icon: <FaServer />,
      name: "API",
    },
    {
      icon: <FaDatabase />,
      name: "SQL",
    },
    {
      icon: <FaLeaf />,
      name: "MONGO",
    },
  ];

  return (
    <section
      id="home"
      className={`hero ${photoUp ? "photo-up" : ""}`}
    >
      {/* =====================================
          BACKGROUND
      ====================================== */}

      <div className="hero-background">
        <div className="bg-light bg-light-left"></div>
        <div className="bg-light bg-light-photo"></div>

        <div className="hero-bg-line hero-bg-line-one"></div>
        <div className="hero-bg-line hero-bg-line-two"></div>
        <div className="hero-bg-line hero-bg-line-three"></div>

        <div className="moving-dot hero-dot-1"></div>
        <div className="moving-dot hero-dot-2"></div>
        <div className="moving-dot hero-dot-3"></div>

        <div className="hero-grain"></div>
      </div>

      {/* =====================================
          TOP META
      ====================================== */}

      <div className="hero-meta">
        <div className="hero-status">
          <span className="status-dot"></span>
        </div>

        <span className="hero-meta-right"></span>
      </div>

      {/* =====================================
          MAIN
      ====================================== */}

      <div className="hero-container">

        {/* =====================================
            LEFT
        ====================================== */}

        <div className="hero-content">
          <div className="hero-intro-label">
            <span></span>
          </div>

          <h1 className="hero-title">
            <span className="title-small">
              SOFTWARE
            </span>

            <span className="title-big">
              ENGINEER
            </span>
          </h1>

          <div className="hero-description-row">
            <span className="description-line"></span>

            <p>
              I design, build and ship complete digital products from
              frontend interfaces to backend systems.
            </p>
          </div>

          <div className="hero-mini-info">
            <div></div>
            <div></div>
            <div></div>
          </div>
        </div>

        {/* =====================================
            RIGHT
        ====================================== */}

        <div className="hero-visual">

          <div className="solar-system">
            <span className="visual-number">
              01
            </span>

            <span className="visual-word">
              MA
            </span>

            <div className="photo-light"></div>

            <div className="orbit-background-ring orbit-bg-one"></div>
            <div className="orbit-background-ring orbit-bg-two"></div>

            {/* OUTER */}

            <div className="tech-orbit tech-orbit-outer">
              {outerTech.map((tech, index) => {
                const angle = index * 90;

                return (
                  <div
                    className="tech-node"
                    key={tech.name}
                    style={{
                      "--angle": `${angle}deg`,
                      "--counter-angle": `${-angle}deg`,
                    }}
                  >
                    <div className="tech-bubble tech-bubble-outer">
                      <span className="tech-bubble-aura"></span>

                      <div className="tech-icon">
                        {tech.icon}
                      </div>

                      <small>
                        {tech.name}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* INNER */}

            <div className="tech-orbit tech-orbit-inner">
              {innerTech.map((tech, index) => {
                const angle = index * 90 + 45;

                return (
                  <div
                    className="tech-node"
                    key={tech.name}
                    style={{
                      "--angle": `${angle}deg`,
                      "--counter-angle": `${-angle}deg`,
                    }}
                  >
                    <div className="tech-bubble tech-bubble-inner">
                      <span className="tech-bubble-aura"></span>

                      <div className="tech-icon">
                        {tech.icon}
                      </div>

                      <small>
                        {tech.name}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* PHOTO */}

            <div className="photo-system">
              <span className="electric-ring electric-ring-one"></span>
              <span className="electric-ring electric-ring-two"></span>
              <span className="electric-ring electric-ring-three"></span>

              <div className="photo-container">
                <div className="photo-border"></div>

                <img
                  src={MahmoudImage}
                  alt="Mahmoud Ahmed"
                  className="mahmoud-image"
                />

                <div className="photo-overlay"></div>

                <div className="photo-scan"></div>
              </div>
            </div>
          </div>

          {/* UP / DOWN */}

        

        </div>
      </div>

      <div className="hero-bottom"></div>
    </section>
  );
}

export default Hero;