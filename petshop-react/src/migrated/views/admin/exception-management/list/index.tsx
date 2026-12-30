// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exception-management/list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  getExceptionList,
  handleException,
  batchHandleExceptions,
  exportExceptions,
  type ExceptionRecord,
  type ExceptionQueryParams,
  type ExceptionStatus,
  type ExceptionLevel,
  type ExceptionType
} from '@/api/admin/exception-management'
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
  Search,
  RefreshCw,
  Eye,
  Play,
  CheckCircle,
  XCircle,
  Download,
  Zap,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from '@/migration/compat/icons'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const exceptionList = ref<ExceptionRecord[]>([])
const total = ref(0)
const batchLoading = ref(false)

const searchForm = reactive<ExceptionQueryParams>({
  page: 1,
  pageSize: 20,
  type: undefined,
  level: undefined,
  status: undefined,
  module: undefined,
  keyword: undefined,
  startDate: undefined,
  endDate: undefined,
  orderBy: 'occurredAt',
  order: 'desc'
})

const exceptionTypeOptions = [
  { value: 'system', label: '系统异常', variant: 'destructive' },
  { value: 'business', label: '业务异常', variant: 'warning' },
  { value: 'data', label: '数据异常', variant: 'secondary' },
  { value: 'security', label: '安全异常', variant: 'destructive' },
  { value: 'performance', label: '性能异常', variant: 'warning' },
  { value: 'other', label: '其他异常', variant: 'secondary' }
]

const exceptionLevelOptions = [
  { value: 'critical', label: '严重', variant: 'destructive' },
  { value: 'major', label: '主要', variant: 'warning' },
  { value: 'minor', label: '次要', variant: 'secondary' },
  { value: 'warning', label: '警告', variant: 'warning' },
  { value: 'info', label: '提示', variant: 'secondary' }
]

const exceptionStatusOptions = [
  { value: 'pending', label: '待处理', variant: 'warning' },
  { value: 'processing', label: '处理中', variant: 'default' },
  { value: 'resolved', label: '已解决', variant: 'success' },
  { value: 'ignored', label: '已忽略', variant: 'secondary' },
  { value: 'escalated', label: '已升级', variant: 'destructive' }
]

const selectedExceptions = ref<number[]>([])
const promptDialog = ref({
  visible: false,
  title: '',
  placeholder: '',
  value: '',
  onConfirm: (value: string) => {}
})

const totalPages = computed(() => {
  return Math.ceil(total.value / searchForm.pageSize)
})

const fetchExceptionList = async () => {
  loading.value = true
  try {
    const data = await getExceptionList(searchForm)
    exceptionList.value = data
    total.value = data.length
  } catch (error) {
    toast.error('获取异常列表失败')
    console.error('Error fetching exception list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  fetchExceptionList()
}

const handleReset = () => {
  searchForm.type = undefined
  searchForm.level = undefined
  searchForm.status = undefined
  searchForm.module = undefined
  searchForm.keyword = undefined
  searchForm.startDate = undefined
  searchForm.endDate = undefined
  searchForm.page = 1
  fetchExceptionList()
}

const handleViewDetail = (row: ExceptionRecord) => {
  router.push(`/admin/exceptions/${row.id}`)
}

const showPrompt = (title: string, placeholder: string, onConfirm: (value: string) => void) => {
  promptDialog.value = {
    visible: true,
    title,
    placeholder,
    value: '',
    onConfirm
  }
}

const handlePromptConfirm = () => {
  promptDialog.value.onConfirm(promptDialog.value.value)
  promptDialog.value.visible = false
}

const handleProcess = async (row: ExceptionRecord) => {
  showPrompt('处理异常', '请输入详细的处理过程和结果...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'process',
        comment: value
      })
      toast.success('处理成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('处理失败')
    }
  })
}

const handleResolve = async (row: ExceptionRecord) => {
  showPrompt('解决异常', '请输入解决方案和预防措施...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'resolve',
        comment: value
      })
      toast.success('解决成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('解决失败')
    }
  })
}

const handleIgnore = async (row: ExceptionRecord) => {
  showPrompt('忽略异常', '请说明忽略此异常的原因...', async (value) => {
    try {
      await handleException(row.id, {
        action: 'ignore',
        comment: value
      })
      toast.success('忽略成功')
      fetchExceptionList()
    } catch (error) {
      toast.error('忽略失败')
    }
  })
}

const handleBatchProcess = async () => {
  if (selectedExceptions.value.length === 0) {
    toast.warning('请至少选择一条记录')
    return
  }

  showPrompt('批量处理异常', '请输入批量处理说明...', async (value) => {
    try {
      batchLoading.value = true
      await batchHandleExceptions(selectedExceptions.value, 'process', { comment: value })
      toast.success(`批量处理成功 ${selectedExceptions.value.length} 条记录`)
      selectedExceptions.value = []
      fetchExceptionList()
    } catch (error) {
      toast.error('批量处理失败')
    } finally {
      batchLoading.value = false
    }
  })
}

