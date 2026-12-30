// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/project/list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCcw, Trash2, Eye, Edit2, Plus, FolderOpen, CheckCircle2, X } from '@/migration/compat/icons'
import type { OperationProject } from '@/api/pms/operation-project'
import {
  getOperationProjects,
  deleteOperationProject,
  batchDeleteOperationProjects,
  updateOperationProjectStatus
} from '@/api/pms/operation-project'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const tableData = ref<OperationProject[]>([])
const loading = ref(false)
const total = ref(0)

const searchForm = reactive({
  keyword: '',
  projectType: '',
  status: '',
  dateRange: [] as string[]
})

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const selectedIds = ref<number[]>([])

const projectTypeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'outline' }> = {
  promotion: { text: '推广活动', variant: 'default' },
  activity: { text: '营销活动', variant: 'secondary' },
  cooperation: { text: '合作项目', variant: 'outline' }
}

const statusMap: Record<string, { text: string; variant: 'default' | 'success' | 'warning' | 'destructive' }> = {
  planning: { text: '策划中', variant: 'default' },
  ongoing: { text: '进行中', variant: 'success' },
  completed: { text: '已完成', variant: 'success' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const fetchProjects = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }

    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.projectType) {
      params.projectType = searchForm.projectType
    }
    if (searchForm.status) {
      params.status = searchForm.status
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const response = await getOperationProjects(params)
    tableData.value = response.data || []
    total.value = response.data?.length || 0
  } catch (error) {
    toast.error('获取项目列表失败')
    console.error('Error fetching projects:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchProjects()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.projectType = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.page = 1
  fetchProjects()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchProjects()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize
  pagination.page = 1
  fetchProjects()
}

const handleView = (row: OperationProject) => {
  router.push(`/admin/pms/project/monitor?id=${row.id}`)
}

const handleEdit = (row: OperationProject) => {
  router.push(`/admin/pms/project/edit?id=${row.id}`)
}

const handleDelete = (row: OperationProject) => {
  if (!confirm('确定要删除该项目吗？')) {
    return
  }
  
  deleteOperationProject(row.id).then(() => {
    toast.success('删除成功')
    fetchProjects()
  }).catch((error) => {
    toast.error('删除失败')
    console.error('Error deleting project:', error)
  })
}

const handleBatchDelete = () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的项目')
    return
  }

  if (!confirm(`确定要删除选中的 ${selectedIds.value.length} 个项目吗？`)) {
    return
  }

  batchDeleteOperationProjects(selectedIds.value).then(() => {
    toast.success('批量删除成功')
    selectedIds.value = []
    fetchProjects()
  }).catch((error) => {
    toast.error('批量删除失败')
    console.error('Error batch deleting projects:', error)
  })
}

const handleStatusChange = async (row: OperationProject, status: string) => {
  try {
    await updateOperationProjectStatus(row.id, status as any)
    toast.success('状态更新成功')
    fetchProjects()
  } catch (error) {
    toast.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleCreate = () => {
  router.push('/admin/pms/project/edit')
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = tableData.value.find(item => item.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedIds.value.find(id => id === row.id)) {
      selectedIds.value.push(row.id)
    }
  } else if (row) {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
  }
}

onMounted(() => {
  fetchProjects()
})

    return { __jsx: () => (
<div className={"vs-fht04w project-list"}><Card className={"search-card"}><CardContent className={"pt-6"}><div className={"search-form"}><div className={"form-item"}><Label >关键字</Label>
<Input className={"w-[200px]"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"请输入项目名称"} /></div>
<div className={"form-item"}><Label >项目类型</Label>
<Select value={searchForm.projectType} onValueChange={(v) => { searchForm.projectType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"promotion"}>推广活动</SelectItem>
<SelectItem value={"activity"}>营销活动</SelectItem>
<SelectItem value={"cooperation"}>合作项目</SelectItem></SelectContent></Select></div>
<div className={"form-item"}><Label >项目状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"planning"}>策划中</SelectItem>
<SelectItem value={"ongoing"}>进行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"form-item"}><Label >时间范围</Label>
<Input className={"w-[120px]"} value={searchForm.dateRange[0] ?? ''} onChange={(e) => { searchForm.dateRange[0] = e.target?.value ?? e }} type={"date"} /></div>
<div className={"form-item"}><Label >至</Label>
<Input className={"w-[120px]"} value={searchForm.dateRange[1] ?? ''} onChange={(e) => { searchForm.dateRange[1] = e.target?.value ?? e }} type={"date"} /></div>
<div className={"form-actions"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCcw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"toolbar-card"}><CardContent className={"pt-6"}><div className={"toolbar"}><div className={"toolbar-left"}><Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-1"} />
 新建项目 </Button>
<Button variant={"destructive"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"w-4 h-4 mr-1"} />
 批量删除 </Button></div>
<div className={"toolbar-right"}>{selectedIds.value?.length > 0 ? (<span className={"selected-count"}> 已选择 
{selectedIds.value?.length}
 项 </span>) : null}</div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"table-wrapper"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"} />
<TableHead className={"w-[80px]"}>项目 ID</TableHead>
<TableHead >项目名称</TableHead>
<TableHead className={"w-[120px]"}>项目类型</TableHead>
<TableHead className={"w-[100px]"}>项目状态</TableHead>
<TableHead className={"w-[100px]"}>预算</TableHead>
<TableHead className={"w-[120px]"}>开始日期</TableHead>
<TableHead className={"w-[120px]"}>结束日期</TableHead>
<TableHead className={"w-[100px]"}>负责人</TableHead>
<TableHead className={"w-[280px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><input className={"w-4 h-4 rounded border-gray-300"} type={"checkbox"} value={row.id} onChange={handleSelectionChange} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.projectName}</TableCell>
<TableCell ><Badge variant={projectTypeMap[row.projectType]?.variant}>{projectTypeMap[row.projectType]?.text}</Badge></TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant}>{statusMap[row.status]?.text}</Badge></TableCell>
<TableCell >{row.budget ? (<span >¥
{row.budget.toLocaleString()}</span>) : (<span >-</span>)}
null</TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.managerName}</TableCell>
<TableCell className={"text-right"}><div className={"flex justify-end gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit2 className={"w-4 h-4"} /></Button>
<DropdownMenu ><DropdownMenuTrigger as-child={true}><Button variant={"ghost"} size={"sm"}> 更多 </Button></DropdownMenuTrigger>
<DropdownMenuContent align={"end"}>{row.status !== 'completed' ? (<DropdownMenuItem onClick={(e) => { handleStatusChange(row, 'completed') }}><CheckCircle2 className={"w-4 h-4 mr-2"} />
 标记为已完成 </DropdownMenuItem>) : null}
{row.status !== 'cancelled' ? (<DropdownMenuItem onClick={(e) => { handleStatusChange(row, 'cancelled') }}><X className={"w-4 h-4 mr-2"} />
 标记为已取消 </DropdownMenuItem>) : null}
<DropdownMenuSeparator  />
<DropdownMenuItem className={"text-red-600"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-2"} />
 删除 </DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"pagination-container"}><div className={"pagination-info"}> 共 
{total.value}
 条 </div>
<div className={"pagination-controls"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"page-numbers"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"page-number"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= total.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
