// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/analysis/shops/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDatePicker, ElForm, ElFormItem, ElInput, ElInputNumber, ElOption, ElRate, ElRow, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, RefreshCw, Search } from '@/migration/compat/icons'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { getMerchantAnalysis } from '@/api/bi/analysis'
import type { MerchantAnalysis } from '@/api/bi/analysis'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'
import { Refresh } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const chartLoading = ref(false)

const merchantAnalysisData = ref<MerchantAnalysis | null>(null)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let activityTrendChartInstance: echarts.ECharts | null = null
let qualityScoreChartInstance: echarts.ECharts | null = null
let healthGaugeChartInstance: echarts.ECharts | null = null
let comparisonChartInstance: echarts.ECharts | null = null

const searchForm = reactive({
  merchantName: '',
  status: '',
  minRating: null,
  maxRating: null
})

const statisticsCards = ref([
  { title: '总商家数', value: 0, growth: 0, unit: '家' },
  { title: '活跃商家数', value: 0, growth: 0, unit: '家' },
  { title: '平均营收', value: 0, growth: 0, unit: '元' },
  { title: '平均评分', value: 0, growth: 0, unit: '分' },
  { title: '合规率', value: 0, growth: 0, unit: '%' },
  { title: '违规率', value: 0, growth: 0, unit: '%' }
])

const shopRankingData = ref([
  { rank: 1, name: '宠物美容店 A', revenue: 125000, orders: 856, rating: 4.9, growth: 15.2 },
  { rank: 2, name: '宠物医院 B', revenue: 98000, orders: 654, rating: 4.8, growth: 12.5 },
  { rank: 3, name: '宠物用品店 C', revenue: 87000, orders: 1203, rating: 4.7, growth: 8.3 },
  { rank: 4, name: '宠物训练中心 D', revenue: 76000, orders: 432, rating: 4.9, growth: 20.1 },
  { rank: 5, name: '宠物寄养店 E', revenue: 65000, orders: 521, rating: 4.6, growth: 5.7 }
])

