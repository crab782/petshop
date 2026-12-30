// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/LogisticsTracker.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, watch, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { MapPin, RefreshCw, Package, Loader2 } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { logisticsApi } from '@/api/logistics'
import { withDefaults, defineProps, defineExpose } from '@/migration/compat'
const LogisticsTrackerPage: any = undefined
const trackingNumber: any = undefined



export const LogisticsTracker = LogisticsTrackerPage
export default React.forwardRef(function LogisticsTrackerPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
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

defineExpose({ get refreshTracking() { return refreshTracking }, get trackingInfo() { return trackingInfo } })

    return { __jsx: () => (
<div className={"vs-ucta5m w-full"}>{trackingNumber ? (<Card className={"w-full"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle className={"text-base"}>物流跟踪</CardTitle>
<Button variant={"ghost"} size={"sm"} loading={loading.value} onClick={refreshTracking}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></CardHeader>
{trackingInfo.value ? (<CardContent className={"space-y-4"}><div className={"flex items-center justify-between"}><Badge className={"text-sm px-3 py-1"} variant={getStatusVariant(trackingInfo.value?.status)}>{trackingInfo.value?.statusDesc || getStatusText(trackingInfo.value?.status)}</Badge>
<span className={"text-sm text-muted-foreground"}>运单号: 
{trackingInfo.value?.trackingNumber}</span></div>
<div className={"border-t pt-4"}><div className={"space-y-4"}>{(trackingInfo.value?.trackInfoList)?.map((track, index) => (<div className={"flex gap-4"} key={index}><div className={"flex flex-col items-center"}><div className={cn("", cn(
                    'w-3 h-3 rounded-full',
                    index === 0 ? 'bg-primary' : 'bg-muted-foreground/30'
                  ))} />
{index !== trackingInfo.value?.trackInfoList.length - 1 ? (<div className={"w-0.5 h-full bg-muted-foreground/20 min-h-8"} />) : null}</div>
<div className={"flex-1 pb-4"}><div className={"text-sm font-medium text-foreground"}>{track.context}</div>
{track.location ? (<div className={"flex items-center gap-1 text-xs text-muted-foreground mt-1"}><MapPin className={"h-3 w-3"} />
 
{track.location}</div>) : null}
{track.operator ? (<div className={"text-xs text-muted-foreground mt-1"}> 操作人: 
{track.operator}</div>) : null}
<div className={"text-xs text-muted-foreground mt-1"}>{formatTime(track.time)}</div></div></div>))}</div></div></CardContent>) : ((!loading.value ? (<CardContent className={"py-8"}><div className={"flex flex-col items-center justify-center text-muted-foreground"}><Package className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p className={"text-sm"}>暂无物流信息</p></div></CardContent>) : null))}
{!loading.value ? (<CardContent className={"py-8"}><div className={"flex flex-col items-center justify-center text-muted-foreground"}><Package className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p className={"text-sm"}>暂无物流信息</p></div></CardContent>) : null}</Card>) : (<Card className={"w-full"}><CardContent className={"py-8"}><div className={"flex flex-col items-center justify-center text-muted-foreground"}><Package className={"h-12 w-12 mb-2 text-muted-foreground/50"} />
<p className={"text-sm"}>请输入运单号查询物流信息</p></div></CardContent></Card>)}
null</div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
