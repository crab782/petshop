// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Upload, Store, ImagePlus } from '@/migration/compat/icons'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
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
const router = getRouter()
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

const { formData, isSubmitting, reset: resetForm } = createForm<ShopFormData>(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = createAsync<MerchantInfo>(async () => {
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
} = createAsync<MerchantInfo>(async (data: Partial<MerchantInfo>) => {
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
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
