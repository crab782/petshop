import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import Store from 'electron-store'

vi.mock('electron-store', () => {
  const mockStore: Record<string, unknown> = {}
  return {
    default: vi.fn().mockImplementation(() => ({
      get: vi.fn((key: string) => mockStore[key]),
      set: vi.fn((key: string, value: unknown) => {
        mockStore[key] = value
      }),
      delete: vi.fn((key: string) => {
        delete mockStore[key]
      }),
      clear: vi.fn(() => {
        Object.keys(mockStore).forEach(key => delete mockStore[key])
      }),
    })),
  }
})

describe('Auth Utils', () => {
  let authStore: InstanceType<typeof Store>

  beforeEach(async () => {
    vi.clearAllMocks()
    const module = await import('../auth')
    authStore = new Store({ name: 'auth' })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('saveToken', () => {
    it('should save token data successfully', async () => {
      const { saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresAt: Date.now() + 3600000,
        userId: 'user-123',
        username: 'testuser',
      }

      saveToken(tokenData)

      expect(authStore.set).toHaveBeenCalledWith('token', tokenData)
    })

    it('should handle save error', async () => {
      const { saveToken } = await import('../auth')
      vi.mocked(authStore.set).mockImplementationOnce(() => {
        throw new Error('Save failed')
      })

      expect(() => saveToken({ accessToken: 'test' })).toThrow('Save failed')
    })
  })

  describe('getToken', () => {
    it('should return token data', async () => {
      const { getToken, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      }

      saveToken(tokenData)
      const result = getToken()

      expect(result).toEqual(tokenData)
    })

    it('should return null when no token exists', async () => {
      const { getToken } = await import('../auth')
      vi.mocked(authStore.get).mockReturnValueOnce(null)

      const result = getToken()

      expect(result).toBeNull()
    })
  })

  describe('removeToken', () => {
    it('should remove token successfully', async () => {
      const { removeToken } = await import('../auth')

      removeToken()

      expect(authStore.delete).toHaveBeenCalledWith('token')
    })
  })

  describe('isTokenValid', () => {
    it('should return true for valid token', async () => {
      const { isTokenValid, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        expiresAt: Date.now() + 3600000,
      }

      saveToken(tokenData)
      const result = isTokenValid()

      expect(result).toBe(true)
    })

    it('should return false for expired token', async () => {
      const { isTokenValid, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        expiresAt: Date.now() - 1000,
      }

      saveToken(tokenData)
      const result = isTokenValid()

      expect(result).toBe(false)
    })

    it('should return false when no token exists', async () => {
      const { isTokenValid } = await import('../auth')
      vi.mocked(authStore.get).mockReturnValueOnce(null)

      const result = isTokenValid()

      expect(result).toBe(false)
    })
  })

  describe('updateAccessToken', () => {
    it('should update access token', async () => {
      const { updateAccessToken, saveToken, getToken } = await import('../auth')
      const originalToken = {
        accessToken: 'old-token',
        refreshToken: 'refresh-token',
      }

      saveToken(originalToken)
      updateAccessToken('new-token', Date.now() + 3600000)

      const updatedToken = getToken()
      expect(updatedToken?.accessToken).toBe('new-token')
    })

    it('should throw error when no existing token', async () => {
      const { updateAccessToken } = await import('../auth')
      vi.mocked(authStore.get).mockReturnValueOnce(null)

      expect(() => updateAccessToken('new-token')).toThrow('No existing token found')
    })
  })

  describe('getAccessToken', () => {
    it('should return access token', async () => {
      const { getAccessToken, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      }

      saveToken(tokenData)
      const result = getAccessToken()

      expect(result).toBe('test-access-token')
    })

    it('should return null when no token exists', async () => {
      const { getAccessToken } = await import('../auth')
      vi.mocked(authStore.get).mockReturnValueOnce(null)

      const result = getAccessToken()

      expect(result).toBeNull()
    })
  })

  describe('getRefreshToken', () => {
    it('should return refresh token', async () => {
      const { getRefreshToken, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
      }

      saveToken(tokenData)
      const result = getRefreshToken()

      expect(result).toBe('test-refresh-token')
    })
  })

  describe('getTokenExpiry', () => {
    it('should return token expiry', async () => {
      const { getTokenExpiry, saveToken } = await import('../auth')
      const expiresAt = Date.now() + 3600000
      const tokenData = {
        accessToken: 'test-access-token',
        expiresAt,
      }

      saveToken(tokenData)
      const result = getTokenExpiry()

      expect(result).toBe(expiresAt)
    })
  })

  describe('getUserInfo', () => {
    it('should return user info', async () => {
      const { getUserInfo, saveToken } = await import('../auth')
      const tokenData = {
        accessToken: 'test-access-token',
        userId: 'user-123',
        username: 'testuser',
      }

      saveToken(tokenData)
      const result = getUserInfo()

      expect(result).toEqual({
        userId: 'user-123',
        username: 'testuser',
      })
    })

    it('should return null when no token exists', async () => {
      const { getUserInfo } = await import('../auth')
      vi.mocked(authStore.get).mockReturnValueOnce(null)

      const result = getUserInfo()

      expect(result).toBeNull()
    })
  })
})
