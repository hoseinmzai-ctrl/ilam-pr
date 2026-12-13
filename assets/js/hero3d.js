/*
 * صحنهٔ سه‌بعدی ابتدای صفحهٔ اصلی: «ایلام در دل یک قطره سوخت».
 * قطرهٔ شیشه‌ای با کوه و شهر و سوخت طلایی درونش، جادهٔ حلقه‌ای با نفتکش‌ها، آب با بازتاب واقعی و رشته‌کوه‌های پشت صحنه.
 * بدون کتابخانه و CDN. ابزار ساخت مدل از distribution.js (window.GL3D) می‌آید.
 * مراحل هر فریم: ۱) تصویر آینه‌ای برای بازتاب آب ۲) صحنه ۳) شیشه با شکست نور ۴) درخشش (bloom).
 * بدون WebGL همان پس‌زمینهٔ خطوط نور (fx.js) می‌ماند؛ prefers-reduced-motion: تصویر ثابت.
 */
(function () {
  "use strict";
  var hero = document.getElementById("hero3d"), K = window.GL3D;
  if (!hero || !K) return;
  var stage = hero.querySelector(".hero__stage"), old = hero.querySelector(".hero__canvas"), canvas = document.createElement("canvas"), gl = null;
  canvas.className = "hero__gl"; canvas.setAttribute("aria-hidden", "true");
  try { gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" }); } catch (e) { gl = null; }
  if (!gl) return;
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)"), mobile = mq("(max-width: 760px), (pointer: coarse)");
  var C = K.C, hex = K.hex, Mesh = K.Mesh, TAU = Math.PI * 2;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  /* ---------- شکل قطره ---------- */
  var HALF = 1.72, RAD = 1.28, PEAK = 0;
  function drop0(t) { return Math.sin(t) * Math.pow(Math.sin(t / 2), 1.75); }
  (function () { for (var i = 0; i < 400; i++) PEAK = Math.max(PEAK, drop0(i / 400 * Math.PI)); })();
  function dropPt(t, k) { return [drop0(t) / PEAK * RAD * k, HALF + Math.cos(t) * HALF * k]; } // کف قطره y=0 ، نوک y=2*HALF
  function radiusAt(y, k) { var t = Math.acos(clamp((y - HALF) / (HALF * k), -1, 1)); return drop0(t) / PEAK * RAD * k; }
  function lathe(m, pts, seg, col, e) {
    var nn = pts.map(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    function put(i, t) { var c = Math.cos(t), s = Math.sin(t); m.v([pts[i][0] * c, pts[i][1], pts[i][0] * s], [nn[i][0] * c, nn[i][1], nn[i][0] * s], col, e); }
    for (var i = 0; i < pts.length - 1; i++) for (var k = 0; k < seg; k++) { var a = k / seg * TAU, b = (k + 1) / seg * TAU; put(i, a); put(i, b); put(i + 1, b); put(i, a); put(i + 1, b); put(i + 1, a); }
  }
  var M = {}, SEG = mobile ? 56 : 96;
  M.glass = new Mesh();
  (function () { var p = [], n = mobile ? 44 : 72; for (var i = 0; i <= n; i++) p.push(dropPt(Math.PI - i / n * Math.PI, 1)); p[0][0] = p[n][0] = 0.0005; lathe(M.glass, p, SEG, [1, 1, 1]); })();
  // سوخت طلایی درون قطره
  var LEVEL = 1.14;
  M.fuel = new Mesh();
  (function () {
    var p = [], n = 26, y0 = HALF - HALF * 0.95, i, j, q = 12;
    for (i = 0; i <= n; i++) { var y = y0 + (LEVEL - y0) * Math.pow(i / n, 1.6); p.push([Math.max(0.001, radiusAt(y, 0.95)), y]); }
    lathe(M.fuel, p, SEG, hex("#f2a12e"), 0);
    var R = p[n][0];
    for (i = 0; i < q; i++) for (j = 0; j < SEG; j++) { var r0 = i / q * R, r1 = (i + 1) / q * R, a = j / SEG * TAU, b = (j + 1) / SEG * TAU; M.fuel.quad([Math.cos(a) * r0, LEVEL, Math.sin(a) * r0], [Math.cos(a) * r1, LEVEL, Math.sin(a) * r1], [Math.cos(b) * r1, LEVEL, Math.sin(b) * r1], [Math.cos(b) * r0, LEVEL, Math.sin(b) * r0], [0, 1, 0], hex("#ffc04a"), 0); }
  })();

  /* ---------- نویز و زمین ---------- */
  function hash(x, y) { var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; }
  function ridged(x, y, oct) { var a = 0.5, s = 0, w = 1; for (var i = 0; i < oct; i++) { var n = 1 - Math.abs(noise(x, y) * 2 - 1); n *= n; s += n * a * w; w = clamp(n * 1.6, 0, 1); a *= 0.5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; } return s; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function field(m, nx, nz, pos, colour) {
    var P = [], Nn = [], i, j;
    for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) P.push(pos(i / nx, j / nz));
    function at(a, b) { return P[clamp(b, 0, nz) * (nx + 1) + clamp(a, 0, nx)]; }
    for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) { var a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; if (n[1] < 0) l = -l; Nn.push([n[0] / l, n[1] / l, n[2] / l]); }
    for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]].forEach(function (q) { var k = q[1] * (nx + 1) + q[0]; m.v(P[k], Nn[k], colour(P[k], Nn[k]), 0); });
  }
  // رشته‌کوه زاگرس در افق؛ پشت قطره دره‌ای باز است
  M.land = new Mesh();
  field(M.land, mobile ? 150 : 260, mobile ? 34 : 56, function (u, v) {
    var z = -15 - v * 62, x = (u - 0.5) * (72 + v * 150), side = Math.abs(x) / (20 + v * 44), env = smooth(0, 0.16, v) * (0.28 + 0.8 * v) * (0.5 + 0.75 * smooth(0.05, 0.9, side));
    var h = ridged(x * 0.052 + 3.3, z * 0.06 + 1.7, 5) * 15 * env + noise(x * 0.5, z * 0.5) * 0.4 * env;
    return [x, h * (1 - 0.6 * smooth(0.86, 1, v)) - 0.25, z];
  }, function (p, n) {
    var s = smooth(0.5, 0.82, n[1]) * smooth(3.4, 7.4, p[1] + noise(p[0] * 0.7, p[2] * 0.7) * 2);
    return mixc(mixc(hex("#15285e"), hex("#2b4a96"), clamp(p[1] / 8, 0, 1)), hex("#e8f0ff"), s * 0.95);
  });
  // جزیرهٔ کوچک درون قطره: کوه، خانه‌ها، مخزن و جایگاه
  M.isle = new Mesh();
  field(M.isle, 64, 64, function (u, v) {
    var x = (u - 0.5) * 1.96, z = (v - 0.5) * 1.96, r = Math.hypot(x, z), a = Math.atan2(z, x);
    var edge = 0.86 + 0.07 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7), base = 0.13 * smooth(edge, edge - 0.2, r);
    var d = Math.hypot(x + 0.1, (z + 0.16) * 1.1), k = smooth(0.62, 0.02, d);
    var h = base + k * (0.4 + 0.78 * ridged(x * 2.3 + 5.2, z * 2.3 + 2.4, 4)) + smooth(0.3, 0, Math.hypot(x - 0.36, z + 0.3)) * 0.42;
    return [x, LEVEL - 0.05 + h, z];
  }, function (p, n) {
    var y = p[1] - LEVEL, g = mixc(hex("#2f8f7a"), hex("#5fb08a"), noise(p[0] * 9, p[2] * 9)), rock = mixc(hex("#3d5fae"), hex("#7f9be0"), clamp((y - 0.2) / 0.8, 0, 1));
    var c = mixc(hex("#e6c88a"), g, smooth(0.03, 0.08, y)); c = mixc(c, rock, smooth(0.16, 0.34, y)); return mixc(c, [1, 1, 1], smooth(0.6, 0.84, y + noise(p[0] * 12, p[2] * 12) * 0.14) * smooth(0.25, 0.5, n[1]));
  });
  (function () {
    var m = M.isle, Y = LEVEL + 0.07, LIT = hex("#ffdf92");
    function house(a, r, w, h, roof) {
      var x = Math.cos(a) * r, z = Math.sin(a) * r, i;
      m.box(x, Y, z, w, h, w, mixc(C.wall, C.white, hash(a, r)));
      if (roof) m.cyl(x, Y + h, z, w * 0.78, w * 0.55, 4, C.roof, 0); else m.box(x, Y + h, z, w * 1.08, 0.012, w * 1.08, C.white);
      for (i = 0; i < Math.max(1, Math.round(h / 0.085)); i++) { var y = Y + 0.028 + i * 0.08; [-0.24, 0.24].forEach(function (o) { m.box(x + o * w, y, z, w * 0.26, 0.036, w * 1.03, LIT, 1); m.box(x, y, z + o * w, w * 1.03, 0.036, w * 0.26, LIT, 1); }); }
    }
    for (var i = 0; i < 30; i++) { var a = 0.15 + i / 30 * TAU, r = 0.6 + 0.15 * hash(i, 4); if (i % 10 === 3 || i % 10 === 4) continue; house(a, r, 0.075 + 0.03 * hash(i, 1), 0.09 + (hash(i, 2) > 0.66 ? 0.2 : 0.06) * hash(i, 3) + 0.03, hash(i, 2) < 0.5); }
    [[3.4, 0.7], [4.2, 0.68], [13.5, 0.7], [14.4, 0.66]].forEach(function (q) { var a = 0.15 + q[0] / 30 * TAU, x = Math.cos(a) * q[1], z = Math.sin(a) * q[1]; m.cyl(x, Y, z, 0.075, 0.13, 18, C.white); m.cyl(x, Y + 0.05, z, 0.077, 0.03, 18, C.red); m.cyl(x, Y + 0.13, z, 0.076, 0.03, 18, C.grey, 0.02); });
    (function () { var a = 0.15 + 23.5 / 30 * TAU, x = Math.cos(a) * 0.7, z = Math.sin(a) * 0.7; m.box(x, Y + 0.12, z, 0.26, 0.025, 0.2, C.red, 0.3); m.box(x, Y + 0.112, z, 0.24, 0.008, 0.18, LIT, 1); [-0.1, 0.1].forEach(function (o) { m.box(x + o, Y, z, 0.015, 0.12, 0.015, C.white); m.box(x + o * 0.4, Y, z, 0.03, 0.06, 0.02, C.red); }); })();
    for (i = 0; i < 34; i++) { var b = hash(i, 9) * TAU, q = 0.5 + 0.34 * hash(i, 8), s = 0.05 + 0.04 * hash(i, 7); m.cyl(Math.cos(b) * q, Y - 0.02, Math.sin(b) * q, s * 0.55, s * 1.9, 6, hash(i, 5) > 0.5 ? C.tree : C.tree2, 0); }
  })();

  /* ---------- جادهٔ حلقه‌ای و نفتکش ---------- */
  var RR = 2.42, TILT = 0.2, RY = 1.28;
  M.road = new Mesh();
  (function () {
    var n = 144, a, b, i, gold = hex("#ffc35c"), deck = hex("#121c40"), under = hex("#0b1330");
    function p(t, r, y) { return [Math.cos(t) * r, y, Math.sin(t) * r]; }
    function band(r0, r1, y, col, e, up) { M.road.quad(p(a, r0, y), p(a, r1, y), p(b, r1, y), p(b, r0, y), [0, up || 1, 0], col, e || 0); }
    for (i = 0; i < n; i++) {
      a = i / n * TAU; b = (i + 1) / n * TAU;
      band(RR - 0.24, RR + 0.24, 0, deck); band(RR - 0.24, RR + 0.24, -0.06, under, 0, -1);
      band(RR - 0.24, RR - 0.215, 0.004, gold, 1); band(RR + 0.215, RR + 0.24, 0.004, gold, 1); if (i % 3 === 0) band(RR - 0.008, RR + 0.008, 0.004, hex("#dfe8ff"), 0.9);
      [[RR + 0.24, 1], [RR - 0.24, -1]].forEach(function (q) { M.road.v(p(a, q[0], 0), [Math.cos(a) * q[1], 0, Math.sin(a) * q[1]], gold, 0.8); M.road.v(p(a, q[0], -0.06), [Math.cos(a) * q[1], 0, Math.sin(a) * q[1]], hex("#2a3a74"), 0); M.road.v(p(b, q[0], -0.06), [Math.cos(b) * q[1], 0, Math.sin(b) * q[1]], hex("#2a3a74"), 0); M.road.v(p(a, q[0], 0), [Math.cos(a) * q[1], 0, Math.sin(a) * q[1]], gold, 0.8); M.road.v(p(b, q[0], -0.06), [Math.cos(b) * q[1], 0, Math.sin(b) * q[1]], hex("#2a3a74"), 0); M.road.v(p(b, q[0], 0), [Math.cos(b) * q[1], 0, Math.sin(b) * q[1]], gold, 0.8); });
    }
  })();
  M.truck = new Mesh(); // رو به +x
  (function () {
    var m = M.truck, LAMP = hex("#fff1c4");
    m.box(1.02, 0.2, 0, 0.56, 0.7, 0.62, C.red); m.box(1.3, 0.52, 0, 0.03, 0.3, 0.52, C.glass, 0.35); m.box(1.06, 0.54, 0, 0.3, 0.24, 0.64, C.glass, 0.35); m.box(1.31, 0.26, 0.2, 0.04, 0.11, 0.13, LAMP, 1); m.box(1.31, 0.26, -0.2, 0.04, 0.11, 0.13, LAMP, 1); m.box(0.98, 0.9, 0, 0.34, 0.08, 0.5, C.red);
    m.tube([-1.05, 0.64, 0], [0.6, 0.64, 0], 0.36, 0.36, 22, C.white); m.tube([0.6, 0.64, 0], [0.68, 0.64, 0], 0.36, 0.22, 22, C.grey); m.tube([-1.14, 0.64, 0], [-1.05, 0.64, 0], 0.22, 0.36, 22, C.grey);
    m.box(-0.22, 0.57, 0, 1.6, 0.13, 0.745, C.red); [-0.75, -0.2, 0.35].forEach(function (x) { m.cyl(x, 0.97, 0, 0.1, 0.08, 10, C.grey); m.tube([x - 0.02, 0.64, 0], [x + 0.02, 0.64, 0], 0.37, 0.37, 22, C.steel); });
    m.box(0, 0.18, 0, 2.3, 0.09, 0.44, C.dark); [-0.22, 0.22].forEach(function (z) { m.box(-1.16, 0.26, z, 0.03, 0.1, 0.12, hex("#ff3b2e"), 1); });
    [1.02, -0.5, -0.86].forEach(function (x) { [-0.27, 0.27].forEach(function (z) { m.tube([x, 0.15, z - 0.07], [x, 0.15, z + 0.07], 0.16, 0.16, 14, C.dark); m.tube([x, 0.15, z - 0.075], [x, 0.15, z + 0.075], 0.07, 0.07, 8, C.grey); }); });
  })();
  M.bead = new Mesh(); (function () { var p = []; for (var i = 0; i <= 14; i++) p.push(dropPt(Math.PI - i / 14 * Math.PI, 1)); p[0][0] = p[14][0] = 0.0005; lathe(M.bead, p, 18, hex("#ffb43c"), 0.55); })();
  M.lake = new Mesh(); M.lake.quad([-160, 0, 16], [160, 0, 16], [160, 0, -80], [-160, 0, -80], [0, 1, 0], [0, 0, 0], 0);
  M.full = new Mesh(); M.full.quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1], [1, 1, 1], 0);

  /* ---------- سایه‌زن‌ها ---------- */
  var HEAD = "precision highp float;varying vec3 vw,vn,vc;varying float ve;varying vec3 vo;uniform vec3 eye;uniform float time,mir,glow;uniform vec2 res;";
  var VS = "attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform mat3 rot;uniform vec3 pos,scl;uniform float mir;varying vec3 vw,vn,vc,vo;varying float ve;" +
    "void main(){vo=p;vec3 w=rot*(p*scl)+pos;vw=w;vn=rot*n;vc=c;ve=e;gl_Position=vp*vec4(w.x,w.y*mir,w.z,1.);}";
  var FVS = "attribute vec3 p;varying vec2 uv;void main(){uv=p.xy*.5+.5;gl_Position=vec4(p.xy,.99999,1.);}";
  // آسمان شب: یک تابع مشترک بین آسمان و بازتاب‌ها
  var SKY = "float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
    "vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.15,.25,.55),vec3(.065,.115,.32),smoothstep(0.,.13,y));c=mix(c,vec3(.03,.058,.165),smoothstep(.08,.34,y));" +
    "float a=length(vec2(d.x*.8,d.y-.05));c+=vec3(.95,.5,.22)*exp(-a*8.)*.3+vec3(.3,.36,.9)*exp(-a*3.2)*.16;return c;}";
  var P = {
    sky: [FVS, "precision highp float;varying vec2 uv;uniform vec3 F,S,U;uniform vec4 lens;uniform float mir,time;" + SKY +
      "void main(){vec2 q=uv*2.-1.;vec3 d=normalize(F+S*((q.x-lens.z)/lens.x)+U*((q.y-lens.w)/lens.y));d.y*=mir;vec3 c=sky(d);" +
      "vec2 g=vec2(atan(d.x,-d.z)*95.,d.y*95.);vec2 id=floor(g);float h=hs(id);if(h>.955){vec2 o=fract(g)-.5-(vec2(hs(id+3.),hs(id+7.))-.5)*.6;float tw=.6+.4*sin(time*(1.+h*2.)+h*90.);c+=vec3(.8,.88,1.)*smoothstep(.11,0.,length(o))*tw*smoothstep(.05,.3,d.y)*(.3+hs(id+1.));}" +
      "gl_FragColor=vec4(c,1.);}"],
    solid: [VS, HEAD + SKY + "uniform float mode,clip,isle;uniform vec3 tint;" +
      "void main(){if(vw.y<0.||vw.z*clip<0.)discard;vec3 N=normalize(vn),V=normalize(eye-vw);vec3 M=normalize(vec3(-.55,.62,.35));vec3 lp=vec3(0.,1.5,0.)-vw;float ld=length(lp);vec3 ln=lp/ld;" +
      "if(mode>1.5){" + // سوخت: درخشان و موج‌دار
      "float f=1.-abs(dot(N,V));float w=sin(vo.x*9.+time*1.3+sin(vo.z*7.-time))*sin(vo.z*10.-time*1.1+sin(vo.y*8.+time*.7));float up=smoothstep(.9,.99,vn.y);vec3 c=mix(vec3(.42,.1,.012),vec3(1.,.5,.07),smoothstep(0.,1.15,vo.y));c+=vec3(.75,.42,.1)*pow(abs(w),3.)*.4;c=mix(c,vec3(.98,.62,.2),f*f*.55+up*.35);" +
      "float b=hs(floor(vec2(atan(vo.z,vo.x)*14.,vo.y*16.-time*.55)));vec2 q=fract(vec2(atan(vo.z,vo.x)*14.,vo.y*16.-time*.55))-.5;c+=vec3(1.,.9,.6)*step(.88,b)*smoothstep(.2,.02,length(q))*(1.-up)*.45;gl_FragColor=vec4(c*(.92+glow*.35),1.);return;}" +
      "float m=max(dot(N,M),0.),s=.5+.5*N.y;vec3 l=vec3(.2,.26,.5)*(.55+.6*s)+vec3(.8,.9,1.2)*m*.85;" +
      "if(mode>.5){float dist=length(vw-eye);l=vec3(.2,.26,.46)+vec3(.62,.68,.86)*m;l+=vec3(1.2,.55,.2)*max(dot(N,ln),0.)*7./(ld+3.);vec3 c=vc*l;float fg=smoothstep(16.,88.,dist)*.72+.12;vec3 d=normalize(vw-eye);fg=mix(min(1.,fg+.35),fg,smoothstep(0.,2.6,vw.y));gl_FragColor=vec4(mix(c,sky(vec3(d.x,.015,d.z))*.92,fg),1.);return;}" +
      "if(isle>.5)l=l*.64+vec3(1.,.5,.18)*(1.-s)*.6+vec3(.15,.1,.04)*(1.+glow);else l+=vec3(1.5,.82,.34)*max(dot(N,ln),0.)/(.6+ld*ld*.55)*(1.+glow);l+=vec3(.55,.62,.8)*s*(isle>.5?.12:.5);float h=pow(max(dot(N,normalize(M+V)),0.),36.)*.5;gl_FragColor=vec4(mix(vc*l+h*(1.-isle*.7),vc*(1.2-isle*.28),ve),1.);}"],
    // آب: بازتاب صحنه + موج حلقه‌ای زیر قطره
    water: [VS, HEAD + SKY + "uniform sampler2D tex;uniform vec3 rip;uniform float fade;" +
      "vec2 wv(vec2 p,float t){vec2 g=vec2(0.);g+=vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*2.1+t*1.1);g+=vec2(-.5,.86)*cos(dot(p,vec2(-.5,.86))*3.3+t*1.4);g+=vec2(.3,-.95)*cos(dot(p,vec2(.3,-.95))*5.3-t*1.7)*.8;g+=vec2(.96,-.28)*cos(dot(p,vec2(.96,-.28))*8.7+t*2.1)*.5;g+=vec2(-.75,-.66)*cos(dot(p,vec2(-.75,-.66))*13.+t*2.6)*.35;return g;}" +
      "float ring(float r,float a){float x=r-a*1.5;return sin(x*9.)*exp(-x*x*5.)*exp(-a*.55)*smoothstep(0.,.25,a);}" +
      "void main(){vec3 V=eye-vw;float D=length(V);V/=D;float r=length(vw.xz);vec2 g=wv(vw.xz+wv(vw.zx*.31,time*.4)*.25,time)*.024*(1.+3./(1.+D*.02));float k=ring(r,rip.x)+ring(r,rip.y)+ring(r,rip.z);g+=vw.xz/max(r,.05)*k*.16;" +
      "g*=1./(1.+D*D*.0012);vec3 N=normalize(vec3(-g.x,1.,-g.y));vec2 uv=gl_FragCoord.xy/res;vec2 o=vec2(g.x*.55,-abs(g.y)*.9)*clamp(11./D,.12,1.);vec3 R=texture2D(tex,clamp(uv+o,.002,.998)).rgb;R+=texture2D(tex,clamp(uv+o*1.7+vec2(0.,-.004),.002,.998)).rgb;R*=.5;" +
      "float F=.16+.84*pow(1.-max(dot(N,V),0.),3.2);vec3 c=mix(vec3(.03,.065,.19),R,clamp(F,0.,.92));vec3 lp=vec3(0.,1.3,0.)-vw;float ld=length(lp);vec3 H=normalize(lp/ld+V);c+=vec3(1.,.6,.2)*pow(max(dot(N,H),0.),70.)*1.1*(1.+glow)/(1.+ld*.12);c+=vec3(1.,.5,.15)*.34*(1.+glow)/(1.+r*r*1.1);c+=vec3(1.,.75,.4)*max(k,0.)*.3/(1.+r);" +
      "c=mix(c,vec3(.051,.106,.271),smoothstep(fade,0.,uv.y)*.94);gl_FragColor=vec4(c,1.);}"],
    // شیشه: شکست نور با پاشندگی رنگ، بازتاب پنجره‌های نور، لبهٔ کهربایی
    glass: [VS, HEAD + SKY + "uniform sampler2D tex;uniform vec3 S,U;uniform float simple;" +
      "float box(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return smoothstep(b,-b,max(d.x,d.y));}" +
      "vec3 env(vec3 r){vec3 c=sky(r.y<0.?vec3(r.x,-r.y*.6,r.z):r)*.9;vec2 q=vec2(atan(r.x,r.z),r.y);c+=vec3(.95,1.08,1.35)*(box(q,vec2(-1.95,.18),vec2(.3,.62),.16)*.8+box(q,vec2(2.15,.1),vec2(.13,.6),.1)*.6);c+=vec3(1.5,.8,.3)*smoothstep(-.1,-.9,r.y)*.5;return c;}" +
      "void main(){if(vw.y<0.)discard;vec3 N=normalize(vn),V=normalize(eye-vw);float nv=max(dot(N,V),0.),e=1.-nv;vec3 R=env(reflect(-V,N));float F=.045+.955*pow(e,4.2);vec3 rim=vec3(1.,.66,.28)*pow(e,3.)*.5*(1.+glow)+vec3(.5,.7,1.)*pow(e,6.)*.5;" +
      "if(simple>.5){float a=.1+F*.8;gl_FragColor=vec4(R*F+rim*.8,a);return;}" +
      "vec2 uv=gl_FragCoord.xy/res;vec2 d=vec2(dot(N,S),dot(N,U));d.x*=res.y/res.x;vec2 o=-d*(.018+.105*e*e);vec3 c;c.r=texture2D(tex,uv+o*.94).r;c.g=texture2D(tex,uv+o).g;c.b=texture2D(tex,uv+o*1.07).b;" +
      "c*=mix(vec3(1.),vec3(1.,.74,.42),smoothstep(.45,1.,e)*.75);c=mix(c,R,F)+rim;c+=env(reflect(-V,normalize(N*vec3(-.7,.8,-.7)+vec3(0.,0.,.15))))*.05;" +
      "vec3 L=normalize(vec3(-.95,.3,.55));c+=vec3(1.,.97,.9)*(pow(max(dot(N,normalize(L+V)),0.),340.)*.7+pow(max(dot(N,normalize(vec3(.6,.35,.5)+V)),0.),160.)*.35);gl_FragColor=vec4(c,1.);}"],
    mote: ["attribute vec3 p;uniform mat4 vp;uniform float time,px,mir;varying float a;void main(){float h=fract(p.y+time*p.z*.035);float an=p.x*6.283+time*(.12+p.z*.1)+h*2.;float r=1.5+2.6*fract(p.x*7.3+p.y*3.1);vec3 w=vec3(cos(an)*r,h*4.6,sin(an)*r);a=sin(h*3.1416)*(.5+.5*sin(time*2.+p.x*40.));gl_Position=vp*vec4(w.x,w.y*mir,w.z,1.);gl_PointSize=px*(.5+p.z)*9./gl_Position.w;}",
      "precision mediump float;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.74,.34)*k*k*a,0.);}"],
    glow: ["attribute vec3 p;uniform mat4 vp;uniform vec3 pos,S,U;uniform vec2 size;varying vec2 q;void main(){q=p.xy;gl_Position=vp*vec4(pos+S*p.x*size.x+U*p.y*size.y,1.);}", "precision mediump float;varying vec2 q;uniform vec3 tint;void main(){float k=max(0.,1.-length(q));gl_FragColor=vec4(tint*k*k*k,0.);}"],
    blur: [FVS, "precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform vec2 dir;uniform float cut;vec3 g(vec2 o){vec3 c=texture2D(tex,uv+o).rgb;if(cut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,1.,l);}return c;}" +
      "void main(){vec3 c=g(vec2(0.))*.2;c+=(g(dir*1.35)+g(-dir*1.35))*.18;c+=(g(dir*3.2)+g(-dir*3.2))*.12;c+=(g(dir*5.2)+g(-dir*5.2))*.07;c+=(g(dir*7.2)+g(-dir*7.2))*.03;gl_FragColor=vec4(c,1.);}"],
    comp: [FVS, "precision mediump float;varying vec2 uv;uniform sampler2D tex,tex2;void main(){gl_FragColor=vec4(texture2D(tex,uv).rgb*.34+texture2D(tex2,uv).rgb*.42,0.);}"]
  };
  var prog = {}, bufs = {}, cur = null, curBuf = null;
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  function setup() {
    cur = curBuf = null;
    for (var k in P) {
      var pr = gl.createProgram(), o = { p: pr, u: {} };
      gl.attachShader(pr, shader(gl.VERTEX_SHADER, P[k][0])); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, P[k][1]));
      ["p", "n", "c", "e"].forEach(function (a, i) { gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (window.console) console.warn("hero3d", k, gl.getProgramInfoLog(pr)); return false; }
      var n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var f = gl.getActiveUniform(pr, i); o.u[f.name] = { l: gl.getUniformLocation(pr, f.name), t: f.type }; }
      o.attrs = gl.getProgramParameter(pr, gl.ACTIVE_ATTRIBUTES); prog[k] = o;
    }
    for (k in M) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data[k], gl.STATIC_DRAW); bufs[k] = { b: b, n: data[k].length / 10 }; }
    var q = gl.createBuffer(), d = [], N = mobile ? 36 : 80; for (i = 0; i < N; i++) d.push(hash(i, 21), hash(i, 22), 0.4 + 0.6 * hash(i, 23));
    gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); bufs.mote = { b: q, n: N, pts: true };
    gl.enableVertexAttribArray(0); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.05, 0.1, 0.27, 1); tex = null;
    return true;
  }
  var data = {}; for (var key in M) { data[key] = new Float32Array(M[key].d); M[key].d = null; }
  function use(k) { cur = prog[k]; gl.useProgram(cur.p); return cur; }
  function set(name, v) {
    var u = cur.u[name]; if (!u) return;
    if (u.t === gl.FLOAT) gl.uniform1f(u.l, v); else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v); else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v);
    else if (u.t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.l, false, v); else if (u.t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.l, false, v); else gl.uniform1i(u.l, v);
  }
  var ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function mesh(k) {
    var b = bufs[k]; gl.bindBuffer(gl.ARRAY_BUFFER, b.b);
    if (b.pts) { [1, 2, 3].forEach(function (i) { gl.disableVertexAttribArray(i); }); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.POINTS, 0, b.n); return; }
    [1, 2, 3].forEach(function (i) { gl.enableVertexAttribArray(i); }); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 40, 36);
    gl.drawArrays(gl.TRIANGLES, 0, b.n);
  }
  function put(k, pos, scl, rot) { set("pos", pos || [0, 0, 0]); set("scl", scl ? [scl, scl, scl] : [1, 1, 1]); set("rot", rot || ID); mesh(k); }

  /* ---------- بافت‌ها ---------- */
  var tex = null, refl = null, small = [], W = 0, H = 0, pw = 0, ph = 0;
  function makeTex(w, h, fmt) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, fmt, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return t; }
  function targets() {
    if (tex) { gl.deleteTexture(tex); gl.deleteTexture(refl); } refl = makeTex(pw >> 1, ph >> 1, gl.RGB); small.forEach(function (s) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); });
    tex = makeTex(pw, ph, gl.RGB); small = [4, 4, 14, 14].map(function (k) { var w = Math.max(2, Math.round(pw / k)), h = Math.max(2, Math.round(ph / k)), t = makeTex(w, h, gl.RGBA), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h }; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function grab(t) { gl.bindTexture(gl.TEXTURE_2D, t || tex); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, t ? pw >> 1 : pw, t ? ph >> 1 : ph); }

  /* ---------- دوربین: قطره همیشه در جایگاه .hero__stage ---------- */
  var DIST = 13, vp = new Float32Array(16), eye = [0, 0, 0], F = [0, 0, -1], S = [1, 0, 0], U = [0, 1, 0], lens = [1, 1, 0, 0], yaw = 0, pit = 0, tYaw = 0, tPit = 0, box = { x: 0, y: 0, k: 100 };
  function measure() {
    var a = canvas.getBoundingClientRect(), b = stage.getBoundingClientRect(), k = W / (a.width || W);
    box.x = (b.left - a.left + b.width / 2) * k; box.y = (b.top - a.top + b.height / 2) * k; box.k = Math.min(b.height * k / 3.95, b.width * k / (W < 960 ? 4.5 : 4.9));
  }
  function camera(sc) {
    var pitch = 0.085 + pit + sc * 0.16, y = yaw, cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(y), sy = Math.sin(y), c = [0, 1.86, 0];
    F = [-sy * cp, -sp, -cy * cp]; S = [cy, 0, -sy]; U = [-sy * sp, cp, -cy * sp]; eye = [0, 1, 2].map(function (i) { return c[i] - F[i] * DIST; });
    var Fy = box.k * 2 * DIST / H, A = Fy * H / W, ox = box.x / W * 2 - 1, oy = 1 - box.y / H * 2, near = 2, far = 130, p = (far + near) / (near - far), q = 2 * far * near / (near - far);
    lens = [A, Fy, ox, oy];
    var dot = function (a) { return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, w = [F[0], F[1], F[2], -dot(F)], i;
    for (i = 0; i < 4; i++) { var si = i < 3 ? S[i] : -dot(S), ui = i < 3 ? U[i] : -dot(U); vp[i * 4] = A * si + ox * w[i]; vp[i * 4 + 1] = Fy * ui + oy * w[i]; vp[i * 4 + 2] = -p * w[i] + (i === 3 ? q : 0); vp[i * 4 + 3] = w[i]; }
  }

  /* ---------- رسم ---------- */
  var clock = reduce ? 40 : 0, glow = 0, boost = 0, travel = 0, accent = [1, 0.62, 0.25], PERIOD = 4.2;
  function common() { set("vp", vp); set("eye", eye); set("time", clock); set("glow", glow); set("res", [pw, ph]); set("S", S); set("U", U); }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
  function tilted(a) { var c = Math.cos(a), s = Math.sin(a), ct = Math.cos(TILT), st = Math.sin(TILT); return [c, s * st, -s * ct, 0, ct, st, s, -c * st, c * ct]; } // Rx(tilt)*Ry(a)
  function trucks(side) {
    for (var i = 0; i < 3; i++) {
      var a = -travel - i * TAU / 3 + 1.15, x = Math.cos(a) * RR, z = Math.sin(a) * RR, y = -z * Math.sin(TILT), zz = z * Math.cos(TILT);
      if (side && zz * side < 0) continue;
      set("clip", 0); put("truck", [x, RY + y + lift * 0.4 + 0.012, zz], 0.29, tilted(-a + Math.PI / 2));
    }
  }
  var lift = 0, spin = 0;
  function dropIn() { var e = reduce ? 1 : smooth(0.1, 2.8, clock); lift = -(1 - e) * 4.2 + (reduce ? 0 : Math.sin(clock * 0.9) * 0.05); spin = clock * 0.16 + 0.5; }
  function base() { return [0, 0.14 + lift, 0]; }
  function bead() { var t = (clock % PERIOD); return clock > 3.4 && t < 0.62 ? 0.16 + lift - 4.4 * t * t : -1; } // قطرهٔ کوچکی که می‌چکد
  function scene(mir) {
    gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use("solid"); common(); set("mir", mir); set("clip", 0);
    set("mode", 2); put("fuel", base(), 1, rotY(spin)); var by = bead();
    set("mode", 0); set("isle", 1); put("isle", base(), 1, rotY(spin)); set("isle", 0); if (by > 0) put("bead", [0, by, 0], 0.055);
    if (mir > 0) { use("water"); common(); set("mir", 1); set("fade", Math.min(0.5, 90 / H + 0.1)); set("rip", ripples()); set("tex", 0); gl.bindTexture(gl.TEXTURE_2D, refl); put("lake"); use("solid"); }
    set("mode", 1); put("land");
    gl.depthFunc(gl.LEQUAL); use("sky"); set("F", F); set("S", S); set("U", U); set("lens", lens); set("mir", mir); set("time", clock); mesh("full"); gl.depthFunc(gl.LESS);
  }
  // زمان سپری‌شده از سه چکهٔ آخر (برای موج‌های حلقه‌ای)
  function ripples() { var t = clock - 0.52, o = []; for (var i = 0; i < 3; i++) { var a = t - (Math.floor(t / PERIOD) - i) * PERIOD; o.push(clock - a > 3 ? a : (i === 0 && clock < 6 ? Math.max(0.01, clock - 0.5) : 30)); } return o; }
  function ring(side) { use("solid"); set("mode", 0); set("clip", side); put("road", [0, RY + lift * 0.4, 0], 1, tilted(travel * 0)); trucks(side); }
  function draw() {
    var b = hero.getBoundingClientRect(), sc = reduce ? 0 : clamp(-b.top / (b.height || 1), 0, 1);
    camera(sc); dropIn(); gl.viewport(0, 0, pw >> 1, ph >> 1); gl.activeTexture(gl.TEXTURE0);
    // ۱) بازتاب
    scene(-1); ring(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use("glass"); common(); set("mir", -1); set("simple", 1); put("glass", base()); gl.disable(gl.BLEND); grab(refl); gl.viewport(0, 0, pw, ph);
    // ۲) صحنه و آب
    scene(1);
    ring(-1); halo(1); grab();
    // ۳) شیشه
    use("glass"); common(); set("mir", 1); set("simple", 0); set("tex", 0); put("glass", base());
    ring(1);
    halo(2);
    // ۴) درخشش
    grab(); gl.disable(gl.DEPTH_TEST);
    pass("blur", tex, small[1], { dir: [1 / small[0].w, 0], cut: 0.78 }); pass("blur", small[1].t, small[0], { dir: [0, 1 / small[0].h], cut: 0 });
    pass("blur", small[0].t, small[3], { dir: [1 / small[2].w, 0], cut: 0 }); pass("blur", small[3].t, small[2], { dir: [0, 1 / small[2].h], cut: 0 });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, pw, ph); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use("comp"); set("tex", 0); set("tex2", 1);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, small[2].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, small[0].t); mesh("full");
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
  function pass(k, from, to, u) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from); use(k); set("tex", 0); for (var n in u) set(n, u[n]); mesh("full"); }
  function halo(n) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    if (n === 1) { use("glow"); common(); set("pos", [0, 1.45 + lift, -1.5]); set("size", [4.4, 4]); var g = 0.1 + glow * 0.12; set("tint", [accent[0] * g, accent[1] * g, accent[2] * g]); mesh("full"); }
    else { use("mote"); common(); set("mir", 1); set("px", Math.max(3, box.k * 0.05) * (pw / W)); mesh("mote"); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  /* ---------- حرکت و تعامل ---------- */
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.6, Math.sqrt((mobile ? 7e5 : 1.35e6) / (W * H))) * quality; pw = Math.round(W * dpr); ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph || !tex) { canvas.width = pw; canvas.height = ph; targets(); }
    measure(); if (!raf) draw();
  }
  var raf = 0, last = 0, visible = true, lost = false, quality = 1, slow = 0, frames = 0;
  var intro = document.getElementById("intro");
  function covered() { return document.body.classList.contains("intro-play") && intro && !intro.classList.contains("is-leaving"); }
  function loop(now) {
    raf = 0; if (!visible || document.hidden || lost) return;
    var dt = (now - last) / 1000;
    if (covered()) { last = now; raf = requestAnimationFrame(loop); return; }
    if (!mobile || dt > 0.03) {
      last = now;
      // اگر دستگاه کند است، وضوح کم می‌شود تا حرکت روان بماند
      if (dt < 0.5 && ++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (frames > 80 && slow > (mobile ? 0.055 : 0.045) && quality > 0.7) { quality *= 0.8; frames = 0; resize(); } }
      dt = Math.min(dt, 0.1); clock += dt; glow += (boost - glow) * (1 - Math.exp(-dt * 4)); travel += dt * (0.2 + glow * 0.35); yaw += (tYaw - yaw) * (1 - Math.exp(-dt * 3)); pit += (tPit - pit) * (1 - Math.exp(-dt * 3));
      if (mobile) tYaw = Math.sin(clock * 0.25) * 0.08;
      draw();
    }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (reduce || raf || !visible || document.hidden || lost) return; last = performance.now(); raf = requestAnimationFrame(loop); }

  if (!setup()) return;
  hero.classList.add("is-3d"); document.body.classList.add("has-hero3d"); if (old) old.parentNode.removeChild(old);
  hero.insertBefore(canvas, hero.firstChild);
  if (!mobile && !reduce) hero.addEventListener("pointermove", function (e) { tYaw = -(e.clientX / window.innerWidth - 0.5) * 0.34; tPit = (e.clientY / window.innerHeight - 0.5) * 0.06; }, { passive: true });
  [].forEach.call(hero.querySelectorAll(".path"), function (a) { // اشاره به هر بخش: صحنه پرنورتر و نفتکش‌ها تندتر
    function on() { boost = 1; } function off() { boost = 0; }
    a.addEventListener("pointerenter", on); a.addEventListener("pointerleave", off); a.addEventListener("focus", on); a.addEventListener("blur", off);
  });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", function () { lost = false; if (setup()) { resize(); start(); } });
  window.addEventListener("resize", resize); window.addEventListener("load", resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[en.length - 1].isIntersecting; start(); }).observe(hero);
  resize(); start();
})();
