/**
 * Seeds the Sigma catalogue with a demo collection.
 *   npm run seed
 * Existing products with the same slug are updated, not duplicated.
 */
const mongoose = require("mongoose");
const dns = require("node:dns");

// Some resolvers refuse SRV records, which breaks mongodb+srv:// connections.
dns.setServers(
  (process.env.DNS_SERVERS || "8.8.8.8,1.1.1.1").split(",").map((s) => s.trim())
);

const DB_URI = process.env.DB_URI;
if (!DB_URI) {
  console.error("DB_URI missing — run with: npm run seed");
  process.exit(1);
}

const ProductSchema = new mongoose.Schema(
  {
    title: String,
    slug: { type: String, unique: true },
    description: String,
    category: String,
    subcategory: String,
    price: Number,
    comparePrice: Number,
    images: [String],
    sizes: [String],
    colors: [String],
    stock: Number,
    sku: String,
    tags: [String],
    rating: Number,
    reviewCount: Number,
    sold: Number,
    featured: Boolean,
    active: Boolean,
  },
  { timestamps: true }
);

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

const u = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const APPAREL = ["XS", "S", "M", "L", "XL"];
const SHOES = ["6", "7", "8", "9", "10", "11"];

const PRODUCTS = [
  // ---------------- women ----------------
  {
    title: "Oversized Wool Blend Coat",
    category: "women",
    subcategory: "Outerwear",
    price: 6499,
    comparePrice: 8999,
    images: [u("1539533018447-63fcce2678e3"), u("1591047139829-d91aecb6caea")],
    sizes: APPAREL,
    colors: ["Camel", "Charcoal"],
    stock: 24,
    sold: 142,
    rating: 4.8,
    reviewCount: 63,
    featured: true,
    tags: ["winter", "wool", "outerwear"],
    description:
      "A relaxed double-faced wool coat cut long through the body, with dropped shoulders and a concealed placket. Fully lined in cupro.",
  },
  {
    title: "Silk Slip Midi Dress",
    category: "women",
    subcategory: "Dresses",
    price: 4299,
    comparePrice: 5499,
    images: [u("1595777457583-95e059d581b8"), u("1572804013309-59a88b7e92f1")],
    sizes: APPAREL,
    colors: ["Ivory", "Espresso"],
    stock: 31,
    sold: 208,
    rating: 4.9,
    reviewCount: 118,
    featured: true,
    tags: ["silk", "occasion", "bestseller"],
    description:
      "Bias-cut mulberry silk that skims rather than clings. Adjustable straps and a softly cowled neckline.",
  },
  {
    title: "Relaxed Linen Shirt",
    category: "women",
    subcategory: "Shirts",
    price: 2799,
    comparePrice: 3499,
    images: [u("1594633312681-425c7b97ccd1"), u("1485231183945-fffde7cc051e")],
    sizes: APPAREL,
    colors: ["White", "Sand"],
    stock: 46,
    sold: 176,
    rating: 4.7,
    reviewCount: 92,
    tags: ["linen", "summer"],
    description:
      "Washed European linen with a lived-in hand feel. Cut boxy with a curved hem and a single patch pocket.",
  },
  {
    title: "High-Rise Tailored Trousers",
    category: "women",
    subcategory: "Trousers",
    price: 3799,
    comparePrice: 4599,
    images: [u("1594633313593-bab3825d0caf"), u("1509551388413-e18d0ac5d495")],
    sizes: APPAREL,
    colors: ["Black", "Stone"],
    stock: 28,
    sold: 121,
    rating: 4.6,
    reviewCount: 54,
    tags: ["tailoring", "workwear"],
    description:
      "A clean high-waisted trouser with a sharp front pleat and a straight leg that breaks just above the shoe.",
  },
  {
    title: "Ribbed Merino Knit",
    category: "women",
    subcategory: "Knitwear",
    price: 3299,
    comparePrice: 0,
    images: [u("1576871337622-98d48d1cf531"), u("1521572163474-6864f9cf17ab")],
    sizes: APPAREL,
    colors: ["Oat", "Forest"],
    stock: 39,
    sold: 97,
    rating: 4.7,
    reviewCount: 41,
    tags: ["merino", "knitwear", "winter"],
    description:
      "Fine-gauge extra-fine merino in a close rib. Warm without weight, and it holds its shape wash after wash.",
  },
  {
    title: "Pleated Satin Skirt",
    category: "women",
    subcategory: "Skirts",
    price: 3499,
    comparePrice: 4299,
    images: [u("1583496661160-fb5886a13d77"), u("1591369822096-ffd140ec948f")],
    sizes: APPAREL,
    colors: ["Champagne", "Ink"],
    stock: 22,
    sold: 84,
    rating: 4.5,
    reviewCount: 33,
    tags: ["satin", "occasion"],
    description:
      "Knife pleats set on a soft satin that catches light as you move. Elasticated back for an easy fit.",
  },

  // ---------------- men ----------------
  {
    title: "Structured Overshirt",
    category: "men",
    subcategory: "Outerwear",
    price: 4499,
    comparePrice: 5999,
    images: [u("1516257984-b1b4d707412e"), u("1602810318383-e386cc2a3ccf")],
    sizes: APPAREL,
    colors: ["Olive", "Navy"],
    stock: 33,
    sold: 165,
    rating: 4.8,
    reviewCount: 71,
    featured: true,
    tags: ["overshirt", "layering"],
    description:
      "Heavyweight cotton twill with a clean camp collar and twin chest pockets. Works as a shirt or a light jacket.",
  },
  {
    title: "Garment-Dyed Oxford Shirt",
    category: "men",
    subcategory: "Shirts",
    price: 2999,
    comparePrice: 3799,
    images: [u("1596755094514-f87e34085b2c"), u("1489987707025-afc232f7ea0f")],
    sizes: APPAREL,
    colors: ["White", "Sky"],
    stock: 52,
    sold: 231,
    rating: 4.7,
    reviewCount: 143,
    featured: true,
    tags: ["oxford", "everyday", "bestseller"],
    description:
      "A proper oxford — soft-washed, button-down collar, single needle stitching throughout.",
  },
  {
    title: "Merino Crew Neck Sweater",
    category: "men",
    subcategory: "Knitwear",
    price: 3899,
    comparePrice: 0,
    images: [u("1620799140408-edc6dcb6d633"), u("1614495039153-e2b0e9d1b1c1")],
    sizes: APPAREL,
    colors: ["Charcoal", "Camel"],
    stock: 27,
    sold: 108,
    rating: 4.6,
    reviewCount: 48,
    tags: ["merino", "knitwear"],
    description:
      "Mid-weight merino knitted in a smooth jersey with ribbed trims. A quiet layer for most of the year.",
  },
  {
    title: "Straight Leg Selvedge Denim",
    category: "men",
    subcategory: "Denim",
    price: 4999,
    comparePrice: 6499,
    images: [u("1542272604-787c3835535d"), u("1475178626620-a4d074967452")],
    sizes: APPAREL,
    colors: ["Raw Indigo"],
    stock: 30,
    sold: 189,
    rating: 4.8,
    reviewCount: 96,
    tags: ["denim", "selvedge"],
    description:
      "13.5oz Japanese selvedge denim, sanforised, with a true straight leg that fades honestly over time.",
  },
  {
    title: "Pleated Wool Trouser",
    category: "men",
    subcategory: "Trousers",
    price: 4299,
    comparePrice: 5299,
    images: [u("1473966968600-fa801b869a1a"), u("1552374196-c4e7ffc6e126")],
    sizes: APPAREL,
    colors: ["Grey", "Black"],
    stock: 25,
    sold: 76,
    rating: 4.5,
    reviewCount: 29,
    tags: ["tailoring", "wool"],
    description:
      "Single-pleat wool trouser with a slightly tapered leg and a soft, unlined waistband.",
  },
  {
    title: "Heavyweight Cotton Tee",
    category: "men",
    subcategory: "T-Shirts",
    price: 1499,
    comparePrice: 1999,
    images: [u("1521572163474-6864f9cf17ab"), u("1503341504253-dff4815485f1")],
    sizes: APPAREL,
    colors: ["White", "Black", "Sand"],
    stock: 88,
    sold: 312,
    rating: 4.7,
    reviewCount: 205,
    tags: ["essentials", "cotton", "bestseller"],
    description:
      "240gsm combed cotton with a ribbed neck that stays put. The tee we build everything else around.",
  },

  // ------------- accessories -------------
  {
    title: "Structured Leather Tote",
    category: "accessories",
    subcategory: "Bags",
    price: 7999,
    comparePrice: 10999,
    images: [u("1584917865442-de89df76afd3"), u("1590874103328-eac38a683ce7")],
    sizes: [],
    colors: ["Tan", "Black"],
    stock: 18,
    sold: 154,
    rating: 4.9,
    reviewCount: 87,
    featured: true,
    tags: ["leather", "bags", "bestseller"],
    description:
      "Full-grain vegetable-tanned leather with reinforced handles and a suede-lined interior pocket.",
  },
  {
    title: "Minimal Steel Watch",
    category: "accessories",
    subcategory: "Watches",
    price: 8999,
    comparePrice: 11999,
    images: [u("1524592094714-0f0654e20314"), u("1508057198894-247b23fe5ade")],
    sizes: [],
    colors: ["Silver", "Gold"],
    stock: 14,
    sold: 96,
    rating: 4.8,
    reviewCount: 52,
    tags: ["watch", "gift"],
    description:
      "A 38mm brushed steel case, sapphire crystal and a quiet dial with no date window to interrupt it.",
  },
  {
    title: "Cashmere Blend Scarf",
    category: "accessories",
    subcategory: "Scarves",
    price: 2999,
    comparePrice: 3999,
    images: [u("1520903920243-00d872a2d1c9"), u("1601924994987-69e26d50dc26")],
    sizes: [],
    colors: ["Oat", "Charcoal"],
    stock: 42,
    sold: 118,
    rating: 4.6,
    reviewCount: 44,
    tags: ["cashmere", "winter", "gift"],
    description:
      "Brushed cashmere-wool woven in a generous rectangle — light enough to knot, warm enough for January.",
  },
  {
    title: "Acetate Sunglasses",
    category: "accessories",
    subcategory: "Eyewear",
    price: 3499,
    comparePrice: 4499,
    images: [u("1511499767150-a48a237f0083"), u("1572635196237-14b3f281503f")],
    sizes: [],
    colors: ["Tortoise", "Black"],
    stock: 36,
    sold: 87,
    rating: 4.5,
    reviewCount: 38,
    tags: ["eyewear", "summer"],
    description:
      "Hand-polished Italian acetate with CR-39 lenses and a keyhole bridge. UV400 protection.",
  },
  {
    title: "Woven Leather Belt",
    category: "accessories",
    subcategory: "Belts",
    price: 2299,
    comparePrice: 0,
    images: [u("1553062407-98eeb64c6a62"), u("1594223274512-ad4803739b7c")],
    sizes: ["30", "32", "34", "36"],
    colors: ["Brown", "Black"],
    stock: 40,
    sold: 64,
    rating: 4.4,
    reviewCount: 21,
    tags: ["leather", "essentials"],
    description:
      "Braided full-grain leather with a solid brass buckle — no holes needed, so the fit is always right.",
  },
  {
    title: "Everyday Card Holder",
    category: "accessories",
    subcategory: "Small leather goods",
    price: 1799,
    comparePrice: 2299,
    images: [u("1627123424574-724758594e93"), u("1517254797898-04edd251bfb3")],
    sizes: [],
    colors: ["Black", "Tan"],
    stock: 55,
    sold: 143,
    rating: 4.7,
    reviewCount: 66,
    tags: ["leather", "gift", "essentials"],
    description:
      "Four card slots and a centre pocket in a slim vegetable-tanned shell that patinas beautifully.",
  },

  // -------------- footwear --------------
  {
    title: "Minimal Leather Sneaker",
    category: "footwear",
    subcategory: "Sneakers",
    price: 5499,
    comparePrice: 6999,
    images: [u("1549298916-b41d501d3772"), u("1600185365483-26d7a4cc7519")],
    sizes: SHOES,
    colors: ["White", "Off-White"],
    stock: 34,
    sold: 246,
    rating: 4.8,
    reviewCount: 154,
    featured: true,
    tags: ["sneakers", "leather", "bestseller"],
    description:
      "Full-grain leather uppers on a vulcanised rubber sole. Clean lines, no branding, cushioned insole.",
  },
  {
    title: "Chelsea Ankle Boot",
    category: "footwear",
    subcategory: "Boots",
    price: 7499,
    comparePrice: 9499,
    images: [u("1520639888713-7851133b1ed0"), u("1605812860427-4024433a70fd")],
    sizes: SHOES,
    colors: ["Black", "Chocolate"],
    stock: 21,
    sold: 132,
    rating: 4.7,
    reviewCount: 78,
    tags: ["boots", "winter"],
    description:
      "Goodyear-welted chelsea with elasticated gussets and a stacked leather heel. Resoleable for years.",
  },
  {
    title: "Suede Loafer",
    category: "footwear",
    subcategory: "Loafers",
    price: 6299,
    comparePrice: 0,
    images: [u("1533867617858-e7b97e060509"), u("1614252369475-531eba835eb1")],
    sizes: SHOES,
    colors: ["Sand", "Navy"],
    stock: 19,
    sold: 71,
    rating: 4.6,
    reviewCount: 34,
    tags: ["loafers", "summer"],
    description:
      "Soft unlined suede with a hand-stitched apron and a flexible leather sole. Wear them barefoot.",
  },
  {
    title: "Everyday Sandal",
    category: "footwear",
    subcategory: "Sandals",
    price: 2999,
    comparePrice: 3899,
    images: [u("1603487742131-4160ec999306"), u("1562273138-f46be4ebdf33")],
    sizes: SHOES,
    colors: ["Tan", "Black"],
    stock: 44,
    sold: 88,
    rating: 4.4,
    reviewCount: 27,
    tags: ["sandals", "summer"],
    description:
      "A pared-back leather sandal on a contoured footbed that moulds to your step over a few wears.",
  },
  {
    title: "Runner Trainer",
    category: "footwear",
    subcategory: "Sneakers",
    price: 4799,
    comparePrice: 5999,
    images: [u("1542291026-7eec264c27ff"), u("1595950653106-6c9ebd614d3a")],
    sizes: SHOES,
    colors: ["Grey", "Bone"],
    stock: 37,
    sold: 174,
    rating: 4.6,
    reviewCount: 91,
    tags: ["sneakers", "sport"],
    description:
      "A low-profile runner with a breathable mesh upper and a foam midsole tuned for all-day walking.",
  },
  {
    title: "Leather Derby Shoe",
    category: "footwear",
    subcategory: "Formal",
    price: 8299,
    comparePrice: 10499,
    images: [u("1614252235316-8c857d38b5f4"), u("1560343090-f0409e92791a")],
    sizes: SHOES,
    colors: ["Black", "Oxblood"],
    stock: 16,
    sold: 59,
    rating: 4.7,
    reviewCount: 25,
    tags: ["formal", "leather"],
    description:
      "An open-laced derby in polished box calf, built on a slim last with a leather sole and rubber top piece.",
  },
];

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

async function main() {
  await mongoose.connect(DB_URI);
  console.log("Connected to MongoDB");

  let created = 0;
  let updated = 0;

  for (const p of PRODUCTS) {
    const slug = slugify(p.title);
    const doc = {
      ...p,
      slug,
      comparePrice: p.comparePrice || 0,
      sku: p.sku || `SG-${slug.slice(0, 10).toUpperCase()}`,
      active: true,
      featured: Boolean(p.featured),
    };

    const existing = await Product.findOne({ slug });
    if (existing) {
      await Product.updateOne({ _id: existing._id }, doc);
      updated++;
    } else {
      await Product.create(doc);
      created++;
    }
  }

  console.log(`Seed complete — ${created} created, ${updated} updated.`);
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
