<template>
  <div class="relative w-full">
    <div ref="mapContainer" class="w-full rounded-lg overflow-hidden" :style="{ height: mapHeight }"></div>
    
    <div v-if="showControls" class="absolute top-2.5 right-2.5 z-10 bg-white p-2 rounded shadow-lg">
      <div class="flex border rounded overflow-hidden">
        <Button
          v-for="provider in providers" 
          :key="provider.value"
          :variant="currentProvider === provider.value ? 'default' : 'ghost'"
          size="sm"
          class="rounded-none"
          @click="switchProvider(provider.value)"
        >
          {{ provider.label }}
        </Button>
      </div>
      
      <div class="flex border rounded overflow-hidden mt-2">
        <Button size="sm" variant="ghost" class="rounded-none" @click="zoomIn">
          <ZoomIn class="h-4 w-4" />
        </Button>
        <Button size="sm" variant="ghost" class="rounded-none border-l" @click="zoomOut">
          <ZoomOut class="h-4 w-4" />
        </Button>
        <Button size="sm" variant="ghost" class="rounded-none border-l" @click="resetCenter">
          重置
        </Button>
      </div>
    </div>
    
    <div v-if="showSearch" class="absolute top-2.5 left-2.5 z-10 w-72 bg-white p-2 rounded shadow-lg">
      <div class="flex gap-2">
        <Input
          v-model="searchKeyword"
          placeholder="搜索地点"
          @keyup.enter="handleSearch"
        />
        <Button size="sm" @click="handleSearch">
          <Search class="h-4 w-4" />
        </Button>
      </div>
      
      <div v-if="searchResults.length > 0" class="mt-2 max-h-72 overflow-y-auto">
        <div 
          v-for="result in searchResults" 
          :key="result.id"
          class="p-2 cursor-pointer border-b last:border-b-0 hover:bg-muted transition-colors"
          @click="selectSearchResult(result)"
        >
          <div class="font-medium">{{ result.name }}</div>
          <div class="text-xs text-muted-foreground mt-1">{{ result.address }}</div>
        </div>
      </div>
    </div>
    
    <div v-if="showInfo && selectedPlace" class="absolute bottom-2.5 left-2.5 z-10 w-72 bg-white p-3 rounded shadow-lg">
      <div class="flex justify-between items-center mb-2">
        <h4 class="font-medium">{{ selectedPlace.name }}</h4>
        <Button size="sm" variant="ghost" @click="selectedPlace = null">
          <X class="h-4 w-4" />
        </Button>
      </div>
      <div class="text-sm text-muted-foreground">
        <p class="mb-1"><strong>地址：</strong>{{ selectedPlace.address }}</p>
        <p v-if="selectedPlace.distance" class="mb-1">
          <strong>距离：</strong>{{ formatDistance(selectedPlace.distance) }}
        </p>
        <p v-if="selectedPlace.tel">
          <strong>电话：</strong>{{ selectedPlace.tel }}
        </p>
      </div>
      <div class="mt-3">
        <Button size="sm" @click="navigateTo(selectedPlace)">导航</Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { toast } from 'sonner'
import { ZoomIn, ZoomOut, Search, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PlaceResult } from '@/api/map'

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
  
  mapInstance.addEventListener('click', (e: any) => {
    emit('map-click', { lng: e.point.lng, lat: e.point.lat })
  })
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
      
      markerInstance.on('click', () => {
        emit('marker-click', marker)
      })
      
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
      
      markerInstance.addEventListener('click', () => {
        emit('marker-click', marker)
      })
      
      mapInstance.addOverlay(markerInstance)
      markersLayer.push(markerInstance)
    })
  }
}

const clearMarkers = () => {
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
  if (mapInstance) {
    if (currentProvider.value === 'amap') {
      mapInstance.destroy()
    }
    mapInstance = null
  }
})

defineExpose({
  mapInstance,
  addMarkers,
  clearMarkers,
  zoomIn,
  zoomOut,
  resetCenter
})
</script>
