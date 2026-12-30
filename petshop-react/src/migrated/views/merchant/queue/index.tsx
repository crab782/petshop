// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/queue/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { RotateCcw, Bell } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getMerchantStore } from '@/migration/compat/stores'
import {
  getWaitingQueue,
  callNext as callNextApi,
  completeService as completeServiceApi,
  skipCustomer as skipCustomerApi
} from '@/api/merchant'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface QueueItem {
  id: number
  queueNumber: number
  customerName?: string
  petName: string
  appointmentTime: string
  checkInTime: string
  checkInType: 'early' | 'normal' | 'late'
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'skipped'
}

interface Statistics {
  totalWaiting: number
  completedToday: number
  avgWaitTime: number
}

const merchantStore = getMerchantStore()
const loading = ref(false)
const calling = ref(false)
const waitingQueue = ref<QueueItem[]>([])
const statistics = ref<Statistics>({
  totalWaiting: 0,
  completedToday: 0,
  avgWaitTime: 0
})
const currentDateTime = ref('')
let refreshTimer: number | null = null

const currentCustomer = computed(() => {
  return waitingQueue.value.find(item => item.status === 'called' || item.status === 'serving')
})

const updateDateTime = () => {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }
  currentDateTime.value = now.toLocaleString('zh-CN', options)
}

const formatTime = (time: string) => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getCheckInTypeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (type) {
    case 'early':
      return 'default'
    case 'normal':
      return 'outline'
    case 'late':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getCheckInTypeText = (type: string) => {
  switch (type) {
    case 'early':
      return '提前'
    case 'normal':
      return '准时'
    case 'late':
      return '迟到'
    default:
      return '未知'
  }
}

const fetchQueueData = async () => {
  loading.value = true
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }
    
    const response = await getWaitingQueue(merchantId)
    if (response.data) {
      waitingQueue.value = response.data.queue || []
      statistics.value = {
        totalWaiting: response.data.totalWaiting || 0,
        completedToday: response.data.completedToday || 0,
        avgWaitTime: response.data.avgWaitTime || 0
      }
    }
  } catch (error) {
    console.error('获取排队数据失败:', error)
    toast.error('获取排队数据失败')
  } finally {
    loading.value = false
  }
}

const refreshQueue = () => {
  fetchQueueData()
}

const callNext = async () => {
  calling.value = true
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    const response = await callNextApi(merchantId)
    if (response.data) {
      toast.success(`叫号成功，请 ${response.data.queueNumber} 号顾客到服务台`)
      await fetchQueueData()
    }
  } catch (error: any) {
    console.error('叫号失败:', error)
    toast.error(error.response?.data?.message || '叫号失败')
  } finally {
    calling.value = false
  }
}

const startService = () => {
  if (currentCustomer.value) {
    const index = waitingQueue.value.findIndex(item => item.id === currentCustomer.value!.id)
    if (index !== -1) {
      waitingQueue.value[index].status = 'serving'
      toast.success('开始服务')
    }
  }
}

const completeService = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await completeServiceApi(currentCustomer.value.id, merchantId)
    toast.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    toast.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipCurrentCustomer = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await skipCustomerApi(currentCustomer.value.id, merchantId)
    toast.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    toast.error(error.response?.data?.message || '跳过失败')
  }
}

const completeQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await completeServiceApi(row.id, merchantId)
    toast.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    toast.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await skipCustomerApi(row.id, merchantId)
    toast.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    toast.error(error.response?.data?.message || '跳过失败')
  }
}

