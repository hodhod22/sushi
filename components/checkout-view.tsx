"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { placeOrderAction } from "@/app/actions/order";
import { formatSek } from "@/lib/i18n";
import { applyLoyalty } from "@/lib/loyalty";
import type { Fulfillment, PaymentMethod, Product, PublicUser, StoreSettings } from "@/lib/types";
import { useCart, useLocale } from "./providers";

export function CheckoutView({
  products,
  settings,
  user,
  open,
  stripeLive,
}: {
  products: Product[];
  settings: StoreSettings;
  user: PublicUser | null;
  open: boolean;
  stripeLive: boolean;
}) {
  const { dict, locale } = useLocale();
  const { items } = useCart();
  const [fulfillment, setFulfillment] = useState<Fulfillment>(
    settings.deliveryEnabled ? "delivery" : "pickup",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("swish");
  const [address, setAddress] = useState(user?.address || "");
  const [postalCode, setPostalCode] = useState(user?.postalCode || "");
  const [city, setCity] = useState(user?.city || "Göteborg");
  const [phone, setPhone] = useState(user?.phone || "");
  const [useLoyalty, setUseLoyalty] = useState((user?.loyaltyBalance || 0) > 0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0),
    [items, products],
  );
  const deliveryFee = fulfillment === "delivery" ? settings.deliveryFee : 0;
  const gross = subtotal + deliveryFee;
  const discount = useLoyalty ? applyLoyalty(user?.loyaltyBalance || 0, gross) : 0;
  const total = Math.max(0, gross - discount);

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/10 bg-panel p-8 text-center">
        <p>{dict.needLogin}</p>
        <Link href="/login?next=/checkout" className="mt-4 inline-flex rounded-full bg-gold px-5 py-3 text-ink">
          {dict.login}
        </Link>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        startTransition(async () => {
          const result = await placeOrderAction({
            items,
            fulfillment,
            address,
            postalCode,
            city,
            phone,
            notes,
            paymentMethod,
            useLoyalty,
          });
          if (result?.error === "closed") setError(dict.closedNow);
          else if (result?.error === "zone") setError(dict.outsideZone);
          else if (result?.error === "min")
            setError(`${dict.minOrder}: ${formatSek(settings.minOrder, locale)}`);
          else if (result?.error) setError(result.error);
        });
      }}
    >
      <h1 className="font-display text-4xl">{dict.checkout}</h1>
      {!open ? <p className="text-rose-300">{dict.closedNow}</p> : null}

      <div className="grid grid-cols-2 gap-2">
        {settings.deliveryEnabled ? (
          <button
            type="button"
            onClick={() => setFulfillment("delivery")}
            className={`rounded-2xl py-3 ${fulfillment === "delivery" ? "bg-gold text-ink" : "bg-panel"}`}
          >
            {dict.delivery}
          </button>
        ) : null}
        {settings.pickupEnabled ? (
          <button
            type="button"
            onClick={() => setFulfillment("pickup")}
            className={`rounded-2xl py-3 ${fulfillment === "pickup" ? "bg-gold text-ink" : "bg-panel"}`}
          >
            {dict.pickup}
          </button>
        ) : null}
      </div>

      {fulfillment === "delivery" ? (
        <div className="space-y-3">
          <input
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder={dict.address}
            className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              value={postalCode}
              onChange={(event) => setPostalCode(event.target.value)}
              placeholder={dict.postalCode}
              className="rounded-2xl border border-white/10 bg-panel px-4 py-3"
            />
            <input
              required
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder={dict.city}
              className="rounded-2xl border border-white/10 bg-panel px-4 py-3"
            />
          </div>
          <p className="text-xs text-muted">{dict.deliveryZone}</p>
        </div>
      ) : (
        <p className="text-sm text-muted">{dict.pickupInfo}</p>
      )}

      <input
        required
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder={dict.phone}
        className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
      />
      <textarea
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder={dict.notes}
        className="min-h-24 w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
      />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setPaymentMethod("swish")}
          className={`rounded-2xl py-3 ${paymentMethod === "swish" ? "bg-gold text-ink" : "bg-panel"}`}
        >
          {dict.paySwish}
        </button>
        <button
          type="button"
          onClick={() => setPaymentMethod("stripe")}
          className={`rounded-2xl py-3 ${paymentMethod === "stripe" ? "bg-gold text-ink" : "bg-panel"}`}
        >
          {dict.payStripe}
        </button>
      </div>
      {!stripeLive && paymentMethod === "stripe" ? (
        <p className="text-xs text-muted">{dict.stripeMissing}</p>
      ) : null}

      {(user.loyaltyBalance || 0) > 0 ? (
        <label className="flex items-center justify-between rounded-3xl border border-gold/30 bg-panel px-4 py-3 text-sm">
          <span>
            {dict.loyaltyUse}
            <span className="mt-1 block text-xs text-muted">
              {dict.loyaltyBalance}: {formatSek(user.loyaltyBalance, locale)}
            </span>
          </span>
          <input
            type="checkbox"
            checked={useLoyalty}
            onChange={(event) => setUseLoyalty(event.target.checked)}
          />
        </label>
      ) : (
        <p className="text-xs text-muted">{dict.loyaltyEarn}</p>
      )}

      <div className="rounded-3xl border border-white/10 bg-panel p-4 text-sm">
        <div className="flex justify-between">
          <span>{dict.subtotal}</span>
          <span>{formatSek(subtotal, locale)}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span>{dict.deliveryFee}</span>
          <span>{formatSek(deliveryFee, locale)}</span>
        </div>
        {discount > 0 ? (
          <div className="mt-2 flex justify-between text-gold">
            <span>{dict.discount}</span>
            <span>-{formatSek(discount, locale)}</span>
          </div>
        ) : null}
        <div className="mt-3 flex justify-between text-base text-gold">
          <span>{dict.total}</span>
          <span>{formatSek(total, locale)}</span>
        </div>
      </div>

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}

      <button
        type="submit"
        disabled={pending || !open || items.length === 0}
        className="w-full rounded-full bg-gold py-3 text-ink disabled:opacity-40"
      >
        {dict.placeOrder}
      </button>
    </form>
  );
}
