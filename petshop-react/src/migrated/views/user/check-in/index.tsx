// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/check-in/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, onUnmounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { RefreshCw, MapPin } from '@/migration/compat/icons'
import { checkIn, getQueueStatus, getCurrentQueue, getTodayAppointment, type AppointmentDetail, type QueueStatus, type CurrentQueue } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useRouter } from '@/migration/compat/router'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const currentTime = ref(new Date())
const loading = ref(false)
const checkInLoading = ref(false)
const todayAppointment = ref<AppointmentDetail | null>(null)
const queueStatus = ref<QueueStatus | null>(null)
const currentQueue = ref<CurrentQueue | null>(null)
const hasCheckedIn = ref(false)

let timeInterval: number | null = null
let queueInterval: number | null = null

const formattedDate = computed(() => {
  const year = currentTime.value.getFullYear()
  const month = String(currentTime.value.getMonth() + 1).padStart(2, '0')
  const day = String(currentTime.value.getDate()).padStart(2, '0')
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekDay = weekDays[currentTime.value.getDay()]
  return `${year}年${month}月${day}日 ${weekDay}`
})

const formattedTime = computed(() => {
  const hours = String(currentTime.value.getHours()).padStart(2, '0')
  const minutes = String(currentTime.value.getMinutes()).padStart(2, '0')
  const seconds = String(currentTime.value.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
})

const canCheckIn = computed(() => {
  if (!todayAppointment.value) return false
  return todayAppointment.value.status === 'paid' && !hasCheckedIn.value
})

const statusTagType = (status: string): 'warning' | 'success' | 'default' | 'secondary' => {
  const map: Record<string, 'warning' | 'success' | 'default' | 'secondary'> = {
    'pending': 'warning',
    'paid': 'success',
    'checked_in': 'default',
    'completed': 'success',
    'cancelled': 'secondary'
  }
  return map[status] || 'secondary'
}

const statusLabelMap: Record<string, string> = {
  'pending': '待支付',
  'paid': '已支付',
  'checked_in': '已签到',
  'completed': '已完成',
  'cancelled': '已取消'
}

const getStatusLabel = (status: string) => {
  return statusLabelMap[status] || status
}

const updateTime = () => {
  currentTime.value = new Date()
}

const fetchTodayAppointment = async () => {
  loading.value = true
  try {
    const res = await getTodayAppointment()
    todayAppointment.value = res || null
    if (todayAppointment.value && todayAppointment.value.status === 'checked_in') {
      hasCheckedIn.value = true
      await fetchQueueStatus()
    }
  } catch {
    toast.error('获取今日预约信息失败')
  } finally {
    loading.value = false
  }
}

const fetchQueueStatus = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getQueueStatus(todayAppointment.value.id)
    queueStatus.value = res || null
  } catch {
    toast.error('获取排队状态失败')
  }
}

const fetchCurrentQueue = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getCurrentQueue(todayAppointment.value.merchantId)
    currentQueue.value = res || null
  } catch {
    toast.error('获取当前排队信息失败')
  }
}

const handleCheckIn = async () => {
  if (!todayAppointment.value) return
  
  checkInLoading.value = true
  try {
    await checkIn(todayAppointment.value.id)
    toast.success('签到成功！')
    hasCheckedIn.value = true
    await fetchQueueStatus()
    await fetchCurrentQueue()
    startQueuePolling()
  } catch (error: any) {
    toast.error(error.message || '签到失败，请重试')
  } finally {
    checkInLoading.value = false
  }
}

const handleRefresh = async () => {
  loading.value = true
  try {
    await fetchTodayAppointment()
    if (hasCheckedIn.value) {
      await fetchQueueStatus()
      await fetchCurrentQueue()
    }
    toast.success('刷新成功')
  } finally {
    loading.value = false
  }
}

const startQueuePolling = () => {
  if (queueInterval) {
    clearInterval(queueInterval)
  }
  queueInterval = window.setInterval(() => {
    fetchQueueStatus()
    fetchCurrentQueue()
  }, 10000)
}

