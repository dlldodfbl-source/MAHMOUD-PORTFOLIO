import { useEffect, useLayoutEffect, useState } from "react";

import Splash from "../components/Splash";
import Hero from "../components/Hero";
import ProjectsShowcase from "../components/ProjectsShowcase";
import WorkJourney from "../components/WorkJourney";
import AboutMe from "../components/AboutMe";
import Footer from "../components/Footer";
import ViewportActivity from "../components/ViewportActivity";
import ProjectGallery from "../components/ProjectGallery";

function Home() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 5500);

    return () => clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    // The portfolio mounts after the splash; restore Home before its first paint.
    // Hash destinations are handled separately by Navbar after their targets mount.
    if (!showSplash && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [showSplash]);

  return (
    <>
      {showSplash ? (
        <Splash />
      ) : (
        <ViewportActivity><main className="site">
          <Hero />
<ProjectsShowcase/>
        <WorkJourney/>
        <ProjectGallery/>
        <AboutMe/>
        <Footer/>
        </main></ViewportActivity>
      )}
    </>
  );
}

export default Home;
