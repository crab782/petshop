// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/urgent-transfer-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  User,
  Phone,
  MapPin,
  Clock,
  AlertTriangle,
  AlertCircle,
  Flame,
  ArrowLeft
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UrgentTransfer {
  id: number
  title: string
  type: 'cat' | 'dog' | 'supplies' | 'other'
  breed?: string
  age?: number
  gender?: 'male' | 'female'
  originalPrice: number
  transferPrice: number
  image: string
  images?: string[]
  reason: string
  description: string
  condition?: string
  location: string
  contactPhone: string
  userId: number
  userName: string
  urgency: 'normal' | 'urgent' | 'very_urgent'
  status: 'available' | 'sold' | 'reserved'
  createdAt: string
  views?: number
  contactCount?: number
  detailedDescription?: string
  purchaseChannel?: string
  purchaseTime?: string
  warrantyInfo?: string
  deliveryMethod?: string
}

const route = getRoute()
const router = getRouter()

const loading = ref(false)
const transfer = ref<UrgentTransfer | null>(null)
const contactLoading = ref(false)
const contactDialogVisible = ref(false)
const contactForm = ref({
  name: '',
  phone: '',
  message: ''
})

const canContact = computed(() => {
  return transfer.value?.status === 'available'
})

const getDiscountRate = computed(() => {
  if (!transfer.value || !transfer.value.originalPrice || !transfer.value.transferPrice) return 0
  const discount = ((transfer.value.originalPrice - transfer.value.transferPrice) / transfer.value.originalPrice) * 100
  return Math.round(discount)
})

const fetchTransfer = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    toast.error('无效转让 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/urgent-transfers/${id}`)
    const data = await res.json()
    transfer.value = data.data || data
  } catch {
    toast.error('获取转让详情失败')
  } finally {
    loading.value = false
  }
}

const handleContact = () => {
  if (!transfer.value) return
  
  if (!canContact.value) {
    toast.warning('该转让已结束')
    return
  }
  
  contactDialogVisible.value = true
}

const handleSubmitContact = async () => {
  if (!transfer.value) return

  if (!contactForm.value.phone.trim()) {
    toast.warning('请填写联系电话')
    return
  }

  contactLoading.value = true
  try {
    await fetch(`/api/urgent-transfers/${transfer.value.id}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactForm.value)
    })
    toast.success('联系信息已发送，卖家会尽快与您联系')
    contactDialogVisible.value = false
    
    if (transfer.value.contactPhone) {
      window.location.href = `tel:${transfer.value.contactPhone}`
    }
  } catch {
    toast.error('发送失败')
  } finally {
    contactLoading.value = false
  }
}

const handleDirectCall = () => {
  if (!transfer.value?.contactPhone) {
    toast.warning('暂无联系方式')
    return
  }
  window.location.href = `tel:${transfer.value.contactPhone}`
}

const getTypeLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    cat: '猫',
    dog: '狗',
    supplies: '宠物用品',
    other: '其他'
  }
  return labels[transfer.value.type] || transfer.value.type
}

const getTypeIcon = () => {
  if (!transfer.value) return '🐾'
  const icons: Record<string, string> = {
    cat: '🐱',
    dog: '🐶',
    supplies: '🛍️',
    other: '📦'
  }
  return icons[transfer.value.type] || '🐾'
}

const getUrgencyBadgeVariant = () => {
  if (!transfer.value) return 'secondary'
  const variants: Record<string, 'destructive' | 'warning' | 'secondary'> = {
    very_urgent: 'destructive',
    urgent: 'warning',
    normal: 'secondary'
  }
  return variants[transfer.value.urgency] || 'secondary'
}

const getUrgencyLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    very_urgent: '非常紧急',
    urgent: '紧急',
    normal: '普通'
  }
  return labels[transfer.value.urgency] || transfer.value.urgency
}

const getStatusBadgeVariant = () => {
  if (!transfer.value) return 'secondary'
  const variants: Record<string, 'success' | 'secondary' | 'warning'> = {
    available: 'success',
    sold: 'secondary',
    reserved: 'warning'
  }
  return variants[transfer.value.status] || 'secondary'
}

const getStatusLabel = () => {
  if (!transfer.value) return ''
  const labels: Record<string, string> = {
    available: '可转让',
    sold: '已转让',
    reserved: '已预留'
  }
  return labels[transfer.value.status] || transfer.value.status
}

const getGenderLabel = () => {
  if (!transfer.value?.gender) return ''
  return transfer.value.gender === 'male' ? '公' : '母'
}

onMounted(() => {
  fetchTransfer()
})

    return { __jsx: () => (
<div className={"vs-4z5wle max-w-6xl mx-auto px-4 py-6"}><nav className={"flex items-center gap-2 text-sm text-gray-500 mb-6"}><button className={"hover:text-primary flex items-center gap-1"} onClick={(e) => { router.push('/user/urgent-transfers') }}><ArrowLeft className={"w-4 h-4"} />
 紧急转让 </button>
<span >/</span>
<span className={"text-gray-900"}>转让详情</span></nav>
<div className={"flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
null
null
<Dialog ><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >联系卖家</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label htmlFor={"contact-name"}>您的称呼</Label>
<Input id={"contact-name"} placeholder={"请输入您的称呼"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"contact-phone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contact-phone"} placeholder={"请输入您的联系电话"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"contact-message"}>留言</Label>
<Input id={"contact-message"} placeholder={"请输入您想咨询的问题"} maxLength={"500"} /></div>
<div className={"bg-blue-50 border border-blue-200 rounded-lg p-3"}><div className={"flex gap-2"}><AlertCircle className={"w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5"} />
<div ><p className={"text-sm text-blue-800 font-medium"}>温馨提示</p>
<p className={"text-sm text-blue-700 mt-1"}>提交后您将看到卖家的联系方式，同时卖家也会收到您的联系信息。</p></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { contactDialogVisible.value = false }}>取消</Button>
<Button loading={contactLoading.value} onClick={handleSubmitContact}> 提交并查看联系方式 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
