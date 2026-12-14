/* پورتال: دستاوردها، چالش‌ها، ثبت ایده و فهرست مسابقات فناورانه */
(function () {
  "use strict";
  var S = window.SITE || {}, U = window.UI;
  var $ = function (id) { return document.getElementById(id); };
  var el = U.el, fa = U.fa;
  function clear(n) { while (n && n.firstChild) n.removeChild(n.firstChild); }
  function latin(s) { return String(s || "").replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); }
  var ACH = S.ACHIEVEMENTS || [], CH = S.CHALLENGES || [];
  function challengeById(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i]; return null; }

  /* ---------- پنجرهٔ جزئیات (کلیک، لمس، صفحه‌کلید) ---------- */
  var modal = null, lastFocus = null;
  function getModal() {
    if (modal) return modal;
    modal = el("dialog", { "class": "modal", "aria-labelledby": "modal-title" });
    var close = el("button", { "class": "modal__close", type: "button" }, "بستن ✕");
    close.addEventListener("click", function () { modal.close(); });
    modal.appendChild(close);
    modal.appendChild(el("div", { "class": "modal__inner" }));
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener("close", function () { if (lastFocus) try { lastFocus.focus(); } catch (e) { /* ignore */ } });
    document.body.appendChild(modal);
    return modal;
  }
  function media(item, cls) {
    var m = el("div", { "class": cls });
    if (item.video) {
      var v = el("video", { src: item.video, controls: "", preload: "none", playsinline: "" }); // بدون پخش خودکار
      if (item.image) v.setAttribute("poster", item.image);
      m.appendChild(v);
    } else if (item.image) {
      m.appendChild(el("img", { src: item.image, alt: item.title || "", loading: "lazy" }));
    } else {
      m.appendChild(el("span", null, "جای تصویر یا ویدئوی رسمی"));
    }
    return m;
  }
  function openModal(build) {
    var d = getModal(), inner = d.querySelector(".modal__inner");
    clear(inner); build(inner);
    lastFocus = document.activeElement;
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
    d.querySelector(".modal__close").focus();
  }

  /* ---------- دستاوردها ---------- */
  function achCard(a, i) {
    var b = el("button", { "class": "ach-card", type: "button", "aria-haspopup": "dialog", style: "--lift:" + ((i % 3) - 1) * 30 });
    b.appendChild(media(a, "ach-card__media"));
    var body = el("div", { "class": "ach-card__body" });
    var meta = el("div", { "class": "meta" });
    meta.appendChild(U.badge(a.category || ""));
    if (a.sample) meta.appendChild(U.sample());
    body.appendChild(meta);
    body.appendChild(el("h3", null, a.title));
    body.appendChild(el("p", null, a.summary));
    body.appendChild(el("div", { "class": "ach-card__more" }, "مشاهدهٔ جزئیات ←"));
    b.appendChild(body);
    b.addEventListener("click", function () { openAch(a); });
    return b;
  }
  function openAch(a) {
    openModal(function (inner) {
      var pic = media(a, "modal__media");
      if (a.image && !a.video) { // تصویر پر از نوشته است؛ با لمس، اندازهٔ کامل باز می‌شود
        var full = el("a", { "class": "modal__full", href: a.image, target: "_blank", rel: "noopener", "aria-label": "بزرگ‌نمایی تصویر: " + a.title });
        full.appendChild(pic); full.appendChild(el("span", { "class": "modal__zoom" }, "بزرگ‌نمایی تصویر")); inner.appendChild(full);
      } else inner.appendChild(pic);
      var body = el("div", { "class": "modal__body" });
      var meta = el("div", { "class": "meta" }); meta.appendChild(U.badge(a.category || "")); if (a.sample) meta.appendChild(U.sample());
      body.appendChild(meta);
      body.appendChild(el("h2", { id: "modal-title" }, a.title));
      body.appendChild(el("p", null, a.details || a.summary));
      inner.appendChild(body);
    });
  }
  function renderAchievements(boxId, limit, cat) {
    var box = $(boxId); if (!box) return; clear(box);
    var list = ACH.filter(function (a) { return !cat || a.category === cat; });
    if (limit) list = list.slice(0, limit);
    list.forEach(function (a, i) { box.appendChild(achCard(a, i)); });
    if (!list.length) box.appendChild(el("p", { "class": "placeholder-note" }, "دستاوردی برای نمایش وجود ندارد."));
  }
  var filters = $("ach-filters");
  if (filters) {
    var cats = [];
    ACH.forEach(function (a) { if (a.category && cats.indexOf(a.category) === -1) cats.push(a.category); });
    [""].concat(cats).forEach(function (c) {
      var b = el("button", { "class": "chip", type: "button", "aria-pressed": c ? "false" : "true" }, c || "همه");
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(filters.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        renderAchievements("ach-all", 0, c);
      });
      filters.appendChild(b);
    });
  }
  renderAchievements("ach-showcase", 3);
  renderAchievements("ach-all", 0);

  /* ---------- چالش‌ها ---------- */
  // فایل کامل چالش؛ تا وقتی pdf خالی است دکمه‌ای نشان داده نمی‌شود
  function pdfLink(c, text) {
    return el("a", { "class": "btn btn--soft", href: c.pdf, download: c.pdfName || "", "aria-label": text + ": " + c.title }, text);
  }
  function openChallenge(c, i) {
    openModal(function (inner) {
      var body = el("div", { "class": "modal__body", style: "padding-top:56px" });
      var meta = el("div", { "class": "meta" }); meta.appendChild(U.badge("موضوع " + fa(i + 1))); if (c.sample) meta.appendChild(U.sample());
      body.appendChild(meta);
      body.appendChild(el("h2", { id: "modal-title" }, c.title));
      body.appendChild(el("h3", null, "شرح چالش")); body.appendChild(el("p", null, c.description));
      if (c.needs && c.needs.length) {
        body.appendChild(el("h3", null, "نیازها"));
        var ul = el("ul"); c.needs.forEach(function (n) { ul.appendChild(el("li", null, n)); }); body.appendChild(ul);
      }
      body.appendChild(el("h3", null, "محدودهٔ مسئله")); body.appendChild(el("p", null, c.scope));
      var act = el("div", { "class": "modal__actions" });
      act.appendChild(el("a", { "class": "btn btn--red", href: "idea.html?topic=" + encodeURIComponent(c.id) }, "ثبت ایده برای این موضوع"));
      if (c.pdf) act.appendChild(pdfLink(c, "دریافت فایل کامل چالش (PDF)"));
      body.appendChild(act);
      inner.appendChild(body);
    });
  }
  var chBox = $("ch-list");
  if (chBox) {
    CH.forEach(function (c, i) {
      var card = el("article", { "class": "card ch-card", id: c.id });
      var top = el("div", { "class": "meta" });
      top.appendChild(el("span", { "class": "num" }, fa(i + 1)));
      if (c.sample) top.appendChild(U.sample());
      card.appendChild(top);
      card.appendChild(el("h3", null, c.title));
      card.appendChild(el("p", null, c.summary));
      var row = el("div", { "class": "btn-row" });
      var more = el("button", { "class": "btn btn--soft", type: "button", "aria-haspopup": "dialog" }, "توضیح کامل چالش");
      more.addEventListener("click", function () { openChallenge(c, i); });
      row.appendChild(more);
      row.appendChild(el("a", { "class": "btn btn--red", href: "idea.html?topic=" + encodeURIComponent(c.id) }, "ثبت ایده"));
      if (c.pdf) row.appendChild(pdfLink(c, "دانلود PDF"));
      card.appendChild(row);
      chBox.appendChild(card);
    });
    var h = decodeURIComponent((location.hash || "").slice(1));
    CH.forEach(function (c, i) { if (c.id === h) openChallenge(c, i); });
  }

  /* موضوع‌ها در صفحهٔ اصلی (پل نوآوری) */
  var topics = $("topics");
  if (topics) CH.forEach(function (c, i) {
    topics.appendChild(el("a", { "class": "topic", href: "challenges.html#" + encodeURIComponent(c.id) }, fa(i + 1) + ". " + c.title));
  });
  var net = $("network");
  if (net) {
    var NS = "http://www.w3.org/2000/svg", W = 1000, H = 280, n = Math.max(CH.length, 5), pts = [];
    net.setAttribute("viewBox", "0 0 " + W + " " + H);
    for (var k = 0; k < n; k++) pts.push([80 + k * (W - 160) / (n - 1), k % 2 ? 70 : 210]);
    var hub = [W / 2, 140];
    function svg(tag, attrs) { var e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (a) { e.setAttribute(a, attrs[a]); }); return e; }
    pts.forEach(function (p, i) {
      net.appendChild(svg("line", { x1: hub[0], y1: hub[1], x2: p[0], y2: p[1] }));
      if (i) net.appendChild(svg("line", { x1: pts[i - 1][0], y1: pts[i - 1][1], x2: p[0], y2: p[1] }));
    });
    pts.forEach(function (p) { net.appendChild(svg("circle", { cx: p[0], cy: p[1], r: 7 })); });
    net.appendChild(svg("circle", { cx: hub[0], cy: hub[1], r: 12, "class": "hub" }));
  }

  /* ---------- فهرست مسابقات فناورانه ---------- */
  var tl = $("tech-list");
  if (tl) {
    (S.TECH_CONTESTS || []).forEach(function (c) {
      var a = el("a", { "class": "card card--link", href: "contest.html?id=" + encodeURIComponent(c.id) });
      var meta = el("div", { "class": "meta" });
      var st = { live: ["در حال برگزاری", "live"], soon: ["به‌زودی", ""], done: ["پایان‌یافته", "muted"] }[c.status] || ["", ""];
      var bd = U.badge(st[0], st[1]); meta.appendChild(bd); if (c.sample) meta.appendChild(U.sample());
      var over = function () { return !!(window.ContestClock && ContestClock.ended(c)); };
      var setEnded = function () { bd.textContent = "پایان‌یافته"; bd.className = "badge badge--muted"; };
      var h3 = el("h3", null, c.title);
      a.appendChild(meta); a.appendChild(h3);
      if (c.endsAt && window.ContestTimer) window.ContestTimer.mount(a, c, setEnded);
      a.appendChild(el("p", null, c.desc));
      a.appendChild(el("p", { style: "margin-top:10px;color:var(--blue);font-family:var(--font);font-weight:700" }, "جزئیات، فایل آموزشی و آزمون ←"));
      tl.appendChild(a);
      // نشان «در حال برگزاری» فقط وقتی ثبت‌نام در سرور واقعاً باز است
      if (c.status === "soon" && U.live()) U.api({ action: "contestStatus", contestId: c.id }).then(function (r) { if (r && r.ok && r.ready && r.open && !over()) { bd.textContent = "در حال برگزاری"; bd.className = "badge badge--live"; } }, function () { /* همان «به‌زودی» می‌ماند */ });
    });
    if (!(S.TECH_CONTESTS || []).length) tl.appendChild(el("p", { "class": "placeholder-note" }, "مسابقهٔ فناورانهٔ فعالی وجود ندارد."));
  }
  var ar = $("archive-list");
  if (ar) (S.ARCHIVE_CONTESTS || []).forEach(function (c) {
    var d = el("div", { "class": "card" });
    var meta = el("div", { "class": "meta" }); meta.appendChild(U.badge("پایان‌یافته", "muted")); meta.appendChild(el("span", null, c.occasion || ""));
    d.appendChild(meta); d.appendChild(el("h3", null, c.title)); d.appendChild(el("p", null, c.desc));
    ar.appendChild(d);
  });

  /* ---------- فرم ثبت ایده ---------- */
  var form = $("idea-form");
  if (!form) return;
  var FIELDS = [
    ["i-first", "نام"], ["i-last", "نام خانوادگی"], ["i-nid", "کد ملی"], ["i-phone", "شمارهٔ تماس"], ["i-topic", "موضوع"],
    ["i-title", "عنوان ایده"], ["i-problem", "شرح مسئله"], ["i-solution", "پیشنهاد / راهکار"], ["i-method", "روش اجرا"],
    ["i-outcome", "دستاورد مورد انتظار"], ["i-resources", "منابع یا امکانات موردنیاز"]
  ];
  var sel = $("i-topic");
  CH.forEach(function (c, i) { sel.appendChild(el("option", { value: c.id }, fa(i + 1) + ". " + c.title + (c.sample ? " (نمونه)" : ""))); });
  var qTopic = new URLSearchParams(location.search).get("topic");
  if (qTopic && challengeById(qTopic)) sel.value = qTopic;

  // شمارندهٔ نویسه برای متن‌های بلند
  Array.prototype.forEach.call(form.querySelectorAll("textarea[maxlength]"), function (t) {
    var c = el("div", { "class": "counter-hint" });
    t.parentNode.appendChild(c);
    function upd() { c.textContent = fa(t.value.length) + " / " + fa(t.getAttribute("maxlength")); }
    t.addEventListener("input", upd); upd();
    if (t.required) {
      var h = el("p", { "class": "field-hint", id: t.id + "-hint" }, "دست‌کم " + fa(20) + " نویسه (یکی دو جمله)");
      t.parentNode.insertBefore(h, t); t.setAttribute("aria-describedby", h.id);
    }
  });

  /* پیش‌نویس: فقط متن ایده در همین مرورگر؛ نام، کد ملی و شمارهٔ تماس هرگز ذخیره نمی‌شوند */
  var DRAFT = "portal_idea_draft", DRAFT_IDS = ["i-topic", "i-title", "i-problem", "i-solution", "i-method", "i-outcome", "i-resources"];
  function dropDraft() { try { localStorage.removeItem(DRAFT); } catch (e) { /* ignore */ } $("idea-draft").hidden = true; }
  function saveDraft() {
    var d = {}, any = false;
    DRAFT_IDS.forEach(function (id) { d[id] = $(id).value; if (id !== "i-topic" && d[id].trim()) any = true; });
    try { if (any) localStorage.setItem(DRAFT, JSON.stringify(d)); else localStorage.removeItem(DRAFT); } catch (e) { /* ignore */ }
  }
  (function () {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch (e) { d = null; }
    if (!d || typeof d !== "object") return;
    DRAFT_IDS.forEach(function (id) {
      if (typeof d[id] !== "string" || (id === "i-topic" && (sel.value || !challengeById(d[id])))) return;
      $(id).value = d[id]; $(id).dispatchEvent(new Event("input"));
    });
    $("idea-draft").hidden = false;
  })();
  DRAFT_IDS.forEach(function (id) { $(id).addEventListener(id === "i-topic" ? "change" : "input", saveDraft); });
  $("idea-draft-clear").addEventListener("click", function () {
    DRAFT_IDS.forEach(function (id) { if (id !== "i-topic") { $(id).value = ""; $(id).dispatchEvent(new Event("input")); } });
    dropDraft(); $("i-title").focus();
  });

  if (!U.live()) $("idea-mode").hidden = false;

  function validNid(v) {
    if (!/^\d{10}$/.test(v) || /^(\d)\1{9}$/.test(v)) return false;
    var s = 0; for (var i = 0; i < 9; i++) s += +v[i] * (10 - i);
    var r = s % 11, c = +v[9];
    return (r < 2 && c === r) || (r >= 2 && c === 11 - r);
  }
  function values() {
    return {
      firstName: $("i-first").value.trim(), lastName: $("i-last").value.trim(),
      nationalId: latin($("i-nid").value).replace(/\D/g, ""), phone: latin($("i-phone").value).replace(/[^\d]/g, ""),
      topic: sel.value, title: $("i-title").value.trim(), problem: $("i-problem").value.trim(), solution: $("i-solution").value.trim(),
      method: $("i-method").value.trim(), outcome: $("i-outcome").value.trim(), resources: $("i-resources").value.trim()
    };
  }
  function check(v) {
    var bad = [];
    var nameRe = /^[\p{L}\p{M}‌ .'\-]{2,40}$/u;
    if (!nameRe.test(v.firstName)) bad.push(["i-first", "نام را درست وارد کنید."]);
    if (!nameRe.test(v.lastName)) bad.push(["i-last", "نام خانوادگی را درست وارد کنید."]);
    if (!validNid(v.nationalId)) bad.push(["i-nid", "کد ملی معتبر نیست (۱۰ رقم)."]);
    if (!/^09\d{9}$/.test(v.phone)) bad.push(["i-phone", "شمارهٔ همراه را به‌صورت ۰۹xxxxxxxxx وارد کنید."]);
    if (!challengeById(v.topic)) bad.push(["i-topic", "موضوع را انتخاب کنید."]);
    if (v.title.length < 5) bad.push(["i-title", "عنوان ایده را بنویسید."]);
    [["i-problem", "problem"], ["i-solution", "solution"], ["i-method", "method"], ["i-outcome", "outcome"]].forEach(function (f) {
      if (v[f[1]].length < 20) bad.push([f[0], "این بخش را دست‌کم در یکی دو جمله توضیح دهید."]);
    });
    if (!$("i-consent").checked) bad.push(["i-consent", "تأیید شرایط استفاده از اطلاعات لازم است."]);
    return bad;
  }
  function step(n) {
    ["idea-step-form", "idea-step-review", "idea-step-done"].forEach(function (id, i) { $(id).hidden = i !== n; });
    Array.prototype.forEach.call(document.querySelectorAll("#idea-stepper li"), function (li, i) {
      if (i === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    window.scrollTo({ top: $("idea").offsetTop - 80, behavior: "auto" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = values(), bad = check(v), err = $("idea-error");
    Array.prototype.forEach.call(form.querySelectorAll("[aria-invalid]"), function (x) { x.removeAttribute("aria-invalid"); });
    if (bad.length) {
      bad.forEach(function (b) { $(b[0]).setAttribute("aria-invalid", "true"); });
      err.textContent = bad.map(function (b) { return "• " + b[1]; }).join("\n"); err.hidden = false;
      $(bad[0][0]).focus(); return;
    }
    err.hidden = true;
    var dl = $("idea-review"); clear(dl);
    FIELDS.forEach(function (f) {
      var key = { "i-first": "firstName", "i-last": "lastName", "i-nid": "nationalId", "i-phone": "phone", "i-topic": "topic", "i-title": "title", "i-problem": "problem", "i-solution": "solution", "i-method": "method", "i-outcome": "outcome", "i-resources": "resources" }[f[0]];
      var val = key === "topic" ? (challengeById(v.topic) || {}).title : v[key];
      var row = el("div", { "class": "review__row" });
      row.appendChild(el("dt", null, f[1])); row.appendChild(el("dd", null, val || "—"));
      dl.appendChild(row);
    });
    step(1);
  });
  $("idea-edit").addEventListener("click", function () { step(0); });
  $("idea-send").addEventListener("click", function () {
    var btn = this, err = $("idea-send-error");
    err.hidden = true;
    if (!U.live()) {
      err.textContent = "ثبت زنده هنوز فعال نشده است؛ این فرم در حالت آزمایشی است و اطلاعات شما ارسال نشد.";
      err.hidden = false; return;
    }
    btn.disabled = true; btn.textContent = "در حال ثبت…";
    U.api({ action: "submitIdea", idea: values() }).then(function (r) {
      btn.disabled = false; btn.textContent = "ثبت نهایی ایده";
      if (r && r.ok && r.tracking) {
        $("idea-tracking").textContent = r.tracking;
        $("idea-when").textContent = r.when || "";
        form.reset(); dropDraft(); step(2);
      } else {
        err.textContent = (r && r.error === "INVALID") ? "برخی اطلاعات از نظر سرور معتبر نیست؛ آن‌ها را بازبینی کنید." :
          (r && r.error === "CLOSED") ? "مهلت ثبت ایده به پایان رسیده یا هنوز آغاز نشده است." : "ثبت ایده ممکن نشد؛ دوباره تلاش کنید.";
        err.hidden = false;
      }
    }, function () { btn.disabled = false; btn.textContent = "ثبت نهایی ایده"; err.textContent = "ارتباط با سرور برقرار نشد؛ دوباره تلاش کنید."; err.hidden = false; });
  });
})();
