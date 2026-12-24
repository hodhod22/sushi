"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FcGoogle } from "react-icons/fc";
import { loginAction, registerAction } from "@/app/actions/auth";
import { useLocale } from "./providers";

export function LoginForm({
  next,
  admin,
  googleEnabled,
}: {
  next?: string;
  admin?: boolean;
  googleEnabled: boolean;
}) {
  const { dict } = useLocale();
  const [state, action, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      return (await loginAction(formData)) ?? null;
    },
    null,
  );

  return (
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="font-display text-4xl">{admin ? dict.adminLogin : dict.login}</h1>
      <form action={action} className="space-y-3">
        <input type="hidden" name="intent" value={admin ? "admin" : "customer"} />
        <input type="hidden" name="next" value={next || (admin ? "/admin" : "/account")} />
        <input
          name="email"
          type="email"
          required
          placeholder={dict.email}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        <input
          name="password"
          type="password"
          required
          placeholder={dict.password}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        {state?.error === "invalid" ? (
          <p className="text-sm text-rose-300">{dict.invalidLogin}</p>
        ) : null}
        {state?.error === "admin" ? (
          <p className="text-sm text-rose-300">{dict.adminOnly}</p>
        ) : null}
        <button
          disabled={pending}
          className="w-full rounded-full bg-gold py-3 text-ink"
        >
          {admin ? dict.adminLogin : dict.login}
        </button>
      </form>

      {!admin ? (
        <>
          <p className="text-center text-sm text-muted">{dict.or}</p>
          {googleEnabled ? (
            <a
              href="/api/auth/google"
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 py-3"
            >
              <FcGoogle className="text-xl" />
              {dict.google}
            </a>
          ) : (
            <p className="text-center text-xs text-muted">{dict.googleMissing}</p>
          )}
          <p className="text-center text-sm">
            {dict.noAccount}{" "}
            <Link href="/register" className="text-gold">
              {dict.register}
            </Link>
          </p>
        </>
      ) : (
        <p className="text-center text-xs text-muted">
          admin@koyo.se · KoyoAdmin2026!
        </p>
      )}
    </div>
  );
}

export function RegisterForm({ referralCode = "" }: { referralCode?: string }) {
  const { dict } = useLocale();
  const [state, action, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      return (await registerAction(formData)) ?? null;
    },
    null,
  );

  return (
    <div className="mx-auto max-w-md space-y-5">
      <h1 className="font-display text-4xl">{dict.register}</h1>
      <form action={action} className="space-y-3">
        <input
          name="name"
          required
          placeholder={dict.name}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        <input
          name="email"
          type="email"
          required
          placeholder={dict.email}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        <input
          name="phone"
          required
          placeholder={dict.phone}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        <input
          name="referralCode"
          defaultValue={referralCode}
          placeholder={dict.referralCode}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder={dict.password}
          className="w-full rounded-2xl border border-white/10 bg-panel px-4 py-3"
        />
        {state?.error === "exists" ? (
          <p className="text-sm text-rose-300">{dict.emailTaken}</p>
        ) : null}
        {state?.error === "invalid" ? (
          <p className="text-sm text-rose-300">{dict.invalidProfile}</p>
        ) : null}
        {state?.error === "referral" ? (
          <p className="text-sm text-rose-300">{dict.referralInvalid}</p>
        ) : null}
        {state?.error === "referralFraud" ? (
          <p className="text-sm text-rose-300">{dict.referralFraud}</p>
        ) : null}
        <button disabled={pending} className="w-full rounded-full bg-gold py-3 text-ink">
          {dict.register}
        </button>
      </form>
      <p className="text-center text-sm">
        {dict.haveAccount}{" "}
        <Link href="/login" className="text-gold">
          {dict.login}
        </Link>
      </p>
    </div>
  );
}
