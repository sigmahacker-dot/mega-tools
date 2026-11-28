#!/usr/bin/env node
/* ToolNest static site generator — reads src/tools/* and emits dist/ */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const SITE_URL = 'https://tools.gbadventure.vip';
const SITE_NAME = 'ToolNest';

const CATEGORIES = [
  { id: 'video-audio', name: 'Video & Audio', icon: '🎬', blurb: 'Download thumbnails, convert, cut, merge and compress video & audio.' },
  { id: 'image', name: 'Image Tools', icon: '🖼️', blurb: 'Remove backgrounds, compress, resize, convert and create images.' },
  { id: 'pdf', name: 'PDF & Documents', icon: '📄', blurb: 'Merge, split, compress, convert and sign PDFs and documents.' },
  { id: 'text', name: 'Text & Writing', icon: '✍️', blurb: 'Count words, rewrite, speak text aloud and generate content.' },
  { id: 'seo', name: 'SEO & Web', icon: '🔍', blurb: 'Meta tags, sitemaps, DNS, SSL, WHOIS and website utilities.' },
  { id: 'calculators', name: 'Calculators', icon: '🧮', blurb: 'Age, EMI, loan, BMI, currency, GST and everyday calculators.' },
  { id: 'generators', name: 'Generators', icon: '⚙️', blurb: 'QR codes, barcodes, passwords, invoices, resumes and more.' },
  { id: 'social', name: 'Social Media', icon: '📣', blurb: 'Fancy text, bios, captions and titles for your social posts.' },
  { id: 'developer', name: 'Developer Tools', icon: '💻', blurb: 'Formatters, minifiers, encoders, IP, DNS and port tools.' },
  { id: 'fun', name: 'Fun & Lifestyle', icon: '🎲', blurb: 'Games, clocks, timers, weather, notes and playful utilities.' },
  { id: 'finance', name: 'Finance & Money', icon: '💰', blurb: 'Mortgages, compound interest, budgets, loans and money tools.' },
  { id: 'health', name: 'Health & Fitness', icon: '❤️', blurb: 'Calories, macros, heart-rate zones, pace, sleep and fitness.' },
  { id: 'math', name: 'Math & Numbers', icon: '📐', blurb: 'Scientific calculator, statistics, fractions, primes and more.' },
  { id: 'time', name: 'Time & Date', icon: '⏰', blurb: 'Date math, countdowns, work hours, week numbers and planners.' },
  { id: 'color', name: 'Color Tools', icon: '🎨', blurb: 'Pickers, palettes, contrast checkers and color-blindness simulators.' },
  { id: 'converters', name: 'Converters', icon: '🔄', blurb: 'Temperature, length, weight, speed, data and unit converters.' },
];

const LIB_CDN = {
  'pdf-lib': 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  'pdfjs': 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
  'jszip': 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
  'qrcode': 'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js',
  'jsbarcode': 'https://cdn.jsdelivr.net/npm/jsbarcode@3.8.0/dist/JsBarcode.all.min.js',
  'docx': 'https://unpkg.com/docx@8.5.0/build/index.umd.js',
  'mammoth': 'https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js',
  'lamejs': 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js',
  'gifjs': 'https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.js',
  'terser': 'https://cdn.jsdelivr.net/npm/terser@5.31.6/dist/bundle.min.js',
};

