require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');
const { slugify } = require('./middleware');

// Sample images are real files in server/public/assets (served at /assets/...).
// Regenerate them with: node scripts/generate-images.js. Replace anything from the Admin panel.
const productImage = (slug) => `/assets/products/${slug}.svg`;

const categories = ['Electronics', 'Fashion', 'Home & Living', 'Beauty'];

const products = [
  ['Wireless Headphones', 'Electronics', 249, 329, 40, 1, 'Over-ear Bluetooth headphones with active noise cancelling and 30-hour battery life.', '#4f46e5', '#06b6d4'],
  ['Smart Watch Series 5', 'Electronics', 599, 699, 25, 1, 'Fitness tracking, heart-rate monitor, GPS and a bright always-on display.', '#0f172a', '#6366f1'],
  ['Portable Power Bank 20,000mAh', 'Electronics', 129, null, 80, 0, 'Fast-charging power bank with dual USB-C ports.', '#059669', '#34d399'],
  ['Bluetooth Speaker', 'Electronics', 179, 219, 3, 1, 'Waterproof 360° speaker with deep bass and 12-hour playtime.', '#be123c', '#fb7185'],
  ['Classic Cotton T-Shirt', 'Fashion', 59, null, 120, 0, 'Soft 100% cotton crew-neck tee in a relaxed everyday fit.', '#d97706', '#fbbf24'],
  ['Leather Messenger Bag', 'Fashion', 289, 349, 18, 1, 'Genuine leather bag with padded laptop compartment.', '#78350f', '#b45309'],
  ['Running Sneakers', 'Fashion', 219, null, 45, 1, 'Lightweight breathable sneakers with cushioned sole.', '#1d4ed8', '#60a5fa'],
  ['Aroma Diffuser', 'Home & Living', 99, 129, 60, 0, 'Ultrasonic essential-oil diffuser with soft LED mood light.', '#7c3aed', '#c4b5fd'],
  ['Ceramic Dinner Set (16 pcs)', 'Home & Living', 349, null, 14, 0, 'Elegant ceramic plates and bowls, dishwasher and microwave safe.', '#0f766e', '#5eead4'],
  ['Throw Blanket', 'Home & Living', 89, null, 70, 0, 'Ultra-soft woven throw blanket for sofa or bed.', '#9a3412', '#fdba74'],
  ['Vitamin C Face Serum', 'Beauty', 79, 99, 90, 1, 'Brightening serum with 15% Vitamin C and hyaluronic acid.', '#db2777', '#f9a8d4'],
  ['Oud Perfume 50ml', 'Beauty', 199, null, 35, 1, 'Rich long-lasting oud fragrance with amber and musk notes.', '#422006', '#a16207'],
];

const banners = [
  ['Latest Electronics', 'Headphones, smart watches and speakers at unbeatable prices.', '/assets/banners/banner-electronics.svg', '/products?category=electronics', 'Shop electronics'],
  ['Style That Moves', 'Bags, sneakers and everyday fashion for the whole season.', '/assets/banners/banner-fashion.svg', '/products?category=fashion', 'Shop fashion'],
  ['Beauty & Home', 'Signature fragrances, skincare and cosy home essentials.', '/assets/banners/banner-beauty-home.svg', '/products?category=beauty', 'Shop beauty'],
];

function seedBanners() {
  if (db.prepare('SELECT COUNT(*) AS n FROM banners').get().n > 0) return;
  const ins = db.prepare('INSERT INTO banners (title, subtitle, image, link, button_text, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
  banners.forEach((b, i) => ins.run(...b, i));
  console.log('Sample banners seeded');
}

function ensureSeed() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shop.com').toLowerCase();
  if (!db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail)) {
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')").run(
      'Store Admin',
      adminEmail,
      bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'Admin@12345', 10)
    );
    console.log(`Admin created: ${adminEmail}`);
  }

  seedBanners();

  // Upgrade databases created by the first version (inline gradient placeholders -> image files).
  const upd = db.prepare("UPDATE products SET image = ? WHERE slug = ? AND image LIKE 'data:image/svg+xml%'");
  for (const [title] of products) upd.run(productImage(slugify(title)), slugify(title));

  if (db.prepare('SELECT COUNT(*) AS n FROM products').get().n > 0) return;

  const insCat = db.prepare('INSERT OR IGNORE INTO categories (name, slug) VALUES (?, ?)');
  categories.forEach((c) => insCat.run(c, slugify(c)));

  const insProd = db.prepare(
    `INSERT INTO products (title, slug, description, price, compare_at_price, image, category_id, stock, featured)
     VALUES (?, ?, ?, ?, ?, ?, (SELECT id FROM categories WHERE name = ?), ?, ?)`
  );
  db.transaction(() => {
    for (const [title, cat, price, cmp, stock, featured, desc, c1, c2] of products) {
      insProd.run(title, slugify(title), desc, price, cmp, productImage(slugify(title)), cat, stock, featured);
    }
  })();
  console.log('Sample catalog seeded');
}

module.exports = { ensureSeed };

if (require.main === module) {
  ensureSeed();
  console.log('Seed done');
}
