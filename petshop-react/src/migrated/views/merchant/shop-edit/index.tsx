// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Upload, Store, ImagePlus } from '@/migration/compat/icons'
import { useAsync, useForm } from '@/migration/compat/composables'
import { getMerchantInfo, updateMerchantInfo, type MerchantInfo } from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-cfnj8j shop-edit"}><h1 className={"page-title"}>店铺信息</h1>
<Card className={"form-card"}><CardHeader ><CardTitle >编辑店铺信息</CardTitle></CardHeader>
<CardContent >{fetchLoading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"shop-form space-y-6"} onSubmit={(e) => { e.preventDefault(); return (handleSave)(e) }}><div className={"space-y-2"}><Label htmlFor={"name"}>店铺名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入店铺名称"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-3"}><Label >店铺Logo</Label>
<div className={"logo-section"}><div className={"flex gap-4 mb-4"}><button type={"button"} onClick={(e) => { logoInputMethod.value = 'url' }} className={cn("px-3 py-1.5 rounded-md text-sm border transition-colors", logoInputMethod.value === 'url' ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300')}> URL输入 </button>
<button type={"button"} onClick={(e) => { logoInputMethod.value = 'upload' }} className={cn("px-3 py-1.5 rounded-md text-sm border transition-colors", logoInputMethod.value === 'upload' ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300')}> 本地上传 </button></div>
<div className={"flex items-start gap-5"}><div className={"flex-1"}>{logoInputMethod.value === 'url' ? (<div ><Input value={formData.value?.logo ?? ''} onChange={(e) => { formData.value.logo = e.target?.value ?? e }} placeholder={"请输入Logo图片URL"} onInput={handleLogoUrlInput} disabled={loading.value} /></div>) : (<div ><label className={"flex items-center gap-2 cursor-pointer"}><Button type={"button"} variant={"default"} disabled={loading.value} as={"span"}><Upload className={"w-4 h-4 mr-1"} />
 选择图片 </Button>
<input className={"hidden"} type={"file"} accept={"image/*"} disabled={loading.value} onChange={handleLogoFileChange} /></label></div>)}
null</div>
<div className={"flex flex-col items-center gap-2"}><div className={"w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border"}>{logoUrl.value ? (<img className={"w-full h-full object-cover"} src={logoUrl.value} />) : (<ImagePlus className={"w-8 h-8 text-gray-400"} />)}
null</div>
<span className={"text-xs text-gray-500"}>Logo预览</span></div></div></div></div>
<div className={"space-y-2"}><Label htmlFor={"contactPerson"}>联系人 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactPerson"} value={formData.value?.contactPerson ?? ''} onChange={(e) => { formData.value.contactPerson = e.target?.value ?? e }} placeholder={"请输入联系人姓名"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.contactPerson })} />
{formErrors.value?.contactPerson ? (<p className={"text-sm text-red-500"}>{formErrors.value?.contactPerson}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"phone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"phone"} value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target?.value ?? e }} placeholder={"请输入联系电话"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.phone })} />
{formErrors.value?.phone ? (<p className={"text-sm text-red-500"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"email"}>邮箱 
<span className={"text-red-500"}>*</span></Label>
<Input id={"email"} value={formData.value?.email ?? ''} onChange={(e) => { formData.value.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.email })} />
{formErrors.value?.email ? (<p className={"text-sm text-red-500"}>{formErrors.value?.email}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"address"}>店铺地址 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"address"} value={formData.value?.address ?? ''} onChange={(e) => { formData.value.address = e.target.value }} placeholder={"请输入店铺地址"} disabled={loading.value} rows={"2"} className={cn("flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", { 'border-red-500': formErrors.value?.address })} />
{formErrors.value?.address ? (<p className={"text-sm text-red-500"}>{formErrors.value?.address}</p>) : null}</div>
<div className={"flex gap-2 pt-4"}><Button type={"submit"} variant={"default"} loading={submitLoading.value} disabled={loading.value}> 保存 </Button>
<Button type={"button"} variant={"outline"} disabled={loading.value} onClick={handleBack}> 返回设置 </Button></div></form>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
