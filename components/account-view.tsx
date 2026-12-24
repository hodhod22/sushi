"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteAccountAction,
  deleteAddressAction,
  saveAddressAction,
  saveAllergiesAction,
} from "@/app/actions/account";
import { logoutAction, updateProfileAction } from "@/app/actions/auth";
import { ALLERGENS, ALLERGEN_LABELS } from "@/lib/allergens";
import { formatSek, tName } from "@/lib/i18n";
import { nextLoyaltyExpiry } from "@/lib/loyalty";
import type { Order, PublicUser } from "@/lib/types";
import { useLocale } from "./providers";

export function AccountView({
  user,
  loyaltyPercent,
  welcome = false,
  mailed = false,
  tempPassword = "",
  orders = [],
}: {
  user: PublicUser | null;
  loyaltyPercent: number;
  welcome?: boolean;
  mailed?: boolean;
  tempPassword?: string;
  orders?: Order[];
}) {
  const { dict, locale } = useLocale();
  const [state, action, pending] = useActionState(
    async (_prev: { error?: string; ok?: boolean } | null, formData: FormData) => {
      return (await updateProfileAction(formData)) ?? null;
    },
    null,
  );

  if (!user) {
    return (
      <div className="rounded-3xl border border-white/10 bg-panel p-8 text-center">
        <h1 className="font-display text-4xl">{dict.profile}</h1>
        <Link href="/login" className="mt-6 inline-flex rounded-full bg-gold px-5 py-3 text-ink">
          {dict.login}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <h1 className="font-display text-4xl">{dict.profile}</h1>

      {welcome || user.mustChangePassword ? (
        <section className="rounded-3xl border border-gold/40 bg-panel p-4 text-sm">
          <p className="text-gold">{dict.googleAccountCreated}</p>
          <p className="mt-2 text-muted">
            {mailed ? dict.passwordMailed : dict.passwordShown}
          </p>
          {tempPassword ? (
            <p className="mt-3 rounded-2xl bg-ink px-4 py-3 font-mono text-gold">
              {tempPassword}
            </p>
          ) : null}
          <p className="mt-2 text-muted">{dict.changePasswordHint}</p>
        </section>
      ) : null}

      <section className="rounded-3xl border border-gold/30 bg-panel p-5">
        <p className="text-sm text-gold">{dict.loyalty}</p>
        <p className="mt-2 font-display text-4xl">
          {formatSek(user.loyaltyBalance, locale)}
        </p>
        <p className="mt-2 text-sm text-muted">
          {dict.loyaltyEarn.replace("10", String(loyaltyPercent))}
        </p>
        <p className="mt-2 text-sm text-muted">{dict.loyaltyExpiryHint}</p>
        {(() => {
          const nextLot = nextLoyaltyExpiry(user);
          if (!nextLot) return null;
          return (
            <p className="mt-2 text-sm">
              {dict.loyaltyExpires}:{" "}
              {new Date(nextLot.expiresAt).toLocaleDateString(
                locale === "sv" ? "sv-SE" : "en-GB",
                { timeZone: "Europe/Stockholm" },
              )}
              {" · "}
              {formatSek(nextLot.amount, locale)}
            </p>
          );
        })()}
      </section>

      <section className="rounded-3xl border border-white/10 bg-panel p-5">
        <p className="text-sm text-gold">{dict.referralTitle}</p>
        <p className="mt-2 font-display text-3xl">{user.referralCode}</p>
        <p className="mt-2 text-sm text-muted">{dict.referralHint}</p>
        <p className="mt-2 text-sm">
          {dict.referralCredit}: {formatSek(user.referralCredit || 0, locale)}
        </p>
        <p className="mt-2 break-all text-xs text-muted">{`/register?ref=${user.referralCode}`}</p>
      </section>

      <form action={action} className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4">
        <input
          name="name"
          defaultValue={user.name}
          placeholder={dict.name}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <input
          name="email"
          type="email"
          defaultValue={user.email}
          placeholder={dict.email}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <input
          name="phone"
          defaultValue={user.phone}
          placeholder={dict.phone}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <input
          name="address"
          defaultValue={user.address}
          placeholder={dict.address}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            name="postalCode"
            defaultValue={user.postalCode}
            placeholder={dict.postalCode}
            className="rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
          <input
            name="city"
            defaultValue={user.city}
            placeholder={dict.city}
            className="rounded-2xl border border-white/10 bg-ink px-4 py-3"
          />
        </div>
        <input
          name="currentPassword"
          type="password"
          placeholder={dict.currentPassword}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        <input
          name="newPassword"
          type="password"
          placeholder={dict.newPassword}
          className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3"
        />
        {state?.ok ? <p className="text-sm text-emerald-300">{dict.profileSaved}</p> : null}
        {state?.error === "exists" ? (
          <p className="text-sm text-rose-300">{dict.emailTaken}</p>
        ) : null}
        {state?.error === "invalid" ? (
          <p className="text-sm text-rose-300">{dict.invalidProfile}</p>
        ) : null}
        {state?.error === "password" ? (
          <p className="text-sm text-rose-300">{dict.passwordError}</p>
        ) : null}
        <button disabled={pending} className="rounded-full bg-gold px-5 py-2 text-ink">
          {dict.updateProfile}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="font-display text-3xl">{dict.latestDeliveries}</h2>
        {!orders.length ? <p className="text-sm text-muted">{dict.noDeliveries}</p> : null}
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="block rounded-3xl border border-white/10 bg-panel p-4"
          >
            <div className="flex justify-between gap-3">
              <p>{order.deliveryNumber || order.id}</p>
              <p className="text-gold">{formatSek(order.total, locale)}</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              {order.deliveredAt
                ? `${order.fulfillment === "pickup" ? dict.foodPickedUp : dict.foodDelivered} · ${new Date(order.deliveredAt).toLocaleString(locale === "sv" ? "sv-SE" : "en-GB", { timeZone: "Europe/Stockholm" })}`
                : dict[order.status]}
            </p>
            {order.deliveryIssue ? (
              <p className="mt-1 text-sm text-rose-300">{dict.openIssue}</p>
            ) : null}
          </Link>
        ))}
      </section>

      <section className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4">
        <h2 className="font-display text-3xl">{dict.addresses}</h2>
        {(user.addresses || []).map((entry) => (
          <div key={entry.id} className="flex items-center justify-between gap-3 text-sm">
            <p>
              {entry.label}: {entry.address}, {entry.postalCode} {entry.city}
            </p>
            <form
              action={async (formData) => {
                await deleteAddressAction(formData);
              }}
            >
              <input type="hidden" name="id" value={entry.id} />
              <button className="text-rose-300">{dict.deleteAddress}</button>
            </form>
          </div>
        ))}
        <form
          action={async (formData) => {
            await saveAddressAction(formData);
          }}
          className="grid gap-2"
        >
          <input name="label" placeholder={dict.addressLabel} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
          <input name="address" placeholder={dict.address} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
          <div className="grid grid-cols-2 gap-2">
            <input name="postalCode" placeholder={dict.postalCode} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
            <input name="city" defaultValue="Göteborg" placeholder={dict.city} className="rounded-2xl border border-white/10 bg-ink px-4 py-3" />
          </div>
          <button className="rounded-full bg-gold px-4 py-2 text-ink">{dict.saveAddress}</button>
        </form>
      </section>

      <form
        action={async (formData) => {
          await saveAllergiesAction(formData);
        }}
        className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4"
      >
        <h2 className="font-display text-3xl">{dict.myAllergies}</h2>
        <div className="flex flex-wrap gap-3 text-sm">
          {ALLERGENS.map((allergen) => (
            <label key={allergen} className="flex items-center gap-2">
              <input
                type="checkbox"
                name={`allergy-${allergen}`}
                defaultChecked={(user.allergies || []).includes(allergen)}
              />
              {tName(ALLERGEN_LABELS[allergen], locale)}
            </label>
          ))}
        </div>
        <button className="rounded-full bg-gold px-4 py-2 text-ink">{dict.save}</button>
      </form>

      <section className="space-y-3 rounded-3xl border border-white/10 bg-panel p-4">
        <a href="/api/account/export" className="inline-flex rounded-full border border-white/15 px-4 py-2">
          {dict.exportData}
        </a>
        <form
          action={async () => {
            await deleteAccountAction();
          }}
        >
          <p className="mb-2 text-sm text-muted">{dict.deleteAccountHint}</p>
          <button className="rounded-full border border-rose-400/40 px-4 py-2 text-rose-300">
            {dict.deleteAccount}
          </button>
        </form>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href="/orders" className="rounded-full border border-white/15 px-4 py-2">
          {dict.orders}
        </Link>
        {user.role === "admin" ? (
          <Link href="/admin" className="rounded-full border border-gold/40 px-4 py-2 text-gold">
            {dict.admin}
          </Link>
        ) : null}
        <form action={logoutAction}>
          <button className="rounded-full border border-white/15 px-4 py-2">{dict.logout}</button>
        </form>
      </div>
    </div>
  );
}
