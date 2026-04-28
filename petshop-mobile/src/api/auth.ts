import { request } from '../utils/request'
import type { LoginParams, LoginResult, User } from '../types'

export const authApi = {
  login(params: LoginParams) {
    return request.post<LoginResult>('/mobile/auth/login', params)
  },

  logout() {
    return request.post('/mobile/auth/logout')
  },

  refreshToken(refreshToken: string) {
    return request.post<{ token: string; refreshToken: string; expiresIn: number }>(
      '/mobile/auth/refresh',
      { refreshToken }
    )
  },

  sendSmsCode(phone: string) {
    return request.post('/mobile/auth/send-code', { phone })
  },

  wechatLogin(code: string) {
    return request.post<LoginResult>('/mobile/auth/wechat', { code })
  },

  bindPhone(phone: string, code: string) {
    return request.post('/mobile/auth/bind-phone', { phone, code })
  },

  getUserInfo() {
    return request.get<User>('/mobile/auth/user-info')
  },

  updateUserInfo(data: Partial<User>) {
    return request.put<User>('/mobile/auth/user-info', data)
  },
}
