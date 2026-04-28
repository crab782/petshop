<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { User, Lock, Mail, Phone, Eye, EyeOff } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import axios from 'axios'

const router = useRouter()

const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const registerLoading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const validateUsername = () => {
  errors.username = ''
  return true
}

const validateEmail = () => {
  errors.email = ''
  return true
}

const validatePassword = () => {
  if (!registerForm.password) {
    errors.password = '请输入密码'
    return false
  }
  if (registerForm.password.length < 6 || registerForm.password.length > 20) {
    errors.password = '密码长度为6-20个字符'
    return false
  }
  errors.password = ''
  return true
}

const validateConfirmPassword = () => {
  if (!registerForm.confirmPassword) {
    errors.confirmPassword = '请确认密码'
    return false
  }
  if (registerForm.confirmPassword !== registerForm.password) {
    errors.confirmPassword = '两次输入的密码不一致'
    return false
  }
  errors.confirmPassword = ''
  return true
}

const validatePhone = () => {
  if (!registerForm.phone) {
    errors.phone = '请输入手机号（必填且唯一）'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(registerForm.phone)) {
    errors.phone = '请输入正确的11位手机号格式'
    return false
  }
  errors.phone = ''
  return true
}

const handleRegister = async () => {
  const isUsernameValid = validateUsername()
  const isEmailValid = validateEmail()
  const isPasswordValid = validatePassword()
  const isConfirmPasswordValid = validateConfirmPassword()
  const isPhoneValid = validatePhone()

  if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isPhoneValid) return

  registerLoading.value = true

  try {
    const response = await axios.post('/api/auth/register', {
      username: registerForm.username,
      email: registerForm.email,
      password: registerForm.password,
      phone: registerForm.phone
    })

    if (response.data.code === 200 || response.data.code === 0) {
      toast.success('注册成功，请登录')
      router.push('/login')
    } else {
      toast.error(response.data.message || '注册失败')
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || '注册失败，请稍后重试')
  } finally {
    registerLoading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToMerchantRegister = () => {
  router.push('/merchant/register')
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPasswordVisibility = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 p-5">
    <div class="w-full max-w-md bg-white rounded-xl shadow-lg p-10 relative overflow-hidden">
      <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"></div>

      <div class="text-center mb-8">
        <div class="flex items-center justify-center mb-5">
          <span class="text-4xl mr-2">🐶</span>
          <h1 class="text-xl font-semibold text-gray-800">宠物服务平台</h1>
        </div>
        <h2 class="text-2xl font-bold text-gray-800 mb-2">用户注册</h2>
        <p class="text-sm text-gray-500">创建您的账号</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleRegister">
        <div class="space-y-2">
          <Label for="username">
            用户名 <span class="text-xs text-gray-400 font-normal">(可重复)</span>
          </Label>
          <div class="relative">
            <User class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="username"
              v-model="registerForm.username"
              type="text"
              placeholder="请输入用户名"
              class="pl-10 h-11"
              @blur="validateUsername"
            />
          </div>
          <p v-if="errors.username" class="text-sm text-red-500">{{ errors.username }}</p>
        </div>

        <div class="space-y-2">
          <Label for="email">
            邮箱 <span class="text-xs text-gray-400 font-normal">(可重复)</span>
          </Label>
          <div class="relative">
            <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              v-model="registerForm.email"
              type="email"
              placeholder="请输入邮箱"
              class="pl-10 h-11"
              @blur="validateEmail"
            />
          </div>
          <p v-if="errors.email" class="text-sm text-red-500">{{ errors.email }}</p>
        </div>

        <div class="space-y-2">
          <Label for="phone">
            手机号 <span class="text-xs text-red-500 font-normal">(必填且唯一)</span>
          </Label>
          <div class="relative">
            <Phone class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="phone"
              v-model="registerForm.phone"
              type="text"
              placeholder="请输入11位手机号"
              class="pl-10 h-11"
              @blur="validatePhone"
            />
          </div>
          <p v-if="errors.phone" class="text-sm text-red-500">{{ errors.phone }}</p>
        </div>

        <div class="space-y-2">
          <Label for="password">密码</Label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="password"
              v-model="registerForm.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入密码"
              class="pl-10 pr-10 h-11"
              @blur="validatePassword"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              @click="togglePasswordVisibility"
            >
              <Eye v-if="!showPassword" class="h-4 w-4" />
              <EyeOff v-else class="h-4 w-4" />
            </button>
          </div>
          <p v-if="errors.password" class="text-sm text-red-500">{{ errors.password }}</p>
        </div>

        <div class="space-y-2">
          <Label for="confirmPassword">确认密码</Label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="confirmPassword"
              v-model="registerForm.confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="请再次输入密码"
              class="pl-10 pr-10 h-11"
              @blur="validateConfirmPassword"
            />
            <button
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              @click="toggleConfirmPasswordVisibility"
            >
              <Eye v-if="!showConfirmPassword" class="h-4 w-4" />
              <EyeOff v-else class="h-4 w-4" />
            </button>
          </div>
          <p v-if="errors.confirmPassword" class="text-sm text-red-500">{{ errors.confirmPassword }}</p>
        </div>

        <Button
          type="submit"
          :loading="registerLoading"
          class="w-full h-11 text-base font-semibold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
        >
          注册
        </Button>

        <div class="flex items-center justify-center gap-2 mt-4">
          <span class="text-sm text-gray-500">已有账号？</span>
          <button
            type="button"
            class="text-sm font-medium text-green-600 hover:text-green-700 hover:underline"
            @click="goToLogin"
          >
            立即登录
          </button>
        </div>

        <div class="flex items-center justify-center gap-2 mt-3">
          <span class="text-sm text-gray-500">是商家？</span>
          <button
            type="button"
            class="text-sm font-medium text-green-600 hover:text-green-700 hover:underline"
            @click="goToMerchantRegister"
          >
            商家入驻
          </button>
        </div>
      </form>

      <div class="flex justify-around mt-8 pt-5 border-t border-gray-100">
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">🐾</span>
          <span class="text-xs text-gray-500">宠物管理</span>
        </div>
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">📅</span>
          <span class="text-xs text-gray-500">在线预约</span>
        </div>
        <div class="flex flex-col items-center gap-1">
          <span class="text-xl">🛍️</span>
          <span class="text-xs text-gray-500">宠物商城</span>
        </div>
      </div>
    </div>
  </div>
</template>
