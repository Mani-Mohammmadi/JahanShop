/* ============================================================
   JahanShop — اتصال ویترین به بک‌اند
   اگر API در دسترس باشد، محصولات و دسته‌بندی‌ها از دیتابیس
   خوانده می‌شوند؛ در غیر این صورت محتوای استاتیک صفحه باقی می‌ماند.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var faDigits = function (v) {
    return String(v).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
  };
  var faNum = function (n) {
    return Number(n || 0).toLocaleString("fa-IR");
  };
  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  async function getJson(path) {
    var res = await fetch("/api" + path, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("API " + res.status);
    return res.json();
  }

  /* ---------------- صفحهٔ فروشگاه ---------------- */
  async function hydrateShop() {
    var grid = $("[data-shop-grid]");
    if (!grid) return;

    var results;
    try {
      results = await Promise.all([
        getJson("/categories"),
        getJson("/products?pageSize=100")
      ]);
    } catch (e) {
      return; // API در دسترس نیست؛ نسخهٔ استاتیک نمایش داده می‌شود
    }

    var categories = results[0] || [];
    var products = (results[1] && results[1].items) || [];

    /* چیپ‌های دسته‌بندی */
    var filterList = $(".filter-list");
    var params = new URLSearchParams(window.location.search);
    var activeCat = params.get("cat") || "all";
    if (filterList) {
      filterList.innerHTML =
        '<button class="chip' + (activeCat === "all" ? " is-active" : "") + '" type="button" data-filter-cat="all" aria-pressed="' + (activeCat === "all") + '">همه</button>' +
        categories.map(function (c) {
          var on = activeCat === c.slug;
          return '<button class="chip' + (on ? " is-active" : "") + '" type="button" data-filter-cat="' + esc(c.slug) + '" aria-pressed="' + on + '">' + esc(c.name) + '</button>';
        }).join("");
    }

    /* کارت‌های محصول */
    grid.innerHTML = products.map(function (p, idx) {
      var imgs = (p.images && p.images.length) ? p.images : [p.imageUrl];
      var href = "product.html?slug=" + encodeURIComponent(p.slug);
      var tag = "";
      if (p.badge) {
        var tagClass = (p.oldPrice || p.badge === "تخفیف") ? "tag--sale" : "tag--soft";
        tag = '<span class="pcard__tags"><span class="tag ' + tagClass + '">' + esc(p.badge) + '</span></span>';
      }
      var rating = faDigits(Number(p.rating || 0).toFixed(1).replace(".", "٫"));
      return '<article class="pcard" data-cat="' + esc(p.categorySlug) + '" data-price="' + p.price + '" data-rating="' + p.rating + '" data-brand="' + esc(p.brand) + '" data-name="' + esc(p.name) + '" data-order="' + (idx + 1) + '">' +
        '<a class="pcard__media" href="' + href + '" aria-label="' + esc(p.name) + '">' +
          tag +
          '<img class="pcard__img" src="' + esc(imgs[0]) + '" alt="' + esc(p.name) + '" width="480" height="480" loading="lazy">' +
        '</a>' +
        '<button class="pcard__fav" type="button" data-fav aria-pressed="false" aria-label="ذخیرهٔ ' + esc(p.name) + '"><svg class="ic ic--sm" aria-hidden="true"><use href="#i-heart"/></svg></button>' +
        '<div class="pcard__body">' +
          '<p class="pcard__brand">' + esc(p.brand) + ' &middot; ' + esc(p.categoryName) + '</p>' +
          '<h3 class="pcard__name"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
          '<div class="pcard__rating"><span class="stars" aria-hidden="true"><svg><use href="#i-star"/></svg></span><span>' + rating + ' &middot; ' + faNum(p.reviewsCount) + '</span></div>' +
          '<div class="pcard__foot">' +
            '<p class="price"><span class="now">' + faNum(p.price) + '</span>' +
              (p.oldPrice ? '<span class="was">' + faNum(p.oldPrice) + '</span>' : '') +
            '</p>' +
            '<button class="addbtn" type="button" data-add data-id="' + esc(p.slug) + '" data-name="' + esc(p.name) + '" data-price="' + p.price + '" data-img="' + esc(imgs[0]) + '" aria-label="افزودن ' + esc(p.name) + ' به سبد"><svg class="ic ic--sm" aria-hidden="true"><use href="#i-plus"/></svg></button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");

    /* بازهٔ قیمت */
    var priceInput = $("[data-price-max]");
    if (priceInput && products.length) {
      var max = Math.max.apply(null, products.map(function (p) { return Number(p.price) || 0; }));
      max = Math.max(300000, Math.ceil(max / 100000) * 100000);
      priceInput.max = String(max);
      priceInput.value = String(max);
      var rangeRow = $(".range-row");
      if (rangeRow) {
        var spans = $$("span", rangeRow);
        if (spans[0]) spans[0].textContent = faNum(300000) + " تومان";
      }
      var out = $("[data-price-out]");
      if (out) out.textContent = faNum(max) + " تومان";
    }

    if (window.JahanShop && typeof window.JahanShop.refreshShop === "function") {
      window.JahanShop.refreshShop();
    }
  }

  /* ---------------- صفحهٔ محصول ---------------- */
  async function hydrateProduct() {
    var main = $("[data-pd-main]");
    if (!main) return;

    var slug = new URLSearchParams(window.location.search).get("slug");
    if (!slug) return;

    var p;
    try {
      p = await getJson("/products/" + encodeURIComponent(slug));
    } catch (e) {
      return;
    }
    if (!p) return;

    var imgs = (p.images && p.images.length) ? p.images : [p.imageUrl];

    document.title = p.name + " | جهان‌شاپ";

    main.src = imgs[0];
    main.alt = p.name;

    var title = $(".pd__title");
    if (title) title.textContent = p.name;

    var brandEl = $(".pd__info .pcard__brand");
    if (brandEl) brandEl.innerHTML = esc(p.brand) + " &middot; " + esc(p.categoryName);

    var ratingEl = $(".pd__info .pcard__rating");
    if (ratingEl) {
      ratingEl.innerHTML =
        '<span class="stars" aria-hidden="true"><svg><use href="#i-star"/></svg></span>' +
        '<span>' + faDigits(Number(p.rating || 0).toFixed(1).replace(".", "٫")) + " &middot; " + faNum(p.reviewsCount) + " نظر</span>" +
        (p.badge ? '<span class="tag tag--soft" style="margin-inline-start:6px">' + esc(p.badge) + "</span>" : "");
    }

    var priceRow = $(".pd__price-row");
    if (priceRow) {
      var priceHtml = '<p class="price price--lg"><span class="now">' + faNum(p.price) + "</span>" +
        (p.oldPrice ? '<span class="was">' + faNum(p.oldPrice) + "</span>" : "") + "</p>";
      if (p.oldPrice) priceHtml += '<span class="tag tag--sale">تخفیف</span>';
      priceRow.innerHTML = priceHtml;
    }

    var desc = $(".pd__desc");
    if (desc) desc.textContent = p.shortDescription || p.description || "";

    var overviewLead = $('[data-tabpanel="overview"] .lead');
    if (overviewLead && p.description) overviewLead.textContent = p.description;

    var addBtn = $("[data-add]");
    if (addBtn) {
      addBtn.setAttribute("data-id", p.slug);
      addBtn.setAttribute("data-name", p.name);
      addBtn.setAttribute("data-price", String(p.price));
      addBtn.setAttribute("data-img", imgs[0]);
      var firstOpt = $("[data-opt-group] [data-opt]");
      if (firstOpt) addBtn.setAttribute("data-variant", firstOpt.getAttribute("data-value") || "");
    }

    var stockMeta = $(".quote__meta");
    if (stockMeta) {
      stockMeta.textContent = p.stock > 0 ? "موجود، امروز ارسال می‌شود" : "ناموجود";
    }

    /* مسیر صفحه */
    var crumbs = $$(".crumbs a");
    if (crumbs.length >= 2) {
      crumbs[1].textContent = p.categoryName;
      crumbs[1].href = "shop.html?cat=" + encodeURIComponent(p.categorySlug);
    }
    var current = $(".crumbs [aria-current]");
    if (current) current.textContent = p.name;

    /* برچسب‌های بالای تصویر */
    var tags = $(".pd__main .pcard__tags");
    if (tags) {
      var tagHtml = "";
      if (p.oldPrice) tagHtml += '<span class="tag tag--sale">تخفیف</span>';
      if (p.badge && p.badge !== "تخفیف") tagHtml += '<span class="tag tag--soft">' + esc(p.badge) + "</span>";
      tags.innerHTML = tagHtml;
      tags.hidden = tagHtml === "";
    }

    /* گالری چند عکسه */
    if (imgs.length > 1) {
      var thumbs = $(".pd__thumbs");
      if (thumbs) {
        thumbs.innerHTML = imgs.map(function (url, i) {
          return '<button class="pd__thumb' + (i === 0 ? " is-active" : "") + '" type="button" data-gallery-thumb data-src="' + esc(url) + '" aria-label="نمایش عکس ' + faDigits(i + 1) + '">' +
            '<img src="' + esc(url) + '" alt="' + esc(p.name) + ' — عکس ' + faDigits(i + 1) + '" width="480" height="480" loading="lazy">' +
          "</button>";
        }).join("");

        var railHead = thumbs.previousElementSibling;
        if (railHead && railHead.classList.contains("rail-head")) {
          var h3 = $("h3", railHead);
          if (h3) h3.textContent = "تصاویر محصول";
          var more = $(".link-more", railHead);
          if (more) more.hidden = true;
        }

        thumbs.addEventListener("click", function (ev) {
          var btn = ev.target.closest("[data-gallery-thumb]");
          if (!btn) return;
          main.src = btn.getAttribute("data-src");
          $$("[data-gallery-thumb]", thumbs).forEach(function (b) {
            b.classList.toggle("is-active", b === btn);
          });
        });
      }
    }
  }

  function boot() {
    hydrateShop();
    hydrateProduct();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
