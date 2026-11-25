"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * DataWorld — the full-page Three.js world behind the Datadive homepage.
 *
 * One fixed WebGL canvas. As the visitor scrolls, the camera travels through
 * seven chapters, each tied to an HTML section marked `data-chapter="N"`:
 *
 *   0  Surface      — a living ocean of data points and the Datadive core
 *   1  The dive     — through the surface, past four service crystals
 *   2  The gallery  — a descending helix of real dashboard screens
 *   3  Constellation— client logos orbiting a second core
 *   4  The path     — a glowing process route with four milestones
 *   5  Impact       — open deep space, slow drift
 *   6  Light        — the camera turns up toward the surface light (contact)
 *
 * Decorative only (`aria-hidden`); all content lives in the HTML overlay.
 * Guards: DPR cap, reduced particle counts on small screens, pause on hidden
 * tab, prefers-reduced-motion → no ambient animation (scroll still moves the
 * camera, without easing), silent no-op when WebGL is unavailable.
 */

export interface WorldPanel {
  url: string;
  title: string;
}

const BRAND = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
const AXIS_Z = -6;
const HELIX_TOP = -20;
const HELIX_STEP_Y = 2.8;
const HELIX_R = 9;
const CLIENT_CORE = new THREE.Vector3(0, -54, -10);
const PATH_Y = -66;

/* ------------------------------------------------------------------ shaders */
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
    float d = distance(pos.xz, uPointer);
    h += sin(d * 1.6 - uTime * 4.0) * exp(-d * 0.28) * 0.9;
    pos.y += h;
    vHeight = h;
    vRand = aRand;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.6 + aRand * 0.8) * (14.0 / max(-mv.z, 0.5));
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
    if (vRand > 0.985 && t > 0.55) {
      col = vRand > 0.995 ? uSpark1 : (vRand > 0.99 ? uSpark2 : uSpark3);
      soft *= 1.6;
    }
    float fog = smoothstep(50.0, 6.0, vDist);
    gl_FragColor = vec4(col * 1.25, soft * fog * (0.55 + t * 0.9));
  }
`;
const deepVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  attribute float aRand;
  varying float vRand;
  varying float vDist;
  void main() {
    vec3 pos = position;
    pos.y = -96.0 + mod(position.y + 96.0 + uTime * (0.25 + aRand * 0.5), 96.0);
    pos.x += sin(uTime * 0.3 + aRand * 20.0) * 0.6;
    vRand = aRand;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aRand) * (10.0 / max(-mv.z, 0.5));
  }
`;
const deepFragment = /* glsl */ `
  varying float vRand;
  varying float vDist;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, r);
    vec3 col = mix(vec3(0.2, 0.55, 1.0), vec3(0.55, 0.95, 1.0), vRand);
    float fog = smoothstep(42.0, 3.0, vDist);
    gl_FragColor = vec4(col, soft * fog * 0.75);
  }
`;

/* ----------------------------------------------------------------- helpers */
function radialTexture(inner: string, mid: string, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(c);
}

function shaftTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(120,200,255,0.55)");
    g.addColorStop(1, "rgba(120,200,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    const h = ctx.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, "rgba(0,0,0,1)");
    h.addColorStop(0.5, "rgba(0,0,0,0)");
    h.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = h;
    ctx.fillRect(0, 0, 64, 256);
  }
  return new THREE.CanvasTexture(c);
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* --------------------------------------------------------------- component */
export function DataWorld({
  panels,
  logos,
}: {
  panels: WorldPanel[];
  logos: string[];
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setClearColor(0x0b0f17, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block" });

    const scene = new THREE.Scene();
    const surfaceFog = new THREE.Color(0x0b0f17);
    const deepFog = new THREE.Color(0x06122b);
    scene.fog = new THREE.FogExp2(0x0b0f17, 0.026);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 260);
    camera.position.set(0, 5.5, 18);
    const lookNow = v3(0, 3.5, -8);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    /* ---- lights ---- */
    scene.add(new THREE.AmbientLight(0x7a96ff, 0.7));
    const keyLight = new THREE.PointLight(0x60a5fa, 60, 40);
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0x22d3ee, 1.4);
    rim.position.set(-8, 10, 8);
    scene.add(rim);

    /* ---- 0. ocean surface ---- */
    const cols = small ? 120 : 200;
    const rows = small ? 90 : 140;
    const spacing = 0.42;
    const oPos = new Float32Array(cols * rows * 3);
    const oRand = new Float32Array(cols * rows);
    let k = 0;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        oPos[k * 3] = (i - cols / 2) * spacing + (Math.random() - 0.5) * 0.12;
        oPos[k * 3 + 1] = -0.4;
        oPos[k * 3 + 2] = (j - rows * 0.72) * spacing + (Math.random() - 0.5) * 0.12;
        oRand[k] = Math.random();
        k++;
      }
    }
    const oGeo = track(new THREE.BufferGeometry());
    oGeo.setAttribute("position", new THREE.BufferAttribute(oPos, 3));
    oGeo.setAttribute("aRand", new THREE.BufferAttribute(oRand, 1));
    const oUniforms = {
      uTime: { value: 0 },
      uSize: { value: small ? 4.2 : 4.8 },
      uPointer: { value: new THREE.Vector2(999, 999) },
      uDeep: { value: new THREE.Color("#1d4ed8") },
      uCrest: { value: new THREE.Color("#67e8f9") },
      uSpark1: { value: new THREE.Color(BRAND[1]) },
      uSpark2: { value: new THREE.Color(BRAND[2]) },
      uSpark3: { value: new THREE.Color(BRAND[3]) },
    };
    const ocean = new THREE.Points(
      oGeo,
      track(
        new THREE.ShaderMaterial({
          vertexShader: oceanVertex,
          fragmentShader: oceanFragment,
          uniforms: oUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    scene.add(ocean);

    /* ---- hero core (logo swirl) ---- */
    const makeCore = (scale: number) => {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(1.7 * scale, 1)),
        track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.35 })),
      );
      const inner = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(0.95 * scale, 3)),
        track(
          new THREE.MeshStandardMaterial({
            color: 0x1e6feb,
            emissive: 0x1e6feb,
            emissiveIntensity: 0.9,
            roughness: 0.25,
            metalness: 0.4,
            flatShading: true,
          }),
        ),
      );
      const halo = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: track(radialTexture("rgba(96,165,250,0.85)", "rgba(34,211,238,0.25)")),
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
      halo.scale.setScalar(9 * scale);
      const rings: THREE.Mesh[] = BRAND.map((c, i) => {
        const r = new THREE.Mesh(
          track(new THREE.TorusGeometry((2.4 + i * 0.32) * scale, 0.025 * scale, 8, 160, Math.PI * 1.25)),
          track(new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 })),
        );
        r.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        g.add(r);
        return r;
      });
      g.add(shell, inner, halo);
      return { group: g, shell, inner, rings };
    };
    const heroCore = makeCore(1);
    let heroX = 0;
    let lookShift = 0;
    heroCore.group.position.set(0, 4.2, -8);
    scene.add(heroCore.group);

    /* ---- 1. deep particles + light shafts ---- */
    const deepCount = small ? 1600 : 3200;
    const dPos = new Float32Array(deepCount * 3);
    const dRand = new Float32Array(deepCount);
    for (let i = 0; i < deepCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 60;
      dPos[i * 3 + 1] = -Math.random() * 96;
      dPos[i * 3 + 2] = -40 + Math.random() * 60;
      dRand[i] = Math.random();
    }
    const dGeo = track(new THREE.BufferGeometry());
    dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    dGeo.setAttribute("aRand", new THREE.BufferAttribute(dRand, 1));
    const dUniforms = { uTime: { value: 0 }, uSize: { value: small ? 2.4 : 2.8 } };
    const deep = new THREE.Points(
      dGeo,
      track(
        new THREE.ShaderMaterial({
          vertexShader: deepVertex,
          fragmentShader: deepFragment,
          uniforms: dUniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    scene.add(deep);

    const shaftTex = track(shaftTexture());
    const shafts: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const m = new THREE.Mesh(
        track(new THREE.PlaneGeometry(3 + Math.random() * 4, 70)),
        track(
          new THREE.MeshBasicMaterial({
            map: shaftTex,
            transparent: true,
            opacity: 0.16 + Math.random() * 0.12,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          }),
        ),
      );
      m.position.set(-18 + i * 6 + Math.random() * 3, -36, -14 - Math.random() * 10);
      m.rotation.z = -0.18 + Math.random() * 0.1;
      scene.add(m);
      shafts.push(m);
    }

    /* ---- service crystals ---- */
    const crystals: THREE.Group[] = BRAND.map((c, i) => {
      const g = new THREE.Group();
      const solid = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(1.2, 0)),
        track(
          new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: 0.55,
            roughness: 0.15,
            metalness: 0.6,
            flatShading: true,
          }),
        ),
      );
      const wire = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(1.75, 0)),
        track(new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.4 })),
      );
      const glow = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: track(radialTexture(c, "rgba(255,255,255,0.05)")),
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
      glow.scale.setScalar(6);
      g.add(glow, solid, wire);
      g.position.set(-7.5 + i * 5, -14 + (i % 2 ? 0.8 : -0.6), -9 - (i === 1 || i === 2 ? 1.5 : 0));
      scene.add(g);
      return g;
    });

    /* ---- 2. dashboard gallery helix ---- */
    const n = Math.max(panels.length, 1);
    const step = (Math.PI * 2) / Math.max(n, 7);
    const PW = small ? 4.6 : 5.6;
    const PH = PW / 1.62;
    const loader = new THREE.TextureLoader();
    const panelMeshes: THREE.Mesh[] = [];
    panels.forEach((p, i) => {
      const theta = Math.PI + i * step;
      const y = HELIX_TOP - i * HELIX_STEP_Y;
      const g = new THREE.Group();
      g.position.set(Math.sin(theta) * HELIX_R, y, AXIS_Z + Math.cos(theta) * HELIX_R);
      g.lookAt(0, y, AXIS_Z);

      const mat = track(new THREE.MeshBasicMaterial({ color: 0x1e293b, toneMapped: false }));
      const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(PW, PH)), mat);
      loader.load(p.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const img = tex.image as { width: number; height: number };
        const a = img.width / img.height;
        const pa = PW / PH;
        if (a > pa) {
          tex.repeat.set(pa / a, 1);
          tex.offset.set((1 - pa / a) / 2, 0);
        } else {
          tex.repeat.set(1, a / pa);
          tex.offset.set(0, 1 - a / pa);
        }
        mat.map = tex;
        mat.color.set(0xffffff);
        mat.needsUpdate = true;
        disposables.push(tex);
      });
      const frame = new THREE.Mesh(
        track(new THREE.PlaneGeometry(PW + 0.24, PH + 0.24)),
        track(
          new THREE.MeshBasicMaterial({
            color: BRAND[i % 4],
            transparent: true,
            opacity: 0.85,
          }),
        ),
      );
      frame.position.z = -0.02;
      const glow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(PW * 1.7, PH * 2)),
        track(
          new THREE.MeshBasicMaterial({
            map: track(radialTexture(BRAND[i % 4], "rgba(255,255,255,0.02)")),
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
      glow.position.z = -0.1;
      g.add(glow, frame, screen);
      scene.add(g);
      panelMeshes.push(screen);
    });

    /* ---- 3. client constellation ---- */
    const clientCore = makeCore(0.8);
    clientCore.group.position.copy(CLIENT_CORE);
    scene.add(clientCore.group);
    const logoSprites: THREE.Sprite[] = [];
    logos.forEach((url) => {
      const sm = track(new THREE.SpriteMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      const s = new THREE.Sprite(sm);
      s.scale.set(1, 1, 1);
      loader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image as { width: number; height: number };
        const h = 0.75;
        s.scale.set(Math.min(2.4, h * (img.width / img.height)), h, 1);
        sm.map = tex;
        sm.opacity = 0.95;
        sm.needsUpdate = true;
        disposables.push(tex);
      });
      scene.add(s);
      logoSprites.push(s);
    });

    /* ---- 4. process path ---- */
    const nodes = [
      v3(-10, PATH_Y, -10),
      v3(-3.5, PATH_Y + 2, -13),
      v3(3.5, PATH_Y - 1, -13),
      v3(10, PATH_Y + 1.5, -10),
    ];
    const curve = new THREE.CatmullRomCurve3([v3(-16, PATH_Y - 2, -6), ...nodes, v3(16, PATH_Y - 1, -6)]);
    const tube = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, 200, 0.06, 8, false)),
      track(new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.7 })),
    );
    scene.add(tube);
    const nodeMeshes = nodes.map((p, i) => {
      const g = new THREE.Group();
      const s = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.45, 24, 24)),
        track(new THREE.MeshStandardMaterial({ color: BRAND[i], emissive: BRAND[i], emissiveIntensity: 1.2 })),
      );
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.9, 0.03, 8, 64)),
        track(new THREE.MeshBasicMaterial({ color: BRAND[i], transparent: true, opacity: 0.7 })),
      );
      const glow = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: track(radialTexture(BRAND[i], "rgba(255,255,255,0.03)")),
            transparent: true,
            opacity: 0.7,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
      glow.scale.setScalar(4);
      g.add(glow, s, ring);
      g.position.copy(p);
      scene.add(g);
      return { g, ring };
    });
    const pulse = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: track(radialTexture("rgba(255,255,255,1)", "rgba(103,232,249,0.4)")),
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    pulse.scale.setScalar(1.6);
    scene.add(pulse);

    /* ---- 6. surface light (ending) ---- */
    const sun = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: track(radialTexture("rgba(190,235,255,0.9)", "rgba(66,133,244,0.25)", 256)),
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    sun.scale.setScalar(46);
    sun.position.set(0, -44, -46);
    scene.add(sun);

    /* ---- camera chapters ---- */
    type Shot = { pos: THREE.Vector3; look: THREE.Vector3 };
    const lerpShot = (a: Shot, b: Shot, t: number): Shot => {
      const s = smooth(clamp01(t));
      return { pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, s) };
    };
    const helixShot = (t: number): Shot => {
      const f = clamp01(t) * n - 0.5;
      const theta = Math.PI + f * step;
      const y = HELIX_TOP - f * HELIX_STEP_Y;
      const dir = v3(Math.sin(theta), 0, Math.cos(theta));
      const pos = v3(0, y + 0.6, AXIS_Z).addScaledVector(dir, -3.2);
      const ld = v3(Math.sin(theta + lookShift), 0, Math.cos(theta + lookShift));
      const look = v3(0, y, AXIS_Z).addScaledVector(ld, HELIX_R);
      return { pos, look };
    };
    const chapters: ((t: number) => Shot)[] = [
      // 0 surface
      (t) => lerpShot({ pos: v3(0, 5.5, 18), look: v3(heroX * 0.45, 3.5, -8) }, { pos: v3(0, 2.5, 9), look: v3(0, -4, -8) }, t),
      // 1 dive past crystals
      (t) =>
        t < 0.55
          ? lerpShot({ pos: v3(0, 2.5, 9), look: v3(0, -4, -8) }, { pos: v3(0, -10, 6), look: v3(0, -14, -9) }, t / 0.55)
          : lerpShot({ pos: v3(0, -10, 6), look: v3(0, -14, -9) }, { pos: helixShot(0).pos.clone().add(v3(0, 2.5, 4)), look: helixShot(0).look }, (t - 0.55) / 0.45),
      // 2 gallery helix
      (t) => (t < 0.06 ? lerpShot({ pos: helixShot(0).pos.clone().add(v3(0, 2.5, 4)), look: helixShot(0).look }, helixShot(0), t / 0.06) : helixShot((t - 0.06) / 0.94)),
      // 3 client constellation
      (t) =>
        lerpShot(
          helixShot(1),
          { pos: CLIENT_CORE.clone().add(v3(0, 1.5, 15)), look: CLIENT_CORE },
          Math.min(1, t * 2.2),
        ),
      // 4 process path
      (t) => {
        const x = -12 + clamp01(t) * 24;
        const p = curve.getPointAt(clamp01(0.08 + t * 0.84));
        return lerpShot(
          { pos: CLIENT_CORE.clone().add(v3(0, 1.5, 15)), look: CLIENT_CORE },
          { pos: v3(x * 0.7, PATH_Y + 3, 5), look: p },
          Math.min(1, t * 4),
        );
      },
      // 5 impact / team — wide drift
      (t) => lerpShot({ pos: v3(8, PATH_Y + 3, 5), look: nodes[3] }, { pos: v3(0, -82, 12), look: v3(0, -88, -16) }, Math.min(1, t * 1.6)),
      // 6 look up to the light
      (t) => lerpShot({ pos: v3(0, -82, 12), look: v3(0, -88, -16) }, { pos: v3(0, -86, 16), look: v3(0, -40, -40) }, t),
    ];

    /* ---- scroll → chapter mapping ---- */
    let ranges: { c: number; start: number; end: number }[] = [];
    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
      const map = new Map<number, { start: number; end: number }>();
      for (const el of els) {
        const c = Number(el.dataset.chapter);
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        const bottom = top + r.height;
        const cur = map.get(c);
        map.set(c, cur ? { start: Math.min(cur.start, top), end: Math.max(cur.end, bottom) } : { start: top, end: bottom });
      }
      ranges = [...map.entries()].sort((a, b) => a[0] - b[0]).map(([c, r]) => ({ c, ...r }));
      const vh = window.innerHeight;
      if (ranges.length) {
        ranges[0].start = Math.min(ranges[0].start + vh * 0.5, ranges[0].end - 1);
        const last = ranges[ranges.length - 1];
        last.end = Math.max(last.start + 1, document.documentElement.scrollHeight - vh * 0.5);
      }
    };
    const currentShot = (): Shot => {
      const anchor = window.scrollY + window.innerHeight * 0.5;
      if (!ranges.length) return chapters[0](0);
      for (let i = 0; i < ranges.length; i++) {
        const r = ranges[i];
        const next = ranges[i + 1];
        if (anchor < r.start && i === 0) return chapters[Math.min(r.c, chapters.length - 1)](0);
        if (anchor <= r.end || !next) {
          const t = clamp01((anchor - r.start) / Math.max(1, r.end - r.start));
          return chapters[Math.min(r.c, chapters.length - 1)](t);
        }
        if (anchor < next.start) return chapters[Math.min(r.c, chapters.length - 1)](1);
      }
      return chapters[chapters.length - 1](1);
    };

    /* ---- interaction ---- */
    const pointer = new THREE.Vector2();
    const pointerTarget = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(v3(0, 1, 0), 0.4);
    const hit = new THREE.Vector3();
    const onPointer = (e: PointerEvent) => {
      pointerTarget.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 72 : 55;
      heroX = w / h > 1.25 ? 6 : 0;
      lookShift = w / h > 1.25 ? 0.32 : 0;
      camera.updateProjectionMatrix();
      measure();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    ro.observe(document.body);
    resize();
    // fonts/images can shift layout after first paint
    const remeasure = window.setInterval(measure, 1500);

    /* ---- loop ---- */
    const clock = new THREE.Clock();
    const camPos = camera.position.clone();
    let raf = 0;
    let running = false;
    let first = true;

    const frame = () => {
      const t = reduceMotion ? 3 : clock.getElapsedTime();
      oUniforms.uTime.value = t;
      dUniforms.uTime.value = t;

      const shot = currentShot();
      const ease = reduceMotion || first ? 1 : 0.075;
      first = false;
      pointer.lerp(pointerTarget, 0.05);
      const par = v3(pointer.x * 1.2, pointer.y * 0.6, 0);
      camPos.lerp(shot.pos.clone().add(par), ease);
      lookNow.lerp(shot.look, ease);
      camera.position.copy(camPos);
      camera.lookAt(lookNow);

      // fog deepens as we descend
      const depth = clamp01(-camera.position.y / 30);
      (scene.fog as THREE.FogExp2).color.copy(surfaceFog).lerp(deepFog, depth);
      renderer.setClearColor((scene.fog as THREE.FogExp2).color, 1);
      (scene.fog as THREE.FogExp2).density = 0.026 - depth * 0.008;
      ocean.visible = camera.position.y > -24;

      // pointer ripple on the surface
      raycaster.setFromCamera(pointer, camera);
      if (camera.position.y > 0 && raycaster.ray.intersectPlane(plane, hit)) {
        (oUniforms.uPointer.value as THREE.Vector2).set(hit.x, hit.z);
      }

      const spin = (core: typeof heroCore, s: number) => {
        core.shell.rotation.x = t * 0.15 * s;
        core.shell.rotation.y = t * 0.22 * s;
        core.inner.rotation.y = -t * 0.35;
        core.inner.scale.setScalar(1 + Math.sin(t * 1.8) * 0.04);
        core.rings.forEach((r, i) => {
          r.rotation.z = t * (0.25 + i * 0.09);
          r.rotation.x = 0.6 + Math.sin(t * 0.2 + i) * 0.5;
        });
      };
      spin(heroCore, 1);
      spin(clientCore, -1);
      heroCore.group.position.x += (heroX - heroCore.group.position.x) * 0.1;
      heroCore.group.position.z += ((heroX ? -3 : -8) - heroCore.group.position.z) * 0.1;
      heroCore.group.position.y = 4.2 + Math.sin(t * 0.8) * 0.25;

      crystals.forEach((c, i) => {
        c.rotation.y = t * (0.4 + i * 0.07);
        c.rotation.x = Math.sin(t * 0.5 + i) * 0.3;
        c.position.y = -14 + (i % 2 ? 0.8 : -0.6) + Math.sin(t * 0.9 + i) * 0.35;
      });

      shafts.forEach((s, i) => {
        (s.material as THREE.MeshBasicMaterial).opacity = 0.12 + (Math.sin(t * 0.4 + i * 1.7) * 0.5 + 0.5) * 0.14;
      });

      logoSprites.forEach((s, i) => {
        const a = (i / logoSprites.length) * Math.PI * 2 + t * 0.18;
        s.position.set(
          CLIENT_CORE.x + Math.cos(a) * 9.5,
          CLIENT_CORE.y + Math.sin(a * 2 + i) * 0.5 + Math.sin(a) * 2.2,
          CLIENT_CORE.z + Math.sin(a) * 5,
        );
        const near = clamp01(1 - (camera.position.distanceTo(CLIENT_CORE) - 16) / 10);
        (s.material as THREE.SpriteMaterial).opacity = (s.material as THREE.SpriteMaterial).map ? 0.95 * near : 0;
      });

      const pt = (t * 0.07) % 1;
      pulse.position.copy(curve.getPointAt(pt));
      nodeMeshes.forEach((nm, i) => {
        nm.ring.rotation.x = t * 0.8 + i;
        nm.ring.rotation.y = t * 0.6;
      });

      keyLight.position.copy(camera.position).add(v3(0, 3, -6));
      renderer.render(scene, camera);
    };

    const loop = () => {
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();
    requestAnimationFrame(() => host.classList.add("opacity-100"));

    return () => {
      stop();
      window.clearInterval(remeasure);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // panels/logos are static for the page's lifetime
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-0 transition-opacity duration-1000"
    />
  );
}
