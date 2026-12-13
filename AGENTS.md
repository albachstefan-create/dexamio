# Dexamio — Project Guide for Agents

Static HTML/CSS/JS German exam preparation platform (A1–C1, 14,097+ exercises, 337 data files).

## Essential Commands
- **Rebuild `uebung.html` (required after editing `test.html` or data manifests):**
  `node tools/build-uebung.js`
- **Verify wiring & exercise integrity (run after content/HTML/JS changes):**
  `node tools/check-wiring.js`
- **Local preview server:**
  `python3 -m http.server 8767` → `http://127.0.0.1:8767/index.html`

## Key Files
- `index.html` + `css/landing.css` + `js/landing-motion.js`: Editorial landing page (includes Hero Live-Prüfungsbogen `#heroMiniExam`, in-place exam filter `#lpExamFilter`, GSAP ScrollTrigger + flashlight borders, monthly/yearly pricing toggle `#lpBillingToggle`).
- `index-classic.html` + `css/landing-classic.css`: Preserved backup of the previous landing page design.
- `pruefung.html`, `modul.html`, `test.html` (builds `uebung.html`), `cuenta.html`, `lehrer.html`: Core exam hub, module path (`#hubPartNav` via `js/hub.js`), exercise runner (`js/player.js`), account & teacher pages.
- `css/style.css`: Shared app stylesheet + dark mode + design tokens (`design-system/dexamio/MASTER.md`).
- `js/config.js` + `js/auth.js` + `supabase/access-codes.sql`: Auth & 30-day product access codes (currently `DEMO_MODE: true` until real Supabase credentials are set).
- `js/data/exams.js` & `js/data/exercises-*.js`: Exam registry and exercise datasets (Goethe, telc, telc C1 Hochschule, telc C1 Beruf, ÖSD, DSH, DTZ, DTB, DTÖ, ÖIF, fide, KDE, TestDaF, Pflege, LiD, onSET).
- `assets/stempi-*.svg`, `assets/stempi-*-editorial.jpg`: Pixel-art Stempi mascot and editorial illustrations.

## Conventions
- Never edit `uebung.html` directly; edit `test.html` and run `node tools/build-uebung.js`.
- Bump `?v=...` query strings on edited CSS/JS links when verifying in browser.
- Keep `index.html` external CDN scripts pinned with SHA-384 `integrity` + `crossorigin="anonymous"`.
- Batch related UI edits and run one browser check at the end to save tokens.
