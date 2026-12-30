import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '../api/user'

interface CartState {
  cartItems: CartItem[]
  loading: boolean
  error: string | null

  addToCart: (data: { productId: number; quantity: number }) => Promise<void>

  removeFromCart: (cartId: number) => Promise<void>

  updateQuantity: (cartId: number, quantity: number) => Promise<void>

  clearCart: () => Promise<void>

  syncCart: () => Promise<void>

  batchRemoveFromCart: (ids: number[]) => Promise<void>

  clearError: () => void
}

const STORAGE_KEY = 'petshop_cart_state'

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartItems: [],
      loading: false,
      error: null,

      addToCart: async (data) => {
        set({ loading: true, error: null })
        try {
          const { addToCart: apiAddToCart } = await import('../api/user')
          await apiAddToCart(data)
          set({ loading: false })
          await get().syncCart()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '添加商品到购物车失败'
          set({ error: errorMessage, loading: false })
        }
      },

      removeFromCart: async (cartId) => {
        set({ loading: true, error: null })
        try {
          const { removeFromCart } = await import('../api/user')
          await removeFromCart(cartId)
          set((state) => ({
            cartItems: state.cartItems.filter((item) => item.id !== cartId),
            loading: false,
          }))
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '移除商品失败'
          set({ error: errorMessage, loading: false })
        }
      },

      updateQuantity: async (cartId, quantity) => {
        set({ loading: true, error: null })
        try {
          const { updateCartItem } = await import('../api/user')
          await updateCartItem(cartId, quantity)
          set((state) => ({
            cartItems: state.cartItems.map((item) =>
              item.id === cartId ? { ...item, quantity } : item
            ),
            loading: false,
          }))
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '更新数量失败'
          set({ error: errorMessage, loading: false })
        }
      },

      clearCart: async () => {
        set({ loading: true, error: null })
        try {
          const { getCartList } = await import('../api/user')
          const cart = await getCartList()
          const ids = (cart as any).data.map((item) => item.id)
          if (ids.length > 0) {
            const { batchRemoveFromCart } = await import('../api/user')
            await batchRemoveFromCart(ids)
          }
          set({ cartItems: [], loading: false })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '清空购物车失败'
          set({ error: errorMessage, loading: false })
        }
      },

      syncCart: async () => {
        set({ loading: true, error: null })
        try {
          const { getCartList } = await import('../api/user')
          const cart = await getCartList()
          set({ cartItems: (cart as any).data, loading: false })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '同步购物车失败'
          set({ error: errorMessage, loading: false })
        }
      },

      batchRemoveFromCart: async (ids) => {
        set({ loading: true, error: null })
        try {
          const { batchRemoveFromCart } = await import('../api/user')
          await batchRemoveFromCart(ids)
          set((state) => ({
            cartItems: state.cartItems.filter((item) => !ids.includes(item.id)),
            loading: false,
          }))
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '批量移除商品失败'
          set({ error: errorMessage, loading: false })
        }
      },

      clearError: () => {
        set({ error: null })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        cartItems: state.cartItems,
      }),
    }
  )
)

export const useCartSelectors = () => {
  const cartItems = useCartStore((state) => state.cartItems)

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return {
    itemCount,
    totalPrice,
    totalQuantity,
  }
}

export default useCartStore
