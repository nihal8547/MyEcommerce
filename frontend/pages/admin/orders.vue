<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { money } = useShop()
const filter = ref('')
const { data, refresh } = await useAsyncData('admin-orders', () => api('/orders/admin/all' + (filter.value ? `?status=${filter.value}` : '')), { watch: [filter] })
const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const open = ref<number | null>(null)
const fmt = (d: string) => new Date(d + 'Z').toLocaleString()

async function setStatus(o: any, status: string) {
  await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status } }); await refresh()
}
</script>

<template>
  <div>
    <div class="row between mb">
      <h1>Orders</h1>
      <select v-model="filter" style="width:auto"><option value="">All statuses</option><option v-for="s in statuses" :key="s">{{ s }}</option></select>
    </div>
    <div v-if="!data?.items.length" class="empty">No orders.</div>
    <div class="table-wrap" v-else><table>
      <tr><th>#</th><th>Date</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr>
      <template v-for="o in data.items" :key="o.id">
        <tr>
          <td>{{ o.id }}</td><td>{{ fmt(o.created_at) }}</td>
          <td>{{ o.customer_name }}<div class="muted">{{ o.email }}</div></td>
          <td>{{ money(o.total) }}</td><td>COD · {{ o.payment_status }}</td>
          <td><select :value="o.status" style="width:auto" @change="setStatus(o, ($event.target as HTMLSelectElement).value)"><option v-for="s in statuses" :key="s">{{ s }}</option></select></td>
          <td><button class="btn sm outline" @click="open = open === o.id ? null : o.id">{{ open === o.id ? 'Hide' : 'Details' }}</button></td>
        </tr>
        <tr v-if="open === o.id">
          <td colspan="7" style="background:#f8fafc">
            <strong>Ship to:</strong> {{ o.address }}, {{ o.city }}, {{ o.country }} · {{ o.phone || 'no phone' }}
            <div v-if="o.notes"><strong>Notes:</strong> {{ o.notes }}</div>
            <ul style="margin:8px 0 0 18px"><li v-for="it in o.items" :key="it.id">{{ it.title }} × {{ it.quantity }} — {{ money(it.price * it.quantity) }}</li></ul>
          </td>
        </tr>
      </template>
    </table></div>
  </div>
</template>
