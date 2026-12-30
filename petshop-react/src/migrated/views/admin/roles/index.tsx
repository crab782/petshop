// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/roles/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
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
import { Badge } from '@/components/ui/badge'
import { getRoles, addRole, updateRole, deleteRole, getPermissions } from '@/api/admin'
import type { Role, Permission } from '@/api/admin'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const roleList = ref<Role[]>([])
const permissionList = ref<Permission[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加角色')
const isEdit = ref(false)
const currentRoleId = ref<number | null>(null)
const searchQuery = ref('')
const selectedRows = ref<Role[]>([])
const showDeleteConfirm = ref(false)
const showBatchDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Role | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref({
  name: '',
  description: '',
  permissions: [] as number[]
})

const formErrors = ref<Record<string, string>>({})

const filteredRoles = computed(() => {
  let result = roleList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = roleList.value.filter(role =>
      role.name.toLowerCase().includes(query) ||
      (role.description && role.description.toLowerCase().includes(query))
    )
  }
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredRoles.value.length
  return filteredRoles.value.slice(start, end)
})

const loadRoles = async () => {
  loading.value = true
  try {
    const data = await getRoles()
    roleList.value = data
    pagination.value.total = data.length
  } catch (error) {
    toast.error('加载角色列表失败')
  } finally {
    loading.value = false
  }
}

const loadPermissions = async () => {
  try {
    const data = await getPermissions()
    permissionList.value = data
  } catch (error) {
    toast.error('加载权限列表失败')
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  pagination.value.total = filteredRoles.value.length
}

const handleReset = () => {
  searchQuery.value = ''
  pagination.value.current = 1
  pagination.value.total = roleList.value.length
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleRowSelect = (row: Role, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...paginatedList.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: Role) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const isAllSelected = computed(() => {
  return paginatedList.value.length > 0 && paginatedList.value.every(row => isRowSelected(row))
})

const handleAdd = () => {
  dialogTitle.value = '添加角色'
  isEdit.value = false
  currentRoleId.value = null
  formData.value = {
    name: '',
    description: '',
    permissions: []
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Role) => {
  dialogTitle.value = '编辑角色'
  isEdit.value = true
  currentRoleId.value = row.id
  formData.value = {
    name: row.name,
    description: row.description || '',
    permissions: row.permissions || []
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const confirmDelete = (row: Role) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    await deleteRole(pendingDeleteRow.value.id)
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadRoles()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的角色')
    return
  }
  showBatchDeleteConfirm.value = true
}

const confirmBatchDelete = async () => {
  try {
    for (const row of selectedRows.value) {
      await deleteRole(row.id)
    }
    toast.success('批量删除成功')
    selectedRows.value = []
    showBatchDeleteConfirm.value = false
    loadRoles()
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.name) {
    formErrors.value.name = '请输入角色名称'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentRoleId.value) {
      await updateRole(currentRoleId.value, {
        name: formData.value.name,
        description: formData.value.description,
        permissions: formData.value.permissions
      })
      toast.success('更新成功')
    } else {
      await addRole({
        name: formData.value.name,
        description: formData.value.description,
        permissions: formData.value.permissions
      })
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadRoles()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const togglePermission = (permissionId: number) => {
  const idx = formData.value.permissions.indexOf(permissionId)
  if (idx > -1) {
    formData.value.permissions.splice(idx, 1)
  } else {
    formData.value.permissions.push(permissionId)
  }
}

const isPermissionSelected = (permissionId: number) => {
  return formData.value.permissions.includes(permissionId)
}

const selectAllPermissions = () => {
  formData.value.permissions = permissionList.value.map(p => p.id)
}

const clearAllPermissions = () => {
  formData.value.permissions = []
}

const renderPermissions = (permissions: Permission[], level = 0) => {
  return permissions.map(permission => ({
    ...permission,
    level
  }))
}

onMounted(() => {
  loadRoles()
  loadPermissions()
})

    return { __jsx: () => (
<div className={"vs-h35shc role-management p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>角色权限管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索角色</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>角色搜索</label>
<div className={"relative w-[250px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入角色名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>角色列表</CardTitle>
<div className={"flex gap-2"}><Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加角色 </Button>
<Button variant={"destructive"} size={"sm"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"h-4 w-4 mr-2"} />
 批量删除 </Button></div></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-12"}><Checkbox checked={isAllSelected.value} onCheckedChange={handleSelectAll} /></th>
<th className={"p-3 text-left w-24"}>角色ID</th>
<th className={"p-3 text-left"}>角色名称</th>
<th className={"p-3 text-left"}>角色描述</th>
<th className={"p-3 text-left w-28"}>权限数量</th>
<th className={"p-3 text-left w-44"}>操作</th></tr></thead>
<tbody >{(paginatedList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3"}><Checkbox checked={isRowSelected(row)} onCheckedChange={(checked) => { handleRowSelect(row, checked) }} /></td>
<td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm font-medium"}>{row.name}</td>
<td className={"p-3 text-sm"}>{row.description || '-'}</td>
<td className={"p-3"}><Badge variant={"outline"}>{row.permissionCount || 0}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3.5 w-3.5 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { confirmDelete(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"6"}> 暂无数据 </td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>角色名称</label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入角色名称"} className={cn("", formErrors.value?.name ? 'border-red-500' : '')} />
{formErrors.value?.name ? (<p className={"text-xs text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>角色描述</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入角色描述"} rows={"3"} /></div>
<div className={"space-y-2"}><div className={"flex items-center justify-between"}><label className={"text-sm font-medium"}>权限配置</label>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={selectAllPermissions}>全选</Button>
<Button variant={"outline"} size={"sm"} onClick={clearAllPermissions}>清空</Button></div></div>
<div className={"border rounded-md p-3 max-h-[300px] overflow-y-auto space-y-1"}>{(permissionList.value)?.map((permission) => (<div className={"flex items-center gap-2 p-2 rounded hover:bg-muted cursor-pointer"} key={permission.id} onClick={(e) => { togglePermission(permission.id) }}><Checkbox checked={isPermissionSelected(permission.id)} />
<span className={"text-sm"}>{permission.name}</span></div>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showDeleteConfirm.value} onOpenChange={(v) => { showDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除角色 "
{pendingDeleteRow.value?.name}
" 吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showBatchDeleteConfirm.value} onOpenChange={(v) => { showBatchDeleteConfirm.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >批量删除确认</DialogTitle></DialogHeader>
<p className={"py-4 text-sm"}> 确定要删除选中的 
{selectedRows.value?.length}
 个角色吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showBatchDeleteConfirm.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmBatchDelete}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
