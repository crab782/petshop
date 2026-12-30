import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, Plus, Download } from 'lucide-react'
import {
  getUsers,
  updateUserStatus,
  addUserTag,
  removeUserTag,
  getUserTags,
  createUserTag,
} from '@/api/admin/crm'
import type { CRMUser, UserTag, UserListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Checkbox } from '@/components/ui/Checkbox'
import { Badge } from '@/components/ui/Badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '正常', value: 'active' },
  { label: '不活跃', value: 'inactive' },
  { label: '已冻结', value: 'frozen' },
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
]

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
    inactive: { variant: 'secondary', label: '不活跃' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'outline', label: '中' },
    low: { variant: 'default', label: '低' },
  }
  return map[level] || { variant: 'secondary', label: '-' }
}

const escapeCsv = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

export default function UserManagementPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [userList, setUserList] = useState<CRMUser[]>([])
  const [allTags, setAllTags] = useState<UserTag[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    phone: '',
    email: '',
    status: '',
    riskLevel: '',
    tagId: 'all',
    startDate: '',
    endDate: '',
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [tagDialogVisible, setTagDialogVisible] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([])
  const [tagFormVisible, setTagFormVisible] = useState(false)
  const [newTagForm, setNewTagForm] = useState({ name: '', color: '#409EFF' })

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params: UserListParams = {
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        phone: searchForm.phone || undefined,
        email: searchForm.email || undefined,
        status: searchForm.status || undefined,
        riskLevel: searchForm.riskLevel || undefined,
        tagId: searchForm.tagId !== 'all' ? Number(searchForm.tagId) : undefined,
        startDate: searchForm.startDate || undefined,
        endDate: searchForm.endDate || undefined,
      }
      const response: any = await getUsers(params)
      setUserList(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载用户列表失败')
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadTags = useCallback(async () => {
    try {
      const res: any = await getUserTags()
      setAllTags(Array.isArray(res) ? res : res?.data ?? [])
    } catch (error) {
      console.error('Error loading tags:', error)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    loadTags()
  }, [loadTags])

  const reload = () => setTick((t) => t + 1)

  const handleSearch = () => {
    setPage(1)
    if (page === 1) reload()
  }

  const handleReset = () => {
    setSearchForm({
      keyword: '',
      phone: '',
      email: '',
      status: '',
      riskLevel: '',
      tagId: 'all',
      startDate: '',
      endDate: '',
    })
    setPage(1)
    reload()
  }

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(userList.map((u) => u.id))
    } else {
      setSelectedIds([])
    }
  }

  const toggleSelect = (user: CRMUser, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, user.id] : prev.filter((id) => id !== user.id)))
  }

  const handleStatusChange = async (user: CRMUser) => {
    const newStatus = user.status === 'active' ? 'frozen' : 'active'
    const action = newStatus === 'frozen' ? '冻结' : '解封'
    try {
      await updateUserStatus(user.id, newStatus)
      toast.success(`${action}成功`)
      reload()
    } catch (error) {
      toast.error(`${action}失败`)
      console.error(`Error ${action} user:`, error)
    }
  }

  const handleViewDetail = (user: CRMUser) => {
    navigate(`/admin/crm/users/${user.id}`)
  }

  const handleManageTags = (user: CRMUser) => {
    setCurrentUserId(user.id)
    setSelectedTagIds(user.tags?.map((t) => t.id) || [])
    setTagDialogVisible(true)
  }

  const handleSaveTags = async () => {
    if (!currentUserId) return
    try {
      const user = userList.find((u) => u.id === currentUserId)
      if (!user) return
      const currentTagIds = user.tags?.map((t) => t.id) || []
      for (const tagId of selectedTagIds) {
        if (!currentTagIds.includes(tagId)) {
          await addUserTag(currentUserId, tagId)
        }
      }
      for (const tagId of currentTagIds) {
        if (!selectedTagIds.includes(tagId)) {
          await removeUserTag(currentUserId, tagId)
        }
      }
      toast.success('标签更新成功')
      setTagDialogVisible(false)
      reload()
    } catch (error) {
      toast.error('更新标签失败')
      console.error('Error updating tags:', error)
    }
  }

  const handleSaveNewTag = async () => {
    if (!newTagForm.name.trim()) {
      toast.warning('请输入标签名称')
      return
    }
    try {
      await createUserTag(newTagForm)
      toast.success('标签创建成功')
      setTagFormVisible(false)
      await loadTags()
    } catch (error) {
      toast.error('创建标签失败')
      console.error('Error creating tag:', error)
    }
  }

  const selectedUsers = userList.filter((u) => selectedIds.includes(u.id))

  const handleBatchFreeze = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('请先选择要冻结的用户')
      return
    }
    try {
      const promises = selectedUsers.filter((u) => u.status === 'active').map((u) => updateUserStatus(u.id, 'frozen'))
      await Promise.all(promises)
      toast.success('批量冻结成功')
      setSelectedIds([])
      reload()
    } catch (error) {
      toast.error('批量冻结失败')
      console.error('Error batch freeze users:', error)
    }
  }

  const handleBatchUnfreeze = async () => {
    if (selectedUsers.length === 0) {
      toast.warning('请先选择要解封的用户')
      return
    }
    try {
      const promises = selectedUsers.filter((u) => u.status === 'frozen').map((u) => updateUserStatus(u.id, 'active'))
      await Promise.all(promises)
      toast.success('批量解封成功')
      setSelectedIds([])
      reload()
    } catch (error) {
      toast.error('批量解封失败')
      console.error('Error batch unfreeze users:', error)
    }
  }

  const handleExport = () => {
    if (userList.length === 0) {
      toast.warning('暂无可导出的数据')
      return
    }
    const headers = ['用户ID', '用户名', '手机号', '邮箱', '标签', '状态', '风险等级', '订单数', '消费金额', '注册时间']
    const rows = userList.map((u) => [
      u.id,
      u.username,
      u.phone || '',
      u.email || '',
      (u.tags || []).map((t) => t.name).join('|'),
      getStatusBadge(u.status).label,
      u.riskLevel ? getRiskBadge(u.riskLevel).label : '',
      u.orderCount || 0,
      (u.totalConsumption || 0).toFixed(2),
      u.createTime,
    ])
    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `用户列表_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="user-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">用户管理</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="用户名/手机号/邮箱"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>手机号</Label>
              <Input
                value={searchForm.phone}
                onChange={(e) => setSearchForm({ ...searchForm, phone: e.target.value })}
                onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="请输入手机号"
              />
            </div>
            <div className="space-y-2">
              <Label>邮箱</Label>
              <Input
                value={searchForm.email}
                onChange={(e) => setSearchForm({ ...searchForm, email: e.target.value })}
                onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="请输入邮箱"
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={searchForm.status || 'all'} onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>风险等级</Label>
              <Select value={searchForm.riskLevel || 'all'} onValueChange={(v) => setSearchForm({ ...searchForm, riskLevel: v === 'all' ? '' : v })}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {riskLevelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>标签</Label>
              <Select value={searchForm.tagId} onValueChange={(v) => setSearchForm({ ...searchForm, tagId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {allTags.map((tag) => (
                    <SelectItem key={tag.id} value={String(tag.id)}>
                      {tag.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input
                type="date"
                value={searchForm.startDate}
                onChange={(e) => setSearchForm({ ...searchForm, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input
                type="date"
                value={searchForm.endDate}
                onChange={(e) => setSearchForm({ ...searchForm, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={handleSearch}>
              <Search className="mr-2 h-4 w-4" /> 搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="mr-2 h-4 w-4" /> 重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">已选择 {selectedUsers.length} 项</span>
              <Button
                variant="outline"
                size="sm"
                disabled={!selectedUsers.some((u) => u.status === 'active')}
                onClick={handleBatchFreeze}
              >
                批量冻结
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!selectedUsers.some((u) => u.status === 'frozen')}
                onClick={handleBatchUnfreeze}
              >
                批量解封
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> 导出
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="w-12 px-4 py-3 text-left">
                    <Checkbox
                      checked={selectedIds.length === userList.length && userList.length > 0}
                      onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">头像</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">标签</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">消费统计</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">注册时间</th>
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
                ) : userList.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  userList.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selectedIds.includes(user.id)}
                          onCheckedChange={(checked) => toggleSelect(user, Boolean(checked))}
                        />
                      </td>
                      <td className="px-4 py-3 text-sm">{user.id}</td>
                      <td className="px-4 py-3 text-sm">{user.username}</td>
                      <td className="px-4 py-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback>{user.username?.charAt(0)?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                      <td className="px-4 py-3 text-sm">{user.email || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {(user.tags || []).map((tag) => (
                            <Badge key={tag.id} variant="outline" style={{ borderColor: tag.color, color: tag.color }} className="text-xs">
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(user.status).variant}>
                          {user.status === 'active' ? (
                            <Check className="mr-1 h-3 w-3" />
                          ) : user.status === 'frozen' ? (
                            <X className="mr-1 h-3 w-3" />
                          ) : null}
                          {getStatusBadge(user.status).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {user.riskLevel ? (
                          <Badge variant={getRiskBadge(user.riskLevel).variant}>{getRiskBadge(user.riskLevel).label}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>订单：{user.orderCount || 0}</div>
                        <div>金额：¥{(user.totalConsumption || 0).toFixed(2)}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.createTime}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetail(user)}>
                            <Eye className="mr-1 h-4 w-4" /> 详情
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleManageTags(user)}>
                            标签
                          </Button>
                          {user.status === 'active' ? (
                            <Button size="sm" variant="destructive" onClick={() => handleStatusChange(user)}>
                              冻结
                            </Button>
                          ) : (
                            <Button size="sm" variant="default" onClick={() => handleStatusChange(user)}>
                              解封
                            </Button>
                          )}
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

      <Dialog open={tagDialogVisible} onOpenChange={setTagDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>用户标签管理</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>用户标签</Label>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <label key={tag.id} className="flex cursor-pointer items-center gap-2">
                    <Checkbox
                      checked={selectedTagIds.includes(tag.id)}
                      onCheckedChange={(checked) =>
                        setSelectedTagIds((prev) =>
                          checked ? [...prev, tag.id] : prev.filter((id) => id !== tag.id)
                        )
                      }
                    />
                    <Badge style={{ backgroundColor: tag.color, color: '#fff' }}>{tag.name}</Badge>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setNewTagForm({ name: '', color: '#409EFF' })
                setTagFormVisible(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> 新建标签
            </Button>
            <Button variant="outline" onClick={() => setTagDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSaveTags}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={tagFormVisible} onOpenChange={setTagFormVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>新建标签</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>标签名称</Label>
              <Input
                value={newTagForm.name}
                onChange={(e) => setNewTagForm({ ...newTagForm, name: e.target.value })}
                placeholder="请输入标签名称"
              />
            </div>
            <div className="space-y-2">
              <Label>标签颜色</Label>
              <Input
                type="color"
                value={newTagForm.color}
                onChange={(e) => setNewTagForm({ ...newTagForm, color: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTagFormVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSaveNewTag}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
