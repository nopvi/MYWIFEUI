/* ==========================================================================
   M3UI 3D showcase
   Real desktop captures as floating layers in a Three.js r170 scene
   (vendored locally, no build step). Drag to orbit, click a layer to focus.
   ========================================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function showFallback(message) {
  const wrap = document.querySelector("#showcase-wrap");
  if (!wrap) return;
  const fallback = wrap.querySelector("#showcase-fallback");
  const loading = wrap.querySelector("#showcase-loading");
  wrap.classList.add("ready");
  wrap.classList.remove("dragging", "layer-hover");
  if (fallback) {
    fallback.hidden = false;
    const text = fallback.querySelector("p");
    if (text && message) text.textContent = message;
  }
  if (loading) loading.hidden = true;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

async function initShowcase() {
  const canvas = document.querySelector("#showcase-canvas");
  const wrap = document.querySelector("#showcase-wrap");
  const loading = document.querySelector("#showcase-loading");
  if (!canvas || !wrap) return;

  let THREE;
  try {
    THREE = await import("./vendor/three.module.min.js");
  } catch (error) {
    console.error("M3UI showcase: failed to load Three.js", error);
    showFallback("The 3D engine could not be loaded, so here is a flat capture instead.");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    console.warn("M3UI showcase: WebGL unavailable", error);
    showFallback("WebGL is unavailable in this browser, so here is a flat capture instead.");
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);

  /* ------------------------------------------------------------------------
     Layer definitions (world units, 16:9 desktop = 8.6 wide)
     ------------------------------------------------------------------------ */

  const DESKTOP_W = 8.6;
  const LAYERS = {
    desktop: {
      id: "desktop",
      url: "assets/img/layer-desktop.webp",
      width: DESKTOP_W,
      height: (DESKTOP_W * 1080) / 1920,
      position: [0, 0.04, 0],
      rotation: [0, 0, 0],
      view: "desktop",
      order: 10,
      glowColor: 0x6f4bff,
      glowOpacity: 0.46,
    },
    island: {
      id: "island",
      url: "assets/img/layer-island.webp",
      width: 3.9,
      height: (3.9 * 204) / 520,
      position: [-0.95, 1.26, 1.18],
      rotation: [0.025, 0.1, -0.008],
      view: "island",
      order: 20,
      glowColor: 0xcdbdff,
      glowOpacity: 0.5,
    },
    panel: {
      id: "panel",
      url: "assets/img/layer-panel.webp",
      width: 2.32,
      height: (2.32 * 759) / 405,
      position: [2.72, 0.18, 1.52],
      rotation: [-0.012, -0.14, 0.006],
      view: "quick",
      order: 22,
      glowColor: 0x8e6cff,
      glowOpacity: 0.46,
    },
    bar: {
      id: "bar",
      url: "assets/img/layer-bar.webp",
      width: 2.6,
      height: (2.6 * 60) / 304,
      position: [0.48, -1.94, 1.95],
      rotation: [-0.035, 0.065, 0.004],
      view: "recorder",
      order: 26,
      glowColor: 0xff9f96,
      glowOpacity: 0.34,
    },
  };

  const VIEWS = {
    overview: {
      tag: "Overview",
      text: "Four live layers: desktop wallpaper, expanded island, quick settings with the screen recorder, and the floating control bar.",
      focus: null,
      target: [0.1, 0.0, 0.68],
      theta: 0.055,
      phi: 1.335,
      fitW: 10.0,
      fitH: 5.6,
      margin: 1.06,
      extra: 0.4,
    },
    desktop: {
      tag: "Desktop",
      text: "The full 1920 × 1080 capture: rainy-window wallpaper, Waybar workspace and status pills, and the compact clock island.",
      focus: "desktop",
      target: LAYERS.desktop.position,
      theta: 0.02,
      phi: 1.39,
      fitW: 9.4,
      fitH: 5.5,
      margin: 1.06,
      extra: 0.15,
    },
    island: {
      tag: "Dynamic island",
      text: "The expanded 520 × 204 layer: album art, transport controls, progress bar and three synced lyric lines for The Script.",
      focus: "island",
      target: LAYERS.island.position,
      theta: 0.1,
      phi: 1.42,
      fitW: 5.0,
      fitH: 2.6,
      margin: 1.05,
      extra: 0.15,
    },
    quick: {
      tag: "Quick settings",
      text: "The 405 × 759 quick panel: Wi-Fi, Bluetooth, sound, display, battery, Do Not Disturb and the screen recorder detail with three audio sources.",
      focus: "panel",
      target: LAYERS.panel.position,
      theta: -0.09,
      phi: 1.42,
      fitW: 3.0,
      fitH: 5.2,
      margin: 1.06,
      extra: 0.15,
    },
    recorder: {
      tag: "Recorder bar",
      text: "The floating 304 × 60 bar: REC timer, audio source icon, pause/resume and stop controls that stay clickable above the panel.",
      focus: "bar",
      target: LAYERS.bar.position,
      theta: 0.07,
      phi: 1.4,
      fitW: 3.3,
      fitH: 1.2,
      margin: 1.1,
      extra: 0.15,
    },
  };

  /* ------------------------------------------------------------------------
     Procedural glow / shadow / particle textures
     ------------------------------------------------------------------------ */

  function makeRadialTexture(size, stops, solid = false) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (solid) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, size, size);
    } else {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, stops[0]);
      gradient.addColorStop(0.35, stops[1]);
      gradient.addColorStop(0.7, stops[2]);
      gradient.addColorStop(1, stops[3]);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }

  const haloTexture = makeRadialTexture(256, [
    "rgba(255,255,255,0.92)",
    "rgba(255,255,255,0.46)",
    "rgba(255,255,255,0.12)",
    "rgba(255,255,255,0)",
  ]);
  const shadowTexture = makeRadialTexture(256, [
    "rgba(0,0,0,0.72)",
    "rgba(0,0,0,0.42)",
    "rgba(0,0,0,0.10)",
    "rgba(0,0,0,0)",
  ]);
  const dotTexture = makeRadialTexture(64, [
    "rgba(255,255,255,1)",
    "rgba(255,255,255,0.65)",
    "rgba(255,255,255,0.12)",
    "rgba(255,255,255,0)",
  ]);

  /* ------------------------------------------------------------------------
     Backdrop: shadow, ambient glow, floating particles
     ------------------------------------------------------------------------ */

  const backdrop = new THREE.Group();
  scene.add(backdrop);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(16.5, 10.5),
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
  );
  shadow.position.set(0, -0.25, -1.5);
  shadow.renderOrder = -20;
  backdrop.add(shadow);

  const ambientGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(17, 10),
    new THREE.MeshBasicMaterial({
      map: haloTexture,
      color: 0x5b2bd6,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
  );
  ambientGlow.position.set(0.4, 0.1, -1.1);
  ambientGlow.renderOrder = -15;
  backdrop.add(ambientGlow);

  const secondaryGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5.5),
    new THREE.MeshBasicMaterial({
      map: haloTexture,
      color: 0xe6b7e8,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    }),
  );
  secondaryGlow.position.set(3.2, -1.8, -0.9);
  secondaryGlow.renderOrder = -14;
  backdrop.add(secondaryGlow);

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value + 0x6d2b79f5) | 0;
      let t = Math.imul(value ^ (value >>> 15), 1 | value);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const random = seededRandom(20261223);

  function createDust(count, size, color, opacity, range) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * range[0];
      positions[i * 3 + 1] = (random() - 0.5) * range[1];
      positions[i * 3 + 2] = (random() - 0.5) * range[2] + range[3];
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      size,
      map: dotTexture,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      toneMapped: false,
    });
    const points = new THREE.Points(geometry, material);
    points.renderOrder = 40;
    return points;
  }

  const dustA = createDust(110, 0.085, 0xcdbdff, 0.72, [19, 10, 6, 0.6]);
  const dustB = createDust(48, 0.15, 0xe6b7e8, 0.5, [17, 9, 5.5, 0.9]);
  scene.add(dustA, dustB);

  /* ------------------------------------------------------------------------
     Load real capture textures and assemble the layers
     ------------------------------------------------------------------------ */

  const textureLoader = new THREE.TextureLoader();
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  let loadedTextures;
  try {
    loadedTextures = await Promise.all(
      Object.values(LAYERS).map(async (layer) => {
        const texture = await textureLoader.loadAsync(layer.url);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(8, maxAnisotropy);
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.needsUpdate = true;
        return [layer.id, texture];
      }),
    );
  } catch (error) {
    console.error("M3UI showcase: failed to load layer textures", error);
    showFallback("The layer captures could not be loaded, so here is a flat capture instead.");
    return;
  }

  const textureMap = Object.fromEntries(loadedTextures);
  const layers = [];

  Object.values(LAYERS).forEach((definition) => {
    const texture = textureMap[definition.id];
    const group = new THREE.Group();
    group.position.set(...definition.position);
    group.rotation.set(...definition.rotation);
    scene.add(group);

    const geometry = new THREE.PlaneGeometry(definition.width, definition.height);

    const haloMaterial = new THREE.MeshBasicMaterial({
      map: haloTexture,
      color: definition.glowColor,
      transparent: true,
      opacity: definition.glowOpacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    });
    const halo = new THREE.Mesh(geometry, haloMaterial);
    halo.scale.set(1.45, 1.62, 1);
    halo.position.z = -0.075;
    halo.renderOrder = definition.order - 3;
    group.add(halo);

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = definition.order;
    mesh.userData.layerId = definition.id;
    group.add(mesh);

    layers.push({
      id: definition.id,
      definition,
      group,
      mesh,
      material,
      haloMaterial,
      baseOpacity: 1,
      baseGlow: definition.glowOpacity,
      currentScale: 1,
      currentLift: 0,
      currentOpacity: 1,
      currentGlow: definition.glowOpacity,
      homeZ: definition.position[2],
    });
  });

  /* ------------------------------------------------------------------------
     Camera, views, orbit + drag state
     ------------------------------------------------------------------------ */

  const initialView = VIEWS.overview;
  const cam = {
    theta: initialView.theta,
    phi: initialView.phi,
    radius: 10.5,
    target: new THREE.Vector3(...initialView.target),
  };
  const goal = {
    theta: cam.theta,
    phi: cam.phi,
    radius: cam.radius,
    target: cam.target.clone(),
  };

  let currentView = null;
  let focusId = null;
  let autoOrbit = false;
  let orbitPhase = 0;
  let viewBaseTheta = cam.theta;
  let viewBasePhi = cam.phi;
  let hoveredId = null;
  let pointerDown = false;
  let pointerMoved = false;
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTheta = 0;
  let dragStartPhi = 0;
  let isVisible = true;
  let elapsed = 0;
  let lastFrame = performance.now();
  let rafId = 0;

  const autoOrbitButton = document.querySelector("#auto-orbit");
  const viewChips = Array.from(document.querySelectorAll(".showcase-toolbar .chip[data-view]"));
  const captionTag = document.querySelector("#showcase-caption .caption-tag");
  const captionText = document.querySelector("#showcase-caption .caption-text");

  function fitRadius(view) {
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const tanHalf = Math.tan(vFov / 2);
    const aspect = Math.max(0.35, camera.aspect || 1);
    const distanceV = (view.fitH / 2) / tanHalf;
    const distanceH = (view.fitW / 2) / (tanHalf * aspect);
    return Math.max(distanceV, distanceH) * view.margin + view.extra;
  }

  function updateCamera() {
    const sinPhi = Math.sin(cam.phi);
    camera.position.set(
      cam.target.x + cam.radius * sinPhi * Math.sin(cam.theta),
      cam.target.y + cam.radius * Math.cos(cam.phi),
      cam.target.z + cam.radius * sinPhi * Math.cos(cam.theta),
    );
    camera.lookAt(cam.target);
    camera.updateMatrixWorld();
  }

  function setAutoOrbit(enabled) {
    autoOrbit = Boolean(enabled);
    if (autoOrbitButton) autoOrbitButton.setAttribute("aria-pressed", String(autoOrbit));
    if (autoOrbit) {
      viewBaseTheta = cam.theta;
      viewBasePhi = cam.phi;
      goal.theta = cam.theta;
      goal.phi = cam.phi;
      orbitPhase = 0;
    } else {
      goal.theta = cam.theta;
      goal.phi = cam.phi;
    }
  }

  function setView(name, instant = false) {
    const view = VIEWS[name] || VIEWS.overview;
    currentView = VIEWS[name] ? name : "overview";
    focusId = view.focus;
    goal.target.set(...view.target);
    goal.radius = fitRadius(view);
    viewBaseTheta = view.theta;
    viewBasePhi = view.phi;
    goal.theta = view.theta;
    goal.phi = view.phi;
    orbitPhase = 0;

    if (instant || reduceMotion) {
      cam.target.copy(goal.target);
      cam.radius = goal.radius;
      cam.theta = goal.theta;
      cam.phi = goal.phi;
    }

    viewChips.forEach((chip) => {
      const active = chip.dataset.view === currentView;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-selected", String(active));
    });
    if (captionTag) captionTag.textContent = view.tag;
    if (captionText) captionText.textContent = view.text;
  }

  function radiusForCurrentView() {
    const view = VIEWS[currentView] || VIEWS.overview;
    return fitRadius(view);
  }

  /* ------------------------------------------------------------------------
     Pointer interaction: hover, drag orbit, click-to-focus, raycasting
     ------------------------------------------------------------------------ */

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const meshList = layers.map((layer) => layer.mesh);

  function updatePointerNdc(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function pickLayer() {
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(meshList, false);
    return hits.length ? hits[0].object.userData.layerId : null;
  }

  function setHovered(id) {
    if (hoveredId === id) return;
    hoveredId = id;
    wrap.classList.toggle("layer-hover", Boolean(id));
  }

  canvas.tabIndex = 0;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerDown = true;
    pointerMoved = false;
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    dragStartTheta = goal.theta;
    dragStartPhi = goal.phi;
    if (event.pointerType === "mouse") setHovered(null);
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (error) {
      /* pointer capture is optional */
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (pointerDown && event.pointerId === dragPointerId) {
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;
      if (!pointerMoved && Math.hypot(dx, dy) > 5) {
        pointerMoved = true;
        wrap.classList.add("dragging");
        if (autoOrbit) setAutoOrbit(false);
        dragStartTheta = goal.theta;
        dragStartPhi = goal.phi;
      }
      if (pointerMoved) {
        goal.theta = clamp(dragStartTheta - dx * 0.0052, -1.08, 1.08);
        goal.phi = clamp(dragStartPhi - dy * 0.0036, 0.8, 1.8);
      }
      return;
    }
    if (event.pointerType === "mouse") {
      updatePointerNdc(event);
      setHovered(pickLayer());
    }
  });

  function endPointer(event, cancelled = false) {
    if (!pointerDown || event.pointerId !== dragPointerId) return;
    const wasDrag = pointerMoved;
    pointerDown = false;
    pointerMoved = false;
    dragPointerId = null;
    wrap.classList.remove("dragging");
    try {
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    } catch (error) {
      /* pointer capture is optional */
    }
    if (cancelled) return;

    if (!wasDrag) {
      updatePointerNdc(event);
      const picked = pickLayer();
      if (picked && LAYERS[picked]) {
        setView(LAYERS[picked].view);
      } else if (currentView !== "overview") {
        setView("overview");
      }
    }
    if (event.pointerType === "mouse") {
      updatePointerNdc(event);
      setHovered(pointerDown ? null : pickLayer());
    }
  }

  canvas.addEventListener("pointerup", (event) => endPointer(event));
  canvas.addEventListener("pointercancel", (event) => endPointer(event, true));
  canvas.addEventListener("pointerleave", () => {
    if (!pointerDown) setHovered(null);
  });

  canvas.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (autoOrbit) setAutoOrbit(false);
      goal.theta = clamp(goal.theta + (event.key === "ArrowLeft" ? 0.14 : -0.14), -1.08, 1.08);
    } else if (event.key === "Escape" || event.key === "Home") {
      event.preventDefault();
      setView("overview");
    }
  });

  viewChips.forEach((chip) => {
    chip.addEventListener("click", () => setView(chip.dataset.view));
  });
  autoOrbitButton?.addEventListener("click", () => setAutoOrbit(!autoOrbit));

  /* ------------------------------------------------------------------------
     Resize + render loop
     ------------------------------------------------------------------------ */

  function resize() {
    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (currentView) {
      goal.radius = radiusForCurrentView();
      if (reduceMotion) cam.radius = goal.radius;
    }
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
  } else {
    window.addEventListener("resize", resize);
  }

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
      });
    }, { threshold: 0.02 });
    visibilityObserver.observe(wrap);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) isVisible = false;
    else if (wrap.getBoundingClientRect().bottom > 0 && wrap.getBoundingClientRect().top < window.innerHeight) isVisible = true;
  });

  function updateLayers(dt, time) {
    const ease = 1 - Math.exp(-dt * 10);
    layers.forEach((layer) => {
      const isHovered = hoveredId === layer.id;
      const isFocused = focusId === layer.id;
      const isDimmed = Boolean(focusId) && !isFocused;
      const targetScale = isHovered ? 1.032 : 1;
      const targetLift = isHovered ? 0.12 : 0;
      const targetOpacity = isDimmed ? 0.22 : 1;
      const targetGlow = isDimmed ? 0.07 : isHovered ? Math.min(1, layer.baseGlow + 0.28) : layer.baseGlow;

      layer.currentScale += (targetScale - layer.currentScale) * ease;
      layer.currentLift += (targetLift - layer.currentLift) * ease;
      layer.currentOpacity += (targetOpacity - layer.currentOpacity) * ease;
      layer.currentGlow += (targetGlow - layer.currentGlow) * ease;

      layer.group.scale.setScalar(layer.currentScale);
      layer.group.position.z = layer.homeZ + layer.currentLift;
      layer.material.opacity = layer.currentOpacity;
      layer.haloMaterial.opacity = layer.currentGlow;
    });

    if (!reduceMotion) {
      dustA.rotation.y = Math.sin(time * 0.07) * 0.16;
      dustA.position.y = Math.sin(time * 0.26) * 0.14;
      dustB.rotation.y = -Math.sin(time * 0.055 + 0.8) * 0.13;
      dustB.position.y = Math.cos(time * 0.21) * 0.12;
      ambientGlow.material.opacity = 0.48 + Math.sin(time * 0.5) * 0.055;
      secondaryGlow.material.opacity = 0.19 + Math.cos(time * 0.42) * 0.04;
    }
  }

  function renderFrame(now) {
    rafId = window.requestAnimationFrame(renderFrame);
    const rawDelta = (now - lastFrame) / 1000;
    lastFrame = now;
    if (!isVisible) return;
    const dt = clamp(Number.isFinite(rawDelta) ? rawDelta : 0.016, 0.001, 0.05);

    if (!reduceMotion) elapsed += dt;

    if (autoOrbit && !pointerDown && !reduceMotion) {
      orbitPhase += dt * 0.42;
      goal.theta = viewBaseTheta + Math.sin(orbitPhase) * 0.16;
      goal.phi = viewBasePhi + Math.sin(orbitPhase * 0.63 + 0.8) * 0.022;
    }

    const ease = 1 - Math.exp(-dt * (reduceMotion ? 14 : 5.2));
    cam.theta += (goal.theta - cam.theta) * ease;
    cam.phi += (goal.phi - cam.phi) * ease;
    cam.radius += (goal.radius - cam.radius) * ease;
    cam.target.lerp(goal.target, ease);

    updateCamera();
    updateLayers(dt, elapsed);
    renderer.render(scene, camera);
  }

  resize();
  setAutoOrbit(!reduceMotion);
  setView("overview", true);
  updateCamera();
  updateLayers(0.016, 0);
  renderer.render(scene, camera);

  wrap.classList.add("ready");
  if (loading) loading.hidden = true;
  wrap.classList.remove("layer-hover");

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    window.cancelAnimationFrame(rafId);
    showFallback("The WebGL context was lost, so here is a flat capture instead.");
  });

  lastFrame = performance.now();
  rafId = window.requestAnimationFrame(renderFrame);
}

initShowcase();
