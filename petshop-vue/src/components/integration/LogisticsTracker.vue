<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { toast } from 'sonner'
import { MapPin, RefreshCw, Package, Loader2 } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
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

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const statusMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    signed: 'default',
    signed_for: 'default',
    delivered: 'default',
    on_the_way: 'default',
    in_transit: 'default',
    pending: 'secondary',
    exception: 'destructive',
    problem: 'destructive',
    cancelled: 'outline'
  }
  return statusMap[status?.toLowerCase()] || 'secondary'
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
      toast.error(response.message || '查询物流信息失败')
    }
  } catch (error: any) {
    toast.error('查询物流信息失败: ' + error.message)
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

<template>
  <div class="w-full">
    <Card v-if="trackingNumber" class="w-full">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle class="text-base">物流跟踪</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          :loading="loading"
          @click="refreshTracking"
        >
          <RefreshCw class="h-4 w-4 mr-1" />
          刷新
        </Button>
      </CardHeader>

      <CardContent v-if="trackingInfo" class="space-y-4">
        <div class="flex items-center justify-between">
          <Badge :variant="getStatusVariant(trackingInfo.status)" class="text-sm px-3 py-1">
            {{ trackingInfo.statusDesc || getStatusText(trackingInfo.status) }}
          </Badge>
          <span class="text-sm text-muted-foreground">运单号: {{ trackingInfo.trackingNumber }}</span>
        </div>

        <div class="border-t pt-4">
          <div class="space-y-4">
            <div
              v-for="(track, index) in trackingInfo.trackInfoList"
              :key="index"
              class="flex gap-4"
            >
              <div class="flex flex-col items-center">
                <div 
                  :class="cn(
                    'w-3 h-3 rounded-full',
                    index === 0 ? 'bg-primary' : 'bg-muted-foreground/30'
                  )"
                />
                <div 
                  v-if="index !== trackingInfo.trackInfoList.length - 1" 
                  class="w-0.5 h-full bg-muted-foreground/20 min-h-8"
                />
              </div>
              <div class="flex-1 pb-4">
                <div class="text-sm font-medium text-foreground">{{ track.context }}</div>
                <div v-if="track.location" class="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  <MapPin class="h-3 w-3" />
                  {{ track.location }}
                </div>
                <div v-if="track.operator" class="text-xs text-muted-foreground mt-1">
                  操作人: {{ track.operator }}
                </div>
                <div class="text-xs text-muted-foreground mt-1">{{ formatTime(track.time) }}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardContent v-else-if="!loading" class="py-8">
        <div class="flex flex-col items-center justify-center text-muted-foreground">
          <Package class="h-12 w-12 mb-2 text-muted-foreground/50" />
          <p class="text-sm">暂无物流信息</p>
        </div>
      </CardContent>
    </Card>

    <Card v-else class="w-full">
      <CardContent class="py-8">
        <div class="flex flex-col items-center justify-center text-muted-foreground">
          <Package class="h-12 w-12 mb-2 text-muted-foreground/50" />
          <p class="text-sm">请输入运单号查询物流信息</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
