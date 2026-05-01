<template>
  <div>
    <div class="mb-5">
      <h3 class="text-lg font-medium">路线导航</h3>
    </div>
    
    <Card class="mb-5">
      <CardContent class="pt-6">
        <div class="space-y-4">
          <div class="flex items-center gap-4">
            <Label class="w-20">起点</Label>
            <Input 
              v-model="form.originName" 
              placeholder="请选择起点"
              readonly
              class="cursor-pointer"
              @click="selectOrigin"
            >
              <template #prefix>
                <MapPin class="h-4 w-4 text-muted-foreground" />
              </template>
            </Input>
          </div>
          
          <div class="flex items-center gap-4">
            <Label class="w-20">终点</Label>
            <Input 
              v-model="form.destinationName" 
              placeholder="请选择终点"
              readonly
              class="cursor-pointer"
              @click="selectDestination"
            >
              <template #prefix>
                <MapPin class="h-4 w-4 text-muted-foreground" />
              </template>
            </Input>
          </div>
          
          <div class="flex items-center gap-4">
            <Label class="w-20">出行方式</Label>
            <div class="flex border rounded-md overflow-hidden">
              <Button
                :variant="form.mode === 'driving' ? 'default' : 'ghost'"
                class="rounded-none"
                @click="form.mode = 'driving'"
              >
                <Car class="h-4 w-4 mr-1" />
                驾车
              </Button>
              <Button
                :variant="form.mode === 'walking' ? 'default' : 'ghost'"
                class="rounded-none border-l"
                @click="form.mode = 'walking'"
              >
                <Footprints class="h-4 w-4 mr-1" />
                步行
              </Button>
              <Button
                :variant="form.mode === 'transit' ? 'default' : 'ghost'"
                class="rounded-none border-l"
                @click="form.mode = 'transit'"
              >
                <Bus class="h-4 w-4 mr-1" />
                公交
              </Button>
            </div>
          </div>
          
          <div class="flex items-center gap-4">
            <Label class="w-20"></Label>
            <Button :disabled="loading" @click="planRoute">
              <Navigation class="h-4 w-4 mr-1" />
              {{ loading ? '规划中...' : '规划路线' }}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
    
    <Card v-if="routeResult">
      <CardContent class="pt-6">
        <div class="flex gap-10 p-4 bg-muted rounded-lg mb-5">
          <div class="flex flex-col gap-2">
            <span class="text-sm text-muted-foreground">总距离</span>
            <span class="text-2xl font-semibold text-primary">{{ formatDistance(routeResult.distance) }}</span>
          </div>
          <div class="flex flex-col gap-2">
            <span class="text-sm text-muted-foreground">预计时间</span>
            <span class="text-2xl font-semibold text-primary">{{ formatDuration(routeResult.duration) }}</span>
          </div>
        </div>
        
        <div class="mb-5">
          <h4 class="font-medium mb-4">路线详情</h4>
          <div class="space-y-4">
            <div
              v-for="(step, index) in routeResult.steps"
              :key="index"
              class="relative pl-6 pb-4 border-l-2 border-muted last:border-l-0 last:pb-0"
            >
              <div class="absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full" />
              <div class="text-xs text-muted-foreground mb-1">{{ formatDuration(step.duration) }}</div>
              <div class="text-sm">{{ step.instruction }}</div>
              <div class="text-xs text-muted-foreground mt-1 flex gap-3">
                <span v-if="step.road">{{ step.road }}</span>
                <span v-if="step.distance">{{ formatDistance(step.distance) }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="flex gap-3">
          <Button @click="startNavigation">
            <Navigation class="h-4 w-4 mr-1" />
            开始导航
          </Button>
          <Button variant="outline" @click="shareRoute">
            <Share2 class="h-4 w-4 mr-1" />
            分享路线
          </Button>
        </div>
      </CardContent>
    </Card>
    
    <Dialog :open="locationDialogVisible" @update:open="locationDialogVisible = $event">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{{ locationDialogTitle }}</DialogTitle>
        </DialogHeader>
        <MapDisplay
          :center="mapCenter"
          :zoom="13"
          :show-search="true"
          :show-controls="true"
          @map-click="handleMapClick"
          @place-select="handlePlaceSelect"
        />
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'sonner'
import { MapPin, Car, Footprints, Bus, Navigation, Share2 } from 'lucide-vue-next'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import MapDisplay from './MapDisplay.vue'
import { planRoute as planRouteApi } from '@/api/map'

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
</script>
