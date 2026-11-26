export interface User { id: number; name: string; email: string; role: 'customer' | 'admin' }

export const useAuth = () => {
  const user = useState<User | null>('user', () => null)
  const token = useCookie<string | null>('token', { maxAge: 60 * 60 * 24 * 7, sameSite: 'lax' })
  const { api } = useApi()

  const isAdmin = computed(() => user.value?.role === 'admin')
  const loggedIn = computed(() => !!user.value)

  async function fetchUser() {
    if (!token.value) { user.value = null; return }
    try { user.value = (await api('/auth/me')).user }
    catch { token.value = null; user.value = null }
  }

  async function login(email: string, password: string) {
    const r = await api('/auth/login', { method: 'POST', body: { email, password } })
    token.value = r.token; user.value = r.user
    return r.user as User
  }

  async function register(name: string, email: string, password: string) {
    const r = await api('/auth/register', { method: 'POST', body: { name, email, password } })
    token.value = r.token; user.value = r.user
    return r.user as User
  }

  function logout() { token.value = null; user.value = null; navigateTo('/') }

  return { user, isAdmin, loggedIn, fetchUser, login, register, logout }
}
