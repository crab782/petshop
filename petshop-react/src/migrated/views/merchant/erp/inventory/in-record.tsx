// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/in-record.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, RefreshCw, Download, Eye, Package, TrendingUp } from '@/migration/compat/icons'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import dayjs from 'dayjs'

export const InRecord = InRecordPage
export default function InRecordPage() {
  const __vm = useCompatSetup(() => {
interface InRecord {
  id: string
  warehouse: string
  supplier: string
  inType: 'purchase' | 'return' | 'transfer_in' | 'other'
  totalAmount: number
  operator: string
  createTime: string
  status: 'pending' | 'completed' | 'cancelled'
}

const records = ref<InRecord[]>([])
const createDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedRecord = ref<InRecord | null>(null)
const loading = ref(false)
const searchQuery = ref('')
const page = ref(1)
const size = ref(10)
const total = ref(0)

const createForm = ref({
  warehouse: '',
  supplier: '',
  inType: 'purchase',
  products: [] as Array<{ name: string; quantity: number; price: number }>
})

const inTypeMap: Record<string, { label: string; color: string; bg: string }> = {
  purchase: { label: '采购入库', color: 'text-green-700', bg: 'bg-green-100' },
  return: { label: '退货入库', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  transfer_in: { label: '调拨入库', color: 'text-blue-700', bg: 'bg-blue-100' },
  other: { label: '其他入库', color: 'text-gray-700', bg: 'bg-gray-100' }
}

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待入库', color: 'text-yellow-700', bg: 'bg-yellow-100' },
  completed: { label: '已完成', color: 'text-green-700', bg: 'bg-green-100' },
  cancelled: { label: '已取消', color: 'text-red-700', bg: 'bg-red-100' }
}

const filteredRecords = computed(() => {
  if (!searchQuery.value) return records.value
  const query = searchQuery.value.toLowerCase()
  return records.value.filter(item =>
    item.id.toLowerCase().includes(query) ||
    item.warehouse.toLowerCase().includes(query) ||
    item.supplier.toLowerCase().includes(query) ||
    item.operator.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * size.value
  return filteredRecords.value.slice(start, start + size.value)
})

const fetchRecords = async () => {
  loading.value = true
  try {
    records.value = Array.from({ length: 10 }, (_, i) => ({
      id: `RK${new Date().getFullYear()}${String(i + 1).padStart(4, '0')}`,
      warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      supplier: `供应商${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      inType: ['purchase', 'return', 'transfer_in', 'other'][Math.floor(Math.random() * 4)] as any,
      totalAmount: Math.floor(Math.random() * 10000) + 100,
      operator: `操作员${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      createTime: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString().split('T')[0],
      status: ['pending', 'completed', 'cancelled'][Math.floor(Math.random() * 3)] as any
    }))
    total.value = 50
  } catch (error) {
    console.error('获取入库记录失败:', error)
    toast.error('获取入库记录失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  createDialogVisible.value = true
}

const handleViewDetail = (row: InRecord) => {
  selectedRecord.value = row
  detailDialogVisible.value = true
}

const handleSubmitCreate = () => {
  toast.success('入库单创建成功')
  createDialogVisible.value = false
  fetchRecords()
}

const handleExport = () => {
  toast.success('导出成功')
}

const handleSearch = () => {
  page.value = 1
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const getInTypeLabel = (type: string) => inTypeMap[type]?.label || type
const getInTypeStyle = (type: string) => inTypeMap[type] || { color: 'text-gray-700', bg: 'bg-gray-100' }
const getStatusLabel = (status: string) => statusMap[status]?.label || status
const getStatusStyle = (status: string) => statusMap[status] || { color: 'text-gray-700', bg: 'bg-gray-100' }

onMounted(() => {
  fetchRecords()
})

    return { __jsx: () => (
<div className={"vs-bjimpf p-6 space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6 text-center"}><div className={"flex items-center justify-center gap-2 mb-2"}><Package className={"h-5 w-5 text-blue-500"} />
<span className={"text-sm text-gray-500"}>总入库单</span></div>
<p className={"text-3xl font-semibold text-gray-900"}>{total.value}</p></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"flex items-center justify-center gap-2 mb-2"}><TrendingUp className={"h-5 w-5 text-green-500"} />
<span className={"text-sm text-gray-500"}>已完成</span></div>
<p className={"text-3xl font-semibold text-green-500"}>{records.value?.filter(r => r.status === 'completed').length}</p></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"flex items-center justify-center gap-2 mb-2"}><Package className={"h-5 w-5 text-yellow-500"} />
<span className={"text-sm text-gray-500"}>待入库</span></div>
<p className={"text-3xl font-semibold text-yellow-500"}>{records.value?.filter(r => r.status === 'pending').length}</p></CardContent></Card>
<Card ><CardContent className={"pt-6 text-center"}><div className={"flex items-center justify-center gap-2 mb-2"}><span className={"text-sm text-gray-500"}>总金额</span></div>
<p className={"text-3xl font-semibold text-blue-500"}>{formatCurrency(records.value?.reduce((sum, r) => sum + r.totalAmount, 0))}</p></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><h3 className={"text-lg font-semibold text-gray-900"}>入库记录</h3>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button>
<Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 创建入库单 </Button></div></div>
<div className={"flex gap-4 mb-4"}><div className={"relative flex-1"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"搜索入库单号、仓库、供应商..."} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Button variant={"outline"} onClick={handleSearch}>搜索</Button>
<Button variant={"outline"} onClick={fetchRecords}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>入库单号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>仓库</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>供应商</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>入库类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>总金额</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>操作人</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{paginatedList.value?.length === 0 && !loading.value ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"9"}>暂无入库记录</td></tr>) : null}
{(paginatedList.value)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.id}><td className={"px-4 py-3 text-sm font-medium"}>{row.id}</td>
<td className={"px-4 py-3 text-sm"}>{row.warehouse}</td>
<td className={"px-4 py-3 text-sm"}>{row.supplier}</td>
<td className={"px-4 py-3"}><span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", [getInTypeStyle(row.inType).bg, getInTypeStyle(row.inType).color])}>{getInTypeLabel(row.inType)}</span></td>
<td className={"px-4 py-3 text-sm font-semibold text-red-600"}>{formatCurrency(row.totalAmount)}</td>
<td className={"px-4 py-3 text-sm"}>{row.operator}</td>
<td className={"px-4 py-3 text-sm"}>{dayjs(row.createTime).format('YYYY-MM-DD')}</td>
<td className={"px-4 py-3"}><span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", [getStatusStyle(row.status).bg, getStatusStyle(row.status).color])}>{getStatusLabel(row.status)}</span></td>
<td className={"px-4 py-3"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{total.value}
 条记录</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { page.value-- }}>上一页</Button>
<span className={"px-3 py-1 text-sm"}>{page.value}
 / 
{Math.ceil(total.value / size.value) || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={page.value >= Math.ceil(total.value / size.value)} onClick={(e) => { page.value++ }}>下一页</Button></div></div></CardContent></Card>
<Dialog open={createDialogVisible.value} onOpenChange={(e) => { createDialogVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >创建入库单</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>入库仓库</label>
<Select value={createForm.value?.warehouse} onValueChange={(v) => { createForm.value.warehouse = v }}><SelectTrigger ><SelectValue placeholder={"请选择仓库"} /></SelectTrigger>
<SelectContent ><SelectItem value={"main"}>主仓库</SelectItem>
<SelectItem value={"sub_a"}>分仓库 A</SelectItem>
<SelectItem value={"sub_b"}>分仓库 B</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>入库类型</label>
<Select value={createForm.value?.inType} onValueChange={(v) => { createForm.value.inType = v }}><SelectTrigger ><SelectValue placeholder={"请选择入库类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"purchase"}>采购入库</SelectItem>
<SelectItem value={"return"}>退货入库</SelectItem>
<SelectItem value={"transfer_in"}>调拨入库</SelectItem>
<SelectItem value={"other"}>其他入库</SelectItem></SelectContent></Select></div>
{createForm.value?.inType === 'purchase' ? (<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>供应商</label>
<Select value={createForm.value?.supplier} onValueChange={(v) => { createForm.value.supplier = v }}><SelectTrigger ><SelectValue placeholder={"请选择供应商"} /></SelectTrigger>
<SelectContent ><SelectItem value={"a"}>供应商 A</SelectItem>
<SelectItem value={"b"}>供应商 B</SelectItem>
<SelectItem value={"c"}>供应商 C</SelectItem></SelectContent></Select></div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} onClick={handleSubmitCreate}>提交</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(e) => { detailDialogVisible.value = e }}><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >入库单详情</DialogTitle></DialogHeader>
{selectedRecord.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>入库单号</label>
<p className={"text-sm font-medium"}>{selectedRecord.value?.id}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>仓库</label>
<p className={"text-sm font-medium"}>{selectedRecord.value?.warehouse}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>供应商</label>
<p className={"text-sm font-medium"}>{selectedRecord.value?.supplier}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>入库类型</label>
<p className={"text-sm font-medium"}>{getInTypeLabel(selectedRecord.value?.inType)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>总金额</label>
<p className={"text-sm font-medium text-red-600"}>{formatCurrency(selectedRecord.value?.totalAmount)}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>操作人</label>
<p className={"text-sm font-medium"}>{selectedRecord.value?.operator}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>创建时间</label>
<p className={"text-sm font-medium"}>{dayjs(selectedRecord.value?.createTime).format('YYYY-MM-DD')}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<p className={"text-sm font-medium"}>{getStatusLabel(selectedRecord.value?.status)}</p></div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
