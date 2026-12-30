// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/finance/commission/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Wallet,
  CheckCircle,
  FileText,
  Percent,
  FilePlus,
  Search,
  RefreshCw,
  FileX
} from '@/migration/compat/icons'
import { getCommissionSettlementList, settleCommission } from '@/api/erp/commission-settlement'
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
const statistics = ref({
  pendingAmount: 0,
  settledAmount: 0,
  pendingOrders: 0,
  avgCommissionRate: 5.0
})

const searchForm = reactive({
  merchantName: '',
  status: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const currentSettlement = ref({
  settlementNo: '',
  merchantName: '',
  settlementPeriod: '',
  status: '',
  totalAmount: 0,
  commissionRate: 0,
  commissionAmount: 0,
  settlementAmount: 0,
  remark: '',
  orders: []
})

const selectedRows = ref([])

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedRows.value = [...tableData.value]
  } else {
    selectedRows.value = []
  }
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getCommissionSettlementList(params)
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
  searchForm.merchantName = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchData()
}

const handleViewDetail = (row: any) => {
  currentSettlement.value = { ...row }
  dialogVisible.value = true
}

const handleSettle = async (row: any) => {
  try {
    const res = await settleCommission({ id: row.id })
    if (res.code === 0) {
      toast.success('结算成功')
      fetchData()
    } else {
      toast.error('结算失败')
    }
  } catch (error: any) {
    toast.error('结算失败')
  }
}

const handleGenerateSettlement = () => {
  toast.info('生成结算单功能待实现')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-siomlt commission-container p-5"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-6"}><CardTitle className={"text-xl font-bold"}>佣金结算管理</CardTitle>
<Button onClick={handleGenerateSettlement}><FilePlus className={"mr-2 h-4 w-4"} />
 生成结算单 </Button></CardHeader>
<CardContent ><div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>待结算金额</CardTitle>
<div className={"text-2xl font-bold text-red-500"}> ¥
{statistics.value?.pendingAmount.toFixed(2)}
 
<Wallet className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>本月已结算</CardTitle>
<div className={"text-2xl font-bold text-green-600"}> ¥
{statistics.value?.settledAmount.toFixed(2)}
 
<CheckCircle className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>待结算订单数</CardTitle>
<div className={"text-2xl font-bold"}>{statistics.value?.pendingOrders}
 
<FileText className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>平均佣金比例</CardTitle>
<div className={"text-2xl font-bold"}>{statistics.value?.avgCommissionRate}
% 
<Percent className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card></div>
<div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>商家名称</label>
<Input className={"w-[200px]"} value={searchForm.merchantName ?? ''} onChange={(e) => { searchForm.merchantName = e.target?.value ?? e }} placeholder={"请输入商家名称"} /></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>结算状态</label>
<Select className={"w-[150px]"} value={searchForm.status} onValueChange={(v) => { searchForm.status = v }} placeholder={"请选择状态"}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待结算</SelectItem>
<SelectItem value={"settled"}>已结算</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>日期范围</label>
<Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[0] ?? ''} onChange={(e) => { searchForm.dateRange[0] = e.target?.value ?? e }} />
<span className={"text-center"}>至</span>
<Input className={"w-[150px]"} type={"date"} value={searchForm.dateRange[1] ?? ''} onChange={(e) => { searchForm.dateRange[1] = e.target?.value ?? e }} /></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
 重置 </Button></div></div>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium w-10"}><input type={"checkbox"} onChange={handleSelectAll} /></th>
