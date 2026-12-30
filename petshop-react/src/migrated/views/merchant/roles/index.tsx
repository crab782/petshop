// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/roles/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRoleList, deleteRole, assignPermissions } from '@/api/merchantRole'
import { getPermissionList } from '@/api/merchantPermission'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Role {
  id: number
  name: string
  description: string
  permissionCount: number
  isDefault: boolean
  createdAt: string
  permissions?: string[]
}

interface Permission {
  code: string
  name: string
  children?: Permission[]
}

const router = useRouter()

const loading = ref(false)
const assignLoading = ref(false)
const tableData = ref<Role[]>([])
const permissionDialogVisible = ref(false)
const currentRole = ref<Role | null>(null)
const selectedPermissions = ref<string[]>([])

const permissionTree = ref<Permission[]>([])

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getRoleList(params)
    tableData.value = res.data.records || []
    pagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    toast.error('获取权限列表失败')
  }
}

const handleCreate = () => {
  router.push('/merchant/roles/edit')
}

const handleEdit = (row: Role) => {
  router.push(`/merchant/roles/edit?id=${row.id}`)
}

const handleAssignPermissions = async (row: Role) => {
  currentRole.value = row
  selectedPermissions.value = row.permissions || []
  permissionDialogVisible.value = true
  await fetchPermissionList()
}

const handleTogglePermission = (code: string) => {
  const index = selectedPermissions.value.indexOf(code)
  if (index > -1) {
    selectedPermissions.value.splice(index, 1)
  } else {
    selectedPermissions.value.push(code)
  }
}

const confirmAssignPermissions = async () => {
  if (!currentRole.value) return

  assignLoading.value = true
  try {
    await assignPermissions(currentRole.value.id, {
      permissionCodes: selectedPermissions.value
    })

    toast.success('分配权限成功')
    permissionDialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('分配权限失败')
  } finally {
    assignLoading.value = false
  }
}

const handleDelete = async (row: Role) => {
  if (!confirm('确定要删除该角色吗？')) return

  try {
    await deleteRole(row.id)
    toast.success('删除成功')
    fetchData()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

const renderPermissionTree = (permissions: Permission[], level = 0) => {
  return permissions.map(p => ({
    ...p,
    level,
    children: p.children
  }))
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-wxn0br roles-container max-w-6xl mx-auto"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><h2 className={"text-xl font-semibold"}>角色管理</h2>
<Button className={"flex items-center gap-2"} onClick={handleCreate}><Plus className={"w-4 h-4"} />
 创建角色 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div ><div className={"rounded-md border overflow-hidden"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left font-medium"}>ID</th>
<th className={"p-3 text-left font-medium"}>角色名称</th>
<th className={"p-3 text-left font-medium"}>描述</th>
<th className={"p-3 text-left font-medium"}>权限数量</th>
<th className={"p-3 text-left font-medium"}>创建时间</th>
<th className={"p-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/30"} key={row.id}><td className={"p-3"}>{row.id}</td>
<td className={"p-3 font-medium"}>{row.name}</td>
<td className={"p-3"}>{row.description}</td>
<td className={"p-3"}>{row.permissionCount}</td>
<td className={"p-3"}>{row.createdAt}</td>
<td className={"p-3 text-right"}><div className={"flex justify-end gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleAssignPermissions(row) }}>分配权限</Button>
{!row.isDefault ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(row) }}>删除</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2"}><select className={"rounded-md border px-2 py-1 text-sm"} value={pagination.pageSize ?? ''} onChange={(e) => { pagination.pageSize = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div>)}
null</CardContent></Card>
{permissionDialogVisible.value ? (<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; permissionDialogVisible.value = false }}><div className={"bg-background rounded-lg shadow-lg max-w-md w-full p-6 max-h-[80vh] overflow-auto"}><h3 className={"text-lg font-semibold mb-4"}>分配权限 - 
{currentRole.value?.name}</h3>
<div className={"space-y-2 mb-4 max-h-60 overflow-y-auto"}>{(permissionTree.value)?.map((perm) => (<><div className={"flex items-center gap-2 p-2 rounded hover:bg-muted"}><input className={"rounded"} type={"checkbox"} checked={selectedPermissions.value?.includes(perm.code)} onChange={(e) => { handleTogglePermission(perm.code) }} />
<span className={"text-sm"}>{perm.name}</span></div>
{(perm.children)?.map((child) => (<div className={"flex items-center gap-2 p-2 pl-8 rounded hover:bg-muted"} key={child.code}><input className={"rounded"} type={"checkbox"} checked={selectedPermissions.value?.includes(child.code)} onChange={(e) => { handleTogglePermission(child.code) }} />
<span className={"text-sm"}>{child.name}</span></div>))}</>))}</div>
<div className={"flex justify-end gap-2"}><Button variant={"outline"} onClick={(e) => { permissionDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmAssignPermissions} loading={assignLoading.value}>确定</Button></div></div></div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
