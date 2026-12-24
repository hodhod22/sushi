# Koyo

Lyxsushi för mobilbeställning i Göteborg, med hemkörning inom 10 km från Järntorget eller avhämtning på Järntorget 4.

**English:** [README.en.md](README.en.md)

## Vad sajten gör

Koyo är en tvåspråkig beställningsapp (svenska och engelska) med kundkonto, adminpanel, kortbetalning via Stripe och Swish. Menyn, priserna, öppettiderna och ordrarna styrs från admin.

### För kunden

- Startsida med öppet/stängt, beräknad väntetid och utvalda rätter.
- Meny sorterad efter försäljning de senaste 3 månaderna. Först visas 10 rätter, sedan fler när man scrollar.
- Sök, kategorier och filter som döljer rätter med valda allergener (gluten, skaldjur, nötter med mera).
- Varje rätt har egen sida med innehåll, allergener och pris.
- Korg med förslag på de mest sålda tillbehören och dryckerna.
- Inloggning med e-post och lösenord, eller Google.
- Profil: namn, telefon, adress, lösenord, sparade adresser, egna allergier, rabatt och värvningskod.
- Kassan: hemkörning eller avhämtning, önskad tid, meddelande till köket, rabatt och 18+-kontroll när korgen innehåller alkohol.
- Hemkörning tillåts bara inom 10 km från Järntorget. Adressen kontrolleras automatiskt.
- Betalning med Swish eller kort via Stripe. Ordern går vidare först när betalningen är bekräftad.
- Orderhistorik i upp till ett år, live-status och **Beställ igen**.
- Kvitto till kundens e-post efter betald order.
- Leveransnummer och mottagningskod på ordern. Kunden kan bekräfta mottagning eller anmäla problem.
- Betyg och kommentar efter leverans.
- Ladda ner sina uppgifter eller radera kontot (GDPR).

### Rabatt, värvning och giltighet

- Efter betald order får kunden cirka 10 % av det belopp som faktiskt betalats med kort eller Swish. Själva rabatten ger ingen ny rabatt.
- Varje rabattbelopp gäller i 6 månader. En månad innan utgång skickas en påminnelse.
- Värvning: när en ny kund betalar sin första order får den som värvade 10 % av den ordern som engångsrabatt på nästa köp.
- Värvning nekas om det ser ut som samma person, till exempel samma e-post (Gmail-punkter och plusadresser räknas), samma telefon, samma enhet eller samma Google-konto.

### För admin och kök

Adminpanelen finns på `/admin`.

- Översikt med dags-, vecko- och årsintäkt från 1 januari, som belopp plus stapel- och cirkeldiagram.
- Samma diagram för sålda rätter, från mest till minst sålt.
- Skapa, ändra och ta bort kategorier och produkter, inklusive pris, bild, innehåll, allergener och om varan är alkohol.
- Justera tillbehör och drycker.
- Öppettider per veckodag.
- Ordrar: status, önskad tid och kökets meddelande.
- Köksvy med öppna betalda ordrar, allergener, kundens allergier och meddelanden. Sidan uppdateras automatiskt.
- Inställningar: telefon, e-post, adress, Swish-nummer, leveransavgift, minsta order, radie, rabattprocent, väntetid, pausmeddelande och om nya ordrar ska pausas.
- Bekräfta leverans med leveransnummer och mottagningskod.

### Leveransbekräftelse

När en order är betald skapas ett leveransnummer (`LEV-XXXXXX`) och en fyrsiffrig mottagningskod.

1. Budet öppnar `/leverans` och anger leveransnummer och mottagningskod.
2. Bekräftelsen sparas i databasen. Kunden ser att maten är levererad.
3. Admin kan bekräfta med samma koder.
4. Kunden kan själv bekräfta mottagning eller anmäla fel.
5. Om internet saknas vid dörren: ring eller sms:a Koyo. Samma koder kan registreras när uppkopplingen är tillbaka. En andra bekräftelse med samma koder ändrar inte ordern.

