<script setup lang="ts">
const { api } = useApi()
const route = useRoute()
const router = useRouter()

const query = computed(() => ({
  q: route.query.q || '',
  category: route.query.category || '',
  sort: route.query.sort || 'newest',
  page: route.query.page || 1,
}))

const { data, pending } = await useAsyncData(
  'shop-products',
  () => api('/products?' + new URLSearchParams({ ...(query.value as any), limit: '12' }).toString()),
  { watch: [query] }
)
const { data: cats } = await useAsyncData('shop-cats', () => api('/categories'))

function setQuery(patch: Record<string, any>) {
  router.push({ query: { ...route.query, page: 1, ...patch } })
}
</script>

<template>
  <div>
    <div class="row between wrap mb" style="align-items:flex-end">
      <div>
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.14em;font-weight:700">Catalog</span>
        <h1>{{ route.query.q ? `Search for “${route.query.q}”` : 'All Toys & Games' }}</h1>
        <p class="muted">{{ data?.total || 0 }} toys available</p>
      </div>
      
      <div class="row" style="gap:12px">
        <label style="font-size:0.85rem;font-weight:600;color:var(--muted)">Sort by:</label>
        <select style="width:auto;min-width:180px;border-radius:var(--radius-full)" :value="query.sort" @change="setQuery({ sort: ($event.target as HTMLSelectElement).value })">
          <option value="newest">Newest Arrivals</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="title">Alphabetical (A–Z)</option>
        </select>
      </div>
    </div>

    <!-- Category Filters -->
    <div class="chips mb" style="margin-bottom:36px">
      <span class="chip" :class="{ active: !route.query.category }" @click="setQuery({ category: undefined })">All</span>
      <span
        v-for="c in cats?.items"
        :key="c.id"
        class="chip"
        :class="{ active: route.query.category === c.slug }"
        @click="setQuery({ category: c.slug })"
      >
        {{ c.name }}
      </span>
    </div>

    <!-- Product Grid State -->
    <div v-if="pending" class="empty">Loading collection…</div>
    <div v-else-if="!data?.items.length" class="empty">
      <p style="font-size:1.15rem;margin-bottom:12px">No items found matching your criteria.</p>
      <button class="btn sm" @click="setQuery({ category: undefined, q: undefined })">Clear Filters</button>
    </div>
    <div v-else class="grid">
      <ProductCard v-for="p in data.items" :key="p.id" :product="p" />
    </div>

    <!-- Pagination -->
    <div v-if="data && data.pages > 1" class="pagination">
      <button
        v-for="n in data.pages"
        :key="n"
        class="btn sm"
        :class="{ outline: n !== Number(data.page) }"
        @click="setQuery({ page: n })"
      >
        {{ n }}
      </button>
    </div>
  </div>
</template>
