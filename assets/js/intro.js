/*
 * ورودی تعاملی صفحهٔ اصلی: لوگو داخل یک صفحهٔ سه‌بعدی وارد می‌شود (چرخش کوتاه و محدود، بدون نمایش پشت یا تصویر آینه‌ای)،
 * با کلیک/لمس روی لوگو یا دکمهٔ «ورود به سایت» (و Enter/Space/Escape) به جایگاه سربرگ منتقل می‌شود و منو به‌ترتیب ظاهر می‌شود.
 * در یک نشست فقط یک بار نمایش داده می‌شود. با prefers-reduced-motion یا بدون JavaScript اصلاً نمایش داده نمی‌شود.
 */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  var intro = document.getElementById("intro");
  if (!intro || root.classList.contains("intro-seen")) { body.classList.add("nav-reveal"); return; }

  var plate = intro.querySelector(".intro__plate");
  var logoBtn = intro.querySelector(".intro__logo");
  var enterBtn = intro.querySelector(".intro__enter");
  var brand = document.getElementById("brand-logo");
  var done = false;

  body.classList.add("intro-play");
  body.style.overflow = "hidden";
  if (brand) brand.style.visibility = "hidden";
  setTimeout(function () { try { logoBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 50);

  function finish() {
    intro.classList.add("is-done");
    intro.setAttribute("aria-hidden", "true");
    body.style.overflow = "";
    if (brand) brand.style.visibility = "";
    body.classList.remove("intro-play");
    requestAnimationFrame(function () { body.classList.add("nav-reveal"); });
    var h = document.getElementById("home-title");
    if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  function enter() {
    if (done) return; done = true;
    try { sessionStorage.setItem("portal_intro_seen", "1"); } catch (e) { /* ignore */ }
    var to = brand && brand.getBoundingClientRect();
    var from = plate.getBoundingClientRect();
    intro.classList.add("is-leaving");
    if (!to || !to.width || !plate.animate) { finish(); return; }
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var s = to.width / from.width;
    plate.style.animation = "none";
    var anim = plate.animate([
      { transform: "translate(0,0) scale(1)" },
      { transform: "translate(" + dx * 0.55 + "px," + dy * 0.55 + "px) scale(" + (1 + (s - 1) * 0.55) + ") rotateY(-14deg) rotateX(6deg)", offset: 0.55 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")" }
    ], { duration: 780, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" });
    anim.onfinish = finish;
    setTimeout(function () { if (!intro.classList.contains("is-done")) finish(); }, 1400); // اطمینان
  }

  logoBtn.addEventListener("click", enter);
  enterBtn.addEventListener("click", enter);
  document.addEventListener("keydown", function (e) { if (!done && e.key === "Escape") enter(); });
})();
