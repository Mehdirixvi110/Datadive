// SaaS visual: 3D "customer orbit" — every paying account orbits the MRR core on its plan's ring.
import { THREE, kmoney, money, num } from "./demo.js";

export function orbit(wrap, accounts, plans, colors, onPick) {
  const W = () => wrap.clientWidth, H = () => wrap.clientHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); wrap.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 100);
  const world = new THREE.Group(); world.rotation.x = .85; scene.add(world);

  // glowing core
  const glow = (c, a) => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const x = cv.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.25, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); };
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.34, 2), new THREE.MeshBasicMaterial({ color: 0xc4b5fd, wireframe: true, transparent: true, opacity: .55 }));
  const coreIn = new THREE.Mesh(new THREE.SphereGeometry(.22, 32, 32), new THREE.MeshBasicMaterial({ color: 0x8b5cf6 }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow("rgba(139,92,246,.4)", .7), blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.set(1.6, 1.6, 1);
  world.add(coreIn, core); scene.add(halo);

  // rings + account particles (Scale innermost, Starter outermost)
  const radius = { Scale: 1.05, Growth: 1.75, Starter: 2.45 }, speed = { Scale: .16, Growth: .1, Starter: .065 };
  const dot = glow("rgba(255,255,255,.9)", 1);
  const rings = plans.map((pl, pi) => {
    const g = new THREE.Group(), R = radius[pl], col = new THREE.Color(colors[pi]);
    const line = new THREE.Mesh(new THREE.TorusGeometry(R, .006, 6, 160), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .35 })); line.rotation.x = Math.PI / 2; g.add(line);
    const acc = accounts.filter((a) => a[0] === pi), n = acc.length, pos = new Float32Array(n * 3), sizes = new Float32Array(n);
    acc.forEach((a, i) => { const t = i / n * Math.PI * 2 + Math.random() * .05, rr = R + (Math.random() - .5) * .16; pos.set([Math.cos(t) * rr, (Math.random() - .5) * .1, Math.sin(t) * rr], i * 3); sizes[i] = a[1]; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("mrr", new THREE.BufferAttribute(sizes, 1));
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { map: { value: dot }, color: { value: col }, op: { value: 1 }, px: { value: r.getPixelRatio() } },
      vertexShader: "attribute float mrr; uniform float px; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = px*(3.+sqrt(mrr)*.32)*(5./-mv.z); gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform sampler2D map; uniform vec3 color; uniform float op; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(mix(color, vec3(1.), t.r*.3), t.a*op*.85); }" });
    g.add(new THREE.Points(geo, mat)); g.rotation.z = (pi - 1) * .12; world.add(g);
    return { g, pl, line, mat, R };
  });

  // drag + click
  let drag = null, ry = 0, vy = 0, tx = .85, sel = "All";
  const el = r.domElement;
  el.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, world.rotation.x, 0]; });
  addEventListener("pointermove", (e) => { if (!drag) return; drag[3] = 1; vy = (e.clientX - drag[0]) * .0006; tx = Math.max(.1, Math.min(1.2, drag[2] + (e.clientY - drag[1]) * .004)); });
  addEventListener("pointerup", (e) => {
    if (drag && !drag[3]) { // click: pick ring by distance from core in screen space
      const b = el.getBoundingClientRect(), dx = (e.clientX - b.left - b.width / 2) / (b.width / 2), dy = (e.clientY - b.top - b.height / 2) / (b.height / 2);
      const d = Math.hypot(dx, dy * 1.7), hit = d < .46 ? "Scale" : d < .72 ? "Growth" : d < 1 ? "Starter" : null;
      if (hit) onPick(sel === hit ? "All" : hit);
    }
    drag = null;
  });

  const size = () => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.position.set(0, 0, cam.aspect < 1 ? 9 : 6.6); cam.updateProjectionMatrix(); };
  size(); addEventListener("resize", size);
  let t = 0;
  (function loop() {
    t += .016;
    rings.forEach((k) => { k.g.rotation.y += speed[k.pl] * .016 * 2.2; });
    core.rotation.y += .006; core.rotation.x += .003;
    if (!drag) vy *= .95; ry += .0015 + vy; world.rotation.y = ry; world.rotation.x += (tx - world.rotation.x) * .08;
    halo.scale.setScalar(1.5 + Math.sin(t * 2) * .1);
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
  return {
    focus(name) { sel = name; rings.forEach((k) => { const on = name === "All" || name === k.pl; k.mat.uniforms.op.value = on ? 1 : .12; k.line.material.opacity = on ? .45 : .06; }); },
  };
}
