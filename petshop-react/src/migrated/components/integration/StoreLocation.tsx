// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/StoreLocation.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { MapPin, Phone, Navigation, Copy, Loader2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { MapDisplay } from '@/components/integration/MapDisplay'
import { searchPlaces } from '@/api/map'
import { withDefaults, defineProps } from '@/migration/compat'
const store: any = undefined
const showNearby: any = undefined



export const StoreLocation = StoreLocationPage
export default function StoreLocationPage() {
  const __vm = useCompatSetup(() => {
interface Store {
  id: string
  name: string
  address: string
  longitude: number
  latitude: number
  logo?: string
  phone?: string
}

interface Props {
  store: Store
  showNearby?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showNearby: true
})

const nearbyTabs = [
  { name: 'parking', label: '停车场' },
  { name: 'bus_station', label: '公交站' },
  { name: 'subway_station', label: '地铁站' },
  { name: 'pet_hospital', label: '宠物医院' },
  { name: 'pet_store', label: '宠物店' }
]

const mapRef = ref()
const activeTab = ref('parking')
const nearbyPlaces = ref<any[]>([])
const nearbyLoading = ref(false)

const mapCenter = computed(() => ({
  lng: props.store.longitude,
  lat: props.store.latitude
}))

const markers = computed(() => [{
  id: props.store.id,
  name: props.store.name,
  lng: props.store.longitude,
  lat: props.store.latitude,
  icon: props.store.logo
}])

const handleMarkerClick = (marker: any) => {
  console.log('点击标记:', marker)
}

const navigateToStore = () => {
  const url = `https://uri.amap.com/marker?position=${props.store.longitude},${props.store.latitude}&name=${encodeURIComponent(props.store.name)}`
  window.open(url, '_blank')
}

const copyAddress = () => {
  navigator.clipboard.writeText(props.store.address).then(() => {
    toast.success('地址已复制到剪贴板')
  }).catch(() => {
    toast.error('复制失败')
  })
}

const callStore = () => {
  if (props.store.phone) {
    window.location.href = `tel:${props.store.phone}`
  }
}

const handleTabChange = async (tab: string) => {
  activeTab.value = tab
  if (!props.showNearby) return
  
  nearbyLoading.value = true
  
  try {
    const results = await searchPlaces({
      keywords: getKeywordsByType(tab),
      longitude: props.store.longitude,
      latitude: props.store.latitude,
      radius: 1000,
      pageSize: 10
    })
    
    nearbyPlaces.value = results
  } catch (error) {
    console.error('获取周边信息失败:', error)
    toast.error('获取周边信息失败')
    nearbyPlaces.value = []
  } finally {
    nearbyLoading.value = false
  }
}

const getKeywordsByType = (type: string) => {
  const keywordsMap: Record<string, string> = {
    parking: '停车场',
    bus_station: '公交站',
    subway_station: '地铁站',
    pet_hospital: '宠物医院',
    pet_store: '宠物店'
  }
  
  return keywordsMap[type] || type
}

const showPlaceOnMap = (place: any) => {
  if (mapRef.value && mapRef.value.mapInstance) {
    const map = mapRef.value.mapInstance
    
    if (map.setCenter) {
      map.setCenter([place.longitude, place.latitude])
    }
  }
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
  if (props.showNearby) {
    handleTabChange(activeTab.value)
  }
})

    return { __jsx: () => (
<div className={"vs-ucm54x"}>{store ? (<div className={"p-4 bg-white rounded-lg mb-4"}><div className={"flex gap-4 mb-4"}>{store.logo ? (<img className={"w-20 h-20 rounded-lg object-cover"} src={store.logo} alt={store.name} />) : null}
<div className={"flex-1"}><h3 className={"text-lg font-medium mb-1"}>{store.name}</h3>
<p className={"text-sm text-muted-foreground flex items-center gap-1"}><MapPin className={"h-4 w-4"} />
 
{store.address}</p>
{store.phone ? (<p className={"text-sm text-muted-foreground flex items-center gap-1 mt-1"}><Phone className={"h-4 w-4"} />
 
{store.phone}</p>) : null}</div></div>
<div className={"flex gap-2 flex-wrap"}><Button onClick={navigateToStore}><Navigation className={"h-4 w-4 mr-1"} />
 导航到店 </Button>
<Button variant={"outline"} onClick={copyAddress}><Copy className={"h-4 w-4 mr-1"} />
 复制地址 </Button>
{store.phone ? (<Button variant={"outline"} onClick={callStore}><Phone className={"h-4 w-4 mr-1"} />
 拨打电话 </Button>) : null}</div></div>) : null}
<MapDisplay ref={__bindRef(mapRef)} center={mapCenter.value} zoom={16} markers={markers.value} showSearch={false} showInfo={false} onMarkerClick={handleMarkerClick} />
{showNearby ? (<div className={"mt-4 p-4 bg-white rounded-lg"}><div className={"border-b pb-3 mb-4"}><h4 className={"font-medium text-center text-muted-foreground"}>周边设施</h4></div>
<div className={"flex border-b mb-4"}>{(nearbyTabs)?.map((tab) => (<button key={tab.name} onClick={(e) => { handleTabChange(tab.name) }} className={cn("", [
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab.value === tab.name
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          ])}>{tab.label}</button>))}</div>
{nearbyLoading.value ? (<div className={"flex items-center justify-center gap-2 py-10 text-muted-foreground"}><Loader2 className={"h-5 w-5 animate-spin"} />
<span >加载中...</span></div>) : ((nearbyPlaces.value?.length > 0 ? (<div className={"space-y-0"}>{(nearbyPlaces.value)?.map((place) => (<div className={"flex gap-3 p-3 border-b last:border-b-0 cursor-pointer hover:bg-muted transition-colors"} key={place.id} onClick={(e) => { showPlaceOnMap(place) }}><div className={"w-10 h-10 rounded-full bg-muted flex items-center justify-center text-primary"}><MapPin className={"h-5 w-5"} /></div>
<div className={"flex-1"}><div className={"font-medium"}>{place.name}</div>
<div className={"text-xs text-muted-foreground"}>{place.address}</div>
<div className={"text-xs text-primary mt-1"}>{formatDistance(place.distance)}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-10 text-muted-foreground"}><MapPin className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p >暂无周边信息</p></div>)))}
{nearbyPlaces.value?.length > 0 ? (<div className={"space-y-0"}>{(nearbyPlaces.value)?.map((place) => (<div className={"flex gap-3 p-3 border-b last:border-b-0 cursor-pointer hover:bg-muted transition-colors"} key={place.id} onClick={(e) => { showPlaceOnMap(place) }}><div className={"w-10 h-10 rounded-full bg-muted flex items-center justify-center text-primary"}><MapPin className={"h-5 w-5"} /></div>
<div className={"flex-1"}><div className={"font-medium"}>{place.name}</div>
<div className={"text-xs text-muted-foreground"}>{place.address}</div>
<div className={"text-xs text-primary mt-1"}>{formatDistance(place.distance)}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-10 text-muted-foreground"}><MapPin className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p >暂无周边信息</p></div>)}
null</div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
