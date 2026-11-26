<script setup lang="ts">
const props = defineProps<{ banners: any[] }>()
const { assetUrl } = useApi()
const current = ref(0)
const count = computed(() => props.banners.length)
let timer: ReturnType<typeof setInterval> | null = null

const go = (i: number) => { current.value = (i + count.value) % count.value }
function start() { stop(); if (count.value > 1) timer = setInterval(() => go(current.value + 1), 6000) }
function stop() { if (timer) clearInterval(timer); timer = null }
onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <section v-if="count" class="slider" @mouseenter="stop" @mouseleave="start">
    <div class="slides" :style="{ transform: `translateX(-${current * 100}%)` }">
      <div v-for="b in banners" :key="b.id" class="slide" :style="{ backgroundImage: `url(${assetUrl(b.image)})` }">
        <div class="slide-overlay"></div>
        <div class="slide-text">
          <span class="slide-tag">Curated Drop</span>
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
.slider {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius);
  margin-bottom: 28px;
  aspect-ratio: 16 / 5.2;
  min-height: 250px;
  max-height: 360px;
  background: #09090b;
  box-shadow: var(--shadow-sm);
}
.slides {
  display: flex;
  height: 100%;
  transition: transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide {
  flex: 0 0 100%;
  height: 100%;
  background-size: cover;
  background-position: center right;
  display: flex;
  align-items: center;
  position: relative;
}
.slide-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(9, 9, 11, 0.88) 0%, rgba(9, 9, 11, 0.45) 55%, transparent 100%);
}
.slide-text {
  position: relative;
  z-index: 2;
  color: #fff;
  padding: 0 40px;
  max-width: 520px;
}
.slide-tag {
  display: inline-block;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--accent);
  margin-bottom: 8px;
  font-weight: 700;
}
.slide-text h2 {
  font-size: clamp(1.35rem, 2.5vw, 1.85rem);
  line-height: 1.15;
  margin-bottom: 8px;
  color: #fff;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.slide-text p {
  font-size: clamp(0.82rem, 1.2vw, 0.92rem);
  color: #d4d4d8;
  margin-bottom: 16px;
  line-height: 1.5;
}
.slide-text .btn {
  background: #fff;
  color: #09090b;
  padding: 8px 18px;
  font-size: 0.82rem;
}
.slide-text .btn:hover {
  background: #f4f4f5;
  box-shadow: 0 8px 20px rgba(255, 255, 255, 0.18);
}

.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(9, 9, 11, 0.55);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
}
.arrow:hover {
  background: #fff;
  color: #09090b;
}
.arrow.left { left: 24px; }
.arrow.right { right: 24px; }

.dots {
  position: absolute;
  bottom: 24px;
  left: 64px;
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 3;
}
.dots button {
  width: 24px;
  height: 3px;
  border-radius: 2px;
  border: 0;
  background: rgba(255, 255, 255, 0.35);
  cursor: pointer;
  padding: 0;
  transition: var(--transition);
}
.dots button.on {
  background: #fff;
  width: 48px;
}

@media (max-width: 768px) {
  .slide-text { padding: 0 28px; max-width: 85%; }
  .arrow { display: none; }
  .dots { left: 28px; }
}
</style>
