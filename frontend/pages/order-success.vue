<script setup lang="ts">
const route = useRoute()
const { money } = useShop()
const order = useState<any>('lastOrder')
</script>

<template>
  <div class="empty" style="max-width:560px;margin:0 auto">
    <div style="font-size:3rem">✅</div>
    <h1>Thank you for your order!</h1>
    <p>Order <strong>#{{ route.query.id }}</strong> has been placed. <span v-if="order">A total of <strong>{{ money(order.total) }}</strong> is payable on delivery.</span></p>
    <p class="mt">We'll contact you to confirm delivery.</p>
    <NuxtLink to="/products" class="btn mt">Continue shopping</NuxtLink>
  </div>
</template>
