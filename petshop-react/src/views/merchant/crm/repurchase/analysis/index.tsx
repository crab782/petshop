import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { TrendingUp, Users, ShoppingCart, RefreshCw } from 'lucide-react'
import { getRepurchaseStats, RepurchaseStats } from '@/api/crm'

const RepurchaseAnalysis = () => {
  const [stats, setStats] = useState<RepurchaseStats | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await getRepurchaseStats()
      setStats(res)
    } catch (error) {
      console.error('获取复购统计失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  useEffect(() => {
    fetchStatsRef.current()
  }, [])

  const trendData = [
    { month: '1月', rate: 45.2, customers: 120 },
    { month: '2月', rate: 48.5, customers: 135 },
    { month: '3月', rate: 52.1, customers: 148 },
    { month: '4月', rate: 49.8, customers: 142 },
    { month: '5月', rate: 55.3, customers: 165 },
    { month: '6月', rate: 58.7, customers: 180 },
  ]

  const maxRate = Math.max(...trendData.map(d => d.rate))

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">总复购率</div>
              <div className="text-2xl font-bold">{(stats?.totalRepurchaseRate || 0).toFixed(1)}%</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">月复购率</div>
              <div className="text-2xl font-bold text-green-600">{(stats?.monthRepurchaseRate || 0).toFixed(1)}%</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">平均复购周期</div>
              <div className="text-2xl font-bold text-orange-600">{stats?.avgRepurchaseCycle || 0}天</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">季度复购率</div>
              <div className="text-2xl font-bold text-purple-600">{(stats?.quarterRepurchaseRate || 0).toFixed(1)}%</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>复购率趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-around h-48 pt-4">
            {trendData.map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <div className="text-sm font-medium text-blue-600">{item.rate}%</div>
                <div
                  className="w-10 bg-gradient-to-t from-blue-400 to-blue-600 rounded-t transition-all"
                  style={{ height: `${(item.rate / maxRate) * 150}px` }}
                />
                <span className="text-xs text-gray-500">{item.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default RepurchaseAnalysis
