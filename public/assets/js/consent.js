/* Lara San Cristóbal consent manager. Site-specific copy of the Koncept 62 shared
   consent.js (tools/consent.js), extended for: English/Spanish (from <html lang>),
   and the Taggbox Instagram feed, which loads only after Accept together with Clarity.
   Extra data attribute: data-privacy-es (Spanish privacy policy URL).

   Original header:
   Koncept 62 shared consent manager (Microsoft Clarity only).
   Nothing loads until Accept. Decline is equal in prominence. A footer link
   <a href="#cookie-settings" data-cookie-settings> reopens the choice.
   Config via data attributes on the <script> tag:
     data-clarity   Clarity project ID (required)
     data-key       storage key, e.g. "ek-consent"
     data-privacy   privacy policy URL (default /privacy-policy/)
     data-bg / data-fg / data-accent   banner colours
   Consent signal: Clarity Consent API v2 (required for EEA/UK/CH). */
(function () {
  var me = document.currentScript;
  var CLARITY_ID = me.getAttribute("data-clarity");
  var KEY = me.getAttribute("data-key") || "k62-consent";
  var ES = (document.documentElement.lang || "en").slice(0, 2) === "es";
  var PRIVACY = (ES && me.getAttribute("data-privacy-es")) || me.getAttribute("data-privacy") || "/privacy-policy/";
  var T = ES
    ? { label: "Opciones de cookies", text: "Usamos Microsoft Clarity para ver cómo se usa el sitio y Taggbox para mostrar nuestro feed de Instagram. Ambos usan cookies y solo se activan si aceptas.", policy: "Aviso de privacidad", decline: "Rechazar", accept: "Aceptar" }
    : { label: "Cookie choices", text: "We use Microsoft Clarity to see how visitors use the site, and Taggbox to show our Instagram feed. Both use cookies and only run if you accept.", policy: "Privacy policy", decline: "Decline", accept: "Accept" };
  var BG = me.getAttribute("data-bg") || "#fff";
  var FG = me.getAttribute("data-fg") || "#222";
  var ACC = me.getAttribute("data-accent") || "#222";
  var MAX_AGE = 60 * 60 * 24 * 365;
  var banner;

  function readCookie(n) { var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; }
  function writeCookie(n, v, age) { document.cookie = n + "=" + encodeURIComponent(v) + "; Max-Age=" + age + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : ""); }
  function valid(r) { return r && (r.status === "accepted" || r.status === "declined") && !(r.exp && Date.now() > r.exp); }
  function get() {
    var raw = readCookie(KEY), r = null;
    try { if (raw) r = JSON.parse(raw); else r = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    return valid(r) ? r : null;
  }
  function save(status) {
    var rec = { status: status, ts: new Date().toISOString(), exp: Date.now() + MAX_AGE * 1000, v: 1 }, j = JSON.stringify(rec);
    writeCookie(KEY, j, MAX_AGE);
    if (!readCookie(KEY)) { try { localStorage.setItem(KEY, j); } catch (e) {} }
    return rec;
  }
  function clearClarityCookies() {
    var host = location.hostname.replace(/^www\./, "");
    ["_clck", "_clsk", "CLID", "ANONCHK", "MR", "MUID", "SM"].forEach(function (n) {
      [location.hostname, "." + host, host].forEach(function (d) {
        document.cookie = n + "=; Max-Age=0; Path=/; Domain=" + d;
      });
      document.cookie = n + "=; Max-Age=0; Path=/";
    });
  }
  function loadClarity() {
    if (!CLARITY_ID) return;
    if (!window.__clarityLoaded) {
      window.__clarityLoaded = true;
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      var s = document.createElement("script"); s.async = true; s.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
      document.head.appendChild(s);
    }
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }
  function loadTaggbox() {
    var wraps = document.querySelectorAll("[data-taggbox-wrap]");
    if (!wraps.length) return;
    wraps.forEach(function (el) { el.hidden = false; });
    if (window.__taggboxLoaded) return;
    window.__taggboxLoaded = true;
    var s = document.createElement("script"); s.async = true; s.src = "https://widget.taggbox.com/embed.min.js";
    document.head.appendChild(s);
  }
  function withdraw() {
    if (window.__clarityLoaded && window.clarity) window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    clearClarityCookies();
    document.querySelectorAll("[data-taggbox-wrap]").forEach(function (el) { el.hidden = true; });
  }
  function hide() { if (banner) banner.style.display = "none"; }
  function show() { build(); banner.style.display = "flex"; var b = banner.querySelector("button"); if (b) b.focus(); }
  function build() {
    if (banner) return;
    banner = document.createElement("div");
    banner.setAttribute("role", "dialog"); banner.setAttribute("aria-label", T.label);
    banner.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9999;display:none;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;padding:16px 24px;background:" + BG + ";color:" + FG + ";font:15px/1.5 system-ui,sans-serif;box-shadow:0 -2px 12px rgba(0,0,0,.18)";
    var p = document.createElement("p"); p.style.cssText = "margin:0;flex:1 1 320px;max-width:60ch";
    p.innerHTML = T.text + ' <a href="' + PRIVACY + '" style="color:inherit;text-decoration:underline">' + T.policy + '</a>.';
    var row = document.createElement("div"); row.style.cssText = "display:flex;gap:12px";
    function btn(label, fn) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.style.cssText = "font:inherit;font-weight:600;padding:10px 22px;border-radius:4px;cursor:pointer;border:2px solid " + ACC + ";background:" + ACC + ";color:" + BG;
      b.addEventListener("click", fn); return b;
    }
    row.appendChild(btn(T.decline, function () { var was = (get() || {}).status === "accepted"; save("declined"); if (was || window.__clarityLoaded || window.__taggboxLoaded) withdraw(); hide(); }));
    row.appendChild(btn(T.accept, function () { save("accepted"); loadClarity(); loadTaggbox(); hide(); }));
    banner.appendChild(p); banner.appendChild(row); document.body.appendChild(banner);
  }
  function init() {
    var c = get();
    if (c && c.status === "accepted") { loadClarity(); loadTaggbox(); } else if (!c) show();
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-cookie-settings]");
      if (a) { e.preventDefault(); show(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
