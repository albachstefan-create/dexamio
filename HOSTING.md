# Hosting — was die Ladezeit am meisten beeinflusst

Die App ist eine statische Website (nur Dateien, kein eigener Server). Für schnelle Ladezeiten kommt es auf drei Dinge beim Hoster an:

1. **Komprimierung (Brotli oder gzip) für `.js`, `.css`, `.html`.** Die Übungsdaten sind Text und schrumpfen dadurch grob auf ein Fünftel bis ein Zehntel (Schätzung; nicht gemessen). Netlify, Cloudflare Pages, Vercel und GitHub Pages machen das automatisch; bei einem eigenen Apache/Nginx muss man es einschalten (`mod_deflate`/`gzip on`, besser Brotli).
2. **Cache-Header.** Die schlanken Datenpakete (`js/data-lite/…`) werden mit `?v=<Hash>` geladen (der Hash steht in `js/data-lite-manifest.js` und ändert sich nur, wenn sich Daten ändern). Sie dürfen daher dauerhaft gecacht werden (`Cache-Control: public, max-age=31536000, immutable`). Das Manifest und die HTML-Seiten sollten `no-cache` haben, damit Änderungen sofort ankommen. Die Datei `_headers` im Projektordner enthält genau diese Regeln im Format von Netlify und Cloudflare Pages; für Apache/Nginx/Vercel dieselben Regeln in der jeweiligen Syntax eintragen.
3. **CDN (Auslieferung nahe beim Nutzer).** Die Hoster oben haben das eingebaut.

Nicht getestet: Ich habe die App nur lokal gemessen und auf keinem echten Hoster geprüft. Die Zahlen in `ARCHITECTURE.md` sind unkomprimierte Dateigrößen.

**Wichtig beim Veröffentlichen:** Die Quelldateien `js/data/exercises-*.js` (ca. 98 MB) und `test.html` braucht die Website selbst nicht mehr, wenn die schlanken Pakete aktiv sind (nur Tests und Werkzeuge laden sie). Sie können beim Hochladen weggelassen werden. **Alles andere in `js/data/` muss bleiben** (`exams.js`, `exercises.js` mit den onSET-C-Tests und die kleinen `i18n-*.js`). Vorher prüfen: `js/data-lite-manifest.js` muss das echte Manifest sein (`window.DATA_LITE = …`, nicht `window.DATA_LITE_OFF`); dann Seite öffnen und im Netzwerk-Tab sehen, dass nur `js/data-lite/…`-Dateien (mit `?v=…`) geladen werden. Fehlt das Manifest oder ist es abgeschaltet, versuchen die Seiten die großen Quelldateien zu laden — dann würden sie ohne diese Dateien keine Übungen zeigen.
