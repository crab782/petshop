// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/urgent-transfer-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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

const route = useRoute()
const router = useRouter()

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
{loading.value ? (<div className={"flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>) : ((transfer.value ? (<div className={"space-y-6"}><Card ><CardContent className={"p-6"}><div className={"grid grid-cols-1 md:grid-cols-2 gap-8"}><div ><img className={"w-full h-80 object-cover rounded-lg"} src={transfer.value?.image || 'https://placeholder.com/400x400'} alt={"转让图片"} /></div>
<div className={"space-y-4"}><div className={"flex items-center gap-3 flex-wrap"}><h2 className={"text-2xl font-bold text-gray-900"}>{transfer.value?.title}</h2>
<Badge className={"text-base px-3 py-1"} variant={getUrgencyBadgeVariant()}>{getUrgencyLabel()}</Badge>
{transfer.value?.urgency === 'very_urgent' ? (<Badge className={"text-base px-3 py-1 animate-pulse"} variant={"destructive"}><Flame className={"w-4 h-4 mr-1"} />
 急售 </Badge>) : null}</div>
<div className={"flex items-center gap-4"}><Badge className={"text-base px-3 py-1"} variant={getStatusBadgeVariant()}>{getStatusLabel()}</Badge>
<span className={"text-sm text-gray-500 flex items-center gap-1"}><Clock className={"w-4 h-4"} />
 发布于：
{new Date(transfer.value?.createdAt).toLocaleDateString()}</span></div>
<div className={"grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg"}><div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>类型</span>
<span className={"font-semibold text-gray-900"}>{getTypeLabel()}</span></div>
{transfer.value?.breed ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>品种</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.breed}</span></div>) : null}
{transfer.value?.age ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>年龄</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.age}
岁</span></div>) : null}
{transfer.value?.gender ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>性别</span>
<span className={"font-semibold text-gray-900"}>{getGenderLabel()}</span></div>) : null}
<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>位置</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.location}</span></div></div>
<div className={"bg-gradient-to-r from-red-500 to-orange-500 p-5 rounded-lg text-white"}><div className={"flex justify-between items-center mb-3"}><span className={"text-white/90"}>原价</span>
<span className={"text-xl line-through text-white/80"}>¥
{transfer.value?.originalPrice}</span></div>
<div className={"flex justify-between items-center"}><span className={"text-white/90"}>转让价</span>
<div className={"flex items-center gap-2"}><span className={"text-3xl font-bold"}>¥
{transfer.value?.transferPrice}</span>
{getDiscountRate.value > 0 ? (<Badge className={"text-base px-3 py-1"} variant={"destructive"}> 省
{getDiscountRate.value}
% </Badge>) : null}</div></div></div>
<div className={"bg-red-50 p-4 rounded-lg border-l-4 border-red-500"}><h3 className={"text-red-500 font-semibold mb-2 flex items-center gap-2"}><AlertTriangle className={"w-5 h-5"} />
 转让原因 </h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.reason}</p></div>
<div className={"flex gap-3"}>{canContact.value ? (<Button className={"flex-1"} size={"lg"} onClick={handleContact}> 立即联系 </Button>) : (<Button className={"flex-1"} size={"lg"} disabled={true}> 已结束 </Button>)}
null
<Button className={"flex-1"} variant={"outline"} size={"lg"} onClick={handleDirectCall}><Phone className={"w-4 h-4 mr-2"} />
 拨打电话 </Button></div></div></div></CardContent></Card>
