"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logoutAction, updateProfileAction } from "@/app/actions/auth";
import { formatSek } from "@/lib/i18n";
import type { PublicUser } from "@/lib/types";
import { useLocale } from "./providers";

export function AccountView({
  user,
  loyaltyPercent,
}: {
  user: PublicUser | null;
  loyaltyPercent: number;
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

      <section className="rounded-3xl border border-gold/30 bg-panel p-5">
        <p className="text-sm text-gold">{dict.loyalty}</p>
        <p className="mt-2 font-display text-4xl">
          {formatSek(user.loyaltyBalance, locale)}
        </p>
        <p className="mt-2 text-sm text-muted">
          {dict.loyaltyEarn.replace("10", String(loyaltyPercent))}
        </p>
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
