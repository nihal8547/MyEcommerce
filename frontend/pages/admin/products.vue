<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api, assetUrl, apiBase } = useApi()
const { money } = useShop()
const token = useCookie<string | null>('token')

const { data, refresh } = await useAsyncData('admin-products', () => api('/products/admin/all'))
const { data: cats } = await useAsyncData('admin-cats', () => api('/categories'))

const empty = () => ({ id: 0, title: '', description: '', price: 0, compare_at_price: '' as any, image: '', category_id: '' as any, stock: 0, featured: false, active: true })
const editing = ref<any>(null)
const error = ref('')
const uploading = ref(false)

function openNew() { editing.value = empty(); error.value = '' }
function openEdit(p: any) { editing.value = { ...p, featured: !!p.featured, active: !!p.active, compare_at_price: p.compare_at_price ?? '' }; error.value = '' }

async function upload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true; error.value = ''
  try {
    const fd = new FormData(); fd.append('image', file)
    const r = await $fetch<{ url: string }>(apiBase + '/api/upload', { method: 'POST', body: fd, headers: { Authorization: `Bearer ${token.value}` } })
    editing.value.image = r.url
  } catch (err: any) { error.value = err?.data?.error || 'Upload failed' } finally { uploading.value = false }
}

async function save() {
  error.value = ''
  const b = { ...editing.value }
  try {
    if (b.id) await api(`/products/${b.id}`, { method: 'PUT', body: b })
    else await api('/products', { method: 'POST', body: b })
    editing.value = null; await refresh()
  } catch (e: any) { error.value = e.message }
}

async function del(p: any) {
  if (!confirm(`Delete "${p.title}"?`)) return
  await api(`/products/${p.id}`, { method: 'DELETE' }); await refresh()
}
</script>

<template>
  <div>
    <div class="row between mb"><h1>Products</h1><button class="btn" @click="openNew">+ Add product</button></div>
    <div class="table-wrap"><table>
      <tr><th></th><th>Title</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr>
      <tr v-for="p in data?.items" :key="p.id">
        <td><img class="thumb" :src="assetUrl(p.image)" /></td>
        <td>{{ p.title }}</td><td>{{ p.category_name || '—' }}</td>
        <td>{{ money(p.price) }}</td><td>{{ p.stock }}</td>
        <td>{{ p.active ? 'Active' : 'Hidden' }}<span v-if="p.featured"> ⭐</span></td>
        <td class="row"><button class="btn sm outline" @click="openEdit(p)">Edit</button><button class="btn sm danger" @click="del(p)">Delete</button></td>
      </tr>
    </table></div>

    <div v-if="editing" class="modal-bg" @click.self="editing = null">
      <form class="modal" @submit.prevent="save">
        <h2>{{ editing.id ? 'Edit product' : 'New product' }}</h2>
        <p v-if="error" class="error">{{ error }}</p>
        <div class="field"><label>Title *</label><input v-model="editing.title" required /></div>
        <div class="field"><label>Description</label><textarea v-model="editing.description" rows="4" /></div>
        <div class="grid2">
          <div class="field"><label>Price *</label><input v-model.number="editing.price" type="number" step="0.01" min="0" required /></div>
          <div class="field"><label>Compare-at price</label><input v-model="editing.compare_at_price" type="number" step="0.01" min="0" /></div>
          <div class="field"><label>Stock</label><input v-model.number="editing.stock" type="number" min="0" /></div>
          <div class="field"><label>Category</label>
            <select v-model="editing.category_id"><option value="">— None —</option><option v-for="c in cats?.items" :key="c.id" :value="c.id">{{ c.name }}</option></select>
          </div>
        </div>
        <div class="field">
          <label>Image</label>
          <div class="row"><img v-if="editing.image" class="thumb" :src="assetUrl(editing.image)" /><input type="file" accept="image/*" @change="upload" /></div>
          <span v-if="uploading" class="muted">Uploading…</span>
        </div>
        <div class="row mb">
          <label class="row"><input v-model="editing.featured" type="checkbox" style="width:auto" /> Featured</label>
          <label class="row"><input v-model="editing.active" type="checkbox" style="width:auto" /> Visible in store</label>
        </div>
        <div class="row"><button class="btn">Save</button><button type="button" class="btn outline" @click="editing = null">Cancel</button></div>
      </form>
    </div>
  </div>
</template>
