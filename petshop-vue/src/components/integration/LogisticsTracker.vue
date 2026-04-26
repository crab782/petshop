<template>
  <div class="logistics-tracker">
    <el-card v-if="trackingNumber" class="tracker-card">
      <template #header>
        <div class="card-header">
          <span class="title">物流跟踪</span>
          <el-button
            type="primary"
            link
            :loading="loading"
            @click="refreshTracking"
          >
            刷新
          </el-button>
        </div>
      </template>

      <div v-if="trackingInfo" class="tracking-content">
        <div class="tracking-status">
          <el-tag :type="getStatusType(trackingInfo.status)" size="large">
            {{ trackingInfo.statusDesc || getStatusText(trackingInfo.status) }}
          </el-tag>
          <span class="tracking-number">运单号: {{ trackingInfo.trackingNumber }}</span>
        </div>

        <el-divider />

        <div class="tracking-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="(track, index) in trackingInfo.trackInfoList"
              :key="index"
              :timestamp="formatTime(track.time)"
              :type="index === 0 ? 'primary' : 'info'"
              :hollow="index !== 0"
              placement="top"
            >
              <div class="track-item">
                <div class="track-status">{{ track.context }}</div>
                <div v-if="track.location" class="track-location">
                  <el-icon><Location /></el-icon>
                  {{ track.location }}
                </div>
                <div v-if="track.operator" class="track-operator">
                  操作人: {{ track.operator }}
                </div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <el-empty v-else-if="!loading" description="暂无物流信息" />
    </el-card>

    <el-empty v-else description="请输入运单号查询物流信息" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Location } from '@element-plus/icons-vue'
import { logisticsApi } from '@/api/logistics'

interface TrackInfo {
  time: string
  status: string
  context: string
  location?: string
  operator?: string
}

interface TrackingInfo {
  trackingNumber: string
  status: string
  statusDesc?: string
  trackInfoList: TrackInfo[]
}

interface Props {
  trackingNumber?: string
  providerCode?: string
  autoLoad?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  trackingNumber: '',
  providerCode: '',
  autoLoad: true
})

const loading = ref(false)
const trackingInfo = ref<TrackingInfo | null>(null)

const getStatusType = (status: string): 'success' | 'warning' | 'info' | 'danger' => {
  const statusMap: Record<string, 'success' | 'warning' | 'info' | 'danger'> = {
    signed: 'success',
    signed_for: 'success',
    delivered: 'success',
    on_the_way: 'primary',
    in_transit: 'primary',
    pending: 'warning',
    exception: 'danger',
    problem: 'danger',
    cancelled: 'info'
  }
  return statusMap[status?.toLowerCase()] || 'info'
}

const getStatusText = (status: string): string => {
  const statusTextMap: Record<string, string> = {
    signed: '已签收',
    signed_for: '已签收',
    delivered: '已送达',
    on_the_way: '运输中',
    in_transit: '运输中',
    pending: '待处理',
    exception: '异常',
    problem: '问题件',
    cancelled: '已取消'
  }
  return statusTextMap[status?.toLowerCase()] || status
}

const formatTime = (time: string): string => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const loadTrackingInfo = async () => {
  if (!props.trackingNumber || !props.providerCode) {
    return
  }

  loading.value = true
  try {
    const response = await logisticsApi.queryOrder(
      props.providerCode,
      props.trackingNumber
    )
    if (response.success) {
      trackingInfo.value = response.data
    } else {
      ElMessage.error(response.message || '查询物流信息失败')
    }
  } catch (error: any) {
    ElMessage.error('查询物流信息失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const refreshTracking = () => {
  loadTrackingInfo()
}

watch(
  () => [props.trackingNumber, props.providerCode],
  () => {
    if (props.autoLoad) {
      loadTrackingInfo()
    }
  }
)

onMounted(() => {
  if (props.autoLoad && props.trackingNumber && props.providerCode) {
    loadTrackingInfo()
  }
})

defineExpose({
  refreshTracking,
  trackingInfo
})
</script>

<style scoped>
.logistics-tracker {
  width: 100%;
}

.tracker-card {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.tracking-content {
  padding: 10px 0;
}

.tracking-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.tracking-number {
  font-size: 14px;
  color: #666;
}

.tracking-timeline {
  margin-top: 20px;
}

.track-item {
  padding: 5px 0;
}

.track-status {
  font-size: 14px;
  color: #333;
  margin-bottom: 5px;
}

.track-location {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: #666;
  margin-bottom: 3px;
}

.track-location .el-icon {
  margin-right: 5px;
}

.track-operator {
  font-size: 12px;
  color: #999;
}
</style>
