/* relynked.com (white redesign, 30 Nov 2026). Small on purpose: the phone menu, the menus closing each other,
   and one rise and fade for blocks below the fold. Everything works without this file; it only adds. */
(function () {
  "use strict";
  var doc = document.documentElement;

  /* Phone menu */
  var burger = document.getElementById("burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      doc.classList.toggle("nav-open", open);
    });
  }

  /* One menu open at a time; a click outside or Escape closes them. */
  var dds = Array.prototype.slice.call(document.querySelectorAll(".dd"));
  dds.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) dds.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
  document.addEventListener("click", function (e) {
    if (window.innerWidth < 1000) return;
    dds.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    dds.forEach(function (d) { if (d.open) { d.open = false; d.querySelector("summary").focus(); } });
    if (burger && doc.classList.contains("nav-open")) { burger.click(); burger.focus(); }
  });

  /* Rise and fade once, only for blocks not yet on screen, and never when the visitor asks for less motion. */
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  Array.prototype.slice.call(document.querySelectorAll("[data-rise]")).forEach(function (el) {
    if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("pre"); io.observe(el); }
  });
})();
