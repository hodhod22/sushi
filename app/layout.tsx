import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { processLoyaltyReminders } from "@/app/actions/account";
import { AppShell } from "@/components/app-shell";
import { Providers } from "@/components/providers";
import { seoCopy, siteUrl } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: seoCopy.title,
    template: "%s · Koyo",
  },
  description: seoCopy.description,
  applicationName: "Koyo",
  keywords: [
    "sushi Göteborg",
    "lyxsushi",
    "Järntorget",
    "omakase",
    "hemkörning sushi",
    "Koyo",
  ],
  openGraph: {
    title: seoCopy.title,
    description: seoCopy.description,
    url: "/",
    siteName: "Koyo",
    locale: "sv_SE",
    type: "website",
    images: [{ url: "/hero.jpg", width: 1200, height: 630, alt: "Koyo lyxsushi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: seoCopy.title,
    description: seoCopy.description,
    images: ["/hero.jpg"],
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    title: "Koyo",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon.jpg",
    apple: "/icon.jpg",
  },
};

export const instant = false;

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const stored = cookieStore.get("koyo_locale")?.value;
  const locale: Locale = stored === "en" ? "en" : "sv";
  try {
    await processLoyaltyReminders();
  } catch {
    // Reminder mail must not block the page.
  }

  return (
    <html
      lang={locale}
      className={`${outfit.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ink text-cream">
        <Providers initialLocale={locale}>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
