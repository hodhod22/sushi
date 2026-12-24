import type { Allergen, Localized, Product } from "./types";

export const ALLERGENS: Allergen[] = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "peanuts",
  "soy",
  "milk",
  "nuts",
  "celery",
  "mustard",
  "sesame",
  "sulphites",
  "lupin",
  "molluscs",
];

export const ALLERGEN_LABELS: Record<Allergen, Localized> = {
  gluten: { sv: "Gluten", en: "Gluten" },
  crustaceans: { sv: "Kräftdjur", en: "Crustaceans" },
  eggs: { sv: "Ägg", en: "Eggs" },
  fish: { sv: "Fisk", en: "Fish" },
  peanuts: { sv: "Jordnötter", en: "Peanuts" },
  soy: { sv: "Soja", en: "Soy" },
  milk: { sv: "Mjölk", en: "Milk" },
  nuts: { sv: "Nötter", en: "Nuts" },
  celery: { sv: "Selleri", en: "Celery" },
  mustard: { sv: "Senap", en: "Mustard" },
  sesame: { sv: "Sesam", en: "Sesame" },
  sulphites: { sv: "Sulfiter", en: "Sulphites" },
  lupin: { sv: "Lupin", en: "Lupin" },
  molluscs: { sv: "Blötdjur", en: "Molluscs" },
};

const ALCOHOL_IDS = new Set([
  "p15",
  "d-sake",
  "d-champagne",
  "d-umeshu",
  "d-dassai",
  "d-sparkling-sake",
  "d-highball",
  "d-yuzu-gin",
]);

const PRODUCT_META: Record<
  string,
  { ingredients: Localized; allergens: Allergen[]; alcohol?: boolean }
