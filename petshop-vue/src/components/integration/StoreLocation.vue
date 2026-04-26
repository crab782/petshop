<template>
  <div class="store-location">
    <div class="store-info" v-if="store">
      <div class="store-header">
        <img v-if="store.logo" :src="store.logo" :alt="store.name" class="store-logo" />
        <div class="store-details">
          <h3>{{ store.name }}</h3>
          <p class="store-address">
            <el-icon><Location /></el-icon>
            {{ store.address }}
          </p>
          <p v-if="store.phone" class="store-phone">
            <el-icon><Phone /></el-icon>
            {{ store.phone }}
          </p>
        </div>
      </div>
      
      <div class="store-actions">
        <el-button type="primary" @click="navigateToStore">
          <el-icon><Position /></el-icon>
          导航到店
        </el-button>
        <el-button @click="copyAddress">
          <el-icon><DocumentCopy /></el-icon>
          复制地址
        </el-button>
        <el-button v-if="store.phone" @click="callStore">
          <el-icon><Phone /></el-icon>
          拨打电话
        </el-button>
      </div>
    </div>
    
    <MapDisplay
      ref="mapRef"
      :center="mapCenter"
      :zoom="16"
      :markers="markers"
      :show-search="false"
      :show-info="false"
      @marker-click="handleMarkerClick"
    />
    
    <div v-if="showNearby" class="nearby-section">
      <el-divider>周边设施</el-divider>
      
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="停车场" name="parking" />
        <el-tab-pane label="公交站" name="bus_station" />
        <el-tab-pane label="地铁站" name="subway_station" />
        <el-tab-pane label="宠物医院" name="pet_hospital" />
        <el-tab-pane label="宠物店" name="pet_store" />
      </el-tabs>
      
      <div v-if="nearbyLoading" class="nearby-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="nearbyPlaces.length > 0" class="nearby-list">
        <div 
          v-for="place in nearbyPlaces" 
          :key="place.id"
          class="nearby-item"
          @click="showPlaceOnMap(place)"
        >
          <div class="place-icon">
            <el-icon><Location /></el-icon>
          </div>
          <div class="place-info">
            <div class="place-name">{{ place.name }}</div>
            <div class="place-address">{{ place.address }}</div>
            <div class="place-distance">{{ formatDistance(place.distance) }}</div>
          </div>
        </div>
      </div>
      
      <el-empty v-else description="暂无周边信息" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import MapDisplay from './MapDisplay.vue'
import { searchPlaces } from '@/api/map'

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
    ElMessage.success('地址已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}

const callStore = () => {
  if (props.store.phone) {
    window.location.href = `tel:${props.store.phone}`
  }
}

const handleTabChange = async (tab: string) => {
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
    ElMessage.error('获取周边信息失败')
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
</script>

<style scoped lang="scss">
.store-location {
  .store-info {
    padding: 16px;
    background: white;
    border-radius: 8px;
    margin-bottom: 16px;
    
    .store-header {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
      
      .store-logo {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        object-fit: cover;
      }
      
      .store-details {
        flex: 1;
        
        h3 {
          margin: 0 0 8px 0;
          font-size: 18px;
          color: #333;
        }
        
        p {
          margin: 4px 0;
          font-size: 14px;
          color: #666;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
    }
    
    .store-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
  }
  
  .nearby-section {
    margin-top: 16px;
    padding: 16px;
    background: white;
    border-radius: 8px;
    
    .nearby-loading {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 40px;
      color: #999;
    }
    
    .nearby-list {
      .nearby-item {
        display: flex;
        gap: 12px;
        padding: 12px;
        border-bottom: 1px solid #f0f0f0;
        cursor: pointer;
        transition: background-color 0.3s;
        
        &:hover {
          background-color: #f5f5f5;
        }
        
        &:last-child {
          border-bottom: none;
        }
        
        .place-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #409eff;
        }
        
        .place-info {
          flex: 1;
          
          .place-name {
            font-size: 14px;
            font-weight: 500;
            color: #333;
            margin-bottom: 4px;
          }
          
          .place-address {
            font-size: 12px;
            color: #999;
            margin-bottom: 2px;
          }
          
          .place-distance {
            font-size: 12px;
            color: #409eff;
          }
        }
      }
    }
  }
}
</style>
