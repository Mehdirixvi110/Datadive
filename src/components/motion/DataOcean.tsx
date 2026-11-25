"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils/cn";

/**
 * DataOcean — the Three.js hero scene.
 *
 * A living "ocean" of data points (GPU-animated in a vertex shader), a glowing
 * wireframe "data core", and a ring of 3D bar charts in the four Datadive
 * brand colours that rise and fall like live KPIs. The camera follows the
 * pointer and dives toward the surface as the visitor scrolls.
 *
 * Purely decorative (`aria-hidden`). Performance guards:
 *   - DPR capped, fewer particles on small screens.
 *   - Paused offscreen (IntersectionObserver) and on hidden tabs.
 *   - prefers-reduced-motion → one static frame, no animation loop.
 *   - If WebGL is unavailable the component renders nothing and the hero's
 *     gradient background still stands on its own.
 */

const BRAND = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"]; // logo palette

const oceanVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform vec2 uPointer;
  attribute float aRand;
  varying float vHeight;
  varying float vRand;
  varying float vDist;

  float wave(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 0.32 + t * 0.9) * 0.55;
    h += sin(p.y * 0.41 - t * 0.7) * 0.45;
    h += sin((p.x + p.y) * 0.21 + t * 0.5) * 0.65;
    h += sin(length(p) * 0.55 - t * 1.4) * 0.25;
    return h;
  }

  void main() {
    vec3 pos = position;
    float h = wave(pos.xz, uTime);
    // pointer ripple
    float d = distance(pos.xz, uPointer);
    h += sin(d * 1.6 - uTime * 4.0) * exp(-d * 0.28) * 0.9;
    pos.y += h;
    vHeight = h;
    vRand = aRand;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.6 + aRand * 0.8) * (14.0 / -mv.z);
  }
`;

const oceanFragment = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uCrest;
  uniform vec3 uSpark1;
  uniform vec3 uSpark2;
  uniform vec3 uSpark3;
  varying float vHeight;
  varying float vRand;
  varying float vDist;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, r);
    float t = clamp((vHeight + 1.6) / 3.2, 0.0, 1.0);
    vec3 col = mix(uDeep, uCrest, t);
    // rare brand-coloured "insight" sparks on the crests
    if (vRand > 0.985 && t > 0.55) {
      col = vRand > 0.995 ? uSpark1 : (vRand > 0.99 ? uSpark2 : uSpark3);
      soft *= 1.6;
    }
    float fog = smoothstep(46.0, 8.0, vDist);
    gl_FragColor = vec4(col * 1.25, soft * fog * (0.55 + t * 0.9));
  }
`;

