// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/analysis/marketing/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDatePicker, ElForm, ElFormItem, ElInput, ElOption, ElRow, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, RefreshCw, Search } from '@/migration/compat/icons'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'
import { Refresh } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const chartLoading = ref(false)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let participationChartInstance: echarts.ECharts | null = null
let conversionFunnelInstance: echarts.ECharts | null = null
let roiChartInstance: echarts.ECharts | null = null
let channelRadarInstance: echarts.ECharts | null = null

const searchForm = reactive({
  campaignName: '',
  campaignType: '',
  status: '',
  channel: ''
})

const campaignTypeOptions = [
  { label: '全部', value: '' },
  { label: '满减活动', value: 'discount' },
  { label: '新用户优惠', value: 'new_user' },
  { label: '节日促销', value: 'festival' },
  { label: '会员专享', value: 'vip' },
  { label: '限时抢购', value: 'flash_sale' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '进行中', value: 'active' },
  { label: '已结束', value: 'ended' },
  { label: '未开始', value: 'pending' }
]

const channelOptions = [
  { label: '全部', value: '' },
  { label: '微信', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '微博', value: 'weibo' },
  { label: '抖音', value: 'douyin' },
  { label: '官网', value: 'website' }
]

const statisticsCards = ref([
  { title: '活动总数', value: 0, growth: 0, unit: '个' },
  { title: '参与用户数', value: 0, growth: 0, unit: '人' },
  { title: '总转化率', value: 0, growth: 0, unit: '%' },
  { title: '总 ROI', value: 0, growth: 0, unit: '' },
  { title: '活动收入', value: 0, growth: 0, unit: '元' },
  { title: '平均获客成本', value: 0, growth: 0, unit: '元' }
])

const campaignComparisonData = ref([
  {
    name: '双 11 大促',
    type: '节日促销',
    channel: '全渠道',
    participants: 15680,
    conversionRate: 25.6,
    revenue: 1256000,
    cost: 180000,
    roi: 6.98,
    status: 'ended'
  },
  {
    name: '新用户专享',
    type: '新用户优惠',
    channel: '微信',
    participants: 8520,
    conversionRate: 32.5,
    revenue: 425000,
    cost: 85000,
    roi: 5.0,
    status: 'active'
  },
  {
    name: '会员日特惠',
    type: '会员专享',
    channel: '官网',
    participants: 5240,
    conversionRate: 45.2,
    revenue: 520000,
    cost: 65000,
    roi: 8.0,
    status: 'active'
  },
  {
    name: '春节特惠',
    type: '节日促销',
    channel: '全渠道',
    participants: 12350,
    conversionRate: 28.3,
    revenue: 985000,
    cost: 150000,
    roi: 6.57,
    status: 'ended'
  },
  {
    name: '限时秒杀',
    type: '限时抢购',
    channel: '抖音',
    participants: 9860,
    conversionRate: 38.5,
    revenue: 658000,
    cost: 98000,
    roi: 6.71,
    status: 'active'
  }
])

const initParticipationChart = () => {
  const chartDom = document.getElementById('participation-stats')
  if (!chartDom) return
  
  participationChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['参与人数', '转化人数', '活动数量'],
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
        name: '人数',
        position: 'left'
      },
      {
        type: 'value',
        name: '活动数量',
        position: 'right'
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'bar',
        barWidth: '20%',
        data: [8500, 9200, 10500, 9800, 11200, 12000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '转化人数',
        type: 'bar',
        barWidth: '20%',
        data: [3200, 3500, 3800, 3600, 4000, 4200],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '活动数量',
        type: 'line',
        smooth: true,
        data: [12, 15, 18, 14, 20, 22],
        itemStyle: { color: '#fac858' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  participationChartInstance.setOption(option)
}

const initConversionFunnel = () => {
  const chartDom = document.getElementById('conversion-funnel')
  if (!chartDom) return
  
  conversionFunnelInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}人 ({d}%)'
    },
    series: [
      {
        name: '转化漏斗',
        type: 'funnel',
        left: '10%',
        top: 60,
        bottom: 60,
        width: '80%',
        min: 0,
        max: 100,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside',
          formatter: '{b}: {c}人\n{d}%',
          fontSize: 12
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: 100, name: '活动曝光', itemStyle: { color: '#5470c6' } },
          { value: 65, name: '点击活动', itemStyle: { color: '#91cc75' } },
          { value: 45, name: '参与活动', itemStyle: { color: '#fac858' } },
          { value: 30, name: '加入购物车', itemStyle: { color: '#ee6666' } },
          { value: 25, name: '提交订单', itemStyle: { color: '#73c0de' } },
          { value: 22, name: '完成支付', itemStyle: { color: '#3ba272' } }
        ]
      }
    ]
  }
  
  conversionFunnelInstance.setOption(option)
}

