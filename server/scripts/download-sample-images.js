const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'assets');
const productsDir = path.join(outDir, 'products');
const bannersDir = path.join(outDir, 'banners');

fs.mkdirSync(productsDir, { recursive: true });
fs.mkdirSync(bannersDir, { recursive: true });

const products = {
  'lego-technic-supercar-builder-set': 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=800&q=85',
  'high-speed-4wd-rc-monster-truck': 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=800&q=85',
  'giant-fluffy-cuddle-teddy-bear': 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=85',
  'ultimate-superhero-action-figure-deluxe': 'https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=800&q=85',
  'montessori-wooden-train-bridge-track': 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=85',
  'family-board-game-classic-edition': 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=800&q=85',
  'diecast-metal-racing-model-car': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=85',
  'sweet-bunny-soft-cuddle-plushie': 'https://images.unsplash.com/photo-1585155770447-2f66e2a397b5?auto=format&fit=crop&w=800&q=85',
  '3d-magnetic-building-tiles-creativity-kit': 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=85',
  'interactive-walking-roaring-t-rex-dinosaur': 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=85',
  'stem-robotics-solar-experiment-science-kit': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=85',
  'montessori-wooden-pastel-rainbow-stacker': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=85',
};

const banners = {
  'banner-toys-hero': 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1600&q=85',
  'banner-stem-learning': 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1600&q=85',
  'banner-action-plush': 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=1600&q=85',
};

async function downloadFile(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buffer = await res.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(buffer));
  console.log(`Saved: ${path.basename(dest)}`);
}

async function main() {
  console.log('Downloading realistic Toy product photography...');
  for (const [slug, url] of Object.entries(products)) {
    const dest = path.join(productsDir, `${slug}.jpg`);
    await downloadFile(url, dest);
  }

  console.log('Downloading realistic Toy banners...');
  for (const [name, url] of Object.entries(banners)) {
    const dest = path.join(bannersDir, `${name}.jpg`);
    await downloadFile(url, dest);
  }

  console.log('All Toy images downloaded successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
