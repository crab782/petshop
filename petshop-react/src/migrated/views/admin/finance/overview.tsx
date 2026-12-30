// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/finance/overview.vue */
import * as React from 'react'
import { useCompatSetup , onUnmounted } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getFinanceOverview,
  getInsuranceStats,
  getInstallmentStats,
  getLoanStats,
  getRiskStats,
  type FinanceOverview,
  type InsuranceStats,
  type InstallmentStats,
  type LoanStats,
  type RiskStats
} from '@/api/finance'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/migration/compat/composables'
import { Shield, CreditCard, HandCoins, AlertTriangle, Bell } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Overview = OverviewPage
export default function OverviewPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const toast = useToast()
const loading = ref(false)
const overview = ref<FinanceOverview | null>(null)
const insuranceStats = ref<InsuranceStats | null>(null)
const installmentStats = ref<InstallmentStats | null>(null)
const loanStats = ref<LoanStats | null>(null)
const riskStats = ref<RiskStats | null>(null)

let insuranceChart: ECharts | null = null
let installmentChart: ECharts | null = null
let loanChart: ECharts | null = null
let riskChart: ECharts | null = null

const statsCards = computed(() => {
  if (!overview.value) return []
  return [
    {
      title: '保险业务',
      value: overview.value.insurance.totalPolicies,
      subtitle: `待处理理赔: ${overview.value.insurance.pendingClaims}`,
      icon: Shield,
      color: '#409EFF',
      path: '/admin/finance/insurance-products'
    },
    {
      title: '分期业务',
      value: overview.value.installment.totalOrders,
      subtitle: `逾期率: ${overview.value.installment.overdueRate.toFixed(2)}%`,
      icon: CreditCard,
      color: '#67C23A',
      path: '/admin/finance/installment-plans'
    },
    {
      title: '商户贷款',
      value: overview.value.loan.totalLoans,
      subtitle: `逾期率: ${overview.value.loan.overdueRate.toFixed(2)}%`,
      icon: HandCoins,
      color: '#E6A23C',
      path: '/admin/finance/merchant-loan-products'
    },
    {
      title: '风控管理',
      value: overview.value.risk.avgCreditScore,
      subtitle: `高风险用户: ${overview.value.risk.highRiskCount}`,
      icon: AlertTriangle,
      color: '#F56C6C',
      path: '/admin/finance/risk-dashboard'
    }
  ]
})

const pendingItems = computed(() => {
  const items: Array<{ title: string; count: number; type: string; path: string }> = []
  
  if (overview.value) {
    if (overview.value.insurance.pendingClaims > 0) {
      items.push({
        title: '待处理理赔申请',
        count: overview.value.insurance.pendingClaims,
        type: 'claim',
        path: '/admin/finance/claim-audit'
      })
    }
    
    const pendingLoans = loanStats.value?.byStatus.find(s => s.status === 'pending')?.count || 0
    if (pendingLoans > 0) {
      items.push({
        title: '待审核贷款申请',
        count: pendingLoans,
        type: 'loan',
        path: '/admin/finance/loan-audit'
      })
    }
    
    if (overview.value.risk.highRiskCount > 0) {
      items.push({
        title: '高风险用户预警',
        count: overview.value.risk.highRiskCount,
        type: 'risk',
        path: '/admin/finance/risk-dashboard'
      })
    }
  }
  
  return items
})

const fetchData = async () => {
  loading.value = true
  try {
    const [overviewData, insuranceData, installmentData, loanData, riskData] = await Promise.all([
      getFinanceOverview(),
      getInsuranceStats(),
      getInstallmentStats(),
      getLoanStats(),
      getRiskStats()
    ])
    
    overview.value = overviewData
    insuranceStats.value = insuranceData
    installmentStats.value = installmentData
    loanStats.value = loanData
    riskStats.value = riskData
    
    setTimeout(() => {
      initCharts()
    }, 100)
  } catch (error) {
    toast.error('获取数据失败')
    console.error('Error fetching finance data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  initInsuranceChart()
  initInstallmentChart()
  initLoanChart()
  initRiskChart()
}

const initInsuranceChart = () => {
  const chartDom = document.getElementById('insurance-chart')
  if (!chartDom || !insuranceStats.value) return
  
  if (insuranceChart) {
    insuranceChart.dispose()
  }
  
  insuranceChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '保险业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: insuranceStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增保单',
        type: 'line',
        smooth: true,
        data: insuranceStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      }
    ]
  }
  
  insuranceChart.setOption(option)
}

const initInstallmentChart = () => {
  const chartDom = document.getElementById('installment-chart')
  if (!chartDom || !installmentStats.value) return
  
  if (installmentChart) {
    installmentChart.dispose()
  }
  
  installmentChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '分期业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: installmentStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增分期',
        type: 'bar',
        data: installmentStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  
  installmentChart.setOption(option)
}

