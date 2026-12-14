// Datadive demo dashboards — shared shell: sidebar, icons, formatting, themed charts, backgrounds.
import * as THREE from "./vendor/three.module.min.js";
export { THREE };

export const SITE = "https://datadive-analytics.netlify.app";
const P = {
  dollar: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  percent: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  calcheck: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  calx: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m14 14-4 4"/><path d="m10 14 4 4"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  userminus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" x2="16" y1="11" y2="11"/>',
  userx: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  store: '<path d="M3 9 4.5 4h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  stetho: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  syringe: '<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>',
  hospital: '<path d="M12 6v4"/><path d="M14 14h-4"/><path d="M14 18h-4"/><path d="M14 8h-4"/><path d="M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"/><path d="M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  cross: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/><path d="M6 10h3l1.5-3 2 6 1.5-3H18"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  infinity: '<path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"/>',
  plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  upright: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  grid: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M10.4 21.9a10 10 0 0 0 9.941-15.416"/><path d="M13.5 2.1a10 10 0 0 0-9.841 15.416"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  waterfall: '<path d="M3 3v18h18"/><rect x="6" y="12" width="3" height="5"/><rect x="11" y="8" width="3" height="4"/><rect x="16" y="5" width="3" height="3"/>',
};
export const icon = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24">${P[n] || ""}</svg>`;

// ---------- formatting ----------
export const money = (v, d = 0) => (v < 0 ? "−" : "") + "$" + Math.abs(Number(v)).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const kmoney = (v) => { const a = Math.abs(v), s = v < 0 ? "−$" : "$"; return a >= 1e6 ? s + (a / 1e6).toFixed(2) + "M" : a >= 1e3 ? s + (a / 1e3).toFixed(a >= 1e5 ? 0 : 1) + "K" : s + Math.round(a); };
export const num = (v) => Math.round(Number(v)).toLocaleString("en-US");
export const pct = (v, d = 1) => Number(v).toFixed(d) + "%";
export const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const mlabel = (m) => { const [y, mo] = m.split("-"); return MON[+mo - 1] + " " + y.slice(2); };

