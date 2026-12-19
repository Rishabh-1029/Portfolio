import React, { useState, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaSearchMinus,
  FaSearchPlus,
  FaUndoAlt,
} from "react-icons/fa";
import { usePublicContent } from "../content/usePublicContent.js";
import "./Blogs.css";

const MotionDiv = motion.div;

const getMermaidConfig = () => {
  const styles = getComputedStyle(document.documentElement);
  const color = (token) => styles.getPropertyValue(token).trim();

  return {
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      background: color("--bg-color"),
      primaryColor: color("--surface"),
      primaryTextColor: color("--text-primary"),
      primaryBorderColor: color("--primary-accent"),
      lineColor: color("--secondary-accent"),
      secondaryColor: color("--bg-secondary"),
      tertiaryColor: color("--bg-color"),
      clusterBkg: color("--surface"),
      clusterBorder: color("--secondary-accent"),
      edgeLabelBackground: color("--surface"),
      fontFamily: "Inter, sans-serif",
    },
  };
};

let mermaidRenderCount = 0;
let mermaidLoadPromise;

const MERMAID_MIN_ZOOM = 0.5;
const MERMAID_MAX_ZOOM = 2.5;
const MERMAID_ZOOM_STEP = 0.25;

const loadMermaid = () => {
  if (!mermaidLoadPromise) {
    mermaidLoadPromise = import("mermaid")
      .then(({ default: mermaid }) => {
        mermaid.initialize(getMermaidConfig());
        return mermaid;
      })
      .catch((error) => {
        mermaidLoadPromise = undefined;
        throw error;
      });
  }

  return mermaidLoadPromise;
};

const getMarkdownCodeText = (children) =>
  React.Children.toArray(children)
    .map((child) =>
      typeof child === "string" || typeof child === "number" ? child : "",
    )
    .join("")
    .replace(/\n$/, "");

const MermaidDiagram = ({ chart }) => {
  const [renderResult, setRenderResult] = useState({ svg: "", error: "" });
  const [zoom, setZoom] = useState(1);
  const diagramId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const updateZoom = (amount) => {
    setZoom((currentZoom) =>
      Math.min(
        MERMAID_MAX_ZOOM,
        Math.max(MERMAID_MIN_ZOOM, Number((currentZoom + amount).toFixed(2))),
      ),
    );
  };

  useEffect(() => {
    const source = chart.trim();
    let isActive = true;

    setZoom(1);

    if (!source) {
      setRenderResult({ svg: "", error: "" });
      return () => {
        isActive = false;
      };
    }

    setRenderResult({ svg: "", error: "" });

    const renderDiagram = async () => {
      try {
        const mermaid = await loadMermaid();
        const id = `blog-mermaid-${diagramId}-${mermaidRenderCount++}`;
        const { svg } = await mermaid.render(id, source);

        if (isActive) {
          setRenderResult({ svg, error: "" });
        }
      } catch (error) {
        console.error("Unable to render Mermaid diagram:", error);

        if (isActive) {
          setRenderResult({
            svg: "",
            error: "Diagram could not be rendered.",
          });
        }
      }
    };

    renderDiagram();

    return () => {
      isActive = false;
    };
  }, [chart, diagramId]);

  if (renderResult.error) {
    return (
      <div className="mermaid-diagram mermaid-diagram-error">
        <p>{renderResult.error}</p>
        <pre>
          <code>{chart}</code>
        </pre>
      </div>
    );
  }

  if (!renderResult.svg) {
    return (
      <div
        className="mermaid-diagram mermaid-diagram-loading"
        aria-label="Rendering Mermaid diagram"
      />
    );
  }

  return (
    <div className="mermaid-diagram">
      <div className="mermaid-diagram-toolbar">
        <button
          type="button"
          onClick={() => updateZoom(-MERMAID_ZOOM_STEP)}
          disabled={zoom <= MERMAID_MIN_ZOOM}
          aria-label="Zoom out"
          title="Zoom out"
        >
          <FaSearchMinus />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          disabled={zoom === 1}
          aria-label="Reset zoom"
          title="Reset zoom"
        >
          <FaUndoAlt />
        </button>
        <span className="mermaid-diagram-zoom">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => updateZoom(MERMAID_ZOOM_STEP)}
          disabled={zoom >= MERMAID_MAX_ZOOM}
          aria-label="Zoom in"
          title="Zoom in"
        >
          <FaSearchPlus />
        </button>
      </div>
      <div className="mermaid-diagram-viewport">
        <div
          className="mermaid-diagram-stage"
          style={{ width: `${zoom * 100}%` }}
          dangerouslySetInnerHTML={{ __html: renderResult.svg }}
        />
      </div>
    </div>
  );
};

