<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api, assetUrl, apiBase } = useApi()
const token = useCookie<string | null>('token')

const { data, refresh } = await useAsyncData('admin-banners', () => api('/banners/admin/all'))

const empty = () => ({
  id: 0,
  title: '',
  subtitle: '',
  image: '',
  link: '/products',
  button_text: 'Explore Toys',
  sort_order: (data.value?.items?.length || 0),
  active: true,
})

const editing = ref<any>(null)
const error = ref('')
const uploading = ref(false)
const saving = ref(false)

function openNew() {
  editing.value = empty()
  error.value = ''
}

function openEdit(b: any) {
  editing.value = { ...b, active: !!b.active }
  error.value = ''
}

async function upload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    const fd = new FormData()
    fd.append('image', file)
    const r = await $fetch<{ url: string }>(apiBase + '/api/upload', {
      method: 'POST',
      body: fd,
      headers: { Authorization: `Bearer ${token.value}` },
    })
    editing.value.image = r.url
  } catch (err: any) {
    error.value = err?.data?.error || 'Upload failed'
  } finally {
    uploading.value = false
  }
}

async function save() {
  error.value = ''
  if (!editing.value.image) {
    error.value = 'Please upload a banner image'
    return
  }
  saving.value = true
  try {
    const b = { ...editing.value }
    if (b.id) await api(`/banners/${b.id}`, { method: 'PUT', body: b })
    else await api('/banners', { method: 'POST', body: b })
    editing.value = null
    await refresh()
  } catch (e: any) {
    error.value = e.message
  } finally {
    saving.value = false
  }
}

async function toggle(b: any) {
  await api(`/banners/${b.id}`, { method: 'PUT', body: { active: !b.active } })
  await refresh()
}