export function countUp(el, to, fmt, ms = 1100) {
  const from = Number(el.dataset.v || 0); el.dataset.v = to;
  const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ---------- themes ----------
export const THEMES = {
  shop: { mode: "dark", pal: ["#10b981", "#f5b942", "#2dd4bf", "#fb7185", "#38bdf8", "#a3e635", "#c084fc", "#64748b"], bg: [0x34d399, 0xf5b942], text: "#9fb8ad", axis: "#738d82", split: "rgba(167,243,208,.08)", tipBg: "rgba(7,17,13,.95)" },
  saas: { mode: "dark", pal: ["#8b5cf6", "#22d3ee", "#a3e635", "#f472b6", "#fbbf24", "#60a5fa", "#34d399", "#64748b"], bg: [0xa78bfa, 0x22d3ee], text: "#a59fc8", axis: "#7a74a3", split: "rgba(196,181,253,.08)", tipBg: "rgba(10,8,30,.95)" },
  med: { mode: "light", pal: ["#e11d48", "#0d9488", "#2563eb", "#f59e0b", "#7c3aed", "#16a34a", "#db2777", "#64748b"], text: "#5b6b82", axis: "#8a98ad", split: "rgba(15,23,42,.07)", tipBg: "rgba(255,255,255,.98)" },
};
export let T = THEMES.shop, PALETTE = T.pal;
function registerTheme(name) {
  T = THEMES[name]; PALETTE = T.pal;
  const light = T.mode === "light";
  echarts.registerTheme("dd", {
    color: T.pal, backgroundColor: "transparent",
    textStyle: { fontFamily: "Inter, system-ui, sans-serif", color: T.text },
    tooltip: { backgroundColor: T.tipBg, borderColor: light ? "#e3e8f0" : "rgba(255,255,255,.15)", borderWidth: 1, padding: [10, 12],
      textStyle: { color: light ? "#0f172a" : "#f1f5f9", fontSize: 12.5 }, extraCssText: `border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,${light ? .12 : .5})` },
    categoryAxis: { axisLine: { lineStyle: { color: light ? "#d5dce6" : "rgba(255,255,255,.12)" } }, axisTick: { show: false }, axisLabel: { color: T.axis }, splitLine: { show: false } },
    valueAxis: { axisLine: { show: false }, axisLabel: { color: T.axis }, splitLine: { lineStyle: { color: T.split, type: "dashed" } } },
    legend: { textStyle: { color: T.text }, icon: "roundRect", itemWidth: 10, itemHeight: 10 },
  });
}

// ---------- shell ----------
// Every live dashboard (list lives in /demos/dd-nav.js so all 15 pages share it).
const NAV_ICON = { shopify: "cart", medical: "stetho", saas: "rocket", "ai-analytics": "bulb", finance: "dollar", sales: "trend", marketing: "target", hospital: "heart", ecommerce: "store", "social-media": "users", logistics: "truck", locations: "layers", ngo: "drop", "watch-configurator": "tag", agency: "box" };
const PAGES = (window.DD && window.DD.list) || [
  { slug: "shopify", title: "Shopify store", href: "/shopify-dashboard" },
  { slug: "medical", title: "Multi-clinic group", href: "/medical-dashboard" },
  { slug: "saas", title: "SaaS growth", href: "/saas-dashboard" },
];

export function shell(active, theme) {
  document.body.classList.add("theme-" + theme);
  registerTheme(theme);
  const side = document.createElement("aside");
  side.className = "side";
  side.innerHTML = `
    <a class="brand" href="/" aria-label="Datadive home"><div class="logo"></div></a>
    <div class="nav-label">Live dashboards · ${PAGES.length}</div>
    <nav class="nav">${PAGES.map((d) => `<a href="${d.href}" class="${d.slug === active ? "on" : ""}"${d.slug === active ? ' aria-current="page"' : ""}>${icon(NAV_ICON[d.slug] || "chart")}<span>${d.title}</span>${d.is3d ? '<em class="n3d">3D</em>' : ""}</a>`).join("")}</nav>
    <div class="cta-card"><b>Want this for your data?</b><p>Tell us about your data and get a free 30-minute data audit.</p>
      <button type="button" class="btn dd-contact">Contact us ${icon("arrow")}</button></div>
    <a class="back" href="/">${icon("back")} Back to Datadive website</a>`;
  document.querySelector(".app").prepend(side);
  side.querySelector(".dd-contact")?.addEventListener("click", () => (window.DD ? window.DD.openContact() : (location.href = "/#contact")));
  side.querySelector(".nav .on")?.scrollIntoView({ block: "nearest" });
  const mb = document.querySelector(".menu-btn");
  mb?.addEventListener("click", (e) => { e.stopPropagation(); side.classList.toggle("open"); });
  document.addEventListener("click", (e) => { if (side.classList.contains("open") && !side.contains(e.target)) side.classList.remove("open"); });
  document.querySelectorAll("[data-i]").forEach((e) => (e.innerHTML = icon(e.dataset.i) + e.innerHTML));
  if (T.bg) particles(T.bg);
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.06 });
  document.querySelectorAll(".rv").forEach((e, i) => { e.style.transitionDelay = (i % 6) * 60 + "ms"; io.observe(e); });
}

export function chips(el, options, onPick, current = options[0]) {
  el.innerHTML = options.map((o) => `<button class="chip ${o === current ? "on" : ""}" data-v="${o}">${o}</button>`).join("");
  el.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; onPick(b.dataset.v); });
}
export const setChip = (el, v) => el.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.v === v));

// ---------- charts ----------
export const grad = (a, b, h = false) => new echarts.graphic.LinearGradient(0, 0, h ? 1 : 0, h ? 0 : 1, [{ offset: 0, color: a }, { offset: 1, color: b }]);
export const fade = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const charts = [];
export function chart(id) {
  const el = typeof id === "string" ? document.getElementById(id) : id;
  const c = echarts.init(el, "dd", { renderer: "canvas" }); charts.push(c); return c;
}
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => charts.forEach((c) => c.resize()), 120); });
export const narrow = () => innerWidth < 640;

