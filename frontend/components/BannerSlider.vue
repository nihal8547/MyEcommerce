<script setup lang="ts">
const props = defineProps<{ banners: any[] }>()
const { assetUrl } = useApi()
const current = ref(0)
const count = computed(() => props.banners.length)
let timer: ReturnType<typeof setInterval> | null = null

const go = (i: number) => { current.value = (i + count.value) % count.value }
function start() { stop(); if (count.value > 1) timer = setInterval(() => go(current.value + 1), 5000) }
function stop() { if (timer) clearInterval(timer); timer = null }
onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <section v-if="count" class="slider" @mouseenter="stop" @mouseleave="start">
    <div class="slides" :style="{ transform: `translateX(-${current * 100}%)` }">
      <div v-for="b in banners" :key="b.id" class="slide" :style="{ backgroundImage: `url(${assetUrl(b.image)})` }">
        <div class="slide-text">
          <h2>{{ b.title }}</h2>
          <p>{{ b.subtitle }}</p>
          <NuxtLink :to="b.link" class="btn">{{ b.button_text }} →</NuxtLink>
        </div>
      </div>
    </div>
    <template v-if="count > 1">
      <button class="arrow left" aria-label="Previous" @click="go(current - 1)">‹</button>
      <button class="arrow right" aria-label="Next" @click="go(current + 1)">›</button>
      <div class="dots">
        <button v-for="(b, i) in banners" :key="b.id" :class="{ on: i === current }" :aria-label="`Slide ${i + 1}`" @click="go(i)" />
      </div>
    </template>
  </section>
</template>

<style scoped>
.slider { position: relative; overflow: hidden; border-radius: 20px; margin-bottom: 40px; aspect-ratio: 8 / 3; min-height: 220px; background: #1e1b4b; }
.slides { display: flex; height: 100%; transition: transform .6s ease; }
.slide { flex: 0 0 100%; height: 100%; background-size: cover; background-position: center; display: flex; align-items: center; }
.slide-text { color: #fff; padding: 0 56px; max-width: 52%; }
.slide-text h2 { font-size: clamp(1.4rem, 4vw, 3rem); line-height: 1.1; margin-bottom: 10px; text-shadow: 0 2px 12px rgba(0, 0, 0, .25); }
.slide-text p { font-size: clamp(.85rem, 1.6vw, 1.15rem); opacity: .92; margin-bottom: 20px; }
.slide-text .btn { background: #fff; color: var(--brand); }
.slide-text .btn:hover { background: #eef2ff; }
.arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, .85); font-size: 1.6rem; line-height: 1; cursor: pointer; }
.arrow:hover { background: #fff; }
.arrow.left { left: 14px; } .arrow.right { right: 14px; }
.dots { position: absolute; bottom: 14px; left: 0; right: 0; display: flex; justify-content: center; gap: 8px; }
.dots button { width: 10px; height: 10px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, .5); cursor: pointer; padding: 0; }
.dots button.on { background: #fff; width: 26px; border-radius: 6px; }
@media (max-width: 640px) { .slide-text { padding: 0 20px; max-width: 70%; } .slide-text p { display: none; } }
</style>
