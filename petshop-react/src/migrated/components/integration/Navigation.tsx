// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/Navigation.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { MapPin, Car, Footprints, Bus, Navigation, Share2 } from '@/migration/compat/icons'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { MapDisplay } from '@/components/integration/MapDisplay'
import { planRoute as planRouteApi } from '@/api/map'
import { defineProps } from '@/migration/compat'


export default function NavigationPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  defaultOrigin?: { lng: number; lat: number; name?: string }
  defaultDestination?: { lng: number; lat: number; name?: string }
}

const props = defineProps<Props>()

const form = ref({
  originName: props.defaultOrigin?.name || '',
  originLng: props.defaultOrigin?.lng,
  originLat: props.defaultOrigin?.lat,
  destinationName: props.defaultDestination?.name || '',
  destinationLng: props.defaultDestination?.lng,
  destinationLat: props.defaultDestination?.lat,
  mode: 'driving'
})

const loading = ref(false)
const routeResult = ref<any>(null)
const locationDialogVisible = ref(false)
const locationDialogTitle = ref('')
const selectingLocation = ref<'origin' | 'destination'>('origin')

const mapCenter = computed(() => ({
  lng: 116.397428,
  lat: 39.90923
}))

const selectOrigin = () => {
  selectingLocation.value = 'origin'
  locationDialogTitle.value = '选择起点'
  locationDialogVisible.value = true
}

const selectDestination = () => {
  selectingLocation.value = 'destination'
  locationDialogTitle.value = '选择终点'
  locationDialogVisible.value = true
}

const handleMapClick = (point: { lng: number; lat: number }) => {
  if (selectingLocation.value === 'origin') {
    form.value.originLng = point.lng
    form.value.originLat = point.lat
    form.value.originName = `${point.lng.toFixed(6)}, ${point.lat.toFixed(6)}`
  } else {
    form.value.destinationLng = point.lng
    form.value.destinationLat = point.lat
    form.value.destinationName = `${point.lng.toFixed(6)}, ${point.lat.toFixed(6)}`
  }
  
  locationDialogVisible.value = false
}

const handlePlaceSelect = (place: any) => {
  if (selectingLocation.value === 'origin') {
    form.value.originLng = place.longitude
    form.value.originLat = place.latitude
    form.value.originName = place.name
  } else {
    form.value.destinationLng = place.longitude
    form.value.destinationLat = place.latitude
    form.value.destinationName = place.name
  }
  
  locationDialogVisible.value = false
}

const planRoute = async () => {
  if (!form.value.originLng || !form.value.originLat) {
    toast.warning('请选择起点')
    return
  }
  
  if (!form.value.destinationLng || !form.value.destinationLat) {
    toast.warning('请选择终点')
    return
  }
  
  loading.value = true
  
  try {
    const result = await planRouteApi({
      originLongitude: form.value.originLng,
      originLatitude: form.value.originLat,
      destinationLongitude: form.value.destinationLng,
      destinationLatitude: form.value.destinationLat,
      mode: form.value.mode
    })
    
    if (result.success) {
      routeResult.value = result
      toast.success('路线规划成功')
    } else {
      toast.error(result.errorMessage || '路线规划失败')
    }
  } catch (error) {
    console.error('路线规划失败:', error)
    toast.error('路线规划失败')
  } finally {
    loading.value = false
  }
}

const startNavigation = () => {
  if (!form.value.destinationLng || !form.value.destinationLat) return
  
  const url = `https://uri.amap.com/navigation?from=${form.value.originLng},${form.value.originLat},${encodeURIComponent(form.value.originName || '起点')}&to=${form.value.destinationLng},${form.value.destinationLat},${encodeURIComponent(form.value.destinationName || '终点')}&mode=${form.value.mode}&policy=1&src=petshop`
  
  window.open(url, '_blank')
}

const shareRoute = () => {
  const shareText = `从${form.value.originName}到${form.value.destinationName}\n距离：${formatDistance(routeResult.value.distance)}\n预计时间：${formatDuration(routeResult.value.duration)}`
  
  if (navigator.share) {
    navigator.share({
      title: '路线分享',
      text: shareText
    }).catch(console.error)
  } else {
    navigator.clipboard.writeText(shareText).then(() => {
      toast.success('路线信息已复制到剪贴板')
    }).catch(() => {
      toast.error('复制失败')
    })
  }
}

