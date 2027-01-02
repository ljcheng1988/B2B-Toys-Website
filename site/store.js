/* Thriving Elephant - wholesale account & cart UI (vanilla JS, no build step) */
(function () {
  "use strict";

  var host = window.location.hostname;
  var API_BASE = (window.TE_API_BASE || (
    host === "localhost" || host === "127.0.0.1"
      ? "http://localhost:8898"
      : "https://api.thrivingelephant.com"
  )).replace(/\/+$/, "");

  var CART_KEY = "te_cart_v2";
  var SHIP_KEY = "te_ship_v1";
  var MAX_QTY = 999;

  // Shipping estimate: US UPS专线-6000 海运快船 (DDP, tax included). Rates RMB/kg.
  var SHIPPING = {
    currency: "USD",
    rmbPerUsd: 6.55, // adjust as needed
    profitRate: 0.30, // applied to freight only
    volumetricDivisor: 5000, // cm
    remoteFeeRmb: 130, // per shipment
    remoteZipsUrl: "/ups-remote-zips.json",
    tiers: [
      { minKg: 12, maxKg: 44.99, west: 25, central: 26, east: 27 },
      { minKg: 45, maxKg: 99.99, west: 24, central: 25, east: 26 },
      { minKg: 100, maxKg: 200.99, west: 22.5, central: 24, east: 25 },
      { minKg: 201, maxKg: 499.99, west: 18, central: 19, east: 20 },
      { minKg: 500, maxKg: 999.99, west: 17, central: 18, east: 19 },
      { minKg: 1000, maxKg: Infinity, west: 18, central: 18, east: 19 }
    ]
  };

  var CATALOG = {
    "gulf-toyota-pickup": { name: "1:32 Alloy Pickup Truck Pullback Car Model (Blue & Orange Livery)", image: "/images/products/gulf-toyota-pickup-1.jpg", scale: "1:32", category: "Truck / Pickup", unitUsd: 2.33, cartonUsd: 391.44, pcsPerCarton: 168, shipping: { pcsPerCarton: 168, grossKg: 30, boxCm: [52.5, 52.5, 72] } },
    "ducati-pullback-motorcycle": { name: "1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound", image: "/images/products/ducati-pullback-motorcycle-1.jpg", scale: "1:12", category: "Motorcycle", unitUsd: 2.54, cartonUsd: 304.80, pcsPerCarton: 120, shipping: { pcsPerCarton: 120, grossKg: 30.0, boxCm: [72, 44, 70.5] } },
    "kawasaki-inertia-motorcycle": { name: "1:16 Kawasaki Inertia Motorcycle with Lights", image: "/images/products/kawasaki-inertia-motorcycle-1.jpg", scale: "1:16", category: "Motorcycle", unitUsd: 1.50, cartonUsd: 252.00, pcsPerCarton: 168, shipping: { pcsPerCarton: 168, grossKg: 22.7, boxCm: [72, 48.5, 56] } },
    "water-bird-inertia-motorcycle": { name: "1:16 Alloy Inertia Water Bird Motorcycle with Lights", image: "/images/products/water-bird-inertia-motorcycle-1.jpg", scale: "1:16", category: "Motorcycle", unitUsd: 1.50, cartonUsd: 252.00, pcsPerCarton: 168, shipping: { pcsPerCarton: 168, grossKg: 23.0, boxCm: [72, 48.5, 56] } },
  };

  // Merge the catalog exported from Alibaba (see scripts/import-alibaba-products.js).
  if (window.TE_ALIBABA_CATALOG) {
    Object.keys(window.TE_ALIBABA_CATALOG).forEach(function (slug) {
      CATALOG[slug] = window.TE_ALIBABA_CATALOG[slug];
    });
  }

  function loadShip() {
    try {
      var raw = JSON.parse(localStorage.getItem(SHIP_KEY) || "{}") || {};
      return { zip: String(raw.zip || ""), remote: Boolean(raw.remote) };
    } catch (err) { return { zip: "", remote: false }; }
  }
  function saveShip(ship) {
    try { localStorage.setItem(SHIP_KEY, JSON.stringify(ship)); } catch (err) {}
  }

  var remoteZipSet = null;
  var remoteZipPromise = null;
  function loadRemoteZips() {
    if (remoteZipSet) return Promise.resolve(remoteZipSet);
    if (remoteZipPromise) return remoteZipPromise;
    remoteZipPromise = fetch(SHIPPING.remoteZipsUrl, { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("remote zip load failed")); })
      .then(function (data) {
        var arr = (data && data.zips) || [];
        remoteZipSet = {};
        for (var i = 0; i < arr.length; i++) remoteZipSet[arr[i]] = 1;
        return remoteZipSet;
      })
      .catch(function () { remoteZipPromise = null; return null; });
    return remoteZipPromise;
  }
  function isRemoteZipByList(zip) {
    var z = String(zip || "").trim();
    var m = z.match(/^(d{5})/);
    if (!m || !remoteZipSet) return null; // unknown
    return !!remoteZipSet[m[1]];
  }

  var state = {
    user: null,
    cart: loadGuestCart(),
    syncing: false,
    ship: loadShip(),
    pendingQuote: false
  };

  var authEl = null;
  var cartEl = null;
  var toastEl = null;
  var toastTimer = null;
  var lastFocus = null;
  var authView = "login";
  var cartQueue = Promise.resolve();

  /* ------------------------------------------------------------------ utils */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function track(name, params) {
    if (typeof window.teTrack === "function") window.teTrack(name, params || {});
  }

  function clampQty(value) {
    var n = parseInt(value, 10);
    if (!isFinite(n) || n < 1) return 1;
    return Math.min(n, MAX_QTY);
  }

  function sumQty(items) {
    return items.reduce(function (total, item) { return total + item.qty; }, 0);
  }

  function loadGuestCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw
        .filter(function (item) { return item && typeof item.slug === "string"; })
        .map(function (item) {
          var meta = CATALOG[item.slug] || {};
          return {
            slug: item.slug,
            qty: clampQty(item.qty),
            name: item.name || meta.name || item.slug,
            image: item.image || meta.image || "",
            scale: item.scale || meta.scale || "",
            category: item.category || meta.category || ""
          };
        });
    } catch (err) {
      return [];
    }
  }

  function saveGuestCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (err) { /* storage may be blocked */ }
  }

  function hydrateServer(items) {
    return items.map(function (item) {
      var meta = CATALOG[item.slug] || {};
      return {
        slug: item.slug,
        qty: clampQty(item.qty),
        name: meta.name || item.slug,
        image: meta.image || "",
        scale: meta.scale || "",
        category: meta.category || ""
      };
    });
  }

  function shippingZone(zip) {
    var z = String(zip || "").trim();
    if (!/^\d{5}(-\d{4})?$/.test(z)) return null;
    var first = z.charAt(0);
    if ("789".indexOf(first) !== -1) return "west";
    if ("456".indexOf(first) !== -1) return "central";
    if ("0123".indexOf(first) !== -1) return "east";
    return null;
  }

  function isRemoteZip(zip) {
    var z = String(zip || "").trim();
    if (!/^\d{5}/.test(z)) return false;
    var n = parseInt(z.slice(0, 3), 10);
    // Non-contiguous / special ranges excluded by channel; treated as not serviceable.
    if (n >= 6 && n <= 9) return "unsupported"; // 006-009 PR/VI
    if (n >= 967 && n <= 969) return "unsupported"; // HI/GU
    if (n >= 995 && n <= 999) return "unsupported"; // AK
    var listed = isRemoteZipByList(z);
    if (listed === true) return "remote";
    return false;
  }

  function tierForKg(kg) {
    var k = Math.max(kg, 12); // channel minimum is 12KG+
    for (var i = 0; i < SHIPPING.tiers.length; i++) {
      var t = SHIPPING.tiers[i];
      if (k >= t.minKg && k <= t.maxKg) return t;
    }
    return SHIPPING.tiers[SHIPPING.tiers.length - 1];
  }

  function calcProductTotal(items) {
    var total = 0;
    var missing = [];
    (items || []).forEach(function (item) {
      var meta = CATALOG[item.slug] || {};
      var c = Math.max(1, parseInt(item.qty, 10) || 1);
      if (typeof meta.cartonUsd === "number") total += meta.cartonUsd * c;
      else missing.push(item.name || item.slug);
    });
    return { totalUsd: total, missing: missing };
  }

  function calcShipping(items, zip, remote) {
    var zone = shippingZone(zip);
    var remoteStatus = isRemoteZip(zip);
    var unsupported = remoteStatus === "unsupported";
    var isRemote = remote || remoteStatus === "remote";
    var remoteAuto = remoteStatus === "remote";
    var actualKg = 0;
    var volumeKg = 0;
    var cartons = 0;
    var missing = [];
    (items || []).forEach(function (item) {
      var meta = CATALOG[item.slug] || {};
      var ship = meta.shipping;
      if (!ship) { missing.push(item.name || item.slug); return; }
      var c = Math.max(1, parseInt(item.qty, 10) || 1);
      cartons += c;
      actualKg += ship.grossKg * c;
      var box = ship.boxCm || [0,0,0];
      var vol = (box[0] * box[1] * box[2]) / SHIPPING.volumetricDivisor;
      volumeKg += vol * c;
    });
    var chargeKg = Math.max(actualKg, volumeKg);
    var result = { zone: zone, unsupported: unsupported, actualKg: actualKg, volumeKg: volumeKg, chargeKg: chargeKg, cartons: cartons, missing: missing, isRemote: isRemote, remoteAuto: remoteAuto, remoteKnown: remoteStatus !== null && remoteStatus !== false || remoteZipSet != null };
    if (!zone || unsupported || chargeKg <= 0 || missing.length) return result;
    var tier = tierForKg(chargeKg);
    var rateRmb = tier[zone];
    var freightRmb = chargeKg * rateRmb;
    var remoteRmb = isRemote ? SHIPPING.remoteFeeRmb : 0;
    var freightWithProfitRmb = (freightRmb + remoteRmb) * (1 + SHIPPING.profitRate);
    result.rateRmb = rateRmb;
    result.freightRmb = freightRmb;
    result.remoteRmb = remoteRmb;
    result.freightWithProfitUsd = freightWithProfitRmb / SHIPPING.rmbPerUsd;
    result.perKgUsd = (freightWithProfitRmb / chargeKg) / SHIPPING.rmbPerUsd;
    return result;
  }

  function fmtUsd(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); }
  function fmtKg(n) { return (Math.round(n * 100) / 100).toFixed(2) + " kg"; }

  function productFromElement(el) {
    var slug = el.getAttribute("data-slug") || "";
    if (!slug && el.closest) {
      var card = el.closest("[data-slug]");
      if (card) el = card;
      slug = el.getAttribute("data-slug") || "";
    }
    if (!slug) return null;

    var meta = CATALOG[slug] || {};
    return {
      slug: slug,
      qty: 1,
      name: el.getAttribute("data-name") || meta.name || slug,
      image: el.getAttribute("data-image") || meta.image || "",
      scale: el.getAttribute("data-scale") || meta.scale || "",
      category: el.getAttribute("data-category") || meta.category || ""
    };
  }

  /* -------------------------------------------------------------------- API */

  function api(path, options) {
    options = options || {};

    if (!API_BASE) {
      return Promise.reject(new Error("The account service is not configured."));
    }

    var headers = { Accept: "application/json" };
    var init = {
      method: options.method || "GET",
      credentials: "include",
      headers: headers
    };

    if (options.body) {
      headers["Content-Type"] = "application/json";
      init.body = options.body;
    }

    return fetch(API_BASE + path, init).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var error = new Error(data && data.error ? data.error : "Something went wrong. Please try again.");
          error.status = res.status;
          throw error;
        }
        return data;
      });
    }, function () {
      throw new Error("Could not reach the account service. Please check your connection and try again.");
    });
  }

  /* --------------------------------------------------------------- topbar UI */

  function renderTopbar() {
    var label = state.user ? (String(state.user.name || "").split(/\s+/)[0] || "Account") : "Login";

    document.querySelectorAll("[data-auth-label]").forEach(function (el) {
      el.textContent = label;
    });

    document.querySelectorAll("[data-auth-open]").forEach(function (el) {
      var tag = (el.tagName || "").toLowerCase();
      if (tag === "a") el.setAttribute("href", "/account" + (state.user ? "" : "?tab=login"));
      el.setAttribute("aria-label", state.user ? "My account" : "Sign in or create an account");
    });

    var total = sumQty(state.cart);

    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = total > 99 ? "99+" : String(total);
      el.hidden = total === 0;
    });

    document.querySelectorAll("[data-cart-open]").forEach(function (el) {
      el.setAttribute("aria-label", total === 1 ? "Cart, 1 item" : "Cart, " + total + " items");
    });
  }

  /* -------------------------------------------------------------------- auth */

  function authMarkup() {
    return '' +
      '<div class="te-overlay" data-auth-modal hidden>' +
      '  <div class="te-modal" role="dialog" aria-modal="true" aria-labelledby="te-auth-title">' +
      '    <button class="te-close" type="button" data-auth-close aria-label="Close">&times;</button>' +
      '    <div class="te-modal-head">' +
      '      <span class="eyebrow">Wholesale Account</span>' +
      '      <h2 id="te-auth-title" data-auth-title>Sign in</h2>' +
      '    </div>' +
      '    <div class="te-auth-offer" data-auth-offer hidden><strong>New buyer gift:</strong> Register now and choose any <strong>6 free sample pieces</strong>. Samples are free — you only pay shipping.</div>' +
      '    <div class="te-tabs" data-auth-tabs>' +
      '      <button type="button" class="te-tab active" data-auth-tab="login">Sign in</button>' +
      '      <button type="button" class="te-tab" data-auth-tab="register">Create account</button>' +
      '    </div>' +
      '    <form class="te-form" data-auth-form="login" novalidate>' +
      '      <div class="field"><label for="te-login-email">Business email</label><input id="te-login-email" name="email" type="email" autocomplete="email" required /></div>' +
      '      <div class="field"><label for="te-login-password">Password</label><input id="te-login-password" name="password" type="password" autocomplete="current-password" required /></div>' +
      '      <p class="te-error" data-auth-error="login" role="alert"></p>' +
      '      <button class="btn btn-primary te-submit" type="submit">Sign in</button>' +
      '      <p class="form-note">New wholesale buyer? <button type="button" class="te-link" data-auth-tab="register">Create an account</button></p>' +
      '    </form>' +
      '    <form class="te-form" data-auth-form="register" hidden novalidate>' +
      '      <div class="field"><label for="te-reg-name">Full name</label><input id="te-reg-name" name="name" type="text" autocomplete="name" required /></div>' +
      '      <div class="field"><label for="te-reg-company">Company</label><input id="te-reg-company" name="company" type="text" autocomplete="organization" /></div>' +
      '      <div class="field"><label for="te-reg-email">Business email</label><input id="te-reg-email" name="email" type="email" autocomplete="email" required /></div>' +
      '      <div class="field"><label for="te-reg-code">Email verification code</label><div class="te-code-row"><input id="te-reg-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code" required /><button class="btn btn-secondary te-send-code" type="button" data-send-code="register">Send code</button></div><p class="form-note te-code-note" data-code-note></p></div>' +
      '      <div class="field"><label for="te-reg-password">Password (min. 8 characters)</label><input id="te-reg-password" name="password" type="password" autocomplete="new-password" minlength="8" required /></div>' +
      '      <p class="te-error" data-auth-error="register" role="alert"></p>' +
      '      <button class="btn btn-primary te-submit" type="submit">Create account</button>' +
      '      <p class="form-note">Already registered? <button type="button" class="te-link" data-auth-tab="login">Sign in</button></p>' +
      '    </form>' +
      '    <div class="te-account" data-auth-account hidden>' +
      '      <div class="te-account-card">' +
      '        <span class="te-account-avatar" data-account-initial aria-hidden="true"></span>' +
      '        <div><strong data-account-name></strong><span data-account-company></span><span data-account-email></span></div>' +
      '      </div>' +
      '      <button class="btn btn-secondary" type="button" data-auth-logout>Sign out</button>' +
      '      <p class="form-note">Your cart is saved to this account and available on any device you sign in from.</p>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  function ensureAuth() {
    if (authEl) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = authMarkup();
    authEl = wrap.firstElementChild;
    document.body.appendChild(authEl);

    authEl.addEventListener("click", function (event) {
      var target = event.target;

      if (target === authEl || target.closest("[data-auth-close]")) {
        closeAuth();
        return;
      }

      var tab = target.closest("[data-auth-tab]");
      if (tab) {
        var tabView = tab.getAttribute("data-auth-tab");
        setAuthView(tabView);
        track("account_tab_view", { tab: tabView, surface: "auth_modal" });
        return;
      }

      if (target.closest("[data-auth-logout]")) {
        handleLogout();
      }
    });

    authEl.querySelectorAll("[data-auth-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        handleAuthSubmit(form);
      });
    });
  }

  function setAuthView(view) {
    authView = view;

    if (!authEl) return;

    var loggedIn = Boolean(state.user);
    var tabs = authEl.querySelector("[data-auth-tabs]");
    var title = authEl.querySelector("[data-auth-title]");
    var loginForm = authEl.querySelector('[data-auth-form="login"]');
    var registerForm = authEl.querySelector('[data-auth-form="register"]');
    var account = authEl.querySelector("[data-auth-account]");

    if (loggedIn) renderAccount();

    tabs.hidden = loggedIn;
    title.textContent = loggedIn ? "My account" : view === "register" ? "Create your account" : "Sign in";

    var offer = authEl.querySelector("[data-auth-offer]");
    if (offer) offer.hidden = loggedIn || view !== "register";

    loginForm.hidden = loggedIn || view !== "login";
    registerForm.hidden = loggedIn || view !== "register";
    account.hidden = !loggedIn;

    authEl.querySelectorAll("[data-auth-tab]").forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-auth-tab") === view);
    });

    authEl.querySelectorAll("[data-auth-error]").forEach(function (el) { el.textContent = ""; });

    var focusTarget = loggedIn
      ? authEl.querySelector("[data-auth-logout]")
      : authEl.querySelector('.te-form:not([hidden]) input');

    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function openAuth(view) {
    ensureAuth();
    lastFocus = document.activeElement;
    authEl.hidden = false;
    document.body.classList.add("te-lock");

    if (state.user) {
      setAuthView("account");
    } else {
      setAuthView(view || "login");
    }
  }

  function closeAuth() {
    if (!authEl) return;
    authEl.hidden = true;
    unlockBody();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  function renderAccount() {
    if (!authEl || !state.user) return;

    var initial = String(state.user.name || state.user.email || "?").trim().charAt(0).toUpperCase();
    authEl.querySelector("[data-account-initial]").textContent = initial;
    authEl.querySelector("[data-account-name]").textContent = state.user.name || "";
    authEl.querySelector("[data-account-company]").textContent = state.user.company || "Wholesale buyer";
    authEl.querySelector("[data-account-email]").textContent = state.user.email || "";
  }

  function setAuthError(view, message) {
    if (!authEl) return;
    var el = authEl.querySelector('[data-auth-error="' + view + '"]');
    if (el) el.textContent = message || "";
  }

  function handleAuthSubmit(form) {
    var view = form.getAttribute("data-auth-form");
    var submit = form.querySelector(".te-submit");
    var email = (form.querySelector('[name="email"]').value || "").trim();
    var password = form.querySelector('[name="password"]').value || "";

    setAuthError(view, "");

    if (!email || !password) {
      setAuthError(view, "Please enter your email and password.");
      return;
    }

    var payload = { email: email, password: password };

    if (view === "register") {
      var name = (form.querySelector('[name="name"]').value || "").trim();
      var company = (form.querySelector('[name="company"]').value || "").trim();
      var code = ((form.querySelector('[name="code"]') || {}).value || "").trim();

      if (!name) {
        setAuthError(view, "Please enter your name.");
        return;
      }
      if (!/^\d{6}$/.test(code)) {
        setAuthError(view, "Please enter the 6-digit email verification code.");
        return;
      }
      if (password.length < 8) {
        setAuthError(view, "Password must be at least 8 characters long.");
        return;
      }
      payload.name = name;
      payload.company = company;
      payload.code = code;
    }

    var original = submit.textContent;
    submit.disabled = true;
    submit.textContent = view === "register" ? "Creating account..." : "Signing in...";

    api(view === "register" ? "/register.php" : "/login.php", {
      method: "POST",
      body: JSON.stringify(payload)
    }).then(function (data) {
      state.user = data.user;
      if (view === "register") track("sign_up", { method: "auth_modal" });
      form.reset();
      renderTopbar();
      renderAccount();
      setAuthView("account");
      var welcome = view === "register"
        ? "Account created! You can claim 6 free sample pieces (samples free, shipping only)."
        : "Welcome back, " + (state.user.name || "buyer") + "!";
      toast(welcome);
      return mergeGuestCart().then(loadServerCart).then(function () {
        if (state.pendingQuote) {
          state.pendingQuote = false;
          closeAuth();
          emailCart();
        }
      });
    }).catch(function (error) {
      setAuthError(view, error.message || "Something went wrong.");
    }).then(function () {
      submit.disabled = false;
      submit.textContent = original;
    });
  }

  function handleLogout() {
    api("/logout.php", { method: "POST", body: "{}" }).catch(function () {}).then(function () {
      state.user = null;
      state.cart = loadGuestCart();
      renderTopbar();
      renderCart();
      closeAuth();
      renderAccountPage();
      toast("You have been signed out.");
    });
  }

  /* -------------------------------------------------------------------- cart */

  function cartMarkup() {
    return '' +
      '<div class="te-overlay" data-cart-modal hidden>' +
      '  <aside class="te-drawer" role="dialog" aria-modal="true" aria-labelledby="te-cart-title">' +
      '    <div class="te-drawer-head">' +
      '      <div><span class="eyebrow">Your Selection</span><h2 id="te-cart-title">Cart <span class="te-cart-count" data-drawer-count></span></h2></div>' +
      '      <button class="te-close" type="button" data-cart-close aria-label="Close cart">&times;</button>' +
      '    </div>' +
      '    <div class="te-drawer-body" data-cart-body></div>' +
      '  </aside>' +
      '</div>';
  }

  function ensureCart() {
    if (cartEl) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = cartMarkup();
    cartEl = wrap.firstElementChild;
    document.body.appendChild(cartEl);

    cartEl.addEventListener("click", function (event) {
      var target = event.target;

      if (target === cartEl || target.closest("[data-cart-close]") || target.closest("[data-cart-continue]")) {
        closeCart();
        return;
      }

      var dec = target.closest("[data-cart-dec]");
      var inc = target.closest("[data-cart-inc]");
      var remove = target.closest("[data-cart-remove]");
      var quote = target.closest("[data-cart-quote]");
      var auth = target.closest("[data-cart-auth]");

      if (dec) {
        var decSlug = dec.getAttribute("data-cart-dec");
        var decItem = findItem(decSlug);
        if (decItem) updateQty(decSlug, decItem.qty - 1);
      } else if (inc) {
        var incSlug = inc.getAttribute("data-cart-inc");
        var incItem = findItem(incSlug);
        if (incItem) updateQty(incSlug, incItem.qty + 1);
      } else if (remove) {
        updateQty(remove.getAttribute("data-cart-remove"), 0);
      } else if (quote) {
        if (!state.user) {
          state.pendingQuote = true;
          closeCart();
          openAuth("register");
          toast("Create an account to claim 6 free samples and send your quote.");
          return;
        }
        emailCart();
      } else if (target.closest("[data-cart-checkout]")) {
        checkoutCart(target.closest("[data-cart-checkout]"));
      } else if (auth) {
        closeCart();
        openAuth("login");
      } else if (target.closest("[data-cart-register]")) {
        closeCart();
        openAuth("register");
      }
    });

    cartEl.addEventListener("input", function (event) {
      var t = event.target;
      if (t && t.matches && t.matches("[data-ship-zip]")) {
        state.ship.zip = t.value.trim();
        saveShip(state.ship);
        updateShippingResult();
      }
    });
    cartEl.addEventListener("change", function (event) {
      var t = event.target;
      if (t && t.matches && t.matches("[data-ship-remote]")) {
        state.ship.remote = !!t.checked;
        saveShip(state.ship);
        updateShippingResult();
      }
    });
  }

  function findItem(slug) {
    return state.cart.filter(function (item) { return item.slug === slug; })[0] || null;
  }

  function openCart() {
    ensureCart();
    lastFocus = document.activeElement;
    cartEl.hidden = false;
    document.body.classList.add("te-lock");
    renderCart();
    ensureRemoteZipsLoaded();
    var close = cartEl.querySelector("[data-cart-close]");
    if (close) close.focus({ preventScroll: true });
  }

  function closeCart() {
    if (!cartEl) return;
    cartEl.hidden = true;
    unlockBody();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  function unlockBody() {
    var authOpen = authEl && !authEl.hidden;
    var cartOpen = cartEl && !cartEl.hidden;
    if (!authOpen && !cartOpen) document.body.classList.remove("te-lock");
  }

  function shippingResultHtml() {
    var ship = state.ship || { zip: "", remote: false };
    var quote = calcShipping(state.cart, ship.zip, ship.remote);
    var zone = quote.zone;
    var html = '';
    if (quote.missing.length) {
      html += '<p class="te-ship-warn">Shipping estimate unavailable for: ' + esc(quote.missing.join(", ")) + '. We\'ll confirm freight in your quote.</p>';
    } else if (!ship.zip) {
      html += '<p class="te-ship-hint">Enter a US ZIP code to see the estimated freight.</p>';
    } else if (!zone || quote.unsupported) {
      html += '<p class="te-ship-warn">This ZIP code is not serviceable by this channel (US mainland 48 states only). Please contact us for options.</p>';
    } else {
      var zoneLabel = zone === "west" ? "West (7/8/9)" : zone === "central" ? "Central (4/5/6)" : "East (0/1/2/3)";
      var minNote = quote.chargeKg < 12 ? '<p class="te-ship-note">Channel minimum is 12 kg; freight is calculated at the 12 kg+ tier.</p>' : '';
      var remoteNote = quote.isRemote
        ? '<p class="te-ship-note">Remote / extended area detected' + (quote.remoteAuto ? ' by ZIP list' : '') + ': surcharge included (USD ' + fmtUsd((SHIPPING.remoteFeeRmb * (1 + SHIPPING.profitRate)) / SHIPPING.rmbPerUsd) + ').</p>'
        : (!remoteZipSet && /^\d{5}/.test(ship.zip) ? '<p class="te-ship-note">Remote-area ZIP list is loading; if your address is remote/extended, tick the box.</p>' : '');
      html += '' +
        '<div class="te-ship-result">' +
        '  <div class="te-ship-line"><span>Zone</span><strong>' + zoneLabel + '</strong></div>' +
        '  <div class="te-ship-line"><span>Cartons</span><strong>' + quote.cartons + '</strong></div>' +
        '  <div class="te-ship-line"><span>Actual gross weight</span><strong>' + fmtKg(quote.actualKg) + '</strong></div>' +
        '  <div class="te-ship-line"><span>Volume weight (L×W×H/5000)</span><strong>' + fmtKg(quote.volumeKg) + '</strong></div>' +
        '  <div class="te-ship-line"><span>Chargeable weight</span><strong>' + fmtKg(quote.chargeKg) + '</strong></div>' +
        (quote.isRemote ? '  <div class="te-ship-line"><span>Remote / extended surcharge</span><strong>' + fmtUsd((SHIPPING.remoteFeeRmb * (1 + SHIPPING.profitRate)) / SHIPPING.rmbPerUsd) + '</strong></div>' : '') +
        '  <div class="te-ship-line te-ship-total"><span>Estimated freight</span><strong>' + fmtUsd(quote.freightWithProfitUsd) + '</strong></div>' +
        '</div>' +
        minNote + remoteNote +
        '<p class="te-ship-note">Estimate based on ' + fmtKg(quote.chargeKg) + ' chargeable weight (MAX of actual and volume). Final freight is confirmed after address, carton count, and remote-area check.</p>';
    }
    return html;
  }

  function renderShipping() {
    var box = cartEl ? cartEl.querySelector("[data-ship-box]") : null;
    if (!box) return;
    var ship = state.ship || { zip: "", remote: false };
    var html = '' +
      '<div class="te-ship">' +
      '  <div class="te-ship-head">' +
      '    <strong>Estimate Shipping (USA)</strong>' +
      '    <span class="te-ship-badge">DDP · Tax included</span>' +
      '  </div>' +
      '  <p class="te-ship-sub">UPS ocean express. Enter ZIP code to calculate freight (USD). Profit included; product price quoted separately.</p>' +
      '  <div class="te-ship-row">' +
      '    <label class="te-ship-label" for="te-ship-zip">Delivery ZIP code</label>' +
      '    <input id="te-ship-zip" class="te-ship-input" data-ship-zip type="text" inputmode="numeric" maxlength="10" placeholder="e.g. 90001" value="' + esc(ship.zip) + '" />' +
      '  </div>' +
      '  <label class="te-ship-check"><input type="checkbox" data-ship-remote' + (ship.remote ? ' checked' : '') + ' /> <span>Remote / extended area (auto-detected when possible; adds surcharge)</span></label>' +
      '  <div data-ship-result>' + shippingResultHtml() + '</div>' +
      '</div>';
    box.innerHTML = html;
  }

  function updateShippingResult() {
    var box = cartEl ? cartEl.querySelector("[data-ship-result]") : null;
    if (!box) { renderShipping(); return; }
    box.innerHTML = shippingResultHtml();
  }

  function ensureRemoteZipsLoaded() {
    loadRemoteZips().then(function () {
      if (cartEl && !cartEl.hidden) updateShippingResult();
    });
  }

  function renderCart() {
    if (!cartEl) return;

    var body = cartEl.querySelector("[data-cart-body]");
    var total = sumQty(state.cart);
    var countEl = cartEl.querySelector("[data-drawer-count]");
    if (countEl) countEl.textContent = total ? "(" + total + ")" : "";

    if (!state.cart.length) {
      body.innerHTML = '' +
        '<div class="te-cart-empty">' +
        '  <span class="te-cart-empty-icon" aria-hidden="true">' +
        '    <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
        '  </span>' +
        '  <h3>Your cart is empty</h3>' +
        '  <p>Browse the model catalog and add the diecast &amp; alloy models you want quoted.</p>' +
        '  <button class="btn btn-primary" type="button" data-cart-continue>Browse models</button>' +
        '</div>';
      return;
    }

    var offerHtml = state.user
      ? '<div class="te-cart-offer"><strong>New buyer sample gift</strong><p>As a registered buyer, you can choose any <strong>6 free sample pieces</strong> on your first request. Samples are free — you only pay shipping. Mention "6 free samples" in your quote request.</p></div>'
      : '<div class="te-cart-offer"><strong>New buyer gift: 6 free samples</strong><p>Register a wholesale account and choose any <strong>6 free sample pieces</strong>. Samples are free — you only pay shipping.</p><button class="btn btn-primary" type="button" data-cart-register>Register to Claim Free Samples</button></div>';

    var product = calcProductTotal(state.cart);
    var quote = calcShipping(state.cart, (state.ship||{}).zip, (state.ship||{}).remote);
    var shippingKnown = quote.zone && !quote.unsupported && !quote.missing.length && (state.ship||{}).zip;
    var grand = product.totalUsd + (shippingKnown ? (quote.freightWithProfitUsd || 0) : 0);

    body.innerHTML = '' +
      '<div class="te-cart-items-head"><span>Selected items</span><span>' + total + ' item' + (total === 1 ? '' : 's') + '</span></div>' +
      '<div class="te-cart-items">' +
      state.cart.map(function (item) {
        var media = item.image
          ? '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy" />'
          : '<span class="te-cart-placeholder" aria-hidden="true"></span>';
        var meta = CATALOG[item.slug] || {};
        var qtyUnitLabel = typeof meta.cartonUsd === 'number' ? (item.qty + ' ctn') : ('Qty ' + item.qty);
        var line = (typeof meta.cartonUsd === 'number')
          ? ('<div class="te-cart-price">' + fmtUsd(meta.cartonUsd * item.qty) + ' <span class="te-cart-meta">(' + fmtUsd(meta.cartonUsd) + '/carton)</span></div>')
          : (typeof meta.unitUsd === 'number'
              ? ('<div class="te-cart-price">' + fmtUsd(meta.unitUsd) + ' <span class="te-cart-meta">/ piece · carton price on quote</span></div>')
              : '<div class="te-cart-price">Price on quote</div>');

        return '' +
          '<article class="te-cart-item">' +
          '  <div class="te-cart-media">' + media + '</div>' +
          '  <div class="te-cart-info">' +
          '    <strong>' + esc(item.name) + '</strong>' +
          '    <span class="te-cart-meta">' + esc([item.scale, item.category].filter(Boolean).join(" · ")) + '</span>' +
          line +
          '    <div class="te-qty" aria-label="Quantity">' +
          '      <button type="button" data-cart-dec="' + esc(item.slug) + '" aria-label="Decrease quantity of ' + esc(item.name) + '">&minus;</button>' +
          '      <span aria-live="polite">' + item.qty + '</span>' +
          '      <button type="button" data-cart-inc="' + esc(item.slug) + '" aria-label="Increase quantity of ' + esc(item.name) + '">+</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="te-cart-side">' +
          '    <span class="te-cart-qty-label">' + qtyUnitLabel + '</span>' +
          '    <button class="te-remove" type="button" data-cart-remove="' + esc(item.slug) + '" aria-label="Remove ' + esc(item.name) + '">Remove</button>' +
          '  </div>' +
          '</article>';
      }).join("") +
      '</div>' +
      offerHtml +
      '<div data-ship-box></div>' +
      '<div class="te-cart-summary">' +
      '  <div class="te-sum-line"><span>Products</span><strong>' + (product.missing.length ? 'Quote required' : fmtUsd(product.totalUsd)) + '</strong></div>' +
      '  <div class="te-sum-line"><span>Estimated shipping</span><strong>' + (shippingKnown ? fmtUsd(quote.freightWithProfitUsd) : ((state.ship||{}).zip ? 'To be confirmed' : 'Enter ZIP code')) + '</strong></div>' +
      '  <div class="te-sum-line total"><span>Estimated total</span><strong>' + (shippingKnown && !product.missing.length ? fmtUsd(grand) : '—') + '</strong></div>' +
      '</div>' +
      '<p class="te-pay-note">Checkout is for product + estimated US DDP freight. Final carton count, remote-area surcharge, and shipping address will be confirmed before shipment.</p>' +
      '<p class="te-cart-note">Curated lines with published carton pricing are sold by the carton. Other catalog listings are quote-only: quantity, MOQ, packing, price, and freight are confirmed in your quote.</p>' +
      '<div class="te-cart-actions">' +
      '  <button class="btn btn-primary" type="button" data-cart-checkout>Checkout with Stripe</button>' +
      '  <button class="btn btn-secondary te-cart-quote" type="button" data-cart-quote>' + (state.user ? 'Request a Quote Instead' : 'Register & Request Quote') + '</button>' +
      (state.user ? '' : '  <button class="btn btn-secondary" type="button" data-cart-auth>Already have an account? Sign in</button>') +
      '</div>';
    renderShipping();
  }

  function addToCart(item) {
    if (!item) return;

    var existing = findItem(item.slug);

    if (existing) {
      existing.qty = Math.min(existing.qty + 1, MAX_QTY);
    } else {
      state.cart.push({
        slug: item.slug,
        qty: 1,
        name: item.name,
        image: item.image,
        scale: item.scale,
        category: item.category
      });
    }

    renderTopbar();
    renderCart();
    openCart();

    if (state.user) {
      enqueueCart(function () {
        return api("/cart.php", {
          method: "POST",
          body: JSON.stringify({ op: "add", slug: item.slug, qty: 1 })
        }).then(function (data) {
          syncCart(data);
        }).catch(function (error) {
          toast(error.message, "error");
          loadServerCart();
        });
      });
    } else {
      saveGuestCart(state.cart);
    }

    toast("Added to cart. Enter ZIP code to estimate freight.");
  }

  function updateQty(slug, qty) {
    var item = findItem(slug);

    if (qty <= 0) {
      state.cart = state.cart.filter(function (entry) { return entry.slug !== slug; });
    } else if (item) {
      item.qty = clampQty(qty);
    }

    renderTopbar();
    renderCart();

    if (!state.user) {
      saveGuestCart(state.cart);
      return;
    }

    enqueueCart(function () {
      return api("/cart.php", {
        method: "POST",
        body: JSON.stringify(qty <= 0
          ? { op: "remove", slug: slug }
          : { op: "set", slug: slug, qty: clampQty(qty) })
      }).then(function (data) {
        syncCart(data);
      }).catch(function (error) {
        toast(error.message, "error");
        loadServerCart();
      });
    });
  }

  function enqueueCart(task) {
    cartQueue = cartQueue.then(task, task).catch(function () {});
    return cartQueue;
  }

  function syncCart(data) {
    state.cart = hydrateServer(data.items);
    renderTopbar();
    renderCart();
  }

  function loadServerCart() {
    return api("/cart.php").then(function (data) {
      state.cart = hydrateServer(data.items);
      renderTopbar();
      renderCart();
    }).catch(function () { /* keep the guest cart visible */ });
  }

  function mergeGuestCart() {
    var guest = loadGuestCart();
    if (!guest.length || !state.user) return Promise.resolve();

    var chain = Promise.resolve();

    guest.forEach(function (item) {
      chain = chain.then(function () {
        return api("/cart.php", {
          method: "POST",
          body: JSON.stringify({ op: "add", slug: item.slug, qty: item.qty })
        });
      });
    });

    return chain.then(function () {
      localStorage.removeItem(CART_KEY);
    }).catch(function () {
      // Leave the guest cart in place so nothing is silently lost.
    });
  }

  function checkoutCart(btn) {
    if (!state.cart.length) return;
    var ship = state.ship || { zip: "", remote: false };
    var product = calcProductTotal(state.cart);
    var quote = calcShipping(state.cart, ship.zip, ship.remote);
    if (product.missing.length) {
      toast("Some cart items need manual quote. Please use Request a Quote.", "error");
      return;
    }
    var zipInput = cartEl && cartEl.querySelector('[data-ship-zip]');
    var zipVal = (ship.zip || (zipInput ? zipInput.value : '') || '').trim();
    if (zipVal && zipVal !== ship.zip) {
      state.ship.zip = zipVal;
      saveShip(state.ship);
      quote = calcShipping(state.cart, state.ship.zip, state.ship.remote);
    }
    if (!zipVal || !/^\d{5}(-\d{4})?$/.test(zipVal)) {
      toast("Please enter a US ZIP code to calculate shipping before checkout.", "error");
      if (zipInput) zipInput.focus();
      return;
    }
    if (!quote.zone || quote.unsupported || quote.missing.length) {
      toast("Shipping is not available for this ZIP code. Please request a quote.", "error");
      return;
    }

    var original = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Redirecting to Stripe...'; }
    api('/checkout.php', {
      method: 'POST',
      body: JSON.stringify({
        items: state.cart.map(function (i) { return { slug: i.slug, qty: i.qty }; }),
        zip: ship.zip,
        remote: !!ship.remote,
        email: state.user ? state.user.email : ''
      })
    }).then(function (data) {
      if (data && data.url) {
        try {
          sessionStorage.setItem("te_pending_purchase", JSON.stringify({
            value: typeof data.totalUsd === "number" ? data.totalUsd : 0,
            currency: "USD",
            items: state.cart.map(function (i) { return { item_id: i.slug, item_name: i.name, quantity: i.qty }; })
          }));
        } catch (e) {}
        window.location.href = data.url;
        return;
      }
      throw new Error((data && data.error) || 'Checkout could not be started.');
    }).catch(function (err) {
      toast(err.message || 'Checkout failed.', 'error');
      if (btn) { btn.disabled = false; btn.textContent = original || 'Checkout with Stripe'; }
    });
  }

  function emailCart() {
    if (!state.cart.length) return;

    var subject = "Cart quotation request - " + state.cart.length + " model" + (state.cart.length === 1 ? "" : "s");
    var lines = state.cart.map(function (item, index) {
      var meta = [item.scale, item.category].filter(Boolean).join(", ");
      return (index + 1) + ". " + item.name + (meta ? " (" + meta + ")" : "") + " - qty: " + item.qty;
    });

    var body = [];

    if (state.user) {
      body.push("Name: " + (state.user.name || ""));
      body.push("Company: " + (state.user.company || ""));
      body.push("Account email: " + (state.user.email || ""));
      body.push("");
    }

    body.push("Items requested:");
    body = body.concat(lines);
    body.push("");

    var ship = state.ship || { zip: "", remote: false };
    var quote = calcShipping(state.cart, ship.zip, ship.remote);
    if (ship.zip) {
      body.push("Delivery ZIP code: " + ship.zip);
      body.push("Remote/extended area: " + (quote.isRemote ? "Yes" : "No") + (quote.remoteAuto ? " (matched ZIP list)" : (ship.remote ? " (manual)" : "")));
      if (quote.zone && !quote.unsupported && !quote.missing.length) {
        var zoneLabel = quote.zone === "west" ? "West" : quote.zone === "central" ? "Central" : "East";
        body.push("Estimated zone: " + zoneLabel);
        body.push("Actual gross weight: " + fmtKg(quote.actualKg));
        body.push("Volume weight (L*W*H/5000): " + fmtKg(quote.volumeKg));
        body.push("Chargeable weight: " + fmtKg(quote.chargeKg));
        body.push("Estimated freight (DDP, tax included): " + fmtUsd(quote.freightWithProfitUsd));
      } else if (quote.missing.length) {
        body.push("Estimated freight: to be confirmed (missing carton data for some items)");
      } else {
        body.push("Estimated freight: to be confirmed (ZIP not serviceable by this channel)");
      }
      body.push("");
    }

    if (state.user) {
      body.push("New buyer offer: I would like to claim the 6 free sample pieces (samples free, I pay shipping).");
      body.push("");
    }
    body.push("Please confirm product pricing, carton quantities, lead time, and final shipping cost for these models.");

    track("generate_lead", { lead_type: "cart_email", items: state.cart.length });
    window.location.href = "mailto:thrivingelephant@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(body.join("\n"));
  }

  /* ------------------------------------------------------------------- toast */

  function toast(message, kind) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "te-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }

    toastEl.textContent = message;
    toastEl.classList.toggle("te-toast-error", kind === "error");
    toastEl.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2800);
  }

  /* ------------------------------------------------------------------- focus */

  function trapFocus(event) {
    if (event.key !== "Tab") return;

    var panel = event.target.closest ? event.target.closest(".te-modal, .te-drawer") : null;
    if (!panel) return;

    var focusables = panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
    var visible = Array.prototype.filter.call(focusables, function (el) {
      return el.offsetParent !== null;
    });

    if (!visible.length) return;

    var first = visible[0];
    var last = visible[visible.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------- account page */

  function renderAccountPage() {
    var page = document.querySelector("[data-account-page]");
    if (!page) return;
    var guest = page.querySelector("[data-account-guest]");
    var dash = page.querySelector("[data-account-dashboard]");
    var params = new URLSearchParams(window.location.search || "");
    var tab = params.get("tab") === "register" ? "register" : "login";

    if (state.user) {
      if (guest) guest.hidden = true;
      if (dash) dash.hidden = false;
      var initial = String(state.user.name || state.user.email || "?").trim().charAt(0).toUpperCase();
      page.querySelectorAll("[data-account-initial]").forEach(function (el) { el.textContent = initial; });
      page.querySelectorAll("[data-account-name]").forEach(function (el) { el.textContent = state.user.name || ""; });
      page.querySelectorAll("[data-account-company]").forEach(function (el) { el.textContent = state.user.company || "Wholesale buyer"; });
      page.querySelectorAll("[data-account-email]").forEach(function (el) { el.textContent = state.user.email || ""; });
      var total = sumQty(state.cart);
      var cartCount = page.querySelector("[data-account-cart-count]");
      if (cartCount) cartCount.textContent = String(total);
      var cartCountLabel = page.querySelector("[data-account-cart-count-label]");
      if (cartCountLabel) cartCountLabel.textContent = total ? (total + " item" + (total===1?"":"s")) : "Empty";
      var offerClaim = page.querySelector("[data-account-offer-claim]");
      if (offerClaim) offerClaim.href = mailtoSampleRequest();
      var preview = page.querySelector("[data-account-cart-preview]");
      if (preview) {
        if (!state.cart.length) {
          preview.innerHTML = '<p class="form-note">Your cart is empty. Add products to request a quote and estimate US shipping.</p>';
        } else {
          preview.innerHTML = state.cart.slice(0,5).map(function(item){
            return '<div class="account-cart-row"><span>' + esc(item.name) + '</span><strong>' + (typeof (CATALOG[item.slug] || {}).cartonUsd === "number" ? item.qty + ' ctn' : 'Qty ' + item.qty) + '</strong></div>';
          }).join('') + (state.cart.length > 5 ? '<p class="form-note">+' + (state.cart.length - 5) + ' more item(s) in cart.</p>' : '');
        }
      }
      return;
    }

    if (dash) dash.hidden = true;
    if (guest) guest.hidden = false;
    setAccountPageTab(tab);
  }

  function setAccountPageTab(tab) {
    var page = document.querySelector("[data-account-page]");
    if (!page) return;
    page.querySelectorAll("[data-account-tab]").forEach(function (btn) {
      var active = btn.getAttribute("data-account-tab") === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    var login = page.querySelector('[data-account-form="login"]');
    var reg = page.querySelector('[data-account-form="register"]');
    var offer = page.querySelector("[data-account-offer]");
    if (login) login.hidden = tab !== "login";
    if (reg) reg.hidden = tab !== "register";
    if (offer) offer.hidden = tab !== "register";
    var title = page.querySelector("[data-account-page-title]");
    if (title) title.textContent = tab === "register" ? "Create your wholesale account" : "Sign in to your account";
  }

  function mailtoSampleRequest() {
    var subject = "6 free sample request - new wholesale buyer";
    var body = [];
    if (state.user) {
      body.push("Name: " + (state.user.name || ""));
      body.push("Company: " + (state.user.company || ""));
      body.push("Account email: " + (state.user.email || ""));
      body.push("");
    }
    body.push("I would like to claim the new buyer offer: 6 free sample pieces (samples free, I only pay shipping).");
    body.push("");
    body.push("Preferred sample models (list up to 6):");
    body.push("1. ");
    body.push("2. ");
    body.push("3. ");
    body.push("4. ");
    body.push("5. ");
    body.push("6. ");
    body.push("");
    body.push("Delivery ZIP code: ");
    body.push("Shipping address: ");
    return "mailto:thrivingelephant@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body.join("\n"));
  }

  function sendVerificationCode(form, purpose) {
    var emailInput = form.querySelector('[name="email"]');
    var email = ((emailInput && emailInput.value) || "").trim();
    var note = form.querySelector('[data-code-note]');
    var btn = form.querySelector('[data-send-code]');
    if (note) note.textContent = "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (note) note.textContent = "Enter a valid business email first.";
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
    api("/send_code.php", { method: "POST", body: JSON.stringify({ email: email, purpose: purpose || "register" }) })
      .then(function (data) {
        track("verification_code_requested", { purpose: purpose || "register" });
        if (note) note.textContent = (data && data.message) || "Verification code sent. Please check your email.";
        toast("Verification code sent to " + email + ".");
        var seconds = 60;
        if (btn) {
          btn.textContent = "Resend (" + seconds + "s)";
          var timer = setInterval(function () {
            seconds -= 1;
            if (seconds <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = "Send code"; }
            else btn.textContent = "Resend (" + seconds + "s)";
          }, 1000);
        }
      })
      .catch(function (err) {
        if (note) note.textContent = err.message || "Could not send code.";
        if (btn) { btn.disabled = false; btn.textContent = "Send code"; }
      });
  }

  function handleAccountPageSubmit(form) {
    var view = form.getAttribute("data-account-form");
    var submit = form.querySelector("[type='submit']");
    var email = (form.querySelector('[name="email"]').value || "").trim();
    var password = form.querySelector('[name="password"]').value || "";
    var errorEl = form.querySelector("[data-account-error]");
    if (errorEl) errorEl.textContent = "";
    if (!email || !password) { if (errorEl) errorEl.textContent = "Please enter your email and password."; return; }
    var payload = { email: email, password: password };
    if (view === "register") {
      var name = (form.querySelector('[name="name"]').value || "").trim();
      var company = (form.querySelector('[name="company"]').value || "").trim();
      var code = (form.querySelector('[name="code"]').value || "").trim();
      if (!name) { if (errorEl) errorEl.textContent = "Please enter your name."; return; }
      if (!/^\d{6}$/.test(code)) { if (errorEl) errorEl.textContent = "Please enter the 6-digit email verification code."; return; }
      if (password.length < 8) { if (errorEl) errorEl.textContent = "Password must be at least 8 characters long."; return; }
      payload.name = name; payload.company = company; payload.code = code;
    }
    var original = submit.textContent;
    submit.disabled = true; submit.textContent = view === "register" ? "Creating account..." : "Signing in...";
    api(view === "register" ? "/register.php" : "/login.php", { method: "POST", body: JSON.stringify(payload) })
      .then(function (data) {
        state.user = data.user;
        if (view === "register") track("sign_up", { method: "account_page" });
        form.reset();
        renderTopbar();
        var welcome = view === "register" ? "Account created! You can claim 6 free sample pieces (samples free, shipping only)." : "Welcome back, " + (state.user.name || "buyer") + "!";
        toast(welcome);
        return mergeGuestCart().then(loadServerCart).then(function () {
          renderAccountPage();
          if (state.pendingQuote) { state.pendingQuote = false; emailCart(); }
        });
      })
      .catch(function (error) { if (errorEl) errorEl.textContent = error.message || "Something went wrong."; })
      .then(function () { submit.disabled = false; submit.textContent = original; });
  }

  function trackCheckoutSuccess() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      if (params.get("checkout") !== "success") return;
      var sessionId = params.get("session_id") || "";
      if (sessionId && sessionStorage.getItem("te_purchase_tracked:" + sessionId)) return;
      if (sessionId) sessionStorage.setItem("te_purchase_tracked:" + sessionId, "1");
      var pending = null;
      try { pending = JSON.parse(sessionStorage.getItem("te_pending_purchase") || "null"); } catch (e) {}
      sessionStorage.removeItem("te_pending_purchase");
      var payload = { currency: (pending && pending.currency) || "USD" };
      if (sessionId) payload.transaction_id = sessionId;
      if (pending && typeof pending.value === "number" && pending.value > 0) payload.value = pending.value;
      if (pending && Array.isArray(pending.items)) payload.items = pending.items;
      track("purchase", payload);
    } catch (e) {}
  }

  /* -------------------------------------------------------------------- init */

  function init() {
    document.addEventListener("click", function (event) {
      var offerClaim = event.target.closest("[data-account-offer-claim]");
      if (offerClaim) track("sample_request_click", { surface: "account_page" });
      var pageTab = event.target.closest("[data-account-tab]");
      if (pageTab && event.target.closest("[data-account-page]")) {
        event.preventDefault();
        var pageTabView = pageTab.getAttribute("data-account-tab");
        setAccountPageTab(pageTabView);
        track("account_tab_view", { tab: pageTabView, surface: "account_page" });
        return;
      }
      var pageLogout = event.target.closest("[data-account-logout]");
      if (pageLogout) {
        event.preventDefault();
        handleLogout();
        return;
      }
      var sendCodeBtn = event.target.closest("[data-send-code]");
      if (sendCodeBtn) {
        event.preventDefault();
        var form = sendCodeBtn.closest("form");
        if (form) sendVerificationCode(form, sendCodeBtn.getAttribute("data-send-code") || "register");
        return;
      }
      var authTrigger = event.target.closest("[data-auth-open]");
      if (authTrigger) {
        var tag = (authTrigger.tagName || "").toLowerCase();
        var tab = authTrigger.getAttribute("data-auth-tab") || "login";
        // Topbar account icon/link goes to dedicated account page.
        if (tag === "a" || authTrigger.classList.contains("topbar-icon")) {
          if (tag === "a") return;
          event.preventDefault();
          window.location.href = "/account" + (state.user ? "" : "?tab=" + encodeURIComponent(tab));
          return;
        }
        event.preventDefault();
        openAuth(tab);
        return;
      }

      if (event.target.closest("[data-cart-open]")) {
        event.preventDefault();
        openCart();
        return;
      }

      var add = event.target.closest("[data-add-to-cart]");
      if (add) {
        event.preventDefault();
        addToCart(productFromElement(add));
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (authEl && !authEl.hidden) closeAuth();
        if (cartEl && !cartEl.hidden) closeCart();
        return;
      }
      trapFocus(event);
    });

    renderTopbar();

    trackCheckoutSuccess();

    if (!API_BASE) return;

    api("/me.php").then(function (data) {
      if (!data.user) return;
      state.user = data.user;
      renderTopbar();
      return mergeGuestCart().then(loadServerCart);
    }).catch(function () { /* stay in guest mode */ }).then(function () {
      renderAccountPage();
      renderTopbar();
      renderCart();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.TEStore = {
    state: state,
    addToCart: addToCart,
    openCart: openCart,
    openAuth: openAuth
  };
})();
