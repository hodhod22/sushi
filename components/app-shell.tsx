"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineHome,
  HiOutlineShoppingBag,
  HiOutlineSquares2X2,
  HiOutlineUser,
  HiOutlineClipboardDocumentList,
} from "react-icons/hi2";
import { useCart, useLocale } from "./providers";

const tabs = [
  { href: "/", icon: HiOutlineHome, key: "home" as const },
  { href: "/menu", icon: HiOutlineSquares2X2, key: "menu" as const },
  { href: "/cart", icon: HiOutlineShoppingBag, key: "cart" as const },
  { href: "/orders", icon: HiOutlineClipboardDocumentList, key: "orders" as const },
  { href: "/account", icon: HiOutlineUser, key: "profile" as const },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { dict, toggleLocale } = useLocale();
  const { count } = useCart();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-dvh bg-ink text-cream">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col lg:flex-row">
        <aside className="hidden w-64 shrink-0 border-r border-white/10 p-6 lg:flex lg:flex-col">
          <Link href="/" className="mb-10 flex items-center gap-3">
            <Image
              src="/icon.jpg"
              alt="Koyo"
              width={48}
              height={48}
              className="rounded-2xl"
            />
            <div>
              <p className="font-display text-2xl tracking-[0.2em]">KOYO</p>
              <p className="text-xs text-gold">{dict.tagline}</p>
            </div>
          </Link>
          <nav className="flex flex-1 flex-col gap-2">
            {tabs.map((tab) => {
              const active =
                tab.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(tab.href);
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm ${
                    active ? "bg-gold text-ink" : "text-cream/80 hover:bg-white/5"
                  }`}
                >
                  <Icon className="text-xl" />
                  {dict[tab.key]}
                  {tab.key === "cart" && count > 0 ? (
                    <span className="ml-auto rounded-full bg-ink/20 px-2 text-xs">
                      {count}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={toggleLocale}
            className="mt-6 rounded-full border border-gold/40 px-4 py-2 text-sm text-gold"
          >
            {dict.language}
          </button>
        </aside>

        <div className="flex min-h-dvh flex-1 flex-col">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-ink/90 px-4 py-3 backdrop-blur lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/icon.jpg"
                alt="Koyo"
                width={36}
                height={36}
                className="rounded-xl"
              />
              <span className="font-display text-xl tracking-[0.25em]">KOYO</span>
            </Link>
            <button
              type="button"
              onClick={toggleLocale}
              className="rounded-full border border-gold/40 px-3 py-1 text-xs text-gold"
            >
              {dict.language}
            </button>
          </header>

          <main className="flex-1 px-4 pb-36 pt-4 lg:px-8 lg:pb-10 lg:pt-8">
            {children}
          </main>

          <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 px-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
            <div className="mx-auto grid max-w-lg grid-cols-5">
              {tabs.map((tab) => {
                const active =
                  tab.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(tab.href);
                const Icon = tab.icon;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`relative flex flex-col items-center gap-1 py-1 text-[11px] ${
                      active ? "text-gold" : "text-cream/60"
                    }`}
                  >
                    <Icon className="text-2xl" />
                    {dict[tab.key]}
                    {tab.key === "cart" && count > 0 ? (
                      <span className="absolute right-4 top-0 rounded-full bg-gold px-1.5 text-[10px] text-ink">
                        {count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
