import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TrendingUp, Users, ShoppingCart, RefreshCw } from 'lucide-react'
import { getRepurchaseStats, getRepurchaseTrends, RepurchaseStats } from '@/api/crm'

const RepurchaseAnalysis = () => {
  const [stats, setStats] = useState<RepurchaseStats | null>(null)
  const [trendData, setTrendData] = useState<{ month: string; rate: number; customers: number }[]>([])
  const fetchStats = async () => {
    try {
      const res = await getRepurchaseStats()
      setStats(res)
    } catch (error) {
      console.error('获取复购统计失败:', error)
    }
    try {
      const res: any = await getRepurchaseTrends()
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setTrendData(list.map((t: any) => {
        const rawRate = t.repurchaseRate ?? t.rate ?? 0
        return {
          month: t.month || t.date || '',
          rate: Number((rawRate <= 1 ? rawRate * 100 : rawRate).toFixed(1)),
          customers: t.customers ?? t.customerCount ?? 0
        }
      }))
    } catch (error) {
      console.error('获取复购趋势失败:', error)
    }
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  useEffect(() => {
    fetchStatsRef.current()
  }, [])

  const maxRate = trendData.length > 0 ? Math.max(...trendData.map(d => d.rate)) : 1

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
            {trendData.length === 0 ? (
              <div className="text-gray-500">暂无复购趋势数据</div>
            ) : trendData.map((item, index) => (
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
