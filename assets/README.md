# assets/

Everything the site loads lives here. Nothing else is needed at the site root except `index.html`.

```
assets/
├─ favicons/        browser tab + home-screen icons (placeholder set, replace when ready)
├─ cursors/         custom mouse cursors (see cursors/README.txt)
├─ css/ js/ data/   styles, scripts and the JSON that fills the pages (profile, projects, certifications, about)
├─ fonts/           self-hosted fonts + their licences (no Google Fonts requests)
├─ docs/            resume.pdf, certificates/ (PDFs)
├─ icons/
│  └─ tech/         Toolbox logos (SVG, devicon, MIT licence included)
└─ images/
   ├─ profile/      me.webp
   ├─ og-card.jpg   1200x630 picture for link previews (LinkedIn, WhatsApp...)
   ├─ backgrounds/  hero.jpg, footer.jpg
   ├─ projects/     project screenshots (p1.webp, p2.webp, p3.webp are stand-ins, then one per project). Thumbnails must live here: the security policy blocks images loaded from other websites
   ├─ certificates/ certificate images (featured certs)
   └─ badges/       Credly / vendor badge images
```


## Favicons
The files in `favicons/` are a placeholder monogram so nothing 404s. To replace them, keep the same file names:
`favicon.ico` (16/32/48), `favicon.svg`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png` (180x180, no transparency),
`android-chrome-192x192.png`, `android-chrome-512x512.png`. Some crawlers ask for `/favicon.ico` at the site root, so copy that one file there too.

## Toolbox section (home page)

Content lives in `assets/data/skills.json`; the layout is in `index.html` and `assets/js/home.js`.

- **Pills** on the card's top-left border: "Main focus" marks the first card (not shown on Data analytics); `"level"` (`advanced`, `intermediate` or `learning`) gives the second pill with 1-3 dots.
- **Points**: `"bullets"` are the short lines beside the title. Three or four read best.
- **Tiles row** (`"tiles"`): `{ "label": "Reporting", "icon": "report" }`. The icon name is a file in `assets/icons/skills/` (`report.svg`). Keep it to 6 per field: one straight row on desktop, two rows of three on phones. The icons are single-colour; CSS recolours them per card and theme, so any single-path SVG works.
- **Tools** (bottom of the card): every name in `"skills"` that has a logo in `assets/icons/brands/` is listed with its logo. To add a tool, drop `<name>.svg` into that folder and add one entry to the `BR` list in `home.js` (e.g. `dbt:'dbt'`). Black logos can be turned white on dark mode through the `FIX` list in `home.js`. Skills that already have a tile (Statistics, RAG...) are not repeated.
- **Colour**: only the corner pills and bullet markers are coloured, through `--ac` in the `.sk-card[data-f="..."]` rules in `index.html` (orange for Data analytics, neutral grey for the other two). "Main focus" shows on the first card except Data analytics.
- **Card backgrounds**: `assets/images/skills/bg1-dark.webp` to `bg3-dark.webp` (5-22 KB each). The cards are dark in both light and dark mode, so one image per card is enough. They are shown at reduced strength and fade out under the text. To swap one, export a 1800x600 WebP and keep the file name.
