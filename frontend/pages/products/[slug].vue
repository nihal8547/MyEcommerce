<script setup lang="ts">
const route = useRoute()
const { api, assetUrl } = useApi()
const { money, config } = useShop()
const cart = useCart()
const qty = ref(1)
const activeTab = ref('details')
const added = ref(false)

const { data, error } = await useAsyncData(`p-${route.params.slug}`, () => api(`/products/${route.params.slug}`))
if (error.value) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })

const p = computed(() => data.value!.product)
useHead(() => ({ title: `${p.value.title} – ToyBox Qatar` }))

const onSale = computed(() => p.value.compare_at_price && p.value.compare_at_price > p.value.price)
const discountPercent = computed(() => {
  if (!onSale.value) return 0
  return Math.round(((p.value.compare_at_price - p.value.price) / p.value.compare_at_price) * 100)
})

function addToCart() {
  if (p.value.stock <= 0) return
  cart.add(p.value, qty.value)
  added.value = true
  setTimeout(() => { added.value = false }, 2000)
}

async function buyNow() {
  if (p.value.stock <= 0) return
  cart.add(p.value, qty.value)
  await navigateTo('/checkout')
}
</script>

<template>
  <div v-if="data">
    <!-- Breadcrumb -->
    <nav class="muted mb" style="font-size:0.85rem;display:flex;align-items:center;gap:8px">
      <NuxtLink to="/">Home</NuxtLink>
      <span>/</span>
      <NuxtLink :to="`/products?category=${p.category_slug}`">{{ p.category_name }}</NuxtLink>
      <span>/</span>
      <span style="color:var(--ink);font-weight:600">{{ p.title }}</span>
    </nav>

    <!-- Product Hero Detail -->
    <div class="detail">
      <!-- Visual Gallery -->
      <div class="big">
        <img :src="assetUrl(p.image)" :alt="p.title" />
      </div>

      <!-- Information & Actions -->
      <div>
        <div class="row between wrap" style="margin-bottom:8px">
          <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">
            {{ p.category_name }}
          </span>
          <span v-if="p.age_range" class="tag age-pill" style="position:static;background:#0f172a;color:#fff;font-size:0.75rem">
            👶 Recommended: {{ p.age_range }}
          </span>
        </div>

        <h1 style="margin:6px 0 10px;font-size:clamp(1.4rem,2.2vw,1.85rem)">{{ p.title }}</h1>
        
        <div class="row" style="gap:8px;margin-bottom:12px">
          <span style="color:#f59e0b;font-size:0.9rem">★★★★★</span>
          <span style="font-size:0.82rem;font-weight:600">4.9 / 5.0 (Verified Parent Reviews)</span>
        </div>

        <div class="price" style="font-size:1.35rem;margin-bottom:14px;display:flex;align-items:baseline;gap:10px">
          <span>{{ money(p.price) }}</span>
          <span v-if="onSale" class="compare" style="font-size:0.95rem">{{ money(p.compare_at_price) }}</span>
          <span v-if="onSale" class="tag sale" style="position:static;font-size:0.72rem">-{{ discountPercent }}% OFF</span>
        </div>

        <p style="white-space:pre-line;line-height:1.6;color:var(--ink-secondary);margin-bottom:20px;font-size:0.92rem">
          {{ p.description }}
        </p>

        <!-- Stock Status -->
        <div v-if="p.stock <= 0" class="error">This toy is currently sold out. Check back soon!</div>
        <div v-else-if="p.stock <= 5" class="row" style="gap:8px;margin-bottom:16px;color:#d97706;font-size:0.9rem;font-weight:600">
          <span>●</span> Only {{ p.stock }} units left in stock!
        </div>
        <div v-else class="row" style="gap:8px;margin-bottom:16px;color:var(--ok);font-size:0.9rem;font-weight:600">
          <span>✓</span> In Stock and ready for immediate Doha dispatch
        </div>

        <!-- Add to Bag Controls -->
        <div v-if="p.stock > 0" style="display:flex;flex-direction:column;gap:12px;margin-bottom:32px">
          <div class="row" style="gap:14px">
            <div class="qty">
              <button @click="qty = Math.max(1, qty - 1)" aria-label="Decrease">−</button>
              <span>{{ qty }}</span>
              <button @click="qty = Math.min(p.stock, qty + 1)" aria-label="Increase">+</button>
            </div>
            <button class="btn grow" @click="addToCart">
              {{ added ? 'Added to Cart ✓' : 'Add to Cart' }}
            </button>
          </div>
          <button class="btn outline block" @click="buyNow">
            Buy Now with Cash on Delivery →
          </button>
        </div>

        <!-- Trust Badges Strip -->
        <div style="background:var(--bg-subtle);border:1px solid var(--line-subtle);border-radius:var(--radius);padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:16px;font-size:0.85rem">
          <div>
            <strong>🛡️ Certified Child Safe</strong>
            <p class="muted" style="margin-top:2px">BPA-free & non-toxic materials</p>
          </div>
          <div>
            <strong>💵 Cash on Delivery</strong>
            <p class="muted" style="margin-top:2px">Inspect toys upon delivery</p>
          </div>
          <div>
            <strong>⚡ Express Qatar Dispatch</strong>
            <p class="muted" style="margin-top:2px">1–2 business days delivery</p>
          </div>
          <div>
            <strong>🎁 Gift Ready Option</strong>
            <p class="muted" style="margin-top:2px">Free gift wrapping on request</p>
          </div>
        </div>

        <!-- Accordions -->
        <div class="accordion">
          <div class="accordion-item">
            <button class="accordion-header" @click="activeTab = activeTab === 'details' ? '' : 'details'">
              <span>Safety & Material Specifications</span>
              <span>{{ activeTab === 'details' ? '−' : '+' }}</span>
            </button>
            <div v-if="activeTab === 'details'" class="accordion-body">
              All materials conform strictly to European Standard EN71 and GCC Standardization Organization (GSO) safety regulations. Free from phthalates, lead, and sharp edges.
            </div>
          </div>
          <div class="accordion-item">
            <button class="accordion-header" @click="activeTab = activeTab === 'shipping' ? '' : 'shipping'">
              <span>Shipping & Delivery Options</span>
              <span>{{ activeTab === 'shipping' ? '−' : '+' }}</span>
            </button>
            <div v-if="activeTab === 'shipping'" class="accordion-body">
              Orders placed before 2:00 PM are dispatched same-day across Doha, Lusail, Al Wakrah, and Al Rayyan. Free delivery applies automatically to all orders over {{ money(config.freeShippingOver || 200) }}.
            </div>
          </div>
          <div class="accordion-item">
            <button class="accordion-header" @click="activeTab = activeTab === 'care' ? '' : 'care'">
              <span>14-Day Hassle-Free Returns</span>
              <span>{{ activeTab === 'care' ? '−' : '+' }}</span>
            </button>
            <div v-if="activeTab === 'care'" class="accordion-body">
              If your child isn't completely delighted with their toy, return it within 14 days in original packaging for a seamless replacement or refund.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Related Products -->
    <template v-if="data.related?.length">
      <div class="row between wrap mb" style="margin-top:72px">
        <div>
          <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">Explore More</span>
          <h2>Similar Toys Kids Love</h2>
        </div>
      </div>
      <div class="grid">
        <ProductCard v-for="r in data.related" :key="r.id" :product="r" />
      </div>
    </template>
  </div>
</template>
