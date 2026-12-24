"use client";

import Image from "next/image";
import { useLocale } from "./providers";

export function AboutView({
  phone,
  email,
  address,
  city,
}: {
  phone: string;
  email: string;
  address: string;
  city: string;
}) {
  const { dict } = useLocale();
  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">{dict.about}</p>
        <h1 className="mt-3 font-display text-5xl">{dict.storyTitle}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{dict.storyBody}</p>
      </div>
      <div className="relative h-72 overflow-hidden rounded-[2rem]">
        <Image src="/interior.jpg" alt={dict.about} fill sizes="100vw" className="object-cover" />
      </div>
      <section>
        <h2 className="font-display text-4xl">{dict.chefTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{dict.chefBody}</p>
      </section>
      <section>
        <h2 className="font-display text-4xl">{dict.ingredientsTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{dict.ingredientsBody}</p>
      </section>
      <section className="rounded-[2rem] border border-white/10 bg-panel p-5">
        <h2 className="font-display text-3xl">{dict.visitTitle}</h2>
        <p className="mt-3 text-sm">{address}, {city}</p>
        <p className="mt-1 text-sm">{phone}</p>
        <p className="mt-1 text-sm">{email}</p>
      </section>
    </div>
  );
}

export function ClubView({ loyaltyPercent }: { loyaltyPercent: number }) {
  const { dict } = useLocale();
  return (
    <div className="space-y-5">
      <h1 className="font-display text-5xl">{dict.club}</h1>
      <p className="max-w-2xl text-sm leading-7 text-muted">{dict.clubBody}</p>
      <p className="text-gold">{loyaltyPercent}%</p>
    </div>
  );
}

export function LegalView({
  title,
  body,
}: {
  title: "privacy" | "terms" | "deliveryTerms" | "allergensPage";
  body: { sv: string[]; en: string[] };
}) {
  const { dict, locale } = useLocale();
  return (
    <article className="space-y-4">
      <h1 className="font-display text-5xl">{dict[title]}</h1>
      {body[locale].map((paragraph) => (
        <p key={paragraph} className="max-w-2xl text-sm leading-7 text-muted">
          {paragraph}
        </p>
      ))}
    </article>
  );
}
