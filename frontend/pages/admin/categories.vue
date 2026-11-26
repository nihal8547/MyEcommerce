<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
const { api } = useApi()
const { data, refresh } = await useAsyncData('admin-categories', () => api('/categories'))
const name = ref('')
const error = ref('')

async function add() {
  error.value = ''
  try { await api('/categories', { method: 'POST', body: { name: name.value } }); name.value = ''; await refresh() }
  catch (e: any) { error.value = e.message }
}
async function del(c: any) {
  if (!confirm(`Delete category "${c.name}"? Products stay but become uncategorised.`)) return
  await api(`/categories/${c.id}`, { method: 'DELETE' }); await refresh()
}
</script>

<template>
  <div>
    <h1 class="mb">Categories</h1>
    <p v-if="error" class="error">{{ error }}</p>
    <form class="row mb" @submit.prevent="add" style="max-width:420px">
      <input v-model="name" placeholder="New category name" required /><button class="btn">Add</button>
    </form>
    <div class="table-wrap" style="max-width:600px"><table>
      <tr><th>Name</th><th>Slug</th><th>Products</th><th></th></tr>
      <tr v-for="c in data?.items" :key="c.id">
        <td>{{ c.name }}</td><td class="muted">{{ c.slug }}</td><td>{{ c.product_count }}</td>
        <td><button class="btn sm danger" @click="del(c)">Delete</button></td>
      </tr>
    </table></div>
  </div>
</template>