<Card ><Tabs default-value={"detail"}><div className={"px-6 pt-4"}><TabsList className={"grid w-full grid-cols-3"}><TabsTrigger value={"detail"}>详细描述</TabsTrigger>
<TabsTrigger value={"seller"}>卖家信息</TabsTrigger>
<TabsTrigger value={"notice"}>转让须知</TabsTrigger></TabsList></div>
<TabsContent className={"p-6 space-y-6"} value={"detail"}><div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>商品介绍</h3>
<p className={"text-gray-600 leading-relaxed whitespace-pre-wrap"}>{transfer.value?.detailedDescription || transfer.value?.description || '暂无详细介绍'}</p></div>
{transfer.value?.condition ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>新旧程度</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.condition}</p></div>) : null}
{transfer.value?.purchaseTime ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>购买时间</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.purchaseTime}</p></div>) : null}
{transfer.value?.purchaseChannel ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>购买渠道</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.purchaseChannel}</p></div>) : null}
{transfer.value?.warrantyInfo ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>保修信息</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.warrantyInfo}</p></div>) : null}
{transfer.value?.deliveryMethod ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>交付方式</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.deliveryMethod}</p></div>) : null}</TabsContent>
<TabsContent className={"p-6"} value={"seller"}><div className={"space-y-6"}><div className={"flex items-center gap-5"}><div className={"w-15 h-15 rounded-full bg-primary/20 flex items-center justify-center"}><User className={"w-8 h-8 text-primary"} /></div>
<div ><h3 className={"text-lg font-semibold text-gray-900"}>{transfer.value?.userName || '未知用户'}</h3>
<div className={"flex gap-4 mt-2"}><div className={"flex items-center gap-1 text-sm text-gray-500"}><User className={"w-4 h-4"} />
<span >ID: 
{transfer.value?.userId}</span></div>
<div className={"flex items-center gap-1 text-sm text-gray-500"}><MapPin className={"w-4 h-4"} />
<span >{transfer.value?.location}</span></div></div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-semibold text-gray-900 mb-3"}>联系方式</h4>
{transfer.value?.contactPhone ? (<p className={"flex items-center gap-2 text-gray-600 text-lg"}><Phone className={"w-5 h-5"} />
 
{transfer.value?.contactPhone}</p>) : (<p className={"text-gray-500"}> 请通过"立即联系"按钮获取联系方式 </p>)}
null</div></div></TabsContent>
<TabsContent className={"p-6"} value={"notice"}><div className={"space-y-6"}><div className={"bg-yellow-50 border border-yellow-200 rounded-lg p-4"}><div className={"flex gap-3"}><AlertTriangle className={"w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"} />
<div ><h4 className={"font-semibold text-yellow-800"}>交易安全提示</h4>
<p className={"text-yellow-700 mt-1"}>请仔细核实商品信息，建议选择线下当面交易。如遇诈骗请立即报警。</p></div></div></div>
<div className={"space-y-4"}><div ><h4 className={"font-semibold text-gray-900 mb-2"}>交易建议：</h4>
<ul className={"list-disc pl-5 space-y-2 text-gray-600"}><li >优先选择公共场所当面交易</li>
<li >仔细检查商品质量和真伪</li>
<li >不要轻易提前支付定金或全款</li>
<li >保留好聊天记录和交易凭证</li>
<li >如发现虚假信息请及时举报</li></ul></div>
<div ><h4 className={"font-semibold text-gray-900 mb-2"}>注意事项：</h4>
<ul className={"list-disc pl-5 space-y-2 text-gray-600"}><li >活体宠物请确认健康状况和疫苗接种情况</li>
<li >贵重物品建议携带专业人士协助验货</li>
<li >交易前确认商品与描述是否一致</li>
<li >协商好运输方式和费用承担</li></ul></div></div></div></TabsContent></Tabs></Card></div>) : (<div className={"flex flex-col items-center justify-center py-20"}><AlertCircle className={"w-16 h-16 text-gray-300 mb-4"} />
<p className={"text-gray-500"}>转让信息不存在</p></div>)))}
{transfer.value ? (<div className={"space-y-6"}><Card ><CardContent className={"p-6"}><div className={"grid grid-cols-1 md:grid-cols-2 gap-8"}><div ><img className={"w-full h-80 object-cover rounded-lg"} src={transfer.value?.image || 'https://placeholder.com/400x400'} alt={"转让图片"} /></div>
<div className={"space-y-4"}><div className={"flex items-center gap-3 flex-wrap"}><h2 className={"text-2xl font-bold text-gray-900"}>{transfer.value?.title}</h2>
<Badge className={"text-base px-3 py-1"} variant={getUrgencyBadgeVariant()}>{getUrgencyLabel()}</Badge>
{transfer.value?.urgency === 'very_urgent' ? (<Badge className={"text-base px-3 py-1 animate-pulse"} variant={"destructive"}><Flame className={"w-4 h-4 mr-1"} />
 急售 </Badge>) : null}</div>
<div className={"flex items-center gap-4"}><Badge className={"text-base px-3 py-1"} variant={getStatusBadgeVariant()}>{getStatusLabel()}</Badge>
<span className={"text-sm text-gray-500 flex items-center gap-1"}><Clock className={"w-4 h-4"} />
 发布于：
{new Date(transfer.value?.createdAt).toLocaleDateString()}</span></div>
<div className={"grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg"}><div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>类型</span>
<span className={"font-semibold text-gray-900"}>{getTypeLabel()}</span></div>
{transfer.value?.breed ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>品种</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.breed}</span></div>) : null}
{transfer.value?.age ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>年龄</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.age}
岁</span></div>) : null}
{transfer.value?.gender ? (<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>性别</span>
<span className={"font-semibold text-gray-900"}>{getGenderLabel()}</span></div>) : null}
<div className={"flex flex-col gap-1"}><span className={"text-sm text-gray-500"}>位置</span>
<span className={"font-semibold text-gray-900"}>{transfer.value?.location}</span></div></div>
<div className={"bg-gradient-to-r from-red-500 to-orange-500 p-5 rounded-lg text-white"}><div className={"flex justify-between items-center mb-3"}><span className={"text-white/90"}>原价</span>
<span className={"text-xl line-through text-white/80"}>¥
{transfer.value?.originalPrice}</span></div>
<div className={"flex justify-between items-center"}><span className={"text-white/90"}>转让价</span>
<div className={"flex items-center gap-2"}><span className={"text-3xl font-bold"}>¥
{transfer.value?.transferPrice}</span>
{getDiscountRate.value > 0 ? (<Badge className={"text-base px-3 py-1"} variant={"destructive"}> 省
{getDiscountRate.value}
% </Badge>) : null}</div></div></div>
<div className={"bg-red-50 p-4 rounded-lg border-l-4 border-red-500"}><h3 className={"text-red-500 font-semibold mb-2 flex items-center gap-2"}><AlertTriangle className={"w-5 h-5"} />
 转让原因 </h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.reason}</p></div>
