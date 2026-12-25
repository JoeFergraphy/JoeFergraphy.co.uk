"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { computerShape, fibonacciSphere, filmShape, markShape, pairWith, spatialOrder, wordShape } from "./shapes";
import { filmFragment, filmVertex, meshFragment, meshVertex, SHAPE } from "./meshShaders";

interface Stage {
  // Section on the page, which holds an element marked data-mesh that the shape fits inside
  id: string;
  shape: (typeof SHAPE)[keyof typeof SHAPE];
  base: string;
  accent: string;
  // Natural width and height of the shape
  size: [number, number];
}

// One entry per section, top to bottom. The swarm is scrubbed between them by scrolling.
const STAGES: Stage[] = [
  { id: "hero", shape: SHAPE.word, base: "#a9c0ff", accent: "#ffffff", size: [1, 1] },
  { id: "vision", shape: SHAPE.computer, base: "#7f9cc4", accent: "#5eead4", size: [3.2, 2.4] },
  { id: "tenanttool", shape: SHAPE.mark, base: "#3f86ea", accent: "#f2f7ff", size: [2.2, 2.2] },
  { id: "performhub", shape: SHAPE.film, base: "#a89bff", accent: "#d9ff57", size: [16 / 9, 1] },
  { id: "build", shape: SHAPE.orb, base: "#9c84f5", accent: "#f5b971", size: [2.25, 2.25] },
  { id: "outro", shape: SHAPE.word, base: "#f5b264", accent: "#fff3df", size: [1, 1] },
];

const FILM_STAGE = STAGES.findIndex((s) => s.shape === SHAPE.film);

// PerformHub's own film, in the wide and tall cuts its site uses
const FILMS = {
  wide: { src: "/performhub/loop.mp4", poster: "/performhub/poster.jpg", density: "/performhub/density.png", aspect: 16 / 9 },
  tall: { src: "/performhub/loop-tall.mp4", poster: "/performhub/poster-tall.jpg", density: "/performhub/density-tall.png", aspect: 9 / 16 },
};

const CAMERA_Z = 7.5;
const FOV = 45;
const HALF_HEIGHT = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z;

// Fewer points on phones keeps scrolling smooth
const pointCount = () => (window.innerWidth < 640 ? 36000 : 72000);

const clamp = THREE.MathUtils.clamp;

interface Placement {
  // Centre and size of the slot, in page pixels
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  // Scroll range over which the shape is held complete
  from: number;
  to: number;
}

