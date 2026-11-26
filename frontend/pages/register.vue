<script setup lang="ts">
const { register } = useAuth()
const route = useRoute()
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await register(name.value, email.value, password.value)
    await navigateTo((route.query.redirect as string) || '/account')
  } catch (e: any) {
    error.value = e.message || 'Registration failed'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div style="max-width:440px;margin:40px auto 80px">
    <div class="card" style="padding:36px">
      <div style="text-align:center;margin-bottom:28px">
        <span class="muted" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.16em;font-weight:700">Membership</span>
        <h1 style="font-size:1.8rem;margin-top:6px">Join The Atelier</h1>
        <p class="muted" style="font-size:0.9rem">Create an account for expedited checkout & private drops.</p>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <form @submit.prevent="submit">
        <div class="field">
          <label>Full Name</label>
          <input v-model="name" placeholder="John Doe" required />
        </div>
        <div class="field">
          <label>Email Address</label>
          <input v-model="email" type="email" placeholder="you@domain.com" required />
        </div>
        <div class="field">
          <label>Password</label>
          <input v-model="password" type="password" placeholder="At least 6 characters" minlength="6" required />
        </div>
        
        <button class="btn block lg" style="margin-top:8px" :disabled="busy">
          {{ busy ? 'Creating Account…' : 'Create Account' }}
        </button>
      </form>

      <div style="text-align:center;margin-top:24px;font-size:0.88rem;color:var(--muted)">
        Already have an account? <NuxtLink to="/login" style="color:var(--ink);font-weight:600;text-decoration:underline">Sign In</NuxtLink>
      </div>
    </div>
  </div>
</template>
