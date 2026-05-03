<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { KeyRound, Lock, SendHorizontal, ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

interface ResetForm {
  email: string
  phone: string
  code: string
  newPassword: string
  confirmPassword: string
}

const router = useRouter()
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)
const resetType = ref<'email' | 'phone'>('email')
const dialogVisible = ref(false)
const resetForm = ref<ResetForm>({
  email: '',
  phone: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

let timer: number | null = null

const isEmailValid = computed(() => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetForm.value.email)
})

const isPhoneValid = computed(() => {
  return /^1[3-9]\d{9}$/.test(resetForm.value.phone)
})

const isCodeValid = computed(() => {
  return /^\d{6}$/.test(resetForm.value.code)
})

const isPasswordValid = computed(() => {
  return resetForm.value.newPassword.length >= 6 &&
         resetForm.value.newPassword === resetForm.value.confirmPassword
})

const canSendCode = computed(() => {
  if (countdown.value > 0) return false
  if (resetType.value === 'email') {
    return isEmailValid.value
  }
  return isPhoneValid.value
})

const canReset = computed(() => {
  return isCodeValid.value && isPasswordValid.value
})

const handleSendCode = async () => {
  if (!canSendCode.value) return

  sending.value = true
  try {
    await fetch(`/api/auth/reset-code?type=${resetType.value}&target=${resetType.value === 'email' ? resetForm.value.email : resetForm.value.phone}`)
    toast.success('验证码已发送')
    countdown.value = 60
    timer = window.setInterval(() => {
      countdown.value--
      if (countdown.value <= 0 && timer) {
        clearInterval(timer)
      }
    }, 1000)
  } catch {
    toast.error('验证码发送失败')
  } finally {
    sending.value = false
  }
}

const handleReset = async () => {
  if (!canReset.value) {
    toast.warning('请检查输入信息')
    return
  }

  loading.value = true
  try {
    await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: resetType.value,
        target: resetType.value === 'email' ? resetForm.value.email : resetForm.value.phone,
        code: resetForm.value.code,
        newPassword: resetForm.value.newPassword
      })
    })
    toast.success('密码重置成功')
    dialogVisible.value = false
    setTimeout(() => {
      router.push('/login')
    }, 1000)
  } catch {
    toast.error('密码重置失败')
  } finally {
    loading.value = false
  }
}

const handleBackToLogin = () => {
  router.push('/login')
}

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center px-4">
    <Card class="w-full max-w-md">
      <CardHeader class="text-center">
        <div class="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <KeyRound class="w-8 h-8 text-primary" />
        </div>
        <CardTitle class="text-2xl">忘记密码</CardTitle>
        <CardDescription>通过邮箱或手机号重置密码</CardDescription>
      </CardHeader>

      <CardContent class="space-y-6">
        <Tabs v-model="resetType">
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="email">邮箱验证</TabsTrigger>
            <TabsTrigger value="phone">手机验证</TabsTrigger>
          </TabsList>

          <TabsContent value="email" class="space-y-4 pt-4">
            <div class="space-y-2">
              <Label for="email">邮箱地址</Label>
              <Input
                id="email"
                v-model="resetForm.email"
                type="email"
                placeholder="请输入邮箱地址"
              />
            </div>
          </TabsContent>

          <TabsContent value="phone" class="space-y-4 pt-4">
            <div class="space-y-2">
              <Label for="phone">手机号码</Label>
              <Input
                id="phone"
                v-model="resetForm.phone"
                type="tel"
                placeholder="请输入手机号码"
              />
            </div>
          </TabsContent>
        </Tabs>

        <Button
          block
          :disabled="!canSendCode"
          :loading="sending"
          @click="handleSendCode"
        >
          <SendHorizontal class="w-4 h-4 mr-2" />
          {{ countdown > 0 ? `${countdown}秒后重发` : '发送验证码' }}
        </Button>

        <div class="space-y-2">
          <Label for="code">验证码</Label>
          <Input
            id="code"
            v-model="resetForm.code"
            type="text"
            placeholder="请输入6位验证码"
            maxlength="6"
          />
        </div>

        <div class="space-y-2">
          <Label for="newPassword">新密码</Label>
          <div class="relative">
            <Lock class="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              id="newPassword"
              v-model="resetForm.newPassword"
              type="password"
              class="pl-10"
              placeholder="请输入新密码（至少6位）"
            />
          </div>
        </div>

        <div class="space-y-2">
          <Label for="confirmPassword">确认密码</Label>
          <Input
            id="confirmPassword"
            v-model="resetForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
          />
          <p v-if="resetForm.confirmPassword && resetForm.newPassword !== resetForm.confirmPassword" class="text-sm text-red-500">
            两次输入的密码不一致
          </p>
        </div>

        <Button
          block
          size="lg"
          :loading="loading"
          :disabled="!canReset"
          @click="handleReset"
        >
          <KeyRound class="w-4 h-4 mr-2" />
          重置密码
        </Button>
      </CardContent>

      <CardFooter class="flex justify-center border-t pt-6">
        <Button variant="ghost" @click="handleBackToLogin">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回登录
        </Button>
      </CardFooter>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>重置成功</DialogTitle>
          <DialogDescription>
            您的密码已重置成功，请使用新密码登录。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button @click="router.push('/login')">去登录</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