### Betalningssäkerhet

Om betalningen avbryts markeras ordern som betald först när Stripe eller Swish har bekräftat beloppet. Kunden kan återuppta en obetald order från ordersidan.

Utan Stripe- och Swish-nycklar körs demoläge, så hela flödet kan testas lokalt.

### E-post och SMS

Med Resend skickas:

- tillfälligt lösenord när ett konto skapas via Google
- kvitto efter betalning
- meddelande när ordern är klar för avhämtning eller ute för leverans
- påminnelse innan rabatten går ut

SMS skickas när `SMS_WEBHOOK_URL` är satt. Annars loggas SMS i serverns konsol.

### SEO

Publika sidor har titel, beskrivning, canonical och Open Graph. `/sitemap.xml` och `/robots.txt` finns. Startsida, meny och rättsidor har strukturerad data.

## Starta lokalt

Krav: Node.js 20 eller senare.

```bash
npm install
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

I utveckling utan `DATABASE_URL` sparas data i `data/store.json`. Filen skapas automatiskt första gången sajten läser lagret.

### Inloggning

Lokala demokonton skapas när lagret seedas. Lösenorden ska inte publiceras. Byt dem innan sajten används skarpt.

- Admininloggning: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- Leverans: [http://localhost:3000/leverans](http://localhost:3000/leverans)

## Det här måste vara på plats

Kopiera `.env.example` till `.env.local` och fyll i värdena. Starta om `npm run dev` efter ändringar.

### 1. Sajten

| Variabel | Varför |
| --- | --- |
| `AUTH_SECRET` | Signerar inloggningscookien. Använd en lång slumpsträng i produktion. |
| `NEXT_PUBLIC_SITE_URL` | Publik adress, till exempel `https://koyo.se`. Används för SEO, sitemap och länkar. |

Lokalt räcker `AUTH_SECRET`. Utan `NEXT_PUBLIC_SITE_URL` används `http://localhost:3000`.

### 2. Databasen

På Vercel måste data ligga i PostgreSQL. Vercel Postgres är Neon.

1. Skapa ett Postgres/Neon-lager i Vercel Storage, eller en databas hos Neon.
2. Koppla lagret till projektet så att `DATABASE_URL` eller `POSTGRES_URL` sätts.
3. Deploya om. Vid första anropet skapas tabellen `koyo_store` och demodata läggs in om lagret är tomt.

Lokalt kan du också sätta `DATABASE_URL` i `.env.local` om du vill testa mot Postgres. Utan den variabeln används filen `data/store.json`. I produktion startar sajten inte utan databas-URL.

`data/store.json` ska inte committas. Den ligger redan i `.gitignore`.

### 3. Google-inloggning

1. Skapa ett OAuth-klient-ID i Google Cloud Console, typ webbapplikation.
2. Lägg till redirect-URI:
   - lokalt: `http://localhost:3000/api/auth/google/callback`
   - produktion: `https://din-domän/api/auth/google/callback`
3. Sätt `AUTH_GOOGLE_ID` och `AUTH_GOOGLE_SECRET`.
4. Sätt också Resend, annars skapas kontot men lösenordet syns bara i serverloggen.

Första Google-inloggningen skapar kundkontot från Gmail-adressen. Kunden får ett lösenord och kan sedan logga in med e-post efter att ha bytt lösenord under Profil.

### 4. E-post

