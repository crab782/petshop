// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/predictions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, onUnmounted } from '@/migration/compat'
import {
  TrendingUp,
  LineChart,
  Clock,
  Download,
  RefreshCw,
  Settings,
  Play,
  Loader2
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type {
  RevenueForecast,
  OrderForecast,
  UserGrowthForecast,
  PredictionModel
} from '@/api/bi/predictions'
import {
  getRevenueForecast,
  getOrderForecast,
  getUserGrowthForecast,
  getPredictionModels
} from '@/api/bi/predictions'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const activeTab = ref('revenue')
const predictionPeriod = ref(3)
const showConfigDialog = ref(false)
const configForm = reactive({
  confidenceLevel: 95,
  includeSeasonality: true,
  algorithm: 'time_series'
})

const revenueData = ref<RevenueForecast | null>(null)
const orderData = ref<OrderForecast | null>(null)
const userData = ref<UserGrowthForecast | null>(null)
const models = ref<PredictionModel[]>([])
const modelStatus = ref<Record<string, string>>({})

const chartRefs = {
  revenueTrend: ref<HTMLElement | null>(null),
  revenueCategory: ref<HTMLElement | null>(null),
  orderTrend: ref<HTMLElement | null>(null),
  orderType: ref<HTMLElement | null>(null),
  userGrowth: ref<HTMLElement | null>(null),
  userChurn: ref<HTMLElement | null>(null)
}

const chartInstances = ref<Record<string, echarts.ECharts | null>>({})

const periodOptions = [
  { value: 1, label: '1 个月' },
  { value: 3, label: '3 个月' },
  { value: 6, label: '6 个月' },
  { value: 12, label: '12 个月' }
]

const algorithmOptions = [
  { value: 'time_series', label: '时间序列' },
  { value: 'linear_regression', label: '线性回归' },
  { value: 'random_forest', label: '随机森林' },
  { value: 'neural_network', label: '神经网络' }
]

const tabs = [
  { value: 'revenue', label: '营收预测' },
  { value: 'order', label: '订单预测' },
  { value: 'user', label: '用户增长预测' }
]

const loadPredictionData = async () => {
  loading.value = true
  try {
    if (activeTab.value === 'revenue') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeByCategory: true,
        includeByMerchant: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      revenueData.value = await getRevenueForecast(params)
      initRevenueCharts()
    } else if (activeTab.value === 'order') {
      const params = {
        horizon: predictionPeriod.value * 30,
        horizonUnit: 'day' as const,
        includeByType: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      orderData.value = await getOrderForecast(params)
      initOrderCharts()
    } else if (activeTab.value === 'user') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeChurn: true,
        includeSegments: true
      }
      userData.value = await getUserGrowthForecast(params)
      initUserCharts()
    }
  } catch (error) {
    console.error('加载预测数据失败')
  } finally {
    loading.value = false
  }
}

const loadModels = async () => {
  try {
    const res = await getPredictionModels({ pageSize: 50 })
    models.value = res.list || []
    modelStatus.value = {}
    models.value.forEach(model => {
      modelStatus.value[model.type] = model.status
    })
  } catch (error) {
    console.error('加载模型列表失败', error)
  }
}

