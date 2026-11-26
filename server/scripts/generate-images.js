// Generates the sample product images and banners as premium SVG files with luxury studio aesthetics.
// Run: node scripts/generate-images.js   (output: server/public/assets/{products,banners})
const fs = require('fs');
const path = require('path');

const out = path.join(__dirname, '..', 'public', 'assets');
fs.mkdirSync(path.join(out, 'products'), { recursive: true });
fs.mkdirSync(path.join(out, 'banners'), { recursive: true });

// ---------- icons (drawn on an 800x800 canvas) ----------
const icons = {
  'wireless-headphones': () => `
    <path d="M240 440 C240 210 560 210 560 440" fill="none" stroke="#18181b" stroke-width="36" stroke-linecap="round"/>
    <rect x="190" y="380" width="105" height="195" rx="50" fill="#27272a"/>
    <rect x="505" y="380" width="105" height="195" rx="50" fill="#27272a"/>
    <rect x="208" y="415" width="45" height="125" rx="22" fill="#3f3f46"/>
    <rect x="547" y="415" width="45" height="125" rx="22" fill="#3f3f46"/>
    <circle cx="242" cy="478" r="8" fill="#d4d4d8"/>
    <circle cx="558" cy="478" r="8" fill="#d4d4d8"/>`,

  'smart-watch-series-5': () => `
    <rect x="325" y="130" width="150" height="540" rx="42" fill="#27272a"/>
    <rect x="532" y="372" width="18" height="56" rx="8" fill="#a1a1aa"/>
    <rect x="260" y="260" width="280" height="280" rx="72" fill="#09090b" stroke="#3f3f46" stroke-width="8"/>
    <rect x="282" y="282" width="236" height="236" rx="54" fill="#18181b"/>
    <circle cx="400" cy="400" r="80" fill="none" stroke="#c5a880" stroke-width="6"/>
    <path d="M400 400 L400 345 M400 400 L448 424" stroke="#fafafa" stroke-width="8" stroke-linecap="round"/>
    <circle cx="400" cy="400" r="9" fill="#c5a880"/>`,

  'portable-power-bank-20-000mah': () => `
    <rect x="280" y="180" width="240" height="440" rx="44" fill="#18181b"/>
    <rect x="300" y="200" width="200" height="400" rx="32" fill="#27272a"/>
    <rect x="350" y="226" width="100" height="20" rx="10" fill="#09090b"/>
    ${[0, 1, 2, 3].map((i) => `<circle cx="${360 + i * 27}" cy="320" r="6" fill="${i < 3 ? '#c5a880' : '#52525b'}"/>`).join('')}
    <path d="M408 380 L382 430 H404 L394 472 L424 416 H402 Z" fill="#c5a880"/>`,

  'bluetooth-speaker': () => `
    <rect x="195" y="280" width="410" height="240" rx="120" fill="#18181b"/>
    <rect x="215" y="300" width="370" height="200" rx="100" fill="#27272a"/>
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 11 }, (_, c) => `<circle cx="${252 + c * 29.6}" cy="${345 + r * 25}" r="5" fill="#71717a" opacity=".8"/>`).join('')).join('')}
    <circle cx="330" cy="265" r="14" fill="#09090b"/>
    <circle cx="400" cy="265" r="14" fill="#09090b"/>
    <circle cx="470" cy="265" r="14" fill="#c5a880"/>`,

  'classic-cotton-t-shirt': () => `
    <path d="M300 220 Q400 280 500 220 L620 295 L565 390 L515 355 L515 595 L285 595 L285 355 L235 390 L180 295 Z" fill="#27272a"/>
    <path d="M300 220 Q400 280 500 220 Q400 325 300 220 Z" fill="#18181b"/>
    <path d="M285 355 L285 595 M515 355 L515 595" stroke="#3f3f46" stroke-width="3" opacity=".6"/>
    <rect x="360" y="380" width="80" height="60" rx="10" fill="#c5a880" opacity=".2"/>`,

  'leather-messenger-bag': () => `
    <path d="M310 320 C310 190 490 190 490 320" fill="none" stroke="#451a03" stroke-width="32" stroke-linecap="round"/>
    <rect x="190" y="310" width="420" height="290" rx="36" fill="#78350f"/>
    <path d="M190 346 Q190 310 226 310 H574 Q610 310 610 346 V425 Q400 495 190 425 Z" fill="#92400e"/>
    <rect x="368" y="440" width="64" height="76" rx="12" fill="#d97706"/>
    <rect x="384" y="458" width="32" height="30" rx="8" fill="#451a03"/>
    <path d="M190 470 H610" stroke="#451a03" stroke-width="4" stroke-dasharray="10 8" opacity=".6"/>`,

  'running-sneakers': () => `
    <path d="M170 520 L170 410 Q250 420 320 360 L395 305 Q430 370 520 395 Q640 420 650 500 L650 530 Q650 560 620 560 L200 560 Q170 560 170 520 Z" fill="#18181b"/>
    <path d="M170 520 L170 410 Q250 420 320 360 L360 330 L360 560 L200 560 Q170 560 170 520Z" fill="#27272a"/>
    <rect x="165" y="530" width="490" height="44" rx="22" fill="#fafafa" stroke="#e4e4e7" stroke-width="4"/>
    <path d="M410 340 L440 372 M440 322 L470 354 M470 304 L500 336" stroke="#c5a880" stroke-width="8" stroke-linecap="round"/>
    <path d="M300 470 Q430 440 560 500" stroke="#71717a" stroke-width="10" fill="none" stroke-linecap="round"/>`,

  'aroma-diffuser': () => `
    <path d="M300 580 Q285 410 340 340 H460 Q515 410 500 580 Z" fill="#27272a"/>
    <path d="M320 580 Q310 430 352 360 H448 Q490 430 480 580 Z" fill="#3f3f46"/>
    <ellipse cx="400" cy="340" rx="68" ry="16" fill="#c5a880" opacity=".6"/>
    <rect x="360" y="470" width="80" height="12" rx="6" fill="#c5a880"/>
    <path d="M370 310 C340 270 400 250 370 210 M430 310 C460 260 400 240 430 190" stroke="#c5a880" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>`,

  'ceramic-dinner-set-16-pcs': () => `
    <circle cx="380" cy="400" r="200" fill="#f4f4f5"/>
    <circle cx="380" cy="400" r="200" fill="none" stroke="#27272a" stroke-width="12"/>
    <circle cx="380" cy="400" r="135" fill="#fafafa" stroke="#d4d4d8" stroke-width="8"/>
    <circle cx="560" cy="510" r="95" fill="#f4f4f5"/>
    <circle cx="560" cy="510" r="95" fill="none" stroke="#27272a" stroke-width="10"/>
    <circle cx="560" cy="510" r="58" fill="#c5a880" opacity=".4"/>`,

  'throw-blanket': () => `
    <rect x="220" y="280" width="360" height="300" rx="40" fill="#3f3f46"/>
    <path d="M220 370 C310 400 470 340 580 370 M220 460 C310 490 470 430 580 460" stroke="#71717a" stroke-width="10" fill="none"/>
    <path d="M250 280 V580 M330 280 V580 M410 280 V580 M490 280 V580 M550 280 V580" stroke="#27272a" stroke-width="6" stroke-dasharray="14 12"/>
    <path d="M230 580 V620 M260 580 V620 M290 580 V620 M320 580 V620 M350 580 V620 M380 580 V620 M410 580 V620 M440 580 V620 M470 580 V620 M500 580 V620 M530 580 V620 M560 580 V620" stroke="#c5a880" stroke-width="5" stroke-linecap="round"/>`,

  'vitamin-c-face-serum': () => `
    <rect x="375" y="190" width="50" height="65" rx="14" fill="#27272a"/>
    <rect x="360" y="250" width="80" height="30" rx="10" fill="#18181b"/>
    <rect x="315" y="280" width="170" height="330" rx="38" fill="#f4f4f5" stroke="#e4e4e7" stroke-width="6"/>
    <rect x="340" y="340" width="120" height="180" rx="12" fill="#18181b"/>
    <text x="400" y="415" font-family="'Plus Jakarta Sans',sans-serif" font-size="22" font-weight="700" fill="#c5a880" text-anchor="middle">ATELIER</text>
    <text x="400" y="445" font-family="'Plus Jakarta Sans',sans-serif" font-size="14" font-weight="500" fill="#a1a1aa" text-anchor="middle">SERUM</text>
    <rect x="365" y="475" width="70" height="6" rx="3" fill="#c5a880"/>`,

  'oud-perfume-50ml': () => `
    <rect x="375" y="170" width="50" height="70" rx="12" fill="#c5a880"/>
    <rect x="355" y="235" width="90" height="30" rx="10" fill="#78350f"/>
    <rect x="300" y="260" width="200" height="340" rx="42" fill="#18181b" stroke="#3f3f46" stroke-width="6"/>
    <rect x="330" y="340" width="140" height="160" rx="16" fill="#09090b" stroke="#c5a880" stroke-width="2"/>
    <text x="400" y="405" font-family="'Plus Jakarta Sans',sans-serif" font-size="20" font-weight="700" fill="#fafafa" text-anchor="middle">OUD NOIR</text>
    <text x="400" y="435" font-family="'Plus Jakarta Sans',sans-serif" font-size="12" font-weight="600" letter-spacing="2" fill="#c5a880" text-anchor="middle">PARFUM</text>
    <text x="400" y="465" font-family="'Plus Jakarta Sans',sans-serif" font-size="11" fill="#71717a" text-anchor="middle">50 ML</text>`,
};

