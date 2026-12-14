export type Product = {
  slug: string;
  name: string;
  category: string;
  scale: string;
  shortDescription: string;
  description: string;
  moq: string;
  leadTime: string;
  materials: string[];
  certifications: string[];
  customization: string[];
  ageRange: string;
  image: string;
  images?: string[];
  specs?: { label: string; value: string }[];
};

export const categories = [
  "All",
  "Aircraft",
  "Ambulance",
  "ATV",
  "Bicycle",
  "Bus",
  "Car",
  "Cold Planer",
  "Combine",
  "Concrete Mixer",
  "Dozer",
  "Excavator",
  "Fire Department",
  "Forklift",
  "Funny Car & Dragster",
  "Grader",
  "Grain Cart",
  "Helicopter",
  "Limousine",
  "Loader",
  "Military",
  "Mobile Crane",
  "Motorcycle",
  "Muscle & Hot Rod",
  "Pace & Safety Cars",
  "Police Department",
  "Road Roller",
  "RV",
  "Scooter",
  "Scraper",
  "Ships & Boats",
  "Spacecraft",
  "Submarine",
  "Tanks And AFV's",
  "Taxi",
  "Tractor",
  "Trailer",
  "Truck",
  "UTV & SUV",
  "Van",
  "Wagon",
] as const;

export const scales = ["1:64", "1:43", "1:32", "1:24", "1:18", "1:16"] as const;

