<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Store, User, MapPin, Clock, Phone, Mail } from 'lucide-vue-next'
import { useAsync, useForm } from '@/composables'
import {
  getMerchantShopInfo,
  updateMerchantShopInfo,
  type MerchantShopInfo,
  type ShopBusinessHours
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import Label from '@/components/ui/label/Label.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'

const router = useRouter()
const activeTab = ref('basic')
const mapDialogVisible = ref(false)
const selectedLocation = ref({ lat: 39.9042, lng: 116.4074, address: '' })

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 }
]

const formErrors = ref<Record<string, string>>({})

const initialFormData: MerchantShopInfo = {
  name: '',
  description: '',
  logo: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  latitude: null,
  longitude: null,
  businessHours: {
    businessDays: [1, 2, 3, 4, 5],
    startTime: '09:00',
    endTime: '18:00',
    breakStartTime: null,
    breakEndTime: null,
    holidayHours: null
  }
}

const validate = () => {
  const errors: Record<string, string> = {}
  if (!formData.name || !formData.name.trim()) {
    errors.name = '请输入店铺名称'
  } else if (formData.name.length < 2 || formData.name.length > 100) {
    errors.name = '店铺名称长度为 2-100 个字符'
  }
  if (!formData.contactPerson || !formData.contactPerson.trim()) {
    errors.contactPerson = '请输入联系人'
  } else if (formData.contactPerson.length > 50) {
    errors.contactPerson = '联系人姓名最多 50 个字符'
  }
  if (!formData.phone || !formData.phone.trim()) {
    errors.phone = '请输入联系电话'
  } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
    errors.phone = '请输入正确的手机号格式'
  }
  if (!formData.email || !formData.email.trim()) {
    errors.email = '请输入邮箱'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = '请输入正确的邮箱格式'
  }
  if (!formData.address || !formData.address.trim()) {
    errors.address = '请输入店铺地址'
  } else if (formData.address.length > 255) {
    errors.address = '店铺地址最多 255 个字符'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const { formData, reset: resetForm } = useForm<MerchantShopInfo>(initialFormData)

const shopInfoAsync = useAsync<MerchantShopInfo>(async () => {
  try {
    const result = await getMerchantShopInfo()
    return result
  } catch (error) {
    toast.error('获取店铺信息失败')
    return initialFormData
  }
})

const loading = computed(() => shopInfoAsync.loading.value)
const shopInfoData = computed(() => shopInfoAsync.data.value || initialFormData)

const businessHoursForm = computed({
  get: () => formData.businessHours || initialFormData.businessHours,
  set: (val: ShopBusinessHours) => {
    formData.businessHours = val
  }
})

const fetchShopInfo = async () => {
  const result = await shopInfoAsync.execute()
  if (result) {
    resetForm(result)
    if (result.latitude && result.longitude) {
      selectedLocation.value = {
        lat: result.latitude,
        lng: result.longitude,
        address: result.address || ''
      }
    }
  }
}

const handleSaveBasic = async () => {
  if (!validate()) {
    toast.error('请检查表单填写是否正确')
    return
  }

  try {
    await updateMerchantShopInfo({
      name: formData.name,
      description: formData.description,
      logo: formData.logo,
      contactPerson: formData.contactPerson,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      latitude: formData.latitude,
      longitude: formData.longitude
    })
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  }
}

const handleSaveBusinessHours = async () => {
  try {
    await updateMerchantShopInfo({
      businessHours: businessHoursForm.value
    })
    toast.success('营业时间保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  }
}

const openMapDialog = () => {
  mapDialogVisible.value = true
}

const handleSelectLocation = (location: { lat: number; lng: number; address: string }) => {
  selectedLocation.value = location
  formData.latitude = location.lat
  formData.longitude = location.lng
  if (location.address) {
    formData.address = location.address
  }
  mapDialogVisible.value = false
  toast.success('位置选择成功')
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  fetchShopInfo()
})
</script>

<template>
  <div class="shop-info">
    <div class="page-header">
      <h2 class="page-title">店铺信息管理</h2>
    </div>

    <div class="mb-4 border-b border-gray-200">
      <div class="flex gap-4">
        <button
          v-for="tab in [
            { value: 'basic', label: '基本信息', icon: Shop },
            { value: 'business', label: '营业时间', icon: Clock },
            { value: 'contact', label: '联系方式', icon: Phone }
          ]"
          :key="tab.value"
          class="px-4 py-3 text-sm font-medium transition-colors relative border-b-2"
          :class="activeTab === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent'"
          @click="activeTab = tab.value"
        >
          <component :is="tab.icon" class="inline-block w-4 h-4 mr-1" />
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div v-if="activeTab === 'basic'">
      <Card class="info-card">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Shop class="w-5 h-5" />
            店铺基本信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <form v-else @submit.prevent="handleSaveBasic" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <div class="space-y-2">
                <Label>店铺 Logo</Label>
                <div class="flex flex-col items-center gap-3">
                  <div class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    <img v-if="formData.logo" :src="formData.logo" class="w-full h-full object-cover" />
                    <Shop v-else class="w-10 h-10 text-gray-400" />
                  </div>
                  <Button type="button" variant="outline" size="sm">
                    更换 Logo
                  </Button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="contactPerson">联系人 <span class="text-red-500">*</span></Label>
                <div class="relative">
                  <User class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="contactPerson"
                    v-model="formData.contactPerson"
                    placeholder="请输入联系人姓名"
                    :disabled="loading"
                    class="pl-9"
                    :class="{ 'border-red-500': formErrors.contactPerson }"
                  />
                </div>
                <p v-if="formErrors.contactPerson" class="text-sm text-red-500">{{ formErrors.contactPerson }}</p>
              </div>

              <div class="space-y-2">
                <Label for="phone">联系电话 <span class="text-red-500">*</span></Label>
                <div class="relative">
                  <Phone class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    v-model="formData.phone"
                    placeholder="请输入联系电话"
                    :disabled="loading"
                    class="pl-9"
                    :class="{ 'border-red-500': formErrors.phone }"
                  />
                </div>
                <p v-if="formErrors.phone" class="text-sm text-red-500">{{ formErrors.phone }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="email">邮箱 <span class="text-red-500">*</span></Label>
                <div class="relative">
                  <Mail class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    v-model="formData.email"
                    placeholder="请输入邮箱"
                    :disabled="loading"
                    class="pl-9"
                    :class="{ 'border-red-500': formErrors.email }"
                  />
                </div>
                <p v-if="formErrors.email" class="text-sm text-red-500">{{ formErrors.email }}</p>
              </div>

              <div class="space-y-2">
                <Label for="address">店铺地址 <span class="text-red-500">*</span></Label>
                <div class="flex gap-2">
                  <div class="relative flex-1">
                    <MapPin class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="address"
                      v-model="formData.address"
                      placeholder="请输入店铺地址"
                      :disabled="loading"
                      class="pl-9"
                      :class="{ 'border-red-500': formErrors.address }"
                    />
                  </div>
                  <Button type="button" variant="default" @click="openMapDialog">
                    地图选择
                  </Button>
                </div>
                <p v-if="formErrors.address" class="text-sm text-red-500">{{ formErrors.address }}</p>
              </div>
            </div>

            <div class="space-y-2">
              <Label for="description">店铺描述</Label>
              <textarea
                id="description"
                v-model="formData.description"
                placeholder="请输入店铺描述"
                :disabled="loading"
                maxlength="500"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <p class="text-xs text-gray-500 text-right">{{ formData.description?.length || 0 }}/500</p>
            </div>

            <div class="flex gap-2 pt-4">
              <Button type="submit" variant="default" :loading="loading">
                保存基本信息
              </Button>
              <Button type="button" variant="outline" @click="router.push('/merchant/shop-settings')">
                返回设置
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>

    <div v-else-if="activeTab === 'business'">
      <Card class="settings-card">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Clock class="w-5 h-5" />
            营业时间设置
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <form v-else @submit.prevent="handleSaveBusinessHours" class="space-y-6 max-w-[600px]">
            <div class="space-y-3">
              <Label>营业日设置</Label>
              <div class="flex flex-wrap gap-3">
                <label
                  v-for="day in weekDays"
                  :key="day.value"
                  class="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    :checked="(businessHoursForm.businessDays || []).includes(day.value)"
                    @update:checked="(val) => {
                      const days = [...(businessHoursForm.businessDays || [])]
                      if (val && !days.includes(day.value)) {
                        days.push(day.value)
                      } else {
                        const index = days.indexOf(day.value)
                        if (index > -1) days.splice(index, 1)
                      }
                      businessHoursForm.businessDays = days
                    }"
                  />
                  <span class="text-sm">{{ day.label }}</span>
                </label>
              </div>
            </div>

            <div class="space-y-3">
              <Label>每日营业时间</Label>
              <div class="flex items-center gap-3">
                <Input
                  v-model="businessHoursForm.startTime"
                  type="time"
                  class="w-[150px]"
                />
                <span class="text-gray-500">至</span>
                <Input
                  v-model="businessHoursForm.endTime"
                  type="time"
                  class="w-[150px]"
                />
              </div>
            </div>

            <div class="border-t pt-6 space-y-3">
              <Label>休息时间段</Label>
              <div class="flex items-center gap-3">
                <Input
                  v-model="businessHoursForm.breakStartTime"
                  type="time"
                  class="w-[150px]"
                  placeholder="休息开始"
                />
                <span class="text-gray-500">至</span>
                <Input
                  v-model="businessHoursForm.breakEndTime"
                  type="time"
                  class="w-[150px]"
                  placeholder="休息结束"
                />
              </div>
              <p class="text-xs text-gray-500">可选，如午休时间 12:00-13:00</p>
            </div>

            <div class="space-y-3">
              <Label>节假日营业</Label>
              <select
                v-model="businessHoursForm.holidayHours"
                class="flex h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option :value="null">请选择</option>
                <option :value="true">正常营业</option>
                <option :value="false">休息</option>
              </select>
              <p class="text-xs text-gray-500">设置国家法定节假日是否营业</p>
            </div>

            <div class="flex gap-2 pt-4">
              <Button type="submit" variant="default" :loading="loading">
                保存营业时间
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>

    <div v-else-if="activeTab === 'contact'">
      <Card class="settings-card">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Phone class="w-5 h-5" />
            联系方式管理
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <div v-else class="space-y-4">
            <div class="rounded-md border">
              <div class="divide-y">
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">店铺名称</span>
                  <span class="text-sm">{{ shopInfoData.name }}</span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">联系人</span>
                  <span class="text-sm">{{ shopInfoData.contactPerson || '-' }}</span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">联系电话</span>
                  <span class="text-sm">{{ shopInfoData.phone || '-' }}</span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">邮箱</span>
                  <span class="text-sm">{{ shopInfoData.email || '-' }}</span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">店铺地址</span>
                  <span class="text-sm">{{ shopInfoData.address || '-' }}</span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">地理位置</span>
                  <span class="text-sm">
                    <span v-if="shopInfoData.latitude && shopInfoData.longitude">
                      纬度：{{ shopInfoData.latitude }}, 经度：{{ shopInfoData.longitude }}
                    </span>
                    <span v-else>未设置</span>
                  </span>
                </div>
                <div class="grid grid-cols-[140px_1fr] gap-2 p-3">
                  <span class="text-sm font-medium text-gray-500">更新时间</span>
                  <span class="text-sm">{{ formatDate(shopInfoData.updatedAt || '') }}</span>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2">
              <Button type="button" variant="default" @click="activeTab = 'basic'">
                编辑信息
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="mapDialogVisible">
      <DialogContent class="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>选择店铺位置</DialogTitle>
        </DialogHeader>

        <div class="h-[400px] border rounded-lg">
          <div class="h-full flex flex-col items-center justify-center gap-4 text-gray-400">
            <MapPin class="w-[60px] h-[60px]" />
            <p>地图组件占位符</p>
            <p class="text-xs text-gray-300">实际项目中可集成高德地图/百度地图 SDK</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="mapDialogVisible = false">取消</Button>
          <Button variant="default" @click="handleSelectLocation(selectedLocation)">
            确认选择
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.shop-info {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.info-card,
.settings-card {
  border-radius: 8px;
}
</style>
