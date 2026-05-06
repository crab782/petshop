import Store from 'electron-store'

interface TokenData {
  accessToken: string
  refreshToken?: string
  expiresAt?: number
  userId?: string
  username?: string
}

interface AuthStore {
  token: TokenData | null
}

const authStore = new Store<AuthStore>({
  name: 'auth',
  encryptionKey: 'petshop-auth-encryption-key-2024',
  defaults: {
    token: null,
  },
})

export function saveToken(tokenData: TokenData): void {
  try {
    authStore.set('token', tokenData)
    console.log('Token saved successfully')
  } catch (error) {
    console.error('Failed to save token:', error)
    throw error
  }
}

export function getToken(): TokenData | null {
  try {
    return authStore.get('token')
  } catch (error) {
    console.error('Failed to get token:', error)
    return null
  }
}

export function removeToken(): void {
  try {
    authStore.delete('token')
    console.log('Token removed successfully')
  } catch (error) {
    console.error('Failed to remove token:', error)
    throw error
  }
}

export function isTokenValid(): boolean {
  try {
    const tokenData = getToken()
    
    if (!tokenData || !tokenData.accessToken) {
      return false
    }

    if (tokenData.expiresAt) {
      const now = Date.now()
      if (now >= tokenData.expiresAt) {
        console.log('Token has expired')
        return false
      }
    }

    return true
  } catch (error) {
    console.error('Failed to validate token:', error)
    return false
  }
}

export function updateAccessToken(accessToken: string, expiresAt?: number): void {
  try {
    const tokenData = getToken()
    if (!tokenData) {
      throw new Error('No existing token found')
    }

    tokenData.accessToken = accessToken
    if (expiresAt) {
      tokenData.expiresAt = expiresAt
    }

    saveToken(tokenData)
    console.log('Access token updated successfully')
  } catch (error) {
    console.error('Failed to update access token:', error)
    throw error
  }
}

export function getAccessToken(): string | null {
  try {
    const tokenData = getToken()
    return tokenData?.accessToken || null
  } catch (error) {
    console.error('Failed to get access token:', error)
    return null
  }
}

export function getRefreshToken(): string | null {
  try {
    const tokenData = getToken()
    return tokenData?.refreshToken || null
  } catch (error) {
    console.error('Failed to get refresh token:', error)
    return null
  }
}

export function getTokenExpiry(): number | null {
  try {
    const tokenData = getToken()
    return tokenData?.expiresAt || null
  } catch (error) {
    console.error('Failed to get token expiry:', error)
    return null
  }
}

export function getUserInfo(): { userId?: string; username?: string } | null {
  try {
    const tokenData = getToken()
    if (!tokenData) {
      return null
    }
    return {
      userId: tokenData.userId,
      username: tokenData.username,
    }
  } catch (error) {
    console.error('Failed to get user info:', error)
    return null
  }
}
