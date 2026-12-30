// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-logs/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getCategoryLogs,
  exportCategoryLogs
} from '@/api/categoryLog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Download,
  Search,
  RefreshCw,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  FileText
} from '@/migration/compat/icons'
import type { CategoryLog } from '@/api/categoryLog'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const tableData = ref<CategoryLog[]>([])
const total = ref(0)
const selectedRows = ref<CategoryLog[]>([])

const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  operatorName: '',
  operationType: '',
  operationModule: '',
  startDate: '',
  endDate: ''
})

const operationTypeMap: Record<string, { label: string; variant: string }> = {
  CREATE: { label: '创建', variant: 'success' },
  UPDATE: { label: '修改', variant: 'warning' },
  DELETE: { label: '删除', variant: 'destructive' },
  QUERY: { label: '查询', variant: 'secondary' },
  EXPORT: { label: '导出', variant: 'outline' },
  IMPORT: { label: '导入', variant: 'outline' },
  AUDIT: { label: '审核', variant: 'warning' },
  APPROVE: { label: '通过', variant: 'success' },
  REJECT: { label: '拒绝', variant: 'destructive' }
}

const operationModuleMap: Record<string, string> = {
  CATEGORY: '分类管理',
  SERVICE: '服务管理',
  PRODUCT: '商品管理',
  USER: '用户管理',
  MERCHANT: '商家管理',
  ORDER: '订单管理',
  APPOINTMENT: '预约管理',
  REVIEW: '评价管理',
  SYSTEM: '系统管理'
}

