require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./db');
const { ensureSeed } = require('./seed');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:3000').split(',') }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use('/assets', express.static(path.join(__dirname, '..', 'public', 'assets'), { maxAge: '7d' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/config', (_req, res) => {
  let s = {};
  try {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    for (const r of rows) s[r.key] = r.value;
  } catch (e) {}

  res.json({
    currency: s.currency || process.env.CURRENCY || 'QAR',
    shippingFlat: Number(s.shipping_flat !== undefined ? s.shipping_flat : (process.env.SHIPPING_FLAT || 0)),
    freeShippingOver: Number(s.free_shipping_over !== undefined ? s.free_shipping_over : (process.env.FREE_SHIPPING_OVER || 200)),
    taxRate: Number(process.env.TAX_RATE || 0),
    storeName: s.store_name || process.env.STORE_NAME || 'TOYBOX',
    storeTagline: s.store_tagline || 'Premium Toys & Playthings',
    announcementText: s.announcement_text || '',
    announcementActive: s.announcement_active !== '0',
    supportPhone: s.support_phone || '+974 4400 1234',
    supportWhatsapp: s.support_whatsapp || '+974 5511 2233',
    supportEmail: s.support_email || 'support@toybox.qa',
    storeAddress: s.store_address || 'Al Waab St, Doha, Qatar',
  });
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/banners', require('./routes/banners'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/upload', require('./routes/upload'));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

ensureSeed();

if (require.main === module) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

module.exports = app;