async function del(b: any) {
  if (!confirm(`Delete banner "${b.title}"?`)) return
  await api(`/banners/${b.id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div>
    <!-- Top Header & Action -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="page-subtitle">HOME SLIDER & PROMOTIONS</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">Hero Banners</h1>
        <p class="muted" style="margin-top:4px">
          Control the main carousel on the homepage. Change featured collections, seasonal offers, and call-to-actions.
        </p>
      </div>
      <button class="btn" @click="openNew">
        <span>+</span> Add New Slide
      </button>
    </div>

    <!-- Banner Cards Grid -->
    <div class="banner-grid mb">
      <div v-for="b in data?.items" :key="b.id" class="card banner-card" :class="{ 'banner-inactive': !b.active }">
        <!-- Visual Slide Preview -->
        <div class="banner-preview" :style="{ backgroundImage: `url(${assetUrl(b.image)})` }">
          <div class="preview-overlay"></div>
          <div class="preview-badge" :class="b.active ? 'badge-live' : 'badge-hidden'">
            {{ b.active ? '● Live on Store' : '○ Hidden' }}
          </div>
          <div class="preview-content">
            <span class="preview-order">Slide #{{ b.sort_order + 1 }}</span>
            <h4>{{ b.title }}</h4>
            <p>{{ b.subtitle }}</p>
            <span class="preview-btn-mock">{{ b.button_text }} →</span>
          </div>
        </div>

        <!-- Banner Info & Controls -->
        <div class="banner-footer">
          <div class="banner-meta">
            <div style="font-size:0.75rem;color:#64748b">Links to:</div>
            <strong style="font-size:0.85rem;color:#0f172a">{{ b.link || '/products' }}</strong>
          </div>

          <div class="row" style="gap:8px">
            <button class="btn sm outline" @click="toggle(b)">
              {{ b.active ? 'Hide' : 'Show' }}
            </button>
            <button class="btn sm outline" @click="openEdit(b)">
              Edit
            </button>
            <button class="btn sm danger" @click="del(b)" title="Delete slide">
              🗑
            </button>
          </div>
        </div>
      </div>

      <div v-if="!data?.items?.length" class="card empty-banner-state" style="grid-column:1 / -1;text-align:center;padding:48px">
        <p style="font-size:1.1rem;margin-bottom:12px">No hero banners created yet.</p>
        <button class="btn" @click="openNew">+ Create First Banner</button>
      </div>
    </div>

    <!-- Modal Form -->
    <div v-if="editing" class="modal-bg" @click.self="editing = null">
      <form class="modal banner-modal" @submit.prevent="save">
        <div class="row between mb">
          <h2 style="margin:0;font-size:1.4rem">
            {{ editing.id ? 'Edit Hero Banner' : 'Create New Hero Banner' }}
          </h2>
          <button type="button" class="btn sm outline" @click="editing = null">✕</button>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <!-- Live Modal Preview -->
        <div class="field">
          <label>Banner Background Image * (Recommended: 1600 × 700 px)</label>
          <div
            v-if="editing.image"
            class="modal-banner-preview"
            :style="{ backgroundImage: `url(${assetUrl(editing.image)})` }"
          >
            <div class="modal-banner-content">
              <h3>{{ editing.title || 'Slide Title Preview' }}</h3>
              <p>{{ editing.subtitle || 'Short enticing description for children and parents.' }}</p>
              <span class="btn sm" style="display:inline-block;margin-top:6px">
                {{ editing.button_text || 'Shop Now' }} →
              </span>
            </div>
          </div>

          <input type="file" accept="image/*" @change="upload" style="margin-top:8px" />
          <span v-if="uploading" class="muted" style="color:#d97706;font-weight:600">Uploading banner image...</span>
        </div>

        <!-- Slide Title -->
        <div class="field">
          <label>Main Headline *</label>
          <input v-model="editing.title" placeholder="e.g. The Ultimate Toy Kingdom" required />
        </div>

        <!-- Subtitle -->
        <div class="field">
          <label>Subtitle / Description</label>
          <input v-model="editing.subtitle" placeholder="e.g. Explore authentic LEGO, STEM kits, and plushies with Qatar express delivery." />
        </div>

        <!-- Button text, link, order -->
        <div class="grid3">
          <div class="field">
            <label>Button Label</label>
            <input v-model="editing.button_text" placeholder="e.g. Explore All Toys" />
          </div>

          <div class="field">
            <label>Destination Link</label>
            <input v-model="editing.link" placeholder="/products?category=lego-building" />
          </div>

          <div class="field">
            <label>Display Order (0 = First)</label>
            <input v-model.number="editing.sort_order" type="number" min="0" />
          </div>
        </div>

        <!-- Visibility Toggle -->
        <label class="row mb" style="cursor:pointer;padding:10px 14px;background:#f8fafc;border-radius:8px">
          <input v-model="editing.active" type="checkbox" style="width:auto;margin-right:8px" />
          <strong>Show this banner in live home slider</strong>
        </label>

        <div class="row" style="justify-content:flex-end;gap:12px">
          <button type="button" class="btn outline" @click="editing = null">Cancel</button>
          <button class="btn" :disabled="saving || uploading">
            {{ saving ? 'Saving Banner...' : 'Save Banner' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.page-subtitle {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #64748b;
}

.banner-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 24px;
}
.banner-card {
  padding: 0;
  overflow: hidden;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
}
.banner-inactive {
  opacity: 0.75;
}

.banner-preview {
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 18px;
  color: #fff;
}
.preview-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.75) 100%);
}
.preview-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 0.72rem;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 4px;
  z-index: 2;
}
.badge-live {
  background: #22c55e;
  color: #fff;
}
.badge-hidden {
  background: #64748b;
  color: #fff;
}
.preview-content {
  position: relative;
  z-index: 2;
}
.preview-order {
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
  color: #f59e0b;
  letter-spacing: 0.08em;
}
.preview-content h4 {
  margin: 2px 0;
  font-size: 1.15rem;
  color: #fff;
}
.preview-content p {
  margin: 0 0 8px;
  font-size: 0.8rem;
  color: #cbd5e1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.preview-btn-mock {
  display: inline-block;
  background: #f59e0b;
  color: #000;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 4px;
}

.banner-footer {
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid #f1f5f9;
  background: #fff;
}

.modal-banner-preview {
  height: 180px;
  background-size: cover;
  background-position: center;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  padding: 20px;
  color: #fff;
  display: flex;
  align-items: center;
}
.modal-banner-preview::before {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
}
.modal-banner-content {
  position: relative;
  z-index: 2;
  max-width: 480px;
}
.modal-banner-content h3 {
  margin: 0 0 4px;
  color: #fff;
}
.modal-banner-content p {
  margin: 0;
  font-size: 0.85rem;
  color: #e2e8f0;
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
