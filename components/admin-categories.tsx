"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/admin";
import { tName } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";
import { useLocale } from "./providers";

export function AdminCategories({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [editing, setEditing] = useState<Category | null>(null);
  const [error, setError] = useState("");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">{dict.categories}</h1>
        <button
          type="button"
          onClick={() => {
            setError("");
            setEditing({
              id: "",
              name: { sv: "", en: "" },
              sort: categories.length + 1,
            });
          }}
          className="rounded-full bg-gold px-4 py-2 text-sm text-ink"
        >
          {dict.newCategory}
        </button>
      </div>

      {editing ? (
        <form
          action={async (formData) => {
            const result = await saveCategoryAction(formData);
            if (result?.error) {
              setError(dict.invalidProfile);
              return;
            }
            setEditing(null);
            router.refresh();
          }}
          className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4"
        >
          <input type="hidden" name="id" value={editing.id} />
          <input
            name="nameSv"
            defaultValue={editing.name.sv}
            placeholder={`${dict.name} SV`}
            className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
          <input
            name="nameEn"
            defaultValue={editing.name.en}
            placeholder={`${dict.name} EN`}
            className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex gap-2">
            <button className="rounded-full bg-gold px-4 py-2 text-ink">{dict.save}</button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-white/15 px-4 py-2"
            >
              {dict.back}
            </button>
          </div>
        </form>
      ) : null}

      <div className="space-y-3">
        {categories
          .slice()
          .sort((a, b) => a.sort - b.sort)
          .map((category) => {
            const count = products.filter((product) => product.categoryId === category.id).length;
            return (
              <article
                key={category.id}
                className="flex items-center justify-between gap-3 rounded-3xl border border-white/10 bg-panel p-4"
              >
                <div>
                  <p>{tName(category.name, locale)}</p>
                  <p className="text-sm text-muted">{count}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setEditing(category);
                    }}
                    className="rounded-full border border-white/15 px-3 py-1 text-sm"
                  >
                    {dict.edit}
                  </button>
                  <form
                    action={async (formData) => {
                      if (!confirm(dict.confirmDeleteCategory)) return;
                      const result = await deleteCategoryAction(formData);
                      if (result?.error === "inUse") setError(dict.categoryInUse);
                      else router.refresh();
                    }}
                  >
                    <input type="hidden" name="id" value={category.id} />
                    <button className="rounded-full border border-rose-400/40 px-3 py-1 text-sm text-rose-300">
                      {dict.delete}
                    </button>
                  </form>
                </div>
              </article>
            );
          })}
      </div>
      {error && !editing ? <p className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}
