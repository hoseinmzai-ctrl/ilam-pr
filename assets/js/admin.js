/* پنل مدیران: ورود با رمز (بررسی در سرور)، مرور و جست‌وجوی ایده‌ها، خروجی PDF، نتایج و قرعه‌کشی مسابقات */
(function () {
  "use strict";
  var S = window.SITE || {}, U = window.UI, el = U.el, fa = U.fa;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "portal_admin_pass", pass = "";
  try { pass = sessionStorage.getItem(KEY) || ""; } catch (e) { pass = ""; }
  var CH = S.CHALLENGES || [];
  function topicTitle(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i].title; return id; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  if (!U.live()) {
    $("a-mode").hidden = false;
    Array.prototype.forEach.call($("a-login").elements, function (e) { e.disabled = true; });
  }

  function call(payload) { payload.password = pass; return U.api(payload); }
  function showPanel() { $("a-login").hidden = true; $("a-panel").hidden = false; loadIdeas(); }
  function logout(msg) {
    pass = ""; try { sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    $("a-panel").hidden = true; $("a-login").hidden = false;
    $("a-error").textContent = msg || ""; $("a-error").hidden = !msg;
  }
  $("a-login").addEventListener("submit", function (e) {
    e.preventDefault();
    pass = $("a-pass").value; if (!pass) return;
    var b = $("a-enter"); b.disabled = true; b.textContent = "در حال بررسی…";
    call({ action: "adminCheck" }).then(function (r) {
      b.disabled = false; b.textContent = "ورود";
      if (r && r.ok) { try { sessionStorage.setItem(KEY, pass); } catch (e2) { /* ignore */ } $("a-pass").value = ""; showPanel(); }
      else logout("رمز نادرست است.");
    }, function () { b.disabled = false; b.textContent = "ورود"; logout("ارتباط با سرور برقرار نشد."); });
  });
  $("a-logout").addEventListener("click", function () { logout(""); });

  /* زبانه‌ها */
  Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (t) {
    t.addEventListener("click", function () {
      Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"), function (x) {
        var on = x === t; x.classList.toggle("btn--navy", on); x.classList.toggle("btn--soft", !on); x.setAttribute("aria-selected", on ? "true" : "false");
        $(x.getAttribute("data-tab")).hidden = !on;
      });
      if (t.getAttribute("data-tab") === "tab-contests") loadContest();
    });
  });

  /* ---------- ایده‌ها ---------- */
  var topicSel = $("f-topic");
  CH.forEach(function (c, i) { topicSel.appendChild(el("option", { value: c.id }, fa(i + 1) + ". " + c.title)); });
  var ideas = [];
  function filters() { return { q: $("f-q").value.trim(), topic: topicSel.value, from: $("f-from").value, to: $("f-to").value }; }
  function loadIdeas() {
    var st = $("i-status"); st.textContent = "در حال دریافت…";
    call({ action: "adminIdeas", filter: filters() }).then(function (r) {
      if (r && r.error === "BAD_PASSWORD") return logout("نشست شما منقضی شد؛ دوباره وارد شوید.");
      if (!r || !r.ok) { st.textContent = "دریافت فهرست ممکن نشد."; return; }
      ideas = r.ideas || [];
      st.textContent = "تعداد: " + fa(ideas.length) + (r.test ? " (شامل دادهٔ آزمایشی)" : "");
      var body = $("i-body"); clear(body);
      ideas.forEach(function (d) {
        var tr = el("tr");
        [d.tracking, d.when, topicTitle(d.topic), d.title, d.firstName + " " + d.lastName].forEach(function (v) { tr.appendChild(el("td", null, v)); });
        var td = el("td", { "class": "row-actions" });
        var v = el("button", { "class": "btn btn--soft", type: "button" }, "مشاهده");
        v.addEventListener("click", function () { showIdea(d); });
        var p = el("button", { "class": "btn btn--navy", type: "button" }, "PDF");
        p.addEventListener("click", function () { exportPdf("single", [d.tracking], p); });
        td.appendChild(v); td.appendChild(document.createTextNode(" ")); td.appendChild(p);
        tr.appendChild(td); body.appendChild(tr);
      });
      if (!ideas.length) { var tr = el("tr"); tr.appendChild(el("td", { colspan: "6" }, "ایده‌ای با این شرایط پیدا نشد.")); body.appendChild(tr); }
    }, function () { st.textContent = "ارتباط با سرور برقرار نشد."; });
  }
  $("f-search").addEventListener("click", loadIdeas);
  $("f-q").addEventListener("keydown", function (e) { if (e.key === "Enter") loadIdeas(); });

  var LABELS = [["tracking", "کد پیگیری"], ["when", "زمان ثبت"], ["topic", "موضوع"], ["title", "عنوان ایده"], ["firstName", "نام"], ["lastName", "نام خانوادگی"],
    ["nationalId", "کد ملی"], ["phone", "شمارهٔ تماس"], ["problem", "شرح مسئله"], ["solution", "پیشنهاد / راهکار"], ["method", "روش اجرا"], ["outcome", "دستاورد مورد انتظار"], ["resources", "منابع یا امکانات موردنیاز"]];
  function showIdea(d) {
    var dlg = $("a-dialog"), box = $("a-dialog-body"); clear(box);
    box.appendChild(el("h2", { id: "a-dialog-title" }, d.title));
    var dl = el("dl", { "class": "review" });
    LABELS.forEach(function (l) {
      var row = el("div", { "class": "review__row" });
      row.appendChild(el("dt", null, l[1])); row.appendChild(el("dd", null, l[0] === "topic" ? topicTitle(d.topic) : (d[l[0]] || "—")));
      dl.appendChild(row);
    });
    box.appendChild(dl);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  $("a-dialog-close").addEventListener("click", function () { $("a-dialog").close(); });

  function download(f) {
    var bin = atob(f.base64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: "application/pdf" }));
    var a = el("a", { href: url, download: f.name }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  function exportPdf(mode, ids, btn) {
    var st = $("pdf-status"), label = btn.textContent;
    btn.disabled = true; btn.textContent = "در حال ساخت PDF…"; st.textContent = "";
    call({ action: "adminExportPdf", mode: mode, ids: ids, filter: ids ? null : filters(),
           topics: CH.map(function (c) { return { id: c.id, title: c.title }; }) }).then(function (r) {
      btn.disabled = false; btn.textContent = label;
      if (!r || !r.ok) { st.textContent = r && r.error === "EMPTY" ? "ایده‌ای برای خروجی وجود ندارد." : "ساخت PDF ممکن نشد."; return; }
      (r.files || []).forEach(download);
      st.textContent = "PDF ساخته شد" + (r.folderUrl ? " و یک نسخه در پوشهٔ خصوصی Drive ذخیره شد." : ".");
      if (r.folderUrl) { var a = $("pdf-folder"); a.href = r.folderUrl; a.hidden = false; }
    }, function () { btn.disabled = false; btn.textContent = label; st.textContent = "ارتباط با سرور برقرار نشد."; });
  }
  $("pdf-all").addEventListener("click", function () { exportPdf("combined", null, this); });
  $("pdf-each").addEventListener("click", function () { exportPdf("separate", null, this); });

  /* ---------- مسابقات ---------- */
  var cSel = $("c-select");
  (S.TECH_CONTESTS || []).forEach(function (c) { cSel.appendChild(el("option", { value: c.id }, c.title)); });
  cSel.addEventListener("change", loadContest);
  var lastContest = null;
  function loadContest() {
    if (!cSel.value) return;
    var st = $("c-status"); st.textContent = "در حال دریافت…";
    call({ action: "adminContest", contestId: cSel.value }).then(function (r) {
      if (r && r.error === "BAD_PASSWORD") return logout("نشست شما منقضی شد؛ دوباره وارد شوید.");
      if (!r || !r.ok) { st.textContent = "دریافت اطلاعات ممکن نشد."; return; }
      lastContest = r;
      $("c-open-pill").textContent = "ثبت‌نام: " + (r.open ? "باز" : "بسته"); $("c-open-pill").className = "pill" + (r.open ? " pill--ok" : "");
      $("c-ready-pill").textContent = "سؤال‌ها: " + (r.ready ? fa(r.questionCount) + " سؤال بارگذاری شده" : "بارگذاری نشده");
      $("c-draw-pill").textContent = "قرعه‌کشی: " + (r.drawn ? "انجام شد" : "انجام نشده");
      $("c-toggle").textContent = r.open ? "بستن ثبت‌نام" : "باز کردن ثبت‌نام";
      $("c-draw").disabled = !!r.drawn || !(r.ranking || []).length;
      st.textContent = "شرکت‌کنندگان: " + fa((r.ranking || []).length) + " نفر" + (r.active ? " · در حال آزمون: " + fa(r.active) : "");
      var body = $("c-body"); clear(body);
      (r.ranking || []).forEach(function (p) {
        var tr = el("tr");
        [fa(p.rank), p.name + (p.drawn ? " (با قرعه)" : (p.tie ? " (هم‌امتیاز)" : "")), p.code, p.phone, fa(p.score), fa(p.durationSec || 0)].forEach(function (v) { tr.appendChild(el("td", null, v)); });
        body.appendChild(tr);
      });
      if (!(r.ranking || []).length) { var tr = el("tr"); tr.appendChild(el("td", { colspan: "6" }, "هنوز نتیجه‌ای ثبت نشده است.")); body.appendChild(tr); }
    }, function () { st.textContent = "ارتباط با سرور برقرار نشد."; });
  }
  $("c-toggle").addEventListener("click", function () {
    if (!lastContest) return;
    if (!lastContest.ready && !lastContest.open) { alert("پیش از باز کردن ثبت‌نام، سؤال‌های مسابقه را در Sheet بارگذاری کنید."); return; }
    call({ action: "adminContestOpen", contestId: cSel.value, open: !lastContest.open }).then(loadContest);
  });
  $("c-draw").addEventListener("click", function () {
    if (!confirm("با قرعه‌کشی، ثبت‌نام این مسابقه بسته می‌شود و جایگاه افراد هم‌امتیاز به‌طور قطعی تعیین و در Sheet ثبت می‌شود. ادامه می‌دهید؟")) return;
    function run(force) {
      call({ action: "adminContestDraw", contestId: cSel.value, force: force }).then(function (r) {
        if (r && r.error === "ACTIVE") { if (confirm(fa(r.active) + " نفر هنوز در حال آزمون‌اند. با این حال قرعه‌کشی انجام شود؟")) run(true); return; }
        if (!r || !r.ok) { alert(r && r.error === "ALREADY_DRAWN" ? "قرعه‌کشی قبلاً انجام شده است." : "قرعه‌کشی انجام نشد."); return; }
        alert("قرعه‌کشی انجام شد (" + fa(r.groups) + " گروه هم‌امتیاز). جزئیات در Sheet ثبت شد."); loadContest();
      });
    }
    run(false);
  });

  if (pass && U.live()) showPanel();
})();
