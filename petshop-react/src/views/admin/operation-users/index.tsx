import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getOperationUsers,
  getOperationUserById,
  addOperationUser,
  updateOperationUser,
  deleteOperationUser,
  updateOperationUserStatus,
  getOperationRoles,
  type OperationUser,
  type OperationRole,
} from '@/api/admin/operationUser'
import {
  parseOperationPage,
  toBackendPage,
  getStatusLabel,
  getStatusVariant,
  departmentOptions,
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

interface UserForm {
  id?: number
  username: string
  password: string
  realName: string
  employeeId: string
  email: string
  phone: string
  avatar: string
  department: string
  position: string
  entryDate: string
  roleIds: number[]
}

const emptyForm: UserForm = {
  username: '',
  password: '',
  realName: '',
  employeeId: '',
  email: '',
  phone: '',
  avatar: '',
  department: '',
  position: '',
  entryDate: '',
  roleIds: [],
}

const statusOptions = [
  { value: 'active', label: '正常' },
  { value: 'inactive', label: '停用' },
  { value: 'resigned', label: '离职' },
]

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

export default function OperationUsersPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<OperationUser[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [filters, setFilters] = useState({ keyword: '', department: '', status: '' })

  const [roles, setRoles] = useState<OperationRole[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [form, setForm] = useState<UserForm>(emptyForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getOperationUsers({
        keyword: filters.keyword.trim() || undefined,
        department: filters.department || undefined,
        status: filters.status || undefined,
        page: toBackendPage(page),
        pageSize,
      })
      const { list: rows, total: count } = parseOperationPage<OperationUser>(res)
      setList(rows)
      setTotal(count)
    } catch {
      toast.error('加载运营人员失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const loadRoles = useCallback(async () => {
    try {
      const res = await getOperationRoles({ page: 0, pageSize: 100 })
      const { list: rows } = parseOperationPage<OperationRole>(res)
      setRoles(rows)
    } catch {
      toast.error('加载角色列表失败')
    }
  }, [])

  useEffect(() => {
    loadRoles()
  }, [loadRoles])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = async (row: OperationUser) => {
    setForm({
      id: row.id,
      username: row.username ?? '',
      password: '',
      realName: row.realName ?? '',
      employeeId: row.employeeId ?? '',
      email: row.email ?? '',
      phone: row.phone ?? '',
      avatar: row.avatar ?? '',
      department: row.department ?? '',
      position: row.position ?? '',
      entryDate: row.entryDate ? row.entryDate.slice(0, 10) : '',
      roleIds: (row.roles ?? []).map((r) => r.id),
    })
    setDialogOpen(true)
    setLoadingDetail(true)
    try {
      const detail = await getOperationUserById(row.id)
      if (detail) {
        setForm({
          id: detail.id,
          username: detail.username ?? '',
          password: '',
          realName: detail.realName ?? '',
          employeeId: detail.employeeId ?? '',
          email: detail.email ?? '',
          phone: detail.phone ?? '',
          avatar: detail.avatar ?? '',
          department: detail.department ?? '',
          position: detail.position ?? '',
          entryDate: detail.entryDate ? detail.entryDate.slice(0, 10) : '',
          roleIds: (detail.roles ?? []).map((r) => r.id),
        })
      }
    } catch {
      toast.error('加载用户详情失败')
    } finally {
      setLoadingDetail(false)
    }
  }

  const toggleRole = (id: number, checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      roleIds: checked ? [...prev.roleIds, id] : prev.roleIds.filter((x) => x !== id),
    }))
  }

  const handleSave = async () => {
    if (!form.username.trim()) {
      toast.warning('请输入用户名')
      return
    }
    if (!form.id && !form.password.trim()) {
      toast.warning('请输入密码')
      return
    }
    if (!form.realName.trim()) {
      toast.warning('请输入姓名')
      return
    }
    setSaving(true)
    try {
      const basePayload = {
        username: form.username.trim(),
        realName: form.realName.trim(),
        employeeId: form.employeeId.trim() || undefined,
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        avatar: form.avatar.trim() || undefined,
        department: form.department || undefined,
        position: form.position.trim() || undefined,
        entryDate: form.entryDate || undefined,
        roleIds: form.roleIds,
      }
      if (form.id) {
        const payload = {
          ...basePayload,
          password: form.password.trim() || undefined,
        }
        await updateOperationUser(form.id, payload)
        toast.success('用户更新成功')
      } else {
        await addOperationUser({
          ...basePayload,
          password: form.password.trim(),
        })
        toast.success('用户创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存用户失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (row: OperationUser) => {
    if (!window.confirm(`确定删除用户「${row.realName || row.username || row.id}」吗？`)) return
    try {
      await deleteOperationUser(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleStatusChange = async (row: OperationUser, status: string) => {
    try {
      await updateOperationUserStatus(row.id, status)
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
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
                placeholder="用户名/姓名/员工编号"
                className="pl-9"
              />
            </div>
            <Select
              value={filters.department || 'all'}
              onValueChange={(v) => {
                setFilters({ ...filters, department: v === 'all' ? '' : v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部部门" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部部门</SelectItem>
                {departmentOptions.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                  setFilters({ keyword: '', department: '', status: '' })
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
              <Plus className="mr-2 h-4 w-4" /> 新增用户
            </Button>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">姓名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">员工编号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">部门</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">职位</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">角色</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">入职日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最后登录时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      暂无运营人员
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.username || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.realName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.employeeId || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.phone || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.email || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.department || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.position || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row.roles && row.roles.length > 0
                          ? row.roles.map((r) => r.roleName || r.roleCode || r.id).join('、')
                          : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {row.entryDate ? row.entryDate.slice(0, 10) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusVariant(row.status)}>
                            {getStatusLabel(row.status)}
                          </Badge>
                          <Select
                            value={row.status || 'active'}
                            onValueChange={(v) => handleStatusChange(row, v)}
                          >
                            <SelectTrigger className="h-8 w-24">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {statusOptions.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                  {s.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.lastLoginTime)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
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
            <DialogTitle>{form.id ? '编辑用户' : '新增用户'}</DialogTitle>
          </DialogHeader>
          {loadingDetail ? (
            <div className="py-8 text-center text-sm text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
              <div className="space-y-2">
                <Label>用户名 *</Label>
                <Input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="请输入用户名"
                />
              </div>
              <div className="space-y-2">
                <Label>{form.id ? '密码（留空不修改）' : '密码 *'}</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={form.id ? '留空则不修改密码' : '请输入密码'}
                />
              </div>
              <div className="space-y-2">
                <Label>姓名 *</Label>
                <Input
                  value={form.realName}
                  onChange={(e) => setForm({ ...form, realName: e.target.value })}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="space-y-2">
                <Label>员工编号</Label>
                <Input
                  value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                  placeholder="请输入员工编号"
                />
              </div>
              <div className="space-y-2">
                <Label>手机</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="请输入手机号"
                />
              </div>
              <div className="space-y-2">
                <Label>邮箱</Label>
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="请输入邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label>头像地址</Label>
                <Input
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  placeholder="请输入头像地址"
                />
              </div>
              <div className="space-y-2">
                <Label>部门</Label>
                <Select
                  value={form.department || 'all'}
                  onValueChange={(v) => setForm({ ...form, department: v === 'all' ? '' : v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="请选择部门" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">未选择</SelectItem>
                    {departmentOptions.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>职位</Label>
                <Input
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  placeholder="请输入职位"
                />
              </div>
              <div className="space-y-2">
                <Label>入职日期</Label>
                <Input
                  type="date"
                  value={form.entryDate}
                  onChange={(e) => setForm({ ...form, entryDate: e.target.value })}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>角色</Label>
                {roles.length === 0 ? (
                  <div className="text-sm text-muted-foreground">暂无角色可选</div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 rounded-md border p-3 md:grid-cols-3">
                    {roles.map((role) => (
                      <div key={role.id} className="flex items-center gap-2">
                        <Checkbox
                          checked={form.roleIds.includes(role.id)}
                          onCheckedChange={(checked) => toggleRole(role.id, Boolean(checked))}
                        />
                        <Label>{role.roleName || role.roleCode || role.id}</Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving || loadingDetail}>
              {saving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
