// Medical visuals: ECG hero strip, clinic "vital signs" monitor, 3D capsule (pill) chart.
import { THREE, kmoney, money, num } from "./demo.js";

// ECG waveform, phase 0..1 -> amplitude (-1..1)
export function ecg(p) {
  const g = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
  return g(.18, .025, .12) - g(.3, .008, .14) + g(.32, .009, 1) - g(.345, .01, .28) + g(.56, .045, .22);
}

// Animated heartbeat strip in the hero (SVG, red, travelling pulse)
export function ecgStrip(el) {
  const W = 1200, H = 70, beats = 6;
  let d = "M0 " + H / 2;
  for (let x = 0; x <= W; x += 2) { const p = (x / (W / beats)) % 1; d += ` L${x} ${(H / 2 - ecg(p) * 28).toFixed(1)}`; }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="${H}">
    <defs><linearGradient id="eg" x1="0" x2="1"><stop offset="0" stop-color="#e11d48" stop-opacity="0"/><stop offset=".85" stop-color="#e11d48"/><stop offset="1" stop-color="#fb7185"/></linearGradient></defs>
    <path d="${d}" fill="none" stroke="rgba(225,29,72,.12)" stroke-width="2"/>
    <path class="ecg-run" d="${d}" fill="none" stroke="url(#eg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const path = el.querySelector(".ecg-run"), L = path.getTotalLength();
  path.style.strokeDasharray = `${L * .22} ${L}`;
  let o = 0; (function loop() { o = (o + L * .0035) % (L * 1.22); path.style.strokeDashoffset = L * .22 - o; requestAnimationFrame(loop); })();
}

// Patient-monitor style card: one ECG trace per clinic, number = diary utilisation
export const utilColor = (u) => (u >= 80 ? "#22c55e" : u >= 70 ? "#22d3ee" : u >= 60 ? "#f59e0b" : "#f43f5e");
export function vitals(el, clinics, onPick) {
  el.innerHTML = clinics.map((c) => `<div class="vrow" data-c="${c.name}">
      <div class="vl"><b>${c.name}</b><span>DIARY UTIL</span></div><canvas></canvas>
      <div class="vn" style="color:${utilColor(c.util)}">${c.util.toFixed(1)}<small>%</small><em>${c.cxl}% missed</em></div></div>`).join("");
  const rows = [...el.querySelectorAll(".vrow")].map((row, i) => {
    row.addEventListener("click", () => onPick(row.dataset.c));
    const cv = row.querySelector("canvas"), ctx = cv.getContext("2d"), c = clinics[i];
    return { cv, ctx, c, x: 0, ph: Math.random(), last: null, col: utilColor(c.util), rate: .006 + c.util / 100 * .012 };
  });
  const fit = () => rows.forEach((r) => { if (r.cv.width === Math.round(r.cv.clientWidth * Math.min(devicePixelRatio, 2))) return; const dpr = Math.min(devicePixelRatio, 2); r.cv.width = r.cv.clientWidth * dpr; r.cv.height = r.cv.clientHeight * dpr; r.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); r.x = 0; r.last = null; });
  fit(); addEventListener("resize", fit);
  (function loop() {
    rows.forEach((r) => {
      const w = r.cv.clientWidth, h = r.cv.clientHeight;
      for (let s = 0; s < 3; s++) {
        r.ph = (r.ph + r.rate) % 1; r.x += 1.2; if (r.x > w) { r.x = 0; r.last = null; }
        const y = h / 2 - ecg(r.ph) * h * .4;
        r.ctx.clearRect(r.x, 0, 14, h);
        if (r.last) { r.ctx.strokeStyle = r.col; r.ctx.lineWidth = 2; r.ctx.shadowColor = r.col; r.ctx.shadowBlur = 6; r.ctx.beginPath(); r.ctx.moveTo(r.last[0], r.last[1]); r.ctx.lineTo(r.x, y); r.ctx.stroke(); }
        r.last = [r.x, y];
      }
    });
    requestAnimationFrame(loop);
  })();
  return { focus: (name) => el.querySelectorAll(".vrow").forEach((r) => r.classList.toggle("dim", name !== "All" && r.dataset.c !== name)) };
}

