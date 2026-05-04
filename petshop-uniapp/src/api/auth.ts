import { get, post } from '@/utils/request'
import type { UserInfo, ApiResponse } from '@/types'

export interface LoginData {
  loginIdentifier: string
  password: string
}

export interface RegisterData {
  username?: string
  password: string
  email?: string
  phone: string
}

export function login(data: LoginData) {
  return post<{ token: string; user: UserInfo }>('/api/auth/login', data)
}

export function register(data: RegisterData) {
  return post<{ token: string; user: UserInfo }>('/api/auth/register', data)
}

export function logout() {
  return post('/api/auth/logout')
}

export function getUserInfo() {
  return get<UserInfo>('/api/auth/userinfo')
}

export function updateUserInfo(data: Partial<UserInfo>) {
  return post<UserInfo>('/api/auth/userinfo', data)
}

export function sendVerifyCode(email: string) {
  return post('/api/auth/sendVerifyCode', { email })
}

export function resetPassword(data: { email: string; verifyCode: string; password: string }) {
  return post('/api/auth/resetPassword', data)
}

export function changePassword(data: { oldPassword: string; newPassword: string }) {
  return post<{ success: boolean; message: string }>('/api/auth/password', data)
}
