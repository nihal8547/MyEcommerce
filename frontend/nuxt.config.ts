export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  runtimeConfig: {
    // Server-side (SSR) API address. In Docker this is the internal service name.
    // Override with NUXT_API_BASE_INTERNAL. Falls back to the public URL when empty.
    apiBaseInternal: '',
    public: {
      // URL of the Node.js API as seen by the BROWSER (override with NUXT_PUBLIC_API_BASE)
      apiBase: 'http://localhost:4000',
      storeName: 'MyShop',
    },
  },
  app: {
    head: {
      title: 'MyShop – Online Store',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Shop the latest products online with fast delivery.' },
      ],
    },
  },
})
