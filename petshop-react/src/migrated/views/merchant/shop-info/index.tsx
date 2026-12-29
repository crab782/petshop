// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-info/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Store, User, MapPin, Clock, Phone, Mail } from '@/migration/compat/icons'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import {
  getMerchantShopInfo,
  updateMerchantShopInfo,
  type MerchantShopInfo,
  type ShopBusinessHours
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import './index.migrated.css'
import { Shop } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'




export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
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

const { formData, reset: resetForm } = createForm<MerchantShopInfo>(initialFormData)

const shopInfoAsync = createAsync<MerchantShopInfo>(async () => {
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

    return { __jsx: () => (
<div className={"vs-n8v3b3 shop-info"}><div className={"page-header"}><h2 className={"page-title"}>店铺信息管理</h2></div>
<div className={"mb-4 border-b border-gray-200"}><div className={"flex gap-4"}>{([
            { value: 'basic', label: '基本信息', icon: Shop },
            { value: 'business', label: '营业时间', icon: Clock },
            { value: 'contact', label: '联系方式', icon: Phone }
          ])?.map((tab) => (<button key={tab.value} onClick={(e) => { activeTab.value = tab.value }} className={cn("px-4 py-3 text-sm font-medium transition-colors relative border-b-2", activeTab.value === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent')}><DynamicComponent className={"inline-block w-4 h-4 mr-1"} is={tab.icon} />
 
{tab.label}</button>))}</div></div>
<div ><Card className={"info-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><ElCompat __tag="Shop"></ElCompat>
 店铺基本信息 </CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
null
null
<Dialog ><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >选择店铺位置</DialogTitle></DialogHeader>
<div className={"h-[400px] border rounded-lg"}><div className={"h-full flex flex-col items-center justify-center gap-4 text-gray-400"}><MapPin className={"w-[60px] h-[60px]"} />
<p >地图组件占位符</p>
<p className={"text-xs text-gray-300"}>实际项目中可集成高德地图/百度地图 SDK</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { mapDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} onClick={(e) => { handleSelectLocation(selectedLocation.value) }}> 确认选择 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
