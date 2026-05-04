import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockRequest = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}

vi.mock('../request', () => ({
  default: mockRequest,
}))

describe('user API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('获取用户宠物列表API', () => {
    it('应该成功获取宠物列表', async () => {
      const petsData = [
        { id: 1, name: 'Max', type: 'dog', breed: 'Golden Retriever', age: 3, userId: 1 },
        { id: 2, name: 'Whiskers', type: 'cat', breed: 'Persian', age: 2, userId: 1 }
      ]
      mockRequest.get.mockResolvedValue(petsData)

      const { getUserPets } = await import('../user')
      const result = await getUserPets()
      expect(result).toEqual(petsData)
    })

    it('应该处理空宠物列表', async () => {
      mockRequest.get.mockResolvedValue([])

      const { getUserPets } = await import('../user')
      const result = await getUserPets()
      expect(result).toEqual([])
    })

    it('应该处理获取宠物列表失败', async () => {
      mockRequest.get.mockRejectedValue(new Error('Unauthorized'))

      const { getUserPets } = await import('../user')
      await expect(getUserPets()).rejects.toThrow()
    })
  })

  describe('获取宠物详情API', () => {
    it('应该成功获取宠物详情', async () => {
      const petData = { id: 1, name: 'Max', type: 'dog', breed: 'Golden Retriever', age: 3, userId: 1 }
      mockRequest.get.mockResolvedValue(petData)

      const { getPetById } = await import('../user')
      const result = await getPetById(1)
      expect(result).toEqual(petData)
    })

    it('应该处理宠物不存在', async () => {
      mockRequest.get.mockRejectedValue(new Error('Pet not found'))

      const { getPetById } = await import('../user')
      await expect(getPetById(999)).rejects.toThrow()
    })
  })

  describe('添加宠物API', () => {
    it('应该成功添加宠物', async () => {
      const newPet = { name: 'Buddy', type: 'dog', breed: 'Labrador', userId: 1 }
      const createdPet = { id: 3, ...newPet }
      mockRequest.post.mockResolvedValue(createdPet)

      const { addPet } = await import('../user')
      const result = await addPet(newPet)
      expect(result).toEqual(createdPet)
    })

    it('应该处理添加宠物失败', async () => {
      const incompletePet = { name: 'Buddy' }
      mockRequest.post.mockRejectedValue(new Error('Missing required fields'))

      const { addPet } = await import('../user')
      await expect(addPet(incompletePet as any)).rejects.toThrow()
    })
  })

  describe('更新宠物信息API', () => {
    it('应该成功更新宠物信息', async () => {
      const updateData = { name: 'Max Updated', age: 4 }
      mockRequest.put.mockResolvedValue({ success: true })

      const { updatePet } = await import('../user')
      const result = await updatePet(1, updateData)
      expect(result).toEqual({ success: true })
    })

    it('应该处理更新不存在的宠物', async () => {
      const updateData = { name: 'Max Updated' }
      mockRequest.put.mockRejectedValue(new Error('Pet not found'))

      const { updatePet } = await import('../user')
      await expect(updatePet(999, updateData)).rejects.toThrow()
    })
  })

  describe('删除宠物API', () => {
    it('应该成功删除宠物', async () => {
      mockRequest.delete.mockResolvedValue({ success: true })

      const { deletePet } = await import('../user')
      const result = await deletePet(1)
      expect(result).toEqual({ success: true })
    })

    it('应该处理删除不存在的宠物', async () => {
      mockRequest.delete.mockRejectedValue(new Error('Pet not found'))

      const { deletePet } = await import('../user')
      await expect(deletePet(999)).rejects.toThrow()
    })

    it('应该处理删除宠物权限不足', async () => {
      mockRequest.delete.mockRejectedValue(new Error('Forbidden'))

      const { deletePet } = await import('../user')
      await expect(deletePet(1)).rejects.toThrow()
    })
  })

  describe('获取用户预约列表API', () => {
    it('应该成功获取预约列表', async () => {
      const appointmentsData = {
        total: 2,
        data: [
          { id: 1, userId: 1, serviceId: 1, serviceName: 'Grooming', merchantName: 'Pet Shop A', appointmentTime: '2024-01-15 10:00', status: 'pending' },
          { id: 2, userId: 1, serviceId: 2, serviceName: 'Medical', merchantName: 'Pet Clinic B', appointmentTime: '2024-01-16 14:00', status: 'confirmed' }
        ],
        totalPages: 1,
        pageSize: 10,
        page: 1
      }
      mockRequest.get.mockResolvedValue(appointmentsData)

      const { getUserAppointments } = await import('../user')
      const result = await getUserAppointments()
      expect(result).toEqual(appointmentsData)
    })

    it('应该成功获取带筛选条件的预约列表', async () => {
      const appointmentsData = {
        total: 1,
        data: [{ id: 1, status: 'pending' }],
        totalPages: 1,
        pageSize: 10,
        page: 1
      }
      mockRequest.get.mockResolvedValue(appointmentsData)

      const { getUserAppointments } = await import('../user')
      const result = await getUserAppointments({ status: 'pending' })
      expect(result.data[0].status).toBe('pending')
    })
  })

  describe('取消预约API', () => {
    it('应该成功取消预约', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { cancelAppointment } = await import('../user')
      const result = await cancelAppointment(1)
      expect(result).toBeUndefined()
    })

    it('应该处理取消已完成的预约', async () => {
      mockRequest.put.mockRejectedValue(new Error('Cannot cancel completed appointment'))

      const { cancelAppointment } = await import('../user')
      await expect(cancelAppointment(1)).rejects.toThrow()
    })
  })

  describe('创建预约API', () => {
    it('应该成功创建预约', async () => {
      const appointmentData = {
        serviceId: 1,
        petId: 1,
        appointmentTime: '2024-01-20 10:00',
        notes: 'Please be gentle'
      }
      mockRequest.post.mockResolvedValue({ id: 3 })

      const { createAppointment } = await import('../user')
      const result = await createAppointment(appointmentData)
      expect(result).toEqual({ id: 3 })
    })

    it('应该处理创建预约失败', async () => {
      const appointmentData = {
        serviceId: 1,
        petId: 1,
        appointmentTime: '2024-01-20 10:00'
      }
      mockRequest.post.mockRejectedValue(new Error('Time slot not available'))

      const { createAppointment } = await import('../user')
      await expect(createAppointment(appointmentData)).rejects.toThrow()
    })
  })

  describe('获取服务列表API', () => {
    it('应该成功获取服务列表', async () => {
      const servicesData = [
        { id: 1, name: 'Grooming', price: 50, merchantId: 1, merchantName: 'Pet Shop A' },
        { id: 2, name: 'Medical Checkup', price: 100, merchantId: 2, merchantName: 'Pet Clinic B' }
      ]
      mockRequest.get.mockResolvedValue(servicesData)

      const { getServices } = await import('../user')
      const result = await getServices()
      expect(result).toEqual(servicesData)
    })

    it('应该成功按类型筛选服务', async () => {
      const servicesData = [{ id: 1, name: 'Grooming', serviceType: 'grooming' }]
      mockRequest.get.mockResolvedValue(servicesData)

      const { getServices } = await import('../user')
      const result = await getServices({ type: 'grooming' })
      expect(result[0].serviceType).toBe('grooming')
    })
  })

  describe('获取服务详情API', () => {
    it('应该成功获取服务详情', async () => {
      const serviceData = { id: 1, name: 'Grooming', price: 50, merchantId: 1, merchantName: 'Pet Shop A', rating: 4.5 }
      mockRequest.get.mockResolvedValue(serviceData)

      const { getServiceById } = await import('../user')
      const result = await getServiceById(1)
      expect(result).toEqual(serviceData)
    })

    it('应该处理服务不存在', async () => {
      mockRequest.get.mockRejectedValue(new Error('Service not found'))

      const { getServiceById } = await import('../user')
      await expect(getServiceById(999)).rejects.toThrow()
    })
  })

  describe('搜索服务API', () => {
    it('应该成功搜索服务', async () => {
      const servicesData = [{ id: 1, name: 'Dog Grooming' }]
      mockRequest.get.mockResolvedValue(servicesData)

      const { getServicesByKeyword } = await import('../user')
      const result = await getServicesByKeyword('grooming')
      expect(result).toEqual(servicesData)
    })

    it('应该处理搜索结果为空', async () => {
      mockRequest.get.mockResolvedValue([])

      const { getServicesByKeyword } = await import('../user')
      const result = await getServicesByKeyword('nonexistent')
      expect(result).toEqual([])
    })
  })

  describe('获取商家信息API', () => {
    it('应该成功获取商家信息', async () => {
      const merchantData = { id: 1, name: 'Pet Shop A', rating: 4.5, reviewCount: 100, address: '123 Main St' }
      mockRequest.get.mockResolvedValue(merchantData)

      const { getMerchantInfo } = await import('../user')
      const result = await getMerchantInfo(1)
      expect(result).toEqual(merchantData)
    })

    it('应该处理商家不存在', async () => {
      mockRequest.get.mockRejectedValue(new Error('Merchant not found'))

      const { getMerchantInfo } = await import('../user')
      await expect(getMerchantInfo(999)).rejects.toThrow()
    })
  })

  describe('获取商家服务API', () => {
    it('应该成功获取商家服务列表', async () => {
      const servicesData = [
        { id: 1, name: 'Grooming', price: 50, merchantId: 1 },
        { id: 2, name: 'Bath', price: 30, merchantId: 1 }
      ]
      mockRequest.get.mockResolvedValue(servicesData)

      const { getMerchantServices } = await import('../user')
      const result = await getMerchantServices(1)
      expect(result).toEqual(servicesData)
    })
  })

  describe('获取商家评价API', () => {
    it('应该成功获取商家评价列表', async () => {
      const reviewsData = [
        { id: 1, userId: 1, userName: 'John', merchantId: 1, rating: 5, content: 'Great service!' },
        { id: 2, userId: 2, userName: 'Jane', merchantId: 1, rating: 4, content: 'Good service' }
      ]
      mockRequest.get.mockResolvedValue(reviewsData)

      const { getMerchantReviews } = await import('../user')
      const result = await getMerchantReviews(1)
      expect(result).toEqual(reviewsData)
    })
  })

  describe('添加收藏API', () => {
    it('应该成功添加商家收藏', async () => {
      const favoriteData = { id: 1, userId: 1, merchantId: 1 }
      mockRequest.post.mockResolvedValue(favoriteData)

      const { addFavorite } = await import('../user')
      const result = await addFavorite(1)
      expect(result).toEqual(favoriteData)
    })

    it('应该处理重复收藏', async () => {
      mockRequest.post.mockRejectedValue(new Error('Already favorited'))

      const { addFavorite } = await import('../user')
      await expect(addFavorite(1)).rejects.toThrow()
    })
  })

  describe('获取收藏列表API', () => {
    it('应该成功获取收藏商家列表', async () => {
      const favoritesData = [
        { id: 1, merchantId: 1, merchantName: 'Pet Shop A', merchantLogo: 'logo1.png', merchantAddress: 'Address A', merchantPhone: '123456' }
      ]
      mockRequest.get.mockResolvedValue(favoritesData)

      const { getFavorites } = await import('../user')
      const result = await getFavorites()
      expect(result).toEqual(favoritesData)
    })

    it('应该成功获取收藏服务列表', async () => {
      const favoritesData = [
        { id: 1, serviceId: 1, serviceName: 'Grooming', serviceImage: 'img.png', servicePrice: 50, serviceDuration: 60, merchantId: 1, merchantName: 'Pet Shop A' }
      ]
      mockRequest.get.mockResolvedValue(favoritesData)

      const { getServiceFavorites } = await import('../user')
      const result = await getServiceFavorites()
      expect(result).toEqual(favoritesData)
    })
  })

  describe('移除收藏API', () => {
    it('应该成功移除商家收藏', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { removeFavorite } = await import('../user')
      const result = await removeFavorite(1)
      expect(result).toBeUndefined()
    })

    it('应该成功移除服务收藏', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { removeServiceFavorite } = await import('../user')
      const result = await removeServiceFavorite(1)
      expect(result).toBeUndefined()
    })
  })

  describe('搜索商品API', () => {
    it('应该成功搜索商品', async () => {
      const productsData = [{ id: 1, name: 'Dog Food', price: 50 }]
      mockRequest.get.mockResolvedValue(productsData)

      const { searchProducts } = await import('../user')
      const result = await searchProducts('dog food')
      expect(result).toEqual(productsData)
    })
  })

  describe('获取商品列表API', () => {
    it('应该成功获取商品列表', async () => {
      const productsData = [
        { id: 1, name: 'Dog Food', price: 50, stock: 100 },
        { id: 2, name: 'Cat Food', price: 45, stock: 80 }
      ]
      mockRequest.get.mockResolvedValue(productsData)

      const { getProducts } = await import('../user')
      const result = await getProducts()
      expect(result).toEqual(productsData)
    })

    it('应该成功按分类筛选商品', async () => {
      const productsData = [{ id: 1, name: 'Dog Food', categoryId: '1' }]
      mockRequest.get.mockResolvedValue(productsData)

      const { getProducts } = await import('../user')
      const result = await getProducts({ categoryId: '1' })
      expect(result[0].categoryId).toBe('1')
    })
  })

  describe('获取商品详情API', () => {
    it('应该成功获取商品详情', async () => {
      const productData = { id: 1, name: 'Dog Food', price: 50, stock: 100, merchantId: 1 }
      mockRequest.get.mockResolvedValue(productData)

      const { getProductById } = await import('../user')
      const result = await getProductById(1)
      expect(result).toEqual(productData)
    })

    it('应该处理商品不存在', async () => {
      mockRequest.get.mockRejectedValue(new Error('Product not found'))

      const { getProductById } = await import('../user')
      await expect(getProductById(999)).rejects.toThrow()
    })
  })

  describe('收货地址API', () => {
    it('应该成功获取地址列表', async () => {
      const addressesData = [
        { id: 1, contactName: 'John', phone: '123456', province: 'Guangdong', city: 'Shenzhen', district: 'Nanshan', detailAddress: '123 Main St', isDefault: true }
      ]
      mockRequest.get.mockResolvedValue(addressesData)

      const { getAddresses } = await import('../user')
      const result = await getAddresses()
      expect(result).toEqual(addressesData)
    })

    it('应该成功添加地址', async () => {
      const newAddress = { contactName: 'John', phone: '123456', province: 'Guangdong', city: 'Shenzhen', district: 'Nanshan', detailAddress: '123 Main St', isDefault: false }
      const createdAddress = { id: 2, ...newAddress }
      mockRequest.post.mockResolvedValue(createdAddress)

      const { addAddress } = await import('../user')
      const result = await addAddress(newAddress)
      expect(result).toEqual(createdAddress)
    })

    it('应该成功更新地址', async () => {
      const updateData = { contactName: 'Jane' }
      mockRequest.put.mockResolvedValue({ success: true })

      const { updateAddress } = await import('../user')
      const result = await updateAddress(1, updateData)
      expect(result).toEqual({ success: true })
    })

    it('应该成功删除地址', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { deleteAddress } = await import('../user')
      const result = await deleteAddress(1)
      expect(result).toBeUndefined()
    })

    it('应该成功设置默认地址', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { setDefaultAddress } = await import('../user')
      const result = await setDefaultAddress(1)
      expect(result).toBeUndefined()
    })
  })

  describe('评价API', () => {
    it('应该成功添加评价', async () => {
      const reviewData = { appointmentId: 1, merchantId: 1, serviceId: 1, rating: 5, comment: 'Great service!' }
      mockRequest.post.mockResolvedValue({ id: 1 })

      const { addReview } = await import('../user')
      const result = await addReview(reviewData)
      expect(result).toEqual({ id: 1 })
    })

    it('应该成功获取评价列表', async () => {
      const reviewsData = [
        { id: 1, appointmentId: 1, merchantId: 1, serviceId: 1, rating: 5, comment: 'Great!' }
      ]
      mockRequest.get.mockResolvedValue(reviewsData)

      const { getUserReviews } = await import('../user')
      const result = await getUserReviews()
      expect(result).toEqual(reviewsData)
    })

    it('应该成功更新评价', async () => {
      const updateData = { rating: 4, comment: 'Updated comment' }
      mockRequest.put.mockResolvedValue(undefined)

      const { updateReview } = await import('../user')
      const result = await updateReview(1, updateData)
      expect(result).toBeUndefined()
    })

    it('应该成功删除评价', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { deleteReview } = await import('../user')
      const result = await deleteReview(1)
      expect(result).toBeUndefined()
    })
  })

  describe('购物车API', () => {
    it('应该成功获取购物车', async () => {
      const cartData = [
        { id: 1, productId: 1, productName: 'Dog Food', price: 50, quantity: 2, merchantId: 1, merchantName: 'Pet Shop A' }
      ]
      mockRequest.get.mockResolvedValue(cartData)

      const { getCart } = await import('../user')
      const result = await getCart()
      expect(result).toEqual(cartData)
    })

    it('应该成功添加商品到购物车', async () => {
      const cartItem = { productId: 1, quantity: 2 }
      mockRequest.post.mockResolvedValue(undefined)

      const { addToCart } = await import('../user')
      const result = await addToCart(cartItem)
      expect(result).toBeUndefined()
    })

    it('应该成功更新购物车商品数量', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { updateCartItem } = await import('../user')
      const result = await updateCartItem(1, 5)
      expect(result).toBeUndefined()
    })

    it('应该成功从购物车移除商品', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { removeFromCart } = await import('../user')
      const result = await removeFromCart(1)
      expect(result).toBeUndefined()
    })
  })

  describe('订单API', () => {
    it('应该成功获取订单列表', async () => {
      const ordersData = {
        total: 2,
        data: [
          { id: 1, orderNo: 'ORDER001', productName: 'Dog Food', totalPrice: 100, status: 'pending' },
          { id: 2, orderNo: 'ORDER002', productName: 'Cat Food', totalPrice: 90, status: 'completed' }
        ],
        totalPages: 1,
        pageSize: 10,
        page: 1
      }
      mockRequest.get.mockResolvedValue(ordersData)

      const { getProductOrders } = await import('../user')
      const result = await getProductOrders()
      expect(result).toEqual(ordersData)
    })

    it('应该成功创建订单', async () => {
      const orderData = { productId: 1, addressId: 1, quantity: 2 }
      mockRequest.post.mockResolvedValue({ id: 3, orderNo: 'ORDER003' })

      const { createOrder } = await import('../user')
      const result = await createOrder(orderData)
      expect(result).toEqual({ id: 3, orderNo: 'ORDER003' })
    })

    it('应该成功获取订单详情', async () => {
      const orderDetail = {
        id: 1,
        orderNo: 'ORDER001',
        status: 'pending',
        totalPrice: 100,
        items: [{ id: 1, productName: 'Dog Food', price: 50, quantity: 2 }],
        address: { name: 'John', phone: '123456', address: '123 Main St' }
      }
      mockRequest.get.mockResolvedValue(orderDetail)

      const { getOrderById } = await import('../user')
      const result = await getOrderById(1)
      expect(result).toEqual(orderDetail)
    })

    it('应该成功取消订单', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { cancelOrder } = await import('../user')
      const result = await cancelOrder(1)
      expect(result).toBeUndefined()
    })

    it('应该成功退款订单', async () => {
      mockRequest.post.mockResolvedValue(undefined)

      const { refundOrder } = await import('../user')
      const result = await refundOrder(1, 'Product not as described')
      expect(result).toBeUndefined()
    })

    it('应该成功确认收货', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { confirmReceiveOrder } = await import('../user')
      const result = await confirmReceiveOrder(1)
      expect(result).toBeUndefined()
    })

    it('应该成功删除订单', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { deleteOrder } = await import('../user')
      const result = await deleteOrder(1)
      expect(result).toBeUndefined()
    })

    it('应该成功批量取消订单', async () => {
      mockRequest.put.mockResolvedValue(undefined)

      const { batchCancelOrders } = await import('../user')
      const result = await batchCancelOrders([1, 2, 3])
      expect(result).toBeUndefined()
    })

    it('应该成功批量删除订单', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { batchDeleteOrders } = await import('../user')
      const result = await batchDeleteOrders([1, 2, 3])
      expect(result).toBeUndefined()
    })
  })

  describe('商家列表API', () => {
    it('应该成功获取商家列表', async () => {
      const merchantsData = {
        data: [
          { id: 1, name: 'Pet Shop A', rating: 4.5, serviceCount: 10 },
          { id: 2, name: 'Pet Shop B', rating: 4.2, serviceCount: 8 }
        ],
        total: 2
      }
      mockRequest.get.mockResolvedValue(merchantsData)

      const { getMerchantList } = await import('../user')
      const result = await getMerchantList()
      expect(result).toEqual(merchantsData)
    })

    it('应该成功按名称搜索商家', async () => {
      const merchantsData = { data: [{ id: 1, name: 'Pet Shop A' }], total: 1 }
      mockRequest.get.mockResolvedValue(merchantsData)

      const { getMerchantList } = await import('../user')
      const result = await getMerchantList({ name: 'Pet Shop' })
      expect(result.data[0].name).toContain('Pet Shop')
    })
  })

  describe('首页统计API', () => {
    it('应该成功获取首页统计数据', async () => {
      const statsData = { petCount: 3, pendingAppointments: 2, reviewCount: 5 }
      mockRequest.get.mockResolvedValue(statsData)

      const { getHomeStats } = await import('../user')
      const result = await getHomeStats()
      expect(result).toEqual(statsData)
    })

    it('应该成功获取最近活动', async () => {
      const activitiesData = [
        { id: 1, type: 'appointment', title: 'Grooming appointment', time: '2024-01-15 10:00', status: 'pending', statusColor: 'warning' }
      ]
      mockRequest.get.mockResolvedValue(activitiesData)

      const { getRecentActivities } = await import('../user')
      const result = await getRecentActivities()
      expect(result).toEqual(activitiesData)
    })
  })

  describe('推荐服务API', () => {
    it('应该成功获取推荐服务', async () => {
      const servicesData = [
        { id: 1, name: 'Popular Grooming', rating: 4.8 }
      ]
      mockRequest.get.mockResolvedValue(servicesData)

      const { getRecommendedServices } = await import('../user')
      const result = await getRecommendedServices(5)
      expect(result).toEqual(servicesData)
    })
  })

  describe('预约详情API', () => {
    it('应该成功获取预约详情', async () => {
      const appointmentDetail = {
        id: 1,
        serviceId: 1,
        serviceName: 'Grooming',
        servicePrice: 50,
        merchantId: 1,
        merchantName: 'Pet Shop A',
        merchantPhone: '123456',
        merchantAddress: '123 Main St',
        petId: 1,
        petName: 'Max',
        petType: 'dog',
        appointmentTime: '2024-01-15 10:00',
        status: 'pending',
        totalPrice: 50
      }
      mockRequest.get.mockResolvedValue(appointmentDetail)

      const { getAppointmentById } = await import('../user')
      const result = await getAppointmentById(1)
      expect(result).toEqual(appointmentDetail)
    })
  })

  describe('预约统计API', () => {
    it('应该成功获取预约统计数据', async () => {
      const statsData = { total: 10, pending: 2, confirmed: 3, completed: 4, cancelled: 1 }
      mockRequest.get.mockResolvedValue(statsData)

      const { getAppointmentStats } = await import('../user')
      const result = await getAppointmentStats()
      expect(result).toEqual(statsData)
    })
  })

  describe('用户已购买服务API', () => {
    it('应该成功获取用户已购买服务列表', async () => {
      const servicesData = {
        data: [
          { id: 1, name: 'Grooming', merchant: 'Pet Shop A', merchantId: 1, price: 50, purchaseDate: '2024-01-01', expiryDate: '2025-01-01', status: 'active', category: 'grooming', serviceId: 1 }
        ],
        total: 1
      }
      mockRequest.get.mockResolvedValue(servicesData)

      const { getUserPurchasedServices } = await import('../user')
      const result = await getUserPurchasedServices()
      expect(result).toEqual(servicesData)
    })
  })

  describe('批量操作API', () => {
    it('应该成功批量移除购物车商品', async () => {
      mockRequest.delete.mockResolvedValue(undefined)

      const { batchRemoveFromCart } = await import('../user')
      const result = await batchRemoveFromCart([1, 2, 3])
      expect(result).toBeUndefined()
    })
  })

  describe('订单预览API', () => {
    it('应该成功预览订单', async () => {
      const previewData = {
        items: [{ productId: 1, productName: 'Dog Food', productImage: 'img.png', price: 50, quantity: 2, subtotal: 100 }],
        productTotal: 100,
        shippingFee: 10,
        discount: 5,
        totalAmount: 105
      }
      mockRequest.post.mockResolvedValue(previewData)

      const { previewOrder } = await import('../user')
      const result = await previewOrder([{ productId: 1, quantity: 2 }])
      expect(result).toEqual(previewData)
    })
  })

  describe('支付状态API', () => {
    it('应该成功获取支付状态', async () => {
      const payStatus = { orderId: 1, payStatus: 'success', payTime: '2024-01-15 10:00', transactionId: 'TXN123' }
      mockRequest.get.mockResolvedValue(payStatus)

      const { getPayStatus } = await import('../user')
      const result = await getPayStatus(1)
      expect(result).toEqual(payStatus)
    })
  })

  describe('商家商品API', () => {
    it('应该成功获取商家商品列表', async () => {
      const productsData = [{ id: 1, name: 'Dog Food', merchantId: 1 }]
      mockRequest.get.mockResolvedValue(productsData)

      const { getMerchantProducts } = await import('../user')
      const result = await getMerchantProducts(1)
      expect(result).toEqual(productsData)
    })
  })

  describe('可用时段API', () => {
    it('应该成功获取可用时段', async () => {
      const slotsData = {
        date: '2024-01-15',
        slots: [
          { time: '09:00', available: true },
          { time: '10:00', available: false },
          { time: '11:00', available: true }
        ],
        workingHours: { start: '09:00', end: '18:00' }
      }
      mockRequest.get.mockResolvedValue(slotsData)

      const { getAvailableSlots } = await import('../user')
      const result = await getAvailableSlots(1, '2024-01-15')
      expect(result).toEqual(slotsData)
    })
  })

  describe('搜索商家API', () => {
    it('应该成功搜索商家', async () => {
      const merchantsData = [{ id: 1, name: 'Pet Shop A', address: '123 Main St' }]
      mockRequest.get.mockResolvedValue(merchantsData)

      const { searchMerchants } = await import('../user')
      const result = await searchMerchants('pet')
      expect(result).toEqual(merchantsData)
    })
  })

  describe('签到API', () => {
    it('应该成功签到', async () => {
      mockRequest.post.mockResolvedValue(undefined)

      const { checkIn } = await import('../user')
      const result = await checkIn(1)
      expect(result).toBeUndefined()
    })
  })

  describe('排队状态API', () => {
    it('应该成功获取排队状态', async () => {
      const queueStatus = { queueNumber: 5, position: 3, estimatedWaitTime: 15, peopleAhead: 2, status: 'waiting' }
      mockRequest.get.mockResolvedValue(queueStatus)

      const { getQueueStatus } = await import('../user')
      const result = await getQueueStatus(1)
      expect(result).toEqual(queueStatus)
    })

    it('应该成功获取当前排队信息', async () => {
      const currentQueue = { currentServing: 3, totalWaiting: 8, averageWaitTime: 10 }
      mockRequest.get.mockResolvedValue(currentQueue)

      const { getCurrentQueue } = await import('../user')
      const result = await getCurrentQueue(1)
      expect(result).toEqual(currentQueue)
    })
  })

  describe('别名导出API', () => {
    it('getPetDetail应该等同于getPetById', async () => {
      const petData = { id: 1, name: 'Max', type: 'dog', userId: 1 }
      mockRequest.get.mockResolvedValue(petData)

      const { getPetDetail } = await import('../user')
      const result = await getPetDetail(1)
      expect(result).toEqual(petData)
    })

    it('getPets应该等同于getUserPets', async () => {
      const petsData = [{ id: 1, name: 'Max', type: 'dog', userId: 1 }]
      mockRequest.get.mockResolvedValue(petsData)

      const { getPets } = await import('../user')
      const result = await getPets()
      expect(result).toEqual(petsData)
    })

    it('createPet应该等同于addPet', async () => {
      const newPet = { name: 'Buddy', type: 'dog', userId: 1 }
      const createdPet = { id: 3, ...newPet }
      mockRequest.post.mockResolvedValue(createdPet)

      const { createPet } = await import('../user')
      const result = await createPet(newPet)
      expect(result).toEqual(createdPet)
    })
  })

  describe('今日预约API', () => {
    it('应该成功获取今日预约', async () => {
      const appointment = {
        id: 1,
        serviceName: 'Grooming',
        merchantName: 'Pet Shop A',
        appointmentTime: '2024-01-15 10:00',
        status: 'confirmed'
      }
      mockRequest.get.mockResolvedValue(appointment)

      const { getTodayAppointment } = await import('../user')
      const result = await getTodayAppointment()
      expect(result).toEqual(appointment)
    })

    it('应该处理没有今日预约', async () => {
      mockRequest.get.mockResolvedValue(null)

      const { getTodayAppointment } = await import('../user')
      const result = await getTodayAppointment()
      expect(result).toBeNull()
    })
  })
})