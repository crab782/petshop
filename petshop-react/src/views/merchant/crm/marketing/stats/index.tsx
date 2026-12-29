import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Megaphone, TrendingUp, Users, DollarSign, Ticket, Percent, BarChart3 } from 'lucide-react'
import { getMarketingStats, MarketingStats } from '@/api/crm'

const MarketingStatsPage = () => {
  const [stats, setStats] = useState<MarketingStats | null>(null)
  const [loading, setLoading] = useState(false)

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

  const chartData = [
    { month: '1月', campaigns: 5, participants: 120, revenue: 15000 },
    { month: '2月', campaigns: 8, participants: 180, revenue: 22000 },
    { month: '3月', campaigns: 6, participants: 150, revenue: 18000 },
    { month: '4月', campaigns: 10, participants: 250, revenue: 28000 },
    { month: '5月', campaigns: 7, participants: 200, revenue: 24000 },
    { month: '6月', campaigns: 12, participants: 320, revenue: 35000 },
  ]

  const maxRevenue = Math.max(...chartData.map(d => d.revenue))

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
              <div className="text-sm text-gray-500">进行中活动</div>
              <div className="text-2xl font-bold text-green-600">{stats?.activeCampaigns || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <Ticket className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">优惠券发放</div>
              <div className="text-2xl font-bold text-orange-600">{stats?.issuedCoupons || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <Percent className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">优惠券使用</div>
              <div className="text-2xl font-bold text-purple-600">{stats?.usedCoupons || 0}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              月度营销趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-around h-48 pt-4">
              {chartData.map((item, index) => (
                <div key={index} className="flex flex-col items-center gap-1">
                  <div
                    className="w-8 bg-gradient-to-t from-blue-400 to-blue-600 rounded-t transition-all"
                    style={{ height: `${(item.revenue / maxRevenue) * 150}px` }}
                    title={`收入：¥${item.revenue.toLocaleString()}`}
                  />
                  <span className="text-xs text-gray-500">{item.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>营销指标</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-blue-500" />
                  <span>总参与人数</span>
                </div>
                <span className="font-semibold">{stats?.totalParticipants || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  <span>营销总收入</span>
                </div>
                <span className="font-semibold">¥{(stats?.totalRevenue || 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-5 w-5 text-orange-500" />
                  <span>投资回报率</span>
                </div>
                <span className="font-semibold">{(stats?.roi || 0).toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Ticket className="h-5 w-5 text-purple-500" />
                  <span>优惠券使用率</span>
                </div>
                <span className="font-semibold">
                  {stats?.issuedCoupons ? ((stats.usedCoupons || 0) / stats.issuedCoupons * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default MarketingStatsPage
