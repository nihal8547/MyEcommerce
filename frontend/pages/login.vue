<script setup lang="ts">
const { login } = useAuth()
const route = useRoute()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

function fillAdmin() {
  email.value = 'admin@shop.com'
  password.value = 'Admin@12345'
}

async function submit() {
  error.value = ''
  busy.value = true
  try {
    const u = await login(email.value, password.value)
    await navigateTo((route.query.redirect as string) || (u.role === 'admin' ? '/admin' : '/account'))
  } catch (e: any) {
    error.value = e.message || 'Invalid credentials'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div style="max-width:440px;margin:40px auto 80px">
    <div class="card" style="padding:36px">
      <div style="text-align:center;margin-bottom:28px">
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.16em;font-weight:700">Account</span>
        <h1 style="font-size:1.8rem;margin-top:6px">Welcome Back</h1>
        <p class="muted" style="font-size:0.9rem">Sign in to track orders and save your preferences.</p>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Email Address</label>
          <input v-model="email" type="email" placeholder="you@domain.com" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input v-model="password" type="password" placeholder="••••••••" required />
        </div>
        
        <button class="btn block lg" style="margin-top:8px" :disabled="busy">
          {{ busy ? 'Authenticating…' : 'Sign In' }}
        </button>
      </form>

      <!-- Quick Admin Login Helper -->
      <div style="margin-top:20px;padding:12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;text-align:center">
        <div style="font-size:0.75rem;font-weight:700;color:#64748b;margin-bottom:6px">STORE MANAGER DEMO</div>
        <button type="button" class="btn sm outline" style="width:100%;font-size:0.8rem" @click="fillAdmin">
          🔑 Auto-Fill Admin (admin@shop.com)
        </button>
      </div>

      <div style="text-align:center;margin-top:24px;font-size:0.88rem;color:var(--muted)">
        Don't have an account? <NuxtLink to="/register" style="color:var(--ink);font-weight:600;text-decoration:underline">Create one</NuxtLink>
      </div>
    </div>
  </div>
</template>
