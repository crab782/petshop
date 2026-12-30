// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/sales/average-order.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { ElCard, ElCol, ElDescriptions, ElDescriptionsItem, ElDivider, ElIcon, ElRadioButton, ElRadioGroup, ElRow, ElTag, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted } from '@/migration/compat'
const { Money, Coin, Wallet, TrendCharts } = ElementPlusIcons
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import './average-order.migrated.css'

export const AverageOrder = AverageOrderPage
export default function AverageOrderPage() {
  const __vm = useCompatSetup(() => {
interface Stats {
  avgOrderValue: number
  avgTrend: number
  maxOrderValue: number
  maxOrderDate: string
  minOrderValue: number
  minOrderDate: string
  medianOrderValue: number
  medianPercentage: number
  industryGap: number
}

interface Suggestion {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  type: 'primary' | 'success' | 'warning'
  icon: any
}

const trendPeriod = ref('30')
const trendChartRef = ref<HTMLElement | null>(null)
const customerChartRef = ref<HTMLElement | null>(null)

let trendChart: ECharts | null = null
let customerChart: ECharts | null = null

const stats = ref<Stats>({
  avgOrderValue: 0,
  avgTrend: 0,
  maxOrderValue: 0,
  maxOrderDate: '',
  minOrderValue: 0,
  minOrderDate: '',
  medianOrderValue: 0,
  medianPercentage: 0,
  industryGap: 0
})

const suggestions: Suggestion[] = [
  {
    title: '组合套餐推荐',
    description: '推出宠物洗护 + 美容的组合套餐，价格优惠 15%，引导客户选择更高价值的服务组合',
    priority: 'high',
    type: 'primary',
    icon: null
  },
  {
    title: '满减活动优化',
    description: '设置满 300 减 30、满 500 减 80 等梯度满减活动，激励客户增加购买金额',
    priority: 'high',
    type: 'success',
    icon: null
  },
  {
    title: '关联商品推荐',
    description: '在客户购买主商品时，推荐相关配件和耗材，如购买宠物粮食时推荐零食和营养品',
    priority: 'medium',
    type: 'warning',
    icon: null
  },
  {
    title: '会员升级激励',
    description: '设置会员等级，高等级会员享受更多优惠，鼓励客户通过消费提升等级',
    priority: 'medium',
    type: 'primary',
    icon: null
  },
  {
    title: '限时加价购',
    description: '在结算页提供加价购选项，如 +99 元可获得价值 199 元的宠物体检服务',
    priority: 'low',
    type: 'success',
    icon: null
  }
]

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date.toISOString().split('T')[0]
  })
  
  const avgOrderData = days.map(() => Number((Math.random() * 80 + 150).toFixed(2)))
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>客单价：¥{c}'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLabel: {
        rotate: 45,
        interval: Math.floor(days.length / 15)
      }
    },
    yAxis: {
      type: 'value',
      name: '客单价',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '客单价',
        type: 'line',
        data: avgOrderData,
        smooth: true,
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.5)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        },
        markLine: {
          data: [
            {
              name: '平均值',
              yAxis: avgOrderData.reduce((a, b) => a + b, 0) / avgOrderData.length,
              lineStyle: {
                color: '#F56C6C',
                type: 'dashed'
              }
            }
          ]
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCustomerChart = () => {
  if (!customerChartRef.value) return
  
  customerChart = echarts.init(customerChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '客户价值',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { 
            value: 156, 
            name: '高价值客户',
            itemStyle: { color: '#F56C6C' }
          },
          { 
            value: 428, 
            name: '普通客户',
            itemStyle: { color: '#409EFF' }
          },
          { 
            value: 272, 
            name: '低价值客户',
            itemStyle: { color: '#909399' }
          }
        ]
      }
    ]
  }
  
  customerChart.setOption(option)
}

const loadStats = () => {
  stats.value = {
    avgOrderValue: 245.68,
    avgTrend: 8.5,
    maxOrderValue: 2899.00,
    maxOrderDate: '2026-04-15',
    minOrderValue: 39.00,
    minOrderDate: '2026-04-22',
    medianOrderValue: 199.00,
    medianPercentage: 65.2,
    industryGap: -12.3
  }
}

