<script setup lang="ts">
const { logout, user } = useAuth()
</script>

<template>
  <div class="admin">
    <aside class="sidebar">
      <div class="logo">Admin</div>
      <NuxtLink to="/admin">Dashboard</NuxtLink>
      <NuxtLink to="/admin/products">Products</NuxtLink>
      <NuxtLink to="/admin/categories">Categories</NuxtLink>
      <NuxtLink to="/admin/banners">Banners</NuxtLink>
      <NuxtLink to="/admin/orders">Orders</NuxtLink>
      <div style="flex:1" />
      <NuxtLink to="/">← View store</NuxtLink>
      <a href="#" @click.prevent="logout">Logout ({{ user?.name }})</a>
    </aside>
    <section class="admin-main"><slot /></section>
  </div>
</template>
