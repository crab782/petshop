// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, User, CircleCheck, Star, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle, Edit, Trash2 } from '@/migration/compat/icons'
import {
  getTechnicianList,
  deleteTechnician
} from '@/api/pms/technician'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
import { computed } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Technician {
  id: number
  merchantId: number
  userId: number
  employeeNo: string
  name: string
  technicianType: string
  level: string
  phone: string
  email: string
  avatar: string
  bio: string
  specialization: string[]
  certificates: string[]
  workStatus: string
  hireDate: string
  resignationDate: string
  commissionRate: number
  baseSalary: number
  totalServices: number
  totalRevenue: number
  avgRating: number
}

const loading = ref(false)
const tableData = ref<Technician[]>([])
const statsDialogVisible = ref(false)
const currentTechnician = ref<Technician | null>(null)

const stats = reactive({
  total: 0,
  active: 0,
  avgRating: 0
})

const searchForm = reactive({
  name: '',
  technicianType: '',
  level: '',
  workStatus: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await getTechnicianList(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    stats.total = tableData.value.length
    stats.active = tableData.value.filter(t => t.workStatus === 'active').length
    const avgRating = tableData.value.reduce((sum, t) => sum + (t.avgRating || 0), 0)
    stats.avgRating = stats.total > 0 ? Number((avgRating / stats.total).toFixed(1)) : 0
  } catch (error) {
    toast.error('获取技师列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.technicianType = ''
  searchForm.level = ''
  searchForm.workStatus = ''
  pagination.page = 1
  fetchData()
}

const handleCreate = () => {
  window.location.href = '/merchant/pms/technicians/edit'
}

const handleEdit = (row: Technician) => {
  window.location.href = `/merchant/pms/technicians/edit?id=${row.id}`
}

const handleViewStats = (row: Technician) => {
  currentTechnician.value = row
  statsDialogVisible.value = true
}

const handleStatusChange = async (row: Technician) => {
  const newStatus = row.workStatus === 'active' ? 'resigned' : 'active'
  const action = newStatus === 'active' ? '启用' : '禁用'

  if (!confirm(`确定要${action}该技师吗？`)) return

  try {
    toast.success(`${action}成功`)
    fetchData()
  } catch (error: any) {
    toast.error(`${action}失败`)
  }
}

const handleDelete = async (row: Technician) => {
  if (!confirm('确定要删除该技师吗？')) return

  try {
    await deleteTechnician(row.id)
    toast.success('删除成功')
    fetchData()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const handlePageChange = (newPage: number) => {
  pagination.page = newPage
  fetchData()
}

const handleSizeChange = (newSize: number) => {
  pagination.pageSize = newSize
  fetchData()
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    technician: '技师',
    veterinarian: '兽医',
    nurse: '护士'
  }
  return map[type] || type
}

const getTypeClass = (type: string): string => {
  const map: Record<string, string> = {
    technician: 'bg-gray-100 text-gray-800',
    veterinarian: 'bg-green-100 text-green-800',
    nurse: 'bg-yellow-100 text-yellow-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getLevelLabel = (level: string): string => {
  const map: Record<string, string> = {
    junior: '初级',
    intermediate: '中级',
    senior: '高级',
    expert: '专家'
  }
  return map[level] || level
}

const getLevelClass = (level: string): string => {
  const map: Record<string, string> = {
    junior: 'bg-gray-100 text-gray-800',
    intermediate: 'bg-green-100 text-green-800',
    senior: 'bg-yellow-100 text-yellow-800',
    expert: 'bg-red-100 text-red-800'
  }
  return map[level] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    active: '在职',
    on_leave: '休假',
    resigned: '离职'
  }
  return map[status] || status
}

const getStatusClass = (status: string): string => {
  const map: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    on_leave: 'bg-yellow-100 text-yellow-800',
    resigned: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const renderStars = (rating: number) => {
  return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-pj9nym technicians-container p-5"}><div className={"grid grid-cols-3 gap-5 mb-5"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center"}><User className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.total}</div>
<div className={"text-sm text-gray-500"}>总人数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center"}><CircleCheck className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.active}</div>
<div className={"text-sm text-gray-500"}>在职人数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center"}><Star className={"w-7 h-7 text-white"} /></div>
<div ><div className={"text-2xl font-bold text-gray-900"}>{stats.avgRating}</div>
<div className={"text-sm text-gray-500"}>平均评分</div></div></div></CardContent></Card></div>
<Card className={"mb-5"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>姓名</label>
<Input className={"w-[200px]"} placeholder={"请输入姓名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>技师类型</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"technician"}>技师</SelectItem>
<SelectItem value={"veterinarian"}>兽医</SelectItem>
<SelectItem value={"nurse"}>护士</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>技能等级</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择等级"} /></SelectTrigger>
<SelectContent ><SelectItem value={"junior"}>初级</SelectItem>
<SelectItem value={"intermediate"}>中级</SelectItem>
<SelectItem value={"senior"}>高级</SelectItem>
<SelectItem value={"expert"}>专家</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>在职</SelectItem>
<SelectItem value={"on_leave"}>休假</SelectItem>
<SelectItem value={"resigned"}>离职</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-end mb-5"}><Button className={"bg-primary"} onClick={handleCreate}><Plus className={"h-4 w-4 mr-1"} />
 添加技师 </Button></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{pagination.total}
 条</span>
<span >每页</span>
<Select modelValue={pagination.pageSize.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{pagination.page}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >技师统计</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>姓名</Label>
<span className={"text-sm"}>{currentTechnician.value?.name}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>工号</Label>
<span className={"text-sm"}>{currentTechnician.value?.employeeNo}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>类型</Label>
<span className={"text-sm"}>{getTypeLabel(currentTechnician.value?.technicianType)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>技能等级</Label>
<span className={"text-sm"}>{getLevelLabel(currentTechnician.value?.level)}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>服务次数</Label>
<span className={"text-sm"}>{currentTechnician.value?.totalServices}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>总收入</Label>
<span className={"text-sm"}>¥
{currentTechnician.value?.totalRevenue}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>平均评分</Label>
<span className={"text-sm"}>{currentTechnician.value?.avgRating}</span></div>
<div className={"grid grid-cols-[100px_1fr] gap-2 items-center"}><Label className={"text-gray-500"}>佣金比例</Label>
<span className={"text-sm"}>{currentTechnician.value?.commissionRate}
%</span></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