const initLoanChart = () => {
  const chartDom = document.getElementById('loan-chart')
  if (!chartDom || !loanStats.value) return
  
  if (loanChart) {
    loanChart.dispose()
  }
  
  loanChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '贷款业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: loanStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '放款数量',
        type: 'line',
        smooth: true,
        data: loanStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#E6A23C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.1)' }
          ])
        }
      }
    ]
  }
  
  loanChart.setOption(option)
}

const initRiskChart = () => {
  const chartDom = document.getElementById('risk-chart')
  if (!chartDom || !riskStats.value) return
  
  if (riskChart) {
    riskChart.dispose()
  }
  
  riskChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '风险等级分布',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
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
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'low')?.count || 0, name: '低风险', itemStyle: { color: '#67C23A' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'medium')?.count || 0, name: '中风险', itemStyle: { color: '#E6A23C' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'high')?.count || 0, name: '高风险', itemStyle: { color: '#F56C6C' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'very_high')?.count || 0, name: '极高风险', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  riskChart.setOption(option)
}

const handleCardClick = (path: string) => {
  router.push(path)
}

const handlePendingClick = (path: string) => {
  router.push(path)
}

const handleResize = () => {
  insuranceChart?.resize()
  installmentChart?.resize()
  loanChart?.resize()
  riskChart?.resize()
}

onMounted(() => {
  fetchData()
    const __compatWindowListener1 = handleResize
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

    return { __jsx: () => (
<>{!loading.value ? (<div className={"vs-3250a6 p-5"}><div className={"mb-6"}><h1 className={"text-2xl font-bold text-gray-800"}>金融管理概览</h1>
<p className={"text-gray-500 text-sm mt-1"}>平台金融业务数据统计与分析</p></div>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6"}>{(statsCards.value)?.map((card, index) => (<Card className={"cursor-pointer hover:shadow-lg transition-shadow"} key={index} onClick={(e) => { handleCardClick(card.path) }}><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl flex items-center justify-center"} style={[{ backgroundColor: card.color + '20' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"w-6 h-6"} is={card.icon} style={[{ color: card.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div ><div className={"text-2xl font-bold text-gray-800"}>{card.value}</div>
<div className={"text-sm text-gray-600"}>{card.title}</div>
<div className={"text-xs text-gray-400"}>{card.subtitle}</div></div></div></CardContent></Card>))}</div>
{pendingItems.value?.length > 0 ? (<div className={"mb-6"}><Card ><CardHeader ><CardTitle className={"text-base"}>待处理事项</CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}>{(pendingItems.value)?.map((item, index) => (<div className={"flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-blue-50 cursor-pointer transition-colors"} key={index} onClick={(e) => { handlePendingClick(item.path) }}><div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-white", {
                  'bg-blue-500': item.type === 'claim',
                  'bg-yellow-500': item.type === 'loan',
                  'bg-red-500': item.type === 'risk'
                })}><Bell className={"w-5 h-5"} /></div>
<div className={"flex-1"}><div className={"text-sm font-medium text-gray-800"}>{item.title}</div>
<div className={"text-xs text-gray-500"}>{item.count}
 条待处理</div></div>
<Badge variant={item.type === 'risk' ? 'destructive' : 'secondary'}>待处理</Badge></div>))}</div></CardContent></Card></div>) : null}
<div className={"grid grid-cols-1 md:grid-cols-2 gap-5 mb-6"}><Card ><CardContent className={"p-4"}><div className={"w-full h-72"} id={"insurance-chart"} /></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"w-full h-72"} id={"installment-chart"} /></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-5 mb-6"}><Card ><CardContent className={"p-4"}><div className={"w-full h-72"} id={"loan-chart"} /></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"w-full h-72"} id={"risk-chart"} /></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"text-base"}>快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-3"}><Button onClick={(e) => { router.push('/admin/finance/insurance-products') }}><Shield className={"w-4 h-4 mr-2"} />
 保险产品管理 </Button>
<Button variant={"secondary"} onClick={(e) => { router.push('/admin/finance/installment-plans') }}><CreditCard className={"w-4 h-4 mr-2"} />
 分期方案管理 </Button>
<Button variant={"outline"} onClick={(e) => { router.push('/admin/finance/merchant-loan-products') }}><HandCoins className={"w-4 h-4 mr-2"} />
 贷款产品管理 </Button>
<Button variant={"destructive"} onClick={(e) => { router.push('/admin/finance/risk-dashboard') }}><AlertTriangle className={"w-4 h-4 mr-2"} />
 风控看板 </Button></div></CardContent></Card></div>) : (<div className={"p-5 flex items-center justify-center min-h-96"}><div className={"text-gray-500"}>加载中...</div></div>)}
null</>
    ) }
  })
  return __vm.__jsx()
}
