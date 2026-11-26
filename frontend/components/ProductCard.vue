<script setup lang="ts">
const props = defineProps<{ product: any }>()
const { money } = useShop()
const { assetUrl } = useApi()
const cart = useCart()
const added = ref(false)

const onSale = computed(() => props.product.compare_at_price && props.product.compare_at_price > props.product.price)
const discountPercent = computed(() => {
  if (!onSale.value) return 0
  return Math.round(((props.product.compare_at_price - props.product.price) / props.product.compare_at_price) * 100)
})

function addToCart() {
  if (props.product.stock <= 0) return
  cart.add(props.product)
  added.value = true
  setTimeout(() => { added.value = false }, 1800)
}
</script>

<template>
  <div class="pcard">
    <NuxtLink :to="`/products/${product.slug}`" class="img">
      <img :src="assetUrl(product.image)" :alt="product.title" loading="lazy" />
      
      <!-- Badges -->
      <span v-if="product.stock <= 0" class="tag dark">Sold out</span>
      <span v-else-if="onSale" class="tag sale">-{{ discountPercent }}%</span>
      <span v-if="product.age_range" class="tag age">{{ product.age_range }}</span>
    </NuxtLink>

    <div class="body">
      <!-- Category & Rating -->
      <div class="row between" style="margin-bottom:2px">
        <span class="cat">{{ product.category_name || 'Toys' }}</span>
        <span class="rating">★★★★★ 4.9</span>
      </div>

      <NuxtLink :to="`/products/${product.slug}`" class="title">{{ product.title }}</NuxtLink>
      
      <!-- Price -->
      <div class="price">
        <span>{{ money(product.price) }}</span>
        <span v-if="onSale" class="compare">{{ money(product.compare_at_price) }}</span>
      </div>

      <!-- Add to Cart CTA -->
      <button
        class="btn sm"
        :class="{ outline: !added && product.stock > 0 }"
        style="margin-top:auto"
        :disabled="product.stock <= 0"
        @click="addToCart"
      >
        <template v-if="product.stock <= 0">Out of stock</template>
        <template v-else-if="added">Added to Cart ✓</template>
        <template v-else>+ Add to Cart</template>
      </button>
    </div>
  </div>
</template>

<style scoped>
.tag.age {
  left: auto;
  right: 12px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(4px);
  color: #fff;
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  font-weight: 700;
}
.rating {
  font-size: 0.72rem;
  color: #f59e0b;
  font-weight: 600;
}
</style>
