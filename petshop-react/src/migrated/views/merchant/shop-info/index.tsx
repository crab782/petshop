// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-info/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Store, User, MapPin, Clock, Phone, Mail } from '@/migration/compat/icons'
import { useAsync, useForm } from '@/migration/compat/composables'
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
import { DynamicComponent } from '@/migration/compat/jsx'
import { Shop } from '@/migration/compat/icons'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-n8v3b3 shop-info"}><div className={"page-header"}><h2 className={"page-title"}>店铺信息管理</h2></div>
<div className={"mb-4 border-b border-gray-200"}><div className={"flex gap-4"}>{([
            { value: 'basic', label: '基本信息', icon: Shop },
            { value: 'business', label: '营业时间', icon: Clock },
            { value: 'contact', label: '联系方式', icon: Phone }
          ])?.map((tab) => (<button key={tab.value} onClick={(e) => { activeTab.value = tab.value }} className={cn("px-4 py-3 text-sm font-medium transition-colors relative border-b-2", activeTab.value === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent')}><DynamicComponent className={"inline-block w-4 h-4 mr-1"} is={tab.icon} />
 
{tab.label}</button>))}</div></div>
{activeTab.value === 'basic' ? (<div ><Card className={"info-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><ElCompat __tag="Shop"></ElCompat>
 店铺基本信息 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return (handleSaveBasic)(e) }}><div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"name"}>店铺名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入店铺名称"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label >店铺 Logo</Label>
<div className={"flex flex-col items-center gap-3"}><div className={"w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden"}>{formData.value?.logo ? (<img className={"w-full h-full object-cover"} src={formData.value?.logo} />) : (<ElCompat __tag="Shop"></ElCompat>)}
null</div>
<Button type={"button"} variant={"outline"} size={"sm"}> 更换 Logo </Button></div></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"contactPerson"}>联系人 
<span className={"text-red-500"}>*</span></Label>
<div className={"relative"}><User className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input id={"contactPerson"} value={formData.value?.contactPerson ?? ''} onChange={(e) => { formData.value.contactPerson = e.target?.value ?? e }} placeholder={"请输入联系人姓名"} disabled={loading.value} className={cn("pl-9", { 'border-red-500': formErrors.value?.contactPerson })} /></div>
{formErrors.value?.contactPerson ? (<p className={"text-sm text-red-500"}>{formErrors.value?.contactPerson}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"phone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input id={"phone"} value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target?.value ?? e }} placeholder={"请输入联系电话"} disabled={loading.value} className={cn("pl-9", { 'border-red-500': formErrors.value?.phone })} /></div>
{formErrors.value?.phone ? (<p className={"text-sm text-red-500"}>{formErrors.value?.phone}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"email"}>邮箱 
<span className={"text-red-500"}>*</span></Label>
<div className={"relative"}><Mail className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input id={"email"} value={formData.value?.email ?? ''} onChange={(e) => { formData.value.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} disabled={loading.value} className={cn("pl-9", { 'border-red-500': formErrors.value?.email })} /></div>
{formErrors.value?.email ? (<p className={"text-sm text-red-500"}>{formErrors.value?.email}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"address"}>店铺地址 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-2"}><div className={"relative flex-1"}><MapPin className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input id={"address"} value={formData.value?.address ?? ''} onChange={(e) => { formData.value.address = e.target?.value ?? e }} placeholder={"请输入店铺地址"} disabled={loading.value} className={cn("pl-9", { 'border-red-500': formErrors.value?.address })} /></div>
<Button type={"button"} variant={"default"} onClick={openMapDialog}> 地图选择 </Button></div>
{formErrors.value?.address ? (<p className={"text-sm text-red-500"}>{formErrors.value?.address}</p>) : null}</div></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>店铺描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"description"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入店铺描述"} disabled={loading.value} maxLength={"500"} />
<p className={"text-xs text-gray-500 text-right"}>{formData.value?.description?.length || 0}
/500</p></div>
<div className={"flex gap-2 pt-4"}><Button type={"submit"} variant={"default"} loading={loading.value}> 保存基本信息 </Button>
<Button type={"button"} variant={"outline"} onClick={(e) => { router.push('/merchant/shop-settings') }}> 返回设置 </Button></div></form>)}
null</CardContent></Card></div>) : ((activeTab.value === 'business' ? (<div ><Card className={"settings-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Clock className={"w-5 h-5"} />
 营业时间设置 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-6 max-w-[600px]"} onSubmit={(e) => { e.preventDefault(); return (handleSaveBusinessHours)(e) }}><div className={"space-y-3"}><Label >营业日设置</Label>
<div className={"flex flex-wrap gap-3"}>{(weekDays)?.map((day) => (<label className={"flex items-center gap-2 cursor-pointer"} key={day.value}><Checkbox checked={(businessHoursForm.value?.businessDays || []).includes(day.value)} onCheckedChange={(e) => { (val) => {
                      const days = [...(businessHoursForm.value?.businessDays || [])]
                      if (val && !days.includes(day.value)) {
                        days.push(day.value)
                      } else {
                        const index = days.indexOf(day.value)
                        if (index > -1) days.splice(index, 1)
                      }
                      businessHoursForm.value.businessDays = days
                    } }} />
<span className={"text-sm"}>{day.label}</span></label>))}</div></div>
<div className={"space-y-3"}><Label >每日营业时间</Label>
<div className={"flex items-center gap-3"}><Input className={"w-[150px]"} value={businessHoursForm.value?.startTime ?? ''} onChange={(e) => { businessHoursForm.value.startTime = e.target?.value ?? e }} type={"time"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[150px]"} value={businessHoursForm.value?.endTime ?? ''} onChange={(e) => { businessHoursForm.value.endTime = e.target?.value ?? e }} type={"time"} /></div></div>
<div className={"border-t pt-6 space-y-3"}><Label >休息时间段</Label>
<div className={"flex items-center gap-3"}><Input className={"w-[150px]"} value={businessHoursForm.value?.breakStartTime ?? ''} onChange={(e) => { businessHoursForm.value.breakStartTime = e.target?.value ?? e }} type={"time"} placeholder={"休息开始"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[150px]"} value={businessHoursForm.value?.breakEndTime ?? ''} onChange={(e) => { businessHoursForm.value.breakEndTime = e.target?.value ?? e }} type={"time"} placeholder={"休息结束"} /></div>
<p className={"text-xs text-gray-500"}>可选，如午休时间 12:00-13:00</p></div>
<div className={"space-y-3"}><Label >节假日营业</Label>
<select className={"flex h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={businessHoursForm.value?.holidayHours ?? ''} onChange={(e) => { businessHoursForm.value.holidayHours = e.target.value }}><option value={null}>请选择</option>
<option value={true}>正常营业</option>
<option value={false}>休息</option></select>
<p className={"text-xs text-gray-500"}>设置国家法定节假日是否营业</p></div>
<div className={"flex gap-2 pt-4"}><Button type={"submit"} variant={"default"} loading={loading.value}> 保存营业时间 </Button></div></form>)}
null</CardContent></Card></div>) : ((activeTab.value === 'contact' ? (<div ><Card className={"settings-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Phone className={"w-5 h-5"} />
 联系方式管理 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"space-y-4"}><div className={"rounded-md border"}><div className={"divide-y"}><div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺名称</span>
<span className={"text-sm"}>{shopInfoData.value?.name}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系人</span>
<span className={"text-sm"}>{shopInfoData.value?.contactPerson || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系电话</span>
<span className={"text-sm"}>{shopInfoData.value?.phone || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>邮箱</span>
<span className={"text-sm"}>{shopInfoData.value?.email || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺地址</span>
<span className={"text-sm"}>{shopInfoData.value?.address || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>地理位置</span>
<span className={"text-sm"}>{shopInfoData.value?.latitude && shopInfoData.value?.longitude ? (<span > 纬度：
{shopInfoData.value?.latitude}
, 经度：
{shopInfoData.value?.longitude}</span>) : (<span >未设置</span>)}
null</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>更新时间</span>
<span className={"text-sm"}>{formatDate(shopInfoData.value?.updatedAt || '')}</span></div></div></div>
<div className={"flex justify-end gap-2"}><Button type={"button"} variant={"default"} onClick={(e) => { activeTab.value = 'basic' }}> 编辑信息 </Button></div></div>)}
null</CardContent></Card></div>) : null))))}
{activeTab.value === 'business' ? (<div ><Card className={"settings-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Clock className={"w-5 h-5"} />
 营业时间设置 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-6 max-w-[600px]"} onSubmit={(e) => { e.preventDefault(); return (handleSaveBusinessHours)(e) }}><div className={"space-y-3"}><Label >营业日设置</Label>
<div className={"flex flex-wrap gap-3"}>{(weekDays)?.map((day) => (<label className={"flex items-center gap-2 cursor-pointer"} key={day.value}><Checkbox checked={(businessHoursForm.value?.businessDays || []).includes(day.value)} onCheckedChange={(e) => { (val) => {
                      const days = [...(businessHoursForm.value?.businessDays || [])]
                      if (val && !days.includes(day.value)) {
                        days.push(day.value)
                      } else {
                        const index = days.indexOf(day.value)
                        if (index > -1) days.splice(index, 1)
                      }
                      businessHoursForm.value.businessDays = days
                    } }} />
<span className={"text-sm"}>{day.label}</span></label>))}</div></div>
<div className={"space-y-3"}><Label >每日营业时间</Label>
<div className={"flex items-center gap-3"}><Input className={"w-[150px]"} value={businessHoursForm.value?.startTime ?? ''} onChange={(e) => { businessHoursForm.value.startTime = e.target?.value ?? e }} type={"time"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[150px]"} value={businessHoursForm.value?.endTime ?? ''} onChange={(e) => { businessHoursForm.value.endTime = e.target?.value ?? e }} type={"time"} /></div></div>
<div className={"border-t pt-6 space-y-3"}><Label >休息时间段</Label>
<div className={"flex items-center gap-3"}><Input className={"w-[150px]"} value={businessHoursForm.value?.breakStartTime ?? ''} onChange={(e) => { businessHoursForm.value.breakStartTime = e.target?.value ?? e }} type={"time"} placeholder={"休息开始"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[150px]"} value={businessHoursForm.value?.breakEndTime ?? ''} onChange={(e) => { businessHoursForm.value.breakEndTime = e.target?.value ?? e }} type={"time"} placeholder={"休息结束"} /></div>
<p className={"text-xs text-gray-500"}>可选，如午休时间 12:00-13:00</p></div>
<div className={"space-y-3"}><Label >节假日营业</Label>
<select className={"flex h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={businessHoursForm.value?.holidayHours ?? ''} onChange={(e) => { businessHoursForm.value.holidayHours = e.target.value }}><option value={null}>请选择</option>
<option value={true}>正常营业</option>
<option value={false}>休息</option></select>
<p className={"text-xs text-gray-500"}>设置国家法定节假日是否营业</p></div>
<div className={"flex gap-2 pt-4"}><Button type={"submit"} variant={"default"} loading={loading.value}> 保存营业时间 </Button></div></form>)}
null</CardContent></Card></div>) : ((activeTab.value === 'contact' ? (<div ><Card className={"settings-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Phone className={"w-5 h-5"} />
 联系方式管理 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"space-y-4"}><div className={"rounded-md border"}><div className={"divide-y"}><div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺名称</span>
<span className={"text-sm"}>{shopInfoData.value?.name}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系人</span>
<span className={"text-sm"}>{shopInfoData.value?.contactPerson || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系电话</span>
<span className={"text-sm"}>{shopInfoData.value?.phone || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>邮箱</span>
<span className={"text-sm"}>{shopInfoData.value?.email || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺地址</span>
<span className={"text-sm"}>{shopInfoData.value?.address || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>地理位置</span>
<span className={"text-sm"}>{shopInfoData.value?.latitude && shopInfoData.value?.longitude ? (<span > 纬度：
{shopInfoData.value?.latitude}
, 经度：
{shopInfoData.value?.longitude}</span>) : (<span >未设置</span>)}
null</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>更新时间</span>
<span className={"text-sm"}>{formatDate(shopInfoData.value?.updatedAt || '')}</span></div></div></div>
<div className={"flex justify-end gap-2"}><Button type={"button"} variant={"default"} onClick={(e) => { activeTab.value = 'basic' }}> 编辑信息 </Button></div></div>)}
null</CardContent></Card></div>) : null))}
{activeTab.value === 'contact' ? (<div ><Card className={"settings-card"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Phone className={"w-5 h-5"} />
 联系方式管理 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"space-y-4"}><div className={"rounded-md border"}><div className={"divide-y"}><div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺名称</span>
<span className={"text-sm"}>{shopInfoData.value?.name}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系人</span>
<span className={"text-sm"}>{shopInfoData.value?.contactPerson || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>联系电话</span>
<span className={"text-sm"}>{shopInfoData.value?.phone || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>邮箱</span>
<span className={"text-sm"}>{shopInfoData.value?.email || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>店铺地址</span>
<span className={"text-sm"}>{shopInfoData.value?.address || '-'}</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>地理位置</span>
<span className={"text-sm"}>{shopInfoData.value?.latitude && shopInfoData.value?.longitude ? (<span > 纬度：
{shopInfoData.value?.latitude}
, 经度：
{shopInfoData.value?.longitude}</span>) : (<span >未设置</span>)}
null</span></div>
<div className={"grid grid-cols-[140px_1fr] gap-2 p-3"}><span className={"text-sm font-medium text-gray-500"}>更新时间</span>
<span className={"text-sm"}>{formatDate(shopInfoData.value?.updatedAt || '')}</span></div></div></div>
<div className={"flex justify-end gap-2"}><Button type={"button"} variant={"default"} onClick={(e) => { activeTab.value = 'basic' }}> 编辑信息 </Button></div></div>)}
null</CardContent></Card></div>) : null}
<Dialog open={mapDialogVisible.value} onOpenChange={(v) => { mapDialogVisible.value = v }}><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >选择店铺位置</DialogTitle></DialogHeader>
<div className={"h-[400px] border rounded-lg"}><div className={"h-full flex flex-col items-center justify-center gap-4 text-gray-400"}><MapPin className={"w-[60px] h-[60px]"} />
<p >地图组件占位符</p>
<p className={"text-xs text-gray-300"}>实际项目中可集成高德地图/百度地图 SDK</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { mapDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} onClick={(e) => { handleSelectLocation(selectedLocation.value) }}> 确认选择 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