const initRoiChart = () => {
  const chartDom = document.getElementById('roi-comparison')
  if (!chartDom) return
  
  roiChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['活动收入', '活动成本', 'ROI'],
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
      data: ['双 11 大促', '新用户专享', '会员日特惠', '春节特惠', '限时秒杀', '618 大促']
    },
    yAxis: [
      {
        type: 'value',
        name: '金额 (元)',
        position: 'left'
      },
      {
        type: 'value',
        name: 'ROI',
        position: 'right',
        max: 10
      }
    ],
    series: [
      {
        name: '活动收入',
        type: 'bar',
        barWidth: '20%',
        stack: 'total',
        data: [1256000, 425000, 520000, 985000, 658000, 1125000],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '活动成本',
        type: 'bar',
        barWidth: '20%',
        stack: 'total',
        data: [180000, 85000, 65000, 150000, 98000, 165000],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: 'ROI',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [6.98, 5.0, 8.0, 6.57, 6.71, 6.82],
        itemStyle: { color: '#409eff' },
        symbolSize: 10,
        lineStyle: { width: 3 },
        markLine: {
          data: [
            { yAxis: 5, name: '盈亏平衡线' }
          ],
          lineStyle: {
            color: '#e6a23c',
            type: 'dashed'
          }
        }
      }
    ]
  }
  
  roiChartInstance.setOption(option)
}

