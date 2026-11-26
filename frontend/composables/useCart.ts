export interface CartItem { product_id: number; title: string; slug: string; price: number; image: string | null; quantity: number; stock: number }

export const useCart = () => {
  const items = useState<CartItem[]>('cart', () => [])
  const open = useState<boolean>('cartOpen', () => false)

  const count = computed(() => items.value.reduce((n, i) => n + i.quantity, 0))
  const subtotal = computed(() => Math.round(items.value.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100)

  function persist() { if (import.meta.client) localStorage.setItem('cart', JSON.stringify(items.value)) }
  function load() {
    if (!import.meta.client) return
    try { items.value = JSON.parse(localStorage.getItem('cart') || '[]') } catch { items.value = [] }
  }

  function add(p: any, qty = 1) {
    const found = items.value.find((i) => i.product_id === p.id)
    const max = p.stock ?? 99
    if (found) found.quantity = Math.min(found.quantity + qty, max)
    else items.value.push({ product_id: p.id, title: p.title, slug: p.slug, price: p.price, image: p.image, quantity: Math.min(qty, max), stock: max })
    persist(); open.value = true
  }
  function setQty(id: number, qty: number) {
    const it = items.value.find((i) => i.product_id === id)
    if (!it) return
    if (qty <= 0) return remove(id)
    it.quantity = Math.min(qty, it.stock)
    persist()
  }
  function remove(id: number) { items.value = items.value.filter((i) => i.product_id !== id); persist() }
  function clear() { items.value = []; persist() }

  return { items, open, count, subtotal, add, setQty, remove, clear, load }
}
