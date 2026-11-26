<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { api } = useApi()
const { user, logout } = useAuth()
const { money } = useShop()
const { data, refresh } = await useAsyncData('my-orders', () => api('/orders/mine'))
const fmt = (d: string) => new Date(d + 'Z').toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
</script>

<template>
  <div style="max-width:880px;margin:0 auto">
    <div class="row between wrap mb" style="border-bottom:1px solid var(--line-subtle);padding-bottom:20px">
      <div>
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.14em;font-weight:700">Dashboard</span>
        <h1>My Account</h1>
        <p class="muted">{{ user?.name }} · {{ user?.email }}</p>
      </div>
      <button class="btn sm outline" @click="logout">Sign Out</button>
    </div>

    <h2 style="margin:32px 0 16px">Order History</h2>

    <div v-if="!data?.items.length" class="empty">
      <p style="font-size:1.1rem;margin-bottom:14px">You have not placed any orders yet.</p>
      <NuxtLink to="/products" class="btn sm">Start Shopping</NuxtLink>
    </div>

    <div v-for="o in data?.items" :key="o.id" class="card mb" style="padding:22px 28px">
      <div class="row between wrap" style="border-bottom:1px solid var(--line-subtle);padding-bottom:14px;margin-bottom:14px">
        <div>
          <strong style="font-size:1.05rem">Order #{{ o.id }}</strong>
          <span class="muted" style="margin-left:12px;font-size:0.85rem">{{ fmt(o.created_at) }}</span>
        </div>
        <div class="row" style="gap:14px">
          <span class="status" :class="o.status">{{ o.status }}</span>
          <strong style="font-size:1.1rem">{{ money(o.total) }}</strong>
        </div>
      </div>
      
      <div style="font-size:0.9rem;color:var(--ink-secondary)">
        <div v-for="it in o.items" :key="it.id" class="row between" style="padding:4px 0">
          <span>{{ it.title }} × {{ it.quantity }}</span>
          <span class="muted">{{ money(it.price * it.quantity) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
