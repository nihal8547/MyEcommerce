<script setup lang="ts">
const cart = useCart()
const { money, config } = useShop()
const { assetUrl } = useApi()

const threshold = computed(() => Number(config.value?.freeShippingOver) || 200)
const remaining = computed(() => Math.max(0, threshold.value - cart.subtotal.value))
const progress = computed(() => Math.min(100, Math.round((cart.subtotal.value / threshold.value) * 100)))
</script>

<template>
  <template v-if="cart.open.value">
    <div class="drawer-bg" @click="cart.open.value = false" />
    <aside class="drawer compact-drawer">
      <!-- Drawer Header -->
      <div class="row between" style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--line-subtle)">
        <h2 style="margin:0;font-size:1.05rem;font-weight:700;letter-spacing:-0.01em">
          Your Toy Cart 🧸 <span class="muted" style="font-size:0.85rem;font-weight:600">({{ cart.count.value }})</span>
        </h2>
        <button class="icon-btn sm" @click="cart.open.value = false" aria-label="Close" style="width:28px;height:28px;font-size:0.9rem">✕</button>
      </div>

      <!-- Free Shipping Tracker -->
      <div class="shipping-bar" v-if="threshold" style="padding:10px 12px;margin-bottom:14px;border-radius:8px">
        <div v-if="remaining > 0" class="row between" style="font-weight:500;font-size:0.78rem">
          <span>Add <strong>{{ money(remaining) }}</strong> for Free Delivery</span>
          <span style="font-weight:700">{{ progress }}%</span>
        </div>
        <div v-else style="color:var(--ok);font-weight:700;font-size:0.8rem">
          ✓ Complimentary Express Delivery Unlocked!
        </div>
        <div class="progress-track" style="height:5px;margin-top:6px">
          <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
        </div>
      </div>

      <!-- Items List -->
      <div class="items">
        <div v-if="!cart.items.value.length" class="empty" style="padding:32px 12px">
          <p style="font-size:0.95rem;margin-bottom:12px">Your toy cart is empty.</p>
          <NuxtLink to="/products" class="btn sm" @click="cart.open.value = false">Discover Toys</NuxtLink>
        </div>
        <div v-for="i in cart.items.value" :key="i.product_id" class="line compact-line">
          <img :src="assetUrl(i.image)" :alt="i.title" class="line-thumb" />
          <div style="flex:1;min-width:0">
            <NuxtLink
              :to="`/products/${i.slug}`"
              style="font-weight:600;font-size:0.88rem;color:var(--ink);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"
              @click="cart.open.value = false"
            >
              {{ i.title }}
            </NuxtLink>
            <div class="muted" style="font-size:0.8rem;margin-top:2px">{{ money(i.price) }}</div>
            <div class="qty compact-qty" style="margin-top:6px">
              <button @click="cart.setQty(i.product_id, i.quantity - 1)" aria-label="Decrease">−</button>
              <span>{{ i.quantity }}</span>
              <button @click="cart.setQty(i.product_id, i.quantity + 1)" aria-label="Increase">+</button>
            </div>
          </div>
          <button class="icon-btn sm" @click="cart.remove(i.product_id)" title="Remove item" style="color:var(--muted);font-size:0.85rem">🗑</button>
        </div>
      </div>

      <!-- Footer / Totals -->
      <div v-if="cart.items.value.length" style="border-top:1px solid var(--line);padding-top:14px;margin-top:auto">
        <div class="sum-row" style="padding:4px 0;font-size:0.85rem">
          <span>Subtotal</span>
          <span>{{ money(cart.subtotal.value) }}</span>
        </div>
        <div class="sum-row" style="padding:4px 0;font-size:0.85rem">
          <span>Shipping</span>
          <span>{{ remaining > 0 ? money(config.shippingFlat || 15) : 'Complimentary' }}</span>
        </div>
        <div class="sum-row total" style="padding:8px 0;font-size:1.05rem">
          <span>Total</span>
          <span>{{ money(cart.subtotal.value + (remaining > 0 ? (config.shippingFlat || 15) : 0)) }}</span>
        </div>
        <NuxtLink to="/checkout" class="btn block" style="padding:10px 16px;font-size:0.9rem;margin-top:8px" @click="cart.open.value = false">
          Proceed to Checkout →
        </NuxtLink>
        <NuxtLink to="/cart" class="btn outline block sm" style="margin-top:8px;font-size:0.8rem;padding:6px 12px" @click="cart.open.value = false">
          View Full Cart
        </NuxtLink>
      </div>
    </aside>
  </template>
</template>

<style scoped>
.compact-drawer {
  width: min(370px, 100%) !important;
  padding: 20px 18px !important;
}
.compact-line {
  grid-template-columns: 56px 1fr auto !important;
  gap: 12px !important;
  padding: 12px 0 !important;
}
.line-thumb {
  width: 56px !important;
  height: 56px !important;
  border-radius: 8px !important;
  object-fit: cover !important;
}
.compact-qty {
  height: 28px;
}
.compact-qty button {
  width: 26px !important;
  height: 26px !important;
  font-size: 0.9rem !important;
}
.compact-qty span {
  font-size: 0.8rem !important;
  min-width: 24px !important;
}
</style>
