<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Phone, Lock, PawPrint } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import request from '@/api/request'

const router = useRouter()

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
    const response = await request.post('/api/auth/admin/login', {
      loginIdentifier: loginForm.value.phone,
      password: loginForm.value.password
    })

    if (response.token) {
      localStorage.setItem('admin_token', response.token)
    }
    if (response.user) {
      localStorage.setItem('adminInfo', JSON.stringify(response.user))
    }
    toast.success('登录成功')
    router.push('/admin/dashboard')
  } catch (error: any) {
    toast.error(error.response?.data?.message || '登录失败，请检查手机号和密码')
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/admin/register')
}

const goToUserLogin = () => {
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-5">
    <Card class="w-full max-w-[450px] relative overflow-hidden">
      <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600" />
      
      <CardHeader class="text-center pb-6">
        <div class="flex items-center justify-center mb-5">
          <PawPrint class="h-9 w-9 mr-2.5 text-green-600" />
          <h1 class="text-xl font-semibold text-foreground">宠物服务平台</h1>
        </div>
        <CardTitle class="text-2xl font-bold">平台端登录</CardTitle>
        <p class="text-sm text-muted-foreground mt-2">欢迎回来，管理员</p>
      </CardHeader>
      
      <CardContent>
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">手机号</label>
            <div class="relative">
              <Phone class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="loginForm.phone"
                placeholder="请输入手机号"
                class="pl-10"
                :class="formErrors.phone ? 'border-red-500' : ''"
              />
            </div>
            <p v-if="formErrors.phone" class="text-xs text-red-500">{{ formErrors.phone }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">密码</label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                class="pl-10"
                :class="formErrors.password ? 'border-red-500' : ''"
                @keyup.enter="handleLogin"
              />
            </div>
            <p v-if="formErrors.password" class="text-xs text-red-500">{{ formErrors.password }}</p>
          </div>

          <Button 
            type="button"
            class="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3.5" 
            :loading="loginLoading"
            :disabled="loginLoading"
            @click="handleLogin"
          >
            {{ loginLoading ? '登录中...' : '登录' }}
          </Button>

          <div class="flex items-center justify-center gap-2 mt-5">
            <span class="text-sm text-muted-foreground">还没有账号？</span>
            <button type="button" class="text-sm text-green-600 hover:text-green-700 font-medium hover:underline" @click="goToRegister">
              立即注册
            </button>
          </div>

          <div class="flex items-center my-5">
            <div class="flex-1 h-px bg-gray-200" />
            <span class="px-3 text-xs text-muted-foreground">或</span>
            <div class="flex-1 h-px bg-gray-200" />
          </div>

          <div class="flex items-center justify-center">
            <button type="button" class="text-sm text-green-600 hover:text-green-700 font-medium hover:underline" @click="goToUserLogin">
              用户登录
            </button>
          </div>
        </form>

        <div class="flex justify-around mt-8 pt-5 border-t">
          <div class="flex flex-col items-center gap-1">
            <span class="text-xl">👥</span>
            <span class="text-xs text-muted-foreground">用户管理</span>
          </div>
          <div class="flex flex-col items-center gap-1">
            <span class="text-xl">🏪</span>
            <span class="text-xs text-muted-foreground">商家管理</span>
          </div>
          <div class="flex flex-col items-center gap-1">
            <span class="text-xl">⚙️</span>
            <span class="text-xs text-muted-foreground">系统设置</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