const initActivityTrendChart = () => {
  const chartDom = document.getElementById('shop-activity-trend')
  if (!chartDom) return
  
  activityTrendChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['订单量', '营收额', '活跃用户'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月']
    },
    yAxis: [
      {
        type: 'value',
        name: '订单量/用户数',
        position: 'left'
      },
      {
        type: 'value',
        name: '营收 (元)',
        position: 'right',
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '订单量',
        type: 'bar',
        barWidth: '20%',
        data: [8500, 9200, 10500, 9800, 11200, 12000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '营收额',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [425000, 460000, 525000, 490000, 560000, 600000],
        itemStyle: { color: '#91cc75' },
        lineStyle: { width: 3 }
      },
      {
        name: '活跃用户',
        type: 'line',
        smooth: true,
        data: [3200, 3500, 3800, 3600, 4000, 4200],
        itemStyle: { color: '#fac858' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  activityTrendChartInstance.setOption(option)
}

const initQualityScoreChart = () => {
  const chartDom = document.getElementById('quality-score-chart')
  if (!chartDom) return
  
  qualityScoreChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '服务质量评分',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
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
          { value: 35, name: '5 星', itemStyle: { color: '#67c23a' } },
          { value: 40, name: '4 星', itemStyle: { color: '#409eff' } },
          { value: 15, name: '3 星', itemStyle: { color: '#e6a23c' } },
          { value: 7, name: '2 星', itemStyle: { color: '#f56c6c' } },
          { value: 3, name: '1 星', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  qualityScoreChartInstance.setOption(option)
}

const initHealthGaugeChart = () => {
  const chartDom = document.getElementById('health-gauge')
  if (!chartDom) return
  
  healthGaugeChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        itemStyle: {
          color: '#5470c6'
        },
        progress: {
          show: true,
          width: 30
        },
        pointer: {
          show: false
        },
        axisLine: {
          lineStyle: {
            width: 30
          }
        },
        axisTick: {
          show: false
        },
        splitLine: {
          length: 15,
          lineStyle: {
            width: 2,
            color: '#999'
          }
        },
        axisLabel: {
          distance: 40,
          color: '#999',
          fontSize: 12
        },
        anchor: {
          show: false
        },
        title: {
          show: false
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-15%'],
          fontSize: 30,
          fontWeight: 'bolder',
          formatter: '{value}%',
          color: 'auto'
        },
        data: [
          {
            value: 85.6,
            name: '店铺健康度'
          }
        ]
      }
    ]
  }
  
  healthGaugeChartInstance.setOption(option)
}

const initComparisonChart = () => {
  const chartDom = document.getElementById('shop-comparison')
  if (!chartDom) return
  
  comparisonChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['营收', '订单量', '评分', '增长率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['店铺 A', '店铺 B', '店铺 C', '店铺 D', '店铺 E']
    },
    yAxis: [
      {
        type: 'value',
        name: '营收/订单',
        position: 'left'
      },
      {
        type: 'value',
        name: '评分/增长率',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '营收',
        type: 'bar',
        barWidth: '15%',
        data: [125000, 98000, 87000, 76000, 65000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '订单量',
        type: 'bar',
        barWidth: '15%',
        data: [856, 654, 1203, 432, 521],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '评分',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [98, 96, 94, 98, 92],
        itemStyle: { color: '#fac858' },
        symbolSize: 10
      },
      {
        name: '增长率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [75, 68, 62, 80, 58],
        itemStyle: { color: '#ee6666' },
        symbolSize: 10
      }
    ]
  }
  
  comparisonChartInstance.setOption(option)
}

const loadMerchantAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    const data = await getMerchantAnalysis({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      includeCompliance: true
    })
    
    merchantAnalysisData.value = data
    
    statisticsCards.value = [
      { title: '总商家数', value: data.totalMerchants, growth: 8.5, unit: '家' },
      { title: '活跃商家数', value: data.activeMerchants, growth: 12.3, unit: '家' },
      { title: '平均营收', value: data.avgRevenue, growth: 15.2, unit: '元' },
      { title: '平均评分', value: data.avgRating, growth: 3.5, unit: '分' },
      { title: '合规率', value: data.complianceRate, growth: 2.1, unit: '%' },
      { title: '违规率', value: data.violationRate, growth: -15.6, unit: '%' }
    ]
    
    setTimeout(() => {
      initActivityTrendChart()
      initQualityScoreChart()
      initHealthGaugeChart()
      initComparisonChart()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('店铺运营数据加载成功')
  } catch (error) {
    console.error('加载店铺运营数据失败:', error)
    ElMessage.error('加载店铺运营数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.info('搜索功能开发中...')
  loadMerchantAnalysis()
}

const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.status = ''
  searchForm.minRating = null
  searchForm.maxRating = null
  loadMerchantAnalysis()
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleResize = () => {
  activityTrendChartInstance?.resize()
  qualityScoreChartInstance?.resize()
  healthGaugeChartInstance?.resize()
  comparisonChartInstance?.resize()
}

onMounted(() => {
  loadMerchantAnalysis()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  activityTrendChartInstance?.dispose()
  qualityScoreChartInstance?.dispose()
  healthGaugeChartInstance?.dispose()
  comparisonChartInstance?.dispose()
})

    return { __jsx: () => (
<div className={"vs-szr8h1 shop-analysis-page"}><div className={"page-header"}><h2 className={"page-title"}>店铺运营分析</h2>
<div className={"header-actions"}><ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} onChange={loadMerchantAnalysis} style={["width: 240px; margin-right: 12px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElButton type={"primary"} icon={Refresh} onClick={loadMerchantAnalysis} loading={loading.value}> 刷新 </ElButton>
<ElButton type={"success"} icon={Download} onClick={handleExport}> 导出 </ElButton></div></div>
<ElCard className={"filter-card"} shadow={"hover"} style={["margin-bottom: 24px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElForm className={"filter-form"} inline={true} model={searchForm}><ElFormItem label={"店铺名称"}><ElInput modelValue={searchForm.merchantName} onUpdate={(v) => { searchForm.merchantName = v }} placeholder={"请输入店铺名称"} clearable={true} style={["width: 200px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择状态"} clearable={true} style={["width: 120px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"营业中"} value={"active"} />
<ElOption label={"休息中"} value={"inactive"} />
<ElOption label={"已禁用"} value={"disabled"} /></ElSelect></ElFormItem>
<ElFormItem label={"最低评分"}><ElInputNumber modelValue={searchForm.minRating} onUpdate={(v) => { searchForm.minRating = v }} min={0} max={5} precision={1} controls-position={"right"} style={["width: 100px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"最高评分"}><ElInputNumber modelValue={searchForm.maxRating} onUpdate={(v) => { searchForm.maxRating = v }} min={0} max={5} precision={1} controls-position={"right"} style={["width: 100px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>搜索</ElButton>
<ElButton onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElRow className={"statistics-row"} gutter={20}>{(statisticsCards.value)?.map((stat, index) => (<ElCol span={4} key={index}><ElCard className={"statistic-card"} shadow={"hover"}><div className={"statistic-content"}><div className={"statistic-label"}>{stat.title}</div>
<div className={"statistic-value"}>{typeof stat.value === 'number' ? stat.value?.toLocaleString() : stat.value}
 
<span className={"statistic-unit"}>{stat.unit}</span></div>
<div className={cn("statistic-growth", { 'positive': stat.growth > 0, 'negative': stat.growth < 0 })}><span >{stat.growth > 0 ? '↑' : '↓'}
 
{Math.abs(stat.growth)}
%</span></div></div></ElCard></ElCol>))}</ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={16}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >店铺活动趋势</span>
<ElTag type={"info"}>多维度分析</ElTag></div></>)}><div className={"chart-container"} id={"shop-activity-trend"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={8}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >服务质量评分</span>
<ElTag type={"info"}>评分分布</ElTag></div></>)}><div className={"chart-container"} id={"quality-score-chart"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={12}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >店铺健康度</span>
<ElTag type={"success"}>综合评估</ElTag></div></>)}><div className={"chart-container"} id={"health-gauge"} style={["height: 300px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={12}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >店铺排行榜 TOP5</span>
<ElTag type={"warning"}>营收排名</ElTag></div></>)}><ElTable data={shopRankingData.value} showHeader={true} height={"300"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"index"} label={"排名"} width={"60"} align={"center"} vSlotDefault={({ $index }) => (<><ElTag type={$index === 0 ? 'warning' : $index === 1 ? '' : $index === 2 ? '' : 'info'} size={"small"} effect={"dark"}>{$index + 1}</ElTag></>)} />
<ElTableColumn prop={"name"} label={"店铺名称"} />
<ElTableColumn prop={"revenue"} label={"营收 (元)"} align={"right"} vSlotDefault={({ row }) => (<>{row.revenue.toLocaleString()}</>)} />
<ElTableColumn prop={"orders"} label={"订单量"} align={"right"} />
<ElTableColumn prop={"rating"} label={"评分"} align={"center"} vSlotDefault={({ row }) => (<><ElRate modelValue={row.rating} onUpdate={(v) => { row.rating = v }} disabled={true} text-color={"#ff9900"} size={"small"} /></>)} />
<ElTableColumn prop={"growth"} label={"增长率"} align={"right"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-success': row.growth > 0, 'text-danger': row.growth < 0 })}>{row.growth > 0 ? '+' : ''}
{row.growth}
% </span></>)} /></ElTable></ElCard></ElCol></ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={24}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >店铺多维度对比</span>
<ElTag type={"info"}>综合对比</ElTag></div></>)}><div className={"chart-container"} id={"shop-comparison"} style={["height: 350px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