const catById = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- load tools ---------- */
const toolsDir = join(SRC, 'tools');
const slugs = readdirSync(toolsDir).filter(d => statSync(join(toolsDir, d)).isDirectory()).sort();
const tools = [];
const seen = new Set();
for (const slug of slugs) {
  const dir = join(toolsDir, slug);
  const metaPath = join(dir, 'meta.json');
  const bodyPath = join(dir, 'body.html');
  const jsPath = join(dir, 'tool.js');
  if (!existsSync(metaPath) || !existsSync(bodyPath) || !existsSync(jsPath)) {
    throw new Error(`Tool ${slug} is missing meta.json, body.html or tool.js`);
  }
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  for (const f of ['slug', 'title', 'category', 'description', 'howto', 'faqs']) {
    if (!meta[f]) throw new Error(`Tool ${slug}: meta.json missing "${f}"`);
  }
  if (meta.slug !== slug) throw new Error(`Tool dir ${slug} but meta.slug is ${meta.slug}`);
  if (seen.has(slug)) throw new Error(`Duplicate slug ${slug}`);
  seen.add(slug);
  if (!catById[meta.category]) throw new Error(`Tool ${slug}: unknown category ${meta.category}`);
  if (!Array.isArray(meta.howto) || meta.howto.length < 3) throw new Error(`Tool ${slug}: howto needs >=3 steps`);
  if (!Array.isArray(meta.faqs) || meta.faqs.length < 3) throw new Error(`Tool ${slug}: faqs need >=3 entries`);
  meta.libs = meta.libs || [];
  for (const l of meta.libs) if (!LIB_CDN[l]) throw new Error(`Tool ${slug}: unknown lib "${l}"`);
  tools.push({
    ...meta,
    body: readFileSync(bodyPath, 'utf8'),
    js: readFileSync(jsPath, 'utf8'),
  });
}
console.log(`Loaded ${tools.length} tools`);

/* ---------- dist ---------- */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });
mkdirSync(join(DIST, 'tools'), { recursive: true });
copyFileSync(join(SRC, 'shared', 'site.css'), join(DIST, 'assets', 'site.css'));
copyFileSync(join(SRC, 'shared', 'site.js'), join(DIST, 'assets', 'site.js'));
mkdirSync(join(DIST, 'assets', 'img'), { recursive: true });
for (const f of readdirSync(join(SRC, 'shared', 'img'))) {
  copyFileSync(join(SRC, 'shared', 'img', f), join(DIST, 'assets', 'img', f));
}

const pageTpl = readFileSync(join(SRC, 'templates', 'page.html'), 'utf8');
function fill(tpl, vars) {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) out = out.split('{{' + k + '}}').join(v);
  return out;
}
const toolUrl = t => `/tools/${t.slug}/`;
const toolCard = t => {
  const cat = catById[t.category];
  const icon = cat ? cat.icon : '🔧';
  const d = t.description.length > 92 ? t.description.slice(0, 92) + '…' : t.description;
  return `<a class="tool-link rv" href="${toolUrl(t)}" data-cat="${t.category}" data-search="${esc((t.title + ' ' + t.description + ' ' + (t.keywords || []).join(' ')).toLowerCase())}"><span class="fav-btn" data-slug="${t.slug}" role="button" aria-label="Add to favorites" title="Add to favorites">☆</span><span class="t-ico">${icon}</span><span class="t-body"><b>${esc(t.title)}</b><small>${esc(d)}</small><span class="t-tag">${esc(cat ? cat.name : t.category)}</span></span><span class="t-arrow">→</span></a>`;
};

/* Curated Popular Tools (all slugs must exist) */
const POPULAR = ['qr-code-generator', 'background-remover', 'image-compressor', 'pdf-merger', 'word-counter', 'currency-converter', 'youtube-thumbnail-downloader', 'password-generator', 'prayer-times', 'zakat-calculator', 'english-urdu-translator', 'whatsapp-sticker-maker'];

/* ---------- tool pages ---------- */
for (const t of tools) {
  const cat = catById[t.category];
  const libScripts = t.libs.map(l => `<script src="${LIB_CDN[l]}" defer></script>`).join('\n');
  const toolScript = t.module
    ? `<script type="module">\n${t.js}\n</script>`
    : `<script>\n${t.js}\n</script>`;
  const howtoItems = t.howto.map(s => `<li>${esc(s)}</li>`).join('');
  const faqItems = t.faqs.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const related = tools.filter(x => x.category === t.category && x.slug !== t.slug).slice(0, 6);
  const jsonld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebApplication', name: t.title, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0' }, url: SITE_URL + toolUrl(t), description: t.description },
      { '@type': 'FAQPage', mainEntity: t.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  });
  const html = fill(pageTpl, {
    PAGE_TITLE: esc(`${t.title} — Free Online | ${SITE_NAME}`),
    META_DESC: esc(t.description),
    META_KEYWORDS: esc((t.keywords || []).join(', ')),
    CANONICAL_URL: SITE_URL + toolUrl(t),
    JSONLD: jsonld.replace(/</g, '\\u003c'),
    CATEGORY_SLUG: cat.id,
    CATEGORY_NAME: esc(cat.name),
    TOOL_TITLE: esc(t.title),
    TOOL_DESC: esc(t.description),
    BODY: t.body,
    LIB_SCRIPTS: libScripts,
    TOOL_SCRIPT: toolScript,
    HOWTO_ITEMS: howtoItems,
    FAQ_ITEMS: faqItems,
    RELATED_CARDS: related.map(toolCard).join(''),
  });
  const outDir = join(DIST, 'tools', t.slug);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), html);
}

