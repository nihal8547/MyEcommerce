<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api, assetUrl, apiBase } = useApi()
const token = useCookie<string | null>('token')

const { data, refresh } = await useAsyncData('admin-banners', () => api('/banners/admin/all'))

const empty = () => ({ id: 0, title: '', subtitle: '', image: '', link: '/products', button_text: 'Shop now', sort_order: 0, active: true })
const editing = ref<any>(null)
const error = ref('')
const uploading = ref(false)

function openNew() { editing.value = { ...empty(), sort_order: (data.value?.items.length || 0) }; error.value = '' }
function openEdit(b: any) { editing.value = { ...b, active: !!b.active }; error.value = '' }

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
  if (!editing.value.image) { error.value = 'Please upload a banner image'; return }
  try {
    const b = { ...editing.value }
    if (b.id) await api(`/banners/${b.id}`, { method: 'PUT', body: b })
    else await api('/banners', { method: 'POST', body: b })
    editing.value = null; await refresh()
  } catch (e: any) { error.value = e.message }
}

async function toggle(b: any) { await api(`/banners/${b.id}`, { method: 'PUT', body: { active: !b.active } }); await refresh() }
async function del(b: any) {
  if (!confirm(`Delete banner "${b.title}"?`)) return
  await api(`/banners/${b.id}`, { method: 'DELETE' }); await refresh()
}
</script>

<template>
  <div>
    <div class="row between mb"><h1>Banners</h1><button class="btn" @click="openNew">+ Add banner</button></div>
    <p class="muted mb">These appear as the slider on the home page. Recommended image size: 1600 × 600 px (wide). Keep the left side clear — the title and button are shown there.</p>

    <div class="table-wrap"><table>
      <tr><th>Preview</th><th>Title</th><th>Link</th><th>Order</th><th>Status</th><th></th></tr>
      <tr v-for="b in data?.items" :key="b.id">
        <td><img :src="assetUrl(b.image)" style="width:160px;height:60px;object-fit:cover;border-radius:8px;background:#e2e8f0" /></td>
        <td><strong>{{ b.title }}</strong><div class="muted">{{ b.subtitle }}</div></td>
        <td class="muted">{{ b.link }}</td>
        <td>{{ b.sort_order }}</td>
        <td><span class="status" :class="b.active ? 'delivered' : 'cancelled'">{{ b.active ? 'Visible' : 'Hidden' }}</span></td>
        <td class="row">
          <button class="btn sm outline" @click="toggle(b)">{{ b.active ? 'Hide' : 'Show' }}</button>
          <button class="btn sm outline" @click="openEdit(b)">Edit</button>
          <button class="btn sm danger" @click="del(b)">Delete</button>
        </td>
      </tr>
      <tr v-if="!data?.items.length"><td colspan="6" class="muted">No banners yet — the home page will show the default hero.</td></tr>
    </table></div>

    <div v-if="editing" class="modal-bg" @click.self="editing = null">
      <form class="modal" @submit.prevent="save">
        <h2>{{ editing.id ? 'Edit banner' : 'New banner' }}</h2>
        <p v-if="error" class="error">{{ error }}</p>
        <div class="field">
          <label>Banner image *</label>
          <img v-if="editing.image" :src="assetUrl(editing.image)" style="width:100%;aspect-ratio:8/3;object-fit:cover;border-radius:10px;background:#e2e8f0;margin-bottom:8px" />
          <input type="file" accept="image/*" @change="upload" />
          <span v-if="uploading" class="muted">Uploading…</span>
        </div>
        <div class="field"><label>Title *</label><input v-model="editing.title" required /></div>
        <div class="field"><label>Subtitle</label><input v-model="editing.subtitle" /></div>
        <div class="grid2">
          <div class="field"><label>Button text</label><input v-model="editing.button_text" /></div>
          <div class="field"><label>Button link</label><input v-model="editing.link" placeholder="/products?category=fashion" /></div>
          <div class="field"><label>Order (0 = first)</label><input v-model.number="editing.sort_order" type="number" /></div>
        </div>
        <label class="row mb"><input v-model="editing.active" type="checkbox" style="width:auto" /> Visible on home page</label>
        <div class="row"><button class="btn">Save</button><button type="button" class="btn outline" @click="editing = null">Cancel</button></div>
      </form>
    </div>
  </div>
</template>
