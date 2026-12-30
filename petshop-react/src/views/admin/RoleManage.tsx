import { useState, useEffect, useMemo, useCallback , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle as DialogTitleComponent, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'

interface Permission {
  id: number
  name: string
  code: string
}

interface Role {
  id: number
  name: string
  description: string
  permissions: number[]
  permissionCount: number
}

const RoleManage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [roleList, setRoleList] = useState<Role[]>([])
  const [permissionList, setPermissionList] = useState<Permission[]>([])
  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加角色')
  const [isEdit, setIsEdit] = useState(false)
  const [currentRoleId, setCurrentRoleId] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRows, setSelectedRows] = useState<Role[]>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false)
  const [pendingDeleteRow, setPendingDeleteRow] = useState<Role | null>(null)

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  })

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as number[]
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const filteredRoles = useMemo(() => {
    let result = roleList
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = roleList.filter(role =>
        role.name.toLowerCase().includes(query) ||
        (role.description && role.description.toLowerCase().includes(query))
      )
    }
    return result
  }, [roleList, searchQuery])

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredRoles.slice(start, end)
  }, [filteredRoles, currentPage, pageSize])

  const loadRoles = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/roles')
      if (!response.ok) throw new Error('获取角色列表失败')
      const data = await response.json()
      setRoleList(data)
      setPagination(prev => ({ ...prev, total: data.length }))
    } catch (error) {
      toast.error('加载角色列表失败')
    } finally {
      setLoading(false)
    }
  }
  const loadRolesRef = useRef(loadRoles)
  loadRolesRef.current = loadRoles

  const loadPermissions = async () => {
    try {
      const response = await fetch('/api/admin/permissions')
      if (!response.ok) throw new Error('获取权限列表失败')
      const data = await response.json()
      setPermissionList(data)
    } catch (error) {
      toast.error('加载权限列表失败')
    }
  }
  const loadPermissionsRef = useRef(loadPermissions)
  loadPermissionsRef.current = loadPermissions

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1, total: filteredRoles.length }))
  }

  const handleReset = () => {
    setSearchQuery('')
    setPagination(prev => ({ ...prev, current: 1, total: roleList.length }))
  }

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, current: page }))
  }

  const handlePageSizeChange = (size: number) => {
    setPagination(prev => ({ ...prev, pageSize: size, current: 1 }))
  }

  const handleRowSelect = (row: Role, checked: boolean) => {
    if (checked) {
      if (!selectedRows.find(r => r.id === row.id)) {
        setSelectedRows(prev => ([...prev, row]))
      }
    } else {
      setSelectedRows(selectedRows.filter(r => r.id !== row.id))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows([...paginatedList])
    } else {
      setSelectedRows([])
    }
  }

  const isRowSelected = useCallback((row: Role) => {
    return selectedRows.some(r => r.id === row.id)
  }, [selectedRows])

  const isAllSelected = useMemo(() => {
    return paginatedList.length > 0 && paginatedList.every(row => isRowSelected(row))
  }, [paginatedList, isRowSelected])

  const handleAdd = () => {
    setDialogTitle('添加角色')
    setIsEdit(false)
    setCurrentRoleId(null)
    setFormData({
      name: '',
      description: '',
      permissions: []
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: Role) => {
    setDialogTitle('编辑角色')
    setIsEdit(true)
    setCurrentRoleId(row.id)
    setFormData({
      name: row.name,
      description: row.description || '',
      permissions: row.permissions || []
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const confirmDelete = (row: Role) => {
    setPendingDeleteRow(row)
    setShowDeleteConfirm(true)
  }

  const handleDelete = async () => {
    if (!pendingDeleteRow) return
    try {
      const response = await fetch(`/api/admin/roles/${pendingDeleteRow.id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('删除失败')
      toast.success('删除成功')
      setShowDeleteConfirm(false)
      setPendingDeleteRow(null)
      loadRolesRef.current()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleBatchDelete = async () => {
    if (selectedRows.length === 0) {
      toast.warning('请选择要删除的角色')
      return
    }
    setShowBatchDeleteConfirm(true)
  }

  const confirmBatchDelete = async () => {
    try {
      for (const row of selectedRows) {
        const response = await fetch(`/api/admin/roles/${row.id}`, {
          method: 'DELETE'
        })
        if (!response.ok) throw new Error('删除失败')
      }
      toast.success('批量删除成功')
      setSelectedRows([])
      setShowBatchDeleteConfirm(false)
      loadRolesRef.current()
    } catch (error) {
      toast.error('批量删除失败')
    }
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    if (!formData.name) {
      errors.name = '请输入角色名称'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      if (isEdit && currentRoleId) {
        const response = await fetch(`/api/admin/roles/${currentRoleId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions
          })
        })
        if (!response.ok) throw new Error('更新失败')
        toast.success('更新成功')
      } else {
        const response = await fetch('/api/admin/roles', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions
          })
        })
        if (!response.ok) throw new Error('添加失败')
        toast.success('添加成功')
      }
      setDialogVisible(false)
      loadRolesRef.current()
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '添加失败')
    }
  }

  const togglePermission = (permissionId: number) => {
    const idx = formData.permissions.indexOf(permissionId)
    if (idx > -1) {
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.filter(id => id !== permissionId)
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        permissions: [...prev.permissions, permissionId]
      }))
    }
  }

  const isPermissionSelected = (permissionId: number) => {
    return formData.permissions.includes(permissionId)
  }

  const selectAllPermissions = () => {
    setFormData(prev => ({
      ...prev,
      permissions: permissionList.map(p => p.id)
    }))
  }

  const clearAllPermissions = () => {
    setFormData(prev => ({
      ...prev,
      permissions: []
    }))
  }

  useEffect(() => {
    loadRolesRef.current()
    loadPermissionsRef.current()
  }, [])

  useEffect(() => {
    setPagination(prev => ({ ...prev, total: filteredRoles.length }))
  }, [filteredRoles.length])

  return (
    <div className="role-management p-6 space-y-6">
      <nav className="text-sm text-muted-foreground mb-4">
        <a onClick={() => navigate('/admin/dashboard')} className="hover:underline cursor-pointer">首页</a>
        <span className="mx-2">/</span>
        <span className="text-foreground">角色权限管理</span>
      </nav>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">搜索角色</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">角色搜索</label>
              <div className="relative w-[250px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="请输入角色名称"
                  className="pl-8"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">角色列表</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" />
                添加角色
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={selectedRows.length === 0}
                onClick={handleBatchDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                批量删除
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left w-12">
                      <Checkbox 
                        checked={isAllSelected} 
                        onChange={(e) => handleSelectAll((e.target as HTMLInputElement).checked)}
                      />
                    </th>
                    <th className="p-3 text-left w-24">角色ID</th>
                    <th className="p-3 text-left">角色名称</th>
                    <th className="p-3 text-left">角色描述</th>
                    <th className="p-3 text-left w-28">权限数量</th>
                    <th className="p-3 text-left w-44">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3">
                        <Checkbox 
                          checked={isRowSelected(row)} 
                          onChange={(e) => handleRowSelect(row, (e.target as HTMLInputElement).checked)}
                        />
                      </td>
                      <td className="p-3 text-sm">{row.id}</td>
                      <td className="p-3 text-sm font-medium">{row.name}</td>
                      <td className="p-3 text-sm">{row.description || '-'}</td>
                      <td className="p-3">
                        <Badge variant="outline">{row.permissionCount || 0}</Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
                            <Edit className="h-3.5 w-3.5 mr-1" />
                            编辑
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => confirmDelete(row)}>
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedList.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {pagination.total > 0 && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                共 {pagination.total} 条记录
              </div>
              <div className="flex items-center gap-4">
                <Select value={String(pagination.pageSize)} onValueChange={(value) => handlePageSizeChange(Number(value))}>
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 / 页</SelectItem>
                    <SelectItem value="20">20 / 页</SelectItem>
                    <SelectItem value="50">50 / 页</SelectItem>
                    <SelectItem value="100">100 / 页</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-1">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={pagination.current === 1}
                    onClick={() => handlePageChange(pagination.current - 1)}
                  >
                    上一页
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={pagination.current * pagination.pageSize >= pagination.total}
                    onClick={() => handlePageChange(pagination.current + 1)}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitleComponent>{dialogTitle}</DialogTitleComponent>
          </DialogHeader>
          
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">角色名称</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入角色名称"
                className={formErrors.name ? 'border-red-500' : ''}
              />
              {formErrors.name && <p className="text-xs text-red-500">{formErrors.name}</p>}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">角色描述</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请输入角色描述"
                rows={3}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">权限配置</label>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={selectAllPermissions}>全选</Button>
                  <Button variant="outline" size="sm" onClick={clearAllPermissions}>清空</Button>
                </div>
              </div>
              <div className="border rounded-md p-3 max-h-[300px] overflow-y-auto space-y-1">
                {permissionList.map((permission) => (
                  <div
                    key={permission.id}
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted cursor-pointer"
                    onClick={() => togglePermission(permission.id)}
                  >
                    <Checkbox checked={isPermissionSelected(permission.id)} onChange={() => {}} />
                    <span className="text-sm">{permission.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitleComponent>删除确认</DialogTitleComponent>
          </DialogHeader>
          <p className="py-4 text-sm">
            确定要删除角色 "{pendingDeleteRow?.name}" 吗？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDelete}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showBatchDeleteConfirm} onOpenChange={setShowBatchDeleteConfirm}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitleComponent>批量删除确认</DialogTitleComponent>
          </DialogHeader>
          <p className="py-4 text-sm">
            确定要删除选中的 {selectedRows.length} 个角色吗？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBatchDeleteConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmBatchDelete}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default RoleManage