const markdownComponents = {
  pre({ children, ...props }) {
    const child = React.Children.toArray(children)[0];
    const className =
      React.isValidElement(child) && typeof child.props?.className === "string"
        ? child.props.className
        : "";

    if (className.split(/\s+/).includes("language-mermaid")) {
      return (
        <MermaidDiagram chart={getMarkdownCodeText(child.props.children)} />
      );
    }

    return <pre {...props}>{children}</pre>;
  },
};

const Blogs = () => {
  const { blogs } = usePublicContent();
  const [activeBlog, setActiveBlog] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const modalRef = useRef(null);
  const openerRef = useRef(null);
  const imageViewerRef = useRef(null);
  const imageButtonRef = useRef(null);
  const imageOpenRef = useRef(false);

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const utcString = isoString.endsWith("Z") ? isoString : `${isoString}Z`;
    return new Date(utcString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getPlainText = (markdown = "") =>
    markdown
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_>#-]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const getBlogPreview = (content) => {
    const preview = getPlainText(content);
    return preview.length > 150
      ? `${preview.slice(0, 150).trim()}...`
      : preview;
  };

  const getReadingTime = (content) => {
    const wordCount = getPlainText(content).split(" ").filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / 180));
  };

  const itemsPerPage = 3;
  const totalPages = Math.ceil(blogs.length / itemsPerPage);
  const lastPage = Math.max(totalPages - 1, 0);
  const safeCurrentPage = Math.min(currentPage, lastPage);
  const currentBlogs = blogs.slice(
    safeCurrentPage * itemsPerPage,
    (safeCurrentPage + 1) * itemsPerPage,
  );

  // Pause automatic pagination while a visitor is reading or interacting.
  useEffect(() => {
    if (totalPages <= 1 || isHovered || isFocused || isPaused || activeBlog || reducedMotion) return;
    const interval = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 12000);
    return () => clearInterval(interval);
  }, [totalPages, isHovered, isFocused, isPaused, activeBlog, reducedMotion]);

  useEffect(() => {
    if (!activeBlog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalRef.current?.querySelector("button")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (imageOpenRef.current) {
          imageOpenRef.current = false;
          setIsImageOpen(false);
          requestAnimationFrame(() => imageButtonRef.current?.focus());
        } else {
          setActiveBlog(null);
        }
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = imageOpenRef.current
        ? imageViewerRef.current?.querySelectorAll('button:not(:disabled), a[href]')
        : modalRef.current?.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      openerRef.current?.focus();
    };
  }, [activeBlog]);

  const openModal = (blog) => {
    openerRef.current = document.activeElement;
    setActiveBlog(blog);
  };

  const closeModal = () => {
    imageOpenRef.current = false;
    setIsImageOpen(false);
    setActiveBlog(null);
  };

  const openImage = () => {
    imageOpenRef.current = true;
    setIsImageOpen(true);
    requestAnimationFrame(() => imageViewerRef.current?.querySelector("button")?.focus());
  };

  const closeImage = () => {
    imageOpenRef.current = false;
    setIsImageOpen(false);
    requestAnimationFrame(() => imageButtonRef.current?.focus());
  };

  const handleCardKeyDown = (event, blog) => {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openModal(blog);
  };

  return (
    <section id="blogs" className="blogs-section">
      <div className="blogs-container"
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
        }}
      >
        {/* Header */}
        <MotionDiv
          className="section-header blogs-header"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2>
            DEV <span className="gradient-text">INSIGHTS</span>
          </h2>
          <p className="section-subtext">
            Thoughts, learnings, and technical insights from my perspective
          </p>
        </MotionDiv>

        {/* Grid */}
        <div
          className="blogs-grid"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {currentBlogs.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--text-muted)" }}>
              No blogs published yet.
            </p>
          ) : (
            currentBlogs.map((blog, index) => (
              <MotionDiv
                key={blog.id}
                role="button"
                tabIndex={0}
                className="blog-card"
                onClick={() => openModal(blog)}
                onKeyDown={(event) => handleCardKeyDown(event, blog)}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="blog-banner">
                  {blog.image ? (
                    <img src={blog.image} alt={blog.title} loading="lazy" decoding="async" />
                  ) : (
                    <div className="blog-banner-fallback">Dev Insight</div>
                  )}
                  <span className="blog-image-shade" />
                  <div className="blog-meta-row">
                    <span className="blog-date">
                      <FaCalendarAlt />
                      {formatDate(blog.published_date)}
                    </span>
                    <span className="blog-read-time">
                      <FaClock />
                      {getReadingTime(blog.content_md)} min read
                    </span>
                  </div>
                </div>
                <div className="blog-content">
                  <h3>{blog.title}</h3>
                  <p className="blog-preview-text">
                    {getBlogPreview(blog.content_md)}
                  </p>
                  <span className="read-more">
                    Read Article
                    <FaArrowRight />
                  </span>
                </div>
              </MotionDiv>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            className="pagination-controls"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <button
              className="read-more"
              style={{
                opacity: safeCurrentPage === 0 ? 0.5 : 1,
                cursor: safeCurrentPage === 0 ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                padding: "0.6rem 0",
              }}
              aria-label="Previous page"
              disabled={safeCurrentPage === 0}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 0))}
            >
              <FaChevronLeft />
            </button>
            <span className="page-indicator">
              Page {safeCurrentPage + 1} of {totalPages}
            </span>
            <button
              className="read-more"
              style={{
                opacity: safeCurrentPage === lastPage ? 0.5 : 1,
                cursor:
                  safeCurrentPage === lastPage ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                padding: "0.6rem 0",
              }}
              aria-label="Next page"
              disabled={safeCurrentPage === lastPage}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, lastPage))
              }
            >
              <FaChevronRight />
            </button>
            {!reducedMotion && (
              <button className="read-more" type="button" onClick={() => setIsPaused((paused) => !paused)}>
                {isPaused ? "Resume" : "Pause"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal Overlay */}
      {createPortal(
        <>
        <AnimatePresence>
          {activeBlog && (
            <MotionDiv
              className="blog-modal-overlay"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            >
              <div
                className="blog-modal-content"
                ref={modalRef}
                aria-hidden={isImageOpen}
                role="dialog"
                aria-modal="true"
                aria-labelledby="blog-modal-title"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="blog-reader-topbar">
                  <span className="blog-reader-label">DEV INSIGHTS <span>/</span> ARTICLE</span>
                  <button className="close-modal-btn" aria-label="Close article" onClick={closeModal}>
                    ×
                  </button>
                </div>

                {activeBlog.image ? (
                  <figure className="blog-reader-cover">
                    <img
                      className="modal-header-img"
                      src={activeBlog.image}
                      alt={activeBlog.title}
                    />
                    <button
                      ref={imageButtonRef}
                      type="button"
                      className="blog-image-open"
                      onClick={openImage}
                      aria-label={`View full image for ${activeBlog.title}`}
                    >
                      View full image <span aria-hidden="true">⤢</span>
                    </button>
                  </figure>
                ) : (
                  <div className="blog-reader-cover blog-reader-cover--empty" aria-hidden="true">
                    <span>FIELD NOTES <i>—</i> DEV INSIGHTS</span>
                    <div className="blog-reader-contours">
                      <span /><span /><span /><span /><span />
                    </div>
                  </div>
                )}

                <div className="modal-body">
                  <div className="blog-reader-heading">
                    <h2 id="blog-modal-title">{activeBlog.title}</h2>
                    <div className="blog-reader-meta">
                      <span>{formatDate(activeBlog.published_date)}</span>
                      <span className="blog-reader-meta-divider" aria-hidden="true" />
                      <span>{getReadingTime(activeBlog.content_md)} min read</span>
                    </div>
                  </div>

                  <div className="markdown-wrapper">
                    <ReactMarkdown components={markdownComponents}>
                      {activeBlog.content_md}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </MotionDiv>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {activeBlog?.image && isImageOpen && (
            <MotionDiv
              ref={imageViewerRef}
              className="blog-image-viewer"
              role="dialog"
              aria-modal="true"
              aria-label={`Full-size image: ${activeBlog.title}`}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(event) => {
                if (event.target === event.currentTarget) closeImage();
              }}
            >
              <div className="blog-image-viewer-bar">
                <span>IMAGE <i>/</i> FULL VIEW</span>
                <button type="button" className="close-modal-btn" aria-label="Close image" onClick={closeImage}>
                  ×
                </button>
              </div>
              <img src={activeBlog.image} alt={activeBlog.title} />
            </MotionDiv>
          )}
        </AnimatePresence>
        </>,
        document.body,
      )}
    </section>
  );
};

export default Blogs;
