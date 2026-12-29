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

// Category catalog (categories page): left category list + right product grid
const categoryGroupsData = [
  { name: "Cars, Racing & Road Vehicles", items: ["Car", "Muscle & Hot Rod", "Funny Car & Dragster", "Pace & Safety Cars", "Limousine", "Taxi", "UTV & SUV", "RV", "Van", "Wagon", "Motorcycle", "Scooter", "Bicycle"] },
  { name: "Construction & Farm Equipment", items: ["Excavator", "Loader", "Dozer", "Grader", "Scraper", "Road Roller", "Cold Planer", "Concrete Mixer", "Mobile Crane"] },
  { name: "Emergency, Military & Public Service", items: ["Fire Department", "Police Department", "Ambulance", "Military"] },
  { name: "Trucks, Farm & Utility Vehicles", items: ["Truck", "Bus", "Trailer", "Forklift", "Tractor", "Combine", "Grain Cart", "ATV"] },
  { name: "Aircraft, Marine & Space", items: ["Aircraft", "Helicopter", "Spacecraft", "Ships & Boats", "Submarine", "Tanks And AFV's"] },
];

const catalogProducts = [
  { slug: "gulf-toyota-pickup", name: "1:32 Alloy Pickup Truck Pullback Car Model (Blue & Orange Livery)", category: "Truck", scale: "1:32", image: "/images/products/gulf-toyota-pickup-1.jpg", href: "/products/gulf-toyota-pickup", note: "Alloy + ABS, pullback action, lights & music, opening doors. Blue-and-orange racing livery." },
  { slug: "ducati-pullback-motorcycle", name: "1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound", category: "Motorcycle", scale: "1:12", image: "/images/products/ducati-pullback-motorcycle-1.jpg", href: "/products/ducati-pullback-motorcycle", note: "Alloy + ABS, pullback forward drive, lights and sound, window box packaging." },
  { slug: "kawasaki-inertia-motorcycle", name: "1:16 Kawasaki Inertia Motorcycle with Lights", category: "Motorcycle", scale: "1:16", image: "/images/products/kawasaki-inertia-motorcycle-1.jpg", href: "/products/kawasaki-inertia-motorcycle", note: "Alloy + ABS, inertia forward drive, LED lights, 3 colours mixed per carton." },
  { slug: "water-bird-inertia-motorcycle", name: "1:16 Alloy Inertia Water Bird Motorcycle with Lights", category: "Motorcycle", scale: "1:16", image: "/images/products/water-bird-inertia-motorcycle-1.jpg", href: "/products/water-bird-inertia-motorcycle", note: "Alloy + ABS, inertia forward drive, LED lights, green / red / blue mixed per carton." },
];

const CURATED_SLUGS = new Set(catalogProducts.map((p) => p.slug));

// Products imported from the Alibaba seller account (see scripts/import-alibaba-products.js).
if (Array.isArray(window.TE_ALIBABA_PRODUCTS)) {
  catalogProducts.push(...window.TE_ALIBABA_PRODUCTS);
}

const categoryListEl = document.getElementById("category-list");
const productGridEl = document.getElementById("product-grid");
const productsTitleEl = document.getElementById("products-title");
const productsEmptyEl = document.getElementById("products-empty");
const catalogCountEl = document.getElementById("category-count");
const catalogSearchEl = document.getElementById("category-search");

let activeCategory = "All";
let activeScale = "All";
const initialParams = new URLSearchParams(window.location.search);
const queryCategory = initialParams.get("category");
const queryScale = initialParams.get("scale");
if (queryCategory && catalogProducts.some((p) => p.category === queryCategory)) activeCategory = queryCategory;
if (queryScale && catalogProducts.some((p) => p.scale === queryScale)) activeScale = queryScale;

const countFor = (name) => catalogProducts.filter((p) => p.category === name).length;

