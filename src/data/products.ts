export type Product = {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  moq: string;
  leadTime: string;
  materials: string[];
  certifications: string[];
  customization: string[];
  ageRange: string;
  image: string;
};

export const categories = [
  "All",
  "Educational Toys",
  "Wooden Toys",
  "Plush & Soft Toys",
  "Outdoor Play",
  "STEM Kits",
] as const;

export const products: Product[] = [
  {
    slug: "wooden-alphabet-blocks",
    name: "Wooden Alphabet Blocks Set",
    category: "Wooden Toys",
    shortDescription: "Classic beechwood alphabet blocks with non-toxic paints for early learning programs.",
    description:
      "A premium 52-piece wooden alphabet block set designed for preschools, specialty retailers, and educational distributors. Each block is sanded smooth, printed with child-safe inks, and packaged in retail-ready or bulk options.",
    moq: "500 sets",
    leadTime: "25-30 days",
    materials: ["Beechwood", "Water-based paint"],
    certifications: ["EN71", "ASTM F963", "CPSIA"],
    customization: ["Logo on packaging", "Custom color palette", "Private label box"],
    ageRange: "3+",
    image: "/images/product-blocks.svg",
  },
  {
    slug: "stem-robot-kit",
    name: "STEM Build-a-Robot Kit",
    category: "STEM Kits",
    shortDescription: "Entry-level robotics kit for classroom bundles and STEM retailers.",
    description:
      "An engaging STEM kit that lets children build and program simple robotic movements. Ideal for educational wholesalers, museum shops, and after-school program suppliers. Includes teacher guide options for bulk orders.",
    moq: "300 units",
    leadTime: "30-35 days",
    materials: ["ABS plastic", "Electronic components", "Paper manual"],
    certifications: ["CE", "RoHS", "EN71"],
    customization: ["Curriculum insert", "Branded packaging", "Language localization"],
    ageRange: "8+",
    image: "/images/product-stem.svg",
  },
  {
    slug: "plush-elephant-mascot",
    name: "Plush Elephant Mascot",
    category: "Plush & Soft Toys",
    shortDescription: "Signature soft plush elephant available in custom sizes and brand colors.",
    description:
      "Our signature plush elephant is crafted for gift shops, promotional programs, and toy retailers. Soft-touch fabric, reinforced stitching, and customizable accessories make it a strong private-label product.",
    moq: "1,000 units",
    leadTime: "30-40 days",
    materials: ["Recycled polyester fill", "Soft plush fabric"],
    certifications: ["EN71", "ASTM F963", "OEKO-TEX fabric options"],
    customization: ["Embroidery", "Custom outfit", "Hang tag", "Size variations"],
    ageRange: "0+",
    image: "/images/product-plush.svg",
  },
  {
    slug: "montessori-math-board",
    name: "Montessori Math Counting Board",
    category: "Educational Toys",
    shortDescription: "Hands-on counting board for early childhood education and Montessori retailers.",
    description:
      "A durable counting and number-recognition board designed for classroom use. The set includes number tiles, counting pegs, and activity cards. Bulk packaging available for school procurement.",
    moq: "400 sets",
    leadTime: "20-25 days",
    materials: ["Birch plywood", "Beechwood", "Non-toxic coating"],
    certifications: ["EN71", "ASTM F963"],
    customization: ["Activity card language", "School logo", "Packaging design"],
    ageRange: "3+",
    image: "/images/product-math.svg",
  },
  {
    slug: "outdoor-balance-set",
    name: "Outdoor Balance Adventure Set",
    category: "Outdoor Play",
    shortDescription: "Modular balance stones and stepping paths for active play retailers.",
    description:
      "A modular outdoor/indoor balance set built for play centers, schools, and active toy retailers. Textured surfaces improve grip, and stackable design reduces shipping volume.",
    moq: "200 sets",
    leadTime: "35-45 days",
    materials: ["PP plastic", "TPE anti-slip edges"],
    certifications: ["EN71", "ASTM F963"],
    customization: ["Color set", "Branding on carton", "Set configuration"],
    ageRange: "3+",
    image: "/images/product-outdoor.svg",
  },
  {
    slug: "wooden-puzzle-animals",
    name: "Wooden Animal Puzzle Pack",
    category: "Wooden Toys",
    shortDescription: "Chunky wooden puzzles with custom artwork options for gift and toy stores.",
    description:
      "A set of six chunky animal puzzles made for small hands. Ideal for museum stores, gift retailers, and educational distributors seeking durable, attractive shelf products.",
    moq: "600 packs",
    leadTime: "25-30 days",
    materials: ["Plywood", "Water-based ink"],
    certifications: ["EN71", "CPSIA"],
    customization: ["Custom artwork", "Private label", "Display tray"],
    ageRange: "2+",
    image: "/images/product-puzzle.svg",
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
