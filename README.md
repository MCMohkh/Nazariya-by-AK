# Nazariya by Afsana Khatoon: multi-page site
Static HTML/CSS/JS. No build step. Deploy to Netlify (publish directory `.`). The contact form posts to a Google Apps Script web app, which writes to a Google Sheet. The URL is the form `action` in `contact.html`.

## Brand assets (guidelines v1.0, December 2026)
- `assets/nazariya-logo-black.svg`: header lockup, on Paper.
- `assets/nazariya-logo-white.svg`: footer lockup, on Ink.
- `assets/nazariya-icon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png`: gold N on Ink. Favicon, app tiles, structured-data logo.
- `og.png`: social share image (1200 x 630), built from the white lockup.
- The logo SVGs are cropped tight to the lockup and stripped of embedded metadata. Add clear space equal to the height of the N in CSS, never inside the file. Minimum width 140 px on screen.

## Logo tiles (client logos)
Every client brand sits on a tile. `data-tone` sets the tile colour:
- `light`: white tile, for dark or coloured logos
- `dark`: near-black tile, for white or cream logos (Green Park, Soul Vacation)
- `photo`: round avatar on a neutral tile (Noun, Anuj Gurwara, Dr Arkaprabha Chakraborty)

If a logo is invisible, change its tile's `data-tone` between `light` and `dark` in `work.html`, `index.html` and `collaborations.html`. If an image fails to load, the brand name shows as a bold wordmark on the same tile.

Client logos are hotlinked. Run the "Localise client logos" GitHub Action to copy them into `assets/clients/`. The three Instagram avatars had expired and now show as wordmarks. Before launch, save them into `assets/` and point each `<img src>` there. This matters most for the Instagram profile images: Instagram links expire within days.

## To finish
- `afsana.jpg` and `dipnita.jpg` were taken from the Shrabansri proposal. Replace them with higher-resolution originals (Afsana's is small).
- Replace the temporary social links (Afsana's Instagram and LinkedIn) with the studio's own. Search for `__afsaanein__`.
- Confirm the About timeline dates for AXLR Data, Galiz Inc and Resoch (`about.html`).
- The domain in canonicals, sitemap, robots and structured data is `nazaariya.com`. If you move to `nazariya.com`, find and replace it everywhere.

## Motion
Scroll reveals, count-up numbers, gold shimmer on figures, and shine sweeps on buttons, logo tiles and photos. All are turned off for visitors who prefer reduced motion. Styles are at the end of `styles.css`.
