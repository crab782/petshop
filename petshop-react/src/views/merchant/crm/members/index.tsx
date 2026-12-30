import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Search, RefreshCw, Eye, User, ChevronLeft, ChevronRight, Edit, Coins } from 'lucide-react'
import { getMembers, getMemberLevels, updateMember, Member, MemberLevel } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const MemberList = () => {
  const navigate = useNavigate()
  const [memberList, setMemberList] = useState<Member[]>([])
  const [levelList, setLevelList] = useState<MemberLevel[]>([])
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    levelId: '',
    status: ''
  })

  const [editOpen, setEditOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [editForm, setEditForm] = useState({
    levelId: '',
    status: 'active' as Member['status'],
    remark: ''
  })
  const [submitting, setSubmitting] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '活跃', className: 'bg-green-100 text-green-700' },
    inactive: { text: '不活跃', className: 'bg-orange-100 text-orange-700' },
    frozen: { text: '冻结', className: 'bg-red-100 text-red-700' }
  }

  const fetchMembers = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getMembers({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        levelId: searchForm.levelId ? Number(searchForm.levelId) : undefined,
        status: searchForm.status || undefined
      })
      const members: Member[] = Array.isArray(res) ? res : (res?.data ?? [])
      setMemberList(members)
      setTotal(Array.isArray(res) ? members.length : (res?.total ?? members.length))
    } catch (error) {
      console.error('获取会员列表失败:', error)
      toast.error('获取会员列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  const fetchLevels = async () => {
    try {
      const res = await getMemberLevels()
      setLevelList(res || [])
    } catch (error) {
      console.error('获取会员等级失败:', error)
    }
  }

  const handleSearch = () => {
    setPage(1)
    fetchMembers()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', levelId: '', status: '' })
    setPage(1)
    fetchMembers()
  }

  const handleViewDetail = (row: Member) => {
    navigate(`/merchant/crm/members/detail/${row.id}`)
  }

  const handleViewPoints = (row: Member) => {
    navigate(`/merchant/crm/points?memberId=${row.id}`)
  }

  const handleEdit = (row: Member) => {
    setEditingMember(row)
    setEditForm({
      levelId: row.levelId ? String(row.levelId) : '',
      status: row.status || 'active',
      remark: (row as any).remark || ''
    })
    setEditOpen(true)
  }

  const handleSubmitEdit = async () => {
    if (!editingMember) return
    setSubmitting(true)
    try {
      await updateMember(editingMember.id, {
        levelId: editForm.levelId ? Number(editForm.levelId) : undefined,
        status: editForm.status,
        ...({ remark: editForm.remark } as any)
      })
      toast.success('会员信息更新成功')
      setEditOpen(false)
      fetchMembers()
    } catch (error) {
      toast.error('更新失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return dayjs(date).format('YYYY-MM-DD')
  }

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  useEffect(() => {
    fetchLevels()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>会员管理</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索会员名称/手机号"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.levelId}
              onChange={(e) => setSearchForm(prev => ({ ...prev, levelId: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部等级</option>
              {levelList.map((level) => (
                <option key={level.id} value={level.id}>{level.name}</option>
              ))}
            </select>
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部状态</option>
              <option value="active">活跃</option>
              <option value="inactive">不活跃</option>
              <option value="frozen">冻结</option>
            </select>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[220px]">会员信息</TableHead>
                  <TableHead className="w-[100px]">等级</TableHead>
                  <TableHead className="w-[80px] text-right">积分</TableHead>
                  <TableHead className="w-[120px] text-right">累计消费</TableHead>
                  <TableHead className="w-[100px] text-right">订单数</TableHead>
                  <TableHead className="w-[120px]">最后消费</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[200px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {memberList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          {row.avatar ? (
                            <img src={row.avatar} alt={row.username} className="h-10 w-10 rounded-full" />
                          ) : (
                            <User className="h-5 w-5 text-gray-500" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{row.username}</div>
                          <div className="text-xs text-gray-500">{row.phone}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{row.levelName || '普通会员'}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{row.points}</TableCell>
                    <TableCell className="text-right">¥{row.consumedAmount?.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{row.orderCount || 0}</TableCell>
                    <TableCell>{row.lastOrderTime ? formatDate(row.lastOrderTime) : '-'}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>{statusMap[row.status]?.text}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="link" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="h-4 w-4 mr-1" />
                          详情
                        </Button>
                        <Button variant="link" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                        <Button variant="link" size="sm" onClick={() => handleViewPoints(row)}>
                          <Coins className="h-4 w-4 mr-1" />
                          积分
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {memberList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无会员数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                className="rounded-md border px-2 py-1 text-sm"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
              </select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage(prev => prev + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-[420px]">
          <DialogHeader>
            <DialogTitle>编辑会员</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">会员等级</label>
              <select
                value={editForm.levelId}
                onChange={(e) => setEditForm(prev => ({ ...prev, levelId: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">请选择等级</option>
                {levelList.map((level) => (
                  <option key={level.id} value={level.id}>{level.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">状态</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value as Member['status'] }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="active">活跃</option>
                <option value="inactive">不活跃</option>
                <option value="frozen">冻结</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">备注</label>
              <textarea
                value={editForm.remark}
                onChange={(e) => setEditForm(prev => ({ ...prev, remark: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>取消</Button>
            <Button onClick={handleSubmitEdit} disabled={submitting}>{submitting ? '保存中...' : '保存'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MemberList
