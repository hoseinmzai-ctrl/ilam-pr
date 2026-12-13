/*
 * زمان‌سنج رسمی مسابقه: روز، ساعت، دقیقه و ثانیهٔ باقی‌مانده و تاریخ پایان مهلت (از endsAt در content.js، به وقت ایران).
 */
(function () {
  "use strict";
  var K = window.ContestClock; if (!K) return;
  function fa(n, w) { n = String(n); while (n.length < (w || 1)) n = "0" + n; return n.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }

  function deadline(iso) {
    try {
      var d = new Date(iso), part = function (o) { o.timeZone = "Asia/Tehran"; return new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-arabext", o); }, p = {};
      part({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).formatToParts(d).forEach(function (q) { p[q.type] = q.value; });
      return p.weekday + " " + p.day + " " + p.month + " " + p.year + "، ساعت " + part({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
    } catch (e) { return ""; }
  }

  window.ContestTimer = { mount: function (host, contest, onEnd) {
    var box = el("div", "ctimer"), cap = el("div", "ctimer__cap", "زمان باقی‌مانده تا پایان مهلت شرکت"), row = el("div", "ctimer__row"), sr = el("span", "ctimer__sr"), shown = -1, iv = 0;
    row.setAttribute("aria-hidden", "true");
    var cells = ["روز", "ساعت", "دقیقه", "ثانیه"].map(function (n) { var c = el("div", "ctimer__cell"), b = el("b"); c.appendChild(b); c.appendChild(el("span", "", n)); row.appendChild(c); return b; });
    box.appendChild(cap); box.appendChild(row); box.appendChild(sr);
    var when = deadline(contest.endsAt);
    if (when) { var f = el("div", "ctimer__end", "پایان مهلت: "); f.appendChild(el("b", "", when)); box.appendChild(f); }
    host.appendChild(box);

    function tick() {
      var s = Math.ceil(K.left(contest) / 1000); if (s === shown) return; shown = s;
      var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      v.forEach(function (n, i) { var t = fa(n, 2); if (cells[i].textContent !== t) cells[i].textContent = t; });
      var text = s ? fa(v[0]) + " روز و " + fa(v[1]) + " ساعت و " + fa(v[2]) + " دقیقه" : ""; if (sr.textContent !== text) sr.textContent = text;
      if (!s) { clearInterval(iv); box.classList.add("is-ended"); cap.textContent = "مهلت شرکت به پایان رسیده است"; if (onEnd) onEnd(); }
    }
    iv = setInterval(tick, 250); tick(); K.onSync(tick);
  } };
})();
