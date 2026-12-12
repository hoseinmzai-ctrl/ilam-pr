/*
 * جلوه‌های سه‌بعدی و اسکرولی سایت — بدون کتابخانه و CDN.
 * - هر عنصر [data-scroll] متغیرهای --p (موقعیت نسبت به مرکز صفحه) و --in (میزان ورود، ۰ تا ۱) را می‌گیرد.
 * - <canvas class="hero__canvas"> در قهرمان هر صفحه: خطوط انرژی و ذره‌های نور با پرسپکتیو؛ فقط وقتی دیده می‌شود اجرا می‌شود.
 * - prefers-reduced-motion: تصویر ثابت و بدون حرکت. موبایل: صحنهٔ سبک‌تر و حداکثر ۳۰ فریم.
 */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = window.matchMedia && window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  if (reduce) document.body.classList.add("no-motion");

  /* ---------- متغیرهای اسکرول ---------- */
  var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-scroll]"));
  var queued = false;
  function update() {
    queued = false;
    var vh = window.innerHeight || 1;
    nodes.forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      var p = reduce ? 0 : ((vh / 2) - (r.top + Math.min(r.height, vh) / 2)) / vh;
      // قهرمان بالای صفحه: در شروع کاملاً پررنگ است و فقط هنگام خارج‌شدن از صفحه محو می‌شود
      if (!reduce && n.classList.contains("hero")) {
        var startBottom = Math.min(r.bottom + window.scrollY, vh * 0.6);
        p = Math.max(0, (startBottom - r.bottom) / vh);
      }
      var inn = reduce ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.7)));
      n.style.setProperty("--p", p.toFixed(4));
      n.style.setProperty("--in", inn.toFixed(4));
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();

  /* ---------- صحنهٔ قهرمان ---------- */
  var hero = document.querySelector(".hero");
  var canvas = hero && hero.querySelector(".hero__canvas");
  var ctx = null;
  try { ctx = canvas && canvas.getContext("2d"); } catch (e) { ctx = null; }
  if (!ctx) return; // جایگزین: نورهای CSS

  var DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
  var W = 0, H = 0, F = 1;
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var big = hero.classList.contains("hero--home");
  var LINES = mobile ? (big ? 7 : 5) : (big ? 13 : 9), PTS = mobile ? 34 : 60, DOTS = mobile ? 20 : (big ? 60 : 36);
  var COLORS = { blue: "110,150,255", red: "255,92,72", gold: "232,196,128" };
  var lines = [], dots = [];
  for (var i = 0; i < LINES; i++) {
    lines.push({ z: 1.6 + rnd() * 5.5, y: -0.55 + rnd() * 1.1, amp: 0.07 + rnd() * 0.18, freq: 1.2 + rnd() * 2.4,
      speed: 0.18 + rnd() * 0.35, phase: rnd() * 6.28, tilt: -0.25 + rnd() * 0.5,
      kind: i % 6 === 2 ? "red" : (i % 6 === 5 ? "gold" : "blue") });
  }
  for (var j = 0; j < DOTS; j++) dots.push({ x: -2.2 + rnd() * 4.4, y: -1.3 + rnd() * 2.6, z: 1 + rnd() * 8, s: 0.6 + rnd() * 1.4, v: 0.02 + rnd() * 0.05 });

  var camZ = 0, pitch = 0, yaw = 0, tYaw = 0, tPitch = 0;
  function project(x, y, z) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    var y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    var zz = z2 - camZ;
    if (zz < 0.35) return null;
    return { x: W / 2 + (x1 / zz) * F, y: H / 2 + (y1 / zz) * F, z: zz };
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    F = Math.min(W, H * 1.6) * 0.9;
    if (reduce) draw(0);
  }
  function heroProgress() {
    var r = hero.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
  }
  function draw(t) {
    var sp = reduce ? 0.1 : heroProgress();
    camZ = sp * 1.8; pitch = -0.08 + sp * 0.4 + tPitch; yaw += (tYaw - yaw) * 0.05;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], prev = null, first = true;
      var alpha = (L.kind === "blue" ? 0.34 : 0.45) * Math.max(0, Math.min(1, (L.z - camZ) / 2.5));
      if (alpha < 0.02) continue;
      ctx.beginPath();
      for (var k = 0; k < PTS; k++) {
        var x = -2.4 + (k / (PTS - 1)) * 4.8;
        var y = L.y + L.tilt * x * 0.3 + Math.sin(x * L.freq + t * L.speed + L.phase) * L.amp + Math.sin(x * 0.7 - t * 0.12) * 0.05;
        var p = project(x, y, L.z + Math.cos(x * 0.9 + L.phase) * 0.35);
        if (!p) { first = true; continue; }
        if (first) { ctx.moveTo(p.x, p.y); first = false; } else ctx.lineTo(p.x, p.y);
        prev = p;
      }
      if (!prev) continue;
      var w = Math.max(0.6, 2.6 / prev.z);
      ctx.strokeStyle = "rgba(" + COLORS[L.kind] + "," + (alpha * 0.35).toFixed(3) + ")"; ctx.lineWidth = w * 4; ctx.stroke();
      ctx.strokeStyle = "rgba(" + COLORS[L.kind] + "," + alpha.toFixed(3) + ")"; ctx.lineWidth = w; ctx.stroke();
    }
    for (var d = 0; d < dots.length; d++) {
      var D = dots[d], dy = reduce ? D.y : ((D.y + t * D.v + 1.3) % 2.6) - 1.3;
      var q = project(D.x, dy, D.z);
      if (!q) continue;
      ctx.fillStyle = "rgba(220,230,255," + Math.max(0, Math.min(0.85, 1.6 / q.z)).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.5, D.s * 2.2 / q.z), 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }
  if (!mobile && !reduce) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tYaw = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 0.12;
      tPitch = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 0.05;
    }, { passive: true });
  }

  var raf = 0, last = 0, t0 = performance.now(), visible = true;
  var gap = mobile ? 1000 / 30 : 0;
  function loop(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= gap) { last = now; draw((now - t0) / 1000); }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce) { draw(0); return; } if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); else stop(); }).observe(hero);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  window.addEventListener("resize", resize);
  resize(); start();
})();
