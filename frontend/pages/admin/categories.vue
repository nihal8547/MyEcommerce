<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { data, refresh } = await useAsyncData('admin-categories', () => api('/categories'))

const name = ref('')
const error = ref('')
const adding = ref(false)

const editing = ref<{ id: number; name: string } | null>(null)

async function add() {
  error.value = ''
  adding.value = true
  try {
    await api('/categories', { method: 'POST', body: { name: name.value } })
    name.value = ''
    await refresh()
  } catch (e: any) {
    error.value = e.message || 'Failed to add category'
  } finally {
    adding.value = false
  }
}

async function saveEdit() {
  if (!editing.value) return
  error.value = ''
  try {
    await api(`/categories/${editing.value.id}`, { method: 'PUT', body: { name: editing.value.name } })
    editing.value = null
    await refresh()
  } catch (e: any) {
    error.value = e.message || 'Failed to update category'
  }
}

async function del(c: any) {
  if (!confirm(`Delete category "${c.name}"? Existing products will become uncategorized.`)) return
  await api(`/categories/${c.id}`, { method: 'DELETE' })
  await refresh()
}
</script>

<template>
  <div style="max-width:860px">
    <!-- Top Header -->
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="page-subtitle">CATALOG TAXONOMY</span>
        <h1 style="margin:4px 0 0;font-size:1.85rem">Toy Categories</h1>
        <p class="muted" style="margin-top:4px">
          Organize products into collections (e.g. LEGO, Plushies, Montessori, STEM).
        </p>
      </div>
    </div>

    <p v-if="error" class="error mb">{{ error }}</p>

    <!-- Add Category Form Card -->
    <div class="card mb" style="padding:20px;background:#fff">
      <h3 style="margin:0 0 12px;font-size:1.05rem">Add New Category</h3>
      <form class="row" @submit.prevent="add" style="gap:12px">
        <input
          v-model="name"
          placeholder="e.g. Dolls & Dollhouses, Outdoor & Sports"
          style="flex:1"
          required
        />
        <button class="btn" :disabled="adding">
          {{ adding ? 'Adding...' : '+ Add Category' }}
        </button>
      </form>
    </div>

    <!-- Categories Table -->
    <div class="card" style="padding:0;background:#fff;overflow:hidden">
      <div class="table-wrap">
        <table class="cat-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>URL Slug</th>
              <th style="text-align:center">Active Products</th>
              <th style="text-align:right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in data?.items" :key="c.id">
              <td>
                <div v-if="editing?.id === c.id" class="row" style="gap:8px">
                  <input v-model="editing.name" style="padding:4px 8px;font-size:0.85rem" />
                  <button class="btn sm" @click="saveEdit">Save</button>
                  <button class="btn sm outline" @click="editing = null">Cancel</button>
                </div>
                <strong v-else style="color:#0f172a;font-size:0.95rem">{{ c.name }}</strong>
              </td>
              <td>
                <code class="cat-slug">/products?category={{ c.slug }}</code>
              </td>
              <td style="text-align:center">
                <span class="count-badge">{{ c.product_count }} toys</span>
              </td>
              <td style="text-align:right">
                <div class="row" style="gap:6px;justify-content:flex-end">
                  <NuxtLink :to="`/products?category=${c.slug}`" target="_blank" class="btn sm outline" style="padding:4px 8px" title="View category on storefront">
                    👁
                  </NuxtLink>
                  <button class="btn sm outline" style="padding:4px 10px" @click="editing = { id: c.id, name: c.name }">
                    Rename
                  </button>
                  <button class="btn sm danger" style="padding:4px 8px" @click="del(c)" title="Delete category">
                    🗑
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!data?.items?.length">
              <td colspan="4" class="muted" style="text-align:center;padding:32px">
                No categories found. Create your first category above!
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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

.cat-table th {
  background: #f8fafc;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  padding: 12px 16px;
}
.cat-table td {
  padding: 12px 16px;
  vertical-align: middle;
  border-bottom: 1px solid #f1f5f9;
}

.cat-slug {
  font-size: 0.75rem;
  color: #64748b;
  background: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
}

.count-badge {
  display: inline-block;
  padding: 3px 10px;
  background: #e0e7ff;
  color: #4338ca;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
}
</style>
