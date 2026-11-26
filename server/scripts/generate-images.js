// Generates the sample product images and banners as SVG files.
// Run: node scripts/generate-images.js   (output: server/public/assets/{products,banners})
const fs = require('fs');
const path = require('path');

const out = path.join(__dirname, '..', 'public', 'assets');
fs.mkdirSync(path.join(out, 'products'), { recursive: true });
fs.mkdirSync(path.join(out, 'banners'), { recursive: true });

// ---------- icons (drawn on an 800x800 canvas) ----------
const icons = {
  'wireless-headphones': () => `
    <path d="M240 440 C240 230 560 230 560 440" fill="none" stroke="#1e1b4b" stroke-width="34" stroke-linecap="round"/>
    <rect x="195" y="400" width="100" height="170" rx="46" fill="#4f46e5"/><rect x="505" y="400" width="100" height="170" rx="46" fill="#4f46e5"/>
    <rect x="215" y="430" width="40" height="110" rx="20" fill="#a5b4fc"/><rect x="545" y="430" width="40" height="110" rx="20" fill="#a5b4fc"/>`,

  'smart-watch-series-5': () => `
    <rect x="325" y="140" width="150" height="520" rx="40" fill="#1e293b"/>
    <rect x="530" y="372" width="18" height="52" rx="8" fill="#94a3b8"/>
    <rect x="265" y="270" width="270" height="270" rx="70" fill="#0f172a" stroke="#cbd5e1" stroke-width="10"/>
    <rect x="288" y="293" width="224" height="224" rx="52" fill="#1e3a8a"/>
    <circle cx="400" cy="405" r="74" fill="none" stroke="#38bdf8" stroke-width="10"/>
    <path d="M400 405 L400 352 M400 405 L442 428" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <circle cx="400" cy="405" r="8" fill="#fff"/>`,

  'portable-power-bank-20-000mah': () => `
    <rect x="285" y="190" width="230" height="420" rx="42" fill="#064e3b"/>
    <rect x="305" y="210" width="190" height="380" rx="30" fill="#059669"/>
    <rect x="350" y="232" width="100" height="22" rx="11" fill="#022c22"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="345" y="${330 + i * 48}" width="110" height="30" rx="10" fill="${i < 3 ? '#d1fae5' : '#065f46'}"/>`).join('')}
    <path d="M410 290 L380 336 H402 L392 372 L424 320 H402 Z" fill="#fde047" transform="translate(0,-12)"/>`,

  'bluetooth-speaker': () => `
    <rect x="195" y="290" width="410" height="230" rx="115" fill="#9f1239"/>
    <rect x="215" y="310" width="370" height="190" rx="95" fill="#be123c"/>
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 11 }, (_, c) => `<circle cx="${252 + c * 29.6}" cy="${352 + r * 25}" r="6" fill="#fecdd3" opacity=".85"/>`).join('')).join('')}
    <circle cx="330" cy="272" r="14" fill="#1f2937"/><circle cx="400" cy="272" r="14" fill="#1f2937"/><circle cx="470" cy="272" r="14" fill="#fb7185"/>`,

  'classic-cotton-t-shirt': () => `
    <path d="M300 220 Q400 290 500 220 L615 295 L560 385 L515 350 L515 590 L285 590 L285 350 L240 385 L185 295 Z" fill="#f59e0b"/>
    <path d="M300 220 Q400 290 500 220 Q400 330 300 220 Z" fill="#b45309"/>
    <path d="M285 350 L285 590 M515 350 L515 590" stroke="#d97706" stroke-width="4" opacity=".6"/>
    <rect x="360" y="410" width="80" height="80" rx="14" fill="#fff" opacity=".85"/>`,

  'leather-messenger-bag': () => `
    <path d="M310 340 C310 210 490 210 490 340" fill="none" stroke="#451a03" stroke-width="30" stroke-linecap="round"/>
    <rect x="200" y="320" width="400" height="270" rx="36" fill="#78350f"/>
    <path d="M200 356 Q200 320 236 320 H564 Q600 320 600 356 V430 Q400 500 200 430 Z" fill="#92400e"/>
    <rect x="368" y="440" width="64" height="76" rx="12" fill="#fbbf24"/><rect x="384" y="458" width="32" height="30" rx="8" fill="#78350f"/>
    <path d="M200 470 H600" stroke="#451a03" stroke-width="4" stroke-dasharray="10 8" opacity=".5"/>`,

  'running-sneakers': () => `
    <path d="M170 520 L170 410 Q250 420 320 360 L395 305 Q430 370 520 395 Q640 420 650 500 L650 530 Q650 560 620 560 L200 560 Q170 560 170 520 Z" fill="#1d4ed8"/>
    <path d="M170 520 L170 410 Q250 420 320 360 L360 330 L360 560 L200 560 Q170 560 170 520Z" fill="#2563eb"/>
    <rect x="165" y="530" width="490" height="44" rx="22" fill="#f8fafc"/>
    <path d="M410 340 L440 372 M440 322 L470 354 M470 304 L500 336" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M300 470 Q430 440 560 500" stroke="#93c5fd" stroke-width="12" fill="none" stroke-linecap="round"/>`,

  'aroma-diffuser': () => `
    <path d="M300 580 Q285 420 340 350 H460 Q515 420 500 580 Z" fill="#6d28d9"/>
    <path d="M320 580 Q310 440 352 370 H448 Q490 440 480 580 Z" fill="#8b5cf6"/>
    <ellipse cx="400" cy="350" rx="68" ry="16" fill="#ddd6fe"/>
    <rect x="360" y="470" width="80" height="14" rx="7" fill="#c4b5fd"/>
    <path d="M370 320 C340 280 400 260 370 220 M430 320 C460 270 400 250 430 200" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>`,

  'ceramic-dinner-set-16-pcs': () => `
    <circle cx="380" cy="400" r="200" fill="#f1f5f9"/><circle cx="380" cy="400" r="200" fill="none" stroke="#0f766e" stroke-width="14"/>
    <circle cx="380" cy="400" r="135" fill="#fff" stroke="#99f6e4" stroke-width="10"/>
    <circle cx="560" cy="520" r="95" fill="#f1f5f9"/><circle cx="560" cy="520" r="95" fill="none" stroke="#0f766e" stroke-width="12"/>
    <circle cx="560" cy="520" r="58" fill="#14b8a6" opacity=".35"/>`,

  'throw-blanket': () => `
    <rect x="190" y="480" width="420" height="120" rx="22" fill="#9a3412"/>
    <rect x="210" y="380" width="380" height="120" rx="22" fill="#ea580c"/>
    <rect x="235" y="285" width="330" height="115" rx="22" fill="#fdba74"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${215 + i * 54} 480 v-100" stroke="#c2410c" stroke-width="5" opacity=".35"/>`).join('')}
    ${Array.from({ length: 18 }, (_, i) => `<line x1="${200 + i * 23}" y1="600" x2="${200 + i * 23}" y2="640" stroke="#9a3412" stroke-width="5" stroke-linecap="round"/>`).join('')}`,

  'vitamin-c-face-serum': () => `
    <rect x="330" y="360" width="140" height="240" rx="30" fill="#f59e0b"/>
    <rect x="344" y="376" width="38" height="208" rx="19" fill="#fde68a" opacity=".7"/>
    <rect x="352" y="320" width="96" height="50" rx="10" fill="#0f172a"/>
    <path d="M375 320 V250 Q375 215 400 215 Q425 215 425 250 V320 Z" fill="#db2777"/>
    <rect x="346" y="450" width="108" height="76" rx="10" fill="#fff"/><circle cx="400" cy="488" r="20" fill="#fb923c"/>`,

  'oud-perfume-50ml': () => `
    <rect x="345" y="215" width="110" height="80" rx="14" fill="#ca8a04"/>
    <rect x="375" y="290" width="50" height="50" fill="#a16207"/>
    <rect x="285" y="335" width="230" height="260" rx="30" fill="#451a03"/>
    <rect x="300" y="350" width="48" height="230" rx="24" fill="#a16207" opacity=".45"/>
    <rect x="335" y="420" width="130" height="110" rx="10" fill="#fef3c7"/>
    <path d="M350 460 H450 M350 482 H430 M350 504 H410" stroke="#a16207" stroke-width="7" stroke-linecap="round"/>`,
};

const palette = {
  'wireless-headphones': ['#e0e7ff', '#a5b4fc'],
  'smart-watch-series-5': ['#e0f2fe', '#7dd3fc'],
  'portable-power-bank-20-000mah': ['#d1fae5', '#6ee7b7'],
  'bluetooth-speaker': ['#ffe4e6', '#fda4af'],
  'classic-cotton-t-shirt': ['#fef3c7', '#fcd34d'],
  'leather-messenger-bag': ['#fde8d4', '#f4b886'],
  'running-sneakers': ['#dbeafe', '#93c5fd'],
  'aroma-diffuser': ['#ede9fe', '#c4b5fd'],
  'ceramic-dinner-set-16-pcs': ['#ccfbf1', '#5eead4'],
  'throw-blanket': ['#ffedd5', '#fdba74'],
  'vitamin-c-face-serum': ['#fce7f3', '#f9a8d4'],
  'oud-perfume-50ml': ['#fef9c3', '#e7c66a'],
};

const defs = (id, c1, c2) => `<defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#0f172a" flood-opacity=".25"/></filter>
</defs>`;

for (const [slug, icon] of Object.entries(icons)) {
  const [c1, c2] = palette[slug];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
${defs('bg', c1, c2)}
<rect width="800" height="800" fill="url(#bg)"/>
<circle cx="400" cy="400" r="300" fill="#fff" opacity=".35"/>
<ellipse cx="400" cy="650" rx="220" ry="22" fill="#0f172a" opacity=".13"/>
<g filter="url(#sh)">${icon()}</g>
</svg>`;
  fs.writeFileSync(path.join(out, 'products', `${slug}.svg`), svg);
}

