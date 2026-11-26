# MyShop – Full-stack E-commerce (Nuxt 3 + Node.js + SQLite)

A Shopify-style online store for selling products.

| Layer     | Tech                                                       |
|-----------|------------------------------------------------------------|
| Frontend  | Nuxt 3 (Vue 3, SSR), plain CSS                              |
| Backend   | Node.js + Express REST API                                  |
| Database  | SQLite (`better-sqlite3`) – file DB, zero setup             |
| Auth      | JWT + bcrypt, roles: `customer` / `admin`                   |

## Features
**Storefront:** home page with a banner slider, product images,  product listing (search, category filter, sort, pagination), product page, cart drawer + cart page (saved in browser), guest or logged-in checkout (Cash on Delivery), order confirmation, register/login, order history.

**Admin (`/admin`):** dashboard (revenue, orders, low stock), product CRUD with image upload, banner manager (slider on the home page), categories, order management (status updates; cancelling returns stock).

**Backend safety:** prices always read from DB (client can't change them), stock check + decrement in a DB transaction, hashed passwords, role-protected admin routes, helmet, CORS, upload type/size limits.

## Run locally (2 terminals)

```bash
# 1) API
cd server
cp .env.example .env        # edit JWT_SECRET, admin password, currency, shipping
npm install
npm run dev                 # http://localhost:4000  (auto-creates DB + admin + sample products)

# 2) Website
cd frontend
npm install
npm run dev                 # http://localhost:3000
```

**Admin login:** `admin@shop.com` / `Admin@12345` (change in `server/.env` BEFORE first run).

Run backend tests: `cd server && npm test`

## Images & banners
- Sample product images and banners are real files in `server/public/assets/` (served at `/assets/...`); regenerate with `node server/scripts/generate-images.js`.
- Replace any of them from **Admin → Products** (product image) or **Admin → Banners** (upload, title, button text and link, order, show/hide). Recommended banner size: 1600 × 600 px, keep the left side clear for the text.
- Uploaded images are stored in `server/uploads/` (a Docker volume in `docker-compose.yml`).

## Configuration
- `server/.env` – `CURRENCY` (default QAR), `SHIPPING_FLAT`, `FREE_SHIPPING_OVER`, `TAX_RATE`, `CLIENT_URL` (allowed website origin).
- `frontend/nuxt.config.ts` – `storeName`, `apiBase`. In production set `NUXT_PUBLIC_API_BASE=https://api.yourdomain.com`.

## Deploy
- API: any Node host (VPS, Render, Railway). Persist `server/data/` and `server/uploads/` (volumes). Set `JWT_SECRET`, `CLIENT_URL`.
- Website: `cd frontend && npm run build && node .output/server/index.mjs`.

## API overview
`POST /api/auth/register|login` · `GET /api/auth/me` · `GET /api/products?q=&category=&sort=&page=` · `GET /api/products/:slug` · `POST/PUT/DELETE /api/products` (admin) · `GET/POST/DELETE /api/categories` · `POST /api/orders` · `GET /api/orders/mine` · `GET /api/orders/admin/all|stats` · `PATCH /api/orders/:id/status` · `POST /api/upload` (admin)

## Next upgrades
Online payments (Stripe / Qatar gateways such as MyFatoorah or Skipcash), email/WhatsApp order notifications, product variants (size/color), discount coupons, Arabic/RTL support, PostgreSQL for larger scale.
