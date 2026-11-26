<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api, assetUrl, apiBase } = useApi()
const { money } = useShop()
const token = useCookie<string | null>('token')

const { data, refresh } = await useAsyncData('admin-products', () => api('/products/admin/all'))
const { data: cats } = await useAsyncData('admin-cats', () => api('/categories'))

const search = ref('')
const categoryFilter = ref('')
const stockFilter = ref('')

const filteredProducts = computed(() => {
  let list = data.value?.items || []
  if (search.value.trim()) {
    const s = search.value.toLowerCase().trim()
    list = list.filter((p: any) => p.title.toLowerCase().includes(s) || (p.description && p.description.toLowerCase().includes(s)))
  }
  if (categoryFilter.value) {
    list = list.filter((p: any) => String(p.category_id) === String(categoryFilter.value))
  }
  if (stockFilter.value === 'low') {
    list = list.filter((p: any) => p.stock > 0 && p.stock <= 5)
  } else if (stockFilter.value === 'out') {
    list = list.filter((p: any) => p.stock <= 0)
  }
  return list
})

const agePresets = ['Ages 0-2', 'Ages 3-5', 'Ages 6-8', 'Ages 9+', 'All Ages']

const empty = () => ({
  id: 0,
  title: '',
  description: '',
  price: 0,
  compare_at_price: '' as any,
  image: '',
  category_id: '' as any,
  stock: 10,
  age_range: 'Ages 3-5',
  featured: false,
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

function openEdit(p: any) {
  editing.value = {
    ...p,
    featured: !!p.featured,
    active: !!p.active,
    compare_at_price: p.compare_at_price ?? '',
    age_range: p.age_range || 'Ages 3-5',
  }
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
    error.value = err?.data?.error || 'Image upload failed'
  } finally {
    uploading.value = false
  }
}

async function save() {
  error.value = ''
  saving.value = true
  const b = { ...editing.value }
  try {
    if (b.id) await api(`/products/${b.id}`, { method: 'PUT', body: b })
    else await api('/products', { method: 'POST', body: b })
    editing.value = null
    await refresh()
  } catch (e: any) {
    error.value = e.message
  } finally {
    saving.value = false
  }
}

async function adjustStock(p: any, delta: number) {
  const newStock = Math.max(0, (p.stock || 0) + delta)
  try {
    await api(`/products/${p.id}/stock`, { method: 'PATCH', body: { stock: newStock } })
    p.stock = newStock
  } catch (e) {
    alert('Failed to update stock')
  }
}

async function toggleField(p: any, field: 'featured' | 'active') {
  try {
    const res = await api<{ ok: boolean; [key: string]: any }>(`/products/${p.id}/toggle`, {
      method: 'PATCH',
      body: { field },
    })
    p[field] = res[field]
  } catch (e) {
    alert('Failed to toggle status')
  }
}

async function del(p: any) {
  if (!confirm(`Delete product "${p.title}"?`)) return
  await api(`/products/${p.id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div>
    <!-- Top Header & Action -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="page-subtitle">CATALOG MANAGEMENT</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">Toys & Products</h1>
        <p class="muted" style="margin-top:4px">
          Manage prices, inventory levels, age recommendations, and homepage feature tags.
        </p>
      </div>
      <button class="btn" @click="openNew">
        <span>+</span> Add New Toy
      </button>
    </div>

    <!-- Filters & Search Toolbar -->
    <div class="card mb p-toolbar" style="padding:16px 20px;background:#fff">
      <div class="row wrap" style="gap:16px;align-items:center">
        <!-- Search bar -->
        <div style="flex:1;min-width:240px;position:relative">
          <input
            v-model="search"
            placeholder="Search toy by name or description..."
            style="padding-left:36px;height:40px;width:100%"
          />
          <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94a3b8">🔍</span>
        </div>

        <!-- Category Filter -->
        <div style="min-width:180px">
          <select v-model="categoryFilter" style="height:40px;width:100%">
            <option value="">All Categories</option>
            <option v-for="c in cats?.items" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>

        <!-- Stock Filter -->
        <div style="min-width:150px">
          <select v-model="stockFilter" style="height:40px;width:100%">
            <option value="">All Stock Levels</option>
            <option value="low">⚠️ Low Stock (≤ 5)</option>
            <option value="out">❌ Out of Stock (0)</option>
          </select>
        </div>

        <div v-if="search || categoryFilter || stockFilter">
          <button class="btn sm outline" @click="search = ''; categoryFilter = ''; stockFilter = ''">Clear</button>
        </div>
      </div>
    </div>

    <!-- Products Table -->
    <div class="card" style="background:#fff;padding:0;overflow:hidden">
      <div class="table-wrap">
        <table class="products-table">
          <thead>
            <tr>
              <th style="width:72px">Image</th>
              <th>Product Details</th>
              <th>Category</th>
              <th>Age Range</th>
              <th>Price</th>
              <th style="text-align:center">Stock</th>
              <th style="text-align:center">Featured</th>
              <th style="text-align:center">Storefront</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filteredProducts" :key="p.id">
              <!-- Thumbnail -->
              <td>
                <div class="prod-thumb">
                  <img :src="assetUrl(p.image)" :alt="p.title" />
                </div>
              </td>

              <!-- Title & Slug -->
              <td>
                <strong style="color:#0f172a;font-size:0.95rem">{{ p.title }}</strong>
                <div class="muted" style="font-size:0.75rem">/products/{{ p.slug }}</div>
              </td>

              <!-- Category -->
              <td>
                <span class="cat-badge">{{ p.category_name || 'Unassigned' }}</span>
              </td>

              <!-- Age Range -->
              <td>
                <span class="age-badge">{{ p.age_range || 'Ages 3+' }}</span>
              </td>

              <!-- Price -->
              <td>
                <div style="font-weight:700;color:#0f172a">{{ money(p.price) }}</div>
                <div v-if="p.compare_at_price" class="muted" style="font-size:0.75rem;text-decoration:line-through">
                  {{ money(p.compare_at_price) }}
                </div>
              </td>

              <!-- Stock Controller -->
              <td style="text-align:center">
                <div class="inline-stock-ctrl">
                  <button class="stock-btn" @click="adjustStock(p, -1)" title="Decrease stock">−</button>
                  <span class="stock-num" :class="{ 'stock-warn': p.stock <= 5, 'stock-zero': p.stock <= 0 }">
                    {{ p.stock }}
                  </span>
                  <button class="stock-btn" @click="adjustStock(p, 1)" title="Increase stock">+</button>
                </div>
              </td>

              <!-- Featured Toggle -->
              <td style="text-align:center">
                <button
                  class="toggle-star-btn"
                  :class="{ active: p.featured }"
                  @click="toggleField(p, 'featured')"
                  :title="p.featured ? 'Featured on Home Page (click to remove)' : 'Not featured (click to feature)'"
                >
                  {{ p.featured ? '⭐ Featured' : '☆ Normal' }}
                </button>
              </td>

              <!-- Active Toggle -->
              <td style="text-align:center">
                <button
                  class="toggle-active-btn"
                  :class="p.active ? 'is-active' : 'is-hidden'"
                  @click="toggleField(p, 'active')"
                >
                  {{ p.active ? '● Live' : '○ Hidden' }}
                </button>
              </td>

              <!-- Actions -->
              <td style="text-align:right">
                <div class="row" style="gap:6px;justify-content:flex-end">
                  <NuxtLink :to="`/products/${p.slug}`" target="_blank" class="btn sm outline" style="padding:4px 8px" title="View live page">
                    👁
                  </NuxtLink>
                  <button class="btn sm outline" style="padding:4px 10px" @click="openEdit(p)">
                    Edit
                  </button>
                  <button class="btn sm danger" style="padding:4px 8px" @click="del(p)" title="Delete product">
                    🗑
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!filteredProducts.length">
              <td colspan="9" class="muted" style="text-align:center;padding:48px">
                No products match the selected filters.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit/Add Product Modal -->
    <div v-if="editing" class="modal-bg" @click.self="editing = null">
      <form class="modal custom-modal" @submit.prevent="save">
        <div class="row between mb">
          <h2 style="margin:0;font-size:1.4rem">
            {{ editing.id ? 'Edit Toy Details' : 'Add New Toy to Catalog' }}
          </h2>
          <button type="button" class="btn sm outline" @click="editing = null">✕</button>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <!-- Product Title -->
        <div class="field">
          <label>Toy Name / Title *</label>
          <input v-model="editing.title" placeholder="e.g. LEGO City Fire Rescue Station" required />
        </div>

        <!-- Category & Age Range -->
        <div class="grid2">
          <div class="field">
            <label>Category *</label>
            <select v-model="editing.category_id">
              <option value="">— Select Category —</option>
              <option v-for="c in cats?.items" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>

          <div class="field">
            <label>Recommended Age Range</label>
            <div class="row" style="gap:8px">
              <select v-model="editing.age_range" style="flex:1">
                <option v-for="age in agePresets" :key="age" :value="age">{{ age }}</option>
                <option value="custom">Other / Custom</option>
              </select>
              <input
                v-if="!agePresets.includes(editing.age_range)"
                v-model="editing.age_range"
                placeholder="e.g. Ages 4-7"
                style="flex:1"
              />
            </div>
          </div>
        </div>

        <!-- Pricing & Stock -->
        <div class="grid3">
          <div class="field">
            <label>Selling Price (QAR) *</label>
            <input v-model.number="editing.price" type="number" step="0.01" min="0" required />
          </div>

          <div class="field">
            <label>Compare-at Price (QAR)</label>
            <input v-model="editing.compare_at_price" type="number" step="0.01" min="0" placeholder="Optional original price" />
          </div>

          <div class="field">
            <label>Stock Quantity *</label>
            <input v-model.number="editing.stock" type="number" min="0" required />
          </div>
        </div>

        <!-- Image Upload & Preview -->
        <div class="field">
          <label>Toy Image</label>
          <div class="row" style="gap:16px;align-items:center">
            <div v-if="editing.image" class="modal-thumb-preview">
              <img :src="assetUrl(editing.image)" />
            </div>
            <div style="flex:1">
              <input type="file" accept="image/*" @change="upload" />
              <div class="muted" style="font-size:0.75rem;margin-top:4px">
                Upload clean square or 4:3 product image (JPG/PNG).
              </div>
              <span v-if="uploading" class="muted" style="color:#d97706;font-weight:600">Uploading image to server...</span>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="field">
          <label>Product Description & Child Safety Details</label>
          <textarea
            v-model="editing.description"
            rows="4"
            placeholder="Describe the toy features, skills developed, and materials..."
          />
        </div>

        <!-- Visibility Checkboxes -->
        <div class="card mb" style="padding:14px 18px;background:#f8fafc">
          <div class="row" style="gap:24px">
            <label class="row" style="cursor:pointer">
              <input v-model="editing.featured" type="checkbox" style="width:auto;margin-right:8px" />
              <strong>⭐ Feature on Homepage</strong>
            </label>

            <label class="row" style="cursor:pointer">
              <input v-model="editing.active" type="checkbox" style="width:auto;margin-right:8px" />
              <strong>👁 Visible to Customers in Storefront</strong>
            </label>
          </div>
        </div>

        <div class="row" style="justify-content:flex-end;gap:12px">
          <button type="button" class="btn outline" @click="editing = null">Cancel</button>
          <button class="btn" :disabled="saving || uploading">
            {{ saving ? 'Saving Changes...' : 'Save Product' }}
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

.products-table th {
  background: #f8fafc;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  padding: 12px 16px;
}
.products-table td {
  padding: 12px 16px;
  vertical-align: middle;
  border-bottom: 1px solid #f1f5f9;
}

.prod-thumb {
  width: 52px;
  height: 52px;
  border-radius: 8px;
  overflow: hidden;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
}
.prod-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cat-badge {
  display: inline-block;
  padding: 3px 8px;
  background: #f1f5f9;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
}

.age-badge {
  display: inline-block;
  padding: 3px 8px;
  background: #fef3c7;
  color: #92400e;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 700;
}

.inline-stock-ctrl {
  display: inline-flex;
  align-items: center;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  overflow: hidden;
}
.stock-btn {
  background: #f8fafc;
  border: none;
  width: 28px;
  height: 28px;
  font-size: 1rem;
  cursor: pointer;
  color: #334155;
  transition: background 0.15s;
}
.stock-btn:hover {
  background: #e2e8f0;
}
.stock-num {
  padding: 0 8px;
  font-size: 0.82rem;
  font-weight: 700;
  min-width: 28px;
  text-align: center;
}
.stock-warn {
  color: #d97706;
}
.stock-zero {
  color: #dc2626;
}

.toggle-star-btn {
  background: none;
  border: 1px solid #e2e8f0;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  color: #64748b;
  transition: all 0.15s;
}
.toggle-star-btn.active {
  background: #fef3c7;
  color: #b45309;
  border-color: #fde68a;
}

.toggle-active-btn {
  background: none;
  border: 1px solid #e2e8f0;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}
.toggle-active-btn.is-live,
.toggle-active-btn.is-active {
  background: #dcfce7;
  color: #15803d;
  border-color: #bbf7d0;
}
.toggle-active-btn.is-hidden {
  background: #f1f5f9;
  color: #64748b;
}

.modal-thumb-preview {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  flex-shrink: 0;
}
.modal-thumb-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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
