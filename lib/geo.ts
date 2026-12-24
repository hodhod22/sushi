const EARTH_KM = 6371;

export const JARNTORGET = {
  lat: 57.69955,
  lng: 11.95312,
};

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

export function distanceKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
) {
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

export async function geocodeAddress(query: string) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "se");

  const response = await fetch(url, {
    headers: {
      "User-Agent": "KoyoSushi/1.0 (goteborg-order)",
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Kunde inte slå upp adressen");
  }

  const results = (await response.json()) as Array<{ lat: string; lon: string }>;
  if (!results[0]) {
    throw new Error("Adressen hittades inte");
  }

  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
  };
}
