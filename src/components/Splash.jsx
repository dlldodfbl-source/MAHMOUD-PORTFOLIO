import "../styles/splash.css";

import {
  FaReact,
  FaJs,
  FaHtml5,
  FaCss3Alt,
  FaGithub,
  FaNodeJs,
} from "react-icons/fa";

import {
  SiVite,
  SiTypescript,
} from "react-icons/si";

function Splash() {
  return (
    <section className="splash">

      {/* INTRO BACKGROUND */}
      <div className="bg-flash"></div>

      <div className="energy-ring ring-1"></div>
      <div className="energy-ring ring-2"></div>

      <div className="scan-light"></div>

      {/* BACKGROUND */}
      <div className="splash-grid"></div>
      <div className="vignette"></div>

      {/* ICONS */}
      <div className="icons-layer">

        <div className="drop-icon icon1">
          <FaReact />
        </div>

        <div className="drop-icon icon2">
          <FaJs />
        </div>

        <div className="drop-icon icon3">
          <FaHtml5 />
        </div>

        <div className="drop-icon icon4">
          <FaCss3Alt />
        </div>

        <div className="drop-icon icon5">
          <FaGithub />
        </div>

        <div className="drop-icon icon6">
          <FaNodeJs />
        </div>

        <div className="drop-icon icon7">
          <SiVite />
        </div>

        <div className="drop-icon icon8">
          <SiTypescript />
        </div>

      </div>

      {/* MAIN CONTENT */}
      <div className="intro-content">

        <p className="welcome-text">
          WELCOME TO
        </p>

        <div className="title-wrapper">

          <h1 className="developer-name">
            <span className="mahmoud">
              MAHMOUD
            </span>

            <span className="ahmed">
              AHMED
            </span>
          </h1>

          <div className="portfolio-text">
            PORTFOLIO
          </div>

        </div>

        <p className="developer-role">
          FULL-STACK DEVELOPER
        </p>

      </div>

      {/* DETAILS */}

      <div className="bottom-number">
        01
      </div>

      <div className="bottom-label">
        CREATIVE DEVELOPER
      </div>

    </section>
  );
}

export default Splash;