const initChannelRadar = () => {
  const chartDom = document.getElementById('channel-radar')
  if (!chartDom) return
  
  channelRadarInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['微信', '支付宝', '微博', '抖音', '官网'],
      bottom: 0
    },
    radar: {
      indicator: [
        { name: '曝光量', max: 100 },
        { name: '点击率', max: 100 },
        { name: '参与率', max: 100 },
        { name: '转化率', max: 100 },
        { name: 'ROI', max: 100 },
        { name: '用户满意度', max: 100 }
      ],
      radius: '65%'
    },
    series: [
      {
        name: '渠道效果对比',
        type: 'radar',
        data: [
          {
            value: [90, 85, 80, 75, 85, 90],
            name: '微信',
            itemStyle: { color: '#5470c6' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [75, 70, 65, 80, 75, 85],
            name: '支付宝',
            itemStyle: { color: '#91cc75' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [85, 75, 70, 65, 70, 75],
            name: '微博',
            itemStyle: { color: '#fac858' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [95, 90, 85, 80, 75, 80],
            name: '抖音',
            itemStyle: { color: '#ee6666' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [70, 80, 85, 90, 90, 95],
            name: '官网',
            itemStyle: { color: '#73c0de' },
            areaStyle: { opacity: 0.3 }
          }
        ]
      }
    ]
  }
  
  channelRadarInstance.setOption(option)
}

const loadMarketingAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    statisticsCards.value = [
      { title: '活动总数', value: 156, growth: 12.5, unit: '个' },
      { title: '参与用户数', value: 58620, growth: 18.3, unit: '人' },
      { title: '总转化率', value: 32.5, growth: 5.2, unit: '%' },
      { title: '总 ROI', value: 6.8, growth: 15.6, unit: '' },
      { title: '活动收入', value: 4585000, growth: 22.5, unit: '元' },
      { title: '平均获客成本', value: 85.5, growth: -8.2, unit: '元' }
    ]
    
    setTimeout(() => {
      initParticipationChart()
      initConversionFunnel()
      initRoiChart()
      initChannelRadar()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('营销效果数据加载成功')
  } catch (error) {
    console.error('加载营销效果数据失败:', error)
    ElMessage.error('加载营销效果数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.info('搜索功能开发中...')
  loadMarketingAnalysis()
}

const handleReset = () => {
  searchForm.campaignName = ''
  searchForm.campaignType = ''
  searchForm.status = ''
  searchForm.channel = ''
  loadMarketingAnalysis()
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleResize = () => {
  participationChartInstance?.resize()
  conversionFunnelInstance?.resize()
  roiChartInstance?.resize()
  channelRadarInstance?.resize()
}

onMounted(() => {
  loadMarketingAnalysis()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  participationChartInstance?.dispose()
  conversionFunnelInstance?.dispose()
  roiChartInstance?.dispose()
  channelRadarInstance?.dispose()
})

    return { __jsx: () => (
<div className={"vs-j9ynn6 marketing-analysis-page"}><div className={"page-header"}><h2 className={"page-title"}>营销效果分析</h2>
<div className={"header-actions"}><ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} onChange={loadMarketingAnalysis} style={["width: 240px; margin-right: 12px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElButton type={"primary"} icon={Refresh} onClick={loadMarketingAnalysis} loading={loading.value}> 刷新 </ElButton>
<ElButton type={"success"} icon={Download} onClick={handleExport}> 导出 </ElButton></div></div>
<ElCard className={"filter-card"} shadow={"hover"} style={["margin-bottom: 24px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElForm className={"filter-form"} inline={true} model={searchForm}><ElFormItem label={"活动名称"}><ElInput modelValue={searchForm.campaignName} onUpdate={(v) => { searchForm.campaignName = v }} placeholder={"请输入活动名称"} clearable={true} style={["width: 200px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"活动类型"}><ElSelect modelValue={searchForm.campaignType} onUpdate={(v) => { searchForm.campaignType = v }} placeholder={"请选择"} clearable={true} style={["width: 120px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(campaignTypeOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择"} clearable={true} style={["width: 100px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(statusOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem label={"渠道"}><ElSelect modelValue={searchForm.channel} onUpdate={(v) => { searchForm.channel = v }} placeholder={"请选择"} clearable={true} style={["width: 100px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(channelOptions)?.map((item) => (<ElOption key={item.value} label={item.label} value={item.value} />))}</ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} icon={Search} onClick={handleSearch}>搜索</ElButton>
<ElButton onClick={handleReset}>重置</ElButton></ElFormItem></ElForm></ElCard>
<ElRow className={"statistics-row"} gutter={20}>{(statisticsCards.value)?.map((stat, index) => (<ElCol span={4} key={index}><ElCard className={"statistic-card"} shadow={"hover"}><div className={"statistic-content"}><div className={"statistic-label"}>{stat.title}</div>
<div className={"statistic-value"}>{typeof stat.value === 'number' ? stat.value?.toLocaleString() : stat.value}
 
<span className={"statistic-unit"}>{stat.unit}</span></div>
<div className={cn("statistic-growth", { 'positive': stat.growth > 0, 'negative': stat.growth < 0 })}><span >{stat.growth > 0 ? '↑' : '↓'}
 
{Math.abs(stat.growth)}
%</span></div></div></ElCard></ElCol>))}</ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={16}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >活动参与统计</span>
<ElTag type={"info"}>趋势分析</ElTag></div></>)}><div className={"chart-container"} id={"participation-stats"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={8}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >转化漏斗</span>
<ElTag type={"warning"}>转化分析</ElTag></div></>)}><div className={"chart-container"} id={"conversion-funnel"} style={["height: 400px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={16}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >ROI 对比分析</span>
<ElTag type={"success"}>投入产出比</ElTag></div></>)}><div className={"chart-container"} id={"roi-comparison"} style={["height: 350px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={8}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >渠道效果雷达图</span>
<ElTag type={"primary"}>多维度对比</ElTag></div></>)}><div className={"chart-container"} id={"channel-radar"} style={["height: 350px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow className={"chart-row"} gutter={20}><ElCol span={24}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >活动对比表</span>
<ElTag type={"info"}>综合对比</ElTag></div></>)}><ElTable data={campaignComparisonData.value} showHeader={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"活动名称"} fixed={true} width={"120"} />
<ElTableColumn prop={"type"} label={"活动类型"} width={"100"} vSlotDefault={({ row }) => (<><ElTag size={"small"} type={"info"}>{row.type}</ElTag></>)} />
<ElTableColumn prop={"channel"} label={"渠道"} width={"80"} />
<ElTableColumn prop={"participants"} label={"参与人数"} align={"right"} width={"100"} vSlotDefault={({ row }) => (<>{row.participants.toLocaleString()}</>)} />
<ElTableColumn prop={"conversionRate"} label={"转化率"} align={"right"} width={"90"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-success': row.conversionRate > 30, 'text-warning': row.conversionRate > 20 && row.conversionRate <= 30, 'text-danger': row.conversionRate <= 20 })}>{row.conversionRate}
% </span></>)} />
<ElTableColumn prop={"revenue"} label={"收入 (元)"} align={"right"} width={"120"} vSlotDefault={({ row }) => (<>{row.revenue.toLocaleString()}</>)} />
<ElTableColumn prop={"cost"} label={"成本 (元)"} align={"right"} width={"100"} vSlotDefault={({ row }) => (<>{row.cost.toLocaleString()}</>)} />
<ElTableColumn prop={"roi"} label={"ROI"} align={"right"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={row.roi >= 7 ? 'success' : row.roi >= 5 ? 'warning' : 'danger'} size={"small"}>{row.roi}</ElTag></>)} />
<ElTableColumn prop={"status"} label={"状态"} align={"center"} width={"80"} vSlotDefault={({ row }) => (<><ElTag type={row.status === 'active' ? 'success' : row.status === 'ended' ? 'info' : 'warning'} size={"small"}>{row.status === 'active' ? '进行中' : row.status === 'ended' ? '已结束' : '未开始'}</ElTag></>)} /></ElTable></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
