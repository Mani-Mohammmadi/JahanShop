/* ============================================================
   JahanShop - فروشگاه لوازم خانگی
   رابط کاربری فارسی و راست‌به‌چپ. بدون هیچ کتابخانه‌ای.
   صفحه بدون جاوااسکریپت هم خوانا و قابل استفاده است؛ سبد
   خرید، فیلترها و کشو روی آن سوار می‌شوند.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var RTL = document.documentElement.dir === "rtl";

  var toFa = function (v) {
    return String(v).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
  };
  // مبلغ را با ارقام و جداکننده فارسی و واحد «تومان» برمی‌گرداند.
  var money = function (n) {
    return Math.round(n).toLocaleString("fa-IR") + " تومان";
  };
  var FREE_SHIPPING = 2000000;
  var SHIP_FEE = 90000;
  var QUOTE_PHONE = "09123158196";
  var QUOTE_TEL = "+989123158196";
  var K_CART = "jahan.cart.v1";
  var K_THEME = "jahan.theme";
  var K_USER = "jahan.user.v1";

  /* ---------------- پوسته (روشن/تاریک) ---------------- */
  function initTheme() {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem(K_THEME); } catch (e) {}
    if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved);
    syncThemeIcons();

    $$("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem(K_THEME, next); } catch (e) {}
        syncThemeIcons();
      });
    });
  }

  function syncThemeIcons() {
    var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    $$("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", current === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تاریک");
      $$("[data-theme-icon]", btn).forEach(function (ic) {
        ic.classList.toggle("is-hidden", ic.getAttribute("data-theme-icon") !== current);
      });
    });
  }

  /* ---------------- سبد خرید ---------------- */
  var Cart = {
    items: [],
    load: function () {
      try { this.items = JSON.parse(localStorage.getItem(K_CART)) || []; } catch (e) { this.items = []; }
    },
    save: function () {
      try { localStorage.setItem(K_CART, JSON.stringify(this.items)); } catch (e) {}
    },
    find: function (id, variant) {
      return this.items.find(function (i) { return i.id === id && (i.variant || "") === (variant || ""); });
    },
    add: function (p) {
      var line = this.find(p.id, p.variant);
      if (line) line.qty += p.qty || 1;
      else this.items.push({ id: p.id, name: p.name, price: p.price, img: p.img, variant: p.variant || "", qty: p.qty || 1 });
      this.save(); renderCart(); popBadge();
    },
    setQty: function (id, variant, qty) {
      var line = this.find(id, variant);
      if (!line) return;
      line.qty = Math.max(0, qty);
      if (line.qty === 0) this.items = this.items.filter(function (i) { return i !== line; });
      this.save(); renderCart();
    },
    remove: function (id, variant) {
      this.items = this.items.filter(function (i) { return !(i.id === id && (i.variant || "") === (variant || "")); });
      this.save(); renderCart();
    },
    count: function () { return this.items.reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (n, i) { return n + i.qty * i.price; }, 0); }
  };

  var els = {};

  function buildCartShell() {
    var scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.setAttribute("data-scrim", "");
    scrim.hidden = false;

    var cart = document.createElement("aside");
    cart.className = "cart";
    cart.setAttribute("data-cart-drawer", "");
    cart.setAttribute("role", "dialog");
    cart.setAttribute("aria-modal", "true");
    cart.setAttribute("aria-label", "سبد خرید");
    cart.innerHTML =
      '<div class="cart__top">' +
        '<p class="cart__title">سبد خرید <span data-cart-count-label></span></p>' +
        '<button class="icon-btn" type="button" data-cart-close aria-label="بستن سبد خرید">' +
          '<svg class="ic" aria-hidden="true"><use href="#i-close"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="cart__body" data-cart-body></div>' +
      '<div class="cart__foot" data-cart-foot hidden></div>';

    var toasts = document.createElement("div");
    toasts.className = "toasts";
    toasts.setAttribute("role", "status");
    toasts.setAttribute("aria-live", "polite");

    document.body.appendChild(scrim);
    document.body.appendChild(cart);
    document.body.appendChild(toasts);

    var quote = document.createElement("div");
    quote.className = "pquote";
    quote.setAttribute("data-quote-modal", "");
    quote.hidden = true;
    quote.innerHTML =
      '<div class="pquote__scrim" data-quote-close></div>' +
      '<div class="pquote__panel" role="dialog" aria-modal="true" aria-labelledby="quoteTitle">' +
        '<button class="icon-btn pquote__x" type="button" data-quote-close aria-label="بستن استعلام قیمت">' +
          '<svg class="ic" aria-hidden="true"><use href="#i-close"/></svg>' +
        '</button>' +
        '<span class="pquote__icon" aria-hidden="true"><svg class="ic ic--lg"><use href="#i-phone"/></svg></span>' +
        '<h2 id="quoteTitle">استعلام قیمت</h2>' +
        '<p class="pquote__lead">برای اعلام قیمت نهایی و ثبت سفارش، با شمارهٔ زیر تماس بگیرید.</p>' +
        '<a class="pquote__phone" href="tel:' + QUOTE_TEL + '" dir="ltr" aria-label="تماس با شمارهٔ ' + QUOTE_PHONE + '">' + QUOTE_PHONE + '</a>' +
        '<p class="pquote__meta" data-quote-summary></p>' +
        '<div class="pquote__actions">' +
          '<a class="btn btn--primary btn--block" href="tel:' + QUOTE_TEL + '">' +
            '<svg class="ic ic--sm" aria-hidden="true"><use href="#i-phone"/></svg> تماس برای استعلام قیمت' +
          '</a>' +
          '<button class="btn btn--ghost btn--block" type="button" data-quote-copy>کپی شمارهٔ تماس</button>' +
        '</div>' +
        '<p class="pquote__hint">شنبه تا پنجشنبه، ۹ تا ۱۸</p>' +
      '</div>';
    document.body.appendChild(quote);

    var account = document.createElement("div");
    account.className = "acct";
    account.setAttribute("data-account-modal", "");
    account.hidden = true;
    account.innerHTML =
      '<div class="acct__scrim" data-account-close></div>' +
      '<div class="acct__panel" role="dialog" aria-modal="true" aria-labelledby="acctTitle">' +
        '<button class="icon-btn acct__x" type="button" data-account-close aria-label="بستن حساب کاربری">' +
          '<svg class="ic" aria-hidden="true"><use href="#i-close"/></svg>' +
        '</button>' +
        '<span class="acct__icon" aria-hidden="true"><svg class="ic ic--lg"><use href="#i-user"/></svg></span>' +
        '<div data-account-form-wrap>' +
          '<h2 id="acctTitle">ورود یا ثبت‌نام</h2>' +
          '<p class="acct__lead">فقط نام و شماره موبایل؛ بدون رمز عبور.</p>' +
          '<form class="acct__form" data-account-form novalidate>' +
            '<label class="acct__field"><span>نام</span>' +
              '<input type="text" name="name" autocomplete="name" maxlength="80" placeholder="مثلاً سارا محمدی">' +
            '</label>' +
            '<label class="acct__field"><span>شماره موبایل</span>' +
              '<input type="tel" name="phone" dir="ltr" inputmode="numeric" autocomplete="tel" maxlength="15" placeholder="09121234567">' +
            '</label>' +
            '<p class="acct__error" data-account-error role="alert" hidden></p>' +
            '<button class="btn btn--primary btn--block" type="submit" data-account-submit>ورود / ثبت‌نام</button>' +
          '</form>' +
          '<p class="acct__hint">اگر شماره جدید باشد حساب ساخته می‌شود؛ در غیر این صورت وارد حساب قبلی می‌شوید.</p>' +
        '</div>' +
        '<div data-account-profile hidden>' +
          '<h2>حساب کاربری</h2>' +
          '<p class="acct__hello">سلام، <b data-account-name></b>!</p>' +
          '<p class="acct__phone" dir="ltr" data-account-phone></p>' +
          '<div class="acct__actions">' +
            '<button class="btn btn--ghost btn--block" type="button" data-account-logout>خروج از حساب</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(account);

    els.scrim = scrim;
    els.cart = cart;
    els.body = $("[data-cart-body]", cart);
    els.foot = $("[data-cart-foot]", cart);
    els.countLabel = $("[data-cart-count-label]", cart);
    els.toasts = toasts;
    els.quote = quote;
    els.account = account;

    scrim.addEventListener("click", closePanels);
    $("[data-cart-close]", cart).addEventListener("click", closePanels);

    $$("[data-quote-close]", quote).forEach(function (b) { b.addEventListener("click", closeQuote); });
    var copyBtn = $("[data-quote-copy]", quote);
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var done = function () { toast("شمارهٔ تماس کپی شد: " + QUOTE_PHONE, "i-check"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(QUOTE_PHONE).then(done, fallbackCopy);
        } else {
          fallbackCopy();
        }
        function fallbackCopy() {
          var ta = document.createElement("textarea");
          ta.value = QUOTE_PHONE;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); } catch (e) { toast("کپی نشد؛ شماره را دستی وارد کنید.", "i-info"); }
          ta.remove();
        }
      });
    }

    $$("[data-account-close]", account).forEach(function (b) { b.addEventListener("click", closeAccount); });
    $("[data-account-form]", account).addEventListener("submit", submitAccount);
    $("[data-account-logout]", account).addEventListener("click", function () {
      clearUser();
      closeAccount();
      toast("از حساب خارج شدید.", "i-check");
    });
  }

  function openQuote() {
    if (!els.quote) return;
    closePanels();
    var summary = $("[data-quote-summary]", els.quote);
    if (summary) {
      summary.textContent = "سبد خرید شما: " + toFa(Cart.count()) + " کالا، مبلغ تخمینی " + money(Cart.subtotal());
    }
    els.quote.hidden = false;
    document.body.classList.add("is-locked");
    var phone = $(".pquote__phone", els.quote);
    if (phone) phone.focus();
  }

  function closeQuote() {
    if (!els.quote || els.quote.hidden) return;
    els.quote.hidden = true;
    document.body.classList.remove("is-locked");
  }

  /* ---------------- حساب کاربری (نام + موبایل) ---------------- */
  function readUser() {
    try { return JSON.parse(localStorage.getItem(K_USER)) || null; } catch (e) { return null; }
  }

  function saveUser(user) {
    try { localStorage.setItem(K_USER, JSON.stringify(user)); } catch (e) {}
  }

  function clearUser() {
    try { localStorage.removeItem(K_USER); } catch (e) {}
  }

  function syncAccountUI() {
    var user = readUser();
    $$("[data-account-open]").forEach(function (btn) {
      if (btn.hasAttribute("data-account-label")) {
        btn.textContent = user ? "حساب من (" + user.name + ")" : "ورود / ثبت‌نام";
      } else {
        btn.setAttribute("aria-label", user ? "حساب کاربری " + user.name : "ورود یا ثبت‌نام");
      }
      var dot = $("[data-account-dot]", btn);
      if (dot) dot.hidden = !user;
    });
  }

  function openAccount() {
    if (!els.account) return;
    closePanels();
    var user = readUser();
    var formWrap = $("[data-account-form-wrap]", els.account);
    var profile = $("[data-account-profile]", els.account);
    var errEl = $("[data-account-error]", els.account);
    var form = $("[data-account-form]", els.account);

    errEl.hidden = true;
    formWrap.hidden = !!user;
    profile.hidden = !user;

    if (user) {
      $("[data-account-name]", els.account).textContent = user.name;
      $("[data-account-phone]", els.account).textContent = user.phone;
    } else {
      form.reset();
    }

    els.account.hidden = false;
    document.body.classList.add("is-locked");
    var focusEl = user ? $("[data-account-logout]", els.account) : $("[name=name]", form);
    if (focusEl) focusEl.focus();
  }

  function closeAccount() {
    if (!els.account || els.account.hidden) return;
    els.account.hidden = true;
    document.body.classList.remove("is-locked");
  }

  function normalizePhone(raw) {
    var digits = String(raw || "").replace(/[۰-۹]/g, function (d) {
      return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    }).replace(/[٠-٩]/g, function (d) {
      return String("٠١٢٣٤٥٦٧٨٩".indexOf(d));
    }).replace(/[^0-9]/g, "");
    if (digits.indexOf("0098") === 0 && digits.length === 14) digits = "0" + digits.slice(4);
    else if (digits.indexOf("98") === 0 && digits.length === 12) digits = "0" + digits.slice(2);
    else if (digits.charAt(0) === "9" && digits.length === 10) digits = "0" + digits;
    return digits;
  }

  async function submitAccount(ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    var errEl = $("[data-account-error]", els.account);
    var btn = $("[data-account-submit]", els.account);
    var name = form.name.value.trim();
    var phone = normalizePhone(form.phone.value);

    errEl.hidden = true;
    if (name.length < 2) {
      errEl.textContent = "نام را وارد کنید (حداقل ۲ حرف).";
      errEl.hidden = false;
      form.name.focus();
      return;
    }
    if (!/^09\d{9}$/.test(phone)) {
      errEl.textContent = "شماره موبایل معتبر وارد کنید؛ مثلاً 09121234567.";
      errEl.hidden = false;
      form.phone.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = "در حال ورود…";
    try {
      var res = await fetch("/api/users/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, phone: phone })
      });
      var data = null;
      try { data = await res.json(); } catch (e) {}

      if (!res.ok) {
        var msg = "خطایی رخ داد. دوباره تلاش کنید.";
        if (data && data.errors) {
          var parts = [];
          Object.keys(data.errors).forEach(function (k) {
            (data.errors[k] || []).forEach(function (m) { parts.push(m); });
          });
          if (parts.length) msg = parts.join(" ");
        } else if (data && data.message) {
          msg = data.message;
        }
        throw new Error(msg);
      }

      saveUser({ token: data.token, id: data.user.id, name: data.user.name, phone: data.user.phone });
      syncAccountUI();
      closeAccount();
      toast("خوش آمدید، " + data.user.name + "!", "i-check");
    } catch (e) {
      errEl.textContent = e && e.message && e.message !== "Failed to fetch"
        ? e.message
        : "ارتباط با سرور برقرار نشد. مطمئن شوید سایت از طریق بک‌اند باز شده است.";
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = "ورود / ثبت‌نام";
    }
  }

  function initAccount() {
    syncAccountUI();
    $$("[data-account-open]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); openAccount(); });
    });
  }

  function renderCart() {
    if (!els.body) return;
    var n = Cart.count();
    els.countLabel.textContent = n ? "(" + toFa(n) + ")" : "";

    $$("[data-cart-count]").forEach(function (b) {
      b.textContent = n > 99 ? "۹۹+" : toFa(n);
      b.classList.toggle("is-empty", n === 0);
    });

    if (!Cart.items.length) {
      els.body.innerHTML =
        '<div class="empty">' +
          '<span class="empty__ic"><svg class="ic ic--lg" aria-hidden="true"><use href="#i-bag"/></svg></span>' +
          '<h3>سبد خرید شما خالی است</h3>' +
          '<p>جاروبرقی، لوازم آشپزخانه و شست‌وشو، و قطعات مصرفی را که دستگاه‌ها را سرپا نگه می‌دارند مرور کنید.</p>' +
          '<a class="btn btn--primary" href="shop.html" data-cart-close-link>شروع خرید</a>' +
        '</div>';
      els.foot.hidden = true;
      var link = $("[data-cart-close-link]", els.body);
      if (link) link.addEventListener("click", closePanels);
      return;
    }

    els.foot.hidden = false;
    els.body.innerHTML = Cart.items.map(function (i) {
      return (
        '<div class="citem">' +
          '<div class="citem__media"><img src="' + i.img + '" alt="" width="60" height="60" loading="lazy"></div>' +
          '<div class="citem__info">' +
            '<p class="citem__name">' + i.name + (i.variant ? '<span style="color:var(--muted);font-weight:500"> &middot; ' + i.variant + "</span>" : "") + "</p>" +
            '<div class="citem__row">' +
              '<div class="qty">' +
                '<button type="button" data-dec aria-label="کاهش تعداد ' + i.name + '"><svg class="ic ic--sm" aria-hidden="true"><use href="#i-minus"/></svg></button>' +
                '<span>' + toFa(i.qty) + "</span>" +
                '<button type="button" data-inc aria-label="افزایش تعداد ' + i.name + '"><svg class="ic ic--sm" aria-hidden="true"><use href="#i-plus"/></svg></button>' +
              "</div>" +
              '<span class="citem__price">' + money(i.price * i.qty) + "</span>" +
            "</div>" +
            '<button type="button" class="citem__rm" data-rm>حذف</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    var sub = Cart.subtotal();
    var remaining = Math.max(0, FREE_SHIPPING - sub);
    els.foot.innerHTML =
      '<div class="cart__rows">' +
        "<div><span>جمع کالاها</span><span>" + money(sub) + "</span></div>" +
        "<div><span>هزینه ارسال</span><span>" + (remaining === 0 ? "رایگان" : money(SHIP_FEE)) + "</span></div>" +
        '<div class="total"><span>مبلغ تخمینی</span><span>' + money(sub + (remaining === 0 ? 0 : SHIP_FEE)) + "</span></div>" +
      "</div>" +
      '<button class="btn btn--primary btn--block" type="button" data-quote-open>' +
        '<svg class="ic ic--sm" aria-hidden="true"><use href="#i-phone"/></svg> استعلام قیمت و ثبت سفارش' +
      '</button>' +
      '<p class="cart__note">' +
        (remaining === 0 ? "ارسال رایگان برای شما فعال شد." : "برای ارسال رایگان " + money(remaining) + " دیگر اضافه کنید.") +
        " پرداخت آنلاین نداریم؛ سفارش تلفنی نهایی می‌شود." +
      "</p>";

    $$("[data-inc]", els.body).forEach(function (b, idx) {
      b.addEventListener("click", function () { Cart.setQty(Cart.items[idx].id, Cart.items[idx].variant, Cart.items[idx].qty + 1); });
    });
    $$("[data-dec]", els.body).forEach(function (b, idx) {
      b.addEventListener("click", function () { Cart.setQty(Cart.items[idx].id, Cart.items[idx].variant, Cart.items[idx].qty - 1); });
    });
    $$("[data-rm]", els.body).forEach(function (b, idx) {
      b.addEventListener("click", function () { Cart.remove(Cart.items[idx].id, Cart.items[idx].variant); });
    });
    var co = $("[data-quote-open]", els.foot);
    if (co) co.addEventListener("click", openQuote);
  }

  function popBadge() {
    $$("[data-cart-count]").forEach(function (b) {
      b.classList.remove("is-pop");
      void b.offsetWidth;
      b.classList.add("is-pop");
    });
  }

  function openCart() {
    els.cart.classList.add("is-open");
    els.scrim.classList.add("is-open");
    document.body.classList.add("is-locked");
    if (els.mnav) els.mnav.classList.remove("is-open");
    var f = $("[data-cart-close]", els.cart);
    if (f) f.focus();
  }

  function closePanels() {
    if (!els.cart) return;
    els.cart.classList.remove("is-open");
    if (els.mnav) els.mnav.classList.remove("is-open");
    els.scrim.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  }

  function toast(msg, icon) {
    if (!els.toasts) return;
    var t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#' + (icon || "i-check") + '"/></svg><span>' + msg + "</span>";
    els.toasts.appendChild(t);
    setTimeout(function () {
      t.classList.add("is-out");
      setTimeout(function () { t.remove(); }, 320);
    }, 2400);
  }

  function initCartTriggers() {
    $$("[data-cart-open]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); openCart(); });
    });

    document.addEventListener("click", function (e) {
      var add = e.target.closest("[data-add]");
      if (add) {
        e.preventDefault();
        var id = add.getAttribute("data-id");
        var name = add.getAttribute("data-name") || "کالا";
        var price = parseFloat(add.getAttribute("data-price") || "0");
        var img = add.getAttribute("data-img") || "assets/img/vacuum-stick.svg";
        var variant = add.getAttribute("data-variant") || "";
        var qty = parseInt(add.getAttribute("data-qty") || "1", 10);
        Cart.add({ id: id, name: name, price: price, img: img, variant: variant, qty: qty });
        openCart();
        toast(name + " به سبد خرید اضافه شد", "i-check");
      }
      var fav = e.target.closest("[data-fav]");
      if (fav) {
        e.preventDefault();
        fav.classList.toggle("is-on");
        var on = fav.classList.contains("is-on");
        fav.setAttribute("aria-pressed", on ? "true" : "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeAccount(); closeQuote(); closePanels(); closeSearch(); }
    });
  }

  /* ---------------- منوی موبایل ---------------- */
  function initMnav() {
    els.mnav = $("[data-mnav]");
    if (!els.mnav) return;
    $$("[data-mnav-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        els.mnav.classList.add("is-open");
        els.scrim.classList.add("is-open");
        document.body.classList.add("is-locked");
      });
    });
    $$("[data-mnav-close]", els.mnav).forEach(function (b) { b.addEventListener("click", closePanels); });
    $$("a", els.mnav).forEach(function (a) { a.addEventListener("click", closePanels); });
  }

  /* ---------------- جستجوی موبایل ---------------- */
  function closeSearch() {
    var panel = $("[data-search-panel]");
    if (panel) panel.classList.remove("is-open");
  }
  function initSearch() {
    var panel = $("[data-search-panel]");
    var toggle = $("[data-search-toggle]");
    if (toggle && panel) {
      toggle.addEventListener("click", function () {
        var open = panel.classList.toggle("is-open");
        if (open) { var i = $("input", panel); if (i) i.focus(); }
      });
    }
    $$("[data-search-form]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        var input = $("input", f);
        var q = input ? input.value.trim() : "";
        if (!q) { e.preventDefault(); return; }
        if (f.getAttribute("action")) return;
        e.preventDefault();
        window.location.href = "shop.html?q=" + encodeURIComponent(q);
      });
    });
  }

  /* ---------------- هدر چسبان ---------------- */
  function initHeader() {
    var header = $("[data-header]");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-stuck", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- ظاهر شدن تدریجی ---------------- */
  function initReveal() {
    var nodes = $$("[data-reveal]");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- نوارهای افقی ---------------- */
  function initRails() {
    $$("[data-rail]").forEach(function (rail) {
      var wrap = rail.closest("[data-rail-wrap]") || rail.parentElement;
      var prev = $("[data-rail-prev]", wrap);
      var next = $("[data-rail-next]", wrap);
      var step = function () { return Math.max(240, rail.clientWidth * 0.8); };
      var sign = RTL ? -1 : 1;
      if (prev) prev.addEventListener("click", function () { rail.scrollBy({ left: -step() * sign, behavior: "smooth" }); });
      if (next) next.addEventListener("click", function () { rail.scrollBy({ left: step() * sign, behavior: "smooth" }); });
      if (prev && next) {
        var sync = function () {
          var sl = Math.abs(rail.scrollLeft);
          prev.disabled = sl < 8;
          next.disabled = sl + rail.clientWidth >= rail.scrollWidth - 8;
        };
        rail.addEventListener("scroll", sync, { passive: true });
        window.addEventListener("resize", sync);
        sync();
      }
    });
  }

  /* ---------------- شمارش معکوس ---------------- */
  function initCountdown() {
    var el = $("[data-countdown]");
    if (!el) return;
    var end = new Date();
    end.setHours(23, 59, 59, 0);
    if (end.getTime() - Date.now() < 3 * 3600 * 1000) end.setDate(end.getDate() + 1);

    var pad = function (n) { return toFa(String(n).padStart(2, "0")); };
    var tick = function () {
      var ms = Math.max(0, end.getTime() - Date.now());
      var h = Math.floor(ms / 3600000);
      var m = Math.floor((ms % 3600000) / 60000);
      var s = Math.floor((ms % 60000) / 1000);
      var set = function (k, v) { var n = $('[data-cd="' + k + '"]', el); if (n) n.textContent = v; };
      set("h", pad(h)); set("m", pad(m)); set("s", pad(s));
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- خبرنامه ---------------- */
  function initNewsletter() {
    $$("[data-newsletter]").forEach(function (form) {
      var msg = $("[data-form-msg]", form.parentElement) || $("[data-form-msg]", form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = $("input", form);
        var val = input ? input.value.trim() : "";
        var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (!msg) return;
        msg.classList.remove("is-ok", "is-err");
        if (ok) {
          msg.textContent = "در فهرست ما ثبت شدید. اولین خبرها به ایمیل شما می‌رسد.";
          msg.classList.add("is-ok");
          form.reset();
        } else {
          msg.textContent = "لطفاً یک نشانی ایمیل معتبر وارد کنید.";
          msg.classList.add("is-err");
        }
      });
    });
  }

  /* ---------------- فیلترهای فروشگاه ---------------- */
  function initShop() {
    var grid = $("[data-shop-grid]");
    if (!grid) return;
    var countEl = $("[data-result-count]");
    var emptyEl = $("[data-shop-empty]");
    var priceInput = $("[data-price-max]");
    var priceOut = $("[data-price-out]");
    var sortSel = $("[data-sort]");
    var activeCat = "all";
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q");
    var catParam = params.get("cat");
    if (catParam) activeCat = catParam;

    $$("[data-filter-cat]").forEach(function (c) {
      var on = c.getAttribute("data-filter-cat") === activeCat;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (query) {
      var qbanner = $("[data-query-banner]");
      if (qbanner) { qbanner.hidden = false; $("[data-query-val]", qbanner).textContent = query; }
      var searchField = $(".hsearch__field input");
      if (searchField) searchField.value = query;
    }

    function apply() {
      var cards = $$("[data-cat]", grid);
      var max = priceInput ? parseFloat(priceInput.value) : Infinity;
      var shown = 0;
      cards.forEach(function (c) {
        var cat = c.getAttribute("data-cat");
        var price = parseFloat(c.getAttribute("data-price") || "0");
        var name = (c.getAttribute("data-name") || "").toLowerCase();
        var brand = (c.getAttribute("data-brand") || "").toLowerCase();
        var okCat = activeCat === "all" || cat === activeCat;
        var okPrice = price <= max;
        var okQ = !query || name.indexOf(query.toLowerCase()) !== -1 || brand.indexOf(query.toLowerCase()) !== -1;
        var show = okCat && okPrice && okQ;
        c.hidden = !show;
        if (show) shown++;
      });
      if (countEl) countEl.textContent = toFa(shown);
      if (emptyEl) emptyEl.hidden = shown !== 0;
      if (priceOut && priceInput) priceOut.textContent = money(parseFloat(priceInput.value));
    }

    var filtersRoot = $(".filters") || document;
    filtersRoot.addEventListener("click", function (ev) {
      var chip = ev.target.closest ? ev.target.closest("[data-filter-cat]") : null;
      if (!chip) return;
      activeCat = chip.getAttribute("data-filter-cat");
      $$("[data-filter-cat]").forEach(function (c) {
        c.classList.toggle("is-active", c === chip);
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      apply();
    });

    if (priceInput) priceInput.addEventListener("input", apply);

    if (sortSel) {
      sortSel.addEventListener("change", function () {
        var v = sortSel.value;
        var cards = $$("[data-cat]", grid);
        var sorted = cards.slice().sort(function (a, b) {
          var pa = parseFloat(a.getAttribute("data-price")), pb = parseFloat(b.getAttribute("data-price"));
          var ra = parseFloat(a.getAttribute("data-rating")), rb = parseFloat(b.getAttribute("data-rating"));
          if (v === "price-asc") return pa - pb;
          if (v === "price-desc") return pb - pa;
          if (v === "rating") return rb - ra;
          return parseInt(a.getAttribute("data-order") || "0", 10) - parseInt(b.getAttribute("data-order") || "0", 10);
        });
        sorted.forEach(function (c) { grid.appendChild(c); });
      });
    }

    var clearBtn = $("[data-clear-filters]");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        activeCat = "all"; query = null;
        $$("[data-filter-cat]").forEach(function (c) { c.classList.toggle("is-active", c.getAttribute("data-filter-cat") === "all"); });
        if (priceInput) priceInput.value = priceInput.max;
        apply();
      });
    }

    var filtersToggle = $("[data-filters-toggle]");
    var filtersDrawer = $("[data-filters-panel]");
    if (filtersToggle && filtersDrawer) {
      filtersToggle.addEventListener("click", function () {
        var open = filtersDrawer.classList.toggle("is-open");
        filtersToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    apply();

    window.JahanShop = window.JahanShop || {};
    window.JahanShop.refreshShop = apply;
  }

  /* ---------------- صفحه محصول ---------------- */
  function initProduct() {
    var main = $("[data-pd-main]");
    if (!main) return;

    $$("[data-pd-thumb]").forEach(function (t) {
      t.addEventListener("click", function () {
        var src = t.getAttribute("data-src");
        main.src = src;
        $$("[data-pd-thumb]").forEach(function (x) { x.classList.toggle("is-active", x === t); });
      });
    });

    $$("[data-opt-group]").forEach(function (group) {
      var name = group.getAttribute("data-opt-group");
      $$("[data-opt]", group).forEach(function (o) {
        o.addEventListener("click", function () {
          $$("[data-opt]", group).forEach(function (x) { x.setAttribute("aria-pressed", "false"); x.classList.remove("is-active"); });
          o.setAttribute("aria-pressed", "true");
          o.classList.add("is-active");
          $$("[data-opt-out='" + name + "']").forEach(function (el) { el.textContent = o.getAttribute("data-value"); });
          var addBtn = $("[data-add]");
          if (addBtn) addBtn.setAttribute("data-variant", o.getAttribute("data-value"));
        });
      });
    });

    var qty = 1;
    var qtyOut = $("[data-qty-out]");
    $$("[data-qty-inc]").forEach(function (b) { b.addEventListener("click", function () { qty++; if (qtyOut) qtyOut.textContent = toFa(qty); syncQty(); }); });
    $$("[data-qty-dec]").forEach(function (b) { b.addEventListener("click", function () { qty = Math.max(1, qty - 1); if (qtyOut) qtyOut.textContent = toFa(qty); syncQty(); }); });
    function syncQty() { var a = $("[data-add]"); if (a) a.setAttribute("data-qty", qty); }

    $$("[data-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var id = tab.getAttribute("data-tab");
        $$("[data-tab]").forEach(function (t) { t.classList.toggle("is-active", t === tab); t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        $$("[data-tabpanel]").forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-tabpanel") === id); });
      });
    });
  }

  /* ---------------- راه‌اندازی ---------------- */
  function boot() {
    Cart.load();
    initTheme();
    buildCartShell();
    renderCart();
    initMnav();
    initSearch();
    initHeader();
    initCartTriggers();
    initReveal();
    initRails();
    initCountdown();
    initNewsletter();
    initAccount();
    initShop();
    initProduct();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
