/*
 * صفحهٔ هر مسابقهٔ فناورانه: معرفی، فایل PDF آموزشی، ثبت‌نام و آزمون.
 * آزمون: هر بار یک سؤال، ۶۰ ثانیه برای هر سؤال، سقف کل متناسب با تعداد سؤال، قفل پاسخ پس از انتخاب، رفتن خودکار به سؤال بعد،
 * بدون بازگشت؛ پس از بارگذاری مجدد از همان‌جا ادامه می‌یابد. سؤال‌ها از سرور می‌آیند و پاسخ‌نامه فقط در سرور است. نمره و رتبه به شرکت‌کننده نمایش داده نمی‌شود.
 * فیلد «کد ملی» در این فرم کد اختصاصی شرکت‌کننده است و اعتبارسنجی کد ملی واقعی روی آن اجرا نمی‌شود.
 */
(function () {
  "use strict";
  var S = window.SITE || {}, U = window.UI, el = U.el, fa = U.fa;
  var $ = function (id) { return document.getElementById(id); };
  var Q_MS = 60000, ADV_MS = 900, RING = 119.38, KEYS = ["الف", "ب", "ج", "د"];

  var id = new URLSearchParams(location.search).get("id");
  var C = null;
  (S.TECH_CONTESTS || []).forEach(function (c) { if (c.id === id) C = c; });
  if (!C) { $("c-title").textContent = "مسابقه پیدا نشد"; $("c-desc").textContent = "نشانی این مسابقه معتبر نیست."; $("c-main").hidden = true; return; }

  document.title = C.title + " | مسابقات فناورانه";
  $("c-title").textContent = C.title;
  $("c-desc").textContent = C.desc;
  if (C.sample) $("c-sample").hidden = false;

  function totalMs(n) { return Math.ceil(n * 61 / 60) * 60000; } // ۶۰ ثانیه برای هر سؤال + مکث میان سؤال‌ها
  if (C.questions) $("c-rules").textContent = fa(C.questions) + " سؤال چهارگزینه‌ای؛ برای هر سؤال ۶۰ ثانیه وقت دارید و کل آزمون حداکثر " + fa(totalMs(C.questions) / 60000) + " دقیقه است.";

  // فایل آموزشی
  var pdfBtn = $("c-pdf");
  if (C.pdf) { pdfBtn.href = C.pdf; pdfBtn.removeAttribute("aria-disabled"); pdfBtn.classList.remove("is-disabled"); $("c-pdf-note").textContent = "پیش از شرکت در آزمون، فایل آموزشی را مطالعه کنید."; }
  else { pdfBtn.removeAttribute("href"); pdfBtn.setAttribute("aria-disabled", "true"); pdfBtn.classList.add("is-disabled"); $("c-pdf-note").textContent = "فایل آموزشی این مسابقه هنوز بارگذاری نشده است و پس از ارسال از سوی برگزارکننده در دسترس قرار می‌گیرد."; }

  var KEY = "techquiz_" + C.id, state = null, ticker = null, advancing = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function view(name) {
    ["c-intro", "c-register", "c-quiz", "c-submit", "c-result", "c-message"].forEach(function (v) { $(v).hidden = v !== name; });
    document.body.classList.toggle("quiz-mode", name === "c-quiz" || name === "c-submit");
    window.scrollTo({ top: name === "c-intro" ? 0 : $("c-main").offsetTop - 80, behavior: "auto" });
  }
  function msg(t, d) { $("m-title").textContent = t; $("m-text").textContent = d; view("c-message"); }

  /* پایان مهلت شرکت (endsAt در content.js)؛ آزمونی که پیش از پایان مهلت آغاز شده ادامه می‌یابد */
  var OVER = "مهلت شرکت در مسابقه به پایان رسیده است.";
  function over() { return !!(window.ContestClock && window.ContestClock.ended(C)); }
  function lockIfOver() { // ورود به آزمون بسته و پیام پایان مهلت نمایش داده می‌شود؛ اگر ساعت دستگاه جلو بوده و اصلاح شود، ورود دوباره باز می‌شود
    var o = over();
    if ($("c-closed").hidden === o) { $("c-closed").hidden = !o; $("c-join").hidden = o; $("c-steps").hidden = o; $("c-pdf-note").hidden = o && !!C.pdf; }
    if (o && !$("c-register").hidden && !$("r-start").disabled) view("c-intro"); // فرمِ بازمانده؛ ثبت‌نامِ در حال ارسال قطع نمی‌شود
    return o;
  }

  /* وضعیت مسابقه از سرور */
  var startBtn = $("c-go"), status = $("c-status");
  function setStatus(text) { status.textContent = text; status.hidden = !text; }
  if (!U.live()) {
    $("c-mode").hidden = false;
    startBtn.disabled = true;
    setStatus("ثبت‌نام و آزمون این مسابقه پس از اتصال سرور و بارگذاری سؤال‌ها فعال می‌شود.");
  } else {
    startBtn.disabled = true; startBtn.textContent = "در حال بررسی…";
    U.api({ action: "contestStatus", contestId: C.id }).then(function (r) {
      startBtn.textContent = "شرکت در آزمون";
      if (!r || !r.ok) { setStatus("ارتباط با سرور برقرار نشد."); return; }
      if (!r.ready) { setStatus("سؤال‌های این مسابقه هنوز بارگذاری نشده است."); return; }
      if (!r.open) { setStatus("ثبت‌نام این مسابقه در حال حاضر باز نیست."); return; }
      startBtn.disabled = false; setStatus("");
    }, function () { startBtn.textContent = "شرکت در آزمون"; setStatus("ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید."); });
  }
  lockIfOver();
  setInterval(lockIfOver, 1000);
  startBtn.addEventListener("click", function () { if (lockIfOver()) return; view("c-register"); $("r-first").focus(); });
  $("r-back").addEventListener("click", function () { view("c-intro"); });

  /* ثبت‌نام */
  function latin(s) { return String(s || "").replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; }).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); }
  $("c-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("r-error"); err.hidden = true;
    if (lockIfOver()) return;
    var first = $("r-first").value.replace(/\s+/g, " ").trim(), last = $("r-last").value.replace(/\s+/g, " ").trim();
    var phone = latin($("r-phone").value).replace(/\D/g, ""), code = latin($("r-code").value).replace(/[\s\-_]/g, "");
    var nameRe = /^[\p{L}\p{M}‌ .'\-]{2,40}$/u;
    if (!nameRe.test(first) || !nameRe.test(last)) { err.textContent = "نام و نام خانوادگی را درست وارد کنید."; err.hidden = false; return; }
    if (!/^09\d{9}$/.test(phone)) { err.textContent = "شمارهٔ همراه را به‌صورت ۰۹xxxxxxxxx وارد کنید."; err.hidden = false; return; }
    if (!/^[0-9A-Za-z]{3,20}$/.test(code)) { err.textContent = "کد را درست وارد کنید (فقط رقم یا حروف لاتین)."; err.hidden = false; return; }
    if (!$("r-consent").checked) { err.textContent = "تأیید شرایط استفاده از اطلاعات لازم است."; err.hidden = false; return; }
    var btn = $("r-start"); btn.disabled = true; btn.textContent = "در حال ثبت‌نام…";
    U.api({ action: "contestStart", contestId: C.id, firstName: first, lastName: last, phone: phone, code: code }).then(function (r) {
      btn.disabled = false; btn.textContent = "شروع آزمون";
      if (!r || !r.ok) {
        var M = { ALREADY_SUBMITTED: "با این کد قبلاً در این مسابقه شرکت کرده‌اید.", ALREADY_STARTED: "آزمون با این کد قبلاً آغاز شده و امکان شروع دوباره نیست. با روابط عمومی تماس بگیرید.",
                  CLOSED: "ثبت‌نام این مسابقه باز نیست.", NOT_READY: "سؤال‌های این مسابقه هنوز بارگذاری نشده است.", INVALID: "اطلاعات واردشده معتبر نیست.", BUSY: "سرور شلوغ است؛ چند لحظه بعد تلاش کنید." };
        err.textContent = (r && r.error === "CLOSED" && over() ? OVER : M[r && r.error]) || "ثبت‌نام ممکن نشد؛ دوباره تلاش کنید."; err.hidden = false; return;
      }
      var n = r.questions.length, order = [];
      for (var i = 0; i < n; i++) order.push(i);
      for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = order[j]; order[j] = order[k]; order[k] = t; }
      var now = Date.now();
      state = { v: 1, code: code, token: r.token, questions: r.questions, order: order, idx: 0, shownAt: now,
                deadline: now + totalMs(n), answers: new Array(n).fill(null), times: new Array(n).fill(null), phase: "quiz" };
      save(); startQuiz();
    }, function () { btn.disabled = false; btn.textContent = "شروع آزمون"; err.textContent = "ارتباط با سرور برقرار نشد."; err.hidden = false; });
  });

  /* آزمون */
  function N() { return state.questions.length; }
  function q(pos) { return state.questions[state.order[pos]]; }
  function startQuiz() {
    view("c-quiz");
    var now = Date.now();
    if (now >= state.deadline) return finish();
    if (state.answers[state.idx] !== null) return advance();
    if (now >= state.shownAt + Q_MS) { state.answers[state.idx] = -1; state.times[state.idx] = Q_MS; save(); return advance(); }
    render();
    if (!ticker) ticker = setInterval(tick, 200);
    tick();
  }
  function render() {
    advancing = false;
    var i = state.idx, item = q(i);
    $("q-num").textContent = fa(i + 1); $("q-total").textContent = fa(N());
    $("q-bar").style.width = (i / N() * 100) + "%";
    $("q-text").textContent = fa(i + 1) + ". " + item.q;
    setAns("wait");
    var box = $("q-opts"); while (box.firstChild) box.removeChild(box.firstChild); box.classList.remove("is-locked");
    item.o.forEach(function (text, k) {
      var b = el("button", { "class": "qopt", type: "button", role: "radio", "aria-checked": "false" });
      b.appendChild(el("span", { "class": "qopt__key" }, KEYS[k])); b.appendChild(el("span", null, text));
      b.addEventListener("click", function () { choose(k); });
      box.appendChild(b);
    });
    $("q-text").focus({ preventScroll: true });
  }
  function setAns(kind) {
    var s = $("q-ans"); s.className = "badge" + (kind === "done" ? " badge--live" : kind === "miss" ? " badge--red" : "");
    s.textContent = kind === "done" ? "پاسخ ثبت شد" : kind === "miss" ? "زمان تمام شد — بدون پاسخ" : "در انتظار پاسخ";
  }
  function lock(sel) {
    var box = $("q-opts"); box.classList.add("is-locked");
    Array.prototype.forEach.call(box.children, function (b, k) { b.disabled = true; if (k === sel) { b.classList.add("is-selected"); b.setAttribute("aria-checked", "true"); } });
  }
  function choose(k) {
    if (advancing || state.phase !== "quiz" || state.answers[state.idx] !== null) return;
    var now = Date.now(); if (now >= state.shownAt + Q_MS) return;
    state.answers[state.idx] = k; state.times[state.idx] = now - state.shownAt; save();
    lock(k); setAns("done"); advancing = true; setTimeout(advance, ADV_MS);
  }
  function timeout() {
    if (advancing) return;
    state.answers[state.idx] = -1; state.times[state.idx] = Q_MS; save();
    lock(-1); setAns("miss"); advancing = true; setTimeout(advance, ADV_MS);
  }
  function advance() {
    if (state.phase !== "quiz") return;
    state.idx++;
    if (state.idx >= N()) return finish();
    state.shownAt = Date.now(); save(); render();
    if (!ticker) ticker = setInterval(tick, 200);
    tick();
  }
  function mmss(ms) { var t = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(t / 60), s = t % 60; return fa((m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s); }
  function tick() {
    if (!state || state.phase !== "quiz") return;
    var now = Date.now();
    if (state.shownAt > now) { state.shownAt = now; save(); }
    var totalLeft = state.deadline - now;
    $("q-total-left").textContent = mmss(totalLeft);
    if (totalLeft <= 0) return finish();
    var answered = state.answers[state.idx] !== null;
    var left = answered ? Q_MS - (state.times[state.idx] || 0) : state.shownAt + Q_MS - now;
    left = Math.max(0, Math.min(left, totalLeft, Q_MS));
    var secs = Math.ceil(left / 1000);
    $("q-sec").textContent = fa(secs);
    $("q-ring").style.strokeDashoffset = String(RING * (1 - left / Q_MS));
    $("q-timer").classList.toggle("is-low", secs <= 10);
    if (!answered && left <= 0) timeout();
  }
  function finish() {
    if (ticker) { clearInterval(ticker); ticker = null; }
    for (var i = 0; i < N(); i++) if (state.answers[i] === null) { state.answers[i] = -1; state.times[i] = state.times[i] || 0; }
    state.phase = "submit"; save(); submit();
  }
  function toOriginal(arr) { var out = new Array(N()); for (var p = 0; p < N(); p++) out[state.order[p]] = arr[p]; return out; }
  var tries = 0;
  function submit() {
    view("c-submit"); $("s-error").hidden = true;
    U.api({ action: "contestSubmit", contestId: C.id, code: state.code, token: state.token, answers: toOriginal(state.answers), times: toOriginal(state.times) }).then(function (r) {
      if (r && r.ok) {
        state = { v: 1, phase: "done" }; // نمره عمداً نگه داشته و نمایش داده نمی‌شود
        save(); showResult();
      } else if (r && (r.error === "BAD_TOKEN" || r.error === "NOT_FOUND")) {
        $("s-text").textContent = "این نشست آزمون معتبر نیست. با روابط عمومی تماس بگیرید."; $("s-retry").hidden = true; $("s-error").hidden = false;
      } else retry();
    }, retry);
  }
  function retry() {
    tries++;
    $("s-text").textContent = "ثبت پاسخ‌ها ممکن نشد. پاسخ‌های شما روی این دستگاه محفوظ است."; $("s-retry").hidden = false; $("s-error").hidden = false;
    if (tries <= 3) setTimeout(function () { if (state && state.phase === "submit") submit(); }, 4000 * tries);
  }
  $("s-retry").addEventListener("click", function () { tries = 0; submit(); });
  function showResult() { // نام شرکت‌کننده عمداً نمایش داده نمی‌شود؛ متن ثابت در contest.html است
    view("c-result");
  }
  $("res-new").addEventListener("click", function () {
    if (confirm("پاسخ‌های شما ثبت شده است. صفحه برای شرکت‌کنندهٔ دیگر آماده شود؟")) { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } location.reload(); }
  });
  window.addEventListener("beforeunload", function (e) { if (state && (state.phase === "quiz" || state.phase === "submit")) { e.preventDefault(); e.returnValue = ""; } });
  try { history.pushState({ q: 1 }, "", location.href); } catch (e) { /* ignore */ }
  window.addEventListener("popstate", function () { if (state && state.phase === "quiz") try { history.pushState({ q: 1 }, "", location.href); } catch (e) { /* ignore */ } });

  /* بازیابی پس از بارگذاری مجدد */
  state = load();
  if (state && state.phase === "quiz" && Array.isArray(state.questions)) startQuiz();
  else if (state && state.phase === "submit") submit();
  else if (state && state.phase === "done") showResult();
  else { state = null; view("c-intro"); }
})();
