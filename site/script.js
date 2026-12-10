const form = document.getElementById("quote-form");
const status = document.getElementById("form-status");
const productInput = document.getElementById("product");
const categorySelect = document.getElementById("category");
const scaleSelect = document.getElementById("scale");

const scrollToQuote = () => {
  const target = document.getElementById("quote");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
};

const setCategory = (category) => {
  if (!category) return;
  if (categorySelect) categorySelect.value = category;
  if (productInput && !productInput.value) {
    productInput.value = `${category} diecast / alloy model`;
  } else if (productInput) {
    // when user explicitly clicks a category, update product hint
    productInput.value = `${category} diecast / alloy model`;
  }
};

const setScale = (scale) => {
  if (!scale) return;
  if (scaleSelect) scaleSelect.value = scale;
};

const prefillFromParams = () => {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category");
  const scale = params.get("scale");
  const product = params.get("product");

  if (category) setCategory(category);
  if (scale) setScale(scale);
  if (product && productInput) productInput.value = product;

  if ((category || scale || product) && window.location.hash === "#quote") {
    // allow layout to settle then scroll
    setTimeout(scrollToQuote, 60);
  }
};

// Category search (categories page)
const searchInput = document.getElementById("category-search");
const categoryCards = Array.from(document.querySelectorAll(".cat-card"));
const categoryCount = document.getElementById("category-count");
const categoryEmpty = document.getElementById("category-empty");
const categoryGroups = Array.from(document.querySelectorAll(".category-group"));

const filterCategories = () => {
  const term = (searchInput?.value || "").trim().toLowerCase();
  let visible = 0;

  categoryCards.forEach((card) => {
    const name = (card.dataset.category || "").toLowerCase();
    const show = !term || name.includes(term);
    card.classList.toggle("hidden", !show);
    if (show) visible += 1;
  });

  categoryGroups.forEach((group) => {
    const groupVisible = group.querySelectorAll(".cat-card:not(.hidden)").length;
    group.classList.toggle("hidden", groupVisible === 0);
  });

  if (categoryCount) categoryCount.textContent = `${visible} of ${categoryCards.length} model types`;
  if (categoryEmpty) categoryEmpty.classList.toggle("hidden", visible > 0);
};

if (searchInput) {
  searchInput.addEventListener("input", filterCategories);
  filterCategories();
}

// Category card click
categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const category = card.dataset.category || "";
    if (!category) return;

    // On homepage (form exists) just prefill. On categories page, go to homepage quote.
    if (form && categorySelect) {
      setCategory(category);
      scrollToQuote();
      history.replaceState(null, "", `/?category=${encodeURIComponent(category)}#quote`);
    } else {
      window.location.href = `/?category=${encodeURIComponent(category)}#quote`;
    }
  });
});

// Scale card click -> prefill inquiry
document.querySelectorAll(".scale-card").forEach((card) => {
  card.addEventListener("click", () => {
    const scale = card.dataset.scale || "";
    if (!scale) return;
    if (form && scaleSelect) {
      setScale(scale);
      scrollToQuote();
      const params = new URLSearchParams(window.location.search);
      params.set("scale", scale);
      history.replaceState(null, "", `/?${params.toString()}#quote`);
    } else {
      window.location.href = `/?scale=${encodeURIComponent(scale)}#quote`;
    }
  });
});

// Product "Inquire" links -> prefill inquiry
document.querySelectorAll("[data-product]").forEach((link) => {
  link.addEventListener("click", (event) => {
    const product = link.dataset.product || "";
    if (!product) return;
    if (form && productInput) {
      event.preventDefault();
      productInput.value = product;
      scrollToQuote();
      const params = new URLSearchParams(window.location.search);
      params.set("product", product);
      history.replaceState(null, "", `/?${params.toString()}#quote`);
    }
    // if no form on page, the href already goes to /#quote; params handled on load via data-product? we'll also support query
  });
});

prefillFromParams();

// Quote form -> prefilled email
form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form).entries());
  const subject = `Diecast & Alloy Model Inquiry - ${data.company || "New inquiry"}`;
  const body = [
    `Full Name: ${data.name || ""}`,
    `Company: ${data.company || ""}`,
    `Buyer Type: ${data.buyerType || ""}`,
    `Business Email: ${data.email || ""}`,
    `Phone: ${data.phone || ""}`,
    `Country / Region: ${data.country || ""}`,
    `Model Type: ${data.category || ""}`,
    `Scale: ${data.scale || ""}`,
    `Product of Interest: ${data.product || ""}`,
    `Estimated Quantity: ${data.quantity || ""}`,
    `Target Timeline: ${data.timeline || ""}`,
    "",
    "Project Details:",
    data.message || "",
  ].join("\n");

  if (status) {
    status.textContent = "Your email app should open now. Please send the pre-filled inquiry to complete your request.";
  }
  window.location.href = `mailto:thrivingelephant@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Product detail gallery
const mainImage = document.getElementById('main-image');
const thumbs = Array.from(document.querySelectorAll('.thumb[data-src]'));
thumbs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const src = btn.dataset.src;
    const alt = btn.dataset.alt || '';
    if (mainImage && src) {
      mainImage.src = src;
      mainImage.alt = alt;
    }
    thumbs.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

// Hidden left category sidebar (categories page)
const sidebar = document.getElementById('category-sidebar');
const sidebarGroupsHost = document.getElementById('sidebar-groups');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const menuToggle = document.getElementById('category-menu-toggle');
const sidebarClose = document.getElementById('sidebar-close');
const sidebarReset = document.getElementById('sidebar-reset');

const buildSidebar = () => {
  if (!sidebarGroupsHost) return;
  sidebarGroupsHost.innerHTML = '';

  categoryGroups.forEach((group, index) => {
    const title = group.querySelector('.group-head h2')?.textContent.trim() || `Group ${index + 1}`;
    const wrapper = document.createElement('div');
    wrapper.className = 'sidebar-group';

    const heading = document.createElement('h3');
    heading.textContent = title;
    wrapper.appendChild(heading);

    const list = document.createElement('ul');
    list.className = 'sidebar-list';

    group.querySelectorAll('.cat-card').forEach((card) => {
      const name = (card.dataset.category || '').trim();
      if (!name) return;
      const item = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = name;
      btn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = name;
          searchInput.dispatchEvent(new Event('input'));
        }
        closeSidebar();
        document.getElementById('category-groups')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      item.appendChild(btn);
      list.appendChild(item);
    });

    wrapper.appendChild(list);
    sidebarGroupsHost.appendChild(wrapper);
  });
};

const openSidebar = () => {
  if (!sidebar) return;
  sidebar.classList.add('open');
  sidebar.setAttribute('aria-hidden', 'false');
  sidebarOverlay?.classList.add('open');
  menuToggle?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('sidebar-locked');
  sidebarClose?.focus();
};

const closeSidebar = () => {
  if (!sidebar) return;
  sidebar.classList.remove('open');
  sidebar.setAttribute('aria-hidden', 'true');
  sidebarOverlay?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('sidebar-locked');
};

buildSidebar();

menuToggle?.addEventListener('click', openSidebar);
sidebarClose?.addEventListener('click', closeSidebar);
sidebarOverlay?.addEventListener('click', closeSidebar);
sidebarReset?.addEventListener('click', () => {
  if (searchInput) {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
  }
  closeSidebar();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar?.classList.contains('open')) closeSidebar();
});
