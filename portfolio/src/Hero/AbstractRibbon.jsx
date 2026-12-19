import { useEffect, useRef } from "react";
import "./AbstractRibbon.css";

const RIBBON_LINES = 19;
const POINTS = 160;
const TAU = Math.PI * 2;
const ribbon = Array.from({ length: RIBBON_LINES }, (_, line) => {
  const offset = (line / (RIBBON_LINES - 1) - 0.5) * 1.05;
  return Array.from({ length: POINTS + 1 }, (_, step) => {
    const angle = (step / POINTS) * TAU;
    const twist = angle * 3;
    const radius = 1.55 + offset * Math.cos(twist);
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);
    const z = offset * Math.sin(twist) + 0.22 * Math.sin(angle * 2);

    // Precompute the deformation basis so ambient motion stays inexpensive.
    return [x, y, z, Math.sin(y * 1.6), Math.cos(x * 1.6)];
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
    let elapsed = 0;
    let lastFrameTime = null;
    let lastDrawTime = null;

    const readPalette = () => {
      const styles = getComputedStyle(canvas);
      return {
        accent: styles.getPropertyValue("--primary-accent").trim(),
        secondary: styles.getPropertyValue("--secondary-accent").trim(),
        ink: styles.getPropertyValue("--text-secondary").trim(),
        edge: styles.getPropertyValue("--text-primary").trim(),
      };
    };

    let palette = readPalette();

    const draw = () => {
      const scale = Math.min(width, height) * 0.198 * (1 + 0.018 * Math.sin(elapsed * 0.6));
      const pitch = -0.21 + rotation.y + 0.09 * Math.sin(elapsed * 0.48);
      const yaw = -0.26 + rotation.x + 0.1 * (Math.cos(elapsed * 0.34) - 1);
      const roll = (elapsed * TAU) / 46;
      const sinPitch = Math.sin(pitch);
      const cosPitch = Math.cos(pitch);
      const sinYaw = Math.sin(yaw);
      const cosYaw = Math.cos(yaw);
      const sinRoll = Math.sin(roll);
      const cosRoll = Math.cos(roll);
      const bendX = rotation.x * 0.17 + 0.055 * Math.sin(elapsed * 0.62);
      const bendY = rotation.y * 0.17;

      context.clearRect(0, 0, width, height);

      ribbon.forEach((line, index) => {
        context.beginPath();
        line.forEach(([x, y, z, bendBasisX, bendBasisY], step) => {
          const rotatedX = x * cosYaw + z * sinYaw;
          const depth = z * cosYaw - x * sinYaw + bendX * bendBasisX + bendY * bendBasisY;
          const rotatedY = y * cosPitch - depth * sinPitch;
          const rotatedZ = y * sinPitch + depth * cosPitch;
          const perspective = 4.6 / (4.6 - rotatedZ);
          const px = width / 2 + (rotatedX * cosRoll - rotatedY * sinRoll) * scale * perspective;
          const py = height / 2 + (rotatedX * sinRoll + rotatedY * cosRoll) * scale * perspective;

          if (step === 0) context.moveTo(px, py);
          else context.lineTo(px, py);
        });

        const edge = index === 0 || index === RIBBON_LINES - 1;
        const accented = index === 0 || index === 12;
        context.strokeStyle = edge
          ? (accented ? palette.accent : palette.edge)
          : (accented ? palette.secondary : palette.ink);
        context.globalAlpha = accented ? (edge ? 0.74 : 0.32) : edge ? 0.5 : 0.24;
        context.lineWidth = edge ? 0.95 : 0.55;
        context.stroke();
      });
      context.globalAlpha = 1;
    };

    const canAnimate = () => visible && !document.hidden && !motionQuery.matches;

    const animate = (timestamp) => {
      frame = 0;
      if (!canAnimate()) return;

      if (lastFrameTime !== null) {
        elapsed += Math.min(timestamp - lastFrameTime, 100) / 1000;
      }
      lastFrameTime = timestamp;

      // Smooth at 60 fps on desktop, with lower rendering cost on touch devices.
      const frameInterval = pointerQuery.matches ? 1000 / 60 : 1000 / 30;
      const drawDelta = lastDrawTime === null ? frameInterval : timestamp - lastDrawTime;
      if (drawDelta >= frameInterval - 1) {
        const easing = 1 - Math.exp(-Math.min(drawDelta, 100) / 150);
        rotation.x += (target.x - rotation.x) * easing;
        rotation.y += (target.y - rotation.y) * easing;
        draw();
        lastDrawTime = timestamp;
      }
      frame = requestAnimationFrame(animate);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrameTime = null;
      lastDrawTime = null;
    };

    const resetPointer = () => {
      target.x = 0;
      target.y = 0;
    };

    const syncAnimation = () => {
      if (motionQuery.matches) {
        stop();
        resetPointer();
        rotation.x = 0;
        rotation.y = 0;
        elapsed = 0;
        draw();
      } else if (canAnimate()) {
        if (!frame) frame = requestAnimationFrame(animate);
      } else {
        stop();
        resetPointer();
      }
    };

    const onPointer = (event) => {
      if (!canAnimate() || !pointerQuery.matches) return;
      const bounds = canvas.getBoundingClientRect();
      target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.46;
      target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -0.46;
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(window.devicePixelRatio || 1, pointerQuery.matches ? 2 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      palette = readPalette();
      draw();
      canvas.classList.add("abstract-canvas--ready");
    };

    const container = canvas.parentElement;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    visibilityObserver.observe(container);

    container.addEventListener("pointermove", onPointer, { passive: true });
    container.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", syncAnimation);
    motionQuery.addEventListener("change", syncAnimation);
    resize();
    syncAnimation();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      container.removeEventListener("pointermove", onPointer);
      container.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", syncAnimation);
      motionQuery.removeEventListener("change", syncAnimation);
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
