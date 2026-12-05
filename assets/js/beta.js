/* relynked.com/beta: tester onboarding (founder, 17 Nov 2026). Reads /api/beta/settings only to know whether sign up
   is open, and posts /api/beta/apply, both through this site's Pages Functions (functions/api/beta), so nothing here
   talks to another site. No quiz: the testing partner recruits and trains the testers.
   THE INVITE WORD (19 Nov 2026): the link the testing partner sends is /beta?k=WORD. The word is read from the
   address and sent with the form, so the tester types nothing. With no word the page still shows, with one line
   asking them to open their link, and no form. The server decides whether the word is right. */
/* THE BUSINESS DOOR (founder, 2 Dec 2026): nobody just opens the app and starts. Without a link word the page leads
   with a business application (#business): a few questions, then we review it and reply by email and WhatsApp. Since
   Dec 2026 the short form (founder approved, about a minute): name, WhatsApp, email, business name, what they sell,
   messages a day, one optional link, the agreement (API 0646). It
   posts /api/beta/business-apply through the same Pages Function proxy. With ?k=WORD the tester form shows as before,
   and the business door is hidden unless the address asks for #business. ?demo=1 never calls the API: it shows the
   thanks screen, for trying the page on a preview. */
(function () {
  "use strict";
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = { get: function () { return null; } }; }
  var invite = params.get("k") || "";
  var invited = /^[A-Za-z0-9]{8,40}$/.test(invite);
  var demo = params.get("demo") === "1";
  var wantsBusiness = window.location.hash === "#business";

  // SEARCH (founder, 2 Dec 2026): /beta is indexed, but a tester link (?k=) or a demo (?demo=1) never is. The page's
  // canonical link and its OG address are fixed at relynked.com/beta in the HTML and never touched here, so no tester
  // word can reach them; these pages also say noindex.
  if (invite || params.get("demo") !== null) {
    var robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
  }

  var testerDoor = document.getElementById("tester-door");
  var businessDoor = document.getElementById("business-door");
  if (invited && !wantsBusiness) {
    businessDoor.hidden = true;
    testerDoor.hidden = false;
    document.title = "Tester onboarding · Relynked";
    tester();
  } else {
    business();
    if (wantsBusiness) {
      // THE OPEN BETA (founder, 5 Dec 2026): the page leads with Start now (beta.relynked.com); the form is the fallback,
      // folded away, for when the app says "Apply first" (its button links here, to #business). Opened for that link.
      var fallback = document.getElementById("bz-fallback");
      if (fallback) fallback.open = true;
      var target = document.getElementById("business");
      if (target) window.requestAnimationFrame(function () { target.scrollIntoView(); });
    }
  }

  /* ---------------------------------------------------------------- the business door */
  function business() {
    var started = Date.now();
    var form = document.getElementById("biz-form");
    var done = document.getElementById("biz-done");
    var status = document.getElementById("bz-biz-status");
    var send = document.getElementById("bz-biz-send");

    var otherWrap = document.getElementById("bz-type-other-wrap");
    var other = document.getElementById("bz-businessTypeOther");
    form.querySelectorAll('input[name="businessType"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var isOther = valueOf("businessType") === "other";
        otherWrap.hidden = !isOther;
        other.required = isOther;
      });
    });

    function valueOf(name) {
      var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]:not([type=radio]):not([type=checkbox])');
      return el ? el.value.trim() : "";
    }
    /* A Nigerian WhatsApp number in any of the ways people write it: 0803 123 4567, 803 123 4567, +234 803 123 4567,
       2348031234567, with spaces or dashes. Answers +2348031234567, or "" when it is not one. Pure. */
    function nigerianNumber(raw) {
      var t = String(raw || "").replace(/[\s\-().]/g, "");
      if (!/^\+?\d+$/.test(t)) return "";
      var d = t.replace(/^\+/, "");
      if (/^234\d{10}$/.test(d)) d = d.slice(3);
      else if (/^0\d{10}$/.test(d)) d = d.slice(1);
      else if (!/^\d{10}$/.test(d)) return "";
      return /^[789]\d{9}$/.test(d) ? "+234" + d : "";
    }

    /* ------------------------------------------------ the one link (founder, Dec 2026; API 0646)
       "Your Instagram, TikTok or website link", optional: an @name or a link, one box. The server finds the platform
       and checks it again (beta/business-application.ts cleanLink, cleanSocialHandle); this is the same rule, so the
       person sees it before sending. */
    var SOCIAL_DOMAINS = { instagram: ["instagram.com", "instagr.am"], tiktok: ["tiktok.com"], facebook: ["facebook.com", "fb.com", "fb.me"], x: ["x.com", "twitter.com"] };
    var SOCIAL_NAME = { instagram: /^[A-Za-z0-9._]{1,30}$/, tiktok: /^[A-Za-z0-9._]{2,24}$/, facebook: /^[A-Za-z0-9.]{1,50}$/, x: /^[A-Za-z0-9_]{1,15}$/, other: /^[A-Za-z0-9._-]{1,60}$/ };
    function httpsUrl(t, allowHttp) {
      if (/^http:\/\//i.test(t)) { if (!allowHttp) return null; t = "https://" + t.slice(7); }
      else if (!/^https:\/\//i.test(t)) { if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null; t = "https://" + t; }
      var u;
      try { u = new URL(t); } catch (e) { return null; }
      if (u.protocol !== "https:" || u.username || u.password || u.port || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(u.hostname)) return null;
      return u;
    }
    /* Whether the server will take this handle for this platform. Pure. */
    function socialOk(platform, raw) {
      var t = String(raw || "").trim();
      if (!t || t.length > 120 || /[\s<>"'`\\]/.test(t)) return false;
      if (platform === "website") return !!httpsUrl(t, false);
      var name = SOCIAL_NAME[platform];
      if (!name) return false;
      if (t.charAt(0) === "@") return name.test(t.slice(1));
      var explicit = /^https?:\/\//i.test(t) || t.indexOf("/") >= 0;
      if (platform === "other") {
        if (!explicit && name.test(t) && !/\.[a-z]{2,24}$/i.test(t)) return true;
        return !!httpsUrl(t, false);
      }
      var low = t.toLowerCase();
      var onDomain = SOCIAL_DOMAINS[platform].some(function (d) { return low === d || low.indexOf(d + "/") === 0 || low.indexOf("." + d) >= 0; });
      if (!explicit && !onDomain) return name.test(t);
      var u = httpsUrl(t, true);
      if (!u) return false;
      var host = u.hostname;
      if (!SOCIAL_DOMAINS[platform].some(function (d) { return host === d || host.slice(-(d.length + 1)) === "." + d; })) return false;
      var path = u.pathname.replace(/\/+$/, "");
      if (path.length < 2) return false;
      if (platform === "facebook" && path === "/profile.php") return /^\?id=\d{1,20}$/.test(u.search);
      return true;
    }
    /* Whether the server will take what is in the link box (empty is fine: the link is optional). Pure. */
    function linkOk(raw) {
      var t = String(raw || "").trim();
      if (!t) return true;
      if (t.length > 120 || /[\s<>"'`\\]/.test(t)) return false;
      if (t.charAt(0) === "@") return socialOk("other", t);
      if (!(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) || t.indexOf("/") >= 0 || t.indexOf(".") >= 0)) return socialOk("other", t);
      var u = httpsUrl(t, true);
      if (!u) return false;
      var host = u.hostname, platform = "website";
      ["instagram", "tiktok", "facebook", "x"].forEach(function (p) {
        if (platform === "website" && SOCIAL_DOMAINS[p].some(function (d) { return host === d || host.slice(-(d.length + 1)) === "." + d; })) platform = p;
      });
      // The website rule refuses http; the link box is lighter: http becomes https first (u is https), as on the server.
      return socialOk(platform, platform === "website" ? u.href : t);
    }

    /* The API names a wrong field in snake_case (beta/business-application.ts); the page's ids are camelCase. */
    var SERVER_FIELDS = {
      name: "name", email: "email", whatsapp: "whatsapp", business_name: "businessName", business_type: "businessType",
      business_type_other: "businessTypeOther", messages_per_day: "messagesPerDay", link: "link",
      agree: "agree", agreement_version: "agree"
    };
    function clearErrors() {
      form.querySelectorAll(".err").forEach(function (e) { e.hidden = true; });
      form.querySelectorAll("[aria-invalid]").forEach(function (e) { e.removeAttribute("aria-invalid"); });
      status.textContent = "";
    }
    function fail(field) {
      var err = document.getElementById("bz-" + field + "-err");
      if (err) err.hidden = false;
      var input = form.querySelector('[name="' + field + '"]');
      if (!input) return null;
      if (input.type !== "radio" && input.type !== "checkbox") input.setAttribute("aria-invalid", "true");
      return input;
    }
    function check() {
      var bad = [];
      // In the form's order, so the first one wrong is the first one focused.
      if (valueOf("name").length < 2) bad.push("name");
      if (!nigerianNumber(valueOf("whatsapp"))) bad.push("whatsapp");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(valueOf("email"))) bad.push("email");
      if (valueOf("businessName").length < 2) bad.push("businessName");
      var type = valueOf("businessType");
      if (!type) bad.push("businessType");
      if (type === "other" && valueOf("businessTypeOther").length < 2) bad.push("businessTypeOther");
      if (!valueOf("messagesPerDay")) bad.push("messagesPerDay");
      if (!linkOk(valueOf("link"))) bad.push("link");
      if (!document.getElementById("bz-agree").checked) bad.push("agree");
      return bad;
    }
    /* READY (founder, 3 Dec 2026): the Send button looks grey until every required field is filled and the box ticked.
       It stays focusable with aria-disabled; a tap while not ready shows the errors and focuses the first (below). */
    var hint = document.getElementById("bz-send-hint");
    function showReady() {
      var ready = check().length === 0;
      send.setAttribute("aria-disabled", ready ? "false" : "true");
      hint.hidden = ready;
    }
    form.addEventListener("input", showReady);
    form.addEventListener("change", showReady);
    showReady();

    function thanks() {
      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ block: "center" });
      done.focus({ preventScroll: true });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors();
      var bad = check();
      if (bad.length) {
        var first = null;
        bad.forEach(function (f) { var el = fail(f); if (!first) first = el; });
        status.textContent = "Please check the " + (bad.length === 1 ? "question" : bad.length + " questions") + " marked above.";
        if (first) {
          (first.closest(".f") || first).scrollIntoView({ block: "start" });
          first.focus({ preventScroll: true });
        }
        return;
      }
      // A robot fills the hidden box, or sends in under four seconds (the API's own floor, minFormMs): it sees the same
      // thanks, and nothing is sent.
      if (demo || document.getElementById("bz-website").value || Date.now() - started < 4000) {
        thanks();
        return;
      }
      var type = valueOf("businessType");
      // The short form (founder, Dec 2026; API 0646): nothing else is asked, and the server stores the rest as not asked.
      var body = {
        name: valueOf("name"), email: valueOf("email"), whatsapp: nigerianNumber(valueOf("whatsapp")),
        businessName: valueOf("businessName"), businessType: type, businessTypeOther: type === "other" ? valueOf("businessTypeOther") : "",
        messagesPerDay: valueOf("messagesPerDay"), link: valueOf("link"),
        agree: true, agreementVersion: "2026-12",
        // The API keeps no application without it (routes/beta-business.ts: a number of 4000 or more).
        formMs: Date.now() - started
      };
      send.disabled = true;
      status.textContent = "Sending...";
      fetch("/api/beta/business-apply", { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.status === 200 && res.j.ok) { thanks(); return; }
          send.disabled = false;
          var field = res.status === 400 && typeof res.j.field === "string" ? (Object.prototype.hasOwnProperty.call(SERVER_FIELDS, res.j.field) ? SERVER_FIELDS[res.j.field] : res.j.field) : "";
          if (field && document.getElementById("bz-" + field + "-err")) {
            var el = fail(field);
            status.textContent = "Please check the question marked above.";
            if (el) el.focus();
          } else if (res.status === 429) {
            var said = typeof res.j.message === "string" ? res.j.message.slice(0, 200) : "";
            status.textContent = said || "Too many applications right now. Please try again later.";
          } else {
            status.textContent = "We could not send it just now. Please try again in a moment.";
          }
        })
        .catch(function () {
          send.disabled = false;
          status.textContent = "No connection. Please check your data and try again.";
        });
    });
  }

  /* ---------------------------------------------------------------- the tester form (unchanged) */
  function tester() {
  var started = Date.now();
  var form = document.getElementById("beta-form");
  var done = document.getElementById("done");
  var status = document.getElementById("status");
  var send = document.getElementById("send");

  function closed() {
    form.hidden = true;
    document.getElementById("closed-note").hidden = false;
  }
  fetch("/api/beta/settings", { headers: { accept: "application/json" } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.settings && j.settings.open === false) closed(); })
    .catch(function () {});

  /* A business owner says what kind. */
  var kindWrap = document.getElementById("kind-wrap");
  var kind = document.getElementById("businessKind");
  form.querySelectorAll('input[name="ranBusiness"]').forEach(function (r) {
    r.addEventListener("change", function () {
      var yes = form.querySelector('input[name="ranBusiness"]:checked').value === "yes";
      kindWrap.hidden = !yes;
      kind.required = yes;
    });
  });

  /* Errors: one line under the field, the field marked, the first one focused. */
  var FIELDS = {
    name: "name", email: "email", phone: "phone", city: "city", phone_type: "phoneType",
    ran_business: "ranBusiness", business_kind: "businessKind", pidgin_comfort: "pidginComfort", languages: "otherLanguages", consent: "consent"
  };
  function clearErrors() {
    form.querySelectorAll(".err").forEach(function (e) { e.hidden = true; });
    form.querySelectorAll("[aria-invalid]").forEach(function (e) { e.removeAttribute("aria-invalid"); });
    status.textContent = "";
  }
  function fail(field) {
    var err = document.getElementById(field + "-err");
    if (err) err.hidden = false;
    var input = form.querySelector('[name="' + (FIELDS[field] || field) + '"]');
    if (input) {
      if (input.type !== "radio" && input.type !== "checkbox") input.setAttribute("aria-invalid", "true");
      return input;
    }
    return null;
  }
  function valueOf(name) {
    var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]:not([type=radio]):not([type=checkbox])');
    return el ? el.value.trim() : "";
  }
  function check() {
    var bad = [];
    if (valueOf("name").length < 2) bad.push("name");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(valueOf("email"))) bad.push("email");
    var digits = valueOf("phone").replace(/[^\d]/g, "");
    if (digits.length < 10 || digits.length > 15) bad.push("phone");
    if (!valueOf("phoneType")) bad.push("phone_type");
    if (valueOf("city").length < 2) bad.push("city");
    var ran = valueOf("ranBusiness");
    if (!ran) bad.push("ran_business");
    if (ran === "yes" && valueOf("businessKind").length < 2) bad.push("business_kind");
    if (!valueOf("pidginComfort")) bad.push("pidgin_comfort");
    if (!document.getElementById("consent").checked) bad.push("consent");
    return bad;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    var bad = check();
    if (bad.length) {
      var first = null;
      bad.forEach(function (f) { var el = fail(f); if (!first) first = el; });
      status.textContent = "Please check the " + (bad.length === 1 ? "field" : bad.length + " fields") + " marked above.";
      if (first) first.focus();
      return;
    }
    var body = {
      name: valueOf("name"), email: valueOf("email"), phone: valueOf("phone"), city: valueOf("city"),
      phoneType: valueOf("phoneType"), ranBusiness: valueOf("ranBusiness"),
      businessKind: valueOf("ranBusiness") === "yes" ? valueOf("businessKind") : "", pidginComfort: valueOf("pidginComfort"),
      otherLanguages: Array.prototype.map.call(form.querySelectorAll('[name="otherLanguages"]:checked'), function (c) { return c.value; }),
      consent: true, website: document.getElementById("website").value, formMs: Date.now() - started, k: invite
    };
    send.disabled = true;
    status.textContent = "Sending...";
    fetch("/api/beta/apply", { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.j.ok) {
          // ONE ANSWER FOR EVERYONE (founder, 29 Nov 2026, after the security review): the page never says whether an
          // email or number is known. With the right word the server emails the address typed what applies to it.
          form.hidden = true;
          done.hidden = false;
          done.focus();
          return;
        }
        send.disabled = false;
        if (res.status === 400 && res.j.field) {
          var el = fail(res.j.field);
          status.textContent = "Please check the field marked above.";
          if (el) el.focus();
        } else if (res.status === 409) {
          closed();
        } else if (res.status === 429) {
          var said = typeof res.j.message === "string" ? res.j.message.slice(0, 200) : "";
          status.textContent = said || "Too many people are signing up right now. Please try again later.";
        } else {
          status.textContent = "We could not send it just now. Please try again in a moment.";
        }
      })
      .catch(function () {
        send.disabled = false;
        status.textContent = "No connection. Please check your data and try again.";
      });
  });
  }
})();
