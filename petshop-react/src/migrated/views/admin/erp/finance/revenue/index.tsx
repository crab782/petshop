// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/finance/revenue/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Coins,
  Wallet,
  ShoppingBag,
  ArrowUp,
  ArrowDown,
  Search,
  RefreshCw,
  Download,
  BarChart3,
  PieChart,
  FileX
} from '@/migration/compat/icons'
import { getRevenueStatistics } from '@/api/erp/platform-revenue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({
  totalRevenue: 0,
  serviceRevenue: 0,
  productRevenue: 0,
  growthRate: 0
})

const searchForm = reactive({
  dateRange: [],
  revenueType: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const trendChartRef = ref(null)
const pieChartRef = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getRevenueStatistics(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      if (res.data.statistics) {
        statistics.value = res.data.statistics
      }
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.dateRange = []
  searchForm.revenueType = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchData()
}

const handleExport = () => {
  toast.info('导出报表功能待实现')
}

const initCharts = () => {
}

onMounted(() => {
  fetchData()
  initCharts()
})

    return { __jsx: () => (
<div className={"vs-ghv3w2 revenue-container p-5"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-6"}><CardTitle className={"text-xl font-bold"}>营收统计</CardTitle>
<Button onClick={handleExport}><Download className={"mr-2 h-4 w-4"} />
 导出报表 </Button></CardHeader>
<CardContent ><div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>本月总收入</CardTitle>
<div className={"text-2xl font-bold text-red-500"}> ¥
{statistics.value?.totalRevenue.toFixed(2)}
 
<Coins className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>服务收入</CardTitle>
<div className={"text-2xl font-bold text-green-600"}> ¥
{statistics.value?.serviceRevenue.toFixed(2)}
 
<Wallet className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>商品收入</CardTitle>
<div className={"text-2xl font-bold text-blue-600"}> ¥
{statistics.value?.productRevenue.toFixed(2)}
 
<ShoppingBag className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>环比增长率</CardTitle>
<div className={cn("text-2xl font-bold", statistics.value?.growthRate >= 0 ? 'text-green-600' : 'text-red-600')}>{statistics.value?.growthRate}
% 
{statistics.value?.growthRate > 0 ? (<ArrowUp className={"inline ml-2 h-4 w-4 text-green-600"} />) : (<ArrowDown className={"inline ml-2 h-4 w-4 text-red-600"} />)}
null</div></CardHeader></Card></div>
<div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex items-center gap-2"}><Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[0] ?? ''} onChange={(e) => { searchForm.dateRange[0] = e.target?.value ?? e }} />
<span >至</span>
<Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[1] ?? ''} onChange={(e) => { searchForm.dateRange[1] = e.target?.value ?? e }} /></div></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>收入类型</label>
<Select className={"w-[150px]"} value={searchForm.revenueType} onValueChange={(v) => { searchForm.revenueType = v }} placeholder={"请选择类型"}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"service"}>服务收入</SelectItem>
<SelectItem value={"product"}>商品收入</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
 重置 </Button></div></div>
<div className={"grid gap-4 sm:grid-cols-2 mb-6"}><Card ><CardHeader ><CardTitle className={"text-sm font-medium"}>营收趋势</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] flex items-center justify-center text-muted-foreground"} ref={__bindRef(trendChartRef)}><BarChart3 className={"h-12 w-12 mb-2"} />
<p >图表区域 - 待实现</p></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-sm font-medium"}>收入构成</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] flex items-center justify-center text-muted-foreground"} ref={__bindRef(pieChartRef)}><PieChart className={"h-12 w-12 mb-2"} />
<p >图表区域 - 待实现</p></div></CardContent></Card></div>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>日期</th>
<th className={"px-4 py-3 text-right font-medium"}>服务收入</th>
<th className={"px-4 py-3 text-right font-medium"}>商品收入</th>
<th className={"px-4 py-3 text-right font-medium"}>总收入</th>
<th className={"px-4 py-3 text-center font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>客单价</th>
<th className={"px-4 py-3 text-center font-medium"}>环比</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.date}><td className={"px-4 py-3"}>{row.date}</td>
<td className={"px-4 py-3 text-right text-green-600"}>¥
{row.serviceRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right text-blue-600"}>¥
{row.productRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right font-bold text-red-500"}>¥
{row.totalRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right"}>¥
{row.avgOrderValue.toFixed(2)}</td>
<td className={cn("px-4 py-3 text-center", row.growthRate >= 0 ? 'text-green-600' : 'text-red-600')}>{row.growthRate >= 0 ? '+' : ''}
{row.growthRate}
% </td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条 </div>
<div className={"flex gap-2"}><Select className={"w-[100px]"} value={pagination.size} onValueChange={(v) => { pagination.size = v }}><SelectTrigger ><SelectValue >{pagination.size}
 条/页</SelectValue></SelectTrigger>
<SelectContent ><SelectItem value={10}>10 条/页</SelectItem>
<SelectItem value={20}>20 条/页</SelectItem>
<SelectItem value={50}>50 条/页</SelectItem>
<SelectItem value={100}>100 条/页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></div>)))}
{tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>日期</th>
<th className={"px-4 py-3 text-right font-medium"}>服务收入</th>
<th className={"px-4 py-3 text-right font-medium"}>商品收入</th>
<th className={"px-4 py-3 text-right font-medium"}>总收入</th>
<th className={"px-4 py-3 text-center font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>客单价</th>
<th className={"px-4 py-3 text-center font-medium"}>环比</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.date}><td className={"px-4 py-3"}>{row.date}</td>
<td className={"px-4 py-3 text-right text-green-600"}>¥
{row.serviceRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right text-blue-600"}>¥
{row.productRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right font-bold text-red-500"}>¥
{row.totalRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right"}>¥
{row.avgOrderValue.toFixed(2)}</td>
<td className={cn("px-4 py-3 text-center", row.growthRate >= 0 ? 'text-green-600' : 'text-red-600')}>{row.growthRate >= 0 ? '+' : ''}
{row.growthRate}
% </td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条 </div>
<div className={"flex gap-2"}><Select className={"w-[100px]"} value={pagination.size} onValueChange={(v) => { pagination.size = v }}><SelectTrigger ><SelectValue >{pagination.size}
 条/页</SelectValue></SelectTrigger>
<SelectContent ><SelectItem value={10}>10 条/页</SelectItem>
<SelectItem value={20}>20 条/页</SelectItem>
<SelectItem value={50}>50 条/页</SelectItem>
<SelectItem value={100}>100 条/页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
