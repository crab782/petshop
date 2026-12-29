import { api } from './axios'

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

export interface MerchantRegisterData {
  password: string
  email?: string
  phone: string
  contactPerson?: string
  name?: string
  logo?: string
  address?: string
}

export interface AdminRegisterData {
  password: string
  email?: string
  phone: string
  username?: string
}

export interface UserInfo {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  role: string
  permissions?: string[]
}

export interface UpdateUserInfoData {
  username?: string
  email?: string
  phone?: string
  avatar?: string
}

export interface SendVerifyCodeData {
  email: string
}

export interface ResetPasswordData {
  email: string
  verifyCode: string
  password: string
}

export interface ChangePasswordData {
  oldPassword: string
  newPassword: string
}

export const login = (data: LoginData) => {
  return api.post<{ token: string }>('/api/auth/login', data)
}

export const register = (data: RegisterData) => {
  return api.post<{ token: string }>('/api/auth/register', data)
}

export const merchantRegister = (data: MerchantRegisterData) => {
  return api.post<{ message: string }>('/api/auth/merchant/register', data)
}

export const adminRegister = (data: AdminRegisterData) => {
  return api.post<{ message: string }>('/api/auth/admin/register', data)
}

export const logout = () => {
  return api.post('/api/auth/logout')
}

export const getUserInfo = () => {
  return api.get<UserInfo>('/api/auth/userinfo')
}

export const updateUserInfo = (data: UpdateUserInfoData) => {
  return api.put('/api/auth/userinfo', data)
}

export const sendVerifyCode = (email: string) => {
  return api.post('/api/auth/sendVerifyCode', { email })
}

export const resetPassword = (data: ResetPasswordData) => {
  return api.post('/api/auth/resetPassword', data)
}

export const changePassword = (data: ChangePasswordData) => {
  return api.put<{ success: boolean; message: string }>('/api/auth/password', data)
}
