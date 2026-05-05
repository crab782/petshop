export interface ApiTestConfig {
  baseUrl: string
  timeout: number
  retryCount: number
  retryDelay: number
  enableMock: boolean
  mockDelay: number
}

export const apiTestConfig: ApiTestConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: 10000,
  retryCount: 3,
  retryDelay: 1000,
  enableMock: import.meta.env.VITE_USE_MOCK === 'true',
  mockDelay: 500
}

export const testEndpoints = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    logout: '/api/auth/logout',
    userInfo: '/api/auth/userinfo',
    sendVerifyCode: '/api/auth/sendVerifyCode',
    resetPassword: '/api/auth/resetPassword',
    changePassword: '/api/auth/password'
  },
  user: {
    pets: '/api/user/pets',
    appointments: '/api/user/appointments',
    addresses: '/api/user/addresses',
    cart: '/api/user/cart',
    orders: '/api/user/orders',
    reviews: '/api/user/reviews',
    favorites: '/api/user/favorites'
  },
  product: {
    list: '/api/products',
    search: '/api/products/search'
  },
  service: {
    list: '/api/services',
    search: '/api/services/search',
    recommended: '/api/services/recommended'
  },
  merchant: {
    list: '/api/merchants',
    detail: '/api/merchant'
  }
}

export const mockResponses = {
  login: {
    success: {
      code: 200,
      message: '登录成功',
      data: {
        token: 'mock_token_123456',
        user: {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          phone: '13800138000',
          role: 'USER'
        }
      }
    },
    error: {
      code: 401,
      message: '用户名或密码错误',
      data: null
    }
  },
  products: {
    success: {
      code: 200,
      message: '获取成功',
      data: [
        {
          id: 1,
          name: '宠物狗粮',
          price: 99.99,
          stock: 100,
          description: '优质狗粮'
        }
      ]
    }
  }
}
