export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/^https?:\/\//, "")}`
      : "") ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export const seoCopy = {
  title: "Koyo · Lyxsushi Göteborg",
  description:
    "Beställ lyxsushi från Koyo vid Järntorget i Göteborg. Omakase, nigiri, sashimi och signaturrullar med hemkörning inom 10 km eller avhämtning.",
  menuTitle: "Meny · Lyxsushi från Koyo Göteborg",
  menuDescription:
    "Se Koyos meny med omakase, nigiri, sashimi, maki, tillbehör och dryck. Beställ sushi i Göteborg nära Järntorget.",
};
