import { useEffect, useRef } from "react";
import "./AbstractRibbon.css";

// A twisted ribbon in three-dimensional space. Project its curves onto the
// canvas with perspective instead of keeping a WebGL scene running continuously.
const RIBBON_LINES = 19;
const POINTS = 160;
const ribbon = Array.from({ length: RIBBON_LINES }, (_, line) => {
  const offset = (line / (RIBBON_LINES - 1) - 0.5) * 1.05;
  return Array.from({ length: POINTS + 1 }, (_, step) => {
    const angle = (step / POINTS) * Math.PI * 2;
    const twist = angle * 3;
    const radius = 1.55 + offset * Math.cos(twist);
    return [
      radius * Math.cos(angle),
      radius * Math.sin(angle),
      offset * Math.sin(twist) + 0.22 * Math.sin(angle * 2),
    ];
  });
});

const AbstractRibbon = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!("ResizeObserver" in window) || !("IntersectionObserver" in window)) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const target = { x: 0, y: 0 };
    const rotation = { x: 0, y: 0 };
    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = true;

    const draw = () => {
      const scale = Math.min(width, height) * 0.205;
      const pitch = -0.21 + rotation.y;
      const yaw = -0.26 + rotation.x;
      const sinPitch = Math.sin(pitch);
      const cosPitch = Math.cos(pitch);
      const sinYaw = Math.sin(yaw);
      const cosYaw = Math.cos(yaw);
      context.clearRect(0, 0, width, height);
      const styles = getComputedStyle(canvas);
      const periwinkle = styles.getPropertyValue("--primary-accent").trim();
      const lavender = styles.getPropertyValue("--secondary-accent").trim();

      ribbon.forEach((line, index) => {
        context.beginPath();
        line.forEach(([x, y, z], step) => {
          const rotatedX = x * cosYaw + z * sinYaw;
          const depth = z * cosYaw - x * sinYaw;
          const rotatedY = y * cosPitch - depth * sinPitch;
          const rotatedZ = y * sinPitch + depth * cosPitch;
          const perspective = 4.6 / (4.6 - rotatedZ);
          const px = width / 2 + rotatedX * scale * perspective;
          const py = height / 2 + rotatedY * scale * perspective;
          if (step === 0) context.moveTo(px, py);
          else context.lineTo(px, py);
        });
        const edge = index === 0 || index === RIBBON_LINES - 1;
        const secondaryLine = index === RIBBON_LINES - 1 || index % 6 === 3;
        context.strokeStyle = secondaryLine ? lavender : periwinkle;
        context.globalAlpha = edge ? 0.58 : 0.24;
        context.lineWidth = edge ? 1.2 : 0.65;
        context.stroke();
      });
      context.globalAlpha = 1;
      canvas.classList.add("abstract-canvas--ready");
    };

    const animate = () => {
      frame = 0;
      if (!visible) return;
      rotation.x += (target.x - rotation.x) * 0.1;
      rotation.y += (target.y - rotation.y) * 0.1;
      draw();
      if (Math.abs(target.x - rotation.x) + Math.abs(target.y - rotation.y) > 0.002) {
        frame = requestAnimationFrame(animate);
      }
    };

    const reset = () => {
      target.x = 0;
      target.y = 0;
      if (motionQuery.matches) {
        rotation.x = 0;
        rotation.y = 0;
        draw();
        return;
      }
      if (!frame && visible) frame = requestAnimationFrame(animate);
    };

    const onPointer = (event) => {
      if (motionQuery.matches || !pointerQuery.matches || !visible) return;
      const bounds = canvas.getBoundingClientRect();
      target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.46;
      target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.46;
      if (!frame) frame = requestAnimationFrame(animate);
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const container = canvas.parentElement;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        reset();
      }
    });
    visibilityObserver.observe(container);
    container.addEventListener("pointermove", onPointer, { passive: true });
    container.addEventListener("pointerleave", reset);
    motionQuery.addEventListener("change", reset);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      container.removeEventListener("pointermove", onPointer);
      container.removeEventListener("pointerleave", reset);
      motionQuery.removeEventListener("change", reset);
    };
  }, []);

  return (
    <>
      <div className="abstract-fallback" aria-hidden="true" />
      <canvas ref={canvasRef} className="abstract-canvas" aria-hidden="true" />
    </>
  );
};

export default AbstractRibbon;
