// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/operation-users/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getOperationUsers,
  updateOperationUserStatus,
  resetOperationUserPassword,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Edit, Trash2, CheckCircle, XCircle, KeyRound } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { useRouter } from '@/migration/compat/router'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('')
const departmentFilter = ref('')
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<OperationUser[]>([])
const userList = ref<OperationUser[]>([])

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: '正常', variant: 'default' },
  disabled: { label: '禁用', variant: 'destructive' }
}

const departmentOptions = [
  { label: '运营部', value: '运营部' },
  { label: '客服部', value: '客服部' },
  { label: '市场部', value: '市场部' },
  { label: '技术部', value: '技术部' },
  { label: '人力资源部', value: '人力资源部' },
  { label: '财务部', value: '财务部' }
]

const filteredUsers = computed(() => {
  let result = userList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(user =>
      user.name.toLowerCase().includes(query) ||
      user.phone.includes(query) ||
      user.email.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(user => user.status === statusFilter.value)
  }

  if (departmentFilter.value) {
    result = result.filter(user => user.department === departmentFilter.value)
  }

  return result
})

const paginatedUsers = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredUsers.value.length
  return filteredUsers.value.slice(start, end)
})

const loadUsers = async () => {
  loading.value = true
  try {
    const data = await getOperationUsers()
    userList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载人员列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  departmentFilter.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (row: OperationUser, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleEdit = (row: OperationUser) => {
  router.push({ path: '/admin/operation-users/edit', query: { id: row.id.toString() } })
}

const handleDelete = async (row: OperationUser) => {
  try {
    if (confirm(`确定要删除人员 "${row.name}" 吗？`)) {
      toast.success('删除成功')
      loadUsers()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: OperationUser) => {
  try {
    const newStatus = row.status === 'active' ? 'disabled' : 'active'
    await updateOperationUserStatus(row.id, newStatus)
    row.status = newStatus
    toast.success(newStatus === 'active' ? '已启用' : '已禁用')
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handleResetPassword = async (row: OperationUser) => {
  try {
    if (confirm(`确定要重置 "${row.name}" 的密码吗？重置后密码将变为默认密码。`)) {
      await resetOperationUserPassword(row.id)
      toast.success('密码重置成功')
    }
  } catch (error) {
    toast.error('密码重置失败')
  }
}

const handleBatchEnable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要启用的人员')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await updateOperationUserStatus(row.id, 'active')
    }
    toast.success('批量启用成功')
    selectedRows.value = []
    loadUsers()
  } catch (error) {
    toast.error('批量操作失败')
  }
}

const handleBatchDisable = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要禁用的人员')
    return
  }
  try {
    for (const row of selectedRows.value) {
      await updateOperationUserStatus(row.id, 'disabled')
    }
    toast.success('批量禁用成功')
    selectedRows.value = []
    loadUsers()
  } catch (error) {
    toast.error('批量操作失败')
  }
}

const handleAdd = () => {
  router.push({ path: '/admin/operation-users/edit' })
}

onMounted(() => {
  loadUsers()
})

    return { __jsx: () => (
<div className={"vs-trggxh p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>运营人员管理</span></nav>
<Card ><CardHeader ><CardTitle >人员搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入姓名/电话/邮箱"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>正常</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select>
<Select value={departmentFilter.value} onValueChange={(v) => { departmentFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部部门"} /></SelectTrigger>
<SelectContent >{(departmentOptions)?.map((dept) => (<SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>))}</SelectContent></Select>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex gap-2 mb-4"}><Button onClick={handleAdd}>添加人员</Button>
<Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchEnable}>批量启用</Button>
<Button variant={"outline"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDisable}>批量禁用</Button></div>
<div className={"rounded-md border"}>{!loading.value ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"} />
<TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead >姓名</TableHead>
<TableHead >电话</TableHead>
<TableHead >邮箱</TableHead>
<TableHead >部门</TableHead>
<TableHead >岗位</TableHead>
<TableHead >角色</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[250px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedUsers.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell >{row.phone}</TableCell>
<TableCell >{row.email}</TableCell>
<TableCell >{row.department || '-'}</TableCell>
<TableCell >{row.position}</TableCell>
<TableCell >{row.roleName}</TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"mr-1 h-3 w-3"} />
编辑</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }}><DynamicComponent className={"mr-1 h-3 w-3"} is={row.status === 'active' ? XCircle : CheckCircle} />
 
{row.status === 'active' ? '禁用' : '启用'}</Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleResetPassword(row) }}><KeyRound className={"mr-1 h-3 w-3"} />
重置密码</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"mr-1 h-3 w-3"} />
删除</Button></div></TableCell></TableRow>))}
{paginatedUsers.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={"10"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table>) : (<div className={"flex items-center justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-muted-foreground"} /></div>)}
null</div>
<div className={"flex items-center justify-end mt-4 gap-2"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<Select modelValue={pagination.value?.pageSize.toString()} onValueChange={(v) => { handlePageSizeChange(parseInt(v)) }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}>下一页</Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
