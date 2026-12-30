// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/ServiceLocation.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Loader2, Store, MapPin, Star, Phone, Clock, Navigation, Calendar } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { MapDisplay } from '@/components/integration/MapDisplay'
import { searchPlaces } from '@/api/map'

export const ServiceLocation = ServiceLocationPage
export default function ServiceLocationPage() {
  const __vm = useCompatSetup(() => {
interface Service {
  id: string
  name: string
  address: string
  longitude: number
  latitude: number
  phone: string
  image?: string
  rating: number
  distance: number
  price?: number
  tags: string[]
  businessHours: string
  serviceItems: string[]
  facilityImages: string[]
  reviews: any[]
}

const serviceType = ref('foster')
const searchKeyword = ref('')
const sortBy = ref('distance')
const services = ref<Service[]>([])
const selectedService = ref<Service | null>(null)
const loading = ref(false)
const drawerVisible = ref(false)
const mapRef = ref()

const mapCenter = computed(() => {
  if (selectedService.value) {
    return {
      lng: selectedService.value.longitude,
      lat: selectedService.value.latitude
    }
  }
  return { lng: 116.397428, lat: 39.90923 }
})

const mapMarkers = computed(() => {
  return services.value.map(service => ({
    id: service.id,
    name: service.name,
    lng: service.longitude,
    lat: service.latitude
  }))
})

const handleServiceTypeChange = (type: string) => {
  serviceType.value = type
  searchKeyword.value = ''
  loadServices()
}

const handleSearch = () => {
  loadServices()
}

const handleSortChange = () => {
  sortServices()
}

const loadServices = async () => {
  loading.value = true
  
  try {
    const keywords = serviceType.value === 'foster' ? '宠物寄养' : '宠物医院'
    const results = await searchPlaces({
      keywords: searchKeyword.value || keywords,
      longitude: 116.397428,
      latitude: 39.90923,
      radius: 5000,
      pageSize: 20
    })
    
    services.value = results.map((place: any) => ({
      id: place.id,
      name: place.name,
      address: place.address,
      longitude: place.longitude,
      latitude: place.latitude,
      phone: place.tel || '暂无电话',
      image: '',
      rating: parseFloat(place.rating) || 4.5,
      distance: place.distance || 0,
      price: serviceType.value === 'foster' ? 50 + Math.random() * 100 : undefined,
      tags: serviceType.value === 'foster' 
        ? ['24小时看护', '独立空间', '专业喂养'] 
        : ['专业诊疗', '疫苗接种', '急诊服务'],
      businessHours: '09:00-21:00',
      serviceItems: serviceType.value === 'foster'
        ? ['日托', '寄养', '美容', '训练']
        : ['诊疗', '疫苗', '手术', '体检'],
      facilityImages: [],
      reviews: []
    }))
    
    sortServices()
  } catch (error) {
    console.error('加载服务失败:', error)
    toast.error('加载服务失败')
  } finally {
    loading.value = false
  }
}

const sortServices = () => {
  if (sortBy.value === 'distance') {
    services.value.sort((a, b) => a.distance - b.distance)
  } else if (sortBy.value === 'rating') {
    services.value.sort((a, b) => b.rating - a.rating)
  } else if (sortBy.value === 'price') {
    services.value.sort((a, b) => (a.price || 0) - (b.price || 0))
  }
}

const selectService = (service: Service) => {
  selectedService.value = service
  drawerVisible.value = true
  
  if (mapRef.value && mapRef.value.mapInstance) {
    const map = mapRef.value.mapInstance
    if (map.setCenter) {
      map.setCenter([service.longitude, service.latitude])
      map.setZoom(16)
    }
  }
}

const handleMarkerClick = (marker: any) => {
  const service = services.value.find(s => s.id === marker.id)
  if (service) {
    selectService(service)
  }
}

const navigateToService = () => {
  if (!selectedService.value) return
  
  const url = `https://uri.amap.com/marker?position=${selectedService.value.longitude},${selectedService.value.latitude}&name=${encodeURIComponent(selectedService.value.name)}`
  window.open(url, '_blank')
}

const callService = () => {
  if (selectedService.value && selectedService.value.phone) {
    window.location.href = `tel:${selectedService.value.phone}`
  }
}

const bookService = () => {
  toast.info('预约功能开发中')
}

const previewImage = (img: string) => {
  window.open(img, '_blank')
}

const formatDistance = (distance: number) => {
  if (!distance) return ''
  if (distance < 1000) {
    return `${distance.toFixed(0)}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

onMounted(() => {
  loadServices()
})

    return { __jsx: () => (
<div className={"vs-1rsodn"}><div className={"flex justify-between items-center mb-5"}><h3 className={"text-xl font-medium"}>{serviceType.value === 'foster' ? '宠物寄养' : '宠物医院'}</h3>
<div className={"flex border rounded-md overflow-hidden"}><Button className={"rounded-none"} variant={serviceType.value === 'foster' ? 'default' : 'ghost'} onClick={(e) => { handleServiceTypeChange('foster') }}> 寄养服务 </Button>
<Button className={"rounded-none border-l"} variant={serviceType.value === 'hospital' ? 'default' : 'ghost'} onClick={(e) => { handleServiceTypeChange('hospital') }}> 宠物医院 </Button></div></div>
<div className={"flex gap-3 mb-5"}><Input className={"flex-1"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={`搜索${serviceType === 'foster' ? '寄养' : '医院'}服务`} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotPrefix={() => (<><Search className={"h-4 w-4 text-muted-foreground"} /></>)} />
<Button onClick={handleSearch}>搜索</Button>
<Select className={"w-40"} value={sortBy.value} onValueChange={(v) => { sortBy.value = v }} onValueChange={(v) => { handleSortChange }}><SelectTrigger ><SelectValue placeholder={"排序方式"} /></SelectTrigger>
<SelectContent ><SelectItem value={"distance"}>距离优先</SelectItem>
<SelectItem value={"rating"}>评分优先</SelectItem>
<SelectItem value={"price"}>价格优先</SelectItem></SelectContent></Select></div>
<div className={"flex gap-5 min-h-[600px]"}><div className={"flex-none w-[400px] bg-white rounded-lg p-4 overflow-y-auto max-h-[600px]"}>{loading.value ? (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><Loader2 className={"h-8 w-8 animate-spin mb-3"} />
<span >加载中...</span></div>) : ((services.value?.length > 0 ? (<div className={"space-y-3"}>{(services.value)?.map((service) => (<div key={service.id} onClick={(e) => { selectService(service) }} className={cn("", [
              'flex gap-3 p-3 rounded-lg cursor-pointer transition-all border',
              selectedService.value?.id === service.id 
                ? 'bg-primary/5 border-primary' 
                : 'border-transparent hover:bg-muted'
            ])}><div className={"w-[100px] h-[100px] rounded-lg overflow-hidden bg-muted flex items-center justify-center flex-none"}>{service.image ? (<img className={"w-full h-full object-cover"} src={service.image} alt={service.name} />) : (<Store className={"h-10 w-10 text-muted-foreground/50"} />)}
null</div>
<div className={"flex-1 min-w-0"}><div className={"font-medium truncate"}>{service.name}</div>
<div className={"text-xs text-muted-foreground flex items-center gap-1 mt-1"}><MapPin className={"h-3 w-3"} />
 
{service.address}</div>
<div className={"flex justify-between items-center mt-2"}><div className={"flex items-center gap-1"}><Star className={"h-4 w-4 text-yellow-500 fill-yellow-500"} />
<span className={"text-sm"}>{service.rating}</span></div>
<span className={"text-xs text-primary"}>{formatDistance(service.distance)}</span></div>
{service.price ? (<div className={"mt-2"}><span className={"text-xs text-muted-foreground"}>{serviceType.value === 'foster' ? '寄养费用' : '诊疗费用'}</span>
<span className={"text-lg font-semibold text-red-500 ml-2"}>¥
{service.price}</span>
<span className={"text-xs text-muted-foreground"}>/天</span></div>) : null}
<div className={"flex flex-wrap gap-1 mt-2"}>{(service.tags)?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={"secondary"}>{tag}</Badge>))}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><Store className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p >暂无服务信息</p></div>)))}
{services.value?.length > 0 ? (<div className={"space-y-3"}>{(services.value)?.map((service) => (<div key={service.id} onClick={(e) => { selectService(service) }} className={cn("", [
              'flex gap-3 p-3 rounded-lg cursor-pointer transition-all border',
              selectedService.value?.id === service.id 
                ? 'bg-primary/5 border-primary' 
                : 'border-transparent hover:bg-muted'
            ])}><div className={"w-[100px] h-[100px] rounded-lg overflow-hidden bg-muted flex items-center justify-center flex-none"}>{service.image ? (<img className={"w-full h-full object-cover"} src={service.image} alt={service.name} />) : (<Store className={"h-10 w-10 text-muted-foreground/50"} />)}
null</div>
<div className={"flex-1 min-w-0"}><div className={"font-medium truncate"}>{service.name}</div>
<div className={"text-xs text-muted-foreground flex items-center gap-1 mt-1"}><MapPin className={"h-3 w-3"} />
 
{service.address}</div>
<div className={"flex justify-between items-center mt-2"}><div className={"flex items-center gap-1"}><Star className={"h-4 w-4 text-yellow-500 fill-yellow-500"} />
<span className={"text-sm"}>{service.rating}</span></div>
<span className={"text-xs text-primary"}>{formatDistance(service.distance)}</span></div>
{service.price ? (<div className={"mt-2"}><span className={"text-xs text-muted-foreground"}>{serviceType.value === 'foster' ? '寄养费用' : '诊疗费用'}</span>
<span className={"text-lg font-semibold text-red-500 ml-2"}>¥
{service.price}</span>
<span className={"text-xs text-muted-foreground"}>/天</span></div>) : null}
<div className={"flex flex-wrap gap-1 mt-2"}>{(service.tags)?.map((tag) => (<Badge className={"text-xs"} key={tag} variant={"secondary"}>{tag}</Badge>))}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><Store className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p >暂无服务信息</p></div>)}
null</div>
<div className={"flex-1 rounded-lg overflow-hidden"}><MapDisplay ref={__bindRef(mapRef)} center={mapCenter.value} zoom={13} markers={mapMarkers.value} showSearch={false} onMarkerClick={handleMarkerClick} /></div></div>
<Dialog open={drawerVisible.value} onOpenChange={(e) => { drawerVisible.value = e }}><DialogContent className={"max-w-lg max-h-[85vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{selectedService.value?.name}</DialogTitle></DialogHeader>
{selectedService.value ? (<div className={"space-y-6"}><div ><h4 className={"font-medium mb-3 pb-2 border-b"}>基本信息</h4>
<div className={"space-y-3"}><div className={"flex items-center gap-2 text-sm"}><MapPin className={"h-4 w-4 text-primary"} />
 
{selectedService.value?.address}</div>
<div className={"flex items-center gap-2 text-sm"}><Phone className={"h-4 w-4 text-primary"} />
 
{selectedService.value?.phone}</div>
<div className={"flex items-center gap-2 text-sm"}><Clock className={"h-4 w-4 text-primary"} />
 
{selectedService.value?.businessHours}</div></div></div>
<div ><h4 className={"font-medium mb-3 pb-2 border-b"}>服务项目</h4>
<div className={"flex flex-wrap gap-2"}>{(selectedService.value?.serviceItems)?.map((item) => (<Badge key={item}>{item}</Badge>))}</div></div>
<div ><h4 className={"font-medium mb-3 pb-2 border-b"}>设施环境</h4>
<div className={"flex flex-wrap gap-2"}>{(selectedService.value?.facilityImages)?.map((img, index) => (<img className={"w-[100px] h-[100px] rounded object-cover cursor-pointer"} key={index} src={img} onClick={(e) => { previewImage(img) }} />))}</div></div>
<div ><h4 className={"font-medium mb-3 pb-2 border-b"}>用户评价</h4>
<div className={"space-y-3"}>{(selectedService.value?.reviews)?.map((review) => (<div className={"p-3 bg-muted rounded-lg"} key={review.id}><div className={"flex items-center gap-3 mb-2"}><Avatar className={"h-8 w-8"}>{review.userAvatar ? (<img src={review.userAvatar} />) : (<span className={"text-xs"}>{review.userName?.charAt(0)}</span>)}
null</Avatar>
<div ><div className={"text-sm font-medium"}>{review.userName}</div>
<div className={"flex items-center gap-1"}>{(5)?.map((i) => (<Star key={i} className={cn("h-3 w-3", i <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted')} />))}</div></div></div>
<div className={"text-sm text-muted-foreground"}>{review.content}</div>
<div className={"text-xs text-muted-foreground mt-2"}>{review.createTime}</div></div>))}</div></div>
<div className={"flex gap-3 pt-4 border-t"}><Button onClick={navigateToService}><Navigation className={"h-4 w-4 mr-1"} />
 导航前往 </Button>
<Button variant={"outline"} onClick={callService}><Phone className={"h-4 w-4 mr-1"} />
 联系商家 </Button>
{serviceType.value === 'foster' ? (<Button variant={"secondary"} onClick={bookService}><Calendar className={"h-4 w-4 mr-1"} />
 预约寄养 </Button>) : null}</div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
