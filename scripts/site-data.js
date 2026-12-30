/**
 * Shared catalog data, page chrome and JSON-LD helpers for the Thriving
 * Elephant static site build scripts.
 *
 * Source of truth:
 *   - Curated in-house products (4 pages with known carton data) below
 *   - Alibaba catalog in site/alibaba-products.js (79 products)
 *
 * Run `node scripts/build-site.js` after changing catalog data so the static
 * pages, sitemap.xml, robots.txt and llms.txt stay in sync.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ga4HeadSnippet } = require("./ga4");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const ORIGIN = "https://thrivingelephant.com";
const TODAY = new Date().toISOString().slice(0, 10);
const LAST_MODIFIED = TODAY;

const CONTACT = {
  email: "thrivingelephant@gmail.com",
  phoneDisplay: "+1 (650) 695-1997",
  phoneHref: "+16506951997",
  address: "Lian Dong Road, Chenghai District, Shantou City, Guangdong, China 515800",
  hours: "Mon–Fri, 9:00–18:00 (GMT+8)",
  hoursShort: "Mon–Fri · 9:00–18:00 GMT+8",
  whatsapp: "https://wa.me/8615815304222?text=Hi%20Thriving%20Elephant%2C%20I%27m%20interested%20in%20your%20products",
  whatsappDisplay: "+86 158 1530 4222",
};

const CURATED_PRODUCTS = [
  {
    slug: "gulf-toyota-pickup",
    name: "1:32 Alloy Pickup Truck Pullback Car Model (Blue & Orange Livery)",
    category: "Truck",
    scale: "1:32",
    group: "Pickup Truck",
    images: [
      "/images/products/gulf-toyota-pickup-1.jpg",
      "/images/products/gulf-toyota-pickup-2.jpg",
      "/images/products/gulf-toyota-pickup-3.jpg",
    ],
    image: "/images/products/gulf-toyota-pickup-1.jpg",
    priceUsd: 2.33,
    cartonPriceUsd: 391.44,
    cartonQty: 168,
    moqLabel: "1 carton (168 pcs)",
    moqNumber: 168,
    model: "",
    status: "Available",
    description:
      "1:32 diecast alloy pickup truck pullback model with blue-and-orange racing livery, opening doors, lights and music. 1-carton MOQ, factory-direct from China. Request a wholesale quote.",
    metaDescription:
      "1:32 diecast alloy pickup truck pullback model with opening doors, lights, music, and blue-orange racing livery. 1-carton MOQ, factory-direct from China.",
    summary:
      "A 1:32 diecast alloy pickup truck model with blue-and-orange racing livery, pullback action, lights, music, and opening doors. Built for wholesale, gift, and souvenir programs with a 1-carton minimum order.",
    overview: [
      "This 1:32 alloy pickup truck is a diecast pullback model designed for retail shelves, gift assortments, and promotional programs. It combines a metal body with ABS plastic details, a pullback motor, lights and music, and opening doors for interactive play and display appeal.",
    ],
    specs: [
      ["Material", "Alloy + ABS plastic"],
      ["Functions", "Pullback action, lights & music, opening doors"],
      ["Product Size", "12.5 × 5 × 4.5 cm"],
      ["Product Weight", "111.4 g"],
      ["Packaging", "Window box"],
      ["Package Size", "16.5 × 7 × 8 cm"],
      ["Package Weight", "170.6 g"],
    ],
    packing: [
      ["Carton Qty", "168 pcs"],
      ["Inner Boxes", "2 inner boxes per carton"],
      ["Outer Carton Size", "52.5 × 52.5 × 72 cm"],
      ["Gross Weight", "30 kg"],
      ["Net Weight", "28 kg"],
    ],
    supplyNotes: [
      "Factory-direct supply from Chenghai, Shantou, China with export support.",
      "1-carton minimum per item; mix with other models to build an assortment.",
      "Custom livery, logo, and packaging available for OEM/ODM orders (subject to brand authorization where applicable).",
      "Suitable for US toy & gift wholesalers, European importers, independent gift shops, and online retailers.",
    ],
  },
  {
    slug: "ducati-pullback-motorcycle",
    name: "1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound",
    category: "Motorcycle",
    scale: "1:12",
    group: "Sport Motorcycle",
    images: [
      "/images/products/ducati-pullback-motorcycle-1.jpg",
      "/images/products/ducati-pullback-motorcycle-2.jpg",
      "/images/products/ducati-pullback-motorcycle-3.jpg",
    ],
    image: "/images/products/ducati-pullback-motorcycle-1.jpg",
    priceUsd: 2.54,
    cartonPriceUsd: 304.8,
    cartonQty: 120,
    moqLabel: "1 carton (120 pcs)",
    moqNumber: 120,
    model: "",
    status: "Available",
    description:
      "1:12 alloy Ducati-style pullback motorcycle with LED lights and sound effects. Alloy + ABS, friction pullback drive, window box packaging. 1-carton MOQ, factory-direct wholesale.",
    metaDescription:
      "1:12 alloy Ducati-style pullback motorcycle with LED lights and sound effects. Window box, 1-carton MOQ, factory-direct wholesale from China.",
    summary:
      "A 1:12 Ducati-style diecast motorcycle with pullback forward drive, built-in LED lights and sound effects. Made from alloy and ABS plastic and packed in a single-piece window box, it is sized for standout shelf display and wholesale, gift and souvenir programs with a 1-carton minimum order.",
    overview: [
      "This 1:12 Ducati-style motorcycle combines a diecast alloy body with ABS plastic details for a solid, display-ready feel. Pull it back and release for forward drive, with built-in lights and sound effects that add play and shelf appeal. Each bike is packed in a single-piece window box that shows the model clearly for retail display.",
    ],
    specs: [
      ["Material", "Alloy + ABS plastic"],
      ["Functions", "Pullback forward drive, lights and sound"],
      ["Product Size", "15 × 7.5 × 8 cm"],
      ["Product Weight", "144.7 g"],
      ["Packaging", "Single-piece window box"],
      ["Package Size", "17 × 8 × 10.5 cm"],
      ["Package Weight", "222.7 g"],
    ],
    packing: [
      ["Carton Qty", "120 pcs"],
      ["Inner Boxes", "2 inner boxes per carton"],
      ["Outer Carton Size", "72 × 44 × 70.5 cm"],
      ["Gross Weight", "30 kg"],
      ["Net Weight", "28 kg"],
    ],
    supplyNotes: [
      "Factory-direct supply from Chenghai, Shantou, China with export support.",
      "1-carton minimum per item; mix with other models to build an assortment.",
      "Custom colours, logo, and packaging available for OEM/ODM orders (subject to brand authorization where applicable).",
      "Suitable for US toy & gift wholesalers, European importers, independent gift shops, and online retailers.",
    ],
  },
  {
    slug: "kawasaki-inertia-motorcycle",
    name: "1:16 Kawasaki Inertia Motorcycle with Lights",
    category: "Motorcycle",
    scale: "1:16",
    group: "Inertia Motorcycle",
    images: [
      "/images/products/kawasaki-inertia-motorcycle-1.jpg",
      "/images/products/kawasaki-inertia-motorcycle-2.jpg",
      "/images/products/kawasaki-inertia-motorcycle-3.jpg",
    ],
    image: "/images/products/kawasaki-inertia-motorcycle-1.jpg",
    priceUsd: 1.5,
    cartonPriceUsd: 252.0,
    cartonQty: 168,
    moqLabel: "1 carton (168 pcs)",
    moqNumber: 168,
    model: "",
    status: "Available",
    description:
      "1:16 Kawasaki inertia motorcycle diecast model with LED lights and friction forward drive, in yellow, red and blue. 1-carton MOQ, 168 pcs per carton, factory-direct wholesale.",
    metaDescription:
      "1:16 Kawasaki-style inertia motorcycle with LED lights, friction drive, and three mixed colours per carton. 1-carton MOQ, factory-direct from China.",
    summary:
      "A 1:16 Kawasaki-style diecast motorcycle with inertia (friction) forward drive and built-in LED lights. Supplied in yellow, red and blue, mixed three colours to a carton for wholesale, gift and souvenir programs with a 1-carton minimum order.",
    overview: [
      "This 1:16 Kawasaki inertia motorcycle combines a diecast alloy body with ABS plastic details and a friction motor that keeps the bike rolling after a push. Built-in LED lights add shelf appeal, and the single-piece window box displays the model clearly. Yellow, red and blue are mixed in every carton, making it easy to build a colourful counter or shelf assortment.",
    ],
    specs: [
      ["Material", "Alloy + ABS plastic"],
      ["Functions", "Inertia (friction) forward drive, LED lights"],
      ["Colours", "Yellow / Red / Blue (mixed in carton)"],
      ["Product Size", "10.2 × 4.6 × 5.5 cm"],
      ["Product Weight", "63.1 g"],
      ["Packaging", "Single-piece window box"],
      ["Package Size", "14.5 × 6 × 9.5 cm"],
      ["Package Weight", "115.8 g"],
    ],
    packing: [
      ["Carton Qty", "168 pcs"],
      ["Inner Boxes", "2 inner boxes per carton"],
      ["Colour Assortment", "3 colours mixed (yellow / red / blue)"],
      ["Outer Carton Size", "72 × 48.5 × 56 cm"],
      ["Gross Weight", "22.7 kg"],
      ["Net Weight", "19.5 kg"],
    ],
    supplyNotes: [
      "Factory-direct supply from Chenghai, Shantou, China with export support.",
      "1-carton minimum per item; mix with other models to build an assortment.",
      "Custom colours, logo, and packaging available for OEM/ODM orders (subject to brand authorization where applicable).",
      "Suitable for US toy & gift wholesalers, European importers, independent gift shops, and online retailers.",
    ],
  },
  {
    slug: "water-bird-inertia-motorcycle",
    name: "1:16 Alloy Inertia Water Bird Motorcycle with Lights",
    category: "Motorcycle",
    scale: "1:16",
    group: "Inertia Motorcycle",
    images: [
      "/images/products/water-bird-inertia-motorcycle-1.jpg",
      "/images/products/water-bird-inertia-motorcycle-2.jpg",
      "/images/products/water-bird-inertia-motorcycle-3.jpg",
    ],
    image: "/images/products/water-bird-inertia-motorcycle-1.jpg",
    priceUsd: 1.5,
    cartonPriceUsd: 252.0,
    cartonQty: 168,
    moqLabel: "1 carton (168 pcs)",
    moqNumber: 168,
    model: "",
    status: "Available",
    description:
      "1:16 alloy inertia Water Bird motorcycle with LED lights and friction forward drive, in green, red and blue. 1-carton MOQ, 168 pcs per carton, factory-direct wholesale.",
    metaDescription:
      "1:16 alloy Water Bird inertia motorcycle with LED lights and friction drive, in green, red, and blue. 1-carton MOQ, factory-direct from China.",
    summary:
      "A 1:16 adventure-style “Water Bird” motorcycle model in diecast alloy and ABS plastic, with an inertia (friction) forward drive and built-in LED lights. Supplied in green, red and blue, mixed three colours to a carton for wholesale, gift and souvenir programs with a 1-carton minimum order.",
    overview: [
      "This 1:16 “Water Bird” adventure motorcycle pairs a diecast alloy body with ABS plastic details and a friction motor that keeps the bike rolling after a push. Built-in LED lights add shelf appeal, while the single-piece window box shows the model clearly. Green, red and blue are mixed in every carton, so a single order builds a colourful counter or shelf assortment.",
    ],
    specs: [
      ["Material", "Alloy + ABS plastic"],
      ["Functions", "Inertia (friction) forward drive, LED lights"],
      ["Colours", "Green / Red / Blue (mixed in carton)"],
      ["Product Size", "10.8 × 4.6 × 5.5 cm"],
      ["Product Weight", "65.2 g"],
      ["Packaging", "Single-piece window box"],
      ["Package Size", "14.5 × 6 × 9.5 cm"],
      ["Package Weight", "115.5 g"],
    ],
    packing: [
      ["Carton Qty", "168 pcs"],
      ["Inner Boxes", "2 inner boxes per carton"],
      ["Colour Assortment", "3 colours mixed (green / red / blue)"],
      ["Outer Carton Size", "72 × 48.5 × 56 cm"],
      ["Gross Weight", "23 kg"],
      ["Net Weight", "19.8 kg"],
    ],
    supplyNotes: [
      "Factory-direct supply from Chenghai, Shantou, China with export support.",
      "1-carton minimum per item; mix with other models to build an assortment.",
      "Custom colours, logo, and packaging available for OEM/ODM orders (subject to brand authorization where applicable).",
      "Suitable for US toy & gift wholesalers, European importers, independent gift shops, and online retailers.",
    ],
  },
];

// Display order: large to small.
const SCALE_ORDER = [
  "1:10",
  "1:12",
  "1:14",
  "1:16",
  "1:30",
  "1:32",
  "1:34",
  "1:36",
  "1:38",
  "1:46",
  "1:60",
  "1:62",
  "1:64",
  "1:70",
  "1:72",
  "1:400",
];

const SCALE_INFO = {
  "1:10": { label: "Large format", use: "Large display pieces and specialty gift lines" },
  "1:12": { label: "Large format", use: "Display motorcycles and feature models" },
  "1:14": { label: "Large format", use: "Action motorcycles and RC-style assortment lines" },
  "1:16": { label: "Large format", use: "Motorcycles, farm and RC-style lines with strong shelf presence" },
  "1:30": { label: "Mid-size", use: "Trucks and utility vehicles for gift assortments" },
  "1:32": { label: "Mid-size", use: "Pickups, construction and DIY models for mid-size retail sets" },
  "1:34": { label: "Mid-size", use: "Compact truck and utility models" },
  "1:36": { label: "Mid-size", use: "Value trucks, buses and cars for mixed shelves" },
  "1:38": { label: "Mid-size", use: "Feature trucks with opening parts and lights" },
  "1:46": { label: "Mid-size", use: "Value racing and road-car assortments" },
  "1:60": { label: "Compact", use: "Tanks and compact military models" },
  "1:62": { label: "Compact", use: "Cartoon and pull-back cars for impulse displays" },
  "1:64": { label: "Compact", use: "Mini diecast cars and rescue vehicles for high-volume shelves" },
  "1:70": { label: "Compact", use: "Small novelty pull-back models" },
  "1:72": { label: "Compact", use: "Detailed aircraft and military models in a space-saving size" },
  "1:400": { label: "Mini", use: "Small aircraft models for specialist displays and gifting" },
};

const CATEGORY_GROUPS = [
  {
    name: "Cars, Racing & Road Vehicles",
    items: [
      "Car",
      "Muscle & Hot Rod",
      "Funny Car & Dragster",
      "Pace & Safety Cars",
      "Limousine",
      "Taxi",
      "UTV & SUV",
      "RV",
      "Van",
      "Wagon",
      "Motorcycle",
      "Scooter",
      "Bicycle",
    ],
  },
  {
    name: "Construction & Farm Equipment",
    items: [
      "Excavator",
      "Loader",
      "Dozer",
      "Grader",
      "Scraper",
      "Road Roller",
      "Cold Planer",
      "Concrete Mixer",
      "Mobile Crane",
    ],
  },
  {
    name: "Emergency, Military & Public Service",
    items: ["Fire Department", "Police Department", "Ambulance", "Military"],
  },
  {
    name: "Trucks, Farm & Utility Vehicles",
    items: ["Truck", "Bus", "Trailer", "Forklift", "Tractor", "Combine", "Grain Cart", "ATV"],
  },
  {
    name: "Aircraft, Marine & Space",
    items: ["Aircraft", "Helicopter", "Spacecraft", "Ships & Boats", "Submarine", "Tanks And AFV's"],
  },
];

// The eight categories with two or more listed products become category hubs.
// Every category with products (including single-product ones) still links to
// the filtered catalog.
const CATEGORY_HUB_COPY = {
  Aircraft: {
    title: "Diecast Aircraft Models",
    h1: "Wholesale Diecast Aircraft Models",
    blurb:
      "Fighter jets, bombers, UAVs, and light aircraft models in pull-back and feature formats. Our aircraft range covers display-friendly and gift-ready diecast and alloy planes for hobby shops, gift retailers, and online stores.",
    notes: [
      "Listings include 1:72 compact aircraft plus assorted-scale pull-back, lights-and-sound models.",
      "Mix aircraft with helicopters, tanks, and spacecraft to build a military or aviation-themed assortment.",
      "Carton packing, MOQ, and freight are confirmed with your quote for each model.",
    ],
  },
  Car: {
    title: "Diecast Car Models",
    h1: "Wholesale Diecast Car Models",
    blurb:
      "Mini 1:64 cars, 1:36 pull-backs, RC racers, and multi-piece vehicle sets. A broad car range makes it easy to build impulse-buy displays, party-favour assortments, and value gift lines.",
    notes: [
      "Choose compact 1:64 and assorted-scale cars for high-volume shelves, or RC models for feature-led displays.",
      "Several models ship in multi-colour or multi-piece sets that simplify building a mixed carton.",
      "Ask for mixed-SKU quotes to test body styles and colours before committing to larger volumes.",
    ],
  },
  Motorcycle: {
    title: "Diecast Motorcycle Models",
    h1: "Wholesale Diecast Motorcycle Models",
    blurb:
      "Inertia and pull-back alloy motorcycles with lights and sound, from compact 1:16 bikes to 1:12 display models. These shelf-ready bikes suit gift shops, toy retailers, and promotional programs.",
    notes: [
      "1:16 inertia motorcycles mix three colours per carton for an instantly colourful display.",
      "Our 1:12 pull-back sport bike adds lights and sound for a stronger feature story.",
      "Pair motorcycles with 1:10 alloy bicycles for a wheel-and-motion themed assortment.",
    ],
  },
  Truck: {
    title: "Diecast Truck Models",
    h1: "Wholesale Diecast Truck Models",
    blurb:
      "Pickup trucks, 1:30 and 1:36 pull-backs, graffiti-style trucks, and RC monster trucks. Truck models are steady sellers for gift assortments, construction-themed shelves, and promotional lines.",
    notes: [
      "Our 1:32 pickup includes opening doors, lights, and music with confirmed carton data.",
      "Value 1:36 and 1:38 trucks come in high-carton quantities for volume programs.",
      "Ask to mix truck SKUs with excavators and trailers for a construction truck model assortment.",
    ],
  },
  Bicycle: {
    title: "Diecast Bicycle Models",
    h1: "Wholesale Diecast & Alloy Bicycle Models",
    blurb:
      "1:10 retro, vintage, and custom finger bikes in diecast alloy. Compact collectible bicycles work well in hobby shops, gift counters, and cycling-themed retail displays.",
    notes: [
      "All listed bicycle models are 1:10 scale alloy collectibles with smaller carton quantities.",
      "Good fit for collector counters, cycling shops, and add-on gift purchases.",
      "Custom colours and packaging can be discussed for minimum quantities — ask for a quote.",
    ],
  },
  Excavator: {
    title: "Diecast Excavator Models",
    h1: "Wholesale Diecast Excavator Models",
    blurb:
      "Alloy excavators and engineering vehicle sets for construction-themed assortments. These models suit gift shops, toy departments, and online retailers looking for construction play and display.",
    notes: [
      "Listings include single excavators, engineering vehicle sets, and a 1:32 DIY model.",
      "Combine with our truck range to build a construction site assortment.",
      "Confirm scale, functions, and carton details on your quote before ordering.",
    ],
  },
  Helicopter: {
    title: "Diecast Helicopter Models",
    h1: "Wholesale Diecast Helicopter Models",
    blurb:
      "Pull-back and light-and-sound diecast helicopters, including a 1:400 V-22 Osprey. A compact range for aviation displays, gift assortments, and impulse shelves.",
    notes: [
      "Mix helicopters with our aircraft models for a complete aviation-themed shelf.",
      "Pull-back models include lights and sound for interactive play.",
      "Ask about mixed-SKU cartons to test several helicopter styles together.",
    ],
  },
  Bus: {
    title: "Diecast Bus Models",
    h1: "Wholesale Diecast Bus Models",
    blurb:
      "A compact bus selection covering a 4-channel RC city bus and a 1:36 pull-back bus with light and music. Useful for vehicle assortments and transit-themed gift lines.",
    notes: [
      "The RC city bus is a feature piece; the 1:36 pull-back bus is a value add-on.",
      "Pair with cars and trucks to build a city-traffic assortment.",
      "Request a quote to confirm functions, carton packing, and current availability.",
    ],
  },
};

// 6–10 hub pages recommended by the SEO audit: 8 category hubs + 2 scale hubs.
const SCALE_HUB_COPY = {
  "1:72": {
    slug: "1-72",
    title: "1:72 Diecast Models – Wholesale Aircraft & Military | Thriving Elephant",
    h1: "1:72 Scale Diecast & Alloy Models",
    blurb:
      "1:72 is one of the most practical scales for wholesale aircraft and military models: detailed enough for collectors, compact enough to display in volume and ship efficiently. Our 1:72 range focuses on diecast aircraft with pull-back and feature functions.",
    notes: [
      "1:72 models fit neatly on hobby-shop shelves and take up less carton space than large-format models.",
      "Mix 1:72 aircraft with 1:60 tanks or assorted-scale helicopters for a military/aviation theme.",
      "Carton quantity and packing are confirmed in your quote for each model.",
    ],
  },
  "1:16": {
    slug: "1-16",
    title: "1:16 Diecast Models – Wholesale Motorcycles & RC | Thriving Elephant",
    h1: "1:16 Scale Diecast & Alloy Models",
    blurb:
      "1:16 scale gives strong shelf presence without the footprint of large-format display pieces. Our 1:16 range includes inertia motorcycles with lights and a farm tractor, plus curated boxed motorcycles with confirmed carton data.",
    notes: [
      "Our curated 1:16 Kawasaki and Water Bird motorcycles ship 168 pcs per carton with confirmed carton weights.",
      "The 1:16 farm tractor is an on-request item — confirm availability and packing in your quote.",
      "Pair 1:16 models with 1:12 and 1:14 motorcycles for a tiered motorcycle display.",
    ],
  },
  "1:64": {
    slug: "1-64",
    title: "1:64 Diecast Car Wholesale & Miniature Models | Thriving Elephant",
    h1: "1:64 Diecast Car Wholesale & Miniature Models",
    blurb:
      "1:64 is the classic diecast size for cars, rescue vehicles, and impulse-buy assortments: small enough for high-volume displays and counter boxes, detailed enough for collectors. Our 1:64 listings include mini alloy cars and a friction-powered fire rescue vehicle, with reference prices and MOQs on every product page.",
    notes: [
      "1:64 works as a volume line for gift shops, counter displays, party-favour assortments, and online single-piece sales.",
      "MOQs on 1:64 listings are shown in pieces; mix 1:64 cars with fire-rescue and service vehicles to build a themed mini fleet.",
      "Pair 1:64 with larger 1:32 or 1:36 models so a display covers both impulse-buy and hero pieces.",
      "Carton quantity, packing, and freight for 1:64 models are confirmed in your quote.",
    ],
  },
};

let cachedAlibaba = null;
function loadAlibabaProducts() {
  if (cachedAlibaba) return cachedAlibaba;
  const file = path.join(SITE_DIR, "alibaba-products.js");
  const code = fs.readFileSync(file, "utf8");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: file });
  const list = sandbox.window.TE_ALIBABA_PRODUCTS;
  if (!Array.isArray(list) || !list.length) {
    throw new Error("No TE_ALIBABA_PRODUCTS found in site/alibaba-products.js");
  }
  cachedAlibaba = list;
  return list;
}

function loadAlibabaCatalog() {
  const file = path.join(SITE_DIR, "alibaba-products.js");
  const code = fs.readFileSync(file, "utf8");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: file });
  return sandbox.window.TE_ALIBABA_CATALOG || {};
}

function formatUsd(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "Quote on request";
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value == null ? "" : value);
  return String(Math.round(n * 1000) / 1000);
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function scaleToSlug(scale) {
  return String(scale).replace(":", "-");
}

function stripTags(value) {
  return String(value == null ? "" : value)
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonLdScript(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
}

function normalizeAlibaba(p) {
  const priceNumber = Number(p.minUsd);
  const moqRaw = Number.parseFloat(p.moq);
  const moqNumber = Number.isFinite(moqRaw) ? moqRaw : null;
  const moqLabel = moqNumber != null ? `${formatNumber(moqNumber)} pcs` : "Confirm on quote";
  const priceLabel = Number.isFinite(priceNumber) ? `${formatUsd(priceNumber)} / piece` : "Quote on request";
  const scaleText = p.scale === "Assorted" ? "assorted scale" : `${p.scale} scale`;
  const status = p.status || "On request";
  const specific = Number.isFinite(priceNumber)
    ? `a reference unit price of ${formatUsd(priceNumber)} per piece and a minimum order quantity of ${moqLabel}`
    : `a quoted unit price and minimum order quantity of ${moqLabel}`;
  const overview = [
    `${p.name} is listed in our ${p.category} range at ${scaleText}. Thriving Elephant supplies it wholesale from Chenghai, Shantou, China, with ${specific}${p.model ? ` (model ${p.model})` : ""}.`,
    `Order it on its own or mix it with other ${p.category} models and scales to build a wholesale assortment. Carton packing, lead time, and freight are confirmed with your quote; custom colours, logo, and packaging can be quoted for OEM/ODM orders.`,
  ];
  if (scaleText === "assorted scale") {
    overview.push(
      "The scale for this listing is marked assorted, so confirm the exact scale options and carton packing in your quote before ordering."
    );
  }
  return {
    ...p,
    isAlibaba: true,
    href: `/products/${p.slug}`,
    images: p.image ? [p.image] : [],
    image: p.image || "/images/hero-diecast.svg",
    priceUsd: Number.isFinite(priceNumber) ? priceNumber : null,
    priceLabel,
    cartonPriceUsd: null,
    cartonQty: null,
    moqNumber,
    moqLabel,
    status,
    overview,
    specs: [],
    packing: [],
  };
}

function getCuratedProducts() {
  return CURATED_PRODUCTS.map((p) => ({
    ...p,
    isAlibaba: false,
    href: `/products/${p.slug}`,
    priceLabel: `${formatUsd(p.priceUsd)} / piece`,
    cartonPriceLabel: `${formatUsd(p.cartonPriceUsd)} / carton (${p.cartonQty} pcs)`,
  }));
}

function getAlibabaProducts() {
  return loadAlibabaProducts().map(normalizeAlibaba);
}

function getAllProducts() {
  return [...getCuratedProducts(), ...getAlibabaProducts()];
}

function getStats(products) {
  const all = products || getAllProducts();
  const byScale = {};
  const byCategory = {};
  for (const p of all) {
    const scale = p.scale || "Assorted";
    byScale[scale] = (byScale[scale] || 0) + 1;
    byCategory[p.category] = (byCategory[p.category] || 0) + 1;
  }
  const realScales = Object.keys(byScale).filter((s) => s !== "Assorted");
  realScales.sort((a, b) => {
    const ia = SCALE_ORDER.indexOf(a);
    const ib = SCALE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });
  const topScales = Object.keys(byScale)
    .filter((s) => s !== "Assorted")
    .sort((a, b) => byScale[b] - byScale[a] || SCALE_ORDER.indexOf(a) - SCALE_ORDER.indexOf(b))
    .slice(0, 6);
  const hubCategories = Object.keys(byCategory)
    .filter((c) => byCategory[c] >= 2)
    .sort((a, b) => byCategory[b] - byCategory[a] || a.localeCompare(b));
  return {
    total: all.length,
    byScale,
    byCategory,
    realScales,
    scaleCount: realScales.length,
    categoryCount: Object.keys(byCategory).length,
    assortedCount: byScale.Assorted || 0,
    topScales,
    hubCategories,
  };
}

function categoryHubPath(category) {
  return `/categories/${slugify(category)}`;
}

function productHubFor(category, stats) {
  return (stats.hubCategories || []).includes(category) ? categoryHubPath(category) : null;
}

// Trim to a complete word and finish with a period so descriptions never end
// mid-word (some social/search snippets show the whole string).
function fitText(text, max = 158) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const atWord = cut.replace(/\s+\S*$/, "").replace(/[\s,;:&–—-]+$/, "").replace(/\.+$/, "");
  const base = atWord || cut.trim();
  return /[.!?]$/.test(base) ? base : base + ".";
}

function metaDescriptionFor(p) {
  if (p.metaDescription) return fitText(p.metaDescription, 160);
  if (p.description) return fitText(p.description, 160);
  const price = p.priceUsd != null ? `${formatUsd(p.priceUsd)}/pc` : "quote on request";
  const moq = p.moqNumber != null ? `MOQ ${formatNumber(p.moqNumber)} pcs` : "MOQ confirmed in quote";
  const scale = p.scale === "Assorted" ? "assorted-scale" : `${p.scale}`;
  // Prefer a product-specific description; fall back to a concise range-level
  // sentence for very long product names so nothing is cut mid-word.
  const candidates = [
    `Wholesale ${p.name} by Thriving Elephant: ${scale} ${p.category} diecast model. ${price} ref., ${moq}. Request a quote.`,
    `Wholesale ${p.name}: ${scale} ${p.category} diecast & alloy model by Thriving Elephant. ${price} ref., ${moq}. Request a quote.`,
    `${scale} ${p.category} diecast & alloy model by Thriving Elephant. ${price} reference, ${moq}. Request a factory-direct wholesale quote.`,
  ];
  return candidates.find((text) => text.length <= 158) || fitText(candidates[candidates.length - 1], 158);
}

/* ------------------------------------------------------------------ JSON-LD */

