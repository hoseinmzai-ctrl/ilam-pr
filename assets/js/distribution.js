/*
 * ماکت سه‌بعدی توزیع فرآورده (صفحهٔ اصلی) — WebGL خالص، بدون کتابخانه و CDN.
 * پالایشگاه ← خط لوله ← انبار نفت ← نفتکش ← جایگاه ← خانه‌ها. نمادین است و نقشه یا تأسیسات واقعی نیست.
 * - فقط وقتی دیده می‌شود اجرا می‌شود؛ موبایل: ۳۰ فریم و دوربین همراه نفتکش.
 * - prefers-reduced-motion: تصویر ثابت. بدون WebGL: فقط کارت‌های مراحل نمایش داده می‌شوند.
 */
(function () {
  "use strict";

  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)"), mobile = mq("(max-width: 760px), (pointer: coarse)");

  /* ---------- ابزار ساخت مدل: هر رأس = مکان، بردار عمود، رنگ، درخشندگی ---------- */
  function hex(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
  var C = {
    ground: hex("#2b4b86"), side: hex("#152a5e"), road: hex("#18224a"), dash: hex("#f0c879"), pad: hex("#48649f"),
    white: hex("#f4f1ea"), grey: hex("#a9b6d3"), steel: hex("#7f90b8"), red: hex("#e3241b"), gold: hex("#e0b25c"),
    blue: hex("#3f6fe0"), navy: hex("#1b2f6b"), dark: hex("#101a3c"), glass: hex("#a9ccff"), lamp: hex("#ffd889"),
    tree: hex("#3f9a86"), tree2: hex("#2f7f78"), roof: hex("#d4573f"), wall: hex("#efe3cd"), snow: hex("#e9effc"), mt: hex("#3a5fb2"), mt2: hex("#2c4a92")
  };
  function Mesh() { this.d = []; }
  Mesh.prototype = {
    v: function (p, n, c, e) { this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], e || 0); },
    tri: function (a, b, c, col, e, up) {
      var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      var n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
      if (up && n[1] < 0) l = -l;
      n = [n[0] / l, n[1] / l, n[2] / l];
      this.v(a, n, col, e); this.v(b, n, col, e); this.v(c, n, col, e);
    },
    quad: function (a, b, c, d, n, col, e) {
      var self = this; [a, b, c, a, c, d].forEach(function (p) { self.v(p, n, col, e); });
    },
    // جعبه: مرکز x,z ؛ کف y
    box: function (x, y, z, w, h, d, col, e) {
      var a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h;
      this.quad([a, t, f], [b, t, f], [b, t, k], [a, t, k], [0, 1, 0], col, e);
      this.quad([a, y, f], [b, y, f], [b, t, f], [a, t, f], [0, 0, 1], col, e);
      this.quad([a, y, k], [b, y, k], [b, t, k], [a, t, k], [0, 0, -1], col, e);
      this.quad([b, y, f], [b, y, k], [b, t, k], [b, t, f], [1, 0, 0], col, e);
      this.quad([a, y, f], [a, y, k], [a, t, k], [a, t, f], [-1, 0, 0], col, e);
    },
    // استوانه/مخروط از نقطهٔ p به q با شعاع r و r2
    tube: function (p, q, r, r2, seg, col, e, caps) {
      var ax = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(ax[0], ax[1], ax[2]); ax = ax.map(function (k) { return k / L; });
      var h = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      var u = [ax[1] * h[2] - ax[2] * h[1], ax[2] * h[0] - ax[0] * h[2], ax[0] * h[1] - ax[1] * h[0]], ul = Math.hypot(u[0], u[1], u[2]); u = u.map(function (k) { return k / ul; });
      var w = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
      var neg = [-ax[0], -ax[1], -ax[2]], sl = (r - r2) / L;
      function at(o, rr, n) { return [o[0] + n[0] * rr, o[1] + n[1] * rr, o[2] + n[2] * rr]; }
      for (var i = 0; i < seg; i++) {
        var t0 = i / seg * 6.28319, t1 = (i + 1) / seg * 6.28319;
        var n0 = [0, 1, 2].map(function (k) { return u[k] * Math.cos(t0) + w[k] * Math.sin(t0); }), n1 = [0, 1, 2].map(function (k) { return u[k] * Math.cos(t1) + w[k] * Math.sin(t1); });
        var m0 = [0, 1, 2].map(function (k) { return n0[k] + ax[k] * sl; }), m1 = [0, 1, 2].map(function (k) { return n1[k] + ax[k] * sl; });
        var a = at(p, r, n0), b = at(p, r, n1), c = at(q, r2, n1), d = at(q, r2, n0);
        this.v(a, m0, col, e); this.v(b, m1, col, e); this.v(c, m1, col, e); this.v(a, m0, col, e); this.v(c, m1, col, e); this.v(d, m0, col, e);
        if (caps !== false) {
          this.v(q, ax, col, e); this.v(d, ax, col, e); this.v(c, ax, col, e);
          this.v(p, neg, col, e); this.v(a, neg, col, e); this.v(b, neg, col, e);
        }
      }
    },
    cyl: function (x, y, z, r, h, seg, col, r2, e) { this.tube([x, y, z], [x, y + h, z], r, r2 == null ? r : r2, seg, col, e); },
    ball: function (x, y, z, r, col, e) {
      var A = 12, B = 8, self = this;
      function pt(i, j) { var a = i / A * 6.28319, b = j / B * 3.14159; return [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; }
      function put(n) { self.v([x + n[0] * r, y + n[1] * r, z + n[2] * r], n, col, e); }
      for (var i = 0; i < A; i++) for (var j = 0; j < B; j++) { var a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);[a, b, c, a, c, d].forEach(put); }
    },
    tree: function (x, z, s) { this.cyl(x, 0, z, 0.06 * s, 0.3 * s, 5, C.dark); this.cyl(x, 0.25 * s, z, 0.36 * s, 0.7 * s, 7, C.tree2, 0); this.cyl(x, 0.6 * s, z, 0.27 * s, 0.62 * s, 7, C.tree, 0); },
    house: function (x, z, w, d, h, col) {
      this.box(x, 0, z, w, h, d, col || C.wall);
      var a = x - w / 2 - 0.1, b = x + w / 2 + 0.1, f = z + d / 2 + 0.1, k = z - d / 2 - 0.1, t = h + w * 0.42;
      this.tri([a, h, f], [x, t, f], [x, t, k], C.roof, 0, 1); this.tri([a, h, f], [x, t, k], [a, h, k], C.roof, 0, 1);
      this.tri([b, h, f], [x, t, f], [x, t, k], C.roof, 0, 1); this.tri([b, h, f], [x, t, k], [b, h, k], C.roof, 0, 1);
      this.quad([a + 0.1, h, f - 0.1], [b - 0.1, h, f - 0.1], [x, t - 0.06, f - 0.1], [x, t - 0.06, f - 0.1], [0, 0, 1], col || C.wall);
      this.box(x - w * 0.24, h * 0.42, z + d / 2, w * 0.2, h * 0.32, 0.03, C.lamp, 0.95); this.box(x + w * 0.2, 0, z + d / 2, w * 0.2, h * 0.62, 0.03, C.navy);
      this.box(x + w * 0.28, h, z - d * 0.2, 0.13, w * 0.42, 0.13, C.grey);
    }
  };
  // دستگاه بدون WebGL: تصویر ثابت همان مدل (assets/img/still-*.webp) به‌جای جای خالی
  function still(root, view, name, small) {
    var p = document.createElement("picture"), i = document.createElement("img"); p.className = "gl-still";
    if (small) { var s = document.createElement("source"); s.media = "(max-width: 760px)"; s.srcset = "assets/img/still-" + small + ".webp?v=1"; p.appendChild(s); }
    i.alt = ""; i.src = "assets/img/still-" + name + ".webp?v=1"; p.appendChild(i); view.appendChild(p); root.classList.add("is-still");
  }
  window.GL3D = { Mesh: Mesh, hex: hex, C: C, still: still }; // مشترک با ideas3d.js

  var root = document.getElementById("dist");
  if (!root) return;
  var view = root.querySelector(".dist__view"), canvas = root.querySelector("canvas"), desc = root.querySelector(".dist__desc");
  var buttons = [].slice.call(root.querySelectorAll("[data-stage]")), resetBtn = root.querySelector(".dist__reset");
  var gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
  if (!gl) { still(root, view, "dist", "dist-m"); return; }

  /* ---------- مسیر بستهٔ جاده (نفتکش‌ها می‌روند و برمی‌گردند) ---------- */
  var KEY = [[2.6, 4], [-1, 4.4], [-5, 4], [-9.2, 4.5], [-12.6, 2.9], [-12.7, -0.3], [-9, -2], [-4.5, -1.7], [-0.4, -2.4], [3.4, -1.9], [4.9, 1]];
  var PATH = [], LEN = 0;
  (function () {
    var n = KEY.length, S = 40, i, j;
    for (i = 0; i < n; i++) {
      var a = KEY[(i + n - 1) % n], b = KEY[i], c = KEY[(i + 1) % n], d = KEY[(i + 2) % n];
      for (j = 0; j < S; j++) {
        var t = j / S, t2 = t * t, t3 = t2 * t;
        PATH.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); }));
      }
    }
    PATH.forEach(function (p, i) { p[2] = LEN; var q = PATH[(i + 1) % PATH.length]; LEN += Math.hypot(q[0] - p[0], q[1] - p[1]); });
  })();
  function along(s) {
    s = ((s % LEN) + LEN) % LEN;
    var lo = 0, hi = PATH.length - 1;
    while (lo < hi) { var m = (lo + hi + 1) >> 1; if (PATH[m][2] <= s) lo = m; else hi = m - 1; }
    var p = PATH[lo], q = PATH[(lo + 1) % PATH.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = (s - p[2]) / L;
    return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, a: Math.atan2(-(q[1] - p[1]), q[0] - p[0]) };
  }
  function nearRoad(x, z, r) { return PATH.some(function (p) { return Math.hypot(p[0] - x, p[1] - z) < r; }); }

  /* ---------- صحنهٔ ثابت ---------- */
  var X0 = -15.6, X1 = 17.4, Z0 = -11.5, Z1 = 6.6;
  var land = new Mesh(), solid = new Mesh();
  land.box((X0 + X1) / 2, -0.9, (Z0 + Z1) / 2, X1 - X0, 0.9, Z1 - Z0, C.side);
  land.quad([X0, 0.005, Z1], [X1, 0.005, Z1], [X1, 0.005, Z0], [X0, 0.005, Z0], [0, 1, 0], C.ground);
  land.box((X0 + X1) / 2, -0.16, Z1 + 0.01, X1 - X0, 0.16, 0.02, C.gold);
  (function road() {
    var n = PATH.length, w = 0.62;
    function side(i, o) { var p = PATH[i % n], a = PATH[(i + n - 1) % n], b = PATH[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [p[0] - dz / l * o, p[1] + dx / l * o]; }
    function strip(i, o1, o2, y, c, e) {
      var a = side(i, o1), b = side(i, o2), d = side(i + 1, o2), f = side(i + 1, o1);
      land.quad([a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [f[0], y, f[1]], [0, 1, 0], c, e);
    }
    for (var i = 0; i < n; i++) { strip(i, -w, w, 0.025, C.road); strip(i, -w - 0.07, -w, 0.025, C.steel); strip(i, w, w + 0.07, 0.025, C.steel); if (i % 10 < 5) strip(i, -0.035, 0.035, 0.035, C.dash, 0.5); }
  })();
  function pad(x, z, w, d) { land.box(x, 0, z, w, 0.03, d, C.pad); }

  // کوه‌های زاگرس (انتزاعی)
  (function () {
    var peaks = [[-13, -8.4, 3], [-9.6, -8.9, 4.5], [-6, -8.1, 3.3], [-2.6, -9, 5.2], [1.2, -8.2, 3.6], [4.8, -9, 4.7], [8.6, -8.3, 3.4], [12, -9, 4.4], [15, -8.6, 2.8]];
    var nx = 44, nz = 9, za = Z0, zb = -5.4;
    function h(i, j) {
      var x = X0 + (X1 - X0) * i / nx, z = za + (zb - za) * j / nz;
      var jx = ((i * 73 + j * 37) % 11) / 11 - 0.5, jz = ((i * 29 + j * 91) % 13) / 13 - 0.5, y = 0;
      if (i > 0 && i < nx) x += jx * 0.5; if (j > 0 && j < nz) z += jz * 0.4;
      peaks.forEach(function (p) { y = Math.max(y, p[2] - Math.abs(x - p[0]) * 1.15 - Math.abs(z - p[1]) * 1.5); });
      if (i === 0 || i === nx || j === 0 || j === nz) y = 0; else y += (jx + 0.5) * 0.3;
      return [x, y, z];
    }
    for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) {
      [[h(i, j), h(i + 1, j), h(i + 1, j + 1)], [h(i, j), h(i + 1, j + 1), h(i, j + 1)]].forEach(function (t) {
        var y = (t[0][1] + t[1][1] + t[2][1]) / 3;
        if (y < 0.02) return;
        land.tri(t[0], t[1], t[2], y > 3.1 ? C.snow : (y > 1.5 ? C.mt : C.mt2), 0, 1);
      });
    }
  })();

  // ۱. پالایشگاه
  pad(14.2, -0.6, 5, 6.6);
  [[12.9, -2.6, 0.36, 4.2], [13.9, -2.8, 0.28, 3.3], [14.8, -2.6, 0.42, 4.9]].forEach(function (t) {
    solid.cyl(t[0], 0, t[1], t[2], t[3], 14, C.white); solid.ball(t[0], t[3], t[1], t[2], C.white);
    for (var k = 1; k < 4; k++) solid.cyl(t[0], t[3] * k / 4, t[1], t[2] + 0.1, 0.07, 14, C.gold);
  });
  solid.cyl(16, 0, -2.9, 0.13, 5.4, 8, C.grey, 0.09); solid.cyl(16, 4.3, -2.9, 0.14, 0.4, 8, C.red);
  [[13, 1.2], [14.7, 1.2]].forEach(function (p) { [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].forEach(function (o) { solid.cyl(p[0] + o[0], 0, p[1] + o[1], 0.05, 0.75, 5, C.grey); }); solid.ball(p[0], 1, p[1], 0.66, C.grey); solid.cyl(p[0], 0.96, p[1], 0.69, 0.08, 16, C.red); });
  for (var r = 0; r < 4; r++) { solid.box(12.4 + r * 1.2, 0, -0.75, 0.08, 1.15, 0.08, C.steel); solid.box(12.4 + r * 1.2, 0, -0.15, 0.08, 1.15, 0.08, C.steel); }
  [-0.7, -0.45, -0.2].forEach(function (z, i) { solid.tube([12, 1.2, z], [16.4, 1.2, z], 0.08, 0.08, 8, [C.gold, C.white, C.red][i]); });
  solid.box(16, 0, 1.2, 0.9, 0.8, 1.4, C.wall); solid.box(16, 0.3, 1.91, 0.6, 0.25, 0.03, C.lamp, 0.95);

  // خط لوله تا انبار
  var PIPE = [[12.1, 0.5, 2.9], [9.3, 0.5, 2.9], [6.4, 0.5, 2.9]];
  solid.tube([12.1, 0.5, 2.9], [6.4, 0.5, 2.9], 0.13, 0.13, 10, C.gold); solid.tube([12.1, 0.5, 2.9], [12.1, 0.5, 1.2], 0.13, 0.13, 10, C.gold); solid.tube([6.4, 0.5, 2.9], [6.4, 0.5, 0.6], 0.13, 0.13, 10, C.gold);
  solid.ball(12.1, 0.5, 2.9, 0.18, C.gold); solid.ball(6.4, 0.5, 2.9, 0.18, C.gold);
  for (r = 0; r < 6; r++) solid.box(6.9 + r * 0.95, 0, 2.9, 0.12, 0.4, 0.3, C.steel);

  // ۲. انبار نفت
  pad(8.6, -0.9, 5, 6);
  [[7.5, -2.5, 1.05, 1.7, C.red], [10.1, -2.5, 1.05, 1.7, C.blue], [7.8, 0.4, 0.95, 1.4, C.gold], [10.1, 0.4, 0.95, 1.4, C.red]].forEach(function (t) {
    solid.cyl(t[0], 0, t[1], t[2], t[3], 26, C.white); solid.cyl(t[0], t[3], t[1], t[2] + 0.04, 0.22, 26, C.grey, 0.12);
    solid.cyl(t[0], t[3] * 0.62, t[1], t[2] + 0.02, 0.2, 26, t[4]);
    for (var k = 0; k < 9; k++) { var a = 0.5 + k * 0.16; solid.box(t[0] + Math.cos(a) * (t[2] + 0.1), t[3] * (k + 0.4) / 9, t[1] + Math.sin(a) * (t[2] + 0.1), 0.17, 0.05, 0.17, C.steel); }
  });
  // سکوی بارگیری روی جاده
  (function () {
    var x = 4.85, z = 0.9;
    [[-1.05, -0.7], [1.05, -0.7], [-1.05, 0.7], [1.05, 0.7]].forEach(function (o) { solid.box(x + o[0], 0, z + o[1], 0.1, 1.55, 0.1, C.white); });
    solid.box(x, 1.55, z, 2.5, 0.14, 1.8, C.red); solid.box(x, 1.5, z, 2.2, 0.05, 1.5, C.lamp, 0.9);
    solid.tube([6.4, 0.5, 0.6], [6.4, 1.35, 0.6], 0.09, 0.09, 8, C.gold); solid.tube([6.4, 1.35, 0.6], [5, 1.35, 0.6], 0.09, 0.09, 8, C.gold);
  })();

  // ۴. جایگاه سوخت
  pad(-4.3, 1.2, 5, 3.6);
  [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.8], [1.5, 0.8]].forEach(function (o) { solid.box(-4 + o[0], 0, 1.7 + o[1], 0.13, 1.5, 0.13, C.white); });
  solid.box(-4, 1.5, 1.8, 3.9, 0.3, 2.2, C.white); solid.box(-4, 1.56, 1.8, 3.96, 0.13, 2.26, C.red); solid.box(-4, 1.47, 1.8, 3.4, 0.03, 1.8, C.lamp, 0.95);
  [-1.5, 1.5].forEach(function (o) { solid.box(-4 + o, 0, 1.8, 0.62, 0.1, 1.2, C.grey); [-0.28, 0.28].forEach(function (k) { solid.box(-4 + o, 0.1, 1.8 + k, 0.32, 0.72, 0.26, C.blue); solid.box(-4 + o, 0.54, 1.8 + k + 0.135, 0.22, 0.18, 0.02, C.lamp, 1); }); });
  solid.box(-4.4, 0, 0, 2.6, 0.95, 0.9, C.wall); solid.box(-4.4, 0.95, 0, 2.75, 0.1, 1.05, C.navy); solid.box(-4.7, 0.25, 0.46, 1.5, 0.42, 0.03, C.lamp, 0.95);
  solid.box(-1.4, 0, 2.9, 0.1, 2.2, 0.1, C.grey); solid.box(-1.4, 1.5, 2.9, 0.75, 0.75, 0.12, C.red); solid.box(-1.4, 1.7, 2.97, 0.5, 0.35, 0.02, C.lamp, 1);
  function car(m, x, y, z, col) { // رو به +x
    m.box(x, y + 0.12, z, 0.86, 0.2, 0.42, col); m.box(x - 0.04, y + 0.32, z, 0.46, 0.17, 0.36, C.glass);
    m.box(x - 0.04, y + 0.48, z, 0.4, 0.03, 0.35, col);
    [[-0.26, 0.2], [0.26, 0.2], [-0.26, -0.2], [0.26, -0.2]].forEach(function (o) { m.tube([x + o[0], y + 0.1, z + o[1] - 0.04], [x + o[0], y + 0.1, z + o[1] + 0.04], 0.1, 0.1, 10, C.dark); });
    m.box(x + 0.43, y + 0.18, z, 0.02, 0.07, 0.34, C.lamp, 1); m.box(x - 0.43, y + 0.18, z, 0.02, 0.07, 0.34, C.red, 0.8);
  }
  car(solid, -4, 0.03, 2, C.gold);

  // ۵. خانه‌ها
  [[-8, 0.5, 1.1, 1, 0.8], [-9.9, 0.3, 1.2, 1.1, 0.9], [-9, 2.6, 1.15, 1, 0.8], [-11, 2, 1, 1, 0.75], [-7.2, 2.6, 0.9, 0.9, 0.7], [-8, -4, 1.2, 1.1, 0.9], [-10.4, -4.2, 1.1, 1, 0.8], [-12.8, -3.6, 1.2, 1.1, 0.9], [-14.4, -1.4, 1, 1, 0.8], [-14.5, 2.6, 1, 1, 0.8]].forEach(function (h, i) { solid.house(h[0], h[1], h[2], h[3], h[4], i % 3 === 1 ? C.white : C.wall); });

  // درخت‌ها
  [[-1, 1], [0.4, 0.2], [1.6, 1.8], [2.6, 0.2], [0.6, 2.4], [-0.2, -0.6], [-6.4, 0], [-11.4, 0.4], [-14.7, 5.3], [-11.4, 5.8], [-6.6, 5.8], [-2.8, 5.9], [1, 5.9], [4.4, 5.4], [7, 5.2], [9.6, 5.6], [12.6, 5.1], [15.6, 4.6], [-5.6, -4.2], [-3.4, -4.6], [-1, -4.4], [1.6, -4.5], [4.6, -4.6], [-14.8, -4.6], [5.5, -3.9], [16.4, 5.7], [3.2, -3.7], [-13.2, 5.9], [11.2, 4.6], [-4.4, -3.4]].forEach(function (t, i) {
    if (!nearRoad(t[0], t[1], 0.95)) solid.tree(t[0], t[1], 0.85 + (i * 37 % 10) / 18);
  });

  /* ---------- وسایل نقلیه (رو به +x، مرکز در مبدأ) ---------- */
  function wheels(m, xs, w) { xs.forEach(function (x) { [-w, w].forEach(function (z) { m.tube([x, 0.15, z - 0.06], [x, 0.15, z + 0.06], 0.15, 0.15, 12, C.dark); m.tube([x, 0.15, z - 0.065], [x, 0.15, z + 0.065], 0.07, 0.07, 8, C.grey); }); }); }
  var cab = new Mesh(), tank = new Mesh(), carA = new Mesh(), carB = new Mesh(), pulse = new Mesh(), flame = new Mesh();
  cab.box(0.1, 0.22, 0, 0.62, 0.66, 0.6, C.red); cab.box(0.42, 0.52, 0, 0.02, 0.28, 0.5, C.glass); cab.box(0.12, 0.54, 0, 0.3, 0.24, 0.62, C.glass);
  cab.box(-0.35, 0.18, 0, 0.5, 0.1, 0.44, C.dark); cab.box(0.42, 0.28, 0.2, 0.03, 0.09, 0.12, C.lamp, 1); cab.box(0.42, 0.28, -0.2, 0.03, 0.09, 0.12, C.lamp, 1); wheels(cab, [0.22, -0.38], 0.27);
  tank.tube([-1.05, 0.62, 0], [0.95, 0.62, 0], 0.35, 0.35, 20, C.white); tank.tube([0.95, 0.62, 0], [1.05, 0.62, 0], 0.35, 0.22, 20, C.grey); tank.tube([-1.15, 0.62, 0], [-1.05, 0.62, 0], 0.22, 0.35, 20, C.grey);
  [-0.55, 0, 0.55].forEach(function (x) { tank.tube([x - 0.03, 0.62, 0], [x + 0.03, 0.62, 0], 0.365, 0.365, 20, C.steel); tank.cyl(x, 0.95, 0, 0.1, 0.08, 10, C.grey); });
  tank.box(0, 0.56, 0, 1.9, 0.11, 0.72, C.red); tank.box(0, 0.2, 0, 2, 0.08, 0.42, C.dark); tank.box(-1.1, 0.26, 0, 0.03, 0.09, 0.5, C.red, 0.9); wheels(tank, [-0.85, -0.5], 0.27);
  car(carA, 0, 0, 0, C.blue); car(carB, 0, 0, 0, C.white);
  pulse.ball(0, 0, 0, 0.21, C.lamp, 1); flame.cyl(0, 0, 0, 0.17, 0.75, 8, hex("#ff9a3d"), 0, 1); flame.cyl(0, 0, 0, 0.09, 0.5, 8, C.lamp, 0, 1);

  /* ---------- WebGL ---------- */
  var VS = "attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform vec4 m;uniform vec4 t;uniform mediump float sh;uniform mediump vec3 L;varying vec3 vc;varying vec3 vn;varying float ve;varying float vy;" +
    "void main(){vec3 q=p*vec3(1.,m.w,1.);vec3 w=vec3(q.x*m.x+q.z*m.y,q.y,-q.x*m.y+q.z*m.x)*t.w+t.xyz;vn=vec3(n.x*m.x+n.z*m.y,n.y,-n.x*m.y+n.z*m.x);" +
    "if(sh>.5){w-=L*((w.y-.045)/L.y);}vc=c;ve=e;vy=w.y;gl_Position=vp*vec4(w,1.);}";
  var FS = "precision mediump float;varying vec3 vc;varying vec3 vn;varying float ve;varying float vy;uniform mediump float sh;uniform mediump vec3 L;" +
    "void main(){if(sh>.5){gl_FragColor=vec4(.01,.03,.12,.42)*vec4(.42,.42,.42,1.);return;}vec3 N=normalize(vn);float d=max(dot(N,L),0.);float s=.5+.5*N.y;" +
    "vec3 l=mix(vec3(.30,.34,.52),vec3(.50,.56,.74),s)+vec3(1.,.87,.68)*d*.72;float r=max(dot(N,normalize(vec3(-.6,.25,.5))),0.);l+=vec3(.12,.2,.42)*r*.5;gl_FragColor=vec4(mix(vc*l,vc*1.08,ve),1.);}";
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var prog, loc = {}, light = (function () { var a = [0.55, 0.85, 0.5], l = Math.hypot(a[0], a[1], a[2]); return a.map(function (k) { return k / l; }); })();
  var meshes = { land: land, solid: solid, cab: cab, tank: tank, carA: carA, carB: carB, pulse: pulse, flame: flame }, bufs = {};
  function setup() {
    prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    ["vp", "m", "t", "sh", "L"].forEach(function (k) { loc[k] = gl.getUniformLocation(prog, k); });
    ["p", "n", "c", "e"].forEach(function (k) { loc["a" + k] = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(loc["a" + k]); });
    Object.keys(meshes).forEach(function (k) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(meshes[k].d), gl.STATIC_DRAW); bufs[k] = { b: b, n: meshes[k].d.length / 10 }; });
    gl.uniform3fv(loc.L, light); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  function put(k, x, y, z, a, sy) {
    var b = bufs[k]; gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
    gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(loc.an, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(loc.ac, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(loc.ae, 1, gl.FLOAT, false, 40, 36);
    gl.uniform4f(loc.m, Math.cos(a || 0), Math.sin(a || 0), 0, sy || 1); gl.uniform4f(loc.t, x || 0, y || 0, z || 0, 1); gl.drawArrays(gl.TRIANGLES, 0, b.n);
  }

  /* ---------- دوربین ---------- */
  var FOV = 0.46, W = 0, H = 0, vp = new Float32Array(16);
  var STAGES = {
    refinery: { x: 13.6, y: 2.5, z: -0.9, r: 5.6, yaw: 0.3, pitch: 0.34, at: [14.2, 6, -2.6] },
    depot: { x: 8, y: 0.8, z: -0.3, r: 4.8, yaw: -0.3, pitch: 0.5, at: [8.8, 2.9, -2.4] },
    truck: { x: 0, y: 0.5, z: 0, r: 3.4, yaw: 0.35, pitch: 0.42, at: null },
    station: { x: -4, y: 0.7, z: 1.4, r: 3.9, yaw: -0.3, pitch: 0.4, at: [-4, 2.7, 1.6] },
    home: { x: -10, y: 0.5, z: 0.8, r: 4.8, yaw: 0.35, pitch: 0.46, at: [-9.9, 3.1, -0.6] }
  };
  var stage = null, cam = null, user = 0, drag = null, clock = 0, SPEED = 1.15;
  function narrow() { return W < 760; }
  function goal() {
    var lead = along(clock * SPEED), s = stage && STAGES[stage], asp = Math.min(W, 1400) / H, g;
    if (s) { g = { x: s.x, y: s.y, z: s.z, r: s.r, yaw: s.yaw, pitch: s.pitch }; if (stage === "truck") { g.x = lead.x; g.z = lead.z; } }
    else if (narrow()) g = { x: Math.max(-9, Math.min(10.5, lead.x * 1.15 + 1.2)), y: 1, z: -0.6, r: 7.6, yaw: 0.12, pitch: 0.46 };
    else g = { x: 0.9, y: 1.1, z: -1.2, r: 21, yaw: Math.sin(clock * 0.16) * 0.1, pitch: 0.44 };
    // فاصله طوری که عرض (یا ارتفاع) موضوع در قاب جا شود
    g.d = Math.max(g.r / (Math.tan(FOV / 2) * asp), (s ? g.r * 0.72 : (narrow() ? 4.5 : 6)) / Math.tan(FOV / 2));
    return g;
  }
  function step(dt) {
    var g = goal(), k = !cam || reduce ? 1 : 1 - Math.exp(-dt * (stage === "truck" ? 4 : 2.6));
    if (!cam) cam = {};
    ["x", "y", "z", "d", "yaw", "pitch"].forEach(function (q) { cam[q] = cam[q] == null ? g[q] : cam[q] + (g[q] - cam[q]) * k; });
  }
  function matrix() {
    var yaw = cam.yaw + user, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    var f = [-sy * cp, -sp, -cy * cp], s = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp];
    var e = [cam.x - f[0] * cam.d, cam.y - f[1] * cam.d, cam.z - f[2] * cam.d];
    var dot = function (a) { return a[0] * e[0] + a[1] * e[1] + a[2] * e[2]; };
    var F = 1 / Math.tan(FOV / 2), A = F * H / W, near = Math.max(2, cam.d - 30), far = cam.d + 45, p = (far + near) / (near - far), q = 2 * far * near / (near - far);
    var tx = -dot(s), ty = -dot(u), tz = dot(f);
    for (var i = 0; i < 3; i++) { vp[i * 4] = A * s[i]; vp[i * 4 + 1] = F * u[i]; vp[i * 4 + 2] = -p * f[i]; vp[i * 4 + 3] = f[i]; }
    vp[12] = A * tx; vp[13] = F * ty; vp[14] = p * tz + q; vp[15] = -tz;
  }

  /* ---------- برچسب‌ها ---------- */
  var labels = buttons.map(function (b) {
    var l = document.createElement("span"); l.className = "dist__label"; l.textContent = b.querySelector("b").textContent; view.appendChild(l);
    return { el: l, k: b.getAttribute("data-stage") };
  });
  function place(lead) {
    labels.forEach(function (l) {
      var a = STAGES[l.k].at || [lead.x, 1.75, lead.z];
      var w = vp[3] * a[0] + vp[7] * a[1] + vp[11] * a[2] + vp[15], x = (vp[0] * a[0] + vp[4] * a[1] + vp[8] * a[2] + vp[12]) / w, y = (vp[1] * a[0] + vp[5] * a[1] + vp[9] * a[2] + vp[13]) / w;
      var px = (x * 0.5 + 0.5) * W, py = (0.5 - y * 0.5) * H, ok = px > 44 && px < W - 44 && py > 34 && py < H - 4;
      l.el.style.transform = "translate(" + px.toFixed(1) + "px," + py.toFixed(1) + "px) translate(-50%,-100%)";
      l.el.classList.toggle("is-off", !ok || (!!stage && stage !== l.k)); l.el.classList.toggle("is-on", stage === l.k);
    });
  }

  /* ---------- رسم ---------- */
  function movers() {
    var s = clock * SPEED, i, p, n = 3, gap = LEN / n;
    for (i = 0; i < n; i++) {
      p = along(s - i * gap); put("tank", p.x, 0.03, p.z, p.a);
      p = along(s - i * gap + 1.45); put("cab", p.x, 0.03, p.z, p.a);
      p = along(s - i * gap - gap * 0.36); put(i % 2 ? "carA" : "carB", p.x, 0.03, p.z, p.a);
      p = along(s - i * gap - gap * 0.62); put(i % 2 ? "carB" : "carA", p.x, 0.03, p.z, p.a);
    }
  }
  function draw() {
    matrix();
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.vp, false, vp); gl.uniform1f(loc.sh, 0);
    put("land");
    // سایهٔ نرم روی زمین؛ stencil از دوباره‌تیره‌شدن جلوگیری می‌کند
    gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); gl.uniform1f(loc.sh, 1);
    put("solid"); movers();
    gl.uniform1f(loc.sh, 0); gl.depthMask(true); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND);
    put("solid"); movers();
    for (var i = 0; i < 3; i++) { var t = (clock * 0.22 + i / 3) % 1; put("pulse", PIPE[0][0] + (PIPE[2][0] - PIPE[0][0]) * t, 0.5, 2.9, 0); }
    put("flame", 16, 5.35, -2.9, clock, 1 + Math.sin(clock * 9) * 0.14 + Math.sin(clock * 23) * 0.07);
    place(along(clock * SPEED));
  }

  /* ---------- اندازه، حرکت، تعامل ---------- */
  function resize() {
    W = view.clientWidth; H = view.clientHeight; if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (!raf) { step(0); draw(); }
  }
  var raf = 0, last = 0, visible = false, lost = false;
  function loop(now) {
    raf = 0; if (!visible || document.hidden || lost) return;
    if (document.body.classList.contains("intro-play")) { last = now; raf = requestAnimationFrame(loop); return; } // پشت صفحهٔ آغازین کاری انجام نشود
    var dt = (now - last) / 1000;
    if (!mobile || dt > 0.03) { last = now; dt = Math.min(dt, 0.06); clock += dt; if (!drag) user *= Math.exp(-dt * 0.5); step(dt); draw(); }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce || raf || !visible || document.hidden || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); }
  function select(k) {
    stage = stage === k ? null : k; user = 0;
    buttons.forEach(function (b) { var on = b.getAttribute("data-stage") === stage; b.setAttribute("aria-pressed", on ? "true" : "false"); if (on) { var t = b.querySelector("span"); desc.textContent = getComputedStyle(t).display === "none" ? t.textContent : desc.getAttribute("data-default"); } });
    if (!stage) desc.textContent = desc.getAttribute("data-default");
    resetBtn.hidden = !stage;
    if (reduce) { step(0); draw(); }
  }

  clock = 14.5; // شروع: نفتکش پیشرو در راه جایگاه
  if (!setup()) { still(root, view, "dist", "dist-m"); return; }
  root.classList.add("is-3d");
  desc.textContent = desc.getAttribute("data-default");
  buttons.forEach(function (b) { b.disabled = false; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { select(b.getAttribute("data-stage")); }); });
  resetBtn.addEventListener("click", function () { var k = stage; select(k); var b = buttons.filter(function (x) { return x.getAttribute("data-stage") === k; })[0]; if (b) b.focus({ preventScroll: true }); });
  view.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, u: user }; try { view.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
  view.addEventListener("pointermove", function (e) { if (!drag) return; user = Math.max(-0.9, Math.min(0.9, drag.u - (e.clientX - drag.x) * 0.004)); if (reduce) draw(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { view.addEventListener(n, function () { drag = null; }); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", function () { lost = false; setup(); resize(); start(); });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; start(); }, { rootMargin: "120px" }).observe(view);
  else visible = true;
  resize(); start();
})();
