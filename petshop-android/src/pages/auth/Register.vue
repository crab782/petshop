<template>
  <div class="register-container">
    <div class="register-header">
      <h1>宠物服务平台</h1>
      <p>用户注册</p>
    </div>
    <div class="register-form-card">
      <van-form @submit="onSubmit">
        <van-cell-group inset>
          <van-field
            v-model="formData.phone"
            type="tel"
            name="phone"
            label=""
            placeholder="请输入手机号"
            :rules="[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' }
            ]"
          />
          <van-field
            v-model="formData.username"
            name="username"
            label=""
            placeholder="请输入用户名"
          />
          <van-field
            v-model="formData.password"
            type="password"
            name="password"
            label=""
            placeholder="请输入密码（至少6位）"
            :rules="[
              { required: true, message: '请输入密码' },
              { pattern: /^.{6,}$/, message: '密码至少6位' }
            ]"
          />
          <van-field
            v-model="formData.confirmPassword"
            type="password"
            name="confirmPassword"
            label=""
            placeholder="请确认密码"
            :rules="[
              { required: true, message: '请确认密码' },
              { validator: validatePassword, message: '两次密码不一致' }
            ]"
          />
        </van-cell-group>
        <div class="register-button-wrapper">
          <van-button
            type="primary"
            round
            block
            native-type="submit"
            :loading="loading"
          >
            注册
          </van-button>
        </div>
      </van-form>
      <div class="register-footer">
        <span class="login-link" @click="goToLogin">已有账号？去登录</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { register } from '@/api/auth'

const router = useRouter()
const loading = ref(false)

const formData = ref({
  phone: '',
  username: '',
  password: '',
  confirmPassword: ''
})

const validatePassword = () => {
  return formData.value.password === formData.value.confirmPassword
}

const onSubmit = async () => {
  if (!formData.value.phone || !formData.value.password) {
    showToast('请填写完整信息')
    return
  }

  if (formData.value.password !== formData.value.confirmPassword) {
    showToast('两次密码不一致')
    return
  }

  loading.value = true
  try {
    await register({
      phone: formData.value.phone,
      username: formData.value.username,
      password: formData.value.password
    })
    showToast('注册成功')
    router.push('/login')
  } catch (error: any) {
    showToast(error.message || '注册失败')
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background-color: #F5F5F5;
  padding: 0;
}

.register-header {
  background-color: #4CAF50;
  color: white;
  padding: 60px 20px 40px;
  text-align: center;
}

.register-header h1 {
  margin: 0 0 10px;
  font-size: 24px;
}

.register-header p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.register-form-card {
  margin: -20px 16px 0;
  background: white;
  border-radius: 12px;
  padding: 24px 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.register-button-wrapper {
  margin-top: 24px;
  padding: 0 16px;
}

.register-footer {
  margin-top: 24px;
  text-align: center;
}

.login-link {
  color: #4CAF50;
  font-size: 14px;
}
</style>