const totalPages = computed(() => {
  return Math.ceil(total.value / queryParams.pageSize)
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const loadLogs = async () => {
  loading.value = true
  try {
    const res = await getCategoryLogs(queryParams)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    } else {
      toast.error(res.message || '加载日志失败')
    }
  } catch (error: any) {
    toast.error(error.message || '加载日志失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNum = 1
  loadLogs()
}

const resetQuery = () => {
  queryParams.operatorName = ''
  queryParams.operationType = ''
  queryParams.operationModule = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.pageNum = 1
  loadLogs()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  loadLogs()
}

const handlePageSizeChange = (size: number) => {
  queryParams.pageSize = size
  queryParams.pageNum = 1
  loadLogs()
}

const handleSelectionChange = (rows: CategoryLog[]) => {
  selectedRows.value = rows
}

const isRowSelected = (row: CategoryLog) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const toggleRowSelection = (row: CategoryLog) => {
  if (isRowSelected(row)) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  } else {
    selectedRows.value.push(row)
  }
}

const toggleSelectAll = () => {
  if (selectedRows.value.length === tableData.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = [...tableData.value]
  }
}

const handleDetail = (row: CategoryLog) => {
  window.open(`#/admin/category-logs/detail?id=${row.id}`, '_blank')
}

const handleExport = async () => {
  try {
    const res = await exportCategoryLogs(queryParams)
    if (res) {
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `操作日志_${new Date().getTime()}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      toast.success('导出成功')
    }
  } catch (error: any) {
    toast.error(error.message || '导出失败')
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleBatchExport = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要导出的日志')
    return
  }

  showConfirm(
    '批量导出确认',
    `确定要导出选中的 ${selectedRows.value.length} 条日志吗？`,
    async () => {
      try {
        const ids = selectedRows.value.map(row => row.id).join(',')
        const res = await exportCategoryLogs({ ids })
        if (res) {
          const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `操作日志_批量_${new Date().getTime()}.xlsx`
          link.click()
          window.URL.revokeObjectURL(url)
          toast.success(`成功导出 ${selectedRows.value.length} 条日志`)
          selectedRows.value = []
        }
      } catch (error) {
        toast.error('批量导出失败')
      }
    }
  )
}

onMounted(() => {
  loadLogs()
})

    return { __jsx: () => (
<div className={"vs-z80mnl category-log-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<span >/</span>
<span className={"flex items-center text-foreground font-medium"}><FileText className={"h-4 w-4 mr-1"} />
 分类日志管理 </span></nav>
<Card ><CardHeader className={"pb-4"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>操作人</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-[200px] pl-10"} value={queryParams.operatorName ?? ''} onChange={(e) => { queryParams.operatorName = e.target?.value ?? e }} placeholder={"请输入操作人"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleQuery)(e) }} /></div></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>操作类型</label>
<Select value={queryParams.operationType} onValueChange={(v) => { queryParams.operationType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"CREATE"}>创建</SelectItem>
<SelectItem value={"UPDATE"}>修改</SelectItem>
<SelectItem value={"DELETE"}>删除</SelectItem>
<SelectItem value={"QUERY"}>查询</SelectItem>
<SelectItem value={"IMPORT"}>导入</SelectItem>
<SelectItem value={"EXPORT"}>导出</SelectItem>
<SelectItem value={"AUDIT"}>审核</SelectItem>
<SelectItem value={"APPROVE"}>通过</SelectItem>
<SelectItem value={"REJECT"}>拒绝</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>操作模块</label>
<Select value={queryParams.operationModule} onValueChange={(v) => { queryParams.operationModule = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"CATEGORY"}>分类管理</SelectItem>
<SelectItem value={"SERVICE"}>服务管理</SelectItem>
<SelectItem value={"PRODUCT"}>商品管理</SelectItem>
<SelectItem value={"USER"}>用户管理</SelectItem>
<SelectItem value={"MERCHANT"}>商家管理</SelectItem>
<SelectItem value={"ORDER"}>订单管理</SelectItem>
<SelectItem value={"APPOINTMENT"}>预约管理</SelectItem>
<SelectItem value={"REVIEW"}>评价管理</SelectItem>
<SelectItem value={"SYSTEM"}>系统管理</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>时间范围</label>
<Input className={"w-[160px]"} value={queryParams.startDate ?? ''} onChange={(e) => { queryParams.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>至</label>
<Input className={"w-[160px]"} value={queryParams.endDate ?? ''} onChange={(e) => { queryParams.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleQuery}><Search className={"h-4 w-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex gap-2"}><Button className={"bg-green-600 hover:bg-green-700 text-white"} variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出全部 </Button>
<Button className={"bg-yellow-600 hover:bg-yellow-700 text-white"} variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchExport}> 批量导出选中 </Button></div>
{selectedRows.value?.length > 0 ? (<div className={"text-sm text-primary"}> 已选择 
{selectedRows.value?.length}
 项 </div>) : null}</div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[55px]"}><Checkbox modelValue={selectedRows.value?.length === tableData.value?.length && tableData.value?.length > 0} onUpdate={(v) => { toggleSelectAll }} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>日志 ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作模块</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>操作类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[200px]"}>操作详情</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[140px]"}>IP 地址</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>操作时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}><Checkbox modelValue={isRowSelected(row)} onUpdate={(v) => { toggleRowSelection(row) }} /></td>
<td className={"p-4"}>{row.id}</td>
<td className={"p-4"}>{row.operatorName}</td>
<td className={"p-4"}><Badge variant={"outline"}>{operationModuleMap[row.operationModule] || row.operationModule}</Badge></td>
<td className={"p-4"}><Badge variant={operationTypeMap[row.operationType]?.variant || 'secondary'}>{operationTypeMap[row.operationType]?.label || row.operationType}</Badge></td>
<td className={"p-4 text-muted-foreground truncate max-w-[200px]"} title={row.operationDescription}>{row.operationDescription || '-'}</td>
<td className={"p-4 font-mono text-sm"}>{row.ipAddress}</td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={queryParams.pageSize ?? ''} onChange={(e) => { queryParams.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(queryParams.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.pageNum === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.pageNum === 1} onClick={(e) => { handlePageChange(queryParams.pageNum - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{queryParams.pageNum}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.pageNum >= totalPages.value} onClick={(e) => { handlePageChange(queryParams.pageNum + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.pageNum >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button onClick={handleConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
