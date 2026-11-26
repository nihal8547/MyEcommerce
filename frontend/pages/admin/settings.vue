<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { loadConfig } = useShop()

const saving = ref(false)
const saved = ref(false)
const error = ref('')

const form = ref({
  store_name: 'TOYBOX',
  store_tagline: 'Premium Toys & Playthings',
  announcement_text: '🚚 Free Qatar Delivery on orders > QAR 200 • 💵 Cash on Delivery • 🛡️ 100% Child-Safe',
  announcement_active: '1',
  support_phone: '+974 4400 1234',
  support_whatsapp: '+974 5511 2233',
  support_email: 'support@toybox.qa',
  store_address: 'Al Waab St, Doha, Qatar',
  free_shipping_over: '200',
  shipping_flat: '15',
  currency: 'QAR',
})

const { data } = await useAsyncData('admin-settings', () => api('/settings'))
if (data.value?.settings) {
  form.value = { ...form.value, ...data.value.settings }
}

async function save() {
  saving.value = true
  saved.value = false
  error.value = ''
  try {
    await api('/settings', { method: 'PUT', body: form.value })
    await loadConfig()
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 4000)
  } catch (e: any) {
    error.value = e.message || 'Failed to update store settings'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="settings-container">
    <!-- Top Header -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="page-subtitle">FRONTEND STORE CONFIGURATION</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">Store & Front Settings</h1>
        <p class="muted" style="margin-top:4px">
          Control announcement text, shipping thresholds, store contact details, and brand identity displayed on the storefront.
        </p>
      </div>

      <button class="btn" :disabled="saving" @click="save">
        {{ saving ? 'Saving Changes...' : 'Save Settings ✓' }}
      </button>
    </div>

    <!-- Alert Banners -->
    <div v-if="saved" class="alert-success mb">
      🎉 Store settings have been updated and are now live on the storefront!
    </div>
    <div v-if="error" class="error mb">
      {{ error }}
    </div>

    <form @submit.prevent="save">
      <!-- 1. Store Identity -->
      <div class="card mb form-section">
        <div class="section-head">
          <span class="section-icon">🧸</span>
          <div>
            <h3>Store Brand Identity</h3>
            <p class="muted">Displayed in the header, footer, invoices, and browser tab.</p>
          </div>
        </div>

        <div class="grid2">
          <div class="field">
            <label>Store Brand Name *</label>
            <input v-model="form.store_name" placeholder="e.g. TOYBOX" required />
          </div>

          <div class="field">
            <label>Tagline / Motto</label>
            <input v-model="form.store_tagline" placeholder="e.g. Premium Toys & Educational Play" />
          </div>
        </div>
      </div>

      <!-- 2. Announcement Bar -->
      <div class="card mb form-section">
        <div class="section-head">
          <span class="section-icon">📢</span>
          <div>
            <h3>Top Announcement Banner</h3>
            <p class="muted">The top-most notification bar shown to every visitor on the homepage and catalog.</p>
          </div>
        </div>

        <div class="field">
          <label>Announcement Bar Content</label>
          <input
            v-model="form.announcement_text"
            placeholder="e.g. 🚚 Free Qatar Delivery on orders > QAR 200 • 💵 Cash on Delivery • 🛡️ 100% Child-Safe"
          />
        </div>

        <label class="row" style="cursor:pointer;padding:10px 14px;background:#f8fafc;border-radius:8px">
          <input
            type="checkbox"
            :checked="form.announcement_active === '1'"
            @change="form.announcement_active = ($event.target as HTMLInputElement).checked ? '1' : '0'"
            style="width:auto;margin-right:8px"
          />
          <strong>Enable top announcement bar on storefront</strong>
        </label>
      </div>

      <!-- 3. Shipping & Pricing -->
      <div class="card mb form-section">
        <div class="section-head">
          <span class="section-icon">🚚</span>
          <div>
            <h3>Delivery & Shipping Rules</h3>
            <p class="muted">Configure thresholds for free shipping and flat delivery rates in Qatar.</p>
          </div>
        </div>

        <div class="grid3">
          <div class="field">
            <label>Free Shipping Minimum (QAR) *</label>
            <input v-model="form.free_shipping_over" type="number" min="0" required />
            <span class="muted" style="font-size:0.75rem">Orders above this qualify for free shipping.</span>
          </div>

          <div class="field">
            <label>Standard Flat Delivery Fee (QAR) *</label>
            <input v-model="form.shipping_flat" type="number" min="0" required />
            <span class="muted" style="font-size:0.75rem">Applied to orders below free shipping limit.</span>
          </div>

          <div class="field">
            <label>Store Currency</label>
            <input v-model="form.currency" readonly style="background:#f1f5f9" />
            <span class="muted" style="font-size:0.75rem">Qatari Riyal (QAR)</span>
          </div>
        </div>
      </div>

      <!-- 4. Contact & Support -->
      <div class="card mb form-section">
        <div class="section-head">
          <span class="section-icon">💬</span>
          <div>
            <h3>Customer Support & Store Location</h3>
            <p class="muted">Contact info shown in footer, order emails, and WhatsApp concierge button.</p>
          </div>
        </div>

        <div class="grid2">
          <div class="field">
            <label>WhatsApp Concierge Number</label>
            <input v-model="form.support_whatsapp" placeholder="e.g. +974 5511 2233" />
          </div>

          <div class="field">
            <label>Customer Support Hotline</label>
            <input v-model="form.support_phone" placeholder="e.g. +974 4400 1234" />
          </div>

          <div class="field">
            <label>Customer Support Email</label>
            <input v-model="form.support_email" type="email" placeholder="e.g. support@toybox.qa" />
          </div>

          <div class="field">
            <label>Store / Dispatch Address</label>
            <input v-model="form.store_address" placeholder="e.g. Al Waab St, Doha, Qatar" />
          </div>
        </div>
      </div>

      <!-- Bottom Submit Button -->
      <div class="row" style="justify-content:flex-end;margin-top:20px">
        <button class="btn lg" :disabled="saving">
          {{ saving ? 'Saving Changes...' : 'Save All Settings ✓' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.settings-container {
  max-width: 960px;
}
.page-subtitle {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #64748b;
}

.form-section {
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}
.section-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}
.section-icon {
  font-size: 1.5rem;
}
.section-head h3 {
  margin: 0;
  font-size: 1.15rem;
  color: #0f172a;
}
.section-head p {
  margin: 2px 0 0;
  font-size: 0.82rem;
}

.alert-success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #bbf7d0;
  padding: 14px 20px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
}

.grid3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
@media (max-width: 640px) {
  .grid3 {
    grid-template-columns: 1fr;
  }
}
</style>
