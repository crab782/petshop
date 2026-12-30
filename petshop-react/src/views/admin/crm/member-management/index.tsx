import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Star, Crown, Award } from 'lucide-react'
import { getMembers, getMemberStats, adjustMemberPoints, adjustMemberLevel } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const levelOptions = [
  { label: '普通会员', value: 1 },
  { label: '银卡会员', value: 2 },
  { label: '金卡会员', value: 3 },
  { label: '钻石会员', value: 4 },
  { label: '至尊会员', value: 5 },
]

const statusOptions = [
  { label: '正常', value: 'active' },
  { label: '已过期', value: 'expired' },
  { label: '已冻结', value: 'frozen' },
]

const getLevelBadge = (level: number | string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    '1': { variant: 'outline', label: '普通' },
    '2': { variant: 'secondary', label: '银卡' },
    '3': { variant: 'default', label: '金卡' },
    '4': { variant: 'default', label: '钻石' },
    '5': { variant: 'destructive', label: '至尊' },
  }
  return map[String(level)] || { variant: 'outline', label: '未知' }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    expired: { variant: 'secondary', label: '已过期' },
    frozen: { variant: 'destructive', label: '已冻结' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

export default function MemberManagementPage() {
  const [loading, setLoading] = useState(false)
  const [memberList, setMemberList] = useState<any[]>([])
  const [memberStats, setMemberStats] = useState<any>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', level: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [currentMember, setCurrentMember] = useState<any>(null)
  const [pointsDialogVisible, setPointsDialogVisible] = useState(false)
  const [levelDialogVisible, setLevelDialogVisible] = useState(false)
  const [pointsForm, setPointsForm] = useState({ points: 0, reason: '' })
  const [levelForm, setLevelForm] = useState({ level: 1 })

  const loadMembers = useCallback(async () => {
    setLoading(true)
    try {
      const params: any = {
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        level: searchForm.level || undefined,
        status: searchForm.status || undefined,
      }
      const response: any = await getMembers(params)
      setMemberList(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载会员列表失败')
      console.error('Error loading members:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadMemberStats = useCallback(async () => {
    try {
      const res: any = await getMemberStats()
      setMemberStats(res)
    } catch (error) {
      console.error('Error loading member stats:', error)
    }
  }, [])

  useEffect(() => {
    loadMembers()
  }, [loadMembers])

  useEffect(() => {
    loadMemberStats()
  }, [loadMemberStats])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', level: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleOpenPointsDialog = (member: any) => {
    setCurrentMember(member)
    setPointsForm({ points: 0, reason: '' })
    setPointsDialogVisible(true)
  }

  const handleAdjustPoints = async () => {
    if (!currentMember) return
    if (!pointsForm.points) {
      toast.warning('请输入积分调整数量')
      return
    }
    try {
      await adjustMemberPoints(currentMember.id, pointsForm.points, pointsForm.reason)
      toast.success('积分调整成功')
      setPointsDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('积分调整失败')
      console.error('Error adjusting points:', error)
    }
  }

  const handleOpenLevelDialog = (member: any) => {
    setCurrentMember(member)
    setLevelForm({ level: Number(member.level) || 1 })
    setLevelDialogVisible(true)
  }

  const handleAdjustLevel = async () => {
    if (!currentMember) return
    try {
      await adjustMemberLevel(currentMember.id, String(levelForm.level))
      toast.success('等级调整成功')
      setLevelDialogVisible(false)
      setTick((t) => t + 1)
      loadMemberStats()
    } catch (error) {
      toast.error('等级调整失败')
      console.error('Error adjusting level:', error)
    }
  }

  const statCards = [
    { label: '会员总数', value: memberStats?.totalMembers || 0, icon: Star, color: 'bg-blue-100 text-blue-600' },
    { label: '银卡会员', value: memberStats?.silverMembers || 0, icon: Star, color: 'bg-gray-100 text-gray-600' },
    { label: '金卡会员', value: memberStats?.goldMembers || 0, icon: Crown, color: 'bg-yellow-100 text-yellow-600' },
    { label: '钻石会员', value: memberStats?.diamondMembers || 0, icon: Crown, color: 'bg-purple-100 text-purple-600' },
    { label: '至尊会员', value: memberStats?.supremeMembers || 0, icon: Award, color: 'bg-red-100 text-red-600' },
  ]

  return (
    <div className="member-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">会员管理</span>
      </nav>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.label}>
              <CardContent className="flex items-center gap-4 pt-6">
                <div className={`rounded-full p-3 ${card.color.split(' ')[0]}`}>
                  <Icon className={`h-6 w-6 ${card.color.split(' ')[1]}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{card.value}</p>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="用户名/手机号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>会员等级</Label>
              <Select
                value={searchForm.level || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, level: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {levelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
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
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">会员 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">会员等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">积分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">成长值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">消费金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">到期时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : memberList.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  memberList.map((member) => (
                    <tr key={member.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{member.id}</td>
                      <td className="px-4 py-3 text-sm">{member.username}</td>
                      <td className="px-4 py-3 text-sm">{member.phone || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getLevelBadge(member.level).variant}>{getLevelBadge(member.level).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{member.points ?? 0}</td>
                      <td className="px-4 py-3 text-sm">{member.growthValue ?? 0}</td>
                      <td className="px-4 py-3 text-sm">¥{(member.totalConsumption || 0).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(member.status).variant}>{getStatusBadge(member.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{member.expireTime || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenPointsDialog(member)}>
                            积分
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleOpenLevelDialog(member)}>
                            等级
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

      <Dialog open={pointsDialogVisible} onOpenChange={setPointsDialogVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>积分调整 - {currentMember?.username}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>当前积分</Label>
              <p className="text-lg font-medium">{currentMember?.points || 0}</p>
            </div>
            <div className="space-y-2">
              <Label>调整数量 (正数增加，负数减少)</Label>
              <Input
                type="number"
                value={pointsForm.points}
                onChange={(e) => setPointsForm({ ...pointsForm, points: Number(e.target.value) })}
                placeholder="请输入调整数量"
              />
            </div>
            <div className="space-y-2">
              <Label>调整原因</Label>
              <Input
                value={pointsForm.reason}
                onChange={(e) => setPointsForm({ ...pointsForm, reason: e.target.value })}
                placeholder="请输入调整原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPointsDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleAdjustPoints}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={levelDialogVisible} onOpenChange={setLevelDialogVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>等级调整 - {currentMember?.username}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>当前等级</Label>
              <Badge variant={getLevelBadge(currentMember?.level || 1).variant}>
                {getLevelBadge(currentMember?.level || 1).label}
              </Badge>
            </div>
            <div className="space-y-2">
              <Label>调整等级</Label>
              <Select
                value={String(levelForm.level)}
                onValueChange={(v) => setLevelForm({ level: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {levelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={String(opt.value)}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLevelDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleAdjustLevel}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
