/* =========================================================
   AURELIO — Hero 3D scene (Three.js)
   A cinematic, premium composition: a glossy golden "pasta
   swirl" torus-knot, drifting ingredient orbs, and a field of
   warm golden dust. Camera reacts to the pointer for depth.
   Gracefully degrades if WebGL / the CDN is unavailable.
   ========================================================= */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.getElementById("scene");

const prefersReduced =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

initScene();

function initScene() {
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    // No WebGL — leave the gradient backdrop in place.
    console.warn("WebGL unavailable, skipping 3D hero.", err);
    canvas.style.display = "none";
    return;
  }

  const sizes = { w: window.innerWidth, h: window.innerHeight };
  const isMobile = sizes.w < 720;

  renderer.setSize(sizes.w, sizes.h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x120c08, 0.055);

  // Premium reflections from a procedural room environment.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(42, sizes.w / sizes.h, 0.1, 100);
  camera.position.set(0, 0, 9);

  // ---------- Lighting ----------
  const key = new THREE.PointLight(0xffd9a0, 90, 60);
  key.position.set(6, 7, 8);
  scene.add(key);

  const wineRim = new THREE.PointLight(0xff5a6e, 40, 50);
  wineRim.position.set(-8, -3, 4);
  scene.add(wineRim);

  const goldRim = new THREE.PointLight(0xc9a24b, 30, 50);
  goldRim.position.set(0, -6, -6);
  scene.add(goldRim);

  scene.add(new THREE.AmbientLight(0x3a2418, 0.6));

  // ---------- Materials ----------
  const gold = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    metalness: 1,
    roughness: 0.18,
    envMapIntensity: 1.4,
  });

  // ---------- Central swirl (the "pasta") ----------
  const swirl = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.45, 0.42, 240, 36, 2, 3),
    gold
  );
  swirl.position.x = isMobile ? 0 : 2.1;
  swirl.position.y = isMobile ? 1.6 : 0.2;
  swirl.scale.setScalar(isMobile ? 0.85 : 1);
  scene.add(swirl);

  // Thin gold halo ring behind the swirl
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.012, 16, 120),
    new THREE.MeshStandardMaterial({
      color: 0xe8c77a,
      metalness: 1,
      roughness: 0.3,
      transparent: true,
      opacity: 0.55,
    })
  );
  halo.position.copy(swirl.position);
  halo.rotation.x = Math.PI * 0.5;
  scene.add(halo);

  // ---------- Drifting ingredient orbs ----------
  const orbs = new THREE.Group();
  scene.add(orbs);

  const orbDefs = [
    { c: 0x9c2230, r: 0.42, rough: 0.25 }, // tomato / wine red
    { c: 0x6f9b53, r: 0.26, rough: 0.4 }, // basil
    { c: 0xe8c77a, r: 0.3, rough: 0.15 }, // gold
    { c: 0x7a1f2b, r: 0.36, rough: 0.3 }, // deep wine
    { c: 0xd98f3a, r: 0.22, rough: 0.35 }, // amber
    { c: 0xf4ead6, r: 0.2, rough: 0.5 }, // cream / mozzarella
  ];

  const orbData = [];
  const sphere = new THREE.SphereGeometry(1, 32, 32);

  orbDefs.forEach((def, i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: def.c,
      metalness: 0.2,
      roughness: def.rough,
      envMapIntensity: 1,
    });
    const mesh = new THREE.Mesh(sphere, mat);
    mesh.scale.setScalar(def.r);

    const angle = (i / orbDefs.length) * Math.PI * 2;
    const radius = 3.4 + Math.random() * 1.6;
    const base = new THREE.Vector3(
      Math.cos(angle) * radius * (isMobile ? 0.6 : 1),
      Math.sin(angle) * (radius * 0.55) + (isMobile ? -1.2 : 0),
      (Math.random() - 0.5) * 3 - 0.5
    );
    mesh.position.copy(base);
    orbs.add(mesh);

    orbData.push({
      mesh,
      base,
      speed: 0.4 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      amp: 0.25 + Math.random() * 0.35,
    });
  });

  // ---------- Golden dust field ----------
  const count = isMobile ? 600 : 1400;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const dustTex = makeSpriteTexture();
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.07,
      map: dustTex,
      color: 0xe8c77a,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );
  scene.add(dust);

  // ---------- Pointer parallax ----------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.tx = (e.clientX / sizes.w - 0.5) * 2;
      pointer.ty = (e.clientY / sizes.h - 0.5) * 2;
    },
    { passive: true }
  );

  // Scroll: ease the camera back as the hero leaves the viewport.
  let scrollY = 0;
  window.addEventListener(
    "scroll",
    () => {
      scrollY = window.scrollY;
    },
    { passive: true }
  );

  // ---------- Resize ----------
  window.addEventListener("resize", () => {
    sizes.w = window.innerWidth;
    sizes.h = window.innerHeight;
    camera.aspect = sizes.w / sizes.h;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.w, sizes.h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  // ---------- Animation loop ----------
  // `rafId` guards against more than one loop running at once (e.g. rapid
  // tab switching), which would otherwise double the animation speed.
  const clock = new THREE.Clock();
  let running = true;
  let rafId = null;

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) start();
  });

  function start() {
    if (rafId === null && running) rafId = requestAnimationFrame(tick);
  }

  function tick() {
    rafId = null;
    if (!running) return;
    const t = clock.getElapsedTime();
    const speed = prefersReduced ? 0.15 : 1;

    swirl.rotation.y = t * 0.35 * speed;
    swirl.rotation.z = t * 0.12 * speed;
    halo.rotation.z = t * 0.2 * speed;

    orbData.forEach((o) => {
      o.mesh.position.y = o.base.y + Math.sin(t * o.speed + o.phase) * o.amp;
      o.mesh.position.x = o.base.x + Math.cos(t * o.speed * 0.7 + o.phase) * o.amp * 0.5;
      o.mesh.rotation.y = t * o.speed;
    });

    orbs.rotation.y = t * 0.04 * speed;
    dust.rotation.y = t * 0.015 * speed;
    dust.rotation.x = Math.sin(t * 0.05) * 0.05;

    // Smoothed pointer parallax
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;

    const scrollFactor = Math.min(scrollY / sizes.h, 1);
    camera.position.x = pointer.x * 0.9;
    camera.position.y = -pointer.y * 0.6 + scrollFactor * 1.2;
    camera.position.z = 9 + scrollFactor * 3;
    camera.lookAt(swirl.position.x * 0.5, 0, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  // Reveal the canvas once the first frame is ready, then start the loop.
  renderer.render(scene, camera);
  canvas.style.opacity = "1";
  start();
}

/* Soft round sprite for the dust particles (radial alpha gradient). */
function makeSpriteTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "rgba(255,240,210,1)");
  g.addColorStop(0.4, "rgba(232,199,122,0.6)");
  g.addColorStop(1, "rgba(232,199,122,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
