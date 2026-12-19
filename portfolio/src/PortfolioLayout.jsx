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

    const main = mainRef.current;
    const headerSelector = ".section-header:not(.projects-header):not(.blogs-header)";
    const contentSelector = [
      ".skills-card",
      ".experience-card",
      ".developer-profile-card",
      ".education-card",
      ".achievement-card",
      ".contact-top",
      ".contact-form",
    ].join(", ");
    const revealSelector = `${headerSelector}, ${contentSelector}`;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add(
          target.matches(headerSelector) ? "section-entered" : "content-entered",
        );
        observer.unobserve(target);
      });
    }, { threshold: 0.15 });

    const observeContent = () => {
      main.querySelectorAll(revealSelector).forEach((element) => {
        if (!element.classList.contains("section-entered") && !element.classList.contains("content-entered")) {
          observer.observe(element);
        }
      });
    };

    observeContent();

    // CMS refreshes can introduce new rows after the initial render.
    const changes = "MutationObserver" in window
      ? new MutationObserver((records) => {
          if (records.some((record) => record.addedNodes.length > 0)) observeContent();
        })
      : null;
    changes?.observe(main, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      changes?.disconnect();
    };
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
