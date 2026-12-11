/* Runs before the page is drawn, so nothing flashes or jumps.
   1. Frame protection: GitHub Pages cannot send a frame-ancestors header, so a page that finds
      itself inside another site's frame hides itself and tries to take over the window.
   2. Works out whether the release is out yet and marks the page, so the CSS shows the
      right half: data-release is "tba" (no date), "wait" (countdown), "open" (time is up, file not
      there yet) or "out". */
(function () {
  var root = document.documentElement;
  if (window.top !== window.self) {
    root.className += " framed";
    try { window.top.location = window.self.location.href; } catch (e) { /* stays hidden */ }
  }
  root.className += " js";

  /* Phones and tablets cannot install a Windows app, so they get the "on your PC" version.
     iPads call themselves a Mac, so this looks for a touch screen that is not Windows. */
  if (!/Windows NT/.test(navigator.userAgent) && window.matchMedia("(pointer: coarse)").matches) root.className += " handheld";

  var s = window.PB_SETTINGS || {};
  var at = s.RELEASE_TIME ? Date.parse(s.RELEASE_TIME) : NaN;
  if (s.RELEASE_TIME && isNaN(at)) console.warn("settings.js: RELEASE_TIME is not a date I can read:", s.RELEASE_TIME);

  /* Preview, only on your own PC: add ?countdown=20 for a 20 second countdown, or ?out or ?tba. */
  if (/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) {
    var q = new URLSearchParams(location.search);
    window.PB_PREVIEW = q.has("countdown") || q.has("out") || q.has("tba");
    if (q.has("countdown")) at = Date.now() + Math.min(Math.abs(parseFloat(q.get("countdown"))) || 20, 999 * 86400) * 1000;
    if (q.has("out")) at = Date.now() - 1000;
    if (q.has("tba")) at = NaN;
  }
  window.PB_RELEASE_AT = at;
  root.setAttribute("data-release", isNaN(at) ? "tba" : (Date.now() >= at ? "out" : "wait"));
})();
