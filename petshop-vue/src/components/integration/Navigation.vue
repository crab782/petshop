<template>
  <div class="navigation-component">
    <div class="navigation-header">
      <h3>路线导航</h3>
    </div>
    
    <div class="navigation-form">
      <el-form :model="form" label-width="80px">
        <el-form-item label="起点">
          <el-input 
            v-model="form.originName" 
            placeholder="请选择起点"
            readonly
            @click="selectOrigin"
          >
            <template #prefix>
              <el-icon><Location /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="终点">
          <el-input 
            v-model="form.destinationName" 
            placeholder="请选择终点"
            readonly
            @click="selectDestination"
          >
            <template #prefix>
              <el-icon><Location /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="出行方式">
          <el-radio-group v-model="form.mode">
            <el-radio-button value="driving">
              <el-icon><Van /></el-icon>
              驾车
            </el-radio-button>
            <el-radio-button value="walking">
              <el-icon><Walking /></el-icon>
              步行
            </el-radio-button>
            <el-radio-button value="transit">
              <el-icon><Bus /></el-icon>
              公交
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="planRoute" :loading="loading">
            <el-icon><Position /></el-icon>
            规划路线
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <div v-if="routeResult" class="route-result">
      <div class="route-summary">
        <div class="summary-item">
          <span class="label">总距离</span>
          <span class="value">{{ formatDistance(routeResult.distance) }}</span>
        </div>
        <div class="summary-item">
          <span class="label">预计时间</span>
          <span class="value">{{ formatDuration(routeResult.duration) }}</span>
        </div>
      </div>
      
      <div class="route-steps">
        <div class="steps-header">
          <h4>路线详情</h4>
        </div>
        
        <el-timeline>
          <el-timeline-item
            v-for="(step, index) in routeResult.steps"
            :key="index"
            :timestamp="formatDuration(step.duration)"
            placement="top"
          >
            <div class="step-content">
              <div class="step-instruction">{{ step.instruction }}</div>
              <div class="step-info">
                <span v-if="step.road">{{ step.road }}</span>
                <span v-if="step.distance">{{ formatDistance(step.distance) }}</span>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
      
      <div class="route-actions">
        <el-button type="primary" @click="startNavigation">
          <el-icon><Position /></el-icon>
          开始导航
        </el-button>
        <el-button @click="shareRoute">
          <el-icon><Share /></el-icon>
          分享路线
        </el-button>
      </div>
    </div>
    
    <el-dialog
      v-model="locationDialogVisible"
      :title="locationDialogTitle"
      width="600px"
    >
      <MapDisplay
        :center="mapCenter"
        :zoom="13"
        :show-search="true"
        :show-controls="true"
        @map-click="handleMapClick"
        @place-select="handlePlaceSelect"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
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
    ElMessage.warning('请选择起点')
    return
  }
  
  if (!form.value.destinationLng || !form.value.destinationLat) {
    ElMessage.warning('请选择终点')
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
      ElMessage.success('路线规划成功')
    } else {
      ElMessage.error(result.errorMessage || '路线规划失败')
    }
  } catch (error) {
    console.error('路线规划失败:', error)
    ElMessage.error('路线规划失败')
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
.navigation-component {
  .navigation-header {
    margin-bottom: 20px;
    
    h3 {
      margin: 0;
      font-size: 18px;
      color: #333;
    }
  }
  
  .navigation-form {
    padding: 20px;
    background: white;
    border-radius: 8px;
    margin-bottom: 20px;
  }
  
  .route-result {
    padding: 20px;
    background: white;
    border-radius: 8px;
    
    .route-summary {
      display: flex;
      gap: 40px;
      padding: 16px;
      background: #f5f7fa;
      border-radius: 8px;
      margin-bottom: 20px;
      
      .summary-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        
        .label {
          font-size: 14px;
          color: #999;
        }
        
        .value {
          font-size: 24px;
          font-weight: 600;
          color: #409eff;
        }
      }
    }
    
    .route-steps {
      .steps-header {
        margin-bottom: 16px;
        
        h4 {
          margin: 0;
          font-size: 16px;
          color: #333;
        }
      }
      
      .step-content {
        .step-instruction {
          font-size: 14px;
          color: #333;
          margin-bottom: 4px;
        }
        
        .step-info {
          font-size: 12px;
          color: #999;
          display: flex;
          gap: 12px;
        }
      }
    }
    
    .route-actions {
      margin-top: 20px;
      display: flex;
      gap: 12px;
    }
  }
}
</style>
