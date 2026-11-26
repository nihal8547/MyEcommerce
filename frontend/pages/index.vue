<script setup lang="ts">
const { api } = useApi()
const { data: featured } = await useAsyncData('featured', () => api('/products?featured=1&limit=8'))
const { data: cats } = await useAsyncData('cats', () => api('/categories'))
const { data: latest } = await useAsyncData('latest', () => api('/products?limit=4'))
const { data: banners } = await useAsyncData('banners', () => api('/banners'))

const emailSub = ref('')
const subDone = ref(false)
function subscribe() {
  if (emailSub.value) {
    subDone.value = true
    setTimeout(() => { emailSub.value = ''; subDone.value = false }, 3000)
  }
}
</script>

<template>
  <div>
    <!-- Hero Slider -->
    <BannerSlider v-if="banners?.items?.length" :banners="banners.items" />
    <section v-else class="hero">
      <span class="hero-tag">🌟 Joyful Playtime in Qatar</span>
      <h1>Where Imagination & Fun Come Alive!</h1>
      <p>Discover authentic LEGO, remote control monster trucks, Montessori wooden sets, and cuddly plushies.</p>
      <NuxtLink to="/products" class="btn">Explore All Toys →</NuxtLink>
    </section>

    <!-- Shop by Age Group Quick Strip -->
    <div class="age-strip">
      <div class="age-strip-title">Shop by Age:</div>
      <div class="age-pills">
        <NuxtLink to="/products?category=montessori-wooden" class="age-pill">
          <span class="ap-icon">👶</span>
          <span>Ages 0–2</span>
        </NuxtLink>
        <NuxtLink to="/products?category=plush-soft-toys" class="age-pill">
          <span class="ap-icon">🎨</span>
          <span>Ages 3–5</span>
        </NuxtLink>
        <NuxtLink to="/products?category=remote-control-vehicles" class="age-pill">
          <span class="ap-icon">🚀</span>
          <span>Ages 6–8</span>
        </NuxtLink>
        <NuxtLink to="/products?category=lego-building" class="age-pill">
          <span class="ap-icon">🧩</span>
          <span>Ages 9+</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Category Showcase -->
    <div class="row between wrap mb" style="margin-top:28px">
      <div>
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">Categories</span>
        <h2>Explore By Play Type</h2>
      </div>
      <NuxtLink to="/products" class="btn sm outline">View All Toys →</NuxtLink>
    </div>
    
    <div class="toy-categories-grid mb">
      <NuxtLink v-for="c in cats?.items" :key="c.id" :to="`/products?category=${c.slug}`" class="toy-cat-card">
        <div class="tc-name">{{ c.name }}</div>
        <div class="tc-count">{{ c.product_count }} items</div>
      </NuxtLink>
    </div>

    <!-- Featured Products -->
    <div class="row between wrap mb">
      <div>
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">Most Loved</span>
        <h2>Featured & Best Sellers</h2>
      </div>
      <NuxtLink to="/products?sort=newest" class="muted" style="font-size:0.85rem;font-weight:600">See All →</NuxtLink>
    </div>
    <div class="grid mb" style="margin-bottom:36px">
      <ProductCard v-for="p in featured?.items" :key="p.id" :product="p" />
    </div>

    <!-- Safety & Quality Guarantee Strip -->
    <section class="safety-banner">
      <div class="safety-item">
        <div class="safety-icon">🛡️</div>
        <div>
          <h4>100% Non-Toxic & Safe</h4>
          <p>BPA-free materials tested to European CE & GCC safety standards.</p>
        </div>
      </div>
      <div class="safety-item">
        <div class="safety-icon">⚡</div>
        <div>
          <h4>Fast Doha Delivery</h4>
          <p>Dispatched same-day from our Qatar warehouse.</p>
        </div>
      </div>
      <div class="safety-item">
        <div class="safety-icon">💵</div>
        <div>
          <h4>Cash on Delivery</h4>
          <p>Inspect toys upon arrival, pay with cash or card.</p>
        </div>
      </div>
      <div class="safety-item">
        <div class="safety-icon">🎁</div>
        <div>
          <h4>Gift Ready Packaging</h4>
          <p>Complimentary greeting cards & gift wrapping available.</p>
        </div>
      </div>
    </section>

    <!-- Editorial Spotlight / Story -->
    <section class="story-section">
      <div class="story-text">
        <h3>Screen-Free Play</h3>
        <h2>Hands-On Creativity & Endless Smiles</h2>
        <p>
          We curate toys that inspire real play — from building intricate LEGO supercars and racing all-terrain RC trucks
          to tactile Montessori wooden bridges. Made to spark curiosity, social play, and lasting memories.
        </p>
        <NuxtLink to="/products" class="btn">Discover Play Ideas →</NuxtLink>
      </div>
      <div class="story-visual">
        <img src="https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1200&q=80" alt="Children playing with toys" loading="lazy" />
      </div>
    </section>

    <!-- New Toy Arrivals -->
    <div class="row between wrap mb">
      <div>
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.12em;font-weight:700">Fresh In Store</span>
        <h2>New Toy Additions</h2>
      </div>
      <NuxtLink to="/products" class="muted" style="font-size:0.9rem;font-weight:600">Browse Full Catalog →</NuxtLink>
    </div>
    <div class="grid mb" style="margin-bottom:64px">
      <ProductCard v-for="p in latest?.items" :key="p.id" :product="p" />
    </div>

    <!-- Verified Parent Reviews -->
    <div style="text-align:center;margin-top:56px">
      <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.14em;font-weight:700">Happy Families</span>
      <h2>What Parents in Qatar Say</h2>
    </div>
    <div class="reviews-grid">
      <div class="review-card">
        <div>
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"Ordered the LEGO Technic set and RC monster truck for my son's birthday in Lusail. Delivery arrived in less than 24 hours in beautiful packaging!"</p>
        </div>
        <div class="review-author">
          <strong>Nasser Al-Thani</strong>
          <span class="review-verified">✓ Verified Parent</span>
        </div>
      </div>
      <div class="review-card">
        <div>
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"The Montessori wooden train track is solid beechwood and completely smooth. Safe for toddlers and very sturdy. Excellent customer service on WhatsApp."</p>
        </div>
        <div class="review-author">
          <strong>Fatima K.</strong>
          <span class="review-verified">✓ Verified Parent</span>
        </div>
      </div>
      <div class="review-card">
        <div>
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"The giant fluffy teddy bear is huge, super soft, and adorable. Great cash on delivery option made shopping completely stress-free."</p>
        </div>
        <div class="review-author">
          <strong>Maryam S.</strong>
          <span class="review-verified">✓ Verified Parent</span>
        </div>
      </div>
    </div>

    <!-- VIP ToyBox Club -->
    <section class="vip-club">
      <h2>Join The ToyBox Birthday Club 🎂</h2>
      <p>Register your children's birth months for special birthday discounts, surprise gifts, and priority sale access.</p>
      <form class="vip-form" @submit.prevent="subscribe">
        <input v-model="emailSub" type="email" placeholder="Enter your email address…" required />
        <button class="btn" type="submit">{{ subDone ? 'Joined ✓' : 'Join Club' }}</button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.age-strip {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--bg-subtle);
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  padding: 10px 20px;
  margin: 20px 0 36px;
  overflow-x: auto;
}
.age-strip-title {
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--ink);
  white-space: nowrap;
}
.age-pills {
  display: flex;
  gap: 10px;
}
.age-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  background: #fff;
  border: 1px solid var(--line);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  transition: var(--transition);
}
.age-pill:hover {
  background: var(--ink);
  color: #fff;
  border-color: var(--ink);
}

.toy-categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}
.toy-cat-card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 14px 12px;
  text-align: center;
  transition: var(--transition);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.toy-cat-card:hover {
  border-color: var(--ink);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}
.tc-name {
  font-weight: 700;
  font-size: 0.88rem;
  color: var(--ink);
  margin-bottom: 2px;
}
.tc-count {
  font-size: 0.74rem;
  color: var(--muted);
}

.safety-banner {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  background: #f8fafc;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px 22px;
  margin: 36px 0;
}
.safety-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.safety-icon {
  font-size: 1.3rem;
  flex-shrink: 0;
}
.safety-item h4 {
  font-size: 0.86rem;
  font-weight: 700;
  margin-bottom: 2px;
}
.safety-item p {
  font-size: 0.76rem;
  color: var(--muted);
  line-height: 1.4;
}
@media (max-width: 960px) {
  .safety-banner { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 560px) {
  .safety-banner { grid-template-columns: 1fr; }
}
</style>