> = {
  p1: {
    ingredients: {
      sv: "Sushiris, dagens fisk, nori, soja, wasabi och inlagd ingefära.",
      en: "Sushi rice, fish of the day, nori, soy, wasabi and pickled ginger.",
    },
    allergens: ["fish", "soy", "gluten", "sesame"],
  },
  p2: {
    ingredients: {
      sv: "Sushiris, lax, tonfisk, pilgrimsmussla, uni, nori och soja.",
      en: "Sushi rice, salmon, tuna, scallop, uni, nori and soy.",
    },
    allergens: ["fish", "molluscs", "soy", "gluten"],
  },
  p3: {
    ingredients: {
      sv: "Norsk fjordlax, sushiris, soja och wasabi.",
      en: "Norwegian fjord salmon, sushi rice, soy and wasabi.",
    },
    allergens: ["fish", "soy", "gluten"],
  },
  p4: {
    ingredients: {
      sv: "Akami-tonfisk, sushiris, nikiri och wasabi.",
      en: "Akami tuna, sushi rice, nikiri and wasabi.",
    },
    allergens: ["fish", "soy", "gluten"],
  },
  p5: {
    ingredients: {
      sv: "Tigerräka, sushiris, soja och wasabi.",
      en: "Tiger prawn, sushi rice, soy and wasabi.",
    },
    allergens: ["crustaceans", "soy", "gluten"],
  },
  p6: {
    ingredients: {
      sv: "Lax, tonfisk, hiramasa, daikon och soja.",
      en: "Salmon, tuna, hiramasa, daikon and soy.",
    },
    allergens: ["fish", "soy", "gluten"],
  },
  p7: {
    ingredients: {
      sv: "Lax, daikon, shiso och soja.",
      en: "Salmon, daikon, shiso and soy.",
    },
    allergens: ["fish", "soy", "gluten"],
  },
  p8: {
    ingredients: {
      sv: "Lax, avokado, sushiris, nori, sesam och soja.",
      en: "Salmon, avocado, sushi rice, nori, sesame and soy.",
    },
    allergens: ["fish", "soy", "gluten", "sesame"],
  },
  p9: {
    ingredients: {
      sv: "Avokado, gurka, rättika, shiso, sushiris, nori och soja.",
      en: "Avocado, cucumber, radish, shiso, sushi rice, nori and soy.",
    },
    allergens: ["soy", "gluten", "sesame"],
  },
  p10: {
    ingredients: {
      sv: "Tempura-räka, lax, tobiko, citrusmayo, sushiris och nori.",
      en: "Tempura prawn, salmon, tobiko, citrus mayo, sushi rice and nori.",
    },
    allergens: ["crustaceans", "fish", "eggs", "gluten", "soy"],
  },
  p11: {
    ingredients: {
      sv: "Ål, avokado, unagi-sås, sesam, sushiris och nori.",
      en: "Eel, avocado, unagi sauce, sesame, sushi rice and nori.",
    },
    allergens: ["fish", "soy", "gluten", "sesame"],
  },
  p12: {
    ingredients: {
      sv: "Sojabönor, havssalt och yuzu.",
      en: "Soybeans, sea salt and yuzu.",
    },
    allergens: ["soy"],
  },
  p13: {
    ingredients: {
      sv: "Vit miso, silketofu, wakame, salladslök och kombubuljong.",
      en: "White miso, silken tofu, wakame, spring onion and kombu broth.",
    },
    allergens: ["soy"],
  },
  "s-gyoza": {
    ingredients: {
      sv: "Vetemjöl, fläsk, kål, soja, yuzu och sesamolja.",
      en: "Wheat flour, pork, cabbage, soy, yuzu and sesame oil.",
    },
    allergens: ["gluten", "soy", "sesame"],
  },
  "s-agedashi": {
    ingredients: {
      sv: "Silketofu, potatismjöl, kombubuljong, rädisa och salladslök.",
      en: "Silken tofu, potato starch, kombu broth, radish and spring onion.",
    },
    allergens: ["soy"],
  },
  "s-wakame": {
    ingredients: {
      sv: "Wakame, gurka, sesam, risvinäger och soja.",
      en: "Wakame, cucumber, sesame, rice vinegar and soy.",
    },
    allergens: ["sesame", "soy", "gluten"],
  },
  "s-tempura": {
    ingredients: {
      sv: "Tigerräka, vetemjöl, ägg och tentsuyu.",
      en: "Tiger prawn, wheat flour, egg and tentsuyu.",
    },
    allergens: ["crustaceans", "gluten", "eggs", "soy", "fish"],
  },
  "s-tartare": {
    ingredients: {
      sv: "Lax, avokado, tobiko, citrus och sesam.",
      en: "Salmon, avocado, tobiko, citrus and sesame.",
    },
    allergens: ["fish", "sesame", "soy"],
  },
  "s-crispy": {
    ingredients: {
      sv: "Sushiris, tonfisk, jalapeño, spicy mayo och sesam.",
      en: "Sushi rice, tuna, jalapeño, spicy mayo and sesame.",
    },
    allergens: ["fish", "eggs", "soy", "sesame", "gluten"],
  },
  "s-karaage": {
    ingredients: {
      sv: "Kyckling, soja, ingefära, potatismjöl, citron och shichimi.",
      en: "Chicken, soy, ginger, potato starch, lemon and shichimi.",
    },
    allergens: ["soy", "gluten"],
  },
  "s-mochi": {
    ingredients: {
      sv: "Mochi, glass med matcha, yuzu och sesam.",
      en: "Mochi ice cream with matcha, yuzu and sesame.",
    },
    allergens: ["milk", "sesame"],
  },
  p14: {
    ingredients: { sv: "Yuzu, soda och is.", en: "Yuzu, soda and ice." },
    allergens: [],
  },
  p15: {
    ingredients: { sv: "Japansk lageröl.", en: "Japanese lager." },
    allergens: ["gluten"],
    alcohol: true,
  },
  "d-sake": {
    ingredients: { sv: "Junmai-sake.", en: "Junmai sake." },
    allergens: [],
    alcohol: true,
  },
  "d-champagne": {
    ingredients: { sv: "Champagne.", en: "Champagne." },
    allergens: ["sulphites"],
    alcohol: true,
  },
  "d-matcha": {
    ingredients: { sv: "Matcha, mjölk eller vatten.", en: "Matcha, milk or water." },
    allergens: ["milk"],
  },
  "d-umeshu": {
    ingredients: { sv: "Umeshu.", en: "Umeshu." },
    allergens: ["sulphites"],
    alcohol: true,
  },
  "d-cola": {
    ingredients: { sv: "Coca-Cola.", en: "Coca-Cola." },
    allergens: [],
  },
  "d-cola-zero": {
    ingredients: { sv: "Coca-Cola Zero.", en: "Coca-Cola Zero." },
    allergens: [],
  },
  "d-fanta": {
    ingredients: { sv: "Fanta Orange.", en: "Fanta Orange." },
    allergens: [],
  },
  "d-sprite": {
    ingredients: { sv: "Sprite.", en: "Sprite." },
    allergens: [],
  },
  "d-water": {
    ingredients: { sv: "Kolsyrat vatten.", en: "Sparkling water." },
    allergens: [],
  },
  "d-still": {
    ingredients: { sv: "Stilla vatten.", en: "Still water." },
    allergens: [],
  },
  "d-dassai": {
    ingredients: { sv: "Dassai 45.", en: "Dassai 45." },
    allergens: [],
    alcohol: true,
  },
  "d-sparkling-sake": {
    ingredients: { sv: "Mousserande sake.", en: "Sparkling sake." },
    allergens: ["sulphites"],
    alcohol: true,
  },
  "d-highball": {
    ingredients: { sv: "Whisky, soda och is.", en: "Whisky, soda and ice." },
    allergens: [],
    alcohol: true,
  },
  "d-yuzu-gin": {
    ingredients: { sv: "Gin, yuzu och tonic.", en: "Gin, yuzu and tonic." },
    allergens: [],
    alcohol: true,
  },
  "d-hojicha": {
    ingredients: { sv: "Hojicha.", en: "Hojicha." },
    allergens: [],
  },
  "d-sencha": {
    ingredients: { sv: "Sencha.", en: "Sencha." },
    allergens: [],
  },
  "d-ramune": {
    ingredients: { sv: "Ramune.", en: "Ramune." },
    allergens: [],
  },
  "d-calpico": {
    ingredients: { sv: "Calpico.", en: "Calpico." },
    allergens: ["milk"],
  },
};

export function isAlcoholProduct(product: Product) {
  if (product.alcohol) return true;
  if (ALCOHOL_IDS.has(product.id)) return true;
  return /18\+/.test(`${product.description.sv} ${product.description.en}`);
}

export function ensureProductMeta(product: Product) {
  let changed = false;
  const preset = PRODUCT_META[product.id];
  if (!product.ingredients) {
    product.ingredients = preset?.ingredients ?? {
      sv: product.description.sv,
      en: product.description.en,
    };
    changed = true;
  }
  if (!Array.isArray(product.allergens)) {
    product.allergens = preset?.allergens ?? [];
    changed = true;
  }
  if (product.alcohol == null) {
    product.alcohol = Boolean(preset?.alcohol) || isAlcoholProduct(product);
    changed = true;
  }
  return changed;
}

export function productHasAllergen(product: Product, allergen: Allergen) {
  return (product.allergens || []).includes(allergen);
}