const handleExport = async () => {
  try {
    const data = await exportExceptions(searchForm)
    const blob = new Blob([data], { type: 'application/vnd.ms-excel' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `异常数据_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const getLevelVariant = (level: ExceptionLevel) => {
  const option = exceptionLevelOptions.find((opt) => opt.value === level)
  return option?.variant || 'secondary'
}

const getStatusVariant = (status: ExceptionStatus) => {
  const option = exceptionStatusOptions.find((opt) => opt.value === status)
  return option?.variant || 'secondary'
}

const getTypeVariant = (type: ExceptionType) => {
  const option = exceptionTypeOptions.find((opt) => opt.value === type)
  return option?.variant || 'secondary'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  fetchExceptionList()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  fetchExceptionList()
}

const isExceptionSelected = (id: number) => {
  return selectedExceptions.value.includes(id)
}

const toggleExceptionSelection = (id: number) => {
  if (isExceptionSelected(id)) {
    selectedExceptions.value = selectedExceptions.value.filter(i => i !== id)
  } else {
    selectedExceptions.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (selectedExceptions.value.length === exceptionList.value.length) {
    selectedExceptions.value = []
  } else {
    selectedExceptions.value = exceptionList.value.map(item => item.id)
  }
}

onMounted(() => {
  fetchExceptionList()
})

    return { __jsx: () => (
<div className={"vs-1dsigv exception-list-page space-y-6"}><Card ><CardHeader className={"pb-4"}><CardTitle className={"text-lg"}>异常搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>关键字</label>
<Input className={"w-[240px]"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"搜索标题、描述、错误码"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>异常类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(exceptionTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>异常级别</label>
<Select value={searchForm.level} onValueChange={(v) => { searchForm.level = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(exceptionLevelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(exceptionStatusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>模块</label>
<Input className={"w-[150px]"} value={searchForm.module ?? ''} onChange={(e) => { searchForm.module = e.target?.value ?? e }} placeholder={"模块名称"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>发生时间</label>
<Input className={"w-[160px]"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>至</label>
<Input className={"w-[160px]"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-lg"}>异常列表</CardTitle>
<div className={"flex gap-2"}><Button disabled={selectedExceptions.value?.length === 0} loading={batchLoading.value} onClick={handleBatchProcess}><Zap className={"h-4 w-4 mr-2"} />
 批量处理 </Button>
<Button className={"bg-green-600 hover:bg-green-700 text-white"} variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button></div></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[55px]"}><Checkbox modelValue={selectedExceptions.value?.length === exceptionList.value?.length && exceptionList.value?.length > 0} onUpdate={(v) => { toggleSelectAll }} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>异常类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>级别</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[200px]"}>标题</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>模块</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>错误码</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>发生时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>处理人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[280px]"}>操作</th></tr></thead>
<tbody >{(exceptionList.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}><Checkbox modelValue={isExceptionSelected(row.id)} onUpdate={(v) => { toggleExceptionSelection(row.id) }} /></td>
<td className={"p-4"}>{row.id}</td>
<td className={"p-4"}><Badge variant={getTypeVariant(row.type)}>{exceptionTypeOptions.find((opt) => opt.value === row.type)?.label}</Badge></td>
<td className={"p-4"}><Badge variant={getLevelVariant(row.level)}>{exceptionLevelOptions.find((opt) => opt.value === row.level)?.label}</Badge></td>
<td className={"p-4"}><Badge variant={getStatusVariant(row.status)}>{exceptionStatusOptions.find((opt) => opt.value === row.status)?.label}</Badge></td>
<td className={"p-4 font-medium truncate max-w-[200px]"} title={row.title}>{row.title}</td>
<td className={"p-4 text-muted-foreground"}>{row.module || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{row.errorCode || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{formatDate(row.occurredAt)}</td>
<td className={"p-4 text-muted-foreground"}>{row.assignedToName || '-'}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{row.status !== 'resolved' ? (<Button className={"text-green-600 border-green-600 hover:bg-green-50"} variant={"outline"} size={"sm"} onClick={(e) => { handleProcess(row) }}><Play className={"h-4 w-4 mr-1"} />
 处理 </Button>) : null}
{row.status !== 'resolved' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleResolve(row) }}><CheckCircle className={"h-4 w-4 mr-1"} />
 解决 </Button>) : null}
{row.status !== 'resolved' && row.status !== 'ignored' ? (<Button className={"text-gray-600"} variant={"outline"} size={"sm"} onClick={(e) => { handleIgnore(row) }}><XCircle className={"h-4 w-4 mr-1"} />
 忽略 </Button>) : null}</div></td></tr>))}
{exceptionList.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"11"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={searchForm.pageSize ?? ''} onChange={(e) => { searchForm.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(searchForm.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page === 1} onClick={(e) => { handlePageChange(searchForm.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{searchForm.page}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page >= totalPages.value} onClick={(e) => { handlePageChange(searchForm.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={promptDialog.value?.visible} onOpenChange={(v) => { promptDialog.value.visible = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{promptDialog.value?.title}</DialogTitle></DialogHeader>
<div className={"py-4"}><textarea className={"flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={promptDialog.value?.value ?? ''} onChange={(e) => { promptDialog.value.value = e.target.value }} placeholder={promptDialog.value?.placeholder} /></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { promptDialog.value.visible = false }}> 取消 </Button>
<Button onClick={handlePromptConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
