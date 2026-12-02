const filters = document.querySelectorAll(".filter");
const products = document.querySelectorAll("#product-grid .product");

filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;
    products.forEach((product) => {
      const show = filter === "all" || product.dataset.category === filter;
      product.classList.toggle("hidden", !show);
    });
  });
});

const form = document.getElementById("quote-form");
const status = document.getElementById("form-status");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = Object.fromEntries(new FormData(form).entries());
  const subject = `B2B Toy Inquiry - ${data.company || "New inquiry"}`;
  const body = [
    `Full Name: ${data.name || ""}`,
    `Company: ${data.company || ""}`,
    `Buyer Type: ${data.buyerType || ""}`,
    `Business Email: ${data.email || ""}`,
    `Phone / WhatsApp: ${data.phone || ""}`,
    `Country / Region: ${data.country || ""}`,
    `Product of Interest: ${data.product || ""}`,
    `Estimated Quantity: ${data.quantity || ""}`,
    `Target Timeline: ${data.timeline || ""}`,
    "",
    "Project Details:",
    data.message || "",
  ].join("\n");

  status.textContent = "Your email app should open now. Please send the pre-filled inquiry to complete your request.";
  window.location.href = `mailto:sales@thrivingelephant.xyz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
