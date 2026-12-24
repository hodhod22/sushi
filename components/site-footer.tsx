"use client";

import Link from "next/link";
import { useLocale } from "./providers";

export function SiteFooter() {
  const { dict } = useLocale();
  const links = [
    { href: "/about", label: dict.about },
    { href: "/club", label: dict.club },
    { href: "/favorites", label: dict.favorites },
    { href: "/allergens", label: dict.allergensPage },
    { href: "/delivery", label: dict.deliveryTerms },
    { href: "/terms", label: dict.terms },
    { href: "/privacy", label: dict.privacy },
  ];

  return (
    <footer className="mt-12 border-t border-white/10 px-4 py-8 text-sm text-muted lg:px-8">
      <p className="font-display text-2xl tracking-[0.2em] text-cream">KOYO</p>
      <p className="mt-2">{dict.tagline}</p>
      <nav className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-gold">
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