function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${ORIGIN}/#organization`,
    name: "Thriving Elephant",
    url: `${ORIGIN}/`,
    logo: `${ORIGIN}/images/logo-mark.png`,
    image: `${ORIGIN}/images/logo-mark.png`,
    description:
      "Thriving Elephant is a factory-direct B2B supplier of diecast and alloy toy models based in Chenghai, Shantou, China, serving US toy & gift wholesalers, European importers, and independent retailers.",
    foundingDate: "2015",
    email: CONTACT.email,
    telephone: "+1-650-695-1997",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Lian Dong Road, Chenghai District",
      addressLocality: "Shantou",
      addressRegion: "Guangdong",
      postalCode: "515800",
      addressCountry: "CN",
    },
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Place", name: "Europe" },
    ],
    knowsAbout: [
      "Diecast toy models",
      "Alloy toy models",
      "Wholesale diecast model supply",
      "OEM/ODM diecast toy development",
      "1:64 diecast cars",
      "1:72 diecast aircraft",
      "1:32 diecast trucks",
      "1:16 diecast motorcycles",
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: CONTACT.email,
        telephone: "+1-650-695-1997",
        availableLanguage: ["English", "Chinese"],
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "18:00",
        },
      },
    ],
  };
}

function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${ORIGIN}/#website`,
    name: "Thriving Elephant",
    url: `${ORIGIN}/`,
    description:
      "Factory-direct B2B supplier of diecast and alloy toy models for US wholesalers, European importers, and independent retailers.",
    publisher: { "@id": `${ORIGIN}/#organization` },
    inLanguage: "en",
  };
}

