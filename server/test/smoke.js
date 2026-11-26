// End-to-end smoke test against a temporary database.
process.env.DB_FILE = './data/test.db';
process.env.JWT_SECRET = 'test';
const fs = require('fs');
for (const f of ['./data/test.db', './data/test.db-wal', './data/test.db-shm']) fs.rmSync(f, { force: true });

const app = require('../src/index');
const assert = require('assert');

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}/api`;
  const call = async (method, url, body, token) => {
    const r = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: r.status, data: await r.json() };
  };
  try {
    let r = await call('GET', '/products');
    assert.equal(r.status, 200);
    assert.equal(r.data.total, 12, 'seeded 12 products');

    r = await call('GET', '/products?q=watch');
    assert.equal(r.data.items.length, 1);

    r = await call('GET', '/products?category=beauty&sort=price-asc');
    assert.equal(r.data.items.length, 2);

    const prod = (await call('GET', '/products?limit=1')).data.items[0];
    r = await call('GET', `/products/${prod.slug}`);
    assert.equal(r.data.product.id, prod.id);

    r = await call('POST', '/auth/register', { name: 'Ali', email: 'ali@test.com', password: 'secret1' });
    assert.equal(r.status, 201);
    const custToken = r.data.token;
    r = await call('POST', '/auth/register', { name: 'Ali', email: 'ali@test.com', password: 'secret1' });
    assert.equal(r.status, 409);

    r = await call('POST', '/auth/login', { email: 'admin@shop.com', password: 'Admin@12345' });
    assert.equal(r.status, 200);
    const adminToken = r.data.token;
    assert.equal(r.data.user.role, 'admin');

    r = await call('POST', '/auth/login', { email: 'admin@shop.com', password: 'wrong' });
    assert.equal(r.status, 401);

    // customer cannot use admin routes
    r = await call('POST', '/products', { title: 'X', price: 1 }, custToken);
    assert.equal(r.status, 403);

    // order: server-side pricing, stock decrement
    const before = prod.stock;
    r = await call('POST', '/orders', {
      customer_name: 'Ali', email: 'ali@test.com', address: 'West Bay', city: 'Doha',
      items: [{ product_id: prod.id, quantity: 2, price: 0.01 }],
    }, custToken);
    assert.equal(r.status, 201);
    assert.equal(r.data.order.subtotal, prod.price * 2, 'client price ignored');
    const orderId = r.data.order.id;
    assert.equal((await call('GET', `/products/${prod.slug}`)).data.product.stock, before - 2);

    // oversell blocked
    r = await call('POST', '/orders', {
      customer_name: 'A', email: 'a@a.com', address: 'x', city: 'y',
      items: [{ product_id: prod.id, quantity: 99999 }],
    });
    assert.equal(r.status, 400);

    r = await call('GET', '/orders/mine', null, custToken);
    assert.equal(r.data.items.length, 1);

    // admin status update + cancel restores stock
    r = await call('PATCH', `/orders/${orderId}/status`, { status: 'cancelled' }, adminToken);
    assert.equal(r.status, 200);
    assert.equal((await call('GET', `/products/${prod.slug}`)).data.product.stock, before);

    r = await call('GET', '/orders/admin/stats', null, adminToken);
    assert.equal(r.data.orders, 1);

    // product CRUD
    r = await call('POST', '/products', { title: 'New Thing', price: 10, stock: 5, category_id: 1 }, adminToken);
    assert.equal(r.status, 201);
    const pid = r.data.product.id;
    r = await call('PUT', `/products/${pid}`, { price: 12 }, adminToken);
    assert.equal(r.data.product.price, 12);
    r = await call('DELETE', `/products/${pid}`, null, adminToken);
    assert.equal(r.status, 200);

    console.log('All backend tests passed ✔');
    server.close();
    process.exit(0);
  } catch (e) {
    console.error('TEST FAILED:', e);
    process.exit(1);
  }
});
