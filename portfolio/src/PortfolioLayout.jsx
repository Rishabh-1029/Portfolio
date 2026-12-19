import { useEffect, useRef } from "react";
import Navbar from "./Navbar/Navbar";
import Hero from "./Hero/Hero";
import Skills from "./Skills/Skills";
import Experience from "./Experience/Experience";
import Projects from "./Project/Projects";
import Education from "./Education/Education";
import Achievements from "./Achievements/Achievements";
import DeveloperProfiles from "./DeveloperProfiles/DeveloperProfiles";
import Blogs from "./Blogs/Blogs";
import Contact from "./Contact/Contact";
import Footer from "./Footer/Footer";

function PortfolioLayout() {
  const mainRef = useRef(null);

  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("section-entered");
        observer.unobserve(target);
      });
    }, { threshold: 0.15 });

    mainRef.current.querySelectorAll(".section-header:not(.projects-header):not(.blogs-header)")
      .forEach((header) => observer.observe(header));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="portfolio-home">
      <Navbar />
      <main ref={mainRef}>
        <Hero />
        <Skills />
        <Experience />
        <Projects />
        <DeveloperProfiles />
        <Education />
        <Blogs />
        <Achievements />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default PortfolioLayout;
