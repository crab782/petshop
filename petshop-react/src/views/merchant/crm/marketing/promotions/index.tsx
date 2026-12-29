import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Megaphone, TrendingUp, Users, DollarSign } from 'lucide-react'
import { getMarketingStats, MarketingStats } from '@/api/crm'

const PromotionsList = () => {
  const [stats, setStats] = useState<MarketingStats | null>(null)
  const [loading, setLoading] = useState(false)

  const promotions = [
    { id: 1, name: '新用户首单立减', type: '新客优惠', status: 'active', discount: 20, participants: 156, revenue: 12500 },
    { id: 2, name: '会员日双倍积分', type: '会员特权', status: 'active', discount: 0, participants: 89, revenue: 8900 },
    { id: 3, name: '满100减15', type: '满减活动', status: 'active', discount: 15, participants: 234, revenue: 23400 },
    { id: 4, name: '周末特惠8折', type: '限时折扣', status: 'pending', discount: 20, participants: 0, revenue: 0 },
    { id: 5, name: '老用户回馈券', type: '老客优惠', status: 'ended', discount: 30, participants: 312, revenue: 28600 },
  ]

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '进行中', className: 'bg-green-100 text-green-700' },
    pending: { text: '待开始', className: 'bg-yellow-100 text-yellow-700' },
    ended: { text: '已结束', className: 'bg-gray-100 text-gray-700' }
  }

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await getMarketingStats()
      setStats(res)
    } catch (error) {
      console.error('获取营销统计失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  useEffect(() => {
    fetchStatsRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <Megaphone className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">活动总数</div>
              <div className="text-2xl font-bold">{stats?.totalCampaigns || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">进行中</div>
              <div className="text-2xl font-bold text-green-600">{stats?.activeCampaigns || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">参与人数</div>
              <div className="text-2xl font-bold text-orange-600">{stats?.totalParticipants || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">营销收入</div>
              <div className="text-2xl font-bold text-purple-600">¥{(stats?.totalRevenue || 0).toLocaleString()}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>促销活动列表</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>活动名称</TableHead>
                <TableHead className="w-[120px]">活动类型</TableHead>
                <TableHead className="w-[100px] text-right">优惠力度</TableHead>
                <TableHead className="w-[100px] text-right">参与人数</TableHead>
                <TableHead className="w-[120px] text-right">带来收入</TableHead>
                <TableHead className="w-[100px]">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.type}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {row.discount > 0 ? (row.type.includes('折扣') ? `${row.discount}%` : `¥${row.discount}`) : '-'}
                  </TableCell>
                  <TableCell className="text-right">{row.participants}</TableCell>
                  <TableCell className="text-right">¥{row.revenue.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={statusMap[row.status]?.className}>
                      {statusMap[row.status]?.text}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default PromotionsList
