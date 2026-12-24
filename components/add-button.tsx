"use client";

import { useCart, useLocale } from "./providers";

export function AddButton({
  productId,
  disabled,
}: {
  productId: string;
  disabled?: boolean;
}) {
  const { add } = useCart();
  const { dict } = useLocale();
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => add(productId)}
      className="rounded-full bg-gold px-5 py-3 text-ink disabled:opacity-40"
    >
      {dict.add}
    </button>
  );
}
