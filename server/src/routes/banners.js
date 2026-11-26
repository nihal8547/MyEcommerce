const router = require('express').Router();
const db = require('../db');
const { requireAdmin } = require('../middleware');

// Public: active banners for the home page slider
router.get('/', (_req, res) => {
  res.json({ items: db.prepare('SELECT * FROM banners WHERE active = 1 ORDER BY sort_order, id').all() });
});

// Admin: all banners
router.get('/admin/all', requireAdmin, (_req, res) => {
  res.json({ items: db.prepare('SELECT * FROM banners ORDER BY sort_order, id').all() });
});

function parse(b, partial = false) {
  const out = {};
  if (b.title !== undefined) out.title = String(b.title).trim();
  if (b.subtitle !== undefined) out.subtitle = String(b.subtitle).trim();
  if (b.image !== undefined) out.image = String(b.image).trim();
  if (b.link !== undefined) out.link = String(b.link).trim() || '/products';
  if (b.button_text !== undefined) out.button_text = String(b.button_text).trim() || 'Shop now';
  if (b.sort_order !== undefined) out.sort_order = parseInt(b.sort_order) || 0;
  if (b.active !== undefined) out.active = b.active ? 1 : 0;
  if (!partial && (!out.title || !out.image)) return null;
  if (partial && (out.title === '' || out.image === '')) return null;
  return out;
}

router.post('/', requireAdmin, (req, res) => {
  const d = parse(req.body || {});
  if (!d) return res.status(400).json({ error: 'Title and image are required' });
  const info = db
    .prepare('INSERT INTO banners (title, subtitle, image, link, button_text, sort_order, active) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(d.title, d.subtitle ?? '', d.image, d.link ?? '/products', d.button_text ?? 'Shop now', d.sort_order ?? 0, d.active ?? 1);
  res.status(201).json({ banner: db.prepare('SELECT * FROM banners WHERE id = ?').get(info.lastInsertRowid) });
});

router.put('/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM banners WHERE id = ?').get(id)) return res.status(404).json({ error: 'Banner not found' });
  const d = parse(req.body || {}, true);
  if (!d) return res.status(400).json({ error: 'Title and image cannot be empty' });
  const keys = Object.keys(d);
  if (keys.length) db.prepare(`UPDATE banners SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...keys.map((k) => d[k]), id);
  res.json({ banner: db.prepare('SELECT * FROM banners WHERE id = ?').get(id) });
});

router.delete('/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM banners WHERE id = ?').run(Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: 'Banner not found' });
  res.json({ ok: true });
});

module.exports = router;
