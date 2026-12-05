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
