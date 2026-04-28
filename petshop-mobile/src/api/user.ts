import { request } from '../utils/request'
import type { Pet, Address, User } from '../types'

export const userApi = {
  getProfile() {
    return request.get<User>('/mobile/user/profile')
  },

  updateProfile(data: Partial<User>) {
    return request.put<User>('/mobile/user/profile', data)
  },

  uploadAvatar(filePath: string) {
    return new Promise<string>((resolve, reject) => {
      uni.uploadFile({
        url: '/api/mobile/user/upload-avatar',
        filePath,
        name: 'file',
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            resolve(data.data.url)
          } else {
            reject(new Error(data.message))
          }
        },
        fail: reject,
      })
    })
  },

  getPets() {
    return request.get<Pet[]>('/mobile/user/pets')
  },

  addPet(data: Partial<Pet>) {
    return request.post<Pet>('/mobile/user/pets', data)
  },

  updatePet(id: number, data: Partial<Pet>) {
    return request.put<Pet>(`/mobile/user/pets/${id}`, data)
  },

  deletePet(id: number) {
    return request.delete(`/mobile/user/pets/${id}`)
  },

  getAddresses() {
    return request.get<Address[]>('/mobile/user/addresses')
  },

  addAddress(data: Partial<Address>) {
    return request.post<Address>('/mobile/user/addresses', data)
  },

  updateAddress(id: number, data: Partial<Address>) {
    return request.put<Address>(`/mobile/user/addresses/${id}`, data)
  },

  deleteAddress(id: number) {
    return request.delete(`/mobile/user/addresses/${id}`)
  },

  setDefaultAddress(id: number) {
    return request.post('/mobile/user/addresses/set-default', { id })
  },

  getFavorites() {
    return request.get<{ id: number; serviceId: number; serviceName: string; serviceImage: string }[]>(
      '/mobile/user/favorites'
    )
  },

  addFavorite(serviceId: number) {
    return request.post('/mobile/user/favorites', { serviceId })
  },

  removeFavorite(serviceId: number) {
    return request.delete('/mobile/user/favorites', { serviceId })
  },
}
