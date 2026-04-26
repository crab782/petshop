<template>
  <div class="walking-route">
    <div class="route-header">
      <h3>遛宠路线规划</h3>
      <p class="subtitle">为您的宠物规划最佳的散步路线</p>
    </div>
    
    <div class="route-config">
      <el-form :model="config" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="起始位置">
              <el-input 
                v-model="config.startLocation" 
                placeholder="点击地图选择起点"
                readonly
                @click="selectStartLocation"
              >
                <template #prefix>
                  <el-icon><Location /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="路线时长">
              <el-slider
                v-model="config.duration"
                :min="15"
                :max="120"
                :step="15"
                :marks="durationMarks"
                show-stops
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="宠物类型">
              <el-select v-model="config.petType" placeholder="请选择">
                <el-option label="小型犬" value="small" />
                <el-option label="中型犬" value="medium" />
                <el-option label="大型犬" value="large" />
                <el-option label="猫" value="cat" />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="路线偏好">
              <el-checkbox-group v-model="config.preferences">
                <el-checkbox value="park">公园</el-checkbox>
                <el-checkbox value="green">绿地</el-checkbox>
                <el-checkbox value="water">水边</el-checkbox>
                <el-checkbox value="safe">安全路线</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item>
          <el-button type="primary" @click="generateRoute" :loading="loading">
            <el-icon><Position /></el-icon>
            生成路线
          </el-button>
          <el-button @click="resetConfig">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <div class="route-map">
      <MapDisplay
        ref="mapRef"
        :center="mapCenter"
        :zoom="14"
        :markers="routeMarkers"
        :show-search="false"
        :show-controls="true"
        @map-click="handleMapClick"
      />
    </div>
    
    <div v-if="routeInfo" class="route-info">
      <div class="info-header">
        <h4>路线详情</h4>
        <el-tag type="success">推荐路线</el-tag>
      </div>
      
      <div class="info-stats">
        <div class="stat-item">
          <el-icon><Location /></el-icon>
          <div class="stat-content">
            <div class="stat-label">总距离</div>
            <div class="stat-value">{{ formatDistance(routeInfo.distance) }}</div>
          </div>
        </div>
        
        <div class="stat-item">
          <el-icon><Timer /></el-icon>
          <div class="stat-content">
            <div class="stat-label">预计时长</div>
            <div class="stat-value">{{ formatDuration(routeInfo.duration) }}</div>
          </div>
        </div>
        
        <div class="stat-item">
          <el-icon><Sunny /></el-icon>
          <div class="stat-content">
            <div class="stat-label">消耗热量</div>
            <div class="stat-value">{{ routeInfo.calories }} 卡</div>
          </div>
        </div>
      </div>
      
      <div class="route-highlights">
        <h5>路线亮点</h5>
        <el-tag 
          v-for="highlight in routeInfo.highlights" 
          :key="highlight"
          style="margin-right: 8px; margin-bottom: 8px;"
        >
          {{ highlight }}
        </el-tag>
      </div>
      
      <div class="route-waypoints">
        <h5>途经点</h5>
        <el-timeline>
          <el-timeline-item
            v-for="(waypoint, index) in routeInfo.waypoints"
            :key="index"
            :type="index === 0 ? 'primary' : 'info'"
          >
            <div class="waypoint-info">
              <div class="waypoint-name">{{ waypoint.name }}</div>
              <div class="waypoint-desc">{{ waypoint.description }}</div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
      
      <div class="route-actions">
        <el-button type="primary" @click="startNavigation">
          <el-icon><Position /></el-icon>
          开始导航
        </el-button>
        <el-button @click="saveRoute">
          <el-icon><Star /></el-icon>
          收藏路线
        </el-button>
        <el-button @click="shareRoute">
          <el-icon><Share /></el-icon>
          分享路线
        </el-button>
      </div>
    </div>
    
    <el-dialog
      v-model="locationDialogVisible"
      title="选择起始位置"
      width="600px"
    >
      <MapDisplay
        :center="mapCenter"
        :zoom="14"
        :show-search="true"
        @map-click="handleLocationSelect"
        @place-select="handlePlaceSelect"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import MapDisplay from './MapDisplay.vue'
import { searchPlaces, planRoute } from '@/api/map'

