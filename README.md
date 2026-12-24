# Koyo

Lyxig sushi-app för mobilbeställning i Göteborg, 10 km runt Järntorget.

## Starta

```bash
npm install
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

## Demo-konton

- Kund: `kund@koyo.se` / `KoyoKund2026!`
- Admin: `admin@koyo.se` / `KoyoAdmin2026!`
- Adminpanel: [http://localhost:3000/admin](http://localhost:3000/admin)

## Miljövariabler

Kopiera värden till `.env.local`:

- `AUTH_SECRET`
- `AUTH_GOOGLE_ID` och `AUTH_GOOGLE_SECRET` för Google-inloggning
- `STRIPE_SECRET_KEY` och `STRIPE_WEBHOOK_SECRET` för kortbetalning
- Swish-certifikat: `SWISH_PAYEE_ALIAS`, `SWISH_CERT_PATH`, `SWISH_KEY_PATH`

Utan Stripe- och Swish-nycklar kör betalningen i demoläge så att hela beställningsflödet kan testas.

## Funktioner

- Mobil app-känsla med ikon, bottenmeny och PWA-manifest
- Svenska och engelska
- Kund- och admininloggning, plus Google
- Admin styr priser, bilder, öppettider och ordrar
- Stripe och Swish
- Hemkörning inom 10 km från Järntorget