function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: ORIGIN + item.path,
    })),
  };
}

function productJsonLd(p) {
  const availability =
    p.status === "Available"
      ? "https://schema.org/InStock"
      : "https://schema.org/LimitedAvailability";
  const offer = {
    "@type": "Offer",
    url: `${ORIGIN}/products/${p.slug}`,
    priceCurrency: "USD",
    price: Number(p.priceUsd).toFixed(2),
    availability,
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": `${ORIGIN}/#organization` },
    // Reflects the published Refund Policy: 7-day window, mail returns, buyer
    // pays return shipping unless the error or damage is ours.
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "US",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 7,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/ReturnShippingFees",
      returnPolicyUrl: `${ORIGIN}/refund-policy`,
    },
  };
  if (p.moqNumber != null) {
    offer.eligibleQuantity = {
      "@type": "QuantitativeValue",
      minValue: p.moqNumber,
      unitCode: "H87",
    };
  }
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${ORIGIN}/products/${p.slug}#product`,
    name: p.name,
    url: `${ORIGIN}/products/${p.slug}`,
    image: (p.images && p.images.length ? p.images : [p.image]).map((img) => ORIGIN + img),
    description: metaDescriptionFor(p),
    category: p.category,
    offers: offer,
  };
  product.brand = { "@type": "Brand", "name": "Thriving Elephant" };
  if (p.model) product.sku = p.model;
  else if (p.id) product.sku = String(p.id);
  else product.sku = p.slug;
  if (p.material) product.material = p.material;
  return product;
}

