// Builds docs/ (what GitHub Pages serves) from src/. Run: node build.mjs
// node build.mjs --draft builds preview/site/ instead, with the newsletter form and the privacy page even if values are still missing.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import text from './src/text.mjs';
import privacy from './src/privacy.mjs';
const site = JSON.parse(readFileSync('src/site.json', 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const { single, pack, packSize } = site.prices;
// With "ordering": false the pages show the woggles only: no prices, quantities, parts section or order form.
const ordering = site.ordering;
const draft = process.argv.includes('--draft'), out = draft ? 'preview/site' : 'docs';
// Adds a fingerprint, so that browsers fetch a changed file at once.
const v = f => `${f}?${createHash('sha256').update(readFileSync(existsSync(`src/${f}`) ? `src/${f}` : `docs/${f}`)).digest('hex').slice(0, 8)}`;

// Artwork must stay out of this public repository.
const leaked = ['src', 'docs'].flatMap(d => readdirSync(d, { recursive: true })).filter(f => /\.(svg|3mf|stl|step|obj|vectorcraft)$/i.test(f));
if (leaked.length) throw new Error(`Design files must not be published: ${leaked.join(', ')}`);
for (const f of [site.partsImage, ...site.products.map(p => `${p.id}.webp`)]) if (!existsSync(`docs/assets/${f}`)) throw new Error(`Missing image: ${f}`);

const pv = site.privacy, value = (k, l) => pv[k]?.[l] ?? (typeof pv[k] === 'string' ? pv[k] : null);
const has = k => ['pt', 'en'].every(l => value(k, l));
// The privacy page is published once the values it needs are set. It only describes what the site really does.
const complete = draft || (has('name') && has('taxNumber') && has('email') && (!ordering || has('orderRetention')));
// Usage measurement (Splunk RUM) runs only when both values and its retention are set AND the privacy page is published.
// The token must be a RUM token: it is public.
const rum = complete && has('usageRetention') && site.rum?.realm && site.rum?.token ? site.rum : null;
// The newsletter form sends to Brevo. It shows while the shop takes no orders, and never without a privacy page.
const newsletter = complete && !ordering && site.newsletter ? site.newsletter : null;
const policy = complete ? (l, up) => `${up}${l === 'pt' ? '' : 'en/'}${privacy[l].path}/` : null;

const foot = (l, up) => {
  const t = text[l];
  return `<footer><span class="brand">Layer Patrol</span><p>${esc(rum ? t.privacyRum : newsletter ? t.privacyNews : t.privacy)}</p>${policy ? `<a href="${policy(l, up)}">${esc(t.privacyLink)}</a>` : ''}${rum ? `<button type="button" id="choices">${esc(t.choices)}</button>` : ''}</footer>${rum ? `
<section class="consent" role="region" aria-labelledby="consent-title" tabindex="-1" hidden>
  <h2 id="consent-title">${esc(t.consentTitle)}</h2>
  <p>${esc(t.consent)}${policy ? ` <a href="${policy(l, up)}">${esc(t.privacyLink)}</a>` : ''}</p>
  <div><button type="button" class="button" value="yes">${esc(t.accept)}</button><button type="button" class="button" value="no">${esc(t.decline)}</button></div>
</section>` : ''}`;
};

function privacyPage(l, up, css, home, other) {
  const t = text[l], p = privacy[l];
  const f = k => value(k, l) ? esc(value(k, l)) : `<mark>[${esc(p.missing[k])}]</mark>`;
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}, Layer Patrol</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="${css}">${rum && complete ? `\n<script src="${up}${v('usage.js')}" data-realm="${esc(rum.realm)}" data-token="${esc(rum.token)}" defer></script>` : ''}
</head>
<body>
<header class="plain"><nav><a href="${other}" lang="${t.otherLang}" hreflang="${t.otherLang}">${t.other}</a></nav><a class="brand" href="${home}">Layer Patrol</a></header>
<main class="policy">
  <h1>${esc(p.title)}</h1>
  <p>${esc(p.updated)}</p>
${p.sections(f, { newsletter, ordering, rum }).map(([h, ps]) => `  <h2>${esc(h)}</h2>\n${ps.map(x => `  <p>${x}</p>`).join('\n')}`).join('\n')}
  <p><a href="${home}">${esc(p.back)}</a></p>
</main>
${complete ? foot(l, up) : ''}
</body>
</html>
`;
}

function page(l) {
  const t = text[l], up = l === 'pt' ? '' : '../', hero = site.products[0];
  const money = n => '€' + new Intl.NumberFormat(t.lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const pic = f => up + v(`assets/${f}`);
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.intro)}">
<link rel="icon" href="data:,">
<link rel="preload" href="${up}assets/gabarito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}${v('style.css')}">
${ordering ? `<script src="${up}${v('site.js')}" defer></script>` : ''}${newsletter ? `<script src="${up}${v('subscribe.js')}" defer></script>` : ''}${rum ? `
<script src="${up}${v('usage.js')}" data-realm="${esc(rum.realm)}" data-token="${esc(rum.token)}" defer></script>` : ''}
</head>
<body>
<header class="hero">
  <div class="scarf" aria-hidden="true"></div>
  <nav><span class="brand">Layer Patrol</span><a href="${l === 'pt' ? 'en/' : '../'}" lang="${t.otherLang}" hreflang="${t.otherLang}">${t.other}</a></nav>
  <h1>${esc(t.h1)}</h1>
  <p class="intro">${esc(t.intro)}</p>
  <a class="button" href="#${ordering ? 'order' : 'patrols'}">${esc(ordering ? t.cta : t.browse)}</a>${newsletter ? `
  <a class="tell" href="#news">${esc(t.newsLink)}</a>` : ''}
  <img class="slide" src="${pic(`${hero.id}.webp`)}" alt="${esc(t.alt(hero[l].name))}" draggable="false">
  <script>
    // A different woggle on each visit. Runs before the first one is drawn, so nothing flickers.
    { const all = ${JSON.stringify(site.products.map(p => [pic(`${p.id}.webp`), t.alt(p[l].name)])).replace(/</g, '\\u003c')};
      const slide = document.querySelector('.slide'); [slide.src, slide.alt] = all[Math.floor(Math.random() * all.length)]; }
  </script>
</header>
<main>
${ordering ? `  <form id="order" data-email="${esc(site.orderEmail ?? '')}" data-subject="${esc(t.subject)}" data-none="${esc(t.none)}" data-total="${esc(t.total)}" data-lang="${t.lang}" data-pack-size="${packSize}">
` : ''}  <section class="shop" id="patrols">
    <h2>${esc(t.productsTitle)}</h2>
${ordering ? `    <p>${esc(t.hint(packSize, money(pack)))}</p>
` : ''}    <ul>${site.products.map(p => `
      <li>
        <img src="${pic(`${p.id}.webp`)}" alt="${esc(t.alt(p[l].name))}" loading="lazy" draggable="false">
        <h3>${esc(p[l].name)}</h3>
        <p>${esc(p[l].description)}</p>
${!ordering ? '' : [[t.single, single, ''], [t.pack(packSize), pack, ` <small>${esc(t.each(money(pack / packSize)))}</small>`]].map(([label, price, note], i) => `        <label><span>${esc(label)}<b>${money(price)}</b>${note}</span><input type="number" name="${p.id}-${i ? 'pack' : 'single'}" data-item="${esc(`${p[l].name}, ${label}`)}" data-price="${price}" min="0" max="99" value="0" inputmode="numeric" required></label>`).join('\n')}
      </li>`).join('')}
    </ul>
    <p>${esc(t.more)}</p>
  </section>
${newsletter ? `  <section class="news" id="news">
    <div>
      <h2>${esc(t.newsTitle)}</h2>
      <p>${esc(t.newsIntro)}</p>
    </div>
    <form class="card" method="post" action="${esc(newsletter)}" data-wait="${esc(t.newsWait)}" data-failed="${esc(t.newsFailed)}">
      <div class="names">
        <label>${esc(t.newsFirst)}<input type="text" name="FIRSTNAME" autocomplete="given-name" maxlength="200" pattern=".*\\S.*" required></label>
        <label>${esc(t.newsLast)}<input type="text" name="LASTNAME" autocomplete="family-name" maxlength="200" pattern=".*\\S.*" required></label>
      </div>
      <label>${esc(t.newsEmail)}<input type="email" name="EMAIL" autocomplete="email" maxlength="254" required></label>
      <label class="check"><input type="checkbox" name="OPT_IN" value="1" required><span>${esc(t.newsAgree)}</span></label>
      <input class="trap" type="text" name="email_address_check" tabindex="-1" autocomplete="off" aria-hidden="true">
      <input type="hidden" name="locale" value="en">
      <button class="button">${esc(t.newsSubmit)}</button>
      <p class="error" role="alert"></p>
      <p class="small">${esc(t.newsSmall)} <a href="${policy(l, up)}">${esc(t.privacyLink)}</a></p>
      <div class="done" tabindex="-1" hidden><h3>${esc(t.newsDoneTitle)}</h3><p>${esc(t.newsDone)}</p></div>
    </form>
  </section>
` : ''}${ordering ? `  <section class="details">
    <div>
      <h2>${esc(t.orderTitle)}</h2>
      <p>${esc(t.orderIntro)}</p>
      <p class="total">${esc(t.total)} <output>${money(0)}</output></p>
      <p>${esc(t.postage)}</p>
    </div>
    <div class="card">
      ${site.orderEmail ? '' : `<p class="notice">${esc(t.closed)}</p>`}
      <label>${esc(t.name)}<input name="name" data-label="${esc(t.name)}" autocomplete="name" required></label>
      <label>${esc(t.place)}<input name="place" data-label="${esc(t.place)}" required></label>
      <label>${esc(t.notes)}<textarea name="notes" data-label="${esc(t.notes)}" rows="3"></textarea></label>
      <button class="button">${esc(t.submit)}</button>
      <p class="error" role="alert"></p>
      <div class="result" tabindex="-1" hidden><p>${esc(site.orderEmail ? t.ready : t.readyClosed)}${site.orderEmail ? ` <strong>${esc(site.orderEmail)}</strong>:` : ''}</p><pre></pre></div>
    </div>
  </section>
  </form>
  <section class="how">
    <img src="${pic(site.partsImage)}" alt="${esc(t.partsAlt)}" loading="lazy" draggable="false">
    <div>
      <h2>${esc(t.howTitle)}</h2>
      <p>${esc(t.how)}</p>
      <dl>${t.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    </div>
  </section>
` : ''}</main>
${foot(l, up)}
</body>
</html>
`;
}
mkdirSync(`${out}/en`, { recursive: true });
writeFileSync(`${out}/index.html`, page('pt'));
writeFileSync(`${out}/en/index.html`, page('en'));
for (const f of ['style.css', 'site.js', 'usage.js', ...(newsletter ? ['subscribe.js'] : [])]) copyFileSync(`src/${f}`, `${out}/${f}`);
writeFileSync(`${out}/.nojekyll`, '');
if (draft) cpSync('docs/assets', `${out}/assets`, { recursive: true });
if (complete) {
  mkdirSync(`${out}/privacidade`, { recursive: true }); mkdirSync(`${out}/en/privacy`, { recursive: true });
  writeFileSync(`${out}/privacidade/index.html`, privacyPage('pt', '../', `../${v('style.css')}`, '../', '../en/privacy/'));
  writeFileSync(`${out}/en/privacy/index.html`, privacyPage('en', '../../', `../../${v('style.css')}`, '../', '../../privacidade/'));
} else {
  mkdirSync('preview', { recursive: true });
  writeFileSync('preview/privacidade.html', privacyPage('pt', '', '../docs/style.css', '../docs/index.html', 'privacy.html'));
  writeFileSync('preview/privacy.html', privacyPage('en', '', '../docs/style.css', '../docs/en/index.html', 'privacidade.html'));
  console.log('Privacy page has placeholders: built in preview/, not published. Usage measurement stays off');
}
console.log(`Built 2 pages, ${site.products.length} product(s)`);