/* ---------- shared Urdu font files (used by urdu-fonts + urdu-text-to-png) ---------- */
const urduFontsSrc = join(SRC, 'tools', 'urdu-fonts', 'fonts');
if (existsSync(urduFontsSrc)) {
  for (const slug of ['urdu-fonts', 'urdu-text-to-png']) {
    const fd = join(DIST, 'tools', slug, 'fonts');
    mkdirSync(fd, { recursive: true });
    for (const f of readdirSync(urduFontsSrc)) {
      copyFileSync(join(urduFontsSrc, f), join(fd, f));
    }
  }
}

/* ---------- homepage ---------- */
const toolsIndex = tools.map(t => ({ slug: t.slug, title: t.title, desc: t.description, cat: t.category, kw: t.keywords || [] }));
const bySlug = Object.fromEntries(tools.map(t => [t.slug, t]));
const catSections = CATEGORIES.map(c => {
  const ts = tools.filter(t => t.category === c.id);
  if (!ts.length) return '';
  return `<section class="section cat-sec" id="${c.id}" data-cat-section="${c.id}">
    <div class="sec-head rv"><h2>${c.icon} ${esc(c.name)}</h2><span class="sec-count">${ts.length} tools</span></div>
    <p class="sec-sub">${esc(c.blurb)}</p>
    <div class="tool-grid">${ts.map(toolCard).join('')}</div>
  </section>`;
}).join('\n');
const catCards = CATEGORIES.map(c => {
  const n = tools.filter(t => t.category === c.id).length;
  return `<a class="cat-card rv" href="#${c.id}" data-chip-cat="${c.id}"><span class="cicon">${c.icon}</span><b>${esc(c.name)}</b><small>${n} tools</small></a>`;
}).join('');
const chipsHtml = [`<button type="button" class="fchip on" data-filter="all">All Tools</button>`,
  `<button type="button" class="fchip" data-filter="favorites">★ Favorites</button>`,
  `<button type="button" class="fchip" data-filter="recent">↻ Recently Used</button>`,
  ...CATEGORIES.map(c => `<button type="button" class="fchip" data-filter="${c.id}">${c.icon} ${esc(c.name)}</button>`)].join('');
const popularCards = POPULAR.map(s => bySlug[s]).filter(Boolean).map(toolCard).join('');
const footCats1 = CATEGORIES.slice(0, 8).map(c => `<a href="#${c.id}" data-chip-cat="${c.id}">${esc(c.name)}</a>`).join('');
const footCats2 = CATEGORIES.slice(8).map(c => `<a href="#${c.id}" data-chip-cat="${c.id}">${esc(c.name)}</a>`).join('');

const homeHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${SITE_NAME} — ${tools.length}+ Free Online Tools That Actually Work</title>
<meta name="description" content="${SITE_NAME}: ${tools.length}+ free online tools — image, PDF, video, calculators, generators, developer utilities and more. No sign-up. Your files never leave your device.">
<link rel="canonical" href="${SITE_URL}/">
<meta property="og:title" content="${SITE_NAME} — Free Online Tools">
<meta property="og:description" content="${tools.length}+ free tools: compress images, merge PDFs, generate QR codes, convert currency and more.">
<meta property="og:type" content="website">
<meta name="theme-color" content="#060805">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('anim');setTimeout(function(){if(!window.__tnAnim)document.documentElement.classList.remove('anim')},2500)</script>
<link rel="stylesheet" href="/assets/site.css?v=7">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='24' fill='%2300e676'/><text x='50' y='68' font-size='58' text-anchor='middle' fill='%23060805' font-family='Arial' font-weight='bold'>T</text></svg>">
</head>
<body>
<header class="site-header">
  <div class="container">
    <a class="logo" href="/"><span class="logo-mark">T</span> ${SITE_NAME}</a>
    <div class="header-right">
      <div class="menu-wrap">
        <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menuPanel" aria-label="Open menu"><span></span><span></span><span></span></button>
        <nav class="menu-panel" id="menuPanel" aria-label="Site">
          <a href="#popular">Popular Tools</a>
          <a href="#categories">Categories</a>
          <a href="#all-tools">All Tools</a>
        </nav>
      </div>
    </div>
  </div>
</header>

<section class="hero">
  <div class="container">
    <span class="hero-badge"><span class="pulse"></span> ${tools.length}+ tools · 100% free · no sign-up</span>
    <h1>Every tool you need, <span class="grad">free</span> — and they actually work</h1>
    <p>${tools.length}+ fast online tools: images, PDFs, video, finance, health, math, converters &amp; more. No sign-up, no watermarks, no fake tools.</p>
    <div class="search-wrap">
      <span class="sicon">🔍</span>
      <input id="toolSearch" type="search" placeholder="Search tools… e.g. &quot;qr code&quot;, &quot;zakat&quot;, &quot;prayer times&quot;" autocomplete="off">
    </div>
    <p class="search-hint">Press <kbd>/</kbd> to search · tap ☆ on any tool to save it to Favorites</p>
    <div class="trust"><span>Free forever</span><span>No sign-up</span><span>Files stay on your device</span><span>Works on any phone</span></div>
    <div class="hero-stats"><span><b data-count="${tools.length}">${tools.length}</b> tools</span><span><b data-count="${CATEGORIES.length}">${CATEGORIES.length}</b> categories</span><span><b data-count="100" data-suffix="%">100%</b> free</span></div>
    <div class="filter-chips" id="filterChips">${chipsHtml}</div>
  </div>
</section>

<!-- ADSTERRA-HEADER: paste your Adsterra banner ad code inside the div below -->
<div class="container"><div class="ad-slot ad-leaderboard" data-ad="header"></div></div>

<main class="container">
  <div id="searchResults" class="section hidden">
    <h2 class="rv">🔍 Search results</h2>
    <p class="sec-sub" id="searchCount"></p>
    <div class="tool-grid" id="searchGrid"></div>
  </div>

  <section class="section" id="popular">
    <div class="sec-head rv"><h2>⭐ Popular Tools</h2><span class="sec-count">hand-picked</span></div>
    <p class="sec-sub">The tools people open every day.</p>
    <div class="tool-grid">${popularCards}</div>
  </section>

  <section class="section hidden" id="recentSec">
    <div class="sec-head rv"><h2>↻ Recently Used</h2></div>
    <p class="sec-sub">Your latest tools on this device.</p>
    <div class="tool-grid" id="recentGrid"></div>
  </section>

  <section class="section hidden" id="favSec">
    <div class="sec-head rv"><h2>★ Your Favorites</h2></div>
    <p class="sec-sub">Starred by you — saved on this device, no account needed.</p>
    <div class="tool-grid" id="favGrid"></div>
    <p class="muted hidden" id="favEmpty">No favorites yet. Tap the ☆ star on any tool card to pin it here.</p>
  </section>

  <section class="section" id="categories">
    <h2 class="rv">🗂️ Browse by category</h2>
    <p class="sec-sub">Pick a category to filter the tools below.</p>
    <div class="cat-grid">${catCards}</div>
  </section>

  <div id="all-tools">${catSections}</div>

  <section class="section">
    <div class="info-card rv">
      <h2>Why ${SITE_NAME}?</h2>
      <ul>
        <li><b>Genuinely free</b> — every tool works without accounts, trials or watermarks.</li>
        <li><b>Private by design</b> — file tools (images, PDFs, video, audio) process everything <b>on your device</b>. Your files are never uploaded anywhere.</li>
        <li><b>Fast &amp; mobile-friendly</b> — lightweight pages that work on phones, tablets and desktops.</li>
        <li><b>No fake tools</b> — if a tool can't be made to really work, we don't ship it.</li>
      </ul>
    </div>
  </section>
