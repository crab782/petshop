// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/finance/profit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  TrendingUp, ArrowUp, ArrowDown, DollarSign, PieChart, HelpCircle, Download, Loader2
} from '@/migration/compat/icons'
const revenue: any = undefined
const cost: any = undefined
const grossProfit: any = undefined
const netProfit: any = undefined


export const Profit = ProfitPage
export default function ProfitPage() {
  const __vm = useCompatSetup(() => {
interface ProfitOverview {
  grossProfit: number
  netProfit: number
  grossMargin: number
  netMargin: number
  revenue: number
  cost: number
  monthOverMonth: number
  yearOverYear: number
}

interface ProfitTrend {
  month: string
  revenue: number
  cost: number
  grossProfit: number
  netProfit: number
}

interface ProfitComposition {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const timeType = ref<'month' | 'quarter' | 'year'>('month')
const profitData = ref<ProfitOverview | null>(null)
const profitTrendData = ref<ProfitTrend[]>([])
const profitCompositionData = ref<ProfitComposition[]>([])

const timeOptions = [
  { label: '月度', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年度', value: 'year' }
]

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    profitData.value = {
      grossProfit: 95600.00,
      netProfit: 83300.00,
      grossMargin: 74.4,
      netMargin: 64.8,
      revenue: 128500.00,
      cost: 32900.00,
      monthOverMonth: 8.5,
      yearOverYear: 23.6
    }
    
    profitTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 28000, grossProfit: 70500, netProfit: 56500 },
      { month: '2 月', revenue: 105000, cost: 29500, grossProfit: 75500, netProfit: 66500 },
      { month: '3 月', revenue: 112000, cost: 31000, grossProfit: 81000, netProfit: 71000 },
      { month: '4 月', revenue: 108000, cost: 30200, grossProfit: 77800, netProfit: 68200 },
      { month: '5 月', revenue: 118000, cost: 32500, grossProfit: 85500, netProfit: 74800 },
      { month: '6 月', revenue: 125000, cost: 33800, grossProfit: 91200, netProfit: 80500 },
      { month: '7 月', revenue: 132000, cost: 35000, grossProfit: 97000, netProfit: 86000 },
      { month: '8 月', revenue: 128000, cost: 34500, grossProfit: 93500, netProfit: 82200 },
      { month: '9 月', revenue: 135000, cost: 36000, grossProfit: 99000, netProfit: 87800 },
      { month: '10 月', revenue: 142000, cost: 37500, grossProfit: 104500, netProfit: 93500 },
      { month: '11 月', revenue: 138000, cost: 36800, grossProfit: 101200, netProfit: 91200 },
      { month: '12 月', revenue: 148000, cost: 38500, grossProfit: 109500, netProfit: 98800 }
    ]
    
    profitCompositionData.value = [
      { name: '服务利润', value: 52000, percentage: 62.4, color: '#3b82f6' },
      { name: '商品利润', value: 21300, percentage: 25.6, color: '#22c55e' },
      { name: '其他利润', value: 10000, percentage: 12.0, color: '#f59e0b' }
    ]
  } catch (error) {
    toast.error('获取利润数据失败')
  } finally {
    loading.value = false
  }
}

const handleTimeTypeChange = () => {
  fetchData()
  toast.success('已切换时间维度')
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('利润分析报告已导出')
  } catch (error) {
    toast.error('导出失败')
  }
}

const maxProfit = computed(() => {
  if (profitTrendData.value.length === 0) return 1
  return Math.max(...profitTrendData.value.map(item => item.netProfit))
})

