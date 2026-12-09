const form = document.getElementById("quote-form");
const status = document.getElementById("form-status");
const productInput = document.getElementById("product");
const categorySelect = document.getElementById("category");
const scaleSelect = document.getElementById("scale");

const scrollToQuote = () => {
  const target = document.getElementById("quote");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
};

// Category search
const searchInput = document.getElementById("category-search");
const categoryCards = Array.from(document.querySelectorAll("#category-grid .cat-card"));
const categoryCount = document.getElementById("category-count");
const categoryEmpty = document.getElementById("category-empty");

const filterCategories = () => {
  const term = (searchInput?.value || "").trim().toLowerCase();
  let visible = 0;

  categoryCards.forEach((card) => {
    const name = (card.dataset.category || "").toLowerCase();
    const show = !term || name.includes(term);
    card.classList.toggle("hidden", !show);
    if (show) visible += 1;
  });

  if (categoryCount) categoryCount.textContent = `${visible} of ${categoryCards.length} categories`;
  if (categoryEmpty) categoryEmpty.classList.toggle("hidden", visible > 0);
};

searchInput?.addEventListener("input", filterCategories);

// Category card click -> prefill inquiry
categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const category = card.dataset.category || "";
    if (categorySelect) categorySelect.value = category;
    if (productInput) productInput.value = `${category} diecast / alloy model`;
    scrollToQuote();
  });
});

// Scale card click -> prefill inquiry
document.querySelectorAll(".scale-card").forEach((card) => {
  card.addEventListener("click", () => {
    const scale = card.dataset.scale || "";
    if (scaleSelect) scaleSelect.value = scale;
    scrollToQuote();
  });
});

// Product "Inquire" links -> prefill inquiry
document.querySelectorAll("[data-product]").forEach((link) => {
  link.addEventListener("click", () => {
    const product = link.dataset.product || "";
    if (productInput) productInput.value = product;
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
    `Model Category: ${data.category || ""}`,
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
