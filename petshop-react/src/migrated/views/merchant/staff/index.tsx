// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle, User } from '@/migration/compat/icons'
import { createPagination } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import {
  getStaffList,
  deleteStaff,
  batchDeleteStaff,
  updateStaffStatus,
  type Staff,
  type StaffListParams
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const statusOptions = [
  { label: '全部', value: '' },
  { label: '在职', value: 'active' },
  { label: '休息', value: 'rest' },
  { label: '离职', value: 'resigned' }
]

const searchParams = ref<Partial<StaffListParams>>({
  name: '',
  status: '',
  keyword: ''
})

const {
  loading,
  data: staffList,
  total,
  page,
  size,
  loadData,
  setPage
} = createPagination<StaffListParams, Staff>({
  fetchData: async (params) => {
    const mergedParams: StaffListParams = {
      page: params.page,
      size: params.size,
      ...searchParams.value
    }
    const response = await getStaffList(mergedParams)
    return {
      list: response.list || [],
      total: response.total || 0
    }
  },
  pageSize: 10,
  immediate: true
})

const selectedIds = ref<number[]>([])
const deleteDialogVisible = ref(false)
const deleteType = ref<'single' | 'batch'>('single')
const currentStaff = ref<Staff | null>(null)

const handleSearch = () => {
  setPage(1)
  loadData()
}

const handleReset = () => {
  searchParams.value = {
    name: '',
    status: '',
    keyword: ''
  }
  setPage(1)
  loadData()
}

const handleToggleStatus = async (staff: Staff) => {
  const newStatus = staff.status === 'active' ? 'rest' : 'active'
  try {
    await updateStaffStatus(staff.id, { status: newStatus })
    toast.success('状态切换成功')
    loadData()
  } catch (error) {
    toast.error('状态切换失败')
  }
}

const openDeleteDialog = (staff: Staff) => {
  currentStaff.value = staff
  deleteType.value = 'single'
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (deleteType.value === 'single' && currentStaff.value) {
    try {
      await deleteStaff(currentStaff.value.id)
      toast.success('删除成功')
      deleteDialogVisible.value = false
      loadData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的员工')
    return
  }

  try {
    await batchDeleteStaff(selectedIds.value)
    toast.success('批量删除成功')
    selectedIds.value = []
    deleteDialogVisible.value = false
    loadData()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.checked) {
    selectedIds.value = staffList.value.map(item => item.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index === -1) {
    selectedIds.value.push(id)
  } else {
    selectedIds.value.splice(index, 1)
  }
}

const handleAddStaff = () => {
  router.push('/merchant/staff/edit')
}

const handleEditStaff = (id: number) => {
  router.push(`/merchant/staff/edit?id=${id}`)
}

const handleViewStaff = (id: number) => {
  router.push(`/merchant/staff/${id}`)
}

const getStatusType = (status: string): 'default' | 'success' | 'secondary' | 'warning' | 'destructive' => {
  const statusMap: Record<string, 'default' | 'success' | 'secondary' | 'warning' | 'destructive'> = {
    active: 'success',
    rest: 'warning',
    resigned: 'secondary'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    active: '在职',
    rest: '休息',
    resigned: '离职'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-y57478 staff-page"}><div className={"page-header"}><h2 className={"page-title"}>员工管理</h2>
<div className={"header-actions"}><Button variant={"default"} onClick={handleAddStaff}><Plus className={"w-4 h-4 mr-1"} />
 添加员工 </Button></div></div>
<div className={"filter-section mb-4 p-4 rounded-lg border bg-gray-50/50"}><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div ><label className={"text-sm font-medium mb-1 block"}>员工状态</label>
<select className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"}>{(statusOptions)?.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>关键词</label>
<Input placeholder={"搜索员工姓名/职位/技能"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"mt-4 flex gap-2"}><Button variant={"default"} onClick={handleSearch}> 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}> 重置 </Button></div></div>
<div className={"mb-4 p-3 rounded-lg border bg-blue-50"}><span className={"text-sm"}>已选择 
{selectedIds.value?.length}
 项</span>
<Button className={"ml-3"} variant={"destructive"} size={"sm"} onClick={(e) => { deleteDialogVisible.value = true }}> 批量删除 </Button></div>
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
<AlertDialog ><AlertDialogContent ><AlertDialogHeader ><AlertDialogTitle >确认删除</AlertDialogTitle>
<AlertDialogDescription ><> 确定要删除员工 "
{currentStaff.value?.name}
" 吗？此操作不可恢复。 </>
<> 确定要删除选中的 
{selectedIds.value?.length}
 个员工吗？此操作不可恢复。 </></AlertDialogDescription></AlertDialogHeader>
<AlertDialogFooter ><AlertDialogCancel onClick={(e) => { deleteDialogVisible.value = false }}>取消</AlertDialogCancel>
<AlertDialogAction className={"bg-destructive text-destructive-foreground hover:bg-destructive/90"} onClick={(e) => { deleteType.value === 'single' ? handleDelete() : handleBatchDelete() }}> 确定 </AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
    ) }
  })
  return __vm.__jsx()
}
