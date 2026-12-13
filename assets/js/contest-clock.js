/*
 * ساعت مشترک مسابقه‌ها: زمان باقی‌مانده تا endsAt (در content.js).
 * برای آنکه ساعت نادرست دستگاه اثری نداشته باشد، اختلاف آن با ساعت سرور سایت یک بار اندازه گرفته می‌شود.
 */
(function () {
  "use strict";
  var offset = 0, subs = [];
  var K = window.ContestClock = {
    now: function () { return Date.now() + offset; },
    left: function (c) { return c && c.endsAt ? Math.max(0, Date.parse(c.endsAt) - K.now()) : Infinity; },
    ended: function (c) { return K.left(c) <= 0; },
    onSync: function (f) { subs.push(f); }
  };
  if (!/^https?:$/.test(location.protocol) || !window.fetch) return;
  var t0 = Date.now();
  fetch(location.pathname + "?t=" + t0, { method: "HEAD", cache: "no-store" }).then(function (r) {
    var d = Date.parse(r.headers.get("date") || ""), mid = (t0 + Date.now()) / 2;
    if (!d || Number(r.headers.get("age")) > 0) return;
    var o = d + 500 - mid;
    if (Math.abs(o) > 3000) { offset = o; subs.forEach(function (f) { f(); }); }
  }).catch(function () { /* ساعت دستگاه ملاک می‌ماند */ });
})();
