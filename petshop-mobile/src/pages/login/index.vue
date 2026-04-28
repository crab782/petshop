<template>
  <view class="login-container">
    <view class="login-header">
      <image class="logo" src="/static/logo.png" mode="aspectFit" />
      <text class="title">宠物服务平台</text>
      <text class="subtitle">您的爱宠管家</text>
    </view>

    <view class="login-content">
      <u-tabs :list="tabList" :current="currentTab" @change="onTabChange" />

      <view v-if="currentTab === 0" class="form-container">
        <u-form :model="phoneForm" ref="phoneFormRef">
          <u-form-item prop="phone">
            <u-input
              v-model="phoneForm.phone"
              placeholder="请输入手机号"
              type="number"
              maxlength="11"
              prefixIcon="phone"
            />
          </u-form-item>
          <u-form-item prop="code">
            <view class="code-input">
              <u-input
                v-model="phoneForm.code"
                placeholder="请输入验证码"
                type="number"
                maxlength="6"
                prefixIcon="lock"
              />
              <u-button
                type="primary"
                size="small"
                :disabled="countdown > 0"
                @click="sendCode"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </u-button>
            </view>
          </u-form-item>
        </u-form>
        <u-button type="primary" text="登录" @click="handlePhoneLogin" :loading="loading" />
      </view>

      <view v-else class="form-container">
        <u-form :model="passwordForm" ref="passwordFormRef">
          <u-form-item prop="username">
            <u-input
              v-model="passwordForm.username"
              placeholder="请输入用户名/手机号"
              prefixIcon="account"
            />
          </u-form-item>
          <u-form-item prop="password">
            <u-input
              v-model="passwordForm.password"
              placeholder="请输入密码"
              type="password"
              prefixIcon="lock"
            />
          </u-form-item>
        </u-form>
        <u-button type="primary" text="登录" @click="handlePasswordLogin" :loading="loading" />
      </view>

      <view class="other-login">
        <view class="divider">
          <text>其他登录方式</text>
        </view>
        <view class="login-methods">
          <view class="method-item" @click="handleWechatLogin">
            <image class="method-icon" src="/static/icons/wechat.png" mode="aspectFit" />
            <text>微信登录</text>
          </view>
        </view>
      </view>
    </view>

    <view class="login-footer">
      <text class="agreement">
        登录即表示同意
        <text class="link" @click="navigateTo('/pages/webview/index?url=agreement')">
          《用户协议》
        </text>
        和
        <text class="link" @click="navigateTo('/pages/webview/index?url=privacy')">
          《隐私政策》
        </text>
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'
import { showToast, showLoading, hideLoading, navigateTo, switchTab } from '@/utils/index'

const userStore = useUserStore()

const tabList = [
  { name: '验证码登录' },
  { name: '密码登录' },
]
const currentTab = ref(0)
const loading = ref(false)
const countdown = ref(0)

const phoneForm = ref({
  phone: '',
  code: '',
})

const passwordForm = ref({
  username: '',
  password: '',
})

function onTabChange(index: number) {
  currentTab.value = index
}

async function sendCode() {
  if (!phoneForm.value.phone || phoneForm.value.phone.length !== 11) {
    showToast('请输入正确的手机号')
    return
  }

  try {
    showLoading('发送中...')
    await authApi.sendSmsCode(phoneForm.value.phone)
    hideLoading()
    showToast('验证码已发送', 'success')
    startCountdown()
  } catch (error) {
    hideLoading()
  }
}

function startCountdown() {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

async function handlePhoneLogin() {
  if (!phoneForm.value.phone || phoneForm.value.phone.length !== 11) {
    showToast('请输入正确的手机号')
    return
  }
  if (!phoneForm.value.code || phoneForm.value.code.length !== 6) {
    showToast('请输入6位验证码')
    return
  }

  loading.value = true
  try {
    await userStore.login({
      phone: phoneForm.value.phone,
      code: phoneForm.value.code,
      loginType: 'phone',
    })
    showToast('登录成功', 'success')
    setTimeout(() => {
      switchTab('/pages/index/index')
    }, 1000)
  } catch (error) {
    console.error('login error:', error)
  } finally {
    loading.value = false
  }
}

async function handlePasswordLogin() {
  if (!passwordForm.value.username) {
    showToast('请输入用户名')
    return
  }
  if (!passwordForm.value.password) {
    showToast('请输入密码')
    return
  }

  loading.value = true
  try {
    await userStore.login({
      username: passwordForm.value.username,
      password: passwordForm.value.password,
      loginType: 'password',
    })
    showToast('登录成功', 'success')
    setTimeout(() => {
      switchTab('/pages/index/index')
    }, 1000)
  } catch (error) {
    console.error('login error:', error)
  } finally {
    loading.value = false
  }
}

async function handleWechatLogin() {
  try {
    const loginRes = await uni.login({ provider: 'weixin' })
    if (loginRes.code) {
      showLoading('登录中...')
      await userStore.login({
        loginType: 'wechat',
        code: loginRes.code,
      } as any)
      hideLoading()
      showToast('登录成功', 'success')
      setTimeout(() => {
        switchTab('/pages/index/index')
      }, 1000)
    }
  } catch (error) {
    hideLoading()
    showToast('微信登录失败', 'none')
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-header {
  padding: 100rpx 0 60rpx;
  text-align: center;

  .logo {
    width: 160rpx;
    height: 160rpx;
    margin-bottom: 30rpx;
  }

  .title {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    color: #fff;
    margin-bottom: 16rpx;
  }

  .subtitle {
    display: block;
    font-size: 28rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-content {
  flex: 1;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  padding: 40rpx;
}

.form-container {
  margin-top: 40rpx;
}

.code-input {
  display: flex;
  align-items: center;

  :deep(.u-input) {
    flex: 1;
  }

  :deep(.u-button) {
    margin-left: 20rpx;
  }
}

.other-login {
  margin-top: 80rpx;

  .divider {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 40rpx;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1rpx;
      background: #eee;
    }

    text {
      padding: 0 20rpx;
      font-size: 24rpx;
      color: #999;
    }
  }

  .login-methods {
    display: flex;
    justify-content: center;
    gap: 60rpx;

    .method-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16rpx;

      .method-icon {
        width: 80rpx;
        height: 80rpx;
      }

      text {
        font-size: 24rpx;
        color: #666;
      }
    }
  }
}

.login-footer {
  padding: 40rpx;
  text-align: center;

  .agreement {
    font-size: 24rpx;
    color: #999;

    .link {
      color: #667eea;
    }
  }
}
</style>
