/* آزمونک آموزشی ایمنی (بدون ثبت نتیجه؛ فقط برای یادگیری) */
(function () {
  "use strict";
  var U = window.UI;
  var Q = [
    { t: "برای پیدا کردن نشتی سیلندر گاز، می‌توان با فندک اطراف شیر را بررسی کرد.", a: false,
      why: "نادرست. نشتی را فقط با کف صابون بررسی کنید؛ هر شعله‌ای ممکن است باعث انفجار شود." },
    { t: "شعلهٔ زرد یا نارنجی بخاری نشانهٔ سوختن ناقص و تولید منوکسید کربن است.", a: true,
      why: "درست. شعلهٔ سالم آبی است. اگر شعله زرد است، بخاری را خاموش کنید و آن را بازبینی کنید." },
    { t: "روشن گذاشتن اجاق گاز برای گرم کردن اتاق هنگام خواب بی‌خطر است.", a: false,
      why: "نادرست. وسایل بدون دودکش منوکسید کربن را در اتاق جمع می‌کنند و می‌توانند کشنده باشند." },
    { t: "گاز منوکسید کربن بی‌رنگ و بی‌بوست.", a: true,
      why: "درست. به همین دلیل بدون نشانه‌ای قابل‌حس خطرناک است؛ تهویه و دودکش سالم مهم‌ترین پیشگیری است." },
    { t: "اگر بوی گاز آمد، اول چراغ را روشن کنید تا محل نشتی را پیدا کنید.", a: false,
      why: "نادرست. هیچ کلید برقی را روشن یا خاموش نکنید؛ جرقهٔ کلید می‌تواند گاز را مشتعل کند." },
    { t: "سیلندر گاز مایع باید همیشه به‌صورت عمودی قرار گیرد.", a: true,
      why: "درست. سیلندر خوابیده ممکن است گاز مایع را به شیلنگ و وسیله برساند و خطر ایجاد کند." }
  ];
  var box = document.getElementById("check"), scoreEl = document.getElementById("check-score"), reset = document.getElementById("check-reset");
  var answered = 0, right = 0;

  function fa(n) { return String(n).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }); }

  function render() {
    box.innerHTML = ""; answered = 0; right = 0;
    scoreEl.hidden = true; reset.hidden = true;
    Q.forEach(function (q, i) {
      var card = U.el("div", { "class": "check__q" });
      card.appendChild(U.el("h4", null, fa(i + 1) + ". " + q.t));
      var opts = U.el("div", { "class": "check__opts" });
      var why = U.el("p", { "class": "check__why" }); why.hidden = true;
      [[true, "درست"], [false, "نادرست"]].forEach(function (o) {
        var b = U.el("button", { "class": "check__opt", type: "button" }, o[1]);
        b.addEventListener("click", function () {
          Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
          var ok = o[0] === q.a;
          b.classList.add(ok ? "is-right" : "is-wrong");
          if (!ok) Array.prototype.forEach.call(opts.children, function (x, k) { if ((k === 0) === q.a) x.classList.add("is-right"); });
          why.textContent = q.why; why.hidden = false;
          answered++; if (ok) right++;
          if (answered === Q.length) {
            scoreEl.textContent = "پاسخ درست: " + fa(right) + " از " + fa(Q.length) + (right === Q.length ? " — عالی! 👏" : " — توضیح‌ها را دوباره مرور کنید.");
            scoreEl.hidden = false; reset.hidden = false;
          }
        });
        opts.appendChild(b);
      });
      card.appendChild(opts); card.appendChild(why);
      box.appendChild(card);
    });
  }
  reset.addEventListener("click", render);
  render();
})();
