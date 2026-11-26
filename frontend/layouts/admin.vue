<script setup lang="ts">
const { logout, user } = useAuth()
const { config, loadConfig } = useShop()
const mobileNavOpen = ref(false)
const route = useRoute()

onMounted(() => {
  loadConfig()
})

watch(() => route.path, () => {
  mobileNavOpen.value = false
})
</script>

<template>
  <div class="admin-shell">
    <!-- Admin Topbar Header -->
    <header class="admin-topbar">
      <div class="admin-top-left">
        <button class="admin-menu-toggle" @click="mobileNavOpen = !mobileNavOpen" aria-label="Toggle Menu">
          <span>☰</span>
        </button>
        <NuxtLink to="/admin" class="admin-brand">
          <span class="admin-brand-icon">🧸</span>
          <span class="admin-brand-name">{{ config.storeName || 'TOYBOX' }}</span>
          <span class="admin-badge">ADMIN CONSOLE</span>
        </NuxtLink>
      </div>

      <div class="admin-top-right">
        <NuxtLink to="/" target="_blank" class="admin-storefront-btn">
          <span>↗</span> View Live Store
        </NuxtLink>
        <div class="admin-user-pill">
          <span class="user-avatar">👤</span>
          <span class="user-name">{{ user?.name || 'Store Admin' }}</span>
        </div>
        <button class="admin-logout-btn" @click="logout" title="Sign Out">
          Log Out
        </button>
      </div>
    </header>

    <div class="admin-body">
      <!-- Admin Sidebar Navigation -->
      <aside class="admin-nav" :class="{ 'mobile-open': mobileNavOpen }">
        <div class="nav-section-title">MANAGEMENT</div>
        
        <NuxtLink to="/admin" class="admin-link" :class="{ active: route.path === '/admin' }">
          <span class="link-icon">📊</span>
          <span class="link-title">Dashboard</span>
        </NuxtLink>

        <NuxtLink to="/admin/products" class="admin-link" :class="{ active: route.path.startsWith('/admin/products') }">
          <span class="link-icon">📦</span>
          <span class="link-title">Products Catalog</span>
        </NuxtLink>

        <NuxtLink to="/admin/categories" class="admin-link" :class="{ active: route.path.startsWith('/admin/categories') }">
          <span class="link-icon">🏷️</span>
          <span class="link-title">Categories</span>
        </NuxtLink>

        <NuxtLink to="/admin/banners" class="admin-link" :class="{ active: route.path.startsWith('/admin/banners') }">
          <span class="link-icon">🖼️</span>
          <span class="link-title">Hero Banners</span>
        </NuxtLink>

        <NuxtLink to="/admin/settings" class="admin-link" :class="{ active: route.path.startsWith('/admin/settings') }">
          <span class="link-icon">⚙️</span>
          <span class="link-title">Store & Front Settings</span>
        </NuxtLink>

        <div class="nav-section-title" style="margin-top:20px">SALES & DISPATCH</div>

        <NuxtLink to="/admin/orders" class="admin-link" :class="{ active: route.path.startsWith('/admin/orders') }">
          <span class="link-icon">🛍️</span>
          <span class="link-title">Orders</span>
        </NuxtLink>

        <div class="sidebar-spacer" style="flex:1;min-height:24px"></div>

        <!-- Store quick status widget -->
        <div class="admin-sidebar-card">
          <div style="font-size:0.75rem;font-weight:700;color:#94a3b8;margin-bottom:4px">STORE STATUS</div>
          <div style="font-size:0.85rem;color:#f8fafc;display:flex;align-items:center;gap:6px">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e"></span>
            Online & Accepting COD
          </div>
          <div style="font-size:0.75rem;color:#64748b;margin-top:4px">Qatar Currency: {{ config.currency }}</div>
        </div>
      </aside>

      <!-- Backdrop for mobile drawer -->
      <div v-if="mobileNavOpen" class="admin-backdrop" @click="mobileNavOpen = false"></div>

      <!-- Main Content Area -->
      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

/* Topbar */
.admin-topbar {
  height: 64px;
  background: #0f172a;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}
.admin-top-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.admin-menu-toggle {
  display: none;
  background: none;
  border: none;
  color: #fff;
  font-size: 1.4rem;
  cursor: pointer;
}
.admin-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #fff;
}
.admin-brand-icon {
  font-size: 1.3rem;
}
.admin-brand-name {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.admin-badge {
  font-size: 0.65rem;
  font-weight: 800;
  background: #f59e0b;
  color: #000;
  padding: 2px 7px;
  border-radius: 4px;
  letter-spacing: 0.08em;
}

.admin-top-right {
  display: flex;
  align-items: center;
  gap: 14px;
}
.admin-storefront-btn {
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}
.admin-storefront-btn:hover {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
}
.admin-user-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: #94a3b8;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.04);
}
.user-name {
  color: #f1f5f9;
  font-weight: 600;
}
.admin-logout-btn {
  background: transparent;
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.admin-logout-btn:hover {
  background: #ef4444;
  color: #fff;
}

/* Body layout */
.admin-body {
  display: flex;
  flex: 1;
}

/* Sidebar */
.admin-nav {
  width: 250px;
  background: #1e293b;
  color: #94a3b8;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
  border-right: 1px solid #334155;
  min-height: calc(100vh - 64px);
}
.nav-section-title {
  font-size: 0.68rem;
  font-weight: 800;
  color: #64748b;
  letter-spacing: 0.12em;
  padding: 6px 12px;
}
.admin-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.15s ease;
}
.admin-link:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}
.admin-link.active {
  background: #f59e0b;
  color: #0f172a;
  font-weight: 700;
}
.link-icon {
  font-size: 1.15rem;
}
.admin-sidebar-card {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 12px;
  margin-top: 16px;
}

/* Main Content */
.admin-content {
  flex: 1;
  padding: 36px 40px;
  background: #f8fafc;
  overflow-x: hidden;
  max-width: 1400px;
}

@media (max-width: 900px) {
  .admin-menu-toggle {
    display: block;
  }
  .admin-nav {
    position: fixed;
    top: 64px;
    bottom: 0;
    left: -260px;
    z-index: 45;
    transition: left 0.25s ease;
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
  }
  .admin-nav.mobile-open {
    left: 0;
  }
  .admin-backdrop {
    position: fixed;
    inset: 64px 0 0 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 40;
  }
  .admin-content {
    padding: 20px 16px;
  }
  .admin-user-pill {
    display: none;
  }
}
</style>
