// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/home/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { RefreshCw, AlertCircle } from '@/migration/compat/icons'
import { useAsync } from '@/migration/compat/composables'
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



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const {
  data: dashboardData,
  loading: statsLoading,
  error: statsError,
  execute: fetchDashboard
} = useAsync<DashboardStats>(getMerchantDashboard)

const {
  data: ordersData,
  loading: ordersLoading,
  error: ordersError,
  execute: fetchOrders
} = useAsync<RecentOrder[]>(() => getRecentOrders(5))

const {
  data: reviewsData,
  loading: reviewsLoading,
  error: reviewsError,
  execute: fetchReviews
} = useAsync<RecentReview[]>(() => getRecentReviews(5))

const stats = computed(() => {
  if (!dashboardData.value) return []
  
  const data = dashboardData.value
  return [
    {
      title: '今日销售额',
      value: `¥${data.todayRevenue.toLocaleString()}`,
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
{statsError.value ? (<div className={"col-span-full bg-white rounded-lg shadow-md p-6"}><div className={"text-center text-gray-500"}><AlertCircle className={"w-10 h-10 mx-auto mb-2 text-gray-400"} />
<p className={"mb-2"}>加载统计数据失败</p>
<Button size={"sm"} onClick={retryStats}>重试</Button></div></div>) : ((stats.value)?.map((stat, index) => (<MerchantCard key={index} title={stat.title} value={stat.value} subtitle={stat.subtitle} icon={stat.icon} iconColor={stat.iconColor} />)))}
{(stats.value)?.map((stat, index) => (<MerchantCard key={index} title={stat.title} value={stat.value} subtitle={stat.subtitle} icon={stat.icon} iconColor={stat.iconColor} />))}</div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><div className={"bg-white rounded-lg shadow-md p-6"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-lg font-semibold text-gray-700"}>最近订单</h3>
<RouterLinkCompat className={"text-green-600 hover:underline"} to={"/merchant/appointments"}>查看全部</RouterLinkCompat></div>
{ordersLoading.value ? (<div className={"space-y-3"}>{(3)?.map((i) => (<div className={"animate-pulse"} key={i}><div className={"h-10 bg-gray-200 rounded"} /></div>))}</div>) : ((ordersError.value ? (<div className={"text-center py-8"}><AlertCircle className={"w-10 h-10 mx-auto mb-2 text-gray-400"} />
<p className={"text-gray-500 mb-2"}>加载订单失败</p>
<Button size={"sm"} onClick={retryOrders}>重试</Button></div>) : ((!ordersData.value || ordersData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-inbox text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无订单数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>订单号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>客户</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>服务</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>日期</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>金额</th></tr></thead>
<tbody >{(ordersData.value)?.map((order) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={order.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{order.id}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.customerName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.serviceName}</td>
<td className={"py-3 px-4"}><span className={cn("px-2 py-1 rounded text-xs font-medium", getOrderStatus(order.status).class)}>{getOrderStatus(order.status).text}</span></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(order.appointmentTime)}</td>
<td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{formatPrice(order.totalPrice)}</td></tr>))}</tbody></table></div>)))))}
{ordersError.value ? (<div className={"text-center py-8"}><AlertCircle className={"w-10 h-10 mx-auto mb-2 text-gray-400"} />
<p className={"text-gray-500 mb-2"}>加载订单失败</p>
<Button size={"sm"} onClick={retryOrders}>重试</Button></div>) : ((!ordersData.value || ordersData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-inbox text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无订单数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>订单号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>客户</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>服务</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>日期</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>金额</th></tr></thead>
<tbody >{(ordersData.value)?.map((order) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={order.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{order.id}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.customerName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.serviceName}</td>
<td className={"py-3 px-4"}><span className={cn("px-2 py-1 rounded text-xs font-medium", getOrderStatus(order.status).class)}>{getOrderStatus(order.status).text}</span></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(order.appointmentTime)}</td>
<td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{formatPrice(order.totalPrice)}</td></tr>))}</tbody></table></div>)))}
{!ordersData.value || ordersData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-inbox text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无订单数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>订单号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>客户</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>服务</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>日期</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>金额</th></tr></thead>
<tbody >{(ordersData.value)?.map((order) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={order.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{order.id}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.customerName}</td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{order.serviceName}</td>
<td className={"py-3 px-4"}><span className={cn("px-2 py-1 rounded text-xs font-medium", getOrderStatus(order.status).class)}>{getOrderStatus(order.status).text}</span></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(order.appointmentTime)}</td>
<td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{formatPrice(order.totalPrice)}</td></tr>))}</tbody></table></div>)}
null</div>
<div className={"bg-white rounded-lg shadow-md p-6"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-lg font-semibold text-gray-700"}>最近评价</h3>
<RouterLinkCompat className={"text-green-600 hover:underline"} to={"/merchant/reviews"}>查看全部</RouterLinkCompat></div>
{reviewsLoading.value ? (<div className={"space-y-3"}>{(3)?.map((i) => (<div className={"animate-pulse space-y-2"} key={i}><div className={"h-4 bg-gray-200 rounded w-1/4"} />
<div className={"h-4 bg-gray-200 rounded w-3/4"} />
<div className={"h-4 bg-gray-200 rounded w-1/2"} /></div>))}</div>) : ((reviewsError.value ? (<div className={"text-center py-8"}><AlertCircle className={"w-10 h-10 mx-auto mb-2 text-gray-400"} />
<p className={"text-gray-500 mb-2"}>加载评价失败</p>
<Button size={"sm"} onClick={retryReviews}>重试</Button></div>) : ((!reviewsData.value || reviewsData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-comment-o text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无评价数据</p></div>) : (<div className={"space-y-4"}>{(reviewsData.value)?.map((review) => (<ReviewCard key={review.id} name={review.userName} avatar={review.userAvatar} rating={review.rating} date={formatDate(review.reviewTime)} content={review.content} serviceType={review.serviceName} />))}</div>)))))}
{reviewsError.value ? (<div className={"text-center py-8"}><AlertCircle className={"w-10 h-10 mx-auto mb-2 text-gray-400"} />
<p className={"text-gray-500 mb-2"}>加载评价失败</p>
<Button size={"sm"} onClick={retryReviews}>重试</Button></div>) : ((!reviewsData.value || reviewsData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-comment-o text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无评价数据</p></div>) : (<div className={"space-y-4"}>{(reviewsData.value)?.map((review) => (<ReviewCard key={review.id} name={review.userName} avatar={review.userAvatar} rating={review.rating} date={formatDate(review.reviewTime)} content={review.content} serviceType={review.serviceName} />))}</div>)))}
{!reviewsData.value || reviewsData.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><i className={"fa fa-comment-o text-gray-400 text-2xl"} /></div>
<p className={"text-gray-500"}>暂无评价数据</p></div>) : (<div className={"space-y-4"}>{(reviewsData.value)?.map((review) => (<ReviewCard key={review.id} name={review.userName} avatar={review.userAvatar} rating={review.rating} date={formatDate(review.reviewTime)} content={review.content} serviceType={review.serviceName} />))}</div>)}
null</div></div></div>
    ) }
  })
  return __vm.__jsx()
}
