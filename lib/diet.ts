import { DRINK_CATEGORY_IDS, SIDE_CATEGORY_IDS } from "./sales";
import type { Product } from "./types";

export const VEGETARIAN_CATEGORY_ID = "vegetarian";
export const VEGAN_CATEGORY_ID = "vegan";
export const SIDES_CATEGORY_ID = "sides";
export const DRINKS_MENU_ID = "drinks";
export const DIET_CATEGORY_IDS = [VEGETARIAN_CATEGORY_ID, VEGAN_CATEGORY_ID];
export const HIDDEN_MENU_CATEGORY_IDS = ["drinks-luxury", "drinks-soft"];

const NON_VEGAN_DRINK_IDS = new Set(["d-matcha", "d-calpico"]);

export function isDrinkProduct(product: Product) {
  return DRINK_CATEGORY_IDS.includes(product.categoryId);
}

export function isSideProduct(product: Product) {
  return SIDE_CATEGORY_IDS.includes(product.categoryId);
}

export function menuGroupRank(product: Product) {
  if (isSideProduct(product)) return 1;
  if (isDrinkProduct(product)) return 2;
  return 0;
}

export function sortMenuGroups(products: Product[]) {
  return products.slice().sort((a, b) => menuGroupRank(a) - menuGroupRank(b));
}

export function extrasGroupRank(product: Product, category: string) {
  if (category === DRINKS_MENU_ID) {
    if (isDrinkProduct(product)) return 0;
    if (isSideProduct(product)) return 1;
    return 2;
  }
  if (isSideProduct(product)) return 0;
  if (isDrinkProduct(product)) return 1;
  return 2;
}

export function sortMenuForCategory(products: Product[], category: string) {
  if (category === SIDES_CATEGORY_ID || category === DRINKS_MENU_ID) {
    return products
      .slice()
      .sort((a, b) => extrasGroupRank(a, category) - extrasGroupRank(b, category));
  }
  return sortMenuGroups(products);
}

export function isVeganProduct(product: Product) {
  if (product.vegan) return true;
  if (product.categoryId === VEGAN_CATEGORY_ID) return true;
  return false;
}

export function isVegetarianProduct(product: Product) {
  return Boolean(product.vegetarian) || isVeganProduct(product);
}

export function productMatchesCategory(product: Product, category: string) {
  if (category === "all") return true;
  if (category === VEGETARIAN_CATEGORY_ID) return isVegetarianProduct(product);
  if (category === VEGAN_CATEGORY_ID) return isVeganProduct(product);
  return product.categoryId === category;
}

export function productMatchesMenuCategory(product: Product, category: string) {
  if (category === SIDES_CATEGORY_ID || category === DRINKS_MENU_ID) {
    return isSideProduct(product) || isDrinkProduct(product);
  }
  return productMatchesCategory(product, category);
}

export type DietFilter = "all" | "vegetarian" | "vegan";

export function cartDiet(
  items: { productId: string }[],
  products: Product[],
): DietFilter {
  const chosen = items
    .map((item) => products.find((product) => product.id === item.productId))
    .filter((product): product is Product => Boolean(product));
  const food = chosen.filter((product) => !isDrinkProduct(product));
  const basis = food.length ? food : chosen;
  if (!basis.length) return "all";
  if (basis.every((product) => isVeganProduct(product))) return "vegan";
  if (basis.every((product) => isVegetarianProduct(product))) return "vegetarian";
  return "all";
}

export function filterByDiet(products: Product[], diet: DietFilter) {
  if (diet === "vegan") return products.filter((product) => isVeganProduct(product));
  if (diet === "vegetarian") {
    return products.filter((product) => isVegetarianProduct(product));
  }
  return products;
}

const ANIMAL_ALLERGENS = new Set(["milk", "eggs", "fish", "crustaceans", "molluscs"]);

export function defaultVeganFlag(product: Product) {
  if (product.vegan != null) return product.vegan;
  if (NON_VEGAN_DRINK_IDS.has(product.id)) return false;
  if (product.categoryId === VEGAN_CATEGORY_ID) return true;
  if (!product.vegetarian) return false;
  return !(product.allergens || []).some((allergen) => ANIMAL_ALLERGENS.has(allergen));
}

const KOMBU_META: Record<
  string,
  { ingredients: { sv: string; en: string }; description?: { sv: string; en: string } }
> = {
  p13: {
    ingredients: {
      sv: "Vit miso, silketofu, wakame, salladslök och kombubuljong.",
      en: "White miso, silken tofu, wakame, spring onion and kombu broth.",
    },
  },
  "s-agedashi": {
    ingredients: {
      sv: "Silketofu, potatismjöl, kombubuljong, rädisa och salladslök.",
      en: "Silken tofu, potato starch, kombu broth, radish and spring onion.",
    },
    description: {
      sv: "Friterad silketofu i varm kombubuljong med rädisa och salladslök.",
      en: "Fried silken tofu in warm kombu broth with radish and spring onion.",
    },
  },
};

export function ensureDietFlags(product: Product) {
  let changed = false;

  if (product.id === "p9" && product.categoryId === "maki") {
    product.categoryId = VEGAN_CATEGORY_ID;
    changed = true;
  }

  const kombu = KOMBU_META[product.id];
  if (kombu && (product.allergens || []).includes("fish")) {
    product.allergens = (product.allergens || []).filter((allergen) => allergen !== "fish");
    product.ingredients = kombu.ingredients;
    if (kombu.description) product.description = kombu.description;
    product.vegetarian = true;
    product.vegan = true;
    changed = true;
  }

  if (product.vegan == null) {
    product.vegan = defaultVeganFlag(product);
    changed = true;
  }

  if (NON_VEGAN_DRINK_IDS.has(product.id) && product.vegan) {
    product.vegan = false;
    changed = true;
  }

  if (product.vegan && !product.vegetarian) {
    product.vegetarian = true;
    changed = true;
  }

  return changed;
}
