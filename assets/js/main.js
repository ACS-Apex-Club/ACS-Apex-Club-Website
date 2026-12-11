/* =========================================================
   ACS APEX CLUB — SITE SCRIPT
   Loads data/content.json (built from the content/ folder,
   which the Pages CMS editor writes to) and builds the header,
   footer, LIVE banner and every editable section.
   Pages: Home (with Live), Athletes, Recipes, International,
   Cafeteria (menu link appears once it has items), Learn, About.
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
    { href: "athletes.html", label: "Athletes", page: "athletes" },
    { href: "recipes.html", label: "Recipes", page: "recipes" },
    { href: "international.html", label: "International", page: "international" },
    { href: "cafeteria.html", label: "Cafeteria", page: "cafeteria", whenData: "cafeteria" },
    { href: "learn.html", label: "Learn", page: "learn" },
    { href: "about.html", label: "About", page: "about" }
  ];
  var EVENTS = [], LIVE = [], UPCOMING = [], PAST = [];

  /* Menu items: Cafeteria only shows once it has items (or while you're on it) */
  function navItems() {
    return NAV.filter(function (n) { return !n.whenData || arr(C[n.whenData]).length || n.page === PAGE; });
  }

  /* ---------- header & footer ---------- */
  function renderHeader() {
    var el = $("#site-header"); if (!el) return;
    var links = navItems().map(function (n) {
      var cur = n.page === PAGE ? ' aria-current="page"' : "";
      var dot = n.page === "home" && LIVE.length ? '<span class="live-dot" aria-hidden="true"></span>' : "";
      return '<a href="' + n.href + '"' + cur + ">" + dot + n.label + "</a>";
    }).join("");
    var banner = LIVE.length && PAGE !== "home"
      ? '<div class="live-banner"><a href="index.html#live-now"><span class="live-pill">LIVE</span> ' + esc(LIVE[0].title) + ' <span aria-hidden="true">· Follow along →</span></a></div>' : "";
    el.innerHTML = banner +
      '<header class="site-header"><div class="container header-inner">' +
      '<a class="brand" href="index.html" aria-label="ACS Apex Club home">' + logo() + "<span>ACS Apex Club</span></a>" +
      '<button class="menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav">' + icon("menu") + "</button>" +
      '<nav class="nav" id="site-nav" aria-label="Main">' + links + "</nav>" +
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
    var socials = [];
    if (S.instagram) socials.push('<li><a href="https://instagram.com/' + esc(S.instagram) + '" target="_blank" rel="noopener">Instagram @' + esc(S.instagram) + "</a></li>");
    if (S.tiktok) socials.push('<li><a href="https://tiktok.com/@' + esc(S.tiktok) + '" target="_blank" rel="noopener">TikTok @' + esc(S.tiktok) + "</a></li>");
    if (S.youtube) socials.push('<li><a href="https://youtube.com/@' + esc(S.youtube) + '" target="_blank" rel="noopener">YouTube @' + esc(S.youtube) + "</a></li>");
    el.innerHTML = '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div><a class="brand" href="index.html">' + logo(true) + "<span>ACS Apex Club</span></a>" +
      "<p>Strength &amp; Nutrition. Run by students at the American Community School, Amman.</p></div>" +
      "<div><h4>Explore</h4><ul>" + navItems().map(function (n) { return '<li><a href="' + n.href + '">' + n.label + "</a></li>"; }).join("") + "</ul></div>" +
      "<div><h4>Contact</h4><ul>" +
      (S.email ? '<li><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></li>" : "") + socials.join("") +
      (S.meetings ? "<li>Meetings: " + esc(S.meetings) + "</li>" : "") +
      "</ul></div>" +
      "<div><h4>Join us</h4><p>Beginners and varsity athletes are equally welcome.</p>" +
      '<a class="btn btn--coral btn--small" data-join href="#">Join the club</a></div>' +
      "</div>" +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + " ACS Apex Club. Made by students, for the ACS community.</span>" +
      "<span>Nutrition values are estimates. Nothing here is medical advice.</span></div>" +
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
        el.innerHTML = '<svg viewBox="-2 -2 ' + (n + 4) + " " + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="QR code to join the club"><path d="' + p + '" fill="#000"/></svg>';
      } catch (e) { /* ignore */ }
    });
    var pageCfg = PAGE === "home" ? (S.home || {}) : ((S.pages || {})[PAGE] || {});
    var intro = $("[data-intro]");
    if (intro && pageCfg.intro) intro.textContent = pageCfg.intro;
    var art = $("[data-page-photo]");
    if (art && pageCfg.photo && PAGE !== "home") {
      art.outerHTML = '<div class="page-photo"><img src="' + esc(src(pageCfg.photo)) + '" alt=""></div>';
    }
    $all("[data-meetings]").forEach(function (el) {
      var wrap = el.closest("[data-meetings-wrap]");
      if (S.meetings) el.textContent = S.meetings; else if (wrap) wrap.style.display = "none";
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
  function whenText(ev) {
    return d(ev.start) ? fmtDate(ev.start) + " · " + fmtTime(ev.start) + (d(ev.end) ? "–" + fmtTime(ev.end) : "") : (ev.dateLabel || "Date TBA");
  }
  function eventMeta(ev) {
    return '<div class="event-meta"><span>' + icon("calendar") + esc(whenText(ev)) + "</span>" +
      (ev.location ? "<span>" + icon("pin") + esc(ev.location) + "</span>" : "") +
      (ev.type ? "<span>" + icon("trophy") + esc(ev.type) + "</span>" : "") + "</div>";
  }
  function eventButtons(ev) {
    var b = [];
    if (ev.registerUrl) b.push('<a class="btn btn--coral" ' + linkAttrs(ev.registerUrl) + ">Register " + icon("arrow") + "</a>");
    else if (ev._status === "upcoming") b.push('<span class="btn btn--soon">Registration opens soon</span>');
    if (ev._status !== "finished") { var vol = ev.volunteerUrl || S.joinUrl; if (vol) b.push('<a class="btn btn--navy" ' + linkAttrs(vol) + ">Help run it</a>"); }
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

  /* ---------- athletes & workouts ---------- */
  function exerciseTables(w) {
    var groups = [], map = {};
    arr(w.exercises).forEach(function (x) { var k = x.day || ""; if (!map[k]) { map[k] = []; groups.push(k); } map[k].push(x); });
    return groups.map(function (g) {
      var rows = map[g].map(function (x) {
        var thumb = x.image ? '<a class="ex-thumb" href="' + esc(src(x.image)) + '" data-lightbox data-caption="' + esc(x.name) + '"><img src="' + esc(src(x.image)) + '" alt="' + esc(x.name) + ' demo" loading="lazy"></a>' : "";
        var vid = x.video ? ' <a class="ex-video" ' + linkAttrs(x.video) + ">" + icon("play") + "Demo</a>" : "";
        return "<tr><td><div class=\"ex-name\">" + thumb + "<div>" + esc(x.name) + vid + (x.cue ? '<span class="cue">' + esc(x.cue) + "</span>" : "") + "</div></div></td><td>" + esc(x.sets) + "</td><td>" + esc(x.reps) + "</td><td>" + esc(x.rest) + "</td></tr>";
      }).join("");
      return (g ? '<p class="day-label">' + esc(g) + "</p>" : "") +
        '<div style="overflow-x:auto"><table class="ex-table"><thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Rest</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
    }).join("");
  }
  function workoutFacts(w) {
    return '<div class="facts">' + (w.daysPerWeek ? "<span>" + icon("calendar") + esc(w.daysPerWeek) + "</span>" : "") + (w.duration ? "<span>" + icon("clock") + esc(w.duration) + "</span>" : "") + (w.focus ? "<span>" + icon("target") + esc(w.focus) + "</span>" : "") + "</div>";
  }
  function workoutDetails(w, label) {
    return '<details class="expand"><summary>' + label + "</summary>" +
      (w.warmup ? '<p class="muted" style="margin-top:12px"><strong>Warm-up:</strong> ' + esc(w.warmup) + "</p>" : "") + exerciseTables(w) +
      (w.progression ? '<div class="note" style="margin-top:12px"><strong>How to progress:</strong> ' + esc(w.progression) + "</div>" : "") +
      "</details>";
  }
  function firstName(n) { return String(n || "").trim().split(/\s+/)[0]; }
  function athleteCard(w) {
    var who = firstName(w.featuring);
    var photo = w.image
      ? '<a class="athlete-photo" href="' + esc(src(w.image)) + '" data-lightbox data-caption="' + esc(w.featuring) + '"><img src="' + esc(src(w.image)) + '" alt="' + esc(w.featuring) + ' training" loading="lazy"></a>'
      : '<div class="athlete-photo">' + media("", "", "user") + "</div>";
    return '<article class="card athlete" id="' + esc(w.id) + '">' + photo +
      '<div class="athlete-body">' +
      (w.featured ? '<span class="tag tag--navy">Athlete of the week</span>' : "") +
      "<h3>" + esc(w.featuring) + "</h3>" +
      (w.sport ? '<p class="athlete-sport">' + esc(w.sport) + "</p>" : "") +
      (w.story ? '<blockquote class="athlete-story">' + paragraphs(w.story) + "</blockquote>" : "") +
      '<p class="athlete-program"><span class="eyebrow">' + esc(who) + "'s program</span><strong>" + esc(w.name) + "</strong></p>" +
      workoutFacts(w) + (w.summary ? "<p>" + esc(w.summary) + "</p>" : "") +
      (w.video ? '<p><a class="btn btn--navy btn--small" ' + linkAttrs(w.video) + ">" + icon("play") + "Watch " + esc(who) + " train</a></p>" : "") +
      workoutDetails(w, "See " + esc(who) + "'s full workout") +
      "</div></article>";
  }
  function clubWorkoutCard(w) {
    return '<article class="card club-workout" id="' + esc(w.id) + '">' +
      '<div><span class="tag">' + esc(w.level) + '</span><span class="tag tag--line">' + esc(w.equipment) + "</span></div>" +
      "<h3>" + esc(w.name) + "</h3>" + workoutFacts(w) + "<p>" + esc(w.summary) + "</p>" +
      workoutDetails(w, "See the workout") + "</article>";
  }
  function athletes() {
    return arr(C.workouts).filter(function (w) { return String(w.featuring || "").trim(); })
      .sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byOrder(a, b); });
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
      (r.by ? '<p class="made-by">' + icon("user", "icon-inline") + " Made by " + esc(r.by) + "</p>" : "") +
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
  /* Content is drawn after load, so jump to #links ourselves (and open the card) */
  function openFromHash() {
    if (!location.hash) return;
    try {
      var t = $(decodeURIComponent(location.hash)); if (!t) return;
      var det = t.matches("details") ? t : t.querySelector("details.expand");
      if (det && t.id !== "news" && t.id !== "events") det.open = true;
      setTimeout(function () { t.scrollIntoView(); }, 50);
    } catch (e) { /* bad hash */ }
  }

  /* ---------- gallery ---------- */
  function galleryHTML(items, limit) {
    return items.slice(0, limit || items.length).map(function (g) {
      return '<a class="gallery-item" href="' + esc(src(g.image)) + '" data-lightbox data-caption="' + esc(g.caption) + '"><img src="' + esc(src(g.image)) + '" alt="' + esc(g.caption) + '" loading="lazy"><span>' + esc(g.caption) + "</span></a>";
    }).join("");
  }
  function byDateDesc(a, b) { return String(b.date || "").localeCompare(String(a.date || "")); }

  /* ================= PAGES ================= */
  function initHome() {
    /* Athlete of the week: the first thing you see */
    var spot = $("#home-athlete");
    if (spot) {
      var A = athletes(), a = A.filter(function (w) { return w.featured; })[0] || A[0];
      spot.innerHTML = a
        ? '<a class="spotlight" href="athletes.html#' + esc(a.id) + '">' + media(a.image, a.featuring + " training", "user") +
          '<div class="spotlight-text"><span class="spotlight-label">Athlete of the week</span><h2>' + esc(a.featuring) + "</h2>" +
          (a.sport ? "<p>" + esc(a.sport) + "</p>" : "") +
          '<span class="more">How ' + esc(firstName(a.featuring)) + " trains " + icon("arrow") + "</span></div></a>"
        : '<div class="spotlight spotlight--empty">' + media("", "", "user") +
          '<div class="spotlight-text"><span class="spotlight-label">Athlete of the week</span><h2>Could be you</h2>' +
          "<p>Each week we put one member who's putting in the work right here.</p></div></div>";
    }

    var live = $("#live-now");
    if (live) { if (LIVE.length) live.querySelector(".stack").innerHTML = LIVE.map(eventCard).join(""); else live.style.display = "none"; }

    /* This week: recipe of the week + what's next */
    var wk = $("#home-week");
    if (wk) {
      var R = arr(C.recipes).slice().sort(byOrder), fr = R.filter(function (r) { return r.featured; })[0] || R[0];
      var next = UPCOMING[0], h = "";
      if (fr) h += '<a class="card card--media pillar-link" href="recipes.html#' + esc(fr.id) + '">' + media(fr.image, fr.name, "flame", "media--wide") +
        '<div class="card-body"><span class="eyebrow">Recipe of the week' + (fr.by ? " · by " + esc(fr.by) : "") + "</span><h3>" + esc(fr.name) + "</h3><p>" +
        esc(fr.kcal) + " kcal · " + esc(fr.protein) + "g protein · " + esc(fr.carbs) + "g carbs · " + esc(fr.fat) + "g fat per serving.</p>" +
        '<span class="more">Get the recipe ' + icon("arrow") + "</span></div></a>";
      h += next
        ? '<a class="card card--navy next-up pillar-link" href="#' + esc(next.id) + '">' + (next.image ? media(next.image, next.title, "trophy", "media--wide") : "") +
          '<div class="card-body"><span class="eyebrow">Next up</span><h3>' + esc(next.title) + "</h3>" +
          '<p class="next-when">' + icon("calendar") + esc(whenText(next)) + "</p>" +
          (d(next.start) ? countdownHTML(next.start) : "<p>" + esc(next.summary || "") + "</p>") +
          '<span class="more">Event details ' + icon("arrow") + "</span></div></a>"
        : '<div class="card card--navy next-up"><div class="card-body"><span class="eyebrow">Next up</span><h3>Nothing on the calendar yet</h3><p>New events show up here first.</p></div></div>';
      wk.innerHTML = h;
    }

    var n = $("#home-news");
    if (n) {
      var AN = arr(C.announcements).slice().sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || byDateDesc(a, b); });
      var first = AN.slice(0, 4), rest = AN.slice(4).sort(byDateDesc);
      n.innerHTML = (first.map(announcementHTML).join("") || '<div class="empty">Nothing new right now.</div>') +
        (rest.length ? '<details class="expand more-news"><summary>Older announcements (' + rest.length + ")</summary>" + '<div class="announcements" style="margin-top:14px">' + rest.map(announcementHTML).join("") + "</div></details>" : "");
    }

    var ev = $("#home-events");
    if (ev) {
      ev.innerHTML = UPCOMING.length ? '<div class="stack">' + UPCOMING.map(eventCard).join("") + "</div>" : '<div class="empty">No upcoming events yet. New ones are posted here first.</div>';
      var past = $("#home-past");
      if (past) { if (PAST.length) past.querySelector(".stack").innerHTML = PAST.map(eventCard).join(""); else past.style.display = "none"; }
    }

    var G = arr(C.gallery).slice().sort(byDateDesc), g = $("#gallery");
    if (g) { if (G.length) g.querySelector(".gallery").innerHTML = galleryHTML(G, 12); else g.style.display = "none"; }

    var hp = $("#home-photo"), hpSrc = (S.home || {}).photo;
    if (hp) { if (hpSrc) hp.innerHTML = '<img src="' + esc(src(hpSrc)) + '" alt="ACS Apex Club members" loading="lazy">'; else hp.style.display = "none"; }
    openFromHash();
  }

  function initAthletes() {
    var A = athletes(), list = $("#athlete-list");
    if (list) list.innerHTML = A.length ? A.map(athleteCard).join("")
      : '<div class="card athlete athlete--empty"><div class="athlete-photo">' + media("", "", "user") + '</div><div class="athlete-body"><span class="eyebrow">Coming soon</span><h3>Our first athletes are being picked</h3><p>The club is choosing members to back this year. Once they say yes, you\'ll see them here: who they are, how they train, and videos of them doing it.</p></div></div>';
    var club = arr(C.workouts).filter(function (w) { return !String(w.featuring || "").trim(); }).sort(byOrder), cl = $("#club-workouts");
    if (cl) { if (club.length) cl.querySelector(".grid").innerHTML = club.map(clubWorkoutCard).join(""); else cl.style.display = "none"; }
    openFromHash();
  }

  function initRecipes() {
    var list = $("#recipe-list"), R = arr(C.recipes).slice().sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byOrder(a, b); });
    if (!list) return;
    list.innerHTML = R.map(recipeCard).join("") || '<div class="empty">Recipes coming soon.</div>';
    var tags = []; R.forEach(function (r) { arr(r.tags).forEach(function (t) { tags.push(t); }); });
    buildFilters($("#recipe-filters"), uniq(tags), function (v) {
      $all(".recipe", list).forEach(function (c) { c.style.display = v === "All" || c.getAttribute("data-tags").split("|").indexOf(v) > -1 ? "" : "none"; });
    });
    openFromHash();
  }

  function initInternational() {
    var I = arr(C.international).slice().sort(byOrder), intl = $("#intl-list");
    if (intl) intl.innerHTML = I.map(function (r) {
      return '<article class="card intl' + (r.image ? " card--media" : "") + '" id="' + esc(r.id) + '">' + (r.image ? media(r.image, r.name, "flame", "media--wide") : "") +
        '<div class="card-body">' + (!r.image && r.flag ? '<span class="flag" aria-hidden="true">' + esc(r.flag) + "</span>" : "") +
        "<h3>" + esc(r.name) + '</h3><span class="country">' + (r.image && r.flag ? esc(r.flag) + " " : "") + esc(r.country) + "</span>" +
        "<dl><dt>Why it's good</dt><dd>" + esc(r.pros) + "</dd><dt>Watch out for</dt><dd>" + esc(r.watch) + "</dd></dl>" +
        (r.url ? "<a " + linkAttrs(r.url) + ">Full recipe " + icon("external", "icon-inline") + "</a>" : "") + "</div></article>";
    }).join("") || '<div class="empty">Dishes coming soon.</div>';
    var count = $("[data-intl-count]");
    if (count && I.length) count.textContent = I.length + " dishes from " + uniq(I.map(function (r) { return r.country; })).length + " countries.";
    openFromHash();
  }

  function initCafeteria() {
    var caf = $("#cafeteria"), K = arr(C.cafeteria);
    if (caf) caf.innerHTML = K.length
      ? '<div class="grid grid-3">' + K.map(function (k) {
          return '<article class="card card--media" id="' + esc(k.id) + '">' + (k.image ? media(k.image, k.item, "apple", "media--wide") : "") + '<div class="card-body"><h3>' + esc(k.item) + "</h3>" + macroBlock(k) + (k.tip ? '<p class="muted" style="margin:10px 0 0"><strong>Tip:</strong> ' + esc(k.tip) + "</p>" : "") + "</div></article>";
        }).join("") + "</div>"
      : '<div class="empty"><strong style="color:#202A42">Coming soon.</strong> We\'re collecting the numbers for food at school.</div>';
  }

  function initLearn() {
    var g = $("#guides-list");
    if (g) g.innerHTML = arr(C.guides).slice().sort(byOrder).map(function (x) {
      var img = x.cover
        ? '<a class="guide-img" href="' + esc(src(x.cover)) + '" data-lightbox data-caption="' + esc(x.title) + '"><img src="' + esc(src(x.cover)) + '" alt="The ' + esc(x.title) + ' guide" loading="lazy"><span class="guide-zoom">Tap to enlarge</span></a>'
        : media("", x.title, "book", "media--wide");
      return '<article class="card card--media guide" id="' + esc(x.id) + '">' + img + '<div class="card-body">' +
        (x.audience ? '<div><span class="tag">' + esc(x.audience) + "</span></div>" : "") + "<h3>" + esc(x.title) + "</h3><p>" + esc(x.description) + "</p>" +
        (x.link ? '<a class="btn btn--navy btn--small" ' + linkAttrs(x.link) + ">Open the PDF " + icon("external") + "</a>" : "") + "</div></article>";
    }).join("") || '<div class="empty">Guides coming soon.</div>';
    openFromHash();
  }

  function initAbout() {
    var story = $("#about-story"); if (story && S.aboutStory) story.innerHTML = paragraphs(S.aboutStory);
    var tp = $("#team-photo");
    if (tp) tp.innerHTML = S.teamPhoto
      ? '<figure class="team-photo"><a href="' + esc(src(S.teamPhoto)) + '" data-lightbox data-caption="' + esc(S.teamPhotoCaption || "") + '"><img src="' + esc(src(S.teamPhoto)) + '" alt="' + esc(S.teamPhotoCaption || "The Apex Club together") + '"></a>' + (S.teamPhotoCaption ? "<figcaption>" + esc(S.teamPhotoCaption) + "</figcaption>" : "") + "</figure>"
      : '<figure class="team-photo team-photo--empty">' + media("", "", "camera") + "<figcaption>Our club photo is coming soon.</figcaption></figure>";
    var t = $("#team-list");
    if (t) t.innerHTML = arr(C.team).slice().sort(byOrder).map(function (p) {
      var initials = String(p.name || "?").split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("");
      return '<article class="card person">' + (p.photo ? '<img class="avatar avatar--img" src="' + esc(src(p.photo)) + '" alt="' + esc(p.name) + '" loading="lazy">' : '<div class="avatar" aria-hidden="true">' + esc(initials) + "</div>") +
        "<h3>" + esc(p.name) + '</h3><p class="role">' + esc(p.role) + "</p>" + (p.detail ? '<p class="muted" style="margin-bottom:.4em">' + esc(p.detail) + "</p>" : "") +
        (p.email ? '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + "</a>" : "") + "</article>";
    }).join("") || '<div class="empty">Team coming soon.</div>';
    var G = arr(C.gallery).slice().sort(byDateDesc), g = $("#about-gallery");
    if (g) { if (G.length) g.querySelector(".gallery").innerHTML = galleryHTML(G); else g.style.display = "none"; }
    var faq = $("#faq-list");
    if (faq && arr(S.faq).length) faq.innerHTML = S.faq.map(function (q) { return "<details><summary>" + esc(q.question) + "</summary>" + paragraphs(q.answer) + "</details>"; }).join("");
    openFromHash();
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
    try { ({ home: initHome, athletes: initAthletes, recipes: initRecipes, international: initInternational, cafeteria: initCafeteria, learn: initLearn, about: initAbout }[PAGE] || function () {})(); }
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
