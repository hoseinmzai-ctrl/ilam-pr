/*
 * مدل سه‌بعدی کوچک سربرگ صفحهٔ مسابقات، ویژهٔ «مسابقهٔ سوخت هوشمند» (tech1):
 * جام مسابقه با قطرهٔ سوخت و آذرخش در میان؛ خودرو دور آن می‌چرخد و از کنار پمپ بنزین، مخزن CNG و شارژر برقی می‌گذرد.
 * از کنار هر کدام که رد می‌شود، همان روشن می‌شود و به قطره انرژی می‌دهد. مدل نمادین است.
 * ابزار ساخت از distribution.js (window.GL3D). بدون WebGL سربرگ ساده می‌ماند؛ prefers-reduced-motion: تصویر ثابت.
 */
(function () {
  "use strict";
  var root = document.getElementById("contest3d"), K = window.GL3D, list = (window.SITE || {}).TECH_CONTESTS || [];
  if (!root || !K || !list.some(function (c) { return c.id === "tech1"; })) return;
  var view = root.querySelector(".ideas__view"), canvas = root.querySelector("canvas"), gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
  function still() { root.classList.add("is-3d"); K.still(root, view, "contest"); }
  if (!gl) { still(); return; }
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)"), mobile = mq("(max-width: 760px), (pointer: coarse)");
  var C = K.C, hex = K.hex, Mesh = K.Mesh, TAU = Math.PI * 2;
  var GOLD = hex("#f0b840"), ICE = hex("#cfe2ff"), AMBER = hex("#ffb13d"), TEAL = hex("#35cdb4"), SKY = hex("#58b4ff"), CREAM = hex("#fff3cf");

  /* ---------- شکل‌های کمکی ---------- */
  function lathe(m, x, z, pts, seg, col, e) {
    var nn = pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    function put(i, t) { var c = Math.cos(t), s = Math.sin(t); m.v([x + pts[i][0] * c, pts[i][1], z + pts[i][0] * s], [nn[i][0] * c, nn[i][1], nn[i][0] * s], col, e); }
    for (var i = 0; i < pts.length - 1; i++) for (var k = 0; k < seg; k++) { var a = k / seg * TAU, b = (k + 1) / seg * TAU; put(i, a); put(i, b); put(i + 1, b); put(i, a); put(i + 1, b); put(i + 1, a); }
  }
  function wire(m, pts, r, col, e) { pts.forEach(function (p, i) { if (i) m.tube(pts[i - 1], p, r, r, 8, col, e, false); m.ball(p[0], p[1], p[2], r, col, e); }); }
  function bez(a, b, c, t) { var u = 1 - t; return [0, 1, 2].map(function (k) { return u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]; }); }
  function curve(a, b, c, n) { var o = []; for (var i = 0; i <= n; i++) o.push(bez(a, b, c, i / n)); return o; }
  // چندضلعی محدب در صفحهٔ xy که در راستای z ضخیم می‌شود؛ w2 ضخامت رأس‌های بالایی (برای اتاق خودرو)
  function slab(m, pts, z, w, col, e, w2) {
    var cy = pts.map(function (p) { return p[1]; }), lo = Math.min.apply(0, cy), hi = Math.max.apply(0, cy);
    function at(p, s) { var k = (p[1] - lo) / (hi - lo || 1), h = (w + ((w2 == null ? w : w2) - w) * k) / 2; return [p[0], p[1], z + s * h]; }
    for (var i = 1; i < pts.length - 1; i++) [1, -1].forEach(function (s) { [pts[0], pts[i], pts[i + 1]].forEach(function (p) { m.v(at(p, s), [0, 0, s], col, e); }); });
    pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, n = [dy / l, -dx / l, 0]; m.quad(at(p, 1), at(q, 1), at(q, -1), at(p, -1), n, col, e); });
  }
  function bolt(m, x, y, z, k, w, col) {
    function p(a, b) { return [x + a * k, y + b * k]; }
    slab(m, [p(0.1, 0.62), p(-0.3, -0.08), p(-0.02, -0.08), p(0.05, 0.1)], z, w, col, 1); slab(m, [p(-0.02, -0.08), p(-0.12, -0.62), p(0.3, 0.1), p(0.05, 0.1)], z, w, col, 1);
  }

  /* ---------- سکو و جادهٔ دایره‌ای ---------- */
  var M = {}; ["floor", "stand", "cup", "drop", "fuel", "bolt", "car", "dot", "quad", "ped", "pump", "cng", "ev"].forEach(function (k) { M[k] = new Mesh(); });
  var R0 = 2.35, R1 = 3.15, RC = (R0 + R1) / 2, RS = 4.25, RF = 5.3;
  function ring(a, b, y, col, e, from, to) { var n = Math.max(2, Math.round((to - from) / TAU * 96)); for (var i = 0; i < n; i++) { var s = from + (to - from) * i / n, t = from + (to - from) * (i + 1) / n; M.floor.quad([Math.cos(s) * a, y, Math.sin(s) * a], [Math.cos(s) * b, y, Math.sin(s) * b], [Math.cos(t) * b, y, Math.sin(t) * b], [Math.cos(t) * a, y, Math.sin(t) * a], [0, 1, 0], col, e); } }
  M.floor.cyl(0, -0.5, 0, RF, 0.5, 80, hex("#1b3475")); M.floor.cyl(0, -0.16, 0, RF * 1.004, 0.1, 80, C.gold, null, 0.5);
  ring(R0, R1, 0.012, hex("#131d44"), 0, 0, TAU); ring(R0 - 0.05, R0, 0.014, hex("#7fa0f2"), 0.8, 0, TAU); ring(R1, R1 + 0.05, 0.014, hex("#7fa0f2"), 0.8, 0, TAU);
  for (var d = 0; d < 24; d++) ring(RC - 0.025, RC + 0.025, 0.018, hex("#f0c879"), 0.9, d / 24 * TAU, (d + 0.5) / 24 * TAU);
  M.ped.cyl(0, 0, 0, 0.92, 0.14, 36, hex("#35539f"), 0.87); M.ped.cyl(0, 0.14, 0, 0.8, 0.1, 36, C.white, 0.76); M.ped.cyl(0, 0.145, 0, 0.825, 0.03, 36, C.gold, null, 0.7);

  /* ---------- جام با قطرهٔ سوخت ---------- */
  M.stand.cyl(0, 0, 0, 1.45, 0.18, 48, C.white, 1.38); M.stand.cyl(0, 0.18, 0, 1.12, 0.22, 48, C.red, 1.06); M.stand.cyl(0, 0.4, 0, 0.78, 0.3, 40, hex("#1a2c66"), 0.7); M.stand.cyl(0, 0.69, 0, 0.74, 0.05, 40, C.gold, null, 0.3);
  lathe(M.cup, 0, 0, [[0.56, 0.74], [0.56, 0.84], [0.3, 0.94], [0.16, 1.08], [0.13, 1.24], [0.2, 1.34], [0.13, 1.44], [0.2, 1.56], [0.52, 1.72], [0.82, 1.98], [0.97, 2.32], [1.02, 2.66], [1.08, 2.7], [1.0, 2.72], [0.94, 2.66], [0.88, 2.34], [0.7, 2.04], [0.3, 1.84], [0.001, 1.8]], 44, GOLD, 0.12);
  [1, -1].forEach(function (s) { wire(M.cup, curve([s * 0.98, 2.5, 0], [s * 1.85, 2.62, 0], [s * 1.42, 2.02, 0], 12).concat(curve([s * 1.42, 2.02, 0], [s * 1.2, 1.72, 0], [s * 0.6, 1.8, 0], 8)), 0.075, GOLD, 0.12); });
  // نیم‌رخ قطره: پایین گرد، بالا نوک‌تیز
  function teardrop(k, from, to) { var p = []; for (var i = 0; i <= 26; i++) { var t = i / 26, a = t * Math.PI, y = (1 - Math.cos(a)) / 2, r = Math.sin(a) * (1 - t) * 1.36; if (t >= from && t <= to) p.push([Math.max(0.001, r * k), 2.36 + (1 - k) * 0.75 + y * 2.2 * k]); } return p; }
  lathe(M.drop, 0, 0, teardrop(1, 0, 1), 44, ICE);
  (function () { var p = teardrop(0.88, 0, 0.36); lathe(M.fuel, 0, 0, p, 40, AMBER, 0.55); M.fuel.cyl(0, p[p.length - 1][1] - 0.01, 0, p[p.length - 1][0], 0.012, 40, hex("#ffd27a"), null, 0.75); })();
  bolt(M.bolt, 0, 0, 0, 0.72, 0.16, CREAM);

  /* ---------- خودرو (رو به +x) ---------- */
  (function () {
    var m = M.car, W = hex("#f7f5f0");
    slab(m, [[-0.78, 0.16], [0.76, 0.16], [0.82, 0.24], [0.78, 0.37], [0.46, 0.46], [-0.66, 0.48], [-0.8, 0.4]], 0, 0.72, W, 0.08, 0.66);
    slab(m, [[-0.6, 0.46], [0.42, 0.45], [0.12, 0.7], [-0.34, 0.71]], 0, 0.64, hex("#17305f"), 0.1, 0.48);
    slab(m, [[-0.36, 0.7], [0.13, 0.69], [0.08, 0.735], [-0.3, 0.74]], 0, 0.5, W, 0.08);
    m.box(0.02, 0.2, 0, 1.2, 0.045, 0.735, TEAL, 0.9);
    [0.23, -0.23].forEach(function (z) { m.box(0.78, 0.27, z, 0.06, 0.07, 0.16, C.lamp, 1); m.box(-0.78, 0.33, z, 0.05, 0.07, 0.17, C.red, 1); });
    [-0.48, 0.48].forEach(function (x) { [-0.34, 0.34].forEach(function (z) { m.tube([x, 0.17, z - 0.06], [x, 0.17, z + 0.06], 0.17, 0.17, 16, C.dark); m.tube([x, 0.17, z - 0.066], [x, 0.17, z + 0.066], 0.09, 0.09, 10, C.grey); }); });
  })();

  /* ---------- سه منبع انرژی (رو به بیننده) ---------- */
  (function () { // پمپ بنزین
    var m = M.pump;
    m.box(0, 0.24, 0, 0.86, 0.1, 0.56, C.dark); m.box(0, 0.34, 0, 0.74, 1.22, 0.46, C.red, 0.06); m.box(0, 1.56, 0, 0.86, 0.16, 0.56, C.white, 0.1);
    m.box(0, 1.08, 0.235, 0.54, 0.34, 0.02, hex("#ffdf9c"), 0.95); m.box(-0.1, 1.2, 0.25, 0.28, 0.05, 0.01, C.navy); m.box(-0.06, 1.13, 0.25, 0.36, 0.035, 0.01, C.navy);
    m.box(0, 0.5, 0.235, 0.5, 0.42, 0.02, C.white, 0.15); lathe(m, 0, 0.26, [[0.001, 0.54], [0.08, 0.57], [0.11, 0.64], [0.07, 0.74], [0.001, 0.86]], 14, AMBER, 0.7);
    wire(m, curve([0.38, 1.3, 0.1], [0.78, 1.5, 0.1], [0.7, 0.9, 0.12], 10).concat(curve([0.7, 0.9, 0.12], [0.64, 0.42, 0.14], [0.5, 0.62, 0.14], 8)), 0.04, C.dark, 0.1); m.box(0.47, 0.6, 0.14, 0.14, 0.3, 0.14, C.dark);
  })();
  (function () { // مخزن CNG
    var m = M.cng, T = hex("#2fae9a");
    lathe(m, 0, 0, [[0.3, 0.24], [0.42, 0.28], [0.47, 0.4], [0.47, 1.22], [0.43, 1.4], [0.31, 1.53], [0.14, 1.6], [0.1, 1.68]], 36, T, 0.06);
    m.cyl(0, 0.5, 0, 0.482, 0.07, 36, C.white, null, 0.2); m.cyl(0, 1.16, 0, 0.482, 0.07, 36, C.white, null, 0.2);
    m.cyl(0, 1.66, 0, 0.11, 0.14, 14, GOLD, null, 0.2); m.tube([-0.2, 1.84, 0], [0.2, 1.84, 0], 0.05, 0.05, 10, C.red, 0.2); m.cyl(0, 1.78, 0, 0.04, 0.08, 10, C.grey);
    function arc(x, a, b) { var o = []; for (var i = 0; i <= 8; i++) { var t = a + (b - a) * i / 8; o.push([x + Math.cos(t) * 0.1, 0.87 + Math.sin(t) * 0.15, 0.5]); } return o; }
    wire(m, arc(-0.27, 0.9, TAU - 0.9), 0.028, C.white, 0.9); wire(m, [[-0.1, 0.72, 0.5], [-0.1, 1.02, 0.5], [0.1, 0.72, 0.5], [0.1, 1.02, 0.5]], 0.028, C.white, 0.9); wire(m, arc(0.28, 0.9, TAU - 0.35).concat([[0.29, 0.83, 0.5]]), 0.028, C.white, 0.9);
  })();
  (function () { // شارژر برقی
    var m = M.ev;
    m.box(0, 0.24, 0, 0.7, 0.08, 0.5, C.dark); m.box(0, 0.32, 0, 0.56, 1.36, 0.38, C.white, 0.08); m.box(0, 1.68, 0, 0.6, 0.06, 0.42, SKY, 0.9);
    m.box(0, 0.72, 0.195, 0.42, 0.82, 0.02, hex("#12306e"), 0.4); bolt(m, 0, 1.14, 0.22, 0.46, 0.03, hex("#8fe0ff"));
    m.box(0, 0.46, 0.195, 0.4, 0.05, 0.02, TEAL, 1);
    wire(m, curve([-0.28, 1.3, 0.05], [-0.7, 1.36, 0.1], [-0.62, 0.8, 0.12], 10).concat(curve([-0.62, 0.8, 0.12], [-0.56, 0.3, 0.14], [-0.36, 0.66, 0.16], 8)), 0.038, SKY, 0.35); m.box(-0.34, 0.64, 0.16, 0.13, 0.24, 0.13, C.dark);
  })();
  M.dot.ball(0, 0, 0, 1, C.white, 1);
  M.quad.quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1], [1, 1, 1], 1);
  var items = [{ key: "pump", col: AMBER }, { key: "cng", col: TEAL }, { key: "ev", col: SKY }].map(function (o, i) { o.i = i; o.on = 0; return o; });

  /* ---------- WebGL (همان سایه‌زن ideas3d.js) ---------- */
  var VS = "attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform vec2 r;uniform vec3 t,s,eye,X,Y;uniform mediump float md;uniform mediump vec3 L;varying vec3 vc,vn,vv;varying float ve;" +
    "void main(){vec3 q=p*s;vec3 w=vec3(q.x*r.x+q.z*r.y,q.y,-q.x*r.y+q.z*r.x)+t;vn=vec3(n.x*r.x+n.z*r.y,n.y,-n.x*r.y+n.z*r.x);" +
    "if(md>2.5){w=t+X*q.x+Y*q.y;vn=vec3(p.xy,0.);}else if(md>.5&&md<1.5){w-=L*((w.y-.02)/L.y);}vc=c;ve=e;vv=eye-w;gl_Position=vp*vec4(w,1.);}";
  var FS = "precision mediump float;varying vec3 vc,vn,vv;varying float ve;uniform mediump float md;uniform mediump vec3 L;uniform vec4 tint;" +
    "void main(){if(md>2.5){float a=max(0.,1.-length(vn.xy));gl_FragColor=vec4(tint.rgb*a*a*tint.a,0.);return;}if(md>.5&&md<1.5){gl_FragColor=vec4(.004,.012,.045,.4);return;}" +
    "vec3 N=normalize(vn),V=normalize(vv);if(md>1.5){float f=pow(1.-abs(dot(N,V)),2.);float h=pow(max(dot(N,normalize(L+V)),0.),50.);float a=.07+f*.62;gl_FragColor=vec4(mix(vc,tint.rgb,tint.a)*a+h*.8,min(1.,a*.75+h));return;}" +
    "vec3 c=mix(vc,tint.rgb,tint.a);float s=.5+.5*N.y;vec3 l=mix(vec3(.32,.36,.54),vec3(.52,.58,.76),s)+vec3(1.,.88,.7)*max(dot(N,L),0.)*.72;" +
    "l+=vec3(.12,.2,.42)*max(dot(N,normalize(vec3(-.6,.25,.5))),0.)*.5;float h=pow(max(dot(N,normalize(L+V)),0.),40.)*.45;gl_FragColor=vec4(mix(c*l+h,c*1.08,ve),1.);}";
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var loc = {}, bufs = {}, bound = null, light = (function () { var a = [0.5, 0.9, 0.55], l = Math.hypot(a[0], a[1], a[2]); return a.map(function (k) { return k / l; }); })();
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
  function put(key, o, tint, ta) {
    var b = bufs[key], k = o.k || 1, a = o.a || 0;
    if (bound !== b) { bound = b; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(loc.an, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(loc.ac, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(loc.ae, 1, gl.FLOAT, false, 40, 36); }
    gl.uniform2f(loc.r, Math.cos(a), Math.sin(a)); gl.uniform3f(loc.t, o.x || 0, o.y || 0, o.z || 0); gl.uniform3f(loc.s, k, k, k);
    if (tint) gl.uniform4f(loc.tint, tint[0], tint[1], tint[2], ta); else gl.uniform4f(loc.tint, 0, 0, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, b.n);
  }
  function mode(m) { gl.uniform1f(loc.md, m); }

  /* ---------- چیدمان، دوربین و رسم ---------- */
  var W = 0, H = 0, vp = new Float32Array(16), eye = [0, 0, 0], bx = [1, 0, 0], by = [0, 1, 0];
  var clock = 0, spin = 0.5, ride = 0.35, drag = null, car = { k: 1.15 }, glow = AMBER.slice();
  function wrap(a) { return a - TAU * Math.round(a / TAU); }
  function layout(dt) {
    var e = dt ? 1 - Math.exp(-dt * 4) : 1, top = items[0];
    items.forEach(function (o) {
      var a = spin + o.i * TAU / 3, near = Math.abs(wrap(ride - o.i * TAU / 3)), want = near < 0.75 ? 1 : 0;
      o.x = Math.cos(a) * RS; o.z = Math.sin(a) * RS; o.on += (want - o.on) * e; o.k = 1 + o.on * 0.2; o.y = 0; o.a = reduce ? 0.15 : Math.sin(clock * 0.7 + o.i * 2) * 0.22; if (o.on > top.on) top = o;
    });
    for (var k = 0; k < 3; k++) glow[k] += (top.col[k] - glow[k]) * e;
    var c = spin + ride; car.x = Math.cos(c) * RC; car.z = Math.sin(c) * RC; car.y = 0.02; car.a = Math.atan2(-Math.cos(c), -Math.sin(c));
  }
  function matrix() {
    var t = Math.tan(0.23), asp = W / H, d = Math.max(5.1 / (t * asp), 4.3 / t), pitch = 0.36, cp = Math.cos(pitch), sp = Math.sin(pitch), f = [0, -sp, -cp], s = [1, 0, 0], u = [0, cp, -sp], c = [0, 1.05, 0.2];
    eye = [0, 1, 2].map(function (k) { return c[k] - f[k] * d; }); bx = s; by = u;
    var dot = function (a) { return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, F = 1 / t, A = F * H / W, near = Math.max(1, d - 14), far = d + 18, p = (far + near) / (near - far), q = 2 * far * near / (near - far);
    for (var i = 0; i < 3; i++) { vp[i * 4] = A * s[i]; vp[i * 4 + 1] = F * u[i]; vp[i * 4 + 2] = -p * f[i]; vp[i * 4 + 3] = f[i]; }
    vp[12] = -A * dot(s); vp[13] = -F * dot(u); vp[14] = p * dot(f) + q; vp[15] = -dot(f);
  }
  function solids() { var sway = reduce ? 0.25 : Math.sin(clock * 0.5) * 0.45; put("stand", {}); put("cup", { a: sway, k: 0.86, y: 0.1 }); items.forEach(function (o) { put("ped", { x: o.x, z: o.z }); put(o.key, o); }); put("car", car); }
  function draw() {
    matrix();
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniformMatrix4fv(loc.vp, false, vp); gl.uniform3fv(loc.eye, eye); gl.uniform3fv(loc.X, bx); gl.uniform3fv(loc.Y, by);
    var bob = reduce ? 0 : Math.sin(clock * 1.5) * 0.06, beat = reduce ? 0.6 : 0.6 + 0.2 * Math.sin(clock * 2.3);
    mode(0); put("floor", { a: -spin });
    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); mode(1); solids(); gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.BLEND); gl.depthMask(true); mode(0); solids();
    put("fuel", { y: bob }, glow, 0.5); put("bolt", { y: 3.28 + bob, a: reduce ? 0 : Math.sin(clock * 0.9) * 0.5 });
    // جریان انرژی از هر منبع به قطره
    items.forEach(function (o) {
      var l = Math.hypot(o.x, o.z), from = [o.x * 0.94, 1.75 * o.k, o.z * 0.94], to = [o.x / l * 0.55, 3.1, o.z / l * 0.55], mid = [(from[0] + to[0]) / 2, 4.3, (from[2] + to[2]) / 2], n = 15;
      for (var j = 0; j < n; j++) { var t = (j / n + (reduce ? 0 : clock * 0.16)) % 1, p = bez(from, mid, to, t), r = (0.03 + o.on * 0.035) * Math.sin(Math.min(1, t * 6 + 0.15) * 1.57); put("dot", { x: p[0], y: p[1], z: p[2], k: r }, o.col, 1); }
    });
    // رد نور پشت خودرو
    for (var i = 1; i < 9; i++) { var c = spin + ride - 0.34 - i * 0.075; put("dot", { x: Math.cos(c) * RC, y: 0.16, z: Math.sin(c) * RC, k: 0.06 * (1 - i / 10) }, glow, 1); }
    gl.enable(gl.BLEND); gl.depthMask(false);
    mode(3); put("quad", { y: 3.1 + bob, k: 2.5 }, glow, 0.3 + beat * 0.3); put("quad", { y: 3.2 + bob, k: 0.95 }, CREAM, 0.3 + beat * 0.25);
    items.forEach(function (o) { put("quad", { x: o.x, y: 1, z: o.z, k: 1.9 }, o.col, o.on * 0.4); });
    mode(2); put("drop", { y: bob }, glow, 0.35);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  /* ---------- حرکت ---------- */
  function resize() {
    W = view.clientWidth; H = view.clientHeight; if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (!raf) { layout(0); draw(); }
  }
  var raf = 0, last = 0, visible = false, lost = false;
  function loop(now) {
    raf = 0; if (!visible || document.hidden || lost) return;
    var dt = (now - last) / 1000;
    if (!mobile || dt > 0.03) { last = now; dt = Math.min(dt, 0.06); clock += dt; ride += dt * 0.5; if (!drag) spin -= dt * 0.12; layout(dt); draw(); }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce || raf || !visible || document.hidden || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); }
  if (!setup()) { still(); return; }
  root.classList.add("is-3d");
  view.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, s: spin }; try { view.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
  view.addEventListener("pointermove", function (e) { if (!drag) return; spin = drag.s - (e.clientX - drag.x) * 0.009; if (reduce) { layout(0); draw(); } });
  ["pointerup", "pointercancel"].forEach(function (n) { view.addEventListener(n, function () { drag = null; }); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", function () { lost = false; setup(); resize(); start(); });
  window.addEventListener("resize", resize); document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; start(); }, { rootMargin: "80px" }).observe(view);
  else visible = true;
  resize(); start();
})();
