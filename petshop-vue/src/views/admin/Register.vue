<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { User, Lock, Mail, Phone, PawPrint } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useForm, useAsync } from '@/composables'
import { adminRegister, type AdminRegisterData } from '@/api/auth'

const router = useRouter()

interface FormData {
  email: string
  password: string
  confirmPassword: string
  phone: string
  username: string
  agreeToTerms: boolean
}

const initialFormData: FormData = {
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  username: '',
  agreeToTerms: false
}

const {
  formData,
  errors,
  isSubmitting,
  isValid,
  setFieldError,
  clearErrors,
  validate,
  handleSubmit
} = useForm<FormData>(initialFormData)

const termsDialogVisible = ref(false)
const formErrors = ref<Record<string, string>>({})

const validationRules: Record<keyof FormData, (value: any) => string | null> = {
  email: () => null,
  password: (value: string) => {
    if (!value) return '请输入密码'
    if (value.length < 6) return '密码至少6个字符'
    return null
  },
  confirmPassword: (value: string) => {
    if (!value) return '请确认密码'
    if (value !== formData.password) return '两次输入的密码不一致'
    return null
  },
  phone: (value: string) => {
    if (!value) return '请输入联系电话'
    if (value.length > 20) return '联系电话最多20个字符'
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(value)) return '请输入正确的手机号格式'
    return null
  },
  username: () => null,
  agreeToTerms: (value: boolean) => {
    if (!value) return '请阅读并同意注册协议'
    return null
  }
}