export function DataOcean({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // no WebGL — hero gradient remains
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const small = window.innerWidth < 768;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.028);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    const camBase = new THREE.Vector3(0, 5.2, 17);
    camera.position.copy(camBase);

    // ---- Ocean of data points -------------------------------------------
    const cols = small ? 110 : 190;
    const rows = small ? 70 : 110;
    const spacing = 0.42;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const rands = new Float32Array(count);
    let k = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        positions[k * 3] = (i - cols / 2) * spacing + (Math.random() - 0.5) * 0.12;
        positions[k * 3 + 1] = -1.6;
        positions[k * 3 + 2] = (j - rows * 0.75) * spacing + (Math.random() - 0.5) * 0.12;
        rands[k] = Math.random();
        k++;
      }
    }
    const oceanGeo = new THREE.BufferGeometry();
    oceanGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    oceanGeo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));
    const oceanUniforms = {
      uTime: { value: 0 },
      uSize: { value: small ? 4.2 : 4.8 },
      uPointer: { value: new THREE.Vector2(999, 999) },
      uDeep: { value: new THREE.Color("#1d4ed8") },
      uCrest: { value: new THREE.Color("#67e8f9") },
      uSpark1: { value: new THREE.Color(BRAND[1]) },
      uSpark2: { value: new THREE.Color(BRAND[2]) },
      uSpark3: { value: new THREE.Color(BRAND[3]) },
    };
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: oceanVertex,
      fragmentShader: oceanFragment,
      uniforms: oceanUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ocean = new THREE.Points(oceanGeo, oceanMat);
    scene.add(ocean);

    // ---- Data core (logo-inspired) --------------------------------------
    const core = new THREE.Group();
    core.position.set(0, 3.4, -4);
    scene.add(core);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7, 1),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      }),
    );
    core.add(shell);

    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 3),
      new THREE.MeshStandardMaterial({
        color: 0x1e6feb,
        emissive: 0x1e6feb,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.4,
        flatShading: true,
      }),
    );
    core.add(inner);

    // halo sprite
    const haloCanvas = document.createElement("canvas");
    haloCanvas.width = haloCanvas.height = 128;
    const hctx = haloCanvas.getContext("2d");
    if (hctx) {
      const g = hctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(96,165,250,0.85)");
      g.addColorStop(0.35, "rgba(34,211,238,0.25)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      hctx.fillStyle = g;
      hctx.fillRect(0, 0, 128, 128);
    }
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(haloCanvas),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    halo.scale.set(9, 9, 1);
    core.add(halo);

    // four brand-coloured orbit rings (the logo's swirl)
    const rings: THREE.Mesh[] = [];
    BRAND.forEach((c, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.4 + i * 0.32, 0.025, 8, 160, Math.PI * 1.25),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }),
      );
      ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      core.add(ring);
      rings.push(ring);
    });

    // ---- Ring of live 3D bar charts --------------------------------------
    const barCount = small ? 16 : 24;
    const barGeo = new THREE.BoxGeometry(0.3, 1, 0.3);
    barGeo.translate(0, 0.5, 0);
    const barMat = new THREE.MeshStandardMaterial({
      roughness: 0.35,
      metalness: 0.2,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.92,
    });
    barMat.emissive = new THREE.Color(0xffffff);
    const bars = new THREE.InstancedMesh(barGeo, barMat, barCount);
    const barColor = new THREE.Color();
    const barPhase: number[] = [];
    for (let i = 0; i < barCount; i++) {
      barColor.set(BRAND[i % 4]);
      bars.setColorAt(i, barColor);
      barPhase.push(Math.random() * Math.PI * 2);
    }
    // emissive follows instance colour via onBeforeCompile
    barMat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "vec3 totalEmissiveRadiance = emissive;",
        "vec3 totalEmissiveRadiance = emissive * vColor * 0.55;",
      );
    };
    scene.add(bars);
    const barDummy = new THREE.Object3D();

    // ---- Floating data motes around the core -----------------------------
    const moteCount = small ? 140 : 260;
    const motePos = new Float32Array(moteCount * 3);
    const moteSeed: { r: number; s: number; y: number; o: number }[] = [];
    for (let i = 0; i < moteCount; i++) {
      moteSeed.push({
        r: 3 + Math.random() * 7,
        s: 0.08 + Math.random() * 0.25,
        y: (Math.random() - 0.5) * 6,
        o: Math.random() * Math.PI * 2,
      });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xbfe9ff,
        size: 0.06,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    motes.position.copy(core.position);
    scene.add(motes);

    // ---- Lights ----------------------------------------------------------
    scene.add(new THREE.AmbientLight(0x6b8cff, 0.55));
    const key = new THREE.PointLight(0x60a5fa, 40, 30);
    key.position.set(0, 6, -2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x22d3ee, 1.2);
    rim.position.set(-6, 8, 6);
    scene.add(rim);

    // ---- Interaction -----------------------------------------------------
    const pointer = new THREE.Vector2(0, 0);
    const pointerTarget = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.6);
    const hit = new THREE.Vector3();
    let scrollP = 0;
    let coreX = 0;
    let coreY = 3.0;

    const onPointer = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerTarget.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
    };
    const onScroll = () => {
      const rect = host.getBoundingClientRect();
      scrollP = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 70 : 55;
      coreX = w / h > 1.25 ? 4.6 : 0;
      coreY = w / h > 1.25 ? 2.6 : w / h < 0.8 ? 7.2 : 4.6;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // ---- Loop ------------------------------------------------------------
    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    let running = false;

    const frame = () => {
      const t = clock.getElapsedTime();
      oceanUniforms.uTime.value = t;

      pointer.lerp(pointerTarget, 0.05);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        (oceanUniforms.uPointer.value as THREE.Vector2).set(hit.x, hit.z);
      }

      // camera: pointer parallax + scroll dive
      camera.position.x = camBase.x + pointer.x * 1.6;
      camera.position.y = camBase.y + pointer.y * 0.8 - scrollP * 3.2;
      camera.position.z = camBase.z - scrollP * 7;
      camera.lookAt(coreX * 0.35, 1.6 - scrollP * 1.5, -4);

      // core
      shell.rotation.x = t * 0.15;
      shell.rotation.y = t * 0.22;
      inner.rotation.y = -t * 0.35;
      inner.rotation.z = t * 0.12;
      const pulse = 1 + Math.sin(t * 1.8) * 0.04;
      inner.scale.setScalar(pulse);
      rings.forEach((r, i) => {
        r.rotation.z += 0.004 + i * 0.0015;
        r.rotation.x += 0.0015 * (i % 2 ? 1 : -1);
      });
      core.position.x += (coreX - core.position.x) * 0.08;
      core.position.y += (coreY + Math.sin(t * 0.8) * 0.25 - core.position.y) * 0.08;
      motes.position.x = core.position.x;
      motes.position.y = core.position.y;
      key.position.x = core.position.x;

      // bars: a ring of live KPIs
      for (let i = 0; i < barCount; i++) {
        const a = (i / barCount) * Math.PI * 2 + t * 0.12;
        const radius = small ? 4.2 : 5.2;
        const hgt =
          0.3 + (Math.sin(t * 1.3 + barPhase[i]) * 0.5 + 0.5) * 1.6 +
          (Math.sin(t * 0.37 + i) * 0.5 + 0.5) * 0.8;
        barDummy.position.set(core.position.x + Math.cos(a) * radius, -1.2, -4 + Math.sin(a) * radius * 0.6);
        barDummy.rotation.y = -a;
        barDummy.scale.set(1, hgt, 1);
        barDummy.updateMatrix();
        bars.setMatrixAt(i, barDummy.matrix);
      }
      bars.instanceMatrix.needsUpdate = true;

      // motes orbit
      for (let i = 0; i < moteCount; i++) {
        const m = moteSeed[i];
        const a = m.o + t * m.s;
        motePos[i * 3] = Math.cos(a) * m.r;
        motePos[i * 3 + 1] = m.y + Math.sin(t * 0.6 + m.o) * 0.4;
        motePos[i * 3 + 2] = Math.sin(a) * m.r * 0.6;
      }
      moteGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const loop = () => {
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      clock.start();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(host);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    if (reduceMotion) {
      oceanUniforms.uTime.value = 2.5;
      frame();
    } else {
      start();
    }
    // fade in once the first frame is drawn
    requestAnimationFrame(() => host.classList.add("opacity-100"));

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-1000",
        className,
      )}
    />
  );
}
