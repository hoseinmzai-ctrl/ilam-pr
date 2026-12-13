/*
 * ورودی تعاملی صفحهٔ اصلی:
 * ۱) نشان با چرخش کوتاه و محدود سه‌بعدی وارد می‌شود (بدون چرخش کامل یا تصویر آینه‌ای).
 * ۲) با کلیک/لمس یا Enter روی نشان، هالهٔ نور از پشت آن باز می‌شود، سپس نشان به سربرگ می‌رود و صفحهٔ اصلی پدیدار می‌شود.
 * ۳) Escape → بی‌درنگ به صفحهٔ اصلی.
 * در هر نشست فقط یک بار نمایش داده می‌شود؛ با prefers-reduced-motion یا بدون JavaScript اصلاً نمایش داده نمی‌شود.
 */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  var intro = document.getElementById("intro");
  if (!intro || root.classList.contains("intro-seen")) { body.classList.add("nav-reveal"); return; }

  var scene = intro.querySelector(".intro__scene");
  var plate = intro.querySelector(".intro__plate");
  var logoBtn = intro.querySelector(".intro__logo");
  var hint = intro.querySelector(".intro__skip");
  var brand = document.getElementById("brand-logo");
  var state = "closed"; // closed | open | leaving
  var HALO = 850; // مدت باز شدن هالهٔ نور پیش از ورود (هزارم ثانیه)

  function seen() { try { sessionStorage.setItem("portal_intro_seen", "1"); } catch (e) { /* ignore */ } }

  /* تا وقتی ورودی باز است، بخش‌های پشت آن با Tab در دسترس نباشند */
  function lockBackground(on) {
    [].forEach.call(body.children, function (n) {
      if (n === intro || n.tagName === "SCRIPT") return;
      if (on) n.setAttribute("inert", ""); else n.removeAttribute("inert");
    });
  }
  lockBackground(true);

  /* تا آماده شدن صحنهٔ سه‌بعدی، نشان و نوشته‌های ساده یک لحظه چشمک نزنند؛ intro3d.js این کلاس را برمی‌دارد */
  intro.classList.add("is-wait");
  setTimeout(function () { intro.classList.remove("is-wait"); }, 2500);

  body.classList.add("intro-play");
  body.style.overflow = "hidden";
  if (brand) brand.style.visibility = "hidden";
  setTimeout(function () { try { logoBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 50);

  /* شیب ملایم صحنه با حرکت نشانگر (فقط ماوس؛ حداکثر چند درجه) */
  if (window.matchMedia && matchMedia("(pointer: fine)").matches) {
    intro.addEventListener("pointermove", function (e) {
      if (state === "leaving") return;
      var rx = (e.clientX / window.innerWidth - 0.5) * 10, ry = (e.clientY / window.innerHeight - 0.5) * -8;
      scene.style.setProperty("--tilt-y", rx.toFixed(2) + "deg"); scene.style.setProperty("--tilt-x", ry.toFixed(2) + "deg");
    });
    intro.addEventListener("pointerleave", function () { scene.style.setProperty("--tilt-y", "0deg"); scene.style.setProperty("--tilt-x", "0deg"); });
  }

  function open() {
    if (state !== "closed") return;
    state = "open"; seen();
    plate.style.animation = "none";
    if (plate.animate) {
      plate.animate([
        { transform: "scale(1)" },
        { transform: "scale(.9) rotateX(8deg)", offset: 0.35 },
        { transform: "scale(1.06) rotateY(-6deg)", offset: 0.7 },
        { transform: "scale(1)" }
      ], { duration: 650, easing: "cubic-bezier(.3,.7,.2,1)" });
    }
    intro.classList.add("is-open");
    if (hint) { hint.style.animation = "none"; hint.style.opacity = "0"; }
    setTimeout(goHome, HALO);
  }

  function finish() {
    intro.classList.add("is-done");
    intro.setAttribute("aria-hidden", "true");
    lockBackground(false);
    body.style.overflow = "";
    if (brand) brand.style.visibility = "";
    body.classList.remove("intro-play");
    requestAnimationFrame(function () { body.classList.add("nav-reveal"); });
    var h = document.getElementById("home-title");
    if (h) { h.setAttribute("tabindex", "-1"); try { h.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  }

  /* رفتن به صفحهٔ اصلی: نشان به سربرگ می‌رود */
  function goHome() {
    if (state === "leaving") return;
    state = "leaving"; seen();
    intro.classList.add("is-leaving");
    scene.style.setProperty("--tilt-y", "0deg"); scene.style.setProperty("--tilt-x", "0deg");
    var to = brand && brand.getBoundingClientRect();
    var from = plate.getBoundingClientRect();
    if (!to || !to.width || !plate.animate) { finish(); return; }
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    var s = to.width / from.width;
    plate.style.animation = "none";
    var anim = plate.animate([
      { transform: "translate(0,0) scale(1)" },
      { transform: "translate(" + dx * 0.55 + "px," + dy * 0.55 + "px) scale(" + (1 + (s - 1) * 0.55) + ") rotateY(-14deg) rotateX(6deg)", offset: 0.55 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")" }
    ], { duration: 780, delay: 180, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" });
    anim.onfinish = finish;
    setTimeout(function () { if (!intro.classList.contains("is-done")) finish(); }, 1600); // اطمینان
  }

  logoBtn.addEventListener("click", open);
  // حلقهٔ دور نشان فقط برای کسی که با صفحه‌کلید جابه‌جا می‌شود دیده شود، نه هنگام بازشدن صفحه
  document.addEventListener("keydown", function (e) { if (e.key === "Tab" || e.key.indexOf("Arrow") === 0) intro.classList.add("is-kbd"); }, true);
  document.addEventListener("pointerdown", function () { intro.classList.remove("is-kbd"); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state !== "leaving") goHome(); });

  // بازگشت با دکمهٔ «عقب» مرورگر: صفحهٔ اصلی مستقیم نمایش داده شود
  window.addEventListener("pageshow", function (e) { if (e.persisted && !intro.classList.contains("is-done")) finish(); });
})();
