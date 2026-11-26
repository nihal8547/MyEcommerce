export default defineNuxtRouteMiddleware(() => {
  const { isAdmin, loggedIn } = useAuth()
  if (!loggedIn.value) return navigateTo('/login?redirect=/admin')
  if (!isAdmin.value) return navigateTo('/')
})
