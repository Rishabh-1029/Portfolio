import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import "./EngineeringScene.css";

const createMaterial = (THREE, color, metalness = 0.7, roughness = 0.28) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness });

const makePanel = (THREE, x, y, z, rotation) => {
  const panel = new THREE.Group();
  panel.position.set(x, y, z);
  panel.rotation.set(rotation[0], rotation[1], rotation[2]);

  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.82, 0.055),
    new THREE.MeshPhysicalMaterial({
      color: 0x9bbfff,
      metalness: 0.2,
      roughness: 0.12,
      transmission: 0.22,
      transparent: true,
      opacity: 0.5,
      thickness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    }),
  );
  panel.add(glass);

  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(glass.geometry),
    new THREE.LineBasicMaterial({ color: 0x87caff, transparent: true, opacity: 0.58 }),
  );
  panel.add(frame);

  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x9ddcff, transparent: true, opacity: 0.68 });
  const lines = [
    [-0.43, 0.21, 0.055, 0.46, 0.025],
    [-0.43, 0.08, 0.055, 0.7, 0.018],
    [-0.43, -0.06, 0.055, 0.55, 0.018],
    [-0.43, -0.2, 0.055, 0.28, 0.018],
  ];
  lines.forEach(([lineX, lineY, lineZ, width, height]) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.008), lineMaterial);
    line.position.set(lineX + width / 2, lineY, lineZ);
    panel.add(line);
  });
  return panel;
};

