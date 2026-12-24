import type { Category, Product } from "./types";

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

export const plantCategories: Category[] = [
  { id: "vegetarian", name: { sv: "Vegetariskt", en: "Vegetarian" }, sort: 6 },
  { id: "vegan", name: { sv: "Veganskt", en: "Vegan" }, sort: 7 },
];

export const plantProducts: Product[] = [
  {
    id: "v-tamago",
    categoryId: "vegetarian",
    name: { sv: "Tamago nigiri, 2 bitar", en: "Tamago nigiri, 2 pcs" },
    description: {
      sv: "Söt japansk omelett över handpressat sushi-ris.",
      en: "Sweet Japanese omelette over hand-pressed sushi rice.",
    },
    price: 52,
    image: img("photo-1617196034796-73dfa7b1fd56"),
    available: true,
    featured: false,
    spicy: false,
    vegetarian: true,
    vegan: false,
    ingredients: {
      sv: "Tamago, sushiris, soja och wasabi.",
      en: "Tamago, sushi rice, soy and wasabi.",
    },
    allergens: ["eggs", "soy", "gluten"],
  },
  {
    id: "v-roll",
    categoryId: "vegetarian",
    name: { sv: "Tamago avocado maki", en: "Tamago avocado maki" },
    description: {
      sv: "Åtta bitar med tamago, avokado och sesam.",
      en: "Eight pieces with tamago, avocado and sesame.",
    },
    price: 109,
    image: img("photo-1559410545-0bdcd187e0a6"),
    available: true,
    featured: false,
    spicy: false,
    vegetarian: true,
    vegan: false,
    ingredients: {
      sv: "Tamago, avokado, sushiris, nori, sesam och soja.",
      en: "Tamago, avocado, sushi rice, nori, sesame and soy.",
    },
    allergens: ["eggs", "soy", "gluten", "sesame"],
  },
  {
    id: "v-deluxe",
    categoryId: "vegetarian",
    name: { sv: "Vegetarisk deluxe, 10 bitar", en: "Vegetarian deluxe, 10 pcs" },
    description: {
      sv: "Tamago, avokado, inari och vegetarisk maki.",
      en: "Tamago, avocado, inari and vegetarian maki.",
    },
    price: 189,
    image: img("photo-1579871494447-9811cf80d66c"),
    available: true,
    featured: true,
    spicy: false,
    vegetarian: true,
    vegan: false,
    ingredients: {
      sv: "Tamago, avokado, inari, gurka, sushiris, nori och soja.",
      en: "Tamago, avocado, inari, cucumber, sushi rice, nori and soy.",
    },
    allergens: ["eggs", "soy", "gluten", "sesame"],
  },
  {
    id: "vg-avocado",
    categoryId: "vegan",
    name: { sv: "Avokadonigiri, 2 bitar", en: "Avocado nigiri, 2 pcs" },
    description: {
      sv: "Mogen avokado över handpressat sushi-ris.",
      en: "Ripe avocado over hand-pressed sushi rice.",
    },
    price: 48,
    image: img("photo-1559410545-0bdcd187e0a6"),
    available: true,
    featured: false,
    spicy: false,
    vegetarian: true,
    vegan: true,
    ingredients: {
      sv: "Avokado, sushiris, soja och wasabi.",
      en: "Avocado, sushi rice, soy and wasabi.",
    },
    allergens: ["soy", "gluten"],
  },
  {
    id: "vg-shiitake",
    categoryId: "vegan",
    name: { sv: "Shiitake nigiri, 2 bitar", en: "Shiitake nigiri, 2 pcs" },
    description: {
      sv: "Penslad shiitake med nikiri utan fisk.",
      en: "Glazed shiitake with fish-free nikiri.",
    },
    price: 54,
    image: img("photo-1611143669185-af224c5e3252"),
    available: true,
    featured: false,
    spicy: false,
    vegetarian: true,
    vegan: true,
    ingredients: {
      sv: "Shiitake, sushiris, soja, mirin och sesam.",
      en: "Shiitake, sushi rice, soy, mirin and sesame.",
    },
    allergens: ["soy", "gluten", "sesame"],
  },
  {
    id: "vg-mango",
    categoryId: "vegan",
    name: { sv: "Mango avokado maki", en: "Mango avocado maki" },
    description: {
      sv: "Åtta bitar med mango, avokado, gurka och sesam.",
      en: "Eight pieces with mango, avocado, cucumber and sesame.",
    },
    price: 115,
    image: img("photo-1553621042-f6e147245754"),
    available: true,
    featured: false,
    spicy: false,
    vegetarian: true,
    vegan: true,
    ingredients: {
      sv: "Mango, avokado, gurka, sushiris, nori, sesam och soja.",
      en: "Mango, avocado, cucumber, sushi rice, nori, sesame and soy.",
    },
    allergens: ["soy", "gluten", "sesame"],
  },
  {
    id: "vg-garden",
    categoryId: "vegan",
    name: { sv: "Koyo Garden Roll", en: "Koyo Garden Roll" },
    description: {
      sv: "Tempura-svamp, avokado, mango och yuzusoja.",
      en: "Tempura mushroom, avocado, mango and yuzu soy.",
    },
    price: 175,
    image: img("photo-1579584425555-c3ce17fd4351"),
    available: true,
    featured: true,
    spicy: false,
    vegetarian: true,
    vegan: true,
    ingredients: {
      sv: "Shiitake, avokado, mango, sushiris, nori och yuzusoja.",
      en: "Shiitake, avocado, mango, sushi rice, nori and yuzu soy.",
    },
    allergens: ["soy", "gluten", "sesame"],
  },
];
