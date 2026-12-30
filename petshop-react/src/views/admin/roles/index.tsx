import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Edit, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  getRoles,
  getPermissions,
  createRole,
  updateRole,
  deleteRole,
  type Role,
  type Permission,
} from '@/api/admin/roles'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Checkbox } from '@/components/ui/Checkbox'
import { Badge } from '@/components/ui/Badge'
import { Textarea } from '@/components/ui/Textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

interface RoleForm {
  id?: number
  name: string
  description: string
  permissions: number[]
}

const emptyForm: RoleForm = {
  name: '',
  description: '',
  permissions: [],
}

function extractList<T = any>(res: any): T[] {
  if (Array.isArray(res)) return res
  return res?.data ?? res?.list ?? res?.records ?? res?.content ?? []
}

function extractTotal(res: any, fallback: number): number {
  if (Array.isArray(res)) return res.length
  const total = Number(res?.total ?? res?.totalElements ?? fallback)
  return Number.isFinite(total) ? total : fallback
}

function extractPermissionIds(role: Role): number[] {
  const list = role?.permissions
  if (!Array.isArray(list)) return []
  return list
    .map((item) => (typeof item === 'number' ? item : Number(item?.id)))
    .filter((id) => Number.isFinite(id))
}

export default function AdminRolesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<RoleForm>(emptyForm)
  const [nameError, setNameError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadRoles = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getRoles({ page, pageSize })
      setList(extractList<Role>(res))
      setTotal(extractTotal(res, 0))
    } catch {
      toast.error('加载角色列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, tick])

  useEffect(() => {
    loadRoles()
  }, [loadRoles])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await getPermissions()
        setPermissions(Array.isArray(res) ? res : extractList<Permission>(res))
      } catch {
        toast.error('加载权限列表失败')
      }
    })()
  }, [])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setNameError('')
    setDialogOpen(true)
  }

  const openEdit = (row: Role) => {
    setForm({
      id: row.id,
      name: row.name ?? '',
      description: row.description ?? '',
      permissions: extractPermissionIds(row),
    })
    setNameError('')
    setDialogOpen(true)
  }

  const togglePermission = (permissionId: number) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(permissionId)
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((id) => id !== permissionId)
          : [...prev.permissions, permissionId],
      }
    })
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setNameError('请输入角色名称')
      return
    }
    setNameError('')
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        permissions: form.permissions,
      }
      if (form.id) {
        await updateRole(form.id, payload)
        toast.success('角色更新成功')
      } else {
        await createRole(payload)
        toast.success('角色创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error(form.id ? '角色更新失败' : '角色创建失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteRole(deleteTarget.id)
      toast.success('角色删除成功')
      setDeleteTarget(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('角色删除失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">角色权限管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button size="sm" onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 添加角色
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium w-20">角色ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium w-32">权限数量</th>
                  <th className="px-4 py-3 text-left text-sm font-medium w-48">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      暂无角色数据
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm font-medium">{row.name || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.description || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{extractPermissionIds(row).length}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-3.5 w-3.5" /> 编辑
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row)}>
                            <Trash2 className="mr-1 h-3.5 w-3.5" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑角色' : '添加角色'}</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-4 overflow-y-auto py-2 pr-2">
            <div className="space-y-2">
              <Label htmlFor="roleName">角色名称</Label>
              <Input
                id="roleName"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value })
                  if (nameError) setNameError('')
                }}
                placeholder="请输入角色名称"
                className={nameError ? 'border-destructive' : ''}
              />
              {nameError ? <p className="text-xs text-destructive">{nameError}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="roleDescription">角色描述</Label>
              <Textarea
                id="roleDescription"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="请输入角色描述"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>权限配置（已选 {form.permissions.length} 项）</Label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        permissions: permissions.map((p) => p.id),
                      }))
                    }
                  >
                    全选
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setForm((prev) => ({ ...prev, permissions: [] }))}
                  >
                    清空
                  </Button>
                </div>
              </div>
              <div className="max-h-[280px] space-y-1 overflow-y-auto rounded-md border p-3">
                {permissions.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">暂无权限数据</div>
                ) : (
                  permissions.map((permission) => {
                    const checked = form.permissions.includes(permission.id)
                    return (
                      <div
                        key={permission.id}
                        className="flex cursor-pointer items-center gap-2 rounded p-2 hover:bg-muted"
                        onClick={() => togglePermission(permission.id)}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => togglePermission(permission.id)}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <span className="text-sm">{permission.name}</span>
                        {permission.code ? (
                          <span className="text-xs text-muted-foreground">{permission.code}</span>
                        ) : null}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} loading={saving}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>删除确认</DialogTitle>
          </DialogHeader>
          <p className="py-4 text-sm">
            确定要删除角色「{deleteTarget?.name}」吗？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" loading={deleting} onClick={handleDelete}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
