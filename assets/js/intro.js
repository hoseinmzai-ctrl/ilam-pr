/*
 * ورودی تعاملی صفحهٔ اصلی:
 * ۱) نشان با چرخش کوتاه و محدود سه‌بعدی وارد می‌شود (بدون چرخش کامل یا تصویر آینه‌ای).
 * ۲) با کلیک/لمس یا Enter روی نشان، چهار بخش اصلی با خطوط انرژی از دل نشان بیرون می‌آیند.
 * ۳) انتخاب هر بخش → رفتن به همان صفحه. کلیک دوباره روی نشان یا Escape → نشان به سربرگ می‌رود و صفحهٔ اصلی باز می‌شود.
 * در هر نشست فقط یک بار نمایش داده می‌شود؛ با prefers-reduced-motion یا بدون JavaScript اصلاً نمایش داده نمی‌شود.
 */
(function () {
  "use strict";
  var root = document.documentElement, body = document.body;
  var intro = document.getElementById("intro");
  if (!intro || root.classList.contains("intro-seen")) { body.classList.add("nav-reveal"); return; }

  var SVGNS = "http://www.w3.org/2000/svg";
  var scene = intro.querySelector(".intro__scene");
  var plate = intro.querySelector(".intro__plate");
  var logoBtn = intro.querySelector(".intro__logo");
  var burst = intro.querySelector(".burst");
  var nodes = [].slice.call(burst.querySelectorAll(".burst__node"));
  var hint = intro.querySelector(".intro__skip");
  var brand = document.getElementById("brand-logo");
  var state = "closed"; // closed | open | leaving

  function seen() { try { sessionStorage.setItem("portal_intro_seen", "1"); } catch (e) { /* ignore */ } }

  /* خطوط بین نشان و بخش‌ها (داخل صحنه تا با شیب سه‌بعدی هم‌راستا بمانند) */
  var svg = document.createElementNS(SVGNS, "svg");
  svg.setAttribute("class", "burst__lines"); svg.setAttribute("aria-hidden", "true");
  burst.insertBefore(svg, burst.firstChild);
  var lines = nodes.map(function () {
    var g = document.createElementNS(SVGNS, "g");
    var base = document.createElementNS(SVGNS, "line"); base.setAttribute("class", "burst__line");
    var pulse = document.createElementNS(SVGNS, "line"); pulse.setAttribute("class", "burst__pulse");
    g.appendChild(base); g.appendChild(pulse); svg.appendChild(g);
    return { base: base, pulse: pulse };
  });

  nodes.forEach(function (n) { n.setAttribute("tabindex", "-1"); n.setAttribute("aria-hidden", "true"); });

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

  /* جایگاه بخش‌ها نسبت به مرکز نشان، بسته به اندازهٔ صفحه */
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var sr = scene.getBoundingClientRect(), pr = plate.getBoundingClientRect();
    var cx = pr.left + pr.width / 2 - sr.left, cy = pr.top + pr.height / 2 - sr.top, r = pr.width / 2;
    burst.style.setProperty("--ox", cx + "px"); burst.style.setProperty("--oy", cy + "px");
    var mobile = vw < 760;
    intro.classList.toggle("is-compact", mobile);
    var nodeW = mobile ? 148 : 210;
    var x = mobile ? Math.min(vw * 0.25, 150) : Math.min(Math.max(vw * 0.3, 330), 560, vw / 2 - nodeW / 2 - 20);
    var y = mobile ? r + Math.min(105, vh * 0.15) : Math.min(Math.max(vh * 0.24, r + 40), 250);
    var up = y, down = y;
    // صفحهٔ سه‌بعدی: نشان بالاتر است، پس بخش‌های پایین فاصلهٔ بیشتری می‌گیرند
    if (intro.classList.contains("is-3d")) {
      if (mobile) { x = Math.min(vw * 0.26, 150); up = Math.min(r + 62, Math.max(r + 20, cy + sr.top - 64)); down = Math.max(r + 120, vh - (cy + sr.top) - 178); }
      else { x = Math.min(Math.max(vw * 0.35, 330), 640, vw / 2 - nodeW / 2 - 20); up = Math.min(vh * 0.16, cy + sr.top - 105); down = Math.min(vh * 0.37, vh - (cy + sr.top) - 130); }
    }
    var pos = { tr: [x, -up], tl: [-x, -up], br: [x, down], bl: [-x, down] };
    nodes.forEach(function (n, i) {
      var p = pos[n.getAttribute("data-pos")] || [0, 0];
      n.style.setProperty("--x", p[0] + "px"); n.style.setProperty("--y", p[1] + "px");
      // خط از لبهٔ نشان تا نزدیک بخش
      var len = Math.sqrt(p[0] * p[0] + p[1] * p[1]) || 1, ux = p[0] / len, uy = p[1] / len;
      var x1 = ux * (r + 10), y1 = uy * (r + 10), x2 = p[0] - ux * (mobile ? 40 : 62), y2 = p[1] - uy * (mobile ? 40 : 62);
      var L = Math.max(1, Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)));
      [lines[i].base, lines[i].pulse].forEach(function (l) {
        l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
        l.style.setProperty("--len", L);
      });
      lines[i].base.style.setProperty("--k", i);
    });
  }
  layout();
  window.addEventListener("resize", layout);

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
    state = "open"; seen(); layout();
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
    logoBtn.setAttribute("aria-expanded", "true");
    logoBtn.setAttribute("aria-label", "رفتن به صفحهٔ اصلی پورتال");
    nodes.forEach(function (n) { n.removeAttribute("tabindex"); n.removeAttribute("aria-hidden"); });
    if (hint) hint.textContent = "یکی از بخش‌ها را انتخاب کنید · برای صفحهٔ اصلی دوباره روی نشان بزنید";
    setTimeout(function () { intro.classList.add("is-settled"); }, 1300);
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

  /* رفتن به صفحهٔ اصلی: بخش‌ها به نشان برمی‌گردند و نشان به سربرگ می‌رود */
  function goHome() {
    if (state === "leaving") return;
    state = "leaving"; seen();
    intro.classList.remove("is-settled");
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

  /* انتخاب یک بخش: کارت به سمت بیننده می‌آید و صفحه باز می‌شود */
  nodes.forEach(function (n) {
    n.addEventListener("click", function (e) {
      if (state !== "open" || e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return;
      e.preventDefault(); seen();
      state = "leaving";
      intro.classList.remove("is-settled");
      intro.classList.add("is-choosing"); n.classList.add("is-chosen");
      var href = n.getAttribute("href");
      setTimeout(function () { window.location.href = href; }, 420);
    });
  });

  logoBtn.addEventListener("click", function (e) {
    // با صفحه‌کلید (Enter/Space) تمرکز به اولین بخش می‌رود؛ با ماوس/لمس روی نشان می‌ماند
    if (state === "closed") { open(); if (e.detail === 0) { try { nodes[0].focus({ preventScroll: true }); } catch (err) { /* ignore */ } } }
    else if (state === "open") goHome();
  });
  // حلقهٔ دور نشان فقط برای کسی که با صفحه‌کلید جابه‌جا می‌شود دیده شود، نه هنگام بازشدن صفحه
  document.addEventListener("keydown", function (e) { if (e.key === "Tab" || e.key.indexOf("Arrow") === 0) intro.classList.add("is-kbd"); }, true);
  document.addEventListener("pointerdown", function () { intro.classList.remove("is-kbd"); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state !== "leaving") goHome(); });

  // بازگشت با دکمهٔ «عقب» مرورگر: صفحهٔ اصلی مستقیم نمایش داده شود
  window.addEventListener("pageshow", function (e) { if (e.persisted && !intro.classList.contains("is-done")) finish(); });
})();
