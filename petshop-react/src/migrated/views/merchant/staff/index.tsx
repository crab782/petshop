// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Eye, CheckCircle, XCircle, User } from '@/migration/compat/icons'
import { useAsync, usePagination } from '@/migration/compat/composables'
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
const router = useRouter()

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
} = usePagination<StaffListParams, Staff>({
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
<select className={"flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={searchParams.value?.status ?? ''} onChange={(e) => { searchParams.value.status = e.target.value }}>{(statusOptions)?.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}>关键词</label>
<Input value={searchParams.value?.keyword ?? ''} onChange={(e) => { searchParams.value.keyword = e.target?.value ?? e }} placeholder={"搜索员工姓名/职位/技能"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"mt-4 flex gap-2"}><Button variant={"default"} onClick={handleSearch}> 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}> 重置 </Button></div></div>
{selectedIds.value?.length > 0 ? (<div className={"mb-4 p-3 rounded-lg border bg-blue-50"}><span className={"text-sm"}>已选择 
{selectedIds.value?.length}
 项</span>
<Button className={"ml-3"} variant={"destructive"} size={"sm"} onClick={(e) => { deleteDialogVisible.value = true }}> 批量删除 </Button></div>) : null}
{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"rounded-md border"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 w-10 px-4"}><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} checked={staffList.value?.length > 0 && selectedIds.value?.length === staffList.value?.length} onChange={handleSelectAll} /></th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>员工</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>职位</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>技能</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>入职日期</th>
<th className={"h-10 px-4 text-right font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{staffList.value?.length === 0 ? (<tr ><td className={"h-24 text-center text-gray-500"} colSpan={"7"}> 暂无员工数据 </td></tr>) : null}
{(staffList.value)?.map((staff) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={staff.id}><td className={"px-4 py-3"}><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} checked={selectedIds.value?.includes(staff.id)} onChange={(e) => { handleSelectRow(staff.id) }} /></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-3"}><div className={"w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0"}><User className={"w-5 h-5 text-gray-400"} /></div>
<div ><p className={"font-medium"}>{staff.name}</p>
<p className={"text-xs text-gray-500"}>{staff.phone}</p></div></div></td>
<td className={"px-4 py-3"}>{staff.position}</td>
<td className={"px-4 py-3"}><div className={"flex flex-wrap gap-1"}>{((staff.skills || []).slice(0, 2))?.map((skill, index) => (<Badge className={"text-xs"} key={index} variant={"outline"}>{skill}</Badge>))}
{(staff.skills || []).length > 2 ? (<span className={"text-xs text-gray-500"}> +
{staff.skills.length - 2}</span>) : null}</div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusType(staff.status)}>{getStatusText(staff.status)}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(staff.createdAt)}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex gap-1 justify-end"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleStatus(staff) }}>{staff.status === 'rest' ? (<CheckCircle className={"w-4 h-4"} />) : (<XCircle className={"w-4 h-4"} />)}
null</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewStaff(staff.id) }}><Eye className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEditStaff(staff.id) }}><Pencil className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { openDeleteDialog(staff) }}><Trash2 className={"w-4 h-4"} /></Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between px-4 py-3 border-t"}><span className={"text-sm text-gray-500"}> 共 
{total.value}
 条数据，每页 
{size.value}
 条 </span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={page.value === 1} onClick={(e) => { setPage.value(page.value - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={page.value * size.value >= total.value} onClick={(e) => { setPage.value(page.value + 1) }}> 下一页 </Button></div></div></div>)}
null
<AlertDialog open={deleteDialogVisible.value} onOpenChange={(v) => { deleteDialogVisible.value = v }}><AlertDialogContent ><AlertDialogHeader ><AlertDialogTitle >确认删除</AlertDialogTitle>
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