export default function SignalScene({ className = "" }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      root.dataset.mesh = "off"; // No WebGL: show the wordmark as ordinary text instead
      return;
    }
    let pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    mount.appendChild(renderer.domElement);

    let cancelled = false;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);

    // Every dot gets a place in every shape, paired up so that journeys stay short
    const count = pointCount();
    const geometry = new THREE.BufferGeometry();
    const orb = fibonacciSphere(count, 1.5);
    const order = spatialOrder(orb, 3);
    const attribute = (name: string, values: Float32Array, size: number) =>
      geometry.setAttribute(name, new THREE.BufferAttribute(values, size));
    attribute("position", orb, 3);

    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    attribute("aSeed", seeds, 4);

    const computer = computerShape(count);
    const computerOrder = spatialOrder(computer.points, 4);
    attribute("aComputer", pairWith(order, computerOrder, computer.points, 4), 4);
    attribute("aComputerNormal", pairWith(order, computerOrder, computer.normals, 3), 3);

    const mark = markShape(count);
    const markOrder = spatialOrder(mark.points, 4);
    attribute("aMark", pairWith(order, markOrder, mark.points, 4), 4);
    attribute("aMarkNormal", pairWith(order, markOrder, mark.normals, 3), 3);

    const placeFilm = (density?: ImageData) => {
      const points = filmShape(count, density);
      attribute("aFilm", pairWith(order, spatialOrder(points, 3), points, 3), 3);
    };
    placeFilm();
    attribute("aWord", new Float32Array(count * 4), 4);

    const film = window.innerWidth < 640 ? FILMS.tall : FILMS.wide;
    const uniforms = {
      uTime: { value: 0 },
      uIntro: { value: reduceMotion ? 1 : 0 },
      uMix: { value: 0 },
      uPixel: { value: pixelRatio },
      uCameraZ: { value: CAMERA_Z },
      uOpacity: { value: 1 },
      uShapeA: { value: 0 },
      uShapeB: { value: 0 },
      uTurnA: { value: new THREE.Matrix3() },
      uTurnB: { value: new THREE.Matrix3() },
      uOffsetA: { value: new THREE.Vector3() },
      uOffsetB: { value: new THREE.Vector3() },
      uScaleA: { value: 1 },
      uScaleB: { value: 1 },
      uBaseA: { value: new THREE.Color() },
      uBaseB: { value: new THREE.Color() },
      uAccentA: { value: new THREE.Color() },
      uAccentB: { value: new THREE.Color() },
      uMarkTurn: { value: 0 },
      uFilm: { value: null as THREE.Texture | null },
      uFilmAspect: { value: film.aspect },
      uFilmShow: { value: 0 },
      uWordShare: { value: 1 },
    };
    const material = (halo: number) =>
      new THREE.ShaderMaterial({
        vertexShader: meshVertex,
        fragmentShader: meshFragment,
        uniforms: { ...uniforms, uHalo: { value: halo } },
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    const dots = new THREE.Points(geometry, material(0));
    dots.frustumCulled = false;
    scene.add(dots);

    // A soft glow: a fraction of the same dots drawn again, large and very faint
    const haloGeometry = new THREE.BufferGeometry();
    const shareAttributes = () => {
      for (const name of Object.keys(geometry.attributes)) haloGeometry.setAttribute(name, geometry.attributes[name]);
    };
    shareAttributes();
    haloGeometry.setDrawRange(0, Math.floor(count / 14));
    const halo = new THREE.Points(haloGeometry, material(1));
    halo.frustumCulled = false;
    scene.add(halo);

    const filmPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(film.aspect, 1),
      new THREE.ShaderMaterial({
        vertexShader: filmVertex,
        fragmentShader: filmFragment,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    filmPlane.frustumCulled = false;
    filmPlane.renderOrder = -1;
    scene.add(filmPlane);

    // A still stands in until the film can play, and stays if the browser will not play it
    const poster = new THREE.TextureLoader().load(film.poster, () => {
      if (!cancelled && reduceMotion) render();
    });
    poster.generateMipmaps = false;
    poster.minFilter = THREE.LinearFilter;
    uniforms.uFilm.value = poster;

    const densityImage = new Image();
    densityImage.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = densityImage.width;
      canvas.height = densityImage.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(densityImage, 0, 0);
      placeFilm(ctx.getImageData(0, 0, canvas.width, canvas.height));
      shareAttributes();
      if (reduceMotion) render();
    };
    densityImage.src = film.density;

    // The film is only fetched as its section approaches, and only plays while in view
    let video: HTMLVideoElement | null = null;
    let videoTexture: THREE.VideoTexture | null = null;
    let wantsPlay = false;
    const runFilm = (distance: number) => {
      if (reduceMotion) return;
      if (!video && distance < 1.6) {
        video = document.createElement("video");
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = film.src;
        videoTexture = new THREE.VideoTexture(video);
        videoTexture.generateMipmaps = false;
      }
      if (!video) return;
      const near = distance < 1;
      if (near !== wantsPlay) {
        wantsPlay = near;
        if (near) video.play().catch(() => {});
        else video.pause();
      }
      if (uniforms.uFilm.value === poster && !video.paused && video.readyState >= 3 && video.currentTime > 0) {
        uniforms.uFilm.value = videoTexture;
      }
    };

    // Drifting dust, which gives the scroll a sense of depth
    const DUST_SPAN = 16;
    const dustPosition = new Float32Array(900 * 3);
    for (let i = 0; i < dustPosition.length; i += 3) {
      dustPosition[i] = (Math.random() - 0.5) * 22;
      dustPosition[i + 1] = (Math.random() - 0.5) * DUST_SPAN;
      dustPosition[i + 2] = -Math.random() * 9 + 1;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPosition, 3));
    const dustMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.022, transparent: true, opacity: 0.4, depthWrite: false });
    // Two copies, one above the other, so the field can wrap as it moves
    const dust = [0, 1].map(() => new THREE.Points(dustGeometry, dustMaterial));
    dust.forEach((d) => {
      d.frustumCulled = false;
      scene.add(d);
    });

    const sections = STAGES.map((stage) => {
      const section = document.getElementById(stage.id);
      return { section, slot: section?.querySelector<HTMLElement>("[data-mesh]") ?? section };
    });
    // The shader writes straight to the screen, so keep the colours exactly as given
    const exact = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
    const colours = STAGES.map((s) => ({ base: exact(s.base), accent: exact(s.accent) }));

    // The canvas is sized to the large viewport (see .scene-canvas) so it does not change
    // height as a mobile address bar moves; only a width change (such as rotation) resizes it.
    let canvasW = 0;
    let canvasH = 1;
    let viewH = window.innerHeight;
    let worldPerPx = 1;
    let placements: Placement[] = [];

    // Read the page once per layout change rather than on every frame
    const measure = () => {
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      if (w !== canvasW || Math.abs(h - canvasH) >= 200) {
        canvasW = w;
        canvasH = h;
        viewH = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        worldPerPx = (HALF_HEIGHT * 2) / h;
      }
      const top = window.scrollY;
      const maxScroll = Math.max(1, root.scrollHeight - viewH);
      placements = sections.map(({ section, slot }) => {
        if (!section || !slot) return { x: 0, y: 0, w: 1, h: 1, fontSize: 16, from: 0, to: 0 };
        const s = section.getBoundingClientRect();
        const r = slot.getBoundingClientRect();
        // Sections taller than the screen hold their shape while they are read through
        const spare = s.height - viewH;
        const start = s.top + top + Math.min(spare / 2, 0);
        const end = s.top + top + Math.max(spare, spare / 2);
        const hold = viewH * 0.14;
        return {
          x: r.left + r.width / 2,
          y: r.top + top + r.height / 2,
          w: r.width,
          h: r.height,
          fontSize: parseFloat(getComputedStyle(slot).fontSize),
          from: clamp(start - hold, 0, maxScroll),
          to: clamp(end + hold, 0, maxScroll),
        };
      });
    };
    measure();
    const layoutObserver = new ResizeObserver(() => {
      measure();
      if (reduceMotion) render();
    });
    layoutObserver.observe(document.body);
    layoutObserver.observe(mount);

    // Scroll position as a number of stages: 2 is the third shape, 2.5 halfway to the fourth
    const stageAt = (scroll: number) => {
      for (let i = 0; i < placements.length - 1; i++) {
        const leave = placements[i].to;
        const arrive = Math.max(placements[i + 1].from, leave + 1);
        if (scroll <= leave) return i;
        if (scroll < arrive) return i + (scroll - leave) / (arrive - leave);
      }
      return placements.length - 1;
    };

    // The wordmark is sampled from the heading's own font once it has loaded
    const heading = sections[0].slot;
    let wordReady = false;
    let wordWidthPerEm = 1;
    document.fonts.ready.then(() => {
      if (cancelled || !heading) return;
      const style = getComputedStyle(heading);
      const spacing = (parseFloat(style.letterSpacing) || 0) / parseFloat(style.fontSize);
      const word = wordShape("JOEFERGRAPHY", style.fontWeight, style.fontFamily, spacing, count);
      if (word) {
        attribute("aWord", pairWith(order, spatialOrder(word.points, 4), word.points, 4), 4);
        shareAttributes();
        wordWidthPerEm = word.widthPerEm;
      }
      wordReady = true;
      measure();
      if (reduceMotion) render();
    });

    let scrollY = window.scrollY;
    const onScroll = () => {
      scrollY = window.scrollY;
      // With reduced motion there is no loop, so redraw on scroll instead
      if (reduceMotion) render();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const euler = new THREE.Euler();
    const matrix4 = new THREE.Matrix4();

    // Fit a stage's shape to its slot on the page and give it its own movement
    const place = (index: number, time: number, turn: THREE.Matrix3, offset: THREE.Vector3) => {
      const stage = STAGES[index];
      const slot = placements[index];
      // A slot taller than the screen keeps its shape centred while it is scrolled through
      const spare = Math.max(0, (slot.h - viewH) / 2);
      const middle = scrollY + viewH / 2;
      const y = spare ? clamp(middle, slot.y - spare, slot.y + spare) : slot.y;
      const centre = clamp((y - scrollY - canvasH / 2) / canvasH, -1.1, 1.1);
      offset.set((slot.x - canvasW / 2) * worldPerPx, -centre * canvasH * worldPerPx, 0);
      const width = stage.shape === SHAPE.film ? film.aspect : stage.size[0];
      const fit = Math.min(slot.w / width, Math.min(slot.h, viewH) / stage.size[1]) * worldPerPx;
      switch (stage.shape) {
        case SHAPE.word: {
          // About a dot and a half for each pixel of ink
          const ink = wordWidthPerEm * slot.fontSize * slot.fontSize * 0.32;
          uniforms.uWordShare.value = clamp((ink * 1.5) / count, 0.08, 1);
          euler.set(0, 0, 0);
          break;
        }
        case SHAPE.computer: {
          // Turned towards the copy when it sits to one side of it
          const aside = clamp(offset.x * 0.16, -0.42, 0.42);
          euler.set(0.2 + centre * 0.4, -aside + Math.sin(time * 0.35) * 0.08, 0);
          break;
        }
        case SHAPE.mark:
          // Looking down across the map; scrolling turns the logo
          euler.set(0.2, 0, 0);
          uniforms.uMarkTurn.value = -0.34 - centre * 2.4 + Math.sin(time * 0.35) * 0.12;
          break;
        case SHAPE.film:
          euler.set(centre * 0.35, 0, 0);
          filmPlane.rotation.copy(euler);
          filmPlane.position.copy(offset);
          filmPlane.scale.setScalar(fit);
          break;
        default:
          euler.set(0, time * 0.03, 0);
      }
      turn.setFromMatrix4(matrix4.makeRotationFromEuler(euler));
      return stage.shape === SHAPE.word ? wordWidthPerEm * slot.fontSize * worldPerPx * 1.02 : fit;
    };

    // Step the detail down if the device cannot keep up
    let slowFrames = 0;
    let quality = 0;
    const watchFrameRate = (dt: number) => {
      if (quality >= 2 || dt > 0.25) return;
      slowFrames = dt > 1 / 38 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames < 60) return;
      slowFrames = 0;
      quality++;
      if (quality === 1) {
        pixelRatio = Math.min(pixelRatio, 1.25);
        uniforms.uPixel.value = pixelRatio;
        renderer.setPixelRatio(pixelRatio);
      } else {
        geometry.setDrawRange(0, Math.floor(count * 0.55));
      }
    };

    const clock = new THREE.Clock();
    let time = 0;
    let current = stageAt(scrollY);
    let frame = 0;

    const render = () => {
      if (!placements.length) return;
      const delta = clock.getDelta();
      const dt = Math.min(delta, 0.1);
      const rate = (perSecond: number) => (reduceMotion ? 1 : 1 - Math.exp(-perSecond * dt));
      if (!reduceMotion) {
        time += dt;
        watchFrameRate(delta);
        if (wordReady) uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.6);
      }
      uniforms.uTime.value = time;

      // Follow the scroll closely, with just enough smoothing to take the steps out of a wheel
      const target = stageAt(scrollY);
      current += (target - current) * rate(9);
      if (Math.abs(target - current) < 1e-4) current = target;
      // Reduced motion swaps shapes rather than flying between them
      const position = reduceMotion ? Math.round(current) : current;
      const a = Math.min(Math.floor(position), STAGES.length - 1);
      const b = Math.min(a + 1, STAGES.length - 1);
      uniforms.uMix.value = position - a;

      uniforms.uShapeA.value = STAGES[a].shape;
      uniforms.uShapeB.value = STAGES[b].shape;
      uniforms.uScaleA.value = place(a, time, uniforms.uTurnA.value, uniforms.uOffsetA.value);
      uniforms.uScaleB.value = place(b, time, uniforms.uTurnB.value, uniforms.uOffsetB.value);
      uniforms.uBaseA.value.copy(colours[a].base);
      uniforms.uAccentA.value.copy(colours[a].accent);
      uniforms.uBaseB.value.copy(colours[b].base);
      uniforms.uAccentB.value.copy(colours[b].accent);

      const fromFilm = Math.abs(position - FILM_STAGE);
      runFilm(fromFilm);
      uniforms.uFilmShow.value = THREE.MathUtils.smoothstep(1 - fromFilm * 3.2, 0, 1);
      filmPlane.visible = uniforms.uFilmShow.value > 0.001;

      // Dust slides past at a fraction of the scroll speed
      const drift = (((scrollY * worldPerPx * 0.22 + time * 0.03) % DUST_SPAN) + DUST_SPAN) % DUST_SPAN;
      dust[0].position.y = drift;
      dust[1].position.y = drift - DUST_SPAN;

      renderer.render(scene, camera);
      if (!reduceMotion) frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      layoutObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      geometry.dispose();
      haloGeometry.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      (dots.material as THREE.Material).dispose();
      (halo.material as THREE.Material).dispose();
      filmPlane.geometry.dispose();
      filmPlane.material.dispose();
      poster.dispose();
      videoTexture?.dispose();
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
