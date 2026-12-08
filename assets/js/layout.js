/* سرصفحه، منو و پانویس مشترک همهٔ صفحه‌ها + ابزارهای کوچک */
(function () {
  "use strict";
  var S = window.SITE || {};
  var NAV = [
    ["index.html", "خانه"],
    ["news.html", "اخبار و اطلاعیه‌ها"],
    ["contests.html", "مسابقه‌ها"],
    ["safety.html", "ایمنی زمستانی"],
    ["contact.html", "ارتباط با ما"]
  ];
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  // نوار پیش‌نمایش
  if (S.PREVIEW) {
    var bar = el("div", { "class": "preview-bar", role: "note" },
      "نسخهٔ پیش‌نمایش — بخش‌هایی که برچسب «نمونه» دارند، پیش از انتشار عمومی با محتوای رسمی جایگزین می‌شوند.");
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // سرصفحه
  var hdr = document.getElementById("site-header");
  if (hdr) {
    hdr.className = "site-header";
    var w = el("div", { "class": "wrap" });
    var brand = el("a", { "class": "brand", href: "index.html" });
    brand.appendChild(el("img", { src: "assets/img/logo.webp", alt: "نشان شرکت ملی پخش فرآورده‌های نفتی ایران", width: "52", height: "52" }));
    var bt = el("span", { "class": "brand__text" });
    bt.appendChild(el("span", { "class": "brand__org" }, S.ORG || ""));
    bt.appendChild(el("span", { "class": "brand__unit" }, S.UNIT || ""));
    brand.appendChild(bt);
    var toggle = el("button", { "class": "nav-toggle", type: "button", "aria-expanded": "false", "aria-controls": "site-nav" }, "منو");
    var nav = el("nav", { "class": "nav", id: "site-nav", "aria-label": "منوی اصلی" });
    NAV.forEach(function (n) {
      var a = el("a", { href: n[0] }, n[1]);
      if (n[0] === here) a.setAttribute("aria-current", "page");
      nav.appendChild(a);
    });
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    w.appendChild(brand); w.appendChild(toggle); w.appendChild(nav);
    hdr.appendChild(w);
  }

  // پانویس
  var ftr = document.getElementById("site-footer");
  if (ftr) {
    ftr.className = "site-footer";
    var fw = el("div", { "class": "wrap" });
    var c1 = el("div");
    c1.appendChild(el("h4", null, "روابط عمومی منطقه ایلام"));
    c1.appendChild(el("p", { style: "margin:0" }, "اطلاع‌رسانی، آموزش همگانی و برنامه‌های فرهنگی شرکت ملی پخش فرآورده‌های نفتی ایران در استان ایلام."));
    var c2 = el("div"); c2.appendChild(el("h4", null, "بخش‌ها"));
    var ul = el("ul");
    NAV.forEach(function (n) { var li = el("li"); li.appendChild(el("a", { href: n[0] }, n[1])); ul.appendChild(li); });
    c2.appendChild(ul);
    var c3 = el("div"); c3.appendChild(el("h4", null, "شماره‌های اضطراری"));
    var ul2 = el("ul");
    [["آتش‌نشانی", "۱۲۵"], ["اورژانس", "۱۱۵"], ["اورژانس گاز", "۱۹۴"]].forEach(function (p) {
      var li = el("li", null, p[0] + ": "); li.appendChild(el("b", null, p[1])); ul2.appendChild(li);
    });
    c3.appendChild(ul2);
    fw.appendChild(c1); fw.appendChild(c2); fw.appendChild(c3);
    ftr.appendChild(fw);
    ftr.appendChild(el("div", { "class": "site-footer__bottom" }, "روابط عمومی شرکت ملی پخش فرآورده‌های نفتی ایران — منطقه ایلام"));
  }

  // ابزار مشترک برای صفحه‌ها
  window.UI = {
    el: el,
    badge: function (text, kind) { return el("span", { "class": "badge" + (kind ? " badge--" + kind : "") }, text); },
    sampleBadge: function () { return el("span", { "class": "badge badge--sample" }, "نمونه"); }
  };
})();
