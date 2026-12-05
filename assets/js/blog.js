/* The blog's tables on phones (founder, 2 Dec 2026): when a table is wider than its box, a soft fade on the right edge
   while there is more to see, and a small "Swipe to see more" under it. Nothing happens when the table fits.
   Everything works without this file; it only adds. */
(function () {
  "use strict";
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".tbox"));
  function update(box) {
    var s = box.querySelector(".twrap");
    if (!s) return;
    var over = s.scrollWidth > s.clientWidth + 1;
    box.classList.toggle("more", over && s.scrollLeft + s.clientWidth < s.scrollWidth - 2);
    var hint = box.nextElementSibling && box.nextElementSibling.classList.contains("swipe") ? box.nextElementSibling : null;
    if (over && !hint) {
      hint = document.createElement("p");
      hint.className = "swipe";
      hint.textContent = "Swipe to see more";
      box.parentNode.insertBefore(hint, box.nextSibling);
    }
    if (hint) hint.hidden = !over;
  }
  boxes.forEach(function (box) {
    var s = box.querySelector(".twrap");
    if (s) s.addEventListener("scroll", function () { update(box); }, { passive: true });
    update(box);
  });
  var t;
  window.addEventListener("resize", function () {
    clearTimeout(t);
    t = setTimeout(function () { boxes.forEach(update); }, 120);
  });
})();