const suggestions = computed(() => {
  const list = []
  if (profitData.value && profitData.value.grossMargin < 70) {
    list.push('优化采购成本，提高毛利率')
  }
  if (profitData.value && profitData.value.netMargin < 60) {
    list.push('控制运营成本，提升净利率')
  }
  if (profitData.value && profitData.value.monthOverMonth < 5) {
    list.push('拓展高利润服务项目')
  }
  if (list.length === 0) {
    list.push('利润状况良好，继续保持')
  }
  return list
})

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-fq22f8 space-y-4"}><Card className={"rounded-xl"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle className={"text-xl font-semibold"}>利润分析</CardTitle>
<div className={"flex gap-3 items-center"}><div className={"flex rounded-lg border overflow-hidden"}>{(timeOptions)?.map((opt) => (<button key={opt.value} onClick={(e) => { timeType.value = opt.value as 'month' | 'quarter' | 'year'; handleTimeTypeChange() }} className={cn("", [
                'px-4 py-2 text-sm transition-colors',
                timeType.value === opt.value 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-background hover:bg-muted'
              ])}>{opt.label}</button>))}</div>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报告 </Button></div></CardHeader></Card>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card className={"rounded-xl"}><CardContent className={"pt-6"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><span className={"text-sm"}>毛利润</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 毛利润 = 营业收入 - 营业成本 </div></div></div>
<div className={"text-2xl font-semibold"}>¥
{(profitData.value?.grossProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div>
<div className={"text-sm text-muted-foreground mt-1"}>毛利率 
{profitData.value?.grossMargin || 0}
%</div></CardContent></Card>
<Card className={"rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 dark:from-blue-950 dark:to-sky-900"}><CardContent className={"pt-6"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><span className={"text-sm"}>净利润</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 净利润 = 毛利润 - 费用 - 税金 </div></div></div>
<div className={"text-2xl font-semibold"}>¥
{(profitData.value?.netProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div>
<div className={"text-sm text-muted-foreground mt-1"}>净利率 
{profitData.value?.netMargin || 0}
%</div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><span className={"text-sm"}>营业收入</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 企业经营活动取得的总收入 </div></div></div>
<div className={"text-2xl font-semibold"}>¥
{(profitData.value?.revenue || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"pt-6"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><span className={"text-sm"}>营业成本</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 与营业收入直接相关的成本 </div></div></div>
<div className={"text-2xl font-semibold"}>¥
{(profitData.value?.cost || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div></CardContent></Card></div>
null
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><Card className={"rounded-xl"}><CardContent className={"pt-6"}><div className={"flex items-center justify-around"}><div className={"text-center"}><div className={"flex items-center justify-center gap-2 text-muted-foreground mb-2"}><ArrowUp className={"w-4 h-4 text-blue-500"} />
<span className={"text-sm"}>环比增长</span></div>
<div className={cn("text-3xl font-semibold", profitData.value?.monthOverMonth && profitData.value?.monthOverMonth > 0 ? 'text-green-500' : 'text-red-500')}>{profitData.value?.monthOverMonth && profitData.value?.monthOverMonth > 0 ? '+' : ''}
{profitData.value?.monthOverMonth || 0}
% </div>
<div className={"text-xs text-muted-foreground mt-1"}>较上月</div></div>
<div className={"w-px h-16 bg-border"} />
<div className={"text-center"}><div className={"flex items-center justify-center gap-2 text-muted-foreground mb-2"}><TrendingUp className={"w-4 h-4 text-blue-500"} />
<span className={"text-sm"}>同比增长</span></div>
<div className={cn("text-3xl font-semibold", profitData.value?.yearOverYear && profitData.value?.yearOverYear > 0 ? 'text-green-500' : 'text-red-500')}>{profitData.value?.yearOverYear && profitData.value?.yearOverYear > 0 ? '+' : ''}
{profitData.value?.yearOverYear || 0}
% </div>
<div className={"text-xs text-muted-foreground mt-1"}>较去年同期</div></div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"text-base font-semibold flex items-center gap-2"}><DollarSign className={"w-5 h-5 text-blue-500"} />
 利润率提升建议 </CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}>{(suggestions.value)?.map((item, index) => (<div className={"flex items-center gap-3"} key={index}><Badge variant={index === 0 ? 'destructive' : 'secondary'}>{index + 1}</Badge>
<span className={"text-sm"}>{item}</span></div>))}</div></CardContent></Card></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-4"}><Card className={"rounded-xl lg:col-span-2"}><CardHeader ><CardTitle className={"text-base font-semibold flex items-center gap-2"}><TrendingUp className={"w-5 h-5 text-blue-500"} />
 利润趋势分析 </CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-12"}><Loader2 className={"w-8 h-8 animate-spin text-muted-foreground"} /></div>
null
null</CardContent></Card>
<div className={"space-y-4"}><Card className={"rounded-xl"}><CardHeader ><CardTitle className={"text-base font-semibold flex items-center gap-2"}><PieChart className={"w-5 h-5 text-blue-500"} />
 利润构成分析 </CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"flex items-center gap-4"}><div className={"relative w-32 h-32"}><svg className={"w-full h-full transform -rotate-90"} viewBox={"0 0 36 36"}>{(profitCompositionData.value)?.map((item, index) => (<circle key={index} cx={"18"} cy={"18"} r={"15.9"} fill={"none"} stroke={item.color} strokeWidth={"3"} strokeDasharray={`${item.percentage} ${100 - item.percentage}`} strokeDashoffset={index === 0 ? 0 : -profitCompositionData.value?.slice(0, index).reduce((sum, i) => sum + i.percentage, 0)} />))}</svg></div>
<div className={"flex-1 space-y-2"}>{(profitCompositionData.value)?.map((item) => (<div className={"flex items-center gap-2"} key={item.name}><div className={"w-3 h-3 rounded"} style={[{ backgroundColor: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"text-sm flex-1"}>{item.name}</span>
<span className={"text-sm font-medium"}>¥
{item.value?.toLocaleString()}</span>
<span className={"text-xs text-muted-foreground w-10 text-right"}>{item.percentage}
%</span></div>))}</div></div></div>
null</CardContent></Card>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"text-base font-semibold"}>利润率指标</CardTitle></CardHeader>
<CardContent className={"space-y-6"}><div className={"space-y-2"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-2"}><span className={"text-sm"}>毛利率</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help text-muted-foreground"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 毛利润占营业收入的比例 </div></div></div>
<span className={"text-sm font-medium"}>{profitData.value?.grossMargin || 0}
%</span></div>
<div className={"h-3 bg-muted rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", (profitData.value?.grossMargin || 0) >= 70 ? 'bg-green-500' : 'bg-amber-500')} style={[{ width: `${profitData?.grossMargin || 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-xs text-muted-foreground"}>目标：70%</div></div>
<div className={"space-y-2"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-2"}><span className={"text-sm"}>净利率</span>
<div className={"relative group"}><HelpCircle className={"w-4 h-4 cursor-help text-muted-foreground"} />
<div className={"absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10"}> 净利润占营业收入的比例 </div></div></div>
<span className={"text-sm font-medium"}>{profitData.value?.netMargin || 0}
%</span></div>
<div className={"h-3 bg-muted rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", (profitData.value?.netMargin || 0) >= 60 ? 'bg-green-500' : 'bg-amber-500')} style={[{ width: `${profitData?.netMargin || 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-xs text-muted-foreground"}>目标：60%</div></div></CardContent></Card></div></div>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"text-base font-semibold"}>利润明细</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"text-left py-3 px-4 font-medium text-muted-foreground"}>期间</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>营业收入</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>营业成本</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>毛利润</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>毛利率</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>净利润</th>
<th className={"text-right py-3 px-4 font-medium text-muted-foreground"}>净利率</th></tr></thead>
<tbody ><tr ><td className={"text-center py-8"} colSpan={"7"}><Loader2 className={"w-6 h-6 animate-spin mx-auto text-muted-foreground"} /></td></tr>
{(profitTrendData.value)?.map((row, index) => (<tr className={"border-b hover:bg-muted/50"} key={index}><td className={"py-3 px-4"}>{row.month}</td>
<td className={"py-3 px-4 text-right font-medium text-blue-500"}>¥
{row.Number(revenue ?? 0).toLocaleString()}</td>
<td className={"py-3 px-4 text-right font-medium text-red-400"}>¥
{row.Number(cost ?? 0).toLocaleString()}</td>
<td className={"py-3 px-4 text-right font-medium text-green-500"}>¥
{row.Number(grossProfit ?? 0).toLocaleString()}</td>
<td className={cn("py-3 px-4 text-right font-medium", ((row.grossProfit / row.revenue) * 100) >= 70 ? 'text-green-500' : 'text-amber-500')}>{((row.grossProfit / row.revenue) * 100).toFixed(1)}
% </td>
<td className={"py-3 px-4 text-right font-medium text-amber-500"}>¥
{row.Number(netProfit ?? 0).toLocaleString()}</td>
<td className={cn("py-3 px-4 text-right font-medium", ((row.netProfit / row.revenue) * 100) >= 60 ? 'text-green-500' : 'text-amber-500')}>{((row.netProfit / row.revenue) * 100).toFixed(1)}
% </td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