const resizeCharts = () => {
  trendChart?.resize()
  customerChart?.resize()
}

onMounted(() => {
  loadStats()
  setTimeout(() => {
    initTrendChart()
    initCustomerChart()
  }, 100)
    const __compatWindowListener1 = resizeCharts
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  trendChart?.dispose()
  customerChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})

    return { __jsx: () => (
<div className={"vs-uxlrug average-order-analysis"}><ElRow className={"mb-4"} gutter={20}><ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><div className={"stat-icon avg"}><ElIcon ><Money  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>平均订单金额</div>
<div className={"stat-value"}>¥
{stats.value?.avgOrderValue}</div>
<div className={"stat-trend"}> 较上月：
<span className={cn("", stats.value?.avgTrend >= 0 ? 'up' : 'down')}>{stats.value?.avgTrend >= 0 ? '+' : ''}
{stats.value?.avgTrend}
% </span></div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><div className={"stat-icon max"}><ElIcon ><Coin  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>最高订单金额</div>
<div className={"stat-value"}>¥
{stats.value?.maxOrderValue}</div>
<div className={"stat-date"}>{stats.value?.maxOrderDate}</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><div className={"stat-icon min"}><ElIcon ><Wallet  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>最低订单金额</div>
<div className={"stat-value"}>¥
{stats.value?.minOrderValue}</div>
<div className={"stat-date"}>{stats.value?.minOrderDate}</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><div className={"stat-icon median"}><ElIcon ><TrendCharts  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>中位数订单金额</div>
<div className={"stat-value"}>¥
{stats.value?.medianOrderValue}</div>
<div className={"stat-trend"}> 占比：
<span >{stats.value?.medianPercentage}
%</span></div></div></div></ElCard></ElCol></ElRow>
<ElRow className={"mb-4"} gutter={20}><ElCol span={16}><ElCard vSlotHeader={() => (<><div ref={__bindRef(trendChartRef)} className={"card-header"}><span >客单价趋势</span>
<ElRadioGroup size={"small"}><ElRadioButton label={"7"}>近 7 天</ElRadioButton>
<ElRadioButton label={"30"}>近 30 天</ElRadioButton></ElRadioGroup></div></>)}><div ref={__bindRef(customerChartRef)} className={"chart-container"} /></ElCard></ElCol>
<ElCol span={8}><ElCard vSlotHeader={() => (<><span >客户价值分层</span></>)}><div className={"chart-container-small"} /></ElCard></ElCol></ElRow>
<ElRow ><ElCol span={24}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >提升客单价建议</span></div></>)}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"当前客单价"}><ElTag type={"primary"}>¥
{stats.value?.avgOrderValue}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"行业平均"}><ElTag type={"info"}>¥280</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"差距"}><span className={cn("", stats.value?.industryGap >= 0 ? 'up' : 'down')}>{stats.value?.industryGap >= 0 ? '高于' : '低于'}
行业 
{Math.abs(stats.value?.industryGap)}
% </span></ElDescriptionsItem>
<ElDescriptionsItem label={"目标客单价"}><ElTag type={"success"}>¥300</ElTag></ElDescriptionsItem></ElDescriptions>
<ElDivider >优化建议</ElDivider>
<ElTimeline >{(suggestions)?.map((suggestion, index) => (<ElTimelineItem key={index} type={suggestion.type} icon={suggestion.icon}><ElCard ><h4 >{suggestion.title}</h4>
<p >{suggestion.description}</p>
<ElTag type={suggestion.priority === 'high' ? 'danger' : suggestion.priority === 'medium' ? 'warning' : 'info'} size={"small"}>{suggestion.priority === 'high' ? '高优先级' : suggestion.priority === 'medium' ? '中优先级' : '低优先级'}</ElTag></ElCard></ElTimelineItem>))}</ElTimeline></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
