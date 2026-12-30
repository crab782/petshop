import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ProductOrder, OrderDetail, OrderStats } from '../api/user'

interface OrderStatsExtended extends OrderStats {
  weekGrowth?: number
  monthGrowth?: number
}

interface OrderState {
  orders: ProductOrder[]
  selectedOrder: OrderDetail | null
  orderStats: OrderStatsExtended | null
  loading: boolean
  error: string | null

  fetchOrders: (params?: {
    status?: string
    keyword?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) => Promise<void>

  selectOrder: (order: OrderDetail | null) => void

  createOrder: (data: {
    productId: number
    addressId: number
    quantity: number
  }) => Promise<void>

  updateOrderStatus: (orderId: number, status: string) => void

  cancelOrder: (orderId: number, reason?: string) => Promise<void>

  fetchOrderStats: (startDate?: string, endDate?: string) => Promise<void>

  clearError: () => void

  clearAll: () => void
}

const STORAGE_KEY = 'petshop_order_state'

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      selectedOrder: null,
      orderStats: null,
      loading: false,
      error: null,

      fetchOrders: async (params) => {
        set({ loading: true, error: null })
        try {
          const { getProductOrders } = await import('../api/user')
          const response = await getProductOrders(params)
          set({
            orders: (response as any).data.data,
            loading: false,
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '获取订单列表失败'
          set({ error: errorMessage, loading: false })
        }
      },

      selectOrder: (order) => {
        set({ selectedOrder: order })
      },

      createOrder: async (data) => {
        set({ loading: true, error: null })
        try {
          const { purchaseProduct } = await import('../api/user')
          await purchaseProduct(data)
          set({ loading: false })
          await get().fetchOrders()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '创建订单失败'
          set({ error: errorMessage, loading: false })
        }
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, status } : order
          ),
          selectedOrder: state.selectedOrder?.id === orderId
            ? { ...state.selectedOrder, status }
            : state.selectedOrder,
        }))
      },

      cancelOrder: async (orderId, reason) => {
        void reason
        set({ loading: true, error: null })
        try {
          const { cancelOrder } = await import('../api/order')
          await cancelOrder(orderId)
          get().updateOrderStatus(orderId, 'cancelled')
          set({ loading: false })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '取消订单失败'
          set({ error: errorMessage, loading: false })
        }
      },

      fetchOrderStats: async (startDate, endDate) => {
        set({ loading: true, error: null })
        try {
          const { getOrderStats } = await import('../api/order')
          const stats = await getOrderStats(startDate, endDate)
          set({
            orderStats: {
              ...(stats as any).data,
              weekGrowth: 0,
              monthGrowth: 0,
            },
            loading: false,
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '获取订单统计失败'
          set({ error: errorMessage, loading: false })
        }
      },

      clearError: () => {
        set({ error: null })
      },

      clearAll: () => {
        set({
          orders: [],
          selectedOrder: null,
          orderStats: null,
          loading: false,
          error: null,
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        orders: state.orders,
        selectedOrder: state.selectedOrder,
        orderStats: state.orderStats,
      }),
    }
  )
)

export default useOrderStore
