<script setup lang="ts">
const cart = useCart()
const { api } = useApi()
const { user } = useAuth()
const { money, config } = useShop()

const form = reactive({
  customer_name: user.value?.name || '', email: user.value?.email || '', phone: '',
  address: '', city: '', country: 'Qatar', notes: '',
})
const error = ref('')
const busy = ref(false)

const shipping = computed(() => (config.value.freeShippingOver && cart.subtotal.value >= config.value.freeShippingOver ? 0 : config.value.shippingFlat))
const tax = computed(() => Math.round(cart.subtotal.value * config.value.taxRate * 100) / 100)

async function placeOrder() {
  error.value = ''; busy.value = true
  try {
    const r = await api('/orders', {
      method: 'POST',
      body: { ...form, items: cart.items.value.map((i) => ({ product_id: i.product_id, quantity: i.quantity })) },
    })
    cart.clear()
    useState('lastOrder').value = r.order
    await navigateTo(`/order-success?id=${r.order.id}`)
  } catch (e: any) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <div>
    <h1 class="mb">Checkout</h1>
    <div v-if="!cart.items.value.length" class="empty">
      Your cart is empty. <NuxtLink to="/products" style="color:var(--brand)">Go shopping</NuxtLink>
    </div>
    <form v-else class="two-col" @submit.prevent="placeOrder">
      <div class="card">
        <h2>Delivery details</h2>
        <p v-if="error" class="error">{{ error }}</p>
        <div class="grid2">
          <div class="field"><label>Full name *</label><input v-model="form.customer_name" required /></div>
          <div class="field"><label>Phone</label><input v-model="form.phone" placeholder="+974 …" /></div>
        </div>
        <div class="field"><label>Email *</label><input v-model="form.email" type="email" required /></div>
        <div class="field"><label>Address *</label><input v-model="form.address" required /></div>
        <div class="grid2">
          <div class="field"><label>City *</label><input v-model="form.city" required /></div>
          <div class="field"><label>Country</label><input v-model="form.country" /></div>
        </div>
        <div class="field"><label>Order notes</label><textarea v-model="form.notes" rows="3" /></div>
        <h2 style="margin-top:10px">Payment</h2>
        <label class="card row" style="padding:14px"><input type="radio" checked style="width:auto" /> Cash on delivery</label>
      </div>

      <div class="card">
        <h2>Your order</h2>
        <div v-for="i in cart.items.value" :key="i.product_id" class="sum-row">
          <span>{{ i.title }} × {{ i.quantity }}</span><span>{{ money(i.price * i.quantity) }}</span>
        </div>
        <div class="sum-row"><span>Shipping</span><span>{{ shipping ? money(shipping) : 'Free' }}</span></div>
        <div v-if="tax" class="sum-row"><span>Tax</span><span>{{ money(tax) }}</span></div>
        <div class="sum-row total"><span>Total</span><span>{{ money(cart.subtotal.value + shipping + tax) }}</span></div>
        <button class="btn block mt" :disabled="busy">{{ busy ? 'Placing order…' : 'Place order' }}</button>
      </div>
    </form>
  </div>
</template>
