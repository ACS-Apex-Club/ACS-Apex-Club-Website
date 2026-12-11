/* =========================================================
   ACS APEX CLUB — SITE SCRIPT
   Loads data/content.json (built from the content/ folder,
   which the Pages CMS editor writes to) and builds the header,
   footer, LIVE banner and every editable section.
   Editors never need to touch this file.
   ========================================================= */
(function () {
  "use strict";

  var TZ = "Asia/Amman";
  var PAGE = document.body.getAttribute("data-page") || "";
  var C = {}, S = {};

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function isExternal(url) { return /^https?:\/\//i.test(url || ""); }
  function linkAttrs(url) { return 'href="' + esc(url) + '"' + (isExternal(url) ? ' target="_blank" rel="noopener"' : ""); }
  function src(p) { if (!p) return ""; return isExternal(p) ? p : String(p).replace(/^\/+/, ""); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function byOrder(a, b) {
    var x = a.order == null || a.order === "" ? 999 : +a.order, y = b.order == null || b.order === "" ? 999 : +b.order;
    return x - y || String(a.name || a.title || "").localeCompare(String(b.name || b.title || ""));
  }
  function paragraphs(text) {
    return String(text || "").split(/\n\s*\n/).map(function (p) { return p.trim() ? "<p>" + esc(p.trim()).replace(/\n/g, "<br>") + "</p>" : ""; }).join("");
  }

  var ICONS = {
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    apple: '<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || "i") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }
  var MOUNTAIN = '<svg class="ph-mtn" viewBox="0 0 480 350" aria-hidden="true"><polygon points="0,350 150,120 300,350" fill="#DCD5C7"/><polygon points="100,350 292,0 480,350" fill="#CFC7B7"/><polygon points="292,0 230,110 353,110" fill="#ED7462" opacity=".55"/></svg>';

  /* A photo, or a branded placeholder until someone uploads one */
  function media(path, alt, kind, cls) {
    if (path) return '<div class="media ' + (cls || "") + '"><img src="' + esc(src(path)) + '" alt="' + esc(alt || "") + '" loading="lazy"></div>';
    return '<div class="media media--ph ' + (cls || "") + '" aria-hidden="true">' + MOUNTAIN + '<span class="ph-icon">' + icon(kind || "camera") + "</span></div>";
  }

  function logo(dark) {
    return '<svg viewBox="0 0 48 38" aria-hidden="true"><polygon points="2,36 17,12 32,36" fill="' + (dark ? "#8C93A5" : "#5B6273") + '"/><polygon points="10,36 29,4 46,36" fill="' + (dark ? "#F9F7F2" : "#202A42") + '"/><polygon points="24.25,12 29,4 33.25,12" fill="#ED7462"/><rect x="2" y="35" width="44" height="2.4" fill="#ED7462"/></svg>';
  }

  /* ---------- dates (all times are Amman time) ---------- */
  function d(iso) {
    if (!iso) return null;
    var s = String(iso);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += "T12:00";
    if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) s += "+03:00";
    var t = new Date(s);
    return isNaN(t) ? null : t;
  }
  function fmt(iso, opts) {
    var t = d(iso); if (!t) return "";
    try { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: TZ }, opts)).format(t); } catch (e) { return String(iso); }
  }
  function fmtDate(iso) { return fmt(iso, { weekday: "short", day: "numeric", month: "long", year: "numeric" }); }
  function fmtTime(iso) { return fmt(iso, { hour: "2-digit", minute: "2-digit" }); }
  function statusOf(ev) {
    var st = String(ev.status || "auto").toLowerCase();
    if (st !== "auto") return st;
    var start = d(ev.start), end = d(ev.end), now = new Date();
    if (!start) return "upcoming";
    if (!end) end = new Date(start.getTime() + 4 * 3600 * 1000);
    if (now < start) return "upcoming";
    if (now <= end) return "live";
    return "finished";
  }

  var NAV = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "live.html", label: "Live", page: "live" },
    { href: "train.html", label: "Train", page: "train" },
    { href: "fuel.html", label: "Fuel", page: "fuel" },
    { href: "learn.html", label: "Learn", page: "learn" },
    { href: "create.html", label: "Create", page: "create" },
    { href: "about.html", label: "About", page: "about" }
  ];
  var EVENTS = [], LIVE = [], UPCOMING = [], PAST = [];

  /* ---------- header & footer ---------- */
  function renderHeader() {
    var el = $("#site-header"); if (!el) return;
    var links = NAV.map(function (n) {
      var cur = n.page === PAGE ? ' aria-current="page"' : "";
      var dot = n.page === "live" && LIVE.length ? '<span class="live-dot" aria-hidden="true"></span>' : "";
      return '<a href="' + n.href + '"' + cur + ">" + dot + n.label + "</a>";
    }).join("");
    var banner = LIVE.length && PAGE !== "live"
      ? '<div class="live-banner"><a href="live.html#live-now"><span class="live-pill">LIVE</span> ' + esc(LIVE[0].title) + ' <span aria-hidden="true">· Follow along →</span></a></div>' : "";
    el.innerHTML = banner +
      '<header class="site-header"><div class="container header-inner">' +
      '<a class="brand" href="index.html" aria-label="ACS Apex Club home">' + logo() + "<span>ACS Apex Club</span></a>" +
      '<button class="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">' + icon("menu") + "</button>" +
      '<nav class="nav" id="site-nav" aria-label="Main">' + links + '<a class="btn btn--coral" data-join href="#">Join the club</a></nav>' +
      "</div></header>";
    var btn = $(".menu-btn", el), nav = $("#site-nav", el);
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.innerHTML = icon(open ? "close" : "menu");
    });
  }

  function renderFooter() {
    var el = $("#site-footer"); if (!el) return;
    var hc = S.healthCenter || {}, socials = [];
    if (S.instagram) socials.push('<li><a href="https://instagram.com/' + esc(S.instagram) + '" target="_blank" rel="noopener">Instagram @' + esc(S.instagram) + "</a></li>");
    if (S.tiktok) socials.push('<li><a href="https://tiktok.com/@' + esc(S.tiktok) + '" target="_blank" rel="noopener">TikTok @' + esc(S.tiktok) + "</a></li>");
    if (S.youtube) socials.push('<li><a href="https://youtube.com/@' + esc(S.youtube) + '" target="_blank" rel="noopener">YouTube @' + esc(S.youtube) + "</a></li>");
    el.innerHTML = '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div><a class="brand" href="index.html">' + logo(true) + "<span>ACS Apex Club</span></a>" +
      "<p>Strength &amp; Nutrition · Reach Your Peak Performance.<br>American Community School, Amman, Jordan.</p>" +
      '<a class="btn btn--coral btn--small" data-join href="#">Join the club</a></div>' +
      "<div><h4>Explore</h4><ul>" + NAV.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + "</a></li>"; }).join("") + "</ul></div>" +
      "<div><h4>ACS Health Center</h4><ul>" +
      (hc.hours ? "<li>" + esc(hc.hours) + "</li>" : "") +
      (hc.emergency ? '<li>Emergency: <a href="tel:' + esc(String(hc.emergency).replace(/\s/g, "")) + '">' + esc(hc.emergency) + "</a></li>" : "") +
      (hc.phone ? '<li>School: <a href="tel:' + esc(String(hc.phone).replace(/[^\d+]/g, "")) + '">' + esc(hc.phone) + "</a></li>" : "") +
      "</ul></div>" +
      "<div><h4>Contact</h4><ul>" +
      (S.email ? '<li><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></li>" : "") + socials.join("") +
      (S.meetings ? "<li>Meetings: " + esc(S.meetings) + "</li>" : "") +
      "</ul></div></div>" +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + " ACS Apex Club. Made by students, for the ACS community.</span>" +
      "<span>Nutrition values are estimates. Nothing here is medical advice; talk to the Health Center.</span></div>" +
      "</div></footer>";
  }

  /* ---------- shared bits: join links, QR, intros, page photos ---------- */
  function wireCommon() {
    $all("[data-join]").forEach(function (a) { if (S.joinUrl) { a.href = S.joinUrl; a.target = "_blank"; a.rel = "noopener"; } });
    $all("[data-email]").forEach(function (a) {
      if (S.email) { a.href = "mailto:" + S.email; if (!a.textContent.trim()) a.textContent = S.email; } else a.style.display = "none";
    });
    $all("[data-qr]").forEach(function (el) {
      var url = S.joinUrl; if (!url || typeof window.qrcode !== "function") return;
      try {
        var qr = window.qrcode(0, "M"); qr.addData(url); qr.make();
        var n = qr.getModuleCount(), p = "";
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) p += "M" + c + " " + r + "h1v1h-1z";
        el.innerHTML = '<svg viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges" role="img" aria-label="QR code to join the club"><path d="' + p + '" fill="#000"/></svg>';
      } catch (e) { /* ignore */ }
    });
    var pageCfg = PAGE === "home" ? (S.home || {}) : ((S.pages || {})[PAGE] || {});
    var intro = $("[data-intro]");
    if (intro && pageCfg.intro) intro.textContent = pageCfg.intro;
    var art = $("[data-page-photo]");
    if (art && pageCfg.photo) {
      art.outerHTML = '<div class="' + (PAGE === "home" ? "hero-photo" : "page-photo") + '"><img src="' + esc(src(pageCfg.photo)) + '" alt=""></div>';
    }
    var hc = S.healthCenter || {};
    $all("[data-hc]").forEach(function (el) {
      var k = el.getAttribute("data-hc"), v = hc[k];
      if (!v) { el.style.display = "none"; return; }
      el.textContent = v;
      if (el.tagName === "A") el.href = "tel:" + String(v).replace(/[^\d+]/g, "");
    });
    $all("[data-meetings]").forEach(function (el) {
      if (S.meetings) el.textContent = S.meetings; else el.closest("[data-meetings-wrap]") ? (el.closest("[data-meetings-wrap]").style.display = "none") : (el.textContent = "Meeting times will be posted on the Live page.");
    });
    if (arr(S.apexCode).length) $all("[data-apex-code]").forEach(function (el) {
      el.innerHTML = S.apexCode.map(function (r) { return '<div class="code-item"><h3>' + esc(r.title) + "</h3><p>" + esc(r.text) + "</p></div>"; }).join("");
    });
  }

  /* ---------- countdowns ---------- */
  function countdownHTML(iso) {
    return '<div class="countdown" data-countdown="' + esc(iso) + '">' +
      '<div><b data-u="d">–</b><span>Days</span></div><div><b data-u="h">–</b><span>Hours</span></div>' +
      '<div><b data-u="m">–</b><span>Min</span></div><div><b data-u="s">–</b><span>Sec</span></div></div>';
  }
  function tickCountdowns() {
    $all("[data-countdown]").forEach(function (el) {
      var t = d(el.getAttribute("data-countdown")); if (!t) return;
      var s = Math.max(0, Math.floor((t - new Date()) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var b = el.querySelector('[data-u="' + k + '"]'); if (b) b.textContent = String(v[k]).padStart(2, "0"); });
    });
  }

  /* ---------- events ---------- */
  function dateBlock(ev) {
    if (!d(ev.start)) return '<div class="date-block tba"><span class="m">Date</span><span class="d">TBA</span></div>';
    return '<div class="date-block"><span class="m">' + fmt(ev.start, { month: "short" }) + '</span><span class="d">' + fmt(ev.start, { day: "numeric" }) + '</span><span class="y">' + fmt(ev.start, { year: "numeric" }) + "</span></div>";
  }
  function statusPill(st) {
    var label = { live: "Live now", upcoming: "Upcoming", finished: "Finished" }[st] || st;
    return '<span class="status status--' + esc(st) + '">' + esc(label) + "</span>";
  }
  function eventMeta(ev) {
    var when = d(ev.start) ? fmtDate(ev.start) + " · " + fmtTime(ev.start) + (d(ev.end) ? "–" + fmtTime(ev.end) : "") : (ev.dateLabel || "Date TBA");
    return '<div class="event-meta"><span>' + icon("calendar") + esc(when) + "</span>" +
      (ev.location ? "<span>" + icon("pin") + esc(ev.location) + "</span>" : "") +
      (ev.type ? "<span>" + icon("trophy") + esc(ev.type) + "</span>" : "") + "</div>";
  }
  function eventButtons(ev) {
    var b = [];
    if (ev.registerUrl) b.push('<a class="btn btn--coral" ' + linkAttrs(ev.registerUrl) + ">Register " + icon("arrow") + "</a>");
    else if (ev._status === "upcoming") b.push('<span class="btn btn--soon">Registration opens soon</span>');
    if (ev._status !== "finished") { var vol = ev.volunteerUrl || S.joinUrl; if (vol) b.push('<a class="btn btn--navy" ' + linkAttrs(vol) + ">Volunteer to help run it</a>"); }
    return b.length ? '<div class="btn-row">' + b.join("") + "</div>" : "";
  }
  function matchesTable(ev) {
    var m = arr(ev.matches); if (!m.length) return "";
    var rows = m.map(function (x) {
      var st = String(x.status || "upcoming").toLowerCase();
      return '<tr class="' + (st === "live" ? "is-live" : "") + '"><td>' + esc(x.round) + "</td><td>" + esc(x.time) + (x.court ? " · Court " + esc(x.court) : "") +
        "</td><td>" + esc(x.teamA || "TBD") + ' <span class="muted">vs</span> ' + esc(x.teamB || "TBD") + '</td><td class="score">' + esc(x.score || "–") +
        "</td><td>" + (st === "live" ? '<span class="status status--live" style="margin:0">Live</span>' : st === "final" ? "Final" : "Upcoming") + "</td></tr>";
    }).join("");
    return '<h3 class="mt-l">Matches &amp; scores</h3><div class="table-wrap"><table class="scores"><thead><tr><th>Round</th><th>Time</th><th>Match</th><th>Score</th><th>Status</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }
  function eventCard(ev) {
    var details = arr(ev.details).length ? '<ul class="ticks">' + ev.details.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "";
    var cd = ev._status === "upcoming" && d(ev.start) ? countdownHTML(ev.start) : "";
    var embed = ev.liveEmbedUrl && ev._status === "live" ? '<h3 class="mt-l">Live bracket</h3><iframe class="embed" src="' + esc(ev.liveEmbedUrl) + '" title="Live bracket" loading="lazy"></iframe>' : "";
    var results = ev.results ? '<div class="note mt-l"><strong>Results:</strong> ' + esc(ev.results) + "</div>" : "";
    var extra = matchesTable(ev) + embed + results;
    return '<article class="card event' + (ev.image ? " has-img" : "") + '" id="' + esc(ev.id) + '">' + dateBlock(ev) +
      "<div>" + statusPill(ev._status) + "<h3>" + esc(ev.title) + "</h3>" + eventMeta(ev) +
      (ev.summary ? "<p>" + esc(ev.summary) + "</p>" : "") + cd + details + eventButtons(ev) + "</div>" +
      (ev.image ? '<a class="event-img" href="' + esc(src(ev.image)) + '" data-lightbox data-caption="' + esc(ev.title) + '">' + media(ev.image, ev.title) + "</a>" : "") +
      (extra ? '<div class="event-extra">' + extra + "</div>" : "") + "</article>";
  }
  function announcementHTML(a) {
    var body = esc(a.text || "") + (a.link ? " <a " + linkAttrs(a.link) + ">Read more →</a>" : "");
    return '<article class="announcement' + (a.pinned ? " pinned" : "") + (a.image ? " has-img" : "") + '"><time datetime="' + esc(a.date) + '">' + esc(fmt(a.date, { day: "numeric", month: "short" })) + "</time><div><h3>" + esc(a.title) + "</h3><p>" + body + "</p></div>" +
      (a.image ? '<a class="ann-img" href="' + esc(src(a.image)) + '" data-lightbox data-caption="' + esc(a.title) + '"><img src="' + esc(src(a.image)) + '" alt="" loading="lazy"></a>' : "") + "</article>";
  }

  /* ---------- workouts ---------- */
  function workoutCard(w) {
    var groups = [], map = {};
    arr(w.exercises).forEach(function (x) { var k = x.day || ""; if (!map[k]) { map[k] = []; groups.push(k); } map[k].push(x); });
    var days = groups.map(function (g) {
      var rows = map[g].map(function (x) {
        var thumb = x.image ? '<a class="ex-thumb" href="' + esc(src(x.image)) + '" data-lightbox data-caption="' + esc(x.name) + '"><img src="' + esc(src(x.image)) + '" alt="' + esc(x.name) + ' demo" loading="lazy"></a>' : "";
        var vid = x.video ? ' <a class="ex-video" ' + linkAttrs(x.video) + ">" + icon("play") + "Demo</a>" : "";
        return "<tr><td><div class=\"ex-name\">" + thumb + "<div>" + esc(x.name) + vid + (x.cue ? '<span class="cue">' + esc(x.cue) + "</span>" : "") + "</div></div></td><td>" + esc(x.sets) + "</td><td>" + esc(x.reps) + "</td><td>" + esc(x.rest) + "</td></tr>";
      }).join("");
      return (g ? '<p class="day-label">' + esc(g) + "</p>" : "") +
        '<div style="overflow-x:auto"><table class="ex-table"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Rest</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
    }).join("");
    var feat = w.featuring ? '<span class="featuring">' + icon("user") + "Featuring " + esc(w.featuring) + "</span>" : "";
    return '<article class="card workout" data-level="' + esc(w.level) + '" data-equipment="' + esc(w.equipment) + '" id="' + esc(w.id) + '">' +
      '<div class="workout-media">' + media(w.image, w.featuring ? w.featuring + " doing " + w.name : w.name, "dumbbell") + feat + "</div>" +
      '<div class="workout-body">' +
      '<div><span class="tag">' + esc(w.level) + '</span><span class="tag tag--line">' + esc(w.equipment) + "</span>" + (w.featured ? '<span class="tag tag--navy">Workout of the week</span>' : "") + "</div>" +
      "<h3>" + esc(w.name) + "</h3>" +
      '<div class="facts">' + (w.daysPerWeek ? "<span>" + icon("calendar") + esc(w.daysPerWeek) + "</span>" : "") + (w.duration ? "<span>" + icon("clock") + esc(w.duration) + "</span>" : "") + (w.focus ? "<span>" + icon("target") + esc(w.focus) + "</span>" : "") + "</div>" +
      "<p>" + esc(w.summary) + "</p>" +
      '<details class="expand"><summary>See the full workout</summary>' +
      (w.warmup ? '<p class="muted" style="margin-top:12px"><strong>Warm-up:</strong> ' + esc(w.warmup) + "</p>" : "") + days +
      (w.progression ? '<div class="note" style="margin-top:12px"><strong>How to progress:</strong> ' + esc(w.progression) + "</div>" : "") +
      "</details></div></article>";
  }

  /* ---------- recipes ---------- */
  function macroBlock(r) {
    var p = +r.protein || 0, c = +r.carbs || 0, f = +r.fat || 0;
    var pc = p * 4, cc = c * 4, fc = f * 9, tot = pc + cc + fc || 1;
    return '<div class="macros"><div class="macro macro--kcal"><b>' + esc(r.kcal) + '</b><span>kcal</span></div><div class="macro"><b>' + p + 'g</b><span>Protein</span></div><div class="macro"><b>' + c + 'g</b><span>Carbs</span></div><div class="macro"><b>' + f + 'g</b><span>Fat</span></div></div>' +
      '<div class="macro-bar" role="img" aria-label="Calories from protein ' + Math.round(pc / tot * 100) + '%, carbs ' + Math.round(cc / tot * 100) + '%, fat ' + Math.round(fc / tot * 100) + '%"><i class="p" style="width:' + (pc / tot * 100) + '%"></i><i class="c" style="width:' + (cc / tot * 100) + '%"></i><i class="f" style="width:' + (fc / tot * 100) + '%"></i></div>' +
      '<div class="legend"><span><i style="background:#202A42"></i>Protein</span><span><i style="background:#ED7462"></i>Carbs</span><span><i style="background:#AEB4C2"></i>Fat</span></div>';
  }
  function recipeCard(r) {
    return '<article class="card recipe card--media" data-tags="' + esc(arr(r.tags).join("|")) + '" id="' + esc(r.id) + '">' +
      media(r.image, r.name, "flame", "media--wide") +
      '<div class="card-body"><div>' + arr(r.tags).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + (r.featured ? '<span class="tag tag--navy">Recipe of the week</span>' : "") + "</div>" +
      "<h3>" + esc(r.name) + "</h3>" +
      '<p class="muted" style="margin-bottom:.4em">' + icon("clock", "icon-inline") + " " + esc(r.time) + " · Serves " + esc(r.servings) + " · per serving</p>" +
      "<p>" + esc(r.description) + "</p>" + macroBlock(r) +
      '<details class="expand"><summary>Ingredients &amp; method</summary>' +
      '<p class="day-label">Ingredients</p><ul>' + arr(r.ingredients).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<p class="day-label">Method</p><ol>' + arr(r.steps).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
      '<p class="muted"><strong>Contains:</strong> ' + (arr(r.contains).length ? esc(r.contains.join(", ")) : "none of the common allergens (check labels)") + "</p>" +
      "</details></div></article>";
  }

  /* ---------- filters ---------- */
  function buildFilters(container, values, onPick) {
    if (!container) return;
    container.innerHTML = ["All"].concat(values).map(function (v, i) {
      return '<button class="chip" type="button" aria-pressed="' + (i === 0) + '" data-v="' + esc(v) + '">' + esc(v) + "</button>";
    }).join("");
    container.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $all(".chip", container).forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
      onPick(b.getAttribute("data-v"));
    });
  }
  function uniq(a) { var o = []; a.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }
  function openFromHash() {
    if (!location.hash) return;
    try { var t = $(location.hash); if (t && t.querySelector("details")) { t.querySelector("details").open = true; t.scrollIntoView(); } } catch (e) { /* bad hash */ }
  }

  /* ---------- gallery ---------- */
  function galleryHTML(items, limit) {
    return items.slice(0, limit || items.length).map(function (g) {
      return '<a class="gallery-item" href="' + esc(src(g.image)) + '" data-lightbox data-caption="' + esc(g.caption) + '"><img src="' + esc(src(g.image)) + '" alt="' + esc(g.caption) + '" loading="lazy"><span>' + esc(g.caption) + "</span></a>";
    }).join("");
  }

  /* ================= PAGES ================= */
  function initHome() {
    var el = $("#home-live");
    if (el) {
      var ev = LIVE[0] || UPCOMING[0];
      el.innerHTML = ev
        ? '<div class="card card--navy event' + (ev.image ? " has-img" : "") + '">' + dateBlock(ev) + "<div>" + statusPill(ev._status) + "<h3>" + esc(ev.title) + "</h3>" +
          '<p style="color:#C9CEDA">' + esc(ev.summary || "") + "</p>" + (ev._status === "upcoming" && d(ev.start) ? countdownHTML(ev.start) : "") +
          '<div class="btn-row"><a class="btn btn--coral" href="live.html#' + esc(ev.id) + '">' + (ev._status === "live" ? "Follow live" : "Event details") + " " + icon("arrow") + "</a></div></div>" +
          (ev.image ? '<div class="event-img">' + media(ev.image, ev.title) + "</div>" : "") + "</div>"
        : '<div class="empty">No events scheduled right now. Check back soon.</div>';
    }
    var W = arr(C.workouts).slice().sort(byOrder), R = arr(C.recipes).slice().sort(byOrder);
    var fw = W.filter(function (w) { return w.featured; })[0] || W[0];
    var fr = R.filter(function (r) { return r.featured; })[0] || R[0];
    var f = $("#home-featured");
    if (f) {
      var h = "";
      if (fw) h += '<a class="card card--media pillar-link" href="train.html#' + esc(fw.id) + '">' + media(fw.image, fw.name, "dumbbell", "media--wide") + '<div class="card-body"><span class="eyebrow">Workout of the week' + (fw.featuring ? " · with " + esc(fw.featuring) : "") + "</span><h3>" + esc(fw.name) + "</h3><p>" + esc(fw.focus) + ". " + esc(fw.daysPerWeek) + ", " + esc(fw.duration) + '.</p><span class="more">See the workout ' + icon("arrow") + "</span></div></a>";
      if (fr) h += '<a class="card card--media pillar-link" href="fuel.html#' + esc(fr.id) + '">' + media(fr.image, fr.name, "flame", "media--wide") + '<div class="card-body"><span class="eyebrow">Recipe of the week</span><h3>' + esc(fr.name) + "</h3><p>" + esc(fr.kcal) + " kcal · " + esc(fr.protein) + "g protein · " + esc(fr.carbs) + "g carbs · " + esc(fr.fat) + "g fat per serving. " + esc(fr.time) + '.</p><span class="more">Get the recipe ' + icon("arrow") + "</span></div></a>";
      f.innerHTML = h;
    }
    var A = arr(C.announcements).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var n = $("#home-news");
    if (n) { var list = A.filter(function (a) { return a.pinned; }).slice(0, 3); if (!list.length) list = A.slice(0, 3); n.innerHTML = list.map(announcementHTML).join("") || '<div class="empty">Nothing new right now.</div>'; }
    var G = arr(C.gallery).slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    var g = $("#home-gallery");
    if (g) { if (G.length) g.querySelector(".gallery").innerHTML = galleryHTML(G, 8); else g.style.display = "none"; }
  }

  function initLive() {
    var now = $("#live-now");
    if (now) { if (LIVE.length) now.innerHTML = '<div class="stack">' + LIVE.map(eventCard).join("") + "</div>"; else now.closest("section").style.display = "none"; }
    var up = $("#upcoming");
    if (up) up.innerHTML = UPCOMING.length ? '<div class="stack">' + UPCOMING.map(eventCard).join("") + "</div>" : '<div class="empty">No upcoming events yet. New ones are posted here first.</div>';
    var past = $("#past");
    if (past) { if (PAST.length) past.innerHTML = '<div class="stack">' + PAST.map(eventCard).join("") + "</div>"; else past.closest("section").style.display = "none"; }
    var an = $("#announcements");
    if (an) an.innerHTML = arr(C.announcements).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).map(announcementHTML).join("") || '<div class="empty">No announcements right now.</div>';
  }

  function initTrain() {
    var list = $("#workout-list"), W = arr(C.workouts).slice().sort(byOrder);
    if (list) {
      list.innerHTML = W.map(workoutCard).join("") || '<div class="empty">Workouts coming soon.</div>';
      var state = { level: "All", equipment: "All" };
      var apply = function () {
        $all(".workout", list).forEach(function (c) {
          var lv = c.getAttribute("data-level");
          var ok = (state.level === "All" || lv === state.level || lv === "All levels") && (state.equipment === "All" || c.getAttribute("data-equipment") === state.equipment);
          c.style.display = ok ? "" : "none";
        });
      };
      buildFilters($("#filter-level"), uniq(W.map(function (w) { return w.level; })).filter(function (l) { return l !== "All levels"; }), function (v) { state.level = v; apply(); });
      buildFilters($("#filter-equipment"), uniq(W.map(function (w) { return w.equipment; })), function (v) { state.equipment = v; apply(); });
      openFromHash();
    }
    initLogger(W);
  }

  /* ---------- workout logger (saved only on this device) ---------- */
  function initLogger(W) {
    var form = $("#log-form"); if (!form) return;
    var KEY = "apexLog.v1";
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
    function save(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); return true; } catch (e) { return false; } }
    var log = load(), names = [];
    W.forEach(function (w) { arr(w.exercises).forEach(function (x) { names.push(x.name); }); });
    $("#exercise-list").innerHTML = uniq(names).sort().map(function (n) { return '<option value="' + esc(n) + '">'; }).join("");
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    form.elements.date.value = today.toISOString().slice(0, 10);
    function render() {
      var ul = $("#log-list"), pbs = $("#pb-list");
      if (!log.length) { ul.innerHTML = '<li class="muted">No sets logged yet. Your first entry shows up here.</li>'; pbs.innerHTML = ""; return; }
      ul.innerHTML = log.slice().reverse().slice(0, 60).map(function (e) {
        return "<li><span><b>" + esc(e.exercise) + "</b> · " + esc(e.sets) + " × " + esc(e.reps) + (e.weight ? " @ " + esc(e.weight) + " kg" : "") +
          '<br><span class="muted">' + esc(e.date) + '</span></span><button type="button" aria-label="Delete entry" data-del="' + esc(e.id) + '">×</button></li>';
      }).join("");
      var best = {};
      log.forEach(function (e) { var w = parseFloat(e.weight) || 0, r = parseInt(e.reps, 10) || 0, b = best[e.exercise]; if (!b || w > b.w || (w === b.w && r > b.r)) best[e.exercise] = { w: w, r: r }; });
      pbs.innerHTML = Object.keys(best).slice(0, 8).map(function (k) { var b = best[k]; return '<div class="pb">' + esc(k) + "<b>" + (b.w ? b.w + " kg × " + b.r : b.r + " reps") + "</b></div>"; }).join("");
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements; if (!f.exercise.value.trim()) { f.exercise.focus(); return; }
      log.push({ id: Date.now().toString(36), date: f.date.value, exercise: f.exercise.value.trim(), sets: f.sets.value || "1", reps: f.reps.value || "", weight: f.weight.value || "" });
      if (!save(log)) $("#log-warning").hidden = false;
      f.reps.value = ""; f.weight.value = ""; render();
    });
    $("#log-list").addEventListener("click", function (e) {
      var id = e.target.getAttribute("data-del"); if (!id) return;
      log = log.filter(function (x) { return x.id !== id; }); save(log); render();
    });
    $("#log-export").addEventListener("click", function () {
      var csv = "date,exercise,sets,reps,weight_kg\n" + log.map(function (e) { return [e.date, '"' + e.exercise.replace(/"/g, '""') + '"', e.sets, e.reps, e.weight].join(","); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = "apex-workout-log.csv"; document.body.appendChild(a); a.click(); a.remove();
    });
    $("#log-clear").addEventListener("click", function () {
      if (!log.length) return; var btn = this;
      if (btn.getAttribute("data-armed")) { log = []; save(log); render(); btn.textContent = "Clear log"; btn.removeAttribute("data-armed"); }
      else { btn.textContent = "Tap again to delete everything"; btn.setAttribute("data-armed", "1"); setTimeout(function () { btn.textContent = "Clear log"; btn.removeAttribute("data-armed"); }, 4000); }
    });
    render();
  }

  function initFuel() {
    var list = $("#recipe-list"), R = arr(C.recipes).slice().sort(byOrder);
    if (list) {
      list.innerHTML = R.map(recipeCard).join("") || '<div class="empty">Recipes coming soon.</div>';
      var tags = []; R.forEach(function (r) { arr(r.tags).forEach(function (t) { tags.push(t); }); });
      buildFilters($("#recipe-filters"), uniq(tags), function (v) {
        $all(".recipe", list).forEach(function (c) { c.style.display = v === "All" || c.getAttribute("data-tags").split("|").indexOf(v) > -1 ? "" : "none"; });
      });
    }
    var intl = $("#intl-list");
    if (intl) intl.innerHTML = arr(C.international).slice().sort(byOrder).map(function (r) {
      return '<article class="card intl' + (r.image ? " card--media" : "") + '">' + (r.image ? media(r.image, r.name, "flame", "media--wide") : "") +
        '<div class="card-body">' + (!r.image && r.flag ? '<span class="flag" aria-hidden="true">' + esc(r.flag) + "</span>" : "") +
        "<h3>" + esc(r.name) + '</h3><span class="country">' + (r.image && r.flag ? esc(r.flag) + " " : "") + esc(r.country) + "</span>" +
        "<dl><dt>Why it's good</dt><dd>" + esc(r.pros) + "</dd><dt>Watch out for</dt><dd>" + esc(r.watch) + "</dd></dl>" +
        (r.url ? "<a " + linkAttrs(r.url) + ">Full recipe " + icon("external", "icon-inline") + "</a>" : "") + "</div></article>";
    }).join("");
    var caf = $("#cafeteria");
    if (caf) {
      var K = arr(C.cafeteria);
      caf.innerHTML = K.length
        ? '<div class="grid grid-3">' + K.map(function (k) {
            return '<article class="card card--media">' + (k.image ? media(k.image, k.item, "apple", "media--wide") : "") + '<div class="card-body"><h3>' + esc(k.item) + "</h3>" + macroBlock(k) + (k.tip ? '<p class="muted" style="margin:10px 0 0"><strong>Tip:</strong> ' + esc(k.tip) + "</p>" : "") + "</div></article>";
          }).join("") + "</div>"
        : '<div class="empty"><strong style="color:#202A42">Coming soon.</strong> We\'re putting together macros for the most popular cafeteria items so you can make better picks at lunch. Want to help collect them? <a data-join href="#">Join the club</a>.</div>';
    }
    openFromHash();
  }

  function initLearn() {
    var g = $("#guides-list");
    if (g) g.innerHTML = arr(C.guides).slice().sort(byOrder).map(function (x) {
      return '<article class="card card--media">' + media(x.cover, x.title, "book", "media--wide") + '<div class="card-body">' +
        (x.audience ? '<span class="tag">' + esc(x.audience) + "</span>" : "") + "<h3>" + esc(x.title) + "</h3><p>" + esc(x.description) + "</p>" +
        (x.link ? '<a class="btn btn--navy btn--small" ' + linkAttrs(x.link) + ">Open the guide</a>" : "") + "</div></article>";
    }).join("") || '<div class="empty">Guides coming soon.</div>';
  }

  function initCreate() {
    var G = arr(C.gallery).slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    var g = $("#create-gallery");
    if (g) { if (G.length) g.querySelector(".gallery").innerHTML = galleryHTML(G); else g.closest("section").style.display = "none"; }
    $all("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-copy");
        if (navigator.clipboard) navigator.clipboard.writeText(v).then(function () { b.textContent = "Copied!"; setTimeout(function () { b.textContent = "Copy " + v; }, 1500); });
      });
    });
  }

  function initAbout() {
    var story = $("#about-story"); if (story && S.aboutStory) story.innerHTML = paragraphs(S.aboutStory);
    var tp = $("#team-photo");
    if (tp) tp.innerHTML = S.teamPhoto
      ? '<figure class="team-photo"><img src="' + esc(src(S.teamPhoto)) + '" alt="' + esc(S.teamPhotoCaption || "The Apex Club team") + '">' + (S.teamPhotoCaption ? "<figcaption>" + esc(S.teamPhotoCaption) + "</figcaption>" : "") + "</figure>" : "";
    var t = $("#team-list");
    if (t) t.innerHTML = arr(C.team).slice().sort(byOrder).map(function (p) {
      var initials = String(p.name || "?").split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("");
      return '<article class="card person">' + (p.photo ? '<img class="avatar avatar--img" src="' + esc(src(p.photo)) + '" alt="' + esc(p.name) + '" loading="lazy">' : '<div class="avatar" aria-hidden="true">' + esc(initials) + "</div>") +
        "<h3>" + esc(p.name) + '</h3><p class="role">' + esc(p.role) + "</p>" + (p.detail ? '<p class="muted" style="margin-bottom:.4em">' + esc(p.detail) + "</p>" : "") +
        (p.email ? '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a>" : "") + "</article>";
    }).join("") || '<div class="empty">Team coming soon.</div>';
    var faq = $("#faq-list");
    if (faq && arr(S.faq).length) faq.innerHTML = S.faq.map(function (q) { return "<details><summary>" + esc(q.question) + "</summary>" + paragraphs(q.answer) + "</details>"; }).join("");
  }

  /* ---------- lightbox for photos ---------- */
  function lightbox() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-lightbox]"); if (!a) return;
      e.preventDefault();
      var box = document.createElement("div");
      box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Photo");
      box.innerHTML = '<button class="lightbox-close" aria-label="Close">' + icon("close") + '</button><figure><img src="' + esc(a.getAttribute("href")) + '" alt=""><figcaption>' + esc(a.getAttribute("data-caption") || "") + "</figcaption></figure>";
      function close() { box.remove(); document.removeEventListener("keydown", onKey); }
      function onKey(k) { if (k.key === "Escape") close(); }
      box.addEventListener("click", function (ev) { if (ev.target === box || ev.target.closest(".lightbox-close")) close(); });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(box); $(".lightbox-close", box).focus();
    });
  }

  function reveal() {
    var els = $all(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- boot ---------- */
  function boot(data) {
    C = data || {}; S = C.settings || {};
    EVENTS = arr(C.events).map(function (e) { e._status = statusOf(e); return e; });
    LIVE = EVENTS.filter(function (e) { return e._status === "live"; });
    UPCOMING = EVENTS.filter(function (e) { return e._status === "upcoming"; }).sort(function (a, b) { var x = d(a.start), y = d(b.start); if (!x) return 1; if (!y) return -1; return x - y; });
    PAST = EVENTS.filter(function (e) { return e._status === "finished"; }).sort(function (a, b) { return (d(b.start) || 0) - (d(a.start) || 0); });
    renderHeader();
    try { ({ home: initHome, live: initLive, train: initTrain, fuel: initFuel, learn: initLearn, create: initCreate, about: initAbout }[PAGE] || function () {})(); }
    catch (err) { console.error("Apex: section failed to render", err); }
    renderFooter();
    wireCommon();
    tickCountdowns();
    if ($("[data-countdown]")) setInterval(tickCountdowns, 1000);
    lightbox();
    reveal();
  }

  fetch("data/content.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(boot)
    .catch(function (err) {
      console.error("Apex: couldn't load content", err);
      boot({});
      var m = $("#main");
      if (m) m.insertAdjacentHTML("afterbegin", '<div class="container note" style="margin-top:20px">Some content couldn\'t load. Refresh the page; if this keeps happening, tell the web team.</div>');
    });
})();
