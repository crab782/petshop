<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Phone, Lock } from 'lucide-vue-next'
import axios from 'axios'
import { toast } from 'sonner'

const router = useRouter()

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
    const response = await axios.post('/api/auth/merchant/login', {
      loginIdentifier: loginForm.value.phone,
      password: loginForm.value.password
    })

    if (response.data.code === 200 || response.data.code === 0) {
      const result = response.data.data
      if (result.token) {
        localStorage.setItem('merchant_token', result.token)
      }
      if (result.user) {
        localStorage.setItem('merchantInfo', JSON.stringify(result.user))
      }
      toast.success('登录成功')
      router.push('/merchant/home')
    } else {
      toast.error(response.data.message || '登录失败')
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || '登录失败，请检查手机号和密码')
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/merchant/register')
}

const goToUserLogin = () => {
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 p-5 font-sans">
    <div class="w-full max-w-[450px] bg-white rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] p-10 relative overflow-hidden before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-green-500 before:to-green-600">
      <div class="text-center mb-8">
        <div class="flex items-center justify-center mb-5">
          <div class="text-4xl mr-2.5">🐶</div>
          <h1 class="text-xl font-semibold">宠物服务平台</h1>
        </div>
        <h2 class="text-2xl font-bold mb-2">商家端登录</h2>
        <p class="text-sm text-gray-600 mb-5">欢迎回来，商家朋友</p>
      </div>

      <form class="mb-5" @submit.prevent="handleLogin">
        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">手机号</label>
          <div class="relative">
            <Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="loginForm.phone"
              type="text"
              placeholder="请输入手机号"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': formErrors.phone }"
              @blur="validatePhone(loginForm.phone)"
            />
          </div>
          <p v-if="formErrors.phone" class="text-red-500 text-xs mt-1">{{ formErrors.phone }}</p>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">密码</label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': formErrors.password }"
              @blur="validatePassword(loginForm.password)"
              @keyup.enter="handleLogin"
            />
          </div>
          <p v-if="formErrors.password" class="text-red-500 text-xs mt-1">{{ formErrors.password }}</p>
        </div>

        <button
          type="submit"
          class="w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:from-green-600 hover:to-green-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2.5"
          :disabled="loginLoading"
        >
          {{ loginLoading ? '登录中...' : '登录' }}
        </button>

        <div class="flex items-center justify-center mt-5 gap-2">
          <span class="text-sm text-gray-600">还没有账号？</span>
          <button type="button" class="text-sm text-green-500 font-medium hover:underline" @click="goToRegister">
            立即注册
          </button>
        </div>

        <div class="flex items-center my-5">
          <div class="flex-1 h-px bg-gray-200"></div>
          <span class="px-3 text-xs text-gray-400">或</span>
          <div class="flex-1 h-px bg-gray-200"></div>
        </div>

        <div class="flex items-center justify-center">
          <button type="button" class="text-sm text-green-500 font-medium hover:underline" @click="goToUserLogin">
            用户登录
          </button>
        </div>
      </form>

      <div class="flex justify-around mt-8 pt-5 border-t border-gray-100">
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">📊</span>
          <span class="text-xs text-gray-600">数据分析</span>
        </div>
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">🛠️</span>
          <span class="text-xs text-gray-600">服务管理</span>
        </div>
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">💳</span>
          <span class="text-xs text-gray-600">订单处理</span>
        </div>
      </div>
    </div>
  </div>
</template>
