<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { api } = useApi()
const { user } = useAuth()
const { money } = useShop()
const { data } = await useAsyncData('my-orders', () => api('/orders/mine'))
const fmt = (d: string) => new Date(d + 'Z').toLocaleDateString()
</script>

<template>
  <div>
    <h1>My account</h1>
    <p class="muted mb">{{ user?.name }} · {{ user?.email }}</p>
    <h2>Order history</h2>
    <div v-if="!data?.items.length" class="empty">You haven't placed any orders yet.</div>
    <div v-for="o in data?.items" :key="o.id" class="card mb">
      <div class="row between wrap">
        <strong>Order #{{ o.id }}</strong>
        <span class="muted">{{ fmt(o.created_at) }}</span>
        <span class="status" :class="o.status">{{ o.status }}</span>
        <strong>{{ money(o.total) }}</strong>
      </div>
      <ul style="margin:12px 0 0 18px">
        <li v-for="it in o.items" :key="it.id">{{ it.title }} × {{ it.quantity }}</li>
      </ul>
    </div>
  </div>
</template>
