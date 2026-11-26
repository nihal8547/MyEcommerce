<script setup lang="ts">
const props = defineProps<{ product: any }>()
const { money } = useShop()
const { assetUrl } = useApi()
const cart = useCart()
const onSale = computed(() => props.product.compare_at_price && props.product.compare_at_price > props.product.price)
</script>

<template>
  <div class="pcard">
    <NuxtLink :to="`/products/${product.slug}`" class="img">
      <img :src="assetUrl(product.image)" :alt="product.title" loading="lazy" />
      <span v-if="product.stock <= 0" class="tag dark">Sold out</span>
      <span v-else-if="onSale" class="tag">Sale</span>
    </NuxtLink>
    <div class="body">
      <span class="cat">{{ product.category_name || 'General' }}</span>
      <NuxtLink :to="`/products/${product.slug}`" class="title">{{ product.title }}</NuxtLink>
      <div class="price">
        {{ money(product.price) }}
        <span v-if="onSale" class="compare">{{ money(product.compare_at_price) }}</span>
      </div>
      <button class="btn sm" style="margin-top:auto" :disabled="product.stock <= 0" @click="cart.add(product)">
        {{ product.stock > 0 ? 'Add to cart' : 'Out of stock' }}
      </button>
    </div>
  </div>
</template>
