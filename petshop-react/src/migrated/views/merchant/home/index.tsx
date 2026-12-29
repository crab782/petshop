// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/home/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { RefreshCw, AlertCircle } from '@/migration/compat/icons'
import { createAsync } from '@/migration/compat/useAsync'
import {
  getMerchantDashboard,
  getRecentOrders,
  getRecentReviews,
  type DashboardStats,
  type RecentOrder,
  type RecentReview
} from '@/api/merchant'
import { MerchantCard } from '@/components/StatCard'
import { ReviewCard } from '@/components/business/ReviewCard'
import { Button } from '@/components/ui/button'
import './index.migrated.css'
import { RouterLinkCompat } from '@/migration/compat/jsx'
const todayRevenue: any = undefined




export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = createAsync<DashboardStats>(getMerchantDashboard)

const {
  data: ordersData,
  loading: ordersLoading,
  error: ordersError,
  execute: fetchOrders
} = createAsync<RecentOrder[]>(() => getRecentOrders(5))

const {
  data: reviewsData,
  loading: reviewsLoading,
  error: reviewsError,
  execute: fetchReviews
} = createAsync<RecentReview[]>(() => getRecentReviews(5))

const stats = computed(() => {
  if (!dashboardData.value) return []
  
  const data = dashboardData.value
  return [
    {
      title: '今日销售额',
      value: `¥${data.Number(todayRevenue ?? 0).toLocaleString()}`,
      subtitle: `较上月增长 ${data.revenueGrowth}%`,
      icon: 'fa fa-line-chart',
      iconColor: 'primary'
    },
    {
      title: '今日订单数',
      value: data.todayOrders.toString(),
      subtitle: `较上月增长 ${data.orderGrowth}%`,
      icon: 'fa fa-shopping-cart',
      iconColor: 'secondary'
    },
    {
      title: '待处理预约',
      value: data.pendingAppointments.toString(),
      subtitle: '待确认处理',
      icon: 'fa fa-clock-o',
      iconColor: 'orange-500'
    },
    {
      title: '平均评分',
      value: data.avgRating.toFixed(1),
      subtitle: `基于 ${data.ratingCount} 条评价`,
      icon: 'fa fa-star',
      iconColor: 'blue-500'
    }
  ]
})

const orderStatusMap: Record<string, { text: string; class: string }> = {
  pending: { text: '待处理', class: 'bg-yellow-100 text-yellow-800' },
  confirmed: { text: '已确认', class: 'bg-blue-100 text-blue-800' },
  completed: { text: '已完成', class: 'bg-green-100 text-green-800' },
  cancelled: { text: '已取消', class: 'bg-gray-100 text-gray-800' }
}

const getOrderStatus = (status: string) => {
  return orderStatusMap[status] || { text: status, class: 'bg-gray-100 text-gray-800' }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

const loadAllData = async () => {
  await Promise.all([
    fetchDashboard(),
    fetchOrders(),
    fetchReviews()
  ])
}

const retryStats = () => {
  fetchDashboard()
}

const retryOrders = () => {
  fetchOrders()
}

const retryReviews = () => {
  fetchReviews()
}

const showError = (message: string) => {
  toast.error(message)
}

onMounted(() => {
  loadAllData()
})

    return { __jsx: () => (
<div className={"vs-4dkw7t merchant-dashboard"}><h2 className={"text-2xl font-bold text-gray-800 mb-6"}>商家后台首页</h2>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"}><>{(4)?.map((i) => (<div className={"bg-white rounded-lg shadow-md p-6"} key={i}><div className={"animate-pulse space-y-3"}><div className={"h-4 bg-gray-200 rounded w-1/2"} />
<div className={"h-8 bg-gray-200 rounded w-3/4"} />
<div className={"h-3 bg-gray-200 rounded w-1/3"} /></div></div>))}</>
null
{(stats.value)?.map((stat, index) => (<MerchantCard key={index} title={stat.title} value={stat.value} subtitle={stat.subtitle} icon={stat.icon} iconColor={stat.iconColor} />))}</div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><div className={"bg-white rounded-lg shadow-md p-6"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-lg font-semibold text-gray-700"}>最近订单</h3>
<RouterLinkCompat className={"text-green-600 hover:underline"} to={"/merchant/appointments"}>查看全部</RouterLinkCompat></div>
<div className={"space-y-3"}>{(3)?.map((i) => (<div className={"animate-pulse"} key={i}><div className={"h-10 bg-gray-200 rounded"} /></div>))}</div>
null
null
null</div>
<div className={"bg-white rounded-lg shadow-md p-6"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-lg font-semibold text-gray-700"}>最近评价</h3>
<RouterLinkCompat className={"text-green-600 hover:underline"} to={"/merchant/reviews"}>查看全部</RouterLinkCompat></div>
<div className={"space-y-3"}>{(3)?.map((i) => (<div className={"animate-pulse space-y-2"} key={i}><div className={"h-4 bg-gray-200 rounded w-1/4"} />
<div className={"h-4 bg-gray-200 rounded w-3/4"} />
<div className={"h-4 bg-gray-200 rounded w-1/2"} /></div>))}</div>
null
null
null</div></div></div>
    ) }
  })
  return __vm.__jsx()
}
