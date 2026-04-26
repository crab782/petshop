import request from '@/utils/request'

export const logisticsApi = {
  getAvailableProviders() {
    return request.get('/api/logistics/providers')
  },

  createOrder(providerCode: string, data: any) {
    return request.post(`/api/logistics/${providerCode}/order`, data)
  },

  queryOrder(providerCode: string, trackingNumber: string) {
    return request.get(`/api/logistics/${providerCode}/order/${trackingNumber}`)
  },

  subscribeTracking(providerCode: string, data: any) {
    return request.post(`/api/logistics/${providerCode}/tracking/subscribe`, data)
  },

  generateLabel(providerCode: string, data: any) {
    return request.post(`/api/logistics/${providerCode}/label`, data)
  },

  cancelOrder(providerCode: string, trackingNumber: string) {
    return request.delete(`/api/logistics/${providerCode}/order/${trackingNumber}`)
  },

  getTrackingInfo(providerCode: string, trackingNumber: string) {
    return request.get(`/api/logistics/${providerCode}/tracking/${trackingNumber}`)
  },

  healthCheck() {
    return request.get('/api/logistics/health')
  }
}
