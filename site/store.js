/* Thriving Elephant - wholesale account & cart UI (vanilla JS, no build step) */
(function () {
  "use strict";

  var host = window.location.hostname;
  var API_BASE = (window.TE_API_BASE || (
    host === "localhost" || host === "127.0.0.1"
      ? "http://localhost:8898"
      : "https://api.thrivingelephant.xyz"
  )).replace(/\/+$/, "");

  var CART_KEY = "te_cart_v2";
  var MAX_QTY = 999;

  var CATALOG = {
    "gulf-toyota-pickup": { name: "1:32 Gulf Toyota Pickup Alloy Pullback Car", image: "/images/products/gulf-toyota-pickup-1.jpg", scale: "1:32", category: "Truck / Pickup" },
    "diecast-alloy-sedan": { name: "Diecast Alloy Sedan", image: "/images/hero-diecast.svg", scale: "1:18", category: "Car" },
    "diecast-excavator": { name: "Diecast Excavator", image: "/images/construction-series.svg", scale: "1:24", category: "Excavator" },
    "ducati-pullback-motorcycle": { name: "1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound", image: "/images/products/ducati-pullback-motorcycle-1.jpg", scale: "1:12", category: "Motorcycle" },
    "diecast-alloy-tractor": { name: "Diecast Alloy Tractor", image: "/images/sample-tractor.svg", scale: "1:16", category: "Tractor" },
    "kawasaki-inertia-motorcycle": { name: "1:16 Kawasaki Inertia Motorcycle with Lights", image: "/images/products/kawasaki-inertia-motorcycle-1.jpg", scale: "1:16", category: "Motorcycle" },
    "water-bird-inertia-motorcycle": { name: "1:16 Alloy Inertia Water Bird Motorcycle with Lights", image: "/images/products/water-bird-inertia-motorcycle-1.jpg", scale: "1:16", category: "Motorcycle" },
    "diecast-fighter-aircraft": { name: "Diecast Fighter Aircraft", image: "/images/sample-aircraft.svg", scale: "1:18", category: "Aircraft" }
  };

  var state = {
    user: null,
    cart: loadGuestCart(),
    syncing: false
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
        setAuthView(tab.getAttribute("data-auth-tab"));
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

      if (!name) {
        setAuthError(view, "Please enter your name.");
        return;
      }
      if (password.length < 8) {
        setAuthError(view, "Password must be at least 8 characters long.");
        return;
      }
      payload.name = name;
      payload.company = company;
    }

    var original = submit.textContent;
    submit.disabled = true;
    submit.textContent = view === "register" ? "Creating account..." : "Signing in...";

    api(view === "register" ? "/register.php" : "/login.php", {
      method: "POST",
      body: JSON.stringify(payload)
    }).then(function (data) {
      state.user = data.user;
      form.reset();
      renderTopbar();
      renderAccount();
      setAuthView("account");
      toast(view === "register" ? "Account created. Welcome!" : "Welcome back, " + (state.user.name || "buyer") + "!");
      return mergeGuestCart().then(loadServerCart);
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
      '    <div class="te-drawer-foot" data-cart-foot></div>' +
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
        emailCart();
      } else if (auth) {
        closeCart();
        openAuth("login");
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

  function renderCart() {
    if (!cartEl) return;

    var body = cartEl.querySelector("[data-cart-body]");
    var foot = cartEl.querySelector("[data-cart-foot]");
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
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = state.cart.map(function (item) {
      var media = item.image
        ? '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy" />'
        : '<span class="te-cart-placeholder" aria-hidden="true"></span>';

      return '' +
        '<article class="te-cart-item">' +
        '  <div class="te-cart-media">' + media + '</div>' +
        '  <div class="te-cart-info">' +
        '    <strong>' + esc(item.name) + '</strong>' +
        '    <span class="te-cart-meta">' + esc([item.scale, item.category].filter(Boolean).join(" · ")) + '</span>' +
        '    <div class="te-qty" aria-label="Quantity">' +
        '      <button type="button" data-cart-dec="' + esc(item.slug) + '" aria-label="Decrease quantity of ' + esc(item.name) + '">&minus;</button>' +
        '      <span aria-live="polite">' + item.qty + '</span>' +
        '      <button type="button" data-cart-inc="' + esc(item.slug) + '" aria-label="Increase quantity of ' + esc(item.name) + '">+</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="te-cart-side">' +
        '    <button class="te-remove" type="button" data-cart-remove="' + esc(item.slug) + '" aria-label="Remove ' + esc(item.name) + '">Remove</button>' +
        '  </div>' +
        '</article>';
    }).join("");

    foot.innerHTML = '' +
      '<p class="te-cart-note">Quantities are pieces. MOQ is 1 carton per item; final pricing is quoted per order.</p>' +
      (state.user
        ? '<button class="btn btn-primary te-cart-quote" type="button" data-cart-quote>Request a Quote for These Items</button>'
        : '<button class="btn btn-primary te-cart-quote" type="button" data-cart-quote>Request a Quote for These Items</button>' +
          '<button class="btn btn-secondary" type="button" data-cart-auth>Sign in to save this cart</button>');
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

    toast("Added to cart.");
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

  function emailCart() {
    if (!state.cart.length) return;

    var subject = "Cart quotation request - " + state.cart.length + " model" + (state.cart.length === 1 ? "" : "s");
    var lines = state.cart.map(function (item, index) {
      var meta = [item.scale, item.category].filter(Boolean).join(", ");
      return (index + 1) + ". " + item.name + (meta ? " (" + meta + ")" : "") + " - qty: " + item.qty + " pcs";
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
    body.push("Please confirm pricing, carton quantities, lead time, and shipping options for these models.");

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

  /* -------------------------------------------------------------------- init */

  function init() {
    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-auth-open]")) {
        event.preventDefault();
        openAuth("login");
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

    if (!API_BASE) return;

    api("/me.php").then(function (data) {
      if (!data.user) return;
      state.user = data.user;
      renderTopbar();
      return mergeGuestCart().then(loadServerCart);
    }).catch(function () { /* stay in guest mode */ });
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
