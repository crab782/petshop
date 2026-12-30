// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/risk-control/sensitive-words/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Upload, Download, Trash2, Search, RefreshCw, Edit, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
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
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface SensitiveWord {
  id: number
  word: string
  type: string
  level: string
  priority: number
  status: string
  createdAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const importDialogVisible = ref(false)
const editMode = ref(false)

const searchForm = reactive({
  keyword: '',
  type: '',
  level: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<SensitiveWord[]>([])
const selectedRows = ref<SensitiveWord[]>([])

const formData = reactive({
  id: null as number | null,
  word: '',
  type: 'political',
  level: 'high',
  priority: 0,
  status: 'enabled'
})

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const typeOptions = [
  { value: 'political', label: '政治敏感' },
  { value: 'pornographic', label: '色情低俗' },
  { value: 'violent', label: '暴力恐怖' },
  { value: 'advertisement', label: '广告推广' },
  { value: 'abuse', label: '辱骂诽谤' },
  { value: 'other', label: '其他' }
]

const levelOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '危急' }
]

const statusOptions = [
  { value: 'enabled', label: '启用' },
  { value: 'disabled', label: '禁用' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchSensitiveWords = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.keyword && { keyword: searchForm.keyword }),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.level && { level: searchForm.level })
    })
    
    const response = await fetch(`/api/risk-control/sensitive-words?${params}`)
    if (!response.ok) throw new Error('获取敏感词列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取敏感词列表失败')
    console.error('Error fetching sensitive words:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchSensitiveWords()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.level = ''
  pagination.page = 1
  fetchSensitiveWords()
}

const handleAdd = () => {
  editMode.value = false
  formData.id = null
  formData.word = ''
  formData.type = 'political'
  formData.level = 'high'
  formData.priority = 0
  formData.status = 'enabled'
  dialogVisible.value = true
}

const handleEdit = (row: SensitiveWord) => {
  editMode.value = true
  formData.id = row.id
  formData.word = row.word
  formData.type = row.type
  formData.level = row.level
  formData.priority = row.priority
  formData.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formData.word.trim()) {
    toast.error('请输入敏感词')
    return
  }
  
  try {
    const url = editMode.value 
      ? `/api/risk-control/sensitive-words/${formData.id}`
      : '/api/risk-control/sensitive-words'
    
    const method = editMode.value ? 'PUT' : 'POST'
    
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    
    if (!response.ok) throw new Error('操作失败')
    
    toast.success(editMode.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    fetchSensitiveWords()
  } catch (error) {
    toast.error(editMode.value ? '更新失败' : '添加失败')
    console.error('Error submitting form:', error)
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

const handleDelete = (row: SensitiveWord) => {
  showConfirm(
    '删除确认',
    '确定要删除该敏感词吗？',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/sensitive-words/${row.id}`, {
          method: 'DELETE'
        })
        
        if (!response.ok) throw new Error('删除失败')
        
        toast.success('删除成功')
        fetchSensitiveWords()
      } catch (error) {
        toast.error('删除失败')
        console.error('Error deleting:', error)
      }
    }
  )
}

const handleStatusChange = async (row: SensitiveWord) => {
  try {
    const response = await fetch(`/api/risk-control/sensitive-words/${row.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: row.status })
    })
    
    if (!response.ok) throw new Error('更新状态失败')
    
    toast.success('更新状态成功')
  } catch (error) {
    toast.error('更新状态失败')
    row.status = row.status === 'enabled' ? 'disabled' : 'enabled'
    console.error('Error updating status:', error)
  }
}

const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的记录')
    return
  }
  
  showConfirm(
    '批量删除确认',
    `确定要删除选中的 ${selectedRows.value.length} 条记录吗？`,
    async () => {
      try {
        const ids = selectedRows.value.map(item => item.id)
        const response = await fetch('/api/risk-control/sensitive-words/batch-delete', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids })
        })
        
        if (!response.ok) throw new Error('批量删除失败')
        
        toast.success('批量删除成功')
        selectedRows.value = []
        fetchSensitiveWords()
      } catch (error) {
        toast.error('批量删除失败')
        console.error('Error batch deleting:', error)
      }
    }
  )
}

const handleImport = () => {
  importDialogVisible.value = true
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/risk-control/sensitive-words/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(searchForm.keyword && { keyword: searchForm.keyword }),
        ...(searchForm.type && { type: searchForm.type }),
        ...(searchForm.level && { level: searchForm.level })
      })
    })
    
    if (!response.ok) throw new Error('导出失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `敏感词列表_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
    console.error('Error exporting:', error)
  }
}