const initChart = (refKey: keyof typeof chartRefs, option: EChartsOption) => {
  const ref = chartRefs[refKey]
  if (!ref.value) return

  if (!chartInstances.value[refKey]) {
    chartInstances.value[refKey] = echarts.init(ref.value)
  }
  
  const chart = chartInstances.value[refKey]
  chart?.setOption(option)
  
    const __compatWindowListener1 = () => {
      chart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

const initRevenueCharts = () => {
  if (!revenueData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '营收预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间下限', '置信区间上限'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: revenueData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      },
      {
        name: '置信区间下限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.lower) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      },
      {
        name: '置信区间上限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.upper) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      }
    ]
  }

  const categoryOption: EChartsOption = {
    title: {
      text: '分类营收预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: revenueData.value.byCategory?.map(c => c.category) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('revenueTrend', trendOption)
  initChart('revenueCategory', categoryOption)
}

const initOrderCharts = () => {
  if (!orderData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '订单量预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: orderData.value.byDay?.map(d => d.date) || []
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      }
    ]
  }

  const typeOption: EChartsOption = {
    title: {
      text: '服务类型订单预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: orderData.value.byServiceType?.map(s => s.serviceType) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('orderTrend', trendOption)
  initChart('orderType', typeOption)
}

const initUserCharts = () => {
  if (!userData.value) return

  const growthOption: EChartsOption = {
    title: {
      text: '用户增长预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['总用户数', '新增用户', '流失用户'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '总用户数',
        type: 'line',
        data: userData.value.byMonth?.map(m => m.total) || [],
        itemStyle: { color: '#409eff' },
        areaStyle: {
          opacity: 0.1
        }
      },
      {
        name: '新增用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.new) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '流失用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.churn) || [],
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }

  const churnOption: EChartsOption = {
    title: {
      text: '用户流失预测分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['流失率', '风险用户数'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.churnPrediction?.bySegment?.map(s => s.segment) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '流失率 (%)',
        position: 'left'
      },
      {
        type: 'value',
        name: '风险用户数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '流失率',
        type: 'line',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.churnRate * 100) || [],
        itemStyle: { color: '#f56c6c' },
        yAxisIndex: 0
      },
      {
        name: '风险用户数',
        type: 'bar',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.atRiskUsers) || [],
        itemStyle: { color: '#e6a23c' },
        yAxisIndex: 1
      }
    ]
  }

  initChart('userGrowth', growthOption)
  initChart('userChurn', churnOption)
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  loadPredictionData()
}

const handlePeriodChange = () => {
  loadPredictionData()
}

const handleRefresh = () => {
  loadPredictionData()
  loadModels()
}

const handleExport = () => {
  console.log('导出功能开发中')
}

const handleTrainModel = async (type: string) => {
  console.log(`开始训练${type}预测模型...`)
}

const handleOpenConfig = () => {
  showConfigDialog.value = true
}

onMounted(() => {
  loadPredictionData()
  loadModels()
})

onUnmounted(() => {
  Object.values(chartInstances.value).forEach(chart => {
    chart?.dispose()
  })
})

    return { __jsx: () => (
<div className={"vs-uzlxpd bi-predictions space-y-6"}><div className={"flex justify-between items-center"}><h2 className={"text-2xl font-bold text-gray-900 flex items-center gap-2"}><TrendingUp className={"w-6 h-6"} />
 预测分析 </h2>
<div className={"flex gap-3 items-center"}><Select value={predictionPeriod.value} onValueChange={(v) => { predictionPeriod.value = v }} onValueChange={(v) => { handlePeriodChange }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"选择周期"} /></SelectTrigger>
<SelectContent >{(periodOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select>
<Button variant={"outline"} onClick={handleOpenConfig}><Settings className={"w-4 h-4 mr-2"} />
 配置 </Button>
<Button variant={"outline"} onClick={handleRefresh}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button>
<Button onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex gap-1 border-b"}>{(tabs)?.map((tab) => (<button key={tab.value} onClick={(e) => { handleTabChange(tab.value) }} className={cn("", [
                'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px',
                activeTab.value === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              ])}>{tab.label}</button>))}</div>
<div className={"flex items-center gap-2"}>{modelStatus.value[activeTab.value] ? (<Badge variant={modelStatus.value[activeTab.value] === 'active' ? 'default' : 'secondary'}>{modelStatus.value[activeTab.value] !== 'active' ? (<Loader2 className={"w-3 h-3 mr-1 animate-spin"} />) : null}
 
{modelStatus.value[activeTab.value] === 'active' ? '模型正常' : '模型训练中'}</Badge>) : null}</div></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-12"}><Loader2 className={"w-6 h-6 animate-spin text-gray-400"} /></div>) : (<div className={"prediction-content min-h-[400px]"}><><div className={"grid grid-cols-4 gap-6 mb-6"}><Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预测总营收</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}> ¥
{revenueData.value?.total?.predicted?.toLocaleString()}</div>
<div className={cn("text-sm font-bold", revenueData.value?.total?.growth >= 0 ? 'text-green-600' : 'text-red-600')}>{revenueData.value?.total?.growth >= 0 ? '↑' : '↓'}
 
