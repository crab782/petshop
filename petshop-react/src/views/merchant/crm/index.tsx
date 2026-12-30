import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import {
  Users,
  UserCheck,
  TrendingUp,
  Megaphone,
  Search,
  RefreshCw,
  Plus,
  Eye,
  Phone,
  User
} from 'lucide-react'
import { getMembers, getFollowups, createFollowup, Member, Followup } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const CRMDashboard = () => {
  const navigate = useNavigate()
  const [memberList, setMemberList] = useState<Member[]>([])
  const [followupList, setFollowupList] = useState<Followup[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentMember, setCurrentMember] = useState<Member | null>(null)

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    levelId: '',
    status: ''
  })

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [quickFollowupForm, setQuickFollowupForm] = useState({
    type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
    content: '',
    customerId: 0,
    customerName: ''
  })

  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    newMembersThisMonth: 0,
    totalRevenue: 0
  })

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '活跃', className: 'bg-green-100 text-green-700' },
    inactive: { text: '不活跃', className: 'bg-orange-100 text-orange-700' },
    frozen: { text: '冻结', className: 'bg-red-100 text-red-700' }
  }

  const fetchMembers = async () => {
    try {
      const res: any = await getMembers({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined
      })
      const members: Member[] = Array.isArray(res) ? res : (res?.data ?? [])
      setMemberList(members)
      setTotal(Array.isArray(res) ? members.length : (res?.total ?? members.length))

      const now = dayjs()
      setStats({
        totalMembers: members.length,
        activeMembers: members.filter(m => m.status === 'active').length,
        newMembersThisMonth: members.filter(m => m.createTime && dayjs(m.createTime).isSame(now, 'month')).length,
        totalRevenue: members.reduce((sum, m) => sum + (m.consumedAmount || 0), 0)
      })
    } catch (error) {
      console.error('获取会员列表失败:', error)
      toast.error('获取会员列表失败，请稍后重试')
      setMemberList([])
    }
  }
  const fetchMembersRef = useRef(fetchMembers)
  fetchMembersRef.current = fetchMembers

  const fetchRecentFollowups = async () => {
    try {
      const res: any = await getFollowups({ page: 1, pageSize: 5 })
      setFollowupList(Array.isArray(res) ? res : (res?.data ?? []))
    } catch (error) {
      console.error('获取回访记录失败:', error)
    }
  }
  const fetchRecentFollowupsRef = useRef(fetchRecentFollowups)
  fetchRecentFollowupsRef.current = fetchRecentFollowups

  const handleSearch = () => {
    setPage(1)
    fetchMembersRef.current()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', levelId: '', status: '' })
    setPage(1)
    setPageSize(10)
    fetchMembersRef.current()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchMembersRef.current()
  }

  const handleSizeChange = (newSize: number) => {
    setPageSize(newSize)
    fetchMembersRef.current()
  }

  const handleViewDetail = (row: Member) => {
    navigate(`/merchant/crm/members/detail/${row.id}`)
  }

  const handleQuickFollowup = (row: Member) => {
    setCurrentMember(row)
    setQuickFollowupForm({
      type: 'phone',
      content: '',
      customerId: row.id,
      customerName: row.username
    })
    setDialogOpen(true)
  }

  const handleSubmitFollowup = async () => {
    if (!quickFollowupForm.content) {
      toast.warning('请填写回访内容')
      return
    }

    try {
      await createFollowup({
        customerId: quickFollowupForm.customerId,
        customerName: quickFollowupForm.customerName,
        type: quickFollowupForm.type,
        content: quickFollowupForm.content,
        followUpTime: dayjs().format('YYYY-MM-DDTHH:mm'),
        status: 'completed'
      })
      toast.success('回访记录已添加')
      setDialogOpen(false)
      fetchRecentFollowupsRef.current()
    } catch (error) {
      console.error('添加回访记录失败:', error)
      toast.error('添加回访记录失败')
    }
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return dayjs(date).format('YYYY-MM-DD')
  }

  useEffect(() => {
    fetchMembersRef.current()
    fetchRecentFollowupsRef.current()
  }, [])

  return (
    <div className="crm-dashboard p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="rounded-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center">
              <Users className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">会员总数</div>
              <div className="text-2xl font-bold">{stats.totalMembers}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center">
              <UserCheck className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">活跃会员</div>
              <div className="text-2xl font-bold text-green-600">{stats.activeMembers}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-orange-500 flex items-center justify-center">
              <TrendingUp className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月新增</div>
              <div className="text-2xl font-bold text-orange-600">{stats.newMembersThisMonth}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-purple-500 flex items-center justify-center">
              <Megaphone className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">累计消费</div>
              <div className="text-2xl font-bold text-purple-600">¥{stats.totalRevenue.toFixed(2)}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-xl mb-6">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle>会员列表</CardTitle>
          <Button onClick={() => navigate('/merchant/crm/members')}>
            <Plus className="h-4 w-4 mr-1" />
            添加会员
          </Button>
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

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[220px]">会员信息</TableHead>
                <TableHead className="w-[100px]">等级</TableHead>
                <TableHead className="w-[80px] text-right">积分</TableHead>
                <TableHead className="w-[120px] text-right">累计消费</TableHead>
                <TableHead className="w-[120px]">最后消费</TableHead>
                <TableHead className="w-[100px]">状态</TableHead>
                <TableHead className="w-[180px]">操作</TableHead>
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
                  <TableCell>{row.lastOrderTime ? formatDate(row.lastOrderTime) : '-'}</TableCell>
                  <TableCell>
                    <Badge className={statusMap[row.status]?.className}>{statusMap[row.status]?.text}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="link" size="sm" onClick={() => handleViewDetail(row)}>
                        <Eye className="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button variant="link" size="sm" className="text-blue-600" onClick={() => handleQuickFollowup(row)}>
                        <Phone className="h-4 w-4 mr-1" />
                        回访
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {memberList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无会员数据</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <select
                value={pageSize}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="px-2 py-1 border rounded text-sm"
              >
                <option value={10}>10 条/页</option>
                <option value={20}>20 条/页</option>
                <option value={50}>50 条/页</option>
              </select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => handlePageChange(page - 1)}>上一页</Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => handlePageChange(page + 1)}>下一页</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>最近回访记录</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">客户</TableHead>
                <TableHead className="w-[120px]">回访方式</TableHead>
                <TableHead className="min-w-[200px]">内容</TableHead>
                <TableHead className="w-[160px]">时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {followupList.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.customerName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {row.type === 'phone' ? '电话' : row.type === 'visit' ? '上门' : row.type === 'wechat' ? '微信' : '邮件'}
                    </Badge>
                  </TableCell>
                  <TableCell className="truncate max-w-[200px]" title={row.content}>{row.content}</TableCell>
                  <TableCell>{dayjs(row.followUpTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                </TableRow>
              ))}
              {followupList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500">暂无回访记录</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>快速回访 - {currentMember?.username}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">回访方式</label>
              <select
                value={quickFollowupForm.type}
                onChange={(e) => setQuickFollowupForm(prev => ({ ...prev, type: e.target.value as 'phone' | 'visit' | 'wechat' | 'email' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="phone">电话回访</option>
                <option value="wechat">微信回访</option>
                <option value="visit">上门拜访</option>
                <option value="email">邮件回访</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">回访内容</label>
              <textarea
                value={quickFollowupForm.content}
                onChange={(e) => setQuickFollowupForm(prev => ({ ...prev, content: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入回访内容"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmitFollowup}>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CRMDashboard