const EngineeringScene = ({ reducedMotion = false }) => {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    host?.classList.remove("engineering-scene--ready", "engineering-scene--fallback");
    if (!host || !canvas || !("WebGLRenderingContext" in window)) {
      host?.classList.add("engineering-scene--fallback");
      return undefined;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      host.classList.add("engineering-scene--fallback");
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
    camera.position.set(0, 0.15, 8.3);
    const smallScreen = window.matchMedia("(max-width: 760px)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? 1.35 : 1.8));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !smallScreen;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const environmentGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environment = environmentGenerator.fromScene(roomEnvironment, 0.04);
    roomEnvironment.dispose();
    scene.environment = environment.texture;
    environmentGenerator.dispose();

    scene.add(new THREE.HemisphereLight(0x9bbdff, 0x101827, 1.5));
    const keyLight = new THREE.DirectionalLight(0xe0ebff, 3.4);
    keyLight.position.set(-3.5, 4, 5);
    keyLight.castShadow = !smallScreen;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);
    const cyanLight = new THREE.PointLight(0x48cfff, 24, 9, 2);
    cyanLight.position.set(2.8, 0.6, 2.5);
    scene.add(cyanLight);
    const blueLight = new THREE.PointLight(0x687dff, 17, 8, 2);
    blueLight.position.set(-2.5, -1.6, 1.4);
    scene.add(blueLight);

    const world = new THREE.Group();
    scene.add(world);

    const structure = new THREE.Group();
    world.add(structure);
    const titanium = createMaterial(THREE, 0x8292ad, 0.88, 0.23);
    const paleTitanium = createMaterial(THREE, 0xd1deef, 0.82, 0.2);
    const darkMetal = createMaterial(THREE, 0x1c2940, 0.82, 0.28);
    const blueMetal = createMaterial(THREE, 0x4c76a7, 0.8, 0.24);
    const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x64d6ff });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.18, 8, 1), darkMetal);
    plinth.position.y = -0.73;
    structure.add(plinth);
    const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.025, 8, 72), glowMaterial);
    lowerRing.rotation.x = Math.PI / 2;
    lowerRing.position.y = -0.61;
    structure.add(lowerRing);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.78, 1.16, 6, 1, false), titanium);
    body.position.y = -0.02;
    body.rotation.y = Math.PI / 6;
    structure.add(body);
    const upperCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.19, 6, 1), paleTitanium);
    upperCrown.position.y = 0.65;
    upperCrown.rotation.y = Math.PI / 6;
    structure.add(upperCrown);
    const crownInset = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.06, 6), darkMetal);
    crownInset.position.y = 0.78;
    structure.add(crownInset);
    const coreLight = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 20), new THREE.MeshBasicMaterial({ color: 0xa6eeff }));
    coreLight.position.y = 0.82;
    structure.add(coreLight);

    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.86, 0.11), blueMetal);
      fin.position.set(Math.cos(angle) * 0.59, 0.04, Math.sin(angle) * 0.59);
      fin.rotation.y = angle;
      structure.add(fin);
      const signal = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), glowMaterial);
      signal.position.set(Math.cos(angle) * 0.65, 0.52, Math.sin(angle) * 0.65);
      structure.add(signal);
    }

    const orbitRig = new THREE.Group();
    world.add(orbitRig);
    const orbitMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x91caff, metalness: 0.82, roughness: 0.2, emissive: 0x16395b, emissiveIntensity: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xb7c9e4, metalness: 0.9, roughness: 0.18 }),
      new THREE.MeshStandardMaterial({ color: 0x6ddcff, metalness: 0.66, roughness: 0.22, emissive: 0x0e3650, emissiveIntensity: 0.85 }),
    ];
    const orbitSpecs = [
      { radius: 1.65, tube: 0.022, rotation: [1.06, 0.12, 0.12], speed: 0.085 },
      { radius: 2.03, tube: 0.014, rotation: [0.4, 0.65, -0.56], speed: -0.052 },
      { radius: 1.37, tube: 0.012, rotation: [1.36, -0.5, 0.78], speed: 0.11 },
    ];
    const orbitGroups = orbitSpecs.map((spec, index) => {
      const group = new THREE.Group();
      group.rotation.set(...spec.rotation);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, spec.tube, 8, 144), orbitMaterials[index]);
      group.add(ring);
      orbitRig.add(group);
      return { group, speed: spec.speed };
    });

    const panels = [
      makePanel(THREE, 1.8, 0.98, -0.35, [-0.14, -0.18, -0.28]),
      makePanel(THREE, -1.95, 0.28, -0.52, [0.2, 0.25, 0.2]),
      makePanel(THREE, 1.22, -1.58, -0.74, [0.24, -0.1, 0.24]),
    ].slice(0, smallScreen ? 2 : 3);
    panels.forEach((panel) => {
      world.add(panel);
      panel.userData.baseY = panel.position.y;
    });

    const floatingPieces = [];
    [
      [2.25, -0.3, 0.1, 0.11, 0],
      [-1.25, -1.75, 0.25, 0.16, 1],
      [-2.3, 1.45, -0.45, 0.09, 2],
      [0.25, 1.95, -0.8, 0.075, 3],
      [2.05, -1.4, -0.2, 0.065, 4],
    ].slice(0, smallScreen ? 3 : 5).forEach(([x, y, z, size, index]) => {
      const geometry = index % 2 === 0
        ? new THREE.BoxGeometry(size * 1.5, size * 1.5, size * 1.5)
        : new THREE.OctahedronGeometry(size, 0);
      const piece = new THREE.Mesh(geometry, index % 2 === 0 ? paleTitanium : blueMetal);
      piece.position.set(x, y, z);
      piece.rotation.set(index * 0.43, index * 0.28, index * 0.21);
      world.add(piece);
      floatingPieces.push({ piece, phase: index * 1.1, baseY: y });
    });

    const pathPoints = Array.from({ length: 13 }, (_, index) => {
      const angle = (index / 12) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * 2.18, Math.sin(angle) * 1.3, Math.sin(angle * 2) * 0.33 - 0.15);
    });
    const signalPath = new THREE.CatmullRomCurve3(pathPoints, true, "catmullrom", 0.25);
    const pathLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(signalPath.getPoints(180)),
      new THREE.LineBasicMaterial({ color: 0x4388b7, transparent: true, opacity: 0.23 }),
    );
    world.add(pathLine);
    const particles = Array.from({ length: smallScreen ? 3 : 5 }, (_, index) => {
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(index === 0 ? 0.035 : 0.022, 12, 12),
        new THREE.MeshBasicMaterial({ color: index % 2 ? 0x74cfff : 0xd5f5ff }),
      );
      world.add(particle);
      return particle;
    });
    if (renderer.shadowMap.enabled) {
      scene.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });
    }

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const pointerEnabled = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion;
    const onPointerMove = (event) => {
      const bounds = host.getBoundingClientRect();
      target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.18;
      target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.12;
    };
    const resetPointer = () => { target.x = 0; target.y = 0; };
    if (pointerEnabled) {
      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerleave", resetPointer);
    }

    let width = 0;
    let visible = true;
    let frame = 0;
    let startTime = null;
    let lastRenderTime = 0;
    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 420 ? 9 : 8.3;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      host.classList.add("engineering-scene--ready");
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reducedMotion && !frame) frame = requestAnimationFrame(animate);
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibilityObserver.observe(host);

    const animate = (timestamp) => {
      frame = 0;
      if (!visible || document.hidden) return;
      if (startTime === null) startTime = timestamp;
      if (timestamp - lastRenderTime > (window.matchMedia("(pointer: coarse)").matches ? 40 : 16)) {
        const elapsed = (timestamp - startTime) / 1000;
        const easing = 1 - Math.exp(-0.07 * (timestamp - lastRenderTime));
        pointer.x += (target.x - pointer.x) * easing;
        pointer.y += (target.y - pointer.y) * easing;
        world.rotation.y = pointer.x + Math.sin(elapsed * 0.19) * 0.035;
        world.rotation.x = -pointer.y + Math.cos(elapsed * 0.16) * 0.022;
        structure.rotation.y = elapsed * 0.045;
        orbitGroups.forEach(({ group, speed }) => { group.rotation.y += speed * 0.016; });
        panels.forEach((panel, index) => {
          panel.position.y = panel.userData.baseY + Math.sin(elapsed * 0.52 + index * 1.7) * 0.045;
        });
        floatingPieces.forEach(({ piece, phase, baseY }) => {
          piece.position.y = baseY + Math.sin(elapsed * 0.7 + phase) * 0.08;
          piece.rotation.x += 0.0018;
          piece.rotation.y += 0.0024;
        });
        particles.forEach((particle, index) => {
          const point = signalPath.getPointAt((elapsed * 0.018 + index / particles.length) % 1);
          particle.position.copy(point);
        });
        cyanLight.intensity = 22 + Math.sin(elapsed * 0.7) * 2;
        blueLight.intensity = 16 + Math.cos(elapsed * 0.5) * 1.5;
        renderer.render(scene, camera);
        lastRenderTime = timestamp;
      }
      frame = requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!document.hidden && visible && !reducedMotion && !frame) {
        frame = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    resize();
    if (!reducedMotion) frame = requestAnimationFrame(animate);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (pointerEnabled) {
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", resetPointer);
      }
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
      environment.dispose();
    };
  }, [reducedMotion]);

  return (
    <div className="engineering-scene" ref={hostRef} aria-hidden="true">
      <canvas ref={canvasRef} className="engineering-scene-canvas" />
      <div className="engineering-scene-fallback">
        <span className="scene-fallback-orbit scene-fallback-orbit--one" />
        <span className="scene-fallback-orbit scene-fallback-orbit--two" />
        <span className="scene-fallback-core" />
      </div>
    </div>
  );
};

export default EngineeringScene;
