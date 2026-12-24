"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineClock,
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineQueueList,
  HiOutlineSquares2X2,
  HiOutlineTag,
  HiOutlineBeaker,
  HiOutlineFire,
  HiOutlineGift,
} from "react-icons/hi2";
import { logoutAction } from "@/app/actions/auth";
import { useLocale } from "./providers";

const links = [
  { href: "/admin", icon: HiOutlineHome, key: "dashboard" as const },
  { href: "/admin/products", icon: HiOutlineSquares2X2, key: "products" as const },
  { href: "/admin/extras", icon: HiOutlineBeaker, key: "extras" as const },
  { href: "/admin/surplus", icon: HiOutlineGift, key: "surplus" as const },
  { href: "/admin/categories", icon: HiOutlineTag, key: "categories" as const },
  { href: "/admin/hours", icon: HiOutlineClock, key: "hours" as const },
  { href: "/admin/orders", icon: HiOutlineQueueList, key: "orders" as const },
  { href: "/admin/kitchen", icon: HiOutlineFire, key: "kitchen" as const },
  { href: "/admin/settings", icon: HiOutlineCog6Tooth, key: "settings" as const },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { dict, toggleLocale } = useLocale();

  if (pathname.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-dvh bg-ink text-cream">
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col lg:flex-row">
        <aside className="border-b border-white/10 p-4 lg:w-64 lg:border-b-0 lg:border-r">
          <div className="mb-4 flex items-center gap-3">
            <Image src="/icon.jpg" alt="Koyo" width={40} height={40} className="rounded-xl" />
            <div>
              <p className="font-display text-2xl tracking-[0.2em]">KOYO</p>
              <p className="text-xs text-gold">{dict.admin}</p>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
            {links.map((link) => {
              const Icon = link.icon;
              const active =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-2xl px-3 py-2 text-sm ${
                    active ? "bg-gold text-ink" : "bg-panel"
                  }`}
                >
                  <Icon />
                  {dict[link.key]}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={toggleLocale}
              className="rounded-full border border-gold/40 px-3 py-1 text-xs text-gold"
            >
              {dict.language}
            </button>
            <Link href="/" className="rounded-full border border-white/15 px-3 py-1 text-xs">
              {dict.home}
            </Link>
            <form action={logoutAction}>
              <button className="rounded-full border border-white/15 px-3 py-1 text-xs">
                {dict.logout}
              </button>
            </form>
          </div>
        </aside>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