const SCALE_ORDER = ["1:10", "1:12", "1:14", "1:16", "1:30", "1:32", "1:34", "1:36", "1:38", "1:46", "1:60", "1:62", "1:64", "1:70", "1:72", "1:400", "Assorted"];
const availableScales = () => {
  const seen = new Set(catalogProducts.map((p) => p.scale).filter(Boolean));
  return Array.from(seen).sort((a, b) => {
    const ia = SCALE_ORDER.indexOf(a), ib = SCALE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
};
const scaleCount = (value) => catalogProducts.filter((p) => p.scale === value).length;
// Live site-wide counters + homepage's best-stocked scales
const scaleCountMap = {};
catalogProducts.forEach((p) => { if (p.scale) scaleCountMap[p.scale] = (scaleCountMap[p.scale] || 0) + 1; });
const realScaleCount = Object.keys(scaleCountMap).filter((s) => s !== "Assorted").length;
document.querySelectorAll('[data-stat="products"]').forEach((el) => { el.textContent = String(catalogProducts.length); });
document.querySelectorAll('[data-stat="scales"]').forEach((el) => { el.textContent = String(realScaleCount); });

const SCALE_META = {
  "1:72": ["Detailed Collector", "High-detail aircraft and military models in a compact display size."],
  "1:10": ["Large Format", "Oversized models with strong shelf impact for specialty displays."],
  "1:36": ["Mid-Size Assortment", "Versatile trucks and utility models for mixed retail assortments."],
  "1:14": ["Sport &amp; Racing", "Compact racing and motorcycle models for action-themed sets."],
  "1:16": ["Large Format", "Bigger models with strong shelf impact for farm, construction and RC-style lines."],
  "1:46": ["Value Assortment", "Affordable racing and road models for high-volume shelves."]
};
const topHomeScales = Object.keys(scaleCountMap)
  .filter((scale) => scale !== "Assorted")
  .sort((a, b) => scaleCountMap[b] - scaleCountMap[a] || a.localeCompare(b))
  .slice(0, 6);
const homeScaleGrid = document.getElementById("home-scale-cards");
if (homeScaleGrid) {
  homeScaleGrid.innerHTML = topHomeScales.map((scale) => {
    const meta = SCALE_META[scale] || [scale + " Models", "Diecast and alloy models available in " + scale + " scale."];
    return '<button class="card scale-card" type="button" data-scale="' + scale + '">' +
      '<span class="scale-value">' + scale + '</span>' +
      '<span class="scale-title">' + meta[0] + '</span>' +
      '<span class="scale-desc">' + meta[1] + '</span>' +
      '<span class="scale-count">' + scaleCountMap[scale] + ' products</span>' +
      '</button>';
  }).join("");
}



const IMG_DIMS = {
  "/images/products/alibaba-11000005633723.jpg": [800, 800],
  "/images/products/alibaba-1600073224649.jpg": [640, 640],
  "/images/products/alibaba-1600073238873.jpg": [640, 640],
  "/images/products/alibaba-1600078833337.jpg": [640, 640],
  "/images/products/alibaba-1600100939946.jpg": [640, 640],
  "/images/products/alibaba-1600101720452.jpg": [750, 800],
  "/images/products/alibaba-1600388457374.jpg": [640, 640],
  "/images/products/alibaba-1600390215872.jpg": [640, 640],
  "/images/products/alibaba-1600390432257.jpg": [750, 800],
  "/images/products/alibaba-1600425127479.jpg": [640, 640],
  "/images/products/alibaba-1600425354853.jpg": [640, 640],
  "/images/products/alibaba-1600425380336.jpg": [640, 640],
  "/images/products/alibaba-1600438548130.jpg": [640, 640],
  "/images/products/alibaba-1600453064095.jpg": [640, 640],
  "/images/products/alibaba-1600456072616.jpg": [640, 640],
  "/images/products/alibaba-1600643508010.jpg": [800, 800],
  "/images/products/alibaba-1600643542884.jpg": [800, 800],
  "/images/products/alibaba-1600644451699.jpg": [800, 800],
  "/images/products/alibaba-1600644930137.jpg": [800, 800],
  "/images/products/alibaba-1600645665104.jpg": [800, 800],
  "/images/products/alibaba-1600645893490.jpg": [800, 800],
  "/images/products/alibaba-1600647029379.jpg": [800, 800],
  "/images/products/alibaba-1600647193072.jpg": [800, 800],
  "/images/products/alibaba-1600647295776.jpg": [800, 800],
  "/images/products/alibaba-1600651342907.jpg": [1661, 1661],
  "/images/products/alibaba-1600660960129.jpg": [4520, 4519],
  "/images/products/alibaba-1600685624876.jpg": [800, 800],
  "/images/products/alibaba-1600717164058.jpg": [800, 800],
  "/images/products/alibaba-1600752576211.jpg": [800, 800],
  "/images/products/alibaba-1600805620698.jpg": [1500, 1500],
  "/images/products/alibaba-1600824047239.jpg": [750, 750],
  "/images/products/alibaba-1600860907866.jpg": [800, 800],
  "/images/products/alibaba-1600861526003.jpg": [800, 800],
  "/images/products/alibaba-1600889772916.jpg": [800, 800],
  "/images/products/alibaba-1600911449862.jpg": [1571, 1571],
  "/images/products/alibaba-1600911681599.jpg": [1500, 1475],
  "/images/products/alibaba-1600911898025.jpg": [1500, 1500],
  "/images/products/alibaba-1601714179987.jpg": [3024, 3024],
  "/images/products/alibaba-1601714327780.jpg": [3024, 3024],
  "/images/products/alibaba-1601714359364.jpg": [3024, 3024],
  "/images/products/alibaba-1601714412070.jpg": [3024, 3024],
  "/images/products/alibaba-1601718330361.jpg": [800, 800],
  "/images/products/alibaba-1601718783311.jpg": [800, 800],
  "/images/products/alibaba-1601919503961.jpg": [750, 867],
  "/images/products/alibaba-1601919581058.jpg": [2871, 3317],
  "/images/products/alibaba-1601919775620.jpg": [750, 867],
  "/images/products/alibaba-50046150909.jpg": [640, 640],
  "/images/products/alibaba-60690478300.jpg": [750, 750],
  "/images/products/alibaba-60735323434.jpg": [640, 640],
  "/images/products/alibaba-60735493437.jpg": [640, 640],
  "/images/products/alibaba-60767084151.jpg": [640, 640],
  "/images/products/alibaba-60768065637.jpg": [640, 640],
  "/images/products/alibaba-60777218163.jpg": [640, 640],
  "/images/products/alibaba-60777608710.jpg": [640, 640],
  "/images/products/alibaba-60794400396.jpg": [640, 640],
  "/images/products/alibaba-60837121158.jpg": [640, 640],
  "/images/products/alibaba-60837178758.jpg": [640, 640],
  "/images/products/alibaba-60837271553.jpg": [640, 640],
  "/images/products/alibaba-60837785189.jpg": [640, 640],
  "/images/products/alibaba-60838365900.jpg": [971, 999],
  "/images/products/alibaba-60838787456.jpg": [971, 999],
  "/images/products/alibaba-60839084663.jpg": [640, 640],
  "/images/products/alibaba-60839372175.jpg": [640, 640],
  "/images/products/alibaba-60839467085.jpg": [971, 999],
  "/images/products/alibaba-60839840649.jpg": [640, 640],
  "/images/products/alibaba-60839926253.jpg": [971, 999],
  "/images/products/alibaba-60839957779.jpg": [640, 640],
  "/images/products/alibaba-62049089501.jpg": [800, 800],
  "/images/products/alibaba-62049278949.jpg": [1000, 1000],
  "/images/products/alibaba-62049497324.jpg": [1000, 1000],
  "/images/products/alibaba-62050015505.jpg": [640, 640],
  "/images/products/alibaba-62050128695.jpg": [1075, 1075],
  "/images/products/alibaba-62050149831.jpg": [1000, 1000],
  "/images/products/alibaba-62050219476.jpg": [640, 640],
  "/images/products/alibaba-62050298830.jpg": [1000, 1000],
  "/images/products/alibaba-62050363870.jpg": [1299, 1299],
  "/images/products/alibaba-62066851204.jpg": [1410, 1241],
  "/images/products/alibaba-62067463305.jpg": [640, 640],
  "/images/products/alibaba-62574831044.jpg": [640, 640],
  "/images/products/ducati-pullback-motorcycle-1.jpg": [1100, 1100],
  "/images/products/ducati-pullback-motorcycle-2.jpg": [1280, 1280],
  "/images/products/ducati-pullback-motorcycle-3.jpg": [1400, 1400],
  "/images/products/gulf-toyota-pickup-1.jpg": [1280, 1280],
  "/images/products/gulf-toyota-pickup-2.jpg": [1280, 1280],
  "/images/products/gulf-toyota-pickup-3.jpg": [1280, 1280],
  "/images/products/kawasaki-inertia-motorcycle-1.jpg": [1280, 1280],
  "/images/products/kawasaki-inertia-motorcycle-2.jpg": [1280, 1280],
  "/images/products/kawasaki-inertia-motorcycle-3.jpg": [1100, 1100],
  "/images/products/water-bird-inertia-motorcycle-1.jpg": [1100, 1100],
  "/images/products/water-bird-inertia-motorcycle-2.jpg": [1280, 1280],
  "/images/products/water-bird-inertia-motorcycle-3.jpg": [1280, 1280]
};
const productCard = (p) => {
  const article = document.createElement("article");
  article.className = "card product";

  const detailHref = p.href || "";
  const quoteHref = "/?product=" + encodeURIComponent(p.name + " (" + p.scale + ")") + "&category=" + encodeURIComponent(p.category) + "&scale=" + encodeURIComponent(p.scale) + "#quote";

  const visual = document.createElement("a");
  visual.className = "product-visual product-visual-photo";
  visual.href = detailHref || quoteHref;
  visual.setAttribute("aria-label", p.name);

  const tag = document.createElement("span");
  tag.className = "scale-tag";
  tag.textContent = p.scale;
  visual.appendChild(tag);

  const img = document.createElement("img");
  img.src = p.image;
  img.alt = p.name;
  img.loading = "lazy";
  img.decoding = "async";
  const dims = IMG_DIMS[p.image];
  if (dims) { img.width = dims[0]; img.height = dims[1]; }
  visual.appendChild(img);
  article.appendChild(visual);

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = p.category;
  article.appendChild(badge);

  const h3 = document.createElement("h3");
  if (p.href) {
    const a = document.createElement("a");
    a.className = "product-title-link";
    a.href = p.href;
    a.textContent = p.name;
    h3.appendChild(a);
  } else {
    h3.textContent = p.name;
  }
  article.appendChild(h3);

  const desc = document.createElement("p");
  desc.textContent = p.note || "";
  article.appendChild(desc);

  const meta = document.createElement("div");
  meta.className = "product-meta";
  const moq = document.createElement("span");
  const isAlibaba = Boolean(p.isAlibaba || (p.slug && !CURATED_SLUGS.has(p.slug)));
  moq.textContent = isAlibaba && p.moq ? ("MOQ: " + p.moq + " pcs") : "MOQ: 1 carton";
  const link = document.createElement("a");
  if (detailHref) {
    link.href = detailHref;
    link.textContent = "View details";
  } else {
    link.href = quoteHref;
    link.textContent = "Request quote";
  }
  meta.appendChild(moq);
  meta.appendChild(link);
  article.appendChild(meta);

  if (p.slug) {
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-add";
    addBtn.dataset.addToCart = "";
    addBtn.dataset.slug = p.slug;
    addBtn.dataset.name = p.name;
    addBtn.dataset.image = p.image;
    addBtn.dataset.scale = p.scale;
    addBtn.dataset.category = p.category;
    addBtn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Add to cart';
    article.appendChild(addBtn);
  }

  return article;
};

const buildCategoryList = () => {
  if (!categoryListEl) return;
  const term = (catalogSearchEl?.value || "").trim().toLowerCase();
  categoryListEl.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "category-all" + (activeCategory === "All" ? " active" : "");
  const allLabel = document.createElement("span");
  allLabel.textContent = "All Products";
  const allCount = document.createElement("span");
  allCount.className = "cat-count";
  allCount.textContent = catalogProducts.length;
  allBtn.appendChild(allLabel);
  allBtn.appendChild(allCount);
  allBtn.addEventListener("click", () => selectCategory("All"));
  if (!term || "all products".includes(term)) categoryListEl.appendChild(allBtn);
  const scaleFilter = document.createElement("div");
  scaleFilter.className = "category-list-group scale-filter";
  const scaleHeading = document.createElement("h3");
  scaleHeading.textContent = "Scales";
  scaleFilter.appendChild(scaleHeading);
  const scaleUl = document.createElement("ul");
  const scaleOptions = [{ name: "All Scales", value: "All" }].concat(
    availableScales().map((value) => ({ name: value, value }))
  );
  scaleOptions.forEach((opt) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "category-link scale-link" + (activeScale === opt.value ? " active" : "");
    const label = document.createElement("span");
    label.textContent = opt.name;
    const count = document.createElement("span");
    count.className = "cat-count";
    count.textContent = opt.value === "All" ? catalogProducts.length : scaleCount(opt.value);
    btn.appendChild(label);
    btn.appendChild(count);
    btn.addEventListener("click", () => selectScale(opt.value));
    li.appendChild(btn);
    scaleUl.appendChild(li);
  });
  scaleFilter.appendChild(scaleUl);
  categoryListEl.appendChild(scaleFilter);


  categoryGroupsData.forEach((group) => {
    const items = group.items.filter((name) => countFor(name) > 0 && (!term || name.toLowerCase().includes(term)));
    if (!items.length) return;

    const block = document.createElement("div");
    block.className = "category-list-group";
    const heading = document.createElement("h3");
    heading.textContent = group.name;
    block.appendChild(heading);

    const ul = document.createElement("ul");
    items.forEach((name) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-link" + (activeCategory === name ? " active" : "");
      const label = document.createElement("span");
      label.textContent = name;
      const count = document.createElement("span");
      count.className = "cat-count";
      count.textContent = countFor(name);
      btn.appendChild(label);
      btn.appendChild(count);
      btn.addEventListener("click", () => selectCategory(name));
      li.appendChild(btn);
      ul.appendChild(li);
    });
    block.appendChild(ul);
    categoryListEl.appendChild(block);
  });

  if (!categoryListEl.children.length) {
    const empty = document.createElement("p");
    empty.className = "form-note";
    empty.textContent = "No model types match that search.";
    categoryListEl.appendChild(empty);
  }
};

