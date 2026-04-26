import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface LocalCartItem {
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  merchantId: number
  merchantName: string
}

const CART_KEY = 'cart_items'

export const useCartStore = defineStore('cart', () => {
  const items = ref<LocalCartItem[]>(JSON.parse(localStorage.getItem(CART_KEY) || '[]'))

  const totalPrice = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const count = computed(() => totalCount.value)

  const saveToStorage = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items.value))
  }

  const addItem = (item: LocalCartItem) => {
    const existingItem = items.value.find(
      (i) => i.productId === item.productId && i.merchantId === item.merchantId
    )
    if (existingItem) {
      existingItem.quantity += item.quantity
    } else {
      items.value.push({ ...item })
    }
    saveToStorage()
  }

  const removeItem = (productId: number, merchantId: number) => {
    const index = items.value.findIndex(
      (i) => i.productId === productId && i.merchantId === merchantId
    )
    if (index > -1) {
      items.value.splice(index, 1)
      saveToStorage()
    }
  }

  const updateQuantity = (productId: number, merchantId: number, quantity: number) => {
    const item = items.value.find(
      (i) => i.productId === productId && i.merchantId === merchantId
    )
    if (item) {
      if (quantity <= 0) {
        removeItem(productId, merchantId)
      } else {
        item.quantity = quantity
        saveToStorage()
      }
    }
  }

  const clearCart = () => {
    items.value = []
    saveToStorage()
  }

  const loadFromStorage = () => {
    const savedCart = localStorage.getItem(CART_KEY)
    if (savedCart) {
      items.value = JSON.parse(savedCart)
    }
  }

  return {
    items,
    count,
    totalPrice,
    totalCount,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    loadFromStorage
  }
})