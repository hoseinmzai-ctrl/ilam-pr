/* پر کردن بخش‌های اخبار، مسابقه‌ها و تماس از روی assets/data/content.js */
(function () {
  "use strict";
  var S = window.SITE || {}, U = window.UI;
  var $ = function (id) { return document.getElementById(id); };

  function newsCard(n) {
    var c = U.el("article", { "class": "card news-item" });
    var meta = U.el("div", { "class": "news-item__meta" });
    meta.appendChild(U.badge(n.type === "notice" ? "اطلاعیه" : "خبر", n.type === "notice" ? "flame" : ""));
    if (n.sample) meta.appendChild(U.sampleBadge());
    meta.appendChild(U.el("span", null, n.date || ""));
    c.appendChild(meta);
    c.appendChild(U.el("h3", null, n.title));
    c.appendChild(U.el("p", null, n.summary));
    return c;
  }

  function renderNews(boxId, limit, filter) {
    var box = $(boxId); if (!box) return;
    box.innerHTML = "";
    var list = (S.NEWS || []).filter(function (n) { return !filter || filter === "all" || n.type === filter; });
    if (limit) list = list.slice(0, limit);
    list.forEach(function (n) { box.appendChild(newsCard(n)); });
    if (!list.length) box.appendChild(U.el("p", { "class": "card" }, "موردی برای نمایش وجود ندارد."));
  }

  function contestCard(c) {
    var a = U.el(c.url ? "a" : "div", c.url ? { "class": "card card--link", href: c.url } : { "class": "card" });
    var meta = U.el("div", { "class": "news-item__meta", style: "margin-bottom:6px" });
    var st = { live: ["در حال برگزاری", "live"], soon: ["به‌زودی", ""], done: ["پایان‌یافته", ""] }[c.status] || ["", ""];
    meta.appendChild(U.badge(st[0], st[1]));
    if (c.sample) meta.appendChild(U.sampleBadge());
    meta.appendChild(U.el("span", null, c.occasion || ""));
    a.appendChild(meta);
    a.appendChild(U.el("h3", null, c.title));
    a.appendChild(U.el("p", null, c.desc));
    if (c.url) a.appendChild(U.el("p", { style: "margin-top:10px;color:var(--blue)" }, "ورود به مسابقه ←"));
    return a;
  }

  function renderContests(boxId) {
    var box = $(boxId); if (!box) return;
    box.innerHTML = "";
    (S.CONTESTS || []).forEach(function (c) { box.appendChild(contestCard(c)); });
  }

  function renderContact(boxId) {
    var box = $(boxId); if (!box) return;
    box.innerHTML = "";
    (S.CONTACT || []).forEach(function (c) {
      var li = U.el("li");
      li.appendChild(U.el("span", null, c.label));
      var v = U.el("b", null, c.value + " ");
      if (c.sample) v.appendChild(U.sampleBadge());
      li.appendChild(v);
      box.appendChild(li);
    });
  }

  // صفحهٔ اخبار: فیلتر
  var filters = document.querySelectorAll("[data-news-filter]");
  Array.prototype.forEach.call(filters, function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(filters, function (x) { x.classList.toggle("btn--primary", x === b); x.classList.toggle("btn--soft", x !== b); });
      renderNews("news-all", 0, b.getAttribute("data-news-filter"));
    });
  });

  renderNews("news-latest", 3);
  renderNews("news-all", 0, "all");
  renderContests("contests-list");
  renderContact("contact-list");
})();
