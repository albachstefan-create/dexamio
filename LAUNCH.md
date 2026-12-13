# Dexamio Launch-Checkliste (Minimum-Kosten-Setup)

Diese Checkliste fasst die letzten Schritte zusammen, um **Dexamio** mit **0 €/Monat Fixkosten** (nur ca. 10–15 €/Jahr für die Domain) zu veröffentlichen — ideal mit Startfokus auf **A1 (Goethe, telc, ÖIF, fide)** und **DTZ (A2–B1)**.

---

## 1. Domain & Hosting (0 €/Monat)
1. Domain registrieren (z. B. bei Cloudflare Registrar, Porkbun oder Namecheap).
2. Kostenloses Projekt bei **Cloudflare Pages** oder **Netlify** erstellen und diesen Projektordner deployen.
   - Die Cache- und HTTP-Security-Header aus `_headers` (HSTS, CSP, X-Frame-Options, SRI) werden automatisch aktiv.
   - Die eigene Fehlerseite `404.html` ist bereits vorbereitet.

## 2. Echte Domain in SEO-Dateien eintragen
Führe im Projektordner einfach folgenden Befehl aus (mit deiner echten Domain):
```bash
node tools/set-domain.js https://deinedomain.de
```
Das aktualisiert automatisch `index.html` (`canonical`, `og:url`), `robots.txt` und `sitemap.xml`.

## 3. Impressum & Datenschutz ausfüllen
Ersetze in diesen beiden Dateien die `[eckigen Klammern]` durch deine realen Betreiberdaten:
- `impressum.html` (Name/Firma, Anschrift, E-Mail, USt-IdNr.)
- `datenschutz.html` (Verantwortlicher, Kontaktdaten)

## 4. Login & Zahlung aktivieren (siehe `SETUP.md`)
1. Kostenloses **Supabase**-Projekt anlegen und das SQL aus `SETUP.md` (Tabelle `profiles` mit Row Level Security) ausführen.
2. In Supabase unter **Authentication → URL Configuration** deine echte Domain eintragen (`https://deinedomain.de/cuenta.html`).
3. Bei **Lemon Squeezy** dein Produkt anlegen und die Webhook-Edge-Function aus `SETUP.md` deployen.
4. In `js/config.js` eintragen:
   - `DEMO_MODE: false`
   - `SUPABASE_URL` & `SUPABASE_ANON_KEY`
   - `PAYMENT_LINK`

## 5. Abschluss-Test vor dem Teilen
- `node tools/check-wiring.js` ausführen (`✓ Todo coherente.`).
- Auf Handy (iOS Safari + Android Chrome) und Desktop testen:
  - Magic-Link-Login & Google-Login
  - 1× Übung öffnen (Goethe A1 Hören, telc A1, DTZ B1)
  - 1× Testkauf über Lemon Squeezy
