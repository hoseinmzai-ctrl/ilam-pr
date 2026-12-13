/*
 * تایمر سه‌بعدی مسابقه: شمارندهٔ غلتکی به سبک پمپ سوخت (ساعت، دقیقه، ثانیه).
 * WebGL خام بدون کتابخانه؛ شکل‌ها با تابع فاصله در شیدر ساخته می‌شوند. بدون WebGL همان ارقام ساده نمایش داده می‌شود.
 */
(function () {
  "use strict";
  var K = window.ContestClock, FA = "۰۱۲۳۴۵۶۷۸۹";
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fa(n, w) { n = String(n); while (n.length < (w || 1)) n = "0" + n; return n.replace(/\d/g, function (d) { return FA[d]; }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  var FS = [
    "precision highp float;",
    "uniform vec2 uRes; uniform vec2 uRot; uniform float uPos[6]; uniform float uMod[6]; uniform float uBlink; uniform sampler2D uTex;",
    "const float S=2.72; const float CA=1.12;",
    "float cyl(vec3 p,float R,float h,float r){ vec2 d=vec2(length(p.yz)-R+r,abs(p.x)-h+r); return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }",
    "float box(vec3 p,vec3 b,float r){ vec3 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r; }",
    // x: فاصله، y: جنس (۱ غلتک، ۲ طلا، ۳ سرمه‌ای، ۴ چراغ، ۵ پایه)
    "vec2 U(vec2 a,vec2 b){ return a.x<b.x?a:b; }",
    "vec2 map(vec3 p){",
    "  float i=clamp(floor(p.x/S+.5),-1.,1.); vec3 q=p; q.x-=i*S; float ax=abs(q.x);",
    "  vec2 r=vec2(cyl(vec3(ax-.475,q.yz),1.,.45,.05),1.);",
    "  r=U(r,vec2(cyl(vec3(ax-1.005,q.yz),1.07,.07,.045),2.));",
    "  vec3 h=vec3(abs(p.x)-S*.5,p.yz);",
    "  r=U(r,vec2(cyl(h,.62,.2,.06),3.));",
    "  r=U(r,vec2(length(vec3(h.x,abs(p.y)-.27,p.z-.57))-.135,4.));",
    "  vec3 e=vec3(abs(p.x)-S-1.17,p.yz); r=U(r,vec2(cyl(e,.74,.12,.09),3.)); e.x-=.13; r=U(r,vec2(cyl(e,.36,.1,.08),2.));",
    "  vec3 b=p-vec3(0.,-1.13,-.05); r=U(r,vec2(box(b,vec3(S+1.5,.2,.92),.14),5.));",
    "  b.y+=.13; r=U(r,vec2(box(b,vec3(S+1.56,.055,.98),.05),2.));",
    "  return r; }",
    "vec3 nrm(vec3 p){ vec2 e=vec2(.004,-.004); return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x); }",
    "float shd(vec3 p,vec3 l){ float t=.05,s=1.; for(int i=0;i<14;i++){ float d=map(p+l*t).x; s=min(s,9.*d/t); t+=clamp(d,.05,.35); if(s<.02||t>3.5)break; } return clamp(s,0.,1.); }",
    "float occ(vec3 p,vec3 n){ return clamp(1.-1.3*((.12-map(p+n*.12).x)+.5*(.34-map(p+n*.34).x)),0.,1.); }",
    // نور استودیویی: یک نوار نور بالا و یک نور نرم از چپ
    "vec3 env(vec3 d){ vec3 c=mix(vec3(.10,.13,.26),vec3(.62,.72,.95),smoothstep(-.5,.9,d.y)); c+=vec3(1.5,1.42,1.28)*smoothstep(.10,.0,abs(d.y-.62)-.10)*smoothstep(-.2,.35,d.z); c+=vec3(.6,.7,1.)*smoothstep(.25,.0,abs(d.x+.8)-.1)*.6; return c; }",
    "vec4 drum(vec3 p){ float i=clamp(floor(p.x/S+.5),-1.,1.),x=p.x-i*S,k=(i+1.)*2.+step(0.,x),a=atan(p.y,p.z),pos=0.,m=10.;",
    "  for(int j=0;j<6;j++) if(abs(float(j)-k)<.5){ pos=uPos[j]; m=uMod[j]; }",
    "  float c=pos+a/CA+.5,id=mod(floor(c),m),v=fract(c),u=(abs(x)-.475)*sign(x)/.94+.5;",
    "  float g=texture2D(uTex,vec2((id+clamp(u,.02,.98))/10.,v)).a;",
    "  float fade=1.-.72*smoothstep(.5,1.05,abs(a)); float seam=smoothstep(.0,.035,min(v,1.-v));",
    "  vec3 base=i>.5?vec3(.74,.018,.012):vec3(.012,.035,.215); base*=mix(.45,1.,seam);",
    "  return vec4(mix(base,vec3(1.,.97,.9),g*fade),g*fade); }",
    "void main(){",
    "  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.x; float W=4.75;",
    "  float cy=cos(uRot.x),sy=sin(uRot.x),cp=cos(uRot.y),sp=sin(uRot.y);",
    "  vec3 f=vec3(-sy*cp,-sp,-cy*cp),rt=vec3(cy,0.,-sy),up=cross(rt,f);",
    "  vec3 ta=vec3(0.,-.12,0.),ro=ta-f*22.; vec3 rd=normalize(f*22.+rt*uv.x*W+up*uv.y*W);",
    "  float px=2.*W/uRes.x*1.1,t=19.,md=1e3,mt=t; vec2 h=vec2(1.,0.);",
    "  for(int i=0;i<64;i++){ h=map(ro+rd*t); if(h.x<md){md=h.x;mt=t;} if(h.x<.002||t>27.)break; t+=h.x*.95; }",
    "  if(md>px){ gl_FragColor=vec4(0.); return; }",
    "  float al=md<.003?1.:1.-md/px; vec3 p=ro+rd*mt; float mat=map(p).y; vec3 n=nrm(p);",
    "  vec3 L=normalize(vec3(-.45,.85,.75)),H=normalize(L-rd),R=reflect(rd,n); float nl=max(dot(n,L),0.),s=mix(.35,1.,shd(p+n*.01,L)),ao=mix(.45,1.,occ(p,n)),fr=pow(1.-max(dot(n,-rd),0.),4.);",
    "  vec3 al3=vec3(0.),c; float spec=.0,rf=.0;",
    "  if(mat<1.5){ vec4 d=drum(p); if(abs(n.x)>.7)d=vec4(.03,.05,.16,0.); al3=d.rgb; rf=.035; spec=.8; c=al3*(.40+1.0*nl*s)*ao+d.a*al3*.18; }",
    "  else if(mat<2.5){ al3=vec3(.95,.56,.17); c=al3*(.10+.5*nl*s)*ao+al3*env(R)*.75*ao; spec=.9; rf=0.; }",
    "  else if(mat<3.5){ al3=vec3(.008,.018,.09); c=al3*(.5+nl*s)*ao; spec=.8; rf=.06; }",
    "  else if(mat<4.5){ float g=max(dot(n,-rd),0.); c=mix(vec3(1.,.42,.05),vec3(1.,.88,.5),g*g)*mix(.45,1.15,uBlink); spec=.3; rf=.05; }",
    "  else { al3=vec3(.012,.035,.22); c=al3*(.45+.95*nl*s)*ao; spec=.7; rf=.05; }",
    "  c+=env(R)*(rf+fr*.28)*ao; c+=vec3(1.,.96,.88)*pow(max(dot(n,H),0.),90.)*spec*s;",
    // بازتاب گرم چراغ‌ها روی بدنه
    "  vec3 lp=vec3(abs(p.x)-S*.5,abs(p.y)-.27,p.z-.75); if(mat<3.5) c+=vec3(1.,.5,.12)*.035*uBlink/(dot(lp,lp)+.08);",
    "  c=c/(1.+.22*c); c=pow(clamp(c,0.,1.),vec3(1./1.9)); gl_FragColor=vec4(c*al,al); }"
  ].join("\n");

  function makeGL(canvas) {
    var gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || "shader"); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    // ارقام فارسی با قلم دانا
    var T = document.createElement("canvas"); T.width = 1280; T.height = 160; var x = T.getContext("2d");
    x.font = '800 150px Dana, Tahoma, sans-serif'; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
    for (var i = 0; i < 10; i++) {
      var m = x.measureText(FA[i]), as = m.actualBoundingBoxAscent, ds = m.actualBoundingBoxDescent, l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight;
      x.fillText(FA[i], i * 128 + 64 + (l - r) / 2, 80 + (as - ds) / 2);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
    var u = {}; ["uRes", "uRot", "uPos", "uMod", "uBlink"].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n === "uPos" || n === "uMod" ? n + "[0]" : n); });
    gl.uniform1fv(u.uMod, [10, 10, 6, 10, 6, 10]);
    return { gl: gl, u: u };
  }

  // شمارندهٔ پیوستهٔ هر غلتک؛ رقم روی غلتک = شمارنده به پیمانهٔ ۱۰ یا ۶
  function counters(s) { return [36000, 3600, 600, 60, 10, 1].map(function (d) { return Math.floor(s / d); }); }
  function ease(t) { return t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); }

  window.ContestTimer = { mount: function (host, contest, onEnd) {
    var box = el("div", "ctimer"), cap = el("p", "ctimer__cap", "زمان باقی‌مانده تا پایان مسابقه"), stage = el("div", "ctimer__stage"),
        cv = el("canvas"), flat = el("div", "ctimer__flat"), labs = el("div", "ctimer__labs"), cells = [];
    stage.dir = labs.dir = "ltr"; stage.setAttribute("aria-hidden", "true"); labs.setAttribute("aria-hidden", "true");
    ["ساعت", "دقیقه", "ثانیه"].forEach(function (n, i) { var c = el("b"); cells.push(c); flat.appendChild(c); if (i < 2) flat.appendChild(el("i", "", ":")); labs.appendChild(el("span", "", n)); });
    var sr = el("span", "ctimer__sr");
    stage.appendChild(cv); stage.appendChild(flat); box.appendChild(cap); box.appendChild(stage); box.appendChild(labs); box.appendChild(sr); host.appendChild(box);

    var G = null, shown = -1, from = null, to = null, t0 = 0, dur = 0, ended = false, visible = false, raf = 0, scale = 0, slow = 0, frames = 0, switches = 0, last = 0, mx = 0, my = 0, rx = 0, ry = 0;
    function secs() { return Math.min(359999, Math.ceil(K.left(contest) / 1000)); }
    function now() { return performance.now(); }
    function current(t) { var k = dur ? ease(Math.min(1, (t - t0) / dur)) : 1; return to.map(function (v, i) { return from[i] + (v - from[i]) * k; }); }
    function tick() {
      var s = secs();
      if (s !== shown) {
        var t = now(), next = counters(s);
        if (G && to && !reduced) { from = current(t); if (Math.abs(shown - s) > 5) from = next.map(function (v, i) { return v + 3 + i; }); t0 = t; dur = Math.abs(shown - s) > 5 ? 1300 : 520; }
        else { from = next; dur = 0; }
        to = next; shown = s;
        var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
        [h, m, s % 60].forEach(function (v, i) { cells[i].textContent = fa(v, 2); });
        sr.textContent = s ? fa(h) + " ساعت و " + fa(m) + " دقیقه" : "";
        if (reduced) draw(t);
      }
      if (!s && !ended) { ended = true; box.classList.add("is-ended"); cap.textContent = "مهلت شرکت به پایان رسید"; if (onEnd) onEnd(); }
    }
    function size() {
      var d = scale || Math.min(2, Math.max(1.6, (window.devicePixelRatio || 1))), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; G.gl.viewport(0, 0, w, h); }
      return w > 0;
    }
    function draw(t) {
      if (!G || !to || !size()) return;
      rx += (mx - rx) * .08; ry += (my - ry) * .08;
      var sway = reduced ? 0 : Math.sin(t / 2300) * .13, g = G.gl, p = current(t).map(function (v) { return v - Math.floor(v / 30) * 30 + 30; });
      g.uniform2f(G.u.uRes, cv.width, cv.height);
      g.uniform2f(G.u.uRot, sway + rx * .32 - .06, .2 + (reduced ? 0 : Math.sin(t / 3100) * .035) + ry * .2);
      g.uniform1fv(G.u.uPos, p);
      g.uniform1f(G.u.uBlink, reduced || ended ? 1 : .55 + .45 * Math.cos(K.now() / 1000 * Math.PI * 2));
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
    function loop(t) {
      raf = 0; if (!visible) return;
      draw(t);
      // روی دستگاه کند، وضوح کمتر می‌شود تا حرکت روان بماند
      if (last && t - last < 200 && switches < 3) {
        slow += t - last;
        if (++frames === 60) { var avg = slow / 60; if (!scale && avg > 28) { scale = 1.25; switches++; } else if (scale && avg < 18) { scale = 0; switches++; } frames = slow = 0; }
      }
      last = t; raf = requestAnimationFrame(loop);
    }
    tick(); var iv = setInterval(tick, 100); K.onSync(tick);

    function start() {
      try { G = makeGL(cv); } catch (e) { G = null; if (window.console) console.warn("timer3d", e.message); }
      if (!G) return;
      box.classList.add("is-3d");
      if (!reduced) { from = to.map(function (v, i) { return v + 4 + i * 1.5; }); t0 = now(); dur = 1700; }
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); visible = false; G = null; box.classList.remove("is-3d"); });
      if (reduced) { draw(now()); window.addEventListener("resize", function () { draw(now()); }); return; }
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting && !!G; last = 0; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(cv);
      var card = host.closest(".card") || box;
      card.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)); my = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 200)); });
      card.addEventListener("pointerleave", function () { mx = my = 0; });
    }
    var ready = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 150px Dana', FA), new Promise(function (r) { setTimeout(r, 4000); })]) : Promise.resolve();
    ready.then(start, start);
    return { stop: function () { clearInterval(iv); visible = false; } };
  } };
})();
