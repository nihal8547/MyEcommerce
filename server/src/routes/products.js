const router = require('express').Router();
const db = require('../db');
const { requireAdmin, uniqueSlug } = require('../middleware');

const SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

// ---- Public ----
router.get('/', (req, res) => {
  const { q, category, sort = 'newest', featured, page = 1, limit = 12 } = req.query;
  const where = ['p.active = 1'];
  const params = [];
  if (q) {
    where.push('(p.title LIKE ? OR p.description LIKE ?)');
    params.push(`%${q}%`, `%${q}%`);
  }
  if (category) {
    where.push('c.slug = ?');
    params.push(category);
  }
  if (featured) where.push('p.featured = 1');

  const orderBy =
    { newest: 'p.id DESC', 'price-asc': 'p.price ASC', 'price-desc': 'p.price DESC', title: 'p.title ASC' }[sort] ||
    'p.id DESC';
  const lim = Math.min(Math.max(parseInt(limit) || 12, 1), 60);
  const off = (Math.max(parseInt(page) || 1, 1) - 1) * lim;

  const whereSql = where.join(' AND ');
  const total = db
    .prepare(`SELECT COUNT(*) AS n FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE ${whereSql}`)
    .get(...params).n;
  const items = db
    .prepare(`${SELECT} WHERE ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, lim, off);
  res.json({ items, total, page: Number(page) || 1, pages: Math.ceil(total / lim) });
});

// ---- Admin (declared before /:slug) ----
router.get('/admin/all', requireAdmin, (_req, res) => {
  res.json({ items: db.prepare(`${SELECT} ORDER BY p.id DESC`).all() });
});

router.get('/:slug', (req, res) => {
  const p = db.prepare(`${SELECT} WHERE p.slug = ? AND p.active = 1`).get(req.params.slug);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  const related = db
    .prepare(`${SELECT} WHERE p.active = 1 AND p.category_id IS ? AND p.id != ? LIMIT 4`)
    .all(p.category_id, p.id);
  res.json({ product: p, related });
});

function parseBody(b, partial = false) {
  const out = {};
  if (b.title !== undefined) out.title = String(b.title).trim();
  if (b.description !== undefined) out.description = String(b.description);
  if (b.price !== undefined) out.price = Number(b.price);
  if (b.compare_at_price !== undefined) out.compare_at_price = b.compare_at_price === '' || b.compare_at_price === null ? null : Number(b.compare_at_price);
  if (b.image !== undefined) out.image = b.image || null;
  if (b.category_id !== undefined) out.category_id = b.category_id ? Number(b.category_id) : null;
  if (b.stock !== undefined) out.stock = parseInt(b.stock) || 0;
  if (b.featured !== undefined) out.featured = b.featured ? 1 : 0;
  if (b.active !== undefined) out.active = b.active ? 1 : 0;
  if (b.age_range !== undefined) out.age_range = String(b.age_range || '').trim();
  if (!partial && (!out.title || !(out.price >= 0))) return null;
  if (out.price !== undefined && !(out.price >= 0)) return null;
  return out;
}

router.post('/', requireAdmin, (req, res) => {
  const d = parseBody(req.body || {});
  if (!d) return res.status(400).json({ error: 'Title and valid price are required' });
  const slug = uniqueSlug('products', d.title);
  const info = db
    .prepare(
      `INSERT INTO products (title, slug, description, price, compare_at_price, image, category_id, stock, featured, active, age_range)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(d.title, slug, d.description || '', d.price, d.compare_at_price ?? null, d.image ?? null, d.category_id ?? null, d.stock ?? 0, d.featured ?? 0, d.active ?? 1, d.age_range || 'Ages 3+');
  res.status(201).json({ product: db.prepare(`${SELECT} WHERE p.id = ?`).get(info.lastInsertRowid) });
});

router.put('/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  const d = parseBody(req.body || {}, true);
  if (!d) return res.status(400).json({ error: 'Invalid data' });
  if (d.title && d.title !== existing.title) d.slug = uniqueSlug('products', d.title, id);
  const keys = Object.keys(d);
  if (keys.length) {
    db.prepare(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...keys.map((k) => d[k]), id);
  }
  res.json({ product: db.prepare(`${SELECT} WHERE p.id = ?`).get(id) });
});

router.patch('/:id/stock', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const stock = parseInt(req.body.stock);
  if (isNaN(stock) || stock < 0) return res.status(400).json({ error: 'Valid stock count is required' });
  db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(stock, id);
  res.json({ ok: true, stock });
});

router.patch('/:id/toggle', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { field } = req.body || {};
  if (field !== 'featured' && field !== 'active') return res.status(400).json({ error: 'Invalid field' });
  const curr = db.prepare(`SELECT ${field} FROM products WHERE id = ?`).get(id);
  if (!curr) return res.status(404).json({ error: 'Not found' });
  const newVal = curr[field] ? 0 : 1;
  db.prepare(`UPDATE products SET ${field} = ? WHERE id = ?`).run(newVal, id);
  res.json({ ok: true, [field]: newVal });
});

router.delete('/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  // Keep order history intact: order_items.product_id is SET NULL on delete.
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (!info.changes) return res.status(404).json({ error: 'Product not found' });
  res.json({ ok: true });
});

module.exports = router;
