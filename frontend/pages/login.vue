<script setup lang="ts">
const { login } = useAuth()
const route = useRoute()
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''; busy.value = true
  try {
    const u = await login(email.value, password.value)
    await navigateTo((route.query.redirect as string) || (u.role === 'admin' ? '/admin' : '/account'))
  } catch (e: any) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <div class="card" style="max-width:420px;margin:0 auto">
    <h1>Log in</h1>
    <p class="muted mb">Welcome back!</p>
    <p v-if="error" class="error">{{ error }}</p>
    <form @submit.prevent="submit">
      <div class="field"><label>Email</label><input v-model="email" type="email" required /></div>
      <div class="field"><label>Password</label><input v-model="password" type="password" required /></div>
      <button class="btn block" :disabled="busy">{{ busy ? 'Signing in…' : 'Log in' }}</button>
    </form>
    <p class="muted mt">No account? <NuxtLink to="/register" style="color:var(--brand)">Create one</NuxtLink></p>
  </div>
</template>
