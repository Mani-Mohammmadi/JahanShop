/* ============================================================
   JahanShop — پنل مدیریت
   ارتباط با API دات‌نت، مدیریت دسته‌بندی‌ها و محصولات (چند عکسه)
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var API = "/api";
  var K_TOKEN = "jahan.admin.token";
  var K_NAME = "jahan.admin.name";
  var K_THEME = "jahan.theme";

  var state = {
    token: null,
    name: "",
    categories: [],
    products: [],
    stats: null,
    images: [],
    editingProductId: null,
    editingCategoryId: null,
    confirmAction: null,
    uploading: false
  };

  /* ---------------- ابزارها ---------------- */
  var faDigits = function (v) {
    return String(v).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
  };
  var faNum = function (n) {
    return Number(n || 0).toLocaleString("fa-IR");
  };
  var money = function (n) {
    return faNum(n) + " تومان";
  };
  var esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };
  var icon = function (id, cls) {
    return '<svg class="ic ' + (cls || "") + '" aria-hidden="true"><use href="assets/icons.svg#' + id + '"></use></svg>';
  };

  function toast(message, kind) {
    var host = $("#toasts");
    var el = document.createElement("div");
    el.className = "adm-toast" + (kind === "error" ? " adm-toast--error" : "");
    el.textContent = message;
    host.appendChild(el);
    setTimeout(function () {
      el.style.opacity = "0";
      el.style.transition = "opacity .25s";
      setTimeout(function () { el.remove(); }, 260);
    }, 3200);
  }

  /* ---------------- پوسته ---------------- */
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

  /* ---------------- API ---------------- */
  function ApiError(message, status) {
    this.message = message;
    this.status = status;
  }

  async function api(path, options) {
    options = options || {};
    var headers = Object.assign({}, options.headers || {});
    if (options.body && !(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    if (state.token) headers.Authorization = "Bearer " + state.token;

    var res;
    try {
      res = await fetch(API + path, {
        method: options.method || "GET",
        headers: headers,
        body: options.body
      });
    } catch (e) {
      throw new ApiError("ارتباط با سرور برقرار نشد. مطمئن شوید بک‌اند در حال اجراست.", 0);
    }

    if (res.status === 401 && path !== "/auth/login") {
      logout();
      throw new ApiError("نشست شما منقضی شده است. دوباره وارد شوید.", 401);
    }
    if (res.status === 204) return null;

    var data = null;
    try { data = await res.json(); } catch (e) {}

    if (!res.ok) {
      var message = "خطایی رخ داد. دوباره تلاش کنید.";
      if (data) {
        if (data.errors) {
          var parts = [];
          Object.keys(data.errors).forEach(function (k) {
            (data.errors[k] || []).forEach(function (m) { parts.push(m); });
          });
          if (parts.length) message = parts.join(" ");
        } else if (data.message) {
          message = data.message;
        }
      }
      throw new ApiError(message, res.status);
    }
    return data;
  }

  /* ---------------- ورود / خروج ---------------- */
  function showLogin() {
    $("#appView").hidden = true;
    $("#loginView").hidden = false;
    var u = $("#loginForm [name=username]");
    if (u) u.focus();
  }

  function showApp() {
    $("#loginView").hidden = true;
    $("#appView").hidden = false;
  }

  function logout() {
    state.token = null;
    try {
      sessionStorage.removeItem(K_TOKEN);
      sessionStorage.removeItem(K_NAME);
      localStorage.removeItem(K_TOKEN);
      localStorage.removeItem(K_NAME);
    } catch (e) {}
    closeAllModals();
    showLogin();
  }

  function initAuth() {
    try {
      // توکن ادمین فقط برای همین نشست نگه داشته می‌شود تا هر بار ورود مجدد لازم باشد
      localStorage.removeItem(K_TOKEN);
      localStorage.removeItem(K_NAME);
      state.token = sessionStorage.getItem(K_TOKEN);
      state.name = sessionStorage.getItem(K_NAME) || "مدیر جهان‌شاپ";
    } catch (e) {}

    $("#loginForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      var errEl = $("#loginError");
      var btn = $("#loginSubmit");
      errEl.hidden = true;
      btn.disabled = true;
      btn.textContent = "در حال ورود…";

      try {
        var data = await api("/auth/login", {
          method: "POST",
          body: JSON.stringify({
            username: form.username.value.trim(),
            password: form.password.value
          })
        });
        state.token = data.token;
        state.name = data.displayName || "مدیر جهان‌شاپ";
        try {
          sessionStorage.setItem(K_TOKEN, state.token);
          sessionStorage.setItem(K_NAME, state.name);
        } catch (e) {}
        form.reset();
        showApp();
        await loadAll();
      } catch (e) {
        errEl.textContent = e.status === 401
          ? "نام کاربری یا رمز عبور اشتباه است."
          : e.message;
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = "ورود به پنل";
      }
    });

    $("#logoutBtn").addEventListener("click", logout);
    $("#logoutBtnMobile").addEventListener("click", logout);
  }

  /* ---------------- ناوبری ---------------- */
  function setView(name) {
    $$("[data-view]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-view") === name);
    });
    $$("[data-view-panel]").forEach(function (p) {
      p.classList.toggle("is-active", p.getAttribute("data-view-panel") === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initNav() {
    $$("[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () { setView(btn.getAttribute("data-view")); });
    });
    $$("[data-goto]").forEach(function (btn) {
      btn.addEventListener("click", function () { setView(btn.getAttribute("data-goto")); });
    });
    $$("[data-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kind = btn.getAttribute("data-quick");
        if (kind === "category") openCategoryModal(null);
        else openProductModal(null);
      });
    });
  }

  /* ---------------- بارگذاری داده ---------------- */
  async function loadAll() {
    try {
      var results = await Promise.all([
        api("/admin/categories"),
        api("/admin/products"),
        api("/admin/stats")
      ]);
      state.categories = results[0] || [];
      state.products = results[1] || [];
      state.stats = results[2];
      renderAll();
    } catch (e) {
      if (e.status !== 401) toast(e.message, "error");
    }
  }

  function renderAll() {
    renderStats();
    renderCategories();
    renderProducts();
    renderCategoryOptions();
  }

  function renderStats() {
    var s = state.stats || {};
    var map = {
      categories: s.categoryCount,
      products: s.productCount,
      active: s.activeProductCount,
      out: s.outOfStockCount
    };
    Object.keys(map).forEach(function (k) {
      var el = $('[data-stat="' + k + '"]');
      if (el) el.textContent = faNum(map[k] || 0);
    });
    var cCount = $("[data-count-categories]");
    var pCount = $("[data-count-products]");
    if (cCount) cCount.textContent = faNum(state.categories.length);
    if (pCount) pCount.textContent = faNum(state.products.length);
    renderRecent();
  }

  function productThumb(p) {
    var imgs = (p.images && p.images.length) ? p.images : [p.imageUrl];
    var count = imgs.length > 1 ? '<span>' + faDigits(imgs.length) + '</span>' : "";
    return '<span class="adm-prodcell__img"><img src="' + esc(imgs[0]) + '" alt="" loading="lazy">' + count + '</span>';
  }

  function renderRecent() {
    var body = $("[data-recent-products]");
    if (!body) return;
    var recent = (state.stats && state.stats.recentProducts) || [];
    if (!recent.length) {
      body.innerHTML = '<tr><td colspan="4"><div class="adm-empty"><p>هنوز محصولی ثبت نشده است.</p></div></td></tr>';
      return;
    }
    body.innerHTML = recent.map(function (p) {
      return '<tr>' +
        '<td><div class="adm-prodcell">' + productThumb(p) +
          '<div><div class="adm-prodcell__name">' + esc(p.name) + '</div>' +
          '<div class="adm-prodcell__slug">' + esc(p.slug) + '</div></div></div></td>' +
        '<td>' + esc(p.categoryName) + '</td>' +
        '<td class="adm-price">' + money(p.price) + '</td>' +
        '<td>' + (p.isActive ? '<span class="adm-badge adm-badge--ok">فعال</span>' : '<span class="adm-badge adm-badge--off">غیرفعال</span>') + '</td>' +
      '</tr>';
    }).join("");
  }

  /* ---------------- دسته‌بندی‌ها ---------------- */
  function renderCategories() {
    var body = $("[data-categories-body]");
    var empty = $("[data-categories-empty]");
    var table = $(".adm-table--cats");
    if (!body) return;

    if (!state.categories.length) {
      body.innerHTML = "";
      if (table) table.closest(".adm-tablewrap").hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    if (table) table.closest(".adm-tablewrap").hidden = false;
    if (empty) empty.hidden = true;

    body.innerHTML = state.categories.map(function (c) {
      return '<tr>' +
        '<td><div class="adm-catcell">' +
          '<span class="adm-catcell__icon">' + icon(c.icon || "i-box") + '</span>' +
          '<div><b>' + esc(c.name) + '</b>' +
          (c.description ? '<small>' + esc(c.description) + '</small>' : '') +
          '</div></div></td>' +
        '<td><span class="adm-prodcell__slug">' + esc(c.slug) + '</span></td>' +
        '<td>' + faNum(c.sortOrder) + '</td>' +
        '<td>' + faNum(c.productCount) + '</td>' +
        '<td>' + (c.isActive
          ? '<span class="adm-badge adm-badge--ok">فعال</span>'
          : '<span class="adm-badge adm-badge--off">غیرفعال</span>') + '</td>' +
        '<td><div class="adm-table__actions">' +
          '<button class="adm-rowbtn" type="button" data-cat-add-product="' + c.id + '" title="افزودن محصول به این دسته" aria-label="افزودن محصول به ' + esc(c.name) + '">' + icon("i-plus", "ic--sm") + '</button>' +
          '<button class="adm-rowbtn" type="button" data-cat-edit="' + c.id + '" title="ویرایش" aria-label="ویرایش ' + esc(c.name) + '">' + icon("i-tag", "ic--sm") + '</button>' +
          '<button class="adm-rowbtn adm-rowbtn--danger" type="button" data-cat-del="' + c.id + '" title="حذف" aria-label="حذف ' + esc(c.name) + '">' + icon("i-trash", "ic--sm") + '</button>' +
        '</div></td>' +
      '</tr>';
    }).join("");
  }

  function renderCategoryOptions() {
    var filter = $("#productCategoryFilter");
    var select = $("#productCategorySelect");
    var currentFilter = filter ? filter.value : "";

    if (filter) {
      filter.innerHTML = '<option value="">همهٔ دسته‌بندی‌ها</option>' +
        state.categories.map(function (c) {
          return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
        }).join("");
      filter.value = currentFilter;
    }

    if (select) {
      var current = select.value;
      select.innerHTML = state.categories.length
        ? state.categories.map(function (c) {
            return '<option value="' + c.id + '">' + esc(c.name) + (c.isActive ? "" : " (غیرفعال)") + '</option>';
          }).join("")
        : '<option value="">ابتدا یک دسته‌بندی بسازید</option>';
      if (current) select.value = current;
    }
  }

  function openCategoryModal(category) {
    var modal = $("#categoryModal");
    var form = $("#categoryForm");
    var errEl = $("#categoryFormError");
    state.editingCategoryId = category ? category.id : null;
    form.reset();
    errEl.hidden = true;
    $("#categoryModalTitle").textContent = category ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید";
    $("#categorySubmit").textContent = category ? "ذخیرهٔ تغییرات" : "ذخیرهٔ دسته‌بندی";

    if (category) {
      form.id.value = category.id;
      form.name.value = category.name || "";
      form.slug.value = category.slug || "";
      form.sortOrder.value = category.sortOrder || 0;
      form.icon.value = category.icon || "i-home";
      form.isActive.checked = !!category.isActive;
      form.description.value = category.description || "";
    } else {
      form.sortOrder.value = state.categories.length + 1;
      form.icon.value = "i-home";
      form.isActive.checked = true;
    }

    openModal(modal, form.name);
  }

  function initCategories() {
    $("#addCategoryBtn").addEventListener("click", function () { openCategoryModal(null); });

    $("[data-categories-body]").addEventListener("click", function (ev) {
      var edit = ev.target.closest("[data-cat-edit]");
      var del = ev.target.closest("[data-cat-del]");
      var addProd = ev.target.closest("[data-cat-add-product]");
      if (edit) {
        var c = state.categories.find(function (x) { return x.id === Number(edit.getAttribute("data-cat-edit")); });
        if (c) openCategoryModal(c);
      } else if (del) {
        var id = Number(del.getAttribute("data-cat-del"));
        var cat = state.categories.find(function (x) { return x.id === id; });
        if (!cat) return;
        askConfirm(
          "حذف دسته‌بندی «" + cat.name + "»؟",
          cat.productCount > 0
            ? "این دسته " + faNum(cat.productCount) + " محصول دارد؛ تا وقتی محصولی در آن باشد قابل حذف نیست."
            : "این عملیات قابل بازگشت نیست.",
          async function () {
            await api("/admin/categories/" + id, { method: "DELETE" });
            toast("دسته‌بندی حذف شد.");
            await loadAll();
          }
        );
      } else if (addProd) {
        var cid = Number(addProd.getAttribute("data-cat-add-product"));
        openProductModal(null, cid);
      }
    });

    $("#categoryForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      var errEl = $("#categoryFormError");
      var btn = $("#categorySubmit");
      errEl.hidden = true;

      if (!form.name.value.trim()) {
        errEl.textContent = "نام دسته‌بندی را وارد کنید.";
        errEl.hidden = false;
        form.name.focus();
        return;
      }

      var payload = {
        name: form.name.value.trim(),
        slug: form.slug.value.trim() || null,
        description: form.description.value.trim() || null,
        icon: form.icon.value,
        imageUrl: null,
        sortOrder: Number(form.sortOrder.value || 0),
        isActive: form.isActive.checked
      };

      btn.disabled = true;
      try {
        if (state.editingCategoryId) {
          await api("/admin/categories/" + state.editingCategoryId, {
            method: "PUT",
            body: JSON.stringify(payload)
          });
          toast("دسته‌بندی ویرایش شد.");
        } else {
          await api("/admin/categories", {
            method: "POST",
            body: JSON.stringify(payload)
          });
          toast("دسته‌بندی جدید ساخته شد.");
        }
        closeModal($("#categoryModal"));
        await loadAll();
      } catch (e) {
        errEl.textContent = e.message;
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------------- محصولات ---------------- */
  function renderProducts() {
    var body = $("[data-products-body]");
    var empty = $("[data-products-empty]");
    var table = $(".adm-table--prods");
    if (!body) return;

    var q = ($("#productSearch").value || "").trim().toLowerCase();
    var catFilter = $("#productCategoryFilter").value;
    var list = state.products.filter(function (p) {
      var okCat = !catFilter || String(p.categoryId) === catFilter;
      var okQ = !q ||
        (p.name || "").toLowerCase().indexOf(q) !== -1 ||
        (p.slug || "").toLowerCase().indexOf(q) !== -1 ||
        (p.brand || "").toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });

    if (!list.length) {
      body.innerHTML = "";
      if (table) table.closest(".adm-tablewrap").hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    if (table) table.closest(".adm-tablewrap").hidden = false;
    if (empty) empty.hidden = true;

    body.innerHTML = list.map(function (p) {
      var stock = p.stock > 0
        ? faNum(p.stock) + " عدد"
        : '<span class="adm-badge adm-badge--warn">ناموجود</span>';
      var status = (p.isActive
        ? '<span class="adm-badge adm-badge--ok">فعال</span>'
        : '<span class="adm-badge adm-badge--off">غیرفعال</span>') +
        (p.isFeatured ? ' <span class="adm-badge adm-badge--ok">ویژه</span>' : "");
      return '<tr>' +
        '<td><div class="adm-prodcell">' + productThumb(p) +
          '<div><div class="adm-prodcell__name">' + esc(p.name) + '</div>' +
          '<div class="adm-prodcell__slug">' + esc(p.slug) + '</div></div></div></td>' +
        '<td>' + esc(p.categoryName) + '</td>' +
        '<td class="adm-price">' + money(p.price) +
          (p.oldPrice ? '<div class="adm-prodcell__slug" style="text-decoration:line-through">' + money(p.oldPrice) + '</div>' : '') +
        '</td>' +
        '<td>' + stock + '</td>' +
        '<td>' + status + '</td>' +
        '<td><div class="adm-table__actions">' +
          '<button class="adm-rowbtn" type="button" data-prod-edit="' + p.id + '" title="ویرایش" aria-label="ویرایش ' + esc(p.name) + '">' + icon("i-tag", "ic--sm") + '</button>' +
          '<button class="adm-rowbtn adm-rowbtn--danger" type="button" data-prod-del="' + p.id + '" title="حذف" aria-label="حذف ' + esc(p.name) + '">' + icon("i-trash", "ic--sm") + '</button>' +
        '</div></td>' +
      '</tr>';
    }).join("");
  }

  function initProducts() {
    $("#addProductBtn").addEventListener("click", function () { openProductModal(null); });
    $("#productSearch").addEventListener("input", renderProducts);
    $("#productCategoryFilter").addEventListener("change", renderProducts);

    $("[data-products-body]").addEventListener("click", function (ev) {
      var edit = ev.target.closest("[data-prod-edit]");
      var del = ev.target.closest("[data-prod-del]");
      if (edit) {
        var p = state.products.find(function (x) { return x.id === Number(edit.getAttribute("data-prod-edit")); });
        if (p) openProductModal(p);
      } else if (del) {
        var id = Number(del.getAttribute("data-prod-del"));
        var prod = state.products.find(function (x) { return x.id === id; });
        if (!prod) return;
        askConfirm(
          "حذف محصول «" + prod.name + "»؟",
          "این محصول از فروشگاه و پنل حذف می‌شود و قابل بازگشت نیست.",
          async function () {
            await api("/admin/products/" + id, { method: "DELETE" });
            toast("محصول حذف شد.");
            await loadAll();
          }
        );
      }
    });
  }

  function openProductModal(product, presetCategoryId) {
    var modal = $("#productModal");
    var form = $("#productForm");
    var errEl = $("#productFormError");
    state.editingProductId = product ? product.id : null;
    state.images = product
      ? ((product.images && product.images.length) ? product.images.slice() : [product.imageUrl])
      : [];

    renderCategoryOptions();
    form.reset();
    errEl.hidden = true;
    $("#productModalTitle").textContent = product ? "ویرایش محصول" : "محصول جدید";
    $("#productSubmit").textContent = product ? "ذخیرهٔ تغییرات" : "ذخیرهٔ محصول";
    $("#uploadStatus").hidden = true;
    $("#imageUrlInput").value = "";

    if (product) {
      form.id.value = product.id;
      form.name.value = product.name || "";
      form.slug.value = product.slug || "";
      form.categoryId.value = product.categoryId;
      form.brand.value = product.brand || "جهان‌شاپ";
      form.badge.value = product.badge || "";
      form.price.value = product.price;
      form.oldPrice.value = product.oldPrice || "";
      form.stock.value = product.stock;
      form.rating.value = product.rating;
      form.reviewsCount.value = product.reviewsCount;
      form.isActive.checked = !!product.isActive;
      form.isFeatured.checked = !!product.isFeatured;
      form.shortDescription.value = product.shortDescription || "";
      form.description.value = product.description || "";
    } else {
      form.categoryId.value = presetCategoryId || (state.categories[0] ? state.categories[0].id : "");
      form.brand.value = "جهان‌شاپ";
      form.stock.value = 10;
      form.rating.value = 4.5;
      form.reviewsCount.value = 0;
      form.isActive.checked = true;
      form.isFeatured.checked = false;
    }

    renderImageList();
    openModal(modal, form.name);
  }

  function renderImageList() {
    var list = $("#productImagesList");
    if (!list) return;
    list.innerHTML = state.images.map(function (url, i) {
      return '<li class="' + (i === 0 ? "is-cover" : "") + '">' +
        '<img src="' + esc(url) + '" alt="عکس ' + faDigits(i + 1) + '">' +
        (i === 0 ? '<span class="adm-images__cover">کاور</span>' : '') +
        '<div class="adm-images__bar">' +
          (i > 0 ? '<button type="button" data-img-cover="' + i + '" title="انتخاب به‌عنوان کاور" aria-label="انتخاب به‌عنوان کاور">' + icon("i-star", "ic--sm") + '</button>' : '') +
          (i > 0 ? '<button type="button" data-img-prev="' + i + '" title="جابه‌جایی به جلو" aria-label="جابه‌جایی به جلو">' + icon("i-arrow-right", "ic--sm") + '</button>' : '') +
          (i < state.images.length - 1 ? '<button type="button" data-img-next="' + i + '" title="جابه‌جایی به عقب" aria-label="جابه‌جایی به عقب">' + icon("i-arrow-left", "ic--sm") + '</button>' : '') +
          '<button class="adm-imgdel" type="button" data-img-del="' + i + '" title="حذف عکس" aria-label="حذف عکس">' + icon("i-trash", "ic--sm") + '</button>' +
        '</div>' +
      '</li>';
    }).join("");
  }

  function moveImage(from, to) {
    if (to < 0 || to >= state.images.length) return;
    var item = state.images.splice(from, 1)[0];
    state.images.splice(to, 0, item);
    renderImageList();
  }

  function setUploadStatus(text, isError) {
    var el = $("#uploadStatus");
    el.textContent = text;
    el.classList.toggle("is-error", !!isError);
    el.hidden = !text;
  }

  async function uploadFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;

    var room = 10 - state.images.length;
    if (room <= 0) {
      setUploadStatus("حداکثر ۱۰ عکس برای هر محصول مجاز است.", true);
      return;
    }
    if (files.length > room) {
      files = files.slice(0, room);
      toast("فقط " + faNum(room) + " عکس اول اضافه شد (سقف ۱۰ عکس).");
    }

    var fd = new FormData();
    files.forEach(function (f) { fd.append("files", f); });

    state.uploading = true;
    setUploadStatus("در حال آپلود " + faNum(files.length) + " عکس…");
    try {
      var data = await api("/admin/uploads", { method: "POST", body: fd });
      (data.urls || []).forEach(function (u) {
        if (state.images.length < 10) state.images.push(u);
      });
      renderImageList();
      setUploadStatus("آپلود با موفقیت انجام شد.");
      setTimeout(function () { setUploadStatus(""); }, 2500);
    } catch (e) {
      setUploadStatus(e.message, true);
      toast(e.message, "error");
    } finally {
      state.uploading = false;
    }
  }

  function initProductForm() {
    var input = $("#productImagesInput");
    var drop = $("#uploadDrop");

    $("#pickImagesBtn").addEventListener("click", function (ev) {
      ev.stopPropagation();
      input.click();
    });
    drop.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      uploadFiles(input.files);
      input.value = "";
    });

    ["dragenter", "dragover"].forEach(function (evt) {
      drop.addEventListener(evt, function (ev) {
        ev.preventDefault();
        drop.classList.add("is-drag");
      });
    });
    ["dragleave", "drop"].forEach(function (evt) {
      drop.addEventListener(evt, function (ev) {
        ev.preventDefault();
        drop.classList.remove("is-drag");
      });
    });
    drop.addEventListener("drop", function (ev) {
      uploadFiles(ev.dataTransfer.files);
    });

    $("#addImageUrlBtn").addEventListener("click", function () {
      var urlInput = $("#imageUrlInput");
      var url = urlInput.value.trim();
      if (!url) return;
      if (state.images.length >= 10) {
        setUploadStatus("حداکثر ۱۰ عکس برای هر محصول مجاز است.", true);
        return;
      }
      state.images.push(url);
      urlInput.value = "";
      renderImageList();
    });

    $("#productImagesList").addEventListener("click", function (ev) {
      var cover = ev.target.closest("[data-img-cover]");
      var prev = ev.target.closest("[data-img-prev]");
      var next = ev.target.closest("[data-img-next]");
      var del = ev.target.closest("[data-img-del]");
      if (cover) moveImage(Number(cover.getAttribute("data-img-cover")), 0);
      else if (prev) { var i = Number(prev.getAttribute("data-img-prev")); moveImage(i, i - 1); }
      else if (next) { var j = Number(next.getAttribute("data-img-next")); moveImage(j, j + 1); }
      else if (del) {
        state.images.splice(Number(del.getAttribute("data-img-del")), 1);
        renderImageList();
      }
    });

    $("#productForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      var form = ev.currentTarget;
      var errEl = $("#productFormError");
      var btn = $("#productSubmit");
      errEl.hidden = true;

      if (state.uploading) {
        errEl.textContent = "صبر کنید تا آپلود عکس‌ها تمام شود.";
        errEl.hidden = false;
        return;
      }
      if (!form.name.value.trim()) {
        errEl.textContent = "نام محصول را وارد کنید.";
        errEl.hidden = false;
        form.name.focus();
        return;
      }
      if (!form.categoryId.value) {
        errEl.textContent = "ابتدا یک دسته‌بندی بسازید و انتخاب کنید.";
        errEl.hidden = false;
        return;
      }
      if (form.price.value === "" || Number(form.price.value) < 0) {
        errEl.textContent = "قیمت معتبر وارد کنید.";
        errEl.hidden = false;
        form.price.focus();
        return;
      }

      var payload = {
        name: form.name.value.trim(),
        slug: form.slug.value.trim() || null,
        categoryId: Number(form.categoryId.value),
        brand: form.brand.value.trim() || "جهان‌شاپ",
        price: Number(form.price.value),
        oldPrice: form.oldPrice.value === "" ? null : Number(form.oldPrice.value),
        rating: form.rating.value === "" ? 4.5 : Number(form.rating.value),
        reviewsCount: Number(form.reviewsCount.value || 0),
        stock: Number(form.stock.value || 0),
        imageUrl: state.images[0] || null,
        images: state.images.slice(),
        shortDescription: form.shortDescription.value.trim() || null,
        description: form.description.value.trim() || null,
        badge: form.badge.value.trim() || null,
        isActive: form.isActive.checked,
        isFeatured: form.isFeatured.checked
      };

      btn.disabled = true;
      btn.textContent = "در حال ذخیره…";
      try {
        if (state.editingProductId) {
          await api("/admin/products/" + state.editingProductId, {
            method: "PUT",
            body: JSON.stringify(payload)
          });
          toast("محصول ویرایش شد.");
        } else {
          await api("/admin/products", {
            method: "POST",
            body: JSON.stringify(payload)
          });
          toast("محصول جدید ساخته شد.");
        }
        closeModal($("#productModal"));
        await loadAll();
      } catch (e) {
        errEl.textContent = e.message;
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = state.editingProductId ? "ذخیرهٔ تغییرات" : "ذخیرهٔ محصول";
      }
    });
  }

  /* ---------------- مودال‌ها ---------------- */
  function openModal(modal, focusEl) {
    modal.hidden = false;
    document.body.classList.add("is-locked");
    if (focusEl) setTimeout(function () { focusEl.focus(); }, 30);
  }

  function closeModal(modal) {
    modal.hidden = true;
    if ($$(".adm-modal:not([hidden])").length === 0) {
      document.body.classList.remove("is-locked");
    }
  }

  function closeAllModals() {
    $$(".adm-modal").forEach(function (m) { m.hidden = true; });
    document.body.classList.remove("is-locked");
  }

  function askConfirm(title, text, action) {
    $("#confirmTitle").textContent = title;
    $("#confirmText").textContent = text;
    state.confirmAction = action;
    openModal($("#confirmModal"), $("#confirmYes"));
  }

  function initModals() {
    $$("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", function () {
        var modal = el.closest(".adm-modal");
        if (modal) closeModal(modal);
      });
    });

    $("#confirmYes").addEventListener("click", async function () {
      var action = state.confirmAction;
      state.confirmAction = null;
      closeModal($("#confirmModal"));
      if (!action) return;
      try {
        await action();
      } catch (e) {
        toast(e.message, "error");
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      var open = $$(".adm-modal:not([hidden])");
      if (open.length) closeModal(open[open.length - 1]);
    });
  }

  /* ---------------- راه‌اندازی ---------------- */
  function boot() {
    initTheme();
    initAuth();
    initNav();
    initModals();
    initCategories();
    initProducts();
    initProductForm();

    if (state.token) {
      showApp();
      loadAll();
    } else {
      showLogin();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