// ---------- banners (1600x600): art sits on the right, text is overlaid by the website ----------
// place an icon so that its visual centre (~400,420 in icon space) lands on (cx, cy)
const place = (slug, cx, cy, s) => `<g transform="translate(${cx - 400 * s} ${cy - 420 * s}) scale(${s})" filter="url(#sh)">${icons[slug]()}</g>`;
const banners = {
  'banner-electronics': { c: ['#312e81', '#6d28d9', '#db2777'], items: [['wireless-headphones', 1010, 300, 0.9], ['smart-watch-series-5', 1380, 175, 0.5], ['bluetooth-speaker', 1380, 430, 0.5]] },
  'banner-fashion': { c: ['#7c2d12', '#c2410c', '#f59e0b'], items: [['leather-messenger-bag', 1010, 310, 0.9], ['running-sneakers', 1380, 175, 0.5], ['classic-cotton-t-shirt', 1380, 440, 0.5]] },
  'banner-beauty-home': { c: ['#0f766e', '#7c3aed', '#be185d'], items: [['oud-perfume-50ml', 1010, 300, 0.9], ['vitamin-c-face-serum', 1380, 175, 0.5], ['aroma-diffuser', 1380, 440, 0.5]] },
};
for (const [name, b] of Object.entries(banners)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600" width="1600" height="600">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.c[0]}"/><stop offset=".55" stop-color="${b.c[1]}"/><stop offset="1" stop-color="${b.c[2]}"/></linearGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity=".35"/></filter>
</defs>
<rect width="1600" height="600" fill="url(#bg)"/>
<circle cx="1240" cy="300" r="330" fill="#fff" opacity=".10"/><circle cx="1500" cy="80" r="170" fill="#fff" opacity=".08"/><circle cx="120" cy="560" r="200" fill="#fff" opacity=".07"/>
${b.items.map((i) => place(...i)).join('\n')}
</svg>`;
  fs.writeFileSync(path.join(out, 'banners', `${name}.svg`), svg);
}
console.log('Images generated in', out);