<th className={"px-4 py-3 text-left font-medium"}>结算单号</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-center font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>订单总额</th>
<th className={"px-4 py-3 text-center font-medium"}>佣金比例</th>
<th className={"px-4 py-3 text-right font-medium"}>佣金金额</th>
<th className={"px-4 py-3 text-right font-medium"}>结算金额</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>结算日期</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.settlementNo}><td className={"px-4 py-3"}><input type={"checkbox"} value={row} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} /></td>
<td className={"px-4 py-3"}>{row.settlementNo}</td>
<td className={"px-4 py-3"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-center"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.commissionRate}
%</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.commissionAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-right font-bold text-red-500"}>¥
{row.settlementAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'pending' ? (<Badge variant={"warning"}>待结算</Badge>) : ((row.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{row.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</td>
<td className={"px-4 py-3"}>{row.settlementDate}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { handleSettle(row) }}>结算</Button>) : null}</div></td></tr>))}</tbody></table></div>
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
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium w-10"}><input type={"checkbox"} onChange={handleSelectAll} /></th>
<th className={"px-4 py-3 text-left font-medium"}>结算单号</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-center font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>订单总额</th>
<th className={"px-4 py-3 text-center font-medium"}>佣金比例</th>
<th className={"px-4 py-3 text-right font-medium"}>佣金金额</th>
<th className={"px-4 py-3 text-right font-medium"}>结算金额</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>结算日期</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.settlementNo}><td className={"px-4 py-3"}><input type={"checkbox"} value={row} value={selectedRows.value ?? ''} onChange={(e) => { selectedRows.value = e.target.checked }} /></td>
<td className={"px-4 py-3"}>{row.settlementNo}</td>
<td className={"px-4 py-3"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-center"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.totalAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.commissionRate}
%</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.commissionAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-right font-bold text-red-500"}>¥
{row.settlementAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'pending' ? (<Badge variant={"warning"}>待结算</Badge>) : ((row.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{row.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</td>
<td className={"px-4 py-3"}>{row.settlementDate}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { handleSettle(row) }}>结算</Button>) : null}</div></td></tr>))}</tbody></table></div>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-[900px]"}><DialogHeader ><DialogTitle >佣金结算详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>结算单号</label>
<p className={"text-sm"}>{currentSettlement.value?.settlementNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{currentSettlement.value?.merchantName}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>结算周期</label>
<p className={"text-sm"}>{currentSettlement.value?.settlementPeriod}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
{currentSettlement.value?.status === 'pending' ? (<Badge variant={"warning"}>待结算</Badge>) : ((currentSettlement.value?.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)))}
{currentSettlement.value?.status === 'settled' ? (<Badge variant={"success"}>已结算</Badge>) : (<Badge variant={"outline"}>已取消</Badge>)}
null</div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>订单总额</label>
<p className={"text-sm text-red-500"}>¥
{currentSettlement.value?.totalAmount.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>佣金比例</label>
<p className={"text-sm"}>{currentSettlement.value?.commissionRate}
%</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>佣金金额</label>
<p className={"text-sm text-red-500"}>¥
{currentSettlement.value?.commissionAmount.toFixed(2)}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>结算金额</label>
<p className={"text-lg font-bold text-red-500"}>¥
{currentSettlement.value?.settlementAmount.toFixed(2)}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>备注</label>
<p className={"text-sm"}>{currentSettlement.value?.remark || '-'}</p></div></div>
<div className={"border-t pt-4"}><h4 className={"text-sm font-medium mb-3"}>订单明细</h4>
<div className={"rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-2 text-left font-medium"}>订单编号</th>
<th className={"px-4 py-2 text-left font-medium"}>订单日期</th>
<th className={"px-4 py-2 text-right font-medium"}>订单金额</th>
<th className={"px-4 py-2 text-right font-medium"}>佣金</th></tr></thead>
<tbody >{(currentSettlement.value?.orders)?.map((order) => (<tr className={"border-t"} key={order.orderNo}><td className={"px-4 py-2"}>{order.orderDate}</td>
<td className={"px-4 py-2"}>{order.orderDate}</td>
<td className={"px-4 py-2 text-right"}>¥
{order.orderAmount.toFixed(2)}</td>
<td className={"px-4 py-2 text-right"}>¥
{order.commission.toFixed(2)}</td></tr>))}</tbody></table></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