function webpageJsonLd({ type = "WebPage", path: urlPath, name, description, extra = {} }) {
  const url = ORIGIN + (urlPath === "/" ? "/" : urlPath);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": `${ORIGIN}/#website` },
    about: { "@id": `${ORIGIN}/#organization` },
    inLanguage: "en",
    ...extra,
  };
}

function collectionJsonLd({ path: urlPath, name, description, items, crumbs }) {
  const url = ORIGIN + urlPath;
  const list = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    isPartOf: { "@id": `${ORIGIN}/#website` },
    about: { "@id": `${ORIGIN}/#organization` },
    mainEntity: {
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      numberOfItems: items.length,
      itemListElement: items.map((p, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${ORIGIN}/products/${p.slug}`,
        name: p.name,
      })),
    },
    inLanguage: "en",
  };
  const schemas = [list];
  if (crumbs) schemas.push(breadcrumbJsonLd(crumbs));
  return schemas;
}

function articleJsonLd({ path: urlPath, headline, description, image, datePublished, dateModified }) {
  const url = ORIGIN + urlPath;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline,
    description,
    image: [`${ORIGIN}${image || "/images/hk-toys-fair-2027.jpg"}`],
    datePublished: datePublished || "2026-12-21",
    dateModified: dateModified || "2026-12-21",
    author: { "@id": `${ORIGIN}/#organization` },
    publisher: { "@id": `${ORIGIN}/#organization` },
    mainEntityOfPage: { "@id": `${url}#webpage` },
    isPartOf: { "@id": `${ORIGIN}/#website` },
    inLanguage: "en",
  };
}

/* ---------------------------------------------------------------- Page chrome */

function topbarHtml() {
  return `  <div class="topbar">
    <div class="container topbar-inner">
      <div class="topbar-info">
        <span class="topbar-item topbar-support"><span class="topbar-dot" aria-hidden="true"></span><strong>${esc(CONTACT.hoursShort)}</strong></span>
        <a class="topbar-item" href="tel:${CONTACT.phoneHref}"><strong>Phone:</strong> ${esc(CONTACT.phoneDisplay)}</a>
        <a class="topbar-item topbar-email" href="mailto:${CONTACT.email}"><strong>Email:</strong> ${CONTACT.email}</a>
      </div>
      <div class="topbar-actions">
        <a class="topbar-icon" href="/account" data-auth-open aria-label="My account">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span class="topbar-icon-label" data-auth-label>Login</span>
        </a>
        <button class="topbar-icon topbar-cart" type="button" data-cart-open aria-haspopup="dialog" aria-label="Shopping cart">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span class="topbar-icon-label">Cart</span>
          <span class="cart-badge" data-cart-count hidden>0</span>
        </button>
      </div>
    </div>
  </div>`;
}

const NAV_ITEMS = [
  { key: "home", label: "Home", href: "/" },
  { key: "categories", label: "Model Categories", href: "/categories" },
  { key: "scales", label: "Scales", href: "/#scales" },
  { key: "oem", label: "OEM/ODM", href: "/oem-odm" },
  { key: "pricing", label: "Pricing", href: "/pricing" },
  { key: "about", label: "About", href: "/about" },
  { key: "contact", label: "Contact", href: "/#contact" },
];

function headerHtml(activeNav) {
  const links = NAV_ITEMS.map(
    (item) =>
      `<a href="${item.href}"${item.key === activeNav ? ' aria-current="page"' : ""}>${item.label}</a>`
  ).join("\n        ");
  return `  <header class="site-header">
    <div class="container nav">
      <a class="brand" href="/">
        <img class="brand-logo" src="/images/logo-mark.png" alt="" />
        <span>Thriving Elephant</span>
      </a>
      <nav class="nav-links" aria-label="Primary navigation">
        ${links}
      </nav>
      <a class="btn btn-primary" href="/#quote">Request a Quote</a>
    </div>
  </header>`;
}

function footerHtml(stats) {
  const total = stats ? stats.total : 83;
  const scales = stats ? stats.scaleCount : 16;
  return `  <footer class="site-footer">
    <div class="container footer-grid">
      <div><h3>Thriving Elephant</h3><p>Factory-direct B2B supplier of diecast &amp; alloy toy models for US toy &amp; gift wholesalers, European importers, and independent retailers. <span data-stat="products">${total}</span> products, <span data-stat="scales">${scales}</span> scales, 1-carton MOQ, multi-SKU orders, and OEM/ODM support.</p></div>
      <div><h4>Explore</h4><ul><li><a href="/categories">Model Categories</a></li><li><a href="/oem-odm">OEM/ODM</a></li><li><a href="/pricing">Pricing &amp; MOQ</a></li><li><a href="/compare/scales">Compare Scales</a></li><li><a href="/about">About Us</a></li><li><a href="/#quote">Request a Quote</a></li></ul></div>
      <div><h4>Guides &amp; Hubs</h4><ul><li><a href="/guides/diecast-model-scales-guide">Diecast Model Scales Guide</a></li><li><a href="/guides/wholesale-diecast-toys-sourcing-guide">Wholesale Sourcing Guide</a></li><li><a href="/categories/aircraft">Diecast Aircraft Models</a></li><li><a href="/categories/car">Diecast Car Models</a></li><li><a href="/categories/motorcycle">Diecast Motorcycle Models</a></li><li><a href="/scales/1-72">1:72 Scale Models</a></li></ul></div>
      <div><h4>Contact</h4><ul><li><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li><li><a href="tel:${CONTACT.phoneHref}">US Phone: ${esc(CONTACT.phoneDisplay)}</a></li><li>${esc(CONTACT.address)}</li><li>${esc(CONTACT.hours)}</li></ul></div>
    </div>
    <div class="container footer-bottom">
      <span>&copy; 2026 Thriving Elephant. All rights reserved.</span>
      <span class="footer-policies"><a href="/privacy-policy">Privacy Policy</a><a href="/terms-of-service">Terms of Service</a><a href="/refund-policy">Refund Policy</a><a href="/shipping-policy">Shipping Policy</a></span>
    </div>
  </footer>`;
}

function pageHtml({
  title,
  description,
  canonicalPath,
  robots,
  ogType = "website",
  ogImage,
  jsonLd = [],
  activeNav,
  bodyClass,
  main,
  extraHead = "",
  stats,
}) {
  const canonical = canonicalPath === "/" ? `${ORIGIN}/` : `${ORIGIN}${canonicalPath}`;
  const image = ogImage
    ? ogImage.startsWith("http")
      ? ogImage
      : ORIGIN + ogImage
    : `${ORIGIN}/images/hk-toys-fair-2027.jpg`;
  const schemas = jsonLd.filter(Boolean).map(jsonLdScript).join("\n  ");
  const safeTitle = esc(title);
  const safeDescription = esc(description);
  const scripts = `<script src="/alibaba-products.js"></script>
  <script src="/store.js"></script>
  <script src="/script.js"></script>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDescription}" />
${robots ? `  <meta name="robots" content="${esc(robots)}" />\n` : ""}  <link rel="canonical" href="${canonical}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDescription}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${image}" />
  <meta name="twitter:card" content="summary_large_image" />
${extraHead ? extraHead + "\n" : ""}  <link rel="stylesheet" href="/styles.css" />
${schemas ? "  " + schemas : ""}
${ga4HeadSnippet() ? "  " + ga4HeadSnippet() + "\n" : ""}</head>
<body${bodyClass ? ` class="${esc(bodyClass)}"` : ""}>
${topbarHtml()}

${headerHtml(activeNav)}

  <main>
${main}
  </main>

${footerHtml(stats)}
  ${scripts}
</body>
</html>
`;
}

module.exports = {
  ROOT,
  SITE_DIR,
  ORIGIN,
  LAST_MODIFIED,
  TODAY,
  CONTACT,
  CURATED_PRODUCTS,
  SCALE_ORDER,
  SCALE_INFO,
  CATEGORY_GROUPS,
  CATEGORY_HUB_COPY,
  SCALE_HUB_COPY,
  loadAlibabaProducts,
  loadAlibabaCatalog,
  getCuratedProducts,
  getAlibabaProducts,
  getAllProducts,
  getStats,
  categoryHubPath,
  productHubFor,
  fitText,
  metaDescriptionFor,
  scaleToSlug,
  formatUsd,
  formatNumber,
  slugify,
  stripTags,
  esc,
  jsonLdScript,
  organizationJsonLd,
  websiteJsonLd,
  breadcrumbJsonLd,
  productJsonLd,
  webpageJsonLd,
  collectionJsonLd,
  articleJsonLd,
  topbarHtml,
  headerHtml,
  footerHtml,
  pageHtml,
};
