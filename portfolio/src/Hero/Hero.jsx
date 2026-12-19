import "./Hero.css";
import profileImg from "../assets/profile.jpg";
import profileSmall from "../assets/profile-800.jpg";
import { motion, useReducedMotion } from "framer-motion";
import { FaArrowDown, FaArrowRight } from "react-icons/fa";
import TaglineStrip from "../TaglineStrip";
import AbstractRibbon from "./AbstractRibbon";

const MotionDiv = motion.div;

const Hero = () => {
  const reducedMotion = useReducedMotion();
  return (
    <section id="home" className="hero">
      <div className="hero-container">
        {/* Text CONTENT */}
        <MotionDiv
          className="hero-text"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h1 className="hero-title">
            <span className="hero-greeting">Hi, I’m </span>
            <span className="gradient-text">Rishabh Surana</span>
          </h1>

          <p className="hero-credentials">
            <strong>Software Engineer</strong>
            <span aria-hidden="true">·</span>
            <span>B.Tech CSE (AI/ML), Bennett University</span>
          </p>

          <p className="hero-tagline">
            I build intelligent systems, not just scripts.
          </p>

          <p className="hero-subtext">
            From custom AI/ML pipelines to reliable, scalable systems, I bring
            core development skills together with product-focused
            infrastructure.
          </p>

          <div className="hero-buttons">
            <a href="#projects" className="btn primary glass-button">
              View Projects <FaArrowDown aria-hidden="true" />
            </a>
            <a
              href="https://drive.google.com/uc?export=download&id=1nM729CremlCaPDt--d75wJFrxIE6lZ4h"
              target="_blank"
              rel="noopener noreferrer"
              className="btn secondary glass-button"
            >
              Download Resume <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </MotionDiv>

        {/* Profile IMAGE */}
        <MotionDiv
          className="hero-image"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        >
          <AbstractRibbon />
          <div className="profile-frame">
            <img
              src={profileSmall}
              srcSet={`${profileSmall} 800w, ${profileImg} 1254w`}
              sizes="(max-width: 760px) 170px, (max-width: 1600px) 22vw, 350px"
              alt="Rishabh Surana"
              width="1254"
              height="1254"
              fetchPriority="high"
            />
          </div>
        </MotionDiv>
      </div>
      <TaglineStrip />
    </section>
  );
};

export default Hero;
