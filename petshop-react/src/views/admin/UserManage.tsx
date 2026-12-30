import { useState, useEffect, useMemo , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Home, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle as DialogTitleComponent } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'

interface User {
  id: number
  username: string
  email: string
  phone: string
  status: string
  createTime: string
}

const UserManage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [userList, setUserList] = useState<User[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<User[]>([])
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  })

  const [confirmDialog, setConfirmDialog] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'warning' as 'warning' | 'danger' | 'info',
    onConfirm: () => {}
  })

  const filteredUsers = useMemo(() => {
    let result = userList
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = userList.filter(user =>
        user.username.toLowerCase().includes(query) ||
        (user.email && user.email.toLowerCase().includes(query))
      )
    }
    return result
  }, [userList, searchQuery])

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredUsers.slice(start, end)
  }, [filteredUsers, currentPage, pageSize])

  const totalPages = useMemo(() => {
    return Math.ceil(pagination.total / pagination.pageSize)
  }, [pagination.total, pagination.pageSize])

  const handleSearch = () => {
    setPagination(prev => ({
      ...prev,
      total: filteredUsers.length,
      current: 1
    }))
  }

  const handleReset = () => {
    setSearchQuery('')
    setPagination(prev => ({
      ...prev,
      current: 1
    }))
  }

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, current: page }))
  }

  const handlePageSizeChange = (size: number) => {
    setPagination(prev => ({ ...prev, pageSize: size, current: 1 }))
  }

  const isUserSelected = (user: User) => {
    return selectedUsers.some(u => u.id === user.id)
  }

  const toggleUserSelection = (user: User) => {
    if (isUserSelected(user)) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id))
    } else {
      setSelectedUsers(prev => ([...prev, user]))
    }
  }

  const toggleSelectAll = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers([...paginatedUsers])
    }
  }

  const showConfirm = (title: string, message: string, type: 'warning' | 'danger' | 'info', onConfirm: () => void) => {
    setConfirmDialog({
      visible: true,
      title,
      message,
      type,
      onConfirm
    })
  }

  const handleConfirm = () => {
    confirmDialog.onConfirm()
    setConfirmDialog(prev => ({ ...prev, visible: false }))
  }

  const handleDelete = async (user: User) => {
    showConfirm(
      '删除确认',
      `确定要删除用户 "${user.username}" 吗？此操作不可恢复！`,
      'danger',
      async () => {
        try {
          const response = await fetch(`/api/admin/users/${user.id}`, {
            method: 'DELETE'
          })
          if (!response.ok) throw new Error('删除失败')
          toast.success('删除成功')
          loadUsersRef.current()
        } catch (error) {
          toast.error('删除失败')
          console.error('Error deleting user:', error)
        }
      }
    )
  }

  const handleBatchEnable = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('请先选择要启用的用户')
      return
    }
    showConfirm(
      '批量启用',
      `确定要启用选中的 ${selectedUsers.length} 个用户吗？`,
      'info',
      async () => {
        try {
          const ids = selectedUsers.map(u => u.id)
          const response = await fetch('/api/admin/users/batch/status', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids, status: 'active' })
          })
          if (!response.ok) throw new Error('批量启用失败')
          toast.success('批量启用成功')
          loadUsersRef.current()
        } catch (error) {
          toast.error('批量启用失败')
          console.error('Error batch enabling users:', error)
        }
      }
    )
  }

  const handleBatchDisable = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('请先选择要禁用的用户')
      return
    }
    showConfirm(
      '批量禁用',
      `确定要禁用选中的 ${selectedUsers.length} 个用户吗？`,
      'warning',
      async () => {
        try {
          const ids = selectedUsers.map(u => u.id)
          const response = await fetch('/api/admin/users/batch/status', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids, status: 'disabled' })
          })
          if (!response.ok) throw new Error('批量禁用失败')
          toast.success('批量禁用成功')
          loadUsersRef.current()
        } catch (error) {
          toast.error('批量禁用失败')
          console.error('Error batch disabling users:', error)
        }
      }
    )
  }

  const handleBatchDelete = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('请先选择要删除的用户')
      return
    }
    showConfirm(
      '批量删除',
      `确定要删除选中的 ${selectedUsers.length} 个用户吗？此操作不可恢复！`,
      'danger',
      async () => {
        try {
          const ids = selectedUsers.map(u => u.id)
          const response = await fetch('/api/admin/users/batch', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids })
          })
          if (!response.ok) throw new Error('批量删除失败')
          toast.success('批量删除成功')
          loadUsersRef.current()
        } catch (error) {
          toast.error('批量删除失败')
          console.error('Error batch deleting users:', error)
        }
      }
    )
  }

  const handleStatusChange = async (user: User) => {
    const action = user.status === '正常' ? '禁用' : '启用'
    const newStatus = user.status === '正常' ? 'disabled' : 'active'
    const displayStatus = user.status === '正常' ? '禁用' : '正常'

    showConfirm(
      `${action}确认`,
      `确定要${action}用户 "${user.username}" 吗？`,
      user.status === '正常' ? 'warning' : 'info',
      async () => {
        try {
          const response = await fetch(`/api/admin/users/${user.id}/status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
          })
          if (!response.ok) throw new Error(`${action}失败`)
          
          toast.success(`${action}成功`)

          setUserList(prev => prev.map(u => 
            u.id === user.id ? { ...u, status: displayStatus } : u
          ))
        } catch (error) {
          toast.error(`${action}失败`)
          console.error(`Error ${action} user:`, error)
        }
      }
    )
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/users')
      if (!response.ok) throw new Error('获取用户列表失败')
      const users = await response.json()
      const mappedUsers = users.map((user: any) => ({
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        status: user.status === 'active' ? '正常' : '禁用',
        createTime: user.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : ''
      }))
      setUserList(mappedUsers)
      setPagination(prev => ({ ...prev, total: mappedUsers.length }))
    } catch (error) {
      toast.error('加载用户列表失败')
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadUsersRef = useRef(loadUsers)
  loadUsersRef.current = loadUsers

  useEffect(() => {
    loadUsersRef.current()
  }, [])

  useEffect(() => {
    setPagination(prev => ({ ...prev, total: filteredUsers.length }))
  }, [filteredUsers.length])

  return (
    <div className="user-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <a onClick={() => navigate('/admin/dashboard')} className="flex items-center hover:text-foreground transition-colors cursor-pointer">
          <Home className="h-4 w-4" />
        </a>
        <span>/</span>
        <span className="flex items-center text-foreground font-medium">
          <Users className="h-4 w-4 mr-1" />
          用户管理
        </span>
      </nav>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[250px]">
              <label className="text-sm font-medium mb-2 block">关键词搜索</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="请输入用户名或邮箱"
                  className="pl-10"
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
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 mb-4 pb-4 border-b">
            <span className="text-sm text-muted-foreground">已选择 {selectedUsers.length} 项</span>
            <Button
              variant="default"
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              disabled={selectedUsers.length === 0}
              onClick={handleBatchEnable}
            >
              批量启用
            </Button>
            <Button
              variant="default"
              size="sm"
              className="bg-yellow-600 hover:bg-yellow-700"
              disabled={selectedUsers.length === 0}
              onClick={handleBatchDisable}
            >
              批量禁用
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={selectedUsers.length === 0}
              onClick={handleBatchDelete}
            >
              批量删除
            </Button>
          </div>

          <div className="rounded-md border">
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-sm text-muted-foreground">加载中...</span>
                  </div>
                </div>
              )}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium w-[55px]">
                      <Checkbox
                        checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[80px]">用户ID</th>
                    <th className="h-12 px-4 text-left align-middle font-medium min-w-[120px]">用户名</th>
                    <th className="h-12 px-4 text-left align-middle font-medium min-w-[180px]">邮箱</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[130px]">手机号</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[180px]">注册时间</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[260px]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                    >
                      <td className="p-4">
                        <Checkbox
                          checked={isUserSelected(user)}
                          onChange={() => toggleUserSelection(user)}
                        />
                      </td>
                      <td className="p-4">{user.id}</td>
                      <td className="p-4 font-medium">{user.username}</td>
                      <td className="p-4 text-muted-foreground">{user.email || '-'}</td>
                      <td className="p-4 text-muted-foreground">{user.phone || '-'}</td>
                      <td className="p-4 text-muted-foreground">{user.createTime}</td>
                      <td className="p-4">
                        {user.status === '正常' ? (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            <Check className="h-3 w-3 mr-1" />
                            正常
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <X className="h-3 w-3 mr-1" />
                            禁用
                          </Badge>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/admin/users/${user.id}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            详情
                          </Button>
                          {user.status === '正常' ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleStatusChange(user)}
                            >
                              禁用
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleStatusChange(user)}
                            >
                              启用
                            </Button>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(user)}
                          >
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedUsers.length === 0 && !loading && (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>共 {pagination.total} 条</span>
              <span>每页</span>
              <select
                value={pagination.pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>条</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current === 1}
                onClick={() => handlePageChange(1)}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current === 1}
                onClick={() => handlePageChange(pagination.current - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1 mx-2">
                <span className="text-sm">{pagination.current}</span>
                <span className="text-sm text-muted-foreground">/</span>
                <span className="text-sm text-muted-foreground">{totalPages}</span>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current >= totalPages}
                onClick={() => handlePageChange(pagination.current + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current >= totalPages}
                onClick={() => handlePageChange(totalPages)}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmDialog.visible} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, visible: open }))}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitleComponent>{confirmDialog.title}</DialogTitleComponent>
            <DialogDescription>{confirmDialog.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(prev => ({ ...prev, visible: false }))}>
              取消
            </Button>
            <Button
              variant={confirmDialog.type === 'danger' ? 'destructive' : 'default'}
              onClick={handleConfirm}
            >
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default UserManage
