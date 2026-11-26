<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { money } = useShop()
const { data: s } = await useAsyncData('admin-stats', () => api('/orders/admin/stats'))
</script>

<template>
  <div v-if="s">
    <h1 class="mb">Dashboard</h1>
    <div class="stats">
      <div class="card stat"><div class="muted">Revenue</div><div class="n">{{ money(s.revenue) }}</div></div>
      <div class="card stat"><div class="muted">Orders</div><div class="n">{{ s.orders }}</div></div>
      <div class="card stat"><div class="muted">Pending orders</div><div class="n">{{ s.pending }}</div></div>
      <div class="card stat"><div class="muted">Products</div><div class="n">{{ s.products }}</div></div>
      <div class="card stat"><div class="muted">Customers</div><div class="n">{{ s.customers }}</div></div>
    </div>

    <div class="grid2">
      <div>
        <h2>Recent orders</h2>
        <div class="table-wrap"><table>
          <tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th></tr>
          <tr v-for="o in s.recent" :key="o.id">
            <td>{{ o.id }}</td><td>{{ o.customer_name }}</td><td>{{ money(o.total) }}</td>
            <td><span class="status" :class="o.status">{{ o.status }}</span></td>
          </tr>
          <tr v-if="!s.recent.length"><td colspan="4" class="muted">No orders yet</td></tr>
        </table></div>
      </div>
      <div>
        <h2>Low stock</h2>
        <div class="table-wrap"><table>
          <tr><th>Product</th><th>Stock</th></tr>
          <tr v-for="p in s.lowStock" :key="p.id"><td>{{ p.title }}</td><td>{{ p.stock }}</td></tr>
          <tr v-if="!s.lowStock.length"><td colspan="2" class="muted">All good</td></tr>
        </table></div>
      </div>
    </div>
  </div>
</template>
