<template>
  <div class="map-display">
    <div ref="mapContainer" class="map-container" :style="{ height: mapHeight }"></div>
    
    <div v-if="showControls" class="map-controls">
      <el-button-group>
        <el-button 
          v-for="provider in providers" 
          :key="provider.value"
          :type="currentProvider === provider.value ? 'primary' : ''"
          size="small"
          @click="switchProvider(provider.value)"
        >
          {{ provider.label }}
        </el-button>
      </el-button-group>
      
      <el-button-group style="margin-left: 10px;">
        <el-button size="small" icon="ZoomIn" @click="zoomIn" />
        <el-button size="small" icon="ZoomOut" @click="zoomOut" />
        <el-button size="small" @click="resetCenter">重置</el-button>
      </el-button-group>
    </div>
    
    <div v-if="showSearch" class="map-search">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索地点"
        prefix-icon="Search"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #append>
          <el-button icon="Search" @click="handleSearch" />
        </template>
      </el-input>
      
      <div v-if="searchResults.length > 0" class="search-results">
        <div 
          v-for="result in searchResults" 
          :key="result.id"
          class="search-result-item"
          @click="selectSearchResult(result)"
        >
          <div class="result-name">{{ result.name }}</div>
          <div class="result-address">{{ result.address }}</div>
        </div>
      </div>
    </div>
    
    <div v-if="showInfo && selectedPlace" class="map-info">
      <div class="info-header">
        <h4>{{ selectedPlace.name }}</h4>
        <el-button size="small" text @click="selectedPlace = null">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      <div class="info-content">
        <p><strong>地址：</strong>{{ selectedPlace.address }}</p>
        <p v-if="selectedPlace.distance">
          <strong>距离：</strong>{{ formatDistance(selectedPlace.distance) }}
        </p>
        <p v-if="selectedPlace.tel">
          <strong>电话：</strong>{{ selectedPlace.tel }}
        </p>
      </div>
      <div class="info-actions">
        <el-button type="primary" size="small" @click="navigateTo(selectedPlace)">
          导航
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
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
    ElMessage.error('地图加载失败')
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
    ElMessage.error('搜索失败')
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

<style scoped lang="scss">
.map-display {
  position: relative;
  width: 100%;
  
  .map-container {
    width: 100%;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .map-controls {
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 10;
    background: white;
    padding: 8px;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
  
  .map-search {
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 10;
    width: 300px;
    background: white;
    padding: 8px;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    
    .search-results {
      margin-top: 8px;
      max-height: 300px;
      overflow-y: auto;
      
      .search-result-item {
        padding: 8px;
        cursor: pointer;
        border-bottom: 1px solid #f0f0f0;
        
        &:hover {
          background-color: #f5f5f5;
        }
        
        .result-name {
          font-weight: 500;
          color: #333;
        }
        
        .result-address {
          font-size: 12px;
          color: #999;
          margin-top: 4px;
        }
      }
    }
  }
  
  .map-info {
    position: absolute;
    bottom: 10px;
    left: 10px;
    z-index: 10;
    width: 300px;
    background: white;
    padding: 12px;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    
    .info-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      
      h4 {
        margin: 0;
        font-size: 16px;
        color: #333;
      }
    }
    
    .info-content {
      p {
        margin: 4px 0;
        font-size: 14px;
        color: #666;
        
        strong {
          color: #333;
        }
      }
    }
    
    .info-actions {
      margin-top: 12px;
      display: flex;
      gap: 8px;
    }
  }
}
</style>
