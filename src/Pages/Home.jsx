import { useEffect, useState } from "react";

import Splash from "../components/Splash";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";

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
          <Navbar
            navOpen={navOpen}
            setNavOpen={setNavOpen}
          />

          <Hero navOpen={navOpen} />
        </main>
      )}
    </>
  );
}

export default Home;