<template>
  <div class="login-container">
    <div class="login-header">
      <h1>宠物服务平台</h1>
      <p>欢迎回来</p>
    </div>
    <div class="login-form-card">
      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field
            v-model="formData.loginIdentifier"
            name="phone"
            label=""
            placeholder="请输入手机号"
            :rules="[{ required: true, message: '请输入手机号' }]"
          />
          <van-field
            v-model="formData.password"
            type="password"
            name="password"
            label=""
            placeholder="请输入密码"
            :rules="[{ required: true, message: '请输入密码' }]"
          />
        </van-cell-group>
        <div class="login-button-wrapper">
          <van-button
            type="primary"
            round
            block
            native-type="submit"
            :loading="loading"
          >
            登录
          </van-button>
        </div>
      </van-form>
      <div class="login-footer">
        <span class="register-link" @click="goToRegister">还没有账号？去注册</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { login } from '@/api/auth'

const router = useRouter()
const loading = ref(false)

const formData = ref({
  loginIdentifier: '',
  password: ''
})

const onSubmit = async () => {
  if (!formData.value.loginIdentifier || !formData.value.password) {
    showToast('请填写完整信息')
    return
  }

  loading.value = true
  try {
    const response = await login({
      loginIdentifier: formData.value.loginIdentifier,
      password: formData.value.password
    }) as { token: string }
    localStorage.setItem('user_token', response.token)
    showToast('登录成功')
    router.push('/home')
  } catch (error: any) {
    showToast(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  router.push('/register')
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background-color: #F5F5F5;
  padding: 0;
}

.login-header {
  background-color: #4CAF50;
  color: white;
  padding: 60px 20px 40px;
  text-align: center;
}

.login-header h1 {
  margin: 0 0 10px;
  font-size: 24px;
}

.login-header p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.login-form-card {
  margin: -20px 16px 0;
  background: white;
  border-radius: 12px;
  padding: 24px 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.login-button-wrapper {
  margin-top: 24px;
  padding: 0 16px;
}

.login-footer {
  margin-top: 24px;
  text-align: center;
}

.register-link {
  color: #4CAF50;
  font-size: 14px;
}
</style>