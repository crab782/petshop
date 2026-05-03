<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Mail, Phone, Store, Upload } from 'lucide-vue-next'
import { useForm, useAsync } from '@/composables'
import { merchantRegister, type MerchantRegisterData } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { toast } from 'sonner'

const router = useRouter()

interface FormData {
  email: string
  password: string
  confirmPassword: string
  phone: string
  contactPerson: string
  name: string
  logo: string
  address: string
  agreeToTerms: boolean
}

const initialFormData: FormData = {
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  contactPerson: '',
  name: '',
  logo: '',
  address: '',
  agreeToTerms: false
}

const {
  formData,
  errors,
  isSubmitting,
  validate,
  handleSubmit
} = useForm<FormData>(initialFormData)

const logoInputMethod = ref<'url' | 'upload'>('url')
const logoUrl = ref('')
const termsDialogVisible = ref(false)
const formErrors = ref<Partial<Record<keyof FormData, string>>>({})

const validationRules: Record<keyof FormData, (value: any) => string | null> = {
  email: (value: string) => {
    if (!value) return '请输入邮箱'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '邮箱格式不正确'
    return null
  },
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
  contactPerson: () => null,
  name: () => null,
  logo: () => null,
  address: () => null,
  agreeToTerms: (value: boolean) => {
    if (!value) return '请阅读并同意注册协议'
    return null
  }
}

const {
  loading: registerLoading,
  error: registerError,
  execute: executeRegister
} = useAsync(async (data: MerchantRegisterData) => {
  return await merchantRegister(data)
})

const handleLogoUrlInput = (value: string) => {
  logoUrl.value = value
  formData.logo = value
}

const handleLogoUploadChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const url = URL.createObjectURL(target.files[0])
    logoUrl.value = url
    formData.logo = url
  }
  return false
}

