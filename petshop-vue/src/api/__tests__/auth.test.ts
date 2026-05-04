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

describe('auth API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('登录API', () => {
    it('应该成功登录并返回Token', async () => {
      const loginData = {
        loginIdentifier: 'test@example.com',
        password: 'password123'
      }
      const responseData = { token: 'mock-jwt-token' }
      mockRequest.post.mockResolvedValue(responseData)

      const { login } = await import('../auth')
      const result = await login(loginData)
      expect(result).toEqual(responseData)
      expect(mockRequest.post).toHaveBeenCalledWith('/api/auth/login', loginData)
    })

    it('应该使用用户名登录', async () => {
      const loginData = {
        loginIdentifier: 'testuser',
        password: 'password123'
      }
      const responseData = { token: 'mock-jwt-token' }
      mockRequest.post.mockResolvedValue(responseData)

      const { login } = await import('../auth')
      const result = await login(loginData)
      expect(result).toEqual(responseData)
    })

    it('应该处理登录失败', async () => {
      const loginData = {
        loginIdentifier: 'test@example.com',
        password: 'wrongpassword'
      }
      const error = new Error('Invalid credentials')
      mockRequest.post.mockRejectedValue(error)

      const { login } = await import('../auth')
      await expect(login(loginData)).rejects.toThrow()
    })

    it('应该处理网络错误', async () => {
      const loginData = {
        loginIdentifier: 'test@example.com',
        password: 'password123'
      }
      mockRequest.post.mockRejectedValue(new Error('Network error'))

      const { login } = await import('../auth')
      await expect(login(loginData)).rejects.toThrow()
    })
  })

  describe('注册API', () => {
    it('应该成功注册用户', async () => {
      const registerData = {
        username: 'newuser',
        password: 'password123',
        email: 'newuser@example.com',
        phone: '13812345678'
      }
      const responseData = { token: 'mock-jwt-token' }
      mockRequest.post.mockResolvedValue(responseData)

      const { register } = await import('../auth')
      const result = await register(registerData)
      expect(result).toEqual(responseData)
    })

    it('应该处理注册失败 - 邮箱已存在', async () => {
      const registerData = {
        username: 'existinguser',
        password: 'password123',
        email: 'existing@example.com',
        phone: '13812345678'
      }
      mockRequest.post.mockRejectedValue(new Error('Email already exists'))

      const { register } = await import('../auth')
      await expect(register(registerData)).rejects.toThrow()
    })

    it('应该处理注册失败 - 用户名已存在', async () => {
      const registerData = {
        username: 'existinguser',
        password: 'password123',
        email: 'new@example.com',
        phone: '13812345678'
      }
      mockRequest.post.mockRejectedValue(new Error('Username already exists'))

      const { register } = await import('../auth')
      await expect(register(registerData)).rejects.toThrow()
    })
  })

  describe('登出API', () => {
    it('应该成功登出', async () => {
      mockRequest.post.mockResolvedValue(undefined)

      const { logout } = await import('../auth')
      const result = await logout()
      expect(result).toBeUndefined()
    })

    it('应该处理登出失败', async () => {
      mockRequest.post.mockRejectedValue(new Error('Server error'))

      const { logout } = await import('../auth')
      await expect(logout()).rejects.toThrow()
    })
  })

  describe('获取用户信息API', () => {
    it('应该成功获取用户信息', async () => {
      const userInfo = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        phone: '13812345678',
        avatar: 'https://example.com/avatar.jpg',
        role: 'user'
      }
      mockRequest.get.mockResolvedValue(userInfo)

      const { getUserInfo } = await import('../auth')
      const result = await getUserInfo()
      expect(result).toEqual(userInfo)
    })

    it('应该处理未授权获取用户信息', async () => {
      mockRequest.get.mockRejectedValue(new Error('Unauthorized'))

      const { getUserInfo } = await import('../auth')
      await expect(getUserInfo()).rejects.toThrow()
    })

    it('应该处理用户不存在', async () => {
      mockRequest.get.mockRejectedValue(new Error('User not found'))

      const { getUserInfo } = await import('../auth')
      await expect(getUserInfo()).rejects.toThrow()
    })
  })

  describe('更新用户信息API', () => {
    it('应该成功更新用户信息', async () => {
      const updateData = {
        username: 'updateduser',
        email: 'updated@example.com'
      }
      mockRequest.put.mockResolvedValue(undefined)

      const { updateUserInfo } = await import('../auth')
      const result = await updateUserInfo(updateData)
      expect(result).toBeUndefined()
    })

    it('应该成功更新用户名', async () => {
      const updateData = { username: 'newusername' }
      mockRequest.put.mockResolvedValue(undefined)

      const { updateUserInfo } = await import('../auth')
      const result = await updateUserInfo(updateData)
      expect(result).toBeUndefined()
    })

    it('应该处理更新失败 - 用户名已存在', async () => {
      const updateData = { username: 'existingusername' }
      mockRequest.put.mockRejectedValue(new Error('Username already exists'))

      const { updateUserInfo } = await import('../auth')
      await expect(updateUserInfo(updateData)).rejects.toThrow()
    })
  })

  describe('发送验证码API', () => {
    it('应该成功发送验证码', async () => {
      mockRequest.post.mockResolvedValue(undefined)

      const { sendVerifyCode } = await import('../auth')
      const result = await sendVerifyCode('test@example.com')
      expect(result).toBeUndefined()
    })

    it('应该处理邮箱格式错误', async () => {
      mockRequest.post.mockRejectedValue(new Error('Invalid email format'))

      const { sendVerifyCode } = await import('../auth')
      await expect(sendVerifyCode('invalid-email')).rejects.toThrow()
    })
  })

  describe('重置密码API', () => {
    it('应该成功重置密码', async () => {
      const resetData = {
        email: 'test@example.com',
        verifyCode: '123456',
        password: 'newpassword123'
      }
      mockRequest.post.mockResolvedValue(undefined)

      const { resetPassword } = await import('../auth')
      const result = await resetPassword(resetData)
      expect(result).toBeUndefined()
    })

    it('应该处理验证码错误', async () => {
      const resetData = {
        email: 'test@example.com',
        verifyCode: 'wrongcode',
        password: 'newpassword123'
      }
      mockRequest.post.mockRejectedValue(new Error('Invalid verification code'))

      const { resetPassword } = await import('../auth')
      await expect(resetPassword(resetData)).rejects.toThrow()
    })
  })

  describe('修改密码API', () => {
    it('应该成功修改密码', async () => {
      const changeData = {
        oldPassword: 'oldpassword123',
        newPassword: 'newpassword123'
      }
      mockRequest.put.mockResolvedValue(undefined)

      const { changePassword } = await import('../auth')
      const result = await changePassword(changeData)
      expect(result).toBeUndefined()
    })

    it('应该处理旧密码错误', async () => {
      const changeData = {
        oldPassword: 'wrongpassword',
        newPassword: 'newpassword123'
      }
      mockRequest.put.mockRejectedValue(new Error('Incorrect old password'))

      const { changePassword } = await import('../auth')
      await expect(changePassword(changeData)).rejects.toThrow()
    })

    it('应该处理新旧密码相同', async () => {
      const changeData = {
        oldPassword: 'password123',
        newPassword: 'password123'
      }
      mockRequest.put.mockRejectedValue(new Error('New password cannot be the same'))

      const { changePassword } = await import('../auth')
      await expect(changePassword(changeData)).rejects.toThrow()
    })
  })

  describe('商家注册API', () => {
    it('应该成功注册商家', async () => {
      const merchantData = {
        password: 'password123',
        email: 'merchant@example.com',
        phone: '13812345678',
        contactPerson: 'John Doe',
        name: 'Best Pet Shop'
      }
      mockRequest.post.mockResolvedValue(undefined)

      const { merchantRegister } = await import('../auth')
      const result = await merchantRegister(merchantData)
      expect(result).toBeUndefined()
    })
  })

  describe('管理员注册API', () => {
    it('应该成功注册管理员', async () => {
      const adminData = {
        password: 'admin123',
        email: 'admin@example.com',
        phone: '13812345678',
        username: 'admin'
      }
      mockRequest.post.mockResolvedValue(undefined)

      const { adminRegister } = await import('../auth')
      const result = await adminRegister(adminData)
      expect(result).toBeUndefined()
    })

    it('应该处理管理员注册失败 - 无权限', async () => {
      const adminData = {
        password: 'admin123',
        email: 'user@example.com',
        phone: '13812345678'
      }
      mockRequest.post.mockRejectedValue(new Error('Forbidden'))

      const { adminRegister } = await import('../auth')
      await expect(adminRegister(adminData)).rejects.toThrow()
    })
  })
})