<template>
  <view class="login-page">
    <view class="login-header">
      <view class="logo">
        <text class="logo-icon">🐾</text>
        <text class="logo-text">宠物服务平台</text>
      </view>
      <text class="login-title">平台端登录</text>
      <text class="login-subtitle">欢迎回来，管理员</text>
    </view>

    <van-cell-group inset class="login-form">
      <van-field
        v-model="loginForm.phone"
        type="tel"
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

    <view class="login-actions">
      <van-button
        type="primary"
        block
        round
        :loading="loginLoading"
        @click="handleLogin"
      >
        登录
      </van-button>
    </view>

    <view class="login-footer">
      <view class="footer-item">
        <text class="footer-icon">👥</text>
        <text class="footer-text">用户管理</text>
      </view>
      <view class="footer-item">
        <text class="footer-icon">🏪</text>
        <text class="footer-text">商家管理</text>
      </view>
      <view class="footer-item">
        <text class="footer-icon">⚙️</text>
        <text class="footer-text">系统设置</text>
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

const formErrors = ref<Record<string, string>>({})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!loginForm.value.phone) {
    formErrors.value.phone = '请输入手机号'
  } else if (!/^1[3-9]\d{9}$/.test(loginForm.value.phone)) {
    formErrors.value.phone = '请输入正确的手机号格式'
  }
  
  if (!loginForm.value.password) {
    formErrors.value.password = '请输入密码'
  } else if (loginForm.value.password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleLogin = async () => {
  if (!validateForm()) return

  loginLoading.value = true

  try {
    const res = await uni.request({
      url: '/api/auth/admin/login',
      method: 'POST',
      data: {
        loginIdentifier: loginForm.value.phone,
        password: loginForm.value.password
      }
    })

    const data = res.data as any
    if (data.token) {
      uni.setStorageSync('admin_token', data.token)
    }
    if (data.user) {
      uni.setStorageSync('adminInfo', JSON.stringify(data.user))
    }
    
    uni.showToast({
      title: '登录成功',
      icon: 'success'
    })
    
    uni.switchTab({
      url: '/pages/admin/index/index'
    })
  } catch (error: any) {
    uni.showToast({
      title: error.data?.message || '登录失败，请检查手机号和密码',
      icon: 'none'
    })
  } finally {
    loginLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 60rpx 40rpx;
  display: flex;
  flex-direction: column;
}

.login-header {
  text-align: center;
  margin-bottom: 60rpx;

  .logo {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 30rpx;

    .logo-icon {
      font-size: 72rpx;
      margin-right: 16rpx;
    }

    .logo-text {
      font-size: 40rpx;
      font-weight: bold;
      color: #fff;
    }
  }

  .login-title {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    color: #fff;
    margin-bottom: 16rpx;
  }

  .login-subtitle {
    display: block;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-form {
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 40rpx;
}

.login-actions {
  margin-bottom: 60rpx;
}

.login-footer {
  display: flex;
  justify-content: space-around;
  padding: 40rpx 0;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);

  .footer-item {
    display: flex;
    flex-direction: column;
    align-items: center;

    .footer-icon {
      font-size: 48rpx;
      margin-bottom: 12rpx;
    }

    .footer-text {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}
</style>
