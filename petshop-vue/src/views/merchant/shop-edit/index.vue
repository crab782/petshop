<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Upload, Store, ImagePlus } from 'lucide-vue-next'
import { useAsync, useForm } from '@/composables'
import { getMerchantInfo, updateMerchantInfo, type MerchantInfo } from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()
const logoUrl = ref('')
const logoInputMethod = ref<'url' | 'upload'>('url')

interface ShopFormData {
  name: string
  logo: string
  contactPerson: string
  phone: string
  email: string
  address: string
}

const initialFormData: ShopFormData = {
  name: '',
  logo: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: ''
}

const formErrors = ref<Record<string, string>>({})

const validate = () => {
  const errors: Record<string, string> = {}
  if (!formData.name || !formData.name.trim()) {
    errors.name = '请输入店铺名称'
  } else if (formData.name.length < 2 || formData.name.length > 100) {
    errors.name = '店铺名称长度为2-100个字符'
  }
  if (!formData.contactPerson || !formData.contactPerson.trim()) {
    errors.contactPerson = '请输入联系人'
  } else if (formData.contactPerson.length > 50) {
    errors.contactPerson = '联系人姓名最多50个字符'
  }
  if (!formData.phone || !formData.phone.trim()) {
    errors.phone = '请输入联系电话'
  } else if (formData.phone.length > 20) {
    errors.phone = '联系电话最多20个字符'
  }
  if (!formData.email || !formData.email.trim()) {
    errors.email = '请输入邮箱'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = '请输入正确的邮箱格式'
  } else if (formData.email.length > 100) {
    errors.email = '邮箱最多100个字符'
  }
  if (!formData.address || !formData.address.trim()) {
    errors.address = '请输入店铺地址'
  } else if (formData.address.length > 255) {
    errors.address = '店铺地址最多255个字符'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const { formData, isSubmitting, reset: resetForm } = useForm<ShopFormData>(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = useAsync<MerchantInfo>(async () => {
  try {
    const result = await getMerchantInfo()
    return result
  } catch (error) {
    toast.error('获取店铺信息失败')
    return null
  }
})

const {
  loading: submitLoading,
  error: submitError,
  execute: executeSubmit
} = useAsync<MerchantInfo>(async (data: Partial<MerchantInfo>) => {
  try {
    const result = await updateMerchantInfo(data)
    return result
  } catch (error) {
    toast.error('更新店铺信息失败')
    return null
  }
})

const loading = computed(() => fetchLoading.value || submitLoading.value)

const fetchShopInfo = async () => {
  const result = await executeFetch()
  if (result) {
    resetForm({
      name: result.name || '',
      logo: result.logo || '',
      contactPerson: result.contactPerson || '',
      phone: result.phone || '',
      email: result.email || '',
      address: result.address || ''
    })
    logoUrl.value = result.logo || ''
  } else if (fetchError.value) {
    toast.error(fetchError.value.message || '获取店铺信息失败')
  }
}

const handleLogoUrlInput = (value: string) => {
  logoUrl.value = value
  formData.logo = value
}

const handleLogoFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files.length > 0) {
    const file = input.files[0]
    const url = URL.createObjectURL(file)
    logoUrl.value = url
    formData.logo = url
  }
}

const handleSave = async () => {
  if (!validate()) {
    toast.error('请检查表单填写是否正确')
    return
  }

  const data: Partial<MerchantInfo> = {
    name: formData.name,
    logo: formData.logo,
    contactPerson: formData.contactPerson,
    phone: formData.phone,
    email: formData.email,
    address: formData.address
  }

  const result = await executeSubmit(data)

  if (result) {
    toast.success('保存成功')
  } else if (submitError.value) {
    toast.error(submitError.value.message || '保存失败')
  }
}

const handleBack = () => {
  router.push('/merchant/shop-settings')
}

onMounted(() => {
  fetchShopInfo()
})
</script>

<template>
  <div class="shop-edit">
    <h1 class="page-title">店铺信息</h1>

    <Card class="form-card">
      <CardHeader>
        <CardTitle>编辑店铺信息</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="fetchLoading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else @submit.prevent="handleSave" class="shop-form space-y-6">
          <div class="space-y-2">
            <Label for="name">店铺名称 <span class="text-red-500">*</span></Label>
            <Input
              id="name"
              v-model="formData.name"
              placeholder="请输入店铺名称"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
          </div>

          <div class="space-y-3">
            <Label>店铺Logo</Label>
            <div class="logo-section">
              <div class="flex gap-4 mb-4">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-md text-sm border transition-colors"
                  :class="logoInputMethod === 'url' ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300'"
                  @click="logoInputMethod = 'url'"
                >
                  URL输入
                </button>
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-md text-sm border transition-colors"
                  :class="logoInputMethod === 'upload' ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300'"
                  @click="logoInputMethod = 'upload'"
                >
                  本地上传
                </button>
              </div>

              <div class="flex items-start gap-5">
                <div class="flex-1">
                  <div v-if="logoInputMethod === 'url'">
                    <Input
                      v-model="formData.logo"
                      placeholder="请输入Logo图片URL"
                      @input="handleLogoUrlInput"
                      :disabled="loading"
                    />
                  </div>
                  <div v-else>
                    <label class="flex items-center gap-2 cursor-pointer">
                      <Button type="button" variant="default" :disabled="loading" as="span">
                        <Upload class="w-4 h-4 mr-1" />
                        选择图片
                      </Button>
                      <input
                        type="file"
                        accept="image/*"
                        class="hidden"
                        :disabled="loading"
                        @change="handleLogoFileChange"
                      />
                    </label>
                  </div>
                </div>

                <div class="flex flex-col items-center gap-2">
                  <div class="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border">
                    <img v-if="logoUrl" :src="logoUrl" class="w-full h-full object-cover" />
                    <ImagePlus v-else class="w-8 h-8 text-gray-400" />
                  </div>
                  <span class="text-xs text-gray-500">Logo预览</span>
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <Label for="contactPerson">联系人 <span class="text-red-500">*</span></Label>
            <Input
              id="contactPerson"
              v-model="formData.contactPerson"
              placeholder="请输入联系人姓名"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.contactPerson }"
            />
            <p v-if="formErrors.contactPerson" class="text-sm text-red-500">{{ formErrors.contactPerson }}</p>
          </div>

          <div class="space-y-2">
            <Label for="phone">联系电话 <span class="text-red-500">*</span></Label>
            <Input
              id="phone"
              v-model="formData.phone"
              placeholder="请输入联系电话"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.phone }"
            />
            <p v-if="formErrors.phone" class="text-sm text-red-500">{{ formErrors.phone }}</p>
          </div>

          <div class="space-y-2">
            <Label for="email">邮箱 <span class="text-red-500">*</span></Label>
            <Input
              id="email"
              v-model="formData.email"
              placeholder="请输入邮箱"
              :disabled="loading"
              :class="{ 'border-red-500': formErrors.email }"
            />
            <p v-if="formErrors.email" class="text-sm text-red-500">{{ formErrors.email }}</p>
          </div>

          <div class="space-y-2">
            <Label for="address">店铺地址 <span class="text-red-500">*</span></Label>
            <textarea
              id="address"
              v-model="formData.address"
              placeholder="请输入店铺地址"
              :disabled="loading"
              rows="2"
              class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              :class="{ 'border-red-500': formErrors.address }"
            />
            <p v-if="formErrors.address" class="text-sm text-red-500">{{ formErrors.address }}</p>
          </div>

          <div class="flex gap-2 pt-4">
            <Button type="submit" variant="default" :loading="submitLoading" :disabled="loading">
              保存
            </Button>
            <Button type="button" variant="outline" :disabled="loading" @click="handleBack">
              返回设置
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.shop-edit {
  max-width: 700px;
  margin: 0 auto;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 24px 0;
}

.form-card {
  border-radius: 12px;
}

.shop-form {
  max-width: 500px;
  padding: 20px 0;
}

.logo-section {
  width: 100%;
}
</style>
