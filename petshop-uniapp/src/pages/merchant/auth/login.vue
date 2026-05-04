<template>
  <view class="login-page">
    <view class="login-card">
      <view class="header">
        <text class="logo">🐶</text>
        <text class="title">宠物服务平台</text>
      </view>
      <text class="subtitle">商家端登录</text>
      <text class="welcome">欢迎回来，商家朋友</text>

      <van-cell-group inset>
        <van-field
          v-model="loginForm.phone"
          type="text"
          label="手机号"
          placeholder="请输入手机号"
          :error-message="formErrors.phone"
          left-icon="phone-o"
          clearable
        />
        <van-field
          v-model="loginForm.password"
          type="password"
          label="密码"
          placeholder="请输入密码"
          :error-message="formErrors.password"
          left-icon="lock"
          clearable
        />
      </van-cell-group>

      <van-button
        type="primary"
        block
        round
        :loading="loginLoading"
        loading-text="登录中..."
        @click="handleLogin"
      >
        登录
      </van-button>

      <view class="links">
        <text class="link-text">还没有账号？</text>
        <text class="link-btn" @click="goToRegister">立即注册</text>
      </view>

      <view class="divider">
        <van-divider>或</van-divider>
      </view>

      <view class="switch-login">
        <text class="link-btn" @click="goToUserLogin">用户登录</text>
      </view>

      <view class="features">
        <view class="feature-item">
          <text class="feature-icon">📊</text>
          <text class="feature-text">数据分析</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">🛠️</text>
          <text class="feature-text">服务管理</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">💳</text>
          <text class="feature-text">订单处理</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const loginForm = ref({
  phone: '',
  password: ''
})
const loginLoading = ref(false)
const formErrors = ref({
  phone: '',
  password: ''
})

const validatePhone = (phone: string) => {
  if (!phone) {
    formErrors.value.phone = '请输入手机号'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    formErrors.value.phone = '请输入正确的手机号格式'
    return false
  }
  formErrors.value.phone = ''
  return true
}

const validatePassword = (password: string) => {
  if (!password) {
    formErrors.value.password = '请输入密码'
    return false
  }
  if (password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
    return false
  }
  formErrors.value.password = ''
  return true
}

const handleLogin = async () => {
  const isPhoneValid = validatePhone(loginForm.value.phone)
  const isPasswordValid = validatePassword(loginForm.value.password)

  if (!isPhoneValid || !isPasswordValid) return

  loginLoading.value = true

  try {
    uni.showLoading({ title: '登录中...' })
    
    const res = await new Promise<{ code: number; data?: { token?: string; user?: any }; message?: string }>((resolve) => {
      setTimeout(() => {
        resolve({
          code: 200,
          data: {
            token: 'mock_merchant_token_' + Date.now(),
            user: {
              id: 1,
              name: '测试商家',
              phone: loginForm.value.phone
            }
          }
        })
      }, 1000)
    })

    uni.hideLoading()

    if (res.code === 200 || res.code === 0) {
      if (res.data?.token) {
        uni.setStorageSync('merchant_token', res.data.token)
      }
      if (res.data?.user) {
        uni.setStorageSync('merchantInfo', JSON.stringify(res.data.user))
      }
      uni.showToast({ title: '登录成功', icon: 'success' })
      uni.redirectTo({ url: '/pages/merchant/home/index' })
    } else {
      uni.showToast({ title: res.message || '登录失败', icon: 'none' })
    }
  } catch (error: any) {
    uni.hideLoading()
    uni.showToast({ title: '登录失败，请检查手机号和密码', icon: 'none' })
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  uni.navigateTo({ url: '/pages/merchant/auth/register' })
}

const goToUserLogin = () => {
  uni.redirectTo({ url: '/pages/index/index' })
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
  padding: 40rpx;
}

.login-card {
  width: 100%;
  max-width: 750rpx;
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
  padding: 60rpx 40rpx;
  position: relative;
  overflow: hidden;
}

.login-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 6rpx;
  background: linear-gradient(90deg, #4CAF50, #45a049);
}

.header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.logo {
  font-size: 60rpx;
  margin-right: 16rpx;
}

.title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.subtitle {
  display: block;
  text-align: center;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}

.welcome {
  display: block;
  text-align: center;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 40rpx;
}

.links {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 30rpx;
}

.link-text {
  font-size: 26rpx;
  color: #666;
}

.link-btn {
  font-size: 26rpx;
  color: #4CAF50;
  font-weight: 500;
  margin-left: 8rpx;
}

.divider {
  margin: 30rpx 0;
}

.switch-login {
  display: flex;
  justify-content: center;
}

.features {
  display: flex;
  justify-content: space-around;
  margin-top: 40rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid #f0f0f0;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.feature-icon {
  font-size: 40rpx;
}

.feature-text {
  font-size: 22rpx;
  color: #666;
}
</style>
