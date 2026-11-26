const router = require('express').Router();
const db = require('../db');
const { optionalAuth, requireAuth, requireAdmin } = require('../middleware');

const TAX_RATE = Number(process.env.TAX_RATE || 0);
const SHIPPING_FLAT = Number(process.env.SHIPPING_FLAT || 0);
const FREE_OVER = Number(process.env.FREE_SHIPPING_OVER || 0);
const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const round = (n) => Math.round(n * 100) / 100;

function withItems(order) {
  if (!order) return order;
  order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  return order;
}

// Place an order. Prices are always read from the database, never trusted from the client.
router.post('/', optionalAuth, (req, res) => {
  const b = req.body || {};
  const required = ['customer_name', 'email', 'address', 'city'];
  for (const f of required) if (!String(b[f] || '').trim()) return res.status(400).json({ error: `${f} is required` });
  if (!Array.isArray(b.items) || !b.items.length) return res.status(400).json({ error: 'Cart is empty' });

  const place = db.transaction(() => {
    const lines = [];
    let subtotal = 0;
    for (const it of b.items) {
      const qty = parseInt(it.quantity);
      if (!(qty > 0)) throw new Error('Invalid quantity');
      const p = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(Number(it.product_id));
      if (!p) throw new Error('A product in your cart is no longer available');
      if (p.stock < qty) throw new Error(`Only ${p.stock} left of "${p.title}"`);
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(qty, p.id);
      subtotal += p.price * qty;
      lines.push({ p, qty });
    }
    subtotal = round(subtotal);
    const shipping = FREE_OVER && subtotal >= FREE_OVER ? 0 : SHIPPING_FLAT;
    const tax = round(subtotal * TAX_RATE);
    const total = round(subtotal + shipping + tax);

    const info = db
      .prepare(
        `INSERT INTO orders (user_id, email, customer_name, phone, address, city, country, notes, payment_method, subtotal, shipping, tax, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(req.user?.id ?? null, b.email.trim().toLowerCase(), b.customer_name.trim(), b.phone || null, b.address.trim(), b.city.trim(), b.country || 'Qatar', b.notes || null, 'cod', subtotal, shipping, tax, total);
    const ins = db.prepare('INSERT INTO order_items (order_id, product_id, title, image, price, quantity) VALUES (?, ?, ?, ?, ?, ?)');
    for (const { p, qty } of lines) ins.run(info.lastInsertRowid, p.id, p.title, p.image, p.price, qty);
    return info.lastInsertRowid;
  });

  try {
    const id = place();
    res.status(201).json({ order: withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get('/mine', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json({ items: rows.map(withItems) });
});

// ---- Admin ----
router.get('/admin/all', requireAdmin, (req, res) => {
  const { status } = req.query;
  const rows = status
    ? db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json({ items: rows.map(withItems) });
});

router.get('/admin/stats', requireAdmin, (_req, res) => {
  const one = (sql) => db.prepare(sql).get();
  res.json({
    revenue: one("SELECT COALESCE(SUM(total),0) AS v FROM orders WHERE status != 'cancelled'").v,
    orders: one('SELECT COUNT(*) AS v FROM orders').v,
    pending: one("SELECT COUNT(*) AS v FROM orders WHERE status = 'pending'").v,
    products: one('SELECT COUNT(*) AS v FROM products').v,
    customers: one("SELECT COUNT(*) AS v FROM users WHERE role = 'customer'").v,
    lowStock: db.prepare('SELECT id, title, stock FROM products WHERE stock <= 5 AND active = 1 ORDER BY stock LIMIT 8').all(),
    recent: db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 5').all(),
  });
});

router.patch('/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const id = Number(req.params.id);
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  db.transaction(() => {
    // Return stock when an order is cancelled (once).
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const it of db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id)) {
        if (it.product_id) db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?').run(it.quantity, it.product_id);
      }
    }
    const paid = status === 'delivered' ? 'paid' : order.payment_status;
    db.prepare('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?').run(status, paid, id);
  })();
  res.json({ order: withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)) });
});

// Single order: owner (logged in) or admin
router.get('/:id', requireAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
  if (!order || (req.user.role !== 'admin' && order.user_id !== req.user.id)) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json({ order: withItems(order) });
});

module.exports = router;
