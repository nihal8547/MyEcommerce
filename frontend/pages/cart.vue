<script setup lang="ts">
const cart = useCart()
const { money, config } = useShop()
const { assetUrl } = useApi()

const threshold = computed(() => Number(config.value?.freeShippingOver) || 200)
const shippingFlat = computed(() => Number(config.value?.shippingFlat) || 15)
const isFreeShipping = computed(() => threshold.value && cart.subtotal.value >= threshold.value)
const shipping = computed(() => (isFreeShipping.value ? 0 : shippingFlat.value))
const remaining = computed(() => Math.max(0, threshold.value - cart.subtotal.value))
const progress = computed(() => Math.min(100, Math.round((cart.subtotal.value / threshold.value) * 100)))
</script>

<template>
  <div>
    <div class="mb" style="margin-bottom:20px">
      <span class="muted" style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">Review</span>
      <h1 style="font-size:1.45rem;margin:2px 0 0;font-weight:800;letter-spacing:-0.02em">Your Toy Cart 🧸</h1>
    </div>

    <div v-if="!cart.items.value.length" class="empty" style="padding:40px 16px">
      <p style="font-size:1rem;margin-bottom:14px">Your toy cart is currently empty.</p>
      <NuxtLink to="/products" class="btn sm">Discover Toys →</NuxtLink>
    </div>

    <div v-else class="two-col">
      <!-- Items Column -->
      <div>
        <!-- Shipping Tracker -->
        <div class="shipping-bar" v-if="threshold">
          <div v-if="remaining > 0" class="row between" style="font-weight:500">
            <span>Add <strong>{{ money(remaining) }}</strong> more for Complimentary Delivery</span>
            <span style="font-weight:700">{{ progress }}%</span>
          </div>
          <div v-else style="color:var(--ok);font-weight:700">
            ✓ You have unlocked Complimentary Express Delivery!
          </div>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
          </div>
        </div>

        <div class="card" style="padding:16px 24px">
          <div v-for="i in cart.items.value" :key="i.product_id" class="line">
            <img :src="assetUrl(i.image)" :alt="i.title" />
            <div>
              <NuxtLink :to="`/products/${i.slug}`" style="font-weight:600;font-size:1rem;color:var(--ink)">
                {{ i.title }}
              </NuxtLink>
              <div class="muted" style="font-size:0.9rem;margin-top:2px">{{ money(i.price) }} each</div>
              <div class="qty" style="margin-top:10px">
                <button @click="cart.setQty(i.product_id, i.quantity - 1)" aria-label="Decrease">−</button>
                <span>{{ i.quantity }}</span>
                <button @click="cart.setQty(i.product_id, i.quantity + 1)" aria-label="Increase">+</button>
              </div>
            </div>
            <div style="text-align:right">
              <div class="price" style="font-size:1.1rem">{{ money(i.price * i.quantity) }}</div>
              <button class="btn sm outline" style="margin-top:10px" @click="cart.remove(i.product_id)">Remove</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Column -->
      <div class="card">
        <h2>Order Summary</h2>
        <div class="sum-row">
          <span>Subtotal</span>
          <span>{{ money(cart.subtotal.value) }}</span>
        </div>
        <div class="sum-row">
          <span>Delivery</span>
          <span>{{ shipping ? money(shipping) : 'Complimentary' }}</span>
        </div>
        <div class="sum-row total">
          <span>Total Due</span>
          <span>{{ money(cart.subtotal.value + shipping) }}</span>
        </div>

        <NuxtLink to="/checkout" class="btn block lg mt">
          Proceed to Checkout →
        </NuxtLink>
        
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line-subtle);font-size:0.8rem;color:var(--muted);display:flex;flex-direction:column;gap:8px">
          <div>✓ Cash on Delivery & Card Accepted</div>
          <div>✓ Dispatched within 24 hours</div>
          <div>✓ 14-day hassle-free return guarantee</div>
        </div>
      </div>
    </div>
  </div>
</template>
