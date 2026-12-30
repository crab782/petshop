import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { RefreshCw } from 'lucide-react'
import { getRepurchaseStats, RepurchaseStats } from '@/api/crm'

const RepurchaseIndex = () => {
  const [stats, setStats] = useState<RepurchaseStats | null>(null)
  const fetchStats = async () => {
    try {
      const res = await getRepurchaseStats()
      setStats(res)
    } catch (error) {
      console.error('获取复购统计失败:', error)
    }
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  useEffect(() => {
    fetchStatsRef.current()
  }, [])

  const topCategories = stats?.topRepurchaseCategories ?? []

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
          <CardContent className="p-4">
            <div className="text-sm text-gray-500 mb-2">月复购率</div>
            <div className="text-xl font-bold text-green-600">{(stats?.monthRepurchaseRate || 0).toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-500 mb-2">季度复购率</div>
            <div className="text-xl font-bold text-orange-600">{(stats?.quarterRepurchaseRate || 0).toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-gray-500 mb-2">平均复购周期</div>
            <div className="text-xl font-bold text-purple-600">{stats?.avgRepurchaseCycle || 0}天</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>高复购品类</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">排名</TableHead>
                <TableHead>品类名称</TableHead>
                <TableHead className="w-[150px]">复购指数</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topCategories.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-gray-500">暂无数据</TableCell>
                </TableRow>
              )}
              {topCategories.map((cat, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{index + 1}</TableCell>
                  <TableCell>{cat}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                          style={{ width: `${100 - index * 15}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">{100 - index * 15}%</span>
                    </div>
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

export default RepurchaseIndex