// Luxury neutral studio background palette for each product
const palette = {
  'wireless-headphones': ['#f7f7f8', '#ececee'],
  'smart-watch-series-5': ['#f5f5f7', '#ebebef'],
  'portable-power-bank-20-000mah': ['#f4f5f5', '#e9ecec'],
  'bluetooth-speaker': ['#f8f7f6', '#edebe8'],
  'classic-cotton-t-shirt': ['#fbfaf8', '#f2eee9'],
  'leather-messenger-bag': ['#faf8f5', '#f3ede4'],
  'running-sneakers': ['#f6f6f8', '#e9e9ee'],
  'aroma-diffuser': ['#f7f7f9', '#eaeaf0'],
  'ceramic-dinner-set-16-pcs': ['#f8f8f9', '#e8e8ed'],
  'throw-blanket': ['#fbfaf7', '#f1eee6'],
  'vitamin-c-face-serum': ['#fcfaf8', '#f5eee6'],
  'oud-perfume-50ml': ['#f9f8f6', '#eeeae2'],
};

const defs = (id, c1, c2) => `<defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="24" stdDeviation="22" flood-color="#000000" flood-opacity=".12"/></filter>
</defs>`;

for (const [slug, icon] of Object.entries(icons)) {
  const [c1, c2] = palette[slug];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
${defs('bg', c1, c2)}
<rect width="800" height="800" fill="url(#bg)"/>
<circle cx="400" cy="400" r="320" fill="#ffffff" opacity=".6"/>
<ellipse cx="400" cy="650" rx="230" ry="24" fill="#000000" opacity=".07"/>
<g filter="url(#sh)">${icon()}</g>
</svg>`;
  fs.writeFileSync(path.join(out, 'products', `${slug}.svg`), svg);
}

// ---------- banners (1600x600): art sits on the right, text is overlaid by the website ----------
const place = (slug, cx, cy, s) => `<g transform="translate(${cx - 400 * s} ${cy - 420 * s}) scale(${s})" filter="url(#sh)">${icons[slug]()}</g>`;
const banners = {
  'banner-electronics': {
    c: ['#18181b', '#09090b'],
    accent: '#27272a',
    items: [['wireless-headphones', 1040, 310, 0.95], ['smart-watch-series-5', 1390, 180, 0.52], ['bluetooth-speaker', 1390, 435, 0.52]]
  },
  'banner-fashion': {
    c: ['#1c1917', '#0c0a09'],
    accent: '#292524',
    items: [['leather-messenger-bag', 1040, 315, 0.95], ['running-sneakers', 1390, 180, 0.52], ['classic-cotton-t-shirt', 1390, 440, 0.52]]
  },
  'banner-beauty-home': {
    c: ['#141a17', '#090c0a'],
    accent: '#1f2924',
    items: [['oud-perfume-50ml', 1040, 310, 0.95], ['vitamin-c-face-serum', 1390, 180, 0.52], ['aroma-diffuser', 1390, 440, 0.52]]
  },
};

for (const [name, b] of Object.entries(banners)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600" width="1600" height="600">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.c[0]}"/><stop offset="1" stop-color="${b.c[1]}"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="28" stdDeviation="24" flood-color="#000000" flood-opacity=".45"/></filter>
</defs>
<rect width="1600" height="600" fill="url(#bg)"/>
<circle cx="1200" cy="300" r="340" fill="${b.accent}" opacity=".5"/>
<circle cx="1480" cy="90" r="180" fill="${b.accent}" opacity=".3"/>
<line x1="80" y1="520" x2="600" y2="520" stroke="#3f3f46" stroke-width="1" stroke-dasharray="8 8" opacity=".3"/>
${b.items.map((i) => place(...i)).join('\n')}
</svg>`;
  fs.writeFileSync(path.join(out, 'banners', `${name}.svg`), svg);
}

console.log('Luxury studio images generated successfully in', out);