1. Skapa konto hos [Resend](https://resend.com).
2. Verifiera avsändardomänen.
3. Sätt `RESEND_API_KEY` och `EMAIL_FROM`, till exempel `Koyo <hej@din-domän.se>`.

Utan Resend fungerar beställningen, men kvitto, välkomstlösenord och påminnelser skickas inte.

### 5. Kortbetalning med Stripe

1. Skapa konto på [Stripe](https://stripe.com) och hämta hemlig nyckel.
2. Sätt `STRIPE_SECRET_KEY` (`sk_test_...` för test, `sk_live_...` för skarp drift).
3. Skapa en webhook mot `https://din-domän/api/stripe/webhook` för händelsen `checkout.session.completed`.
4. Sätt `STRIPE_WEBHOOK_SECRET` (`whsec_...`).

Lokalt kan du använda Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Utan `STRIPE_SECRET_KEY` visas en demosida för kortbetalning.

### 6. Swish

Skarp Swish kräver Swish Handel och certifikat från banken.

1. Sätt `SWISH_PAYEE_ALIAS` till Swish-numret, bara siffror, till exempel `1234567890`.
2. Lägg certifikat och nyckel på servern och sätt:
   - `SWISH_CERT_PATH`
   - `SWISH_KEY_PATH`
   - `SWISH_CA_PATH` om banken kräver CA-fil
3. Sätt `SWISH_BASE_URL`:
   - test: `https://mss.cpc.getswish.net/swish-cpcapi/api/v2`
   - produktion: `https://cpc.getswish.net/swish-cpcapi/api/v2`
4. Swish anropar `https://din-domän/api/swish/callback`. Domänen måste vara publikt nåbar med HTTPS.

Certifikatfilerna måste gå att läsa från sökvägarna i miljövariablerna. På Vercel är det enklast med en miljö där filerna kan laddas upp, eller en egen server. Utan certifikat körs Swish i demoläge med knappen **Simulera Swish-betalning**.

Swish-numret som visas för kunden kan också ändras under Admin → Inställningar. Det är visningstext. Själva betalningen använder `SWISH_PAYEE_ALIAS`.

### 7. SMS

Sätt `SMS_WEBHOOK_URL` till en HTTPS-endpoint som tar emot JSON:

```json
{ "to": "0701234567", "text": "Koyo: din order ..." }
```

Utan den variabeln loggas SMS och kunden får e-post i stället när Resend är konfigurerat.

## Publicera på Vercel

1. Pusha koden till GitHub.
2. Importera projektet i Vercel.
3. Koppla Postgres/Neon och kontrollera att `DATABASE_URL` finns.
4. Lägg in alla miljövariabler ovan.
5. Sätt `NEXT_PUBLIC_SITE_URL` till produktionsdomänen.
6. Lägg in Google-redirect, Stripe-webhook och Swish-callback mot samma domän.
7. Deploya och öppna sajten. Logga in som admin och:
   - byt demlösenord
   - kontrollera öppettider, priser och Swish-nummer
   - gör en testorder

Produktion kräver Node-miljön som Vercel ger Next.js. Bilduppladdning i admin sparas i `public/uploads`. På Vercel är filsystemet inte beständigt. Använd bild-URL:er eller extern bildlagring i produktion.

Före lansering: byt lösenord, kör Stripe och Swish med riktiga nycklar, kontrollera integritetssidorna och gå igenom menyn och kassan på mobil.

## Viktiga adresser

| Sida | Adress |
| --- | --- |
| Startsida | `/` |
| Meny | `/menu` |
| Rätt | `/menu/[id]` |
| Korg | `/cart` |
| Kassa | `/checkout` |
| Kundinloggning | `/login` |
| Registrering | `/register` |
| Profil | `/account` |
| Ordrar | `/orders` |
| Admin | `/admin` |
| Kök | `/admin/kitchen` |
| Leverans | `/leverans` |
| Sitemap | `/sitemap.xml` |
| Robots | `/robots.txt` |

## Teknik

- Next.js 16, React 19, Tailwind CSS 4
- PostgreSQL/Neon via `postgres`, med lokal JSON-fil i utveckling
- Stripe Checkout och Swish Handel
- Resend för e-post
- OpenStreetMap Nominatim för adresskontroll inom 10 km