const config = ref({
  startLocation: '',
  startLng: 0,
  startLat: 0,
  duration: 30,
  petType: 'medium',
  preferences: ['park', 'safe']
})

const loading = ref(false)
const routeInfo = ref<any>(null)
const routeMarkers = ref<any[]>([])
const locationDialogVisible = ref(false)
const mapRef = ref()

const mapCenter = computed(() => ({
  lng: config.value.startLng || 116.397428,
  lat: config.value.startLat || 39.90923
}))

const durationMarks = {
  15: '15分钟',
  30: '30分钟',
  60: '1小时',
  90: '1.5小时',
  120: '2小时'
}

const selectStartLocation = () => {
  locationDialogVisible.value = true
}

const handleMapClick = (point: { lng: number; lat: number }) => {
  if (!config.value.startLng) {
    config.value.startLng = point.lng
    config.value.startLat = point.lat
    config.value.startLocation = `${point.lng.toFixed(6)}, ${point.lat.toFixed(6)}`
  }
}

const handleLocationSelect = (point: { lng: number; lat: number }) => {
  config.value.startLng = point.lng
  config.value.startLat = point.lat
  config.value.startLocation = `${point.lng.toFixed(6)}, ${point.lat.toFixed(6)}`
  locationDialogVisible.value = false
}

const handlePlaceSelect = (place: any) => {
  config.value.startLng = place.longitude
  config.value.startLat = place.latitude
  config.value.startLocation = place.name
  locationDialogVisible.value = false
}

const generateRoute = async () => {
  if (!config.value.startLng || !config.value.startLat) {
    ElMessage.warning('请选择起始位置')
    return
  }
  
  loading.value = true
  
  try {
    const keywords = config.value.preferences.map(p => {
      const map: Record<string, string> = {
        park: '公园',
        green: '绿地',
        water: '湖边',
        safe: '步行道'
      }
      return map[p] || p
    }).join(' ')
    
    const places = await searchPlaces({
      keywords,
      longitude: config.value.startLng,
      latitude: config.value.startLat,
      radius: 2000,
      pageSize: 5
    })
    
    if (places.length === 0) {
      ElMessage.warning('未找到合适的路线点')
      loading.value = false
      return
    }
    
    const waypoints = places.slice(0, 3)
    
    let totalDistance = 0
    let totalDuration = 0
    const routeWaypoints = []
    
    const startWaypoint = {
      name: '起点',
      description: config.value.startLocation,
      longitude: config.value.startLng,
      latitude: config.value.startLat
    }
    routeWaypoints.push(startWaypoint)
    
    for (const place of waypoints) {
      routeWaypoints.push({
        name: place.name,
        description: place.address,
        longitude: place.longitude,
        latitude: place.latitude
      })
      
      const lastPoint = routeWaypoints[routeWaypoints.length - 2]
      const distance = calculateDistance(
        lastPoint.longitude,
        lastPoint.latitude,
        place.longitude,
        place.latitude
      )
      totalDistance += distance
      totalDuration += distance / 1.2
    }
    
    const endWaypoint = {
      name: '终点',
      description: config.value.startLocation,
      longitude: config.value.startLng,
      latitude: config.value.startLat
    }
    routeWaypoints.push(endWaypoint)
    
    const lastWaypoint = routeWaypoints[routeWaypoints.length - 2]
    const returnDistance = calculateDistance(
      lastWaypoint.longitude,
      lastWaypoint.latitude,
      config.value.startLng,
      config.value.startLat
    )
    totalDistance += returnDistance
    totalDuration += returnDistance / 1.2
    
    routeMarkers.value = routeWaypoints.map((wp, index) => ({
      id: `waypoint-${index}`,
      name: wp.name,
      lng: wp.longitude,
      lat: wp.latitude
    }))
    
    const calories = Math.round(totalDistance * 0.06 * getWeightMultiplier())
    
    routeInfo.value = {
      distance: totalDistance,
      duration: totalDuration * 60,
      calories,
      highlights: generateHighlights(config.value.preferences),
      waypoints: routeWaypoints
    }
    
    ElMessage.success('路线生成成功')
  } catch (error) {
    console.error('生成路线失败:', error)
    ElMessage.error('生成路线失败')
  } finally {
    loading.value = false
  }
}

