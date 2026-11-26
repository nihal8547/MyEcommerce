<script setup lang="ts">
const { api } = useApi()
const { data: featured } = await useAsyncData('featured', () => api('/products?featured=1&limit=8'))
const { data: cats } = await useAsyncData('cats', () => api('/categories'))
const { data: latest } = await useAsyncData('latest', () => api('/products?limit=4'))
const { data: banners } = await useAsyncData('banners', () => api('/banners'))
</script>

<template>
  <div>
    <BannerSlider v-if="banners?.items.length" :banners="banners.items" />
    <section v-else class="hero">
      <h1>Everything you love, delivered fast.</h1>
      <p>Discover electronics, fashion, home and beauty essentials at great prices.</p>
      <NuxtLink to="/products" class="btn">Shop now →</NuxtLink>
    </section>

    <h2>Shop by category</h2>
    <div class="chips mb">
      <NuxtLink v-for="c in cats?.items" :key="c.id" :to="`/products?category=${c.slug}`" class="chip">
        {{ c.name }} ({{ c.product_count }})
      </NuxtLink>
    </div>

    <h2 class="mt">Featured products</h2>
    <div class="grid">
      <ProductCard v-for="p in featured?.items" :key="p.id" :product="p" />
    </div>

    <h2 class="mt" style="margin-top:48px">New arrivals</h2>
    <div class="grid">
      <ProductCard v-for="p in latest?.items" :key="p.id" :product="p" />
    </div>
  </div>
</template>
