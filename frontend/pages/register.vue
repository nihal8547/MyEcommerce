<script setup lang="ts">
const { register } = useAuth()
const form = reactive({ name: '', email: '', password: '' })
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''; busy.value = true
  try { await register(form.name, form.email, form.password); await navigateTo('/account') }
  catch (e: any) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <div class="card" style="max-width:420px;margin:0 auto">
    <h1>Create account</h1>
    <p v-if="error" class="error">{{ error }}</p>
    <form @submit.prevent="submit">
      <div class="field"><label>Full name</label><input v-model="form.name" required /></div>
      <div class="field"><label>Email</label><input v-model="form.email" type="email" required /></div>
      <div class="field"><label>Password (min 6 characters)</label><input v-model="form.password" type="password" minlength="6" required /></div>
      <button class="btn block" :disabled="busy">{{ busy ? 'Creating…' : 'Sign up' }}</button>
    </form>
    <p class="muted mt">Already registered? <NuxtLink to="/login" style="color:var(--brand)">Log in</NuxtLink></p>
  </div>
</template>
