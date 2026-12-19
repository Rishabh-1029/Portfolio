import { useEffect, useRef, useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import "./Navbar.css";

const links = [
  ["home", "Home"],
  ["skills", "Skills"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["developer-profiles", "Profiles"],
  ["education", "Education"],
  ["blogs", "Blogs"],
  ["achievements", "Achievements"],
  ["contact", "Connect"],
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 16);
      const activationLine = window.innerHeight * 0.32;
      const current = [...links].reverse().find(([id]) =>
        document.getElementById(id)?.getBoundingClientRect().top <= activationLine
      );
      setActiveSection(current?.[0] || "home");
      const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));
      navRef.current?.style.setProperty("--page-progress", String(progress));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const sizeObserver = "ResizeObserver" in window
      ? new ResizeObserver(onScroll)
      : null;
    sizeObserver?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      sizeObserver?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <nav ref={navRef} className={`navbar${scrolled ? " navbar--scrolled" : ""}${menuOpen ? " navbar--open" : ""}`} aria-label="Main navigation">
      <div className="nav-container">
        <a href="#home" className="nav-home" aria-current={activeSection === "home" ? "location" : undefined} onClick={() => setMenuOpen(false)}>
          <span aria-hidden="true" className="nav-mark">{"</>"}</span>
          Home
        </a>
        <button
          ref={menuButton}
          type="button"
          className="nav-hamburger"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="portfolio-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <ul id="portfolio-navigation" className={`nav-links${menuOpen ? " active" : ""}`}>
          {links.slice(1).map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={() => setMenuOpen(false)}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
