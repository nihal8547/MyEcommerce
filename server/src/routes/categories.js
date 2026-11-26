const router = require('express').Router();
const db = require('../db');
const { requireAdmin, uniqueSlug } = require('../middleware');

router.get('/', (_req, res) => {
  const items = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) AS product_count
       FROM categories c ORDER BY c.name`
    )
    .all();
  res.json({ items });
});

router.post('/', requireAdmin, (req, res) => {
  const name = String((req.body || {}).name || '').trim();
  if (!name) return res.status(400).json({ error: 'Name is required' });
  if (db.prepare('SELECT id FROM categories WHERE name = ?').get(name)) {
    return res.status(409).json({ error: 'Category already exists' });
  }
  const info = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)').run(name, uniqueSlug('categories', name));
  res.status(201).json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid) });
});

router.put('/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const name = String((req.body || {}).name || '').trim();
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found' });
  const conflict = db.prepare('SELECT id FROM categories WHERE name = ? AND id != ?').get(name, id);
  if (conflict) return res.status(409).json({ error: 'Category already exists' });
  const slug = uniqueSlug('categories', name, id);
  db.prepare('UPDATE categories SET name = ?, slug = ? WHERE id = ?').run(name, slug, id);
  res.json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(id) });
});

router.delete('/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: 'Category not found' });
  res.json({ ok: true });
});

module.exports = router;
