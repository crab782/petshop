// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/MapDisplay.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { ref, onMounted, onBeforeUnmount, watch } from '@/migration/compat'
import { toast } from 'sonner'
import { ZoomIn, ZoomOut, Search, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PlaceResult } from '@/api/map'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
const mapHeight: any = undefined



export const MapDisplay = MapDisplayPage
export default React.forwardRef(function MapDisplayPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface Props {
  center?: { lng: number; lat: number }
  zoom?: number
  mapHeight?: string
  showControls?: boolean
  showSearch?: boolean
  showInfo?: boolean
  markers?: Array<{
    id: string
    name: string
    lng: number
    lat: number
    icon?: string
    data?: any
  }>
  provider?: 'amap' | 'baidu'
}

const props = withDefaults(defineProps<Props>(), {
  center: () => ({ lng: 116.397428, lat: 39.90923 }),
  zoom: 13,
  mapHeight: '400px',
  showControls: true,
  showSearch: false,
  showInfo: true,
  markers: () => [],
  provider: 'amap'
})

const emit = defineEmits<{
  (e: 'map-click', point: { lng: number; lat: number }): void
  (e: 'marker-click', marker: any): void
  (e: 'place-select', place: PlaceResult): void
  (e: 'provider-change', provider: string): void
}>()

const mapContainer = ref<HTMLElement>()
const searchKeyword = ref('')
const searchResults = ref<PlaceResult[]>([])
const selectedPlace = ref<PlaceResult | null>(null)
const currentProvider = ref(props.provider)

const providers = [
  { label: '高德地图', value: 'amap' },
  { label: '百度地图', value: 'baidu' }
]

let mapInstance: any = null
let markersLayer: any = null
let mapClickCleanup: (() => void) | null = null
let markerCleanups: Array<() => void> = []

const initMap = async () => {
  try {
    if (currentProvider.value === 'amap') {
      await initAMap()
    } else {
      await initBaiduMap()
    }
    
    addMarkers()
  } catch (error) {
    console.error('地图初始化失败:', error)
    toast.error('地图加载失败')
  }
}

const initAMap = () => {
  return new Promise((resolve, reject) => {
    if ((window as any).AMap) {
      createAMapInstance()
      resolve(true)
    } else {
      const script = document.createElement('script')
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${import.meta.env.VITE_AMAP_KEY}`
      script.onload = () => {
        createAMapInstance()
        resolve(true)
      }
      script.onerror = reject
      document.head.appendChild(script)
    }
  })
}

const createAMapInstance = () => {
  const AMap = (window as any).AMap
  mapInstance = new AMap.Map(mapContainer.value, {
    zoom: props.zoom,
    center: [props.center.lng, props.center.lat]
  })
  
  mapInstance.on('click', (e: any) => {
    emit('map-click', { lng: e.lnglat.lng, lat: e.lnglat.lat })
  })
}

const initBaiduMap = () => {
  return new Promise((resolve, reject) => {
    if ((window as any).BMap) {
      createBaiduMapInstance()
      resolve(true)
    } else {
      const script = document.createElement('script')
      script.src = `https://api.map.baidu.com/api?v=3.0&ak=${import.meta.env.VITE_BAIDU_AK}`
      script.onload = () => {
        createBaiduMapInstance()
        resolve(true)
      }
      script.onerror = reject
      document.head.appendChild(script)
    }
  })
}

const createBaiduMapInstance = () => {
  const BMap = (window as any).BMap
  mapInstance = new BMap.Map(mapContainer.value)
  mapInstance.centerAndZoom(
    new BMap.Point(props.center.lng, props.center.lat),
    props.zoom
  )
  mapInstance.enableScrollWheelZoom()
  
  const handleMapClick = (e: any) => {
    emit('map-click', { lng: e.point.lng, lat: e.point.lat })
  }
  mapInstance.addEventListener('click', handleMapClick)
  mapClickCleanup = () => mapInstance?.removeEventListener('click', handleMapClick)
}

const addMarkers = () => {
  if (!mapInstance || !props.markers.length) return
  
  clearMarkers()
  
  if (currentProvider.value === 'amap') {
    const AMap = (window as any).AMap
    markersLayer = new AMap.OverlayGroup()
    
    props.markers.forEach(marker => {
      const markerInstance = new AMap.Marker({
        position: [marker.lng, marker.lat],
        title: marker.name,
        icon: marker.icon
      })
      
      const handleMarkerClick = () => {
        emit('marker-click', marker)
      }
      markerInstance.on('click', handleMarkerClick)
      markerCleanups.push(() => markerInstance.off('click', handleMarkerClick))

      markersLayer.addOverlay(markerInstance)
    })
    
    mapInstance.add(markersLayer)
  } else {
    const BMap = (window as any).BMap
    markersLayer = []
    
    props.markers.forEach(marker => {
      const point = new BMap.Point(marker.lng, marker.lat)
      const markerInstance = new BMap.Marker(point)
      
      if (marker.icon) {
        const icon = new BMap.Icon(marker.icon, new BMap.Size(32, 32))
        markerInstance.setIcon(icon)
      }
      
      const handleMarkerClick = () => {
        emit('marker-click', marker)
      }
      markerInstance.addEventListener('click', handleMarkerClick)
      markerCleanups.push(() => markerInstance.removeEventListener('click', handleMarkerClick))

      mapInstance.addOverlay(markerInstance)
      markersLayer.push(markerInstance)
    })
  }
}

const clearMarkers = () => {
  markerCleanups.forEach((cleanup) => cleanup())
  markerCleanups = []
  if (!mapInstance) return
  
  if (currentProvider.value === 'amap' && markersLayer) {
    mapInstance.remove(markersLayer)
    markersLayer = null
  } else if (currentProvider.value === 'baidu' && markersLayer) {
    markersLayer.forEach((marker: any) => {
      mapInstance.removeOverlay(marker)
    })
    markersLayer = []
  }
}

const switchProvider = (provider: string) => {
  currentProvider.value = provider as any
  emit('provider-change', provider)
  
  if (mapInstance) {
    if (currentProvider.value === 'amap') {
      mapInstance.destroy()
    }
    mapInstance = null
    initMap()
  }
}

const zoomIn = () => {
  if (!mapInstance) return
  
  if (currentProvider.value === 'amap') {
    mapInstance.zoomIn()
  } else {
    mapInstance.zoomIn()
  }
}

const zoomOut = () => {
  if (!mapInstance) return
  
  if (currentProvider.value === 'amap') {
    mapInstance.zoomOut()
  } else {
    mapInstance.zoomOut()
  }
}

const resetCenter = () => {
  if (!mapInstance) return
  
  if (currentProvider.value === 'amap') {
    mapInstance.setCenter([props.center.lng, props.center.lat])
    mapInstance.setZoom(props.zoom)
  } else {
    const BMap = (window as any).BMap
    mapInstance.centerAndZoom(
      new BMap.Point(props.center.lng, props.center.lat),
      props.zoom
    )
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) return
  
  try {
    const { searchPlaces } = await import('@/api/map')
    const results = await searchPlaces({
      keywords: searchKeyword.value,
      longitude: props.center.lng,
      latitude: props.center.lat,
      radius: 5000
    })
    
    searchResults.value = results
  } catch (error) {
    console.error('搜索失败:', error)
    toast.error('搜索失败')
  }
}

const selectSearchResult = (result: PlaceResult) => {
  selectedPlace.value = result
  searchResults.value = []
  
  if (mapInstance) {
    if (currentProvider.value === 'amap') {
      mapInstance.setCenter([result.longitude, result.latitude])
      mapInstance.setZoom(16)
    } else {
      const BMap = (window as any).BMap
      mapInstance.centerAndZoom(
        new BMap.Point(result.longitude, result.latitude),
        16
      )
    }
  }
  
  emit('place-select', result)
}

const navigateTo = (place: PlaceResult) => {
  const url = getNavigationUrl(place.longitude, place.latitude)
  window.open(url, '_blank')
}

const getNavigationUrl = (destLng: number, destLat: number) => {
  if (currentProvider.value === 'amap') {
    return `https://uri.amap.com/marker?position=${destLng},${destLat}&name=${selectedPlace.value?.name || '目的地'}`
  } else {
    return `http://api.map.baidu.com/marker?location=${destLat},${destLng}&title=${selectedPlace.value?.name || '目的地'}&output=html`
  }
}

const formatDistance = (distance: number) => {
  if (distance < 1000) {
    return `${distance.toFixed(0)}米`
  } else {
    return `${(distance / 1000).toFixed(1)}公里`
  }
}

watch(() => props.markers, () => {
  addMarkers()
}, { deep: true })

watch(() => props.center, () => {
  resetCenter()
}, { deep: true })

onMounted(() => {
  initMap()
})

onBeforeUnmount(() => {
  markerCleanups.forEach((cleanup) => cleanup())
  markerCleanups = []
  mapClickCleanup?.()
  mapClickCleanup = null
  if (mapInstance) {
    if (currentProvider.value === 'amap') {
      mapInstance.destroy()
    }
    mapInstance = null
  }
})

defineExpose({ get mapInstance() { return mapInstance }, get addMarkers() { return addMarkers }, get clearMarkers() { return clearMarkers }, get zoomIn() { return zoomIn }, get zoomOut() { return zoomOut }, get resetCenter() { return resetCenter } })

    return { __jsx: () => (
<div className={"vs-v9uuq3 relative w-full"}><div ref={__bindRef(mapContainer)} className={"w-full rounded-lg overflow-hidden"} style={[{ height: mapHeight }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"absolute top-2.5 right-2.5 z-10 bg-white p-2 rounded shadow-lg"}><div className={"flex border rounded overflow-hidden"}>{(providers)?.map((provider) => (<Button className={"rounded-none"} key={provider.value} variant={currentProvider.value === provider.value ? 'default' : 'ghost'} size={"sm"} onClick={(e) => { switchProvider(provider.value) }}>{provider.label}</Button>))}</div>
<div className={"flex border rounded overflow-hidden mt-2"}><Button className={"rounded-none"} size={"sm"} variant={"ghost"} onClick={zoomIn}><ZoomIn className={"h-4 w-4"} /></Button>
<Button className={"rounded-none border-l"} size={"sm"} variant={"ghost"} onClick={zoomOut}><ZoomOut className={"h-4 w-4"} /></Button>
<Button className={"rounded-none border-l"} size={"sm"} variant={"ghost"} onClick={resetCenter}> 重置 </Button></div></div>
<div className={"absolute top-2.5 left-2.5 z-10 w-72 bg-white p-2 rounded shadow-lg"}><div className={"flex gap-2"}><Input placeholder={"搜索地点"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Button size={"sm"} onClick={handleSearch}><Search className={"h-4 w-4"} /></Button></div>
<div className={"mt-2 max-h-72 overflow-y-auto"}>{(searchResults.value)?.map((result) => (<div className={"p-2 cursor-pointer border-b last:border-b-0 hover:bg-muted transition-colors"} key={result.id} onClick={(e) => { selectSearchResult(result) }}><div className={"font-medium"}>{result.name}</div>
<div className={"text-xs text-muted-foreground mt-1"}>{result.address}</div></div>))}</div></div>
<div className={"absolute bottom-2.5 left-2.5 z-10 w-72 bg-white p-3 rounded shadow-lg"}><div className={"flex justify-between items-center mb-2"}><h4 className={"font-medium"}>{selectedPlace.value?.name}</h4>
<Button size={"sm"} variant={"ghost"} onClick={(e) => { selectedPlace.value = null }}><X className={"h-4 w-4"} /></Button></div>
<div className={"text-sm text-muted-foreground"}><p className={"mb-1"}><strong >地址：</strong>
{selectedPlace.value?.address}</p>
<p className={"mb-1"}><strong >距离：</strong>
{formatDistance(selectedPlace.value?.distance)}</p>
<p ><strong >电话：</strong>
{selectedPlace.value?.tel}</p></div>
<div className={"mt-3"}><Button size={"sm"} onClick={(e) => { navigateTo(selectedPlace.value) }}>导航</Button></div></div></div>
    ) }
  })
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
