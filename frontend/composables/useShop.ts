// Store-wide config (currency, shipping, dynamic settings) + price formatting.
export interface ShopConfig {
  currency: string
  shippingFlat: number
  freeShippingOver: number
  taxRate: number
  storeName?: string
  storeTagline?: string
  announcementText?: string
  announcementActive?: boolean
  supportPhone?: string
  supportWhatsapp?: string
  supportEmail?: string
  storeAddress?: string
}

export const useShop = () => {
  const config = useState<ShopConfig>('shopConfig', () => ({
    currency: 'QAR',
    shippingFlat: 15,
    freeShippingOver: 200,
    taxRate: 0,
    storeName: 'TOYBOX',
    storeTagline: 'Premium Toys & Playthings',
    announcementText: '🚚 Free Qatar Delivery on orders > QAR 200 • 💵 Cash on Delivery • 🛡️ 100% Child-Safe',
    announcementActive: true,
    supportPhone: '+974 4400 1234',
    supportWhatsapp: '+974 5511 2233',
    supportEmail: 'support@toybox.qa',
    storeAddress: 'Al Waab St, Doha, Qatar',
  }))
  const { api } = useApi()

  async function loadConfig() {
    try {
      const data = await api('/config')
      config.value = { ...config.value, ...data }
    } catch {
      /* keep defaults */
    }
  }

  const money = (n: number) =>
    `${config.value.currency || 'QAR'} ${Number(n || 0).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`

  return { config, loadConfig, money }
}