// 3D capsules: one pill per service, height = revenue, red/white halves
export function pills(wrap, services) {
  const W = () => wrap.clientWidth, H = () => wrap.clientHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); wrap.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdbe3ee, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 6, 5); scene.add(sun);
  const tip = document.createElement("div"); tip.className = "tip3d"; wrap.appendChild(tip);
  const max = Math.max(...services.map((s) => s.rev)), n = services.length, grp = new THREE.Group(); scene.add(grp);
  const cols = [0xe11d48, 0x0d9488, 0x2563eb, 0xf59e0b, 0x7c3aed, 0xdb2777, 0x16a34a];
  // soft floor shadow texture
  const sc = document.createElement("canvas"); sc.width = sc.height = 64; const sx = sc.getContext("2d");
  const sg = sx.createRadialGradient(32, 32, 0, 32, 32, 32); sg.addColorStop(0, "rgba(15,23,42,.28)"); sg.addColorStop(1, "rgba(15,23,42,0)"); sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
  const shTex = new THREE.CanvasTexture(sc);
  const meshes = services.map((s, i) => {
    const len = .35 + 2.1 * s.rev / max, rad = .2, prof = [];
    // capsule profile with a duplicated seam at y=0 so the two halves get crisp colours
    for (let a = 0; a <= 12; a++) { const t = -Math.PI / 2 + a / 12 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(1e-4, Math.cos(t) * rad), Math.sin(t) * rad - len / 2)); }
    prof.push(new THREE.Vector2(rad, 0)); const seam = prof.length; prof.push(new THREE.Vector2(rad, 0));
    for (let a = 0; a <= 12; a++) { const t = a / 12 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(1e-4, Math.cos(t) * rad), Math.sin(t) * rad + len / 2)); }
    const geo = new THREE.LatheGeometry(prof, 32), colors = [];
    const top = new THREE.Color(cols[i % cols.length]), bot = new THREE.Color(0xf1f5f9), np = prof.length;
    for (let k = 0; k < geo.attributes.position.count; k++) { const c = k % np >= seam ? top : bot; colors.push(c.r, c.g, c.b); }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3)); geo.parameters.length = len;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .05 }));
    const x = (i - (n - 1) / 2) * .62, z = -Math.abs(i - (n - 1) / 2) * .12;
    m.position.set(x, len / 2 + rad, z); m.userData = { s, base: len / 2 + rad, i };
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(.9, .55), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(x, .001, z); grp.add(sh, m);
    return m;
  });
  const size = () => { r.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); const d = cam.aspect < 1 ? 9.5 : 6.8; cam.position.set(0, 2.6, d); cam.lookAt(0, 1.05, 0); };
  size(); addEventListener("resize", size);
  const ray = new THREE.Raycaster(), mv = new THREE.Vector2(-9, -9); let hover = null, drag = null, rot = 0, trot = 0;
  const el = r.domElement;
  el.addEventListener("pointermove", (e) => {
    const b = el.getBoundingClientRect(); mv.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1);
    tip.style.left = e.clientX - b.left + "px"; tip.style.top = e.clientY - b.top + "px";
    if (drag !== null) trot = drag[1] + (e.clientX - drag[0]) * .006;
  });
  el.addEventListener("pointerdown", (e) => (drag = [e.clientX, trot]));
  addEventListener("pointerup", () => (drag = null));
  el.addEventListener("pointerleave", () => { mv.set(-9, -9); drag = null; });
  let t = 0;
  (function loop() {
    t += .016; if (drag === null) trot = Math.sin(t * .35) * .35; rot += (trot - rot) * .08; grp.rotation.y = rot;
    ray.setFromCamera(mv, cam); const h = ray.intersectObjects(meshes)[0]?.object || null;
    if (h !== hover) { hover = h; tip.style.opacity = h ? 1 : 0; if (h) tip.innerHTML = `<b>${h.userData.s.name}</b><br>${money(h.userData.s.rev)} · ${num(h.userData.s.n)} visits`; }
    meshes.forEach((m) => { const on = m === hover; m.position.y += ((m.userData.base + (on ? .12 : Math.sin(t * 1.4 + m.userData.i) * .03)) - m.position.y) * .15; const k = m.scale.x + ((on ? 1.1 : 1) - m.scale.x) * .2; m.scale.x = m.scale.z = k; m.scale.y += ((m.userData.sy || 1) - m.scale.y) * .12; });
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
  return {
    update(list) { // rescale pill heights to the filtered clinic's revenue
      const mx = Math.max(1, ...list.map((s) => s.rev));
      meshes.forEach((m) => {
        const s = list.find((x) => x.name === m.userData.s.name) || { ...m.userData.s, rev: 0, n: 0 };
        m.userData.s = s; const L0 = m.geometry.parameters.length + .4, Lt = .35 + 2.1 * s.rev / mx + .4;
        m.userData.sy = Lt / L0; m.userData.base = Lt / 2;
      });
    },
  };
}
