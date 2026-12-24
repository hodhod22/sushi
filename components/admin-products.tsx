"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteProductAction,
  saveProductAction,
  uploadImageAction,
} from "@/app/actions/admin";
import { ALLERGENS, ALLERGEN_LABELS } from "@/lib/allergens";
import { formatSek, tName } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";
import { useLocale } from "./providers";

export function AdminProducts({
  products,
  categories,
  titleKey = "products",
  defaultCategoryId,
}: {
  products: Product[];
  categories: Category[];
  titleKey?: "products" | "extras";
  defaultCategoryId?: string;
}) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [editing, setEditing] = useState<Product | null>(null);
  const [image, setImage] = useState("");

  const current = editing;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">{dict[titleKey]}</h1>
        <button
          type="button"
          onClick={() => {
            setEditing({
              id: "",
              categoryId: defaultCategoryId || categories[0]?.id || "nigiri",
              name: { sv: "", en: "" },
              description: { sv: "", en: "" },
              price: 0,
              image: "/hero.jpg",
              available: true,
              featured: false,
              spicy: false,
              vegetarian: false,
              vegan: false,
              ingredients: { sv: "", en: "" },
              allergens: [],
              alcohol: false,
            });
            setImage("/hero.jpg");
          }}
          className="rounded-full bg-gold px-4 py-2 text-sm text-ink"
        >
          {dict.newProduct}
        </button>
      </div>

      {current ? (
        <form
          action={async (formData) => {
            formData.set("image", image || current.image);
            await saveProductAction(formData);
            setEditing(null);
            router.refresh();
          }}
          className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4"
        >
          <input type="hidden" name="id" value={current.id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="nameSv" defaultValue={current.name.sv} placeholder={`${dict.name} SV`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <input name="nameEn" defaultValue={current.name.en} placeholder={`${dict.name} EN`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="descSv" defaultValue={current.description.sv} placeholder={`${dict.description} SV`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="descEn" defaultValue={current.description.en} placeholder={`${dict.description} EN`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="ingredientsSv" defaultValue={current.ingredients?.sv || ""} placeholder={`${dict.ingredients} SV`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="ingredientsEn" defaultValue={current.ingredients?.en || ""} placeholder={`${dict.ingredients} EN`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="tasteSv" defaultValue={current.taste?.sv || ""} placeholder={`${dict.tasteLabel} SV`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <textarea name="tasteEn" defaultValue={current.taste?.en || ""} placeholder={`${dict.tasteLabel} EN`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <input name="originSv" defaultValue={current.origin?.sv || ""} placeholder={`${dict.originLabel} SV`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <input name="originEn" defaultValue={current.origin?.en || ""} placeholder={`${dict.originLabel} EN`} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <input name="price" type="number" defaultValue={current.price} placeholder={dict.price} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <select name="categoryId" defaultValue={current.categoryId} className="rounded-2xl border border-white/10 bg-ink px-4 py-3">
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {tName(category.name, locale)}
                </option>
              ))}
            </select>
          </div>
          <input
            value={image || current.image}
            onChange={(event) => setImage(event.target.value)}
            placeholder={dict.image}
            className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
          <input
            type="file"
            accept="image/*"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const data = new FormData();
              data.set("file", file);
              const result = await uploadImageAction(data);
              if (result.url) setImage(result.url);
            }}
          />
          <div className="flex flex-wrap gap-4 text-sm">
            <label><input type="checkbox" name="available" defaultChecked={current.available} /> {dict.available}</label>
            <label><input type="checkbox" name="featured" defaultChecked={current.featured} /> {dict.featuredItem}</label>
            <label><input type="checkbox" name="spicy" defaultChecked={current.spicy} /> {dict.spicy}</label>
            <label><input type="checkbox" name="vegetarian" defaultChecked={current.vegetarian} /> {dict.vegetarian}</label>
            <label><input type="checkbox" name="vegan" defaultChecked={Boolean(current.vegan)} /> {dict.vegan}</label>
            <label><input type="checkbox" name="alcohol" defaultChecked={current.alcohol} /> {dict.alcohol}</label>
            <label><input type="checkbox" name="chefPick" defaultChecked={current.chefPick} /> {dict.chefPick}</label>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            {ALLERGENS.map((allergen) => (
              <label key={allergen}>
                <input
                  type="checkbox"
                  name={`allergen-${allergen}`}
                  defaultChecked={(current.allergens || []).includes(allergen)}
                />{" "}
                {tName(ALLERGEN_LABELS[allergen], locale)}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button className="rounded-full bg-gold px-4 py-2 text-ink">{dict.save}</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-white/15 px-4 py-2">
              {dict.back}
            </button>
          </div>
        </form>
      ) : null}

      <div className="space-y-3">
        {products.map((product) => (
          <article key={product.id} className="flex items-center justify-between gap-3 rounded-3xl border border-white/10 bg-panel p-4">
            <div>
              <p>{tName(product.name, locale)}</p>
              <p className="text-sm text-gold">{formatSek(product.price, locale)}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(product);
                  setImage(product.image);
                }}
                className="rounded-full border border-white/15 px-3 py-1 text-sm"
              >
                {dict.edit}
              </button>
              <form
                action={async (formData) => {
                  if (confirm(dict.confirmDelete)) {
                    await deleteProductAction(formData);
                    router.refresh();
                  }
                }}
              >
                <input type="hidden" name="id" value={product.id} />
                <button className="rounded-full border border-rose-400/40 px-3 py-1 text-sm text-rose-300">
                  {dict.delete}
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
