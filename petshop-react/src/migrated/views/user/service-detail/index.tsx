// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/service-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Star, Clock, User, MapPin, Phone, Calendar, Plus, MessageCircle, AlertTriangle, ChevronRight, ArrowLeft } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  getServiceById,
  getMerchantInfo,
  getMerchantReviews,
  getUserPets,
  createAppointment,
  addFavorite,
  removeFavorite,
  type Service,
  type MerchantInfo,
  type MerchantReview,
  type Pet
} from '@/api/user'
import './index.migrated.css'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const serviceTypeLabels: Record<string, string> = {
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务'
}

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-green-100 text-green-700 border-green-200',
  medical: 'bg-blue-100 text-blue-700 border-blue-200',
  boarding: 'bg-amber-100 text-amber-700 border-amber-200',
  training: 'bg-gray-100 text-gray-700 border-gray-200',
  transportation: 'bg-red-100 text-red-700 border-red-200',
  funeral: 'bg-slate-100 text-slate-700 border-slate-200',
  other: 'bg-gray-100 text-gray-500 border-gray-200'
}

const getServiceTypeLabel = (type?: string) => {
  if (!type) return '其他服务'
  return serviceTypeLabels[type] || '其他服务'
}

const getServiceTypeColor = (type?: string) => {
  if (!type) return serviceTypeColors.other
  return serviceTypeColors[type] || serviceTypeColors.other
}

const route = getRoute()
const router = getRouter()

const loading = ref(false)
const service = ref<Service | null>(null)
const merchant = ref<MerchantInfo | null>(null)
const reviews = ref<MerchantReview[]>([])
const pets = ref<Pet[]>([])
const activeTab = ref('description')

const selectedPetId = ref<number | null>(null)
const appointmentTime = ref<string>('')
const remark = ref('')
const submitting = ref(false)
const bookDialogVisible = ref(false)

const isFavorited = ref(false)
const favoriteLoading = ref(false)

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 5
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return (sum / reviews.value.length).toFixed(1)
})

