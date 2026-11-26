<script setup lang="ts">
const cart = useCart()
const { api } = useApi()
const { user } = useAuth()
const { money, config } = useShop()

const form = reactive({
  customer_name: user.value?.name || '',
  email: user.value?.email || '',
  phone: '',
  address: '',
  city: 'Doha',
  country: 'Qatar',
  notes: '',
})
const error = ref('')
const busy = ref(false)

const threshold = computed(() => Number(config.value?.freeShippingOver) || 200)
const shippingFlat = computed(() => Number(config.value?.shippingFlat) || 15)
const shipping = computed(() => (threshold.value && cart.subtotal.value >= threshold.value ? 0 : shippingFlat.value))
const taxRate = computed(() => Number(config.value?.taxRate) || 0)
const tax = computed(() => Math.round(cart.subtotal.value * taxRate.value * 100) / 100)
const grandTotal = computed(() => cart.subtotal.value + shipping.value + tax.value)

async function placeOrder() {
  error.value = ''
  busy.value = true
  try {
    const r = await api('/orders', {
      method: 'POST',
      body: {
        ...form,
        items: cart.items.value.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      },
    })
    cart.clear()
    useState('lastOrder').value = r.order
    await navigateTo(`/order-success?id=${r.order.id}`)
  } catch (e: any) {
    error.value = e.message || 'Failed to place order. Please check your information.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="mb">
      <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.14em;font-weight:700">Final Step</span>
      <h1>Checkout & Delivery</h1>
    </div>

    <div v-if="!cart.items.value.length" class="empty">
      <p style="font-size:1.2rem;margin-bottom:16px">Your shopping bag is empty.</p>
      <NuxtLink to="/products" class="btn">Return to Store</NuxtLink>
    </div>

    <form v-else class="two-col" @submit.prevent="placeOrder">
      <!-- Shipping & Details Form -->
      <div class="card">
        <h2>Delivery Destination</h2>
        <p class="muted mb" style="font-size:0.9rem">Please provide the address where your order will be delivered.</p>

        <p v-if="error" class="error">{{ error }}</p>

        <div class="grid2">
          <div class="field">
            <label>Full Name *</label>
            <input v-model="form.customer_name" placeholder="e.g. Sheikh Mohammed" required />
          </div>
          <div class="field">
            <label>Phone Number *</label>
            <input v-model="form.phone" placeholder="+974 5555 1234" required />
          </div>
        </div>

        <div class="field">
          <label>Email Address (For Confirmation) *</label>
          <input v-model="form.email" type="email" placeholder="you@domain.com" required />
        </div>

        <div class="field">
          <label>Street Address / Building & Flat *</label>
          <input v-model="form.address" placeholder="Villa 12, Street 840, Zone 66" required />
        </div>

        <div class="grid2">
          <div class="field">
            <label>City / Area *</label>
            <input v-model="form.city" placeholder="Doha / Lusail / Al Wakrah" required />
          </div>
          <div class="field">
            <label>Country</label>
            <input v-model="form.country" required />
          </div>
        </div>

        <div class="field">
          <label>Delivery Instructions / Landmarks (Optional)</label>
          <textarea v-model="form.notes" rows="3" placeholder="Leave with concierge or ring doorbell…" />
        </div>

        <h2 style="margin-top:28px">Payment Method</h2>
        <div style="background:var(--bg-subtle);border:1px solid var(--line);border-radius:var(--radius);padding:18px;display:flex;align-items:center;gap:14px">
          <input type="radio" checked style="width:auto;margin:0" />
          <div>
            <strong style="display:block;font-size:0.95rem">Cash on Delivery (COD) / Card on Arrival</strong>
            <span class="muted" style="font-size:0.82rem">Inspect your items first and pay our courier physically with cash or POS card.</span>
          </div>
        </div>
      </div>

      <!-- Order Summary Card -->
      <div class="card">
        <h2>Your Selection</h2>
        
        <div style="max-height:300px;overflow-y:auto;padding-right:6px;margin-bottom:18px">
          <div v-for="i in cart.items.value" :key="i.product_id" class="sum-row" style="padding:10px 0;border-bottom:1px solid var(--line-subtle)">
            <div>
              <div style="font-weight:600;font-size:0.92rem;color:var(--ink)">{{ i.title }}</div>
              <div class="muted" style="font-size:0.8rem">Qty: {{ i.quantity }}</div>
            </div>
            <span style="font-weight:600">{{ money(i.price * i.quantity) }}</span>
          </div>
        </div>

        <div class="sum-row">
          <span>Subtotal</span>
          <span>{{ money(cart.subtotal.value) }}</span>
        </div>
        <div class="sum-row">
          <span>Delivery</span>
          <span>{{ shipping ? money(shipping) : 'Complimentary' }}</span>
        </div>
        <div v-if="tax" class="sum-row">
          <span>Tax</span>
          <span>{{ money(tax) }}</span>
        </div>
        <div class="sum-row total">
          <span>Total Payable</span>
          <span>{{ money(grandTotal) }}</span>
        </div>

        <button class="btn block lg mt" :disabled="busy">
          {{ busy ? 'Confirming Order…' : 'Place Order Now →' }}
        </button>

        <div style="margin-top:20px;text-align:center;font-size:0.8rem;color:var(--muted)">
          🔒 Safe & Encrypted Checkout · Pay On Arrival
        </div>
      </div>
    </form>
  </div>
</template>
