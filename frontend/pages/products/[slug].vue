<script setup lang="ts">
const route = useRoute()
const { api, assetUrl } = useApi()
const { money } = useShop()
const cart = useCart()
const qty = ref(1)

const { data, error } = await useAsyncData(`p-${route.params.slug}`, () => api(`/products/${route.params.slug}`))
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })

const p = computed(() => data.value!.product)
useHead(() => ({ title: `${p.value.title} – MyShop` }))
const onSale = computed(() => p.value.compare_at_price > p.value.price)
</script>

<template>
  <div v-if="data">
    <p class="muted mb"><NuxtLink to="/products">Shop</NuxtLink> / {{ p.category_name }} / {{ p.title }}</p>
    <div class="detail">
      <div class="big"><img :src="assetUrl(p.image)" :alt="p.title" /></div>
      <div>
        <span class="muted">{{ p.category_name }}</span>
        <h1>{{ p.title }}</h1>
        <div class="price" style="font-size:1.6rem;margin:10px 0">
          {{ money(p.price) }} <span v-if="onSale" class="compare">{{ money(p.compare_at_price) }}</span>
        </div>
        <p style="white-space:pre-line;margin-bottom:20px">{{ p.description }}</p>
        <p v-if="p.stock <= 0" class="error">Out of stock</p>
        <p v-else-if="p.stock <= 5" class="muted mb">Only {{ p.stock }} left!</p>
        <div class="row" v-if="p.stock > 0">
          <div class="qty">
            <button @click="qty = Math.max(1, qty - 1)">−</button><span>{{ qty }}</span><button @click="qty = Math.min(p.stock, qty + 1)">+</button>
          </div>
          <button class="btn grow" @click="cart.add(p, qty)">Add to cart</button>
        </div>
      </div>
    </div>

    <template v-if="data.related.length">
      <h2 style="margin-top:56px">You may also like</h2>
      <div class="grid"><ProductCard v-for="r in data.related" :key="r.id" :product="r" /></div>
    </template>
  </div>
</template>
