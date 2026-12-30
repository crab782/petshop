// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/commission.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { Search, RefreshCw, Plus, Download } from '@/migration/compat/icons'
import { toast } from 'sonner'
import {
  getCommissions,
  createCommission,
  getTechnicianList
} from '@/api/pms/technician'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Commission = CommissionPage
export default function CommissionPage() {
  const __vm = useCompatSetup(() => {
interface Technician {
  id: number
  name: string
}

interface Commission {
  id: number
  technicianId: number
  technicianName: string
  settlementCycle: string
  startDate: string
  endDate: string
  serviceCount: number
  totalRevenue: number
  commissionRate: number
  actualCommission: number
  status: string
  settlementDate: string
  remark: string
}

const loading = ref(false)
const tableData = ref<Commission[]>([])
const technicianList = ref<Technician[]>([])
const commissionDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const currentCommission = ref<Commission | null>(null)

const stats = reactive({
  totalRevenue: 0,
  totalCommission: 0,
  pendingCommission: 0,
  totalServices: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  settlementCycle: '',
  status: '',
  startDate: '',
  endDate: ''
})

const commissionForm = reactive({
  technicianId: null as number | null,
  settlementCycle: 'monthly',
  startDate: '',
  endDate: '',
  serviceCount: 0,
  totalRevenue: 0,
  commissionRate: 10,
  remark: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getCommissions(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    calculateStats()
  } catch (error) {
    toast.error('获取佣金记录失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.totalServices = tableData.value.reduce((sum, c) => sum + c.serviceCount, 0)
  stats.totalRevenue = tableData.value.reduce((sum, c) => sum + c.totalRevenue, 0)
  stats.totalCommission = tableData.value.reduce((sum, c) => sum + c.actualCommission, 0)
  stats.pendingCommission = tableData.value
    .filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + c.actualCommission, 0)
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.settlementCycle = ''
  filterForm.status = ''
  filterForm.startDate = ''
  filterForm.endDate = ''
  pagination.page = 1
  fetchData()
}

const handleAddCommission = () => {
  Object.assign(commissionForm, {
    technicianId: null,
    settlementCycle: 'monthly',
    startDate: '',
    endDate: '',
    serviceCount: 0,
    totalRevenue: 0,
    commissionRate: 10,
    remark: ''
  })
  commissionDialogVisible.value = true
}

const handleViewDetail = (row: Commission) => {
  currentCommission.value = row
  detailDialogVisible.value = true
}

const handleCommissionSubmit = async () => {
  try {
    submitting.value = true
    
    const data = {
      ...commissionForm,
      startDate: commissionForm.startDate,
      endDate: commissionForm.endDate,
      totalRevenue: commissionForm.totalRevenue,
      commissionRate: commissionForm.commissionRate,
      actualCommission: (commissionForm.totalRevenue * commissionForm.commissionRate / 100).toFixed(2)
    }

    await createCommission(data)
    toast.success('创建成功')
    commissionDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleSettle = async (row: Commission) => {
  if (!confirm('确定要结算该佣金吗？')) return

  try {
    fetchData()
    toast.success('结算成功')
  } catch (error) {
    toast.error('结算失败')
  }
}

const handleExport = () => {
  toast.success('导出功能开发中...')
}

const getCycleLabel = (type: string): string => {
  const map: Record<string, string> = {
    weekly: '周结',
    monthly: '月结',
    quarterly: '季结',
    yearly: '年结'
  }
  return map[type] || type
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待结算',
    settled: '已结算',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    settled: 'default',
    cancelled: 'outline'
  }
  return map[status] || 'outline' as const
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-bvwmz p-6"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-2xl font-bold text-yellow-600 mb-1"}>¥
{stats.totalRevenue}</div>
<div className={"text-sm text-gray-500"}>总收入</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-2xl font-bold text-green-600 mb-1"}>¥
{stats.totalCommission}</div>
<div className={"text-sm text-gray-500"}>总佣金</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-2xl font-bold text-blue-600 mb-1"}>¥
{stats.pendingCommission}</div>
<div className={"text-sm text-gray-500"}>待结算</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-2xl font-bold text-gray-800 mb-1"}>{stats.totalServices}</div>
<div className={"text-sm text-gray-500"}>服务次数</div></div></CardContent></Card></div>
<Card className={"mb-6"}><CardContent className={"p-4"}><div className={"flex flex-wrap gap-4 items-end"}><div ><Label className={"mb-1 block text-sm"}>技师</Label>
<Select value={filterForm.technicianId} onValueChange={(v) => { filterForm.technicianId = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div ><Label className={"mb-1 block text-sm"}>结算周期</Label>
<Select value={filterForm.settlementCycle} onValueChange={(v) => { filterForm.settlementCycle = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择周期"} /></SelectTrigger>
<SelectContent ><SelectItem value={"weekly"}>周结</SelectItem>
<SelectItem value={"monthly"}>月结</SelectItem>
<SelectItem value={"quarterly"}>季结</SelectItem>
<SelectItem value={"yearly"}>年结</SelectItem></SelectContent></Select></div>
<div ><Label className={"mb-1 block text-sm"}>状态</Label>
<Select value={filterForm.status} onValueChange={(v) => { filterForm.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待结算</SelectItem>
<SelectItem value={"settled"}>已结算</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div ><Label className={"mb-1 block text-sm"}>日期范围</Label>
<div className={"flex gap-2"}><Input className={"w-[140px]"} value={filterForm.startDate ?? ''} onChange={(e) => { filterForm.startDate = e.target?.value ?? e }} type={"date"} />
<span className={"text-gray-400 self-center"}>至</span>
<Input className={"w-[140px]"} value={filterForm.endDate ?? ''} onChange={(e) => { filterForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button>
<Button onClick={handleAddCommission}><Plus className={"w-4 h-4 mr-1"} />
 创建结算 </Button>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-1"} />
 导出报表 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b"}><th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>ID</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>技师</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>结算周期</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>周期开始</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>周期结束</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>服务次数</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>总收入</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>佣金比例</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>应发佣金</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>状态</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600 border-r"}>结算日期</th>
<th className={"px-3 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-3 py-3 text-sm border-r"}>{row.id}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.technicianName}</td>
<td className={"px-3 py-3 text-sm border-r"}><Badge variant={"outline"}>{getCycleLabel(row.settlementCycle)}</Badge></td>
<td className={"px-3 py-3 text-sm border-r"}>{row.startDate}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.endDate}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.serviceCount}</td>
<td className={"px-3 py-3 text-sm border-r"}>¥
{row.totalRevenue}</td>
<td className={"px-3 py-3 text-sm border-r"}>{row.commissionRate}
%</td>
<td className={"px-3 py-3 text-sm text-green-600 font-bold border-r"}>¥
{row.actualCommission}</td>
<td className={"px-3 py-3 border-r"}><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusLabel(row.status)}</Badge></td>
<td className={"px-3 py-3 text-sm border-r"}>{row.settlementDate || '-'}</td>
<td className={"px-3 py-3"}><div className={"flex gap-2"}><Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"p-0 h-auto text-green-600"} variant={"link"} onClick={(e) => { handleSettle(row) }}> 结算 </Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-gray-600"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={commissionDialogVisible.value} onOpenChange={(v) => { commissionDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >创建佣金结算</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div ><Label className={"mb-1 block"}>技师</Label>
<Select value={commissionForm.technicianId} onValueChange={(v) => { commissionForm.technicianId = v }}><SelectTrigger ><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div ><Label className={"mb-1 block"}>结算周期</Label>
<Select value={commissionForm.settlementCycle} onValueChange={(v) => { commissionForm.settlementCycle = v }}><SelectTrigger ><SelectValue placeholder={"选择结算周期"} /></SelectTrigger>
<SelectContent ><SelectItem value={"weekly"}>周结</SelectItem>
<SelectItem value={"monthly"}>月结</SelectItem>
<SelectItem value={"quarterly"}>季结</SelectItem>
<SelectItem value={"yearly"}>年结</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label className={"mb-1 block"}>周期开始</Label>
<Input value={commissionForm.startDate ?? ''} onChange={(e) => { commissionForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div ><Label className={"mb-1 block"}>周期结束</Label>
<Input value={commissionForm.endDate ?? ''} onChange={(e) => { commissionForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label className={"mb-1 block"}>服务次数</Label>
<Input value={commissionForm.serviceCount ?? ''} onChange={(e) => { commissionForm.serviceCount = e.target?.value ?? e }} type={"number"} min={"0"} /></div>
<div ><Label className={"mb-1 block"}>总收入</Label>
<Input value={commissionForm.totalRevenue ?? ''} onChange={(e) => { commissionForm.totalRevenue = e.target?.value ?? e }} type={"number"} min={"0"} step={"100"} /></div></div>
<div ><Label className={"mb-1 block"}>佣金比例 (%)</Label>
<Input value={commissionForm.commissionRate ?? ''} onChange={(e) => { commissionForm.commissionRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} step={"1"} /></div>
<div ><Label className={"mb-1 block"}>备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"} value={commissionForm.remark ?? ''} onChange={(e) => { commissionForm.remark = e.target.value }} rows={"3"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { commissionDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={handleCommissionSubmit}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >佣金结算详情</DialogTitle></DialogHeader>
{currentCommission.value ? (<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>技师</span>
<span >{currentCommission.value?.technicianName}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>结算周期</span>
<span >{getCycleLabel(currentCommission.value?.settlementCycle)}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>周期开始</span>
<span >{currentCommission.value?.startDate}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>周期结束</span>
<span >{currentCommission.value?.endDate}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>服务次数</span>
<span >{currentCommission.value?.serviceCount}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>总收入</span>
<span >¥
{currentCommission.value?.totalRevenue}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>佣金比例</span>
<span >{currentCommission.value?.commissionRate}
%</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>应发佣金</span>
<span className={"text-green-600 font-bold"}>¥
{currentCommission.value?.actualCommission}</span></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>状态</span>
<Badge variant={getStatusBadgeVariant(currentCommission.value?.status)}>{getStatusLabel(currentCommission.value?.status)}</Badge></div>
<div className={"flex border-b pb-2"}><span className={"text-gray-500 w-24"}>结算日期</span>
<span >{currentCommission.value?.settlementDate || '-'}</span></div>
<div className={"flex border-b pb-2 col-span-2"}><span className={"text-gray-500 w-24"}>备注</span>
<span >{currentCommission.value?.remark || '-'}</span></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
