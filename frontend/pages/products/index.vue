<script setup lang="ts">
const { api } = useApi()
const route = useRoute()
const router = useRouter()

const query = computed(() => ({
  q: route.query.q || '', category: route.query.category || '', sort: route.query.sort || 'newest', page: route.query.page || 1,
}))
const { data, pending } = await useAsyncData(
  'shop-products',
  () => api('/products?' + new URLSearchParams({ ...(query.value as any), limit: '12' }).toString()),
  { watch: [query] }
)
const { data: cats } = await useAsyncData('shop-cats', () => api('/categories'))

function setQuery(patch: Record<string, any>) { router.push({ query: { ...route.query, page: 1, ...patch } }) }
</script>

<template>
  <div>
    <h1>{{ route.query.q ? `Results for “${route.query.q}”` : 'All products' }}</h1>
    <p class="muted mb">{{ data?.total || 0 }} products</p>

    <div class="row between wrap mb">
      <div class="chips">
        <span class="chip" :class="{ active: !route.query.category }" @click="setQuery({ category: undefined })">All</span>
        <span v-for="c in cats?.items" :key="c.id" class="chip" :class="{ active: route.query.category === c.slug }" @click="setQuery({ category: c.slug })">{{ c.name }}</span>
      </div>
      <select style="width:auto" :value="query.sort" @change="setQuery({ sort: ($event.target as HTMLSelectElement).value })">
        <option value="newest">Newest</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="title">Name A–Z</option>
      </select>
    </div>

    <div v-if="pending" class="empty">Loading…</div>
    <div v-else-if="!data?.items.length" class="empty">No products found.</div>
    <div v-else class="grid">
      <ProductCard v-for="p in data.items" :key="p.id" :product="p" />
    </div>

    <div v-if="data && data.pages > 1" class="pagination">
      <button v-for="n in data.pages" :key="n" class="btn sm" :class="{ outline: n !== data.page }" @click="setQuery({ page: n })">{{ n }}</button>
    </div>
  </div>
</template>
