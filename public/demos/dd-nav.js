/* Datadive dashboard navigation: shared by every live demo dashboard.
 * - window.DD.list: all dashboards (keep in sync with src/lib/dashboards.ts)
 * - Floating dock (All dashboards / Website / Contact us) on pages without the demo sidebar
 * - Slide-in drawer listing every dashboard
 * - "Contact us" form that posts to /api/contact (saved to Airtable like the website form)
 */
(function () {
  if (window.DD) return;
  var SITE = "/";
  var LIST = [
    ["shopify", "Shopify Store Performance", "E-commerce", "/shopify-dashboard", 0],
    ["medical", "Multi-Clinic Performance", "Healthcare", "/medical-dashboard", 0],
    ["saas", "SaaS Revenue & Retention", "SaaS", "/saas-dashboard", 0],
    ["ai-analytics", "Ask Your Data", "AI analytics", "/demos/live/ai-analytics.html", 1],
    ["finance", "Aurum Labs Finance Vault", "Finance", "/demos/live/finance.html", 1],
    ["sales", "Velocity Pipeline Grand Prix", "Sales", "/demos/live/sales.html", 1],
    ["marketing", "Brightline Launch Control", "Marketing", "/demos/live/marketing.html", 1],
    ["hospital", "St Aurelia Hospital Operations", "Healthcare", "/demos/live/hospital.html", 1],
    ["ecommerce", "Verdure Store Analytics", "E-commerce", "/demos/live/ecommerce.html", 1],
    ["social-media", "Kōra City Social Analytics", "Social media", "/demos/live/social-media.html", 1],
    ["logistics", "Control Tower", "Logistics", "/demos/live/logistics.html", 1],
    ["locations", "Pulse Site Finder", "Location analytics", "/demos/live/locations.html", 1],
    ["ngo", "Greenroots Impact Island", "NGO", "/demos/live/ngo.html", 1],
    ["watch-configurator", "Meridian 01 Watch Configurator", "3D product store", "/demos/live/watch-configurator.html", 1],
    ["agency", "Kinetik Agency Site", "Agency website", "/demos/live/agency.html", 1],
  ].map(function (r) {
    return { slug: r[0], title: r[1], field: r[2], href: r[3], is3d: !!r[4], thumb: "/demos/thumbs/" + r[0] + ".jpg" };
  });

  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "").replace(/^\/dashboards\//, "/demos/live/");
  var current = null;
  LIST.forEach(function (d) {
    var file = d.slug === "shopify" || d.slug === "medical" || d.slug === "saas" ? "/" + d.slug + "-dashboard" : "/demos/live/" + d.slug;
    if (path === d.href || path === file || path === "/" + d.slug + "dashboard") current = d;
  });

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var ICON = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    mail: '<path d="M4 4h16v16H4z"/><path d="m4 6 8 7 8-7"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };
  var ic = function (n) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + "</svg>";
  };

  var css =
    ".dd-root,.dd-root *{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;letter-spacing:normal;text-transform:none}" +
    ".dd-dock{position:fixed;left:14px;bottom:14px;z-index:2147483000;display:flex;gap:6px;padding:6px;border-radius:999px;background:rgba(10,14,25,.86);border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 30px rgba(0,0,0,.4);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}" +
    ".dd-b{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-radius:999px;border:0;background:transparent;color:#e8edf7;font-size:13.5px;font-weight:600;line-height:1;cursor:pointer;text-decoration:none;white-space:nowrap}" +
    ".dd-b:hover{background:rgba(255,255,255,.1);color:#fff}.dd-b:focus-visible{outline:2px solid #7aa7ff;outline-offset:2px}" +
    ".dd-b.dd-pri{background:#2563eb;color:#fff}.dd-b.dd-pri:hover{background:#1d4ed8}" +
    "@media(max-width:560px){.dd-dock{left:8px;right:8px;bottom:8px;justify-content:space-between}.dd-b{padding:0 11px;font-size:13px}.dd-hide-s{display:none}}" +
    ".dd-scrim{position:fixed;inset:0;z-index:2147483001;background:rgba(3,6,14,.55);opacity:0;pointer-events:none;transition:opacity .25s}" +
    ".dd-scrim.dd-on{opacity:1;pointer-events:auto}" +
    ".dd-drawer{position:fixed;top:0;left:0;bottom:0;width:min(370px,92vw);z-index:2147483002;background:#0b1020;color:#e8edf7;border-right:1px solid rgba(255,255,255,.1);box-shadow:20px 0 60px rgba(0,0,0,.5);transform:translateX(-102%);transition:transform .3s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column}" +
    ".dd-drawer.dd-on{transform:none}" +
    ".dd-dh{display:flex;align-items:center;justify-content:space-between;padding:18px 18px 10px}" +
    ".dd-dh b{font-size:17px;font-weight:700;color:#fff}.dd-dh small{display:block;font-size:12px;color:#8b95ad;font-weight:500;margin-top:2px}" +
    ".dd-x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer}" +
    ".dd-list{flex:1;overflow:auto;padding:4px 10px 10px;scrollbar-width:thin}" +
    ".dd-item{display:flex;align-items:center;gap:12px;padding:8px;border-radius:12px;color:#e8edf7;text-decoration:none;border:1px solid transparent}" +
    ".dd-item:hover{background:rgba(255,255,255,.06)}.dd-item.dd-cur{background:rgba(37,99,235,.18);border-color:rgba(96,140,255,.45)}" +
    ".dd-item img{width:72px;height:45px;object-fit:cover;border-radius:7px;flex:none;background:#151b2e}" +
    ".dd-item b{display:block;font-size:13.5px;font-weight:600;line-height:1.25;color:#fff}.dd-item span{display:block;font-size:11.5px;color:#8b95ad;margin-top:2px}" +
    ".dd-item em{font-style:normal;font-size:10.5px;font-weight:700;color:#7aa7ff;margin-left:4px}" +
    ".dd-df{padding:12px 14px 16px;border-top:1px solid rgba(255,255,255,.08);display:grid;gap:8px}" +
    ".dd-df .dd-b{justify-content:center;height:42px;border:1px solid rgba(255,255,255,.14)}.dd-df .dd-b.dd-pri{border-color:transparent}" +
    ".dd-modal{position:fixed;inset:0;z-index:2147483003;display:grid;place-items:center;padding:16px;opacity:0;pointer-events:none;transition:opacity .2s}" +
    ".dd-modal.dd-on{opacity:1;pointer-events:auto}" +
    ".dd-card{position:relative;width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#0b1020;color:#e8edf7;border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.6)}" +
    ".dd-card h2{margin:0 0 4px;font-size:21px;font-weight:700;color:#fff;line-height:1.25}.dd-card p{margin:0 0 14px;font-size:13.5px;color:#9aa4bb;line-height:1.5}" +
    ".dd-card .dd-x{position:absolute;right:14px;top:14px}" +
    ".dd-f{display:grid;gap:10px}.dd-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:460px){.dd-row{grid-template-columns:1fr}}" +
    ".dd-f label{display:grid;gap:5px;font-size:12.5px;font-weight:600;color:#c9d1e3}" +
    ".dd-f input,.dd-f textarea{width:100%;border:1px solid rgba(255,255,255,.16);background:#121a30;color:#fff;border-radius:10px;padding:10px 12px;font-size:14px;outline:none}" +
    ".dd-f input:focus,.dd-f textarea:focus{border-color:#5b8cff;box-shadow:0 0 0 3px rgba(91,140,255,.25)}" +
    ".dd-f textarea{min-height:92px;resize:vertical}.dd-err{color:#ff8a8a;font-size:12px;font-weight:500}" +
    ".dd-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}" +
    ".dd-send{height:46px;justify-content:center;font-size:14.5px;margin-top:4px}.dd-send[disabled]{opacity:.6;cursor:wait}" +
    ".dd-note{font-size:11.5px;color:#7d879e;text-align:center;margin-top:2px}" +
    ".dd-ok{text-align:center;padding:16px 4px}.dd-ok i{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:50%;background:#16a34a;color:#fff;margin-bottom:10px}" +
    ".dd-ok i svg{width:26px;height:26px}";

  var root, drawer, scrim, modal, lastFocus;

  function build() {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    root = document.createElement("div");
    root.className = "dd-root";
    document.body.appendChild(root);

    var hasSidebar = document.body.getAttribute("data-dd") === "sidebar";
    if (!hasSidebar) {
      var dock = document.createElement("nav");
      dock.className = "dd-dock";
      dock.setAttribute("aria-label", "Datadive dashboards");
      dock.innerHTML =
        '<button type="button" class="dd-b" data-dd-open="list">' + ic("grid") + '<span class="dd-hide-s">All </span>dashboards</button>' +
        '<a class="dd-b" href="' + SITE + '">' + ic("back") + 'Website</a>' +
        '<button type="button" class="dd-b dd-pri" data-dd-open="contact">' + ic("mail") + "Contact us</button>";
      root.appendChild(dock);
    }

    scrim = document.createElement("div");
    scrim.className = "dd-scrim";
    root.appendChild(scrim);

    drawer = document.createElement("aside");
    drawer.className = "dd-drawer";
    drawer.setAttribute("aria-label", "All dashboards");
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML =
      '<div class="dd-dh"><div><b>Datadive live dashboards</b><small>' + LIST.length + " interactive demos · sample data</small></div>" +
      '<button type="button" class="dd-x" data-dd-close aria-label="Close">' + ic("x") + "</button></div>" +
      '<div class="dd-list">' +
      LIST.map(function (d) {
        var cur = current && current.slug === d.slug;
        return (
          '<a class="dd-item' + (cur ? " dd-cur" : "") + '" href="' + d.href + '"' + (cur ? ' aria-current="page"' : "") + ">" +
          '<img src="' + d.thumb + '" alt="" loading="lazy">' +
          "<div><b>" + esc(d.title) + "</b><span>" + esc(d.field) + (d.is3d ? "<em>3D</em>" : "") + (cur ? " · <em>You're here</em>" : "") + "</span></div></a>"
        );
      }).join("") +
      "</div>" +
      '<div class="dd-df"><button type="button" class="dd-b dd-pri" data-dd-open="contact">' + ic("mail") + "Contact us</button>" +
      '<a class="dd-b" href="' + SITE + '">' + ic("back") + "Back to Datadive website</a></div>";
    root.appendChild(drawer);

    var subject = current ? "Dashboard enquiry: " + current.title : "Dashboard enquiry";
    var msg = current ? "Hi Datadive, I'd like a dashboard like \"" + current.title + "\" for my business. " : "";
    modal = document.createElement("div");
    modal.className = "dd-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "dd-ct");
    modal.innerHTML =
      '<div class="dd-card"><button type="button" class="dd-x" data-dd-close aria-label="Close">' + ic("x") + "</button>" +
      '<div class="dd-body"><h2 id="dd-ct">Get a dashboard like this</h2>' +
      "<p>Tell us a little about your data. We reply within one working day with ideas and a free 30-minute data audit.</p>" +
      '<form class="dd-f" novalidate>' +
      '<div class="dd-row"><label>Name *<input name="name" autocomplete="name" required maxlength="100"><span class="dd-err" data-e="name"></span></label>' +
      '<label>Work email *<input name="email" type="email" autocomplete="email" required maxlength="200"><span class="dd-err" data-e="email"></span></label></div>' +
      '<div class="dd-row"><label>Company<input name="company" autocomplete="organization" maxlength="120"><span class="dd-err" data-e="company"></span></label>' +
      '<label>Phone / WhatsApp<input name="phone" type="tel" autocomplete="tel" maxlength="30"><span class="dd-err" data-e="phone"></span></label></div>' +
      '<label>What would you like to see? *<textarea name="message" required maxlength="5000">' + esc(msg) + '</textarea><span class="dd-err" data-e="message"></span></label>' +
      '<div class="dd-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<span class="dd-err" data-e="form"></span>' +
      '<button type="submit" class="dd-b dd-pri dd-send">Send message' + ic("arrow") + "</button>" +
      '<div class="dd-note">We only use your details to reply to you.</div></form></div></div>';
    root.appendChild(modal);

    var form = modal.querySelector("form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send(form, subject);
    });

    root.addEventListener("click", function (e) {
      var o = e.target.closest("[data-dd-open]");
      if (o) {
        e.preventDefault();
        o.getAttribute("data-dd-open") === "list" ? openList() : openContact();
        return;
      }
      if (e.target.closest("[data-dd-close]")) closeAll();
      else if (e.target === modal) closeAll();
    });
    scrim.addEventListener("click", closeAll);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href$="/#contact"], a[href="#contact"]');
      if (a && !root.contains(a)) {
        e.preventDefault();
        openContact();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });
  }

  function openList() {
    closeModal();
    lastFocus = document.activeElement;
    drawer.classList.add("dd-on");
    drawer.setAttribute("aria-hidden", "false");
    scrim.classList.add("dd-on");
    var cur = drawer.querySelector(".dd-cur") || drawer.querySelector(".dd-item");
    if (cur) {
      cur.scrollIntoView({ block: "center" });
      cur.focus({ preventScroll: true });
    }
  }
  function openContact() {
    drawer.classList.remove("dd-on");
    drawer.setAttribute("aria-hidden", "true");
    lastFocus = lastFocus || document.activeElement;
    scrim.classList.add("dd-on");
    modal.classList.add("dd-on");
    var f = modal.querySelector("input[name=name]");
    if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeModal() {
    modal.classList.remove("dd-on");
  }
  function closeAll() {
    drawer.classList.remove("dd-on");
    drawer.setAttribute("aria-hidden", "true");
    closeModal();
    scrim.classList.remove("dd-on");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function send(form, subject) {
    var btn = form.querySelector(".dd-send");
    var errs = form.querySelectorAll(".dd-err");
    for (var i = 0; i < errs.length; i++) errs[i].textContent = "";
    var v = {};
    ["name", "email", "company", "phone", "message", "website"].forEach(function (k) {
      v[k] = (form.elements[k].value || "").trim();
    });
    var bad = {};
    if (v.name.length < 2) bad.name = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) bad.email = "Please enter a valid email";
    if (v.message.length < 10) bad.message = "Please add a little more detail";
    if (v.phone && !/^[+0-9\s\-()]*$/.test(v.phone)) bad.phone = "Numbers only, please";
    if (Object.keys(bad).length) return showErr(form, bad);
    v.subject = subject;
    btn.disabled = true;
    btn.firstChild.textContent = "Sending…";
    fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, code: "error" }; }); })
      .then(function (res) {
        if (res && res.ok) {
          modal.querySelector(".dd-body").innerHTML =
            '<div class="dd-ok"><i>' + ic("check") + '</i><h2 id="dd-ct">Thanks, ' + esc(v.name.split(" ")[0]) + "!</h2>" +
            "<p>We've got your message and will reply to " + esc(v.email) + " within one working day.</p>" +
            '<button type="button" class="dd-b dd-pri dd-send" data-dd-open="list" style="width:100%">Keep exploring dashboards</button></div>';
          return;
        }
        if (res && res.code === "validation" && res.fieldErrors) return showErr(form, res.fieldErrors);
        showErr(form, { form: (res && res.message) || "Something went wrong. Please try again, or use the contact form on our website." });
      })
      .catch(function () {
        showErr(form, { form: "Couldn't send. Please check your connection and try again." });
      })
      .then(function () {
        if (btn.isConnected) {
          btn.disabled = false;
          btn.firstChild.textContent = "Send message";
        }
      });
  }
  function showErr(form, bad) {
    Object.keys(bad).forEach(function (k) {
      var el = form.querySelector('[data-e="' + k + '"]') || form.querySelector('[data-e="form"]');
      if (el) el.textContent = bad[k];
    });
    var first = Object.keys(bad)[0];
    if (form.elements[first] && form.elements[first].focus) form.elements[first].focus();
  }

  window.DD = { list: LIST, current: current, openList: function () { openList(); }, openContact: function () { openContact(); } };
  if (document.body) build();
  else document.addEventListener("DOMContentLoaded", build);
})();
