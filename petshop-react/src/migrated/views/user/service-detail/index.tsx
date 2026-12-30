// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/service-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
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

const route = useRoute()
const router = useRouter()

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
<Card className={"overflow-hidden"}><CardContent className={"p-5"}>{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((service.value ? (<div className={"service-content"}><div className={"grid grid-cols-1 md:grid-cols-12 gap-10"}><div className={"md:col-span-5"}><div className={"w-full h-[400px] rounded-lg overflow-hidden bg-gray-100"}><div className={"w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600"}><span className={"text-[120px]"}>🐾</span></div></div></div>
<div className={"md:col-span-7"}><div className={"service-info"}><div className={"flex items-start justify-between gap-4 flex-wrap mb-4"}><h2 className={"text-2xl font-bold text-gray-800 m-0 flex-1"}>{service.value?.name}</h2>
{service.value?.serviceType ? (<Badge className={cn("", ['px-3 py-1 text-sm font-medium', getServiceTypeColor(service.value?.serviceType)])}>{getServiceTypeLabel(service.value?.serviceType)}</Badge>) : null}</div>
<div className={"flex items-center gap-2 mb-4"}><div className={"flex items-center gap-1"}>{(getStarArray(Math.round(Number(averageRating.value))))?.map((isFilled, index) => (<Star key={index} className={cn("", ['w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"text-sm text-gray-400"}>(
{reviews.value?.length}
条评价)</span></div>
<div className={"flex items-center gap-5 mb-4"}><span className={"text-red-500 text-3xl font-bold"}>¥
{service.value?.price}</span>
<span className={"flex items-center gap-1 text-gray-600 text-sm"}><Clock className={"w-4 h-4"} />
 
{service.value?.duration || 60}
分钟 </span></div>
{service.value?.serviceType === 'boarding' ? (<div className={"flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-amber-600 text-sm"}><span >床位容量：
{service.value?.availableCapacity}
/
{service.value?.maxCapacity}</span>
<span className={"text-gray-400 text-xs"}>（剩余 
{service.value?.availableCapacity}
 个床位）</span></div>) : null}
{service.value?.serviceType === 'transportation' ? (<div className={"flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-blue-600 text-sm"}><MapPin className={"w-4 h-4"} />
<span >服务距离：
{service.value?.distance}
km</span></div>) : null}
{service.value?.requirements ? (<div className={"flex items-center gap-2 p-3 bg-amber-50 border-l-4 border-amber-400 rounded mb-4 text-amber-600 text-sm"}><AlertTriangle className={"w-4 h-4"} />
<span >此服务有特殊要求，请查看详情</span></div>) : null}
<p className={"text-gray-600 text-sm leading-relaxed mb-6"}>{service.value?.description || '暂无描述'}</p>
<div className={"flex gap-4"}><Button className={"flex items-center gap-2"} size={"lg"} onClick={handleBook}><Calendar className={"w-4 h-4"} />
 立即预约 </Button>
<Button className={"flex items-center gap-2"} variant={"outline"} size={"lg"} loading={favoriteLoading.value} onClick={handleToggleFavorite}><Star className={cn("", ['w-4 h-4', { 'fill-amber-400 text-amber-400': isFavorited.value }])} />
 
{isFavorited.value ? '已收藏' : '收藏'}</Button></div></div></div></div></div>) : (<div className={"flex flex-col items-center justify-center py-20 text-gray-400"}><p >服务不存在</p></div>)))}
{service.value ? (<div className={"service-content"}><div className={"grid grid-cols-1 md:grid-cols-12 gap-10"}><div className={"md:col-span-5"}><div className={"w-full h-[400px] rounded-lg overflow-hidden bg-gray-100"}><div className={"w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600"}><span className={"text-[120px]"}>🐾</span></div></div></div>
<div className={"md:col-span-7"}><div className={"service-info"}><div className={"flex items-start justify-between gap-4 flex-wrap mb-4"}><h2 className={"text-2xl font-bold text-gray-800 m-0 flex-1"}>{service.value?.name}</h2>
{service.value?.serviceType ? (<Badge className={cn("", ['px-3 py-1 text-sm font-medium', getServiceTypeColor(service.value?.serviceType)])}>{getServiceTypeLabel(service.value?.serviceType)}</Badge>) : null}</div>
<div className={"flex items-center gap-2 mb-4"}><div className={"flex items-center gap-1"}>{(getStarArray(Math.round(Number(averageRating.value))))?.map((isFilled, index) => (<Star key={index} className={cn("", ['w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300'])} />))}</div>
<span className={"text-sm text-gray-400"}>(
{reviews.value?.length}
条评价)</span></div>
<div className={"flex items-center gap-5 mb-4"}><span className={"text-red-500 text-3xl font-bold"}>¥
{service.value?.price}</span>
<span className={"flex items-center gap-1 text-gray-600 text-sm"}><Clock className={"w-4 h-4"} />
 
{service.value?.duration || 60}
分钟 </span></div>
{service.value?.serviceType === 'boarding' ? (<div className={"flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-amber-600 text-sm"}><span >床位容量：
{service.value?.availableCapacity}
/
{service.value?.maxCapacity}</span>
<span className={"text-gray-400 text-xs"}>（剩余 
{service.value?.availableCapacity}
 个床位）</span></div>) : null}
{service.value?.serviceType === 'transportation' ? (<div className={"flex items-center gap-2 p-3 bg-gray-50 rounded-lg mb-4 text-blue-600 text-sm"}><MapPin className={"w-4 h-4"} />
<span >服务距离：
{service.value?.distance}
km</span></div>) : null}
{service.value?.requirements ? (<div className={"flex items-center gap-2 p-3 bg-amber-50 border-l-4 border-amber-400 rounded mb-4 text-amber-600 text-sm"}><AlertTriangle className={"w-4 h-4"} />
<span >此服务有特殊要求，请查看详情</span></div>) : null}
<p className={"text-gray-600 text-sm leading-relaxed mb-6"}>{service.value?.description || '暂无描述'}</p>
<div className={"flex gap-4"}><Button className={"flex items-center gap-2"} size={"lg"} onClick={handleBook}><Calendar className={"w-4 h-4"} />
 立即预约 </Button>
<Button className={"flex items-center gap-2"} variant={"outline"} size={"lg"} loading={favoriteLoading.value} onClick={handleToggleFavorite}><Star className={cn("", ['w-4 h-4', { 'fill-amber-400 text-amber-400': isFavorited.value }])} />
 
{isFavorited.value ? '已收藏' : '收藏'}</Button></div></div></div></div></div>) : (<div className={"flex flex-col items-center justify-center py-20 text-gray-400"}><p >服务不存在</p></div>)}
null</CardContent></Card>
{merchant.value ? (<Card className={"mt-5"}><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><span className={"text-base font-medium text-gray-800"}>商家信息</span>
<Button variant={"link"} onClick={(e) => { router.push(`/user/shop?id=${merchant.id}`) }}> 查看店铺 </Button></div></CardHeader>
<CardContent className={"p-5"}><div className={"flex gap-5"}><div className={"w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0"}>{merchant.value?.logo ? (<img className={"w-full h-full object-cover"} src={merchant.value?.logo} alt={merchant.value?.name} />) : (<User className={"w-10 h-10 text-gray-400"} />)}
null</div>
<div className={"flex-1"}><h3 className={"text-lg font-medium text-gray-800 m-0 mb-3"}>{merchant.value?.name}</h3>
<div className={"flex flex-wrap gap-4 mb-3"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Star className={"w-4 h-4 text-gray-400"} />
<span >评分: 
{merchant.value?.rating || averageRating.value}</span></div>
{merchant.value?.address ? (<div className={"flex items-center gap-2 text-sm text-gray-600"}><MapPin className={"w-4 h-4 text-gray-400"} />
<span >{merchant.value?.address}</span></div>) : null}
{merchant.value?.phone ? (<div className={"flex items-center gap-2 text-sm text-gray-600"}><Phone className={"w-4 h-4 text-gray-400"} />
<span >{merchant.value?.phone}</span></div>) : null}</div>
{merchant.value?.description ? (<p className={"text-sm text-gray-400 leading-relaxed m-0"}>{merchant.value?.description}</p>) : null}</div></div></CardContent></Card>) : null}
<Card className={"mt-5"}><CardContent className={"p-0"}><div className={"border-b"}><div className={"flex"}><button onClick={(e) => { activeTab.value = 'description' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors', activeTab.value === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}> 服务介绍 </button>
<button onClick={(e) => { activeTab.value = 'reviews' }} className={cn("", ['px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2', activeTab.value === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'])}><MessageCircle className={"w-4 h-4"} />
 评价列表 (
{reviews.value?.length}
) </button></div></div>
{activeTab.value === 'description' ? (<div className={"p-5"}><div className={"mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100"}>服务详情</h4>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.description || '暂无服务介绍'}</p></div>
{service.value?.requirements ? (<div className={"p-4 bg-amber-50 border-l-4 border-amber-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><AlertTriangle className={"w-4 h-4"} />
 服务要求 </h4>
<div className={"flex items-start gap-2 p-3 bg-amber-100 border border-amber-200 rounded text-amber-700 mb-3"}><AlertTriangle className={"w-4 h-4 flex-shrink-0 mt-0.5"} />
<span className={"text-sm"}>预约前请仔细阅读服务要求</span></div>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.requirements}</p></div>) : null}
{service.value?.equipment ? (<div className={"p-4 bg-blue-50 border-l-4 border-blue-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><Plus className={"w-4 h-4"} />
 设备设施 </h4>
<div className={"flex items-start gap-2 p-3 bg-blue-100 border border-blue-200 rounded text-blue-700 mb-3"}><span className={"text-sm"}>先进的设备设施确保服务质量</span></div>
<p className={"text-gray-600 text-sm leading-relaxed"}>{service.value?.equipment}</p></div>) : null}
{service.value?.serviceType === 'boarding' ? (<div className={"p-4 bg-gray-50 border-l-4 border-gray-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><span >🏠</span>
 寄养详情 </h4>
<div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>最大容量</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.maxCapacity}
 个床位</p></div>
<div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>剩余床位</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.availableCapacity || 0}
 个</p></div>
<div className={"p-3 bg-white border rounded col-span-2"}><span className={"text-gray-400 text-sm"}>床位使用率</span>
<p className={"text-gray-800 font-medium m-0"}>{((1 - (service.value?.availableCapacity || 0) / (service.value?.maxCapacity || 1)) * 100).toFixed(1)}
%</p></div></div></div>) : null}
{service.value?.serviceType === 'transportation' ? (<div className={"p-4 bg-red-50 border-l-4 border-red-400 rounded mb-6"}><h4 className={"text-base font-medium text-gray-800 mb-3 pb-2 border-b-2 border-gray-100 flex items-center gap-2"}><MapPin className={"w-4 h-4"} />
 出行详情 </h4>
<div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>服务距离</span>
<p className={"text-gray-800 font-medium m-0"}>{service.value?.distance}
 km</p></div>
<div className={"p-3 bg-white border rounded"}><span className={"text-gray-400 text-sm"}>服务时间</span>
<p className={"text-gray-800 font-medium m-0"}>根据距离计算</p></div></div></div>) : null}</div>) : (<div className={"p-5"}>{reviews.value?.length > 0 ? (<div >{(reviews.value)?.map((review) => (<div className={"py-4 border-b border-gray-100 last:border-b-0"} key={review.id}><div className={"flex justify-between items-start mb-3"}><div className={"flex items-center gap-3"}><Avatar className={"bg-blue-500 text-white"}>{review.userName?.charAt(0) || 'U'}</Avatar>
<div className={"flex flex-col gap-1"}><span className={"font-medium text-gray-800"}>{review.userName}</span>
<div className={"flex gap-0.5"}>{(getStarArray(review.rating))?.map((isFilled, index) => (<Star key={index} className={cn("", ['w-4 h-4', isFilled ? 'text-red-400 fill-red-400' : 'text-gray-300'])} />))}</div></div></div>
<span className={"text-xs text-gray-400"}>{formatDate(review.createTime)}</span></div>
<p className={"text-gray-600 text-sm leading-relaxed m-0 pl-13"}>{review.content}</p></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-10 text-gray-400"}><p >暂无评价</p></div>)}
null</div>)}
null</CardContent></Card>
<Dialog open={bookDialogVisible.value} onOpenChange={(v) => { bookDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >预约服务</DialogTitle></DialogHeader>
{service.value ? (<div className={"py-4"}><div className={"bg-gray-50 rounded-lg p-4 mb-4"}><div className={"flex justify-between py-2"}><span className={"text-gray-400"}>服务名称：</span>
<span className={"font-medium text-gray-800"}>{service.value?.name}</span></div>
<div className={"flex justify-between py-2"}><span className={"text-gray-400"}>服务价格：</span>
<span className={"text-red-500 text-lg font-bold"}>¥
{service.value?.price}</span></div></div>
<hr className={"border-gray-200 mb-4"} />
<div className={"space-y-4"}><div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>选择宠物 
<span className={"text-red-500"}>*</span></label>
<Select value={selectedPetId.value} onValueChange={(v) => { selectedPetId.value = v }} placeholder={"请选择预约宠物"}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择预约宠物"} /></SelectTrigger>
<SelectContent >{(pets.value)?.map((pet) => (<SelectItem key={pet.id} value={pet.id}>{pet.name}
 (
{pet.type}
) </SelectItem>))}</SelectContent></Select></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>预约时间 
<span className={"text-red-500"}>*</span></label>
<input className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} type={"datetime-local"} value={appointmentTime.value ?? ''} onChange={(e) => { appointmentTime.value = e.target.value }} /></div>
<div ><label className={"text-sm font-medium text-gray-700 mb-2 block"}>备注信息</label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={remark.value ?? ''} onChange={(e) => { remark.value = e.target.value }} rows={"3"} maxLength={"200"} placeholder={"如有特殊要求，请在此说明..."} /></div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { bookDialogVisible.value = false }}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmitAppointment}>确认预约</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
