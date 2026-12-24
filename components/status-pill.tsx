"use client";

import { useLocale } from "./providers";

export function StatusPill({ open }: { open: boolean }) {
  const { dict } = useLocale();
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${
        open ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${open ? "bg-emerald-400" : "bg-rose-400"}`} />
      {open ? dict.open : dict.closed}
    </span>
  );
}
