<script setup lang="ts">
const { user, isAdmin, logout } = useAuth()
const cart = useCart()
const { config, money } = useShop()
const { public: cfg } = useRuntimeConfig()
const q = ref('')
const mobileMenuOpen = ref(false)
const mobileSearchOpen = ref(false)
const route = useRoute()

watch(() => route.fullPath, () => {
  cart.open.value = false
  mobileMenuOpen.value = false
  mobileSearchOpen.value = false
})

function search() {
  if (q.value.trim()) {
    navigateTo({ path: '/products', query: { q: q.value.trim() } })
    mobileSearchOpen.value = false
  }
}
</script>

<template>
  <div class="site-wrapper">
    <!-- Simple Topbar -->
    <div v-if="config.announcementActive !== false" class="topbar">
      <span>{{ config.announcementText || `🚚 Free Qatar Delivery on orders > ${money(config.freeShippingOver || 200)} • 💵 Cash on Delivery • 🛡️ 100% Child-Safe` }}</span>
    </div>

    <!-- Header -->
    <header class="header">
      <div class="container simple-navbar">
        <!-- Mobile Hamburger Toggle -->
        <button class="mobile-menu-btn" @click="mobileMenuOpen = true" aria-label="Open Navigation Menu">
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
        </button>

        <!-- Brand Logo -->
        <NuxtLink to="/" class="logo">
          <span style="margin-right:4px">🧸</span>{{ cfg.storeName }}
        </NuxtLink>

        <!-- Desktop Navigation Links -->
        <nav class="nav">
          <NuxtLink to="/">Home</NuxtLink>
          <NuxtLink to="/products">All Toys</NuxtLink>
          <NuxtLink to="/products?category=lego-building">LEGO</NuxtLink>
          <NuxtLink to="/products?category=remote-control-vehicles">RC & Cars</NuxtLink>
          <NuxtLink to="/products?category=plush-soft-toys">Plushies</NuxtLink>
          <NuxtLink to="/products?category=montessori-wooden">Montessori</NuxtLink>
        </nav>

        <!-- Desktop Search Bar -->
        <form class="search desktop-search" @submit.prevent="search">
          <span class="search-icon">🔍</span>
          <input v-model="q" placeholder="Search toys, LEGO, cars..." />
        </form>

        <!-- Header Actions -->
        <div class="row header-actions">
          <!-- Mobile Search Trigger Icon -->
          <button class="mobile-search-toggle" @click="mobileSearchOpen = !mobileSearchOpen" aria-label="Search">
            🔍
          </button>

          <template v-if="user">
            <NuxtLink v-if="isAdmin" to="/admin" class="icon-btn hide-mobile admin-portal-pill">⚙️ Admin Panel</NuxtLink>
            <NuxtLink to="/account" class="icon-btn hide-mobile">{{ user.name.split(' ')[0] }}</NuxtLink>
            <button class="icon-btn hide-mobile" @click="logout" title="Log out">Logout</button>
          </template>
          <NuxtLink v-else to="/login" class="icon-btn hide-mobile">Login</NuxtLink>

          <!-- Cart Button -->
          <button class="cart-pill-btn" @click="cart.open.value = true" aria-label="Open Cart">
            <span class="cart-icon">🛒</span>
            <span class="cart-text">Cart</span>
            <span class="badge">{{ cart.count.value }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Search Bar -->
      <div v-if="mobileSearchOpen" class="mobile-search-dropdown">
        <form class="container" @submit.prevent="search">
          <div class="mobile-search-input-wrap">
            <span class="search-icon">🔍</span>
            <input
              v-model="q"
              placeholder="Search toys, LEGO, games..."
              autofocus
            />
            <button type="button" class="search-clear-btn" @click="mobileSearchOpen = false">✕</button>
          </div>
        </form>
      </div>
    </header>

    <!-- Mobile Slide-In Navigation Drawer -->
    <template v-if="mobileMenuOpen">
      <div class="mobile-drawer-backdrop" @click="mobileMenuOpen = false" />
      <aside class="mobile-drawer">
        <div class="mobile-drawer-header">
          <div class="logo">
            <span>🧸</span> {{ cfg.storeName }}
          </div>
          <button class="icon-btn" @click="mobileMenuOpen = false" aria-label="Close Menu">✕</button>
        </div>

        <div class="mobile-drawer-body">
          <div class="drawer-section-title">Toy Categories</div>
          <div class="mobile-nav-list">
            <NuxtLink to="/products" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🌈</span> All Toys & Games
            </NuxtLink>
            <NuxtLink to="/products?category=lego-building" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🧩</span> LEGO & Construction
            </NuxtLink>
            <NuxtLink to="/products?category=remote-control-vehicles" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🏎️</span> Remote Control & Cars
            </NuxtLink>
            <NuxtLink to="/products?category=plush-soft-toys" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🧸</span> Plushies & Cuddle Bears
            </NuxtLink>
            <NuxtLink to="/products?category=action-figures-heroes" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🦸</span> Action Figures & Heroes
            </NuxtLink>
            <NuxtLink to="/products?category=montessori-wooden" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🪵</span> Montessori Wooden Toys
            </NuxtLink>
            <NuxtLink to="/products?category=stem-learning" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🔬</span> STEM & Science Kits
            </NuxtLink>
            <NuxtLink to="/products?category=board-games-puzzles" class="mobile-nav-link" @click="mobileMenuOpen = false">
              <span>🎲</span> Family Board Games
            </NuxtLink>
          </div>

          <div class="drawer-section-title" style="margin-top:24px">Shop By Age</div>
          <div class="mobile-age-grid">
            <NuxtLink to="/products?category=montessori-wooden" class="mobile-age-btn" @click="mobileMenuOpen = false">Ages 0–2</NuxtLink>
            <NuxtLink to="/products?category=plush-soft-toys" class="mobile-age-btn" @click="mobileMenuOpen = false">Ages 3–5</NuxtLink>
            <NuxtLink to="/products?category=remote-control-vehicles" class="mobile-age-btn" @click="mobileMenuOpen = false">Ages 6–8</NuxtLink>
            <NuxtLink to="/products?category=lego-building" class="mobile-age-btn" @click="mobileMenuOpen = false">Ages 9+</NuxtLink>
          </div>

          <div class="drawer-section-title" style="margin-top:28px">Account & Support</div>
          <div class="mobile-nav-list">
            <template v-if="user">
              <NuxtLink v-if="isAdmin" to="/admin" class="mobile-nav-link" @click="mobileMenuOpen = false">
                <span>📊</span> Admin Console
              </NuxtLink>
              <NuxtLink to="/account" class="mobile-nav-link" @click="mobileMenuOpen = false">
                <span>👤</span> My Account ({{ user.name }})
              </NuxtLink>
              <a href="#" class="mobile-nav-link" style="color:var(--danger)" @click.prevent="logout">
                <span>🚪</span> Sign Out
              </a>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="mobile-nav-link" @click="mobileMenuOpen = false">
                <span>🔑</span> Sign In
              </NuxtLink>
              <NuxtLink to="/register" class="mobile-nav-link" @click="mobileMenuOpen = false">
                <span>✨</span> Create an Account
              </NuxtLink>
            </template>
            <a href="https://wa.me/97444001234" target="_blank" rel="noopener" class="mobile-nav-link" style="color:#16a34a">
              <span>💬</span> WhatsApp Toy Concierge
            </a>
          </div>
        </div>
      </aside>
    </template>

    <CartDrawer />
    
    <!-- Main Content Area -->
    <main class="container page">
      <slot />
    </main>

    <!-- Proper Toy Store Footer -->
    <AppFooter />

    <!-- Sticky Mobile Bottom Navigation Bar -->
    <nav class="mobile-bottom-nav">
      <NuxtLink to="/" class="mb-nav-item">
        <span class="mb-icon">🏠</span>
        <span class="mb-label">Home</span>
      </NuxtLink>

      <NuxtLink to="/products" class="mb-nav-item">
        <span class="mb-icon">🧸</span>
        <span class="mb-label">Toys</span>
      </NuxtLink>

      <button class="mb-nav-item" @click="mobileSearchOpen = !mobileSearchOpen" aria-label="Search Toys">
        <span class="mb-icon">🔍</span>
        <span class="mb-label">Search</span>
      </button>

      <button class="mb-nav-item" @click="cart.open.value = true" aria-label="View Cart">
        <span class="mb-icon mb-cart-wrap">
          🛒
          <span v-if="cart.count.value" class="mb-cart-badge">{{ cart.count.value }}</span>
        </span>
        <span class="mb-label">Cart</span>
      </button>

      <NuxtLink :to="user ? '/account' : '/login'" class="mb-nav-item">
        <span class="mb-icon">👤</span>
        <span class="mb-label">{{ user ? user.name.split(' ')[0] : 'Account' }}</span>
      </NuxtLink>
    </nav>
  </div>
</template>

<style scoped>
.site-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.simple-navbar {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 58px;
}

/* Mobile Hamburger Button */
.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  flex-direction: column;
  gap: 4px;
  justify-content: center;
}
.hamburger-bar {
  width: 20px;
  height: 2px;
  background: var(--ink);
  border-radius: 2px;
  transition: var(--transition);
}

