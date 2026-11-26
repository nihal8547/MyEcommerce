<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { money } = useShop()

const { data: s, refresh } = await useAsyncData('admin-stats', () => api('/orders/admin/stats'))

const updatingStock = ref<number | null>(null)
async function quickRestock(p: any, add: number) {
  updatingStock.value = p.id
  try {
    const newStock = Math.max(0, (p.stock || 0) + add)
    await api(`/products/${p.id}/stock`, { method: 'PATCH', body: { stock: newStock } })
    await refresh()
  } catch (e) {
    alert('Failed to update stock')
  } finally {
    updatingStock.value = null
  }
}

async function setStatus(o: any, status: string) {
  try {
    await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status } })
    await refresh()
  } catch (e) {
    alert('Failed to update order status')
  }
}
</script>

<template>
  <div v-if="s" class="dash-container">
    <!-- Header -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="dash-subtitle">STORE OVERVIEW</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">ToyBox Management Console</h1>
        <p class="muted" style="margin-top:4px">Monitor sales, inventory levels, and frontend store configuration.</p>
      </div>

      <div class="row" style="gap:10px;margin-top:12px">
        <NuxtLink to="/admin/products" class="btn sm">+ Add Toy</NuxtLink>
        <NuxtLink to="/admin/banners" class="btn sm outline">🖼 Edit Banners</NuxtLink>
        <NuxtLink to="/admin/settings" class="btn sm outline">⚙️ Store Settings</NuxtLink>
      </div>
    </div>

    <!-- Quick Stats Cards Grid -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon-wrap" style="background:#dbeafe;color:#2563eb">💰</div>
        <div class="stat-meta">
          <div class="stat-label">Total Revenue</div>
          <div class="stat-value">{{ money(s.revenue) }}</div>
          <div class="stat-foot">Cash & Card on Delivery</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap" style="background:#fef3c7;color:#d97706">🛍️</div>
        <div class="stat-meta">
          <div class="stat-label">Total Orders</div>
          <div class="stat-value">{{ s.orders }}</div>
          <div class="stat-foot">All customer checkouts</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap" style="background:#fee2e2;color:#dc2626">⏳</div>
        <div class="stat-meta">
          <div class="stat-label">Pending Delivery</div>
          <div class="stat-value" style="color:#dc2626">{{ s.pending }}</div>
          <div class="stat-foot">Awaiting dispatch</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap" style="background:#e0e7ff;color:#4f46e5">📦</div>
        <div class="stat-meta">
          <div class="stat-label">Active Toys</div>
          <div class="stat-value">{{ s.products }}</div>
          <div class="stat-foot">Live in storefront catalog</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon-wrap" style="background:#f3e8ff;color:#7c3aed">👥</div>
        <div class="stat-meta">
          <div class="stat-label">Registered Customers</div>
          <div class="stat-value">{{ s.customers }}</div>
          <div class="stat-foot">ToyBox VIP members</div>
        </div>
      </div>
    </div>

    <!-- Frontend Quick Control Panel -->
    <div class="card mb" style="padding:24px;border-left:4px solid #f59e0b;background:#fff">
      <div class="row between wrap">
        <div>
          <h3 style="margin:0 0 4px">🎨 Manage Storefront Content</h3>
          <p class="muted" style="margin:0;font-size:0.9rem">Easily update the banners, announcement bar, and catalog visible to customers.</p>
        </div>
        <div class="row" style="gap:12px;margin-top:8px">
          <NuxtLink to="/admin/banners" class="btn sm">Change Hero Slides</NuxtLink>
          <NuxtLink to="/admin/products" class="btn sm outline">Organize Catalog</NuxtLink>
          <NuxtLink to="/admin/categories" class="btn sm outline">Manage Categories</NuxtLink>
          <NuxtLink to="/" target="_blank" class="btn sm outline" style="border-color:#cbd5e1">↗ Preview Store</NuxtLink>
        </div>
      </div>
    </div>

    <!-- 2-Column Split: Recent Orders & Low Stock -->
    <div class="grid2">
      <!-- Recent Orders Column -->
      <div class="card" style="padding:24px;background:#fff">
        <div class="row between mb">
          <h2 style="font-size:1.25rem;margin:0">Recent Orders</h2>
          <NuxtLink to="/admin/orders" style="font-size:0.85rem;font-weight:600;color:var(--ink)">View All Orders →</NuxtLink>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="o in s.recent" :key="o.id">
                <td><strong>#{{ o.id }}</strong></td>
                <td>
                  <div>{{ o.customer_name }}</div>
                  <div class="muted" style="font-size:0.75rem">{{ o.city || 'Doha' }}</div>
                </td>
                <td><strong>{{ money(o.total) }}</strong></td>
                <td>
                  <select
                    :value="o.status"
                    class="order-status-select"
                    :class="`status-${o.status}`"
                    @change="setStatus(o, ($event.target as HTMLSelectElement).value)"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
              <tr v-if="!s.recent?.length">
                <td colspan="4" class="muted" style="text-align:center;padding:24px">No orders yet. Place a test order in the storefront!</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Low Stock Column -->
      <div class="card" style="padding:24px;background:#fff">
        <div class="row between mb">
          <div>
            <h2 style="font-size:1.25rem;margin:0">Low Stock Alert</h2>
            <div class="muted" style="font-size:0.8rem">Toys with 5 or fewer items remaining</div>
          </div>
          <NuxtLink to="/admin/products" style="font-size:0.85rem;font-weight:600;color:var(--ink)">Manage Inventory →</NuxtLink>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Toy</th>
                <th>Units Left</th>
                <th style="text-align:right">Quick Restock</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in s.lowStock" :key="p.id">
                <td>
                  <strong>{{ p.title }}</strong>
                  <div class="muted" style="font-size:0.75rem">{{ money(p.price) }}</div>
                </td>
                <td>
                  <span class="stock-badge" :class="p.stock <= 2 ? 'stock-critical' : 'stock-low'">
                    {{ p.stock }} in stock
                  </span>
                </td>
                <td style="text-align:right">
                  <button
                    class="btn sm outline"
                    style="padding:4px 10px;font-size:0.75rem"
                    :disabled="updatingStock === p.id"
                    @click="quickRestock(p, 10)"
                  >
                    +10 Units
                  </button>
                </td>
              </tr>
              <tr v-if="!s.lowStock?.length">
                <td colspan="3" class="muted" style="text-align:center;padding:24px">
                  🎉 All inventory levels are healthy!
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dash-container {
  max-width: 1280px;
}
.dash-subtitle {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #64748b;
}

/* Stats grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.stat-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}
.stat-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  flex-shrink: 0;
}
.stat-meta {
  flex: 1;
}
.stat-label {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  margin-bottom: 4px;
}
.stat-value {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}
.stat-foot {
  font-size: 0.72rem;
  color: #94a3b8;
  margin-top: 4px;
}

/* Table styling */
.order-status-select {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #fff;
}
.order-status-select.status-pending { background: #fef3c7; color: #b45309; border-color: #fde68a; }
.order-status-select.status-processing { background: #e0e7ff; color: #4338ca; border-color: #c7d2fe; }
.order-status-select.status-shipped { background: #dbeafe; color: #1d4ed8; border-color: #bfdbfe; }
.order-status-select.status-delivered { background: #dcfce7; color: #15803d; border-color: #bbf7d0; }
.order-status-select.status-cancelled { background: #fee2e2; color: #b91c1c; border-color: #fecaca; }

.stock-badge {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
}
.stock-critical {
  background: #fee2e2;
  color: #dc2626;
}
.stock-low {
  background: #fef3c7;
  color: #d97706;
}
</style>
