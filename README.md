# Layer Patrol website

Static shop for 3D printed neckerchief slides, in Portuguese (`/`) and English (`/en/`).

- `src/site.json`: products, prices and the order email
- `src/text.mjs`: all text, in both languages
- `src/site.js`: scarf colours and the order form
- `docs/`: the built site, for GitHub Pages (branch `main`, folder `/docs`)

After a change, run `node build.mjs` (Node 20 or later, no packages to install) and commit `docs/` too.

While `orderEmail` is `null`, the site says that orders are not open. While `priceEUR` is `null`, it says the price is confirmed by email.

**This repository is public.** Never add badge artwork or print files. The build stops if it finds one. Product pictures are isometric renders only.

The badge designs and pictures are not licensed for reuse. The Gabarito font is under the SIL Open Font License (`docs/assets/gabarito-LICENSE.txt`).