.cart-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  background: var(--ink);
  color: #fff;
  font-weight: 600;
  font-size: 0.82rem;
  border: none;
  cursor: pointer;
  transition: var(--transition);
  flex-shrink: 0;
}
.cart-pill-btn:hover {
  background: #27272a;
}
.cart-pill-btn .badge {
  background: #f59e0b;
  color: #000;
  font-weight: 800;
}

.admin-portal-pill {
  background: #f59e0b !important;
  color: #000 !important;
  font-weight: 700 !important;
  border: none !important;
  padding: 6px 12px !important;
  border-radius: var(--radius-full) !important;
  font-size: 0.82rem !important;
}
.header-actions {
  margin-left: auto;
  gap: 10px;
  align-items: center;
}

.mobile-search-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.15rem;
  cursor: pointer;
  padding: 8px;
  color: var(--ink);
}

/* Mobile Search Dropdown */
.mobile-search-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  padding: 12px 0 16px;
  border-bottom: 1px solid var(--line);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  z-index: 39;
}
.mobile-search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.mobile-search-input-wrap input {
  padding: 10px 40px 10px 38px;
  border-radius: var(--radius-full);
  border: 1px solid var(--line);
  width: 100%;
  font-size: 16px; /* Prevents auto zoom in iOS */
}
.search-clear-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 1rem;
}