<div className={"flex gap-3"}>{canContact.value ? (<Button className={"flex-1"} size={"lg"} onClick={handleContact}> 立即联系 </Button>) : (<Button className={"flex-1"} size={"lg"} disabled={true}> 已结束 </Button>)}
null
<Button className={"flex-1"} variant={"outline"} size={"lg"} onClick={handleDirectCall}><Phone className={"w-4 h-4 mr-2"} />
 拨打电话 </Button></div></div></div></CardContent></Card>
<Card ><Tabs default-value={"detail"}><div className={"px-6 pt-4"}><TabsList className={"grid w-full grid-cols-3"}><TabsTrigger value={"detail"}>详细描述</TabsTrigger>
<TabsTrigger value={"seller"}>卖家信息</TabsTrigger>
<TabsTrigger value={"notice"}>转让须知</TabsTrigger></TabsList></div>
<TabsContent className={"p-6 space-y-6"} value={"detail"}><div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>商品介绍</h3>
<p className={"text-gray-600 leading-relaxed whitespace-pre-wrap"}>{transfer.value?.detailedDescription || transfer.value?.description || '暂无详细介绍'}</p></div>
{transfer.value?.condition ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>新旧程度</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.condition}</p></div>) : null}
{transfer.value?.purchaseTime ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>购买时间</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.purchaseTime}</p></div>) : null}
{transfer.value?.purchaseChannel ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>购买渠道</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.purchaseChannel}</p></div>) : null}
{transfer.value?.warrantyInfo ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>保修信息</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.warrantyInfo}</p></div>) : null}
{transfer.value?.deliveryMethod ? (<div ><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>交付方式</h3>
<p className={"text-gray-600 leading-relaxed"}>{transfer.value?.deliveryMethod}</p></div>) : null}</TabsContent>
<TabsContent className={"p-6"} value={"seller"}><div className={"space-y-6"}><div className={"flex items-center gap-5"}><div className={"w-15 h-15 rounded-full bg-primary/20 flex items-center justify-center"}><User className={"w-8 h-8 text-primary"} /></div>
<div ><h3 className={"text-lg font-semibold text-gray-900"}>{transfer.value?.userName || '未知用户'}</h3>
<div className={"flex gap-4 mt-2"}><div className={"flex items-center gap-1 text-sm text-gray-500"}><User className={"w-4 h-4"} />
<span >ID: 
{transfer.value?.userId}</span></div>
<div className={"flex items-center gap-1 text-sm text-gray-500"}><MapPin className={"w-4 h-4"} />
<span >{transfer.value?.location}</span></div></div></div></div>
<div className={"border-t pt-4"}><h4 className={"font-semibold text-gray-900 mb-3"}>联系方式</h4>
{transfer.value?.contactPhone ? (<p className={"flex items-center gap-2 text-gray-600 text-lg"}><Phone className={"w-5 h-5"} />
 
{transfer.value?.contactPhone}</p>) : (<p className={"text-gray-500"}> 请通过"立即联系"按钮获取联系方式 </p>)}
null</div></div></TabsContent>
<TabsContent className={"p-6"} value={"notice"}><div className={"space-y-6"}><div className={"bg-yellow-50 border border-yellow-200 rounded-lg p-4"}><div className={"flex gap-3"}><AlertTriangle className={"w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"} />
<div ><h4 className={"font-semibold text-yellow-800"}>交易安全提示</h4>
<p className={"text-yellow-700 mt-1"}>请仔细核实商品信息，建议选择线下当面交易。如遇诈骗请立即报警。</p></div></div></div>
<div className={"space-y-4"}><div ><h4 className={"font-semibold text-gray-900 mb-2"}>交易建议：</h4>
<ul className={"list-disc pl-5 space-y-2 text-gray-600"}><li >优先选择公共场所当面交易</li>
<li >仔细检查商品质量和真伪</li>
<li >不要轻易提前支付定金或全款</li>
<li >保留好聊天记录和交易凭证</li>
<li >如发现虚假信息请及时举报</li></ul></div>
<div ><h4 className={"font-semibold text-gray-900 mb-2"}>注意事项：</h4>
<ul className={"list-disc pl-5 space-y-2 text-gray-600"}><li >活体宠物请确认健康状况和疫苗接种情况</li>
<li >贵重物品建议携带专业人士协助验货</li>
<li >交易前确认商品与描述是否一致</li>
<li >协商好运输方式和费用承担</li></ul></div></div></div></TabsContent></Tabs></Card></div>) : (<div className={"flex flex-col items-center justify-center py-20"}><AlertCircle className={"w-16 h-16 text-gray-300 mb-4"} />
<p className={"text-gray-500"}>转让信息不存在</p></div>)}
null
<Dialog open={contactDialogVisible.value} onOpenChange={(v) => { contactDialogVisible.value = v }}><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >联系卖家</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label htmlFor={"contact-name"}>您的称呼</Label>
<Input id={"contact-name"} value={contactForm.value?.name ?? ''} onChange={(e) => { contactForm.value.name = e.target?.value ?? e }} placeholder={"请输入您的称呼"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"contact-phone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contact-phone"} value={contactForm.value?.phone ?? ''} onChange={(e) => { contactForm.value.phone = e.target?.value ?? e }} placeholder={"请输入您的联系电话"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"contact-message"}>留言</Label>
<Input id={"contact-message"} value={contactForm.value?.message ?? ''} onChange={(e) => { contactForm.value.message = e.target?.value ?? e }} placeholder={"请输入您想咨询的问题"} maxLength={"500"} /></div>
<div className={"bg-blue-50 border border-blue-200 rounded-lg p-3"}><div className={"flex gap-2"}><AlertCircle className={"w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5"} />
<div ><p className={"text-sm text-blue-800 font-medium"}>温馨提示</p>
<p className={"text-sm text-blue-700 mt-1"}>提交后您将看到卖家的联系方式，同时卖家也会收到您的联系信息。</p></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { contactDialogVisible.value = false }}>取消</Button>
<Button loading={contactLoading.value} onClick={handleSubmitContact}> 提交并查看联系方式 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
