/* پر کردن بخش‌های صفحه‌ها از روی assets/data/content.js و رفتار فرم‌ها */
(function () {
  "use strict";
  var S = window.SITE || {}, U = window.UI;
  var $ = function (id) { return document.getElementById(id); };
  function norm(s) { return String(s || "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[‌\s]+/g, " ").trim().toLowerCase(); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function empty(box, text) { box.appendChild(U.el("p", { "class": "placeholder-note" }, text)); }

  /* اخبار */
  function newsCard(n) {
    var c = U.el("article", { "class": "card" });
    var meta = U.el("div", { "class": "meta" });
    meta.appendChild(U.badge(n.type === "notice" ? "اطلاعیه" : "خبر", n.type === "notice" ? "red" : ""));
    if (n.sample) meta.appendChild(U.sample());
    meta.appendChild(U.el("span", null, n.date || ""));
    c.appendChild(meta);
    c.appendChild(U.el("h3", null, n.title));
    c.appendChild(U.el("p", null, n.summary));
    return c;
  }
  function renderNews(id, limit, filter) {
    var box = $(id); if (!box) return; clear(box);
    var list = (S.NEWS || []).filter(function (n) { return !filter || filter === "all" || n.type === filter; });
    if (limit) list = list.slice(0, limit);
    list.forEach(function (n) { box.appendChild(newsCard(n)); });
    if (!list.length) empty(box, "موردی برای نمایش وجود ندارد.");
  }
  var filters = document.querySelectorAll("[data-news-filter]");
  Array.prototype.forEach.call(filters, function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(filters, function (x) {
        x.classList.toggle("btn--navy", x === b); x.classList.toggle("btn--soft", x !== b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      renderNews("news-all", 0, b.getAttribute("data-news-filter"));
    });
  });

  /* مسابقه‌ها */
  function contestCard(c) {
    var a = U.el(c.url ? "a" : "div", c.url ? { "class": "card card--link", href: c.url } : { "class": "card" });
    var meta = U.el("div", { "class": "meta" });
    var st = { live: ["در حال برگزاری", "live"], soon: ["به‌زودی", ""], done: ["پایان‌یافته", "muted"] }[c.status] || ["", ""];
    meta.appendChild(U.badge(st[0], st[1]));
    if (c.sample) meta.appendChild(U.sample());
    meta.appendChild(U.el("span", null, c.occasion || ""));
    a.appendChild(meta);
    a.appendChild(U.el("h3", null, c.title));
    a.appendChild(U.el("p", null, c.desc));
    if (c.url) a.appendChild(U.el("p", { style: "margin-top:10px;color:var(--blue);font-family:var(--font);font-weight:700" }, "ورود به مسابقه ←"));
    return a;
  }
  function renderContests(id, status) {
    var box = $(id); if (!box) return; clear(box);
    var list = (S.CONTESTS || []).filter(function (c) { return !status || status.indexOf(c.status) !== -1; });
    list.forEach(function (c) { box.appendChild(contestCard(c)); });
    if (!list.length) empty(box, "هنوز مسابقهٔ پایان‌یافته‌ای در بایگانی نیست.");
  }

  /* راهنمای سوخت */
  function renderFuel(id) {
    var box = $(id); if (!box) return; clear(box);
    (S.FUEL_GUIDE || []).forEach(function (f) {
      var c = U.el("div", { "class": "card" });
      var meta = U.el("div", { "class": "meta" }); if (f.sample) meta.appendChild(U.sample()); c.appendChild(meta);
      c.appendChild(U.el("h3", null, f.title)); c.appendChild(U.el("p", null, f.text));
      box.appendChild(c);
    });
  }

  /* جایگاه‌ها: جست‌وجو و فیلتر شهرستان */
  function renderStations() {
    var body = $("stations-body"); if (!body) return;
    var q = norm(($("st-search") || {}).value), county = ($("st-county") || {}).value || "";
    clear(body);
    var list = (S.STATIONS || []).filter(function (s) {
      return (!county || s.county === county) && (!q || norm([s.name, s.address, s.fuel].join(" ")).indexOf(q) !== -1);
    });
    list.forEach(function (s) {
      var tr = U.el("tr");
      var td = U.el("td", null, s.name + " "); if (s.sample) td.appendChild(U.sample()); tr.appendChild(td);
      [s.county, s.fuel, s.address, s.hours].forEach(function (v) { tr.appendChild(U.el("td", null, v)); });
      body.appendChild(tr);
    });
    if (!list.length) { var tr = U.el("tr"), c = U.el("td", { colspan: "5" }, "جایگاهی با این مشخصات در فهرست نیست."); tr.appendChild(c); body.appendChild(tr); }
    var cnt = $("st-count"); if (cnt) cnt.textContent = "تعداد: " + String(list.length).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
  }
  var sel = $("st-county");
  if (sel) {
    (S.COUNTIES || []).forEach(function (c) { sel.appendChild(U.el("option", { value: c }, c)); });
    sel.addEventListener("change", renderStations);
    $("st-search").addEventListener("input", renderStations);
  }

  /* پرسش‌های پرتکرار */
  function renderFaq(id) {
    var box = $(id); if (!box) return; clear(box);
    (S.FAQ || []).forEach(function (f) {
      var d = U.el("details"), s = U.el("summary");
      var t = U.el("span", null, f.q + " "); if (f.sample) t.appendChild(U.sample());
      s.appendChild(t); d.appendChild(s); d.appendChild(U.el("p", { "class": "faq__a" }, f.a));
      box.appendChild(d);
    });
  }

  /* رویدادها و گالری */
  function renderEvents(id) {
    var box = $(id); if (!box) return; clear(box);
    (S.EVENTS || []).forEach(function (e) {
      var it = U.el(e.url ? "a" : "div", e.url ? { "class": "timeline__item card card--link", href: e.url } : { "class": "timeline__item card" });
      var meta = U.el("div", { "class": "meta" }); meta.appendChild(U.badge(e.date || "")); if (e.sample) meta.appendChild(U.sample());
      it.appendChild(meta); it.appendChild(U.el("h3", null, e.title)); it.appendChild(U.el("p", null, e.text));
      box.appendChild(it);
    });
  }
  function renderGallery(id) {
    var box = $(id); if (!box) return; clear(box);
    var g = S.GALLERY || [];
    if (!g.length) {
      for (var i = 0; i < 6; i++) box.appendChild(U.el("div", { "class": "tile" }, "جای تصویر رسمی — نمونه"));
      return;
    }
    g.forEach(function (p) {
      var f = U.el("figure", { "class": "card", style: "margin:0;padding:10px" });
      f.appendChild(U.el("img", { src: p.src, alt: p.caption || "", loading: "lazy", style: "width:100%;border-radius:14px;aspect-ratio:4/3;object-fit:cover" }));
      if (p.caption) f.appendChild(U.el("figcaption", { style: "font-size:13.5px;color:var(--muted);margin-top:8px" }, p.caption));
      box.appendChild(f);
    });
  }

  /* تماس */
  function renderContact(id) {
    var box = $(id); if (!box) return; clear(box);
    (S.CONTACT || []).forEach(function (c) {
      var li = U.el("li"); li.appendChild(U.el("span", null, c.label));
      var v = U.el("b", null, c.value + (c.sample ? " " : "")); if (c.ltr) v.dir = "ltr"; if (c.sample) v.appendChild(U.sample());
      if (c.href) { var a = U.el("a", { href: c.href, target: "_blank", rel: "noopener noreferrer" }); a.appendChild(v); v = a; }
      li.appendChild(v); box.appendChild(li);
    });
  }

  function post(url, payload) {
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload), redirect: "follow", cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); });
  }
  function lockForm(form, msg) {
    Array.prototype.forEach.call(form.elements, function (e) { e.disabled = true; });
    var n = form.querySelector("[data-status]"); if (n) { n.textContent = msg; n.hidden = false; }
  }

  /* فرم پیشنهاد/شکایت: تا راه‌اندازی سرور غیرفعال است و هیچ داده‌ای ارسال نمی‌شود */
  var fb = $("feedback-form");
  if (fb) {
    if (!S.FEEDBACK_ENDPOINT) {
      lockForm(fb, "این فرم پس از راه‌اندازی سامانهٔ ثبت پیام فعال می‌شود. تا آن زمان از راه‌های تماس بالا استفاده کنید.");
    } else {
      fb.addEventListener("submit", function (e) {
        e.preventDefault();
        var err = $("fb-error"), ok = $("fb-ok"); err.hidden = true; ok.hidden = true;
        var msg = $("fb-message").value.trim();
        if (msg.length < 10) { err.textContent = "لطفاً متن پیام را کامل‌تر بنویسید."; err.hidden = false; return; }
        if (!$("fb-consent").checked) { err.textContent = "تأیید شرایط استفاده از اطلاعات لازم است."; err.hidden = false; return; }
        var btn = $("fb-send"); btn.disabled = true; btn.textContent = "در حال ارسال…";
        post(S.FEEDBACK_ENDPOINT, { action: "feedback", type: $("fb-type").value, name: $("fb-name").value.trim(), phone: $("fb-phone").value.trim(), message: msg })
          .then(function (r) {
            btn.disabled = false; btn.textContent = "ارسال پیام";
            if (r && r.ok) { fb.reset(); ok.textContent = "پیام شما ثبت شد. کد رهگیری: " + r.tracking; ok.hidden = false; }
            else { err.textContent = "ثبت پیام ممکن نشد؛ دوباره تلاش کنید."; err.hidden = false; }
          }, function () { btn.disabled = false; btn.textContent = "ارسال پیام"; err.textContent = "ارتباط با سرور برقرار نشد."; err.hidden = false; });
      });
    }
  }

  /* بخش کارکنان: ورود فقط با بررسی سمت سرور؛ تا راه‌اندازی سرور غیرفعال است */
  var sf = $("staff-form");
  if (sf) {
    if (!S.STAFF_ENDPOINT) {
      lockForm(sf, "بخش کارکنان پس از راه‌اندازی سرور و تعیین رمز از سوی روابط عمومی فعال می‌شود.");
    } else {
      sf.addEventListener("submit", function (e) {
        e.preventDefault();
        var err = $("staff-error"); err.hidden = true;
        post(S.STAFF_ENDPOINT, { action: "staffLogin", password: $("staff-pass").value }).then(function (r) {
          if (!r || !r.ok) { err.textContent = "رمز نادرست است."; err.hidden = false; return; }
          var box = $("staff-items"); clear(box);
          (r.items || []).forEach(function (it) {
            var c = U.el("article", { "class": "card" });
            c.appendChild(U.el("h3", null, it.title)); c.appendChild(U.el("p", null, it.text)); box.appendChild(c);
          });
          $("staff-area").hidden = false; sf.hidden = true;
        }, function () { err.textContent = "ارتباط با سرور برقرار نشد."; err.hidden = false; });
      });
    }
  }

  renderNews("news-latest", 3);
  renderNews("news-all", 0, "all");
  renderContests("contests-list", ["live", "soon"]);
  renderContests("contests-archive", ["done"]);
  renderFuel("fuel-guide");
  renderStations();
  renderFaq("faq");
  renderEvents("events");
  renderGallery("gallery");
  renderContact("contact-list");
})();