const renderProducts = () => {
  if (!productGridEl) return;
  const list = catalogProducts.filter((p) =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (activeScale === "All" || p.scale === activeScale)
  );

  productGridEl.innerHTML = "";
  list.forEach((p) => productGridEl.appendChild(productCard(p)));

  const filtered = activeCategory !== "All" || activeScale !== "All";
  if (productsTitleEl) {
    productsTitleEl.textContent = activeCategory !== "All" && activeScale !== "All"
      ? (activeCategory + " · " + activeScale + " Scale")
      : activeScale !== "All"
      ? (activeScale + " Scale Models")
      : (activeCategory === "All" ? "All Products" : activeCategory);
  }
  if (catalogCountEl) catalogCountEl.textContent = list.length + (list.length === 1 ? " product" : " products") + (filtered ? " matching your filters" : "");

  if (productsEmptyEl) {
    const empty = list.length === 0;
    productsEmptyEl.classList.toggle("hidden", !empty);
    if (empty) {
      const note = productsEmptyEl.querySelector("p");
      if (note) note.textContent = "No listed products in " + (activeScale !== "All" ? activeScale + " scale" : activeCategory) + " yet. We can still source this model type - send us your target scale, quantity, and packaging requirements.";
    }
  }
};

const syncFilterUrl = () => {
  if (!productGridEl) return;
  const url = new URL(window.location.href);
  if (activeCategory === "All") url.searchParams.delete("category");
  else url.searchParams.set("category", activeCategory);
  if (activeScale === "All") url.searchParams.delete("scale");
  else url.searchParams.set("scale", activeScale);
  history.replaceState(null, "", url.pathname + url.search + url.hash);
};

