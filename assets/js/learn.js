/* relynked.com/learn (founder, 2 Dec 2026). Two jobs, no library, textContent only:
   1. On /learn, the search box: filters the guide cards as you type (title, summary, steps and a few extra words kept
      in each card's data-k), hides the topic groups left empty, and says how many match. ?q= fills it.
   2. On a guide, the loop: the tester to-do page's (assets/js/beta-todo.js) real app screens frame by frame, with a
      ripple where the real button is, or its drawn WhatsApp chat, typed in and answered. The numbered steps light up
      with it. It plays only while on screen and stands still, on its first frame, when the phone asks for reduced
      motion; the page already holds that frame, so nothing is needed without JavaScript. */
(function () {
  "use strict";
  var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /* ── 1. Search ─────────────────────────────────────────────────────────────────────────────────────────── */
  var form = document.querySelector(".lx-search");
  if (form) {
    var q = document.getElementById("lx-q"), count = document.getElementById("lx-count"), none = document.getElementById("lx-none");
    var cards = [].slice.call(document.querySelectorAll(".lx-card"));
    var groups = [].slice.call(document.querySelectorAll(".lx-group"));
    var topics = document.querySelector(".lx-topics");
    form.hidden = false;
    var norm = function (s) { return s.toLowerCase().replace(/[^a-z0-9₦ ]+/g, " ").replace(/\s+/g, " ").trim(); };
    var filter = function () {
      var words = norm(q.value).split(" ").filter(Boolean);
      var shown = 0;
      cards.forEach(function (c) {
        var k = norm(c.getAttribute("data-k") || "");
        var ok = words.every(function (w) { return k.indexOf(w) !== -1; });
        c.parentNode.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
      if (topics) topics.hidden = words.length > 0;
      none.hidden = shown > 0;
      count.textContent = words.length ? (shown === 1 ? "1 guide matches" : shown + " guides match") : "";
    };
    q.addEventListener("input", filter);
    form.addEventListener("submit", function (e) { e.preventDefault(); filter(); });
    try { var start = new URLSearchParams(location.search).get("q"); if (start) { q.value = start.slice(0, 60); filter(); } } catch (e) { /* old browser */ }
  }

  /* ── 2. The loop ───────────────────────────────────────────────────────────────────────────────────────── */
  var ph = document.querySelector(".lx-ph[data-loop]");
  if (!ph) return;
  var data;
  try { data = JSON.parse(ph.getAttribute("data-loop")); } catch (e) { return; }
  var ui = ph.querySelector(".lx-ui");
  var lis = [].slice.call(document.querySelectorAll(".lx-steps li"));
  function stepOn(n) { lis.forEach(function (li, i) { li.classList.toggle("on", i === n); }); }
  var timers = [], playing = false;
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function ripple(x, y) {
    var r = el("span", "lx-rip");
    r.style.left = x + "px";
    r.style.top = y + "px";
    ui.appendChild(r);
    setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 600);
  }

  var player;
  if (data.frames) {
    /* Real screens: each frame holds HOLD, a ripple where the button was (measured when the screen was captured, in %
       of the 150 x 306.5 screen under the status bar), a crossfade; the result holds RESULT. Same pace as the to-do. */
    var HOLD = 1900, RESULT = 2800, TOP = 18.1, H = 306.5;
    var box = ui.querySelector(".lx-shots");
    var first = box.querySelector("img");
    var imgs = data.frames.map(function (f, i) {
      if (i === 0) return first;
      var im = el("img");
      im.alt = ""; im.width = 300; im.height = 613; im.decoding = "async";
      im.setAttribute("data-src", f[0]);
      box.appendChild(im);
      return im;
    });
    var show = function (i) { imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); }); stepOn(data.frames[i][3]); };
    var run = function () {
      if (!playing) return;
      show(0);
      var t = 0;
      data.frames.forEach(function (f, i) {
        if (i > 0) at(t, function () { show(i); });
        var last = i === data.frames.length - 1;
        if (!last && f[1] !== null) at(t + HOLD - 560, function () { ripple(f[1] * 1.5, TOP + f[2] * H / 100); });
        t += last ? RESULT : HOLD;
      });
      at(t, run);
    };
    player = {
      play: function () {
        if (playing) return;
        playing = true;
        imgs.forEach(function (im) { if (!im.getAttribute("src")) im.src = im.getAttribute("data-src"); });
        run();
      },
      stop: function () { playing = false; clear(); }
    };
  } else {
    /* The drawn WhatsApp chat: the customer's words typed in and sent, the business's replies popping in, a note over
       the chat for what happens off screen. Bubbles marked pre are there from the start. */
    var body = ui.querySelector(".lx-wab"), fld = ui.querySelector(".fld"), go = ui.querySelector(".go");
    var bubble = function (b) {
      var p = el("p", "lx-bb new" + (b.out || b.receipt ? " out" : "") + (b.receipt ? " lx-rc" : ""));
      if (b.receipt) {
        var rc = el("span", "rc");
        rc.appendChild(el("b", "", "Transfer successful"));
        rc.appendChild(el("span", "", b.receipt));
        rc.appendChild(el("i")); rc.appendChild(el("i"));
        p.appendChild(rc);
        p.appendChild(document.createTextNode("I have paid"));
        return p;
      }
      (b.out || b.in).split("\n").forEach(function (line, i) {
        if (i) p.appendChild(el("br"));
        line.split(/\*([^*]+)\*/).forEach(function (part, j) { if (part) p.appendChild(j % 2 ? el("b", "", part) : document.createTextNode(part)); });
      });
      return p;
    };
    var typeIn = function (t0, text) {
      var ms = 75;
      at(t0, function () { fld.textContent = ""; fld.classList.add("typed"); go.classList.add("send"); });
      for (var i = 1; i <= text.length; i++) (function (i) {
        at(t0 + i * ms, function () { fld.textContent = text.slice(0, i); fld.appendChild(el("span", "lx-caret")); });
      })(i);
      return t0 + text.length * ms + 350;
    };
    var reset = function () {
      body.textContent = "";
      fld.textContent = "Message"; fld.classList.remove("typed"); go.classList.remove("send");
      var n = ui.querySelector(".lx-note"); if (n) n.parentNode.removeChild(n);
    };
    var runScene = function () {
      if (!playing) return;
      reset();
      stepOn(-1);
      var t = 500, note = null;
      data.scene.forEach(function (b) {
        if (b.pre) { body.appendChild(bubble(b)); return; }
        if (b.step !== undefined) { var s = b.step; at(t, function () { stepOn(s); }); }
        if (b.out) {
          t = typeIn(t + 300, b.out);
          at(t, function () { ripple(141.5, 312); fld.textContent = "Message"; fld.classList.remove("typed"); go.classList.remove("send"); body.appendChild(bubble(b)); });
          t += 900;
        } else if (b.receipt) {
          at(t + 300, function () { ripple(8.5, 312); });
          at(t + 700, function () { body.appendChild(bubble(b)); });
          t += 1900;
        } else if (b.in) {
          t += 900;
          at(t, function () { if (note) { note.parentNode && note.parentNode.removeChild(note); note = null; } body.appendChild(bubble(b)); });
          t += Math.max(1900, Math.min(4200, b.in.length * 32));
        } else if (b.note) {
          t += 300;
          at(t, function () {
            if (note && note.parentNode) note.parentNode.removeChild(note);
            note = el("p", "lx-note", b.note);
            body.appendChild(note);
          });
          t += 2400;
        }
      });
      at(t + 1600, runScene);
    };
    player = {
      play: function () { if (playing) return; playing = true; runScene(); },
      stop: function () { playing = false; clear(); }
    };
  }

  if (still) return; // The first frame, or the finished chat, as the page drew it.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !document.hidden) player.play(); else player.stop(); });
    }, { threshold: 0.35 }).observe(ph);
  } else player.play();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) player.stop();
    else {
      var r = ph.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) player.play();
    }
  });
})();
