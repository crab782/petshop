// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/finance/statement/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { FilePlus, Search, RefreshCw, FileX } from '@/migration/compat/icons'
import { getFinancialStatementList } from '@/api/erp/financial-statement'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const searchForm = reactive({ type: '', period: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentStatement = ref({ statementNo: '', type: '', period: '', periodDate: '', totalRevenue: 0, totalExpense: 0, netProfit: 0, status: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getFinancialStatementList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.type = ''; searchForm.period = ''; searchForm.dateRange = []; handleSearch() }
const handlePageChange = (page: number) => { pagination.page = page; fetchData() }
const handleViewDetail = (row: any) => { currentStatement.value = { ...row }; dialogVisible.value = true }
const handleGenerate = () => { toast.info('生成报表功能待实现') }
const handleDownload = (row: any) => { toast.info('下载功能待实现') }
const handleDelete = (row: any) => { toast.info('删除功能待实现') }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-xuddup statement-container p-5"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-6"}><CardTitle className={"text-xl font-bold"}>财务报表管理</CardTitle>
<Button onClick={handleGenerate}><FilePlus className={"mr-2 h-4 w-4"} />
 生成报表 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>报表类型</label>
<Select className={"w-[150px]"} value={searchForm.type} onValueChange={(v) => { searchForm.type = v }} placeholder={"请选择类型"}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"income_statement"}>利润表</SelectItem>
<SelectItem value={"balance_sheet"}>资产负债表</SelectItem>
<SelectItem value={"cash_flow"}>现金流量表</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>报表期间</label>
<Select className={"w-[150px]"} value={searchForm.period} onValueChange={(v) => { searchForm.period = v }} placeholder={"请选择期间"}><SelectTrigger ><SelectValue placeholder={"请选择期间"} /></SelectTrigger>
<SelectContent ><SelectItem value={"monthly"}>月度</SelectItem>
<SelectItem value={"quarterly"}>季度</SelectItem>
<SelectItem value={"yearly"}>年度</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex items-center gap-2"}><Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[0] ?? ''} onChange={(e) => { searchForm.dateRange[0] = e.target?.value ?? e }} />
<span >至</span>
<Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[1] ?? ''} onChange={(e) => { searchForm.dateRange[1] = e.target?.value ?? e }} /></div></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
 重置 </Button></div></div>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>报表编号</th>
<th className={"px-4 py-3 text-left font-medium"}>报表类型</th>
<th className={"px-4 py-3 text-center font-medium"}>报表期间</th>
<th className={"px-4 py-3 text-left font-medium"}>期间日期</th>
<th className={"px-4 py-3 text-right font-medium"}>总收入</th>
<th className={"px-4 py-3 text-right font-medium"}>总支出</th>
<th className={"px-4 py-3 text-right font-medium"}>净利润</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.statementNo}><td className={"px-4 py-3"}>{row.statementNo}</td>
<td className={"px-4 py-3"}>{row.type === 'income_statement' ? (<Badge variant={"default"}>利润表</Badge>) : ((row.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))))}
{row.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))}
{row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null}</td>
<td className={"px-4 py-3 text-center"}>{row.period === 'monthly' ? (<Badge className={"text-xs"} variant={"outline"}>月度</Badge>) : ((row.period === 'quarterly' ? (<Badge className={"text-xs"} variant={"outline"}>季度</Badge>) : ((row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null))))}
{row.period === 'quarterly' ? (<Badge className={"text-xs"} variant={"outline"}>季度</Badge>) : ((row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null))}
{row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null}</td>
<td className={"px-4 py-3"}>{row.periodDate}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalExpense.toFixed(2)}</td>
<td className={cn("px-4 py-3 text-right", row.netProfit >= 0 ? 'text-green-600' : 'text-red-600')}> ¥
{row.netProfit.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'generated' ? (<Badge variant={"success"}>已生成</Badge>) : (<Badge variant={"outline"}>草稿</Badge>)}
null</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleDownload(row) }}>下载</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>))}</tbody></table></div>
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
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>报表编号</th>
<th className={"px-4 py-3 text-left font-medium"}>报表类型</th>
<th className={"px-4 py-3 text-center font-medium"}>报表期间</th>
<th className={"px-4 py-3 text-left font-medium"}>期间日期</th>
<th className={"px-4 py-3 text-right font-medium"}>总收入</th>
<th className={"px-4 py-3 text-right font-medium"}>总支出</th>
<th className={"px-4 py-3 text-right font-medium"}>净利润</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.statementNo}><td className={"px-4 py-3"}>{row.statementNo}</td>
<td className={"px-4 py-3"}>{row.type === 'income_statement' ? (<Badge variant={"default"}>利润表</Badge>) : ((row.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))))}
{row.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))}
{row.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null}</td>
<td className={"px-4 py-3 text-center"}>{row.period === 'monthly' ? (<Badge className={"text-xs"} variant={"outline"}>月度</Badge>) : ((row.period === 'quarterly' ? (<Badge className={"text-xs"} variant={"outline"}>季度</Badge>) : ((row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null))))}
{row.period === 'quarterly' ? (<Badge className={"text-xs"} variant={"outline"}>季度</Badge>) : ((row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null))}
{row.period === 'yearly' ? (<Badge className={"text-xs"} variant={"outline"}>年度</Badge>) : null}</td>
<td className={"px-4 py-3"}>{row.periodDate}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalRevenue.toFixed(2)}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalExpense.toFixed(2)}</td>
<td className={cn("px-4 py-3 text-right", row.netProfit >= 0 ? 'text-green-600' : 'text-red-600')}> ¥
{row.netProfit.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'generated' ? (<Badge variant={"success"}>已生成</Badge>) : (<Badge variant={"outline"}>草稿</Badge>)}
null</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleDownload(row) }}>下载</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>))}</tbody></table></div>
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
null</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-[900px]"}><DialogHeader ><DialogTitle >财务报表详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>报表编号</label>
<p className={"text-sm"}>{currentStatement.value?.statementNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>报表类型</label>
{currentStatement.value?.type === 'income_statement' ? (<Badge variant={"default"}>利润表</Badge>) : ((currentStatement.value?.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((currentStatement.value?.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))))}
{currentStatement.value?.type === 'balance_sheet' ? (<Badge variant={"success"}>资产负债表</Badge>) : ((currentStatement.value?.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null))}
{currentStatement.value?.type === 'cash_flow' ? (<Badge variant={"warning"}>现金流量表</Badge>) : null}</div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>报表期间</label>
<p className={"text-sm"}>{currentStatement.value?.periodDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
{currentStatement.value?.status === 'generated' ? (<Badge variant={"success"}>已生成</Badge>) : (<Badge variant={"outline"}>草稿</Badge>)}
null</div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>总收入</label>
<p className={"text-sm text-red-500"}>¥
{currentStatement.value?.totalRevenue.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>总支出</label>
<p className={"text-sm text-red-500"}>¥
{currentStatement.value?.totalExpense.toFixed(2)}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>净利润</label>
<p className={cn("text-lg font-bold", currentStatement.value?.netProfit >= 0 ? 'text-green-600' : 'text-red-600')}> ¥
{currentStatement.value?.netProfit.toFixed(2)}</p></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
