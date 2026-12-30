import { useState, useEffect , useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { ArrowLeft, Plus, TrendingUp, TrendingDown, Minus, Coins } from 'lucide-react'
import { getMemberPoints, adjustMemberPoints, getMemberDetail, Member, MemberPointLog } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const PointsList = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const memberId = Number(searchParams.get('memberId')) || 0

  const [member, setMember] = useState<Member | null>(null)
  const [pointLogs, setPointLogs] = useState<MemberPointLog[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const [formData, setFormData] = useState({
    points: 0,
    type: 'earn' as 'earn' | 'spend' | 'adjust',
    source: '',
    description: ''
  })

  const sourceOptions = [
    { value: 'manual', label: '手动调整' },
    { value: 'order', label: '订单消费' },
    { value: 'activity', label: '活动赠送' },
    { value: 'compensation', label: '补偿积分' },
    { value: 'other', label: '其他' }
  ]

  const typeMap: Record<string, { text: string; className: string; icon: React.ReactNode }> = {
    earn: { text: '获得', className: 'bg-green-100 text-green-700', icon: <TrendingUp className="h-4 w-4 text-green-500" /> },
    spend: { text: '消费', className: 'bg-red-100 text-red-700', icon: <TrendingDown className="h-4 w-4 text-red-500" /> },
    adjust: { text: '调整', className: 'bg-blue-100 text-blue-700', icon: <Minus className="h-4 w-4 text-blue-500" /> },
    expire: { text: '过期', className: 'bg-gray-100 text-gray-700', icon: <Minus className="h-4 w-4 text-gray-500" /> }
  }

  const fetchMemberDetail = async () => {
    if (!memberId) return
    try {
      const res = await getMemberDetail(memberId)
      setMember(res)
    } catch (error) {
      console.error('获取会员信息失败:', error)
    }
  }
  const fetchMemberDetailRef = useRef(fetchMemberDetail)
  fetchMemberDetailRef.current = fetchMemberDetail

  const fetchPointLogs = async () => {
    if (!memberId) return
    setLoading(true)
    try {
      const res = await getMemberPoints(memberId)
      setPointLogs(res || [])
    } catch (error) {
      console.error('获取积分流水失败:', error)
      toast.error('获取积分流水失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchPointLogsRef = useRef(fetchPointLogs)
  fetchPointLogsRef.current = fetchPointLogs

  const handleAdjust = () => {
    setFormData({
      points: 0,
      type: 'earn',
      source: '',
      description: ''
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (formData.points === 0) {
      toast.warning('请输入积分数量')
      return
    }
    if (!formData.source) {
      toast.warning('请选择来源')
      return
    }

    try {
      await adjustMemberPoints(memberId, formData)
      toast.success('积分调整成功')
      setDialogOpen(false)
      fetchMemberDetail()
      fetchPointLogs()
    } catch (error) {
      toast.error('积分调整失败')
    }
  }

  useEffect(() => {
    if (memberId > 0) {
      setMember(null)
      setPointLogs([])
      fetchMemberDetailRef.current()
      fetchPointLogsRef.current()
    } else {
      setMember(null)
      setPointLogs([])
    }
  }, [memberId, fetchMemberDetailRef])

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Button>
        <h1 className="text-xl font-semibold">积分管理</h1>
      </div>

      {memberId <= 0 && (
        <Card className="mb-6">
          <CardContent className="p-6 text-center text-gray-500">
            请从会员列表进入选择会员后查看积分
          </CardContent>
        </Card>
      )}

      {member && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center">
                <Coins className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="text-sm text-gray-500">可用积分</div>
                <div className="text-2xl font-bold">{member.points}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="text-sm text-gray-500">累计积分</div>
                <div className="text-2xl font-bold text-green-600">{member.totalPoints}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
                <Minus className="h-6 w-6 text-white" />
              </div>
              <div>
                <div className="text-sm text-gray-500">已消费积分</div>
                <div className="text-2xl font-bold text-blue-600">{member.totalPoints - member.points}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>积分流水</CardTitle>
            <Button onClick={handleAdjust} disabled={memberId <= 0}>
              <Plus className="h-4 w-4 mr-1" />
              积分调整
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">类型</TableHead>
                  <TableHead className="text-right">积分</TableHead>
                  <TableHead className="text-right">余额</TableHead>
                  <TableHead>来源</TableHead>
                  <TableHead>说明</TableHead>
                  <TableHead className="w-[160px]">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pointLogs.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <Badge className={typeMap[row.type]?.className}>
                        {typeMap[row.type]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={row.type === 'earn' ? 'text-green-600' : row.type === 'spend' ? 'text-red-600' : ''}>
                        {row.type === 'earn' ? '+' : row.type === 'spend' ? '-' : ''}{row.points}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{row.balance}</TableCell>
                    <TableCell>{row.source}</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={row.description}>{row.description || '-'}</TableCell>
                    <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss')}</TableCell>
                  </TableRow>
                ))}
                {pointLogs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无积分流水</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>积分调整</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">调整类型</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'earn' | 'spend' | 'adjust' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="earn">增加积分</option>
                <option value="spend">扣减积分</option>
                <option value="adjust">手动调整</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">积分数量</label>
              <Input
                type="number"
                value={formData.points}
                onChange={(e) => setFormData(prev => ({ ...prev, points: Number(e.target.value) }))}
                placeholder="请输入积分数量"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">来源</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData(prev => ({ ...prev, source: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">请选择来源</option>
                {sourceOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">说明</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default PointsList
