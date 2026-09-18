import { useEffect, useState } from "react";

import Splash from "../components/Splash";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ProjectsShowcase from "../components/ProjectsShowcase";
import WorkJourney from "../components/WorkJourney";
import AboutMe from "../components/AboutMe";
import Footer from "../components/Footer";

function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [navOpen, setNavOpen] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash ? (
        <Splash />
      ) : (
        <main className={navOpen ? "site nav-open" : "site nav-closed"}>
          {/* <Navbar
            navOpen={navOpen}
            setNavOpen={setNavOpen}
          /> */}

          <Hero navOpen={navOpen} />
<ProjectsShowcase/>
        <WorkJourney/>
        <AboutMe/>
        <Footer/>
        </main>
      )}
    </>
  );
}

export default Home;