import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem } from '@/types'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref<CartItem[]>([])
  const loading = ref(false)

  const totalCount = computed(() => {
    return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const selectedItems = computed(() => {
    return cartItems.value.filter(item => item.selected)
  })

  const selectedCount = computed(() => {
    return selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return selectedItems.value.reduce((sum, item) => {
      return sum + item.product.price * item.quantity
    }, 0)
  })

  const isAllSelected = computed(() => {
    return cartItems.value.length > 0 && cartItems.value.every(item => item.selected)
  })

  function setCartItems(items: CartItem[]) {
    cartItems.value = items
  }

  function updateItemSelection(id: number, selected: boolean) {
    const item = cartItems.value.find(i => i.id === id)
    if (item) {
      item.selected = selected
    }
  }

  function selectAll(selected: boolean) {
    cartItems.value.forEach(item => {
      item.selected = selected
    })
  }

  function removeItem(id: number) {
    const index = cartItems.value.findIndex(item => item.id === id)
    if (index > -1) {
      cartItems.value.splice(index, 1)
    }
  }

  function clearCart() {
    cartItems.value = []
  }

  return {
    cartItems,
    loading,
    totalCount,
    selectedItems,
    selectedCount,
    totalPrice,
    isAllSelected,
    setCartItems,
    updateItemSelection,
    selectAll,
    removeItem,
    clearCart
  }
})
