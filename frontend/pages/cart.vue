<script setup lang="ts">
const cart = useCart()
const { money, config } = useShop()
const { assetUrl } = useApi()
const shipping = computed(() => (config.value.freeShippingOver && cart.subtotal.value >= config.value.freeShippingOver ? 0 : config.value.shippingFlat))
</script>

<template>
  <div>
    <h1 class="mb">Shopping cart</h1>
    <div v-if="!cart.items.value.length" class="empty">
      <p>Your cart is empty.</p>
      <NuxtLink to="/products" class="btn mt">Continue shopping</NuxtLink>
    </div>
    <div v-else class="two-col">
      <div class="card">
        <div v-for="i in cart.items.value" :key="i.product_id" class="line">
          <img :src="assetUrl(i.image)" :alt="i.title" />
          <div>
            <NuxtLink :to="`/products/${i.slug}`" style="font-weight:600">{{ i.title }}</NuxtLink>
            <div class="muted">{{ money(i.price) }}</div>
            <div class="qty" style="margin-top:6px">
              <button @click="cart.setQty(i.product_id, i.quantity - 1)">−</button><span>{{ i.quantity }}</span><button @click="cart.setQty(i.product_id, i.quantity + 1)">+</button>
            </div>
          </div>
          <div style="text-align:right">
            <div class="price">{{ money(i.price * i.quantity) }}</div>
            <button class="btn sm outline" style="margin-top:8px" @click="cart.remove(i.product_id)">Remove</button>
          </div>
        </div>
      </div>
      <div class="card">
        <h2>Order summary</h2>
        <div class="sum-row"><span>Subtotal</span><span>{{ money(cart.subtotal.value) }}</span></div>
        <div class="sum-row"><span>Shipping</span><span>{{ shipping ? money(shipping) : 'Free' }}</span></div>
        <div class="sum-row total"><span>Total</span><span>{{ money(cart.subtotal.value + shipping) }}</span></div>
        <NuxtLink to="/checkout" class="btn block mt">Proceed to checkout</NuxtLink>
      </div>
    </div>
  </div>
</template>
