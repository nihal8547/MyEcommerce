require('dotenv').config();
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { slugify } = require('./src/middleware');

const file = path.resolve(process.env.DB_FILE || './data/shop.db');
const db = new Database(file);

const productImage = (slug) => `/assets/products/${slug}.jpg`;

const categories = [
  'LEGO & Building',
  'Remote Control & Vehicles',
  'Plush & Soft Toys',
  'Action Figures & Heroes',
  'Montessori & Wooden',
  'STEM & Learning',
  'Board Games & Puzzles',
];

const products = [
  [
    'LEGO Technic Supercar Builder Set',
    'LEGO & Building',
    249,
    299,
    35,
    1,
    'Authentic high-precision supercar building kit with working pistons, steering, and aerodynamic chassis. Perfect for builders and sports car fans.',
    'Ages 8+',
  ],
  [
    'High-Speed 4WD RC Monster Truck',
    'Remote Control & Vehicles',
    179,
    219,
    28,
    1,
    'All-terrain heavy-duty radio-controlled monster truck with shock absorbers, 2.4GHz remote control, and rechargeable lithium battery.',
    'Ages 6+',
  ],
  [
    'Giant Fluffy Cuddle Teddy Bear (75cm)',
    'Plush & Soft Toys',
    129,
    159,
    45,
    1,
    'Ultra-soft hypoallergenic jumbo plush teddy bear. Extra fluffy stuffing makes it the warmest bedtime companion and birthday gift.',
    'All Ages',
  ],
  [
    'Ultimate Superhero Action Figure Deluxe',
    'Action Figures & Heroes',
    89,
    110,
    60,
    1,
    'Articulated superhero collector figure with interactive light-up chest emblem, interchangeable weapons, and battle armor.',
    'Ages 4+',
  ],
  [
    'Montessori Wooden Train & Bridge Track (80 Pcs)',
    'Montessori & Wooden',
    199,
    249,
    22,
    1,
    'Natural solid beechwood train set featuring tracks, bridges, magnetic train cars, trees, and traffic signs. Certified non-toxic finish.',
    'Ages 3+',
  ],
  [
    'Family Board Game Classic Edition',
    'Board Games & Puzzles',
    119,
    139,
    40,
    0,
    'The timeless family property trading strategy game with metallic game tokens, currency, and premium illustrated game board.',
    'Ages 8+',
  ],
  [
    'Diecast Metal Racing Model Car 1:18',
    'Remote Control & Vehicles',
    159,
    189,
    18,
    1,
    'Collector-grade precision die-cast metal sports car with opening butterfly doors, detailed interior, rubber tires, and display stand.',
    'Ages 5+',
  ],
  [
    'Sweet Bunny Soft Cuddle Plushie',
    'Plush & Soft Toys',
    69,
    89,
    55,
    0,
    'Super silky pastel bunny with long floppy ears and gentle rattle sound. Tested to the highest child safety standards.',
    'Ages 0+',
  ],
  [
    '3D Magnetic Building Tiles Creativity Kit (100 Pcs)',
    'LEGO & Building',
    149,
    179,
    38,
    1,
    'Vibrant translucent magnetic geometric tiles allowing kids to construct 3D castles, rocket ships, towers, and architectural wonders.',
    'Ages 3+',
  ],
  [
    'Interactive Walking & Roaring T-Rex Dinosaur',
    'Action Figures & Heroes',
    169,
    199,
    24,
    1,
    'Electronic lifelike Tyrannosaurus Rex with realistic roaring sound effects, glowing LED eyes, and mechanized walking movement.',
    'Ages 4+',
  ],
  [
    'STEM Robotics & Solar Experiment Science Kit',
    'STEM & Learning',
    139,
    169,
    30,
    0,
    'Hands-on educational kit to build 12 different working solar and battery powered robots. Teaches renewable energy and engineering basics.',
    'Ages 8+',
  ],
  [
    'Montessori Wooden Pastel Rainbow Stacker',
    'Montessori & Wooden',
    89,
    109,
    42,
    0,
    'Handmade wooden nesting arches in soothing Scandinavian pastel tones. Encourages open-ended creative play and fine motor development.',
    'Ages 1+',
  ],
];

const banners = [
  [
    'The Ultimate Toy Kingdom',
    'Explore authentic LEGO, remote control cars, and cuddly plushies with fast Doha delivery.',
    '/assets/banners/banner-toys-hero.jpg',
    '/products',
    'Explore All Toys',
  ],
  [
    'Montessori & STEM Play',
    'Inspire curious minds with sustainable wooden tracks, building blocks, and robotics kits.',
    '/assets/banners/banner-stem-learning.jpg',
    '/products?category=montessori-wooden',
    'Shop Educational',
  ],
  [
    'Heroes & Cuddle Buddies',
    'Deluxe superhero figures and ultra-soft plush companions for bedtime and big adventures.',
    '/assets/banners/banner-action-plush.jpg',
    '/products?category=plush-soft-toys',
    'Shop Plush & Figures',
  ],
];

function resetToyCatalog() {
  console.log('Resetting catalog to Toys...');

  try {
    db.exec("ALTER TABLE products ADD COLUMN age_range TEXT DEFAULT 'Ages 3+'");
  } catch (e) {
    // column already exists
  }

  // Clear existing products and categories safely
  db.exec('DELETE FROM products');
  db.exec('DELETE FROM categories');
  db.exec('DELETE FROM banners');

  const insCat = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)');
  categories.forEach((c) => insCat.run(c, slugify(c)));

  const insProd = db.prepare(
    `INSERT INTO products (title, slug, description, price, compare_at_price, image, category_id, stock, featured, age_range)
     VALUES (?, ?, ?, ?, ?, ?, (SELECT id FROM categories WHERE name = ?), ?, ?, ?)`
  );

  db.transaction(() => {
    for (const [title, cat, price, cmp, stock, featured, desc, age] of products) {
      insProd.run(
        title,
        slugify(title),
        desc,
        price,
        cmp,
        productImage(slugify(title)),
        cat,
        stock,
        featured,
        age
      );
    }
  })();

  const insBanner = db.prepare(
    'INSERT INTO banners (title, subtitle, image, link, button_text, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  );
  banners.forEach((b, i) => insBanner.run(...b, i));

  console.log('Toy catalog populated with 12 toys, 7 categories, and 3 banners successfully!');
}

resetToyCatalog();
