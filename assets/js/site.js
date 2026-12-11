/* Parts Bin website. No tracking and no requests to other sites. */
(function () {
  "use strict";
  var root = document.documentElement;
  var S = window.PB_SETTINGS || {};
  var releaseAt = window.PB_RELEASE_AT;
  var SITE = "https://printlab3d-official.github.io/";
  var RELEASES = "https://github.com/PrintLab3D-Official/Part-bin/releases";
  var skew = 0;                                   /* true time minus this PC's time */
  function now() { return Date.now() + skew; }
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var onWindows = /Windows NT/.test(navigator.userAgent);

  function all(sel, from) { return Array.prototype.slice.call((from || document).querySelectorAll(sel)); }
  function state() { return root.getAttribute("data-release"); }
  function fill(name, text) { all('[data-fill="' + name + '"]').forEach(function (el) { el.textContent = text; }); }

  /* ---------- text that comes from settings.js ---------- */
  function fileFrom(url) { try { return decodeURIComponent(url.split(/[?#]/)[0].split("/").pop()); } catch (e) { return ""; } }
  if (S.INSTALLER_SIZE) fill("size", S.INSTALLER_SIZE);
  if (S.INSTALLER_URL) fill("installer-file", fileFrom(S.INSTALLER_URL));
  if (S.CONNECTOR_URL) fill("connector-file", fileFrom(S.CONNECTOR_URL));
  if (S.CONNECTOR_SIZE) fill("connector-size", S.CONNECTOR_SIZE + " · ");
  if (S.INSTALLER_SHA256) {
    fill("sha", S.INSTALLER_SHA256);
    all("[data-sha]").forEach(function (el) { el.hidden = false; });
  }
  if (!isNaN(releaseAt)) {
    var when = new Date(releaseAt);
    fill("date", when.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" }));
    fill("when", when.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "long" }) + ", " +
      when.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" }));
  }

  /* ---------- download links ---------- */
  function isPhone() {
    return window.innerWidth <= 640 || root.classList.contains("handheld");
  }
  function setLinks() {
    var out = state() === "out";
    all("[data-get]").forEach(function (a) {          /* buttons that lead to a download page */
      var page = a.getAttribute("data-get") === "connector" ? "connector.html" : "download.html";
      var url = a.getAttribute("data-get") === "connector" ? S.CONNECTOR_URL : S.INSTALLER_URL;
      a.href = page + (out && url ? "?start" : "");
    });
    all("[data-file]").forEach(function (a) {         /* the file itself */
      a.href = out ? (a.getAttribute("data-file") === "connector" ? S.CONNECTOR_URL : S.INSTALLER_URL) || RELEASES : "download.html";
    });
  }

  var kind = document.body.getAttribute("data-page");

  /* The button only shows once the file is really on the site, so nobody gets a broken link if the
     upload is a minute behind the clock. Until then it looks again every 10 seconds. */
  function enter(is) {
    if (is === state()) return;
    root.setAttribute("data-release", is);
    setLinks();
    if (is === "wait") tick();
  }
  var ownFile = (kind === "connector" ? S.CONNECTOR_URL : S.INSTALLER_URL) || "";
  function lookForFile() {
    if (window.PB_PREVIEW || !ownFile || /^https?:/.test(ownFile) || !window.fetch) { enter("out"); return Promise.resolve(); }
    return fetch("/" + ownFile + "?t=" + Date.now(), { method: "HEAD", cache: "no-store" }).then(function (r) {
      if (r.ok) { enter("out"); return; }
      enter("open");
      setTimeout(lookForFile, 10000);
    }, function () { setTimeout(lookForFile, 10000); });
  }

  /* The visitor's clock can be wrong, or set forward on purpose. Every reply from the web host
     carries the true time, so ask for this page's headers and go by that. */
  var checkTime = window.PB_PREVIEW || isNaN(releaseAt) || !window.fetch ? Promise.resolve() :
    fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then(function (r) {
      var real = Date.parse(r.headers.get("Date"));
      if (!isNaN(real) && Math.abs(real - Date.now()) >= 3000) skew = real - Date.now();
    }).catch(function () { /* offline: go by this PC's clock */ }).then(function () {
      if (now() < releaseAt) enter("wait"); else return lookForFile();
    });

  /* Arriving from a Download button starts the file straight away. */
  var fileUrl = kind === "connector" ? S.CONNECTOR_URL : kind === "download" ? S.INSTALLER_URL : "";
  function markStarted() { if (fileUrl) root.setAttribute("data-started", ""); }
  if (fileUrl) {
    all("[data-file]").forEach(function (a) { a.addEventListener("click", markStarted); });
    if (/[?&]start\b/.test(location.search)) {
      history.replaceState(null, "", location.pathname);   /* so a refresh does not download it twice */
      checkTime.then(function () {
        if (state() !== "out" || isPhone()) return;
        markStarted();
        setTimeout(function () { location.href = fileUrl; }, 500);
      });
    }
  }

  /* ---------- countdown: only the digit that changes rolls up ---------- */
  var UNITS = [["days", 86400], ["hours", 3600], ["min", 60], ["sec", 1]];
  var clocks = all("[data-countdown]").map(function (box) {
    var said = document.createElement("span");
    said.className = "sr";
    var face = document.createElement("span");
    face.className = "cd-face";
    face.setAttribute("aria-hidden", "true");
    var cells = UNITS.map(function (u) {
      var unit = document.createElement("span"), num = document.createElement("span"), name = document.createElement("span");
      unit.className = "cd-unit"; num.className = "cd-num"; name.className = "cd-name";
      name.textContent = u[0];
      unit.appendChild(num); unit.appendChild(name); face.appendChild(unit);
      return num;
    });
    box.appendChild(said); box.appendChild(face);
    return { said: said, cells: cells };
  });

  function roll(cell, ch) {
    var old = cell.lastElementChild;
    if (old && old.textContent === ch) return;
    var next = document.createElement("span");
    next.textContent = ch;
    cell.textContent = "";
    if (old && !calm.matches && next.animate) {
      old.className = "cd-old";
      cell.appendChild(old);
      cell.appendChild(next);
      var how = { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" };
      next.animate([{ transform: "translateY(100%)" }, { transform: "none" }], how);
      old.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], how).onfinish = function () { old.remove(); };
    } else cell.appendChild(next);
  }
  function show(num, text) {
    while (num.children.length > text.length) num.removeChild(num.firstChild);
    while (num.children.length < text.length) {
      var d = document.createElement("span"); d.className = "cd-digit"; num.insertBefore(d, num.firstChild);
    }
    for (var i = 0; i < text.length; i++) roll(num.children[i], text[i]);
  }
  var ticking = 0;
  function tick() {
    clearTimeout(ticking);
    if (state() !== "wait") return;
    var left = releaseAt - now();
    if (left <= 0) {
      if (window.PB_PREVIEW) enter("out"); else { enter("open"); lookForFile(); }
      return;
    }
    var secs = Math.ceil(left / 1000), rest = secs;
    var parts = UNITS.map(function (u) { var n = Math.floor(rest / u[1]); rest -= n * u[1]; return n; });
    clocks.forEach(function (c) {
      parts.forEach(function (n, i) { show(c.cells[i], (n < 10 ? "0" : "") + n); });
      var words = parts[0] + " days, " + parts[1] + " hours and " + parts[2] + " minutes to go";
      if (c.said.textContent !== words) c.said.textContent = words;
    });
    ticking = setTimeout(tick, (left % 1000) || 1000);
  }
  setLinks();
  if (state() === "wait") tick();

  /* ---------- "Install it on your PC" popup on phones ---------- */
  var sheet = document.getElementById("sheet");
  if (sheet && sheet.showModal) {
    all('[data-get="app"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (!isPhone()) return;
        e.preventDefault();
        closeMenu(false);
        sheet.showModal();
      });
    });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.close(); });
    sheet.querySelector("[data-close]").addEventListener("click", function () { sheet.close(); });
    if (onWindows) all("[data-here]", sheet).forEach(function (el) { el.hidden = false; });
  }
  all("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      function done() { b.textContent = "Link copied"; setTimeout(function () { b.textContent = "Copy link"; }, 4000); }
      function pick() {                                  /* clipboard blocked: select it instead */
        var r = document.createRange(); r.selectNodeContents(document.querySelector("[data-address]"));
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(SITE).then(done, pick); else pick();
    });
  });

  /* ---------- phone menu ---------- */
  var menuBtn = document.querySelector(".menu-btn"), menu = document.getElementById("menu");
  function closeMenu(refocus) {
    if (!menuBtn || menu.hidden) return;
    menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
    if (refocus) menuBtn.focus();
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      menu.hidden = !menu.hidden;
      menuBtn.setAttribute("aria-expanded", String(!menu.hidden));
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(true); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".top")) closeMenu(false); });
  }

  /* ---------- hero slides ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var slides = all(".slide", hero), bars = all(".bar", hero), play = hero.querySelector(".play");
    var caption = hero.querySelector(".cap-name"), strip = document.querySelector(".lang");
    var at = 0, playing = true, hover = false, timer = 0;

    /* Slides 2 and 3 are fetched after the page has finished loading. */
    function fetchSlide(i) {
      var img = slides[i].querySelector("img");
      if (!img.dataset.srcset) return;
      img.sizes = slides[0].querySelector("img").sizes;
      img.srcset = img.dataset.srcset; img.src = img.dataset.src;
      delete img.dataset.srcset;
    }
    if (document.readyState === "complete") rest(); else window.addEventListener("load", rest);
    function rest() { setTimeout(function () { fetchSlide(1); fetchSlide(2); }, 300); }

    function go(i) {
      at = (i + slides.length) % slides.length;
      fetchSlide(at);
      slides.forEach(function (s, k) { s.classList.toggle("on", k === at); });
      bars.forEach(function (b, k) { if (k === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      caption.textContent = slides[at].getAttribute("data-name");
    }
    function wait() {
      clearTimeout(timer);
      if (playing && !hover && !calm.matches) timer = setTimeout(function () {
        var next = slides[(at + 1) % slides.length].querySelector("img");
        if (!document.hidden && next.complete && !next.dataset.srcset) go(at + 1);
        wait();
      }, 7000);
    }
    function setPlaying(on) {
      playing = on;
      play.classList.toggle("stopped", !on);
      play.setAttribute("aria-label", on ? "Pause the slides" : "Play the slides");
      caption.parentNode.setAttribute("aria-live", on ? "off" : "polite");
      wait();
    }
    bars.forEach(function (b, k) { b.addEventListener("click", function () { setPlaying(false); go(k); }); });
    all("[data-step]", hero).forEach(function (b) {
      b.addEventListener("click", function () { setPlaying(false); go(at + Number(b.dataset.step)); });
    });
    play.addEventListener("click", function () {      /* the one button that stops everything moving */
      setPlaying(!playing);
      if (strip) strip.classList.toggle("stopped", !playing);
    });
    hero.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hover = true; wait(); } });
    hero.addEventListener("pointerleave", function () { hover = false; wait(); });
    hero.addEventListener("focusin", function (e) { if (playing && e.target !== play && e.target.matches(":focus-visible")) setPlaying(false); });
    if (calm.addEventListener) calm.addEventListener("change", wait);
    wait();
  }
})();
