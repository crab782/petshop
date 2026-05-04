<template>
  <view class="login-page">
    <view class="login-header">
      <text class="title">宠物服务平台</text>
      <text class="subtitle">欢迎回来</text>
    </view>

    <van-form @submit="handleLogin">
      <van-cell-group inset>
        <van-field
          v-model="form.loginIdentifier"
          name="loginIdentifier"
          label="账号"
          placeholder="请输入手机号/用户名"
          :rules="[{ required: true, message: '请输入账号' }]"
        />
        <van-field
          v-model="form.password"
          type="password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请输入密码' }]"
        />
      </van-cell-group>

      <view class="form-actions">
        <van-button round block type="primary" native-type="submit" :loading="loading">
          登录
        </van-button>
      </view>
    </van-form>

    <view class="login-footer">
      <text class="link" @click="goToRegister">还没有账号？立即注册</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { login } from '@/api/auth'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)

const form = reactive({
  loginIdentifier: '',
  password: ''
})

const handleLogin = async () => {
  if (!form.loginIdentifier || !form.password) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await login(form)
    if (res) {
      userStore.setToken(res.token)
      userStore.setUserInfo(res.user)
      uni.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' })
      }, 1000)
    }
  } catch (error: any) {
    uni.showToast({ title: error.message || '登录失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  uni.navigateTo({ url: '/pages/register/index' })
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  padding: 60px 20px 20px;
}

.login-header {
  text-align: center;
  margin-bottom: 40px;

  .title {
    display: block;
    font-size: 28px;
    font-weight: bold;
    color: #fff;
    margin-bottom: 10px;
  }

  .subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
  }
}

.form-actions {
  margin: 20px 16px;
}

.login-footer {
  text-align: center;
  margin-top: 20px;

  .link {
    color: #fff;
    font-size: 14px;
  }
}
</style>
