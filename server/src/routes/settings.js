const router = require('express').Router();
const db = require('../db');
const { requireAdmin } = require('../middleware');

function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const obj = {};
  for (const r of rows) {
    obj[r.key] = r.value;
  }
  return obj;
}

// GET /api/settings - Public (frontend layout, header, footer uses this)
router.get('/', (_req, res) => {
  res.json({ settings: getAllSettings() });
});

// PUT /api/settings - Admin only
router.put('/', requireAdmin, (req, res) => {
  const body = req.body || {};
  const upsert = db.prepare(`
    INSERT INTO settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  const runTx = db.transaction((updates) => {
    for (const [key, val] of Object.entries(updates)) {
      if (typeof key === 'string' && val !== undefined) {
        upsert.run(key, String(val));
      }
    }
  });

  runTx(body);
  res.json({ ok: true, settings: getAllSettings() });
});

module.exports = router;
