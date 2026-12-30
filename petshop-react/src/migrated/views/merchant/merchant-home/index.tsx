// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-home/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  ShoppingCart,
  CalendarCheck,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  Bell,
  Package,
  Stethoscope,
  ClipboardList,
  BedDouble,
  Calendar
} from '@/migration/compat/icons'
import { getMerchantDashboard, type MerchantDashboardData } from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const dashboardData = ref<MerchantDashboardData | null>(null)

const todayAppointments = computed(() => dashboardData.value?.todayAppointments || [])
const pendingOrders = computed(() => dashboardData.value?.pendingOrders || [])
const recentNotifications = computed(() => dashboardData.value?.recentNotifications || [])

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return amount.toLocaleString()
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const loadDashboard = async () => {
  loading.value = true
  try {
    dashboardData.value = await getMerchantDashboard()
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const navigateTo = (path: string) => {
  router.push(path)
}

onMounted(() => {
  loadDashboard()
})

    return { __jsx: () => (
<div className={"vs-5gfu8w merchant-home p-6"}><div className={"page-header mb-6"}><h1 className={"text-2xl font-semibold"}>商家工作台</h1>
<p className={"text-muted-foreground mt-1"}>欢迎回来，祝您工作顺利！</p></div>
{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"space-y-6"}><div className={"grid grid-cols-2 md:grid-cols-4 gap-4"}><div className={"p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"} onClick={(e) => { navigateTo('/merchant/orders') }}><div className={"flex items-center justify-between mb-3"}><ShoppingCart className={"w-8 h-8 text-blue-500"} />
<Badge variant={"secondary"}>{dashboardData.value?.todayOrders || 0}</Badge></div>
<div className={"text-2xl font-bold"}>{dashboardData.value?.todayOrders || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>今日订单</div></div>
<div className={"p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"} onClick={(e) => { navigateTo('/merchant/appointments') }}><div className={"flex items-center justify-between mb-3"}><CalendarCheck className={"w-8 h-8 text-green-500"} />
<Badge variant={"secondary"}>{dashboardData.value?.todayAppointments?.length || 0}</Badge></div>
<div className={"text-2xl font-bold"}>{dashboardData.value?.todayAppointments?.length || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>今日预约</div></div>
<div className={"p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"} onClick={(e) => { navigateTo('/merchant/customers') }}><div className={"flex items-center justify-between mb-3"}><Users className={"w-8 h-8 text-purple-500"} />
<TrendingUp className={"w-4 h-4 text-green-500"} /></div>
<div className={"text-2xl font-bold"}>{dashboardData.value?.totalCustomers || 0}</div>
<div className={"text-sm text-muted-foreground mt-1"}>累计客户</div></div>
<div className={"p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"} onClick={(e) => { navigateTo('/merchant/finance') }}><div className={"flex items-center justify-between mb-3"}><DollarSign className={"w-8 h-8 text-orange-500"} />
<TrendingUp className={"w-4 h-4 text-green-500"} /></div>
<div className={"text-2xl font-bold"}>¥
{formatMoney(dashboardData.value?.monthlyRevenue || 0)}</div>
<div className={"text-sm text-muted-foreground mt-1"}>本月营收</div></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-base font-semibold flex items-center gap-2"}><Calendar className={"w-5 h-5"} />
 今日预约 </h3>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { navigateTo('/merchant/appointments') }}> 查看全部 
<ArrowRight className={"w-4 h-4 ml-1"} /></Button></div>
{todayAppointments.value?.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 今日暂无预约 </div>) : (<div className={"space-y-3"}>{(todayAppointments.value?.slice(0, 5))?.map((appointment) => (<div className={"flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-gray-100/50 transition-colors"} key={appointment.id}><div className={"flex items-center gap-3"}><div className={"w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"}><Clock className={"w-5 h-5 text-primary"} /></div>
<div ><div className={"font-medium"}>{appointment.petName}</div>
<div className={"text-sm text-muted-foreground"}>{appointment.serviceName}</div></div></div>
<div className={"text-right"}><div className={"text-sm font-medium"}>{formatTime(appointment.appointmentTime)}</div>
<Badge className={"mt-1"} variant={appointment.status === 'confirmed' ? 'success' : 'warning'}>{appointment.status === 'confirmed' ? '已确认' : '待确认'}</Badge></div></div>))}</div>)}
null</div>
<div className={"p-6 rounded-lg border bg-card"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-base font-semibold flex items-center gap-2"}><ClipboardList className={"w-5 h-5"} />
 待处理订单 </h3>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { navigateTo('/merchant/orders') }}> 查看全部 
<ArrowRight className={"w-4 h-4 ml-1"} /></Button></div>
{pendingOrders.value?.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 暂无待处理订单 </div>) : (<div className={"space-y-3"}>{(pendingOrders.value?.slice(0, 5))?.map((order) => (<div className={"flex items-center justify-between p-3 rounded-lg bg-gray-50/50 hover:bg-gray-100/50 transition-colors"} key={order.id}><div className={"flex items-center gap-3"}><div className={"w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center"}><Package className={"w-5 h-5 text-orange-500"} /></div>
<div ><div className={"font-medium"}>{order.orderNo}</div>
<div className={"text-sm text-muted-foreground"}>{order.customerName}</div></div></div>
<div className={"text-right"}><div className={"text-sm font-medium"}>¥
{order.amount}</div>
<Badge className={"mt-1"} variant={"default"}>{order.status}</Badge></div></div>))}</div>)}
null</div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4 flex items-center gap-2"}><Stethoscope className={"w-5 h-5"} />
 快捷操作 </h3>
<div className={"grid grid-cols-2 gap-3"}><Button className={"h-auto py-4 flex-col"} variant={"outline"} onClick={(e) => { navigateTo('/merchant/examination/new') }}><ClipboardList className={"w-6 h-6 mb-2"} />
<span className={"text-sm"}>新建检查</span></Button>
<Button className={"h-auto py-4 flex-col"} variant={"outline"} onClick={(e) => { navigateTo('/merchant/prescription/new') }}><Package className={"w-6 h-6 mb-2"} />
<span className={"text-sm"}>开处方</span></Button>
<Button className={"h-auto py-4 flex-col"} variant={"outline"} onClick={(e) => { navigateTo('/merchant/hospitalization/admit') }}><BedDouble className={"w-6 h-6 mb-2"} />
<span className={"text-sm"}>办理住院</span></Button>
<Button className={"h-auto py-4 flex-col"} variant={"outline"} onClick={(e) => { navigateTo('/merchant/appointments/new') }}><Calendar className={"w-6 h-6 mb-2"} />
<span className={"text-sm"}>新建预约</span></Button></div></div>
<div className={"p-6 rounded-lg border bg-card"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-base font-semibold flex items-center gap-2"}><Bell className={"w-5 h-5"} />
 系统通知 </h3>
<Badge variant={"secondary"}>{recentNotifications.value?.length}</Badge></div>
{recentNotifications.value?.length === 0 ? (<div className={"text-center py-6 text-muted-foreground text-sm"}> 暂无新通知 </div>) : (<div className={"space-y-3"}>{(recentNotifications.value?.slice(0, 5))?.map((notification) => (<div className={"p-3 rounded-lg bg-gray-50/50"} key={notification.id}><div className={"text-sm font-medium"}>{notification.title}</div>
<div className={"text-xs text-muted-foreground mt-1"}>{notification.content}</div>
<div className={"text-xs text-muted-foreground mt-2"}>{notification.time}</div></div>))}</div>)}
null</div></div></div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
