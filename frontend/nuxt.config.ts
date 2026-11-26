export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  runtimeConfig: {
    apiBaseInternal: '',
    public: {
      apiBase: 'http://localhost:4000',
      storeName: 'TOYBOX',
    },
  },
  app: {
    head: {
      title: 'TOYBOX – Premium & Educational Toys for Kids | Qatar',
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap' },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Shop authentic LEGO, remote control cars, Montessori wooden toys, and plushies. Fast delivery across Qatar with Cash on Delivery.' },
        { name: 'theme-color', content: '#0f172a' },
      ],
    },
  },
})