{Math.abs(revenueData.value?.total?.growth || 0)}
% </div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>当前营收</div>
<div className={"text-2xl font-bold text-gray-900"}> ¥
{revenueData.value?.total?.current?.toLocaleString()}</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预测置信度</div>
<div className={"text-2xl font-bold text-gray-900"}>{(revenueData.value?.total?.confidence || 0) * 100}
% </div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>增长趋势</div>
<div className={cn("text-2xl font-bold", revenueData.value?.total?.growth >= 0 ? 'text-green-600' : 'text-red-600')}>{revenueData.value?.total?.growth >= 0 ? '↑' : '↓'}
 
{Math.abs(revenueData.value?.total?.growth || 0)}
% </div></CardContent></Card></div>
<div className={"space-y-6"}><div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></>
<><div className={"grid grid-cols-4 gap-6 mb-6"}><Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预测总订单</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>{orderData.value?.total?.predicted?.toLocaleString()}</div>
<div className={cn("text-sm font-bold", orderData.value?.total?.growth >= 0 ? 'text-green-600' : 'text-red-600')}>{orderData.value?.total?.growth >= 0 ? '↑' : '↓'}
 
{Math.abs(orderData.value?.total?.growth || 0)}
% </div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>当前订单</div>
<div className={"text-2xl font-bold text-gray-900"}>{orderData.value?.total?.current?.toLocaleString()}</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预测置信度</div>
<div className={"text-2xl font-bold text-gray-900"}>{(orderData.value?.total?.confidence || 0) * 100}
% </div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>高峰时段</div>
<div className={"text-lg font-bold text-gray-900"}>{orderData.value?.seasonality?.peakDays?.slice(0, 2)?.join(', ') || '暂无'}</div></CardContent></Card></div>
<div className={"space-y-6"}><div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></>
<><div className={"grid grid-cols-4 gap-6 mb-6"}><Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预测总用户</div>
<div className={"text-2xl font-bold text-gray-900 mb-2"}>{userData.value?.total?.predicted?.toLocaleString()}</div>
<div className={cn("text-sm font-bold", userData.value?.total?.growth >= 0 ? 'text-green-600' : 'text-red-600')}>{userData.value?.total?.growth >= 0 ? '↑' : '↓'}
 
{Math.abs(userData.value?.total?.growth || 0)}
% </div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>当前用户</div>
<div className={"text-2xl font-bold text-gray-900"}>{userData.value?.total?.current?.toLocaleString()}</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预计新增</div>
<div className={"text-2xl font-bold text-green-600"}> +
{userData.value?.total?.newUsers?.toLocaleString()}</div></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"text-sm text-gray-500 mb-3"}>预计流失</div>
<div className={"text-2xl font-bold text-red-600"}> -
{userData.value?.total?.churnUsers?.toLocaleString()}</div></CardContent></Card></div>
<div className={"space-y-6"}><div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"w-full border border-gray-200 rounded-lg p-4 bg-white"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></>
{!loading.value && ((!revenueData.value && activeTab.value === 'revenue') || (!orderData.value && activeTab.value === 'order') || (!userData.value && activeTab.value === 'user')) ? (<div className={"text-center py-12 text-gray-500"}> 暂无预测数据 </div>) : null}</div>)}
null</CardContent></Card>
<Dialog open={showConfigDialog.value} onOpenChange={(v) => { showConfigDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >预测配置</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >置信水平: 
{configForm.confidenceLevel}
%</Label>
<input className={"w-full"} type={"range"} value={configForm.confidenceLevel ?? ''} onChange={(e) => { configForm.confidenceLevel = e.target.value }} min={"80"} max={"99"} step={"1"} /></div>
<div className={"flex items-center justify-between"}><Label >季节性因素</Label>
<input className={"h-4 w-4"} type={"checkbox"} value={configForm.includeSeasonality ?? ''} onChange={(e) => { configForm.includeSeasonality = e.target.checked }} /></div>
<div className={"space-y-2"}><Label >预测算法</Label>
<Select value={configForm.algorithm} onValueChange={(v) => { configForm.algorithm = v }}><SelectTrigger ><SelectValue placeholder={"请选择算法"} /></SelectTrigger>
<SelectContent >{(algorithmOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showConfigDialog.value = false }}>取消</Button>
<Button onClick={(e) => { showConfigDialog.value = false; handleRefresh() }}>保存并刷新</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