const handleRegister = async () => {
  if (!formData.agreeToTerms) {
    toast.warning('请阅读并同意注册协议')
    return
  }

  const isValid = validate(validationRules)
  if (!isValid) {
    return
  }

  const registerData: MerchantRegisterData = {
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
    contactPerson: formData.contactPerson,
    name: formData.name,
    logo: formData.logo || undefined,
    address: formData.address
  }

  try {
    const result = await executeRegister(registerData)

    if (result) {
      toast.success('注册成功，请等待审核')
      router.push('/login')
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || '注册失败，请稍后重试'
    toast.error(errorMessage)
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToUserRegister = () => {
  router.push('/register')
}

const showTermsDialog = () => {
  termsDialogVisible.value = true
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
        <h2 class="text-2xl font-bold mb-2">商家注册</h2>
        <p class="text-sm text-gray-600 mb-5">创建您的店铺账号，开始您的宠物服务之旅</p>
      </div>

      <form class="mb-5" @submit.prevent="handleRegister">
        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">邮箱</label>
          <div class="relative">
            <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="formData.email"
              type="email"
              placeholder="请输入邮箱"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': errors.email }"
            />
          </div>
          <p v-if="errors.email" class="text-red-500 text-xs mt-1">{{ errors.email }}</p>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">联系电话</label>
          <div class="relative">
            <Phone class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="formData.phone"
              type="text"
              placeholder="请输入联系电话"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': errors.phone }"
            />
          </div>
          <p v-if="errors.phone" class="text-red-500 text-xs mt-1">{{ errors.phone }}</p>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">联系人</label>
          <input
            v-model="formData.contactPerson"
            type="text"
            placeholder="请输入联系人姓名"
            class="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
          />
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">商家名称</label>
          <div class="relative">
            <Store class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="formData.name"
              type="text"
              placeholder="请输入商家名称"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
            />
          </div>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">商家Logo</label>
          <div class="w-full">
            <div class="flex gap-4 mb-3">
              <button
                type="button"
                class="px-3 py-1.5 text-sm rounded-md border transition-colors"
                :class="logoInputMethod === 'url' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'"
                @click="logoInputMethod = 'url'"
              >
                URL输入
              </button>
              <button
                type="button"
                class="px-3 py-1.5 text-sm rounded-md border transition-colors"
                :class="logoInputMethod === 'upload' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'"
                @click="logoInputMethod = 'upload'"
              >
                本地上传
              </button>
            </div>

            <div class="flex items-start gap-4">
              <div class="flex-1">
                <div v-if="logoInputMethod === 'url'">
                  <input
                    v-model="formData.logo"
                    type="text"
                    placeholder="请输入Logo图片URL"
                    class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                    @input="(e: any) => handleLogoUrlInput(e.target.value)"
                  />
                </div>
                <div v-else>
                  <label class="cursor-pointer inline-block px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm">
                    <Upload class="w-4 h-4 inline-block mr-1" />
                    选择图片
                    <input type="file" class="hidden" accept="image/*" @change="handleLogoUploadChange" />
                  </label>
                </div>
              </div>
              <div class="flex flex-col items-center gap-1">
                <div class="w-[60px] h-[60px] rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img v-if="logoUrl" :src="logoUrl" class="w-full h-full object-cover" />
                  <Store v-else class="w-6 h-6 text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">地址</label>
          <input
            v-model="formData.address"
            type="text"
            placeholder="请输入地址"
            class="w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
          />
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">密码</label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="formData.password"
              type="password"
              placeholder="请输入密码"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': errors.password }"
            />
          </div>
          <p v-if="errors.password" class="text-red-500 text-xs mt-1">{{ errors.password }}</p>
        </div>

        <div class="mb-5">
          <label class="text-sm font-medium text-gray-700 mb-2 block">确认密码</label>
          <div class="relative">
            <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="formData.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              class="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
              :class="{ 'border-red-500': errors.confirmPassword }"
            />
          </div>
          <p v-if="errors.confirmPassword" class="text-red-500 text-xs mt-1">{{ errors.confirmPassword }}</p>
        </div>

        <div class="mb-5">
          <div class="flex items-center">
            <input
              type="checkbox"
              id="agreeToTerms"
              v-model="formData.agreeToTerms"
              class="w-4 h-4 text-green-500 border-gray-300 rounded focus:ring-green-500"
            />
            <label for="agreeToTerms" class="ml-2 text-sm text-gray-600">
              我已阅读并同意
              <button type="button" class="text-green-500 hover:underline" @click.prevent="showTermsDialog">《商家注册协议》</button>
            </label>
          </div>
          <p v-if="errors.agreeToTerms" class="text-red-500 text-xs mt-1">{{ errors.agreeToTerms }}</p>
        </div>

        <button
          type="submit"
          class="w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:from-green-600 hover:to-green-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2.5 relative overflow-hidden"
          :disabled="registerLoading || isSubmitting"
        >
          {{ registerLoading || isSubmitting ? '注册中...' : '注册' }}
        </button>

        <div class="flex items-center justify-center mt-5 gap-2">
          <span class="text-sm text-gray-600">已有账号？</span>
          <button type="button" class="text-sm text-green-500 font-medium hover:underline" @click="goToLogin">
            立即登录
          </button>
        </div>

        <div class="flex items-center my-5">
          <div class="flex-1 h-px bg-gray-200"></div>
          <span class="px-3 text-xs text-gray-400">或</span>
          <div class="flex-1 h-px bg-gray-200"></div>
        </div>

        <div class="flex items-center justify-center">
          <button type="button" class="text-sm text-green-500 font-medium hover:underline" @click="goToUserRegister">
            用户注册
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

    <Dialog v-model:open="termsDialogVisible">
      <DialogContent class="max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>商家注册协议</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div class="max-h-[400px] overflow-y-auto px-2.5">
            <h3 class="text-base text-gray-800 my-4">第一章 总则</h3>
            <p class="text-sm text-gray-600 leading-relaxed my-2">本协议是您与本平台之间就商家入驻相关事宜所订立的契约，请您仔细阅读本注册协议，您点击"同意并继续"按钮后，本协议即构成对双方有约束力的法律文件。</p>

            <h3 class="text-base text-gray-800 my-4">第二章 商家入驻</h3>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第一条 商家入驻条件：</p>
            <ul class="my-2 pl-5">
              <li class="text-sm text-gray-600 leading-relaxed">具有合法经营资格的商户</li>
              <li class="text-sm text-gray-600 leading-relaxed">提供真实有效的商家信息</li>
              <li class="text-sm text-gray-600 leading-relaxed">遵守平台各项规则和管理制度</li>
            </ul>

            <h3 class="text-base text-gray-800 my-4">第三章 权利与义务</h3>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第二条 商家权利：</p>
            <ul class="my-2 pl-5">
              <li class="text-sm text-gray-600 leading-relaxed">在平台开展经营活动</li>
              <li class="text-sm text-gray-600 leading-relaxed">获取平台提供的相关服务</li>
              <li class="text-sm text-gray-600 leading-relaxed">对平台管理提出建议和意见</li>
            </ul>

            <p class="text-sm text-gray-600 leading-relaxed my-2">第三条 商家义务：</p>
            <ul class="my-2 pl-5">
              <li class="text-sm text-gray-600 leading-relaxed">保证商品和服务的质量</li>
              <li class="text-sm text-gray-600 leading-relaxed">遵守国家法律法规</li>
              <li class="text-sm text-gray-600 leading-relaxed">保护消费者合法权益</li>
              <li class="text-sm text-gray-600 leading-relaxed">按时缴纳相关费用</li>
            </ul>

            <h3 class="text-base text-gray-800 my-4">第四章 审核与违规处理</h3>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第四条 平台有权对商家提交的资料进行审核，审核通过后方可开展经营活动。</p>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第五条 商家如有违规行为，平台有权根据情节轻重进行处罚，包括但不限于：警告、限制功能、终止合作等。</p>

            <h3 class="text-base text-gray-800 my-4">第五章 附则</h3>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第六条 本协议自商家注册成功之日起生效。</p>
            <p class="text-sm text-gray-600 leading-relaxed my-2">第七条 本协议的解释权归平台所有。</p>
          </div>
        </div>
        <DialogFooter>
          <Button @click="termsDialogVisible = false">我已阅读</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