/* Mobile Slide-In Drawer */
.mobile-drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 60;
}
.mobile-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(340px, 86%);
  background: #fff;
  z-index: 61;
  display: flex;
  flex-direction: column;
  box-shadow: 10px 0 40px rgba(0, 0, 0, 0.15);
  animation: slideInLeft 0.25s ease-out;
}
@keyframes slideInLeft {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}
.mobile-drawer-header {
  padding: 20px;
  border-bottom: 1px solid var(--line-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mobile-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}
.drawer-section-title {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-weight: 700;
  color: var(--muted);
  margin-bottom: 12px;
}
.mobile-nav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  color: var(--ink);
  font-weight: 600;
  font-size: 0.92rem;
  transition: var(--transition);
}
.mobile-nav-link:hover {
  background: var(--bg-subtle);
}
.mobile-age-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mobile-age-btn {
  padding: 8px 12px;
  text-align: center;
  border: 1px solid var(--line);
  border-radius: var(--radius-full);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink);
  background: var(--bg-subtle);
}
.mobile-age-btn:hover {
  background: var(--ink);
  color: #fff;
}

/* Sticky Mobile Bottom Navigation */
.mobile-bottom-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-top: 1px solid var(--line);
  z-index: 45;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.06);
}
.mb-nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 6px 0;
  transition: var(--transition);
}
.mb-nav-item.router-link-exact-active,
.mb-nav-item:active {
  color: var(--ink);
}
.mb-icon {
  font-size: 1.25rem;
  line-height: 1;
  position: relative;
}
.mb-label {
  font-size: 0.68rem;
  font-weight: 600;
  margin-top: 3px;
  letter-spacing: 0.02em;
}
.mb-cart-wrap {
  display: inline-block;
  position: relative;
}
.mb-cart-badge {
  position: absolute;
  top: -4px;
  right: -8px;
  background: #f59e0b;
  color: #000;
  border-radius: var(--radius-full);
  font-size: 0.65rem;
  font-weight: 800;
  padding: 1px 5px;
  min-width: 16px;
  text-align: center;
}

/* Media Queries for Mobile Responsiveness */
@media (max-width: 860px) {
  .nav { display: none !important; }
  .desktop-search { display: none !important; }
  .hide-mobile { display: none !important; }
  .mobile-menu-btn { display: flex; }
  .mobile-search-toggle { display: block; }
  .mobile-bottom-nav { display: flex; }
  .cart-text { display: none; }
  .cart-pill-btn { padding: 8px 12px; }
  .simple-navbar { height: 60px; }
  .page { padding-bottom: 96px !important; } /* Prevents bottom nav overlap */
}
</style>