const {
  loading: registerLoading,
  error: registerError,
  execute: executeRegister
} = useAsync(async (data: AdminRegisterData) => {
  return await adminRegister(data)
})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!formData.email) {
    formErrors.value.email = '请输入邮箱'
  }
  
  if (!formData.phone) {
    formErrors.value.phone = '请输入联系电话'
  } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
    formErrors.value.phone = '请输入正确的手机号格式'
  }
  
  if (!formData.password) {
    formErrors.value.password = '请输入密码'
  } else if (formData.password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
  }
  
  if (!formData.confirmPassword) {
    formErrors.value.confirmPassword = '请确认密码'
  } else if (formData.confirmPassword !== formData.password) {
    formErrors.value.confirmPassword = '两次输入的密码不一致'
  }
  
  if (!formData.agreeToTerms) {
    formErrors.value.agreeToTerms = '请阅读并同意注册协议'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleRegister = async () => {
  if (!validateForm()) return

  const registerData: AdminRegisterData = {
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
    username: formData.username
  }

  try {
    const result = await executeRegister(registerData)

    if (result) {
      toast.success('注册成功，请等待审核')
      router.push('/admin/login')
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || '注册失败，请稍后重试'
    toast.error(errorMessage)
  }
}

const goToLogin = () => {
  router.push('/admin/login')
}

const goToUserRegister = () => {
  router.push('/register')
}

const showTermsDialog = () => {
  termsDialogVisible.value = true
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
        <CardTitle class="text-2xl font-bold">平台注册</CardTitle>
        <p class="text-sm text-muted-foreground mt-2">创建您的管理员账号，开始管理平台</p>
      </CardHeader>
      
      <CardContent>
        <form @submit.prevent="handleRegister" class="space-y-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">邮箱</label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input v-model="formData.email" placeholder="请输入邮箱" class="pl-10" :class="formErrors.email ? 'border-red-500' : ''" />
            </div>
            <p v-if="formErrors.email" class="text-xs text-red-500">{{ formErrors.email }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">联系电话</label>
            <div class="relative">
              <Phone class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input v-model="formData.phone" placeholder="请输入联系电话" class="pl-10" :class="formErrors.phone ? 'border-red-500' : ''" />
            </div>
            <p v-if="formErrors.phone" class="text-xs text-red-500">{{ formErrors.phone }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">用户名</label>
            <div class="relative">
              <User class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input v-model="formData.username" placeholder="请输入用户名" class="pl-10" />
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">密码</label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input v-model="formData.password" type="password" placeholder="请输入密码" class="pl-10" :class="formErrors.password ? 'border-red-500' : ''" />
            </div>
            <p v-if="formErrors.password" class="text-xs text-red-500">{{ formErrors.password }}</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-foreground/80">确认密码</label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input v-model="formData.confirmPassword" type="password" placeholder="请再次输入密码" class="pl-10" :class="formErrors.confirmPassword ? 'border-red-500' : ''" />
            </div>
            <p v-if="formErrors.confirmPassword" class="text-xs text-red-500">{{ formErrors.confirmPassword }}</p>
          </div>

          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <Checkbox id="terms" v-model="formData.agreeToTerms" />
              <label for="terms" class="text-sm">
                我已阅读并同意
                <button type="button" class="text-green-600 hover:text-green-700 hover:underline" @click.prevent="showTermsDialog">《平台管理员注册协议》</button>
              </label>
            </div>
            <p v-if="formErrors.agreeToTerms" class="text-xs text-red-500">{{ formErrors.agreeToTerms }}</p>
          </div>

          <Button 
            type="button"
            class="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3.5" 
            :disabled="registerLoading || isSubmitting"
            @click="handleRegister"
          >
            {{ registerLoading || isSubmitting ? '注册中...' : '注册' }}
          </Button>

          <div class="flex items-center justify-center gap-2 mt-5">
            <span class="text-sm text-muted-foreground">已有账号？</span>
            <button type="button" class="text-sm text-green-600 hover:text-green-700 font-medium hover:underline" @click="goToLogin">
              立即登录
            </button>
          </div>

          <div class="flex items-center my-5">
            <div class="flex-1 h-px bg-gray-200" />
            <span class="px-3 text-xs text-muted-foreground">或</span>
            <div class="flex-1 h-px bg-gray-200" />
          </div>

          <div class="flex items-center justify-center">
            <button type="button" class="text-sm text-green-600 hover:text-green-700 font-medium hover:underline" @click="goToUserRegister">
              用户注册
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

    <Dialog v-model:open="termsDialogVisible">
      <DialogContent class="max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>平台管理员注册协议</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <h3 class="text-base font-semibold">第一章 总则</h3>
          <p class="text-sm text-muted-foreground leading-relaxed">本协议是您与本平台之间就平台管理员注册相关事宜所订立的契约，请您仔细阅读本注册协议，您点击"同意并继续"按钮后，本协议即构成对双方有约束力的法律文件。</p>

          <h3 class="text-base font-semibold">第二章 管理员注册</h3>
          <p class="text-sm text-muted-foreground">第一条 管理员注册条件：</p>
          <ul class="text-sm text-muted-foreground list-disc pl-5 space-y-1">
            <li>具有完全民事行为能力的自然人</li>
            <li>提供真实有效的个人信息</li>
            <li>遵守平台各项规则和管理制度</li>
            <li>具备一定的管理能力和责任心</li>
          </ul>

          <h3 class="text-base font-semibold">第三章 权利与义务</h3>
          <p class="text-sm text-muted-foreground">第二条 管理员权利：</p>
          <ul class="text-sm text-muted-foreground list-disc pl-5 space-y-1">
            <li>管理平台用户和商家</li>
            <li>管理平台服务和商品</li>
            <li>管理平台系统设置</li>
            <li>获取平台运营数据</li>
          </ul>

          <p class="text-sm text-muted-foreground">第三条 管理员义务：</p>
          <ul class="text-sm text-muted-foreground list-disc pl-5 space-y-1">
            <li>保证管理行为的合法性</li>
            <li>保护用户和商家的合法权益</li>
            <li>维护平台的正常运行</li>
            <li>保守平台商业秘密</li>
          </ul>

          <h3 class="text-base font-semibold">第四章 审核与违规处理</h3>
          <p class="text-sm text-muted-foreground">第四条 平台有权对管理员提交的资料进行审核，审核通过后方可获得管理员权限。</p>
          <p class="text-sm text-muted-foreground">第五条 管理员如有违规行为，平台有权根据情节轻重进行处罚，包括但不限于：警告、限制权限、终止合作等。</p>

          <h3 class="text-base font-semibold">第五章 附则</h3>
          <p class="text-sm text-muted-foreground">第六条 本协议自管理员注册成功之日起生效。</p>
          <p class="text-sm text-muted-foreground">第七条 本协议的解释权归平台所有。</p>
        </div>
        
        <DialogFooter>
          <Button @click="termsDialogVisible = false">我已阅读</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
