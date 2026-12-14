/*
 * ابتدای صفحهٔ اصلی: «گنج زیر زاگرس»
 * برشی از زمین ایلام با کوه قلاقیران، مخزن نفت و گاز در دل لایه‌های چین‌خورده، انبار نفت، صف نفتکش‌ها برای بارگیری
 * و اتوبانی که نفتکش‌های پرشده از آن راهی توزیع می‌شوند. WebGL2 خام، بدون کتابخانه و بدون فایل بیرونی.
 * بدون WebGL2 همین صحنه با WebGL قدیمی کشیده می‌شود (سایه‌ها کمی ساده‌تر)؛ بدون هیچ WebGL یا روی دستگاه بسیار کند، فیلم کوتاه همین صحنه (assets/img/zagros.webm) می‌آید.
 * prefers-reduced-motion: تصویر ثابت.
 */
(function () {
  "use strict";
  var hero = document.getElementById("hero3d"); if (!hero) return;
  var stage = hero.querySelector(".hero__stage"), canvas = document.createElement("canvas"), gl = null, v1 = false;
  if (!stage) return;
  var reduce = mq("(prefers-reduced-motion: reduce)"), mobile = mq("(max-width: 760px), (pointer: coarse)");
  canvas.className = "hero__gl"; canvas.setAttribute("aria-hidden", "true");
  try {
    var OPT = { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }; gl = canvas.getContext("webgl2", OPT);
    if (!gl) { gl = canvas.getContext("webgl", OPT) || canvas.getContext("experimental-webgl", OPT); v1 = true; if (gl && !extensions()) gl = null; }
  } catch (e) { gl = null; }
  if (!gl) { film(); return; }
  function extensions() { return gl.getExtension("WEBGL_depth_texture") && gl.getExtension("OES_standard_derivatives") && gl.getExtension("OES_element_index_uint"); }
  // فیلم کوتاه همین صحنه، برای دستگاهی که سه‌بعدی ندارد یا از پس آن برنمی‌آید
  function film() {
    if (stage.querySelector("img.hero__film")) return; var img = document.createElement("img"); img.className = "hero__film"; img.alt = ""; img.src = "assets/img/zagros.webp?v=1"; stage.appendChild(img); if (reduce) return;
    var v = document.createElement("video"); v.className = "hero__film"; v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.style.opacity = 0;
    v.addEventListener("playing", function () { v.style.opacity = 1; img.style.opacity = 0; }); v.src = "assets/img/zagros.webm?v=1"; stage.appendChild(v);
    function go() { var p = v.play(); if (p && p.catch) p.catch(function () { /* تصویر ثابت می‌ماند */ }); } go(); document.addEventListener("visibilitychange", function () { if (!document.hidden) go(); });
  }
  function mq(q) { return window.matchMedia && matchMedia(q).matches; }
  var PI = Math.PI, TAU = PI * 2;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function smax(a, b, k) { var h = clamp(0.5 + 0.5 * (a - b) / k, 0, 1); return mix(b, a, h) + k * h * (1 - h); }
  function fr(x) { return x - Math.floor(x); }

  /* ---------- نوفه و ناهمواری ---------- */
  function h21(x, y) { var a = fr(x * 0.1031), b = fr(y * 0.1031), c = a, d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); }
  function ns(x, y) { var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mix(mix(h21(i, j), h21(i + 1, j), u), mix(h21(i, j + 1), h21(i + 1, j + 1), u), v); }
  function fb(x, y, n, ridge) { var s = 0, a = 0.5, t; for (var i = 0; i < n; i++) { var v = ns(x, y); if (ridge) { v = 1 - Math.abs(2 * v - 1); v *= v; } s += a * v; t = 1.6 * x - 1.2 * y; y = 1.2 * x + 1.6 * y; x = t; a *= 0.5; } return s; }
  // قلاقیران: برج صخره‌ای استوانه‌ای روی دامنهٔ مخروطی لایه‌لایه (از روی عکس‌های واقعی)
  function qala(x, z) {
    var r = Math.hypot(x, z), a = Math.atan2(z, x), c = r > 1e-6 ? x / r : 1, d = r > 1e-6 ? z / r : 0, wr = fb(x * 0.9 + 50, z * 0.9 + 50, 3) - 0.45;
    var rc = Math.hypot(x * 0.93, z * 1.08) * (1 + 0.06 * Math.sin(a * 3 + 1.2) + 0.06 * (ns(c * 5 + 20, d * 5 + 20) - 0.5) + 0.022 * (ns(c * 17 + 40, d * 17 + 40) - 0.5));
    var rs = r * (1 + 0.05 * Math.sin(a * 2 + 0.6)) + wr * 0.3 * smooth(1, 2.5, r), s = 2.95 * Math.pow(Math.max(1 - Math.max(rs - 0.95, 0) / 4.9, 0), 1.6);
    var k = 2.6 + 0.1 * r, g = 1 - Math.abs(2 * ns(c * k + wr * 0.55 + 14, d * k + wr * 0.55 + 14) - 1), k2 = 6.5 + r * 0.5, g2 = 1 - Math.abs(2 * ns(c * k2 + wr * 1.6 + 31, d * k2 + wr * 1.6 + 31) - 1), w = smooth(1.02, 2.4, r) * smooth(5.2, 2.6, r);
    s -= (g * g * 0.72 + g2 * g2 * 0.26 * (0.4 + g)) * w; s += 0.16 * w * (fb(x * 2.1 + 50, z * 2.1 + 50, 3) - 0.5) + 0.05 * w * (fb(x * 7 + 50, z * 7 + 50, 2) - 0.5);
    var qx = x - 3.6, qz = z + 0.6, sh = 1.55 * Math.exp(-Math.sqrt(qx * qx + 0.5) * 0.5 + 0.35 - qz * qz * 0.35) * (0.62 + 0.6 * fb(x * 0.55 + 30, z * 0.55 + 30, 4, true));
    s = smax(s, sh, 0.5); s += 0.016 * Math.sin(s * 38 + 2 * wr) * smooth(0.2, 0.9, s);
    var top = 1.42 - 0.16 * rc * rc + 0.17 * x + 0.07 * (fb(x * 5 + 60, z * 5 + 60, 3) - 0.5), e = smooth(1.04, 0.965, rc); e = mix(e, smooth(1.13, 1.05, rc) * 0.4, 0.3);
    return s + top * e;
  }
  var BX = 4.2, BZ = 2.9, QX = -0.95, QZ = -1.42, QS = 0.74, GY = 0.1; // ابعاد برش، جای کوه، تراز دشت
  function flat(x, z) { return Math.max(smooth(0.45, 1.06, z), smooth(0.1, 0.85, x) * smooth(-0.75, -0.1, z)); }
  function hgt(x, z) { var f = flat(x, z); if (f >= 1) return GY; var b = 0.22 * fb(x * 0.7 + 20, z * 0.7 + 20, 3) + 0.05 * fb(x * 3 + 20, z * 3 + 20, 3); return mix(smax(qala((x - QX) / QS, (z - QZ) / QS) * QS, b, 0.25), GY, f); }

  /* ---------- سازندهٔ شبکه: جای نقطه، بردار عمود، جنس، رنگ، سایهٔ نرم ---------- */
  // جنس: ۰ ساده (اعشار = براقی)، ۱ زمین، ۲ برش لایه‌ها، ۳ لولهٔ روان، ۴ نورانی، ۵ جاده، ۶ نوار بارگیری، ۷ رنگ خودرو
  function Mesh() { this.v = []; this.i = []; this.n = 0; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  Mesh.prototype = {
    p: function (x, y, z, a, b, c, m, r, g, l, o) { this.v.push(x, y, z, a, b, c, m, r, g, l, o === undefined ? 1 : o); return this.n++; },
    quad: function (a, b, c, d) { this.i.push(a, b, c, a, c, d); },
    box: function (x, y, z, w, h, d, col, m, top) { // مرکز کف
      var s = this, X = w / 2, Z = d / 2, T = top === undefined ? 1 : top; m = m || 0;
      [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].forEach(function (n) {
        var u = n[1] ? [1, 0, 0] : [n[2], 0, -n[0]], v = n[1] ? [0, 0, -n[1]] : [0, 1, 0], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (k) {
          var a = [0, 1, 2].map(function (j) { return n[j] + u[j] * k[0] + v[j] * k[1]; }), t = a[1] > 0 ? T : 1;
          return s.p(x + a[0] * X * t, y + (a[1] + 1) / 2 * h, z + a[2] * Z * t, n[0], n[1], n[2], m, col[0], col[1], col[2]);
        }); s.quad(q[0], q[1], q[2], q[3]);
      });
    },
    tube: function (P, rad, seg, m, col, cap, arc) { // لولهٔ دلخواه روی مسیر؛ rad عدد یا آرایه
      var s = this, L = arc || 0, prev = null, N = P.length, pulse = m >= 3 && m < 4;
      function frame(i) { var a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], S = norm(cross(t, up)); return [t, S, cross(S, t)]; }
      P.forEach(function (p, i) {
        var F = frame(i), R = typeof rad === "number" ? rad : rad[i], row = [];
        if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]);
        for (var j = 0; j <= seg; j++) { var w = j / seg * TAU, c = Math.cos(w), d = Math.sin(w), n = [0, 1, 2].map(function (k) { return F[1][k] * c + F[2][k] * d; }); row.push(s.p(p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, n[0], n[1], n[2], m, pulse ? L : col[0], col[1], col[2])); }
        if (prev) for (j = 0; j < seg; j++) s.quad(prev[j], prev[j + 1], row[j + 1], row[j]);
        prev = row;
      });
      if (cap) [0, N - 1].forEach(function (i) {
        var p = P[i], F = frame(i), g = i ? 1 : -1, t = F[0], R = typeof rad === "number" ? rad : rad[i], o = s.p(p[0], p[1], p[2], t[0] * g, t[1] * g, t[2] * g, m, col[0], col[1], col[2]), f = -1;
        for (var j = 0; j <= seg; j++) { var w = j / seg * TAU, c = Math.cos(w) * R, d = Math.sin(w) * R, k = s.p(p[0] + F[1][0] * c + F[2][0] * d, p[1] + F[1][1] * c + F[2][1] * d, p[2] + F[1][2] * c + F[2][2] * d, t[0] * g, t[1] * g, t[2] * g, m, col[0], col[1], col[2]); if (j) s.i.push(o, f, k); f = k; }
      });
    },
    ball: function (x, y, z, r, sy, col, m, rough, seed) {
      var s = this, A = 9, B = 6, prev = null, j;
      for (var i = 0; i <= B; i++) {
        var t = i / B * PI, row = [];
        for (j = 0; j <= A; j++) { var w = (j % A) / A * TAU, n = [Math.sin(t) * Math.cos(w), Math.cos(t), Math.sin(t) * Math.sin(w)], k = 1 + (rough || 0) * (ns(n[0] * 2.6 + (seed || 0) * 9 + 50, n[1] * 2.6 + n[2] * 2.1 + 50) - 0.5) * (i % B ? 1 : 0.4); row.push(s.p(x + n[0] * r * k, y + n[1] * r * sy * k, z + n[2] * r * k, n[0], n[1], n[2], m || 0, col[0], col[1], col[2], mix(0.45, 1, (n[1] + 1) / 2))); }
        if (prev) for (j = 0; j < A; j++) s.quad(prev[j], prev[j + 1], row[j + 1], row[j]);
        prev = row;
      }
    }
  };
  var WHITE = [0.86, 0.88, 0.93], RED = [0.78, 0.045, 0.03], DARK = [0.03, 0.034, 0.05], STEEL = [0.36, 0.40, 0.50], GOLD = [1, 0.62, 0.2];

  /* ---------- زمین ---------- */
  function buildLand() {
    var m = new Mesh(), A = mobile ? 300 : 460, RG = [], i, j, r;
    for (r = 0; r < 0.84; r += 0.12) RG.push(r); for (r = 0.86; r < 1.16; r += mobile ? 0.02 : 0.0125) RG.push(r); for (r = 1.17; r < 1.5; r += 0.045) RG.push(r); // حلقه‌ها کنار دیوارهٔ عمودی فشرده‌ترند
    var K = RG.length, OUT = mobile ? 62 : 96, M = K + OUT, ang = [], H = new Float32Array(M * A), X = new Float32Array(M * A), Z = new Float32Array(M * A);
    for (j = 0; j < A; j++) ang.push(j / A * TAU);
    [[BX, BZ], [-BX, BZ], [-BX, -BZ], [BX, -BZ]].forEach(function (c) { var a = (Math.atan2(c[1] - QZ, c[0] - QX) + TAU) % TAU; ang[Math.round(a / TAU * A) % A] = a; }); // گوشه‌ها دقیق
    for (j = 0; j < A; j++) {
      var c = Math.cos(ang[j]), s = Math.sin(ang[j]), R = Math.min(c > 1e-9 ? (BX - QX) / c : c < -1e-9 ? (-BX - QX) / c : 1e9, s > 1e-9 ? (BZ - QZ) / s : s < -1e-9 ? (-BZ - QZ) / s : 1e9), R0 = 1.5 * QS;
      for (i = 0; i < M; i++) { r = i < K ? Math.min(RG[i] * QS, R) : mix(Math.min(R0, R), R, (i - K + 1) / OUT); var q = i * A + j; X[q] = QX + c * r; Z[q] = QZ + s * r; H[q] = hgt(X[q], Z[q]); }
    }
    for (i = 0; i < M; i++) for (j = 0; j < A; j++) {
      var o = i * A + j, a = Math.max(0, i - 1) * A + j, b = Math.min(M - 1, i + 1) * A + j, e = i * A + (j + 1) % A, f = i * A + (j + A - 1) % A, n = [0, 1, 0];
      if (i) { n = norm(cross([X[f] - X[e], H[f] - H[e], Z[f] - Z[e]], [X[b] - X[a], H[b] - H[a], Z[b] - Z[a]])); if (n[1] < 0) n = [-n[0], -n[1], -n[2]]; }
      // فرورفتگی‌ها تیره‌ترند
      var av = (H[Math.max(0, i - 5) * A + j] + H[Math.min(M - 1, i + 5) * A + j] + H[i * A + (j + 7) % A] + H[i * A + (j + A - 7) % A]) / 4;
      m.p(X[o], H[o], Z[o], n[0], n[1], n[2], 1, 0, 0, 0, clamp(1 - (av - H[o]) * 5.5, 0.35, 1.12));
    }
    for (i = 0; i < M - 1; i++) for (j = 0; j < A; j++) { var j1 = (j + 1) % A; m.quad(i * A + j, i * A + j1, (i + 1) * A + j1, (i + 1) * A + j); }
    // دیوارهٔ برش؛ در گوشه‌ها نقطه‌ها دوبار می‌آیند تا لبه تیز بماند
    var C = 26, pv = -1, pn = null;
    function column(t, nx, nz) {
      var x = X[t], z = Z[t], h = H[t], u = nz > 0 ? x : nx > 0 ? BX + (BZ - z) * 0.8 : nx < 0 ? -BX - (BZ - z) * 0.8 : 20 + x, g = m.n;
      var bot = -2.02 - 0.5 * fb(x * 1.1 + 40, z * 1.1 + 40, 3) - 0.28 * Math.cos(x * 0.8);
      for (var i = 0; i <= C; i++) m.p(x, mix(h, bot, i / C), z, nx, 0, nz, 2, u, h, 0, 1);
      return g;
    }
    for (j = 0; j < A; j++) {
      var t0 = (M - 1) * A + j, t1 = (M - 1) * A + (j + 1) % A, mx = (X[t0] + X[t1]) / 2, mz = (Z[t0] + Z[t1]) / 2, nz = Math.abs(mz) > BZ - 1e-3 ? (mz > 0 ? 1 : -1) : 0, nx = nz ? 0 : (mx > 0 ? 1 : -1), key = nx + "," + nz;
      if (pn !== key) pv = column(t0, nx, nz); var nv = column(t1, nx, nz);
      for (i = 0; i < C; i++) m.quad(pv + i, nv + i, nv + i + 1, pv + i + 1); pv = nv; pn = key;
    }
    return m;
  }

  /* ---------- راه‌ها ---------- */
  // جادهٔ صف: از چپ می‌آید، زیر بازوی بارگیری می‌ایستد، در راست دور می‌زند و به اتوبان می‌پیوندد
  var QL = 1.2, HL = 2.06, TR = (HL - QL) / 2, TX = 3.2, BAY = 2.12, FAR = 6.3, RY = GY + 0.014;
  var SB = BAY + FAR, SA = TX + FAR, SC = SA + PI * TR; // طول مسیر تا بازو، آغاز پیچ، پایان پیچ
  function route(s) {
    if (s < SA) return [-FAR + s, QL, PI / 2];
    if (s < SC) { var a = (s - SA) / TR; return [TX + Math.sin(a) * TR, QL + TR - Math.cos(a) * TR, PI / 2 - a]; }
    return [TX - (s - SC), HL, -PI / 2];
  }
  function strip(m, pts, w, y, kind) { // pts: [x, z, سمت, s]
    var prev = null; pts.forEach(function (p) { var nx = Math.cos(p[2]), nz = -Math.sin(p[2]), a = m.p(p[0] + nx * w, y, p[1] + nz * w, 0, 1, 0, 5, p[3], w, kind), b = m.p(p[0] - nx * w, y, p[1] - nz * w, 0, 1, 0, 5, p[3], -w, kind); if (prev) m.quad(prev[0], prev[1], b, a); prev = [a, b]; });
  }
  function buildRoads(ext) { // ext: بخش‌های محوشونده بیرون از برش
    var m = new Mesh(), p = [], s, e = FAR - BX;
    if (!ext) { for (s = e; s < SA; s += 0.4) p.push(s); for (s = SA; s <= SC + 0.9; s += 0.06) p.push(s); } else for (s = 0; s <= e + 1e-6; s += e / 12) p.push(s);
    strip(m, p.map(function (s) { var q = route(s); return [q[0], q[1], q[2], s]; }), 0.15, RY, 0);
    (ext ? [[-FAR, -BX], [BX, FAR]] : [[-BX, BX]]).forEach(function (r) { var q = [], x; for (var i = 0; i <= 24; i++) { x = mix(r[0], r[1], i / 24); q.push([x, 2.4, PI / 2, x]); } strip(m, q, 0.47, RY + 0.004, 1); });
    return m;
  }

  /* ---------- انبار نفت، چاه، بازوی بارگیری و درختان ---------- */
  function buildProps() {
    var m = new Mesh(), i, k, x;
    m.box(2.15, GY, 0.86, 2.2, 0.012, 0.36, [0.30, 0.31, 0.36], 0.1); // محوطهٔ بارگیری
    [[1.32, 0.12, 0.26, 0.44], [1.95, 0.30, 0.25, 0.36], [2.02, -0.34, 0.27, 0.50], [2.64, 0.02, 0.27, 0.42], [3.22, 0.34, 0.23, 0.34], [3.16, -0.36, 0.22, 0.46]].forEach(function (t) {
      var y = GY - 0.02, r = t[2], h = t[3];
      m.tube([[t[0], y, t[1]], [t[0], y + h, t[1]]], r, 28, 0.5, WHITE); m.tube([[t[0], y + h, t[1]], [t[0], y + h + 0.03, t[1]], [t[0], y + h + 0.05, t[1]]], [r, r * 0.72, 0.002], 28, 0.35, WHITE);
      m.tube([[t[0], y + h * 0.70, t[1]], [t[0], y + h * 0.83, t[1]]], r + 0.004, 28, 0.4, RED); m.tube([[t[0], y + h - 0.012, t[1]], [t[0], y + h + 0.012, t[1]]], r + 0.012, 28, 0.3, STEEL);
      for (k = 0; k < 7; k++) m.box(t[0] + r * 0.72, y + 0.03 + k * h / 7, t[1] + r * 0.72, 0.05, 0.008, 0.05, STEEL, 0.2);
    });
    [[3.68, 0.02, 0.06, 1.02], [3.50, 0.10, 0.075, 0.72], [3.84, -0.2, 0.05, 0.82]].forEach(function (t) { // برج‌ها و مشعل
      m.tube([[t[0], GY, t[1]], [t[0], GY + t[3], t[1]], [t[0], GY + t[3] + 0.04, t[1]]], [t[2], t[2], 0.004], 16, 0.5, WHITE);
      [0.35, 0.62, 0.88].forEach(function (k) { m.tube([[t[0], GY + t[3] * k, t[1]], [t[0], GY + t[3] * k + 0.03, t[1]]], t[2] + 0.012, 16, 0.3, k > 0.8 ? RED : STEEL); });
    });
    // چاه روی برش و سرچاه
    m.tube([[1.15, -1.36, BZ + 0.012], [1.15, GY - 0.03, BZ + 0.012], [1.15, GY - 0.005, BZ - 0.03]], 0.034, 12, 3, GOLD, false, -2.2);
    m.box(0.78, GY, 0.62, 0.16, 0.05, 0.16, STEEL, 0.2); m.tube([[0.78, GY, 0.62], [0.78, GY + 0.26, 0.62]], 0.03, 10, 0.4, GOLD); m.tube([[0.70, GY + 0.2, 0.62], [0.86, GY + 0.2, 0.62]], 0.02, 8, 0.4, RED, true); m.ball(0.78, GY + 0.28, 0.62, 0.035, 1, RED, 0.4);
    // لوله‌ها: سرچاه ← مخزن‌ها ← بازوی بارگیری
    var Y = GY + 0.07;
    m.tube([[0.80, GY + 0.13, 0.62], [0.95, GY + 0.13, 0.62], [1.02, Y, 0.62], [1.2, Y, 0.62], [2.0, Y, 0.62], [2.9, Y, 0.62], [3.4, Y, 0.62], [3.46, Y, 0.56], [3.5, Y, 0.2]], 0.024, 10, 3, GOLD);
    m.tube([[BAY, Y, 0.62], [BAY, Y + 0.05, 0.64], [BAY, GY + 0.50, 0.66], [BAY, GY + 0.54, 0.70], [BAY, GY + 0.54, QL]], 0.024, 10, 3, GOLD);
    for (i = 0; i < 6; i++) m.box(1.1 + i * 0.44, GY, 0.62, 0.03, 0.06, 0.05, STEEL, 0.2);
    // سازهٔ بازو و ستون نمایش پرشدن
    [[-0.30, 0.98], [0.30, 0.98], [-0.30, 1.42], [0.30, 1.42]].forEach(function (p) { m.box(BAY + p[0], GY, p[1], 0.035, 0.52, 0.035, WHITE, 0.3); });
    m.box(BAY, GY + 0.50, 0.98, 0.66, 0.035, 0.04, RED, 0.3); m.box(BAY, GY + 0.50, 1.42, 0.66, 0.035, 0.04, RED, 0.3); m.box(BAY, GY + 0.50, 1.2, 0.07, 0.03, 0.46, WHITE, 0.3);
    x = BAY + 0.42; m.tube([[x, GY, 1.42], [x, GY + 0.03, 1.42]], 0.05, 14, 0.3, STEEL); m.tube([[x, GY + 0.03, 1.42], [x, GY + 0.43, 1.42]], 0.034, 14, 6, [GY + 0.03, 0.4, 0]); m.tube([[x, GY + 0.43, 1.42], [x, GY + 0.46, 1.42]], 0.045, 14, 0.4, WHITE, true);
    // میانهٔ اتوبان، گاردریل و چراغ‌ها
    m.box(0, RY, 2.4, BX * 2, 0.035, 0.05, [0.62, 0.64, 0.68], 0.1);
    [1.925, 2.872].forEach(function (z, n) { m.box(n ? 0 : -0.78, RY + 0.035, z, n ? BX * 2 : BX * 2 - 1.56, 0.02, 0.012, STEEL, 0.3); for (i = 0; i < 20; i++) { x = -4 + i * 0.42; if (n || x < 2.6) m.box(x, GY, z, 0.014, 0.05, 0.014, STEEL, 0.2); } });
    for (i = 0; i < 6; i++) { x = -3.5 + i * 1.4; m.tube([[x, RY, 2.4], [x, RY + 0.5, 2.4]], [0.012, 0.007], 8, 0.3, STEEL); [-1, 1].forEach(function (d) { m.tube([[x, RY + 0.49, 2.4], [x, RY + 0.51, 2.4 + d * 0.13]], 0.006, 6, 0.3, STEEL); m.box(x, RY + 0.495, 2.4 + d * 0.15, 0.03, 0.012, 0.07, [2.6, 2.0, 1.1], 4); }); }
    // بلوط‌های زاگرس
    var n = 0;
    for (i = 0; i < 900 && n < (mobile ? 60 : 105); i++) {
      x = (h21(i, 3) * 2 - 1) * (BX - 0.15); var z = (h21(i, 8) * 2 - 1) * (BZ - 0.15), h = hgt(x, z), f = flat(x, z);
      if (z > 0.98 || (f > 0.35 && x > 0.5) || h > 1.15 || (h > 0.45 && h21(i, 12) < 0.55) || fb(x * 0.9 + 9, z * 0.9 + 9, 2) < 0.28) continue;
      var R = 0.045 + 0.045 * h21(i, 15), g = h21(i, 21);
      m.tube([[x, h - 0.03, z], [x, h + R * 0.9, z]], R * 0.16, 5, 0, [0.16, 0.09, 0.05]); m.ball(x, h + R * 1.35, z, R, 0.82, [mix(0.045, 0.14, g), mix(0.12, 0.19, g), 0.035], 0, 0.5, i); n++;
    }
    [1.66, 1.72, 1.68].forEach(function (z, k) { for (i = 0; i < 5; i++) { x = -3.9 + i * 1.3 + k * 0.4; if (x < 2.4) m.ball(x, GY + 0.045, z, 0.045 + 0.02 * h21(i, k), 0.8, [0.07, 0.16, 0.05], 0, 0.5, i + k * 7); } });
    return m;
  }

  /* ---------- خودروها ---------- */
  function wheel(m, x, z, r) { m.tube([[x - 0.06, r, z], [x + 0.06, r, z]], r, 14, 0.1, DARK, true); m.tube([[x - 0.066, r, z], [x + 0.066, r, z]], r * 0.5, 10, 0.4, STEEL, true); }
  function buildTruck() { // طول ≈ ۲٫۵، جلو = ‎+z
    var m = new Mesh(), T = 0.66, GLASS = [0.05, 0.09, 0.16];
    m.box(0, 0.20, -0.06, 0.44, 0.10, 2.42, DARK, 0.1);
    m.tube([[0, T, -1.24], [0, T, -1.20], [0, T, -1.12], [0, T, 0.52], [0, T, 0.60], [0, T, 0.64]], [0.02, 0.24, 0.35, 0.35, 0.24, 0.02], 24, 0.55, WHITE);
    [-1.0, -0.46, 0.08, 0.44].forEach(function (z) { m.tube([[0, T, z - 0.02], [0, T, z + 0.02]], 0.362, 24, 0.4, STEEL); });
    [-1, 1].forEach(function (d) { m.box(d * 0.345, T - 0.09, -0.3, 0.035, 0.14, 1.36, [-0.98, 1.36, 1], 6); m.box(d * 0.24, 0.30, -0.3, 0.10, 0.12, 1.1, STEEL, 0.2); });
    m.box(0, T + 0.34, -0.3, 0.16, 0.03, 1.2, STEEL, 0.3); [-0.8, -0.3, 0.2].forEach(function (z) { m.tube([[0, T + 0.35, z], [0, T + 0.41, z]], 0.07, 12, 0.4, STEEL, true); });
    m.box(0, 0.24, 1.0, 0.66, 0.36, 0.56, RED, 0.45); m.box(0, 0.60, 0.96, 0.66, 0.36, 0.48, RED, 0.45, 0.88); m.box(0, 0.66, 1.17, 0.54, 0.22, 0.07, GLASS, 0.9); m.box(0, 0.25, 1.29, 0.6, 0.07, 0.03, WHITE, 0.3);
    [-1, 1].forEach(function (d) {
      m.box(d * 0.31, 0.66, 1.0, 0.04, 0.20, 0.26, GLASS, 0.9); m.box(d * 0.24, 0.36, 1.285, 0.11, 0.07, 0.02, [3, 2.5, 1.6], 4); m.box(d * 0.18, 0.40, -1.27, 0.10, 0.05, 0.02, [2.4, 0.12, 0.05], 4);
      wheel(m, d * 0.28, 0.98, 0.155); wheel(m, d * 0.28, -0.62, 0.155); wheel(m, d * 0.28, -0.98, 0.155);
    });
    return m;
  }
  function buildCar() {
    var m = new Mesh(); m.box(0, 0.12, 0, 0.5, 0.2, 1.12, [0, 0, 0], 7.5, 0.95); m.box(0, 0.32, -0.06, 0.46, 0.18, 0.62, [0.04, 0.07, 0.13], 0.9, 0.78); m.box(0, 0.49, -0.06, 0.35, 0.015, 0.46, [0, 0, 0], 7.5);
    [-1, 1].forEach(function (d) { wheel(m, d * 0.2, 0.34, 0.11); wheel(m, d * 0.2, -0.36, 0.11); m.box(d * 0.16, 0.20, 0.56, 0.1, 0.05, 0.02, [3, 2.6, 1.8], 4); m.box(d * 0.16, 0.21, -0.56, 0.1, 0.04, 0.02, [2.4, 0.1, 0.05], 4); }); return m;
  }
  function buildArm() { var m = new Mesh(); m.tube([[0, 0, 0], [0, 0.24, 0]], 0.02, 10, 0.5, GOLD); m.tube([[0, -0.03, 0], [0, 0.01, 0]], [0.016, 0.034], 10, 0.4, STEEL); return m; }
  function buildFlame() { var m = new Mesh(), P = [], R = []; for (var i = 0; i <= 8; i++) { var t = i / 8; P.push([0, t * 0.22, 0]); R.push(0.045 * Math.sin(PI * Math.pow(t, 0.62)) + 0.001); } m.tube(P, R, 12, 4, [1, 0.60, 0.13]); return m; }

  /* ---------- شیدرها ---------- */
  var VS = "#version 300 es\nprecision highp float;in vec3 a;in vec3 n;in float m;in vec3 c;in float o;uniform mat4 vp,sm,dm;uniform vec4 put;uniform vec2 rot;out vec3 P,N,C,Q,Sx,Dx;out float M,O;void main(){vec3 q=a*put.w;q=vec3(q.x*rot.x+q.z*rot.y,q.y,-q.x*rot.y+q.z*rot.x)+put.xyz;N=vec3(n.x*rot.x+n.z*rot.y,n.y,-n.x*rot.y+n.z*rot.x);P=q;Q=a;C=c;M=m;O=o;Sx=(sm*vec4(q+N*.018,1.)).xyz*.5+.5;Dx=(dm*vec4(q+N*.01,1.)).xyz*.5+.5;gl_Position=vp*vec4(q,1.);}";
  var FS = ["#version 300 es", "precision highp float;precision highp sampler2DShadow;", "in vec3 P,N,C,Q,Sx,Dx;in float M,O;out vec4 col;uniform sampler2DShadow st,dt;uniform vec3 eye,tint;uniform float time,load,fade;",
    "float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}",
    "float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}",
    "float h1(float n){return fract(sin(n*127.1)*43758.5453);}",
    "float sh(sampler2DShadow t,vec3 s,float e){if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;float r=0.;r+=texture(t,s+vec3(-e,-.4*e,0.));r+=texture(t,s+vec3(.4*e,-e,0.));r+=texture(t,s+vec3(e,.4*e,0.));r+=texture(t,s+vec3(-.4*e,e,0.));return r*.25;}",
    "vec3 env(vec3 r){vec3 c=mix(vec3(.05,.07,.18),vec3(.42,.52,.85),smoothstep(-.3,.9,r.y));return c+vec3(1.3,1.2,1.)*smoothstep(.16,.0,abs(r.y-.55)-.08)*smoothstep(-.3,.3,-r.x+.3);}",
    "float line(float d,float w){float f=fwidth(d);return smoothstep(w+f,w-f*.3,abs(d));}",
    "void main(){vec3 n=normalize(N),V=normalize(eye-P),L=normalize(vec3(-.45,.75,.62)),a=C,e=vec3(0.);float id=floor(M+.001),gs0=fract(M+.001),al=1.,ao=O;",
    // زمین: سنگ لایه‌لایه، دیوارهٔ شیاردار، سبزه
    "if(id==1.){vec2 q=(P.xz-vec2(" + QX + "," + QZ + "))/" + QS + ";float y=P.y/" + QS + ",r=length(q),an=atan(q.y,q.x);",
    " float w=fb(q*3.+50.)*.25,s=fb(vec2(y*7.+w,3.))*.6+.4*ns(vec2(y*26.+w*3.,q.x*.4+20.));a=mix(vec3(.28,.25,.27),vec3(.64,.55,.46),smoothstep(.25,.75,s));a=mix(a,vec3(.36,.28,.34),smoothstep(.60,.72,ns(vec2(y*5.,1.)))*.65);",
    " float cl=smoothstep(1.3,1.04,r)*smoothstep(2.62,2.95,y),v=mix(ns(vec2(an*16.+60.,y*1.4)),fb(q*5.+70.),smoothstep(.5,.8,n.y));a=mix(a,mix(vec3(.56,.40,.27),vec3(.88,.70,.48),v*.65+.35*s),cl);a*=1.-cl*smoothstep(.75,.4,n.y)*.5*smoothstep(.55,.85,ns(vec2(an*30.+100.,y*.9)));a*=.82+.36*fb(q*9.+y*6.+90.);",
    " float g=smoothstep(.60,.88,n.y);vec3 gc=mix(vec3(.11,.19,.06),vec3(.36,.38,.15),fb(q*2.4+30.));a=mix(a,gc,g*smoothstep(1.5,.3,y+.7*fb(q*1.3+30.))*.96);a=mix(a,gc*1.1,g*cl*.55);gs0=0.;}",
    // برش: چین‌خوردگی زاگرس و مخزن نفت و گاز
    "else if(id==2.){float u=C.x,y0=C.y,fo=.62*cos((u-.95)*.95)+.10*cos(u*2.3)+.10*(fb(vec2(u*1.5+40.,P.y+9.))-.5),y=P.y-fo,b=y*3.1,k=h1(floor(b)+31.),f=fract(b),fw=fwidth(b);",
    " a=mix(vec3(.34,.24,.20),vec3(.80,.63,.44),k);a=mix(a,vec3(.42,.29,.36),step(.72,h1(floor(b)+7.)));a*=.80+.38*fb(vec2(u*5.+40.,y*26.+90.));a*=mix(.55,1.,smoothstep(0.,.06+fw,min(f,1.-f)));a=mix(a,vec3(.20,.15,.08),smoothstep(-.26,-.09,P.y-y0));a=mix(a,vec3(.16,.24,.07),smoothstep(-.05,-.03,P.y-y0));",
    " float tp=-.48-.50*pow(abs(u-.95)/1.15,2.)+.03*sin(u*4.),rs=-1.50-.05*sin(u*3.),i=smoothstep(.015,-.015,P.y-tp)*smoothstep(-.015,.015,P.y-rs)*step(abs(u-.95),2.2),gy=P.y+.925+.016*sin(u*6.+time*.9)+.008*sin(u*13.-time*1.4),gs=smoothstep(-.02,.02,gy),po=.70+.55*fb(vec2(u*7.+time*.06+20.,P.y*9.-time*.10+20.));",
    " vec3 gl0=mix(vec3(1.9,.52,.03),vec3(.40,.72,1.5),gs)*po*(1.+.10*sin(time*1.3));gl0+=vec3(1.5,1.,.5)*smoothstep(.016,.0,abs(gy))*.7;",
    " float bb=0.;for(int j=0;j<5;j++){float s=float(j),t=fract(time*.11+h1(s+3.));vec2 c=vec2(.95+(h1(s+9.)-.5)*1.5+.05*sin(time+s),mix(-1.45,-.95,t));bb+=smoothstep(.026,.012,length(vec2(u,P.y)-c))*smoothstep(0.,.2,t)*smoothstep(1.,.8,t);}gl0+=vec3(1.4,.9,.3)*bb;",
    " e=gl0*i;a*=1.-i;e+=vec3(1.,.42,.07)*.34*smoothstep(.62,.0,abs(P.y+1.15))*exp(-pow((u-.95)/1.7,2.))*(1.-i)*(.9+.1*sin(time*1.3));a*=mix(.30,1.,smoothstep(-2.6,-1.5,P.y));gs0=0.;}",
    "else if(id==3.){a=vec3(1.,.62,.2);float f=.5+.5*sin(C.x*9.-time*4.2);e=vec3(1.,.44,.06)*(.16+1.1*f*f*f);gs0=.5;}",
    "else if(id==4.){vec3 k=min(C,1.);k=mix(k,vec3(1.),smoothstep(3.,5.5,C.r+C.g)*.6);col=vec4(k*fade,fade);return;}",
    // جاده: خط‌کشی و رد نور حرکت
    "else if(id==5.){float v=C.y;a=vec3(.055,.058,.075)*(.85+.3*fb(P.xz*30.+200.));vec3 W=vec3(.92,.90,.82),Y=vec3(1.,.66,.16);",
    " if(C.z<.5)a=mix(a,W*.85,line(abs(v)-.132,.005));",
    " else{float z=P.z-2.4;a=mix(a,W,line(abs(z)-.445,.005));a=mix(a,Y,line(abs(z)-.055,.005));a=mix(a,W,line(abs(z)-.245,.006)*step(.5,fract(P.x*2.1)));",
    " }",
    " al=1.-smoothstep(" + BX + "," + (FAR - 0.15) + ",abs(P.x));if(abs(P.x)>" + BX + ")e+=vec3(1.,.62,.24)*.5*line(abs(v)-(C.z<.5?.147:.464),.006);gs0=.06;}",
    "else if(id==6.){float u=C.z>.5?(Q.z-C.x)/C.y:(Q.y-C.x)/C.y,f=smoothstep(load+.015,load-.015,u);a=mix(vec3(.16,.19,.28),vec3(.5,.24,.04),f);e=vec3(1.5,.62,.08)*f*(.85+.15*sin(time*5.+u*9.));gs0=.4;}",
    "else if(id==7.)a=tint;",
    "float nl=max(dot(n,L),0.),s=nl>0.?min(sh(st,Sx,.0007),sh(dt,Dx,.0009)):0.;vec3 R=reflect(-V,n);float F=pow(1.-max(dot(n,V),0.),5.);",
    "vec3 amb=mix(vec3(.14,.15,.27),vec3(.42,.50,.82),.5+.5*n.y);if(id==2.)amb=vec3(.40,.43,.64)*(n.z>.5?1.:.78);vec3 c=a*(vec3(2.1,1.75,1.35)*nl*s*(id==2.?.62:1.)+amb*ao);",
    "c+=env(R)*(gs0*.34+F*step(.02,gs0)*.4)*ao;c+=vec3(1.,.95,.85)*pow(max(dot(n,normalize(L+V)),0.),60.)*gs0*1.4*s;c+=e;",
    "c=c*1.30/(1.+c*.42);c=pow(clamp(c,0.,1.),vec3(1./1.4));c=mix(c,c*c*(3.-2.*c),.30);al*=fade;col=vec4(c*al,al);}"].join("\n");
  var SVS = "#version 300 es\nin vec3 a;uniform mat4 vp;uniform vec4 put;uniform vec2 rot;void main(){vec3 q=a*put.w;q=vec3(q.x*rot.x+q.z*rot.y,q.y,-q.x*rot.y+q.z*rot.x)+put.xyz;gl_Position=vp*vec4(q,1.);}", SFS = "#version 300 es\nprecision mediump float;out vec4 c;void main(){c=vec4(1.);}";

  var ATT = ["a", "n", "m", "c", "o"], prog = {}, U = null, M = {}, maps = {}, sm, dm, geo = null;
  // همان شیدرها به زبان WebGL قدیمی؛ مقایسهٔ سایه دستی انجام می‌شود
  function old(s, frag) {
    s = s.replace("#version 300 es\n", "").replace("precision highp sampler2DShadow;", "").replace(/out vec4 (\w+);/, "").replace(/\bin (vec3|float) /g, frag ? "varying $1 " : "attribute $1 ").replace(/\bout (vec3|float) /g, "varying $1 ").replace(/sampler2DShadow/g, "sampler2D").replace(/\btexture\(/g, "shade(");
    if (!frag) return s; s = s.replace(/\bcol=/g, "gl_FragColor=").replace("{c=vec4(1.)", "{gl_FragColor=vec4(1.)");
    return "#extension GL_OES_standard_derivatives:enable\n" + s.replace(/precision (highp|mediump) float;/, "$&float shade(sampler2D t,vec3 s){return step(s.z,texture2D(t,s.xy).r);}");
  }
  function program(v, f) {
    if (v1) { v = old(v, false); f = old(f, true); }
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); });
    ATT.forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (window.console) console.warn("zagros3d", gl.getProgramInfoLog(p), gl.getAttachedShaders(p).map(function (s) { return gl.getShaderInfoLog(s); }).join("")); return null; }
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return { p: p, u: u };
  }
  function use(k) { U = prog[k].u; gl.useProgram(prog[k].p); }
  function set(n, v) { var u = U[n]; if (!u) return; if (u[1] === gl.FLOAT) gl.uniform1f(u[0], v); else if (u[1] === gl.FLOAT_VEC2) gl.uniform2fv(u[0], v); else if (u[1] === gl.FLOAT_VEC3) gl.uniform3fv(u[0], v); else if (u[1] === gl.FLOAT_VEC4) gl.uniform4fv(u[0], v); else if (u[1] === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u[0], false, v); else gl.uniform1i(u[0], v); }
  function upload(g) {
    var vao = v1 ? null : gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); if (!v1) gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW);
    if (!v1) { layout(); gl.bindVertexArray(null); } return { vao: vao, vb: vb, ib: ib, n: g.i.length };
  }
  function layout() { [[3, 0], [3, 3], [1, 6], [3, 7], [1, 10]].forEach(function (q, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q[0], gl.FLOAT, false, 44, q[1] * 4); }); }
  function bind(m) { if (!v1) { gl.bindVertexArray(m.vao); return; } gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); layout(); }
  function draw(k, x, y, z, s, a) { set("put", [x || 0, y || 0, z || 0, s || 1]); set("rot", a === undefined ? [1, 0] : [Math.cos(a), Math.sin(a)]); bind(M[k]); gl.drawElements(gl.TRIANGLES, M[k].n, gl.UNSIGNED_INT, 0); }
  function shadowMap(n) {
    var t = gl.createTexture(), f = gl.createFramebuffer(), c = null; if (v1) { c = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
    gl.bindTexture(gl.TEXTURE_2D, t); if (v1) gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); else gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
    [[gl.TEXTURE_MIN_FILTER, v1 ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, v1 ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); if (!v1) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); if (v1) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); else gl.drawBuffers([gl.NONE]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("shadow"); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t: t, f: f, n: n };
  }
  function lightBox(a, b) { // ماتریس نور که یک جعبه را دقیق در بر می‌گیرد
    var L = norm([-0.45, 0.75, 0.62]), S = norm(cross([0, 1, 0], L)), T = cross(L, S), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (var i = 0; i < 8; i++) { var p = [i & 1 ? a[0] : b[0], i & 2 ? a[1] : b[1], i & 4 ? a[2] : b[2]]; [S, T, L].forEach(function (v, k) { var d = v[0] * p[0] + v[1] * p[1] + v[2] * p[2]; lo[k] = Math.min(lo[k], d); hi[k] = Math.max(hi[k], d); }); }
    var m = new Float32Array(16); [S, T, L].forEach(function (v, k) { var s = 2 / (hi[k] - lo[k]), g = k === 2 ? -1 : 1; for (var j = 0; j < 3; j++) m[j * 4 + k] = v[j] * s * g; m[12 + k] = -(hi[k] + lo[k]) / (hi[k] - lo[k]) * g; }); m[15] = 1; return m;
  }
  function setup() {
    prog.main = program(VS, FS); prog.sh = program(SVS, SFS); if (!prog.main || !prog.sh) return false;
    if (!geo) { geo = {}; var b = { land: buildLand(), road: buildRoads(false), ext: buildRoads(true), prop: buildProps(), truck: buildTruck(), car: buildCar(), arm: buildArm(), flame: buildFlame() }; for (var k in b) geo[k] = { v: new Float32Array(b[k].v), i: new Uint32Array(b[k].i) }; }
    for (var g in geo) M[g] = upload(geo[g]);
    maps.s = shadowMap(mobile ? 1024 : 2048); maps.d = shadowMap(1024); sm = lightBox([-BX, -0.1, -BZ], [BX, 3.4, BZ]); dm = lightBox([-BX, 0, 1], [BX, 0.42, BZ]);
    // سایهٔ کوه و انبار ثابت است و فقط یک بار کشیده می‌شود
    gl.enable(gl.DEPTH_TEST); use("sh"); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, maps.s.f); gl.viewport(0, 0, maps.s.n, maps.s.n); gl.clear(gl.DEPTH_BUFFER_BIT); set("vp", sm); draw("land"); draw("prop"); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }

  /* ---------- رفت‌وآمد ---------- */
  var CYCLE = 5.2, GAP = 0.64, WAIT = 5, TS = 0.205, VIN = 1.0, VOUT = 1.0;
  // جای نفتکش بر حسب چرخهٔ خودش: a<0 در صف، ۰ تا ۰٫۷۲ زیر بازو، سپس به‌سوی اتوبان
  function truckAt(a) {
    var t;
    if (a < -WAIT) { t = (-WAIT - a) * CYCLE; return SB - GAP * WAIT - VIN * (t - 0.5 * (1 - Math.exp(-t / 0.5))); }
    if (a < 0) { var k = Math.floor(a); return SB + GAP * (k + smooth(0.76, 1, a - k)); }
    if (a < 0.72) return SB; t = (a - 0.72) * CYCLE; return SB + VOUT * (t - 0.7 * (1 - Math.exp(-t / 0.7)));
  }
  var PAINT = [[0.85, 0.87, 0.92], [0.07, 0.20, 0.62], [0.62, 0.64, 0.70], [0.70, 0.07, 0.05], [0.95, 0.66, 0.14], [0.10, 0.12, 0.17]];
  // خودروهای گذری: z خط، جهت، سرعت، فاصله‌ها
  var LANES = [{ z: 2.245, d: -1, v: 1.55, at: [0, 2.1, 5.4, 8.6, 10.2] }, { z: 2.545, d: 1, v: 1.5, at: [0.8, 3.9, 5.5, 9.4] }, { z: 2.745, d: 1, v: 1.05, at: [1.5, 4.6, 8.0, 10.9] }];
  function edge(x) { return 1 - smooth(BX + 0.15, FAR - 0.35, Math.abs(x)); }
  function traffic(c, cb) {
    var n = Math.floor(c / CYCLE);
    for (var i = n + 14; i >= n - 4; i--) { var a = c / CYCLE - i, s = truckAt(a); if (s < 0 || s > SC + TX + FAR) continue; var p = route(s); cb("truck", p[0], p[1], p[2], TS, edge(p[0]), clamp(a / 0.62, 0, 1) * 1.05 - 0.02); }
    LANES.forEach(function (l, li) { l.at.forEach(function (o, k) { var x = (((o + c * l.v) % (2 * FAR)) - FAR) * l.d, big = li === 2 && k === 1; cb(big ? "truck" : "car", x, l.z, l.d * PI / 2, big ? TS : 0.24, edge(x), big ? 1.1 : 0, PAINT[(k * 2 + li) % 6]); }); });
  }

  /* ---------- دوربین: مدل همیشه در جایگاه .hero__stage ---------- */
  var W = 0, H = 0, pw = 0, ph = 0, box = { x: 0, y: 0, k: 100 }, vp = new Float32Array(16), eye = [0, 0, 0], DIST = 18, yaw = 0, pit = 0, tYaw = 0, tPit = 0, clock = reduce ? 64.5 : 60, born = reduce ? 9 : 0;
  function measure() { var a = canvas.getBoundingClientRect(), b = stage.getBoundingClientRect(); box.x = b.left - a.left + b.width / 2; box.y = b.top - a.top + b.height / 2; box.k = Math.min(b.height / (W < 960 ? 8.1 : 6.95), b.width / (W < 960 ? 10 : 10.9)); }
  function camera(sc) {
    var sway = reduce ? 0 : Math.sin(clock * 0.22) * 0.045, y = 0.43 + yaw + sway, p = 0.40 + pit + sc * 0.16, cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(y), sy = Math.sin(y), c = [0.1, (W < 960 ? -0.12 : 0.28) + (reduce ? 0 : Math.sin(clock * 0.8) * 0.03) + (1 - smooth(0, 1.6, born)) * 1.1, 0];
    var F = [-sy * cp, -sp, -cy * cp], S = [cy, 0, -sy], T = [-sy * sp, cp, -cy * sp]; eye = [0, 1, 2].map(function (i) { return c[i] - F[i] * DIST; });
    var fy = box.k * 2 * DIST / H, A = fy * H / W, ox = box.x / W * 2 - 1, oy = 1 - box.y / H * 2, near = 8, far = 32, q = (far + near) / (near - far), r = 2 * far * near / (near - far), d = function (v) { return v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]; }, w = [F[0], F[1], F[2], -d(F)];
    for (var i = 0; i < 4; i++) { var s = i < 3 ? S[i] : -d(S), u = i < 3 ? T[i] : -d(T); vp[i * 4] = A * s + ox * w[i]; vp[i * 4 + 1] = fy * u + oy * w[i]; vp[i * 4 + 2] = -q * w[i] + (i === 3 ? r : 0); vp[i * 4 + 3] = w[i]; }
  }
  function render() {
    var b = hero.getBoundingClientRect(), list = [], show = smooth(0, 1.1, born); camera(reduce ? 0 : clamp(-b.top / (b.height || 1), 0, 1));
    traffic(clock, function (k, x, z, a, s, f, l, t) { if (f > 0.01) list.push([k, x, z, a, s, f, l, t]); });
    // ۱) سایهٔ خودروها
    use("sh"); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, maps.d.f); gl.viewport(0, 0, maps.d.n, maps.d.n); gl.clear(gl.DEPTH_BUFFER_BIT); set("vp", dm); list.forEach(function (o) { if (Math.abs(o[1]) < BX) draw(o[0], o[1], RY, o[2], o[4], o[3]); }); gl.disable(gl.POLYGON_OFFSET_FILL);
    // ۲) صحنه
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use("main"); set("vp", vp); set("sm", sm); set("dm", dm); set("eye", eye); set("time", clock % 3600); set("st", 0); set("dt", 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, maps.s.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, maps.d.t);
    var f = clock / CYCLE - Math.floor(clock / CYCLE), down = smooth(0, 0.07, f) * smooth(0.72, 0.65, f);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); set("fade", show);
    set("load", f > 0.8 ? 1 - smooth(0.8, 0.98, f) : clamp(f / 0.62, 0, 1)); draw("prop"); draw("road"); draw("land");
    draw("arm", BAY, mix(GY + 0.40, GY + 0.245, down), QL); draw("flame", 3.68, GY + 1.05, 0.02, 1 + 0.14 * Math.sin(clock * 11) + 0.08 * Math.sin(clock * 17.3)); draw("ext");
    list.sort(function (a, b) { return a[2] - b[2]; }).forEach(function (o) { set("fade", o[5] * show); set("load", o[6]); if (o[7]) set("tint", o[7]); draw(o[0], o[1], RY, o[2], o[4], o[3]); });
  }

  /* ---------- اجرا ---------- */
  var raf = 0, last = 0, visible = true, lost = false, quality = 1, slow = 0, frames = 0, boost = 0, speed = 1, ready = false, crawl = 0, gone = false, intro = document.getElementById("intro");
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!ready || !W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((mobile ? 1.1e6 : 2.6e6) / (W * H))) * quality; pw = Math.round(W * dpr); ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; } measure(); if (!raf) render();
  }
  function covered() { return document.body.classList.contains("intro-play") && intro && !intro.classList.contains("is-leaving"); }
  function loop(now) {
    raf = 0; if (gone || !visible || document.hidden || lost) return; var dt = (now - last) / 1000; last = now;
    if (!covered()) {
      if (dt < 0.5) crawl = dt > 0.14 ? crawl + 1 : Math.max(0, crawl - 2); // بیش از آن یعنی مرورگر خودش پنجرهٔ پشت را کند کرده است
      if (crawl > 14) { giveUp(); return; } // پردازندهٔ گرافیکی از پس صحنه برنمی‌آید
      // اگر دستگاه کند است، وضوح کم می‌شود تا حرکت روان بماند
      if (dt < 0.2 && ++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (frames > 80 && slow > 0.03 && quality > 0.55) { quality *= 0.82; frames = 0; slow = 0.016; resize(); } }
      dt = Math.min(dt, 0.1); speed += (1 + boost * 0.6 - speed) * (1 - Math.exp(-dt * 3)); clock += dt * speed; born += dt; yaw += (tYaw - yaw) * (1 - Math.exp(-dt * 3)); pit += (tPit - pit) * (1 - Math.exp(-dt * 3)); render();
    }
    raf = requestAnimationFrame(loop);
  }
  function giveUp() { gone = true; ready = false; if (canvas.parentNode) canvas.parentNode.removeChild(canvas); film(); }
  function start() { if (!ready || reduce || raf || !visible || document.hidden || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); }
  window.addEventListener("resize", resize); window.addEventListener("load", resize); if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  hero.insertBefore(canvas, hero.firstChild);
  if (!mobile && !reduce) hero.addEventListener("pointermove", function (e) { tYaw = -(e.clientX / window.innerWidth - 0.5) * 0.36; tPit = (e.clientY / window.innerHeight - 0.5) * 0.10; }, { passive: true });
  [].forEach.call(hero.querySelectorAll(".path"), function (a) { function on() { boost = 1; } function off() { boost = 0; } a.addEventListener("pointerenter", on); a.addEventListener("pointerleave", off); a.addEventListener("focus", on); a.addEventListener("blur", off); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; setTimeout(function () { if (lost) giveUp(); }, 2500); });
  canvas.addEventListener("webglcontextrestored", function () { lost = false; if (!gone && setup()) { resize(); start(); } });
  document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; start(); }).observe(hero);
  // ساخت زمین چند ده میلی‌ثانیه طول می‌کشد؛ پس از نخستین رسم صفحه انجام می‌شود
  setTimeout(function () {
    var ok = false; try { ok = setup(); } catch (e) { ok = false; } if (!ok) { giveUp(); return; }
    ready = true; resize(); start(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  }, 30);
})();
