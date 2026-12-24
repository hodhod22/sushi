"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import {
  availableSurplus,
  cartSubtotal,
  SURPLUS_MIN_SUBTOTAL,
  SURPLUS_NOTICE_MIN_VALUE,
  surplusGiftEligible,
  surplusNoticeEligible,
  surplusStockOf,
} from "@/lib/surplus";
import { formatSek, tName } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { useCart, useLocale } from "./providers";

const NOTICE_KEY = "koyo_surplus_notice";

export function SurplusPicker({ products }: { products: Product[] }) {
  const { dict, locale } = useLocale();
  const { items, surplusProductId, setSurplusProductId, hydrated } = useCart();
  const offers = availableSurplus(products, items);
  const subtotal = cartSubtotal(items, products);
  const eligible = surplusGiftEligible(subtotal);
  const showNotice = surplusNoticeEligible(subtotal, offers);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [noticeReady, setNoticeReady] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    setNoticeDismissed(window.localStorage.getItem(NOTICE_KEY) === "1");
    setNoticeReady(true);
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (
      surplusProductId &&
      (!eligible || !offers.some((product) => product.id === surplusProductId))
    ) {
      setSurplusProductId("");
    }
  }, [eligible, hydrated, offers, surplusProductId, setSurplusProductId]);

  if (!hydrated || !items.length || !offers.length) return null;

  if (!eligible) {
    if (!noticeReady || !showNotice || noticeDismissed) return null;
    return (
      <section className="relative rounded-3xl border border-gold/30 bg-panel p-4 pr-12">
        <button
          type="button"
          onClick={() => {
            window.localStorage.setItem(NOTICE_KEY, "1");
            setNoticeDismissed(true);
          }}
          className="absolute right-3 top-3 rounded-full border border-white/15 p-1 text-cream/80"
          aria-label={dict.surplusDismiss}
        >
          <HiOutlineXMark />
        </button>
        <p className="text-sm text-gold">
          {dict.surplusUpsell
            .replace("{amount}", formatSek(SURPLUS_MIN_SUBTOTAL, locale))
            .replace("{value}", formatSek(SURPLUS_NOTICE_MIN_VALUE, locale))}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3 rounded-3xl border border-gold/30 bg-panel p-4">
      <h2 className="font-display text-3xl">{dict.surplusGift}</h2>
      <p className="text-sm text-muted">{dict.surplusGiftHint}</p>
      <label className="flex items-center gap-3 rounded-2xl border border-white/10 px-3 py-3 text-sm">
        <input
          type="radio"
          name="surplus-gift"
          checked={!surplusProductId}
          onChange={() => setSurplusProductId("")}
        />
        {dict.surplusNone}
      </label>
      {offers.map((product) => (
        <label
          key={product.id}
          className="flex items-center gap-3 rounded-2xl border border-white/10 px-3 py-3"
        >
          <input
            type="radio"
            name="surplus-gift"
            checked={surplusProductId === product.id}
            onChange={() => setSurplusProductId(product.id)}
          />
          <div className="relative h-14 w-14 overflow-hidden rounded-2xl">
            <Image
              src={product.image}
              alt={tName(product.name, locale)}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p>{tName(product.name, locale)}</p>
            <p className="text-xs text-muted">
              {surplusStockOf(product)} {dict.surplusLeft}
            </p>
          </div>
          <p className="text-sm text-gold">{formatSek(0, locale)}</p>
        </label>
      ))}
    </section>
  );
}
