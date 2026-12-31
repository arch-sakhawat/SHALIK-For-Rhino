// Builds docs/tools.html, docs/tool-*.html and the tool grid on docs/index.html from catalog.js.
// Run: node site-src/build.js
const fs = require('fs'), path = require('path');
const { tools, categories, O } = require('./catalog.js');
const DOCS = path.join(__dirname, '..', 'docs');
const V = '20261231';
const esc = s => String(s).replace(/&(?!(amp|lt|gt|quot|[a-z]+|#\d+);)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WA = 'https://wa.me/8801521776439';

// "Name (details)" becomes a title and a smaller second line
function split(n) {
  const m = /^(.*?\S)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)$/.exec(n);
  let t = m ? m[1] : n, d = m ? m[2] : '';
  t = t.replace(/^Modular Jali - /, '');
  return [t.charAt(0).toUpperCase() + t.slice(1), d];
}
for (const t of tools) {
  t.sections = t.groups.map(([label, list, prefix, note]) => {
    const names = Array.isArray(list) ? list : O[list];
    if (!names) throw new Error(t.slug + ': ' + list);
    return { label, note, id: label.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-'),
      items: names.map((n, i) => { const [name, img] = Array.isArray(n) ? n : [n, prefix + i]; const [a, b] = split(name);
        for (const p of ['', 's/']) if (!fs.existsSync(path.join(DOCS, 'assets/cat', p + img + '.webp'))) throw new Error('no picture ' + p + img);
        return { img, a, b }; }) };
  });
  t.count = t.sections.reduce((n, s) => n + s.items.length, 0);
  t.url = 'tool-' + t.slug + '.html';
}
const total = tools.reduce((n, t) => n + t.count, 0);

const head = (title, desc, url, extra = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Sakhawat Hosen Sumon">
<link rel="canonical" href="https://shalik-rhino.vercel.app/${url.replace('.html', '')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://shalik-rhino.vercel.app/${extra || 'assets/icon.png'}">
<link rel="icon" type="image/x-icon" href="assets/setup.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css?v=20261201-transparent-logo">
<link rel="stylesheet" href="assets/catalog.css?v=${V}">
</head>
<body class="cat">
<nav class="site-nav">
  <a href="index.html" class="nav-brand"><img src="assets/web/logo.webp" alt="" width="48" height="36"><span>SHALIK FOR RHINO</span></a>
  <div class="nav-links">
    <a href="index.html">Home</a>
    <a href="tools.html" class="active">Tools Catalog</a>
    <a href="index.html#pricing">Pricing</a>
  </div>
  <div class="nav-actions">
    <a href="buy.html" class="nav-btn-buy"><span>Buy It Now</span></a>
  </div>
</nav>
`;
const foot = `<section class="cat-cta">
  <h2>Try every tool free for 7 days</h2>
  <p>Install Shalik, verify your email inside Rhino, and all ${tools.length} tools unlock for 7 days. The Wall tool stays free after that.</p>
  <div class="cat-cta-row"><a class="cat-btn solid" href="index.html#top">Download Shalik</a><a class="cat-btn" href="index.html#pricing">See the plans</a></div>
</section>
</main>
<footer class="site-footer">
  <div class="footer-nav">
    <a href="index.html">Home</a><a href="tools.html">Tools Catalog</a><a href="buy.html">Buy</a>
    <a href="${WA}" target="_blank" rel="noopener">WhatsApp: +8801521776439</a>
    <a href="mailto:arch.sakhawat@gmail.com">arch.sakhawat@gmail.com</a>
    <a href="terms.html">Terms of Service</a><a href="privacy.html">Privacy Policy</a><a href="refund.html">Refund Policy</a>
  </div>
  <p class="cat-legal">&copy; 2026 Sakhawat Hosen Sumon. All rights reserved.<br>Rhino&reg; is a registered trademark of Robert McNeel &amp; Associates. Shalik is an independently developed commercial plug-in.</p>
</footer>
<script src="assets/catalog.js?v=${V}" defer></script>
</body>
</html>
`;
const thumb = (img, alt, eager) => `<img src="assets/cat/s/${img}.webp" alt="${esc(alt)}" width="400" height="300"${eager ? '' : ' loading="lazy"'} decoding="async">`;

// ---- one page per tool
tools.forEach((t, i) => {
  const prev = tools[(i + tools.length - 1) % tools.length], next = tools[(i + 1) % tools.length];
  const main = t.sections[0];
  let h = head(`${t.title}: all ${t.count} options | Shalik for Rhino`, t.lead, t.url, `assets/cat/${t.cover}.webp`);
  h += `<main class="cat-wrap">
<p class="cat-crumb"><a href="tools.html">Tools Catalog</a> / ${esc(categories.find(c => c[0] === t.cat)[1])}</p>
<header class="cat-hero">
  <div>
    <h1>${esc(t.title)}</h1>
    <p class="cat-lead">${t.lead}</p>
    <p class="cat-cmds">${t.cmds.map(c => `<code>${c}</code>`).join(' ')}${t.free ? ' <span class="cat-free">Free forever</span>' : ''}</p>
    <ul class="cat-facts">${t.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
  </div>
  <img src="assets/cat/${t.cover}.webp" alt="${esc(t.title)} made with Shalik in Rhino" width="960" height="720">
</header>
<nav class="cat-jump" aria-label="Options on this page">${t.sections.map(s => `<a href="#${s.id}">${esc(s.label)} <b>${s.items.length}</b></a>`).join('')}${t.extra.length ? '<a href="#more-settings">Finishes and settings</a>' : ''}</nav>
`;
  for (const s of t.sections) {
    h += `<section class="cat-group" id="${s.id}"><h2>${esc(s.label)} <span>${s.items.length}</span></h2>${s.note ? `<p class="cat-note">${esc(s.note)}</p>` : ''}
<div class="cat-grid">
${s.items.map((x, k) => `<a class="cat-item" id="${x.img}" href="assets/cat/${x.img}.webp">${thumb(x.img, `${t.name}: ${x.a}`, s === main && k < 4)}<span class="cat-name">${esc(x.a)}</span>${x.b ? `<span class="cat-sub">${esc(x.b)}</span>` : ''}</a>`).join('\n')}
</div></section>
`;
  }
  if (t.link) h += `<p class="cat-more"><a href="tool-${t.link[0]}.html">${esc(t.link[1])} &rarr;</a></p>\n`;
  if (t.extra.length) h += `<section class="cat-group" id="more-settings"><h2>Finishes and settings</h2><dl class="cat-extra">${t.extra.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${v.map(x => `<span>${esc(x)}</span>`).join('')}</dd></div>`).join('')}</dl></section>\n`;
  h += `<section class="cat-group"><h2>How to use it</h2><ol class="cat-steps">${t.how.map(x => `<li>${x}</li>`).join('')}</ol></section>
<nav class="cat-pager" aria-label="Other tools"><a href="${prev.url}">&larr; ${esc(prev.title)}</a><a href="tools.html">All tools</a><a href="${next.url}">${esc(next.title)} &rarr;</a></nav>
` + foot;
  fs.writeFileSync(path.join(DOCS, t.url), h);
});

// ---- catalogue index
const pick = t => { const a = t.sections[0].items.filter(x => x.img !== t.cover); const step = Math.max(1, Math.floor(a.length / 4)); return [0, 1, 2, 3].map(k => a[k * step]).filter(Boolean); };
const card = (t, id) => `<article class="cat-card"${id ? ` id="tool-${t.anchor}"` : ''} data-cat="${t.cat}">
  <a class="cat-cover" href="${t.url}" tabindex="-1" aria-hidden="true">${thumb(t.cover, '')}</a>
  <div class="cat-card-body"><h3><a href="${t.url}">${esc(t.title)}</a>${t.free ? ' <span class="cat-free">Free</span>' : ''}</h3>
  <p>${t.lead}</p>
  <div class="cat-strip">${pick(t).map(x => `<a href="${t.url}#${x.img}" title="${esc(x.a)}">${thumb(x.img, x.a)}</a>`).join('')}</div>
  <p class="cat-hits" hidden></p>
  <a class="cat-see" href="${t.url}">See all ${t.count} options &rarr;</a></div>
</article>`;
const utils = [['Smart3D', 'Smart3D', 'Prepares a model for 3D printing: thin parts are thickened and small detail is simplified to suit your scale.'],
  ['Optimize', 'ShalikOptimize', 'Makes heavy files lighter by turning repeated objects into shared blocks.'],
  ['Section Style', 'ShalikSectionStyle', 'Gives walls, slabs and structure clean section fills for drawings.'],
  ['Organize Layers', 'ShalikOrganizeLayers', 'Sorts Shalik objects onto one tidy layer tree.']];
let h = head(`${tools.length} Parametric Tools, ${total} Options | Shalik for Rhino 8 & 9`, `Every tool and every option in Shalik for Rhino 8 and 9, with pictures: doors, windows, 50 stairs, 35 railings, walls, slabs, facades, trusses, roofs, roads and more.`, 'tools.html');
h += `<main class="cat-wrap">
<header class="cat-top"><h1>${tools.length} tools, ${total} options</h1>
<p class="cat-lead">Every option below was built with the plugin and captured in the Rhino Perspective view. Open a tool to see all of its types.</p>
<label class="cat-search"><span>Search tools and options</span><input type="search" id="cat-q" placeholder="Try spiral, cable, jali or ArchDoor" autocomplete="off"></label>
<div class="cat-filter" role="group" aria-label="Tool groups"><button type="button" class="on" data-cat="">All <b>${tools.length}</b></button>${categories.map(([k, l]) => `<button type="button" data-cat="${k}">${esc(l)} <b>${tools.filter(t => t.cat === k).length}</b></button>`).join('')}</div>
<p id="cat-empty" role="status" hidden>Nothing matches that search. Try a shorter word.</p></header>
<div class="cat-cards" id="cat-cards">
${categories.map(([k]) => tools.filter(t => t.cat === k).map(t => card(t, true)).join('\n')).join('\n')}
</div>
<section class="cat-group" id="tool-shalikutilities"><h2>Utilities</h2><dl class="cat-utils">${utils.map(u => `<div><dt>${u[0]} <code>${u[1]}</code></dt><dd>${u[2]}</dd></div>`).join('')}</dl></section>
<script type="application/json" id="cat-index">${JSON.stringify(tools.map(t => ({ a: t.anchor, u: t.url, c: [t.title, t.name, ...t.cmds].join(' '), o: t.sections.flatMap(s => s.items.map(x => [x.img, x.a + (x.b ? ' (' + x.b + ')' : '')])) }))).replace(/</g, '\\u003c')}</script>
` + foot;
fs.writeFileSync(path.join(DOCS, 'tools.html'), h);

// ---- Buy page (text in buy.body.html)
const cta = foot.slice(0, foot.indexOf('</main>'));
fs.writeFileSync(path.join(DOCS, 'buy.html'), (head('Buy Shalik for Rhino 8 & 9 | Plans and payment', 'How to buy Shalik from inside Rhino: choose a plan, pay with bKash, Nagad or a bank app, verify your email and get your license key within 24 hours.', 'buy.html').replace(' class="active"', '')
  + fs.readFileSync(path.join(__dirname, 'buy.body.html'), 'utf8') + foot.replace(cta, '')).replace(/<script src="assets\/catalog\.js[^\n]*\n/, ''));

// ---- tool grid on the home page
const ip = path.join(DOCS, 'index.html'); let idx = fs.readFileSync(ip, 'utf8');
const a = '<!-- CATALOG:START (made by site-src/build.js) -->', b = '<!-- CATALOG:END -->';
if (idx.includes(a)) {
  const grid = `${a}
<div class="home-tools">
${tools.map(t => `<a class="home-tool" href="${t.url}">${thumb(t.cover, t.title)}<span class="home-tool-name">${esc(t.title)}</span><span class="home-tool-count">See all ${t.count} options</span></a>`).join('\n')}
</div>
${b}`;
  idx = idx.slice(0, idx.indexOf(a)) + grid + idx.slice(idx.indexOf(b) + b.length);
  idx = idx.replace(/(<span data-total>)\d+/g, '$1' + total);
  fs.writeFileSync(ip, idx);
}
// every picture must belong to an option
const used = new Set(tools.flatMap(t => t.sections.flatMap(s => s.items.map(x => x.img + '.webp'))));
const stray = fs.readdirSync(path.join(DOCS, 'assets/cat')).filter(f => f.endsWith('.webp') && !used.has(f));
console.log(`${tools.length} tools, ${total} options, ${used.size} pictures, unused: ${stray.join(', ') || 'none'}`);