const stopQueuePolling = () => {
  if (queueInterval) {
    clearInterval(queueInterval)
    queueInterval = null
  }
}

onMounted(() => {
  timeInterval = window.setInterval(updateTime, 1000)
  fetchTodayAppointment()
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  stopQueuePolling()
})

    return { __jsx: () => (
<div className={"vs-caonof min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 px-4 py-8"}><div className={"text-center mb-8 text-white"}><h1 className={"text-3xl font-bold mb-5 drop-shadow-lg"}>签到排队</h1>
<div className={"bg-white/20 backdrop-blur-md rounded-2xl p-5 inline-block shadow-xl"}><div className={"text-lg font-medium mb-2"}>{formattedDate.value}</div>
<div className={"text-4xl font-bold tracking-wider font-mono"}>{formattedTime.value}</div></div></div>
{loading.value ? (<div className={"flex justify-center py-20"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-white"} /></div>) : ((!todayAppointment.value ? (<div className={"max-w-2xl mx-auto bg-white rounded-2xl p-16 shadow-xl text-center"}><p className={"text-gray-500 mb-6"}>今日暂无预约</p>
<Button onClick={(e) => { $router.push('/user/services/list') }}>去预约服务</Button></div>) : (<><div className={"max-w-3xl mx-auto space-y-6"}><Card className={"rounded-2xl shadow-xl overflow-hidden"}><CardHeader className={"flex flex-row items-center justify-between pb-3"}><CardTitle className={"text-xl"}>预约信息</CardTitle>
<Badge className={"text-base px-3 py-1"} variant={statusTagType(todayAppointment.value?.status)}>{getStatusLabel(todayAppointment.value?.status)}</Badge></CardHeader>
<CardContent ><div className={"grid gap-4"}><div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>服务名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.serviceName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家地址：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantAddress}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>预约时间：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.appointmentTime}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>宠物名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.petName}</span></div>
<div className={"flex items-center py-3"}><span className={"text-gray-500 min-w-24 font-medium"}>服务价格：</span>
<span className={"text-xl font-bold text-red-500"}>¥
{todayAppointment.value?.totalPrice}</span></div></div></CardContent></Card>
{canCheckIn.value ? (<div className={"text-center space-y-5 py-10"}><Button className={"w-52 h-52 rounded-full text-2xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all"} size={"lg"} loading={checkInLoading.value} onClick={handleCheckIn}><MapPin className={"w-8 h-8 mr-2"} />
 立即签到 </Button>
<p className={"text-white/90 text-sm"}>请在到达商家后点击签到按钮进行排队</p></div>) : null}
{hasCheckedIn.value && queueStatus.value ? (<div className={"space-y-6"}><Card className={"rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-xl"}><CardContent className={"text-center py-10"}><div className={"text-lg text-white/90 mb-4"}>您的排队号码</div>
<div className={"text-8xl font-bold drop-shadow-lg"}>{queueStatus.value?.queueNumber}</div></CardContent></Card>
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"p-5"}><div className={"grid grid-cols-3 gap-5"}><div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>当前位置</div>
<div className={"text-4xl font-bold text-indigo-500"}>{queueStatus.value?.position}</div>
<div className={"text-xs text-gray-400 mt-1"}>位</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>预计等待</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.estimatedWaitTime}</div>
<div className={"text-xs text-gray-400 mt-1"}>分钟</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>前方人数</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.peopleAhead}</div>
<div className={"text-xs text-gray-400 mt-1"}>人</div></div></div></CardContent></Card>
{currentQueue.value ? (<Card className={"rounded-2xl bg-gradient-to-br from-pink-400 to-red-500 text-white border-0 shadow-xl"}><CardContent className={"text-center py-8"}><div className={"text-lg text-white/90 mb-3"}>当前叫号</div>
<div className={"text-5xl font-bold drop-shadow-lg"}>{currentQueue.value?.currentServing}</div></CardContent></Card>) : null}
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"text-center py-5"}><MapPin className={"w-8 h-8 text-indigo-500 mx-auto mb-3"} />
<p className={"text-gray-600"}>请在前一位顾客完成后前往服务</p>
<p className={"text-gray-600 mt-2"}>排队号码将用于叫号</p></CardContent></Card></div>) : null}
{hasCheckedIn.value ? (<div className={"text-center space-y-3 pt-8"}><Button className={"w-14 h-14 rounded-full bg-white border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all"} variant={"outline"} loading={loading.value} size={"lg"} onClick={handleRefresh}><RefreshCw className={"w-5 h-5"} /></Button>
<p className={"text-white/70 text-xs"}>点击刷新排队状态</p></div>) : null}</div></>)))}
{!todayAppointment.value ? (<div className={"max-w-2xl mx-auto bg-white rounded-2xl p-16 shadow-xl text-center"}><p className={"text-gray-500 mb-6"}>今日暂无预约</p>
<Button onClick={(e) => { $router.push('/user/services/list') }}>去预约服务</Button></div>) : (<><div className={"max-w-3xl mx-auto space-y-6"}><Card className={"rounded-2xl shadow-xl overflow-hidden"}><CardHeader className={"flex flex-row items-center justify-between pb-3"}><CardTitle className={"text-xl"}>预约信息</CardTitle>
<Badge className={"text-base px-3 py-1"} variant={statusTagType(todayAppointment.value?.status)}>{getStatusLabel(todayAppointment.value?.status)}</Badge></CardHeader>
<CardContent ><div className={"grid gap-4"}><div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>服务名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.serviceName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家地址：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantAddress}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>预约时间：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.appointmentTime}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>宠物名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.petName}</span></div>
<div className={"flex items-center py-3"}><span className={"text-gray-500 min-w-24 font-medium"}>服务价格：</span>
<span className={"text-xl font-bold text-red-500"}>¥
{todayAppointment.value?.totalPrice}</span></div></div></CardContent></Card>
{canCheckIn.value ? (<div className={"text-center space-y-5 py-10"}><Button className={"w-52 h-52 rounded-full text-2xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all"} size={"lg"} loading={checkInLoading.value} onClick={handleCheckIn}><MapPin className={"w-8 h-8 mr-2"} />
 立即签到 </Button>
<p className={"text-white/90 text-sm"}>请在到达商家后点击签到按钮进行排队</p></div>) : null}
{hasCheckedIn.value && queueStatus.value ? (<div className={"space-y-6"}><Card className={"rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-xl"}><CardContent className={"text-center py-10"}><div className={"text-lg text-white/90 mb-4"}>您的排队号码</div>
<div className={"text-8xl font-bold drop-shadow-lg"}>{queueStatus.value?.queueNumber}</div></CardContent></Card>
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"p-5"}><div className={"grid grid-cols-3 gap-5"}><div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>当前位置</div>
<div className={"text-4xl font-bold text-indigo-500"}>{queueStatus.value?.position}</div>
<div className={"text-xs text-gray-400 mt-1"}>位</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>预计等待</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.estimatedWaitTime}</div>
<div className={"text-xs text-gray-400 mt-1"}>分钟</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>前方人数</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.peopleAhead}</div>
<div className={"text-xs text-gray-400 mt-1"}>人</div></div></div></CardContent></Card>
{currentQueue.value ? (<Card className={"rounded-2xl bg-gradient-to-br from-pink-400 to-red-500 text-white border-0 shadow-xl"}><CardContent className={"text-center py-8"}><div className={"text-lg text-white/90 mb-3"}>当前叫号</div>
<div className={"text-5xl font-bold drop-shadow-lg"}>{currentQueue.value?.currentServing}</div></CardContent></Card>) : null}
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"text-center py-5"}><MapPin className={"w-8 h-8 text-indigo-500 mx-auto mb-3"} />
<p className={"text-gray-600"}>请在前一位顾客完成后前往服务</p>
<p className={"text-gray-600 mt-2"}>排队号码将用于叫号</p></CardContent></Card></div>) : null}
{hasCheckedIn.value ? (<div className={"text-center space-y-3 pt-8"}><Button className={"w-14 h-14 rounded-full bg-white border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all"} variant={"outline"} loading={loading.value} size={"lg"} onClick={handleRefresh}><RefreshCw className={"w-5 h-5"} /></Button>
<p className={"text-white/70 text-xs"}>点击刷新排队状态</p></div>) : null}</div></>)}
<><div className={"max-w-3xl mx-auto space-y-6"}><Card className={"rounded-2xl shadow-xl overflow-hidden"}><CardHeader className={"flex flex-row items-center justify-between pb-3"}><CardTitle className={"text-xl"}>预约信息</CardTitle>
<Badge className={"text-base px-3 py-1"} variant={statusTagType(todayAppointment.value?.status)}>{getStatusLabel(todayAppointment.value?.status)}</Badge></CardHeader>
<CardContent ><div className={"grid gap-4"}><div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>服务名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.serviceName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantName}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>商家地址：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.merchantAddress}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>预约时间：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.appointmentTime}</span></div>
<div className={"flex items-center py-3 border-b"}><span className={"text-gray-500 min-w-24 font-medium"}>宠物名称：</span>
<span className={"text-gray-900"}>{todayAppointment.value?.petName}</span></div>
<div className={"flex items-center py-3"}><span className={"text-gray-500 min-w-24 font-medium"}>服务价格：</span>
<span className={"text-xl font-bold text-red-500"}>¥
{todayAppointment.value?.totalPrice}</span></div></div></CardContent></Card>
{canCheckIn.value ? (<div className={"text-center space-y-5 py-10"}><Button className={"w-52 h-52 rounded-full text-2xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all"} size={"lg"} loading={checkInLoading.value} onClick={handleCheckIn}><MapPin className={"w-8 h-8 mr-2"} />
 立即签到 </Button>
<p className={"text-white/90 text-sm"}>请在到达商家后点击签到按钮进行排队</p></div>) : null}
{hasCheckedIn.value && queueStatus.value ? (<div className={"space-y-6"}><Card className={"rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-xl"}><CardContent className={"text-center py-10"}><div className={"text-lg text-white/90 mb-4"}>您的排队号码</div>
<div className={"text-8xl font-bold drop-shadow-lg"}>{queueStatus.value?.queueNumber}</div></CardContent></Card>
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"p-5"}><div className={"grid grid-cols-3 gap-5"}><div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>当前位置</div>
<div className={"text-4xl font-bold text-indigo-500"}>{queueStatus.value?.position}</div>
<div className={"text-xs text-gray-400 mt-1"}>位</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>预计等待</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.estimatedWaitTime}</div>
<div className={"text-xs text-gray-400 mt-1"}>分钟</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>前方人数</div>
<div className={"text-4xl font-bold text-gray-900"}>{queueStatus.value?.peopleAhead}</div>
<div className={"text-xs text-gray-400 mt-1"}>人</div></div></div></CardContent></Card>
{currentQueue.value ? (<Card className={"rounded-2xl bg-gradient-to-br from-pink-400 to-red-500 text-white border-0 shadow-xl"}><CardContent className={"text-center py-8"}><div className={"text-lg text-white/90 mb-3"}>当前叫号</div>
<div className={"text-5xl font-bold drop-shadow-lg"}>{currentQueue.value?.currentServing}</div></CardContent></Card>) : null}
<Card className={"rounded-2xl shadow-xl"}><CardContent className={"text-center py-5"}><MapPin className={"w-8 h-8 text-indigo-500 mx-auto mb-3"} />
<p className={"text-gray-600"}>请在前一位顾客完成后前往服务</p>
<p className={"text-gray-600 mt-2"}>排队号码将用于叫号</p></CardContent></Card></div>) : null}
{hasCheckedIn.value ? (<div className={"text-center space-y-3 pt-8"}><Button className={"w-14 h-14 rounded-full bg-white border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all"} variant={"outline"} loading={loading.value} size={"lg"} onClick={handleRefresh}><RefreshCw className={"w-5 h-5"} /></Button>
<p className={"text-white/70 text-xs"}>点击刷新排队状态</p></div>) : null}</div></></div>
    ) }
  })
  return __vm.__jsx()
}
