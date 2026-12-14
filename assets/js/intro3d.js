/*
 * صفحهٔ آغازین سه‌بعدی: نشان برجسته بر فراز نقشهٔ نورانی ایران.
 * نور از ایلام آغاز می‌شود، در همهٔ ایران پخش می‌شود و نشان از دل همان نور بالا می‌آید؛ پس از کلیک روی نشان، هالهٔ نور باز می‌شود و دوربین کمی به ایلام نزدیک می‌شود.
 * رفتار (کلیک، صفحه‌کلید، رفتن به صفحهٔ اصلی) همچنان در intro.js است؛ این فایل فقط تصویر پشت آن را می‌کشد.
 * نشان هرگز دور کامل نمی‌زند و آینه‌ای نمی‌شود. بدون WebGL همان ورودی ساده می‌ماند؛ با prefers-reduced-motion ورودی اصلاً نمایش داده نمی‌شود.
 * مرز ایران: Natural Earth (مالکیت عمومی)، ساده‌شده. مرز استان ایلام: از نقشهٔ استان (روابط عمومی). بلندی ستون‌ها نمادین است.
 */
(function () {
  "use strict";
  var intro = document.getElementById("intro");
  if (!intro || document.documentElement.classList.contains("intro-seen")) return;
  var IRAN = [5391,3734,5419,3733,5429,3735,5445,3740,5457,3744,5469,3747,5484,3772,5490,3777,5507,3790,5522,3798,5538,3805,5557,3809,5584,3809,5605,3807,5617,3807,5627,3808,5632,3819,5644,3824,5654,3824,5666,3825,5677,3825,5690,3821,5707,3820,5719,3821,5726,3817,5733,3808,5733,3798,5742,3794,5752,3792,5771,3790,5788,3786,5798,3783,5810,3778,5826,3766,5838,3763,5855,3768,5865,3765,5881,3768,5893,3764,5924,3752,5932,3748,5936,3733,5945,3725,5956,3717,5968,3713,5994,3704,6006,3696,6017,3682,6032,3665,6070,3664,6111,3664,6116,3657,6116,3643,6117,3628,6121,3619,6118,3605,6115,3597,6125,3586,6125,3576,6123,3565,6128,3555,6124,3547,6119,3536,6113,3528,6110,3520,6114,3509,6110,3500,6107,3492,6104,3479,6095,3471,6091,3463,6084,3458,6073,3454,6080,3441,6088,3431,6064,3430,6057,3421,6048,3409,6052,3384,6048,3371,6057,3358,6065,3356,6080,3355,6090,3353,6085,3345,6076,3336,6056,3313,6057,3299,6064,3279,6071,3260,6082,3224,6078,3198,6078,3187,6080,3173,6082,3149,6111,3145,6134,3142,6166,3138,6175,3128,6181,3107,6181,3091,6178,3083,6155,3059,6133,3036,6110,3012,6084,2985,6103,2966,6115,2954,6131,2937,6133,2926,6150,2900,6156,2887,6162,2879,6175,2866,6188,2854,6203,2849,6213,2847,6235,2841,6243,2836,6256,2823,6271,2825,6273,2800,6278,2780,6281,2749,6276,2735,6275,2726,6291,2721,6316,2725,6325,2720,6330,2715,6324,2707,6325,2687,6318,2683,6316,2666,6309,2663,6278,2664,6263,2659,6243,2656,6231,2649,6225,2642,6212,2636,6186,2624,6180,2616,6178,2599,6175,2584,6166,2576,6164,2558,6161,2528,6158,2520,6149,2515,6141,2510,6124,2514,6110,2518,6066,2528,6058,2541,6051,2543,6040,2531,6002,2538,5989,2536,5981,2540,5961,2540,5945,2548,5922,2542,5904,2541,5879,2555,5853,2559,5831,2558,5820,2559,5802,2564,5793,2569,5779,2565,5773,2572,5733,2579,5726,2591,5720,2603,5720,2615,5710,2637,5707,2668,5703,2680,5698,2690,5691,2699,5681,2708,5672,2712,5635,2720,5611,2714,5594,2703,5565,2697,5559,2693,5551,2682,5542,2677,5529,2678,5515,2672,5489,2655,5475,2650,5464,2650,5452,2658,5424,2669,5406,2673,5382,2670,5370,2672,5350,2685,5345,2694,5334,2700,5298,2714,5269,2732,5263,2739,5260,2749,5247,2761,5219,2771,5203,2782,5184,2784,5166,2784,5151,2791,5127,2813,5112,2843,5109,2851,5106,2872,5086,2887,5087,2900,5079,2911,5067,2914,5066,2933,5054,2954,5038,2967,5023,2987,5016,2992,5012,3004,5007,3019,4955,3002,4942,3013,4905,3030,4900,3037,4909,3040,4919,3037,4922,3047,4913,3050,4900,3050,4891,3039,4890,3024,4891,3012,4887,3006,4867,3002,4859,2997,4847,3000,4839,3010,4838,3023,4833,3028,4822,3032,4814,3041,4806,3045,4801,3065,4801,3082,4801,3098,4783,3099,4767,3100,4767,3114,4767,3140,4775,3160,4782,3179,4771,3193,4770,3205,4765,3206,4760,3213,4754,3214,4753,3219,4755,3223,4751,3226,4751,3230,4748,3232,4746,3232,4744,3241,4739,3247,4732,3249,4730,3249,4725,3244,4717,3245,4707,3252,4701,3258,4696,3259,4690,3263,4676,3274,4671,3279,4661,3282,4651,3292,4641,3292,4637,3294,4620,3294,4613,3296,4612,3301,4615,3306,4607,3312,4606,3316,4610,3318,4618,3316,4620,3321,4612,3326,4610,3334,4606,3337,4598,3343,4596,3343,4592,3346,4587,3346,4588,3353,4578,3358,4574,3363,4574,3368,4569,3373,4547,3392,4539,3397,4544,3404,4552,3415,4552,3428,4543,3441,4549,3453,4556,3457,4566,3461,4566,3474,4592,3502,4604,3508,4613,3512,4613,3523,4611,3532,4601,3542,4597,3552,4599,3560,4603,3567,4618,3571,4626,3574,4616,3582,4594,3583,4577,3582,4564,3592,4556,3597,4548,3600,4536,3601,4524,3635,4515,3640,4505,3647,4502,3659,4501,3669,4492,3676,4479,3706,4476,3713,4479,3726,4471,3735,4460,3742,4457,3750,4456,3760,4458,3771,4439,3782,4433,3787,4422,3788,4426,3803,4432,3810,4437,3820,4444,3831,4437,3836,4429,3842,4429,3855,4428,3864,4427,3883,4417,3893,4417,3905,4412,3918,4407,3925,4403,3935,4412,3940,4424,3939,4438,3942,4445,3966,4451,3973,4458,3976,4472,3968,4481,3965,4500,3942,4507,3936,4514,3925,4525,3919,4533,3913,4547,3900,4557,3897,4592,3890,4611,3887,4631,3891,4649,3890,4678,3908,4685,3914,4698,3918,4706,3925,4718,3934,4733,3942,4747,3949,4758,3954,4777,3964,4789,3968,4799,3968,4815,3956,4828,3944,4825,3935,4813,3931,4810,3924,4827,3909,4827,3899,4813,3895,4805,3893,4799,3888,4820,3872,4826,3864,4838,3860,4859,3841,4884,3843,4890,3814,4892,3801,4895,3789,4901,3777,4908,3766,4917,3760,4937,3751,4947,3749,4972,3748,4998,3744,5013,3740,5021,3733,5033,3714,5053,3701,5092,3681,5111,3674,5176,3661,5219,3662,5337,3686,5376,3693,5391,3693,5382,3688,5367,3685,5376,3681,5390,3681,5401,3684,5401,3695,5395,3718,5391,3734];
  var QESHM = [5618,2692,5609,2680,5595,2670,5584,2673,5574,2669,5554,2661,5542,2658,5531,2659,5553,2671,5576,2681,5574,2693,5590,2690,5607,2698,5621,2700,5627,2695,5618,2692];
  var ILAM = [4770,3205,4765,3206,4760,3213,4754,3214,4753,3219,4755,3223,4751,3226,4751,3230,4748,3232,4746,3232,4744,3241,4739,3247,4732,3249,4730,3249,4725,3244,4717,3245,4707,3252,4701,3258,4696,3259,4690,3263,4676,3274,4671,3279,4661,3282,4651,3292,4641,3292,4637,3294,4620,3294,4613,3296,4612,3301,4615,3306,4607,3312,4606,3316,4610,3318,4618,3316,4620,3321,4612,3326,4610,3334,4606,3337,4598,3343,4596,3343,4592,3346,4587,3346,4588,3353,4578,3358,4574,3363,4574,3368,4569,3373,4571,3374,4574,3372,4581,3372,4586,3377,4589,3384,4593,3387,4586,3396,4586,3398,4602,3399,4607,3406,4621,3398,4625,3396,4629,3400,4635,3399,4663,3384,4672,3377,4677,3378,4681,3375,4688,3375,4689,3377,4695,3376,4698,3380,4698,3382,4701,3384,4709,3384,4715,3381,4721,3381,4725,3379,4728,3383,4730,3382,4732,3384,4730,3391,4725,3395,4725,3396,4730,3396,4733,3394,4740,3395,4747,3391,4748,3384,4751,3381,4744,3378,4744,3371,4726,3371,4725,3369,4707,3368,4705,3366,4704,3357,4698,3356,4696,3358,4689,3360,4686,3354,4689,3350,4696,3348,4702,3344,4704,3342,4703,3339,4710,3334,4715,3335,4722,3328,4724,3328,4731,3324,4735,3323,4742,3319,4750,3311,4754,3310,4762,3305,4775,3300,4780,3296,4789,3292,4798,3285,4800,3277,4798,3276,4792,3275,4791,3274,4795,3267,4795,3265,4798,3262,4794,3261,4792,3258,4794,3256,4799,3256,4803,3253,4803,3242,4806,3238,4804,3236,4798,3235,4797,3234,4797,3228,4790,3222,4784,3214,4782,3214,4778,3210,4773,3210];
  // مرکز استان‌ها (گره‌های نور) و جزیره‌ها — طول و عرض جغرافیایی ×۱۰۰
  var CITY = [4642,3364,5142,3569,5099,3584,5088,3464,5000,3627,4848,3667,4629,3808,4507,3755,4829,3825,4958,3728,5306,3656,5443,3684,5733,3747,5960,3630,5340,3557,4969,3409,4852,3480,4700,3531,4707,3431,4836,3349,4869,3132,5167,3265,5086,3233,5159,3067,5253,2959,5084,2897,5437,3190,5708,3028,5922,3287,6086,2950,5627,2718];
  var ISLE = [5398,2653,5336,2680,5453,2591,5503,2587,5530,2626,5515,2624,5646,2706,5636,2686,5588,2665,5032,2924,5363,2667,5451,2629];

  var scene = intro.querySelector(".intro__scene"), btn = intro.querySelector(".intro__logo"), img = intro.querySelector(".intro__plate img"), nodes = [].slice.call(intro.querySelectorAll(".burst__node"));
  var canvas = document.createElement("canvas"), gl = null;
  canvas.className = "intro__gl"; canvas.setAttribute("aria-hidden", "true");
  try { gl = canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" }); } catch (e) { gl = null; }
  // دستگاه بدون WebGL: تصویر ثابت همین نقشه پشت نشان معمولی می‌آید
  function still() {
    if (intro.querySelector("picture") || intro.classList.contains("is-done") || intro.classList.contains("is-leaving")) return;
    var p = document.createElement("picture"), s = document.createElement("source"), i = document.createElement("img"); p.className = "intro__gl"; p.setAttribute("aria-hidden", "true");
    s.media = "(max-aspect-ratio: 1/1)"; s.srcset = "assets/img/still-map-m.webp?v=1"; i.alt = ""; i.src = "assets/img/still-map.webp?v=1"; p.appendChild(s); p.appendChild(i);
    intro.insertBefore(p, intro.firstChild); intro.classList.add("is-3d", "is-still", "is-risen");
  }
  if (!gl) { still(); return; }
  var mobile = !!(window.matchMedia && matchMedia("(max-width: 760px), (pointer: coarse)").matches), TAU = Math.PI * 2;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function back(x) { x = clamp(x, 0, 1) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; }

  /* ---------- نقشه ---------- */
  function px(lon) { return (lon / 100 - 53.9) * 0.843; }
  function pz(lat) { return -(lat / 100 - 32.3); }
  function ring(a) { var o = []; for (var i = 0; i < a.length; i += 2) o.push([px(a[i]), pz(a[i + 1])]); var f = o[0], l = o[o.length - 1]; if (Math.hypot(f[0] - l[0], f[1] - l[1]) < 0.12) o.pop(); return o; }
  var iran = ring(IRAN), qeshm = ring(QESHM), ilam = ring(ILAM), HOME = [px(4642), pz(3364)];
  function inside(p, R) { var c = false; for (var i = 0, j = R.length - 1; i < R.length; j = i++) if ((R[i][1] > p[1]) !== (R[j][1] > p[1]) && p[0] < (R[j][0] - R[i][0]) * (p[1] - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) c = !c; return c; }
  function area(R) { var s = 0; for (var i = 0, j = R.length - 1; i < R.length; j = i++) s += R[j][0] * R[i][1] - R[i][0] * R[j][1]; return s / 2; }
  function ears(R) { // مثلث‌بندی چندضلعی
    var id = R.map(function (_, i) { return i; }), T = [], guard = 0; if (area(R) < 0) id.reverse();
    function cr(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
    while (id.length > 3 && guard++ < 4000) {
      var cut = false;
      for (var i = 0; i < id.length; i++) {
        var A = R[id[(i + id.length - 1) % id.length]], B = R[id[i]], Cc = R[id[(i + 1) % id.length]]; if (cr(A, B, Cc) <= 0) continue;
        var ok = true; for (var k = 0; k < id.length && ok; k++) { var P = R[id[k]]; if (P === A || P === B || P === Cc) continue; if (cr(A, B, P) >= 0 && cr(B, Cc, P) >= 0 && cr(Cc, A, P) >= 0) ok = false; }
        if (ok) { T.push([A, B, Cc]); id.splice(i, 1); cut = true; break; }
      }
      if (!cut) id.splice(0, 1);
    }
    if (id.length === 3) T.push([R[id[0]], R[id[1]], R[id[2]]]); return T;
  }
  function hash(x, y) { var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x, y) { var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; }
  // بلندی نمادین: زاگرس، البرز و چند قله
  var ZAG = [4520, 3700, 4620, 3550, 4750, 3420, 4930, 3280, 5120, 3100, 5280, 2960, 5500, 2860, 5700, 2790], ALB = [4770, 3830, 4880, 3700, 5050, 3650, 5211, 3595, 5400, 3640, 5600, 3730, 5850, 3720, 5950, 3660], PEAK = [4780, 3830, 0.55, 4640, 3770, 0.5, 5211, 3595, 0.75, 6110, 2860, 0.6, 5730, 2950, 0.65, 5410, 3160, 0.6, 5160, 3095, 0.5, 5900, 3380, 0.35];
  function toLine(p, L) { var m = 99; for (var i = 0; i < L.length - 2; i += 2) { var ax = px(L[i]), ay = pz(L[i + 1]), bx = px(L[i + 2]) - ax, by = pz(L[i + 3]) - ay, t = clamp(((p[0] - ax) * bx + (p[1] - ay) * by) / (bx * bx + by * by), 0, 1); m = Math.min(m, Math.hypot(p[0] - ax - bx * t, p[1] - ay - by * t)); } return m; }
  function relief(p) { var z = toLine(p, ZAG), a = toLine(p, ALB), h = 0.06 + 0.62 * Math.exp(-z * z * 1.1) + 0.66 * Math.exp(-a * a * 2.4); for (var i = 0; i < PEAK.length; i += 3) { var d = Math.hypot(p[0] - px(PEAK[i]), p[1] - pz(PEAK[i + 1])); h += PEAK[i + 2] * Math.exp(-d * d * 3.4); } return h * (0.45 + 0.85 * noise(p[0] * 1.9 + 9, p[1] * 1.9 + 4)) + 0.05 * hash(p[0], p[1]); }

  var D = {}; // نام → آرایهٔ رأس‌ها: p3 n3 c3 e1
  function V(a, p, n, c, e) { a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], e || 0); }
  function quad(a, A, B, Cc, Dd, n, c, e) { [A, B, Cc, A, Cc, Dd].forEach(function (p) { V(a, p, n, c, e); }); }
  // لبه و سطح: c.x نوع (۰ سطح، ۱ دیواره، ۲ خط مرز)، c.y فاصله از ایلام، c.z استان ایلام
  D.land = [];
  function slab(R, y0, y1, own, w) {
    var a = D.land; function dist(p) { return Math.hypot(p[0] - HOME[0], p[1] - HOME[1]); }
    ears(R).forEach(function (t) { t.forEach(function (p) { V(a, [p[0], y1, p[1]], [0, 1, 0], [0, dist(p), own]); }); });
    var sgn = area(R) > 0 ? 1 : -1, n = R.length, nn = R.map(function (p, i) { var q = R[(i + n - 1) % n], r = R[(i + 1) % n], x = r[0] - q[0], y = r[1] - q[1], l = Math.hypot(x, y) || 1; return [y / l * sgn, -x / l * sgn]; });
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n, p = R[i], q = R[j], N = [nn[i][0], 0, nn[i][1]], M2 = [nn[j][0], 0, nn[j][1]];
      [[p, y0, N, 0], [q, y0, M2, 0], [q, y1, M2, 1], [p, y0, N, 0], [q, y1, M2, 1], [p, y1, N, 1]].forEach(function (k) { V(a, [k[0][0], k[1], k[0][1]], k[2], [1, dist(k[0]), own], k[3]); });
      var o = function (s, m, t) { return [s[0] + m[0] * t, y1 + 0.012, s[1] + m[2] * t]; };
      [[p, N, -w, -1], [q, M2, -w, -1], [q, M2, w, 1], [p, N, -w, -1], [q, M2, w, 1], [p, N, w, 1]].forEach(function (k) { V(a, o(k[0], k[1], k[2]), [0, 1, 0], [2, dist(k[0]), own], k[3]); });
    }
  }
  slab(iran, -0.34, 0, 0, 0.055); slab(qeshm, -0.2, 0, 0, 0.03); slab(ilam, 0, 0.25, 1, 0.032);
  // ستون‌های نور: p گوشه، c = (مرکز x، مرکز z، بلندی)، e = استان ایلام
  D.cols = [];
  (function () {
    var st = mobile ? 0.265 : 0.2, a = D.cols, r = st * 0.36, fs = mobile ? 0.085 : 0.07, i;
    function edge(p) { var m = 9; for (var i = 0, j = ilam.length - 1; i < ilam.length; j = i++) { var A = ilam[j], x = ilam[i][0] - A[0], y = ilam[i][1] - A[1], t = clamp(((p[0] - A[0]) * x + (p[1] - A[1]) * y) / (x * x + y * y || 1), 0, 1); m = Math.min(m, Math.hypot(p[0] - A[0] - x * t, p[1] - A[1] - y * t)); } return m; }
    function col(x, z, h, own) {
      var c = [x, z, h], A = [-r, 0, r], B = [r, 0, r], Q = [r, 0, -r], E = [-r, 0, -r]; function up(p) { return [p[0], 1, p[2]]; }
      quad(a, up(A), up(B), up(Q), up(E), [0, 1, 0], c, own); quad(a, A, B, up(B), up(A), [0, 0, 1], c, own); quad(a, B, Q, up(Q), up(B), [1, 0, 0], c, own); quad(a, E, A, up(A), up(E), [-1, 0, 0], c, own);
    }
    for (var j = 0, z = -7.8; z < 7.6; z += st, j++) for (var x = -8.6 + (j % 2) * st / 2; x < 8.4; x += st) { var p = [x, z]; if (!inside(p, iran) || inside(p, ilam)) continue; var d = edge(p); if (d > r * 1.2) col(x, z, relief(p) * lerp(0.16, 1, smooth(0.1, 1.1, d)), 0); }
    // استان ایلام: ستون‌های ریزتر و کوتاه تا شکل کامل استان، با همهٔ باریکه‌هایش، دیده شود
    r = fs * 0.4; for (j = 0, z = -2; z < 0.6; z += fs, j++) for (x = -7.4 + (j % 2) * fs / 2; x < -4.6; x += fs) { p = [x, z]; if (inside(p, ilam) && edge(p) > r * 1.5) col(x, z, 0.04 + 0.1 * noise(x * 2.4 + 3, z * 2.4 + 8) + 0.03 * hash(x, z), 1); }
    r = st * 0.36; for (i = 0; i < ISLE.length; i += 2) col(px(ISLE[i]), pz(ISLE[i + 1]), 0.12, 0);
  })();
  // کمان‌های نور از هر مرکز استان به نشان: p نقطه، n مماس، c=(t، شماره، ایلام)، e سمت نوار
  D.arcs = []; var TOP = 5;
  (function () {
    var n = mobile ? 22 : 34, a = D.arcs;
    for (var k = 0; k < CITY.length; k += 2) {
      var A = [px(CITY[k]), 0.1, pz(CITY[k + 1])], E = [0, 1, 0], B = [A[0] * 1.04, 1.02, A[2] * 0.8], own = k === 0 ? 1 : 0, pts = [], i;
      for (i = 0; i <= n; i++) { var t = i / n, u = 1 - t; pts.push([0, 1, 2].map(function (q) { return u * u * A[q] + 2 * u * t * B[q] + t * t * E[q]; })); }
      for (i = 0; i < n; i++) [[i, -1], [i + 1, -1], [i + 1, 1], [i, -1], [i + 1, 1], [i, 1]].forEach(function (q) { var p = pts[q[0]], b = pts[Math.min(n, q[0] + 1)], f = pts[Math.max(0, q[0] - 1)]; V(a, p, [b[0] - f[0], b[1] - f[1], b[2] - f[2]], [q[0] / n, hash(k, 3), own], q[1]); });
    }
  })();
  D.nodes = []; for (var ci = 0; ci < CITY.length; ci += 2) [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { V(D.nodes, [px(CITY[ci]), 0.35, pz(CITY[ci + 1])], [q[0], q[1], 0], [ci === 0 ? 1 : 0, Math.hypot(px(CITY[ci]) - HOME[0], pz(CITY[ci + 1]) - HOME[1]), hash(ci, 5)]); });
  D.sea = []; quad(D.sea, [-70, -0.36, 30], [70, -0.36, 30], [70, -0.36, -70], [-70, -0.36, -70], [0, 1, 0], [0, 0, 0]);
  D.full = []; quad(D.full, [-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1], [1, 1, 1]);
  // مدال (بر پایهٔ برگهٔ سه‌بعدی نشان): دیسک ضخیم با لبهٔ گرد آبی براق؛ نیم‌رخ با نرمال‌های نرم
  D.rim = []; (function () {
    var P = [], S = mobile ? 80 : 140, i, n, a = D.rim; function add(r, z, nr, nz) { P.push([r, z, nr, nz]); }
    for (i = 0, n = mobile ? 10 : 16; i <= n; i++) { var t = Math.PI * (1 - i / n); add(1.072 + Math.cos(t) * 0.028, 0.098 + Math.sin(t) * 0.04, Math.cos(t), Math.sin(t)); }
    add(1.1, -0.15, 1, 0); for (i = 1; i <= 5; i++) { t = -Math.PI / 2 * i / 5; add(1.075 + Math.cos(t) * 0.025, -0.15 + Math.sin(t) * 0.025, Math.cos(t), Math.sin(t)); } add(0, -0.175, 0, -1);
    P.unshift([1.044, 0.05, -1, 0]);
    for (i = 0; i < P.length - 1; i++) for (var k = 0; k < S; k++) [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]].forEach(function (q) { var p = P[i + q[0]], b = (k + q[1]) / S * TAU, c = Math.cos(b), s = Math.sin(b); V(a, [p[0] * c, p[0] * s, p[1]], [p[2] * c, p[2] * s, p[3]], [0, 0, 1], 0); });
  })();
  D.face = []; (function () { for (var k = 0; k < 96; k++) { var a = k / 96 * TAU, b = (k + 1) / 96 * TAU, R = 1.05; [[0, 0], [Math.cos(a) * R, Math.sin(a) * R], [Math.cos(b) * R, Math.sin(b) * R]].forEach(function (p) { V(D.face, [p[0], p[1], 0.055], [0, 0, 1], [1, 1, 1], 0); }); } })();
  // حلقه‌های باریک چرخان دور نشان؛ c.x زاویه
  D.orbit = []; (function () { var S = mobile ? 90 : 150, w = 0.012; for (var k = 0; k < S; k++) { var a = k / S * TAU, b = (k + 1) / S * TAU; for (var q = 0; q < 4; q++) { var o = q * Math.PI / 2, o2 = (q + 1) * Math.PI / 2; var P = function (t, r) { var n = [Math.cos(r) * Math.cos(t), Math.cos(r) * Math.sin(t), Math.sin(r)]; return { p: [Math.cos(t) + n[0] * w, Math.sin(t) + n[1] * w, n[2] * w], n: n, t: t / TAU }; }; [[a, o], [b, o], [b, o2], [a, o], [b, o2], [a, o2]].forEach(function (z) { var v = P(z[0], z[1]); V(D.orbit, v.p, v.n, [v.t, 0, 0], 0); }); } } })();

  /* ---------- سایه‌زن‌ها ---------- */
  var VQ = "attribute vec3 p;varying vec2 uv;void main(){uv=p.xy*.5+.5;gl_Position=vec4(p.xy,.99999,1.);}", H1 = "precision highp float;";
  var STEPS = mobile ? 14 : 24;
  // جنس براق برگهٔ نشان: رنگ خالص، نور کلیدی، بازتاب باریک و درخشش لبه
  var GLOSS = "const vec3 KEY=vec3(-.41,.69,.597);vec3 gloss(vec3 b,vec3 N,vec3 V,float s){float d=max(dot(N,KEY),0.);vec3 H=normalize(KEY+V);float h=max(dot(N,H),0.);float f=pow(1.-max(dot(N,V),0.),4.);vec3 H2=normalize(vec3(.7,-.25,.66)+V);" +
    "return b*(.5+.62*d)+vec3(.1,.16,.3)*b.b*d*.5+s*(vec3(1.,.98,.95)*(pow(h,90.)*.85+pow(h,16.)*.06)+vec3(.5,.65,1.)*pow(max(dot(N,H2),0.),40.)*.22+env(reflect(-V,N))*(.045+f*.5));}";
  var ENV = "vec3 env(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.05,.07,.2),vec3(.28,.42,.95),smoothstep(.35,.95,y));c+=vec3(1.5,.85,.4)*smoothstep(.42,.0,y)*.55;vec2 q=vec2(atan(r.x,r.z),r.y);c+=vec3(2.1,2.,1.9)*smoothstep(.34,.1,abs(q.x+.8+sweep))*smoothstep(-.35,.1,r.y)*smoothstep(1.,.75,r.y);c+=vec3(1.5,1.3,1.1)*smoothstep(.2,.02,abs(q.x-1.15))*.8;return c;}";
  var P = {
    bg: [VQ, H1 + "varying vec2 uv;uniform vec2 res,hub;uniform float time,open;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
      "void main(){vec2 q=(uv-hub)*vec2(res.x/res.y,1.);float d=length(q*vec2(.8,1.));vec3 c=mix(vec3(.085,.17,.5),vec3(.022,.045,.14),smoothstep(0.,.85,d));c+=vec3(.5,.26,.14)*exp(-d*5.5)*(.5+open*.35);" +
      "float a=atan(q.y,q.x);float ray=pow(.5+.5*sin(a*9.+time*.12)*sin(a*5.-time*.17+1.),3.);c+=vec3(.2,.3,.75)*ray*smoothstep(.9,.1,d)*smoothstep(.05,.3,d)*.3;" +
      "vec2 g=uv*vec2(res.x/res.y,1.)*46.;vec2 id=floor(g);float h=hs(id);if(h>.93){vec2 o=fract(g)-.5-(vec2(hs(id+3.),hs(id+7.))-.5)*.6;c+=vec3(.8,.88,1.)*smoothstep(.07,0.,length(o))*(.5+.5*sin(time*(.8+h*2.)+h*90.))*hs(id+1.)*.8;}gl_FragColor=vec4(c,1.);}"],
    sea: ["attribute vec3 p;uniform mat4 vp;varying vec3 w;void main(){w=p;gl_Position=vp*vec4(p,1.);}", H1 + "varying vec3 w;uniform vec2 home;uniform float time,wave,open;void main(){float d=length(w.xz-home),m=length(w.xz*vec2(.8,1.));float k=0.;for(int i=0;i<3;i++){float r=mod(time*1.5+float(i)*6.,18.);k+=smoothstep(.5,0.,abs(d-r))*smoothstep(18.,5.,r);}" +
      "vec2 g=abs(fract(w.xz*1.25)-.5);float dots=smoothstep(.09,.02,length(g));float f=smoothstep(17.,4.,m);vec3 c=vec3(.16,.3,.85)*dots*f*(.28+k*1.1)+vec3(.12,.25,.75)*k*f*.16+vec3(.1,.2,.62)*smoothstep(11.,5.,m)*.34;gl_FragColor=vec4(c*smoothstep(.0,3.,wave),0.);}"],
    land: ["attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform float lift;varying vec3 w,vn,k;varying float s;void main(){w=p;w.y*=c.z>.5?1.+lift*.5:1.;vn=n;k=c;s=e;gl_Position=vp*vec4(w,1.);}",
      H1 + "varying vec3 w,vn,k;varying float s;uniform float wave,time,open;void main(){float on=smoothstep(0.,1.6,wave-k.y),front=smoothstep(1.6,0.,abs(wave-k.y-.6));float p=mod(time*2.4,21.);float ring=smoothstep(.9,0.,abs(k.y-p))*smoothstep(21.,8.,p);vec3 c;float a=1.;" +
      "if(k.x<.5){c=mix(vec3(.035,.075,.24),vec3(.06,.14,.42),smoothstep(7.,0.,length(w.xz)))+vec3(.25,.4,1.)*ring*.18;if(k.z>.5)c=vec3(.62,.2,.06)+vec3(.3,.15,.04)*sin(time*2.);}" +
      "else if(k.x<1.5){c=mix(vec3(.05,.12,.42),vec3(.35,.55,1.),s*s)*(.55+.45*vn.z);if(k.z>.5)c=mix(vec3(.5,.1,.03),vec3(1.,.6,.2),s);}" +
      "else{float g=1.-abs(s);c=(k.z>.5?vec3(1.,.8,.4):mix(vec3(.45,.66,1.),vec3(1.,.8,.45),.55+ring*.45))*(.5+g*.8+ring);a=smoothstep(0.,.5,g);}" +
      "front*=step(1.5,k.x);c=c*on+vec3(1.,.75,.35)*front*.7;gl_FragColor=vec4(c*a,a*max(on,front));}"],
    cols: ["attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform float wave,time,lift;uniform vec2 home;varying vec3 col;void main(){float d=length(c.xy-home);float g=smoothstep(0.,1.5,wave-d);float ov=sin(min(1.,max(0.,(wave-d)/2.6))*3.1416)*.7;float q=mod(time*2.4,21.);float ring=smoothstep(1.,0.,abs(d-q))*smoothstep(21.,8.,q);float h=c.z*g*(1.+ov)+ring*.16*g;" +
      "vec3 w=vec3(c.x+p.x,p.y*h+e*.25*(1.+lift*.5)+.004,c.y+p.z);float k=clamp(c.z*(e>.5?5.5:1.05),0.,1.);vec3 b=mix(vec3(.07,.17,.55),vec3(.2,.45,1.),smoothstep(.05,.45,k));b=mix(b,vec3(.93,.95,1.),smoothstep(.5,.95,k));if(e>.5)b=mix(vec3(1.,.42,.1),vec3(1.,.86,.5),k);float li=n.y>.5?1.:(n.z>.5?.5:.32);li*=mix(.35,1.,p.y);if(e>.5){b=mix(vec3(1.,.56,.16),vec3(1.,.85,.46),k);li=max(li*1.05,.62);}" +
      "col=b*li+vec3(.5,.65,1.)*ring*p.y*.5+vec3(1.,.7,.3)*ov*p.y*.8;gl_Position=g<=0.?vec4(2.,2.,2.,1.):vp*vec4(w,1.);}", "precision mediump float;varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}"],
    arcs: ["attribute vec3 p,n,c;attribute float e;uniform mat4 vp;uniform float top,wpx;uniform vec2 res;varying vec4 k;void main(){vec3 w=vec3(p.x,p.y*top,p.z),t=vec3(n.x,n.y*top,n.z);vec4 a=vp*vec4(w,1.),b=vp*vec4(w+t*.2,1.);vec2 d=normalize((b.xy/b.w-a.xy/a.w)*res);a.xy+=vec2(-d.y,d.x)*e*wpx*(c.z>.5?1.9:1.)/res*a.w*2.;k=vec4(c,e);gl_Position=a;}",
      H1 + "varying vec4 k;uniform float time,grow,open;void main(){float s=1.-abs(k.w);float q=fract(k.x*1.-time*(.16+k.y*.1)-k.y*5.);float pl=smoothstep(.8,1.,q);vec3 c=mix(vec3(.35,.55,1.),vec3(1.,.72,.34),max(k.z,smoothstep(.2,1.,k.x)));float a=(.17+k.z*.5+open*.1+pl*(1.3+k.z))*s*s*smoothstep(0.,.08,grow*1.1-k.x);a*=mix(.75,.35,k.x)+k.z*.3;gl_FragColor=vec4(c*a,0.);}"],
    nodes: ["attribute vec3 p,n,c;uniform mat4 vp;uniform float wave,ppu;uniform vec2 res;varying vec2 q;varying vec3 k;void main(){q=n.xy;k=c;vec4 a=vp*vec4(p,1.);float r=ppu*(c.x>.5?1.15:.24)*smoothstep(0.,1.,wave-c.y);a.xy+=n.xy*r/res*2.*a.w;gl_Position=a;}",
      H1 + "varying vec2 q;varying vec3 k;uniform float time;void main(){float d=length(q);float a=pow(max(0.,1.-d),2.6)*(.8+.25*sin(time*2.+k.z*20.));vec3 c=k.x>.5?vec3(1.,.55,.2):vec3(1.,.8,.5);if(k.x>.5){float r=fract(time*.5);a+=smoothstep(.07,0.,abs(d-r))*(1.-r)*.6;}gl_FragColor=vec4(c*a,0.);}"],
    beam: ["attribute vec4 p;uniform vec2 res;varying vec2 k;void main(){k=p.zw;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}", H1 + "varying vec2 k;uniform float time,power,hot,len;void main(){float s=1.-abs(k.y);float core=smoothstep(.72,1.,s),g=s*s*s;float q=fract(k.x*len/170.-time*.75);float pl=smoothstep(.55,1.,q)*smoothstep(1.,.97,q);float w=.6+.4*sin(k.x*len*.06-time*5.+sin(k.x*9.+time));vec3 c=vec3(1.,.5,.2)*g*(.34+hot*.4)*w+vec3(1.,.82,.5)*core*(.55+hot*.4)+vec3(1.,.93,.75)*pl*(core*1.2+g*.5);gl_FragColor=vec4(c*power*smoothstep(0.,.06,k.x),0.);}"],
    rim: ["attribute vec3 p,n;uniform mat4 vp;uniform mat3 rot;uniform float k;varying vec3 vn,w;void main(){w=rot*p*k;vn=rot*n;gl_Position=vp*vec4(w,1.);}", H1 + "varying vec3 vn,w;uniform vec3 eye;uniform float sweep,open;" + ENV + GLOSS +
      "void main(){vec3 N=normalize(vn),V=normalize(eye-w);vec3 c=gloss(vec3(.0,.03,.86),N,V,1.)+vec3(1.,.6,.25)*open*.1;gl_FragColor=vec4(min(c,vec3(1.2)),1.);}"],
    face: ["attribute vec3 p,n;uniform mat4 vp;uniform mat3 rot;uniform float k;varying vec3 w,lv;varying vec2 q;uniform vec3 eye;void main(){w=rot*p*k;q=p.xy;vec3 v=eye-w;lv=vec3(dot(v,rot[0]),dot(v,rot[1]),dot(v,rot[2]));gl_Position=vp*vec4(w,1.);}",
      // نشان برجسته: شکل و رنگ از خود فایل نشان است؛ نقشهٔ برجستگی (relief: نرمال در rg، بلندی در b) گردی و ضخامت را می‌سازد و ink رنگ هر جزء را
      H1 + "varying vec3 w,lv;varying vec2 q;uniform mat3 rot;uniform vec3 eye;uniform sampler2D relief,ink;uniform float sweep,time,open;" + ENV + GLOSS +
      "vec2 U(vec2 a){return vec2(a.x,-a.y)*.46860+.5;}float ht(vec2 a){return texture2D(relief,U(a),-.7).b;}" +
      "void main(){vec3 v=normalize(lv);vec2 o=v.xy/max(v.z,.35)*.082;" +
      // پرتو از بالاترین لایه پایین می‌آید تا به سطح برجسته برسد
      "float t=1.,pt=1.,ph=0.,h=0.;vec2 a=q+o,pa=a;for(int i=0;i<" + STEPS + ";i++){t=1.-float(i)/" + (STEPS - 1) + ".;a=q+o*t;h=ht(a);if(h>=t)break;pt=t;pa=a;ph=h;}" +
      "float d1=h-t,d0=pt-ph,m=clamp(d0/max(d0+d1,.0001),0.,1.);vec2 hit=h>=t&&t>.001?mix(pa,a,m):q;vec4 f=texture2D(relief,U(hit),-.6);float k=smoothstep(.1,.3,f.b);" +
      "vec2 g=(f.rg*255.-128.)/127.;vec3 N=normalize(rot*vec3(g,sqrt(max(.05,1.-dot(g,g))))),V=normalize(eye-w);vec3 base=texture2D(ink,U(hit),-.6).rgb;" +
      "float red=smoothstep(.5,.9,base.r),soft=texture2D(relief,U(q+vec2(-.02,.03)),3.4).b,occ=texture2D(relief,U(q),2.6).b;" +
      "float bend=smoothstep(.06,.5,length(g)),dark=1.-max(base.r,base.b);vec3 c=gloss(base,N,V,mix(.14,.9,bend)*mix(1.,.5,dark))+vec3(1.,.22,.03)*red*step(length(hit),.95)*(.1+.07*sin(time*3.+q.y*14.)+.05*sin(time*7.3+q.x*9.)+open*.16);" +
      "vec3 F=normalize(rot*vec3(0.,0.,1.));float d=max(dot(F,KEY),0.);vec3 pl=vec3(.95,.96,.985)*(.72+.27*d)*(1.-soft*.42)*(1.-occ*.16)+env(reflect(-V,F))*.05;" +
      "c=mix(pl,c,k);float r=length(q);c*=mix(.55,1.,smoothstep(1.05,1.0,r));gl_FragColor=vec4(min(c,vec3(1.15)),1.);}"],
    orbit: ["attribute vec3 p,n,c;uniform mat4 vp;uniform mat3 rot;uniform float k;varying vec3 vn,w;varying float t;void main(){w=rot*(normalize(vec3(p.xy,.0001))*k+(p-normalize(vec3(p.xy,.0001))));vn=rot*n;t=c.x;gl_Position=vp*vec4(w,1.);}", H1 + "varying vec3 vn,w;varying float t;uniform float time,sp,alpha;void main(){float q=fract(t-time*sp);float h=pow(q,14.)+pow(fract(q+.5),22.)*.6;vec3 c=vec3(.85,.56,.24)*(.28+.5*max(vn.y,0.))+vec3(1.,.86,.55)*h*2.;gl_FragColor=vec4(c*alpha*smoothstep(1.1,1.2,length(w.xy)),0.);}"],
    mote: ["attribute vec3 p;uniform mat4 vp;uniform float time,px,top,wave;varying float a;void main(){float h=fract(p.y+time*(.03+.05*p.z));float an=p.x*6.283+h*2.6+time*.05;float r=mix(8.5*sqrt(fract(p.x*7.3+p.y*3.1)),1.2,smoothstep(0.,1.,h));vec3 w=vec3(cos(an)*r,h*top*1.15,sin(an)*r*.85);a=sin(h*3.1416)*(.4+.6*sin(time*2.+p.x*40.)*.5+.3)*smoothstep(2.,9.,wave);gl_Position=vp*vec4(w,1.);gl_PointSize=px*(.45+p.z);}", "precision mediump float;varying float a;void main(){float k=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(vec3(1.,.74,.36)*k*k*a,0.);}"],
    spot: ["attribute vec3 p;uniform vec2 at,size;varying vec2 q;void main(){q=p.xy;gl_Position=vec4(at+p.xy*size,0.,1.);}", H1 + "varying vec2 q;uniform vec3 tint;uniform float hole;void main(){float d=length(q);float a=hole>0.?smoothstep(.09,0.,abs(d-.88))*.9+smoothstep(.5,0.,abs(d-.6))*.12:pow(max(0.,1.-d),2.4);gl_FragColor=vec4(tint*a,0.);}"],
    blur: [VQ, "precision mediump float;varying vec2 uv;uniform sampler2D tex;uniform vec2 dir;uniform float cut;vec3 g(vec2 o){vec3 c=texture2D(tex,uv+o).rgb;if(cut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,1.,l);}return c;}" +
      "void main(){vec3 c=g(vec2(0.))*.2;c+=(g(dir*1.35)+g(-dir*1.35))*.18;c+=(g(dir*3.2)+g(-dir*3.2))*.12;c+=(g(dir*5.2)+g(-dir*5.2))*.07;c+=(g(dir*7.2)+g(-dir*7.2))*.03;gl_FragColor=vec4(c,1.);}"],
    comp: [VQ, "precision mediump float;varying vec2 uv;uniform sampler2D tex,tex2;uniform float amt;void main(){gl_FragColor=vec4((texture2D(tex,uv).rgb*.4+texture2D(tex2,uv).rgb*.55)*amt,0.);}"]
  };
  var prog = {}, bufs = {}, cur = null;
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  function setup() {
    gl.getExtension("OES_standard_derivatives"); var k, made = {};
    for (k in P) { var pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, P[k][0])); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, P[k][1])); ["p", "n", "c", "e"].forEach(function (a, i) { gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr); made[k] = pr; } // همه با هم لینک می‌شوند (کامپایل موازی)
    for (k in P) {
      var o = { p: made[k], u: {} }; if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (window.console) console.warn("intro3d", k, gl.getProgramInfoLog(o.p)); return false; }
      var n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var f = gl.getActiveUniform(o.p, i); o.u[f.name] = { l: gl.getUniformLocation(o.p, f.name), t: f.type }; } prog[k] = o;
    }
    for (k in D) { var b = gl.createBuffer(), d = new Float32Array(D[k]); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); bufs[k] = { b: b, n: d.length / 10 }; } D = null;
    var M = [], N = mobile ? 70 : 170; for (i = 0; i < N; i++) M.push(hash(i, 21), hash(i, 22), hash(i, 23)); bufs.mote = { b: gl.createBuffer(), n: N }; gl.bindBuffer(gl.ARRAY_BUFFER, bufs.mote.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M), gl.STATIC_DRAW);
    bufs.beam = { b: gl.createBuffer() }; gl.enableVertexAttribArray(0); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.03, 0.06, 0.18, 1); return true;
  }
  function use(k) { cur = prog[k]; gl.useProgram(cur.p); for (var n in common) if (cur.u[n]) set(n, common[n]); }
  function set(name, v) { var u = cur.u[name]; if (!u) return; if (u.t === gl.FLOAT) gl.uniform1f(u.l, v); else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v); else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v); else if (u.t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.l, false, v); else if (u.t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.l, false, v); else gl.uniform1i(u.l, v); }
  function mesh(k) { var b = bufs[k]; gl.bindBuffer(gl.ARRAY_BUFFER, b.b); [1, 2, 3].forEach(function (i) { gl.enableVertexAttribArray(i); }); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 40, 36); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
  function solo() { [1, 2, 3].forEach(function (i) { gl.disableVertexAttribArray(i); }); }

  var tex = null, small = [], relief = null, ink = null, W = 0, H = 0, pw = 0, ph = 0, quality = 1;
  function makeTex(w, h, fmt) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, fmt, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); return t; }
  function targets() {
    if (tex) gl.deleteTexture(tex); small.forEach(function (s) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); });
    tex = makeTex(pw, ph, gl.RGB); small = [4, 4, 14, 14].map(function (k) { var w = Math.max(2, Math.round(pw / k)), h = Math.max(2, Math.round(ph / k)), t = makeTex(w, h, gl.RGBA), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h }; });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function texture(src) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  function makeLogo() { relief = texture(art[0]); ink = texture(art[1]); }

  /* ---------- دوربین‌ها ---------- */
  // c نقطه‌ای از صحنه که باید در (sx,sy) صفحه دیده شود؛ ppu پیکسل بر واحد در همان فاصله
  function view(c, sx, sy, ppu, dist, pitch, yaw, near, far) {
    var cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), s1 = Math.sin(yaw), F = [-s1 * cp, -sp, -cy * cp], S = [cy, 0, -s1], U = [-s1 * sp, cp, -cy * sp], eye = [0, 1, 2].map(function (i) { return c[i] - F[i] * dist; });
    var Fy = ppu * 2 * dist / H, A = Fy * H / W, ox = sx / W * 2 - 1, oy = 1 - sy / H * 2, p = (far + near) / (near - far), q = 2 * far * near / (near - far), m = new Float32Array(16);
    var dot = function (a) { return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, w = [F[0], F[1], F[2], -dot(F)], i; for (i = 0; i < 4; i++) { var si = i < 3 ? S[i] : -dot(S), ui = i < 3 ? U[i] : -dot(U); m[i * 4] = A * si + ox * w[i]; m[i * 4 + 1] = Fy * ui + oy * w[i]; m[i * 4 + 2] = -p * w[i] + (i === 3 ? q : 0); m[i * 4 + 3] = w[i]; }
    return { m: m, eye: eye };
  }
  function project(m, p) { var w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * W, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * H]; }
  function rot(y, x) { var a = Math.cos(y), b = Math.sin(y), c = Math.cos(x), d = Math.sin(x); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; } // Rx*Ry

  /* ---------- برچسب‌ها ---------- */
  function tag(cls, text) { var e = document.createElement("span"); e.className = "intro__tag " + cls; e.setAttribute("aria-hidden", "true"); e.textContent = text; intro.insertBefore(e, scene); return e; }
  var tagIlam = null, tagGulf = null;

  /* ---------- رسم ---------- */
  var risen = false, clock = 0, openT = 0, opened = 0, hot = [0, 0, 0, 0], hover = -1, mx = 0, my = 0, tx = 0, ty = 0, common = {}, flash = 0;
  function draw() {
    var b = btn.getBoundingClientRect(), hx = b.left + b.width / 2, hy = b.top + b.height / 2, R = b.width / 2 || 100, nar = W < 760;
    // سفر دوربین: از نزدیک ایلام تا نمای کامل ایران
    var fly = smooth(0.2, 3.9, clock), wave = clock < 0.7 ? 0 : Math.pow(clock - 0.7, 1.55) * 2.6, born = back((clock - 1.9) / 1.5), vis = smooth(1.9, 2.3, clock), op = opened, go = openT ? smooth(0, 1.9, clock - openT) : 0;
    var ppu = (nar ? Math.min(W * 1.24, H * 0.62) : Math.min(W * 0.62, H * 1.02)) / 16.4 * (1 + 0.22 * go), pitch = lerp(0.42, nar ? 0.98 : 0.74, fly) - op * 0.07 + my * 0.05, yaw = lerp(0.55, 0, fly) + mx * 0.11 + Math.sin(clock * 0.17) * 0.035;
    var drop = nar ? H * 0.43 : H * 0.335, top = drop / (ppu * Math.cos(pitch)), c = [lerp(HOME[0], HOME[0] * 0.16 * go, fly), lerp(0.4, top, fly), lerp(HOME[1], 0, fly)], zoom = lerp(3.1, 1, fly);
    var cam = view(c, hx, lerp(H * 0.52, hy, fly), ppu * zoom, 26, pitch, yaw, 3, 120);
    common = { vp: cam.m, time: clock, wave: wave, open: op + flash * 0.6, home: HOME, lift: op * 0.8 + 0.25 * Math.sin(clock * 1.6), res: [W, H], top: top, ppu: ppu * zoom, hub: [hx / W, 1 - hy / H], grow: smooth(2.1, 4.4, clock), tex: 0, relief: 0, ink: 1 };
    gl.viewport(0, 0, pw, ph); gl.activeTexture(gl.TEXTURE0); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use("cols"); mesh("cols");
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.BLEND);
    gl.depthFunc(gl.LEQUAL); use("bg"); mesh("full"); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); use("sea"); mesh("sea"); gl.depthMask(true);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use("land"); mesh("land"); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
    use("arcs"); set("wpx", nar ? 1.6 : 2.4); mesh("arcs"); use("nodes"); gl.disable(gl.DEPTH_TEST); mesh("nodes"); gl.enable(gl.DEPTH_TEST);
    solo(); use("mote"); set("px", (nar ? 6 : 9) * pw / W); gl.bindBuffer(gl.ARRAY_BUFFER, bufs.mote.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.POINTS, 0, bufs.mote.n);

    // نشان: از نور ایلام بالا می‌آید و روبه‌روی بیننده می‌ایستد
    var s0 = project(cam.m, [HOME[0], 0.3, HOME[1]]), k = clamp((clock - 1.9) / 1.5, 0, 1), e = smooth(0, 1, k), ex = lerp(s0[0], hx, e), ey = lerp(s0[1], hy, e) - Math.sin(e * Math.PI) * H * 0.08, size = Math.max(0.02, born) * (1 + flash * 0.07), RR = R * size;
    var off = intro.classList.contains("is-leaving"); if (off) { var pl = img.parentNode.getBoundingClientRect(); ex = pl.left + pl.width / 2; ey = pl.top + pl.height / 2; RR = pl.width / 2; } // هاله همراه نشانی که به سربرگ می‌رود
    var ny = lerp(-0.95, 0, smooth(0, 1, (clock - 2) / 1.7)) + (Math.sin(clock * 0.62) * 0.2 + mx * 0.3) * smooth(3, 4.4, clock), nx = -0.03 + Math.sin(clock * 0.47 + 1) * 0.07 + my * 0.16, sweep = 2.4 - ((clock * 0.42) % 4.4);
    gl.disable(gl.DEPTH_TEST);
    if (vis > 0) {
      use("spot"); set("hole", 0); set("at", [ex / W * 2 - 1, 1 - ey / H * 2]); var g = RR * 2.7; set("size", [g / W * 2, g / H * 2]); var q = (0.3 + op * 0.5 + flash * 0.5) * vis; set("tint", [q, q * 0.6, q * 0.3]); mesh("full");
      beams(hx, hy, R);
      if (flash > 0.01) { use("spot"); set("hole", 1); g = R * (1.1 + (1 - flash) * 5); set("at", [hx / W * 2 - 1, 1 - hy / H * 2]); set("size", [g / W * 2, g / H * 2]); set("tint", [flash, flash * 0.75, flash * 0.4]); mesh("full"); }
    }
    if (vis > 0 && !off) {
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
      var mc = view([0, 0, 0], ex, ey, RR / 1.06, 7.5, 0, 0, 3, 14); common.vp = mc.m; common.eye = mc.eye; common.sweep = sweep; common.rot = rot(ny, nx); common.k = 1;
      use("rim"); mesh("rim"); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ink); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, relief); use("face"); mesh("face");
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); var oa = smooth(3, 4.2, clock);
      if (oa > 0) [[1.24, 0.5, 1.12, 0.09], [1.36, -0.75, 0.95, -0.07], [1.5, 0.15, 1.32, 0.055]].forEach(function (o, i) { common.rot = rot(o[1] + Math.sin(clock * (0.3 + i * 0.07) + i) * 0.35 + mx * 0.3, o[2] + Math.cos(clock * 0.26 + i * 2) * 0.14); use("orbit"); set("k", o[0] * (1 + flash * 0.25) * lerp(0.8, 1, oa)); set("sp", o[3]); set("alpha", oa); mesh("orbit"); });
      gl.disable(gl.DEPTH_TEST);
    }
    gl.depthMask(true);
    // درخشش
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, pw, ph); gl.disable(gl.BLEND);
    pass(tex, small[1], [1 / small[0].w, 0], 0.82); pass(small[1].t, small[0], [0, 1 / small[0].h], 0); pass(small[0].t, small[3], [1 / small[2].w, 0], 0); pass(small[3].t, small[2], [0, 1 / small[2].h], 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, pw, ph); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use("comp"); set("tex2", 1); set("amt", 1 + flash * 0.8);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, small[2].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, small[0].t); mesh("full"); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    var t = smooth(3.4, 4.6, clock) * (1 - op); place(tagIlam, project(cam.m, [HOME[0] - (nar ? 0.2 : 1.4), 0.3, HOME[1] + (nar ? 1.5 : -0.35)]), t); place(tagGulf, project(cam.m, [px(nar ? 5010 : 5120), -0.3, pz(nar ? 2640 : 2690)]), t * 0.75);
  }
  function place(e, p, a) { e.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px) translate(-50%,-50%)"; e.style.opacity = a.toFixed(2); }
  function pass(from, to, dir, cut) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from); use("blur"); set("dir", dir); set("cut", cut); mesh("full"); }
  // جریان نور از نشان تا جای لحظه‌ای هر کارت
  function beams(hx, hy, R) {
    if (!openT) return; solo(); use("beam"); gl.bindBuffer(gl.ARRAY_BUFFER, bufs.beam.b); var n = 30;
    nodes.forEach(function (el, i) {
      var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - hx, dy = y - hy, L = Math.hypot(dx, dy); if (L < R * 1.15) return;
      var a = [hx + dx / L * R * 0.95, hy + dy / L * R * 0.95], bend = Math.sin(clock * 0.8 + i * 1.6) * 10 + (dy < 0 ? -1 : 1) * L * 0.1, m = [(a[0] + x) / 2, (a[1] + y) / 2 + bend], w = W < 760 ? 8 : 13, d = new Float32Array((n + 1) * 8), j;
      for (j = 0; j <= n; j++) { var t = j / n, u = 1 - t, qx = u * u * a[0] + 2 * u * t * m[0] + t * t * x, qy = u * u * a[1] + 2 * u * t * m[1] + t * t * y, vx = 2 * u * (m[0] - a[0]) + 2 * t * (x - m[0]), vy = 2 * u * (m[1] - a[1]) + 2 * t * (y - m[1]), l = Math.hypot(vx, vy) || 1; d.set([qx - vy / l * w, qy + vx / l * w, t, -1, qx + vy / l * w, qy - vx / l * w, t, 1], j * 8); }
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0); set("power", opened); set("hot", hot[i]); set("len", L); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (n + 1) * 2);
    });
  }

  /* ---------- حرکت ---------- */
  function resize() {
    W = intro.clientWidth; H = intro.clientHeight; if (!W || !H || done) return;
    var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 1.6, Math.sqrt((mobile ? 8e5 : 1.6e6) / (W * H))) * quality; pw = Math.round(W * dpr); ph = Math.round(H * dpr); canvas.width = pw; canvas.height = ph; targets();
  }
  var raf = 0, last = 0, done = false, slow = 0, frames = 0, lost = false;
  function finish() { if (done) return; done = true; cancelAnimationFrame(raf); var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); [canvas, tagIlam, tagGulf].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); }); intro.classList.remove("is-3d"); }
  function loop(now) {
    if (done) return; if (intro.classList.contains("is-done")) { finish(); return; }
    raf = requestAnimationFrame(loop); if (document.hidden || lost) { last = now; return; }
    var dt = (now - last) / 1000; if (mobile && dt < 0.03) return; last = now;
    if (dt < 0.2 && ++frames > 20) { slow = slow * 0.95 + dt * 0.05; if (frames > 80 && slow > (mobile ? 0.055 : 0.045) && quality > 0.65) { quality *= 0.8; frames = 0; resize(); } }
    dt = Math.min(dt, 0.09); clock += dt;
    if (!openT && intro.classList.contains("is-open")) { openT = clock; flash = 1; if (clock < 4.5) clock = 4.5; }
    if (intro.classList.contains("is-leaving") && clock < 4.5) clock = 4.5;
    if (clock > 3.3 && !risen) { risen = true; intro.classList.add("is-risen"); } // نوشته‌ها پس از رسیدن نشان
    opened += ((openT ? 1 : 0) - opened) * (1 - Math.exp(-dt * 3)); flash *= Math.exp(-dt * 2.1); mx += (tx - mx) * (1 - Math.exp(-dt * 3)); my += (ty - my) * (1 - Math.exp(-dt * 3));
    for (var i = 0; i < 4; i++) hot[i] += ((hover === i ? 1 : 0) - hot[i]) * (1 - Math.exp(-dt * 7));
    draw();
  }
  function begin() {
    if (done || intro.classList.contains("is-done") || intro.classList.contains("is-leaving")) return;
    if (!setup()) { still(); return; } makeLogo(); tagIlam = tag("intro__tag--home", "ایلام"); tagGulf = tag("intro__tag--sea", "خلیج فارس");
    intro.insertBefore(canvas, intro.firstChild); intro.classList.add("is-3d"); resize(); window.dispatchEvent(new Event("resize")); // جای بخش‌ها با اندازهٔ تازهٔ نشان دوباره حساب شود
    last = performance.now(); raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    intro.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; }, { passive: true });
    nodes.forEach(function (n, i) { function on() { hover = i; } function off() { if (hover === i) hover = -1; } n.addEventListener("pointerenter", on); n.addEventListener("pointerleave", off); n.addEventListener("focus", on); n.addEventListener("blur", off); });
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; if (!done) { done = true; cancelAnimationFrame(raf); [canvas, tagIlam, tagGulf].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); }); still(); } });
  }
  function start() { try { begin(); } finally { intro.classList.remove("is-wait"); } }
  var wait = 2, art = ["logo-ilam-relief.png", "logo-ilam-ink.png"].map(function (f) { var i = new Image(); i.onload = function () { if (!--wait) start(); }; i.src = "assets/img/" + f + "?v=1"; return i; });

})();
