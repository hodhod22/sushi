import type { Category, Localized, Product } from "./types";

export const sharingCategory: Category = {
  id: "sharing",
  name: { sv: "Sharing", en: "Sharing" },
  sort: 3,
};

const CATEGORY_NAMES: Record<string, Localized> = {
  signature: { sv: "Signature sushi", en: "Signature sushi" },
  nigiri: { sv: "Premium nigiri", en: "Premium nigiri" },
  maki: { sv: "Luxury rolls", en: "Luxury rolls" },
  omakase: { sv: "Omakase", en: "Omakase" },
  sharing: { sv: "Sharing", en: "Sharing" },
  sashimi: { sv: "Sashimi selection", en: "Sashimi selection" },
};

const STORIES: Record<
  string,
  {
    taste?: Localized;
    origin?: Localized;
    chefPick?: boolean;
    pieces?: number;
    pieceOptions?: number[];
    description?: Localized;
  }
> = {
  p1: {
    chefPick: true,
    pieces: 12,
    taste: {
      sv: "En stillsam meny där varje bit får tala: varmt ris, ren fisk och en diskret soya.",
      en: "A quiet menu where each piece speaks: warm rice, clean fish and a discreet soy.",
    },
    description: {
      sv: "Tolv bitar efter kockens val, packade för avhämtning eller hemkörning. Dagens fisk, varmt ris och husets soja.",
      en: "Twelve pieces chosen by the chef, packed for pickup or delivery. Fish of the day, warm rice and house soy.",
    },
  },
  p2: {
    chefPick: true,
    pieces: 18,
    taste: {
      sv: "En fylligare selection med söt lax, djup tonfisk, pilgrimsmussla och krämig uni.",
      en: "A fuller selection with sweet salmon, deep tuna, scallop and creamy uni.",
    },
  },
  p3: {
    pieces: 2,
    pieceOptions: [2, 4, 6],
    origin: { sv: "Norsk fjordlax", en: "Norwegian fjord salmon" },
    taste: {
      sv: "Len, lätt söt lax mot ljummet ris. En klassiker med ren, lång eftersmak.",
      en: "Silky, lightly sweet salmon against warm rice. A classic with a clean, long finish.",
    },
  },
  p4: {
    pieces: 2,
    pieceOptions: [2, 4, 6],
    taste: {
      sv: "Mager akami med järnig djup och en tunn pensling nikiri.",
      en: "Lean akami with an iron-deep flavour and a thin brush of nikiri.",
    },
  },
  p5: {
    pieces: 2,
    pieceOptions: [2, 4, 6],
    taste: {
      sv: "Varm tigerräka, söt och blank, mot svalt ris.",
      en: "Warm tiger prawn, sweet and glossy, against cool rice.",
    },
  },
  p6: {
    chefPick: true,
    pieces: 12,
    taste: {
      sv: "Tolv skivor med tydlig fisksmak: fet lax, stram tonfisk och elegant hiramasa.",
      en: "Twelve slices with clear fish flavour: rich salmon, firm tuna and elegant hiramasa.",
    },
  },
  p7: {
    pieces: 9,
    origin: { sv: "Norsk fjordlax", en: "Norwegian fjord salmon" },
    taste: {
      sv: "Kall lax med daikon och shiso. Frisk, ren och precis.",
      en: "Chilled salmon with daikon and shiso. Fresh, clean and precise.",
    },
  },
  p8: {
    pieces: 8,
    taste: {
      sv: "Mjuk lax, krämig avokado och rostade sesamtoner.",
      en: "Soft salmon, creamy avocado and toasted sesame.",
    },
  },
  p10: {
    chefPick: true,
    pieces: 8,
    taste: {
      sv: "Krispig tempura, söt lax, tobiko som spricker och citrusmayo.",
      en: "Crisp tempura, sweet salmon, tobiko that pops and citrus mayo.",
    },
  },
  p11: {
    pieces: 8,
    taste: {
      sv: "Söt ål, mogen avokado, unagi-sås och mörk sesam.",
      en: "Sweet eel, ripe avocado, unagi sauce and dark sesame.",
    },
  },
  "v-tamago": {
    pieces: 2,
    pieceOptions: [2, 4, 6],
    taste: {
      sv: "Söt, varm tamago med mjuk omelettextur.",
      en: "Sweet, warm tamago with a soft omelette texture.",
    },
  },
};

export const sharingProducts: Product[] = [
  {
    id: "share-2",
    categoryId: "sharing",
    name: { sv: "Koyo för två", en: "Koyo for two" },
    description: {
      sv: "24 bitar nigiri, maki och sashimi, tänkta att delas.",
      en: "24 pieces of nigiri, maki and sashimi, meant to be shared.",
    },
    taste: {
      sv: "En kvällsmeny för två: omväxlande texturer, från len sashimi till krispig roll.",
      en: "An evening menu for two: changing textures, from silky sashimi to a crisp roll.",
    },
    price: 795,
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80",
    available: true,
    featured: true,
    spicy: false,
    vegetarian: false,
    vegan: false,
    chefPick: true,
    pieces: 24,
    surplusStock: 0,
  },
  {
    id: "share-4",
    categoryId: "sharing",
    name: { sv: "Koyo gathering", en: "Koyo gathering" },
    description: {
      sv: "40 bitar för tre till fyra personer, med husets signaturer.",
      en: "40 pieces for three to four people, including the house signatures.",
    },
    taste: {
      sv: "Ett generöst bord: sushi, sashimi och signaturrullar i samma box.",
      en: "A generous table: sushi, sashimi and signature rolls in one box.",
    },
    price: 1295,
    image:
      "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=80",
    available: true,
    featured: false,
    spicy: false,
    vegetarian: false,
    vegan: false,
    pieces: 40,
    surplusStock: 0,
  },
];

export function ensureCategoryNames(categories: Category[]) {
  let changed = false;
  if (!categories.some((category) => category.id === sharingCategory.id)) {
    categories.push(sharingCategory);
    changed = true;
  }
  for (const category of categories) {
    const next = CATEGORY_NAMES[category.id];
    if (!next) continue;
    if (category.name.sv !== next.sv || category.name.en !== next.en) {
      category.name = next;
      changed = true;
    }
  }
  const sorts: Record<string, number> = {
    signature: 1,
    omakase: 2,
    sharing: 3,
    nigiri: 4,
    sashimi: 5,
    maki: 6,
    vegetarian: 7,
    vegan: 8,
    sides: 9,
    "drinks-luxury": 10,
    "drinks-soft": 11,
  };
  for (const category of categories) {
    const sort = sorts[category.id];
    if (sort && category.sort !== sort) {
      category.sort = sort;
      changed = true;
    }
  }
  return changed;
}

export function ensureProductStory(product: Product) {
  const story = STORIES[product.id];
  if (!story) return false;
  let changed = false;
  if (story.taste && (!product.taste || product.taste.sv !== story.taste.sv)) {
    product.taste = story.taste;
    changed = true;
  }
  if (story.origin && (!product.origin || product.origin.sv !== story.origin.sv)) {
    product.origin = story.origin;
    changed = true;
  }
  if (story.chefPick && !product.chefPick) {
    product.chefPick = true;
    changed = true;
  }
  if (story.pieces && product.pieces !== story.pieces) {
    product.pieces = story.pieces;
    changed = true;
  }
  if (story.pieceOptions && !product.pieceOptions?.length) {
    product.pieceOptions = story.pieceOptions;
    changed = true;
  }
  if (story.description && product.description.sv !== story.description.sv) {
    product.description = story.description;
    changed = true;
  }
  return changed;
}
