// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/data-statistics/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, onMounted, onBeforeUnmount } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Users, Store, ShoppingCart, DollarSign } from '@/migration/compat/icons'
import { getOverviewData, getUserGrowthTrend, getOrderTrend, type OverviewData } from '@/api/admin/dataStatistics'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const userGrowthChartRef = ref<HTMLElement>()
const orderTrendChartRef = ref<HTMLElement>()

let userGrowthChart: echarts.ECharts | null = null
let orderTrendChart: echarts.ECharts | null = null

const overview = ref<OverviewData>({
  totalUsers: 0,
  newUsersToday: 0,
  activeShops: 0,
  totalShops: 0,
  todayOrders: 0,
  orderCompletionRate: 0,
  todayRevenue: 0,
  revenueChange: 0
})

const navigateTo = (path: string) => {
  router.push(path)
}

const loadOverviewData = async () => {
  try {
    overview.value = await getOverviewData()
  } catch {
    console.error('加载概览数据失败')
  }
}

const initUserGrowthChart = async () => {
  if (!userGrowthChartRef.value) return
  
  try {
    const trendData = await getUserGrowthTrend(7)
    
    if (!userGrowthChart) {
      userGrowthChart = echarts.init(userGrowthChartRef.value)
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trendData.map(item => item.date) },
      yAxis: { type: 'value' },
      series: [{
        name: '新增用户',
        type: 'line',
        smooth: true,
        data: trendData.map(item => item.count),
        itemStyle: { color: '#3b82f6' },
        lineStyle: { width: 3 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.1)' }
          ])
        }
      }]
    }
    
    userGrowthChart.setOption(option)
  } catch {
    console.error('初始化用户增长图表失败')
  }
}

const initOrderTrendChart = async () => {
  if (!orderTrendChartRef.value) return
  
  try {
    const trendData = await getOrderTrend(7)
    
    if (!orderTrendChart) {
      orderTrendChart = echarts.init(orderTrendChartRef.value)
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trendData.map(item => item.date) },
      yAxis: { type: 'value' },
      series: [{
        name: '订单数',
        type: 'bar',
        data: trendData.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }]
    }
    
    orderTrendChart.setOption(option)
  } catch {
    console.error('初始化订单趋势图表失败')
  }
}

const handleResize = () => {
  userGrowthChart?.resize()
  orderTrendChart?.resize()
}

onMounted(() => {
  loadOverviewData()
  initUserGrowthChart()
  initOrderTrendChart()
    const __compatWindowListener1 = handleResize
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  userGrowthChart?.dispose()
  orderTrendChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-g0lz21 p-5"}><Card className={"mb-5"}><div className={"p-4"}><h2 className={"text-2xl font-bold text-gray-900 mb-2"}>数据统计</h2>
<p className={"text-sm text-gray-500"}>平台运营数据汇总与分析</p></div></Card>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-5 mb-5"}><Card className={"cursor-pointer hover:shadow-lg transition-shadow"} onClick={(e) => { navigateTo('/admin/data-statistics/users') }}><div className={"p-5 text-center"}><div className={"w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"}><Users className={"w-7 h-7 text-blue-500"} /></div>
<h3 className={"text-base font-semibold text-gray-900 mb-2"}>用户统计</h3>
<p className={"text-sm text-gray-500"}>用户增长、活跃度与画像分析</p></div></Card>
<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} onClick={(e) => { navigateTo('/admin/data-statistics/shops') }}><div className={"p-5 text-center"}><div className={"w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"}><Store className={"w-7 h-7 text-green-500"} /></div>
<h3 className={"text-base font-semibold text-gray-900 mb-2"}>店铺统计</h3>
<p className={"text-sm text-gray-500"}>店铺增长、状态与地区分布</p></div></Card>
<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} onClick={(e) => { navigateTo('/admin/data-statistics/orders') }}><div className={"p-5 text-center"}><div className={"w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"}><ShoppingCart className={"w-7 h-7 text-purple-500"} /></div>
<h3 className={"text-base font-semibold text-gray-900 mb-2"}>订单统计</h3>
<p className={"text-sm text-gray-500"}>订单数量、状态与类型分析</p></div></Card>
<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} onClick={(e) => { navigateTo('/admin/data-statistics/revenue') }}><div className={"p-5 text-center"}><div className={"w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4"}><DollarSign className={"w-7 h-7 text-yellow-500"} /></div>
<h3 className={"text-base font-semibold text-gray-900 mb-2"}>收益统计</h3>
<p className={"text-sm text-gray-500"}>收益趋势、构成与退款分析</p></div></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>核心数据概览</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 p-5"}><div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>总用户数</div>
<div className={"text-3xl font-bold text-blue-500"}>{overview.value?.totalUsers}</div>
<div className={"text-xs text-gray-500 mt-2"}>今日新增 
{overview.value?.newUsersToday}</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>营业店铺</div>
<div className={"text-3xl font-bold text-green-500"}>{overview.value?.activeShops}</div>
<div className={"text-xs text-gray-500 mt-2"}>总店铺 
{overview.value?.totalShops}
 家</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>今日订单</div>
<div className={"text-3xl font-bold text-purple-500"}>{overview.value?.todayOrders}</div>
<div className={"text-xs text-gray-500 mt-2"}>完成率 
{overview.value?.orderCompletionRate}
%</div></div>
<div className={"text-center"}><div className={"text-sm text-gray-500 mb-2"}>今日收益</div>
<div className={"text-3xl font-bold text-yellow-500"}>¥
{overview.value?.todayRevenue.toFixed(2)}</div>
<div className={"text-xs text-gray-500 mt-2"}>较昨日 
{overview.value?.revenueChange}
%</div></div></div></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-5 mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>近7日用户增长</h3></div>
<div className={"w-full"} ref={__bindRef(userGrowthChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card>
<Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>近7日订单趋势</h3></div>
<div className={"w-full"} ref={__bindRef(orderTrendChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>快捷操作</h3></div>
<div className={"grid grid-cols-2 md:grid-cols-4 gap-4 p-5"}><Button className={"h-20 flex-col gap-2"} variant={"outline"} onClick={(e) => { navigateTo('/admin/data-statistics/users') }}><Users className={"w-5 h-5"} />
<span >查看用户统计</span></Button>
<Button className={"h-20 flex-col gap-2"} variant={"outline"} onClick={(e) => { navigateTo('/admin/data-statistics/shops') }}><Store className={"w-5 h-5"} />
<span >查看店铺统计</span></Button>
<Button className={"h-20 flex-col gap-2"} variant={"outline"} onClick={(e) => { navigateTo('/admin/data-statistics/orders') }}><ShoppingCart className={"w-5 h-5"} />
<span >查看订单统计</span></Button>
<Button className={"h-20 flex-col gap-2"} variant={"outline"} onClick={(e) => { navigateTo('/admin/data-statistics/revenue') }}><DollarSign className={"w-5 h-5"} />
<span >查看收益统计</span></Button></div></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}
