import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaGithub, FaArrowRight } from "react-icons/fa";
import { usePublicContent } from "../content/usePublicContent.js";
import MetricText from "../content/MetricText.jsx";
import "./Projects.css";

// Original Image Assets
import EasyLearn from "../assets/easylearn-logo.svg";
import VIDESLOGO from "../assets/VIDES.png";
import TrurDrive from "../assets/TrueDrive.png";
import VasitumLogo from "../assets/vaistum.png";
import ANPRLOGO from "../assets/ANPRLOGO.jpeg";
import BlogstoryLogo from "../assets/BlogStory.png";
import RateExLogo from "../assets/RateEx.svg";
import PortfolioLogo from "../assets/Portfolio.svg";

// Mappings for older items seamlessly transitioning
const assetMap = {
  TrueDrive: {
    logo: TrurDrive,
    gradient: "navy-gradient",
  },
  EasyLearn: {
    logo: EasyLearn,
    gradient: "blue-gradient",
  },
  VIDES: {
    logo: VIDESLOGO,
    gradient: "white-gradient",
  },
  ANPR: {
    logo: ANPRLOGO,
    gradient: "from-rose-600",
  },
  BlogStory: {
    logo: BlogstoryLogo,
    gradient: "from-purple-600",
  },
  Vasitum: {
    logo: VasitumLogo,
    gradient: "royal-blue",
  },
  "Vasitum-Dashboard": {
    logo: VasitumLogo,
    gradient: "royal-blue",
  },
  Portfolio: {
    logo: PortfolioLogo,
    gradient: "portfolio-gradient",
  },
  "Portfolio CMS": {
    logo: PortfolioLogo,
    gradient: "portfolio-gradient",
  },
  RateEx: {
    logo: RateExLogo,
    gradient: "rateex-gradient",
  },
  "Vasitum Dashboard": {
    logo: VasitumLogo,
    gradient: "royal-blue",
  },
};

const caseStudyRoutes = {
  truedrive: "/projects/truedrive",
  vides: "/projects/vides",
  easylearn: "/projects/easylearn",
  portfolio: "/projects/portfolio",
  "portfolio cms": "/projects/portfolio",
  rateex: "/projects/rateex",
  blogstory: "/projects/blogstory",
  anpr: "/projects/anpr",
  "vasitum dashboard": "/projects/vasitum-dashboard",
};

const normalizeProjectTitle = (title) =>
  title.trim().toLowerCase().replace(/[-_]+/g, " ");

const MotionDiv = motion.div;

const Projects = () => {
  const { projects } = usePublicContent();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const previewFrame = useRef(0);
  const previewPointer = useRef(null);

  useEffect(() => () => cancelAnimationFrame(previewFrame.current), []);

  const movePreview = (event) => {
    if (reducedMotion || event.pointerType !== "mouse") return;

    previewPointer.current = {
      banner: event.currentTarget,
      x: event.clientX,
      y: event.clientY,
    };
    if (previewFrame.current) return;

    previewFrame.current = requestAnimationFrame(() => {
      previewFrame.current = 0;
      const { banner, x, y } = previewPointer.current;
      if (!banner.isConnected) return;

      const bounds = banner.getBoundingClientRect();
      const offsetX = (x - bounds.left) / bounds.width - 0.5;
      const offsetY = (y - bounds.top) / bounds.height - 0.5;
      banner.style.setProperty("--preview-x", `${offsetX * 14}px`);
      banner.style.setProperty("--preview-y", `${offsetY * 14}px`);
      banner.style.setProperty("--preview-tilt-x", `${offsetX * 3}deg`);
      banner.style.setProperty("--preview-tilt-y", `${offsetY * -3}deg`);
    });
  };

  const resetPreview = (event) => {
    cancelAnimationFrame(previewFrame.current);
    previewFrame.current = 0;
    previewPointer.current = null;
    ["--preview-x", "--preview-y", "--preview-tilt-x", "--preview-tilt-y"].forEach(
      (property) => event.currentTarget.style.removeProperty(property),
    );
  };

  return (
    <section id="projects" className="projects-section">
      <div className="projects-container">
        {/* Header */}
        <MotionDiv
          className="section-header projects-header"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2>
            <span className="gradient-text">PROJECTS</span>
          </h2>
          <p className="section-subtext">
            Exploring multiple domains through projects in{" "}
            <strong>Full-Stack, AI, CV,</strong> and <strong>LLMs</strong>
          </p>
        </MotionDiv>

        {/* Grid */}
        <div className="projects-grid">
          {projects.length === 0 ? (
            <p>
              No projects to display yet. Add some from the Admin Dashboard!
            </p>
          ) : (
            projects.map((project, index) => {
              const mappedAssets = assetMap[project.title] || {
                logo: "",
                gradient: "default-gradient",
              };
              const normalizedTitle = normalizeProjectTitle(project.title);
              const caseStudyRoute = caseStudyRoutes[normalizedTitle];
              const projectLogo =
                ["portfolio", "portfolio cms", "rateex"].includes(normalizedTitle)
                  ? mappedAssets.logo
                  : project.logo || mappedAssets.logo;
              const projectTech = project.tech
                .split(",")
                .map((tech) => tech.trim())
                .filter(Boolean);

              return (
                <MotionDiv
                  key={project.id}
                  className={`project-card${
                    caseStudyRoute ? " project-card--clickable" : ""
                  }${
                    normalizedTitle === "easylearn"
                      ? " project-card--easylearn"
                      : ""
                  }${
                    normalizedTitle === "vides" ? " project-card--vides" : ""
                  }`}
                  onClick={(event) => {
                    if (
                      !caseStudyRoute ||
                      event.target.closest("a, button")
                    ) {
                      return;
                    }
                    navigate(caseStudyRoute);
                  }}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: (index % 2) * 0.08 }}
                >
                  {/* Project preview */}
                  <div
                    className={`project-banner ${mappedAssets.gradient}`}
                    onPointerMove={movePreview}
                    onPointerLeave={resetPreview}
                    onPointerCancel={resetPreview}
                  >
                    {projectLogo && (
                      <img
                        src={projectLogo}
                        alt={`${project.title} logo`}
                        className="project-logo"
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div className="project-content">
                    <span className="project-period">{project.period}</span>
                    <h3>{project.title}</h3>
                    <p><MetricText text={project.description} /></p>

                    {/* Tech Stack */}
                    <div className="project-tech">
                      {projectTech.map((tech, i) => (
                        <span key={i}>{tech}</span>
                      ))}
                    </div>

                    {/* Links */}
                    <div className="project-links">
                      {caseStudyRoute && (
                        <Link
                          to={caseStudyRoute}
                          className="project-case-study-link"
                        >
                          <span>View case study</span>
                          <FaArrowRight aria-hidden="true" />
                        </Link>
                      )}
                      {project.github && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          className="project-source-link"
                        >
                          <FaGithub aria-hidden="true" />
                          <span>Source</span>
                        </a>
                      )}
                    </div>
                  </div>
                </MotionDiv>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default Projects;
