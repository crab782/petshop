/* 由 petshop-vue 自动迁移生成：views/admin/operation-roles/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getOperationRoles,
  addOperationRole,
  updateOperationRole,
  deleteOperationRole,
  getPermissions,
  type OperationRole,
  type Permission
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Plus, Trash2, Edit } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const roleList = ref<OperationRole[]>([])
const permissionList = ref<Permission[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加角色')
const isEdit = ref(false)
const currentRoleId = ref<number | null>(null)
const searchQuery = ref('')
const selectedRows = ref<OperationRole[]>([])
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

const paginatedRoles = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredRoles.value.length
  return filteredRoles.value.slice(start, end)
})

const loadRoles = async () => {
  loading.value = true
  try {
    const data = await getOperationRoles()
    roleList.value = data.content
    pagination.value.total = data.totalElements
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
}

const handleReset = () => {
  searchQuery.value = ''
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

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

const handleEdit = (row: OperationRole) => {
  dialogTitle.value = '编辑角色'
  isEdit.value = true
  currentRoleId.value = row.id
  formData.value = {
    name: row.name,
    description: row.description || '',
    permissions: (row.permissions || []).map((p: any) => p.id)
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: OperationRole) => {
  try {
    if (confirm(`确定要删除角色 "${row.name}" 吗？`)) {
      await deleteOperationRole(row.id)
      toast.success('删除成功')
      loadRoles()
    }
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSelectionChange = (row: OperationRole, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchDelete = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请选择要删除的角色')
    return
  }
  try {
    if (confirm(`确定要删除选中的 ${selectedRows.value.length} 个角色吗？`)) {
      for (const row of selectedRows.value) {
        await deleteOperationRole(row.id)
      }
      toast.success('批量删除成功')
      selectedRows.value = []
      loadRoles()
    }
  } catch (error) {
    toast.error('批量删除失败')
  }
}

const handleSubmit = async () => {
  formErrors.value = {}
  if (!formData.value.name.trim()) {
    formErrors.value.name = '请输入角色名称'
    return
  }

  try {
    if (isEdit.value && currentRoleId.value) {
      await updateOperationRole(currentRoleId.value, {
        roleName: formData.value.name,
        roleCode: formData.value.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        roleDescription: formData.value.description,
        permissionIds: formData.value.permissions
      })
      toast.success('更新成功')
    } else {
      await addOperationRole({
        roleName: formData.value.name,
        roleCode: formData.value.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
        roleDescription: formData.value.description,
        permissionIds: formData.value.permissions
      })
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadRoles()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handlePermissionChange = (node: Permission, checked: boolean) => {
  if (checked) {
    if (!formData.value.permissions.includes(node.id)) {
      formData.value.permissions.push(node.id)
    }
  } else {
    const idx = formData.value.permissions.indexOf(node.id)
    if (idx > -1) {
      formData.value.permissions.splice(idx, 1)
    }
  }
}

const isPermissionChecked = (permissionId: number): boolean => {
  return formData.value.permissions.includes(permissionId)
}

onMounted(() => {
  loadRoles()
  loadPermissions()
})

    return { __jsx: () => (
<div className={"vs-29znx2 p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>角色权限管理</span></nav>
<Card ><CardHeader ><CardTitle >角色搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex gap-4 items-end"}><div className={"relative w-[250px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<<<<<<< HEAD
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入角色名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
=======
<Input className={"pl-8"} placeholder={"请输入角色名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return handleSearch() }} /></div>
>>>>>>> origin/main
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex gap-2 mb-4"}><Button onClick={handleAdd}><Plus className={"mr-2 h-4 w-4"} />
添加角色</Button>
<Button variant={"destructive"} disabled={selectedRows.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"mr-2 h-4 w-4"} />
批量删除 </Button></div>
<div className={"rounded-md border"}>{!loading.value ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"} />
<TableHead className={"w-[100px]"}>角色 ID</TableHead>
<TableHead >角色名称</TableHead>
<TableHead >角色描述</TableHead>
<TableHead className={"w-[120px]"}>权限数量</TableHead>
<TableHead className={"w-[200px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedRoles.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={selectedRows.value?.some(r => r.id === row.id)} onCheckedChange={(checked) => { handleSelectionChange(row, checked === true) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.name}</TableCell>
<TableCell >{row.description || '-'}</TableCell>
<TableCell >{row.permissionCount || 0}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"mr-1 h-3 w-3"} />
编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"mr-1 h-3 w-3"} />
删除 </Button></div></TableCell></TableRow>))}
{paginatedRoles.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={6}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table>) : (<div className={"flex items-center justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-muted-foreground"} /></div>)}
null</div>
<div className={"flex items-center justify-end mt-4 gap-2"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<ElCompat __tag="Select"><ElCompat __tag="SelectTrigger"><ElCompat __tag="SelectValue"></ElCompat></ElCompat>
<ElCompat __tag="SelectContent"><ElCompat __tag="SelectItem">10</ElCompat>
<ElCompat __tag="SelectItem">20</ElCompat>
<ElCompat __tag="SelectItem">50</ElCompat>
<ElCompat __tag="SelectItem">100</ElCompat></ElCompat></ElCompat>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}>下一页</Button></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >角色名称 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入角色名称"} />
{formErrors.value?.name ? (<p className={"text-sm text-destructive"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label >角色描述</Label>
<Input value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入角色描述"} /></div>
<div className={"space-y-2"}><Label >权限配置</Label>
<div className={"border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2"}>{(permissionList.value)?.map((permission) => (<><div className={"flex items-center gap-2"}><Checkbox checked={isPermissionChecked(permission.id)} onCheckedChange={(checked) => { handlePermissionChange(permission, checked === true) }} />
<Label className={"font-medium"}>{permission.name}</Label></div>
{permission.children ? (<div className={"ml-6 space-y-2"}>{(permission.children)?.map((child) => (<div className={"flex items-center gap-2"} key={child.id}><Checkbox checked={isPermissionChecked(child.id)} onCheckedChange={(checked) => { handlePermissionChange(child, checked === true) }} />
<Label >{child.name}</Label></div>))}</div>) : null}</>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
