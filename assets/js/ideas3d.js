/*
 * مدل سه‌بعدی «چالش‌ها و ایده» (صفحهٔ اصلی): چالش‌ها دور یک چراغ ایده می‌چرخند و به آن انرژی می‌رسانند.
 * فهرست چالش‌ها از content.js خوانده می‌شود. مدل اختصاصی هر چالش در MODELS است؛ چالش بدون مدل یا «نمونه» با علامت پرسش می‌آید.
 * ابزار ساخت مدل از distribution.js (window.GL3D) می‌آید. بدون WebGL همان نمودار ساده می‌ماند؛ prefers-reduced-motion: تصویر ثابت.
 */
(function () {
  "use strict";
  var root = document.getElementById("ideas3d"), K = window.GL3D, CH = (window.SITE || {}).CHALLENGES || [];
  if (!root || !K || !CH.length) return;
  var view = root.querySelector(".ideas__view"), canvas = root.querySelector("canvas"), cap = root.querySelector(".ideas__cap"), mini = !cap; // mini: نسخهٔ کوچک سربرگ صفحهٔ چالش‌ها، بدون زیرنویس
  var gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
  function still() { root.classList.add("is-3d"); if (mini) K.still(root, view, "ideas"); else K.still(root, view, "ideas", "ideas-m"); }
  if (!gl) { still(); return; }
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)"), mobile = mq("(max-width: 760px), (pointer: coarse)");
  var C = K.C, hex = K.hex, Mesh = K.Mesh, N = CH.length, TAU = Math.PI * 2;
  var AMBER = hex("#f0a63a"), YEL = hex("#ffd84d"), BRASS = hex("#d9a94a"), ICE = hex("#cfe2ff");

  /* ---------- شکل‌های کمکی ---------- */
  // سطح دورانی با نرمال نرم؛ نقطه‌ها [شعاع، ارتفاع]
  Mesh.prototype.lathe = function (x, z, pts, seg, col, e) {
    var self = this, nn = pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    function put(i, t) { var c = Math.cos(t), s = Math.sin(t); self.v([x + pts[i][0] * c, pts[i][1], z + pts[i][0] * s], [nn[i][0] * c, nn[i][1], nn[i][0] * s], col, e); }
    for (var i = 0; i < pts.length - 1; i++) for (var k = 0; k < seg; k++) { var a = k / seg * TAU, b = (k + 1) / seg * TAU; put(i, a); put(i, b); put(i + 1, b); put(i, a); put(i + 1, b); put(i + 1, a); }
  };
  Mesh.prototype.wire = function (pts, r, col, e) { for (var i = 0; i < pts.length - 1; i++) { this.tube(pts[i], pts[i + 1], r, r, 10, col, e, false); this.ball(pts[i][0], pts[i][1], pts[i][2], r, col, e); } var q = pts[pts.length - 1]; this.ball(q[0], q[1], q[2], r, col, e); };
  function bez(a, b, c, t) { var u = 1 - t; return [0, 1, 2].map(function (k) { return u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]; }); }
  function curve(a, b, c, n) { var o = []; for (var i = 0; i <= n; i++) o.push(bez(a, b, c, i / n)); return o; }

  /* ---------- سکو و چراغ ایده ---------- */
  var M = { floor: new Mesh(), stand: new Mesh(), bulb: new Mesh(), glass: new Mesh(), wire: new Mesh(), dot: new Mesh(), quad: new Mesh(), ped: new Mesh() };
  M.floor.cyl(0, -0.5, 0, 1, 0.5, 72, hex("#1b3475")); M.floor.cyl(0, -0.16, 0, 1.004, 0.1, 72, C.gold, null, 0.5);
  [0.36, 0.62, 0.9].forEach(function (r) { for (var i = 0; i < 72; i++) { var a = i / 72 * TAU, b = (i + 1) / 72 * TAU, w = 0.0035; M.floor.quad([Math.cos(a) * (r - w), 0.012, Math.sin(a) * (r - w)], [Math.cos(a) * (r + w), 0.012, Math.sin(a) * (r + w)], [Math.cos(b) * (r + w), 0.012, Math.sin(b) * (r + w)], [Math.cos(b) * (r - w), 0.012, Math.sin(b) * (r - w)], [0, 1, 0], hex("#5f86e6"), 0.7); } });
  M.stand.cyl(0, 0, 0, 1.5, 0.16, 48, C.white, 1.42); M.stand.cyl(0, 0.16, 0, 1.15, 0.2, 48, C.red, 1.08); M.stand.cyl(0, 0.36, 0, 0.8, 0.16, 48, C.white, 0.7);
  M.bulb.lathe(0, 0, [[0.3, 0.5], [0.46, 0.62], [0.52, 0.7], [0.46, 0.78], [0.54, 0.86], [0.47, 0.94], [0.55, 1.02], [0.48, 1.1], [0.56, 1.18], [0.5, 1.27], [0.56, 1.34], [0.56, 1.46]], 36, BRASS);
  M.bulb.cyl(0, 1.3, 0, 0.17, 0.62, 18, ICE, 0.1); M.bulb.tube([0, 1.85, 0], [-0.5, 2.75, 0], 0.025, 0.025, 6, C.grey); M.bulb.tube([0, 1.85, 0], [0.5, 2.75, 0], 0.025, 0.025, 6, C.grey);
  (function () { var p = []; for (var i = 0; i <= 60; i++) { var t = i / 60, a = t * TAU * 6; p.push([-0.5 + t, 2.78 + Math.sin(t * Math.PI) * 0.3 + Math.sin(a) * 0.1, Math.cos(a) * 0.1]); } M.wire.wire(p, 0.034, hex("#fff0b8"), 1); })();
  M.glass.lathe(0, 0, (function () {
    var p = [[0.54, 1.44], [0.57, 1.6], [0.68, 1.84], [0.9, 2.14]];
    for (var i = 0; i <= 14; i++) { var a = -0.52 + (Math.PI / 2 + 0.52) * i / 14; p.push([Math.max(0.001, Math.cos(a) * 1.28), 2.92 + Math.sin(a) * 1.28]); }
    return p;
  })(), 44, ICE);
  M.dot.ball(0, 0, 0, 1, hex("#ffe3a3"), 1);
  M.quad.quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1], [1, 1, 1], 1);
  M.ped.cyl(0, 0, 0, 0.98, 0.14, 40, hex("#35539f"), 0.92); M.ped.cyl(0, 0.14, 0, 0.84, 0.1, 40, C.white, 0.8); M.ped.cyl(0, 0.145, 0, 0.865, 0.03, 40, C.gold, null, 0.7);

  /* ---------- مدل چالش‌ها (بالای پایه، رو به بیننده) ---------- */
  function model() { return { s: new Mesh(), g: null, extra: null }; }
  var MODELS = {
    // ۱. کپسول آب‌یاب سر سرنگ؛ پد از زرد به آبی می‌رود
    ch1: function () {
      var m = model(), g = m.g = new Mesh(), pad = new Mesh();
      m.s.lathe(0, 0, [[0, 0.02], [0.3, 0.03], [0.34, 0.1], [0.34, 0.24]], 28, C.white); m.s.cyl(0, 0.46, 0, 0.34, 0.07, 28, C.white, 0.2); m.s.cyl(0, 0.53, 0, 0.1, 0.16, 16, C.white);
      pad.cyl(0, 0.24, 0, 0.325, 0.22, 28, [1, 1, 1], null, 0.35);
      m.s.cyl(0, 0.72, 0, 0.215, 0.42, 24, AMBER, null, 0.35); m.s.cyl(0, 1.14, 0, 0.222, 0.1, 24, C.dark); m.s.cyl(0, 1.24, 0, 0.06, 0.62, 10, C.white); m.s.cyl(0, 1.84, 0, 0.24, 0.06, 24, C.red);
      m.s.cyl(0, 1.58, 0, 0.36, 0.05, 24, C.white); g.cyl(0, 0.68, 0, 0.25, 0.92, 28, ICE);
      m.extra = function (o, t) { var k = Math.min(1, Math.max(0, Math.sin(t * 0.9) * 1.4 + 0.5)); put("ch1pad", o, [YEL[0] + (0.1 - YEL[0]) * k, YEL[1] + (0.4 - YEL[1]) * k, YEL[2] + (1 - YEL[2]) * k], 1); };
      M.ch1pad = pad; return m;
    },
    // ۲. دستگاه میلی‌پور: پمپ، محفظهٔ نگهدارندهٔ مانیتور، لوله‌ها و نیپل
    ch2: function () {
      var m = model(), s = m.s, g = m.g = new Mesh();
      s.box(0, 0.02, 0, 1.35, 0.12, 0.8, C.navy); s.cyl(-0.36, 0.14, 0, 0.26, 0.6, 24, C.red); s.cyl(-0.36, 0.74, 0, 0.28, 0.08, 24, C.white); s.cyl(-0.36, 0.82, 0, 0.05, 0.42, 10, C.grey); s.tube([-0.6, 1.24, 0], [-0.12, 1.24, 0], 0.06, 0.06, 12, C.dark);
      s.cyl(0.34, 0.14, 0, 0.08, 0.42, 12, C.grey); s.cyl(0.34, 0.54, 0, 0.36, 0.12, 30, C.grey); s.cyl(0.34, 0.82, 0, 0.36, 0.12, 30, C.grey); s.cyl(0.34, 0.69, 0, 0.3, 0.05, 30, C.white, null, 0.5); s.cyl(0.34, 0.94, 0, 0.09, 0.3, 14, BRASS);
      for (var i = 0; i < 4; i++) { var a = i * TAU / 4 + 0.78; s.cyl(0.34 + Math.cos(a) * 0.32, 0.5, Math.sin(a) * 0.32, 0.035, 0.5, 8, BRASS); }
      g.cyl(0.34, 0.66, 0, 0.33, 0.16, 30, ICE);
      s.wire(curve([-0.16, 0.36, 0.18], [0.1, 0.1, 0.62], [0.34, 0.36, 0.12], 12), 0.045, C.gold); s.wire(curve([0.34, 1.22, 0], [0.4, 1.75, 0], [0.72, 1.4, 0.1], 12), 0.045, C.gold); s.cyl(0.72, 1.24, 0.1, 0.07, 0.16, 12, BRASS);
      return m;
    },
    // ۳. باک شفاف با سطح سوخت متغیر و حسگر اندازه‌گیری
    ch3: function () {
      var m = model(), s = m.s, g = m.g = new Mesh(), f = new Mesh();
      s.box(-0.45, 0, 0, 0.14, 0.16, 0.8, C.dark); s.box(0.45, 0, 0, 0.14, 0.16, 0.8, C.dark);
      g.box(0, 0.16, 0, 1.5, 0.86, 0.76, ICE); [-0.45, 0.45].forEach(function (x) { s.box(x, 0.14, 0.39, 0.08, 0.9, 0.03, C.steel); s.box(x, 1.02, 0, 0.08, 0.03, 0.8, C.steel); s.box(x, 0.14, -0.39, 0.08, 0.9, 0.03, C.steel); });
      f.box(0, 0, 0, 1.42, 1, 0.68, AMBER, 0.45);
      s.cyl(0, 0.22, 0, 0.035, 0.9, 10, C.white); s.cyl(0, 1.02, 0, 0.16, 0.1, 20, C.red); s.box(0, 1.12, 0, 0.62, 0.4, 0.2, C.navy); s.box(0, 1.19, 0.105, 0.5, 0.26, 0.02, hex("#8ff0c0"), 0.9);
      M.ch3bar = new Mesh(); M.ch3bar.box(0, 0, 0, 1, 0.1, 0.02, C.navy);
      M.ch3fuel = f;
      m.extra = function (o, t) {
        var lv = 0.42 + Math.sin(t * 0.7) * 0.28;
        put("ch3fuel", { x: o.x, y: o.y + 0.2 * o.k, z: o.z, a: o.a, k: o.k, sy: lv });
        var c = Math.cos(o.a), s2 = Math.sin(o.a), dz = 0.125 * o.k; put("ch3bar", { x: o.x + s2 * dz, y: o.y + 1.27 * o.k, z: o.z + c * dz, a: o.a, k: o.k, sx: lv * 0.55 });
      };
      return m;
    },
    // ۴. لایروبی مخزن: مخزن شفاف، لجن و آب کف، دستگاه لایروب، و سه جزء جداشده
    ch4: function () {
      var m = model(), s = m.s, g = m.g = new Mesh(), X = 0.2, R = 0.6, mud = hex("#5b3c22"), oil = hex("#f0a03c"), wat = hex("#2f7fd0"), bot = new Mesh(), lay = new Mesh(), i, a;
      s.cyl(X, 0, 0, R + 0.06, 0.07, 40, C.navy); s.cyl(X, 1.16, 0, R + 0.05, 0.07, 40, C.gold, null, 0.3); s.cyl(X, 1.23, 0, R + 0.02, 0.2, 40, C.navy, 0.16); s.cyl(X, 1.42, 0, 0.15, 0.15, 20, C.red);
      for (i = 0; i < 6; i++) { a = i / 6 * TAU + 0.5; s.cyl(X + Math.cos(a) * (R + 0.01), 0.06, Math.sin(a) * (R + 0.01), 0.022, 1.12, 8, C.white); }
      g.cyl(X, 0.07, 0, R, 1.1, 40, ICE);
      // لایهٔ کف به شکل قطاع؛ جلوی دستگاه باز می‌شود تا کف پاک‌شده دیده شود
      function layer(h0, h1, from, to, col, e) {
        var n = 44, r = R - 0.03;
        function top(t) { return h0 + (h1 - h0) * Math.min(1, (t - from) / 0.5, (to - t) / 0.7) + (col === mud ? Math.sin(t * 9) * 0.012 : 0); }
        for (var j = 0; j < n; j++) {
          var p = from + (to - from) * j / n, q = from + (to - from) * (j + 1) / n, c = (p + q) / 2, P = [Math.sin(p) * r, Math.cos(p) * r], Q = [Math.sin(q) * r, Math.cos(q) * r], u = top(p), v = top(q);
          lay.quad([0, u, 0], [P[0], u, P[1]], [Q[0], v, Q[1]], [0, v, 0], [0, 1, 0], col, e); lay.quad([P[0], h0, P[1]], [Q[0], h0, Q[1]], [Q[0], v, Q[1]], [P[0], u, P[1]], [Math.sin(c), 0, Math.cos(c)], col, e);
        }
      }
      layer(0, 0.24, 0.5, 5.6, mud, 0.15); layer(0.19, 0.31, 1.5, 4.9, wat, 0.35); layer(0.27, 0.36, 2.3, 4.5, oil, 0.35);
      for (i = 0; i < 5; i++) { a = 0.95 + i * 0.16; lay.ball(Math.sin(a) * (0.22 + i % 3 * 0.13), 0.2, Math.cos(a) * (0.22 + i % 3 * 0.13), 0.05, hex("#7a5638")); }
      s.cyl(X, 0.07, 0, R - 0.02, 0.012, 40, hex("#c9d4ec"));

      // دستگاه: بدنه، زنجیر چرخ، چراغ و سر مکش؛ دور مرکز مخزن می‌گردد
      bot.box(0, 0.06, 0.3, 0.3, 0.14, 0.22, C.red); bot.box(-0.03, 0.2, 0.3, 0.14, 0.08, 0.14, C.white); bot.box(0, 0, 0.19, 0.36, 0.1, 0.06, C.dark); bot.box(0, 0, 0.41, 0.36, 0.1, 0.06, C.dark); bot.box(0.22, 0, 0.3, 0.07, 0.07, 0.3, C.steel); bot.ball(0.16, 0.15, 0.3, 0.035, hex("#ffe9b8"), 1);
      bot.wire(curve([-0.15, 0.14, 0.3], [-0.2, 0.62, 0.12], [0, 0.85, 0], 12), 0.032, C.gold);
      // خروجی: لوله و سه ظرف هیدروکربن، آب و لجن فشرده
      s.wire(curve([X - R, 0.8, 0.1], [-0.72, 0.95, 0.15], [-0.66, 0.5, 0.2], 10), 0.04, C.gold);
      s.cyl(-0.64, 0, -0.2, 0.14, 0.34, 20, oil, null, 0.25); s.cyl(-0.66, 0, 0.16, 0.14, 0.34, 20, wat, null, 0.25); s.cyl(-0.64, 0.34, -0.2, 0.145, 0.03, 20, C.white); s.cyl(-0.66, 0.34, 0.16, 0.145, 0.03, 20, C.white);
      s.box(-0.5, 0, 0.5, 0.2, 0.12, 0.18, mud); s.box(-0.28, 0, 0.64, 0.2, 0.12, 0.18, mud); s.box(-0.4, 0.12, 0.57, 0.2, 0.12, 0.18, hex("#7a5638"));
      M.ch4bot = bot; M.ch4lay = lay;
      m.extra = function (o, t) {
        var x = o.x + Math.cos(o.a) * X * o.k, z = o.z - Math.sin(o.a) * X * o.k, b = o.a + t * 0.45;
        put("ch4lay", { x: x, y: o.y + 0.08 * o.k, z: z, a: b, k: o.k });
        put("ch4bot", { x: x, y: o.y + 0.08 * o.k, z: z, a: b, k: o.k });
      };
      return m;
    },
    // چالش نمونه یا بدون مدل: علامت پرسش
    other: function () {
      var m = model(), p = [], i, t;
      for (i = 0; i <= 16; i++) { t = 3.3 - i / 16 * 4.3; p.push([Math.cos(t) * 0.33, 1.24 + Math.sin(t) * 0.33, 0]); }
      p.push([0.04, 0.8, 0], [0, 0.6, 0]);
      m.s.wire(p, 0.095, C.gold, 0.25); m.s.ball(0, 0.3, 0, 0.125, C.red, 0.35);
      return m;
    }
  };
  var items = CH.map(function (c, i) {
    var key = !c.sample && MODELS[c.id] ? c.id : "other";
    if (!M[key]) { var m = MODELS[key](); M[key] = m.s; if (m.g) M[key + "g"] = m.g; MODELS[key].extra = m.extra; }
    return { c: c, i: i, key: key, glass: !!M[key + "g"], extra: MODELS[key].extra, k: 1, x: 0, y: 0, z: 0, a: 0, px: 0, py: 0 };
  });

  /* ---------- WebGL ---------- */
  // mode: 0 جسم، 1 سایه، 2 شیشه، 3 هالهٔ نور
  var VS = "attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform vec2 r;uniform vec3 t,s,eye,X,Y;uniform mediump float md;uniform mediump vec3 L;varying vec3 vc,vn,vv;varying float ve;" +
    "void main(){vec3 q=p*s;vec3 w=vec3(q.x*r.x+q.z*r.y,q.y,-q.x*r.y+q.z*r.x)+t;vn=vec3(n.x*r.x+n.z*r.y,n.y,-n.x*r.y+n.z*r.x);" +
    "if(md>2.5){w=t+X*q.x+Y*q.y;vn=vec3(p.xy,0.);}else if(md>.5&&md<1.5){w-=L*((w.y-.02)/L.y);}vc=c;ve=e;vv=eye-w;gl_Position=vp*vec4(w,1.);}";
  var FS = "precision mediump float;varying vec3 vc,vn,vv;varying float ve;uniform mediump float md;uniform mediump vec3 L;uniform vec4 tint;" +
    "void main(){if(md>2.5){float a=max(0.,1.-length(vn.xy));gl_FragColor=vec4(tint.rgb*a*a*tint.a,0.);return;}if(md>.5&&md<1.5){gl_FragColor=vec4(.004,.012,.045,.4);return;}" +
    "vec3 N=normalize(vn),V=normalize(vv);if(md>1.5){float f=pow(1.-abs(dot(N,V)),2.);float h=pow(max(dot(N,normalize(L+V)),0.),50.);float a=.07+f*.62;gl_FragColor=vec4(mix(vc,tint.rgb,tint.a)*a+h*.8,min(1.,a*.75+h));return;}" +
    "vec3 c=mix(vc,tint.rgb,tint.a);float s=.5+.5*N.y;vec3 l=mix(vec3(.32,.36,.54),vec3(.52,.58,.76),s)+vec3(1.,.88,.7)*max(dot(N,L),0.)*.72;" +
    "l+=vec3(.12,.2,.42)*max(dot(N,normalize(vec3(-.6,.25,.5))),0.)*.5;float h=pow(max(dot(N,normalize(L+V)),0.),40.)*.3;gl_FragColor=vec4(mix(c*l+h,c*1.08,ve),1.);}";
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var loc = {}, bufs = {}, light = (function () { var a = [0.5, 0.9, 0.55], l = Math.hypot(a[0], a[1], a[2]); return a.map(function (k) { return k / l; }); })();
  function setup() {
    var pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    ["vp", "r", "t", "s", "eye", "X", "Y", "md", "L", "tint"].forEach(function (k) { loc[k] = gl.getUniformLocation(pr, k); });
    ["p", "n", "c", "e"].forEach(function (k) { loc["a" + k] = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(loc["a" + k]); });
    Object.keys(M).forEach(function (k) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M[k].d), gl.STATIC_DRAW); bufs[k] = { b: b, n: M[k].d.length / 10 }; });
    gl.uniform3fv(loc.L, light); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    bound = null; return true;
  }
  var bound = null;
  function put(key, o, tint, ta) {
    var b = bufs[key], k = o.k || 1, a = o.a || 0;
    if (bound !== b) { bound = b; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(loc.an, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(loc.ac, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(loc.ae, 1, gl.FLOAT, false, 40, 36); }
    gl.uniform2f(loc.r, Math.cos(a), Math.sin(a)); gl.uniform3f(loc.t, o.x || 0, o.y || 0, o.z || 0); gl.uniform3f(loc.s, k * (o.sx || 1), k * (o.sy || 1), k * (o.sz || 1));
    if (tint) gl.uniform4f(loc.tint, tint[0], tint[1], tint[2], ta); else gl.uniform4f(loc.tint, 0, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, b.n);
  }

  /* ---------- چیدمان و دوربین ---------- */
  var FOV = 0.46, W = 0, H = 0, RX = 8.6, RZ = 4.7, vp = new Float32Array(16), eye = [0, 0, 0], bx = [1, 0, 0], by = [0, 1, 0];
  var FRONT = Math.PI / 2 - (N < 6 ? 0.4 : 0.62); // جای چالش فعال: جلو و کمی راست، تا چراغ پنهان نشود
  var rot = FRONT, active = 0, clock = 3, wait = 0, flash = 0, drag = null, sway = 0;
  function wrap(a) { return a - TAU * Math.round(a / TAU); }
  // فاصلهٔ یکسان پایه‌ها روی محیط بیضی (نه زاویهٔ یکسان)
  var ARC = [];
  function measure() { ARC = [0]; for (var i = 1; i <= 360; i++) { var a = (i - 0.5) / 360 * TAU; ARC.push(ARC[i - 1] + Math.hypot(Math.sin(a) * RX, Math.cos(a) * RZ)); } }
  function even(a) { var s = (a / TAU - Math.floor(a / TAU)) * ARC[360], lo = 0, hi = 359; while (lo < hi) { var m = (lo + hi + 1) >> 1; if (ARC[m] <= s) lo = m; else hi = m - 1; } return (lo + (s - ARC[lo]) / (ARC[lo + 1] - ARC[lo])) / 360 * TAU; }
  function targetRot() { return FRONT - active * TAU / N; }
  function layout(dt) {
    var e = reduce || !dt ? 1 : 1 - Math.exp(-dt * 3.2);
    if (!drag) { rot += wrap(targetRot() - rot) * e; }
    items.forEach(function (o) {
      var a = even(rot + o.i * TAU / N), on = o.i === active;
      o.x = Math.cos(a) * RX; o.z = Math.sin(a) * RZ; o.a = reduce ? 0.2 : Math.sin(clock * 0.8 + o.i * 1.7) * (on ? 0.6 : 0.4);
      o.k += ((on ? 1.42 : 1) - o.k) * e; o.y = 0.24 * (1 + (o.k - 1) * 0.6) + (on && !reduce ? 0.07 + Math.sin(clock * 1.8) * 0.05 : 0);
    });
  }
  function matrix() {
    var t = Math.tan(FOV / 2), nar = W < 760, asp = Math.min(W, 1400) / H, d = Math.max((nar ? 4.9 : 10.6) / (t * asp), (nar ? 4.3 : 4.3) / t), pitch = 0.33, yaw = sway;
    var cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw), f = [-sy * cp, -sp, -cy * cp], s = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp], c = [0, nar ? 1.3 : 1.25, 0.4];
    eye = [0, 1, 2].map(function (k) { return c[k] - f[k] * d; }); bx = s; by = u;
    var dot = function (a) { return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, F = 1 / t, A = F * H / W, near = Math.max(1, d - 14), far = d + 18, p = (far + near) / (near - far), q = 2 * far * near / (near - far);
    for (var i = 0; i < 3; i++) { vp[i * 4] = A * s[i]; vp[i * 4 + 1] = F * u[i]; vp[i * 4 + 2] = -p * f[i]; vp[i * 4 + 3] = f[i]; }
    vp[12] = -A * dot(s); vp[13] = -F * dot(u); vp[14] = p * dot(f) + q; vp[15] = -dot(f);
  }
  function project(x, y, z) { var w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * 0.5 + 0.5) * W, (0.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * 0.5) * H]; }

  /* ---------- برچسب شماره و زیرنویس ---------- */
  var fa = window.UI && UI.fa ? UI.fa : String;
  items.forEach(function (o) { o.el = document.createElement("span"); o.el.className = "ideas__num"; o.el.textContent = fa(o.i + 1); view.appendChild(o.el); });
  var capTitle = cap && cap.querySelector("b"), capLink = cap && cap.querySelector("a"), chips = [].slice.call(document.querySelectorAll("#topics .topic"));
  function caption() {
    var o = items[active];
    if (cap) { capTitle.textContent = fa(active + 1) + ". " + o.c.title; capLink.setAttribute("href", "challenges.html#" + encodeURIComponent(o.c.id)); capLink.setAttribute("aria-label", "مشاهدهٔ چالش: " + o.c.title); }
    items.forEach(function (x) { x.el.classList.toggle("is-on", x.i === active); }); chips.forEach(function (n, i) { n.classList.toggle("is-on", i === active); });
  }
  function labels() { items.forEach(function (o) { var p = project(o.x, o.y + 2.05 * o.k, o.z), q = project(o.x, o.y + 0.9 * o.k, o.z); o.px = q[0]; o.py = q[1]; o.el.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px) translate(-50%,-70%)"; o.el.style.opacity = (o.i === active ? 1 : 0.62 + 0.3 * (o.z / RZ)).toFixed(2); }); }

  /* ---------- رسم ---------- */
  var HUB = [0, 2.85, 0], GOLD = hex("#ffcf7d"), HOT = hex("#ff6a4d"), COOL = hex("#8fb2ff");
  function mode(m) { gl.uniform1f(loc.md, m); }
  function solids() { put("stand", {}); put("bulb", {}); items.forEach(function (o) { put("ped", { x: o.x, z: o.z, k: 1 + (o.k - 1) * 0.6 }); put(o.key, o); }); }
  function draw() {
    matrix();
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.vp, false, vp); gl.uniform3fv(loc.eye, eye); gl.uniform3fv(loc.X, bx); gl.uniform3fv(loc.Y, by);
    var beat = reduce ? 0.6 : 0.55 + 0.2 * Math.sin(clock * 2.1) + flash * 0.7;
    mode(0); put("floor", { sx: RX + 1.5, sz: RZ + 1.5 });
    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); mode(1); solids(); gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.BLEND); gl.depthMask(true); mode(0); solids();
    items.forEach(function (o) { if (o.extra) o.extra(o, reduce ? 0.2 : clock); });
    put("wire", {}, [1, 0.95, 0.75], 0.4 + 0.4 * Math.min(1, beat));
    // جریان انرژی از هر چالش به چراغ
    items.forEach(function (o) {
      var on = o.i === active, from = [o.x * 0.93, o.y + 1.35 * o.k, o.z * 0.93], l = Math.hypot(o.x, o.z) || 1, to = [o.x / l * 1.25, 2.75, o.z / l * 1.25], mid = [(from[0] + to[0]) / 2, 4 + (on ? 0.3 : 0), (from[2] + to[2]) / 2], n = on ? 20 : 13;
      for (var j = 0; j < n; j++) {
        var t = (j / n + (reduce ? 0 : clock * (on ? 0.2 : 0.07))) % 1, p = bez(from, mid, to, t), r = (on ? 0.062 : 0.036) * Math.sin(Math.min(1, t * 6 + 0.15) * 1.57) * (0.75 + t * 0.5);
        put("dot", { x: p[0], y: p[1], z: p[2], k: r }, on ? GOLD : COOL, on ? 0.6 : 1);
      }
    });
    if (!reduce) for (var i = 0; i < 9; i++) { var h = (clock * 0.16 + i / 9) % 1, an = i * 2.4 + clock * 0.5; put("dot", { x: Math.cos(an) * (0.9 + h), y: 3.5 + h * 1.5, z: Math.sin(an) * (0.9 + h), k: 0.045 * (1 - h) }, GOLD, 0.5); }
    gl.enable(gl.BLEND); gl.depthMask(false);
    mode(3); put("quad", { x: HUB[0], y: HUB[1], z: HUB[2], k: 3.1 + flash * 0.5 }, GOLD, 0.34 + beat * 0.4); put("quad", { x: HUB[0], y: HUB[1], z: HUB[2], k: 1.1 }, [1, 0.95, 0.8], 0.35 + beat * 0.4);
    var ac = items[active]; put("quad", { x: ac.x, y: ac.y + 0.9 * ac.k, z: ac.z, k: 2.2 }, HOT, 0.3);
    mode(2); items.forEach(function (o) { if (o.glass) put(o.key + "g", o); }); put("glass", {}, GOLD, 0.25 + 0.35 * Math.min(1, beat));
    gl.depthMask(true); gl.disable(gl.BLEND);
    labels();
  }

  /* ---------- حرکت و تعامل ---------- */
  var tour = items.filter(function (o) { return !o.c.sample; }).map(function (o) { return o.i; }); // نمایش خودکار: فقط چالش‌های رسمی
  if (!tour.length) tour = items.map(function (o) { return o.i; });
  function select(i, hold) { if (i !== active) { active = i; flash = 1; caption(); } wait = hold; if (reduce) { layout(0); draw(); } }
  function resize() {
    W = view.clientWidth; H = view.clientHeight; if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    RX = W < 760 ? (N < 6 ? 3.8 : 4.5) : 8.6; RZ = W < 760 ? 4 : 4.9; measure();
    if (!raf) { layout(0); draw(); }
  }
  var raf = 0, last = 0, visible = false, lost = false, hover = false;
  function loop(now) {
    raf = 0; if (!visible || document.hidden || lost) return;
    if (document.body.classList.contains("intro-play")) { last = now; raf = requestAnimationFrame(loop); return; } // پشت صفحهٔ آغازین کاری انجام نشود
    var dt = (now - last) / 1000;
    if (!mobile || dt > 0.03) {
      last = now; dt = Math.max(0.001, Math.min(dt, 0.06)); clock += dt; flash *= Math.exp(-dt * 2.2); sway = Math.sin(clock * 0.3) * 0.07;
      if (!hover && !drag) { wait -= dt; if (wait <= 0) select(tour[(tour.indexOf(active) + 1) % tour.length], 5.5); }
      layout(dt); draw();
    }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce || raf || !visible || document.hidden || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); }
  function at(e) {
    var b = view.getBoundingClientRect(), k = W / (b.width || W), x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, best = null, bd = W < 760 ? 46 : 62;
    items.forEach(function (o) { var d = Math.hypot(o.px - x, o.py - y) - o.z * 1.5; if (d < bd) { bd = d; best = o; } });
    return best;
  }
  active = tour[0]; rot = targetRot(); wait = 5.5;
  if (!setup()) { still(); return; }
  root.classList.add("is-3d"); caption();
  view.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, r: rot, far: 0 }; try { view.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
  view.addEventListener("pointermove", function (e) {
    if (!drag) { var u = at(e); view.style.cursor = u ? "pointer" : ""; if (mini) view.title = u ? fa(u.i + 1) + ". " + u.c.title : ""; return; }
    var dx = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(dx)); if (drag.far > 6) rot = drag.r - dx * (W < 760 ? 0.009 : 0.0045);
    if (reduce) { layout(0.001); draw(); }
  });
  view.addEventListener("pointerup", function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (d.far <= 6) { var o = at(e); if (o) { select(o.i, 12); var more = mini && document.querySelector("#" + o.c.id + " button"); if (more) more.click(); } return; } // در نسخهٔ کوچک، توضیح کامل چالش باز می‌شود
    // پس از کشیدن، نزدیک‌ترین چالش به جلوی صحنه انتخاب می‌شود
    var best = 0, bd = 9; items.forEach(function (o) { var k = Math.abs(wrap(rot + o.i * TAU / N - FRONT)); if (k < bd) { bd = k; best = o.i; } }); select(best, 12);
  });
  view.addEventListener("pointercancel", function () { drag = null; });
  chips.forEach(function (n, i) {
    n.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") { hover = true; select(i, 4); } }); n.addEventListener("pointerleave", function () { hover = false; });
    n.addEventListener("focus", function () { hover = true; select(i, 4); }); n.addEventListener("blur", function () { hover = false; });
  });
  if (cap) cap.addEventListener("pointerenter", function () { hover = true; }); if (cap) cap.addEventListener("pointerleave", function () { hover = false; });
  if (cap) capLink.addEventListener("focus", function () { hover = true; }); if (cap) capLink.addEventListener("blur", function () { hover = false; });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", function () { lost = false; setup(); resize(); start(); });
  window.addEventListener("resize", resize); document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; start(); }, { rootMargin: "120px" }).observe(view);
  else visible = true;
  resize(); start();
})();
