// Runs on app start: loads store config, restores session and cart.
export default defineNuxtPlugin(async () => {
  const { loadConfig } = useShop()
  const { fetchUser } = useAuth()
  const cart = useCart()
  await Promise.all([loadConfig(), fetchUser()])
  cart.load()
})