const calculateDistance = (lng1: number, lat1: number, lng2: number, lat2: number) => {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

const getWeightMultiplier = () => {
  const multipliers: Record<string, number> = {
    small: 0.8,
    medium: 1.0,
    large: 1.3,
    cat: 0.6
  }
  return multipliers[config.value.petType] || 1.0
}

const generateHighlights = (preferences: string[]) => {
  const highlights: string[] = []
  
  if (preferences.includes('park')) {
    highlights.push('途经公园', '空气清新')
  }
  if (preferences.includes('green')) {
    highlights.push('绿树成荫', '环境优美')
  }
  if (preferences.includes('water')) {
    highlights.push('水边漫步', '景色宜人')
  }
  if (preferences.includes('safe')) {
    highlights.push('安全路线', '人车分流')
  }
  
  return highlights
}

const resetConfig = () => {
  config.value = {
    startLocation: '',
    startLng: 0,
    startLat: 0,
    duration: 30,
    petType: 'medium',
    preferences: ['park', 'safe']
  }
  routeInfo.value = null
  routeMarkers.value = []
}

const startNavigation = () => {
  if (!routeInfo.value) return
  
  const waypoints = routeInfo.value.waypoints
  if (waypoints.length < 2) return
  
  const url = `https://uri.amap.com/navigation?from=${waypoints[0].longitude},${waypoints[0].latitude},${encodeURIComponent(waypoints[0].name)}&to=${waypoints[waypoints.length - 1].longitude},${waypoints[waypoints.length - 1].latitude},${encodeURIComponent(waypoints[waypoints.length - 1].name)}&mode=walking&policy=1&src=petshop`
  
  window.open(url, '_blank')
}

const saveRoute = () => {
  ElMessage.success('路线已收藏')
}

const shareRoute = () => {
  if (!routeInfo.value) return
  
  const shareText = `遛宠路线推荐\n距离：${formatDistance(routeInfo.value.distance)}\n时长：${formatDuration(routeInfo.value.duration)}\n亮点：${routeInfo.value.highlights.join('、')}`
  
  if (navigator.share) {
    navigator.share({
      title: '遛宠路线分享',
      text: shareText
    }).catch(console.error)
  } else {
    navigator.clipboard.writeText(shareText).then(() => {
      ElMessage.success('路线信息已复制到剪贴板')
    }).catch(() => {
      ElMessage.error('复制失败')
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
</script>

<style scoped lang="scss">
.walking-route {
  .route-header {
    margin-bottom: 24px;
    
    h3 {
      margin: 0 0 8px 0;
      font-size: 20px;
      color: #333;
    }
    
    .subtitle {
      margin: 0;
      font-size: 14px;
      color: #999;
    }
  }
  
  .route-config {
    padding: 20px;
    background: white;
    border-radius: 8px;
    margin-bottom: 20px;
  }
  
  .route-map {
    margin-bottom: 20px;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .route-info {
    padding: 20px;
    background: white;
    border-radius: 8px;
    
    .info-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      
      h4 {
        margin: 0;
        font-size: 18px;
        color: #333;
      }
    }
    
    .info-stats {
      display: flex;
      gap: 32px;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 8px;
      margin-bottom: 20px;
      
      .stat-item {
        display: flex;
        align-items: center;
        gap: 12px;
        
        .el-icon {
          font-size: 32px;
          color: #409eff;
        }
        
        .stat-content {
          .stat-label {
            font-size: 12px;
            color: #999;
            margin-bottom: 4px;
          }
          
          .stat-value {
            font-size: 18px;
            font-weight: 600;
            color: #333;
          }
        }
      }
    }
    
    .route-highlights {
      margin-bottom: 20px;
      
      h5 {
        margin: 0 0 12px 0;
        font-size: 14px;
        color: #666;
      }
    }
    
    .route-waypoints {
      margin-bottom: 20px;
      
      h5 {
        margin: 0 0 12px 0;
        font-size: 14px;
        color: #666;
      }
      
      .waypoint-info {
        .waypoint-name {
          font-weight: 500;
          color: #333;
          margin-bottom: 4px;
        }
        
        .waypoint-desc {
          font-size: 12px;
          color: #999;
        }
      }
    }
    
    .route-actions {
      display: flex;
      gap: 12px;
    }
  }
}
</style>
