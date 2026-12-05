/* relynked.com/beta/todo: the tester's to-do list (founder, 30 Nov 2026). One list for every tester. The link rides
   after the # and leaves the address bar at once; this phone keeps it. Each task not done yet plays a small loop of
   how to do it, drawn in HTML and CSS: the real WhatsApp and Relynked screens, a ripple on each tap, words typed in,
   a pause on the result. Loops play only while on screen, and stand still when the phone asks for reduced motion.
   textContent only, no library. */
(function () {
  "use strict";
  var API = "/api/beta/todo/";
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem("rt." + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem("rt." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del: function (k) { try { localStorage.removeItem("rt." + k); } catch (e) { /* private mode */ } }
  };
  var still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var $ = function (id) { return document.getElementById(id); };
  var main = $("main"), sub = $("sub"), refreshBtn = $("refresh");

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function svgTick() {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 256 256");
    s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("fill", "currentColor");
    p.setAttribute("d", "M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z");
    s.appendChild(p);
    return s;
  }

  /* ── The link. #<token> (WhatsApp), #o=<code> (email, traded once), else this phone's. ───────────────────── */
  var hash = location.hash;
  var tm = /^#([A-Za-z0-9_-]{43})$/.exec(hash);
  var om = /^#o=([A-Za-z0-9_-]{43})$/.exec(hash);
  // Back from the app (0635 handoff): a one time code and the state this page sent, after the # only.
  var hm = /^#h=([A-Za-z0-9_-]{43})&state=([A-Za-z0-9_-]{22,64})$/.exec(hash);
  var token = tm ? tm[1] : store.get("t");
  if (tm && store.get("t") !== tm[1]) { store.del("view"); store.set("t", tm[1]); }
  if (hash) { try { history.replaceState(null, "", location.pathname); } catch (e) { /* an old browser keeps the # */ } }

  function post(path, body) {
    return fetch(API + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; }); });
  }

  /* ── States ─────────────────────────────────────────────────────────────────────────────────────────────── */
  function stateCard(title, words, action) {
    stopAll();
    main.textContent = "";
    var c = el("section", "td-state");
    c.setAttribute("role", "status");
    c.appendChild(el("h1", "", title));
    words.forEach(function (w) { c.appendChild(el("p", "", w)); });
    if (action) {
      var b = el("button", "btn lime", action.label);
      b.type = "button";
      b.addEventListener("click", action.on);
      c.appendChild(b);
    }
    if (action && action.more) {
      var more = el("div", "row2 more");
      action.more.forEach(function (m) { var x = el("button", "linkbtn", m.label); x.type = "button"; x.addEventListener("click", m.on); more.appendChild(x); });
      c.appendChild(more);
    }
    main.appendChild(c);
  }
  function badLink() {
    sub.textContent = "This link does not work";
    openCard("This link does not work any more", "It may be an old link, or a newer one was sent to you.");
  }
  function noLink() {
    sub.textContent = "No link yet";
    openCard("Open your to-do list", null);
  }

  /* ── "Open your to-do list" without a link (founder, 30 Nov 2026: option C): two tiles with the traced doodles,
     WhatsApp number and Relynked app. The app tile shows only while the server has the app handoff on; until then the
     WhatsApp tile stands alone, centred and a little wider. ───────────────────────────────────────────────────── */
  // Is the app handoff on? The exchange door answers 404 "off" while it is switched off, before it looks at anything;
  // an empty body is never a code. Asked once per tab. No answer, or any doubt, counts as off.
  var handoffKnown = null;
  function handoffOn() {
    if (handoffKnown) return handoffKnown;
    var cached = null;
    try { cached = sessionStorage.getItem("rt.handoff"); } catch (e) { /* ignore */ }
    if (cached === "on" || cached === "off") return (handoffKnown = Promise.resolve(cached === "on"));
    handoffKnown = new Promise(function (done) {
      var t = setTimeout(function () { done(false); }, 2500);
      post("handoff/exchange", {}).then(function (r) {
        var on = r.status === 429 || (r.status === 404 && r.json.error === "gone");
        try { sessionStorage.setItem("rt.handoff", on ? "on" : "off"); } catch (e) { /* ignore */ }
        clearTimeout(t); done(on);
      }, function () { clearTimeout(t); done(false); });
    });
    return handoffKnown;
  }
  var DOODLES = {};
  function doodle(name) {
    var w = el("span", "dw");
    w.setAttribute("aria-hidden", "true");
    (DOODLES[name] = DOODLES[name] || fetch("/assets/doodles/" + name + ".svg").then(function (r) { return r.ok ? r.text() : ""; }, function () { return ""; }))
      .then(function (text) {
        // The site's own file, parsed as SVG (never as HTML), only the drawing kept.
        var doc = text ? new DOMParser().parseFromString(text, "image/svg+xml") : null;
        var svg = doc && doc.documentElement;
        if (svg && svg.nodeName === "svg" && !svg.querySelector("script,foreignObject")) w.appendChild(document.importNode(svg, true));
      });
    return w;
  }
  function tile(name, label, on) {
    var b = el("button", "tile");
    b.type = "button";
    b.appendChild(doodle(name));
    b.appendChild(el("span", "", label));
    b.addEventListener("click", on);
    return b;
  }
  function openCard(title, words) {
    stopAll();
    var mine = {};
    openCard.last = mine;
    handoffOn().then(function (app) {
      if (openCard.last !== mine) return;
      stateCard(title, words ? [words] : []);
      var c = main.querySelector(".td-state");
      c.classList.add("td-open");
      c.appendChild(el("p", "", app ? "Pick how to open it." : "Open it with the WhatsApp number you test with."));
      var tiles = el("div", "tiles" + (app ? "" : " solo"));
      tiles.appendChild(tile("phone", "WhatsApp number", numberFlow));
      if (app) {
        var opts = appOptions();
        tiles.appendChild(tile("receipt-tick", "Relynked app", opts[0].on));
      }
      c.appendChild(tiles);
      if (app) {
        var other = el("button", "linkbtn alt", opts[1].label);
        other.type = "button";
        other.addEventListener("click", opts[1].on);
        c.appendChild(other);
      }
      c.appendChild(el("p", "small", "Or open the link we sent you on WhatsApp or by email."));
    });
  }

  /* ── Open with my Relynked app account (0635 handoff). relynked.com cannot read the app's session (another site),
     so the app hands over a one time code: this page sends a random state, the signed in app sends back a code bound
     to it, at this fixed page, after the #. The state must match what this tab saved, or nothing opens. ────────── */
  var HOSTS = { beta: "https://beta.relynked.com", app: "https://app.relynked.com" };
  function randomState() {
    var b = new Uint8Array(24);
    crypto.getRandomValues(b);
    var s = "";
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function startHandoff(which) {
    var state = randomState();
    try { sessionStorage.setItem("rt.hstate", JSON.stringify({ state: state, at: Date.now() })); } catch (e) { /* private mode: the app's code is then confirmed by a tap */ }
    try { localStorage.setItem("rt.host", which); } catch (e) { /* ignore */ }
    location.assign(HOSTS[which] + "/todo-handoff?state=" + state);
  }
  function appOptions() {
    var last = null;
    try { last = localStorage.getItem("rt.host"); } catch (e) { /* ignore */ }
    var first = last === "app" ? "app" : "beta";
    return [
      { label: "Open with my Relynked app account", on: function () { startHandoff(first); } },
      { label: first === "beta" ? "I sign in on app.relynked.com" : "I sign in on beta.relynked.com", on: function () { startHandoff(first === "beta" ? "app" : "beta"); } }
    ];
  }
  function takeSavedState() {
    try {
      var v = JSON.parse(sessionStorage.getItem("rt.hstate") || "null");
      sessionStorage.removeItem("rt.hstate");
      return v && typeof v.state === "string" && Date.now() - v.at < 10 * 60 * 1000 ? v.state : null;
    } catch (e) { return null; }
  }
  function handoffFailed() {
    sub.textContent = "Not opened";
    openCard("That did not open your list", "The sign in from the app did not finish, or took too long. Please try again.");
  }
  function exchangeHandoff(code, state) {
    post("handoff/exchange", { code: code, state: state }).then(function (r) {
      if (r.status === 200 && r.json.ok && r.json.token) {
        if (store.get("t") !== r.json.token) store.del("view");
        token = r.json.token;
        store.set("t", token);
        load();
      } else handoffFailed();
    }, function () { offline(false); });
  }
  function handoffArrived(code, state) {
    var saved = takeSavedState();
    if (saved === state) return exchangeHandoff(code, state);
    if (saved) {
      // This tab started a sign in with ANOTHER state: not ours (a link someone else made). Nothing opens.
      sub.textContent = "Not opened";
      return stateCard("This did not start on this phone", ["For your safety, we did not open a list. Please start again from this page."], { label: "Use your phone number instead", on: numberFlow, more: appOptions() });
    }
    // Opened from the app's own "My tester to-do list" (it made the state, so this tab cannot match it). Security review
    // of #394, finding 3: the code is traded, but the new token is NOT kept yet: the card names whose list it opens,
    // and the list this phone already had stays until the tester taps to confirm. Cancel keeps the old one.
    sub.textContent = "From your Relynked app";
    main.textContent = "";
    for (var i = 0; i < 2; i++) main.appendChild(el("div", "skel"));
    post("handoff/exchange", { code: code, state: state }).then(function (r) {
      if (!(r.status === 200 && r.json.ok && r.json.token)) return handoffFailed();
      var fresh = r.json.token;
      return post("me", { token: fresh }).then(function (m) {
        if (!(m.status === 200 && m.json.ok)) return handoffFailed();
        var who = m.json.firstName ? m.json.firstName + "'s" : "a tester's";
        stateCard("This opens " + who + " list", ["You came here from a Relynked app. Open it only if it is your own list."], {
          label: "Open this list",
          on: function () {
            if (store.get("t") !== fresh) store.del("view");
            token = fresh;
            store.set("t", fresh);
            render(m.json, false);
          },
          more: [{ label: "Cancel", on: function () { if (token) load(); else noLink(); } }]
        });
      });
    }, function () { offline(false); });
  }

  /* ── Open with my number (0635): the number, a code on WhatsApp, the list. The server answers the same for every
     number, so this page never says whether a number is a tester's. ─────────────────────────────────────────────── */
  var numPhone = "", numChallenge = "", numAskedAt = 0;
  function numberFlow() {
    stopAll();
    sub.textContent = "Open with my number";
    main.textContent = "";
    var c = el("section", "td-num");
    c.appendChild(el("h1", "", "Open with my number"));
    c.appendChild(el("p", "", "Type the WhatsApp number you test with. If it is on a Relynked test, we send you a 6 digit code on WhatsApp."));
    var f = el("form");
    f.setAttribute("novalidate", "");
    var lab = el("label", "", "Your WhatsApp number");
    lab.setAttribute("for", "num-phone");
    var inp = el("input");
    inp.id = "num-phone"; inp.name = "phone"; inp.type = "tel"; inp.setAttribute("autocomplete", "tel"); inp.setAttribute("inputmode", "tel"); inp.placeholder = "0803 123 4567"; inp.maxLength = 20; inp.value = numPhone;
    var msg = el("p", "msg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
    var go = el("button", "btn lime", "Send me a code"); go.type = "submit";
    [lab, inp, msg, go].forEach(function (x) { f.appendChild(x); });
    c.appendChild(f);
    var back = el("div", "row2");
    var bk = el("button", "linkbtn", token ? "Back to my list" : "Other ways to open it"); bk.type = "button"; bk.addEventListener("click", token ? load : noLink); back.appendChild(bk);
    c.appendChild(back);
    main.appendChild(c);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inp.value.trim();
      if (v.replace(/\D/g, "").length < 8) { msg.className = "msg bad"; msg.textContent = "Please check the number."; inp.focus(); return; }
      go.disabled = true; msg.className = "msg"; msg.textContent = "Sending...";
      post("number/start", { phone: v }).then(function (r) {
        go.disabled = false;
        if (r.status === 200 && r.json.challengeId) { numPhone = v; numChallenge = r.json.challengeId; numAskedAt = Date.now(); codeStep(r.json.message); }
        else if (r.status === 400) { msg.className = "msg bad"; msg.textContent = "Please check the number."; }
        else if (r.status === 429) { msg.className = "msg bad"; msg.textContent = "Please wait a little and try again."; }
        else if (r.status === 404) { msg.className = "msg bad"; msg.textContent = "Opening with a number is not on yet. Please use the link we sent you."; }
        else { msg.className = "msg bad"; msg.textContent = "Something went wrong, try again."; }
      }, function () { go.disabled = false; msg.className = "msg bad"; msg.textContent = "You are offline. Try again when you are back online."; });
    });
    setTimeout(function () { try { inp.focus(); } catch (e) { /* ignore */ } }, 50);
  }
  function codeStep(words) {
    main.textContent = "";
    var c = el("section", "td-num");
    c.appendChild(el("h1", "", "Type the code"));
    c.appendChild(el("p", "", words || "If this number is on a Relynked test, we've sent a code on WhatsApp."));
    c.appendChild(el("p", "", "The code works for 10 minutes."));
    var f = el("form");
    f.setAttribute("novalidate", "");
    var hidden = el("input"); hidden.type = "tel"; hidden.name = "phone"; hidden.setAttribute("autocomplete", "tel"); hidden.value = numPhone; hidden.hidden = true;
    var lab = el("label", "", "6 digit code"); lab.setAttribute("for", "num-code");
    var inp = el("input", "code");
    inp.id = "num-code"; inp.name = "code"; inp.setAttribute("autocomplete", "one-time-code"); inp.setAttribute("inputmode", "numeric"); inp.maxLength = 6; inp.placeholder = "000000";
    var msg = el("p", "msg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
    var go = el("button", "btn lime", "Open my list"); go.type = "submit";
    [hidden, lab, inp, msg, go].forEach(function (x) { f.appendChild(x); });
    c.appendChild(f);
    var row = el("div", "row2");
    var again = el("button", "linkbtn", "Send a new code"); again.type = "button";
    var other = el("button", "linkbtn", "Use another number"); other.type = "button";
    row.appendChild(again); row.appendChild(other);
    c.appendChild(row);
    main.appendChild(c);
    other.addEventListener("click", numberFlow);
    again.addEventListener("click", function () {
      var wait = 60 - Math.floor((Date.now() - numAskedAt) / 1000);
      if (wait > 0) { msg.className = "msg"; msg.textContent = "You can ask for a new code in " + wait + " seconds."; return; }
      again.disabled = true;
      post("number/start", { phone: numPhone }).then(function (r) {
        again.disabled = false;
        if (r.status === 200 && r.json.challengeId) { numChallenge = r.json.challengeId; numAskedAt = Date.now(); msg.className = "msg"; msg.textContent = "If this number is on a Relynked test, a new code is on its way."; }
        else { msg.className = "msg bad"; msg.textContent = "Please wait a little and try again."; }
      }, function () { again.disabled = false; msg.className = "msg bad"; msg.textContent = "You are offline."; });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = inp.value.replace(/\D/g, "");
      if (code.length !== 6) { msg.className = "msg bad"; msg.textContent = "The code has 6 digits."; inp.focus(); return; }
      go.disabled = true; msg.className = "msg"; msg.textContent = "Checking...";
      post("number/finish", { phone: numPhone, challengeId: numChallenge, code: code }).then(function (r) {
        go.disabled = false;
        if (r.status === 200 && r.json.token) {
          if (store.get("t") !== r.json.token) store.del("view");
          token = r.json.token;
          store.set("t", token);
          load();
        } else if (r.status === 400) { msg.className = "msg bad"; msg.textContent = "That code is not right. Check the newest code on WhatsApp."; inp.select(); }
        else if (r.status === 404) { msg.className = "msg bad"; msg.textContent = "This code no longer works. Tap Send a new code."; }
        else if (r.status === 429) { msg.className = "msg bad"; msg.textContent = "Please wait a little and try again."; }
        else { msg.className = "msg bad"; msg.textContent = "Something went wrong, try again."; }
      }, function () { go.disabled = false; msg.className = "msg bad"; msg.textContent = "You are offline. Try again when you are back online."; });
    });
    setTimeout(function () { try { inp.focus(); } catch (e) { /* ignore */ } }, 50);
  }
  function offline(withList) {
    if (withList) {
      var n = $("offnote");
      if (!n) {
        n = el("p", "td-banner", "You are offline. This is your list from the last time you opened it. It will update when you are back online.");
        n.id = "offnote";
        main.insertBefore(n, main.firstChild);
      }
      return;
    }
    sub.textContent = "Offline";
    stateCard("You are offline", ["Your list will show when your phone is back online."], { label: "Try again", on: load });
  }
  function busy() {
    sub.textContent = "Please wait";
    stateCard("Relynked is busy", ["Please try again in a minute."], { label: "Try again", on: load });
  }

  /* ── Loading ────────────────────────────────────────────────────────────────────────────────────────────── */
  var loading = false;
  function load() {
    if (loading) return;
    if (!token) { noLink(); return; }
    loading = true;
    refreshBtn.classList.add("spin");
    post("me", { token: token }).then(function (r) {
      if (r.status === 200 && r.json.ok) {
        store.set("view", r.json);
        render(r.json, false);
      } else if (r.status === 404) {
        store.del("view");
        store.del("t");
        token = null;
        badLink();
      } else {
        var v = store.get("view");
        if (v) render(v, true); else busy();
      }
    }, function () {
      var v = store.get("view");
      if (v) { render(v, true); offline(true); } else offline(false);
    }).then(function () {
      loading = false;
      refreshBtn.classList.remove("spin");
    });
  }

  function start() {
    var v = store.get("view");
    if (v && token) render(v, true);
    else {
      main.textContent = "";
      for (var i = 0; i < 4; i++) main.appendChild(el("div", "skel"));
    }
    if (hm) { handoffArrived(hm[1], hm[2]); return; }
    if (om) {
      post("open", { code: om[1] }).then(function (r) {
        if (r.status === 200 && r.json.ok && r.json.token) {
          if (store.get("t") !== r.json.token) store.del("view");
          token = r.json.token;
          store.set("t", token);
        }
        // A spent or old code: a token this phone already has still opens the list. Another tab may have traded this
        // same code first (review of #388, as the check-in page): read again what it saved before saying the link is dead.
        if (!token) token = store.get("t");
        if (token) load(); else badLink();
      }, function () {
        if (!token) token = store.get("t");
        if (token) load(); else offline(false);
      });
    } else load();
  }

  /* ── The list ───────────────────────────────────────────────────────────────────────────────────────────── */
  var SECTIONS = [["setup", "Set up your shop"], ["buy", "Shop at other testers' shops"], ["run", "Run your shop"]];
  var lastDone = null;

  function partText(p) {
    if (p.of === 1 && /^[A-Z]/.test(p.label)) return p.label;
    return p.n + " of " + p.of + " " + p.label;
  }

  function render(v, stale) {
    stopAll();
    main.textContent = "";
    var first = v.firstName ? v.firstName : "";
    sub.textContent = first ? "Hello " + first : "Relynked test";
    var head = el("section", "td-count");
    head.setAttribute("aria-label", v.done + " of " + v.total + " done");
    var ring = el("div", "ring");
    var NS = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 100 100");
    s.setAttribute("aria-hidden", "true");
    var R = 42, C = 2 * Math.PI * R;
    var tr = document.createElementNS(NS, "circle");
    tr.setAttribute("class", "trk"); tr.setAttribute("cx", "50"); tr.setAttribute("cy", "50"); tr.setAttribute("r", String(R));
    var va = document.createElementNS(NS, "circle");
    va.setAttribute("class", "val"); va.setAttribute("cx", "50"); va.setAttribute("cy", "50"); va.setAttribute("r", String(R));
    va.setAttribute("stroke-dasharray", C.toFixed(2));
    var from = lastDone === null ? 0 : lastDone;
    va.setAttribute("stroke-dashoffset", (C * (1 - (still ? v.done : from) / v.total)).toFixed(2));
    s.appendChild(tr); s.appendChild(va);
    ring.appendChild(s);
    var num = el("div", "num");
    num.appendChild(el("b", "", String(v.done)));
    num.appendChild(el("small", "", "of " + v.total + " done"));
    ring.appendChild(num);
    head.appendChild(ring);
    var words = el("div", "words");
    words.appendChild(el("h1", "", v.done === v.total ? "All done" : first ? first + ", here is your list" : "Your test list"));
    words.appendChild(el("p", "", v.done === v.total ? "You did every task. Thank you for testing Relynked." : "Each task ticks itself when you do it."));
    var today = el("div", "today");
    v.items.filter(function (i) { return i.daily; }).forEach(function (i) {
      // of 0: no check-in tasks today (before the start, after the tester's own last day): nothing to send.
      today.appendChild(el("span", i.done ? "ok" : "", i.today.of === 0 ? "No check-in today" : (i.key === "ask_remy" ? "Ask Remy " : "Check-in ") + i.today.n + " of " + i.today.of + " today"));
    });
    words.appendChild(today);
    head.appendChild(words);
    main.appendChild(head);
    if (!still) requestAnimationFrame(function () { requestAnimationFrame(function () { va.setAttribute("stroke-dashoffset", (C * (1 - v.done / v.total)).toFixed(2)); }); });
    if (v.done === v.total) {
      main.appendChild(el("p", "td-all", "16 of 16. Well done!"));
      if (!still && lastDone !== v.total && !stale) burst(head);
    }
    lastDone = v.done;
    if (stale) offline(true);

    SECTIONS.forEach(function (sec) {
      var its = v.items.filter(function (i) { return i.section === sec[0]; });
      var box = el("section", "td-sec");
      var h = el("h2", "", sec[1]);
      h.appendChild(el("small", "", its.filter(function (i) { return i.done; }).length + " of " + its.length));
      box.appendChild(h);
      var ol = el("ol", "td-list");
      its.forEach(function (it) { ol.appendChild(itemCard(it)); });
      box.appendChild(ol);
      main.appendChild(box);
    });
    if (typeof v.reminders === "boolean") main.appendChild(remindersCard(v.reminders));
    var foot = el("p", "td-foot", "Your list updates by itself when you come back to this page. Tap the arrow to update it now.");
    main.appendChild(foot);
    var nb = el("p", "td-foot");
    var nl = el("button", "linkbtn", "Open with my number");
    nl.type = "button";
    nl.addEventListener("click", numberFlow);
    nb.appendChild(nl);
    var al = el("button", "linkbtn", "Open with my Relynked app account");
    al.type = "button";
    al.style.marginLeft = "14px";
    al.addEventListener("click", function () { appOptions()[0].on(); });
    al.hidden = true;
    nb.appendChild(al);
    handoffOn().then(function (on) { al.hidden = !on; });
    main.appendChild(nb);
    watch();
  }

  /* ── Morning reminders: on / off (relynked 0638; founder, 2 Dec 2026). The same choice as STOP and START on
     WhatsApp. Shown only when the server says which it is. ─────────────────────────────────────────────────────── */
  function remindersCard(on) {
    var box = el("section", "td-rem");
    var txt = el("div", "txt");
    var h = el("h2", "", "Morning reminders");
    h.id = "rem-h";
    txt.appendChild(h);
    var p = el("p", "", "");
    txt.appendChild(p);
    var msg = el("p", "msg");
    msg.setAttribute("role", "status");
    msg.setAttribute("aria-live", "polite");
    txt.appendChild(msg);
    var sw = el("button", "switch");
    sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-labelledby", "rem-h");
    sw.appendChild(el("span", "knob"));
    var word = el("span", "word");
    sw.appendChild(word);
    function paint(v) {
      on = v;
      sw.setAttribute("aria-checked", v ? "true" : "false");
      word.textContent = v ? "On" : "Off";
      p.textContent = v ? "A WhatsApp message each morning with your next task. You can also reply STOP." : "Off. Your list is still here whenever you want it.";
    }
    paint(on);
    sw.addEventListener("click", function () {
      var want = !on;
      sw.disabled = true;
      msg.className = "msg"; msg.textContent = "";
      paint(want);
      post("reminders", { token: token, on: want }).then(function (r) {
        sw.disabled = false;
        if (r.status === 200 && r.json.ok) { paint(r.json.reminders === true); return; }
        paint(!want);
        msg.className = "msg bad";
        msg.textContent = r.status === 429 ? "Please wait a little and try again." : "Could not change it. Please try again.";
      }, function () {
        sw.disabled = false;
        paint(!want);
        msg.className = "msg bad";
        msg.textContent = "Could not change it. Please check your connection.";
      });
    });
    box.appendChild(txt);
    box.appendChild(sw);
    return box;
  }

  function itemCard(it) {
    var li = el("li", "it" + (it.done ? " done" : ""));
    li.id = "it-" + it.key;
    var top = el("div", "top");
    var no = el("span", "no");
    if (it.done) no.appendChild(svgTick()); else no.textContent = String(it.n);
    top.appendChild(no);
    var ti = el("p", "ti", it.title);
    if (it.done) {
      var sr = el("span", "", " (done)");
      sr.style.position = "absolute"; sr.style.width = "1px"; sr.style.height = "1px"; sr.style.overflow = "hidden"; sr.style.clip = "rect(0 0 0 0)";
      ti.appendChild(sr);
    }
    top.appendChild(ti);
    li.appendChild(top);
    var chips = el("div", "chips");
    if (it.daily && it.today) chips.appendChild(el("span", "chip day" + (it.done ? " ok" : ""), it.today.of === 0 ? "Nothing to check in today" : "Today: " + it.today.n + " of " + it.today.of));
    if (it.parts && it.parts.length && !it.done) it.parts.forEach(function (p) { chips.appendChild(el("span", "chip" + (p.n >= p.of ? " ok" : ""), (p.n >= p.of ? "\u2713 " : "") + partText(p))); });
    if (chips.childNodes.length) li.appendChild(chips);
    if (!it.done && it.checks) li.appendChild(el("p", "chk", it.checks));
    if (it.how === "tap") {
      var row = el("div", "tap");
      var b = el("button", "btn " + (it.done ? "ghost" : "lime"), it.done ? "Undo" : "I did this");
      b.type = "button";
      b.addEventListener("click", function () { tap(it, b); });
      row.appendChild(b);
      li.appendChild(row);
    }
    if (!it.done && (SHOTS[it.key] || SCENES[it.key])) li.appendChild(howTo(it.key, it.how === "tap"));
    return li;
  }

  function tap(it, b) {
    if (!token) return;
    b.disabled = true;
    post("tap", { token: token, item: it.key, done: !it.done }).then(function (r) {
      if (r.status === 200) load();
      else if (r.status === 404) badLink();
      else { b.disabled = false; b.textContent = "Not saved. Try again"; }
    }, function () { b.disabled = false; b.textContent = "Offline. Try again"; });
  }

  function burst(host) {
    var b = el("div", "burst");
    for (var i = 0; i < 26; i++) {
      var p = el("i");
      var a = (i / 26) * Math.PI * 2, d = 70 + (i % 5) * 22;
      p.style.setProperty("--x", Math.round(Math.cos(a) * d) + "px");
      p.style.setProperty("--y", Math.round(Math.sin(a) * d) + "px");
      p.style.setProperty("--r", (i * 47) % 360 + "deg");
      p.style.animationDelay = (i % 4) * 40 + "ms";
      b.appendChild(p);
    }
    host.appendChild(b);
    setTimeout(function () { b.remove(); }, 1800);
  }

  /* ── The how-to loops ───────────────────────────────────────────────────────────────────────────────────── */
  var players = [];
  function stopAll() { players.forEach(function (p) { p.stop(); }); players = []; if (io) io.disconnect(); }

  /* ── THE REAL APP, FRAME BY FRAME (founder, 30 Nov 2026: "we need 1:1 so it is easy to identify for the testers").
     For every task done in the Relynked app (and the check-in), the loop is a sequence of real screenshots of the app,
     walked with an invented test shop (Mama Put Grill, Ikeja) at 390 x 797, shown inside the same phone. Each frame
     holds SHOT_HOLD, a ripple is drawn where the real button was (its box measured when the screen was captured), the
     frames crossfade, and the result holds SHOT_RESULT. WebP sized for the phone (about 2x); only the first frame
     loads until the task scrolls into view (and only it is shown for reduced motion). Customer side tasks on WhatsApp
     stay drawn (SCENES below), as our app cannot capture WhatsApp. Generated: assets/beta/todo/<task>/<n>.webp. */
  var SHOT_HOLD = 1700, SHOT_RESULT = 2500, SHOT_TOP = 18.1, SHOT_H = 306.5;
  var SHOTS = {"sign_in":{"steps":["Open app.relynked.com in Chrome","Type your WhatsApp number, tap Send code","Type the code WhatsApp sends you, then your PIN"],"frames":[[1,50.0,94.9,0],[2,64.6,47.9,1],[3,50.0,56.6,1],[4,null,null,2],[5,null,null,2],[6,null,null,2]]},"create_business":{"steps":["Remy asks your business name","Tell Remy what you do, then where you are","Choose a 6 digit PIN, twice"],"frames":[[1,43.3,84.7,0],[2,91.3,84.7,0],[3,91.3,84.7,1],[4,20.5,83.4,1],[5,91.3,84.7,1],[6,null,null,2],[7,null,null,2]]},"add_items":{"steps":["Menu, then Add","Type the name and price","Add a photo, then Save"],"frames":[[1,61.3,94.2,0],[2,85.6,3.5,0],[3,50.0,34.6,1],[4,17.4,17.7,2],[5,88.2,3.5,2],[6,null,null,2]]},"three_ways":{"steps":["Type it to Remy: Add fried rice, 2500","Tap Add Fried rice on the card","Or tap +, send a photo of your price list (or photos from your gallery)"],"frames":[[1,50.0,86.1,0],[2,89.2,95.5,0],[3,35.1,74.8,1],[4,26.9,89.5,2],[5,89.2,95.5,2],[6,58.5,45.4,2],[7,null,null,2]]},"shop_details":{"steps":["Settings, How your business works: your hours","Tell Remy how customers get it: delivery and pickup","Settings, Getting paid: add your bank"],"frames":[[1,50.0,79.0,0],[2,50.0,55.3,0],[3,null,null,0],[4,52.8,44.2,2],[5,50.0,81.4,2],[6,50.0,81.4,2],[7,null,null,2]]},"shop_page":{"steps":["Settings, then Edit page","Pick the look of your page","Settings, Shop page: tap Copy link and share it"],"frames":[[1,50.0,70.6,0],[2,56.9,13.9,1],[3,61.8,50.2,1],[4,null,null,1],[5,50.0,62.4,2],[6,38.2,65.7,2],[7,61.8,65.7,2]]},"ask_remy":{"steps":["Home, then Talk to Remy","Type or say what you want","Remy answers. Ask 5 things every day"],"frames":[[1,50.0,86.1,0],[2,89.2,95.5,1],[3,null,null,2]]},"handover":{"steps":["Chats, then Needs you","Open the chat Remy handed over","Type your reply and send it"],"frames":[[1,38.7,94.2,0],[2,52.1,16.9,1],[3,44.1,96.0,2],[4,92.1,96.0,2],[5,null,null,2]]},"orders":{"steps":["Home, Orders now, then See all","Tap an order, then Ready when it is ready","To cancel: Cancel or change, then say why"],"frames":[[1,89.2,30.5,0],[2,51.5,37.3,1],[3,18.2,52.6,1],[4,51.5,23.1,2],[5,60.8,41.5,2],[6,21.3,55.6,2],[7,null,null,2]]},"once":{"steps":["Ask Remy: an item is finished, a new price","Check the cards Remy shows","Settings, Getting paid: your account"],"frames":[[1,89.2,95.5,0],[2,34.4,64.7,1],[3,null,null,1],[4,52.8,44.2,2],[5,50.0,81.4,2],[6,null,null,2]]},"checkin":{"steps":["Open your check-in link","Tap Done, Didn't work or Got stuck","Each tap is saved at once"],"frames":[[1,25.9,42.0,0],[2,25.9,51.4,1],[3,25.9,71.3,1],[4,null,null,2]]},"final_report":{"steps":["On the last day, open your check-in link","Answer the final questions, mostly taps","This task ticks itself when you finish"],"frames":[[1,81.3,38.1,1],[2,19.7,55.3,1],[3,null,null,2]]}};
  function howToShots(key, tapMode) {
    var sh = SHOTS[key];
    var steps = sh.steps.slice();
    if (key === "final_report" && tapMode) steps[2] = "Come back here and tap I did this";
    var wrap = el("div", "how");
    var ph = el("div", "ph");
    ph.setAttribute("aria-hidden", "true");
    ["a", "v1", "v2"].forEach(function (c) { ph.appendChild(el("span", "sbtn " + c)); });
    ph.appendChild(el("span", "sbtn r p"));
    var scr = el("div", "scr" + (still ? " still" : ""));
    var ui = el("div", "ui");
    scr.appendChild(ui);
    ph.appendChild(scr);
    wrap.appendChild(ph);
    var ol = el("ol", "steps");
    steps.forEach(function (t) { ol.appendChild(el("li", "", t)); });
    wrap.appendChild(ol);
    chrome(ui);
    var box = el("div", "shots");
    ui.appendChild(box);
    var imgs = sh.frames.map(function (f, i) {
      var im = el("img", "shot" + (i === 0 ? " on" : ""));
      im.alt = "";
      im.decoding = "async";
      im.width = 300; im.height = 613;
      im.setAttribute("data-src", "/assets/beta/todo/" + key + "/" + f[0] + ".webp");
      if (i === 0) { im.loading = "lazy"; im.src = im.getAttribute("data-src"); }
      box.appendChild(im);
      return im;
    });
    var lis = ol.children;
    function stepOn(n) { for (var i = 0; i < lis.length; i++) lis[i].classList.toggle("on", i === n); }
    stepOn(sh.frames[0][3]);
    var timers = [], playing = false;
    function show(i) {
      imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); });
      stepOn(sh.frames[i][3]);
    }
    function ripple(f) {
      if (f[1] === null) return;
      var r = el("span", "rip");
      r.style.left = (f[1] * 1.5) + "px";
      r.style.top = (SHOT_TOP + f[2] * SHOT_H / 100) + "px";
      ui.appendChild(r);
      setTimeout(function () { r.remove(); }, 600);
    }
    function loop() {
      if (!playing) return;
      show(0);
      var t = 0;
      sh.frames.forEach(function (f, i) {
        if (i > 0) timers.push(setTimeout(function () { show(i); }, t));
        var last = i === sh.frames.length - 1;
        if (!last) timers.push(setTimeout(function () { ripple(f); }, t + SHOT_HOLD - 560));
        t += last ? SHOT_RESULT : SHOT_HOLD;
      });
      timers.push(setTimeout(loop, t));
    }
    wrap._player = {
      paint: function () {},
      play: function () {
        if (playing || still) return;
        playing = true;
        imgs.forEach(function (im) { if (!im.getAttribute("src")) im.src = im.getAttribute("data-src"); });
        loop();
      },
      stop: function () { playing = false; timers.forEach(clearTimeout); timers = []; show(0); }
    };
    players.push(wrap._player);
    return wrap;
  }

  function howTo(key, tapMode) {
    if (SHOTS[key]) return howToShots(key, tapMode);
    var sc = SCENES[key];
    // Item 16 on its tap (no final questions found, or the server without the auto tick): the last step is the tap.
    if (tapMode && sc.tapSteps) sc = { ms: sc.ms, steps: sc.tapSteps, run: function (k) { k.tapMode = true; SCENES[key].run(k); } };
    var wrap = el("div", "how");
    var ph = el("div", "ph");
    ph.setAttribute("aria-hidden", "true");
    ["a", "v1", "v2"].forEach(function (c) { ph.appendChild(el("span", "sbtn " + c)); });
    ph.appendChild(el("span", "sbtn r p"));
    var scr = el("div", "scr" + (still ? " still" : ""));
    var ui = el("div", "ui");
    scr.appendChild(ui);
    ph.appendChild(scr);
    wrap.appendChild(ph);
    var ol = el("ol", "steps");
    sc.steps.forEach(function (s) { ol.appendChild(el("li", "", s)); });
    wrap.appendChild(ol);
    var player = makePlayer(sc, ph, ui, ol);
    wrap._player = player;
    players.push(player);
    player.paint();
    return wrap;
  }

  var io = null;
  function watch() {
    if (still || !("IntersectionObserver" in window)) {
      if (!still) players.forEach(function (p) { p.play(); });
      return;
    }
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var p = e.target._player; if (!p) return; if (e.isIntersecting) p.play(); else p.stop(); });
    }, { threshold: 0.45 });
    document.querySelectorAll(".how").forEach(function (w) { io.observe(w); });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) players.forEach(function (p) { p.stop(); });
    else { load(); }
  });

  function makePlayer(sc, ph, scr, ol) {
    var timers = [], playing = false;
    function kit(instant) {
      var k = { instant: instant, screens: [] };
      k.queue = [];
      k.at = function (t, fn) { if (instant) fn(); else k.queue.push({ t: t, fn: fn, step: /k\.step\(/.test(String(fn)) }); };
      k.step = function (n) { var lis = ol.children; for (var i = 0; i < lis.length; i++) lis[i].classList.toggle("on", i === n); };
      k.screen = function (kind, o) { var s = SCREEN[kind](o || {}); s.el.classList.add("off"); scr.appendChild(s.el); k.screens.push(s); return s; };
      k.show = function (s) {
        k.screens.forEach(function (x) {
          if (x === s) x.el.classList.remove("off", "left");
          else if (!x.el.classList.contains("off")) { x.el.classList.add("left"); }
        });
      };
      k.tap = function (target) {
        if (instant || !target) return;
        var a = ph.getBoundingClientRect(), b = target.getBoundingClientRect();
        if (!a.width) return;
        var sx = ph.offsetWidth / a.width;
        var r = el("span", "rip");
        r.style.left = ((b.left - a.left + b.width / 2) * sx) + "px";
        r.style.top = ((b.top - a.top + b.height / 2) * sx) + "px";
        ph.appendChild(r);
        target.classList.add("pressed");
        setTimeout(function () { target.classList.remove("pressed"); }, 160);
        setTimeout(function () { r.remove(); }, 560);
      };
      /* Words typed in at a natural speed (about 16 a second); instant when still. */
      k.type = function (t0, target, text, ms) {
        ms = ms || 60;
        if (instant) { target.textContent = text; target.classList.add("typed"); if (target._onText) target._onText(!!text); return; }
        k.at(t0, function () { target.textContent = ""; target.classList.add("typed"); var c = el("span", "caret"); target.appendChild(c); if (target._onText) target._onText(true); });
        for (var i = 1; i <= text.length; i++) (function (i) {
          k.at(t0 + i * ms, function () { target.textContent = text.slice(0, i); target.appendChild(el("span", "caret")); });
        })(i);
        k.at(t0 + text.length * ms + 120, function () { var c = target.querySelector(".caret"); if (c) c.remove(); });
        return t0 + text.length * ms;
      };
      k.clear = function (target, placeholder) { target.textContent = placeholder || ""; target.classList.remove("typed"); if (target._onText) target._onText(false); };
      return k;
    }
    function build(instant) {
      timers.forEach(clearTimeout);
      timers = [];
      scr.textContent = "";
      chrome(scr);
      ph.querySelectorAll(".rip").forEach(function (r) { r.remove(); });
      var k = kit(instant);
      sc.run(k);
      return k;
    }
    function loop() {
      if (!playing) return;
      var k = build(false);
      var end = schedule(k.queue, function (fn, at) { timers.push(setTimeout(fn, at)); });
      // For a check: when the result shows and how long the loop is (no personal data).
      if (ph.parentNode) { ph.parentNode.setAttribute("data-result-ms", String(schedule.last.result)); ph.parentNode.setAttribute("data-loop-ms", String(end)); }
      timers.push(setTimeout(loop, end));
    }
    return {
      paint: function () { build(true); },
      play: function () { if (playing || still) return; playing = true; loop(); },
      stop: function () { playing = false; timers.forEach(clearTimeout); timers = []; }
    };
  }

  /* THE PACE (founder, 30 Nov 2026: "animations move too fast"). Each loop is written on a short clock and played
     SLOW times slower: typing about 9 letters a second, each numbered step held at least STEP_HOLD before the next
     one lights up, and a PAUSE on the result before the loop starts again; 8 to 12 seconds in all. The screen moves
     themselves (a slide, a pop, a ripple) keep their own short times, so it stays crisp. Pure. */
  var SLOW = 2.1, STEP_HOLD = 1600, PAUSE = 2500, LOOP_MIN = 8000, LOOP_MAX = 12000;
  function schedule(queue, run) {
    var q = queue.slice().sort(function (a, b) { return a.t - b.t; });
    var real = 0, prevT = 0, lastStep = -Infinity;
    q.forEach(function (e) {
      real += (e.t - prevT) * SLOW;
      prevT = e.t;
      if (e.step && real < lastStep + STEP_HOLD) real = lastStep + STEP_HOLD;
      if (e.step) lastStep = real;
      run(e.fn, Math.round(real));
    });
    var end = Math.max(LOOP_MIN, Math.min(LOOP_MAX, Math.round(real + PAUSE)));
    schedule.last = { result: Math.round(real), loop: end };
    return end;
  }

  /* Screens, drawn as the real ones are laid out. */
  function segs(parent, parts) {
    (Array.isArray(parts) ? parts : [parts]).forEach(function (p) {
      if (typeof p === "string") parent.appendChild(document.createTextNode(p));
      else if (p.code) parent.appendChild(el("span", "code", p.code));
      else if (p.b) parent.appendChild(el("b", "", p.b));
    });
    return parent;
  }
  /* A small SVG from shapes: [[tag, {attr: value}], ...]. */
  function svg(vb, w, h, cls, shapes) {
    var NS = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", vb);
    if (w) { s.setAttribute("width", String(w)); s.setAttribute("height", String(h)); }
    if (cls) s.setAttribute("class", cls);
    shapes.forEach(function (sh) {
      var e = document.createElementNS(NS, sh[0]);
      Object.keys(sh[1]).forEach(function (a) { e.setAttribute(a, sh[1][a]); });
      s.appendChild(e);
    });
    return s;
  }
  /* The phone's own chrome, drawn over every screen: the iOS status bar (time; signal, wifi, battery), the Dynamic
     Island, the home indicator. */
  function chrome(scr) {
    var sb = el("div", "sb");
    sb.appendChild(el("span", "", "9:41"));
    var ic = el("span", "ic");
    ic.appendChild(svg("0 0 17 11", 11, 7, "", [["rect", { x: "0", y: "7", width: "3", height: "4", rx: ".8" }], ["rect", { x: "4.6", y: "5", width: "3", height: "6", rx: ".8" }], ["rect", { x: "9.2", y: "2.6", width: "3", height: "8.4", rx: ".8" }], ["rect", { x: "13.8", y: "0", width: "3", height: "11", rx: ".8" }]]));
    ic.appendChild(svg("0 0 16 11.5", 10, 7, "", [["path", { d: "M8 2.3c2.5 0 4.7 1 6.4 2.6l1.2-1.3C13.6 1.7 10.9.5 8 .5S2.4 1.7.4 3.6l1.2 1.3C3.3 3.3 5.5 2.3 8 2.3zM8 5.8c1.5 0 2.8.6 3.9 1.5l1.2-1.3C11.8 4.8 10 4 8 4S4.2 4.8 2.9 6l1.2 1.3C5.2 6.4 6.5 5.8 8 5.8zM8 9.2c.6 0 1.1.2 1.5.6L8 11.5 6.5 9.8c.4-.4.9-.6 1.5-.6z" }]]));
    ic.appendChild(svg("0 0 25 12", 16, 8, "", [["rect", { x: ".5", y: ".5", width: "21", height: "11", rx: "3.2", fill: "none", stroke: "#000", "stroke-opacity": ".4" }], ["rect", { x: "2", y: "2", width: "16", height: "8", rx: "2" }], ["path", { d: "M23 4v4c.8-.3 1.4-1.1 1.4-2S23.8 4.3 23 4z", "fill-opacity": ".45" }]]));
    sb.appendChild(ic);
    scr.appendChild(sb);
    scr.appendChild(el("span", "island"));
    scr.appendChild(el("span", "hi"));
  }
  function goBtn(input) {
    var g = el("span", "go");
    g.appendChild(svg("0 0 24 24", 0, 0, "mic", [["rect", { x: "9", y: "3", width: "6", height: "11", rx: "3" }], ["path", { d: "M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" }]]));
    g.appendChild(svg("0 0 24 24", 0, 0, "snd", [["path", { d: "M12 4l7 7-1.6 1.6-4.3-4.3V20h-2.2V8.3l-4.3 4.3L5 11z" }]]));
    input._onText = function (has) { g.classList.toggle("send", has); };
    return g;
  }
  var SCREEN = {
    wa: function (o) {
      var s = el("div", "sc");
      var h = el("div", "wa-h");
      h.appendChild(svg("0 0 8 13", 0, 0, "bk", [["path", { d: "M6.5 1.2L1.6 6.5l4.9 5.3" }]]));
      var av = el("span", "av"); av.appendChild(el("i"));
      h.appendChild(av);
      var t = el("div", "nm"); t.appendChild(el("b", "", o.title || "Relynked")); t.appendChild(el("small", "", o.sub || "Business account"));
      h.appendChild(t);
      var acts = el("span", "acts");
      acts.appendChild(svg("0 0 24 24", 0, 0, "", [["rect", { x: "2.5", y: "6", width: "13", height: "12", rx: "3" }], ["path", { d: "M15.5 10.5l6-3.5v10l-6-3.5" }]]));
      acts.appendChild(svg("0 0 24 24", 0, 0, "", [["path", { d: "M5 3.5h4l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5.5a2 2 0 0 1 2-2z" }]]));
      h.appendChild(acts);
      s.appendChild(h);
      var b = el("div", "wa-b"); s.appendChild(b);
      var i = el("div", "wa-i");
      i.appendChild(svg("0 0 12 12", 0, 0, "plus", [["path", { d: "M6 1v10M1 6h10" }]]));
      var f = el("span", "fld", "Message");
      i.appendChild(f);
      var cam = svg("0 0 24 20", 0, 0, "cam", [["path", { d: "M2 6.5A2.5 2.5 0 0 1 4.5 4h2.2L8.5 1.5h7L17.3 4h2.2A2.5 2.5 0 0 1 22 6.5v9a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 15.5z" }], ["circle", { cx: "12", cy: "10.5", r: "3.8" }]]);
      i.appendChild(cam);
      var go = goBtn(f); i.appendChild(go);
      s.appendChild(i);
      var api = { el: s, body: b, input: f, go: go, sub: t.lastChild };
      api.say = function (side, parts, time) {
        var bb = el("div", "bb" + (side === "out" ? " out" : ""));
        segs(bb, parts);
        bb.appendChild(el("span", "tm", time || "12:41"));
        b.appendChild(bb);
        return bb;
      };
      return api;
    },
    mail: function (o) {
      var s = el("div", "sc");
      var h = el("div", "em-h"); h.appendChild(el("span", "dot")); h.appendChild(el("span", "", "Relynked"));
      s.appendChild(h);
      var b = el("div", "em-b");
      b.appendChild(el("p", "sub", o.subject || ""));
      s.appendChild(b);
      return { el: s, body: b };
    },
    app: function (o) {
      var s = el("div", "sc ap");
      var h = el("div", "ap-h"); h.appendChild(el("span", "orb")); h.appendChild(el("b", "", o.title || "Relynked"));
      s.appendChild(h);
      var b = el("div", "ap-b" + (o.end ? " end" : ""));
      s.appendChild(b);
      var api = { el: s, body: b, head: h };
      if (o.pill) {
        var p = el("div", "pill", o.pill === true ? "Message Remy" : o.pill);
        var t = el("span", "txt"); t.textContent = p.textContent; p.textContent = ""; p.appendChild(t);
        if (o.cam) p.appendChild(el("span", "cam"));
        var sn = el("span", "snd"); p.appendChild(sn);
        s.appendChild(p);
        api.pill = p; api.pillText = t; api.send = sn; api.cam = p.querySelector(".cam");
      }
      if (o.tabs) {
        var tb = el("div", "tabs");
        ["Home", "Chats", "Ask Remy", "Services", "Settings"].forEach(function (n) { tb.appendChild(el("span", n === o.tabs ? "on" : "", n)); });
        s.appendChild(tb);
      }
      api.rb = function (text) { var r = el("div", "rb"); segs(r, text); b.appendChild(r); return r; };
      api.ob = function (text) { var r = el("div", "ob", text); b.appendChild(r); return r; };
      api.card = function () { var c = el("div", "card"); b.appendChild(c); return c; };
      return api;
    }
  };
  function row(card, left, right) {
    var r = el("div", "row");
    var l = typeof left === "string" ? el("span", "", left) : left;
    r.appendChild(l);
    if (right) r.appendChild(right);
    card.appendChild(r);
    return r;
  }
  function ab(cls, text) { return el("span", "ab" + (cls ? " " + cls : ""), text); }
  function tick() { return el("span", "tick", "\u2713"); }
  function field(parent, label, ph) {
    parent.appendChild(el("p", "lab", label));
    var f = el("div", "fld2 ph-l", ph || "");
    parent.appendChild(f);
    return f;
  }
  function typed(f) { f.classList.remove("ph-l"); return f; }

  /* ── The 16 loops: where it comes from, the exact taps, the result. Copy as the app and Remy write it. ───── */
  var SCENES = {
    message_shop: { ms: 5000, steps: ["Copy the shop's code from your email or the Relynked chat", "Open Relynked on WhatsApp, paste the code and send", "Remy says you are now chatting with that shop"], run: function (k) {
      var m = k.screen("mail", { subject: "Your shops for today" });
      m.body.appendChild(el("p", "", "Shops to buy from:"));
      var c1 = el("p", ""); var code = el("span", "code", "ADA5"); c1.appendChild(code); c1.appendChild(document.createTextNode(" Ada Chops")); m.body.appendChild(c1);
      var c2 = el("p", ""); c2.appendChild(el("span", "code", "BYW3")); c2.appendChild(document.createTextNode(" Bayo Wears")); m.body.appendChild(c2);
      code.style.background = "#e7f3ef"; code.style.color = "#0b3d2e"; code.style.fontWeight = "800"; code.style.borderRadius = "4px"; code.style.padding = "0 3px";
      c2.firstChild.style.cssText = code.style.cssText;
      var w = k.screen("wa", { title: "Relynked" });
      w.say("in", ["Hello! This is Relynked's WhatsApp, where many shops chat with their customers. To chat with a shop, send its code like this: code ABC2."], "12:40");
      var pop;
      k.at(0, function () { k.show(m); k.step(0); });
      k.at(400, function () { k.tap(code); code.style.background = "#b7e0cf"; });
      k.at(700, function () { pop = el("span", "pop", "Copy"); pop.style.left = "30px"; pop.style.top = "52px"; m.el.appendChild(pop); });
      k.at(1050, function () { k.tap(pop); });
      k.at(1200, function () { pop.remove(); m.el.appendChild(el("span", "toast", "Copied")); });
      k.at(1650, function () { k.show(w); k.step(1); });
      k.at(1950, function () { k.tap(w.input); });
      k.at(2150, function () { pop = el("span", "pop", "Paste"); pop.style.left = "10px"; pop.style.bottom = "30px"; w.el.appendChild(pop); });
      k.at(2450, function () { k.tap(pop); });
      k.at(2600, function () { pop.remove(); w.input.textContent = "ADA5"; w.input.classList.add("typed"); });
      k.at(2950, function () { k.tap(w.go); });
      k.at(3100, function () { w.input.textContent = "Message"; w.input.classList.remove("typed"); w.say("out", ["ADA5"]); });
      k.at(3550, function () { k.step(2); w.say("in", ["You are now chatting with Ada Chops."]); w.sub.textContent = "Ada Chops"; });
      k.at(3950, function () { w.say("in", ["Good afternoon ma, this is what we have today:\n", { b: "Mains" }, "\n- Jollof Rice: \u20a62,500\n- Fried Rice: \u20a62,500"]); });
    } },

    place_order: { ms: 5000, steps: ["Ask what they have, the price and delivery", "Remy reads your order back with the total", "Reply Yes to place it"], run: function (k) {
      var w = k.screen("wa", { title: "Relynked", sub: "Ada Chops" });
      w.say("in", ["Good afternoon ma, this is what we have today:\n", { b: "Mains" }, "\n- Jollof Rice: \u20a62,500"], "12:41");
      k.at(0, function () { k.show(w); k.step(0); w.input.classList.add("typed"); });
      var t = k.type(200, w.input, "2 jollof, delivery to Yaba", 45);
      k.at(t + 150, function () { k.tap(w.go); });
      k.at(t + 300, function () { k.clear(w.input, "Message"); w.say("out", ["2 jollof, delivery to Yaba"]); });
      k.at(t + 800, function () { k.step(1); w.say("in", ["So that's:\n- 2 plates of Jollof Rice: \u20a65,000\n", { b: "Total: \u20a65,000" }, "\n\nDelivery to Yaba is \u20a61,500. Should I place the order?"]); });
      var t2 = k.type(t + 1600, w.input, "Yes", 90);
      k.at(t2 + 100, function () { k.step(2); k.tap(w.go); });
      k.at(t2 + 250, function () { k.clear(w.input, "Message"); w.say("out", ["Yes"]); });
      k.at(t2 + 700, function () { w.say("in", ["Thank you ma, your order is placed."]); });
    } },

    voice_photo: { ms: 4700, steps: ["Hold the microphone, talk, then let go", "Tap the camera and pick a photo", "Ask: Do you have this?"], run: function (k) {
      var w = k.screen("wa", { title: "Relynked", sub: "Bayo Wears" });
      var rec;
      k.at(0, function () { k.show(w); k.step(0); });
      k.at(300, function () { k.tap(w.go); rec = el("div", "rec"); rec.appendChild(el("i")); rec.appendChild(el("span", "", "0:01")); w.el.appendChild(rec); });
      k.at(800, function () { if (rec) rec.lastChild.textContent = "0:02"; });
      k.at(1300, function () { if (rec) rec.lastChild.textContent = "0:03"; });
      k.at(1600, function () {
        if (rec) rec.remove();
        var v = el("div", "bb out voice"); v.appendChild(el("span", "pl")); var wv = el("span", "wv"); [4, 7, 5, 9, 6, 3, 8, 5, 7, 4, 6, 3].forEach(function (h) { var i = el("i"); i.style.height = h + "px"; wv.appendChild(i); }); v.appendChild(wv); v.appendChild(el("span", "tm", "0:03"));
        w.body.appendChild(v);
      });
      k.at(2000, function () { w.say("in", ["Yes sir, we have it in black and brown."]); });
      k.at(2500, function () { k.step(1); k.tap(w.el.querySelector(".cam")); });
      k.at(2800, function () { var p = el("div", "bb out pic"); p.appendChild(el("div", "img")); w.body.appendChild(p); });
      k.at(3150, function () { k.step(2); w.say("out", ["Do you have this?"]); });
      k.at(3650, function () { w.say("in", ["Yes sir, it is \u20a618,000. Should I add it?"]); });
    } },

    change_mind: { ms: 5000, steps: ["After you order, say what to change", "Remy reads the new order back", "Reply Yes"], run: function (k) {
      var w = k.screen("wa", { title: "Relynked", sub: "Ada Chops" });
      w.say("in", ["Thank you ma, your order is placed."], "12:43");
      k.at(0, function () { k.show(w); k.step(0); });
      var t = k.type(250, w.input, "Please add 1 Coke", 50);
      k.at(t + 120, function () { k.tap(w.go); });
      k.at(t + 250, function () { k.clear(w.input, "Message"); w.say("out", ["Please add 1 Coke"]); });
      k.at(t + 750, function () { k.step(1); w.say("in", ["So that's:\n- 2 plates of Jollof Rice: \u20a65,000\n- 1 can of Coke: \u20a6600\n", { b: "Total: \u20a65,600" }, "\n\nShould I change the order?"]); });
      var t2 = k.type(t + 1550, w.input, "Yes", 90);
      k.at(t2 + 100, function () { k.step(2); k.tap(w.go); });
      k.at(t2 + 250, function () { k.clear(w.input, "Message"); w.say("out", ["Yes"]); });
      k.at(t2 + 700, function () { w.say("in", ["Done ma, I have added 1 can of Coke. Your total is now \u20a65,600."]); });
    } }
  };

  refreshBtn.addEventListener("click", load);
  window.addEventListener("online", load);
  start();
})();