</main>

<!-- ADSTERRA-FOOTER: paste your Adsterra footer/banner ad code inside the div below -->
<div class="container"><div class="ad-slot" data-ad="footer"></div></div>

<footer class="site-footer">
  <div class="container">
    <div class="f-grid">
      <div class="rv">
        <span class="brandline"><span class="logo-mark">T</span> ${SITE_NAME}</span>
        <p>Free online tools that actually work. No sign-up, no watermarks — and your files never leave your device for client-side tools.</p>
      </div>
      <div class="rv">
        <h4>Popular</h4>
        <a href="/tools/qr-code-generator/">QR Code Generator</a>
        <a href="/tools/background-remover/">Background Remover</a>
        <a href="/tools/pdf-merger/">PDF Merger</a>
        <a href="/tools/word-counter/">Word Counter</a>
        <a href="/tools/prayer-times/">Prayer Times</a>
      </div>
      <div class="rv">
        <h4>Categories</h4>
        ${footCats1}
      </div>
      <div class="rv">
        <h4>More categories</h4>
        ${footCats2}
      </div>
      <div class="rv">
        <h4>Site</h4>
        <a href="/">Home</a>
        <a href="#all-tools">All Tools</a>
        <a href="/sitemap.xml">Sitemap</a>
      </div>
    </div>
    <div class="f-bottom">© 2026 ${SITE_NAME} · Free tools for everyone · Made with care</div>
  </div>
</footer>

