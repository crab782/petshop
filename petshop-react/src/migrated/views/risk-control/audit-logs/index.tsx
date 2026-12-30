// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/risk-control/audit-logs/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Download, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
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
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AuditLog {
  id: number
  module: string
  action: string
  operator: string
  target: string
  detail?: string
  ip: string
  status: string
  createdAt: string
}

const loading = ref(false)
const detailVisible = ref(false)
const currentLog = ref<AuditLog | null>(null)

const searchForm = reactive({
  module: '',
  action: '',
  operator: '',
  startTime: '',
  endTime: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<AuditLog[]>([])

const moduleOptions = [
  { value: 'user', label: '用户管理' },
  { value: 'order', label: '订单管理' },
  { value: 'product', label: '商品管理' },
  { value: 'merchant', label: '商家管理' },
  { value: 'risk', label: '风控管理' },
  { value: 'system', label: '系统管理' }
]

const actionOptions = [
  { value: 'create', label: '创建' },
  { value: 'update', label: '更新' },
  { value: 'delete', label: '删除' },
  { value: 'query', label: '查询' },
  { value: 'export', label: '导出' },
  { value: 'import', label: '导入' },
  { value: 'login', label: '登录' },
  { value: 'logout', label: '登出' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchAuditLogs = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.module && { module: searchForm.module }),
      ...(searchForm.action && { action: searchForm.action }),
      ...(searchForm.operator && { operator: searchForm.operator }),
      ...(searchForm.startTime && { startTime: searchForm.startTime }),
      ...(searchForm.endTime && { endTime: searchForm.endTime })
    })
    
    const response = await fetch(`/api/risk-control/audit-logs?${params}`)
    if (!response.ok) throw new Error('获取审计日志失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取审计日志失败')
    console.error('Error fetching audit logs:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchAuditLogs()
}

const handleReset = () => {
  searchForm.module = ''
  searchForm.action = ''
  searchForm.operator = ''
  searchForm.startTime = ''
  searchForm.endTime = ''
  pagination.page = 1
  fetchAuditLogs()
}

const handleViewDetail = (row: AuditLog) => {
  currentLog.value = row
  detailVisible.value = true
}

const handleExport = async () => {
  try {
    const params = new URLSearchParams({
      ...(searchForm.module && { module: searchForm.module }),
      ...(searchForm.action && { action: searchForm.action }),
      ...(searchForm.operator && { operator: searchForm.operator }),
      ...(searchForm.startTime && { startTime: searchForm.startTime }),
      ...(searchForm.endTime && { endTime: searchForm.endTime })
    })
    
    const response = await fetch(`/api/risk-control/audit-logs/export?${params}`, {
      method: 'POST'
    })
    
    if (!response.ok) throw new Error('导出失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `审计日志_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
    console.error('Error exporting:', error)
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchAuditLogs()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchAuditLogs()
}

const getModuleLabel = (module: string) => {
  const option = moduleOptions.find(opt => opt.value === module)
  return option?.label || module
}

const getModuleColor = (module: string) => {
  const colorMap: Record<string, string> = {
    'user': 'bg-blue-100 text-blue-800',
    'order': 'bg-green-100 text-green-800',
    'product': 'bg-purple-100 text-purple-800',
    'merchant': 'bg-orange-100 text-orange-800',
    'risk': 'bg-red-100 text-red-800',
    'system': 'bg-gray-100 text-gray-800'
  }
  return colorMap[module] || 'bg-gray-100 text-gray-800'
}

const getActionLabel = (action: string) => {
  const option = actionOptions.find(opt => opt.value === action)
  return option?.label || action
}

const getActionColor = (action: string) => {
  const colorMap: Record<string, string> = {
    'create': 'bg-green-100 text-green-800',
    'update': 'bg-blue-100 text-blue-800',
    'delete': 'bg-red-100 text-red-800',
    'query': 'bg-gray-100 text-gray-800',
    'export': 'bg-purple-100 text-purple-800',
    'import': 'bg-purple-100 text-purple-800',
    'login': 'bg-green-100 text-green-800',
    'logout': 'bg-gray-100 text-gray-800'
  }
  return colorMap[action] || 'bg-gray-100 text-gray-800'
}

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    'success': 'bg-green-100 text-green-800',
    'failed': 'bg-red-100 text-red-800'
  }
  return colorMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    'success': '成功',
    'failed': '失败'
  }
  return labelMap[status] || status
}

onMounted(() => {
  fetchAuditLogs()
})

    return { __jsx: () => (
<div className={"vs-80z1yc audit-logs-page space-y-6"}><Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-xl"}>审计日志</CardTitle>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>模块</Label>
<Select value={searchForm.module} onValueChange={(v) => { searchForm.module = v }}><SelectTrigger ><SelectValue placeholder={"请选择模块"} /></SelectTrigger>
<SelectContent >{(moduleOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>操作类型</Label>
<Select value={searchForm.action} onValueChange={(v) => { searchForm.action = v }}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(actionOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex-1 min-w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>操作人</Label>
<Input value={searchForm.operator ?? ''} onChange={(e) => { searchForm.operator = e.target?.value ?? e }} placeholder={"请输入操作人"} /></div>
<div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>开始时间</Label>
<Input value={searchForm.startTime ?? ''} onChange={(e) => { searchForm.startTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>结束时间</Label>
<Input value={searchForm.endTime ?? ''} onChange={(e) => { searchForm.endTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>模块</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>操作类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作人</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>操作对象</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[140px]"}>IP地址</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>操作时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4"}><Badge className={cn("", getModuleColor(row.module))}>{getModuleLabel(row.module)}</Badge></td>
<td className={"p-4"}><Badge className={cn("", getActionColor(row.action))}>{getActionLabel(row.action)}</Badge></td>
<td className={"p-4"}>{row.operator}</td>
<td className={"p-4 truncate max-w-[150px]"} title={row.target}>{row.target}</td>
<td className={"p-4 font-mono text-sm"}>{row.ip}</td>
<td className={"p-4"}><Badge className={cn("", getStatusColor(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.pageSize ?? ''} onChange={(e) => { pagination.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{pagination.page}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >日志详情</DialogTitle></DialogHeader>
{currentLog.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>模块</Label>
<div className={"font-medium"}>{getModuleLabel(currentLog.value?.module)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作类型</Label>
<div className={"font-medium"}>{getActionLabel(currentLog.value?.action)}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作人</Label>
<div className={"font-medium"}>{currentLog.value?.operator}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>IP地址</Label>
<div className={"font-medium font-mono"}>{currentLog.value?.ip}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>操作对象</Label>
<div className={"font-medium"}>{currentLog.value?.target}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>状态</Label>
<Badge className={cn("", getStatusColor(currentLog.value?.status))}>{getStatusLabel(currentLog.value?.status)}</Badge></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>操作时间</Label>
<div className={"font-medium"}>{currentLog.value?.createdAt}</div></div>
{currentLog.value?.detail ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>详细信息</Label>
<pre className={"bg-muted p-4 rounded-md text-sm font-mono overflow-auto max-h-[300px]"}>{currentLog.value?.detail}</pre></div>) : null}</div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
