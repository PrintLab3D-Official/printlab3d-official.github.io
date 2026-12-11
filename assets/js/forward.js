/* Old addresses: send people to the page that replaced this one, keeping the part they asked for.
   The app's "Forgot PIN" link points at support.html#pin. */
(function () {
  var to = document.documentElement.getAttribute("data-to").split("#");
  var renamed = { bugs: "bug", features: "bug", contact: "bug", smartscreen: "windows-warning", faq: "", help: "", main: "",
                  ai: "", terms: "", disclaimer: "", privacy: "" };
  var asked = location.hash.slice(1), part = to[1] || "";
  if (asked && !part) part = asked in renamed ? renamed[asked] : asked;
  var page = to[0];
  if (page === "privacy.html" && (asked === "terms" || asked === "disclaimer")) page = "terms.html";
  location.replace(page + (part ? "#" + part : ""));
})();
