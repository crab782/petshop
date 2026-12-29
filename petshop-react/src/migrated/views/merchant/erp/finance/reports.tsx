// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/finance/reports.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Calendar, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Download, RefreshCw } from '@/migration/compat/icons'
import { getFinanceReports, type FinanceReport } from '@/api/finance'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import './reports.migrated.css'

export const Reports = ReportsPage
export default function ReportsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const reportData = ref<FinanceReport | null>(null)
const dateRange = ref<'today' | 'week' | 'month' | 'year' | 'custom'>('month')
const startDate = ref('')
const endDate = ref('')

const periodOptions = [
  { value: 'today', label: '今日' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '本年' },
  { value: 'custom', label: '自定义' }
]

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return Number(amount ?? 0).toLocaleString()
}

const formatPercent = (value: number) => {
  const sign = value >= 0 ? '+' : ''
  return sign + value.toFixed(1) + '%'
}

const loadReport = async () => {
  loading.value = true
  try {
    const params: any = { period: dateRange.value }
    if (dateRange.value === 'custom') {
      params.startDate = startDate.value
      params.endDate = endDate.value
    }
    reportData.value = await getFinanceReports(params)
  } catch (error) {
    toast.error('加载财务报表失败')
    console.error('加载财务报表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleExport = () => {
  toast.success('导出功能开发中')
}

const handleRefresh = () => {
  loadReport()
}

onMounted(() => {
  loadReport()
})

    return { __jsx: () => (
<div className={"vs-2gfw7 finance-reports p-6"}><div className={"page-header mb-6"}><div className={"flex items-center justify-between"}><div ><h1 className={"text-2xl font-semibold"}>财务报表</h1>
<p className={"text-muted-foreground mt-1"}>查看财务数据和经营分析</p></div>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleRefresh}><RefreshCw className={"w-4 h-4 mr-1"} />
 刷新 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-1"} />
 导出 </Button></div></div></div>
<div className={"p-4 rounded-lg border bg-card mb-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>时间范围</label>
<Select onValueChange={(v) => { loadReport }}><SelectTrigger ><SelectValue placeholder={"选择时间范围"} /></SelectTrigger>
<SelectContent >{(periodOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<><div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>开始日期</label>
<Input type={"date"} /></div>
<div className={"w-[160px]"}><label className={"text-sm font-medium mb-2 block"}>结束日期</label>
<Input type={"date"} /></div>
<Button onClick={loadReport}>查询</Button></></div></div>
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}
