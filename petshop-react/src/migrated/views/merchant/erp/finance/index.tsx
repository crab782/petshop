// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/finance/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Coins, TrendingUp, PieChart, FileText, ShoppingCart, Clock, ArrowUp, ArrowDown, Plus, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface FinanceOverview {
  monthlyRevenue: number
  monthlyCost: number
  netProfit: number
  profitMargin: number
  accountsReceivable: number
  accountsPayable: number
  revenueGrowth: number
  costGrowth: number
}

interface PendingMatter {
  id: number
  type: 'reconciliation' | 'expense' | 'invoice' | 'audit'
  title: string
  amount?: number
  deadline: string
  status: 'pending' | 'processing' | 'overdue'
  priority: 'high' | 'medium' | 'low'
}

interface RevenueTrend {
  month: string
  revenue: number
  cost: number
  profit: number
}

interface CostStructure {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const overviewData = ref<FinanceOverview | null>(null)
const revenueTrendData = ref<RevenueTrend[]>([])
const costStructureData = ref<CostStructure[]>([])
const pendingMatters = ref<PendingMatter[]>([])

const quickActions = [
  { title: '营收对账', icon: FileText, color: '#409eff', route: '/merchant/erp/finance/reconciliation' },
  { title: '成本核算', icon: PieChart, color: '#67c23a', route: '/merchant/erp/finance/cost' },
  { title: '利润分析', icon: TrendingUp, color: '#e6a23c', route: '/merchant/erp/finance/profit' },
  { title: '财务报表', icon: Coins, color: '#f56c6c', route: '/merchant/erp/finance/reports' }
]

const statusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    overdue: '已逾期'
  }
  return map[status] || status
}

const priorityClass = (priority: string) => {
  const map: Record<string, string> = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-gray-100 text-gray-800'
  }
  return map[priority] || 'bg-gray-100 text-gray-800'
}

const priorityText = (priority: string) => {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}

const fetchOverviewData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    overviewData.value = {
      monthlyRevenue: 128500.00,
      monthlyCost: 45200.00,
      netProfit: 83300.00,
      profitMargin: 64.8,
      accountsReceivable: 15600.00,
      accountsPayable: 8900.00,
      revenueGrowth: 12.5,
      costGrowth: -3.2
    }
    
    revenueTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 42000, profit: 56500 },
      { month: '2 月', revenue: 105000, cost: 38500, profit: 66500 },
      { month: '3 月', revenue: 112000, cost: 41000, profit: 71000 },
      { month: '4 月', revenue: 108000, cost: 39800, profit: 68200 },
      { month: '5 月', revenue: 118000, cost: 43200, profit: 74800 },
      { month: '6 月', revenue: 125000, cost: 44500, profit: 80500 },
      { month: '7 月', revenue: 132000, cost: 46000, profit: 86000 },
      { month: '8 月', revenue: 128000, cost: 45800, profit: 82200 },
      { month: '9 月', revenue: 135000, cost: 47200, profit: 87800 },
      { month: '10 月', revenue: 142000, cost: 48500, profit: 93500 },
      { month: '11 月', revenue: 138000, cost: 46800, profit: 91200 },
      { month: '12 月', revenue: 148000, cost: 49200, profit: 98800 }
    ]
    
    costStructureData.value = [
      { name: '采购成本', value: 28500, percentage: 63.1, color: '#409eff' },
      { name: '运营成本', value: 9800, percentage: 21.7, color: '#67c23a' },
      { name: '人力成本', value: 4900, percentage: 10.8, color: '#e6a23c' },
      { name: '其他成本', value: 2000, percentage: 4.4, color: '#f56c6c' }
    ]
    
    pendingMatters.value = [
      { id: 1, type: 'reconciliation', title: '微信支付对账差异处理', amount: 256.50, deadline: '2026-04-28', status: 'pending', priority: 'high' },
      { id: 2, type: 'expense', title: '办公用品费用审批', amount: 1280.00, deadline: '2026-04-30', status: 'pending', priority: 'medium' },
      { id: 3, type: 'invoice', title: '供应商发票认证', amount: 15600.00, deadline: '2026-04-27', status: 'overdue', priority: 'high' },
      { id: 4, type: 'audit', title: '季度财务报表审核', deadline: '2026-05-05', status: 'processing', priority: 'medium' }
    ]
  } catch (error) {
    toast.error('获取财务概览数据失败')
  } finally {
    loading.value = false
  }
}

