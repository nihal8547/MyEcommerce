<script setup lang="ts">
const cart = useCart()
const { money } = useShop()
const { assetUrl } = useApi()
</script>

<template>
  <template v-if="cart.open.value">
    <div class="drawer-bg" @click="cart.open.value = false" />
    <aside class="drawer">
      <div class="row between mb">
        <h2 style="margin:0">Your cart ({{ cart.count.value }})</h2>
        <button class="icon-btn" @click="cart.open.value = false">✕</button>
      </div>
      <div class="items">
        <div v-if="!cart.items.value.length" class="empty">Your cart is empty.</div>
        <div v-for="i in cart.items.value" :key="i.product_id" class="line">
          <img :src="assetUrl(i.image)" :alt="i.title" />
          <div>
            <NuxtLink :to="`/products/${i.slug}`" style="font-weight:600">{{ i.title }}</NuxtLink>
            <div class="muted">{{ money(i.price) }}</div>
            <div class="qty" style="margin-top:6px">
              <button @click="cart.setQty(i.product_id, i.quantity - 1)">−</button>
              <span>{{ i.quantity }}</span>
              <button @click="cart.setQty(i.product_id, i.quantity + 1)">+</button>
            </div>
          </div>
          <button class="icon-btn" @click="cart.remove(i.product_id)">🗑</button>
        </div>
      </div>
      <div v-if="cart.items.value.length">
        <div class="sum-row total"><span>Subtotal</span><span>{{ money(cart.subtotal.value) }}</span></div>
        <NuxtLink to="/checkout" class="btn block mt">Checkout</NuxtLink>
        <NuxtLink to="/cart" class="btn outline block" style="margin-top:8px">View full cart</NuxtLink>
      </div>
    </aside>
  </template>
</template>
