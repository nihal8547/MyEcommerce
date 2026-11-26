<script setup lang="ts">
const route = useRoute()
const { money } = useShop()
const order = useState<any>('lastOrder')
</script>

<template>
  <div style="max-width:600px;margin:60px auto 100px;text-align:center">
    <div class="card" style="padding:48px 36px">
      <div style="width:64px;height:64px;border-radius:50%;background:#ecfdf5;color:var(--ok);display:flex;align-items:center;justify-content:center;font-size:1.8rem;margin:0 auto 20px">
        ✓
      </div>
      <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.16em;font-weight:700">Confirmed</span>
      <h1 style="font-size:2.2rem;margin:8px 0 16px">Thank You For Your Order</h1>
      <p style="color:var(--muted);font-size:1.05rem;line-height:1.6">
        Your order <strong style="color:var(--ink)">#{{ route.query.id }}</strong> has been registered.
        <template v-if="order">
          A total of <strong style="color:var(--ink)">{{ money(order.total) }}</strong> is payable upon delivery.
        </template>
      </p>

      <div style="background:var(--bg-subtle);border:1px solid var(--line-subtle);border-radius:var(--radius);padding:18px;margin:28px 0;text-align:left;font-size:0.88rem">
        <div style="font-weight:700;margin-bottom:6px">What happens next?</div>
        <p class="muted" style="line-height:1.5">Our delivery team will contact you via WhatsApp or phone call prior to arrival to confirm the time slot and address.</p>
      </div>

      <NuxtLink to="/products" class="btn lg">
        Continue Browsing Collection →
      </NuxtLink>
    </div>
  </div>
</template>
