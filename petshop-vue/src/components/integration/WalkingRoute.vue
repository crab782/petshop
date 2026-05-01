<template>
  <div class="p-6">
    <div class="mb-6">
      <h3 class="text-xl font-semibold text-gray-900 mb-2">遛宠路线规划</h3>
      <p class="text-sm text-gray-500">为您的宠物规划最佳的散步路线</p>
    </div>
    
    <div class="p-5 bg-white rounded-lg mb-5">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div class="space-y-2">
          <Label>起始位置</Label>
          <div class="relative">
            <Input
              :model-value="config.startLocation"
              placeholder="点击地图选择起点"
              readonly
              class="pl-10 cursor-pointer"
              @click="selectStartLocation"
            />
            <MapPin class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </div>
        
        <div class="space-y-2">
          <Label>路线时长: {{ config.duration }}分钟</Label>
          <input
            type="range"
            v-model="config.duration"
            min="15"
            max="120"
            step="15"
            class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div class="flex justify-between text-xs text-gray-500">
            <span>15分钟</span>
            <span>1小时</span>
            <span>2小时</span>
          </div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div class="space-y-2">
          <Label>宠物类型</Label>
          <Select v-model="config.petType">
            <SelectTrigger>
              <SelectValue placeholder="请选择" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">小型犬</SelectItem>
              <SelectItem value="medium">中型犬</SelectItem>
              <SelectItem value="large">大型犬</SelectItem>
              <SelectItem value="cat">猫</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div class="space-y-2">
          <Label>路线偏好</Label>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="pref in preferenceOptions"
              :key="pref.value"
              class="flex items-center gap-2 cursor-pointer"
            >
              <Checkbox
                :checked="config.preferences.includes(pref.value)"
                @update:checked="togglePreference(pref.value)"
              />
              <span class="text-sm">{{ pref.label }}</span>
            </label>
          </div>
        </div>
      </div>
      
      <div class="flex gap-3">
        <Button @click="generateRoute" :disabled="loading">
          <Navigation v-if="!loading" class="h-4 w-4 mr-2" />
          <Loader2 v-else class="h-4 w-4 mr-2 animate-spin" />
          生成路线
        </Button>
        <Button variant="outline" @click="resetConfig">
          <RefreshCw class="h-4 w-4 mr-2" />
          重置
        </Button>
      </div>
    </div>
    
    <div class="mb-5 rounded-lg overflow-hidden">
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
    
    <div v-if="routeInfo" class="p-5 bg-white rounded-lg">
      <div class="flex justify-between items-center mb-5">
        <h4 class="text-lg font-semibold text-gray-900">路线详情</h4>
        <Badge variant="secondary">推荐路线</Badge>
      </div>
      
      <div class="flex flex-wrap gap-8 p-4 bg-gray-50 rounded-lg mb-5">
        <div class="flex items-center gap-3">
          <MapPin class="h-8 w-8 text-primary" />
          <div>
            <div class="text-xs text-gray-500">总距离</div>
            <div class="text-lg font-semibold text-gray-900">{{ formatDistance(routeInfo.distance) }}</div>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <Timer class="h-8 w-8 text-primary" />
          <div>
            <div class="text-xs text-gray-500">预计时长</div>
            <div class="text-lg font-semibold text-gray-900">{{ formatDuration(routeInfo.duration) }}</div>
          </div>
        </div>
        
        <div class="flex items-center gap-3">
          <Flame class="h-8 w-8 text-primary" />
          <div>
            <div class="text-xs text-gray-500">消耗热量</div>
            <div class="text-lg font-semibold text-gray-900">{{ routeInfo.calories }} 卡</div>
          </div>
        </div>
      </div>
      
      <div class="mb-5">
        <h5 class="text-sm font-medium text-gray-600 mb-3">路线亮点</h5>
        <div class="flex flex-wrap gap-2">
          <Badge
            v-for="highlight in routeInfo.highlights"
            :key="highlight"
            variant="outline"
          >
            {{ highlight }}
          </Badge>
        </div>
      </div>
      
      <div class="mb-5">
        <h5 class="text-sm font-medium text-gray-600 mb-3">途经点</h5>
        <div class="space-y-0">
          <div
            v-for="(waypoint, index) in routeInfo.waypoints"
            :key="index"
            class="flex gap-4"
          >
            <div class="flex flex-col items-center">
              <div
                :class="[
                  'w-3 h-3 rounded-full',
                  index === 0 ? 'bg-primary' : 'bg-gray-300'
                ]"
              />
              <div
                v-if="index < routeInfo.waypoints.length - 1"
                class="w-0.5 h-8 bg-gray-200"
              />
            </div>
            <div class="pb-6">
              <div class="font-medium text-gray-900">{{ waypoint.name }}</div>
              <div class="text-xs text-gray-500">{{ waypoint.description }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="flex gap-3">
        <Button @click="startNavigation">
          <Navigation class="h-4 w-4 mr-2" />
          开始导航
        </Button>
        <Button variant="outline" @click="saveRoute">
          <Star class="h-4 w-4 mr-2" />
          收藏路线
        </Button>
        <Button variant="outline" @click="shareRoute">
          <Share2 class="h-4 w-4 mr-2" />
          分享路线
        </Button>
      </div>
    </div>
    
    <Dialog v-model:open="locationDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>选择起始位置</DialogTitle>
        </DialogHeader>
        <MapDisplay
          :center="mapCenter"
          :zoom="14"
          :show-search="true"
          @map-click="handleLocationSelect"
          @place-select="handlePlaceSelect"
        />
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'sonner'
import { MapPin, Navigation, Timer, Flame, Star, Share2, RefreshCw, Loader2 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import MapDisplay from './MapDisplay.vue'
import { searchPlaces } from '@/api/map'

const preferenceOptions = [
  { value: 'park', label: '公园' },
  { value: 'green', label: '绿地' },
  { value: 'water', label: '水边' },
  { value: 'safe', label: '安全路线' }
]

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

const togglePreference = (value: string) => {
  const index = config.value.preferences.indexOf(value)
  if (index === -1) {
    config.value.preferences.push(value)
  } else {
    config.value.preferences.splice(index, 1)
  }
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
    toast.warning('请选择起始位置')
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
      toast.warning('未找到合适的路线点')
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
    
    toast.success('路线生成成功')
  } catch (error) {
    console.error('生成路线失败:', error)
    toast.error('生成路线失败')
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
  toast.success('路线已收藏')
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
</script>
