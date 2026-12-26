// Builds docs/ (what GitHub Pages serves) from src/. Run: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from 'node:fs';
import text from './src/text.mjs';
const site = JSON.parse(readFileSync('src/site.json', 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const COLOURS = ['yellow', 'green', 'blue', 'red'];

// Artwork must stay out of this public repository.
const leaked = ['src', 'docs'].flatMap(d => readdirSync(d, { recursive: true })).filter(f => /\.(svg|3mf|stl|step|obj|vectorcraft)$/i.test(f));
if (leaked.length) throw new Error(`Design files must not be published: ${leaked.join(', ')}`);
for (const p of site.products) for (const f of [p.image, p.partsImage]) if (!existsSync(`docs/assets/${f}`)) throw new Error(`Missing image: ${f}`);

function page(l) {
  const t = text[l], up = l === 'pt' ? '' : '../', hero = site.products[0];
  const price = p => p.priceEUR == null ? t.noPrice : new Intl.NumberFormat(t.lang, { style: 'currency', currency: 'EUR' }).format(p.priceEUR);
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.intro)}">
<link rel="icon" href="data:,">
<link rel="preload" href="${up}assets/gabarito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}style.css">
<script src="${up}site.js" defer></script>
</head>
<body>
<header class="hero">
  <div class="scarf" aria-hidden="true"></div>
  <nav><span class="brand">Layer Patrol</span><a href="${l === 'pt' ? 'en/' : '../'}" lang="${t.otherLang}" hreflang="${t.otherLang}">${t.other}</a></nav>
  <h1>${esc(t.h1)}</h1>
  <p class="intro">${esc(t.intro)}</p>
  <a class="button" href="#order">${esc(t.cta)}</a>
  <img class="slide" src="${up}assets/${hero.image}" alt="${esc(t.alt(hero[l].name))}" draggable="false">
  <fieldset class="colours"><legend>${esc(t.scarf)}</legend>
${COLOURS.map((c, i) => `    <label class="${c}"><input type="radio" name="scarf" value="${c}"${i ? '' : ' checked'}><span>${t.colours[i]}</span></label>`).join('\n')}
  </fieldset>
</header>
<main>
  <section class="how">
    <img src="${up}assets/${hero.partsImage}" alt="${esc(t.partsAlt)}" loading="lazy" draggable="false">
    <div>
      <h2>${esc(t.howTitle)}</h2>
      <p>${esc(t.how)}</p>
      <dl>${t.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    </div>
  </section>
  <section class="order" id="order">
    <div>
      <h2>${esc(t.orderTitle)}</h2>
      <p>${esc(t.orderIntro)}</p>
      <p>${esc(t.more)}</p>
    </div>
    <form data-email="${esc(site.orderEmail ?? '')}" data-subject="${esc(t.subject)}" data-none="${esc(t.none)}">
      ${site.orderEmail ? '' : `<p class="notice">${esc(t.closed)}</p>`}
      <h3>${esc(t.productsTitle)}</h3>
      <ul>${site.products.map((p, i) => `
        <li><img src="${up}assets/${p.image}" alt="" loading="lazy" draggable="false">
          <div><strong>${esc(p[l].name)}</strong><span>${esc(p[l].description)}</span><span>${esc(price(p))}</span></div>
          <label>${esc(t.qty)}<input type="number" name="qty-${p.id}" data-product="${esc(p[l].name)}" min="0" max="99" value="${i ? 0 : 1}" inputmode="numeric" required></label></li>`).join('')}
      </ul>
      <label>${esc(t.name)}<input name="name" data-label="${esc(t.name)}" autocomplete="name" required></label>
      <label>${esc(t.place)}<input name="place" data-label="${esc(t.place)}" required></label>
      <label>${esc(t.notes)}<textarea name="notes" data-label="${esc(t.notes)}" rows="3"></textarea></label>
      <button class="button">${esc(t.submit)}</button>
      <p class="error" role="alert"></p>
      <div class="result" tabindex="-1" hidden><p>${esc(site.orderEmail ? t.ready : t.readyClosed)}${site.orderEmail ? ` <strong>${esc(site.orderEmail)}</strong>:` : ''}</p><pre></pre></div>
    </form>
  </section>
</main>
<footer><span class="brand">Layer Patrol</span><p>${esc(t.privacy)}</p></footer>
</body>
</html>
`;
}
mkdirSync('docs/en', { recursive: true });
writeFileSync('docs/index.html', page('pt'));
writeFileSync('docs/en/index.html', page('en'));
for (const f of ['style.css', 'site.js']) copyFileSync(`src/${f}`, `docs/${f}`);
writeFileSync('docs/.nojekyll', '');
console.log(`Built 2 pages, ${site.products.length} product(s)`);
