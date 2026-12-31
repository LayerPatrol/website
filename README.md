# Layer Patrol website

Static shop for 3D printed neckerchief slides, in Portuguese (`/`) and English (`/en/`).

- `src/site.json`: products, prices and the order email. `ordering: false` hides prices, quantities, the parts section and the order form; `true` brings them back
- `src/text.mjs`: all text, in both languages
- `src/site.js`: the order form
- `src/privacy.mjs`: the privacy page. Published only once every value under `privacy` in `src/site.json` is filled in; until then it is built in `preview/`, which is not committed
- `src/usage.js`: Splunk RUM, loaded only after a visitor accepts. It is off until `rum.realm` and `rum.token` are set in `src/site.json` and the privacy page is published; use a RUM token only, because it is public
- `docs/`: the built site, for GitHub Pages (branch `main`, folder `/docs`)

After a change, run `node build.mjs` (Node 20 or later, no packages to install) and commit `docs/` too.

With `ordering` on, while `orderEmail` is `null`, the site says that orders are not open.

**This repository is public.** Never add badge artwork or print files. The build stops if it finds one. Product pictures are isometric renders only.

The badge designs and pictures are not licensed for reuse. The Gabarito font is under the SIL Open Font License (`docs/assets/gabarito-LICENSE.txt`).
