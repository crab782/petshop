// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/merchant-home/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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
const router = getRouter()

const loading = ref(false)
const dashboardData = ref<MerchantDashboardData | null>(null)

const todayAppointments = computed(() => dashboardData.value?.todayAppointments || [])
const pendingOrders = computed(() => dashboardData.value?.pendingOrders || [])
const recentNotifications = computed(() => dashboardData.value?.recentNotifications || [])

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return Number(amount ?? 0).toLocaleString()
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
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}