const maxRevenue = computed(() => {
  if (revenueTrendData.value.length === 0) return 1
  return Math.max(...revenueTrendData.value.map(item => item.revenue))
})

const formatMoney = (value: number) => {
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

onMounted(() => {
  fetchOverviewData()
})

    return { __jsx: () => (
<div className={"vs-is6rd6 finance-home"}><Card className={"mb-4"}><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-semibold"}>财务概览</CardTitle>
<Button className={"bg-primary"}><Plus className={"h-4 w-4 mr-1"} />
 录入账单 </Button></div></CardHeader></Card>
<div className={"grid grid-cols-6 gap-4 mb-4"}><Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center"}><Coins className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>本月营收</div>
<div className={"text-lg font-bold text-gray-900"}>¥
{formatMoney(overviewData.value?.monthlyRevenue || 0)}</div>
<div className={cn("flex items-center text-xs", overviewData.value?.revenueGrowth && overviewData.value?.revenueGrowth > 0 ? 'text-green-600' : 'text-red-600')}><ArrowUp className={"h-3 w-3"} />
null
 
{Math.abs(overviewData.value?.revenueGrowth || 0)}
% 环比 </div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center"}><PieChart className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>本月成本</div>
<div className={"text-lg font-bold text-gray-900"}>¥
{formatMoney(overviewData.value?.monthlyCost || 0)}</div>
<div className={cn("flex items-center text-xs", overviewData.value?.costGrowth && overviewData.value?.costGrowth < 0 ? 'text-green-600' : 'text-red-600')}><ArrowUp className={"h-3 w-3"} />
null
 
{Math.abs(overviewData.value?.costGrowth || 0)}
% 环比 </div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center"}><TrendingUp className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>净利润</div>
<div className={"text-lg font-bold text-gray-900"}>¥
{formatMoney(overviewData.value?.netProfit || 0)}</div>
<div className={"text-xs text-gray-500"}>利润率 
{overviewData.value?.profitMargin || 0}
%</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center"}><FileText className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>应收账款</div>
<div className={"text-lg font-bold text-gray-900"}>¥
{formatMoney(overviewData.value?.accountsReceivable || 0)}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center"}><ShoppingCart className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>应付账款</div>
<div className={"text-lg font-bold text-gray-900"}>¥
{formatMoney(overviewData.value?.accountsPayable || 0)}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-4"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center"}><TrendingUp className={"w-6 h-6 text-white"} /></div>
<div ><div className={"text-xs text-gray-500"}>利润率</div>
<div className={"text-lg font-bold text-gray-900"}>{overviewData.value?.profitMargin || 0}
%</div>
<div className={"text-xs text-gray-500"}>目标 70%</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-12 gap-4 mb-4"}><Card className={"col-span-8"}><CardHeader className={"pb-4"}><div className={"flex items-center gap-2"}><TrendingUp className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-base font-semibold"}>营收趋势（近 12 个月）</CardTitle></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card className={"col-span-4"}><CardHeader className={"pb-4"}><div className={"flex items-center gap-2"}><PieChart className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-base font-semibold"}>成本结构</CardTitle></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
<div className={"grid grid-cols-12 gap-4"}><Card className={"col-span-6"}><CardHeader className={"pb-4"}><div className={"flex items-center gap-2"}><Clock className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-base font-semibold"}>待处理财务事项</CardTitle></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card className={"col-span-6"}><CardHeader className={"pb-4"}><div className={"flex items-center gap-2"}><FileText className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-base font-semibold"}>快捷入口</CardTitle></div></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}>{(quickActions)?.map((action) => (<div className={"flex flex-col items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-blue-50 cursor-pointer transition"} key={action.title}><div className={"w-12 h-12 rounded-lg flex items-center justify-center"} style={[{ backgroundColor: action.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"w-6 h-6 text-white"} is={action.icon} /></div>
<span className={"text-sm font-medium text-gray-700"}>{action.title}</span></div>))}</div></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}
