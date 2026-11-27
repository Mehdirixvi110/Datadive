// Interactive 3D sales globe: dotted continents, glowing sales pillars, animated shipping arcs.
import { THREE } from "./demo.js";

const LL = { "United Kingdom": [54, -2], "United States": [39, -98], Canada: [56, -106], Australia: [-25, 134], Germany: [51, 10], Ireland: [53, -8], Netherlands: [52.3, 5.3] };
const v3 = (lat, lon, r) => { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); };

export async function globe(wrap, countries, colors, onPick) {
  const land = await (await fetch("demos/data/land.json")).json();
  const W = () => wrap.clientWidth, H = () => wrap.clientHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); wrap.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 100); cam.position.set(0, 0, 4.6);
  const world = new THREE.Group(); scene.add(world);

  // ocean sphere + rim glow
  world.add(new THREE.Mesh(new THREE.SphereGeometry(.995, 64, 64), new THREE.MeshBasicMaterial({ color: 0x05201a, transparent: true, opacity: .94 })));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.12, 64, 64), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: "varying vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 n; void main(){ float i=pow(.72-dot(n,vec3(0,0,1.)),3.); gl_FragColor=vec4(.2,.95,.65,1.)*i*1.3; }" }));
  scene.add(atm);

  // dotted land
  const lp = new Float32Array(land.length / 2 * 3);
  for (let i = 0; i < land.length; i += 2) { const p = v3(land[i], land[i + 1], 1.001); lp.set([p.x, p.y, p.z], i / 2 * 3); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  world.add(new THREE.Points(lg, new THREE.PointsMaterial({ color: 0x34d399, size: .016, transparent: true, opacity: .85 })));

  // pillars + arcs
  const max = Math.max(...countries.map((c) => c.value));
  const hub = v3(...LL["United Kingdom"], 1);
  const items = countries.filter((c) => LL[c.name]).map((c, i) => {
    const col = new THREE.Color(colors[i % colors.length]);
    const h = .08 + .5 * c.value / max, base = v3(...LL[c.name], 1);
    const geo = new THREE.CylinderGeometry(.02, .028, h, 16); geo.translate(0, h / 2, 0);
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .95 });
    const m = new THREE.Mesh(geo, mat); m.position.copy(base); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), base.clone().normalize()); world.add(m);
    const halo = new THREE.Mesh(new THREE.RingGeometry(.02, .045, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .7, side: THREE.DoubleSide }));
    halo.position.copy(base.clone().multiplyScalar(1.002)); halo.lookAt(base.clone().multiplyScalar(2)); world.add(halo);
    let arc = null;
    if (c.name !== "United Kingdom") {
      const mid = hub.clone().add(base).multiplyScalar(.5); mid.normalize().multiplyScalar(1 + hub.distanceTo(base) * .42);
      const pts = new THREE.QuadraticBezierCurve3(hub, mid, base).getPoints(80);
      const ag = new THREE.BufferGeometry().setFromPoints(pts);
      arc = new THREE.Line(ag, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); arc.userData.t = Math.random(); world.add(arc);
    }
    return { c, m, halo, arc, mat, base, h };
  });

  // interaction: drag to rotate, auto-rotate otherwise, click pillar to filter
  let rx = .38, ry = -0.75, trx = rx, try_ = ry, drag = null, idle = 0, sel = "All";
  const el = r.domElement;
  el.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, try_, trx, 0]; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!drag) return; drag[4] = 1; try_ = drag[2] + (e.clientX - drag[0]) * .008; trx = Math.max(-1.2, Math.min(1.2, drag[3] + (e.clientY - drag[1]) * .006)); idle = 0; });
  el.addEventListener("pointerup", (e) => {
    const moved = drag && drag[4]; drag = null; if (moved) return;
    const rect = el.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1), cam);
    const hit = ray.intersectObjects(items.flatMap((i) => [i.m, i.halo]))[0];
    if (hit) { const it = items.find((i) => i.m === hit.object || i.halo === hit.object); onPick(sel === it.c.name ? "All" : it.c.name); }
  });

  function focus(name) {
    sel = name; idle = 0;
    items.forEach((it) => { const on = name === "All" || it.c.name === name; it.mat.opacity = on ? .95 : .25; it.halo.material.opacity = on ? .7 : .15; if (it.arc) it.arc.material.opacity = on ? .8 : .08; });
    if (name !== "All" && LL[name]) { const [lat, lon] = LL[name]; trx = lat * Math.PI / 180 * .8; try_ = -(lon + 90) * Math.PI / 180; while (try_ - ry > Math.PI) try_ -= 2 * Math.PI; while (ry - try_ > Math.PI) try_ += 2 * Math.PI; }
  }

  const size = () => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); }; size(); addEventListener("resize", size);
  let t = 0;
  (function loop() {
    t += .016; idle += .016;
    if (!drag && idle > 2.5 && sel === "All") try_ += .0025;
    rx += (trx - rx) * .06; ry += (try_ - ry) * .06; world.rotation.set(rx, ry, 0);
    items.forEach((it, i) => {
      const s = 1 + .35 * Math.sin(t * 2.2 + i); it.halo.scale.set(s, s, s);
      if (it.arc) { it.arc.userData.t = (it.arc.userData.t + .006) % 1.4; const k = it.arc.userData.t, head = Math.min(1, k), tail = Math.max(0, k - .45); it.arc.geometry.setDrawRange(Math.floor(tail * 80), Math.max(0, Math.floor((head - tail) * 80)) + 1); }
    });
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
  return { focus };
}
