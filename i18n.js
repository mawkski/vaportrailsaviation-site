/* Vapor Trails Aviation — language switcher.
   English in the HTML is the default. Strings live in i18n.json.
   The company name, personal names, phone numbers, email addresses,
   and URLs are never translated. */
(function () {
  var STORE = "vta-lang";
  var LANGS = [
    { id: "en", html: "en", label: "English", flag: "us" },
    { id: "es", html: "es", label: "Español", flag: "es" },
    { id: "pt", html: "pt-BR", label: "Português (Brasil)", flag: "br" },
    { id: "fr", html: "fr", label: "Français", flag: "fr" },
    { id: "de", html: "de", label: "Deutsch", flag: "de" },
    { id: "it", html: "it", label: "Italiano", flag: "it" },
    { id: "ru", html: "ru", label: "Русский", flag: "ru" },
    { id: "ar", html: "ar", label: "العربية", flag: "sa", dir: "rtl" },
    { id: "zh", html: "zh-Hans", label: "简体中文", flag: "cn" },
    { id: "ja", html: "ja", label: "日本語", flag: "jp" }
  ];
  var FONTS = {
    ar: "https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;600&family=Noto+Sans+Arabic:wght@300;400;500&display=swap",
    zh: "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500&family=Noto+Serif+SC:wght@400;500&display=swap",
    ja: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500&family=Noto+Serif+JP:wght@400;500&display=swap"
  };
  var FLAGS = {
    us: flag('<rect width="60" height="40" fill="#bf0a30"/><rect y="3.08" width="60" height="3.08" fill="#fff"/><rect y="9.23" width="60" height="3.08" fill="#fff"/><rect y="15.38" width="60" height="3.08" fill="#fff"/><rect y="21.54" width="60" height="3.08" fill="#fff"/><rect y="27.69" width="60" height="3.08" fill="#fff"/><rect y="33.85" width="60" height="3.08" fill="#fff"/><rect width="26" height="21.54" fill="#002868"/>'),
    es: flag('<rect width="60" height="40" fill="#aa151b"/><rect y="10" width="60" height="20" fill="#f1bf00"/>'),
    br: flag('<rect width="60" height="40" fill="#009b3a"/><polygon points="30,4 54,20 30,36 6,20" fill="#ffdf00"/><circle cx="30" cy="20" r="8" fill="#002776"/><path d="M22.5 21.5c3.2 2.4 11 2.6 16-1" stroke="#fff" stroke-width="1.3" fill="none"/>'),
    fr: flag('<rect width="20" height="40" fill="#0055a4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#ef4135"/>'),
    de: flag('<rect width="60" height="13.34" fill="#000"/><rect y="13.33" width="60" height="13.34" fill="#dd0000"/><rect y="26.66" width="60" height="13.34" fill="#ffce00"/>'),
    it: flag('<rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#ce2b37"/>'),
    ru: flag('<rect width="60" height="13.34" fill="#fff"/><rect y="13.33" width="60" height="13.34" fill="#0039a6"/><rect y="26.66" width="60" height="13.34" fill="#d52b1e"/>'),
    sa: flag('<rect width="60" height="40" fill="#006c35"/><path fill="#fff" d="M13 18.2h28l8 1.8-8 1.8H13c-2.2 0-3.4-1.8-3.4-1.8s1.2-1.8 3.4-1.8z"/><rect x="9" y="15.6" width="4.2" height="8.4" fill="#fff"/><rect x="7.6" y="14.4" width="7" height="2.1" fill="#fff"/>'),
    cn: flag('<rect width="60" height="40" fill="#de2910"/><polygon fill="#ffde00" points="12,4 13.9,9.7 19.8,9.7 15,13.2 16.9,19 12,15.5 7.1,19 9,13.2 4.2,9.7 10.1,9.7"/><polygon fill="#ffde00" points="22,6.2 22.6,8 24.5,8 23,9.1 23.6,10.9 22,9.8 20.4,10.9 21,9.1 19.5,8 21.4,8"/><polygon fill="#ffde00" points="26,10.2 26.6,12 28.5,12 27,13.1 27.6,14.9 26,13.8 24.4,14.9 25,13.1 23.5,12 25.4,12"/><polygon fill="#ffde00" points="26,16.2 26.6,18 28.5,18 27,19.1 27.6,20.9 26,19.8 24.4,20.9 25,19.1 23.5,18 25.4,18"/><polygon fill="#ffde00" points="22,20.2 22.6,22 24.5,22 23,23.1 23.6,24.9 22,23.8 20.4,24.9 21,23.1 19.5,22 21.4,22"/>'),
    jp: flag('<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="11" fill="#bc002d"/>')
  };

  function flag(body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" aria-hidden="true" focusable="false">' + body + "</svg>";
  }

  var STR = null;
  var current = "en";
  var root = document.getElementById("lang");
  var btn = document.getElementById("lang-btn");
  var menu = document.getElementById("lang-menu");
  var flagEl = document.getElementById("lang-flag");
  if (!root || !btn || !menu || !flagEl) return;

  var status = document.createElement("span");
  status.className = "sr";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  root.appendChild(status);

  function byId(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return LANGS[0];
  }
  function norm(code) {
    if (!code) return "";
    code = String(code).toLowerCase().replace("_", "-");
    if (code === "pt-br") return "pt";
    if (code === "zh-cn" || code === "zh-hans") return "zh";
    return code;
  }
  function known(id) {
    return LANGS.some(function (L) { return L.id === id; });
  }
  function tr(id, key) {
    if (!STR || !STR[key]) return null;
    return STR[key][id] || STR[key].en || null;
  }
  function readStore() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }
  function initialLang() {
    var q = "";
    try { q = norm(new URLSearchParams(location.search).get("lang")); } catch (e) {}
    if (known(q)) return q;
    var saved = norm(readStore());
    if (known(saved)) return saved;
    return "en";
  }
  function persist(id, updateUrl) {
    try { localStorage.setItem(STORE, id); } catch (e) {}
    if (!updateUrl) return;
    try {
      var url = new URL(location.href);
      if (id === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", id);
      var next = url.pathname + url.search + url.hash;
      if (next !== location.pathname + location.search + location.hash) history.replaceState(null, "", next);
    } catch (e) {}
  }
  function loadFont(id) {
    var href = FONTS[id];
    var link = document.getElementById("lang-font");
    if (!href) {
      if (link) link.remove();
      return;
    }
    if (!link) {
      link = document.createElement("link");
      link.id = "lang-font";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
  }
  function text(sel, attr, value) {
    if (value == null) return;
    document.querySelectorAll(sel).forEach(function (el) {
      if (attr === "text") el.textContent = value;
      else el.setAttribute(attr, value);
    });
  }
  function apply(id, opts) {
    opts = opts || {};
    if (!known(id)) id = "en";
    current = id;
    var L = byId(id);
    document.documentElement.lang = L.html;
    document.documentElement.dir = L.dir || "ltr";
    loadFont(id);
    if (STR) {
      document.querySelectorAll("[data-i18n]").forEach(function (el) {
        var v = tr(id, el.getAttribute("data-i18n"));
        if (v != null) el.textContent = v;
      });
      var statusEl = document.getElementById("form-status");
      if (statusEl && !statusEl.getAttribute("data-i18n")) statusEl.textContent = "";
      document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
        var v = tr(id, el.getAttribute("data-i18n-placeholder"));
        if (v != null) el.setAttribute("placeholder", v);
      });
      document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
        var v = tr(id, el.getAttribute("data-i18n-aria"));
        if (v != null) el.setAttribute("aria-label", v);
      });
      document.querySelectorAll("[data-i18n-content]").forEach(function (el) {
        var v = tr(id, el.getAttribute("data-i18n-content"));
        if (v != null) el.setAttribute("content", v);
      });
      text(".brand img", "alt", tr(id, "logo.alt"));
      text(".gal figure:nth-child(1) img", "alt", tr(id, "gal.alt1"));
      text(".gal figure:nth-child(2) img", "alt", tr(id, "gal.alt2"));
      text(".gal figure:nth-child(1) figcaption", "text", tr(id, "gal.cap1"));
      text(".gal figure:nth-child(2) figcaption", "text", tr(id, "gal.cap2"));
      var title = tr(id, "meta.title");
      if (title) document.title = title;
    }
    flagEl.innerHTML = FLAGS[L.flag];
    var langName = tr(id, "lang.label") || "Language";
    btn.setAttribute("aria-label", langName + ": " + L.label);
    menu.setAttribute("aria-label", langName);
    menu.querySelectorAll('[role="option"]').forEach(function (opt) {
      var on = opt.getAttribute("data-lang") === id;
      opt.setAttribute("aria-selected", on ? "true" : "false");
      opt.tabIndex = on ? 0 : -1;
    });
    persist(id, !!opts.updateUrl);
    var waited = document.documentElement.classList.contains("i18n-wait");
    if (waited) {
      document.querySelectorAll(".rv").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      });
    }
    document.documentElement.classList.remove("i18n-wait");
    if (opts.announce) status.textContent = L.label;
  }
  function setOpen(open, focusMenu) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    menu.hidden = !open;
    if (!open) return;
    var links = document.getElementById("links");
    if (links) links.classList.remove("open");
    if (focusMenu) {
      var sel = menu.querySelector('[aria-selected="true"]') || menu.querySelector('[role="option"]');
      if (sel) sel.focus();
    }
  }
  function choose(id, focusBtn) {
    queued = id;
    apply(id, { announce: true, updateUrl: true });
    setOpen(false);
    if (focusBtn) btn.focus();
  }

  menu.innerHTML = "";
  LANGS.forEach(function (L) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "option");
    b.setAttribute("lang", L.html);
    b.setAttribute("data-lang", L.id);
    b.innerHTML = '<span class="lf" aria-hidden="true">' + FLAGS[L.flag] + '</span><span class="ln"></span><svg class="lang-check" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.2 6.3 4.6 8.7 9.8 3.3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
    b.querySelector(".ln").textContent = L.label;
    b.addEventListener("click", function (e) { choose(L.id, e.detail === 0); });
    menu.appendChild(b);
  });

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(menu.hidden, e.detail === 0);
  });
  btn.addEventListener("keydown", function (e) {
    if (!menu.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true, true);
    }
  });
  document.addEventListener("click", function (e) {
    if (!root.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (menu.hidden) return;
    var opts = Array.prototype.slice.call(menu.querySelectorAll('[role="option"]'));
    var i = opts.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      btn.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      (opts[i + 1] || opts[0]).focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      (opts[i - 1] || opts[opts.length - 1]).focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      opts[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      opts[opts.length - 1].focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  });
  var burger = document.querySelector(".burger");
  if (burger) burger.addEventListener("click", function () { setOpen(false); });

  var INQUIRY_ENDPOINT = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ? "http://127.0.0.1:4311/api/inquiries"
    : "https://vta-inquiries.apps.grok.bot/api/inquiries";
  function setStatus(kind, key, fallback) {
    var el = document.getElementById("form-status");
    if (!el) return;
    el.className = "note form-status" + (kind ? " " + kind : "");
    el.setAttribute("data-i18n", key);
    el.textContent = tr(current, key) || fallback;
  }
  var inquiryForm = document.getElementById("inquiry-form");
  if (inquiryForm) {
    inquiryForm.addEventListener("input", function () {
      var el = document.getElementById("form-status");
      if (!el || !el.getAttribute("data-i18n") || el.getAttribute("data-i18n") === "form.sending") return;
      el.className = "note form-status";
      el.removeAttribute("data-i18n");
      el.textContent = "";
    });
  }
  window.vtaSubmit = function (e) {
    e.preventDefault();
    var f = e.target;
    var btn = f.querySelector('button[type="submit"]');
    var payload = {
      name: (f.name.value || "").trim(),
      company: (f.company.value || "").trim(),
      email: (f.email.value || "").trim(),
      phone: (f.phone.value || "").trim(),
      inquiryType: f.inquiryType.value,
      message: (f.message.value || "").trim(),
      website: (f.website && f.website.value) || ""
    };
    if (!payload.name || !payload.email || !payload.message) {
      setStatus("err", "form.error", "We could not send your inquiry. Please try again or email us directly.");
      return false;
    }
    if (btn) btn.disabled = true;
    setStatus("", "form.sending", "Sending…");
    fetch(INQUIRY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (data) { return { ok: r.ok && data && data.ok, status: r.status }; }).catch(function () {
        return { ok: r.ok, status: r.status };
      });
    }).then(function (result) {
      if (!result.ok) throw new Error("send");
      f.reset();
      setStatus("ok", "form.success", "Thank you. Your inquiry has been received.");
    }).catch(function () {
      setStatus("err", "form.error", "We could not send your inquiry. Please try again or email us directly.");
    }).then(function () {
      if (btn) btn.disabled = false;
    });
    return false;
  };

  var queued = initialLang();
  fetch("i18n.json")
    .then(function (r) { if (!r.ok) throw new Error("i18n"); return r.json(); })
    .then(function (data) {
      STR = data;
      apply(queued, { announce: false, updateUrl: false });
    })
    .catch(function () {
      document.documentElement.lang = "en";
      document.documentElement.dir = "ltr";
      document.documentElement.classList.remove("i18n-wait");
    });
})();