<script src="/assets/site.js?v=7"></script>
<script>
const TOOLS = ${JSON.stringify(toolsIndex).replace(/</g, '\\u003c')};
const ICONS = ${JSON.stringify(Object.fromEntries(CATEGORIES.map(c => [c.id, c.icon])))};
const CATNAMES = ${JSON.stringify(Object.fromEntries(CATEGORIES.map(c => [c.id, c.name])))};
(function(){
  const input = document.getElementById('toolSearch');
  const box = document.getElementById('searchResults');
  const grid = document.getElementById('searchGrid');
  const count = document.getElementById('searchCount');
  const all = document.getElementById('all-tools');
  const popular = document.getElementById('popular');
  const cats = document.getElementById('categories');
  const recentSec = document.getElementById('recentSec');
  const recentGrid = document.getElementById('recentGrid');
  const favSec = document.getElementById('favSec');
  const favGrid = document.getElementById('favGrid');
  const favEmpty = document.getElementById('favEmpty');
  const chips = Array.prototype.slice.call(document.querySelectorAll('#filterChips .fchip'));
  const bySlug = {};
  TOOLS.forEach(function(t){ bySlug[t.slug] = t; });
  let filter = 'all';
  const escH = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  function card(t){
    const fav = window.TN && TN.isFav ? TN.isFav(t.slug) : false;
    const d = t.desc.length > 92 ? t.desc.slice(0,92) + '…' : t.desc;
    return '<a class="tool-link rv" href="/tools/'+t.slug+'/" data-cat="'+t.cat+'"><span class="fav-btn'+(fav?' faved':'')+'" data-slug="'+t.slug+'" role="button" aria-label="Toggle favorite">'+(fav?'★':'☆')+'</span><span class="t-ico">'+(ICONS[t.cat]||'🔧')+'</span><span class="t-body"><b>'+escH(t.title)+'</b><small>'+escH(d)+'</small><span class="t-tag">'+escH(CATNAMES[t.cat]||t.cat)+'</span></span><span class="t-arrow">→</span></a>';
  }
  function renderRecent(){
    const slugs = window.TN && TN.recent ? TN.recent() : [];
    const ts = slugs.map(function(s){ return bySlug[s]; }).filter(Boolean);
    recentGrid.innerHTML = ts.map(card).join('');
    return ts.length > 0;
  }
  function renderFavs(){
    const slugs = window.TN && TN.favs ? TN.favs() : [];
    const ts = slugs.map(function(s){ return bySlug[s]; }).filter(Boolean);
    favGrid.innerHTML = ts.map(card).join('');
    favEmpty.classList.toggle('hidden', ts.length > 0);
    return ts.length > 0;
  }
  function show(el, on){ el.classList.toggle('hidden', !on); }
  function applyView(){
    const q = input.value.trim().toLowerCase();
    const hasRecent = renderRecent();
    const hasFavs = renderFavs();
    if(q.length >= 2){
      const hits = TOOLS.filter(t => (t.title+' '+t.desc+' '+(t.kw||[]).join(' ')).toLowerCase().includes(q)).slice(0, 60);
      grid.innerHTML = hits.length ? hits.map(card).join('') : '<p class="muted">No tools found. Try another keyword.</p>';
      count.textContent = hits.length + ' tool' + (hits.length === 1 ? '' : 's') + ' found';
      show(box, true); show(popular, false); show(recentSec, false); show(favSec, false); show(cats, false); show(all, false);
      return;
    }
    show(box, false);
    if(filter === 'all'){
      show(popular, true); show(recentSec, hasRecent); show(favSec, hasFavs); show(cats, true); show(all, true);
      TN.qsa('.cat-sec').forEach(function(s){ s.classList.remove('hidden'); });
    } else if(filter === 'favorites'){
      show(popular, false); show(recentSec, false); show(favSec, true); show(cats, false); show(all, false);
    } else if(filter === 'recent'){
      show(popular, false); show(recentSec, true); show(favSec, false); show(cats, false); show(all, false);
      if(!hasRecent) recentGrid.innerHTML = '<p class="muted">Nothing here yet — open any tool and it will appear in this row.</p>';
    } else {
      show(popular, false); show(recentSec, false); show(favSec, false); show(cats, true); show(all, true);
      TN.qsa('.cat-sec').forEach(function(s){ s.classList.toggle('hidden', s.getAttribute('data-cat-section') !== filter); });
    }
  }
  function setFilter(f){
    filter = f;
    chips.forEach(function(c){ c.classList.toggle('on', c.getAttribute('data-filter') === f); });
    TN.qsa('.cat-card').forEach(function(c){ c.classList.toggle('on', c.getAttribute('data-chip-cat') === f); });
    applyView();
  }
  chips.forEach(function(c){ c.addEventListener('click', function(){ setFilter(c.getAttribute('data-filter')); }); });
  TN.qsa('[data-chip-cat]').forEach(function(c){
    c.addEventListener('click', function(e){
      e.preventDefault();
      setFilter(c.getAttribute('data-chip-cat'));
      const sec = document.getElementById('all-tools');
      if(sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  input.addEventListener('input', applyView);
  document.addEventListener('tn-favs-changed', applyView);
  document.addEventListener('keydown', function(e){
    if(e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    e.preventDefault();
    input.focus();
  });
  try{
    const q0 = new URLSearchParams(location.search).get('q');
    if(q0){ input.value = q0; }
    const h = (location.hash || '').slice(1);
    if(h && CATNAMES[h]) setFilter(h); else applyView();
    if(q0) applyView();
  }catch(e){ applyView(); }
})();
</script>
</body>
</html>`;
writeFileSync(join(DIST, 'index.html'), homeHtml);
writeFileSync(join(DIST, 'CNAME'), 'tools.gbadventure.vip\n');

/* ---------- sitemap + robots ---------- */
const urls = ['', ...tools.map(t => toolUrl(t))];
writeFileSync(join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(u => `  <url><loc>${SITE_URL}${u}</loc><changefreq>monthly</changefreq></url>`).join('\n') +
  `\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);

/* ---------- speedtest asset (10 MB, for the honest speed test) ---------- */
writeFileSync(join(DIST, 'speedtest.bin'), randomBytes(10 * 1024 * 1024));

console.log(`Built ${tools.length} tool pages → dist/`);