const isRowSelected = (row: SensitiveWord) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const toggleRowSelection = (row: SensitiveWord) => {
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

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchSensitiveWords()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchSensitiveWords()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getLevelVariant = (level: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'low': 'secondary',
    'medium': 'default',
    'high': 'destructive',
    'critical': 'destructive'
  }
  return variantMap[level] || 'secondary'
}

const getLevelLabel = (level: string) => {
  const option = levelOptions.find(opt => opt.value === level)
  return option?.label || level
}

const getLevelColor = (level: string) => {
  const colorMap: Record<string, string> = {
    'low': 'bg-gray-100 text-gray-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-red-100 text-red-800',
    'critical': 'bg-red-200 text-red-900'
  }
  return colorMap[level] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  fetchSensitiveWords()
})

    return { __jsx: () => (
<div className={"vs-j3c4bp sensitive-words-page space-y-6"}><Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-xl"}>敏感词管理</CardTitle>
<div className={"flex gap-2"}><Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加 </Button>
<Button variant={"outline"} onClick={handleImport}><Upload className={"h-4 w-4 mr-2"} />
 导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button>
<Button variant={"destructive"} onClick={handleBatchDelete} disabled={selectedRows.value?.length === 0}><Trash2 className={"h-4 w-4 mr-2"} />
 批量删除 </Button></div></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex-1 min-w-[200px]"}><Label className={"text-sm font-medium mb-2 block"}>关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入敏感词"} /></div></div>
<div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"w-[150px]"}><Label className={"text-sm font-medium mb-2 block"}>级别</Label>
<Select value={searchForm.level} onValueChange={(v) => { searchForm.level = v }}><SelectTrigger ><SelectValue placeholder={"请选择级别"} /></SelectTrigger>
<SelectContent >{(levelOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[55px]"}><Checkbox modelValue={selectedRows.value?.length === tableData.value?.length && tableData.value?.length > 0} onUpdate={(v) => { toggleSelectAll }} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>敏感词</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>级别</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>优先级</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>创建时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}><Checkbox modelValue={isRowSelected(row)} onUpdate={(v) => { toggleRowSelection(row) }} /></td>
<td className={"p-4"}>{row.id}</td>
<td className={"p-4 font-medium"}>{row.word}</td>
<td className={"p-4"}>{getTypeLabel(row.type)}</td>
<td className={"p-4"}><Badge className={cn("", getLevelColor(row.level))}>{getLevelLabel(row.level)}</Badge></td>
<td className={"p-4"}>{row.priority}</td>
<td className={"p-4"}><Switch modelValue={row.status === 'enabled'} onUpdate={(v) => { (val: boolean) => { row.status = val ? 'enabled' : 'disabled'; handleStatusChange(row) } }} /></td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{editMode.value ? '编辑敏感词' : '添加敏感词'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label htmlFor={"word"}>敏感词</Label>
<Input id={"word"} value={formData.word ?? ''} onChange={(e) => { formData.word = e.target?.value ?? e }} placeholder={"请输入敏感词"} /></div>
<div className={"space-y-2"}><Label >类型</Label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >级别</Label>
<Select value={formData.level} onValueChange={(v) => { formData.level = v }}><SelectTrigger ><SelectValue placeholder={"请选择级别"} /></SelectTrigger>
<SelectContent >{(levelOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"priority"}>优先级 (0-100)</Label>
<Input id={"priority"} value={formData.priority ?? ''} onChange={(e) => { formData.priority = e.target?.value ?? e }} type={"number"} min={0} max={100} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} value={"enabled"} />
<span >启用</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4"} type={"radio"} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} value={"disabled"} />
<span >禁用</span></label></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={importDialogVisible.value} onOpenChange={(v) => { importDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >批量导入敏感词</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"border-2 border-dashed rounded-lg p-8 text-center"}><Upload className={"h-12 w-12 mx-auto text-muted-foreground mb-4"} />
<p className={"text-sm text-muted-foreground mb-2"}> 将文件拖到此处，或
<em className={"text-primary cursor-pointer"}>点击上传</em></p>
<p className={"text-xs text-muted-foreground"}> 只能上传 xlsx/xls/csv 文件 </p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { importDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={"destructive"} onClick={handleConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
