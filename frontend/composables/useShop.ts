// Store-wide config (currency, shipping) + price formatting.
export const useShop = () => {
  const config = useState<{ currency: string; shippingFlat: number; freeShippingOver: number; taxRate: number }>('shopConfig', () => ({
    currency: 'QAR', shippingFlat: 0, freeShippingOver: 0, taxRate: 0,
  }))
  const { api } = useApi()

  async function loadConfig() {
    try { config.value = await api('/config') } catch { /* keep defaults */ }
  }
  const money = (n: number) => `${config.value.currency} ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

  return { config, loadConfig, money }
}
