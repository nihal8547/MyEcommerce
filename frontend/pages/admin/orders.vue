<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api, assetUrl } = useApi()
const { money } = useShop()

const filter = ref('')
const search = ref('')

const { data, refresh } = await useAsyncData(
  'admin-orders',
  () => api('/orders/admin/all' + (filter.value ? `?status=${filter.value}` : '')),
  { watch: [filter] }
)

const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const open = ref<number | null>(null)

const filteredOrders = computed(() => {
  let list = data.value?.items || []
  if (search.value.trim()) {
    const s = search.value.toLowerCase().trim()
    list = list.filter((o: any) =>
      String(o.id).includes(s) ||
      (o.customer_name && o.customer_name.toLowerCase().includes(s)) ||
      (o.email && o.email.toLowerCase().includes(s)) ||
      (o.phone && o.phone.toLowerCase().includes(s))
    )
  }
  return list
})

const fmt = (d: string) => {
  try {
    return new Date(d + 'Z').toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return d
  }
}

async function setStatus(o: any, status: string) {
  try {
    await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status } })
    await refresh()
  } catch (e) {
    alert('Failed to update status')
  }
}
</script>

<template>
  <div>
    <!-- Top Header -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="page-subtitle">SALES & DISPATCH</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">Customer Orders</h1>
        <p class="muted" style="margin-top:4px">
          Manage fulfillment status, view Qatar delivery addresses, and customer notes.
        </p>
      </div>

      <button class="btn sm outline" @click="refresh">
        ↻ Refresh Orders
      </button>
    </div>

    <!-- Filters & Search Bar -->
    <div class="card mb" style="padding:16px 20px;background:#fff">
      <div class="row wrap" style="gap:16px;align-items:center">
        <!-- Search bar -->
        <div style="flex:1;min-width:240px;position:relative">
          <input
            v-model="search"
            placeholder="Search by order ID, customer name, phone, or email..."
            style="padding-left:36px;height:40px;width:100%"
          />
          <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94a3b8">🔍</span>
        </div>

        <!-- Status Filter Pills -->
        <div class="status-pills">
          <button
            class="status-pill"
            :class="{ active: !filter }"
            @click="filter = ''"
          >
            All
          </button>
          <button
            v-for="s in statuses"
            :key="s"
            class="status-pill"
            :class="[{ active: filter === s }, `pill-${s}`]"
            @click="filter = s"
          >
            {{ s.charAt(0).toUpperCase() + s.slice(1) }}
          </button>
        </div>
      </div>
    </div>

    <!-- Orders Table -->
    <div class="card" style="padding:0;background:#fff;overflow:hidden">
      <div class="table-wrap">
        <table class="orders-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Date & Time</th>
              <th>Customer</th>
              <th>Payment</th>
              <th>Total Amount</th>
              <th style="text-align:center">Order Status</th>
              <th style="text-align:right">Details</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="o in filteredOrders" :key="o.id">
              <tr :class="{ 'row-expanded': open === o.id }">
                <td>
                  <strong style="color:#0f172a;font-size:0.95rem">#{{ o.id }}</strong>
                </td>
                <td style="font-size:0.82rem;color:#64748b">
                  {{ fmt(o.created_at) }}
                </td>
                <td>
                  <div style="font-weight:700;color:#0f172a">{{ o.customer_name }}</div>
                  <div class="muted" style="font-size:0.75rem">{{ o.phone || o.email }}</div>
                </td>
                <td>
                  <span class="payment-badge">
                    COD · {{ o.payment_status || 'Pending' }}
                  </span>
                </td>
                <td>
                  <strong style="font-size:1rem;color:#0f172a">{{ money(o.total) }}</strong>
                </td>
                <td style="text-align:center">
                  <select
                    :value="o.status"
                    class="order-select"
                    :class="`status-${o.status}`"
                    @change="setStatus(o, ($event.target as HTMLSelectElement).value)"
                  >
                    <option v-for="s in statuses" :key="s" :value="s">
                      {{ s.charAt(0).toUpperCase() + s.slice(1) }}
                    </option>
                  </select>
                </td>
                <td style="text-align:right">
                  <button
                    class="btn sm outline"
                    style="padding:4px 10px"
                    @click="open = open === o.id ? null : o.id"
                  >
                    {{ open === o.id ? 'Hide ▲' : 'Items ▼' }}
                  </button>
                </td>
              </tr>

              <!-- Expanded Details Row -->
              <tr v-if="open === o.id" class="details-row">
                <td colspan="7">
                  <div class="order-detail-card">
                    <div class="grid2" style="margin-bottom:16px">
                      <!-- Shipping Address -->
                      <div>
                        <h4 style="margin:0 0 6px;font-size:0.9rem">📍 Qatar Delivery Destination</h4>
                        <div style="font-size:0.85rem;line-height:1.6;color:#334155">
                          <strong>Address:</strong> {{ o.address }}, {{ o.city }}<br />
                          <strong>Country:</strong> {{ o.country || 'Qatar' }}<br />
                          <strong>Phone:</strong> {{ o.phone || 'No phone provided' }}<br />
                          <strong>Email:</strong> {{ o.email }}
                        </div>
                        <div v-if="o.notes" class="delivery-notes">
                          <strong>Delivery Instructions:</strong> {{ o.notes }}
                        </div>
                      </div>

                      <!-- Order Summary Breakdown -->
                      <div class="summary-box">
                        <h4 style="margin:0 0 6px;font-size:0.9rem">Order Financials</h4>
                        <div class="row between" style="font-size:0.85rem;padding:3px 0">
                          <span class="muted">Subtotal:</span>
                          <span>{{ money(o.subtotal) }}</span>
                        </div>
                        <div class="row between" style="font-size:0.85rem;padding:3px 0">
                          <span class="muted">Shipping Fee:</span>
                          <span>{{ o.shipping > 0 ? money(o.shipping) : 'FREE' }}</span>
                        </div>
                        <div class="row between" style="font-size:0.95rem;font-weight:800;border-top:1px solid #cbd5e1;padding-top:6px;margin-top:4px">
                          <span>Grand Total:</span>
                          <span style="color:#0f172a">{{ money(o.total) }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Ordered Items List -->
                    <h4 style="margin:0 0 8px;font-size:0.9rem">Purchased Toys ({{ o.items?.length || 0 }})</h4>
                    <div class="items-list">
                      <div v-for="it in o.items" :key="it.id" class="item-row">
                        <img v-if="it.image" :src="assetUrl(it.image)" class="item-thumb" />
                        <div style="flex:1">
                          <div style="font-weight:700;font-size:0.88rem">{{ it.title }}</div>
                          <div class="muted" style="font-size:0.75rem">Item ID: {{ it.product_id }}</div>
                        </div>
                        <div style="font-size:0.85rem;color:#64748b;margin-right:16px">
                          Qty: <strong>{{ it.quantity }}</strong>
                        </div>
                        <div style="font-weight:700;font-size:0.95rem;color:#0f172a">
                          {{ money(it.price * it.quantity) }}
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </template>

            <tr v-if="!filteredOrders.length">
              <td colspan="7" class="muted" style="text-align:center;padding:48px">
                No orders match your filter.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-subtitle {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #64748b;
}

.status-pills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.status-pill {
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  transition: all 0.15s;
}
.status-pill:hover {
  background: #f1f5f9;
}
.status-pill.active {
  background: #0f172a;
  color: #fff;
  border-color: #0f172a;
}

.orders-table th {
  background: #f8fafc;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  padding: 12px 16px;
}
.orders-table td {
  padding: 12px 16px;
  vertical-align: middle;
  border-bottom: 1px solid #f1f5f9;
}

.payment-badge {
  display: inline-block;
  padding: 3px 8px;
  background: #f1f5f9;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
}

.order-select {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  background: #fff;
}
.order-select.status-pending { background: #fef3c7; color: #b45309; border-color: #fde68a; }
.order-select.status-processing { background: #e0e7ff; color: #4338ca; border-color: #c7d2fe; }
.order-select.status-shipped { background: #dbeafe; color: #1d4ed8; border-color: #bfdbfe; }
.order-select.status-delivered { background: #dcfce7; color: #15803d; border-color: #bbf7d0; }
.order-select.status-cancelled { background: #fee2e2; color: #b91c1c; border-color: #fecaca; }

.details-row td {
  background: #f8fafc;
  padding: 20px 24px;
}
.order-detail-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 20px;
}

.delivery-notes {
  margin-top: 8px;
  padding: 8px 12px;
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 6px;
  font-size: 0.82rem;
  color: #92400e;
}

.summary-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 14px;
}

.items-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.item-row {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: 6px;
  border: 1px solid #f1f5f9;
}
.item-thumb {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
  margin-right: 12px;
  border: 1px solid #cbd5e1;
}
</style>
