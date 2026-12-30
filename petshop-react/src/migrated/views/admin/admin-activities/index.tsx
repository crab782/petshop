// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-activities/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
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
import { getActivities, addActivity, updateActivity, deleteActivity, toggleActivityStatus } from '@/api/admin'
import type { Activity } from '@/api/admin'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'AdminActivityManagement'
})

const loading = ref(false)
const activityList = ref<Activity[]>([])
const searchForm = ref({
  keyword: '',
  status: ''
})
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('添加活动')
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const selectedRows = ref<Activity[]>([])
const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Activity | null>(null)

const formData = ref({
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  status: 'draft' as 'draft' | 'active' | 'completed'
})

const formErrors = ref<Record<string, string>>({})

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'default' | 'destructive' | 'outline' }> = {
  active: { label: '进行中', variant: 'success' },
  draft: { label: '草稿', variant: 'secondary' },
  completed: { label: '已结束', variant: 'default' }
}

const filteredList = computed(() => {
  let result = activityList.value

  if (searchForm.value.keyword) {
    result = result.filter(item =>
      item.title.toLowerCase().includes(searchForm.value.keyword.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchForm.value.keyword.toLowerCase()))
    )
  }

  if (searchForm.value.status) {
    result = result.filter(item => item.status === searchForm.value.status)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const isAllSelected = computed(() => {
  return filteredList.value.length > 0 && filteredList.value.every(row => selectedRows.value.some(r => r.id === row.id))
})

const loadActivities = async () => {
  loading.value = true
  try {
    const data = await getActivities()
    activityList.value = data || []
    pagination.value.total = activityList.value.length
  } catch (error) {
    toast.error('加载活动列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = { keyword: '', status: '' }
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...filteredList.value]
  } else {
    selectedRows.value = []
  }
}

const handleSelectionChange = (row: Activity, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const isRowSelected = (row: Activity) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleAdd = () => {
  dialogTitle.value = '添加活动'
  isEdit.value = false
  currentId.value = null
  formData.value = {
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    status: 'draft'
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Activity) => {
  dialogTitle.value = '编辑活动'
  isEdit.value = true
  currentId.value = row.id
  formData.value = {
    title: row.title,
    description: row.description || '',
    startTime: row.startTime,
    endTime: row.endTime,
    status: row.status
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const confirmDelete = (row: Activity) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    await deleteActivity(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadActivities()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的活动')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await deleteActivity(row.id)
    }
    toast.success('批量删除成功')
    selectedRows.value = []
    loadActivities()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleToggleStatus = async (row: Activity) => {
  try {
    await toggleActivityStatus(row.id)
    toast.success('状态更新成功')
    loadActivities()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入活动标题'
  }
  if (!formData.value.startTime) {
    formErrors.value.startTime = '请选择开始时间'
  }
  if (!formData.value.endTime) {
    formErrors.value.endTime = '请选择结束时间'
  }
  if (formData.value.startTime && formData.value.endTime && formData.value.startTime >= formData.value.endTime) {
    formErrors.value.endTime = '结束时间必须晚于开始时间'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentId.value !== null) {
      await updateActivity(currentId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addActivity(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadActivities()
  } catch (error) {
    toast.error('保存失败')
  }
}

const formatDateTime = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadActivities()
})

    return { __jsx: () => (
<div className={"vs-fuw582 activity-management p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>活动管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入活动标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态筛选</label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"draft"}>草稿</SelectItem>
<SelectItem value={"completed"}>已结束</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{selectedRows.value?.length > 0 ? (<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedRows.value?.length}
 项</span>
<Button variant={"destructive"} size={"sm"} onClick={handleBatchDelete}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 批量删除 </Button></div></CardContent></Card>) : null}
<Card ><CardHeader className={"pb-3"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>活动列表</CardTitle>
<Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加活动 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left w-24"}>活动 ID</th>
<th className={"p-3 text-left"}>活动标题</th>
<th className={"p-3 text-left"}>活动描述</th>
<th className={"p-3 text-left w-48"}>时间范围</th>
<th className={"p-3 text-left w-24"}>状态</th>
<th className={"p-3 text-left w-64"}>操作</th></tr></thead>
<tbody >{(filteredList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={isRowSelected(row)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm font-medium"}>{row.title}</td>
<td className={"p-3 text-sm truncate max-w-[200px]"}>{row.description || '-'}</td>
<td className={"p-3 text-sm"}>{formatDateTime(row.startTime)}
 至 
{formatDateTime(row.endTime)}</td>
<td className={"p-3"}><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3.5 w-3.5 mr-1"} />
 编辑 </Button>
<Button variant={row.status === 'active' ? 'outline' : 'default'} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}>{row.status === 'active' ? '停用' : '启用'}</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { confirmDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{filteredList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条记录</div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>活动标题</label>
<Input value={formData.value?.title ?? ''} onChange={(e) => { formData.value.title = e.target?.value ?? e }} placeholder={"请输入活动标题"} className={cn("", formErrors.value?.title ? 'border-red-500' : '')} />
{formErrors.value?.title ? (<p className={"text-xs text-red-500"}>{formErrors.value?.title}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>活动描述</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入活动描述"} rows={"4"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>开始时间</label>
<Input value={formData.value?.startTime ?? ''} onChange={(e) => { formData.value.startTime = e.target?.value ?? e }} type={"datetime-local"} className={cn("", formErrors.value?.startTime ? 'border-red-500' : '')} />
{formErrors.value?.startTime ? (<p className={"text-xs text-red-500"}>{formErrors.value?.startTime}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>结束时间</label>
<Input value={formData.value?.endTime ?? ''} onChange={(e) => { formData.value.endTime = e.target?.value ?? e }} type={"datetime-local"} className={cn("", formErrors.value?.endTime ? 'border-red-500' : '')} />
{formErrors.value?.endTime ? (<p className={"text-xs text-red-500"}>{formErrors.value?.endTime}</p>) : null}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showDeleteConfirm.value} onOpenChange={(v) => { showDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除活动 "
{pendingDeleteRow.value?.title}
" 吗？此操作不可恢复！ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
