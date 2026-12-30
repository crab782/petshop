import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ShieldCheck } from 'lucide-react'
import {
  getOperationRoles,
  addOperationRole,
  updateOperationRole,
  deleteOperationRole,
  updateRolePermissions,
  getPermissions,
  type OperationRole,
  type OperationPermission,
} from '@/api/admin/operationUser'
import {
  parseOperationPage,
  toBackendPage,
  getStatusLabel,
  getStatusVariant,
} from '../operation-utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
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
  roleName: string
  roleCode: string
  roleDescription: string
  roleLevel: string
  permissionIds: number[]
}

const emptyForm: RoleForm = {
  roleName: '',
  roleCode: '',
  roleDescription: '',
  roleLevel: '',
  permissionIds: [],
}

const statusOptions = [
  { value: 'active', label: '正常' },
  { value: 'inactive', label: '停用' },
]

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

type RoleWithPermissionIds = OperationRole & { permissionIds?: number[] }

export default function OperationRolesPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<OperationRole[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [filters, setFilters] = useState({ keyword: '', status: '' })

  const [permissions, setPermissions] = useState<OperationPermission[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<RoleForm>(emptyForm)

  const [permDialogOpen, setPermDialogOpen] = useState(false)
  const [permRole, setPermRole] = useState<OperationRole | null>(null)
  const [permIds, setPermIds] = useState<number[]>([])
  const [permSaving, setPermSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getOperationRoles({
        keyword: filters.keyword.trim() || undefined,
        status: filters.status || undefined,
        page: toBackendPage(page),
        pageSize,
      })
      const { list: rows, total: count } = parseOperationPage<OperationRole>(res)
      setList(rows)
      setTotal(count)
    } catch {
      toast.error('加载角色列表失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const loadPermissions = useCallback(async () => {
    try {
      const res = await getPermissions()
      setPermissions(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载权限列表失败')
    }
  }, [])

  useEffect(() => {
    loadPermissions()
  }, [loadPermissions])

  const permissionGroups = useMemo(() => {
    const sorted = [...permissions].sort(
      (a, b) => (a.parentId ?? 0) - (b.parentId ?? 0) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
    )
    const roots = sorted.filter((p) => !p.parentId || p.parentId === 0)
    const childrenByParent = new Map<number, OperationPermission[]>()
    sorted.forEach((p) => {
      if (p.parentId && p.parentId !== 0) {
        const arr = childrenByParent.get(p.parentId) ?? []
        arr.push(p)
        childrenByParent.set(p.parentId, arr)
      }
    })
    const groups: Array<{ title?: string; items: OperationPermission[] }> = []
    const handled = new Set<number>()
    roots.forEach((root) => {
      const children = childrenByParent.get(root.id) ?? []
      if (children.length > 0) {
        groups.push({ title: root.permissionName, items: [root, ...children] })
        handled.add(root.id)
        children.forEach((c) => handled.add(c.id))
      } else {
        groups.push({ items: [root] })
        handled.add(root.id)
      }
    })
    const orphans = sorted.filter((p) => !handled.has(p.id))
    if (orphans.length > 0) {
      groups.push({ items: orphans })
    }
    return groups
  }, [permissions])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (row: OperationRole) => {
    const role = row as RoleWithPermissionIds
    const ids =
      role.permissions && role.permissions.length > 0
        ? role.permissions.map((p) => p.id)
        : Array.isArray(role.permissionIds)
          ? role.permissionIds
          : []
    setForm({
      id: row.id,
      roleName: row.roleName ?? '',
      roleCode: row.roleCode ?? '',
      roleDescription: row.roleDescription ?? '',
      roleLevel: row.roleLevel !== undefined && row.roleLevel !== null ? String(row.roleLevel) : '',
      permissionIds: ids,
    })
    setDialogOpen(true)
  }

  const togglePermission = (id: number, checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      permissionIds: checked
        ? [...prev.permissionIds, id]
        : prev.permissionIds.filter((x) => x !== id),
    }))
  }

  const handleSave = async () => {
    if (!form.roleName.trim()) {
      toast.warning('请输入角色名称')
      return
    }
    if (!form.roleCode.trim()) {
      toast.warning('请输入角色编码')
      return
    }
    const levelNum = form.roleLevel.trim() ? Number(form.roleLevel) : undefined
    if (levelNum !== undefined && Number.isNaN(levelNum)) {
      toast.warning('层级必须为数字')
      return
    }
    setSaving(true)
    try {
      const payload = {
        roleName: form.roleName.trim(),
        roleCode: form.roleCode.trim(),
        roleDescription: form.roleDescription.trim() || undefined,
        roleLevel: levelNum,
        permissionIds: form.permissionIds,
      }
      if (form.id) {
        await updateOperationRole(form.id, payload)
        toast.success('角色更新成功')
      } else {
        await addOperationRole(payload)
        toast.success('角色创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存角色失败')
    } finally {
      setSaving(false)
    }
  }

  const openPermConfig = (row: OperationRole) => {
    const role = row as RoleWithPermissionIds
    const ids =
      role.permissions && role.permissions.length > 0
        ? role.permissions.map((p) => p.id)
        : Array.isArray(role.permissionIds)
          ? role.permissionIds
          : []
    setPermRole(row)
    setPermIds(ids)
    setPermDialogOpen(true)
  }

  const togglePermConfig = (id: number, checked: boolean) => {
    setPermIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  const handleSavePermissions = async () => {
    if (!permRole) return
    setPermSaving(true)
    try {
      await updateRolePermissions(permRole.id, permIds)
      toast.success('权限配置成功')
      setPermDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('权限配置失败')
    } finally {
      setPermSaving(false)
    }
  }

  const handleDelete = async (row: OperationRole) => {
    if (!window.confirm(`确定删除角色「${row.roleName || row.roleCode || row.id}」吗？`)) return
    try {
      await deleteOperationRole(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={filters.keyword}
                onChange={(e) => {
                  setFilters({ ...filters, keyword: e.target.value })
                  setPage(1)
                }}
                onKeyUp={(e) => {
                  if (e.key === 'Enter') setTick((t) => t + 1)
                }}
                placeholder="角色名称/编码"
                className="pl-9"
              />
            </div>
            <Select
              value={filters.status || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, status: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {statusOptions.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ keyword: '', status: '' })
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新增角色
            </Button>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">层级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无角色
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.roleName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.roleCode || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.roleDescription || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.roleLevel !== undefined && row.roleLevel !== null
                          ? row.roleLevel
                          : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(row.status)}>
                          {getStatusLabel(row.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openPermConfig(row)}>
                            <ShieldCheck className="mr-1 h-4 w-4" /> 配置权限
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(row)}
                          >
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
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
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑角色' : '新增角色'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>角色名称 *</Label>
              <Input
                value={form.roleName}
                onChange={(e) => setForm({ ...form, roleName: e.target.value })}
                placeholder="请输入角色名称"
              />
            </div>
            <div className="space-y-2">
              <Label>角色编码 *</Label>
              <Input
                value={form.roleCode}
                onChange={(e) => setForm({ ...form, roleCode: e.target.value })}
                placeholder="请输入角色编码"
              />
            </div>
            <div className="space-y-2">
              <Label>层级</Label>
              <Input
                type="number"
                value={form.roleLevel}
                onChange={(e) => setForm({ ...form, roleLevel: e.target.value })}
                placeholder="请输入层级"
              />
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <Input
                value={form.roleDescription}
                onChange={(e) => setForm({ ...form, roleDescription: e.target.value })}
                placeholder="请输入角色描述"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>权限</Label>
              {permissionGroups.length === 0 ? (
                <div className="text-sm text-muted-foreground">暂无权限可选</div>
              ) : (
                <div className="max-h-64 space-y-3 overflow-y-auto rounded-md border p-3">
                  {permissionGroups.map((group, idx) => (
                    <div key={group.title ?? `group-${idx}`} className="space-y-2">
                      {group.title ? (
                        <div className="text-sm font-medium">{group.title}</div>
                      ) : null}
                      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                        {group.items.map((perm) => (
                          <div key={perm.id} className="flex items-center gap-2">
                            <Checkbox
                              checked={form.permissionIds.includes(perm.id)}
                              onCheckedChange={(checked) =>
                                togglePermission(perm.id, Boolean(checked))
                              }
                            />
                            <Label>{perm.permissionName}</Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={permDialogOpen} onOpenChange={setPermDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>配置权限 - {permRole?.roleName || ''}</DialogTitle>
          </DialogHeader>
          <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border p-3">
            {permissionGroups.length === 0 ? (
              <div className="text-sm text-muted-foreground">暂无权限可选</div>
            ) : (
              permissionGroups.map((group, idx) => (
                <div key={group.title ?? `group-${idx}`} className="space-y-2">
                  {group.title ? <div className="text-sm font-medium">{group.title}</div> : null}
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                    {group.items.map((perm) => (
                      <div key={perm.id} className="flex items-center gap-2">
                        <Checkbox
                          checked={permIds.includes(perm.id)}
                          onCheckedChange={(checked) =>
                            togglePermConfig(perm.id, Boolean(checked))
                          }
                        />
                        <Label>{perm.permissionName}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPermDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSavePermissions} disabled={permSaving}>
              {permSaving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