onMounted(() => {
  updateDateTime()
  setInterval(updateDateTime, 1000)
  fetchQueueData()
  
  refreshTimer = window.setInterval(() => {
    fetchQueueData()
  }, 30000)
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})

    return { __jsx: () => (
<div className={"vs-kzpm25 p-6 bg-gray-50 min-h-[calc(100vh-60px)]"}><div className={"flex justify-between items-center mb-5 bg-white p-5 rounded-lg shadow"}><div ><h1 className={"text-2xl text-gray-800 mb-2"}>排队叫号</h1>
<div className={"text-sm text-gray-500"}>{currentDateTime.value}</div></div>
<div ><Button onClick={refreshQueue} disabled={loading.value} variant={"outline"} size={"icon"}><RotateCcw className={cn("w-4 h-4", { 'animate-spin': loading.value })} /></Button></div></div>
{currentCustomer.value ? (<div className={"bg-white p-8 rounded-lg shadow mb-5 text-center"}><div className={"text-sm text-gray-500 mb-2"}>当前服务</div>
<div className={"text-6xl font-bold text-blue-500 mb-5"}>{currentCustomer.value?.queueNumber}</div>
<div className={"flex justify-center gap-8 mb-5"}><div className={"text-sm"}><span className={"text-gray-500 mr-2"}>顾客:</span>
<span >{currentCustomer.value?.customerName || '顾客'}</span></div>
<div className={"text-sm"}><span className={"text-gray-500 mr-2"}>宠物:</span>
<span >{currentCustomer.value?.petName}</span></div>
<div className={"text-sm"}><span className={"text-gray-500 mr-2"}>预约时间:</span>
<span >{formatTime(currentCustomer.value?.appointmentTime)}</span></div></div>
<div className={"flex justify-center gap-4"}>{currentCustomer.value?.status === 'called' ? (<Button onClick={startService} size={"lg"}> 开始服务 </Button>) : null}
{currentCustomer.value?.status === 'serving' ? (<Button onClick={completeService} variant={"success"} size={"lg"}> 完成服务 </Button>) : null}
<Button onClick={skipCurrentCustomer} variant={"outline"} size={"lg"}> 跳过 </Button></div></div>) : (<div className={"bg-white p-12 rounded-lg shadow mb-5 text-center"}><div className={"text-gray-500 mb-4"}>暂无服务中的顾客</div>
<Button onClick={callNext}>开始叫号</Button></div>)}
null
<div className={"mb-5 text-center"}><Button className={"w-[200px] h-[60px] text-lg"} onClick={callNext} disabled={waitingQueue.value?.length === 0} size={"lg"}><Bell className={"w-5 h-5 mr-2"} />
 叫号 </Button></div>
<div className={"grid grid-cols-3 gap-5 mb-5"}><div className={"bg-white p-4 rounded-lg shadow text-center"}><div className={"text-3xl font-bold text-blue-500 mb-2"}>{statistics.value?.totalWaiting}</div>
<div className={"text-sm text-gray-500"}>等待中</div></div>
<div className={"bg-white p-4 rounded-lg shadow text-center"}><div className={"text-3xl font-bold text-blue-500 mb-2"}>{statistics.value?.completedToday}</div>
<div className={"text-sm text-gray-500"}>今日完成</div></div>
<div className={"bg-white p-4 rounded-lg shadow text-center"}><div className={"text-3xl font-bold text-blue-500 mb-2"}>{statistics.value?.avgWaitTime}
分钟</div>
<div className={"text-sm text-gray-500"}>平均等待</div></div></div>
<div className={"bg-white p-5 rounded-lg shadow"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-lg text-gray-800"}>等待队列</h2>
<Badge variant={"outline"}>{waitingQueue.value?.length}
 人等待</Badge></div>
{loading.value ? (<div className={"flex justify-center items-center p-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : ((waitingQueue.value?.length === 0 ? (<div className={"text-center text-gray-500 py-8"}> 暂无等待顾客 </div>) : (<table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-center text-sm font-medium"}>排队号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>顾客</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>宠物</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>预约时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>签到时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>签到类型</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(waitingQueue.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-center"}><span className={"text-lg font-bold text-blue-500"}>{row.queueNumber}</span></td>
<td className={"px-4 py-3"}>{row.customerName || '顾客'}</td>
<td className={"px-4 py-3"}>{row.petName}</td>
<td className={"px-4 py-3"}>{formatTime(row.appointmentTime)}</td>
<td className={"px-4 py-3"}>{formatTime(row.checkInTime)}</td>
<td className={"px-4 py-3 text-center"}><Badge variant={getCheckInTypeVariant(row.checkInType)} size={"sm"}>{getCheckInTypeText(row.checkInType)}</Badge></td>
<td className={"px-4 py-3 text-center"}><Badge variant={row.status === 'waiting' ? 'secondary' : 'default'} size={"sm"}>{row.status === 'waiting' ? '等待中' : '已叫号'}</Badge></td>
<td className={"px-4 py-3 text-center"}><div className={"flex justify-center gap-2"}>{row.status === 'called' ? (<Button size={"sm"} onClick={(e) => { completeQueueItem(row) }}> 完成 </Button>) : null}
<Button variant={"outline"} size={"sm"} onClick={(e) => { skipQueueItem(row) }}> 跳过 </Button></div></td></tr>))}</tbody></table>)))}
{waitingQueue.value?.length === 0 ? (<div className={"text-center text-gray-500 py-8"}> 暂无等待顾客 </div>) : (<table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-center text-sm font-medium"}>排队号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>顾客</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>宠物</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>预约时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>签到时间</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>签到类型</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-center text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(waitingQueue.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-center"}><span className={"text-lg font-bold text-blue-500"}>{row.queueNumber}</span></td>
<td className={"px-4 py-3"}>{row.customerName || '顾客'}</td>
<td className={"px-4 py-3"}>{row.petName}</td>
<td className={"px-4 py-3"}>{formatTime(row.appointmentTime)}</td>
<td className={"px-4 py-3"}>{formatTime(row.checkInTime)}</td>
<td className={"px-4 py-3 text-center"}><Badge variant={getCheckInTypeVariant(row.checkInType)} size={"sm"}>{getCheckInTypeText(row.checkInType)}</Badge></td>
<td className={"px-4 py-3 text-center"}><Badge variant={row.status === 'waiting' ? 'secondary' : 'default'} size={"sm"}>{row.status === 'waiting' ? '等待中' : '已叫号'}</Badge></td>
<td className={"px-4 py-3 text-center"}><div className={"flex justify-center gap-2"}>{row.status === 'called' ? (<Button size={"sm"} onClick={(e) => { completeQueueItem(row) }}> 完成 </Button>) : null}
<Button variant={"outline"} size={"sm"} onClick={(e) => { skipQueueItem(row) }}> 跳过 </Button></div></td></tr>))}</tbody></table>)}
null</div></div>
    ) }
  })
  return __vm.__jsx()
}
