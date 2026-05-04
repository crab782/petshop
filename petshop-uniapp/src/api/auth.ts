import { get, post } from '@/utils/request'
import type { UserInfo } from '@/types'

export function login(data: { username: string; password: string }) {
  return post<{ token: string; user: UserInfo }>('/api/auth/login', data)
}

export function register(data: { username: string; password: string; phone?: string }) {
  return post<{ token: string; user: UserInfo }>('/api/auth/register', data)
}

export function logout() {
  return post('/api/auth/logout')
}

export function getUserInfo() {
  return get<UserInfo>('/api/user/info')
}

export function updateUserInfo(data: Partial<UserInfo>) {
  return post<UserInfo>('/api/user/info', data)
}