const fetchService = async () => {
  const id = Number(route.params.id)
  loading.value = true
  try {
    if (isNaN(id)) {
      toast.error('无效的服务ID')
      loading.value = false
      return
    }

    const res = await getServiceById(id)
    service.value = res
    if (service.value?.merchantId) {
      await fetchMerchant(service.value.merchantId)
      await fetchReviews(service.value.merchantId)
    }
  } catch {
    toast.error('获取服务详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchant = async (merchantId: number) => {
  try {
    const res = await getMerchantInfo(merchantId)
    merchant.value = res
    isFavorited.value = merchant.value?.isFavorited || false
  } catch {
    merchant.value = null
  }
}

const fetchReviews = async (merchantId: number) => {
  try {
    const res = await getMerchantReviews(merchantId)
    reviews.value = res || []
  } catch {
    reviews.value = []
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
    if (pets.value.length > 0 && pets.value[0]) {
      selectedPetId.value = pets.value[0].id
    }
  } catch {
    pets.value = []
  }
}

const handleBook = () => {
  if (pets.value.length === 0) {
    toast.warning('请先添加宠物信息')
    router.push('/user/pets')
    return
  }
  bookDialogVisible.value = true
}

const handleSubmitAppointment = async () => {
  if (!selectedPetId.value) {
    toast.warning('请选择预约宠物')
    return
  }
  if (!appointmentTime.value) {
    toast.warning('请选择预约时间')
    return
  }
  if (!service.value) return

  submitting.value = true
  try {
    await createAppointment({
      serviceId: service.value.id,
      petId: selectedPetId.value,
      appointmentTime: appointmentTime.value,
      remark: remark.value
    })
    toast.success('预约成功')
    bookDialogVisible.value = false
    router.push('/user/book')
  } catch {
    toast.error('预约失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleToggleFavorite = async () => {
  if (!merchant.value) return
  favoriteLoading.value = true
  try {
    if (isFavorited.value) {
      await removeFavorite(merchant.value.id)
      isFavorited.value = false
      toast.success('已取消收藏')
    } else {
      await addFavorite(merchant.value.id)
      isFavorited.value = true
      toast.success('收藏成功')
    }
  } catch {
    toast.error('操作失败')
  } finally {
    favoriteLoading.value = false
  }
}

const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

const getStarArray = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchService()
  fetchPets()
})

    return { __jsx: () => (
<div className={"vs-j3oou8 max-w-[1200px] mx-auto"}><nav className={"flex items-center gap-2 text-sm text-gray-500 mb-5"}><RouterLinkCompat className={"hover:text-primary"} to={"/user/services"}>服务项目</RouterLinkCompat>
<ChevronRight className={"w-4 h-4"} />
<span className={"text-gray-800"}>服务详情</span></nav>
<Card className={"overflow-hidden"}><CardContent className={"p-5"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<Card className={"mt-5"}><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><span className={"text-base font-medium text-gray-800"}>商家信息</span>
<Button variant={"link"} onClick={(e) => { router.push(`/user/shop?id=${merchant.id}`) }}> 查看店铺 </Button></div></CardHeader>
<CardContent className={"p-5"}><div className={"flex gap-5"}><div className={"w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0"}><img className={"w-full h-full object-cover"} src={merchant.value?.logo} alt={merchant.value?.name} />
null</div>
<div className={"flex-1"}><h3 className={"text-lg font-medium text-gray-800 m-0 mb-3"}>{merchant.value?.name}</h3>
<div className={"flex flex-wrap gap-4 mb-3"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Star className={"w-4 h-4 text-gray-400"} />
<span >评分: 
{merchant.value?.rating || averageRating.value}</span></div>
<div className={"flex items-center gap-2 text-sm text-gray-600"}><MapPin className={"w-4 h-4 text-gray-400"} />
<span >{merchant.value?.address}</span></div>
<div className={"flex items-center gap-2 text-sm text-gray-600"}><Phone className={"w-4 h-4 text-gray-400"} />
<span >{merchant.value?.phone}</span></div></div>
<p className={"text-sm text-gray-400 leading-relaxed m-0"}>{merchant.value?.description}</p></div></div></CardContent></Card>
<Card className={"mt-5"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'description' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab.value === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}> 服务介绍 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2', activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}><MessageCircle className={"w-4 h-4"} />
 评价列表 (
{reviews.value?.length}
) </button></div></div>
<div className={"p-5"}><div className={"mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100"}>服务详情</h4>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.description || '暂无服务介绍'}</p></div>
<div className={"p-4 bg-amber-50 border-l-4 border-amber-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><AlertTriangle className={"w-4 h-4"} />
 服务要求 </h4>
<div className={"flex items-start gap-2 p-3 bg-amber-100 border border-amber-200 rounded text-amber-700 mb-3"}><AlertTriangle className={"w-4 h-4 flex-shrink-0 mt-0.5"} />
<span className={"text-sm"}>预约前请仔细阅读服务要求</span></div>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.requirements}</p></div>
<div className={"p-4 bg-blue-50 border-l-4 border-blue-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><Plus className={"w-4 h-4"} />
 设备设施 </h4>
<div className={"flex items-start gap-2 p-3 bg-blue-100 border border-blue-200 rounded text-blue-700 mb-3"}><span className={"text-sm"}>先进的设备设施确保服务质量</span></div>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.equipment}</p></div>
<div className={"p-4 bg-gray-50 border-l-4 border-gray-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><span >🏠</span>
 寄养详情 </h4>
<div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>最大容量</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.maxCapacity}
 个床位</p></div>
<div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>剩余床位</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.availableCapacity || 0}
 个</p></div>
<div className={"p-3 bg-white border rounded col-span-2"}><span className={"text-gray-400 text-sm"}>床位使用率</span>
<p className={"text-gray-800 font-medium m-0"}>{((1 - (service.value?.availableCapacity || 0) / (service.value?.maxCapacity || 1)) * 100).toFixed(1)}
%</p></div></div></div>
<div className={"p-4 bg-red-50 border-l-4 border-red-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><MapPin className={"w-4 h-4"} />
 出行详情 </h4>
<div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>服务距离</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.distance}
 km</p></div>
<div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>服务时间</span>
<p className={"text-gray-800 font-medium m-0"}>根据距离计算</p></div></div></div></div>
null</CardContent></Card>
<Dialog ><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >预约服务</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"bg-gray-50 rounded-lg p-4 mb-4"}><div className={"flex justify-between py-2"}><span className={"text-gray-400"}>服务名称：</span>
<span className={"font-medium text-gray-800"}>{service.value?.name}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>服务价格：</span>
<span className={"text-red-500 text-lg font-bold"}>¥
{service.value?.price}</span></div></div>
<hr className={"border-gray-200 mb-4"} />
<div className={"space-y-4"}><div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>选择宠物 
<span className={"text-red-500"}>*</span></label>
<Select placeholder={"请选择预约宠物"}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择预约宠物"} /></SelectTrigger>
<SelectContent >{(pets.value)?.map((pet) => (<SelectItem key={pet.id} value={pet.id}>{pet.name}
 (
{pet.type}
) </SelectItem>))}</SelectContent></Select></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>预约时间 
<span className={"text-red-500"}>*</span></label>
<input className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} type={"datetime-local"} /></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>备注信息</label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} rows={"3"} maxLength={"200"} placeholder={"如有特殊要求，请在此说明..."} /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { bookDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitAppointment}>确认预约</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