export const categoryGroups = [
  {
    name: "Cars, Racing & Road Vehicles",
    categories: [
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
    categories: [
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
    categories: ["Fire Department", "Police Department", "Ambulance", "Military"],
  },
  {
    name: "Trucks, Farm & Utility Vehicles",
    categories: ["Truck", "Bus", "Trailer", "Forklift", "Tractor", "Combine", "Grain Cart", "ATV"],
  },
  {
    name: "Aircraft, Marine & Space",
    categories: ["Aircraft", "Helicopter", "Spacecraft", "Ships & Boats", "Submarine", "Tanks And AFV's"],
  },
] as const;

export const products: Product[] = [
  {
    slug: "gulf-toyota-pickup-1-32-pullback",
    name: "1:32 Gulf Toyota Pickup Alloy Pullback Car",
    category: "Truck",
    scale: "1:32",
    shortDescription:
      "Gulf-livery Toyota pickup diecast model with pullback action, lights and music, and opening doors.",
    description:
      "A 1:32 Gulf Toyota pickup diecast alloy model made for wholesale, gift, and souvenir programs. It features a metal body with ABS plastic details, pullback motor, lights and music, and opening doors for interactive play and shelf appeal. Supplied in a window box, ready for retail display.",
    moq: "1 carton (168 pcs, 2 inner boxes)",
    leadTime: "15-30 days",
    materials: ["Alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom livery and decals", "Private-label packaging", "Logo printing"],
    ageRange: "3+",
    image: "/images/products/gulf-toyota-pickup-1.jpg",
    images: [
      "/images/products/gulf-toyota-pickup-1.jpg",
      "/images/products/gulf-toyota-pickup-2.jpg",
      "/images/products/gulf-toyota-pickup-3.jpg",
    ],
    specs: [
      { label: "Function", value: "Pullback action, lights & music, opening doors" },
      { label: "Product Size", value: "12.5 x 5 x 4.5 cm" },
      { label: "Product Weight", value: "111.4 g" },
      { label: "Packaging", value: "Window box" },
      { label: "Package Size", value: "16.5 x 7 x 8 cm" },
      { label: "Package Weight", value: "170.6 g" },
      { label: "Carton Qty", value: "168 pcs (2 inner boxes)" },
      { label: "Outer Carton Size", value: "52.5 x 52.5 x 72 cm" },
      { label: "Gross / Net Weight", value: "30 kg / 28 kg" },
    ],
  },
  {
    slug: "diecast-alloy-sedan-1-18",
    name: "Diecast Alloy Sedan",
    category: "Car",
    scale: "1:18",
    shortDescription: "Collector sedan with opening doors and hood, rubber tires, and display-base options.",
    description:
      "A 1:18 diecast alloy sedan designed for collector retail, gift shops, and wholesale assortments. Each model features opening doors and hood, a detailed interior, rubber tires, and optional display-base packaging.",
    moq: "1 carton",
    leadTime: "30-40 days",
    materials: ["Diecast alloy", "ABS plastic", "Rubber tires"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom color and livery", "Private-label packaging", "Display base and stand"],
    ageRange: "14+ (collector)",
    image: "/images/product-blocks.svg",
  },
  {
    slug: "diecast-excavator-1-24",
    name: "Diecast Excavator",
    category: "Excavator",
    scale: "1:24",
    shortDescription: "Construction excavator with working boom and bucket and a diecast body.",
    description:
      "A 1:24 diecast excavator built for construction-themed assortments and equipment gift lines. The model includes a working boom and bucket, rotating cab, detailed tracks, and durable diecast construction.",
    moq: "1 carton",
    leadTime: "30-40 days",
    materials: ["Diecast alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom paint and decals", "Branded packaging", "Assortment packing"],
    ageRange: "8+ / collector",
    image: "/images/product-stem.svg",
  },
  {
    slug: "diecast-fire-truck-1-64",
    name: "Diecast Fire Truck",
    category: "Fire Department",
    scale: "1:64",
    shortDescription: "Compact ladder truck with rolling wheels and department-style livery options.",
    description:
      "A 1:64 diecast fire truck with a detailed ladder, rolling wheels, and room for custom department-style livery. A reliable counter and shelf item for gift, toy, and souvenir retailers.",
    moq: "1 carton",
    leadTime: "30-40 days",
    materials: ["Diecast alloy", "ABS plastic", "Rubber tires"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom department livery", "Private-label packaging", "Gift box options"],
    ageRange: "8+ / collector",
    image: "/images/product-plush.svg",
  },
  {
    slug: "diecast-alloy-tractor-1-16",
    name: "Diecast Alloy Tractor",
    category: "Tractor",
    scale: "1:16",
    shortDescription: "Large farm model with a detailed cab, hitch, and big rear tires.",
    description:
      "A 1:16 diecast alloy tractor made for farm stores, rural gift shops, and equipment-themed assortments. Details include a detailed cab, hitch, big rear tires, and optional implement compatibility.",
    moq: "1 carton",
    leadTime: "30-45 days",
    materials: ["Diecast alloy", "ABS plastic", "Rubber tires"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom colors and decals", "Branded packaging", "Implement add-ons"],
    ageRange: "8+ / collector",
    image: "/images/product-outdoor.svg",
  },
  {
    slug: "kawasaki-inertia-motorcycle",
    name: "1:16 Kawasaki Inertia Motorcycle with Lights",
    category: "Motorcycle",
    scale: "1:16",
    shortDescription: "Kawasaki-style diecast motorcycle with inertia forward drive, LED lights, and three colours mixed per carton.",
    description:
      "A 1:16 Kawasaki-style diecast motorcycle made for wholesale, gift, and souvenir programs. It pairs a diecast alloy body with ABS plastic details and a friction motor that keeps the bike rolling after a push, while built-in LED lights add shelf appeal. Yellow, red and blue are mixed in every carton, making it easy to build a colourful counter or shelf assortment. Each bike is packed in a single-piece window box for retail display.",
    moq: "1 carton (168 pcs, 2 inner boxes)",
    leadTime: "15-30 days",
    materials: ["Alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom colours and decals", "Private-label packaging", "Logo printing"],
    ageRange: "3+",
    image: "/images/products/kawasaki-inertia-motorcycle-1.jpg",
    images: [
      "/images/products/kawasaki-inertia-motorcycle-1.jpg",
      "/images/products/kawasaki-inertia-motorcycle-2.jpg",
      "/images/products/kawasaki-inertia-motorcycle-3.jpg",
    ],
    specs: [
      { label: "Function", value: "Inertia (friction) forward drive, LED lights" },
      { label: "Colours", value: "Yellow / Red / Blue (mixed in carton)" },
      { label: "Product Size", value: "10.2 x 4.6 x 5.5 cm" },
      { label: "Product Weight", value: "63.1 g" },
      { label: "Packaging", value: "Single-piece window box" },
      { label: "Package Size", value: "14.5 x 6 x 9.5 cm" },
      { label: "Package Weight", value: "115.8 g" },
      { label: "Carton Qty", value: "168 pcs (2 inner boxes, 3 colours mixed)" },
      { label: "Outer Carton Size", value: "72 x 48.5 x 56 cm" },
      { label: "Gross / Net Weight", value: "22.7 kg / 19.5 kg" },
    ],
  },
  {
    slug: "ducati-pullback-motorcycle",
    name: "1:12 Alloy Ducati Pullback Motorcycle with Lights and Sound",
    category: "Motorcycle",
    scale: "1:12",
    shortDescription: "Ducati-style alloy pullback motorcycle with lights and sound, window box packaging.",
    description:
      "A 1:12 Ducati-style diecast motorcycle built for wholesale, gift, and souvenir programs. It combines a diecast alloy body with ABS plastic details, a pullback motor for forward drive, and built-in lights and sound effects for extra shelf appeal. Each unit is packed in a single-piece window box for retail display.",
    moq: "1 carton (120 pcs, 2 inner boxes)",
    leadTime: "15-30 days",
    materials: ["Alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom colours and decals", "Private-label packaging", "Logo printing"],
    ageRange: "3+",
    image: "/images/products/ducati-pullback-motorcycle-1.jpg",
    images: [
      "/images/products/ducati-pullback-motorcycle-1.jpg",
      "/images/products/ducati-pullback-motorcycle-2.jpg",
      "/images/products/ducati-pullback-motorcycle-3.jpg",
    ],
    specs: [
      { label: "Function", value: "Pullback forward drive, lights and sound" },
      { label: "Product Size", value: "15 x 7.5 x 8 cm" },
      { label: "Product Weight", value: "144.7 g" },
      { label: "Packaging", value: "Single-piece window box" },
      { label: "Package Size", value: "17 x 8 x 10.5 cm" },
      { label: "Package Weight", value: "222.7 g" },
      { label: "Carton Qty", value: "120 pcs (2 inner boxes)" },
      { label: "Outer Carton Size", value: "72 x 44 x 70.5 cm" },
      { label: "Gross / Net Weight", value: "30 kg / 28 kg" },
    ],
  },  {
    slug: "water-bird-inertia-motorcycle",
    name: "1:16 Alloy Inertia Water Bird Motorcycle with Lights",
    category: "Motorcycle",
    scale: "1:16",
    shortDescription: "Water Bird-style alloy motorcycle with inertia forward drive, LED lights, and three colours mixed per carton.",
    description:
      "A 1:16 Water Bird-style alloy motorcycle made for wholesale, gift, and souvenir programs. It pairs a diecast alloy body with ABS plastic details and a friction motor that keeps the bike rolling after a push, while built-in LED lights add shelf appeal. Green, red and blue are mixed in every carton, making it easy to build a colourful counter or shelf assortment. Each bike is packed in a single-piece window box for retail display.",
    moq: "1 carton (168 pcs, 2 inner boxes)",
    leadTime: "15-30 days",
    materials: ["Alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom colours and decals", "Private-label packaging", "Logo printing"],
    ageRange: "3+",
    image: "/images/products/water-bird-inertia-motorcycle-1.jpg",
    images: [
      "/images/products/water-bird-inertia-motorcycle-1.jpg",
      "/images/products/water-bird-inertia-motorcycle-2.jpg",
      "/images/products/water-bird-inertia-motorcycle-3.jpg",
    ],
    specs: [
      { label: "Function", value: "Inertia (friction) forward drive, LED lights" },
      { label: "Colours", value: "Green / Red / Blue (mixed in carton)" },
      { label: "Product Size", value: "10.8 x 4.6 x 5.5 cm" },
      { label: "Product Weight", value: "65.2 g" },
      { label: "Packaging", value: "Single-piece window box" },
      { label: "Package Size", value: "14.5 x 6 x 9.5 cm" },
      { label: "Package Weight", value: "115.5 g" },
      { label: "Carton Qty", value: "168 pcs (2 inner boxes, 3 colours mixed)" },
      { label: "Outer Carton Size", value: "72 x 48.5 x 56 cm" },
      { label: "Gross / Net Weight", value: "23 kg / 19.8 kg" },
    ],
  },
  {
    slug: "diecast-fighter-aircraft-1-18",
    name: "Diecast Fighter Aircraft",
    category: "Aircraft",
    scale: "1:18",
    shortDescription: "Collector aircraft with panel detailing, landing gear, and stand-ready packaging.",
    description:
      "A 1:18 diecast fighter aircraft for aviation collectors and specialty retail. The model includes panel detailing, landing gear, and stand-ready packaging, with options for custom markings.",
    moq: "1 carton",
    leadTime: "35-45 days",
    materials: ["Diecast alloy", "ABS plastic"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Custom markings and decals", "Private-label packaging", "Display stand"],
    ageRange: "14+ (collector)",
    image: "/images/product-puzzle.svg",
  },
];

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug);
}