const formatDistance = (distance: number) => {
  if (distance < 1000) {
    return `${distance.toFixed(0)}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

const formatDuration = (duration: number) => {
  const minutes = Math.floor(duration / 60)
  if (minutes < 60) {
    return `${minutes}分钟`
  } else {
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return remainingMinutes > 0 ? `${hours}小时${remainingMinutes}分钟` : `${hours}小时`
  }
}

    return { __jsx: () => (
<div className={"vs-fe7nhj"}><div className={"mb-5"}><h3 className={"text-lg font-medium"}>路线导航</h3></div>
<Card className={"mb-5"}><CardContent className={"pt-6"}><div className={"space-y-4"}><div className={"flex items-center gap-4"}><Label className={"w-20"}>起点</Label>
<Input className={"cursor-pointer"} value={form.value?.originName ?? ''} onChange={(e) => { form.value.originName = e.target?.value ?? e }} placeholder={"请选择起点"} readOnly={true} onClick={selectOrigin} vSlotPrefix={() => (<><MapPin className={"h-4 w-4 text-muted-foreground"} /></>)} /></div>
<div className={"flex items-center gap-4"}><Label className={"w-20"}>终点</Label>
<Input className={"cursor-pointer"} value={form.value?.destinationName ?? ''} onChange={(e) => { form.value.destinationName = e.target?.value ?? e }} placeholder={"请选择终点"} readOnly={true} onClick={selectDestination} vSlotPrefix={() => (<><MapPin className={"h-4 w-4 text-muted-foreground"} /></>)} /></div>
<div className={"flex items-center gap-4"}><Label className={"w-20"}>出行方式</Label>
<div className={"flex border rounded-md overflow-hidden"}><Button className={"rounded-none"} variant={form.value?.mode === 'driving' ? 'default' : 'ghost'} onClick={(e) => { form.value.mode = 'driving' }}><Car className={"h-4 w-4 mr-1"} />
 驾车 </Button>
<Button className={"rounded-none border-l"} variant={form.value?.mode === 'walking' ? 'default' : 'ghost'} onClick={(e) => { form.value.mode = 'walking' }}><Footprints className={"h-4 w-4 mr-1"} />
 步行 </Button>
<Button className={"rounded-none border-l"} variant={form.value?.mode === 'transit' ? 'default' : 'ghost'} onClick={(e) => { form.value.mode = 'transit' }}><Bus className={"h-4 w-4 mr-1"} />
 公交 </Button></div></div>
<div className={"flex items-center gap-4"}><Label className={"w-20"} />
<Button disabled={loading.value} onClick={planRoute}><Navigation className={"h-4 w-4 mr-1"} />
 
{loading.value ? '规划中...' : '规划路线'}</Button></div></div></CardContent></Card>
{routeResult.value ? (<Card ><CardContent className={"pt-6"}><div className={"flex gap-10 p-4 bg-muted rounded-lg mb-5"}><div className={"flex flex-col gap-2"}><span className={"text-sm text-muted-foreground"}>总距离</span>
<span className={"text-2xl font-semibold text-primary"}>{formatDistance(routeResult.value?.distance)}</span></div>
<div className={"flex flex-col gap-2"}><span className={"text-sm text-muted-foreground"}>预计时间</span>
<span className={"text-2xl font-semibold text-primary"}>{formatDuration(routeResult.value?.duration)}</span></div></div>
<div className={"mb-5"}><h4 className={"font-medium mb-4"}>路线详情</h4>
<div className={"space-y-4"}>{(routeResult.value?.steps)?.map((step, index) => (<div className={"relative pl-6 pb-4 border-l-2 border-muted last:border-l-0 last:pb-0"} key={index}><div className={"absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full"} />
<div className={"text-xs text-muted-foreground mb-1"}>{formatDuration(step.duration)}</div>
<div className={"text-sm"}>{step.instruction}</div>
<div className={"text-xs text-muted-foreground mt-1 flex gap-3"}>{step.road ? (<span >{step.road}</span>) : null}
{step.distance ? (<span >{formatDistance(step.distance)}</span>) : null}</div></div>))}</div></div>
<div className={"flex gap-3"}><Button onClick={startNavigation}><Navigation className={"h-4 w-4 mr-1"} />
 开始导航 </Button>
<Button variant={"outline"} onClick={shareRoute}><Share2 className={"h-4 w-4 mr-1"} />
 分享路线 </Button></div></CardContent></Card>) : null}
<Dialog open={locationDialogVisible.value} onOpenChange={(e) => { locationDialogVisible.value = e }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{locationDialogTitle.value}</DialogTitle></DialogHeader>
<MapDisplay center={mapCenter.value} zoom={13} showSearch={true} showControls={true} onMapClick={handleMapClick} onPlaceSelect={handlePlaceSelect} /></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