const selectCategory = (name) => {
  activeCategory = name;
  buildCategoryList();
  renderProducts();
  syncFilterUrl();
  if (window.innerWidth < 900 && productGridEl) {
    productGridEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

const selectScale = (scale) => {
  activeScale = scale;
  buildCategoryList();
  renderProducts();
  syncFilterUrl();
  if (window.innerWidth < 900 && productGridEl) {
    productGridEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

if (categoryListEl) {
  buildCategoryList();
  renderProducts();
  catalogSearchEl?.addEventListener("input", buildCategoryList);
}

// Scale card click -> prefill inquiry
document.addEventListener("click", (event) => {
  const card = event.target.closest && event.target.closest(".scale-card");
  if (!card) return;
  const scale = card.dataset.scale || "";
  if (!scale) return;
  window.location.href = "/categories?scale=" + encodeURIComponent(scale);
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

// Track outbound inquiry emails (product page "Email This Product", sample claim) as GA4 generate_lead
document.addEventListener("click", (event) => {
  const link = event.target.closest && event.target.closest("a.btn[href^=\"mailto:\"]");
  if (!link || !window.teTrack) return;
  window.teTrack("generate_lead", {
    lead_type: "mailto_link",
    link_text: (link.textContent || "").trim().slice(0, 100),
    link_url: (link.getAttribute("href") || "").slice(0, 200)
  });
});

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

  if (window.teTrack) {
    window.teTrack("generate_lead", {
      lead_type: "quote_form",
      product_of_interest: data.product || "",
      category: data.category || "",
      scale: data.scale || ""
    });
  }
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

// Typewriter slogan (homepage)
const typeTarget = document.querySelector('.slogan-text');
if (typeTarget) {
  const host = typeTarget.closest('.slogan-motion');
  const phrase = (host && host.dataset && host.dataset.words) || 'move your shelves';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    typeTarget.textContent = phrase;
  } else {
    typeTarget.textContent = "";
    let index = 0;
    let deleting = false;
    const tick = () => {
      if (!deleting) {
        index += 1;
        typeTarget.textContent = phrase.slice(0, index);
        if (index >= phrase.length) {
          deleting = true;
          return setTimeout(tick, 1600);
        }
        return setTimeout(tick, 85);
      }
      index -= 1;
      typeTarget.textContent = phrase.slice(0, Math.max(index, 0));
      if (index <= 0) {
        deleting = false;
        return setTimeout(tick, 420);
      }
      return setTimeout(tick, 45);
    };
    setTimeout(tick, 600);
  }
}

// Floating Welcome Offer message widget (homepage)
(() => {
  const widget = document.getElementById("offer-widget");
  if (!widget) return;
  const toggle = widget.querySelector(".offer-widget-toggle");
  const closeBtn = widget.querySelector("[data-offer-close]");
  const setOpen = (open) => {
    widget.classList.toggle("open", open);
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
  };
  if (toggle) toggle.addEventListener("click", () => setOpen(!widget.classList.contains("open")));
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
  widget.querySelectorAll("[data-auth-open]").forEach((btn) => btn.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
})();

// YouTube facade: load the player only after a click
document.querySelectorAll(".video-facade").forEach((facade) => {
  const btn = facade.querySelector(".video-play");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const id = facade.dataset.youtubeId;
    if (!id) return;
    const frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    frame.title = facade.dataset.youtubeTitle || "YouTube video";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    facade.appendChild(frame);
    btn.remove();
  });
});

// GA4 select_content for catalog, quote and account links (delegated)
document.addEventListener("click", (event) => {
  const link = event.target.closest && event.target.closest("a[href]");
  if (!link || !window.teTrack) return;
  const href = link.getAttribute("href") || "";
  if (!/^(\/categories|\/products|\/#quote|\/account)/.test(href)) return;
  window.teTrack("select_content", {
    content_type: "link",
    item_id: href,
    link_text: (link.textContent || "").trim().replace(/\s+/g, " ").slice(0, 100)
  });
});
