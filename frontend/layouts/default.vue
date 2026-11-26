<script setup lang="ts">
const { user, isAdmin, logout } = useAuth()
const cart = useCart()
const { config, money } = useShop()
const { public: cfg } = useRuntimeConfig()
const q = ref('')
const route = useRoute()
watch(() => route.fullPath, () => { cart.open.value = false })

function search() { navigateTo({ path: '/products', query: q.value ? { q: q.value } : {} }) }
</script>

<template>
  <div>
    <div class="topbar" v-if="config.freeShippingOver">
      Free delivery on orders over {{ money(config.freeShippingOver) }}
    </div>
    <header class="header">
      <div class="container">
        <NuxtLink to="/" class="logo">{{ cfg.storeName }}</NuxtLink>
        <nav class="nav">
          <NuxtLink to="/">Home</NuxtLink>
          <NuxtLink to="/products">Shop</NuxtLink>
        </nav>
        <form class="search" @submit.prevent="search">
          <input v-model="q" placeholder="Search products…" />
        </form>
        <div class="row" style="margin-left:auto">
          <template v-if="user">
            <NuxtLink v-if="isAdmin" to="/admin" class="icon-btn">Admin</NuxtLink>
            <NuxtLink to="/account" class="icon-btn">{{ user.name.split(' ')[0] }}</NuxtLink>
            <button class="icon-btn" @click="logout">Logout</button>
          </template>
          <NuxtLink v-else to="/login" class="icon-btn">Login</NuxtLink>
          <button class="icon-btn" @click="cart.open.value = true">
            🛒 Cart <span class="badge">{{ cart.count.value }}</span>
          </button>
        </div>
      </div>
    </header>

    <CartDrawer />
    <main class="container page"><slot /></main>

    <footer class="footer">
      <div class="container row between wrap">
        <div><div class="logo">{{ cfg.storeName }}</div><p>Quality products, delivered to your door.</p></div>
        <div>© {{ new Date().getFullYear() }} {{ cfg.storeName }}. All rights reserved.</div>
      </div>
    </footer>
  </div>
</template>
