/* سرصفحه، منو و پانویس مشترک همهٔ صفحه‌ها */
(function () {
  "use strict";
  var S = window.SITE || {};
  // سه مسیر اصلی پورتال اول می‌آیند
  var NAV = [
    ["index.html", "خانه"],
    ["achievements.html", "دستاوردها"],
    ["challenges.html", "ثبت ایده‌های فناورانه"],
    ["contests.html", "مسابقات فناورانه"],
    ["news.html", "اخبار"],
    ["fuel.html", "راهنمای سوخت"],
    ["safety.html", "ایمنی و آموزش"],
    ["events.html", "رویدادها"],
    ["contact.html", "ارتباط با ما"]
  ];
  // فعلاً پنهان از منو (برای نمایش دوباره، از این فهرست حذف شوند)
  var HIDDEN = ["news.html", "fuel.html", "safety.html", "events.html"];
  NAV = NAV.filter(function (n) { return HIDDEN.indexOf(n[0]) < 0; });
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (here === "idea.html") here = "challenges.html";
  if (here === "contest.html") here = "contests.html";

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  if (S.PREVIEW) {
    document.body.insertBefore(el("div", { "class": "preview-bar", role: "note" },
      "نسخهٔ پیش‌نمایش — بخش‌هایی که برچسب «نمونه» دارند، پیش از انتشار عمومی با محتوای رسمی جایگزین می‌شوند."), document.body.firstChild);
  }

  var hdr = document.getElementById("site-header");
  if (hdr) {
    hdr.className = "site-header";
    var w = el("div", { "class": "wrap" });
    var brand = el("a", { "class": "brand", href: "index.html" });
    brand.appendChild(el("img", { id: "brand-logo", src: "assets/img/logo-ilam-180.png", alt: "نشان روابط عمومی شرکت ملی پخش فرآورده‌های نفتی ایران، منطقه ایلام", width: "52", height: "52" }));
    var bt = el("span", { "class": "brand__text" });
    bt.appendChild(el("span", { "class": "brand__org" }, S.ORG || ""));
    bt.appendChild(el("span", { "class": "brand__unit" }, S.UNIT || ""));
    brand.appendChild(bt);
    var toggle = el("button", { "class": "nav-toggle", type: "button", "aria-expanded": "false", "aria-controls": "site-nav" }, "منو");
    var nav = el("nav", { "class": "nav", id: "site-nav", "aria-label": "منوی اصلی" });
    NAV.forEach(function (n, i) {
      var a = el("a", { href: n[0], style: "--i:" + i }, n[1]);
      if (n[0] === here) a.setAttribute("aria-current", "page");
      if (i >= 1 && i <= 3) a.className = "nav__main";
      nav.appendChild(a);
    });
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "بستن" : "منو";
    });
    w.appendChild(brand); w.appendChild(toggle); w.appendChild(nav);
    hdr.appendChild(w);
  }

  var ftr = document.getElementById("site-footer");
  if (ftr) {
    ftr.className = "site-footer";
    var fw = el("div", { "class": "wrap" });
    var c1 = el("div");
    c1.appendChild(el("h4", null, "روابط عمومی منطقه ایلام"));
    c1.appendChild(el("p", null, "پورتال روابط عمومی شرکت ملی پخش فرآورده‌های نفتی ایران در استان ایلام: دستاوردها، ایده‌های فناورانه، مسابقات و اطلاع‌رسانی."));
    var c2 = el("div"); c2.appendChild(el("h4", null, "بخش‌ها"));
    var ul = el("ul");
    NAV.concat([["staff.html", "کارکنان"], ["admin.html", "ورود مدیران"]]).forEach(function (n) {
      var li = el("li"); li.appendChild(el("a", { href: n[0] }, n[1])); ul.appendChild(li);
    });
    c2.appendChild(ul);
    var c3 = el("div"); c3.appendChild(el("h4", null, "شماره‌های اضطراری"));
    var ul2 = el("ul");
    [["آتش‌نشانی", "۱۲۵", "125"], ["اورژانس", "۱۱۵", "115"], ["اورژانس گاز", "۱۹۴", "194"]].forEach(function (p) {
      var li = el("li"), a = el("a", { href: "tel:" + p[2] }, p[0] + ": ");
      a.appendChild(el("b", null, p[1])); li.appendChild(a); ul2.appendChild(li);
    });
    c3.appendChild(ul2);
    fw.appendChild(c1); fw.appendChild(c2); fw.appendChild(c3);
    ftr.appendChild(fw);
    ftr.appendChild(el("div", { "class": "site-footer__bottom" }, "روابط عمومی شرکت ملی پخش فرآورده‌های نفتی ایران — منطقه ایلام"));
  }

  // «خانه» و نشان سربرگ همیشه صفحهٔ ابتدایی (نشان و بخش‌ها) را از نو نشان می‌دهند
  document.addEventListener("click", function (e) {
    if (e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest('a[href="index.html"]');
    if (a) { try { sessionStorage.removeItem("portal_intro_seen"); } catch (err) { /* ignore */ } }
  });

  function fa(n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); }
  function post(url, payload) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow", cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); });
  }

  window.UI = {
    el: el, fa: fa,
    badge: function (text, kind) { return el("span", { "class": "badge" + (kind ? " badge--" + kind : "") }, text); },
    sample: function () { return el("span", { "class": "badge badge--sample" }, "نمونه"); },
    // درخواست به سرور پورتال؛ برای آزمایش محلی می‌توان window.PORTAL_API را جایگزین کرد
    api: function (payload) {
      if (window.PORTAL_API) return window.PORTAL_API(payload);
      if (!S.PORTAL_ENDPOINT) return Promise.reject(new Error("NO_ENDPOINT"));
      return post(S.PORTAL_ENDPOINT, payload);
    },
    live: function () { return !!(window.PORTAL_API || S.PORTAL_ENDPOINT); },
    post: post
  };
})();