export function spark(el, data, color = "#fff", fill = "rgba(255,255,255,.35)") {
  const c = echarts.init(el, null, { renderer: "svg", width: el.clientWidth || 120, height: el.clientHeight || 46 });
  c.setOption({ grid: { left: 0, right: 0, top: 6, bottom: 0 }, xAxis: { type: "category", show: false, boundaryGap: false }, yAxis: { type: "value", show: false, min: (v) => v.min - (v.max - v.min) * 0.15 },
    series: [{ type: "line", data, smooth: true, symbol: "none", lineStyle: { color, width: 2 }, areaStyle: { color: grad(fill, "rgba(255,255,255,0)") } }], animationDuration: 1400 });
  charts.push(c); return c;
}

// KPI tiles. k: {cls, icon, top, label, value, fmt, delta, deltaUp, spark, sparkColor}
export function kpis(el, list) {
  if (!el.dataset.built) {
    el.innerHTML = list.map((k, i) => `<div class="kpi ${k.cls} kpi-in" style="animation-delay:${i * 70}ms" data-k="${i}"><div class="ic">${icon(k.icon)}</div>
      <div class="t">${k.top}<b>${k.label}</b></div><div class="v">–</div><div class="d"></div><div class="spark"></div></div>`).join("");
    el.dataset.built = 1;
  }
  list.forEach((k, i) => {
    const t = el.querySelector(`[data-k="${i}"]`);
    countUp(t.querySelector(".v"), k.value, k.fmt);
    const d = t.querySelector(".d");
    d.style.display = k.delta ? "" : "none";
    if (k.delta) d.innerHTML = (k.deltaUp === undefined ? "" : icon(k.deltaUp ? "up" : "down")) + k.delta;
    if (k.spark) { if (!t._sp) t._sp = spark(t.querySelector(".spark"), k.spark, k.sparkColor, k.sparkFill); else t._sp.setOption({ series: [{ data: k.spark }] }); }
  });
}

export function insights(el, list) {
  el.innerHTML = list.map(([c, ic, b, t]) => `<div class="ins"><span class="n ${c}">${icon(ic)}</span><div><b>${b}</b><span>${t}</span></div></div>`).join("");
}

// ---------- Three.js particle network background ----------
function particles([c1, c2]) {
  const cv = document.createElement("canvas"); cv.id = "bg"; document.body.prepend(cv);
  ["a", "b"].forEach((c) => { const g = document.createElement("div"); g.className = "glow " + c; document.body.prepend(g); });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 1, 2000); cam.position.z = 600;
  const N = innerWidth < 700 ? 70 : 130, pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) { pos.set([(Math.random() - .5) * 1400, (Math.random() - .5) * 900, (Math.random() - .5) * 500], i * 3); vel.push([(Math.random() - .5) * .25, (Math.random() - .5) * .25]); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement("canvas"); dot.width = dot.height = 64; const dx = dot.getContext("2d");
  const col = new THREE.Color(c1), rg = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(.3, `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},.6)`); rg.addColorStop(1, "rgba(0,0,0,0)"); dx.fillStyle = rg; dx.fillRect(0, 0, 64, 64);
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 9, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7 }));
  const MAXL = 600, lp = new Float32Array(MAXL * 6), lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: c2, transparent: true, opacity: .14, blending: THREE.AdditiveBlending }));
  const grp = new THREE.Group(); grp.add(pts, lines); scene.add(grp);
  let mx = 0, my = 0; addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const size = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; size(); addEventListener("resize", size);
  (function loop() {
    for (let i = 0; i < N; i++) for (let a = 0; a < 2; a++) { pos[i * 3 + a] += vel[i][a]; if (Math.abs(pos[i * 3 + a]) > (a ? 450 : 700)) vel[i][a] *= -1; }
    pg.attributes.position.needsUpdate = true;
    let n = 0;
    for (let i = 0; i < N && n < MAXL; i++) for (let j = i + 1; j < N && n < MAXL; j++) {
      const ax = pos[i * 3] - pos[j * 3], ay = pos[i * 3 + 1] - pos[j * 3 + 1], az = pos[i * 3 + 2] - pos[j * 3 + 2];
      if (ax * ax + ay * ay + az * az < 17000) { lp.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]], n * 6); n++; }
    }
    lg.setDrawRange(0, n * 2); lg.attributes.position.needsUpdate = true;
    grp.rotation.y += (mx * .35 - grp.rotation.y) * .03; grp.rotation.x += (my * .2 - grp.rotation.x) * .03;
    r.render(scene, cam); requestAnimationFrame(loop);
  })();
}
